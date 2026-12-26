// Kiểm thử hộp thông báo: node test/test_mod_hopthu.js <Code.js ghép>
const fs = require('fs'), vm = require('vm');
const ctx = { console, Math, JSON, String, Number, Object, Array, Date };
vm.createContext(ctx); vm.runInContext(fs.readFileSync(process.argv[2], 'utf8'), ctx);
let ok = 0, fail = 0;
const eq = (a, b, m) => { if (JSON.stringify(a) === JSON.stringify(b)) ok++; else { fail++; console.log('SAI:', m, JSON.stringify(a), '!=', JSON.stringify(b)); } };
const LOC = vm.runInContext('htLoc_', ctx);
const rows = [['H1', 'HS1', 'a', '', 'kk', '2026-12-22 10:00', ''], ['H2', 'HS1', 'b', '', 'kk', '2026-12-22 11:00', '2026-12-22 12:00'],
  ['H3', 'HS2', 'c', '', 'kk', '2026-12-22 11:00', ''], ['H4', 'HS1', 'd', '', 'kk', '2026-11-01 11:00', ''], ['H5', 'HS1', 'e', '', 'kk', '2026-12-21 09:00', '']];
const x = LOC(rows, 'HS1', '2026-11-22', 40);
eq(x.ds.map(r => r[0]), ['H2', 'H1', 'H5'], 'đúng người, mới trước, bỏ tin cũ hơn 30 ngày');
eq(x.chuaDoc, 2, 'đếm chưa đọc');
eq(LOC(rows, 'HS1', '2026-11-22', 1).ds.length, 1, 'giới hạn số tin');
console.log('mod_hopthu: ' + ok + ' đúng, ' + fail + ' sai');
if (fail) process.exit(1);
