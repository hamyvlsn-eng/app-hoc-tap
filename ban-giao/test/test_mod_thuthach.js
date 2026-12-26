/* Kiểm thử mô-đun D (Thử thách tháng, Hồ sơ bạn, Cổ vũ).
   cat Code.gs Api.gs QuanLy.gs ModThuThach.gs > Code.js
   node test/test_mod_thuthach.js Code.js test/du-lieu/test.json test/du-lieu/bank.json */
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
/* mọi em mẫu coi như đã từng đăng nhập (em chưa đăng nhập: kiểm ở cuối) */
for (let i = 1; i <= 99; i++) props['DN_HS' + String(i).padStart(4, '0')] = '2026-11-01 08:00:00';
let now = Date.parse('2026-11-19T03:00:00Z');
const RealDate = Date;
class FakeDate extends RealDate { constructor(...a) { super(...(a.length ? a : [now])); } static now() { return now; } }
const fmt = (d, tz, f) => {
  const t = new RealDate(d.getTime() + 7 * 3600e3), p = n => String(n).padStart(2, '0');
  const m = { yyyy: t.getUTCFullYear(), MM: p(t.getUTCMonth() + 1), dd: p(t.getUTCDate()), HH: p(t.getUTCHours()), mm: p(t.getUTCMinutes()), ss: p(t.getUTCSeconds()) };
  return f.replace(/yyyy|MM|dd|HH|mm|ss/g, k => m[k]);
};
const toBytes = b => Array.from(b).map(x => x > 127 ? x - 256 : x);
let locks = 0;
const ctx = {
  console, JSON, Math, String, Number, Object, Array, RegExp, Date: FakeDate,
  SpreadsheetApp: { getActive: () => db, openById: id => { if (id !== 'ID_TEST_LOP_ABCDEFGHIJ') throw new Error('Không có quyền'); return classBook; }, getUi: () => ({}) },
  LockService: { getScriptLock: () => ({ tryLock: () => true, waitLock: () => { locks++; }, releaseLock: () => {} }) },
  PropertiesService: { getScriptProperties: () => ({ getProperty: k => props[k] ?? null, setProperty: (k, v) => { props[k] = v; }, getProperties: () => Object.assign({}, props) }) },
  CacheService: { getScriptCache: () => ({ get: k => cacheStore[k] ?? null, put: (k, v) => { cacheStore[k] = v; }, putAll: o => Object.assign(cacheStore, o), remove: k => { delete cacheStore[k]; } }) },
  Utilities: {
    formatDate: fmt, getUuid: () => crypto.randomUUID(),
    DigestAlgorithm: { SHA_256: 'sha256' }, Charset: { UTF_8: 'utf8' },
    computeDigest: (a, s) => toBytes(crypto.createHash('sha256').update(s, 'utf8').digest()),
    computeHmacSha256Signature: (s, k) => toBytes(crypto.createHmac('sha256', k).update(s).digest()),
    base64EncodeWebSafe: b => Buffer.from(b.map(x => x & 255)).toString('base64').replace(/\+/g, '-').replace(/\//g, '_')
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
run('dongBo_()');

const hsRows = db.getSheetByName('HocSinh').rows;
const pin = (ma, p) => { const r = hsRows.find(x => x[0] === ma); r[4] = crypto.createHash('sha256').update(ma + ':' + p).digest('hex'); r[5] = 'Đang học'; return r; };
const API = run('API');
const M = run('({modThuThachHoSo, modThuThachCoVu, modThuThachDaXem, modDuLieuThuThach_, modTtTenNgan_, goi})');
const ids = hsRows.slice(1).map(r => r[0]).filter(Boolean);
const [A, B, C, D, E] = ids;
[A, B, C, D, E].forEach(m => pin(m, '1234'));
const dang = ma => API.dangNhap(ma, '1234').token;
const tA = dang(A), tB = dang(B), tC = dang(C), tD = dang(D), tE = dang(E);
const hsOf = ma => run('timHs_')(ma);
const lopA = hsOf(A).lop;
/* một bạn lớp khác */
const X = 'HS9999';
hsRows.push([X, 'Phạm Văn Khác', 'Lớp khác', '', crypto.createHash('sha256').update(X + ':1234').digest('hex'), 'Đang học', '']);
const tX = dang(X);

/* ---- tab tự tạo ---- */
eq(db.getSheetByName('ThuThach'), null, 'chưa có tab ThuThach');
let dl = M.modDuLieuThuThach_(hsOf(A), {});
const tabTT = db.getSheetByName('ThuThach');
eq(!!tabTT, true, 'tự tạo tab ThuThach');
eq(tabTT.rows[0], ['Thang', 'Lop', 'TenThuThach', 'MucTieuCauDung', 'PhanThuongEXP', 'MoTa'], 'tiêu đề ThuThach');
eq([tabTT.rows[1][0], tabTT.rows[1][1]], ['2026-11', '*'], 'dòng mẫu tháng hiện tại');
eq(dl.thuThach.tienDo, 0, 'chưa có lượt: tiến độ 0');
eq(dl.coVuConLai, 3, 'chưa cổ vũ: còn 3');
eq(db.getSheetByName('CoVu').rows.length, 1, 'tab CoVu chỉ có hàng tiêu đề');

const clearTT = () => Object.keys(cacheStore).filter(k => k.startsWith('tt:')).forEach(k => delete cacheStore[k]);
/* ---- tiến độ lớp ---- */
const luot = db.getSheetByName('LuotLuyen');
const them = (ma, tg, dung) => luot.rows.push(['L' + luot.rows.length, ma, tg, 'Tổng hợp', 10, dung, 100, 10, '[]']);
them(A, '2026-11-02 08:00:00', 7);
them(A, '2026-11-10 08:00:00', 3.5);
them(B, '2026-11-05 08:00:00', 10);
them(X, '2026-11-06 08:00:00', 9);
them(B, '2026-10-30 08:00:00', 99);
tabTT.rows[1][3] = 100;
tabTT.rows[1][4] = 50;
clearTT();
dl = M.modDuLieuThuThach_(hsOf(A), {});
eq([dl.thuThach.tienDo, dl.thuThach.emDong, dl.thuThach.soEm, dl.thuThach.mucTieu], [20.5, 10.5, 2, 5600], 'dòng chung (*): mỗi lớp tính riêng, mục tiêu = số câu mỗi em × sĩ số; bỏ tháng trước');
eq(dl.thuThach.xong, false, 'chưa xong');
/* đệm 5 phút */
them(B, '2026-11-12 08:00:00', 5);
eq(M.modDuLieuThuThach_(hsOf(A), {}).thuThach.tienDo, 20.5, 'đệm 5 phút: chưa thấy lượt mới');
clearTT();
eq(M.modDuLieuThuThach_(hsOf(A), {}).thuThach.tienDo, 25.5, 'hết đệm: thấy lượt mới');
/* thử thách riêng cho lớp + chỉ tính lớp đó */
tabTT.rows.push(['2026-11', lopA, 'Riêng lớp', 20, 10, '']);
clearTT();
dl = M.modDuLieuThuThach_(hsOf(A), {});
eq([dl.thuThach.ten, dl.thuThach.tienDo, dl.thuThach.xong], ['Riêng lớp', 25.5, true], 'thử thách riêng lớp ưu tiên, chỉ tính em cùng lớp, đủ mục tiêu = xong');
const dX = M.modDuLieuThuThach_(hsOf(X), {});
eq([dX.thuThach.ten, dX.thuThach.tienDo], ['Thử thách tháng: cả lớp cùng luyện đề', 9], 'lớp khác dùng dòng chung "*", chỉ tính lớp mình');
tabTT.rows.push(['2026-12', '*', 'Tháng sau', 5, 5, '']);
eq(M.modDuLieuThuThach_(hsOf(X), {}).thuThach.ten.indexOf('Tháng sau'), -1, 'không lấy thử thách tháng khác');

/* ---- qua layDuLieu ---- */
const d = API.layDuLieu(tA);
eq(typeof d.mod.ThuThach.thuThach.tienDo, 'number', 'd.mod.ThuThach có trong layDuLieu');
eq(M.goi('modThuThachHoSo', [tA, B]).ma, B, 'goi() nhận modThuThachHoSo');

/* ---- hồ sơ bạn: chỉ công khai ---- */
const hoSo = M.modThuThachHoSo(tA, B);
const s = JSON.stringify(hoSo);
eq(['ma', 'ten', 'lop', 'cap', 'exp', 'chuoi', 'soHuyHieu', 'tongHuyHieu', 'laToi', 'coVuConLai', 'daCoVuHomNay'].every(k => k in hoSo), true, 'hồ sơ đủ trường');
eq(Object.keys(hoSo).length, run('typeof modLinhVatCongKhai_') === 'function' ? 13 : 12, 'hồ sơ không có trường thừa');
eq(/pin|sdt|dienthoai|phone|diem|hoTen/i.test(Object.keys(hoSo).join(',')), false, 'không có PIN/SĐT/điểm/họ tên');
eq(s.includes(hsOf(B).pinBam), false, 'không lộ PIN băm');
eq(hoSo.ten, M.modTtTenNgan_(hsOf(B).hoTen), 'tên rút gọn');
eq(hoSo.ten.split(' ').length <= 2, true, 'tên rút gọn ≤ 2 từ');
eq(M.modThuThachHoSo(tA, A).laToi, true, 'hồ sơ chính mình: laToi');
throws(() => M.modThuThachHoSo(tA, 'HS0000XX'), /Không tìm thấy/, 'mã không có');
throws(() => M.modThuThachHoSo('HS0001.sai', B), /hết hạn/, 'token sai');
eq('linhVat' in hoSo, run('typeof modLinhVatCongKhai_') === 'function', 'linhVat chỉ có khi có mô-đun A');

/* ---- cổ vũ ---- */
throws(() => M.modThuThachCoVu(tA, A), /tự cổ vũ/, 'tự cổ vũ mình');
throws(() => M.modThuThachCoVu(tA, 'HS0000XX'), /Không tìm thấy/, 'cổ vũ mã không có');
eq(db.getSheetByName('CoVu').rows.length, 1, 'lỗi thì chưa ghi dòng cổ vũ nào');
const lockTruoc = locks;
let r1 = M.modThuThachCoVu(tA, B);
eq([r1.ok, r1.conLai], [true, 2], 'cổ vũ lần 1');
eq(locks > lockTruoc, true, 'ghi trong Lock');
eq(db.getSheetByName('CoVu').rows[0], ['TuMa', 'DenMa', 'Ngay', 'ThoiGian', 'DaXem'], 'tiêu đề CoVu');
eq(db.getSheetByName('CoVu').rows[1].slice(0, 3), [A, B, '2026-11-19'], 'dòng cổ vũ');
throws(() => M.modThuThachCoVu(tA, B), /rồi/, 'không cổ vũ 1 bạn 2 lần/ngày');
eq(M.modThuThachCoVu(tA, C).conLai, 1, 'lần 2');
eq(M.modThuThachCoVu(tA, D).conLai, 0, 'lần 3');
throws(() => M.modThuThachCoVu(tA, E), /đủ 3 lần/, 'giới hạn 3 lần/ngày');
eq(db.getSheetByName('CoVu').rows.filter(r => r[0] === A).length, 3, 'đúng 3 dòng của A');
eq(M.modDuLieuThuThach_(hsOf(A), {}).coVuConLai, 0, 'dữ liệu báo hết lượt');
eq(M.modThuThachHoSo(tA, E).coVuConLai, 0, 'hồ sơ báo hết lượt');
/* sang ngày mới thì được cổ vũ lại */
now += 24 * 3600e3;
eq(M.modThuThachCoVu(tA, B).conLai, 2, 'ngày mới: đếm lại từ đầu');
now -= 24 * 3600e3;
/* người khác không bị ảnh hưởng */
eq(M.modThuThachCoVu(tC, B).ok, true, 'em khác có lượt riêng');

/* ---- thông báo & đã xem ---- */
let dB = M.modDuLieuThuThach_(hsOf(B), {});
eq(dB.coVu.length, 3, 'B nhận 3 cổ vũ chưa xem (A hôm nay, A ngày mới, C)');
eq(dB.coVu[0].ten, M.modTtTenNgan_(hsOf(A).hoTen), 'tên người cổ vũ rút gọn');
eq(Object.keys(dB.coVu[0]).sort(), ['ten', 'thoiGian', 'tu'], 'thông báo chỉ có tu/ten/thoiGian');
eq(M.modDuLieuThuThach_(hsOf(A), {}).coVu.length, 0, 'A không có cổ vũ đến');
eq(M.modDuLieuThuThach_(hsOf(C), {}).coVu.length, 1, 'C nhận 1 cổ vũ');
let dx = M.modThuThachDaXem(tB);
eq(dx.soDong, 3, 'đánh dấu 3 dòng đã xem');
eq(M.modDuLieuThuThach_(hsOf(B), {}).coVu.length, 0, 'sau khi xem: hết thông báo');
eq(M.modDuLieuThuThach_(hsOf(C), {}).coVu.length, 1, 'đã xem của B không ảnh hưởng C');
eq(M.modThuThachDaXem(tB).soDong, 0, 'gọi lại đã xem: không đổi');
eq(db.getSheetByName('CoVu').rows.slice(1).filter(r => r[1] === B).every(r => r[4] === 'x'), true, 'cột DaXem = x');
eq(db.getSheetByName('CoVu').rows.slice(1).filter(r => r[1] === C)[0][4], '', 'DaXem của C vẫn trống');
throws(() => M.modThuThachDaXem('x.y'), /hết hạn/, 'đã xem cần token');

/* ---- không ghi vào Sheet lớp ---- */
eq(Object.keys(lopData).every(n => classBook.getSheetByName(n).rows.length === lopData[n].length), true, 'Sheet lớp không bị ghi');

/* thưởng thử thách: chỉ em có góp câu đúng */
{
  const T = run('ttTinhThuong_');
  const rows = [['2026-12', '*', 'Chung', 20, 50, ''], ['2026-12', 'L2', 'Riêng', 5, 30, '']];
  const hs = [{ ma: 'a', lop: 'L1', conHoc: true }, { ma: 'b', lop: 'L1', conHoc: true }, { ma: 'c', lop: 'L1', conHoc: true }, { ma: 'd', lop: 'L2', conHoc: true }, { ma: 'e', lop: 'L2', conHoc: true }];
  const luot = [{ ma: 'a', thang: '2026-12', dung: 40 }, { ma: 'b', thang: '2026-12', dung: 25 }, { ma: 'd', thang: '2026-12', dung: 4 }, { ma: 'e', thang: '2026-12', dung: 1 }, { ma: 'c', thang: '2026-11', dung: 99 }];
  eq(JSON.parse(JSON.stringify(T(rows, hs, luot, '2026-12-14'))), { a: { exp: 50, thang: 50 }, b: { exp: 50, thang: 50 }, d: { exp: 30, thang: 30 }, e: { exp: 30, thang: 30 } }, 'thưởng: lớp đạt mục tiêu (20×3=60), em c không góp tháng này thì không thưởng');
  eq(JSON.parse(JSON.stringify(T(rows, hs, luot.slice(1), '2026-12-14'))).a, undefined, 'lớp chưa đạt mục tiêu thì không ai được thưởng');
}
{ // em học 2 lớp (Lý + Hoá Sinh): câu đúng chia theo môn cho từng lớp
  const H = run('ttMonHopLop_'), T = run('ttTinhThuong_');
  eq([H('Lý 7ONL1', 'Vật lý'), H('Lý 7ONL1', 'Hoá học'), H('Hoá Sinh 7ONL1', 'Sinh học'), H('Hoá Sinh 7ONL1', 'Vật lý'), H('Lý Hoá Sinh 6ONL1', 'Hoá học'), H('6ONL TEST', 'Hoá học')],
    [true, false, true, false, true, true], 'mon hop lop');
  const rows = [['2026-12', '*', 'TT', 10, 50, '']];
  const hs = [{ ma: 'A', lops: ['Lý 7', 'Hoá Sinh 7'], conHoc: true }, { ma: 'B', lops: ['Lý 7', 'Hoá Sinh 7'], conHoc: true }];
  const luot = [{ ma: 'A', thang: '2026-12', dung: 30, mon: { 'Hoá học': 25, 'Vật lý': 5 } }, { ma: 'B', thang: '2026-12', dung: 0, mon: {} }];
  const r = JSON.parse(run('JSON').stringify(T(run('JSON').parse(JSON.stringify(rows)), run('JSON').parse(JSON.stringify(hs)), run('JSON').parse(JSON.stringify(luot)), '2026-12-15')));
  eq(r, { A: { exp: 50, thang: 50 } }, 'Hoa Sinh dat (25 >= 20), Ly chua (5 < 20): A duoc thuong 1 lan');
}
console.log(`KET QUA MOD THU THACH: ${ok} dung, ${fail} sai`);
process.exit(fail ? 1 : 0);
