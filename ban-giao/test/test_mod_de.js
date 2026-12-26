/* Kiểm thử mô-đun D (Đề: kiểu câu mới + kho đề giáo viên).
   cat Code.gs Api.gs QuanLy.gs ModDe.gs > Code.js     (nếu chưa có ModDiem.gs, test tự giả gvAuth_)
   node test/test_mod_de.js Code.js test/du-lieu/test.json test/du-lieu/bank.json */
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
  PropertiesService: { getScriptProperties: () => ({ getProperty: k => props[k] ?? null, setProperty: (k, v) => { props[k] = v; } }) },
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

{ /* Luôn giả gvAuth_ để test độc lập với ModDiem.gs */
  run("gvAuth_ = function (t) { if (t === 'GVOK') return { ten: 'Thầy A', lop: ['*'] }; if (t === 'GV2') return { ten: 'Cô B', lop: ['Lớp 1'] }; throw new Error('Phiên đăng nhập giáo viên hết hạn.'); };");
}
run('caiDat()');
db.getSheetByName('Lop').rows.push(['Lớp TEST', 'https://docs.google.com/spreadsheets/d/ID_TEST_LOP_ABCDEFGHIJ/edit', true, '', '']);
db.getSheetByName('NganHangCau').rows.push(...bank);
run('dongBo_()');
const hsRows = db.getSheetByName('HocSinh').rows;
hsRows[hsRows.findIndex(r => r[0] === 'HS0001')][4] = crypto.createHash('sha256').update('HS0001:1234').digest('hex');
const API = run('API');
const goi = (f, a) => run('goi')(f, a);
const J = x => JSON.parse(JSON.stringify(x));

/* ---------- 1. Đọc mẫu chữ ---------- */
const MAU = [
  '[TN] Đơn vị của lực là?', 'A. kg', '*B. N', 'C. J', 'D. W', '',
  '[DS1] Vận tốc là đại lượng vectơ. => Đ', '',
  '[DS] Cho vật rơi tự do...', 'a) Vật chuyển động thẳng đều => S', 'b) Gia tốc bằng g => Đ', 'c) Vận tốc không đổi => S', 'd) Quãng đường tăng theo thời gian => Đ', 'Lời giải: a sai vì có gia tốc.', '',
  '[TLN] Một vật rơi 2 s, g = 10 m/s². Quãng đường là bao nhiêu mét? => 20', 'Ảnh: https://example.com/a.png', '',
  '[GHEP] Nối đại lượng với đơn vị', 'Lực = N', 'Công = J', 'Công suất = W', '',
  '[DIEN] Đơn vị của lực là ___, của công là ___. => N | J ; nhiễu: W, kg', '',
  '[SAPXEP] Sắp xếp các bước đo gia tốc rơi tự do', '1. Lắp dụng cụ', '2. Thả vật', '3. Đọc thời gian', '4. Tính g'
].join('\n');
const r = J(run('docMauDe_')(MAU));
eq(r.loi, [], 'mẫu chuẩn không lỗi');
eq(r.cau.map(c => c.Loai), ['TN', 'DS1', 'DS', 'TLN', 'GHEP', 'DIEN', 'SAPXEP'], 'đủ 7 kiểu');
eq([r.cau[0].DapAn, JSON.parse(r.cau[0].LuaChon)[1]], ['B', 'N'], 'TN đáp án B');
eq([r.cau[1].De, r.cau[1].DapAn], ['Vận tốc là đại lượng vectơ.', 'Đ'], 'DS1');
eq([r.cau[2].DapAn, JSON.parse(r.cau[2].LuaChon).length, r.cau[2].LoiGiai], ['SĐSĐ', 4, 'a sai vì có gia tốc.'], 'DS 4 ý + lời giải');
eq([r.cau[3].DapAn, r.cau[3].Anh], ['20', 'https://example.com/a.png'], 'TLN + ảnh');
eq([JSON.parse(r.cau[4].LuaChon), r.cau[4].DapAn], [{ trai: ['Lực', 'Công', 'Công suất'], phai: ['N', 'J', 'W'] }, '["N","J","W"]'], 'GHEP');
eq([r.cau[5].De, r.cau[5].DapAn, JSON.parse(r.cau[5].LuaChon)], ['Đơn vị của lực là ___, của công là ___.', 'N|J', { tu: ['N', 'J', 'W', 'kg'] }], 'DIEN');
eq([JSON.parse(r.cau[6].LuaChon), r.cau[6].DapAn], [['Lắp dụng cụ', 'Thả vật', 'Đọc thời gian', 'Tính g'], '["Lắp dụng cụ","Thả vật","Đọc thời gian","Tính g"]'], 'SAPXEP');
eq(r.cau[6].dong, 26, 'số dòng của câu SAPXEP');

const L = (s) => J(run('docMauDe_')(s));
let e = L('Lạc dòng\n[TN] Đề\nA. 1\nB. 2\nC. 3\nD. 4');
eq([e.loi.map(x => x.dong), e.cau.length], [[1, 2], 0], 'dòng ngoài câu + TN thiếu đáp án');
e = L('[TN] Đề\nA. 1\n*B. 2\nC. 3');
eq(e.loi.map(x => x.dong), [1], 'TN thiếu phương án báo ở dòng câu');
e = L('[TN] Đề\nA. 1\n*B. 2\n*C. 3\nD. 4');
eq(e.loi[0].dong, 4, 'TN hai dấu * báo đúng dòng 4');
e = L('[DS1] abc => X');
eq(e.loi.length, 1, 'DS1 đáp án lạ');
e = L('[DS1] abc');
eq(e.loi.length, 1, 'DS1 thiếu =>');
e = L('[DS1] Dòng 1 => Đ\n[DS1] Dòng 2 => ?\n[DS1] Dòng 3 => Sai');
eq([e.cau.length, e.loi.map(x => x.dong), e.cau[1].DapAn], [2, [2], 'S'], 'lỗi dòng 2, vẫn nhận câu 1 và 3');
e = L('[TLN] Hỏi => hai mươi');
eq(e.loi.length, 1, 'TLN không phải số');
e = L('[TLN] Hỏi => 0,5');
eq(e.cau[0].DapAn, '0,5', 'TLN dấu phẩy');
e = L('[GHEP] Nối\nA = 1');
eq(e.loi.length, 1, 'GHEP một cặp');
e = L('[GHEP] Nối\nA = 1\nB = 1\nC = 3');
eq(e.loi.length, 1, 'GHEP vế phải trùng bị báo');
e = L('[GHEP] Nối\nA = 1\nB 2');
eq([e.loi.length, e.loi[0].dong], [1, 3], 'GHEP thiếu dấu =');
e = L('[DIEN] Đề ___ và ___ => N ; nhiễu: kg');
eq(e.loi.length, 1, 'DIEN thiếu từ');
e = L('[DIEN] Không có chỗ trống => N');
eq(e.loi.length, 1, 'DIEN không có ___');
e = L('[DIEN] Lực đo bằng _____ => N');
eq([e.cau[0].De, e.cau[0].DapAn, JSON.parse(e.cau[0].LuaChon).tu], ['Lực đo bằng ___', 'N', ['N']], 'DIEN không nhiễu, gạch dài');
e = L('[SAPXEP] X\n1. a');
eq(e.loi.length, 1, 'SAPXEP 1 bước');
e = L('[SAPXEP] X\n- a\n- b\n- c');
eq(e.cau[0].DapAn, '["a","b","c"]', 'SAPXEP gạch đầu dòng');
e = L('[DS] Đề\na) A => Đ\nb) B => S\nc) C => Đ');
eq(e.loi.length, 1, 'DS thiếu ý d');
e = L('[TLN] Đề => 5\nẢnh: ftp://x');
eq(e.loi.length, 1, 'Ảnh link lạ');
e = L('﻿[DS1] Có BOM => Đ\r\n');
eq(e.cau.length, 1, 'BOM + CRLF');
e = L('');
eq([e.cau.length, e.loi.length], [0, 0], 'rỗng');
e = L('[tn] đề\na. 1\nb. 2\n*c. 3\nd. 4');
eq(e.cau[0].DapAn, 'C', 'chữ thường');

/* ---------- 2. Chấm từng kiểu ---------- */
const C = run('chamCau_');
eq(C({ Loai: 'DS1', DapAn: 'Đ' }, 'đ'), 1, 'DS1 đúng');
eq(C({ Loai: 'DS1', DapAn: 'Đ' }, 'D'), 1, 'DS1 gõ D');
eq(C({ Loai: 'DS1', DapAn: 'S' }, 'Đ'), 0, 'DS1 sai');
eq(C({ Loai: 'DS1', DapAn: 'S' }, ''), 0, 'DS1 bỏ trống');
eq(C({ Loai: 'DIEN', DapAn: 'N|J' }, 'n|J'), 1, 'DIEN hoa thường');
eq(C({ Loai: 'DIEN', DapAn: 'N|J|W' }, 'N|x|W'), 2 / 3, 'DIEN 2/3');
eq(C({ Loai: 'DIEN', DapAn: 'N|J' }, ' N | J '), 1, 'DIEN thừa cách');
eq(C({ Loai: 'DIEN', DapAn: 'N|J' }, '|'), 0, 'DIEN rỗng');
eq(C({ Loai: 'LA', DapAn: 'x' }, 'x'), 0, 'kiểu lạ = 0');
const g = r.cau[4], s = r.cau[6];
const bg = Object.assign({ MaCau: 'Q0001' }, g), bs = Object.assign({ MaCau: 'Q0002' }, s);

/* ---------- 3. Trộn và chấm sau trộn ---------- */
const gui = (c) => J(run('modDeGuiCau_')(c, { maCau: c.MaCau, loai: c.Loai, de: c.De, luaChon: JSON.parse(c.LuaChon), anh: [] }));
const og = gui(bg);
eq(og.luaChon.trai, ['Lực', 'Công', 'Công suất'], 'GHEP vế trái giữ nguyên');
eq(og.luaChon.phai.slice().sort(), ['J', 'N', 'W'], 'GHEP vế phải đủ phần tử');
eq(typeof og.k, 'string', 'GHEP có khoá trộn');
eq(JSON.stringify(og).includes('DapAn'), false, 'GHEP không lộ DapAn');
const gDung = (o) => o.k + ':' + o.luaChon.trai.map((t, i) => i + '-' + o.luaChon.phai.indexOf(['N', 'J', 'W'][i])).join(',');
eq(C(bg, gDung(og)), 1, 'GHEP đúng sau trộn');
const pN = og.luaChon.phai.indexOf('N'), pJ = og.luaChon.phai.indexOf('J'), pW = og.luaChon.phai.indexOf('W');
eq(C(bg, og.k + ':0-' + pN + ',1-' + pW + ',2-' + pJ), 1 / 3, 'GHEP 1/3 khi đổi 2 cặp');
eq(C(bg, og.k + ':0-' + pN), 1 / 3, 'GHEP chỉ nối 1 cặp đúng');
eq(C(bg, og.k + ':0-' + pN + ',0-' + pN + ',0-' + pN), 1 / 3, 'GHEP nối lặp một ô chỉ tính 1 lần');
eq(C(bg, '0-0,1-1,2-2'), 0, 'GHEP thiếu khoá = 0');
eq(C(bg, og.k + ':9-9,x,-'), 0, 'GHEP rác');
const ds = new Set(); for (let i = 0; i < 30; i++) ds.add(gui(bg).k);
eq(ds.size > 25, true, 'khoá trộn ngẫu nhiên mỗi lần');
const hv1 = run('deHoanVi_')(8, 'a', false), hv2 = run('deHoanVi_')(8, 'a', false);
eq(hv1, hv2, 'hoán vị xác định theo hạt giống');
eq(hv1.slice().sort(), [0, 1, 2, 3, 4, 5, 6, 7], 'hoán vị đủ phần tử');
let khacId = true; for (let i = 0; i < 200; i++) { const p = run('deHoanVi_')(3, 'x' + i, true); if (p.join() === '0,1,2') khacId = false; }
eq(khacId, true, 'SAPXEP không bao giờ gửi đúng thứ tự');

const os = gui(bs), thuTu = ['Lắp dụng cụ', 'Thả vật', 'Đọc thời gian', 'Tính g'];
eq(os.luaChon.slice().sort(), thuTu.slice().sort(), 'SAPXEP đủ bước');
eq(os.luaChon.join() === thuTu.join(), false, 'SAPXEP đã trộn');
const sd = thuTu.map(t => os.luaChon.indexOf(t));
eq(C(bs, os.k + ':' + sd.join(',')), 1, 'SAPXEP đúng sau trộn');
eq(C(bs, os.k + ':' + [sd[1], sd[0], sd[2], sd[3]].join(',')), 0.5, 'SAPXEP đổi 2 bước đầu = 2/4');
eq(C(bs, os.k + ':' + sd.slice(0, 2).join(',')), 0.5, 'SAPXEP mới xếp 2 bước đúng đầu');
eq(C(bs, os.k + ':' + os.luaChon.map((_, i) => i).join(',')) < 1, true, 'SAPXEP giữ nguyên thứ tự trộn không đạt tối đa');
const od = gui(Object.assign({ MaCau: 'Q0003' }, r.cau[5]));
eq(od.luaChon.tu.slice().sort(), ['J', 'N', 'W', 'kg'], 'DIEN gửi đủ từ');
const o1 = gui(Object.assign({ MaCau: 'Q0004' }, r.cau[1]));
eq(o1.luaChon, [], 'DS1 luaChon rỗng');
const otn = run('modDeGuiCau_')({ Loai: 'TN' }, { luaChon: ['a'] });
eq(otn.luaChon, ['a'], 'TN giữ nguyên');

/* ---------- 4. Kho đề: lưu, gần đây, tắt ---------- */
throws(() => goi('gvDeDoc', ['sai', MAU]), /hết hạn/, 'token GV sai khi đọc');
throws(() => goi('gvDeLuu', ['sai', r.cau, 'X', 1]), /hết hạn/, 'token GV sai khi lưu');
const doc = J(goi('gvDeDoc', ['GVOK', MAU]));
eq([doc.cau.length, doc.loi.length], [7, 0], 'gvDeDoc qua goi()');
eq(db.getSheetByName('NganHangCau').getLastRow(), bank.length + 1, 'gvDeDoc không ghi Sheet');
throws(() => goi('gvDeLuu', ['GVOK', doc.cau, '', 1]), /chương/, 'chưa chọn chương');
throws(() => goi('gvDeLuu', ['GVOK', [], 'X', 1]), /Không có câu/, 'danh sách rỗng');
const ver0 = props['DATA_VER']; now += 1000;
const lu = J(goi('gvDeLuu', ['GVOK', doc.cau, 'Kiểu mới', 1]));
eq([lu.them, lu.bo], [7, 0], 'lưu 7 câu');
eq(lu.ma, ['Q0001', 'Q0002', 'Q0003', 'Q0004', 'Q0005', 'Q0006', 'Q0007'], 'mã Q tự tăng');
eq(props['DATA_VER'] !== ver0 && !!props['DATA_VER'], true, 'đặt lại DATA_VER');
const hang = db.getSheetByName('NganHangCau').rows.slice(-7);
eq([hang[0][0], hang[0][1], hang[0][3], hang[0][4], hang[0][10], hang[0][11]], ['Q0001', 'Kiểu mới', '1', 'TN', 'Thầy A', 'TRUE'], 'hàng ghi vào Sheet');
const lu2 = J(goi('gvDeLuu', ['GV2', doc.cau.concat([{ Loai: 'TN', De: 'hỏng', LuaChon: '[]', DapAn: 'Z' }, 5, null]), 'Kiểu mới', 9]));
eq([lu2.them, lu2.bo, lu2.ma[0]], [7, 3, 'Q0008'], 'câu hỏng bị bỏ, độ khó 9 về 1, mã tiếp tục');
eq(db.getSheetByName('NganHangCau').rows.slice(-1)[0][3], '1', 'độ khó ngoài khoảng về 1');
const lu3 = J(goi('gvDeLuu', ['GVOK', [Object.assign({}, doc.cau[0], { DapAn: 'Z' }), doc.cau[1]], 'Kiểu mới', 2]));
eq([lu3.them, lu3.bo], [1, 1], 'đáp án sai bị từ chối khi lưu');
let gdAll = J(goi('gvDeGanDay', ['GVOK'])), gd = gdAll.ds;
eq([gd.length, gd[0].maCau, gd[0].bat], [15, 'Q0015', true], 'gần đây: mới nhất trước (GV *)');
eq(gdAll.chuong.some(c => c.ten === 'Kiểu mới' && c.soCau === 15), true, 'gợi ý chương có chương vừa up');
gd = J(goi('gvDeGanDay', ['GV2'])).ds;
eq(gd.length, 7, 'GV thường chỉ thấy câu của mình');
throws(() => goi('gvDeTat', ['GV2', 'Q0001']), /khác/, 'GV không tắt câu người khác');
throws(() => goi('gvDeTat', ['GVOK', 'KLT101-P1-C01']), /Q/, 'không tắt câu ngân hàng cũ');
throws(() => goi('gvDeTat', ['GVOK', 'Q9999']), /Không thấy/, 'mã không có');
eq(J(goi('gvDeTat', ['GV2', 'Q0008'])), { ok: true, bat: false }, 'tắt câu của mình');
eq(db.getSheetByName('NganHangCau').rows.filter(x => x[0] === 'Q0008')[0][11], 'FALSE', 'Bat FALSE trong Sheet');
eq(J(goi('gvDeGanDay', ['GV2'])).ds.filter(x => x.maCau === 'Q0008')[0].bat, false, 'gần đây hiện đã tắt');
eq(J(goi('gvDeTat', ['GV2', 'Q0008', true])).bat, true, 'bật lại');
/* không thuộc lớp/môn này → chọn lại */
const dpl = J(goi('gvDeDoiPhanLoai', ['GV2', 'Q0008', { lop: '7', mon: 'Vật lý', chuong: 'gì cũng được', bai: 'Bài 13. Độ to và độ cao của âm' }]));
eq([dpl.cau.lop, dpl.cau.mon, dpl.cau.chuong, dpl.cau.bai], ['7', 'Vật lý', 'Chương IV. Âm thanh', 'Bài 13. Độ to và độ cao của âm'], 'đổi lớp/môn: chương theo bài');
throws(() => goi('gvDeDoiPhanLoai', ['GV2', 'Q0008', { lop: '', mon: 'Vật lý', chuong: 'x' }]), /chọn lớp/, 'đổi lớp: thiếu lớp');
throws(() => goi('gvDeDoiPhanLoai', ['GV2', 'Q0001', { lop: '7', mon: 'Vật lý', chuong: 'x' }]), /khác/, 'đổi lớp: câu người khác');

/* ---------- 4b. Sửa 1 câu đã có ---------- */
const lay = J(goi('gvDeLayCau', ['GV2', 'Q0001']));
eq([lay.sua, lay.chu.slice(0, 5), lay.cau.loai, lay.doKho], [false, '[TN] ', 'TN', 1], 'lấy câu: GV khác chỉ xem');
eq(J(goi('gvDeLayCau', ['GVOK', 'Q0001'])).sua, true, 'GV quyền tất cả sửa được');
throws(() => goi('gvDeSuaCau', ['GV2', 'Q0001', lay.chu, { doKho: 2, chuong: 'Kiểu mới' }]), /khác/, 'không sửa câu người khác');
const chuMoi = lay.chu.replace(/^\[TN\] .*$/m, '[TN] Đề đã sửa số liệu 12 m/s');
const sc = J(goi('gvDeSuaCau', ['GVOK', 'Q0001', chuMoi, { doKho: 4, chuong: 'Kiểu mới', bai: 'Bài 3. Thử', lop: '8', mon: 'Vật lý' }]));
const hq = db.getSheetByName('NganHangCau').rows.filter(x => x[0] === 'Q0001')[0];
eq([sc.ok, hq[1], hq[3], hq[5], hq[10], hq[11], hq[12], hq[13], hq[14]], [true, 'Kiểu mới', '4', 'Đề đã sửa số liệu 12 m/s', 'Thầy A', 'TRUE', '8', 'Vật lý', 'Bài 3. Thử'], 'sửa câu: ghi đề, độ khó, lớp, môn, bài; giữ người up');
eq(sc.cau.de, 'Đề đã sửa số liệu 12 m/s', 'trả về câu mới');
throws(() => goi('gvDeSuaCau', ['GVOK', 'Q0001', chuMoi.replace('*', ''), { doKho: 4, chuong: 'Kiểu mới' }]), /đáp án/, 'thiếu đáp án thì báo lỗi');
throws(() => goi('gvDeSuaCau', ['GVOK', 'Q0001', chuMoi + '\n' + chuMoi, { doKho: 4, chuong: 'Kiểu mới' }]), /đúng 1 câu/, 'chỉ 1 câu');
throws(() => goi('gvDeSuaCau', ['GVOK', 'Q0001', chuMoi, { doKho: 4, chuong: '' }]), /chương/, 'thiếu chương');
throws(() => goi('gvDeSuaCau', ['GVOK', 'Q9999', chuMoi, { doKho: 4, chuong: 'X' }]), /Không thấy/, 'mã không có');
['Q0002', 'Q0003', 'Q0004', 'Q0005', 'Q0006', 'Q0007'].forEach(m => {
  const x = J(goi('gvDeLayCau', ['GVOK', m])), tr = db.getSheetByName('NganHangCau').rows.filter(r => r[0] === m)[0].slice(4, 10).join('|');
  goi('gvDeSuaCau', ['GVOK', m, x.chu, { doKho: x.doKho, chuong: x.chuong }]);
  eq(db.getSheetByName('NganHangCau').rows.filter(r => r[0] === m)[0].slice(4, 10).join('|'), tr, 'lưu lại không đổi gì: ' + x.cau.loai);
});

/* ---------- 5. layDe + nopBai qua API với kiểu mới ---------- */
const dn = API.dangNhap('HS0001', '1234');
const hsr = (c) => db.getSheetByName('NganHangCau').rows.filter(x => x[0] === c)[0];
db.getSheetByName('NganHangCau').rows.push(
  ['Q0100', 'Kiểu mới', '', '1', 'DS1', 'Thêm 1', '[]', 'S', '', '', 'Thầy A', 'TRUE'],
  ['Q0101', 'Kiểu mới', '', '1', 'DS1', 'Thêm 2', '[]', 'Đ', '', '', 'Thầy A', 'TRUE'],
  ['Q0102', 'Kiểu mới', '', '1', 'DS1', 'Thêm 3', '[]', 'Đ', '', '', 'Thầy A', 'TRUE']);
const de = API.layDe(dn.token, 'Kiểu mới');
eq(de.cau.length, 10, 'đề 10 câu kiểu mới');
eq(de.cau.some(c => 'DapAn' in c || 'dapAn' in c), false, 'không lộ đáp án');
const dapDung = {};
de.cau.forEach(c => {
  const gr = hsr(c.maCau);
  if (c.loai === 'GHEP') { const goc = JSON.parse(gr[6]); dapDung[c.maCau] = c.k + ':' + c.luaChon.trai.map((t, i) => i + '-' + c.luaChon.phai.indexOf(goc.phai[goc.trai.indexOf(t)])).join(','); }
  else if (c.loai === 'SAPXEP') { const goc = JSON.parse(gr[6]); dapDung[c.maCau] = c.k + ':' + goc.map(t => c.luaChon.indexOf(t)).join(','); }
  else dapDung[c.maCau] = gr[7];
});
const kq = API.nopBai(dn.token, de.maLuot, dapDung);
eq(kq.soDung, 10, 'nộp bài đủ đúng = 10');
eq(kq.ketQua.every(k => k.diem === 1), true, 'mọi câu 1 điểm');
const de2 = API.layDe(dn.token, 'Kiểu mới');
const tl2 = {};
de2.cau.forEach(c => { if (c.loai === 'DS1') tl2[c.maCau] = 'Đ'; });
const kq2 = API.nopBai(dn.token, de2.maLuot, tl2);
eq(kq2.soDung < 10 && kq2.ketQua.every(k => k.diem === 0 || k.diem === 1), true, 'chỉ làm DS1 thì điểm thấp');
const de3 = API.layDe(dn.token, 'Kiểu mới'), tl3 = {};
de3.cau.forEach(c => {
  if (c.loai === 'SAPXEP') tl3[c.maCau] = c.k + ':' + c.luaChon.map((_, i) => i).join(',');
  if (c.loai === 'DIEN') tl3[c.maCau] = hsr(c.maCau)[7].split('|')[0] + '|zzz';
});
const kq3 = API.nopBai(dn.token, de3.maLuot, tl3);
eq(kq3.ketQua.every(k => k.diem >= 0 && k.diem <= 1), true, 'điểm phần nằm trong 0..1');
const diemDIEN = kq3.ketQua.filter(k => de3.cau.find(c => c.maCau === k.maCau).loai === 'DIEN').map(k => k.diem);
eq(diemDIEN.every(x => x === 0.5), true, 'DIEN đúng 1/2 chỗ');
throws(() => API.nopBai(dn.token, de.maLuot, {}), /đã nộp|hết hạn/, 'không nộp hai lần');

/* câu trùng */
{
  const bank = [{ MaCau: 'Q0001', De: 'Một vật có khối lượng 2 kg. Trọng lượng của vật là bao nhiêu?', LuaChon: '["10 N","20 N","2 N","200 N"]' }];
  const T = run('deTimTrung_');
  const r = T([
    { De: 'Một vật có khối lượng 2 kg. Trọng lượng của vật là bao nhiêu?', LuaChon: '["10 N","20 N","2 N","200 N"]' },
    { De: 'Một vật có khối lượng 5 kg. Trọng lượng của vật là bao nhiêu?', LuaChon: '["50 N","5 N","500 N","0,5 N"]' },
    { De: 'Đơn vị đo áp suất là gì?', LuaChon: '["Pa","N","J","W"]' },
    { De: 'Đơn vị đo áp suất là gì?', LuaChon: '["Pa","N","J","W"]' }
  ], bank);
  eq(r[0] && [r[0].loai, r[0].ma], ['trung', 'Q0001'], 'trùng y hệt câu trong kho');
  eq(r[1] && r[1].loai, 'dang', 'cùng dạng khác số liệu');
  eq(r[2], null, 'câu mới không trùng');
  eq(r[3] && [r[3].loai, r[3].ma], ['trung', 'câu 3 trong lô này'], 'trùng trong chính lô đang nhập');
}
/* giao đề */
{
  const TT = run('kdTrangThaiGiao_'), L = run('kdLuotCuaGiao_');
  const luot = [{ de: 'Đề cô giao: KT 15p [GD001]', soCau: 10, soDung: 7 }, { de: 'Đề cô giao: KT 15p [GD001]', soCau: 10, soDung: 9 }, { de: 'Tổng hợp', soCau: 10, soDung: 10 }, { de: 'x [GD0010]', soCau: 1, soDung: 1 }];
  eq(L(luot, 'GD001').length, 2, 'lượt của 1 lần giao');
  const g = { han: '2026-12-20', soLan: 2 };
  eq(JSON.parse(JSON.stringify(TT(g, L(luot, 'GD001'), '2026-12-14'))), { soLanLam: 2, diemCao: 9, soCau: 10, conLuot: false, hetHan: false }, 'hết lượt, điểm cao nhất');
  eq(TT({ han: '2026-12-10', soLan: 0 }, [], '2026-12-14').hetHan, true, 'hết hạn');
  eq(TT({ han: '', soLan: 0 }, L(luot, 'GD001'), '2026-12-14').conLuot, true, 'không giới hạn');
}

/* độ khó tự động */
{
  const D = run('kdDoKhoTheoTiLe_');
  eq([0.9, 0.8, 0.7, 0.5, 0.3, 0.1].map(D), [1, 2, 2, 3, 4, 5], 'nguong do kho');
  const tk = run('kdThongKeCau_')([['L1', 'HS1', '', '', 2, 1.5, 0, 0, JSON.stringify([['Q1', 'A', 1], ['Q2', 'ĐS', 0.5]])], ['L2', 'HS2', '', '', 1, 0, 0, 0, JSON.stringify([['Q1', 'B', 0]])]]);
  eq([tk.Q1.lam, tk.Q1.doKho, tk.Q2.doKho], [2, 3, 3], 'thong ke cau tu luot');
}
console.log('Đạt', ok, '· Sai', fail);
process.exit(fail ? 1 : 0);
