// Kiểm thử linh vật đặc quyền: node test/test_mod_dacquyen.js <Code.js ghép>
const fs = require('fs'), vm = require('vm');
const src = fs.readFileSync(process.argv[2], 'utf8');
const P = {};
const ctx = { console, Math, JSON, String, Number, Object, Array, Date,
  PropertiesService: { getScriptProperties: () => ({ getProperty: k => (k in P ? P[k] : null), setProperty: (k, v) => { P[k] = v; } }) },
  Utilities: { formatDate: () => '2026-12-22 08:30' } };
vm.createContext(ctx);
vm.runInContext(src, ctx);
ctx.globalThis = ctx;
let ok = 0, fail = 0;
const eq = (a, b, m) => { if (JSON.stringify(a) === JSON.stringify(b)) ok++; else { fail++; console.log('SAI:', m, JSON.stringify(a), '!=', JSON.stringify(b)); } };
const CN = vm.runInContext('dqCapNhat_', ctx), CUA = vm.runInContext('dqCua_', ctx);
const R = (ma, thang) => [ma, 'Tên', 'Lớp', 0, 0, 0, 0, thang];
CN([R('HS1', 699), R('HS2', 700), R('TN001', 900)], '2026-12-15');
eq(Object.keys(JSON.parse(P.LV_DQ).cts), ['HS2'], 'đạt từ 700, bỏ TN, 699 chưa đạt');
CN([R('HS2', 650), R('HS1', 720)], '2026-12-20');
eq(JSON.parse(P.LV_DQ).cts, { HS2: { exp: 700, luc: '2026-12-22 08:30' }, HS1: { exp: 720, luc: '2026-12-22 08:30' } }, 'đã đạt thì giữ dù EXP giảm');
CN([R('HS3', 999)], '2027-01-01');
eq(Object.keys(JSON.parse(P.LV_DQ).cts).length, 2, 'qua tháng không ghi thêm');
eq([CUA('HS2', '2026-12-31')[0].dat, CUA('HS2', '2026-12-31')[0].mo], [true, false], 'đạt nhưng chưa tới ngày trao');
eq([CUA('HS2', '2027-01-01')[0].mo, CUA('HS3', '2027-01-01')[0].mo], [true, false], 'từ 1/1 mở cho em đạt');
console.log('mod_dacquyen: ' + ok + ' đúng, ' + fail + ' sai');
if (fail) process.exit(1);
