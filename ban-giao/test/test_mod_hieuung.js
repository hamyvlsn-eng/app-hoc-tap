// Kiểm thử mô-đun B (huy hiệu ẩn): node test/test_mod_hieuung.js <Code.js ghép> [test.json] [bank.json]
const fs = require('fs'), vm = require('vm');
const src = fs.readFileSync(process.argv[2], 'utf8');
const ctx = { console, Math, JSON, String, Number, Object, Array, Date };
vm.createContext(ctx);
vm.runInContext(src, ctx);
ctx.globalThis = ctx;
let ok = 0, fail = 0;
const eq = (a, b, m) => { if (JSON.stringify(a) === JSON.stringify(b)) ok++; else { fail++; console.log('SAI:', m, JSON.stringify(a), '!=', JSON.stringify(b)); } };
const T = vm.runInContext('modTinhHuyHieuAn_', ctx);
const ma = ls => T(ls).map(x => x.ma);
const L = (t, c, d) => ({ thoiGian: t, soCau: c, soDung: d, exp: 0 });

eq(ma([]), [], 'rong');
eq(ma(null), [], 'null');
eq(ma([L('2026-11-10 21:59:59', 10, 5)]), [], 'chua toi 22h');
eq(T([L('2026-11-10 22:00:00', 10, 5)]), [{ ma: 'CU_DEM', ten: 'Cú đêm', ngay: '2026-11-10' }], '22h dat');
eq(ma([L('2026-11-10 00:30:00', 10, 5)]), ['CU_DEM'], '0h30 cu dem');
eq(ma([L('2026-11-10 04:59:00', 10, 5)]), ['CU_DEM'], '4h59 cu dem');
eq(ma([L('2026-11-10 05:10:00', 10, 5)]), ['GA_GAY'], '5h ga gay');
eq(ma([L('2026-11-10 06:00:00', 10, 5)]), [], '6h khong');
eq(ma([L('2026-11-20 10:00:00', 10, 5)]), ['NGAY_2011'], '20/11');
eq(ma([L('2027-11-20 10:00:00', 10, 5)]), ['NGAY_2011'], '20/11 nam khac');
eq(ma([L('2026-11-21 10:00:00', 10, 5)]), [], '21/11 khong');
// 3 liền 10/10
eq(ma([L('2026-11-10 10:00:00', 10, 10), L('2026-11-10 11:00:00', 10, 10), L('2026-11-10 12:00:00', 10, 10)]), ['BA_LIEN_10'], '3 lien');
eq(ma([L('2026-11-10 10:00:00', 10, 10), L('2026-11-10 11:00:00', 10, 9), L('2026-11-10 12:00:00', 10, 10), L('2026-11-10 13:00:00', 10, 10)]), [], 'bi dut');
// không phụ thuộc thứ tự đầu vào
eq(ma([L('2026-11-10 12:00:00', 10, 10), L('2026-11-10 10:00:00', 10, 10), L('2026-11-10 11:00:00', 10, 10)]), ['BA_LIEN_10'], 'dao thu tu');
// trở lại: nghỉ 7 ngày trọn (cách 8 ngày)
eq(ma([L('2026-11-01 10:00:00', 10, 5), L('2026-11-08 10:00:00', 10, 5)]), [], 'cach 7 ngay chua du');
eq(T([L('2026-11-01 10:00:00', 10, 5), L('2026-11-09 10:00:00', 10, 5)]), [{ ma: 'TRO_LAI', ten: 'Trở lại rồi đây', ngay: '2026-11-09' }], 'nghi 7 ngay');
eq(ma([L('2026-10-30 10:00:00', 10, 5), L('2026-11-07 10:00:00', 10, 5)]), ['TRO_LAI'], 'qua thang');
// nghìn câu đúng
const nhieu = []; for (let i = 0; i < 100; i++) nhieu.push(L('2026-11-' + String(1 + Math.floor(i / 5)).padStart(2, '0') + ' 1' + (i % 5) + ':00:00', 10, 10));
eq(T(nhieu).filter(x => x.ma === 'NGHIN_CAU').map(x => x.ngay), ['2026-11-20'], '1000 cau dung (luot 100 vao ngay 20)');
const chua = nhieu.slice(0, 99); eq(ma(chua).includes('NGHIN_CAU'), false, '990 chua du');
// năm đề một ngày
const nam = [0, 1, 2, 3, 4].map(i => L('2026-11-10 1' + i + ':00:00', 10, 5));
eq(ma(nam), ['CAY_NAM_DE'], '5 de/ngay');
eq(ma(nam.slice(0, 4)), [], '4 de chua du');
// đứng dậy
eq(ma([L('2026-11-10 10:00:00', 10, 4), L('2026-11-10 11:00:00', 10, 8)]), ['DUNG_DAY'], 'dung day');
eq(ma([L('2026-11-10 10:00:00', 10, 5), L('2026-11-10 11:00:00', 10, 8)]), [], '5/10 chua gom la te');
eq(ma([L('2026-11-10 10:00:00', 10, 4), L('2026-11-10 11:00:00', 10, 7)]), [], '7/10 chua du');
// ngày đạt là lần đầu đạt
eq(T([L('2026-11-10 23:00:00', 10, 5), L('2026-11-12 23:00:00', 10, 5)])[0].ngay, '2026-11-10', 'ngay dat dau tien');

// modDuLieuHuyHieuAn_ qua luotCuaHs_ (giả)
vm.runInContext("luotCuaHs_ = function (m) { return m === 'HS1' ? [{thoiGian:'2026-11-10 22:30:00', soCau:10, soDung:9, exp:5}] : []; };", ctx);
const D = vm.runInContext('modDuLieuHuyHieuAn_', ctx);
eq(D({ ma: 'HS1' }, {}), { ds: [{ ma: 'CU_DEM', ten: 'Cú đêm', ngay: '2026-11-10' }], tong: 14, deo: '', dem: {} }, 'du lieu HS1');
eq(D({ ma: 'HS2' }, {}), { ds: [], tong: 14, deo: '', dem: {} }, 'du lieu HS2 rong');

// Danh mục giao diện khớp mã máy chủ, mã nhận diện không có //
const js = fs.readFileSync(__dirname + '/../cong-cu/giao-dien-v06/mod_hieuung.js', 'utf8');
eq(js.includes('//'), false, 'mod_hieuung.js khong co //');
const serverMa = vm.runInContext('HHA_DS.map(h=>h.ma)', ctx);
const cl = [...js.matchAll(/^  ([A-Z_0-9]+): \{ e: '/gm)].map(m => m[1]);
eq(cl, serverMa, 'ma may chu = ma giao dien');
const css = fs.readFileSync(__dirname + '/../cong-cu/giao-dien-v06/mod_hieuung.css', 'utf8');
eq(/prefers-reduced-motion/.test(css) && /fxGiam/.test(js), true, 'ton trong reduced-motion');

// Lượt bị tự nộp vì rời bài / không đúng câu nào: không tính huy hiệu (vd không được "Cú đêm" khi cố tình rời bài lúc khuya)
{
  const HL = vm.runInContext('hhaLuotHopLe_', ctx);
  const ls = [{ thoiGian: '2026-12-15 00:19:17', soCau: 12, soDung: 0, tuNopRoi: true },
    { thoiGian: '2026-12-15 23:10:00', soCau: 10, soDung: 7, tuNopRoi: true },
    { thoiGian: '2026-12-15 23:30:00', soCau: 10, soDung: 0 }];
  eq(T(HL(ls)).map(h => h.ma), [], 'cu dem: khong tinh luot tu nop / 0 cau dung');
  eq(T(HL(ls.concat([{ thoiGian: '2026-12-15 23:45:00', soCau: 10, soDung: 6 }]))).map(h => h.ma), ['CU_DEM'], 'cu dem: luot that thi van duoc');
}

{ // 4 huy hiệu mới
  const mk = (t, so, dung, x) => Object.assign({ thoiGian: t, soCau: so, soDung: dung }, x || {});
  const ma = (ls, dl) => T(ls, dl).map(h => h.ma);
  eq(ma([1, 2, 3, 4, 5].map(i => mk('2026-12-0' + i + ' 18:00:00', 10, 10))).filter(m => /BACH|BA_LIEN/.test(m)), ['BA_LIEN_10', 'BACH_PHAT'], 'bach phat: 5 luot lien tiep dung het');
  eq(ma([1, 2, 3, 4].map(i => mk('2026-12-0' + i + ' 18:00:00', 10, 10))).includes('BACH_PHAT'), false, 'bach phat: 4 luot chua du');
  eq(ma([mk('2026-12-05 18:00:00', 10, 9, { de: 'Đề cô giao: Lực [GD001]', roiLan: 0 })]), ['TAP_TRUNG'], 'tap trung: de giao, khong roi bai, 90%');
  eq(ma([mk('2026-12-05 18:00:00', 10, 9, { de: 'Đề cô giao: Lực [GD001]', roiLan: 1 })]), [], 'tap trung: roi bai 1 lan thi khong');
  eq(ma([mk('2026-12-05 18:00:00', 10, 10, { de: 'Tổng hợp' })]), [], 'tap trung: chi tinh de co giao');
  eq(ma([mk('2027-01-01 09:00:00', 10, 5)]), ['NAM_MOI'], 'nam moi: 1/1');
  const dl = n => Array.from({ length: n }, (_, i) => ({ thoiGian: '2026-12-' + String(i + 1).padStart(2, '0') + ' 19:00:00', diem: 1, nguon: i % 2 ? 'tay' : 'zoom' }));
  eq(ma([], dl(10)), ['CANH_TAY_VANG'], 'canh tay vang: 10 lan trong thang');
  const gd = mk('2026-12-18 20:00:00', 10, 6, { de: 'Đề cô giao: Lực [GD001]', roiLan: 2 });
  eq(T([gd], [], { hanGiao: { GD001: '2026-12-21' } }).map(h => h.ma), ['NOP_SOM'], 'nop som: truoc han 3 ngay');
  eq(T([gd], [], { hanGiao: { GD001: '2026-12-19' } }).map(h => h.ma), [], 'nop som: truoc han 1 ngay chua du');
  const cv = n => Array.from({ length: n }, (_, i) => '2026-12-' + String(i + 1).padStart(2, '0'));
  eq(T([], [], { ngayCoVu: cv(10) }).map(h => h.ma + h.ngay), ['TRUYEN_LUA2026-12-10'], 'truyen lua: 10 lan co vu');
  eq(T([], [], { ngayCoVu: cv(9) }).map(h => h.ma), [], 'truyen lua: 9 lan chua du');
  eq(ma([], dl(9).concat([{ thoiGian: '2026-12-20 19:00:00', diem: 1, nguon: 'tudong' }, { thoiGian: '2026-12-21 19:00:00', diem: -1, nguon: 'tay' }])), [], 'canh tay vang: khong tinh diem tu dong / diem tru');
}

console.log(`Mô-đun B: ${ok} đúng, ${fail} sai`);
process.exit(fail ? 1 : 0);
