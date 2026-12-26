// Kiểm thử mô-đun T v0.8 (điểm lớp tự động) + đồng bộ 1 lớp.
// node test_mod_tudong.js <Code.js ghép gồm ModTuDong.gs> <test.json> <bank.json>
// Dùng lại khung giả lập Apps Script của test_api.js (phần trước dòng "const run").
const fs = require('fs'), path = require('path');
const src = fs.readFileSync(path.join(__dirname, 'test_api.js'), 'utf8');
const khung = src.slice(0, src.indexOf('const run = s =>'));
const duoi = `
const setNow = v => { now = v; };
return { run: s => vm.runInContext(s, ctx), ctx, db, props, cacheStore, setNow, crypto, classBook };
`;
const M = new Function('require', 'process', 'console', '__dirname', khung + duoi)(require, process, console, __dirname);
const { run, db, cacheStore, setNow, crypto, classBook } = M;

let ok = 0, fail = 0;
const eq = (a, b, m) => { if (JSON.stringify(a) === JSON.stringify(b)) ok++; else { fail++; console.log('SAI:', m, JSON.stringify(a), '!=', JSON.stringify(b)); } };
const throws = (f, re, m) => { try { f(); fail++; console.log('SAI (không báo lỗi):', m); } catch (e) { if (re.test(e.message)) ok++; else { fail++; console.log('SAI lỗi:', m, e.message); } } };
const sha = s => crypto.createHash('sha256').update(s, 'utf8').digest('hex');
const T = n => db.getSheetByName(n);

/* ---------- Hàm thuần ---------- */
const NB = run('tdNgayBuoi_');
eq([NB('2026-11', '9'), NB('2026-11', '09/11'), NB('2026-11', '9/11/2026'), NB('2026-01', '30/12'), NB('2026-12', '2/1'), NB('2026-11', ''), NB('2026-11', 'abc'), NB('2026-11', '40')],
  ['2026-11-09', '2026-11-09', '2026-11-09', '2025-12-30', '2027-01-02', '', '', ''], 'tdNgayBuoi_');

const QT = run('TD_MAU.reduce(function(o,r){o[r[0]]={ma:r[0],ten:r[1],icon:r[2],diem:r[3],nguong:r[4]===""?null:r[4],bat:r[5]};return o;},{})');
const SK = run('tdSuKienThang_');
const ct = {
  dd: [{ n: 1, ngay: '2', v: 'x' }, { n: 2, ngay: '5', v: 'xm' }, { n: 3, ngay: '9', v: 'v' }, { n: 4, ngay: '12', v: 'p' }],
  vo: [{ n: 1, ngay: '2', v: 'Vở sạch chữ đẹp' }, { n: 2, ngay: '5', v: 'Đầy đủ' }, { n: 3, ngay: '9', v: 'Thiếu bài' }, { n: 4, ngay: '12', v: 'Muộn' }],
  btvn: [{ n: 1, pt: 93 }, { n: 2, pt: 60 }, { n: 3, pt: 0 }, { n: 4, pt: null }],
  quiz: [{ n: 1, d: 8.5 }, { n: 2, d: 7 }, { n: 3, d: 4 }],
  kt15: [{ n: 1, d: 6, lai: 9 }], kt50: [{ n: 1, d: 7 }]
};
const sk = SK('HS0001', 'Lớp TEST', '2026-11', ct, QT);
eq(sk.map(x => x.quyTac), ['DD_COMAT', 'DD_MUON', 'DD_VANG', 'VO_SACHDEP', 'VO_DAYDU', 'VO_THIEU', 'BTVN_TOT', 'BTVN_DAT', 'BTVN_CHUA',
  'QUIZ_GIOI', 'QUIZ_KHA', 'KT_GIOI', 'KT_KHA'], 'su kien thang: dung quy tac (p, vo muon, btvn trong, quiz 4 khong co)');
eq(sk[0], { khoa: 'DD_COMAT|HS0001|2026-11|dd1@lop-test', quyTac: 'DD_COMAT', ma: 'HS0001', lop: 'Lớp TEST', ghiChu: 'Buổi 1 (02/11)', ngay: '2026-11-02' }, 'khoa + ghi chu buoi');
eq(sk.find(x => x.quyTac === 'KT_GIOI').ghiChu, 'KT 15p bài 1 T11: 9', 'KT lay diem kiem tra lai cao hon');
const QT2 = JSON.parse(JSON.stringify(QT)); QT2.BTVN_TOT.nguong = 95;
eq(SK('HS0001', 'L', '2026-11', { btvn: [{ n: 1, pt: 93 }] }, QT2).map(x => x.quyTac), ['BTVN_DAT'], 'doi nguong BTVN_TOT = 95');

const TINH = run('tdTinh_');
eq([TINH(sk[0], QT, '2026-11-03'), TINH(sk[1], QT, '2026-11-03'), TINH(sk[6], QT, '2026-11-03'), TINH(sk[6], QT, '2026-12-01'), TINH(sk[0], QT, '')],
  [false, true, true, false, true], 'tdTinh_: loc theo ngay buoi, su kien khong ngay xet theo thang');
const QT3 = JSON.parse(JSON.stringify(QT)); QT3.DD_MUON.bat = false; QT3.DD_COMAT.diem = 0;
eq([TINH(sk[0], QT3, ''), TINH(sk[1], QT3, '')], [false, false], 'tdTinh_: quy tac tat / diem 0 thi bo');

const SL = run('tdSuKienLuyen_');
const luot = [
  { maLuot: 'L1', thoiGian: '2026-11-01 08:00:00', soCau: 10, soDung: 8, giay: 300 },
  { maLuot: 'L2', thoiGian: '2026-11-01 09:00:00', soCau: 10, soDung: 9, giay: 20 },   // quá nhanh
  { maLuot: 'L3', thoiGian: '2026-11-01 10:00:00', soCau: 10, soDung: 7, giay: 300 },
  { maLuot: 'L4', thoiGian: '2026-11-01 11:00:00', soCau: 10, soDung: 10, giay: 300 }, // quá 2 lượt/ngày
  { maLuot: 'L5', thoiGian: '2026-11-02 08:00:00', soCau: 10, soDung: 6, giay: 300 }   // dưới 70%
];
for (let d = 3; d <= 14; d++) luot.push({ maLuot: 'X' + d, thoiGian: '2026-11-' + String(d).padStart(2, '0') + ' 20:00:00', soCau: 10, soDung: 2, giay: 300 });
const sl = SL('HS0001', 'Lớp TEST', luot, QT, 5, 2);
eq(sl.filter(x => x.quyTac === 'LUYEN_TOT').map(x => x.khoa), ['LUYEN_TOT|HS0001|L1', 'LUYEN_TOT|HS0001|L3'], 'luyen tot: bo nop nhanh, toi da 2/ngay, duoi nguong');
eq(sl.filter(x => x.quyTac === 'CHUOI_7').map(x => [x.ngay, x.ghiChu]), [['2026-11-07', 'Chuỗi 7 ngày luyện đề'], ['2026-11-14', 'Chuỗi 14 ngày luyện đề']], 'chuoi 7, 14');
eq(SL('A', 'L', [luot[0], { maLuot: 'Z', thoiGian: '2026-11-03 08:00:00', soCau: 10, soDung: 1, giay: 300 }], QT, 5, 2).filter(x => x.quyTac === 'CHUOI_7').length, 0, 'dut chuoi');

/* ---------- Tích hợp với đồng bộ ---------- */
run('caiDat()');
eq(T('CauHinh').rows.filter(r => /^TUDONG_|^CHAT_/.test(r[0])).map(r => r[0]),
  ['CHAT_GIAY_GIUA_2_TIN', 'CHAT_TU_BO', 'TUDONG_TU_NGAY', 'TUDONG_GIO_TU', 'TUDONG_GIO_DEN', 'TUDONG_LUYEN_TOI_DA_NGAY'], 'cau hinh moi');
T('Lop').rows.push(['Lớp TEST', 'https://docs.google.com/spreadsheets/d/ID_TEST_LOP_ABCDEFGHIJ/edit', true, '', ''], ['Lớp lỗi', 'ID_KHONG_CO_QUYEN_XXXXXXX', true, '', '']);
const kq0 = run('dongBo_()');
eq(T('CauHinh').rows.find(r => r[0] === 'TUDONG_TU_NGAY')[1], '2026-11-19', 'TUDONG_TU_NGAY trong -> tu dien hom nay');
eq(T('QuyTacDiem').rows.length, 18, 'tab QuyTacDiem 17 quy tac mau');
eq(T('DiemLop').rows[0][10], 'KhoaTuDong', 'cot KhoaTuDong');
/* lần đầu: chỉ tính từ hôm nay 19/11 → buổi 19/11 + các mục không ngày trong T11 */
const tu1 = T('DiemLop').rows.slice(1).filter(r => r[7] === 'tudong');
eq(tu1.every(r => r[8] === 'Tự động' && /^TD_/.test(r[5]) && r[10]), true, 'dong tu dong: nguon, GV, MaLoai, khoa');
eq(tu1.some(r => /\|dd[1-5]@/.test(r[10]) && /2026-11/.test(r[10])), false, 'khong cong buoi truoc ngay bat dau');
eq(kq0.tuDong.moi, tu1.length, 'tom tat tuDong.moi');

/* Đặt mốc về đầu tháng 11 và đồng bộ lại → bổ sung các buổi tháng 11, không trùng */
T('CauHinh').rows.find(r => r[0] === 'TUDONG_TU_NGAY')[1] = '2026-11-01';
const kq1 = run('dongBo_()');
const tu2 = T('DiemLop').rows.slice(1).filter(r => r[7] === 'tudong');
eq(tu2.length, tu1.length + kq1.tuDong.moi, 'bo sung khong nhan doi');
eq(new Set(tu2.map(r => r[10])).size, tu2.length, 'moi khoa 1 dong');
eq(tu2.some(r => r[10].indexOf('|2026-10|') >= 0), false, 'khong tinh thang 10');
const kq2 = run('dongBo_()');
eq([kq2.tuDong.moi, kq2.tuDong.go], [0, 0], 'dong bo lai: khong cong them');
eq(kq2.lopOk, ['Lớp TEST'], 'lopOk chi lop doc duoc');

/* Sheet lớp sửa: 1 em đổi x → v ở buổi 1 → gỡ Có mặt, cộng Vắng */
const t11 = classBook.getSheetByName('T11_2026').rows;
const hang = t11.findIndex(r => r[1] === 'Ronh Get Mot' && r[2] === 'Xan');
eq(t11[hang][4], 'x', 'du lieu goc buoi 1 = x');
t11[hang][4] = 'v';
const kq3 = run('dongBo_()');
eq([kq3.tuDong.moi, kq3.tuDong.go], [1, 1], 'sua Sheet: go 1, cong 1');
const ma = T('HocSinh').rows.find(r => r[1] === 'Ronh Get Mot Xan')[0];
const r3 = T('DiemLop').rows.filter(r => r[3] === ma && /\|2026-11\|dd1@/.test(r[10]));
eq(r3.map(r => [r[5], r[4], String(r[9]).slice(0, 5)]), [['TD_DD_COMAT', 1, 'tự gỡ'], ['TD_DD_VANG', -2, '']], 'dong cu tu go, dong moi vang -2');
t11[hang][4] = 'x';
run('dongBo_()');
eq(T('DiemLop').rows.filter(r => r[3] === ma && /\|2026-11\|dd1@/.test(r[10]) && !r[9]).map(r => r[5]), ['TD_DD_COMAT'], 'sua lai x: bat lai Co mat, go Vang');

/* Quy tắc tắt: không gỡ điểm cũ, không cộng mới */
const qtRows = T('QuyTacDiem').rows;
const conHieuLuc = () => T('DiemLop').rows.slice(1).filter(r => r[7] === 'tudong' && !r[9]).length;
const truoc = conHieuLuc();
qtRows.find(r => r[0] === 'VO_SACHDEP')[5] = false;
run('TD_NHO = null');
t11[hang][28] = 'Thiếu';
const kq4 = run('dongBo_()');
eq(conHieuLuc(), truoc + 1 - 0, 'tat VO_SACHDEP: khong go dong cu; vo thieu duoc cong');
eq(kq4.tuDong.go, 0, 'tat quy tac: khong tu go');
qtRows.find(r => r[0] === 'VO_SACHDEP')[5] = true; run('TD_NHO = null');
qtRows.find(r => r[0] === 'DD_COMAT')[3] = 5; run('TD_NHO = null');
eq(run('ddThongTinLoai_')('TD_DD_COMAT', []), { ma: 'TD_DD_COMAT', ten: 'Có mặt', icon: '✅', diem: 5, bat: true }, 'ten/icon loai tu dong');
qtRows.find(r => r[0] === 'DD_COMAT')[3] = 1; run('TD_NHO = null');

/* Điểm tự động vào bảng điểm lớp */
const hsRow = T('HocSinh').rows.find(r => r[0] === ma);
hsRow[4] = 'pinx';
run("PropertiesService.getScriptProperties().setProperty('DATA_VER','v2')");
const tongTD = T('DiemLop').rows.slice(1).filter(r => r[3] === ma && !r[9]).reduce((s, r) => s + Number(r[4]), 0);
eq(run('ddBangLop_')('Lớp TEST', 'tong').ds.find(x => x.ma === ma).diem, tongTD, 'bang diem lop cong diem tu dong');

/* Giáo viên */
run("ddDamBaoTab_(['GiaoVien'])");
T('GiaoVien').rows.push(['Hoa', 'Lớp TEST', sha('Hoa:matkhau1'), '', 'GV07', '']);
eq(run('gvDangNhap')('gv07', 'matkhau1').ten, 'Hoa', 'dang nhap GV bang ma');
/* dòng lẻ "GV09" (đặt mật khẩu bằng mã kiểu cũ) → đăng nhập bằng mã thì gộp vào dòng thật */
T('GiaoVien').rows.push(['Cô Thử', 'Lớp TEST', '', '', 'GV09', ''], ['GV09', '', sha('GV09:moi12345'), '', '', '']);
eq(run('gvDangNhap')('GV09', 'moi12345').ten, 'Cô Thử', 'dang nhap bang ma: gop mat khau tu dong le');
eq(T('GiaoVien').rows.find(r => r[0] === 'Cô Thử')[2], sha('Cô Thử:moi12345'), 'dong that co mat khau bam theo ten that');
eq(T('GiaoVien').rows.find(r => r[0] === 'GV09')[2], '', 'dong le xoa mat khau');
eq(run('gvDangNhap')('Cô Thử', 'moi12345').ten, 'Cô Thử', 'dang nhap bang ten sau khi gop');
let loiSai = ''; try { run('gvDangNhap')('GV09', 'sai99999'); } catch (e) { loiSai = e.message; }
eq(/Sai tên hoặc mật khẩu/.test(loiSai), true, 'sai mat khau van bao sai');
const hoa = run('gvDangNhap')('Hoa', 'matkhau1');
const ls = run('gvLichSu')(hoa.token, 'Lớp TEST');
const lanTD = ls.find(x => x.nguon === 'tudong');
eq([lanTD.giaoVien, typeof lanTD.icon], ['Tự động', 'string'], 'lich su co lan tu dong');
eq(run('gvHoanTac')(hoa.token, lanTD.maLan).ok, true, 'GV phu trach lop hoan tac duoc diem tu dong');
const kq5 = run('dongBo_()');
eq(kq5.tuDong.moi, 0, 'da hoan tac thi khong cong lai');
eq(run('gvQuyTac')(hoa.token).length, 17, 'gvQuyTac');

/* Cập nhật ngay 1 lớp: giữ HocTap lớp khác, chống bấm liên tục */
T('HocTap').rows.push(['HS9999', 'Lớp B', '2026-11', 'Em Lớp B', '{}', '{}', 'x']);
T('ChoGhep').rows.push(['Lớp B', 'Ai Đó', '', 'ai do', '2026-11', 'test', '', '']);
const now1 = run('gvCapNhatNgay')(hoa.token, 'Lớp TEST');
eq([typeof now1.moi, now1.loi], ['number', []], 'cap nhat ngay: khong doc lop loi');
eq(T('HocTap').rows.some(r => r[0] === 'HS9999'), true, 'giu HocTap lop khac');
eq(T('ChoGhep').rows.some(r => r[1] === 'Ai Đó'), true, 'giu ChoGhep lop khac');
throws(() => run('gvCapNhatNgay')(hoa.token, 'Lớp TEST'), /đợi 1 phút/, 'chong bam lien tuc');
throws(() => run('gvCapNhatNgay')(hoa.token, 'Lớp lỗi'), /không phụ trách/, 'lop khong phu trach');
Object.keys(cacheStore).forEach(k => { if (k.indexOf('tdnow:') === 0) delete cacheStore[k]; });
eq(run('dongBo_')('Lớp lỗi').soDong, 0, 'dong bo 1 lop loi: khong ghi gi');
eq(T('HocTap').rows.some(r => r[1] === 'Lớp TEST'), true, 'lop loi khong xoa HocTap lop khac');

/* Luyện đề: cộng ngay sau nộp bài */
T('LuotLuyen').rows.push(['LX1', ma, '2026-11-19 09:00:00', 'Tổng hợp', 10, 9, 200, 18, '[]']);
eq(run('tdSauNopBai_')(ma).moi, 1, 'sau nop bai: +1 luyen tot');
eq(run('tdSauNopBai_')(ma).moi, 0, 'khong cong 2 lan');
eq(T('DiemLop').rows.filter(r => r[10] === 'LUYEN_TOT|' + ma + '|LX1').length, 1, 'dong luyen tot');

/* Trigger mỗi giờ: ngoài khung giờ thì không chạy */
let goi = 0;
M.ctx.dongBo_ = () => { goi++; return {}; };
setNow(Date.parse('2026-11-19T20:00:00Z')); // 03:00 giờ VN
run('capNhatMoiGio_()');
setNow(Date.parse('2026-11-19T03:00:00Z')); // 10:00 giờ VN
run('capNhatMoiGio_()');
setNow(Date.parse('2026-11-19T15:00:00Z')); // 22:00 giờ VN
run('capNhatMoiGio_()');
eq(goi, 2, 'capNhatMoiGio_: chay 10h va 22h, khong chay 3h');

/* Tắt điểm lớp tự động: không sinh mới, không hiện */
{
  const ch = T('CauHinh').rows, r0 = ch.find(r => r[0] === 'DIEM_LOP_TU_DONG');
  const coTD = run('ddDongDiem_()').filter(r => r.nguon === 'tudong').length;
  eq(coTD > 0, true, 'mặc định có điểm tự động');
  if (r0) r0[1] = 'FALSE'; else ch.push(['DIEM_LOP_TU_DONG', 'FALSE']);
  eq(run('ddDongDiem_()').filter(r => r.nguon === 'tudong').length, 0, 'tắt: ẩn điểm tự động');
  const truoc = T('DiemLop').rows.length, kt = run('tdApDung_')([], [], null);
  eq([kt.tat, T('DiemLop').rows.length], [true, truoc], 'tắt: không sinh điểm mới, không xoá dòng cũ');
  (ch.find(r => r[0] === 'DIEM_LOP_TU_DONG'))[1] = 'TRUE';
}

console.log('mod_tudong: ' + ok + ' dung, ' + fail + ' sai');
process.exit(fail ? 1 : 0);
