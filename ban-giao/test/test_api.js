// Giả lập Apps Script đủ để chạy: cài đặt → đồng bộ → đăng nhập → lấy dữ liệu → lấy đề → nộp bài → xếp hạng.
// node test_api.js <Code.gs+Api.gs ghép> <test.json (Sheet lớp)> <bank.json (NganHangCau)>
const fs = require('fs'), vm = require('vm'), crypto = require('crypto');
const [codePath, lopPath, bankPath] = process.argv.slice(2);
const lopData = JSON.parse(fs.readFileSync(lopPath, 'utf8'));
const bank = JSON.parse(fs.readFileSync(bankPath, 'utf8'));

function Sheet(name, rows) {
  this.name = name; this.rows = rows || [];
  const sh = this;
  this.getName = () => name;
  this.getLastRow = () => { let n = sh.rows.length; while (n && !sh.rows[n - 1].some(v => v !== '' && v != null)) n--; return n; };
  this.getMaxRows = () => Math.max(1000, sh.rows.length);
  this.insertRowsAfter = () => {}; this.setFrozenRows = () => {};
  this.appendRow = r => { sh.rows[sh.getLastRow()] = r.slice(); };
  this.getDataRange = () => sh.getRange(1, 1, sh.getLastRow(), Math.max(...sh.rows.map(r => r.length)));
  this.getRange = (r, c, nr, nc) => {
    if (typeof r === 'string') {
      return { setNumberFormat() { return this; },
        createTextFinder: (t) => ({ matchEntireCell() { return this; }, findNext: () => { const i = sh.rows.findIndex(x => String(x[0]) === t); return i >= 0 ? { getRow: () => i + 1 } : null; } }) };
    }
    nr = nr || 1; nc = nc || 1;
    const R = {
      getValues: () => Array.from({ length: nr }, (_, i) => Array.from({ length: nc }, (_, j) => ((sh.rows[r - 1 + i] || [])[c - 1 + j] ?? ''))),
      getDisplayValues: () => R.getValues().map(x => x.map(String)),
      setValues: v => { v.forEach((row, i) => { const t = sh.rows[r - 1 + i] || (sh.rows[r - 1 + i] = []); row.forEach((x, j) => t[c - 1 + j] = x); }); return R; },
      clearContent: () => { for (let i = 0; i < nr; i++) for (let j = 0; j < nc; j++) if (sh.rows[r - 1 + i]) sh.rows[r - 1 + i][c - 1 + j] = ''; return R; },
      setValue: x => R.setValues([[x]]),
      setNumberFormat: () => R, setFontWeight: () => R
    };
    return R;
  };
}
function Book(tabs) {
  this.sheets = tabs;
  this.getSheets = () => this.sheets;
  this.getSheetByName = n => this.sheets.find(s => s.name === n) || null;
  this.insertSheet = n => { const s = new Sheet(n); this.sheets.push(s); return s; };
  this.deleteSheet = s => { this.sheets = this.sheets.filter(x => x !== s); };
  this.toast = () => {};
}
const classBook = new Book(Object.keys(lopData).map(n => new Sheet(n, lopData[n])));
const db = new Book([]);
const props = {}, cacheStore = {};
let now = Date.parse('2026-11-19T03:00:00Z');
const RealDate = Date;
class FakeDate extends RealDate { constructor(...a) { super(...(a.length ? a : [now])); } static now() { return now; } }
const fmt = (d, tz, f) => {
  const t = new RealDate(d.getTime() + 7 * 3600e3), p = n => String(n).padStart(2, '0');
  const m = { yyyy: t.getUTCFullYear(), MM: p(t.getUTCMonth() + 1), dd: p(t.getUTCDate()), HH: p(t.getUTCHours()), mm: p(t.getUTCMinutes()), ss: p(t.getUTCSeconds()) };
  return f.replace(/yyyy|MM|dd|HH|mm|ss/g, k => m[k]);
};
const toBytes = b => Array.from(b).map(x => x > 127 ? x - 256 : x);
const ctx = {
  console, JSON, Math, String, Number, Object, Array, RegExp, Date: FakeDate,
  SpreadsheetApp: { getActive: () => db, openById: id => { if (id !== 'ID_TEST_LOP_ABCDEFGHIJ') throw new Error('Không có quyền'); return classBook; }, getUi: () => ({}) },
  LockService: { getScriptLock: () => ({ tryLock: () => true, waitLock: () => {}, releaseLock: () => {} }) },
  PropertiesService: { getScriptProperties: () => ({ getProperty: k => props[k] ?? null, setProperty: (k, v) => { props[k] = v; }, getProperties: () => Object.assign({}, props) }) },
  CacheService: { getScriptCache: () => ({ get: k => cacheStore[k] ?? null, put: (k, v) => { cacheStore[k] = v; }, putAll: o => Object.assign(cacheStore, o), remove: k => { delete cacheStore[k]; } }) },
  Utilities: {
    formatDate: fmt, getUuid: () => crypto.randomUUID(),
    DigestAlgorithm: { SHA_256: 'sha256' }, Charset: { UTF_8: 'utf8' },
    computeDigest: (a, s) => toBytes(crypto.createHash('sha256').update(s, 'utf8').digest()),
    computeHmacSha256Signature: (s, k) => toBytes(crypto.createHmac('sha256', k).update(s).digest()),
    base64EncodeWebSafe: b => Buffer.from(typeof b === 'string' ? Buffer.from(b, 'utf8') : b.map(x => x & 255)).toString('base64').replace(/\+/g, '-').replace(/\//g, '_'),
    base64DecodeWebSafe: s => Array.from(Buffer.from(String(s).replace(/-/g, '+').replace(/_/g, '/'), 'base64')).map(x => x > 127 ? x - 256 : x),
    newBlob: b => ({ getDataAsString: () => Buffer.from(b.map(x => x & 255)).toString('utf8') })
  },
  ContentService: { createTextOutput: s => ({ s, setMimeType() { return this; } }), MimeType: { JSON: 'json' } },
  HtmlService: {}, Logger: { log: () => {} }, ScriptApp: {}
};
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(codePath, 'utf8'), ctx);
const run = s => vm.runInContext(s, ctx);
let ok = 0, fail = 0;
const eq = (a, b, m) => { if (JSON.stringify(a) === JSON.stringify(b)) ok++; else { fail++; console.log('SAI:', m, JSON.stringify(a), '!=', JSON.stringify(b)); } };
const throws = (f, re, m) => { try { f(); fail++; console.log('SAI (không báo lỗi):', m); } catch (e) { if (re.test(e.message)) ok++; else { fail++; console.log('SAI lỗi:', m, e.message); } } };

run('caiDat()');
db.getSheetByName('Lop').rows.push(['Lớp TEST', 'https://docs.google.com/spreadsheets/d/ID_TEST_LOP_ABCDEFGHIJ/edit', true, '', '']);
db.getSheetByName('NganHangCau').rows.push(...bank);
/* Tự đánh dấu nghỉ (v0.9.2): thử trên bản sao dữ liệu rồi tắt cho các kiểm thử cũ */
{
  const chRows = db.getSheetByName('CauHinh').rows, dong = chRows.find(r => r[0] === 'TU_DANH_DAU_NGHI');
  eq(!!dong && String(dong[1]).toUpperCase(), 'TRUE', 'cấu hình tự đánh dấu nghỉ mặc định bật');
  eq(!!chRows.find(r => r[0] === 'LOP_KHONG_TU_NGHI'), true, 'cấu hình lớp không tự nghỉ');
  const kq = run('dongBo_()');
  const hsSau = db.getSheetByName('HocSinh').rows.slice(1).filter(r => r[0]);
  const soNghi = hsSau.filter(r => String(r[5]).indexOf('Nghỉ (tự động') === 0).length;
  console.log('Tự đánh dấu nghỉ:', soNghi, '/', hsSau.length, '–', kq.tomTat);
  eq(soNghi > 0 && soNghi < hsSau.length, true, 'có em tự đánh dấu nghỉ, không phải tất cả');
  eq(/nghỉ học: \+\d+ em/.test(kq.tomTat), true, 'tóm tắt có số em nghỉ');
  const kq2 = run('dongBo_()');
  eq(/nghỉ học/.test(kq2.tomTat), false, 'chạy lại không đổi gì thêm');
  /* Mốc tháng: chỉ giữ dữ liệu từ tháng mới nhất */
  const thangs = [...new Set(db.getSheetByName('HocTap').rows.slice(1).map(r => String(r[2])).filter(Boolean))].sort();
  const moc = thangs[thangs.length - 1], dm = chRows.find(r => r[0] === 'DONG_BO_TU_THANG');
  eq(!!dm && dm[1], '', 'mốc tháng mặc định trống');
  dm[1] = moc.slice(5) + '/' + moc.slice(0, 4);
  run('dongBo_()');
  eq([...new Set(db.getSheetByName('HocTap').rows.slice(1).filter(r => r[0]).map(r => String(r[2])))], [moc], 'chỉ giữ dữ liệu từ mốc tháng');
  dm[1] = '';
  dong[1] = 'FALSE';
  /* điểm lớp → EXP: thử rồi tắt (các kiểm thử EXP cũ không tính điểm lớp) */
  const he = chRows.find(r => r[0] === 'EXP_MOI_DIEM_LOP');
  eq(!!he && Number(he[1]), 5, 'mặc định 5 EXP mỗi điểm lớp');
  const ex = run('expTuDiemLop_')([{ ma: 'A', diem: 2, thoiGian: '2026-12-03 10:00:00' }, { ma: 'A', diem: -1, thoiGian: '2026-11-20 10:00:00' }, { ma: 'B', diem: 3, thoiGian: '2026-11-02 10:00:00' }], 5, '2026-12-08', '2026-11');
  eq(JSON.parse(JSON.stringify(ex)), { A: { exp: 5, thang: 10 }, B: { exp: 15, thang: 0 } }, 'đổi điểm lớp ra EXP, tính tháng này');
  eq(JSON.parse(JSON.stringify(run('expTuDiemLop_')([{ ma: 'A', diem: 2, thoiGian: '2026-11-03' }], 5, '2026-12-08', '2026-12'))), {}, 'bỏ điểm trước mốc tháng');
  const dt = [{ ma: 'A', diem: 2, thoiGian: '2026-12-03', nguon: 'tay' }, { ma: 'A', diem: 1, thoiGian: '2026-12-03', nguon: 'tudong' }, { ma: 'B', diem: 4, thoiGian: '2026-12-03', nguon: 'zoom' }];
  eq(JSON.parse(JSON.stringify(run('expTuDiemLop_')(dt, 5, '2026-12-08', ''))), { A: { exp: 10, thang: 10 }, B: { exp: 20, thang: 20 } }, 'mặc định bỏ điểm tự động khi đổi EXP');
  eq(JSON.parse(JSON.stringify(run('expTuDiemLop_')(dt, 5, '2026-12-08', '', true))), { A: { exp: 15, thang: 15 }, B: { exp: 20, thang: 20 } }, 'bật EXP_CA_DIEM_TU_DONG thì đổi cả điểm tự động');
  eq(JSON.parse(JSON.stringify(run('expTuDiemLop_')([{ ma: 'A', diem: 2, thoiGian: '2026-12-08 08:00:00', nguon: 'tay' }, { ma: 'A', diem: 1, thoiGian: '2026-12-08 09:10:00', nguon: 'tay' }], 5, '2026-12-08', '', false, run('mocGioExp_')('08/12/2026 8:55')))), { A: { exp: 5, thang: 5 } }, 'chỉ tính điểm lớp từ mốc giờ');
  eq([run('mocGioExp_')('2026-12-08 08:55'), run('mocGioExp_')(''), run('mocGioExp_')('2026-12-08')], ['2026-12-08 08:55:00', '', '2026-12-08 00:00:00'], 'mocGioExp_');
  he[1] = 0;
  db.getSheetByName('HocSinh').rows.slice(1).forEach(r => { if (String(r[5]).indexOf('Nghỉ (tự động') === 0) r[5] = 'Đang học'; });
}
run('dongBo_()');
// Đặt PIN cho HS0001
const hsRows = db.getSheetByName('HocSinh').rows;
const i1 = hsRows.findIndex(r => r[0] === 'HS0001');
hsRows[i1][4] = crypto.createHash('sha256').update('HS0001:1234').digest('hex');
const API = run('API');

// Hàm thuần
const C = run('({chamCau_, soTLN_, tinhExpLuot_, chonCau_, dauTuan_, boDau_})');
eq(C.chamCau_({ Loai: 'TN', DapAn: 'B' }, 'b'), 1, 'TN dung');
eq(C.chamCau_({ Loai: 'DS', DapAn: 'ĐĐSS' }, 'ĐSSS'), 0.5, 'DS 3/4 = 50%');
eq(C.chamCau_({ Loai: 'DS', DapAn: 'ĐĐSS' }, 'SSĐĐ'), 0, 'DS 0/4');
eq(C.chamCau_({ Loai: 'DS', DapAn: 'ĐĐSS' }, 'ĐSĐĐ'), 0.1, 'DS 1/4 = 10%');
eq(C.chamCau_({ Loai: 'DS', DapAn: 'ĐĐSS' }, 'ĐĐĐĐ'), 0.25, 'DS 2/4 = 25%');
eq(C.chamCau_({ Loai: 'DS', DapAn: 'ĐĐSS' }, 'DDSS'), 1, 'DS go D thay Đ');
eq(C.chamCau_({ Loai: 'TLN', DapAn: '1,8' }, '1.80'), 1, 'TLN dau phay');
eq(C.chamCau_({ Loai: 'TLN', DapAn: '-73' }, '−73'), 1, 'TLN dau tru unicode');
eq(C.chamCau_({ Loai: 'TLN', DapAn: '927' }, '928'), 0, 'TLN sai');
eq(C.tinhExpLuot_(8, 10, 120, 0, {}).exp, 16, 'exp 8 cau');
eq(C.tinhExpLuot_(8, 10, 120, 20, {}).exp, 10, 'exp chi con 10');
eq(C.tinhExpLuot_(8, 10, 20, 0, {}).exp, 0, 'qua nhanh');
eq(C.dauTuan_('2026-11-19'), '2026-11-16', 'dau tuan (thu 5 -> thu 2)');
eq(C.dauTuan_('2026-11-16'), '2026-11-16', 'dau tuan thu 2');

// Lem nhập
throws(() => API.dangNhap('HS0001', '9999'), /Sai mã/, 'sai pin');
throws(() => API.dangNhap('HS0002', '1234'), /Sai mã/, 'chua cap pin');
const dn = API.dangNhap(' hs0001 ', '1234');
eq(dn.ma, 'HS0001', 'dang nhap');
// Lem nhập bằng lớp + tên
const lops = API.dsLop();
eq(lops.indexOf(dn.hoTen) < 0 && lops.length > 0, true, 'ds lop co lop');
const hs1 = run('hsDangHoc_()').filter(h => h.ma === 'HS0001')[0];
eq(!!hs1 && lops.indexOf(hs1.lop) >= 0, true, 'lop cua HS0001 co trong ds');
eq(run('hsDangHoc_()').every(h => h.ma), true, 'chi em co PIN');
const w = C.boDau_(hs1.hoTen).split(' '), q = w.slice(-2, -1)[0] + ' ' + w.slice(-1)[0].slice(0, 2);
const gy = API.goiYTen(hs1.lop, q.toUpperCase());
eq(gy.some(g => g.ma === 'HS0001'), true, 'goi y khong dau, hoa thuong');
eq(gy.length <= 5, true, 'toi da 5 goi y');
eq(API.goiYTen(hs1.lop, 'a').length, 0, 'it hon 2 ki tu');
eq(API.goiYTen(hs1.lop, w.slice(-1)[0]).length, 0, '1 tu thi khong goi y');
eq(API.goiYTen(hs1.lop, 'n ').length, 0, '1 tu co dau cach');
eq(API.goiYTen('Lop khong co', q).length, 0, 'sai lop');
eq(C.boDau_('  Đặng   Thị Ánh '), 'dang thi anh', 'bo dau');
eq(Object.keys(gy[0] || {}).sort().join(','), 'ma,ten', 'goi y chi co ma, ten');
throws(() => API.layDuLieu(dn.token + 'x'), /hết hạn/, 'token gia');
throws(() => API.layDuLieu('HS0002.' + dn.token.split('.')[1]), /hết hạn/, 'token cua em khac');

// Lấy dữ liệu
const d = API.layDuLieu(dn.token);
eq([d.hs.hoTen, d.hocTap.length, d.hocTap[0].thang, d.exp.tong, d.cap.cap], ['Ronh Get Mot Xan', 5, '2026-11', 1671, 4], 'du lieu HS0001');
eq(d.chuong, [{ ten: 'Khí lí tưởng', soCau: 28, mon: 'Vật lý', bai: [] }], 'danh sach chuong (kèm môn, bài)');
eq(d.nhiemVu.map(n => n.xong), [false, false, false], 'nhiem vu chua lam');
console.log('Huy hieu dat:', d.huyHieu.filter(h => h.dat).map(h => h.ten).join(', '));
{ // huy hiệu gộp các lớp trong tháng: em học 2 lớp, mỗi lớp 2 buổi → đủ 4 buổi
  const HH = vm.runInContext('tinhHuyHieu_', ctx);
  const mk = (lop, buoi, vang, voBuoi, sach, bt) => ({ lop, thang: '2026-12', tomTat: { soBuoi: buoi, vang, voSoBuoi: voBuoi, vo: { sachDep: sach } }, chiTiet: { btvn: bt.map(pt => ({ pt })) } });
  const dat = (ht) => HH(ht, {}, 0).filter(h => h.dat).map(h => h.ma).filter(m => /CHUYEN_CAN|VO_DEP|BTVN_DU/.test(m));
  eq(dat([mk('A', 2, 0, 2, 2, [90]), mk('B', 2, 0, 2, 2, [85])]), ['CHUYEN_CAN', 'VO_DEP', 'BTVN_DU'], 'huy hieu: gop 2 lop du 4 buoi');
  eq(dat([mk('A', 4, 0, 4, 3, [90, 70])]), ['CHUYEN_CAN'], 'huy hieu: 1 lop 4 buoi, vo 3/4 chua du 4, BTVN co bai 70%');
  eq(dat([mk('A', 4, 1, 5, 4, [90, 95])]), ['VO_DEP', 'BTVN_DU'], 'huy hieu: vang 1 buoi thi mat chuyen can');
}
eq(typeof run('goi')('layDuLieu', [dn.token]).hs, 'object', 'goi() dung chung');
throws(() => run('goi')('dongBo_', []), /Không có chức năng/, 'chan ham rieng');

// Lấy đề → không lộ đáp án
const de = API.layDe(dn.token, 'Khí lí tưởng');
eq(de.cau.length, 10, '10 cau');
eq(de.cau.some(c => 'DapAn' in c || 'dapAn' in c), false, 'khong lo dap an');
// Trả lời đúng hết (lấy đáp án từ ngân hàng để giả lập)
const bankMap = Object.fromEntries(bank.map(r => [r[0], r[7]]));
const tl = Object.fromEntries(de.cau.map(c => [c.maCau, bankMap[c.maCau]]));
now += 30 * 1000;  // 30 giây: quá nhanh
let kq = API.nopBai(dn.token, de.maLuot, tl);
eq([kq.soDung, kq.exp], [10, 0], 'nop qua nhanh: dung het nhung 0 EXP');
{ const l2 = API.nopBai(dn.token, de.maLuot, {}, de.ve); if (l2.soDung !== kq.soDung || l2.exp !== kq.exp || l2.tongExp !== kq.tongExp) throw new Error('nop lai phai tra ket qua cu, khong cong them'); }
// Đề 2: làm 5 phút, đúng hết → 20 EXP
const de2 = API.layDe(dn.token, '');
now += 300 * 1000;
delete cacheStore['de:' + de2.maLuot];  // máy chủ khởi động lại, mất bộ nhớ đệm
const tl2 = Object.fromEntries(de2.cau.map(c => [c.maCau, bankMap[c.maCau]]));
throws(() => API.nopBai(dn.token, de2.maLuot, tl2), /hết hạn/, 'mat bo nho dem, khong co ve thi bao het han');
throws(() => API.nopBai(dn.token, de2.maLuot, tl2, de2.ve.replace(/.$/, c => c === 'A' ? 'B' : 'A')), /hết hạn/, 've sai chu ky');
kq = API.nopBai(dn.token, de2.maLuot, tl2, de2.ve);
eq([kq.soDung, kq.exp, kq.tongExp], [10, 20, 1691], 'de 2 du EXP');
{ const l2 = API.nopBai(dn.token, de2.maLuot, {}, de2.ve); if (l2.soDung !== kq.soDung || l2.tongExp !== kq.tongExp) throw new Error('ve: nop lan 2 khong duoc cong them'); }
// Đề 3: còn 10 EXP trong ngày
const de3 = API.layDe(dn.token, '');
now += 300 * 1000;
kq = API.nopBai(dn.token, de3.maLuot, Object.fromEntries(de3.cau.map(c => [c.maCau, bankMap[c.maCau]])));
eq(kq.exp, 10, 'de 3 chi con 10 EXP');
const de4 = API.layDe(dn.token, '');
now += 300 * 1000;
kq = API.nopBai(dn.token, de4.maLuot, {});
eq([kq.soDung, kq.exp, kq.lyDo], [0, 0, 'Đã đủ EXP luyện đề hôm nay'], 'de 4 het EXP');
const d2 = API.layDuLieu(dn.token);
eq([d2.expHomNay, d2.exp.tong, d2.exp.chuoi, d2.nhiemVu.map(n => n.xong)], [30, 1701, 1, [true, true, true]], 'sau khi luyen (KT chi cong phan tren 7)');
eq(d2.lichSuLuyen.length, 4, 'lich su 4 luot');
// Đề của em khác không nộp được
const pin2 = crypto.createHash('sha256').update('HS0002:5555').digest('hex');
hsRows[hsRows.findIndex(r => r[0] === 'HS0002')][4] = pin2;
const dn2 = API.dangNhap('HS0002', '5555');
const de5 = API.layDe(dn.token, '');
throws(() => API.nopBai(dn2.token, de5.maLuot, {}), /không thuộc/, 'nop de nguoi khac');

// Xếp hạng
const xh = API.xepHang(dn.token, 'tuan');
eq([xh.tatCa.hangToi, xh.tatCa.diemToi, xh.tatCa.top[0].laToi], [1, 30, true], 'xep hang tuan');
const xhTong = API.xepHang(dn.token, 'tong');
console.log('Xếp hạng tổng: hạng', xhTong.tatCa.hangToi, '/', xhTong.tatCa.tong, '| top 3:', xhTong.tatCa.top.slice(0, 3).map(r => r.hoTen + ' ' + r.diem).join('; '));
eq(xhTong.tatCa.top.length <= 20, true, 'top 20');
// Đồng bộ lại: EXP luyện vẫn giữ (tính từ LuotLuyen)
run('dongBo_()');
eq(API.layDuLieu(dn.token).exp.tong, 1701, 'dong bo lai giu EXP luyen');
// goi (cửa vào duy nhất của máy chủ, Supabase gọi thẳng)
eq(run('goi')('layDuLieu', [dn.token]).hs.ma, 'HS0001', 'goi');
let chan = false; try { run('goi')('xoaHet', []); } catch (e) { chan = true; }
eq(chan, true, 'goi chan ham la');

// ===== Quản lý (bước 5) =====
let dialog = null;
ctx.SpreadsheetApp.getUi = () => ({ showModalDialog: (h, t) => { dialog = { h: h.html, t }; }, alert: () => {}, prompt: () => ({}) });
ctx.HtmlService = { createHtmlOutput: html => ({ html, setWidth() { return this; }, setHeight() { return this; } }) };
const Q = run('({pinTuHex_, tongQuan_, gopMaTrongBang_, phatPin_, gopMa_})');
eq(Q.pinTuHex_('00000000-0000'), '0000', 'pin 4 so');
eq(/^\d{4}$/.test(Q.pinTuHex_(require('crypto').randomUUID())), true, 'pin ngau nhien 4 so');
// Cấp PIN cho em chưa có ở Lớp TEST
const truocCo = hsRows.slice(1).filter(r => r[0] && r[4]).length;
run('phatPin_')(r => !r[4]);
const sauCo = db.getSheetByName('HocSinh').rows.slice(1).filter(r => r[0] && r[4]).length;
const soPhieu = (dialog.h.match(/class="pin"/g) || []).length;
eq([sauCo, soPhieu], [hsRows.filter(r => r[0]).length - 1, sauCo - truocCo], 'cap PIN cho moi em chua co');
eq(/HS0001/.test(dialog.h), false, 'khong cap lai cho em da co PIN');
eq(JSON.stringify(db.getSheetByName('HocSinh').rows).includes(dialog.h.match(/class="pin">(\d{4})/)[1] + '"'), false, 'PIN khong luu dang chu');
// PIN in trên phiếu đăng nhập được
const m3 = dialog.h.match(/Mã: <b>(HS\d+)<\/b><br>PIN: <span class="pin">(\d{4})/);
eq(API.dangNhap(m3[1], m3[2]).ma, m3[1], 'PIN tren phieu dang nhap duoc');
// Gộp mã: chuyển lượt luyện của HS0001 sang HS0002
eq(/Không gộp/.test(run('gopMa_')('HS0001', 'HS0002')), true, 'tu choi gop 2 ma trung thang');
// tìm 1 cặp mã không trùng tháng để gộp thử
const thangCua = ma => new Set(db.getSheetByName('HocTap').rows.slice(1).filter(r => r[0] === ma).map(r => r[2]));
const dsMa = db.getSheetByName('HocSinh').rows.slice(1).map(r => r[0]).filter(m => m && m !== 'HS0001' && m !== 'HS0002' && thangCua(m).size);
let maBo, maGiu;
for (const x of dsMa) { const tx = thangCua(x); const y = dsMa.find(m => m !== x && [...thangCua(m)].every(t => !tx.has(t))); if (y) { maBo = x; maGiu = y; break; } }
console.log('Gộp thử', maBo, '→', maGiu);
const rowBo = db.getSheetByName('HocSinh').rows.find(r => r[0] === maBo);
rowBo[4] = crypto.createHash('sha256').update(maBo + ':111111').digest('hex'); rowBo[5] = 'Đang học';
const tkBo = API.dangNhap(maBo, '111111').token;
db.getSheetByName('LuotLuyen').rows.push(['Lx', maBo, '2026-11-19 09:00:00', 'Tổng hợp', 10, 5, 100, 10, '[]']);
run('gopMa_')(maBo, maGiu);
eq(db.getSheetByName('LuotLuyen').rows.slice(1).filter(r => r[1] === maBo).length, 0, 'luot luyen het ma bo');
eq(db.getSheetByName('LuotLuyen').rows.slice(1).some(r => r[0] === 'Lx' && r[1] === maGiu), true, 'luot luyen sang ma giu');
throws(() => API.layDuLieu(tkBo), /hết hạn/, 'ma da gop khong dang nhap duoc');
eq(db.getSheetByName('HocTap').rows.slice(1).some(r => r[0] === maBo), false, 'HocTap khong con ma da gop');
const hs2 = db.getSheetByName('HocTap').rows.slice(1).filter(r => r[0] === maGiu).map(r => r[2]);
eq(new Set(hs2).size, hs2.length, 'sau gop khong trung thang');
console.log(maGiu, 'sau gộp có tháng:', hs2.join(','));
// Nghỉ học: HS0003 không vào xếp hạng
db.getSheetByName('HocSinh').rows.forEach(r => { if (r[0] === 'HS0003') r[5] = 'Nghỉ học'; });
props.DATA_VER = 'v' + Date.now();
const xhN = API.xepHang(dn2.token, 'tong');
eq(xhN.tatCa.top.some(t => t.hoTen === db.getSheetByName('HocSinh').rows.find(r => r[0] === 'HS0003')[1]), false, 'em nghi hoc khong vao xep hang');
// Tổng quan lớp
run('dongBo_()');
const tq = db.getSheetByName('TongQuan').rows.slice(1).filter(r => r[0]);
eq(tq.some(r => r[1] === 'HS0003'), false, 'tong quan bo em nghi');
eq(tq.every((r, i) => i === 0 || tq[i - 1][0] < r[0] || tq[i - 1][14] >= r[14]), true, 'sap xep canh bao giam dan');
console.log('Tổng quan:', tq.length, 'em; nhiều cảnh báo nhất:', tq[0][2], '-', tq[0][15]);
const demCB = {}; tq.forEach(r => String(r[15]).split('; ').filter(Boolean).forEach(c => { const k = c.replace(/[\d.,%]+/g, '#'); demCB[k] = (demCB[k] || 0) + 1; }));
console.log('Đếm loại cảnh báo:', JSON.stringify(demCB));
console.log(`KET QUA API: ${ok} dung, ${fail} sai`);

// ===== Xuất dữ liệu demo (ẩn tên thật) cho index.html?demo=1 — KHÔNG đưa demo.js lên kho công khai =====
if (process.env.DUMP) {
  const names = {}; let k = 0;
  const an = s => s === 'Ronh Get Mot Xan' ? 'Nguyễn Văn A' : (names[s] = names[s] || 'Học sinh ' + String(++k).padStart(2, '0'));
  const du = JSON.parse(JSON.stringify(API.layDuLieu(dn.token)));
  du.hs.hoTen = an(du.hs.hoTen); du.hs.lop = 'Lớp mẫu';
  const xhAll = {};
  ['tuan', 'thang', 'tong'].forEach(l => {
    const x = JSON.parse(JSON.stringify(API.xepHang(dn.token, l)));
    ['lop', 'tatCa'].forEach(p => x[p].top.forEach(t => { t.hoTen = an(t.hoTen); t.lop = 'Lớp mẫu'; }));
    xhAll[l] = x;
  });
  const bankDemo = bank.map(r => ({ maCau: r[0], chuong: r[1], loai: r[4], de: r[5], luaChon: r[6] ? JSON.parse(r[6]) : [], dapAn: r[7], loiGiai: r[8], anh: r[9] ? r[9].split(';').map(a => 'ngan-hang/' + a) : [] }));
  const js = `window.DEMO = ${JSON.stringify({ du, xh: xhAll, bank: bankDemo })};
window.DEMO_CALL = function (fn, args) {
  var D = window.DEMO;
  return new Promise(function (res, rej) { setTimeout(function () {
    try {
      if (fn === 'dangNhap') { if (String(args[1]) !== '1234') throw new Error('Sai mã học sinh hoặc mã PIN.'); return res({ token: 'demo', ma: D.du.hs.ma, hoTen: D.du.hs.hoTen }); }
      if (fn === 'layDuLieu') return res(JSON.parse(JSON.stringify(D.du)));
      if (fn === 'xepHang') return res(D.xh[args[1]]);
      if (fn === 'layDe') {
        var ds = D.bank.filter(function (c) { return !args[1] || c.chuong === args[1]; }).sort(function () { return Math.random() - .5; }).slice(0, 10);
        D.cur = ds; return res({ maLuot: 'demo' + Date.now(), chuong: args[1] || 'Tổng hợp', cau: ds.map(function (c) { return { maCau: c.maCau, loai: c.loai, de: c.de, luaChon: c.luaChon, anh: c.anh }; }) });
      }
      if (fn === 'nopBai') {
        var tl = args[2] || {}, kq = D.cur.map(function (c) {
          var t = String(tl[c.maCau] || ''), d = 0;
          if (c.loai === 'TN') d = t === c.dapAn ? 1 : 0;
          else if (c.loai === 'DS') { for (var i = 0; i < 4; i++) if (t[i] === c.dapAn[i]) d += .25; }
          else d = t.replace(',', '.') !== '' && Number(t.replace(',', '.')) === Number(String(c.dapAn).replace(',', '.')) ? 1 : 0;
          return { maCau: c.maCau, diem: d, dapAn: c.dapAn, loiGiai: c.loiGiai, traLoi: t };
        });
        var s = kq.reduce(function (a, k) { return a + k.diem; }, 0), exp = Math.min(Math.max(0, D.du.expToiDaNgay - D.du.expHomNay), Math.round(s * 2));
        D.du.expHomNay += exp; D.du.exp.tong += exp; D.du.exp.expLuyen += exp;
        return res({ soCau: kq.length, soDung: s, exp: exp, lyDo: exp ? '' : 'Đã đủ EXP luyện đề hôm nay', ketQua: kq, tongExp: D.du.exp.tong, cap: D.du.cap.cap, lenCap: false });
      }
      throw new Error('Demo chưa có ' + fn);
    } catch (e) { rej(e); }
  }, 250); });
};
`;
  fs.writeFileSync(process.env.DUMP, js);
  console.log('Đã ghi demo:', process.env.DUMP);
}
