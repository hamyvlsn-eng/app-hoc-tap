// Kiểm thử Kiếm & Khiên: node test/test_mod_kiemkhien.js <Code.js ghép>
const fs = require('fs'), vm = require('vm');
const ctx = { console, Math, JSON, String, Number, Object, Array, Date };
vm.createContext(ctx); vm.runInContext(fs.readFileSync(process.argv[2], 'utf8'), ctx);
let ok = 0, fail = 0;
const eq = (a, b, m) => { if (JSON.stringify(a) === JSON.stringify(b)) ok++; else { fail++; console.log('SAI:', m, JSON.stringify(a), '!=', JSON.stringify(b)); } };
const R = n => vm.runInContext(n, ctx);
const SO = R('kkSoDe_'), TT = R('kkTrangThai_'), DON = R('kkDon_'), CH = { exp: 20 };
const H = '2026-12-22';
const luot = [['L1', 'HS1', H + ' 08:00', 'd', 10, 8, 60, 3, '', ''], ['L2', 'HS1', H + ' 09:00', 'd', 3, 3, 9, 1, '', ''],
  ['L3', 'HS1', H + ' 10:00', 'd', 10, 2, 20, 0, '', '{"tuNop":1}'], ['L4', 'HS1', '2026-12-21 10:00', 'd', 10, 9, 60, 3, '', ''], ['L5', 'HS1', H + ' 11:00', 'd', 6, 5, 60, 3, '', '']];
eq(SO(luot, 'HS1', H, 5), 2, 'đếm đề: bỏ đề < 5 câu, bỏ đề tự nộp, bỏ hôm qua');
let ds = [];
eq(TT(ds, 'HS1', H, 1, 2).moChon, false, 'chưa đủ 2 đề chưa mở');
eq(TT(ds, 'HS1', H, 2, 2).moChon, true, 'đủ 2 đề mở chọn');
ds.push({ Loai: 'nhan', TuMa: 'HS1', Ngay: H, KetQua: 'kiem' }, { Loai: 'nhan', TuMa: 'HS2', Ngay: H, KetQua: 'khien' }, { Loai: 'nhan', TuMa: 'HS3', Ngay: '2026-12-21', KetQua: 'khien' });
const t1 = TT(ds, 'HS1', H, 3, 2); eq([t1.moChon, t1.kiem, t1.khien], [false, true, false], 'đã nhận kiếm: không chọn nữa');
eq(DON(ds, 'HS2', H, 100, CH), { kq: 'chan', exp: 0 }, 'khiên chặn');
eq(DON(ds, 'HS3', H, 100, CH), { kq: 'trung', exp: 20 }, 'khiên hôm qua hết hạn');
eq(DON(ds, 'HS4', H, 7.5, CH), { kq: 'trung', exp: 7 }, 'ít hơn 20 thì lấy phần có');
ds.push({ Loai: 'tc', TuMa: 'HS1', DenMa: 'HS2', Ngay: H, KetQua: 'chan', Exp: '0' });
eq(TT(ds, 'HS1', H, 3, 2).kiem, false, 'dùng kiếm rồi hết');
eq(DON(ds, 'HS2', H, 100, CH).kq, 'trung', 'khiên chỉ chặn 1 đòn');
const DU = R('kkDaBiDu_');
eq(Object.keys(DU(ds.concat([{ Loai: 'tc', TuMa: 'HS5', DenMa: 'HS3', Ngay: H, KetQua: 'trung' }]), H, 1)), ['HS3'], 'bị trúng 1 lần là đủ; đòn bị chặn không tính');
eq(Object.keys(DU([{ Loai: 'tc', DenMa: 'HS3', Ngay: H, KetQua: 'trung' }], H, 0)), [], '0 = không giới hạn');
console.log('mod_kiemkhien: ' + ok + ' đúng, ' + fail + ' sai');
if (fail) process.exit(1);
