// Kiểm thử v0.8.1: 1 học sinh học nhiều lớp (NhomHS, CacLop) + đồng bộ nhanh + giữ dữ liệu lớp lỗi.
// node test_nhieu_lop.js <Code.js ghép> <test.json> <bank.json>
const fs = require('fs'), path = require('path');
const src = fs.readFileSync(path.join(__dirname, 'test_api.js'), 'utf8');
const khung = src.slice(0, src.indexOf('const run = s =>'));
const duoi = `
return { run: s => vm.runInContext(s, ctx), ctx, db, classBook, Book, Sheet, lopData };
`;
const M = new Function('require', 'process', 'console', '__dirname', khung + duoi)(require, process, console, __dirname);
const { run, ctx, db, classBook, Book, Sheet, lopData } = M;

let ok = 0, fail = 0;
const eq = (a, b, m) => { if (JSON.stringify(a) === JSON.stringify(b)) ok++; else { fail++; console.log('SAI:', m, JSON.stringify(a), '!=', JSON.stringify(b)); } };
const T = n => db.getSheetByName(n);

/* Sổ lớp thứ 2 (môn Hoá cùng nhóm học sinh): chép sổ Lý, bỏ em "Ronh Get Mot Xan" */
const boEm = rows => rows.filter(r => !(r[1] === 'Ronh Get Mot' && r[2] === 'Xan'));
const hoaBook = new Book(Object.keys(lopData).map(n => new Sheet(n, boEm(JSON.parse(JSON.stringify(lopData[n]))))));
const hoaB = new Book(Object.keys(lopData).map(n => new Sheet(n, JSON.parse(JSON.stringify(lopData[n])))));
let hoaLoi = false;
ctx.SpreadsheetApp.openById = id => {
  if (id === 'ID_TEST_LOP_ABCDEFGHIJ') return classBook;
  if (id === 'ID_HOA_8A_XXXXXXXXXXXXX') { if (hoaLoi) throw new Error('Không có quyền'); return hoaBook; }
  if (id === 'ID_HOA_8B_XXXXXXXXXXXXX') return hoaB;
  throw new Error('Không có quyền');
};

run('caiDat()');
eq(T('Lop').rows[0], ['TenLop', 'LinkHoacID', 'Bat', 'DongBoCuoi', 'GhiChu', 'NhomHS'], 'tieu de Lop co NhomHS');
eq(T('HocSinh').rows[0][7], 'CacLop', 'tieu de HocSinh co CacLop');
T('Lop').rows.push(['Lý 8A', 'ID_TEST_LOP_ABCDEFGHIJ', true, '', '', '8A'], ['Hoá 8A', 'ID_HOA_8A_XXXXXXXXXXXXX', true, '', '', '8A']);
const kq = run('dongBo_()');
const hs = T('HocSinh').rows.slice(1);
const soEmLy = new Set(T('HocTap').rows.slice(1).filter(r => r[1] === 'Lý 8A').map(r => r[0])).size;
eq(hs.length, soEmLy, 'khong tao trung hoc sinh cho lop cung nhom');
eq(T('ChoGhep').rows.slice(1).filter(r => /lớp khác/.test(r[5])).length, 0, 'khong co ca "trung ten o lop khac"');
eq(T('BiDanh').rows.slice(1).filter(r => r[4] === 'Tự động (cùng nhóm)').length > 0, true, 'bi danh tu dong cung nhom');
const ronh = hs.find(r => r[1] === 'Ronh Get Mot Xan');
const maT11Hoa = new Set(T('HocTap').rows.filter(r => r[1] === 'Hoá 8A' && r[2] === '2026-11' && !run('laDongNghi_')(r[5])).map(r => r[0]));
const khac = hs.find(r => maT11Hoa.has(r[0]));
eq(ronh[7], 'Lý 8A', 'em chi hoc Ly: CacLop = Ly 8A');
eq(khac[7], 'Lý 8A, Hoá 8A', 'em hoc 2 mon: CacLop');
eq(T('HocTap').rows.slice(1).filter(r => r[0] === khac[0]).map(r => r[1]).filter((v, i, a) => a.indexOf(v) === i), ['Lý 8A', 'Hoá 8A'], 'HocTap co ca 2 lop');

/* Học sinh: đăng nhập, lớp, gợi ý tên, điểm lớp từng lớp */
hs.forEach((r, i) => { T('HocSinh').rows[i + 1][4] = 'pin' + i; });
run("PropertiesService.getScriptProperties().setProperty('DATA_VER','v2')");
eq(run('API.dsLop()'), ['Hoá 8A', 'Lý 8A'], 'dsLop co ca 2 lop');
const tenGoi = khac[1].split(' ').slice(-2).join(' ');
eq(run('API.goiYTen')('Hoá 8A', tenGoi).some(x => x.ma === khac[0]), true, 'goi y ten trong lop Hoa');
eq(run('API.goiYTen')('Hoá 8A', 'Mot Xan').length, 0, 'em khong hoc Hoa khong hien o Hoa');
eq(run('ddHsLop_')('Hoá 8A').map(h => h.ma).sort(), [...maT11Hoa].filter(m => T('HocSinh').rows.find(r => r[0] === m)[4]).sort(), 'luoi lop Hoa = cac em co ten thang moi nhat');
const i0 = hs.indexOf(khac);
const tok = run("kyToken_('" + khac[0] + "','pin" + i0 + "')");
const du = run('API.layDuLieu')(tok);
eq(du.hs.lops, ['Lý 8A', 'Hoá 8A'], 'layDuLieu tra lops');
run("gvCong_ = null");
T('DiemLop') || run("ddDamBaoTab_(['LoaiDiem','DiemLop'])");
const tdk = T('DiemLop').rows.slice(1).filter(r => r[3] === khac[0] && !r[9]);
const tongTheoLop = l => tdk.filter(r => r[2] === l).reduce((s, r) => s + Number(r[4]), 0);
eq(run('modDiemLop')(tok, 'tong', 'Hoá 8A').lop, 'Hoá 8A', 'modDiemLop chon lop Hoa');
eq(run('modDiemLop')(tok, 'tong', 'Lớp lạ').lop, 'Lý 8A', 'lop khong thuoc em -> lop chinh');
eq(run('modDuLieuDiem_')(run('timHs_')(khac[0]), {}).tong, tongTheoLop('Lý 8A') + tongTheoLop('Hoá 8A'), 'the diem = tong cac lop');
eq(tongTheoLop('Hoá 8A') !== 0, true, 'diem tu dong cong vao lop Hoa');

/* Lớp không có NhomHS: trùng tên → chờ xác nhận như cũ */
T('Lop').rows.push(['Hoá 8B', 'ID_HOA_8B_XXXXXXXXXXXXX', true, '', '', '']);
const kq2 = run('dongBo_()');
eq(T('ChoGhep').rows.slice(1).filter(r => r[0] === 'Hoá 8B' && /lớp khác/.test(r[5])).length > 0, true, 'khong cung nhom: van cho xac nhan');
eq(T('HocSinh').rows.length - 1, soEmLy, 'khong tu tao them');
T('Lop').rows.pop();

/* Lớp lỗi giữ nguyên dữ liệu cũ */
run('dongBo_()');
const truoc = T('HocTap').rows.filter(r => r[1] === 'Hoá 8A').length;
hoaLoi = true;
const kq3 = run('dongBo_()');
eq(kq3.loi.some(l => /Hoá 8A/.test(l)), true, 'bao loi lop Hoa');
eq(T('HocTap').rows.filter(r => r[1] === 'Hoá 8A').length, truoc, 'lop loi: giu nguyen HocTap');
eq(T('HocSinh').rows.find(r => r[0] === khac[0])[7], 'Lý 8A, Hoá 8A', 'lop loi: van giu CacLop');
hoaLoi = false;

/* Đồng bộ nhanh: chỉ đọc tháng trước + tháng này, giữ tháng cũ */
const full = T('HocTap').rows.slice(1).map(r => r.slice(0, 6).join('|')).sort();
let doc = [];
const goc = classBook.getSheets;
classBook.getSheets = function () { return goc.call(this).map(sh => { const g = sh.getDataRange.bind(sh); return Object.assign(Object.create(Object.getPrototypeOf(sh)), sh, { getDataRange: () => { doc.push(sh.getName()); return g(); } }); }); };
run("dongBo_('', { nhanh: true })");
eq(doc.every(n => /T1[01]/.test(n)), true, 'nhanh: chi doc T10, T11 (' + doc.join(',') + ')');
eq(T('HocTap').rows.slice(1).map(r => r.slice(0, 6).join('|')).sort(), full, 'nhanh: HocTap giong ban day du');
doc = [];
run("dongBo_('Lý 8A', { nhanh: true })");
eq(doc.every(n => /T1[01]/.test(n)) && doc.length > 0, true, 'nhanh 1 lop');
eq(T('HocTap').rows.slice(1).map(r => r.slice(0, 6).join('|')).sort(), full, 'nhanh 1 lop: giu thang cu');
classBook.getSheets = goc;

/* Tên ngắn / đầy đủ (hàm thuần) */
const TG = run('timGhepTuDong_');
const st = { nhom: { 'ly 7onl1': 'k7', 'hoa sinh 7onl2': 'k7', 'ly 8onl1': 'k8' }, hocSinh: [
  { ma: 'A1', khoa: 'dương minh du', lop: 'Lý 7ONL1' }, { ma: 'A2', khoa: 'ngô minh anh', lop: 'Lý 7ONL1' },
  { ma: 'A3', khoa: 'nguyễn minh anh', lop: 'Hoá Sinh 7ONL2' }, { ma: 'A4', khoa: 'bảo châu', lop: 'Lý 8ONL1' }] };
eq(TG(st, 'Hoá Sinh 7ONL2', 'k7', 'minh du'), { ma: 'A1', lyDo: 'Tự động (tên ngắn/đầy đủ)' }, 'ten ngan khop 1 em cung khoi');
eq(TG(st, 'Hoá Sinh 7ONL2', 'k7', 'minh anh'), null, 'ten ngan khop 2 em: khong ghep');
eq(TG(st, 'Hoá Sinh 7ONL2', 'k7', 'ngô minh anh'), { ma: 'A2', lyDo: 'Tự động (cùng nhóm)' }, 'trung ho ten cung khoi');
eq(TG(st, 'Lý 9A', '', 'bảo châu'), null, 'khac khoi: khong ghep');
eq(TG(st, 'Lý 7ONL1', 'k7', 'du'), null, 'ten 1 chu: khong ghep');
eq(TG(st, 'Lý 8ONL1', 'k8', 'lê bảo châu'), { ma: 'A4', lyDo: 'Tự động (tên ngắn/đầy đủ)' }, 'ten day du khop ten ngan cung lop');

/* không ghép 2 họ khác nhau vào 1 mã (An Nhiên: Tào ≠ Trần) */
st.khoaCuaMa = { A4: ['bảo châu', 'lê bảo châu'] };
eq(TG(st, 'Lý 8ONL1', 'k8', 'tạ bảo châu'), null, 'ma da co ho khac: khong ghep');
delete st.khoaCuaMa;

/* dòng bỏ trống số thứ tự = đã nghỉ: không tạo mã, không chờ ghép, không làm trùng tên */
{
  const GL = run('ghepLop_');
  const h = (ho, ten, stt, nv) => ({ ho, ten, ngayVao: nv || '', maCu: stt, coCotMa: true, thang: '2026-12' });
  const s2 = { hocSinh: [], biDanh: { 'Lý 8ONL2|lê nguyên long|': 'HS9' }, biDanhMoi: [], soCuoi: 10, nguong: 0.85, nhom: {} };
  const k = GL('Lý 8ONL2', [{ thang: '2026-12', hocSinh: [h('Trần Hoàng Quỳnh', 'Như', '17'), h('Trần Hoàng Quỳnh', 'Như', ''), h('Lê Nguyên', 'Long', '', 'sang o2'), h('Phạm', 'Bơ', '')] }], s2, 'g');
  eq([k.moi.length, Object.keys(k.cho).length, k.ghep.map(g => g.ma).join(',')], [1, 0, 'HS0011,HS9'], 'bo dong khong STT');
  const lap = run('cacLopTuHocTap_')([['HS9', 'Lý 8ONL1', '2026-12', '', '', JSON.stringify({ ngayVao: 'sang o2', stt: '', coStt: true })], ['HS9', 'Lý 8ONL2', '2026-12', '', '', JSON.stringify({ ngayVao: 'o1 sang', stt: '5', coStt: true })]]);
  eq(lap, { HS9: ['Lý 8ONL2'] }, 'cac lop: bo lop da chuyen di');
}

eq(run('khoaTen_')('Đinh', 'Thuỷ Tiên'), run('khoaTen_')('Đinh', 'Thủy Tiên'), 'Thuy dau kieu cu = moi');
eq(run('khoaTen_')('Lê', 'Hoà'), run('khoaTen_')('Lê', 'Hòa'), 'Hoa dau kieu cu = moi');
eq(run('khoaTen_')('Lê', 'Hoà') !== run('khoaTen_')('Lê', 'Hoa'), true, 'van phan biet co dau / khong dau');

/* v0.9.2 suy nghỉ học */
{
  const ct = nv => JSON.stringify({ ngayVao: nv || '' });
  const ht = [
    ['HS1', 'Lý 9ONL2', '2026-11', '', '{}', ct(), ''], ['HS1', 'Lý 9ONL2', '2026-12', '', '{}', ct(), ''],
    ['HS2', 'Lý 9ONL2', '2026-11', '', '{}', ct(), ''],
    ['HS3', 'Lý 9ONL2', '2026-12', '', '{}', ct('nghỉ hs'), ''],
    ['HS4', 'Lý 9ONL2', '2026-11', '', '{}', ct(), ''], ['HS4', 'Hoá Sinh 9ONL2', '2026-12', '', '{}', ct(), ''],
    ['HS5', 'Lý 9A', '2026-12', '', '{}', ct(), ''], ['HS5', 'Lý 9ONL2', '2026-11', '', '{}', ct(), ''],
    ['HS6', 'Lý 9ONL2', '2026-12', '', '{}', ct(), ''],
    ['HS7', 'Lý 9ONL2', '2026-11', '', '{}', ct(), ''],
    ['HS9', 'Lý 9ONL2', '2026-12', '', '{}', JSON.stringify({ ngayVao: '', stt: '', coStt: true }), ''],
    ['HS10', 'Lý 9ONL2', '2026-12', '', '{}', JSON.stringify({ ngayVao: '', stt: '12', coStt: true }), '']
  ];
  const T = 'Nghỉ (tự động: không còn tên trong tháng mới nhất)';
  const hs = [['HS1', 'A', 'Lý 9ONL2', '', '', 'Đang học'], ['HS2', 'B', 'Lý 9ONL2', '', '', 'Đang học'], ['HS3', 'C', 'Lý 9ONL2', '', '', 'Đang học'],
    ['HS4', 'D', 'Lý 9ONL2', '', '', 'Đang học'], ['HS5', 'E', 'Lý 9ONL2', '', '', 'Đang học'], ['HS6', 'F', 'Lý 9ONL2', '', '', T],
    ['HS7', 'G', 'Lý 9ONL2', '', '', 'Nghỉ từ T11'], ['TN01', 'T', 'Lý 9ONL2', '', '', 'Đang học'], ['HS8', 'H', 'Lý 9ONL2', '', '', 'Đang học'],
    ['HS9', 'I', 'Lý 9ONL2', '', '', 'Đang học'], ['HS10', 'K', 'Lý 9ONL2', '', '', 'Đang học'],
    ['HS11', 'L', 'Lý 9ONL2', '', '', 'Đang học'], ['HS12', 'M', 'Lý 9A', '', '', 'Đang học']];
  eq(JSON.parse(JSON.stringify(run('suyNghiHoc_')(ht, hs, ['9A', '9B', '8A', '8B']))),
    [{ i: 1, trangThai: T }, { i: 2, trangThai: T }, { i: 3, lop: 'Hoá Sinh 9ONL2' }, { i: 5, trangThai: 'Đang học' }, { i: 8, trangThai: T }, { i: 9, trangThai: T }, { i: 11, trangThai: T }],
    'suy nghỉ: không có tên tháng mới / ghi nghỉ / bỏ số thứ tự / đổi lớp chính / bỏ qua lớp offline / học lại / giữ nghỉ ghi tay');
}

eq(['12/2026', '2026-12', 'T12_2026', 'tháng 12/2026', '1/2027', '', 'abc'].map(x => run('thangTuCauHinh_')(x)), ['2026-12', '2026-12', '2026-12', '2026-12', '2027-01', '', ''], 'đọc mốc tháng');
console.log('nhieu_lop: ' + ok + ' dung, ' + fail + ' sai');
process.exit(fail ? 1 : 0);
