// Kiểm thử mô-đun C (chuỗi + đóng băng).
// node test_mod_chuoi.js <Code.js ghép gồm ModChuoi.gs> <test.json> <bank.json>
// Dùng lại khung giả lập Apps Script của test_api.js (phần trước dòng "const run").
const fs = require('fs'), path = require('path');
const src = fs.readFileSync(path.join(__dirname, 'test_api.js'), 'utf8');
const khung = src.slice(0, src.indexOf('const run = s =>'));
const thanh = `
const run = s => vm.runInContext(s, ctx);
let ok = 0, fail = 0;
const eq = (a, b, m) => { if (JSON.stringify(a) === JSON.stringify(b)) ok++; else { fail++; console.log('SAI:', m, JSON.stringify(a), '!=', JSON.stringify(b)); } };
const T = run('({chuoiTinh_})').chuoiTinh_;
const H = (...ds) => Object.fromEntries(ds.map(d => [d, 1]));
/* 2026-11-19 là thứ Năm; tuần bắt đầu 2026-11-16 */
let r = T(H('2026-11-19', '2026-11-18', '2026-11-17', '2026-11-16'), [], '2026-11-19');
eq([r.chuoi, r.cuu, r.theConTuan], [4, [], 1], 'khong lo');
r = T(H('2026-11-18', '2026-11-17'), [], '2026-11-19');
eq([r.chuoi, r.cuu, r.theConTuan], [2, [], 1], 'hom nay chua luyen khong tinh la lo');
r = T(H('2026-11-19', '2026-11-18', '2026-11-16'), [], '2026-11-19');
eq([r.chuoi, r.cuu, r.theConTuan], [3, ['2026-11-17'], 0], 'lo 1 ngay con the');
r = T(H('2026-11-17', '2026-11-16'), [], '2026-11-19');
eq([r.chuoi, r.cuu], [2, ['2026-11-18']], 'lo hom qua, hom nay chua luyen');
r = T(H('2026-11-19', '2026-11-16'), [], '2026-11-19');
eq([r.chuoi, r.cuu], [1, []], 'lo 2 ngay lien tiep -> dut');
r = T(H('2026-11-16'), [], '2026-11-19');
eq([r.chuoi, r.cuu], [0, []], 'lo hom qua va hom kia -> 0');
r = T(H('2026-11-19', '2026-11-16'), ['2026-11-18'], '2026-11-19');
eq([r.chuoi, r.cuu, r.theConTuan], [1, [], 0], 'het the: 17 lo nhung the tuan da dung o 18');
r = T(H('2026-11-19', '2026-11-18', '2026-11-16'), ['2026-11-17'], '2026-11-19');
eq([r.chuoi, r.cuu, r.theConTuan], [3, [], 0], 'ngay da dong bang noi chuoi');
r = T(H('2026-11-19', '2026-11-17', '2026-11-15'), [], '2026-11-19');
eq([r.chuoi, r.cuu], [2, ['2026-11-18']], 'hai lo cung tuan chi cuu duoc 1');
/* sang tuần mới */
r = T(H('2026-11-16', '2026-11-15', '2026-11-13'), ['2026-11-14'], '2026-11-16');
eq([r.chuoi, r.theConTuan], [3, 1], 'sang tuan moi con 1 the, the cu khong tru');
r = T(H('2026-11-18', '2026-11-16', '2026-11-15', '2026-11-13'), ['2026-11-14'], '2026-11-18');
eq([r.chuoi, r.cuu, r.theConTuan], [4, ['2026-11-17'], 0], 'the tuan cu da dung, tuan moi van cuu duoc');
r = T(H('2026-11-18', '2026-11-16', '2026-11-14', '2026-11-13'), [], '2026-11-18');
eq([r.chuoi, r.cuu], [4, ['2026-11-15', '2026-11-17']], 'hai lo khac tuan: cuu ca hai');
r = T(H('2026-11-18', '2026-11-16', '2026-11-15', '2026-11-13', '2026-11-11'), [], '2026-11-18');
eq([r.chuoi, r.cuu], [4, ['2026-11-14', '2026-11-17']], 'cuu 14 (tuan cu) + 17 (tuan moi); lo 12 cung tuan 14 het the -> dut');
r = T({}, [], '2026-11-19');
eq([r.chuoi, r.cuu, r.theConTuan], [0, [], 1], 'khong co du lieu');

/* vé giữ chuỗi thưởng: hết thẻ tuần thì dùng vé */
r = T(H('2026-11-18', '2026-11-16', '2026-11-14', '2026-11-13'), ['2026-11-17'], '2026-11-18', 1, 1);
eq([r.chuoi, r.cuu, r.theThuong], [4, ['2026-11-15'], 1], 'lo khac tuan van dung the tuan, giu nguyen ve');
r = T(H('2026-11-19', '2026-11-17', '2026-11-15'), [], '2026-11-19', 1, 1);
eq([r.chuoi, r.cuu, r.theThuong], [3, ['2026-11-16', '2026-11-18'], 0], 'hai lo cung tuan: 1 the tuan + 1 ve thuong');
r = T(H('2026-11-19', '2026-11-17', '2026-11-15'), [], '2026-11-19');
eq([r.chuoi, r.cuu], [2, ['2026-11-18']], 'khong co ve thi nhu cu');
const MOC = run('({chuoiMoc10_})').chuoiMoc10_, VDD = run('({chuoiVeDaDung_})').chuoiVeDaDung_;
const day = (tu, so) => { const o = {}; for (let i = 0; i < so; i++) { const t = new Date(tu + 'T00:00:00Z'); t.setUTCDate(t.getUTCDate() + i); o[t.toISOString().slice(0, 10)] = 1; } return o; };
eq(MOC(day('2026-12-01', 21), [], '2026-12-25'), ['2026-12-07', '2026-12-14', '2026-12-21'], 'moc 7, 14, 21 ngay');
const dd = day('2026-12-01', 5); Object.assign(dd, day('2026-12-07', 3));
eq(MOC(dd, ['2026-12-06'], '2026-12-25'), ['2026-12-08'], 'ngay dong bang giu chuoi nhung khong cong ngay');
eq(MOC(Object.assign(day('2026-12-01', 5), day('2026-12-07', 6)), [], '2026-12-25'), [], 'dut chuoi thi dem lai');
eq(VDD(['2026-11-16', '2026-11-18', '2026-11-20', '2026-11-25'], 1), 2, 've thuong da dung = vuot the tuan');

/* ---- Tích hợp với Sheet giả ---- */
run('caiDat()');
db.getSheetByName('HocSinh').rows.push(['HS0001', 'Em A', 'Lớp TEST', '', 'pin', '', '']);
const tok = run("kyToken_('HS0001','pin')");
const luot = db.getSheetByName('LuotLuyen');
let n = 0;
const them = (ngay, dung, so) => luot.rows.push(['L' + (++n), 'HS0001', ngay + ' 20:00:00', 'de', so || 10, dung, 300, 5, '{}']);
them('2026-11-16', 7); them('2026-11-18', 3); them('2026-11-18', 5); them('2026-11-19', 0);
luot.rows.push(['L99', 'HS0001', '2026-11-17 23:00:00', 'de', 10, 6, 300, 0, '{}', '{"lan":4,"giay":25,"tuNop":true}']);   /* cố tình rời bài: không nối chuỗi */
const GIU = run('modChuoiGiu'), DL = run('modDuLieuChuoi_');
const hs = { ma: 'HS0001', hoTen: 'Em A', lop: 'Lớp TEST' };
let m = DL(hs, {});
eq([m.chuoi, m.canCuu, m.theConTuan, m.homNay], [3, ['2026-11-17'], 0, '2026-11-19'], 'du lieu truoc khi giu');
eq(m.ngay['2026-11-18'], { de: 2, dung: 8 }, 'gop 2 luot trong ngay');
eq(m.ngay['2026-11-19'], { de: 1, dung: 0 }, 'ngay 0 dung');
eq(db.getSheetByName('DongBang'), null, 'modDuLieuChuoi_ khong ghi Sheet');
const g1 = GIU(tok);
eq([g1.daDung, g1.chuoi, g1.canCuu, g1.theConTuan, g1.dongBang], [['2026-11-17'], 3, [], 0, ['2026-11-17']], 'giu lan 1');
const dbr = db.getSheetByName('DongBang').rows;
eq(dbr.length, 2, 'tab DongBang: tieu de + 1 dong');
eq(dbr[0], ['MaHS', 'Ngay', 'TuanBatDau', 'ThoiGian'], 'tieu de');
eq([dbr[1][0], dbr[1][1], dbr[1][2], typeof dbr[1][1]], ['HS0001', '2026-11-17', '2026-11-16', 'string'], 'ngay dang chu');
const g2 = GIU(tok);
eq([g2.daDung, db.getSheetByName('DongBang').rows.length], [[], 2], 'giu lan 2 khong ghi trung');
now += 5 * 86400e3;
m = DL(hs, {});
eq([m.homNay, m.chuoi, m.canCuu], ['2026-11-24', 0, []], 'sang tuan moi, lo nhieu ngay -> dut');
eq(DL({ ma: 'HS9999' }, {}).chuoi, 0, 'hs khac');
eq(typeof run('goi')('modChuoiGiu', [tok]).chuoi, 'number', 'goi() nhan modChuoiGiu');
eq(typeof run('modDuLieu_')(hs, {}).Chuoi.chuoi, 'number', 'modDuLieu_ gan vao d.mod.Chuoi');
console.log('mod_chuoi: ' + ok + ' dung, ' + fail + ' sai');
process.exit(fail ? 1 : 0);
`;
new Function('require', 'process', 'console', '__dirname', khung + thanh)(require, process, console, __dirname);
