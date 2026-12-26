// Kiểm thử mô-đun A (linh vật): máy chủ + phần giao diện chạy được trong node.
// node test_mod_linhvat.js <Code.js ghép gồm ModLinhVat.gs> <test.json> <bank.json>
// Dùng lại khung giả lập Apps Script của test_api.js (phần trước dòng "const run").
const fs = require('fs'), path = require('path');
const src = fs.readFileSync(path.join(__dirname, 'test_api.js'), 'utf8');
const khung = src.slice(0, src.indexOf('const run = s =>'));
const thanh = `
const run = s => vm.runInContext(s, ctx);
let ok = 0, fail = 0;
const eq = (a, b, m) => { if (JSON.stringify(a) === JSON.stringify(b)) ok++; else { fail++; console.log('SAI:', m, JSON.stringify(a), '!=', JSON.stringify(b)); } };
const throws = (f, re, m) => { try { f(); fail++; console.log('SAI (không báo lỗi):', m); } catch (e) { if (re.test(e.message)) ok++; else { fail++; console.log('SAI lỗi:', m, e.message); } } };

/* ---- Máy chủ ---- */
run('caiDat()');
db.getSheetByName('HocSinh').rows.push(['HS0001', 'Em A', 'Lớp TEST', '', 'pin', '', ''], ['HS0002', 'Em B', 'Lớp TEST', '', 'pin2', '', '']);
const tok = run("kyToken_('HS0001','pin')"), tok2 = run("kyToken_('HS0002','pin2')");
const hs = { ma: 'HS0001', hoTen: 'Em A', lop: 'Lớp TEST' };
const DL = run('modDuLieuLinhVat_'), CHON = run('modLinhVatChon'), CK = run('modLinhVatCongKhai_');
eq(DL(hs, {}), { linhVat: '', ngayThi: '' }, 'chua chon');
eq(db.getSheetByName('LinhVat'), null, 'doc khong tao tab');
throws(() => CHON(tok, 'pikachu'), /không hợp lệ/, 'ma la');
throws(() => CHON(tok + 'x', 'dragon'), /hết hạn/, 'token gia');
eq(CHON(tok, 'dragon'), { linhVat: 'dragon' }, 'chon rong');
const r = db.getSheetByName('LinhVat').rows;
eq(r[0], ['MaHS', 'LinhVat', 'NgayChon'], 'tieu de');
eq([r[1][0], r[1][1], r[1][2], typeof r[1][2]], ['HS0001', 'dragon', '2026-11-19', 'string'], 'dong chon, ngay dang chu');
eq(CHON(tok, 'cat').linhVat, 'cat', 'doi linh vat');
eq(r.length, 2, 'khong ghi them');
eq(DL(hs, {}).linhVat, 'cat', 'du lieu sau khi doi');
eq(run('goi')('modLinhVatChon', [tok2, 'cat']).linhVat, 'cat', 'goi() nhan modLinhVatChon');
eq([CK('HS0001'), CK('HS0002'), CK('HS9999')], ['cat', 'cat', ''], 'cong khai cho ho so ban');
eq(run('modDuLieu_')(hs, {}).LinhVat.linhVat, 'cat', 'modDuLieu_ gan vao d.mod.LinhVat');
/* Ngày thi trong CauHinh */
const ch = db.getSheetByName('CauHinh').rows;
ch.push(['NGAY_THI', '11/6/2027']);
eq(DL(hs, {}).ngayThi, '2027-06-11', 'ngay thi dd/mm/yyyy');
ch[ch.length - 1][1] = new Date(Date.UTC(2027, 5, 10, 17));
eq(DL(hs, {}).ngayThi, '2027-06-11', 'ngay thi kieu Date (gio VN)');
ch[ch.length - 1][1] = 'abc';
eq(DL(hs, {}).ngayThi, '', 'ngay thi sai dang');

/* ---- Giao diện: chạy mod_linhvat.js với S/DOM tối thiểu ---- */
const path = require('path');
const ui = fs.readFileSync(path.join(__dirname, '..', 'cong-cu', 'giao-dien-v06', 'mod_linhvat.js'), 'utf8');
eq(ui.includes('//'), false, 'khong co // trong ma giao dien');
const hooks = {};
const W = { S: { data: null }, HOOKS: hooks, matchMedia: () => ({ matches: true }), setInterval: () => 0, setTimeout: () => 0,
  document: { hidden: true, querySelectorAll: () => [] }, onHook: (t, f) => (hooks[t] = hooks[t] || []).push(f),
  esc: s => String(s), Map, Math, Date, String, Number, Array, Object, JSON, RegExp, console };
W.window = W;
const vm2 = require('vm'); vm2.createContext(W); vm2.runInContext(ui, W);
const LVH = W.LVH;
eq(Object.keys(LVH.LINES).sort(), ['cat','dragon','hero','phoenix','sage','star','tree','wolf'], '8 huong');
let loiVe = 0;
Object.keys(LVH.LINES).forEach(l => { for (let k = 0; k < 10; k++) { try { const s = LVH.evo(l, 'base', k); if (!/^<svg[^]*<\\/svg>$/.test(s)) loiVe++; } catch (e) { loiVe++; } } });
eq(loiVe, 0, 've du 8 x 10 hinh');
eq([0, 1, 4, 9, 15].map(c => vm2.runInContext('lvMuc(' + c + ')', W)), [0, 1, 4, 9, 9], 'quy doi cap -> muc');
eq(/class="evfx lv3"/.test(W.lvHtml('cat', 3)) && /l-cat k3/.test(W.lvHtml('cat', 3)), true, 'lvHtml cho mo-dun D');
eq(W.lvHtml('xyz', 2), '', 'lvHtml ma la');
const d = { homNay: '2026-11-19', cap: { cap: 4 }, exp: { chuoi: 2, ngayLuyenCuoi: '2026-11-18' }, expHomNay: 0, nhiemVu: [{ xong: false }], mod: { LinhVat: { linhVat: 'dragon', ngayThi: '' } } };
const cau = (dd, sk) => { W.S.data = dd; W.S.lvSuKien = sk || null; return vm2.runInContext('lvCau(S.data, "dragon", true)', W); };
eq(/Rồng|[A-ZĐ]/.test(cau(d)), true, 'cau chao co noi dung');
eq(/7\\/10|7 câu/.test(cau(d, { loai: 'kq', dung: 9, cau: 10, t: Date.now() })) || /9/.test(cau(d, { loai: 'kq', dung: 9, cau: 10, t: Date.now() })), true, 'diem cao');
eq(/cấp 5|Cấp 5/.test(cau(d, { loai: 'cap', cap: 5, t: Date.now() })), true, 'len cap');
eq(/20\\/11/.test(cau(Object.assign({}, d, { homNay: '2026-11-20' }))), true, 'ngay 20/11');
eq(/5 ngày/.test(cau(Object.assign({}, d, { exp: { chuoi: 0, ngayLuyenCuoi: '2026-11-14' } }))), true, 'lau chua luyen');
eq(/Còn 3 ngày|3 ngày nữa/.test(cau(Object.assign({}, d, { mod: { LinhVat: { linhVat: 'dragon', ngayThi: '2026-11-22' } } }))), true, 'gan thi');
eq(/Tết|năm mới/.test(cau(Object.assign({}, d, { homNay: '2027-02-07' }))), true, 'Tet');
console.log('mod_linhvat: ' + ok + ' dung, ' + fail + ' sai');
process.exit(fail ? 1 : 0);
`;
new Function('require', 'process', 'console', '__dirname', khung + thanh)(require, process, console, __dirname);
