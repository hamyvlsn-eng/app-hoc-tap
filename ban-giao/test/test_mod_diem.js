// Kiểm thử mô-đun A v0.7 (điểm lớp + giáo viên): máy chủ.
// node test_mod_diem.js <Code.js ghép gồm ModDiem.gs> <test.json> <bank.json>
// Dùng lại khung giả lập Apps Script của test_api.js (phần trước dòng "const run").
const fs = require('fs'), path = require('path');
const src = fs.readFileSync(path.join(__dirname, 'test_api.js'), 'utf8');
const khung = src.slice(0, src.indexOf('const run = s =>'));
const duoi = `
const setNow = v => { now = v; }, getNow = () => now;
return { run: s => vm.runInContext(s, ctx), ctx, db, props, cacheStore, setNow, getNow, crypto };
`;
const M = new Function('require', 'process', 'console', '__dirname', khung + duoi)(require, process, console, __dirname);
const { run, ctx, db, props, cacheStore, setNow, getNow, crypto } = M;

let ok = 0, fail = 0;
const eq = (a, b, m) => { if (JSON.stringify(a) === JSON.stringify(b)) ok++; else { fail++; console.log('SAI:', m, JSON.stringify(a), '!=', JSON.stringify(b)); } };
const throws = (f, re, m) => { try { f(); fail++; console.log('SAI (không báo lỗi):', m); } catch (e) { if (re.test(e.message)) ok++; else { fail++; console.log('SAI lỗi:', m, e.message); } } };
const sha = s => crypto.createHash('sha256').update(s, 'utf8').digest('hex');

/* các em mẫu đều đã từng đăng nhập (em chưa đăng nhập bị ẩn khỏi bảng lớp phía học sinh: kiểm riêng ở cuối) */
for (let i = 1; i <= 9; i++) props['DN_HS000' + i] = '2026-11-01 08:00:00';

/* ---- Hàm thuần: đọc chat Zoom 2 dạng ---- */
const DOC0 = run('docChatZoom_'), DOC = (a, b, c) => DOC0(a, b, c).map(x => ({ ten: x.ten, soTin: x.soTin, soBo: x.soBo + x.soNc }));
const dang1 = [
  '16:00:01\tFrom  Nguyễn Văn An  to  Everyone:',
  '\tem chào thầy',
  '16:00:09\tFrom  Nguyễn Văn An  to  Everyone:',
  '\tem nghe rõ ạ',
  '16:01:00\tFrom  Thầy Giáo  to  Everyone:',
  '\tcác em chú ý',
  '16:02:00\tFrom  Minh Anh  to  Me (Direct Message):',
  '\tem xin phép',
  '16:02:30\tFrom  Cô Lan  to  Everyone:',
  '\tchào cả lớp',
  '16:03:00\tFrom  Minh Châu  to  Hoa (Privately):',
  '\tem hiểu rồi',
  '16:03:10\tFrom  GV Hoa  to  Everyone:',
  '\tok'
].join('\r\n');
eq(DOC(dang1), [{ ten: 'Nguyễn Văn An', soTin: 0, soBo: 2 }, { ten: 'Minh Anh', soTin: 0, soBo: 1 }, { ten: 'Minh Châu', soTin: 0, soBo: 1 }], 'zoom dang 1 (to Everyone/DM/Privately, bo GV; chao hoi khong tinh)');
const dang2 = [
  '﻿16:00:01\t From  Nguyễn Văn An : em chào thầy',
  '16:00:09\t From  Nguyễn Văn An : có to  Everyone: trong tin nhắn',
  '16:01:00\t From  thầy Tuấn : ok',
  '16:01:10\t From  Linh Zoom (10A) : dạ',
  '16:01:15\t From  linh zoom (10a) : dạ 2',
  'dòng rác không phải tin',
  '\t tiếp tục tin dài dòng 2'
].join('\n');
eq(DOC(dang2), [{ ten: 'Nguyễn Văn An', soTin: 1, soBo: 1 }, { ten: 'Linh Zoom (10A)', soTin: 1, soBo: 1 }], 'zoom dang 2 cung dong, gop khong phan biet hoa thuong; "dạ" khong tinh');
eq(DOC(''), [], 'rong');
eq(DOC(dang1 + '\n' + dang2).map(x => x.soTin), [1, 0, 0, 1], 'tron 2 dang');
eq(DOC('16:00:01\tFrom  Hoa  to  Everyone:\n\tx', ['hoa']), [], 'bo ten GV theo danh sach');
/* lọc spam */
const spam = [
  '19:00:00\tFrom  An  to  Everyone:', '\tA',
  '19:00:02\tFrom  An  to  Everyone:', '\tB',            // dồn dập (< 5 giây)
  '19:00:03\tFrom  An  to  Everyone:', '\t😀😀',          // emoji
  '19:00:30\tFrom  An  to  Everyone:', '\tA',            // lặp lại tin trước
  '19:01:00\tFrom  An  to  Everyone:', '\t5 m/s',        // hợp lệ
  '19:01:10\tFrom  An  to  Everyone:', '\tokkk',         // từ đệm
  '19:01:20\tFrom  An  to  Everyone:', '\thahaha',       // cười
  '19:01:30\tFrom  An  to  Everyone:', '\tReacted to "5 m/s" with 👍',
  '19:01:40\tFrom  An  to  Everyone:', '\t???',
  '19:02:00\tFrom  An  to  Everyone:', '\tvì vật chuyển động thẳng đều',
  '19:02:05\tFrom  Bình  to  Everyone:', '\tA',          // trả lời giống bạn khác: vẫn tính
  '19:02:20\tFrom  Bình  to  Everyone:', '\tdạ em chào thầy ạ',
  '19:02:30\tFrom  Bình  to  Everyone:', '\tC',
].join('\n');
eq(DOC(spam), [{ ten: 'An', soTin: 3, soBo: 6 }, { ten: 'Bình', soTin: 2, soBo: 1 }], 'loc spam: don dap, emoji, lap, tu dem, cuoi, dau cham hoi (react khong tinh spam)');
eq(DOC0(spam)[0].soCx, 1, 'react: dem rieng');
eq(DOC(spam, [], { giay: 0 })[0].soTin, 4, 'giay = 0: khong loc don dap');
{
  const K = run('ddKhoaTin_');
  eq(K('Khoa chim XOÀIIII!!'), 'khoa chim xoaii', 'khoa tin: bo dau, gop chu lap');
  const bo = {}; ['ai choi chess com', 'chess com hay', 'tui choi chess', 'mn hay nghe nhac'].forEach(k => bo[k] = 1);
  eq(run('ddTuKhoaSpam_')(bo, { 'nghe nhac la gi': 1 }), ['chess'], 'tu khoa spam: >= 3 cau, khong co trong cau tich');
  const hoc = { bo: { 'khoa chim xoai': 1 }, tl: { 'vi vat dung yen': 1 }, tuKhoa: ['chess'] };
  const t = ['khoa chim xoài', 'vì vật đứng yên', 'ai chơi chess không', 'chess 5 m/s', 'vật rơi tự do'].map((x, i) => '20:0' + i + ':00\tFrom  An  to  Everyone:\n\t' + x).join('\n');
  eq(DOC0(t, [], { hoc })[0].tin.map(x => x.loai), ['bo', 'tl', 'bo', 'tl', 'tl'], 'hoc tu thay co: bo / tich / tu khoa (tru cau co so)');
}

eq(JSON.parse(JSON.stringify(run('ddNoiNhieu_')([1, 2, 0, 3, 14], 2, 5))), { tb: 4, nguong: 8, co: [false, false, false, false, true] }, 'noi chuyen nhieu: vuot 2 lan TB');
eq(run('ddNoiNhieu_')([6, 0], 2, 5).co, [false, false], 'noi chuyen nhieu: lop qua it em thi khong gan');
eq(run('ddNoiNhieu_')([0, 0, 1, 4], 2, 5).co, [false, false, false, false], 'noi chuyen nhieu: duoi toi thieu');

{
  const cx = ['Đã phản ứng với "bệnh ch" bằng 🙏', 'Đã xóa 👍 khỏi "nghỉ ngờ cheatti..."', 'Đã xoá 👎 khỏi "tui 125"', 'Trả lời "ai chơi chess.com..."',
    'Removed a 👍 reaction from "5 m/s"', 'em cũng vậy', '12 N'];
  const t = cx.map((x, i) => '20:0' + i + ':00\tFrom  An  to  Everyone:\n\t' + x).join('\n');
  eq(DOC0(t, [], {})[0].tin.map(x => x.loai), ['cx', 'cx', 'cx', 'bo', 'cx', 'tl', 'tl'], 'tha cam xuc / go cam xuc: khong tinh, khong spam; chi trich dan: spam');
  const lap = ['Đã phản ứng với "5 m/s" bằng 👍', 'Đã xóa 👍 khỏi "5 m/s"', 'Đã phản ứng với "5 m/s" bằng 👍', 'Đã phản ứng với "5 m/s" bằng ❤️', 'Reacted to "câu 2 là B" with 👍']
    .map((x, i) => '20:1' + i + ':00\tFrom  An  to  Everyone:\n\t' + x).join('\n');
  const r = DOC0(lap, [], {})[0];
  eq(r.tin.map(x => x.loai), ['cx', 'cx', 'bo', 'bo', 'cx'], 'react lai cung 1 tin: tu lan 2 la spam; tin khac thi khong');
  eq([r.soCx, r.soBo], [3, 2], 'react lap: dem spam');
}

eq(DOC('19:00:00\tFrom  An  to  Everyone:\n\tem hiểu', [], { tuBo: ['hiểu'] })[0], { ten: 'An', soTin: 0, soBo: 1 }, 'tu bo them trong cau hinh');
/* lệnh cộng/trừ của thầy cô trong chat */
const LENH = run('docLenhGvZoom_');
const chatLenh = [
  '19:10:00\tFrom  Siêu Nhẩm Vật Lý  to  Everyone:', '\t-1 Minh Anh nói chuyện riêng',
  '19:11:00\tFrom  Siêu Nhẩm Vật Lý  to  Everyone:', '\t+2 Gia Bảo: trả lời hay',
  '19:12:00\tFrom  Thầy Nam  to  Everyone:', '\ttrừ 1 Minh Anh, Khánh Linh: không bật cam',
  '19:13:00\tFrom  Bình  to  Everyone:', '\t-5 Minh Anh',
  '19:14:00\tFrom  Siêu Nhẩm Vật Lý  to  Everyone:', '\tcác em làm câu 2',
  '19:15:00\tFrom  Siêu Nhẩm Vật Lý  to  Everyone:', '\tcộng 3 điểm Hà An',
].join('\n');
eq(LENH(chatLenh, ['Siêu Nhẩm Vật Lý']).map(l => [l.diem, l.ten, l.lyDo]),
  [[-1, 'Minh Anh nói chuyện riêng', ''], [2, 'Gia Bảo', 'trả lời hay'], [-1, 'Minh Anh', 'không bật cam'], [-1, 'Khánh Linh', 'không bật cam'], [3, 'Hà An', '']],
  'lenh cua GV: -1/+2/tru/cong, tach nhieu ten; bo lenh cua hoc sinh');
eq(DOC(chatLenh, ['Siêu Nhẩm Vật Lý']).map(x => x.ten), ['Bình'], 'ten Zoom GV khong tinh diem tra loi');
const GL = run('ddGhepLenh_');
const lopL = [{ ma: 'A', hoTen: 'Ngô Minh Anh' }, { ma: 'B', hoTen: 'Nguyễn Gia Bảo' }, { ma: 'C', hoTen: 'Trần Gia Bảo' }, { ma: 'D', hoTen: 'Lê Hà An' }];
eq(GL('Minh Anh nói chuyện riêng', true, lopL), { ma: 'A', lyDo: 'nói chuyện riêng' }, 'ghep lenh: tach ten va ly do');
eq(GL('Gia Bảo', false, lopL).ma, '', 'ghep lenh: 2 em trung ten -> de thay chon');
eq(GL('Trần Gia Bảo', false, lopL).ma, 'C', 'ghep lenh: ho ten day du');
eq(GL('An', false, lopL).ma, 'D', 'ghep lenh: 1 chu ten duy nhat');
/* bảng phân công giáo viên */
const dsLop27 = ['Lý Hoá Sinh 6ONL1','Lý Hoá Sinh 6ONL2','Lý 7ONL1','Hoá Sinh 7ONL1','Lý 7ONL2','Hoá Sinh 7ONL2','Lý 7ONL3','Hoá Sinh 7ONL3','Lý 8ONL1','Hoá Sinh 8ONL1','Lý 8ONL2','Hoá Sinh 8ONL2','Lý 8ONL3','Hoá Sinh 8ONL3','Lý 9ONL1','Hoá Sinh 9ONL1','Lý 9ONL2','Hoá Sinh 9ONL2','Lý 9ONL3','Hoá Sinh 9ONL3','Lý 9ONL4','Hoá Sinh 9ONL4','Hoá Sinh 9ONL5','Lý 9A','Hoá Sinh 9A','Lý 9B','Hoá Sinh 9B'];
const CL = run('pcChuanLop_');
eq(['VL 8ONL 1','HS 7ONL 1','6ONL 2','HS 9A','VL8A','HS 8A','VL 9ONL 4'].map(x => CL(x, dsLop27)),
  ['Lý 8ONL1','Hoá Sinh 7ONL1','Lý Hoá Sinh 6ONL2','Hoá Sinh 9A','','','Lý 9ONL4'], 'chuan ten lop phan cong');
const pcRows = [['Thứ','Tên Lớp','Ca Học','Email Người Phụ Trách','Giáo viên','Tên Người Phụ Trách'],
  ['Thứ 2','HS 7ONL 1','Tối','hai@x','Cô Hà My','Trần Duy Hải'],
  ['Thứ 2','HS 8ONL 2','Tối','nhat@x','Cô Kim Oanh','Pham Trần Đức Nhật'],
  ['Thứ 2','VL 9ONL 3','Tối','hamy@x','Cô Hà My','Cô Hà My'],
  ['CN','VL 8ONL 2','Tối','nhat@x','Cô Kim Oanh','Phạm Trần Đức Nhật'],
  ['T7','VL8A','Chiều','oanh@x','Cô Kim Oanh','Cô Kim Oanh']];
const pc = run('pcDocPhanCong_')(pcRows, dsLop27);
eq(pc.nguoi.map(p => [p.ten, p.vaiTro, p.lop.join('|'), p.email]), [
  ['Hà My', 'Giáo viên', 'Hoá Sinh 7ONL1|Lý 9ONL3', 'hamy@x'],
  ['Trần Duy Hải', 'Phụ trách', 'Hoá Sinh 7ONL1', 'hai@x'],
  ['Kim Oanh', 'Giáo viên', 'Hoá Sinh 8ONL2|Lý 8ONL2', 'oanh@x'],
  ['Pham Trần Đức Nhật', 'Phụ trách', 'Hoá Sinh 8ONL2|Lý 8ONL2', 'nhat@x']], 'gom lop theo nguoi, bo danh xung, gop ten go nham dau');
eq(pc.khongKhop, ['VL8A'], 'lop khong co trong tab Lop');
eq(/^\d{6}$/.test(run('pcMatKhau_()')), true, 'mat khau 6 so');

/* ---- Dữ liệu ---- */
run('caiDat()');
const hsRows = db.getSheetByName('HocSinh').rows;
[['HS0001', 'Nguyễn Văn An', 'Lớp TEST'], ['HS0002', 'Trần Minh Anh', 'Lớp TEST'], ['HS0003', 'Lê Thị Bình', 'Lớp TEST'],
 ['HS0004', 'Phạm Minh Châu', 'Lớp TEST'], ['HS0006', 'Đỗ Minh Anh', 'Lớp TEST'], ['HS0005', 'Võ Hoàng Dũng', 'Lớp B'],
 ['HS0007', 'Em Đã Nghỉ', 'Lớp TEST']].forEach((x, i) => hsRows.push([x[0], x[1], x[2], '', 'pin' + i, x[0] === 'HS0007' ? 'Nghỉ' : '', '']));
const tokHs = run("kyToken_('HS0001','pin0')"), tokHs2 = run("kyToken_('HS0002','pin1')");
const hs1 = { ma: 'HS0001', hoTen: 'Nguyễn Văn An', lop: 'Lớp TEST' };
const T = n => db.getSheetByName(n);

/* Đọc không tạo tab, không ghi */
const DL = run('modDuLieuDiem_');
eq(DL(hs1, {}), { tuan: 0, thang: 0, tong: 0, hang: 1, siSo: 5, moi: [], lop: 'Lớp TEST', lops: ['Lớp TEST'], theoLop: [], ganDay: [] }, 'chua co du lieu: 5 em dang hoc (bo em nghi)');
eq([T('DiemLop'), T('LoaiDiem'), T('GiaoVien')], [null, null, null], 'doc khong tao tab');
eq(run('modDuLieu_')(hs1, {}).Diem.siSo, 5, 'modDuLieu_ gan d.mod.Diem');
eq(run('MOD_DS').indexOf('Diem') >= 0, true, 'MOD_DS co Diem');

/* ---- Giáo viên: đăng nhập ---- */
run('ddDamBaoTab_(["GiaoVien"])');
eq(T('GiaoVien').rows[0], ['Ten', 'Lop', 'MatKhauBam', 'TrangThai', 'Ma', 'Email'], 'tieu de GiaoVien');
T('GiaoVien').rows.push(['Hoa', 'Lớp TEST', sha('Hoa:matkhau1'), ''], ['Quản Trị', '*', sha('Quản Trị:matkhau2'), ''],
  ['Bình GV', 'Lớp TEST, Lớp B', sha('Bình GV:matkhau3'), ''], ['Đã Nghỉ', '*', sha('Đã Nghỉ:matkhau4'), 'Nghỉ']);
const DN = run('gvDangNhap'), AUTH = run('gvAuth_');
const hoa = DN('Hoa', 'matkhau1'), qt = DN('quản trị', 'matkhau2'), bgv = DN('Bình GV', 'matkhau3');
eq([hoa.ten, hoa.lop, /^GV:Hoa\.[\w-]+$/.test(hoa.token)], ['Hoa', ['Lớp TEST'], true], 'dang nhap Hoa');
eq([qt.ten, qt.lop], ['Quản Trị', ['Lớp B', 'Lớp TEST']], 'dau * = moi lop dang co HS');
eq(bgv.lop, ['Lớp TEST', 'Lớp B'], 'nhieu lop phay ngan');
eq(AUTH(hoa.token), { ten: 'Hoa', lop: ['Lớp TEST'], tatCa: false }, 'gvAuth_');
throws(() => AUTH(hoa.token + 'x'), /Phiên đăng nhập giáo viên hết hạn\./, 'token gv gia');
throws(() => AUTH('GV:Hoa.abc'), /hết hạn/, 'chu ky sai');
throws(() => AUTH(tokHs), /hết hạn/, 'token hoc sinh khong dung cho gv');
throws(() => AUTH('GV:Ai do.xyz'), /hết hạn/, 'gv khong ton tai');
throws(() => DN('Đã Nghỉ', 'matkhau4'), /Sai tên hoặc mật khẩu/, 'gv da nghi');
throws(() => run('auth_')(hoa.token), /hết hạn/, 'token gv khong qua auth_ cua hoc sinh');
throws(() => run('modDiemLop')(hoa.token, 'tuan'), /hết hạn/, 'token gv goi ham hoc sinh');
/* khoá sau 5 lần sai */
for (let i = 0; i < 5; i++) throws(() => DN('Hoa', 'sai' + i), /Sai tên hoặc mật khẩu/, 'sai lan ' + (i + 1));
throws(() => DN('Hoa', 'matkhau1'), /sai quá nhiều lần/, 'khoa sau 5 lan, ke ca mat khau dung');
eq(DN('Quản Trị', 'matkhau2').ten, 'Quản Trị', 'khoa khong lan sang gv khac');
delete cacheStore['gvsai:hoa'];
eq(DN('Hoa', 'matkhau1').ten, 'Hoa', 'het khoa dang nhap lai');
throws(() => DN('Hoa', ''), /Sai tên/, 'mat khau rong');
delete cacheStore['gvsai:hoa'];

/* ---- gvLop ---- */
const LOP = run('gvLop');
const l0 = LOP(hoa.token, 'Lớp TEST', 'tuan');
eq(l0.ds.map(x => x.ma), ['HS0006', 'HS0004', 'HS0003', 'HS0002', 'HS0001'], 'xep theo ten bo dau, khong theo diem (2 em "Minh Anh" hien them ho)');
eq(l0.ds[3], { ma: 'HS0002', ten: 'Trần Minh Anh', linhVat: '', cap: 0, diem: 0, chuoi: 0, hoTen: 'Trần Minh Anh', tenGoi: '' }, 'o cua em');
eq([l0.lop, l0.ky, l0.tongLop, l0.loai.length], ['Lớp TEST', 'tuan', 0, 8], '8 loai diem mau');
eq(l0.loai.map(x => x.diem), [1, 2, 1, 1, 1, -1, -1, -1], '5 cong 3 tru');
eq(T('LoaiDiem').rows.length, 9, 'tab LoaiDiem co 8 dong mau');
throws(() => LOP(hoa.token, 'Lớp B', 'tuan'), /không phụ trách/, 'GV khong xem lop khac');
eq(LOP(bgv.token, 'Lớp B', 'tong').ds.map(x => x.ma), ['HS0005'], 'GV nhieu lop xem Lop B');

/* ---- gvCong ---- */
const CONG = run('gvCong'), DS = run('modDiemLop');
const c1 = CONG(hoa.token, 'Lớp TEST', ['HS0001'], 'PHATBIEU', '', 'trả lời hay');
eq([c1.so, /^L\w{10}$/.test(c1.maLan)], [1, true], 'cong 1 em, diem lay theo loai');
CONG(hoa.token, 'Lớp TEST', ['HS0002', 'HS0002'], 'BAITOT');
CONG(hoa.token, 'Lớp TEST', ['HS0002'], '', 3, 'thưởng thêm');
const cl = CONG(hoa.token, 'Lớp TEST', ['*LOP*'], 'DIENTHOAI', '', '');
eq(cl.so, 5, 'ca lop: moi em 1 dong, bo em nghi');
const dl = T('DiemLop').rows;
eq(dl[0], ['MaLan', 'ThoiGian', 'Lop', 'MaHS', 'Diem', 'MaLoai', 'GhiChu', 'Nguon', 'GiaoVien', 'Xoa', 'KhoaTuDong'], 'tieu de DiemLop');
eq(dl.filter(r => r[0] === cl.maLan).map(r => [r[3], r[4], r[5], r[7], r[8]]),
  ['HS0001', 'HS0002', 'HS0003', 'HS0004', 'HS0006'].map(m => [m, -1, 'DIENTHOAI', 'tay', 'Hoa']), 'dong cua lan cong ca lop chung maLan');
eq([typeof dl[1][1], dl[1][1], dl[1][9], dl[1][6]], ['string', '2026-11-19 10:00:00', '', 'trả lời hay'], 'ngay gio dang chu, Xoa trong');
eq(dl.filter(r => r[5] === 'TUY').length, 1, 'diem tuy y -> MaLoai TUY');
throws(() => CONG(hoa.token, 'Lớp B', ['HS0005'], 'BAITOT'), /không phụ trách/, 'GV khong cong lop khac');
throws(() => CONG(hoa.token, 'Lớp TEST', ['HS0005'], 'BAITOT'), /không thuộc lớp/, 'ma HS lop khac');
throws(() => CONG(hoa.token, 'Lớp TEST', ['HS0007'], 'BAITOT'), /không thuộc lớp/, 'em da nghi');
throws(() => CONG(hoa.token, 'Lớp TEST', [], 'BAITOT'), /Chưa chọn/, 'khong chon em');
throws(() => CONG(hoa.token, 'Lớp TEST', ['HS0001'], 'KHONGCO'), /không hợp lệ/, 'loai la');
throws(() => CONG(hoa.token, 'Lớp TEST', ['HS0001'], '', 0, ''), /khác 0/, 'diem 0');
throws(() => CONG(hoa.token, 'Lớp TEST', ['HS0001'], '', 1.5, ''), /số nguyên/, 'diem le');
throws(() => CONG(hoa.token, 'Lớp TEST', ['HS0001'], '', 999, ''), /tối đa/, 'diem qua lon');
throws(() => CONG(hoa.token + 'x', 'Lớp TEST', ['HS0001'], 'BAITOT'), /hết hạn/, 'token sai');
eq(CONG(qt.token, 'Lớp B', ['HS0005'], '', -2, 'ồn ào').so, 1, 'GV * cong lop B, diem am tuy y');
/* điểm tuần: HS1 = 1-1 = 0; HS2 = 2+3-1 = 4; HS3 = -1; HS4 = -1; HS6 = -1 */
const t = DS(tokHs, 'tuan');
eq(t.ds.map(x => [x.ma, x.diem]), [['HS0006', -1], ['HS0004', -1], ['HS0003', -1], ['HS0002', 4], ['HS0001', 0]], 'diem tuan sau khi cong (cache da lam moi)');
eq(t.tongLop, 0 + 4 - 3, 'tong lop');
eq(DS(tokHs, 'xyz').ky, 'tuan', 'ky la -> tuan');
eq(DS(tokHs, 'tong').lop, 'Lớp TEST', 'hoc sinh chi thay lop minh');
eq(DS(run("kyToken_('HS0005','pin5')"), 'tuan').ds.map(x => [x.ma, x.diem]), [['HS0005', -2]], 'lop B tach rieng');
eq([run('expCuaHs_')('HS0002').tong, run('expCuaHs_')('HS0003').tong], [4 * 5, 0], 'diem lop doi ra EXP (5 EXP/diem, EXP khong am)');
eq(['HS0002', 'HS0001', 'HS0003', 'HS0004', 'HS0006'].map(m => DL({ ma: m, hoTen: '', lop: 'Lớp TEST' }, {}).hang), [1, 2, 3, 3, 3], 'hang dong diem tinh nhu nhau');
eq(DL(hs1, {}).siSo, 5, 'siSo');

/* ---- Kỳ tuần / tháng / tổng ---- */
dl.push(['Lcu1', '2026-11-10 09:00:00', 'Lớp TEST', 'HS0001', 5, 'TUY', '', 'tay', 'Hoa', '']);
dl.push(['Lcu2', '2026-10-30 09:00:00', 'Lớp TEST', 'HS0001', 7, 'TUY', '', 'tay', 'Hoa', '']);
dl.push(['Lcu3', '2026-11-18 09:00:00', 'Lớp TEST', 'HS0001', 100, 'TUY', '', 'tay', 'Hoa', '2026-11-18 10:00:00']);
run('ddTangPhienBan_("Lớp TEST")');
const h1 = DL(hs1, {});
eq([h1.tuan, h1.thang, h1.tong], [0, 5, 12], 'tuan / thang (yyyy-MM) / tong, dong Xoa bi bo');
eq(DS(tokHs, 'thang').ds.find(x => x.ma === 'HS0001').diem, 5, 'modDiemLop thang');
eq(DS(tokHs, 'tong').ds.find(x => x.ma === 'HS0001').diem, 12, 'modDiemLop tong');
eq(h1.hang, 2, 'hang tinh theo diem tuan, khong theo tong');

/* ---- moi + modDiemDaXem ---- */
const moi0 = DL(hs1, {}).moi;
eq([moi0.length, moi0[moi0.length - 1].ten, moi0[moi0.length - 1].diem], [2, 'Dùng điện thoại', -1], 'moi: cac lan chua xem (HS1 co 2 dong tuan nay)');
eq(moi0[0], { maLan: c1.maLan, diem: 1, ten: 'Phát biểu', icon: '🙋', ghiChu: 'trả lời hay', thoiGian: '2026-11-19 10:00:00' }, 'noi dung moi');
const DX = run('modDiemDaXem');
eq(DX(tokHs), { ok: true }, 'da xem');
eq([props.DLX_HS0001, DL(hs1, {}).moi], ['2026-11-19 10:00:00', []], 'moc da xem, het moi');
eq(DL({ ma: 'HS0002', hoTen: '', lop: 'Lớp TEST' }, {}).moi.length, 3, 'em khac van con moi');
setNow(getNow() + 5000);
CONG(hoa.token, 'Lớp TEST', ['HS0001'], 'BAITOT');
eq(DL(hs1, {}).moi.map(x => [x.ten, x.diem, x.thoiGian]), [['Làm bài tốt', 2, '2026-11-19 10:00:05']], 'chi hien lan sau moc');
for (let i = 0; i < 12; i++) CONG(hoa.token, 'Lớp TEST', ['HS0003'], 'GIUPBAN');
eq(DL({ ma: 'HS0003', hoTen: '', lop: 'Lớp TEST' }, {}).moi.length, 10, 'moi toi da 10');
throws(() => DX(tokHs + 'x'), /hết hạn/, 'da xem can token');

/* ---- Hoàn tác + lịch sử ---- */
const HT = run('gvHoanTac'), LS = run('gvLichSu');
const before = DS(tokHs, 'tuan').ds.find(x => x.ma === 'HS0004').diem;
eq(HT(hoa.token, cl.maLan), { ok: true, so: 5 }, 'hoan tac ca lan cong ca lop');
eq(DS(tokHs, 'tuan').ds.find(x => x.ma === 'HS0004').diem, before + 1, 'diem hoan lai ngay (cache da lam moi)');
eq(dl.filter(r => r[0] === cl.maLan).every(r => r[9] === '2026-11-19 10:00:05'), true, 'danh dau Xoa bang gio xoa');
throws(() => HT(hoa.token, cl.maLan), /Không tìm thấy/, 'xoa lan thu 2');
throws(() => HT(hoa.token, 'Lkhongco'), /Không tìm thấy/, 'ma lan la');
const cx = CONG(hoa.token, 'Lớp TEST', ['HS0003'], 'CAUHOI');
throws(() => HT(bgv.token, cx.maLan), /Chỉ người đã cộng điểm/, 'GV khac khong phai nguoi cong khong xoa duoc');
const cb = CONG(qt.token, 'Lớp B', ['HS0005'], 'BAITOT');
throws(() => HT(hoa.token, cb.maLan), /không phụ trách/, 'GV khong xoa lop khac');
eq(HT(qt.token, cx.maLan).so, 1, 'GV * xoa duoc lan cua nguoi khac');
const ls = LS(hoa.token, 'Lớp TEST');
eq(ls.length <= 30, true, 'lich su toi da 30 lan');
eq(ls.some(x => x.maLan === cl.maLan || x.maLan === cx.maLan), false, 'lan da xoa khong co trong lich su');
eq(ls[0], { maLan: ls[0].maLan, thoiGian: '2026-11-19 10:00:05', giaoVien: 'Hoa', nguon: 'tay', ten: 'Giúp bạn', icon: '🤝', diem: 1, soEm: 1, tenEm: 'Thị Bình', dsEm: ['Thị Bình'], dsDiem: [1], ghiChu: ls[0].ghiChu }, 'lich su: moi nhat truoc');
eq(ls[ls.length - 1].maLan, c1.maLan, 'lich su co lan dau o cuoi');
throws(() => LS(hoa.token, 'Lớp B'), /không phụ trách/, 'lich su khong xem lop khac');
const clop = CONG(hoa.token, 'Lớp TEST', ['*LOP*'], 'VAOMUON');
eq(LS(hoa.token, 'Lớp TEST')[0], { maLan: clop.maLan, thoiGian: '2026-11-19 10:00:05', giaoVien: 'Hoa', nguon: 'tay', ten: 'Vào muộn', icon: '⏰', diem: -1, soEm: 5, tenEm: '', dsEm: LS(hoa.token, 'Lớp TEST')[0].dsEm, dsDiem: [-1, -1, -1, -1, -1], ghiChu: LS(hoa.token, 'Lớp TEST')[0].ghiChu }, 'lich su ca lop: soEm 5');
HT(hoa.token, clop.maLan);

/* ---- Zoom ---- */
const zoomTxt = [
  '16:00:01\tFrom  Nguyen Van An  to  Everyone:', '\tA', '16:00:07\tFrom  Nguyen Van An  to  Everyone:', '\t5 m/s',
  '16:00:09\tFrom  Thị Bình - Lớp 10  to  Everyone:', '\tB',
  '16:00:12\tFrom  Minh Anh  to  Everyone:', '\tC',
  '16:00:15\tFrom  Minh Châu  to  Everyone:', '\tđáp án D',
  '16:00:20\tFrom  Bin Bin  to  Everyone:', '\t12',
  '16:00:30\tFrom  Hoa  to  Everyone:', '\tcô nói',
  '16:00:40\tFrom  Thầy Tuấn  to  Everyone:', '\tthầy nói'
].join('\n');
const ZD = run('gvZoomDoc'), ZG = run('gvZoomGhi');
const z = ZD(hoa.token, 'Lớp TEST', zoomTxt);
eq(z.maBam, sha(zoomTxt), 'maBam = SHA-256 noi dung');
eq(ZD(hoa.token, 'Lớp TEST', zoomTxt.replace(/\n/g, '\r\n') + '\r\n  ').maBam, z.maBam, 'chuan hoa CRLF / khoang trang cuoi');
eq(z.daNhap, false, 'chua nhap');
eq(z.dong.map(d => [d.tenZoom, d.soTin, d.ma, d.cachGhep, d.diem]),
  [['Nguyen Van An', 2, 'HS0001', 'ten', 2], ['Thị Bình - Lớp 10', 1, 'HS0003', 'ten', 1], ['Minh Anh', 1, '', '', 1],
   ['Minh Châu', 1, 'HS0004', 'ten', 1], ['Bin Bin', 1, '', '', 1]], 'ghep khong dau / chua 2 chu cuoi; trung ten thi de trong; bo GV');
eq(z.dong[0].tenHs, 'Nguyễn Văn An', 'tenHs');
eq(z.dsHs.length, 5, 'dsHs cho o chon tay');
eq(z.dsHs[0], { ma: 'HS0002', ten: 'Trần Minh Anh', tenGoi: 'Trần Minh Anh' }, 'dsHs xep theo ten');
eq(T('ZoomBiDanh'), null, 'doc zoom khong tao tab');
throws(() => ZD(hoa.token, 'Lớp B', zoomTxt), /không phụ trách/, 'zoom lop khac');
/* cấu hình điểm */
T('CauHinh').rows.push(['ZOOM_DIEM_TOI_DA', 3], ['ZOOM_DIEM_CO_TIN', 1], ['ZOOM_DIEM_MOI_TIN', 1]);
eq(ZD(hoa.token, 'Lớp TEST', zoomTxt).dong.map(d => d.diem), [3, 2, 2, 2, 2], 'diem de xuat = min(toi da, co tin + moi tin * so tin)');
T('CauHinh').rows.length -= 3;
const zghi = [{ tenZoom: 'Nguyen Van An', ma: 'HS0001', diem: 1 }, { tenZoom: 'Minh Anh', ma: 'HS0002', diem: 2 }, { tenZoom: 'Bin Bin', ma: 'HS0003', diem: 1 }, { tenZoom: 'Không ghép', ma: '', diem: 1 }];
throws(() => ZG(hoa.token, 'Lớp TEST', 'khong-phai-ma-bam', zghi), /không hợp lệ/, 'maBam sai dinh dang');
throws(() => ZG(hoa.token, 'Lớp TEST', z.maBam, [{ tenZoom: 'x', ma: 'HS0005', diem: 1 }]), /không thuộc lớp/, 'zoom ma lop khac');
throws(() => ZG(hoa.token, 'Lớp TEST', z.maBam, [{ tenZoom: 'x', ma: '', diem: 1 }]), /Chưa có em nào/, 'khong co em nao');
const hsBefore = DS(tokHs, 'tuan').ds.find(x => x.ma === 'HS0003').diem;
const zr = ZG(hoa.token, 'Lớp TEST', z.maBam, zghi);
eq([zr.so, /^Z\w{10}$/.test(zr.maLan)], [3, true], 'ghi zoom 3 em (bo dong chua ghep)');
eq(dl.filter(r => r[0] === zr.maLan).map(r => [r[3], r[4], r[5], r[6], r[7]]),
  [['HS0001', 1, 'ZOOM', 'Chat Zoom: Nguyen Van An', 'zoom'], ['HS0002', 2, 'ZOOM', 'Chat Zoom: Minh Anh', 'zoom'], ['HS0003', 1, 'ZOOM', 'Chat Zoom: Bin Bin', 'zoom']], 'dong DiemLop tu zoom');
eq(DS(tokHs, 'tuan').ds.find(x => x.ma === 'HS0003').diem, hsBefore + 1, 'diem zoom cong vao lop');
eq(T('ZoomBiDanh').rows.slice(1).map(r => [r[0], r[1], r[2]]), [['Lớp TEST', 'Minh Anh', 'HS0002'], ['Lớp TEST', 'Bin Bin', 'HS0003']], 'nho bi danh cho dong ghep tay (khong nho dong tu ghep duoc)');
eq([T('ZoomDaNhap').rows[1][0], T('ZoomDaNhap').rows[1][1], T('ZoomDaNhap').rows[1][3]], [z.maBam, 'Lớp TEST', 'Hoa'], 'ZoomDaNhap');
throws(() => ZG(hoa.token, 'Lớp TEST', z.maBam, zghi), /đã được cộng điểm rồi/, 'chong trung maBam');
throws(() => ZG(qt.token, 'Lớp TEST', z.maBam, zghi), /đã được cộng điểm rồi/, 'chong trung ke ca GV khac');
eq(dl.filter(r => r[7] === 'zoom').length, 3, 'khong ghi them khi bi tu choi');
const z2 = ZD(hoa.token, 'Lớp TEST', zoomTxt);
eq([z2.daNhap, z2.maBam], [true, z.maBam], 'daNhap = true khi doc lai');
eq(z2.dong.filter(d => d.cachGhep === 'nho').map(d => [d.tenZoom, d.ma, d.tenHs]), [['Minh Anh', 'HS0002', 'Trần Minh Anh'], ['Bin Bin', 'HS0003', 'Lê Thị Bình']], 'ghep theo bi danh da nho');
const z3 = ZD(hoa.token, 'Lớp TEST', zoomTxt + '\n16:05:00\tFrom  Minh Anh  to  Everyone:\n\ttiếp');
eq([z3.daNhap, z3.dong[2].soTin, z3.dong[2].ma], [false, 2, 'HS0002'], 'file moi khac maBam, bi danh dung lai');
ZG(hoa.token, 'Lớp TEST', z3.maBam, [{ tenZoom: 'Minh Anh', ma: 'HS0006', diem: 1 }]);
eq(T('ZoomBiDanh').rows.slice(1).map(r => r[2]), ['HS0006', 'HS0003'], 'doi ghep tay thi cap nhat bi danh, khong them dong');
eq(T('ZoomDaNhap').rows.length, 3, 'ZoomDaNhap 2 file');

/* ---- Quiz trên lớp ---- */
const QD = run('gvQuizDoc'), QG = run('gvQuizGhi');
const qdong = [{ ten: 'Nguyen Van An', diem: 8, toiDa: 10 }, { ten: 'Bin Bin', diem: 7450 }, { ten: 'Minh Châu', diem: 6 }, { ten: '  ', diem: 3 }, { ten: 'Ai Đó', diem: 'x' }];
const q = QD(hoa.token, 'Lớp TEST', qdong);
eq(q.dong.map(d => [d.ten, d.diem, d.toiDa, d.ma, d.cachGhep]),
  [['Nguyen Van An', 8, 10, 'HS0001', 'ten'], ['Bin Bin', 7450, 0, 'HS0003', 'nho'], ['Minh Châu', 6, 0, 'HS0004', 'ten'], ['Ai Đó', 0, 0, '', '']],
  'quiz: ghep ten (dung chung bi danh zoom), bo dong khong ten, diem loi = 0');
eq(q.daNhap, false, 'quiz chua nhap');
eq(T('QuizDaNhap'), null, 'doc quiz khong tao tab');
eq(QD(hoa.token, 'Lớp TEST', qdong.slice().reverse()).maBam, q.maBam, 'maBam quiz khong phu thuoc thu tu dong');
throws(() => QD(hoa.token, 'Lớp TEST', []), /Chưa đọc được/, 'quiz rong');
throws(() => QD(hoa.token, 'Lớp B', qdong), /không phụ trách/, 'quiz lop khac');
throws(() => QG(hoa.token, 'Lớp TEST', q.maBam, [{ ten: 'a', ma: 'HS0001', diem: 1, pt: 80 }, { ten: 'b', ma: 'HS0001', diem: 1, pt: 90 }], '', { nguong: 75 }), /ghép hai lần/, 'quiz 1 em 2 dong');
throws(() => QG(hoa.token, 'Lớp TEST', q.maBam, [{ ten: 'a', ma: 'HS0001', diem: 51, pt: 80 }], '', {}), /tối đa/, 'quiz diem qua lon');
const qr = QG(hoa.token, 'Lớp TEST', q.maBam, [{ ten: 'Nguyen Van An', ma: 'HS0001', diem: 1, pt: 80 }, { ten: 'Ánh Dương', ma: 'HS0002', diem: 1, pt: 100 }], '', { ten: 'Ôn tập', nguong: 75 });
eq([qr.so, /^Q\w{10}$/.test(qr.maLan)], [2, true], 'ghi quiz 2 em');
eq(dl.filter(r => r[0] === qr.maLan).map(r => [r[3], r[4], r[5], r[6], r[7]]),
  [['HS0001', 1, 'QUIZ', 'Quiz "Ôn tập": đúng 80% (đạt từ 75%)', 'quiz'], ['HS0002', 1, 'QUIZ', 'Quiz "Ôn tập": đúng 100% (đạt từ 75%)', 'quiz']], 'dong DiemLop tu quiz');
eq(T('ZoomBiDanh').rows.slice(1).some(r => r[1] === 'Ánh Dương' && r[2] === 'HS0002'), true, 'quiz nho bi danh ghep tay');
throws(() => QG(hoa.token, 'Lớp TEST', q.maBam, [{ ten: 'x', ma: 'HS0004', diem: 1, pt: 90 }], '', {}), /đã được cộng điểm rồi/, 'quiz chong trung');
eq(QD(hoa.token, 'Lớp TEST', qdong).daNhap, true, 'quiz daNhap khi doc lai');
eq(LS(hoa.token, 'Lớp TEST')[0].nguon, 'quiz', 'lich su co nguon quiz');
eq(run('qzPhanTram_')([{ diem: 8, toiDa: 10 }, { diem: 50 }, { diem: 100 }], 0), [80, 50, 100], 'phan tram: rieng / theo ban cao nhat');
eq(run('qzPhanTram_')([{ diem: 7500 }], 10000), [75], 'phan tram: theo diem toi da cua de');

/* ---- Lời nhắn sau quiz ---- */
const q2 = QD(hoa.token, 'Lớp TEST', [{ ten: 'Nguyen Van An', diem: 3, toiDa: 10 }, { ten: 'Thị Bình', diem: 2, toiDa: 10 }]);
const q2r = QG(hoa.token, 'Lớp TEST', q2.maBam, [], '', { nguong: 75, nhan: [{ ma: 'HS0001', noiDung: 'Bài vừa rồi con làm đạt 30%, 6/10 câu còn lại chưa làm' }, { ma: 'HS0001', noiDung: 'trùng' }] });
eq([q2r.so, q2r.soNhan], [0, 1], 'quiz: khong em nao dat van gui loi nhan (bo dong trung)');
eq(run('modDuLieuLoiNhan_')({ ma: 'HS0001' }).ds.map(x => [x.noiDung, x.gv, x.nguon]), [['Bài vừa rồi con làm đạt 30%, 6/10 câu còn lại chưa làm', 'Hoa', 'quiz']], 'em thay loi nhan');
eq(run('modDuLieuLoiNhan_')({ ma: 'HS0002' }).ds.length, 0, 'em khac khong thay');
throws(() => QG(hoa.token, 'Lớp TEST', sha('khac'), [], '', { nhan: [{ ma: 'HS0005', noiDung: 'a' }] }), /không thuộc lớp/, 'loi nhan ma lop khac');

/* ---- Nhớ tên ngay khi gán ---- */
const BN = run('gvBiDanhNho');
BN(hoa.token, 'Lớp TEST', 'bé su', 'HS0004');
eq(QD(hoa.token, 'Lớp TEST', [{ ten: 'Be Su', diem: 5 }]).dong[0].ma, 'HS0004', 'nho ten ngay khi gan (khong dau van khop)');
BN(hoa.token, 'Lớp TEST', 'bé su', 'HS0001');
eq(QD(hoa.token, 'Lớp TEST', [{ ten: 'bé su', diem: 5 }]).dong[0].ma, 'HS0001', 'gan lai thi cap nhat');
BN(hoa.token, 'Lớp TEST', 'Nguyen Van An', '');
eq(QD(hoa.token, 'Lớp TEST', [{ ten: 'Nguyen Van An', diem: 5 }]).dong[0].ma, '', 'xoa ghep thi khong tu ghep nua');
throws(() => BN(hoa.token, 'Lớp TEST', 'x', 'HS0005'), /không thuộc lớp/, 'nho ten: ma lop khac');

/* ---- Cổng goi() + datMatKhauGV ---- */
const G = run('goi');
eq(G('gvLop', [hoa.token, 'Lớp TEST', 'tuan']).lop, 'Lớp TEST', 'goi() nhan gvLop');
eq(G('modDiemLop', [tokHs2, 'tuan']).lop, 'Lớp TEST', 'goi() nhan modDiemLop');
eq(typeof run('datMatKhauGV'), 'function', 'datMatKhauGV co khai bao');
const traLoi = ['Cô Mai', 'Lớp B', 'abc12345'];
ctx.SpreadsheetApp.getUi = () => ({
  ButtonSet: { OK_CANCEL: 1 }, Button: { OK: 'OK' },
  prompt: () => { const v = traLoi.shift(); return { getSelectedButton: () => 'OK', getResponseText: () => v }; },
  alert: m => { eq(/Cô Mai/.test(m), true, 'thong bao sau khi dat mat khau'); }
});
run('datMatKhauGV()');
eq(T('GiaoVien').rows.filter(r => r[0] === 'Cô Mai').map(r => [r[1], r[2]]), [['Lớp B', sha('Cô Mai:abc12345')]], 'datMatKhauGV tao GV moi, luu bam(ten:mk)');
eq(DN('Cô Mai', 'abc12345').lop, ['Lớp B'], 'GV moi dang nhap duoc');
traLoi.push('cô mai', 'matkhaumoi6');
run('datMatKhauGV()');
eq([T('GiaoVien').rows.filter(r => r[0] === 'Cô Mai').length, DN('Cô Mai', 'matkhaumoi6').ten], [1, 'Cô Mai'], 'doi mat khau GV co san');

/* Zoom tiếng Việt và Zoom mới (tab) */
{
  const tz = run('docTinZoom_')('21:40:29 Từ An Nhiên : liên kết hóa học của em đâu\n21:41:40\t Từ trương thành đạt : em xg r cô\n21:42:00 Từ Hà An đến Mọi người : dạ\n21:43:00 From Gia Bảo to Everyone: em trả lời\n21:44:00\tMinh Anh:\tcâu B ạ');
  eq(tz.map(t => [t.ten, t.nd.trim()]), [['An Nhiên', 'liên kết hóa học của em đâu'], ['trương thành đạt', 'em xg r cô'], ['Hà An', 'dạ'], ['Gia Bảo', 'em trả lời'], ['Minh Anh', 'câu B ạ']], 'đọc chat Zoom tiếng Việt / tiếng Anh / kiểu tab');
}
/* Phân loại trả lời / nói chuyện (chat thật của lớp) */
{
  const chat = [
    '21:30:00 Từ Siêu Nhẩm Vật Lý : Câu 1: Một học sinh đi bộ 5,4 km trong 30 phút, tốc độ là bao nhiêu?',
    '21:30:20 Từ An Nhiên : C',
    '21:30:40 Từ trương thành đạt : 3 m/s',
    '21:31:00 Từ An Nhiên : vì quãng đường chia thời gian',
    '21:40:29 Từ An Nhiên : liên kết hóa học của em đâu',
    '21:41:40 Từ trương thành đạt : em xg r cô nhoaaaaaa',
    '21:41:44 Từ trương thành đạt : chào cô',
    '21:44:33 Từ An Nhiên : cô oi',
    '21:44:48 Từ An Nhiên : cô kéo xuống em chép hải trị được khum',
    '21:50:00 Từ An Nhiên : em thấy hay quá',
    '21:51:08 Từ An Nhiên : em chào cô nhe'
  ].join('\n');
  const kq = DOC0(chat, ['Siêu Nhẩm Vật Lý']);
  eq(kq.map(x => [x.ten, x.soTin, x.soNc, x.soBo]), [['An Nhiên', 2, 4, 1], ['trương thành đạt', 1, 1, 1]], 'chỉ tính tin trả lời, bỏ nói chuyện riêng');
  eq(kq[0].tin.map(t => t.loai), ['tl', 'tl', 'nc', 'nc', 'nc', 'nc', 'bo'], 'loại từng tin');
  const HT = run('ddTenHienThi_');
  const sx = o => Object.keys(o).sort().reduce((a, k) => (a[k] = o[k], a), {});
  eq(sx(HT([{ ma: 'A', hoTen: 'Nguyễn Minh Anh' }, { ma: 'B', hoTen: 'Trần Minh Anh' }, { ma: 'C', hoTen: 'Lê Thu Hà' }, { ma: 'D', hoTen: 'Minh Anh' }, { ma: 'E', hoTen: 'Phạm Gia Bảo' }], { E: 'Bảo Bối' })),
    { A: 'Nguyễn Minh Anh', B: 'Trần Minh Anh', C: 'Thu Hà', D: 'Minh Anh (D)', E: 'Bảo Bối' }, 'tên trùng thì thêm họ, vẫn trùng thì kèm mã; tên gọi riêng');
}
/* ---- Giao bộ đề cho lớp ---- */
{
  const gHoa = DN('Hoa', 'matkhau1').token;
  const API_ = run('API');
  const doc = run('docMauDe_')('[TN] Câu một?\nA. a\n*B. b\nC. c\nD. d\n[TN] Câu hai?\n*A. a\nB. b\nC. c\nD. d\n[TLN] Câu ba bằng mấy? => 3');
  if (!doc.cau.length) console.log('DOC', JSON.stringify(doc));
  const luu = run('gvDeLuu')(gHoa, run('JSON').parse(JSON.stringify(doc.cau)), 'Chương thử', 1, run('JSON').parse('{"boDe":"KT thử"}'));
  const ma3 = luu.ma, bd = { ma: luu.boDe };
  throws(() => run('gvGiaoDe')(gHoa, bd.ma, ['Lớp B'], '', 1, true), /không phụ trách/, 'giao lop khong phu trach');
  const g = run('gvGiaoDe')(gHoa, bd.ma, ['Lớp TEST'], '', 1, false);
  eq(g.ma, 'GD001', 'ma giao');
  const ds = run('deGiaoCuaHs_')(run("timHs_('HS0001')"), []);
  eq([ds.length, ds[0].soCau, ds[0].conLuot], [1, 3, true], 'hs thay de giao');
  eq(run('deGiaoCuaHs_')(run("timHs_('HS0005')"), []).length, 0, 'lop khac khong thay');
  const de = API_.layDe(tokHs, '@giao:GD001');
  eq([de.cau.length, de.cau.map(c => c.maCau).join(','), /\[GD001\]$/.test(de.chuong)], [3, ma3.join(','), true], 'lay de giao: du cau, dung thu tu');
  API_.nopBai(tokHs, de.maLuot, {}, de.ve, run('JSON').parse('{"lan":2,"giay":31,"tuNop":false}'));
  throws(() => API_.layDe(tokHs, '@giao:GD001'), /đủ 1 lần/, 'het luot');
  const kq = run('gvGiaoDeKq')(gHoa, 'GD001');
  eq([kq.em.length, kq.em.filter(e => e.soLanLam).length, kq.em[0].ma], [5, 1, 'HS0001'], 'ket qua giao: 5 em, 1 em da lam xep dau');
  eq(run('gvGiaoDeDs')(gHoa).ds[0].daLam, 1, 'danh sach giao co tien do');
  eq([kq.em[0].roiLan, kq.em[0].roiGiay, kq.em[0].tuNop], [2, 31, false], 'ket qua giao: so lan roi bai');
  run('gvGiaoDeThu')(gHoa, 'GD001');
  eq(run('deGiaoCuaHs_')(run("timHs_('HS0002')"), []).length, 0, 'thu hoi: hs khong thay');
}

// Chuỗi ngày luyện trên ô học sinh (màn giáo viên): luyện hôm nay/hôm qua còn giữ, lâu hơn thì đứt
eq(run('ddChuoiConHan_')(12, '2026-12-14', '2026-12-14'), 12, 'chuoi: luyen hom nay');
eq(run('ddChuoiConHan_')(5, '2026-12-13', '2026-12-14'), 5, 'chuoi: luyen hom qua');
eq(run('ddChuoiConHan_')(5, '2026-12-12', '2026-12-14'), 0, 'chuoi: dut');
eq(run('ddChuoiConHan_')(0, '', '2026-12-14'), 0, 'chuoi: chua luyen');

// Học sinh xem lại các lần được cộng/trừ điểm (45 ngày, mới trước, bỏ dòng 0 điểm)
(function () {
  const dong = [
    { maLan: 'a', thoiGian: '2026-12-12 19:00:00', lop: 'L', ma: 'HS1', diem: 1, maLoai: 'PB', ghiChu: '' },
    { maLan: 'b', thoiGian: '2026-12-09 19:00:00', lop: 'L', ma: 'HS1', diem: -1, maLoai: 'VM', ghiChu: '' },
    { maLan: 'c', thoiGian: '2026-10-01 19:00:00', lop: 'L', ma: 'HS1', diem: 2, maLoai: 'PB', ghiChu: '' },
    { maLan: 'd', thoiGian: '2026-12-12 19:00:00', lop: 'L', ma: 'HS2', diem: 1, maLoai: 'PB', ghiChu: '' },
    { maLan: 'e', thoiGian: '2026-12-13 19:00:00', lop: 'L', ma: 'HS1', diem: 0, maLoai: 'PB', ghiChu: '' }];
  const loai = [{ ma: 'PB', ten: 'Phát biểu', icon: '🙋', diem: 1, bat: true }, { ma: 'VM', ten: 'Vào muộn', icon: '⏰', diem: -1, bat: true }];
  const r = run('ddGanDayHs_')(run('JSON').parse(JSON.stringify(dong)), 'HS1', run('JSON').parse(JSON.stringify(loai)), '2026-12-14');
  eq(r.length, 2, 'gan day: 2 dong');
  eq(r[0].ngay + r[0].ten, '2026-12-12Phát biểu', 'gan day: moi truoc');
  eq(r[1].diem, -1, 'gan day: co tru diem');
})();

// Em chưa từng vào app: bảng lớp phía học sinh ẩn tên + điểm, xếp cuối, không tính vào tổng lớp
{
  const AN = run('ddAnChuaVao_');
  const r = AN({ ky: 'tuan', lop: 'L', tongLop: 9, ds: [{ ma: 'A', ten: 'An', diem: 2 }, { ma: 'B', ten: 'Bình', diem: 5 }, { ma: 'C', ten: 'Chi', diem: 2 }] }, { A: 1 }, 'C');
  eq(JSON.parse(JSON.stringify(r)), { ky: 'tuan', lop: 'L', tongLop: 4, ds: [{ ma: 'A', ten: 'An', diem: 2 }, { ma: 'C', ten: 'Chi', diem: 2 }, { an: true, ma: '', ten: 'Bình', diem: 0, cap: 0, linhVat: '', chuoi: 0, nhan: 'Chưa đăng nhập' }], chuaVao: 1 }, 'an em chua dang nhap (em minh luon hien)');
}
/* ---- Khiếu nại câu hỏi ---- */
run("nganHang_ = function () { return [{ MaCau: 'QKN1', Chuong: 'Chương X', Loai: 'TN', De: 'Đề thử khiếu nại', LuaChon: '[]', DapAn: 'A', Nguon: 'Hoa', Bat: 'TRUE', Lop: '8', Mon: 'Vật lý' }]; }");
const KN = run('modKhieuNai');
throws(() => KN(tokHs, 'QKN1', [], ''), /lí do/, 'khieu nai: phai chon li do');
throws(() => KN(tokHs, 'QKN1', ['khac'], ''), /ghi rõ/, 'khieu nai: loi khac phai ghi');
throws(() => KN(tokHs, 'KHONGCO', ['dapan'], ''), /Không thấy/, 'khieu nai: cau khong co');
eq(KN(tokHs, 'QKN1', ['dapan', 'xyz'], ' sai roi ').ok, true, 'khieu nai gui duoc');
eq(KN(tokHs, 'QKN1', ['lop'], '').capNhat, true, 'gui lai cung cau thi cap nhat');
KN(tokHs2, 'QKN1', ['dapan'], '');
eq(run('modDuLieuKhieuNai_')({ ma: 'HS0001' }).cho, ['QKN1'], 'em thay cau da khieu nai');
const knDs = run('gvKhieuNaiDs')(hoa.token, 'cho');
eq([knDs.soCho, knDs.ds.length, knDs.ds[0].khieuNai.length, knDs.ds[0].lyDo['Đáp án sai']], [2, 1, 2, 1], 'gv thay khieu nai gop theo cau');
eq(run('gvKhieuNaiXuLy')(hoa.token, 'QKN1', 'sua', '').so, 2, 'xu ly dong ca 2 khieu nai');
eq(run('gvKhieuNaiDs')(hoa.token, 'cho').soCho, 0, 'het khieu nai cho');
eq(run('modDuLieuLoiNhan_')({ ma: 'HS0002' }).ds.some(x => /đã xem và sửa/.test(x.noiDung) && x.nguon === 'khieunai'), true, 'em nhan loi nhan sau khi xu ly');
throws(() => run('gvKhieuNaiXuLy')(hoa.token, 'QKN1', 'dung', ''), /không còn/, 'xu ly lai bao loi');

/* ---- Học sinh vào app lần đầu ---- */
eq(run('vmTenGoi_')('Nguyễn Minh Du'), 'Minh Du', 'ten goi 2 chu cuoi');
run("PropertiesService.getScriptProperties().setProperty('MOI_HS0002', '')");
run("vmDaTungVao_ = function (ma) { return ma !== 'HS0002'; }");
run('modDuLieuVaoMoi_')(run("timHs_('HS0002')"));
run('modDuLieuVaoMoi_')(run("timHs_('HS0002')"));
const vmDs = run('gvVaoMoi')(hoa.token).ds;
eq([vmDs.length, vmDs[0] && vmDs[0].ma], [1, 'HS0002'], 'gv thay em moi vao (chi 1 lan)');
run('modDuLieuVaoMoi_')(run("timHs_('HS0001')"));
eq(run('gvVaoMoi')(hoa.token).ds.length, 1, 'em cu khong bao');
throws(() => run('gvVaoMoiChao')(hoa.token, vmDs[0].id, ''), /lời chào/, 'chao phai co noi dung');
eq(run('gvVaoMoiChao')(hoa.token, vmDs[0].id, 'Chào mừng con!').ok, true, 'gui loi chao');
eq(run('modDuLieuLoiNhan_')({ ma: 'HS0002' }).ds.some(x => x.noiDung === 'Chào mừng con!'), true, 'em nhan loi chao');
eq(run('gvVaoMoi')(hoa.token).ds.length, 0, 'da chao thi an');

eq([run('vmThuHai_')('2026-12-15'), run('vmThuHai_')('2026-12-14'), run('vmThuHai_')('2026-12-21')], ['2026-12-14', '2026-12-14', '2026-12-21'], 'thu hai cua tuan');
(function () { const tk = run('qtThongKeVaoApp_')(); eq([tk.tuan.length, tk.tong >= tk.daVao, tk.lop.length > 0], [8, true, true], 'thong ke vao app'); })();
eq([0, 1, 2, 3].map(n => run('phatRoiBai_')(n, {})), [0, 0, 5, 15], 'phat roi bai: lan 1 khong tru, lan 2 -5, lan 3 -10');
eq(run('qtLvAnhDat_')('dragon', 0, 'https://x.y/a.png').dragon['0'], 'https://x.y/a.png', 'dat anh linh vat');
eq(run('qtLvAnhDat_')('dragon', 0, '').dragon, undefined, 'xoa anh linh vat');
throws(() => run('qtLvAnhDat_')('xyz', 0, 'https://a.b/c.png'), /không hợp lệ/, 'linh vat sai');
(function () {
  const r = run('qtLvMoi_')('them', { n: 'Cáo lửa', ic: '🦊', st: 'Cáo con\nCáo nhỏ' });
  const m = r.moi[r.moi.length - 1];
  eq([m.n, m.st[0], m.st[2], m.st.length], ['Cáo lửa', 'Cáo con', 'Cáo lửa 3', 10], 'them linh vat moi');
  eq(run('modLvDs')().moi.some(x => x.id === m.id), false, 'chua co anh muc 1 thi em chua chon duoc');
  throws(() => run('modLinhVatChon')(tokHs, m.id), /không hợp lệ/, 'em chua chon duoc linh vat chua co anh');
  run('qtLvAnhDat_')(m.id, 0, 'https://x.y/cao.png');
  eq(run('modLvDs')().moi.some(x => x.id === m.id), true, 'co anh thi hien cho em');
  run('modLinhVatChon')(tokHs, m.id);
  eq(run('modLinhVatCongKhai_')('HS0001'), m.id, 'em chon linh vat moi');
  run('qtLvMoi_')('an', { id: m.id, an: true });
  eq([run('modLvDs')().moi.some(x => x.id === m.id), run('modLinhVatCongKhai_')('HS0001')], [false, m.id], 'an: em moi khong chon duoc, em dang dung van giu');
})();
console.log('mod_diem: ' + ok + ' dung, ' + fail + ' sai');
process.exit(fail ? 1 : 0);
