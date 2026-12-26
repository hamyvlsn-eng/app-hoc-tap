// Kiểm thử mượn tiến trình học của lớp gần nhất: node test/test_cm_muon.js <Code.js ghép>
const fs = require('fs'), vm = require('vm');
const ctx = { console, Math, JSON, String, Number, Object, Array, Date };
vm.createContext(ctx); vm.runInContext(fs.readFileSync(process.argv[2], 'utf8'), ctx);
let ok = 0, fail = 0;
const eq = (a, b, m) => { if (JSON.stringify(a) === JSON.stringify(b)) ok++; else { fail++; console.log('SAI:', m, JSON.stringify(a), '!=', JSON.stringify(b)); } };
const G = vm.runInContext('cmBanDung_', ctx), K = vm.runInContext('cmKhoaLop_', ctx);
const mk = (lop, mo, goiY) => ({ lop, dong: 2, st: { mo: mo || [], goiY: goiY || [], goiYLuc: '' } });
const ban = {};
[mk('Lý 6ONL1', [{ ten: 'Chương I', mon: 'Vật lý' }]), mk('Lý 6ONL2'), mk('Lý 6ONL4', [], [{ ten: 'Chương II', mon: 'Vật lý' }]), mk('Lý 7ONL1', [{ ten: 'Chương X', mon: 'Vật lý' }]), mk('Hoá-Sinh 6ONL3', [{ ten: 'Chương H', mon: 'Hoá học' }])]
  .forEach(b => ban[K(b.lop)] = b);
eq(G('Lý 6ONL2', ban).muon, 'Lý 6ONL1', '6ONL2 mượn 6ONL1 (gần, ưu tiên số nhỏ)');
eq(G('Lý 6ONL3', ban).muon, 'Lý 6ONL4', '6ONL3 cách đều 2 và 4: 6ONL2 trống nên lấy 6ONL4');
eq(G('Lý 6ONL1', ban).muon, '', 'lớp đã có thì không mượn');
eq(G('Lý 8ONL1', ban).muon, '', 'khác khối không mượn');
eq(G('Hoá-Sinh 6ONL1', ban).muon, 'Hoá-Sinh 6ONL3', 'cùng môn Hoá-Sinh');
console.log('cm_muon: ' + ok + ' đúng, ' + fail + ' sai');
if (fail) process.exit(1);
