// Kiểm thử gộp tiến độ truyện: node test/test_mod_truyen.js <Code.js ghép>
const fs = require('fs'), vm = require('vm');
const ctx = { console, Math, JSON, String, Number, Object, Array, Date };
vm.createContext(ctx); vm.runInContext(fs.readFileSync(process.argv[2], 'utf8'), ctx);
let ok = 0, fail = 0;
const eq = (a, b, m) => { if (JSON.stringify(a) === JSON.stringify(b)) ok++; else { fail++; console.log('SAI:', m, JSON.stringify(a), '!=', JSON.stringify(b)); } };
const G = vm.runInContext('trGop_', ctx), C = vm.runInContext('trChuan_', ctx);
const a = { t: { cat: { n: 3, d: '2026-12-20', b: '2026-12-01', c: { 3: 1 }, u: { 3: 100 } } }, h: { 0: 1 }, cm: 7, cmd: '2026-12-20' };
const b = { t: { cat: { n: 2, d: '2026-12-22', c: { 3: 2 }, u: { 3: 200 }, chay: 1 }, wolf: { n: 1 } }, h: { 1: 1 }, cm: 5, kh: { d: '2026-12-22', ln: 'wolf' } };
const g = G(a, b);
eq(g.t.cat.n, 3, 'số chương chỉ tăng'); eq(g.t.cat.d, '2026-12-22', 'ngày mới nhất'); eq(g.t.cat.b, '2026-12-01', 'ngày gặp sớm nhất');
eq(g.t.cat.c['3'], 2, 'câu trả lời lần chọn sau'); eq(g.t.cat.chay, 1, 'đèn giữ'); eq(g.t.wolf.n, 1, 'thêm linh vật');
eq(Object.keys(g.h).sort(), ['0', '1'], 'gộp buổi họp'); eq(g.cm, 7, 'ngày có luyện lấy lớn'); eq(g.kh.ln, 'wolf', 'khách');
eq(C({ t: { abc: { n: 3 }, cat: { n: 99, c: { x: 1, 6: 'a' } } }, h: { 9: 1 } }).t, { cat: { n: 10 } }, 'lọc rác, chặn số chương');
console.log('mod_truyen: ' + ok + ' đúng, ' + fail + ' sai');
if (fail) process.exit(1);
