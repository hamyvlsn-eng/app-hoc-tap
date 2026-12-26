// Kiểm thử nộp vở bằng ảnh (hàm thuần): node test/test_mod_nopvo.js <Code.js ghép>
const fs = require('fs'), vm = require('vm');
const ctx = { console, Math, JSON, String, Number, Object, Array, Date, RegExp };
vm.createContext(ctx); vm.runInContext(fs.readFileSync(process.argv[2], 'utf8'), ctx);
let ok = 0, fail = 0;
const eq = (a, b, m) => { if (JSON.stringify(a) === JSON.stringify(b)) ok++; else { fail++; console.log('SAI:', m, JSON.stringify(a), '!=', JSON.stringify(b)); } };
const bat = vm.runInContext('nvBat_', ctx), gop = vm.runInContext('nvGopHocTap_', ctx), exp = vm.runInContext('tinhExpThang_', ctx);
eq(bat('Lý 8ONL3', { NOP_VO_LOP: '8ONL3' }), true, 'khớp đuôi');
eq(bat('Hoá Sinh 8ONL3', { NOP_VO_LOP: 'Lý 8ONL3' }), false, 'khác môn');
eq(bat('Lý 8ONL1', { NOP_VO_LOP: '8ONL3, 7ONL1' }), false, 'không bật');
eq(bat('Lý 8ONL1', { NOP_VO_LOP: '*' }), true, 'mọi lớp');
eq(bat('Lý 8ONL1', {}), false, 'trống');
const hs = { thang: '2026-12', dd: [], vo: [{ n: 1, ngay: '3/12', v: 'Đầy đủ' }], td: [], btvn: [{ n: 1, pt: 90, han: '5/12' }], quiz: [], kt15: [], kt50: [] };
const bai = [{ ngay: '2026-12-03', loai: 'vo', tiLe: 80 }, { ngay: '2026-12-10', loai: 'vo', tiLe: 90 }, { ngay: '2026-12-10', loai: 'btvn', tiLe: 85 },
  { ngay: '2026-12-05', loai: 'btvn', tiLe: 50 }, { ngay: '2026-11-28', loai: 'vo' }];
const g = gop(hs, '2026-12', bai);
eq(g.vo.length, 2, 'vở: bỏ trùng ngày Sheet đã ghi, bỏ tháng khác');
eq(g.vo[1].ngay, '10/12', 'ngày ngắn');
eq(g.btvn.length, 2, 'BTVN: bỏ trùng hạn');
eq(g.btvn[1].pt, 85, 'BTVN lấy tỉ lệ AI');
eq(hs.vo.length, 1, 'không sửa bản gốc');
const cfg = { EXP_VO_DAY_DU: 10, EXP_BTVN_HE_SO: 0.3 };
eq(exp(g, cfg).vo - exp(hs, cfg).vo, 10, 'EXP vở cộng thêm 1 buổi');
eq(gop(hs, '2026-12', null), hs, 'không có bài');
const sk = vm.runInContext('nvSuKienTuDuLieu_', ctx);
const buoi = [{ lop: 'Lý 8ONL3', ngay: '2026-12-20', loai: 'vo' }, { lop: 'Lý 8ONL3', ngay: '2026-12-22', loai: 'vo' }];
const hsL = { 'ly8onl3': [{ ma: 'A' }, { ma: 'B' }, { ma: 'C' }, { ma: 'D' }] };
const nop = [
  { ma: 'A', lop: 'Lý 8ONL3', ngay: '2026-12-20', loai: 'vo', tt: 'dat', nopDau: '2026-12-20 21:00:00' },
  { ma: 'B', lop: 'Lý 8ONL3', ngay: '2026-12-20', loai: 'vo', tt: 'dat', nopDau: '2026-12-21 08:00:00' },
  { ma: 'C', lop: 'Lý 8ONL3', ngay: '2026-12-20', loai: 'vo', tt: 'khongDat', nopDau: '2026-12-20 20:00:00' }];
const ev = sk(buoi, nop, hsL, '2026-12-23').map(e => e.quyTac + ':' + e.ma + ':' + e.ngay).sort();
eq(ev.filter(e => /12-20$/.test(e) || /:2026-12-22$/.test(e)).filter(e => /^NV_DUNGHAN/.test(e)), ['NV_DUNGHAN:A:2026-12-20'], 'đúng hạn chỉ A');
eq(ev.filter(e => /^NV_KHONGNOP/.test(e)), ['NV_KHONGNOP:C:2026-12-22', 'NV_KHONGNOP:D:2026-12-22'], 'không nộp: C bị trả, D chưa nộp; B nộp muộn không trừ');
eq(sk(buoi, nop, hsL, '2026-12-21').filter(e => e.quyTac === 'NV_KHONGNOP').length, 0, 'chưa tới buổi sau thì chưa trừ');
const bB = [{ lop: 'Lý 8ONL3', ngay: '2026-12-20', loai: 'btvn' }, { lop: 'Lý 8ONL3', ngay: '2026-12-27', loai: 'btvn' }, { lop: 'Lý 8ONL3', ngay: '2027-01-03', loai: 'btvn' }];
const hsV = { 'ly8onl3': [{ ma: 'A' }, { ma: 'B' }] }, veV = { 'A|ly8onl3|2026-12-20': 1 };
const kv = (nopV, hn) => sk(bB, nopV, hsV, hn, veV).filter(e => e.quyTac === 'NV_KHONGNOP' && /btvn2026-12-20/.test(e.khoa)).map(e => e.ma + ':' + e.ngay);
eq(kv([], '2026-12-28'), ['B:2026-12-27'], 'dùng vé: tới buổi sau không trừ A, B vẫn trừ');
eq(kv([], '2027-01-03'), ['A:2027-01-03', 'B:2026-12-27'], 'dùng vé mà tới buổi sau nữa vẫn chưa nộp thì trừ');
eq(kv([{ ma: 'A', lop: 'Lý 8ONL3', ngay: '2026-12-20', loai: 'btvn', tt: 'dat', nopDau: '2027-01-01 20:00:00' }], '2027-01-04'), ['B:2026-12-27'], 'dùng vé, nộp trước buổi sau nữa thì không trừ');
const cfgM = { EXP_VO_DAY_DU: 10, EXP_VO_SACH_DEP: 15, EXP_VO_MUON: 3, EXP_BTVN_HE_SO: 0.3, EXP_VO_MUON_TU: '2026-12-26' };
const hsM = { thang: '2026-12', dd: [], td: [], btvn: [], quiz: [], kt15: [], kt50: [], vo: [{ n: 1, ngay: '20/12', v: 'Đầy đủ, Muộn' }, { n: 2, ngay: '27/12', v: 'Đầy đủ, Vở sạch chữ đẹp, Muộn' }, { n: 3, ngay: '28/12', v: 'Đầy đủ' }] };
eq(exp(hsM, cfgM).vo, 10 + 3 + 10, 'muộn từ 26/12 chỉ 3 EXP, trước giữ cũ');
eq(gop(Object.assign({}, hs, { vo: [] }), '2026-12', [{ ngay: '2026-12-27', loai: 'vo', muon: true }]).vo[0].v, 'Đầy đủ, Muộn (app)', 'nộp app muộn ghi Muộn');
eq(gop(Object.assign({}, hs, { vo: [] }), '2026-12', [{ ngay: '2026-12-27', loai: 'vo', sachDep: true }]).vo[0].v, 'Đầy đủ, Vở sạch chữ đẹp (app)', 'vở sạch đẹp ghi đúng');
eq(exp(Object.assign({}, hsM, { vo: [{ n: 'app', ngay: '27/12', v: 'Đầy đủ, Vở sạch chữ đẹp (app)' }] }), cfgM).vo, 15, 'sạch đẹp 15 EXP');
console.log('mod_nopvo: ' + ok + ' đúng, ' + fail + ' sai');
if (fail) process.exit(1);
