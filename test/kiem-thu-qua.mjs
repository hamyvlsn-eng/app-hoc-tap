/* Kiểm thử Quà theo cấp trên REST giả lập. node test/kiem-thu-qua.mjs (chạy sau node cong-cu/dung.mjs) */
process.env.TZ = 'Asia/Ho_Chi_Minh';
import fs from 'node:fs';
import { duaMoiTruong } from './moi-truong-dua.mjs';
import { quaVeCon } from '../supabase/functions/api/qua.mjs';
let ok = 0, fail = 0;
const that = (c, m) => { if (c) ok++; else { fail++; console.log('SAI:', m); } };

/* lịch học đoán từ ngày điểm danh (hàm thuần) */
const gs = fs.readFileSync(new URL('../../APP HOC TAP - BAN GIAO/ma-nguon/ModQua.gs', import.meta.url), 'utf8');
const mod = { exports: {} };
new Function('module', 'lopBang_', gs)(mod, (a, b) => String(a).toLowerCase() === String(b).toLowerCase());
const { quaLich_, QUA_MOC } = mod.exports;
const ht = [{ lop: 'Lý 6ONL1', thang: '2026-12', chiTiet: { dd: [{ ngay: '1' }, { ngay: '8' }, { ngay: '15' }, { ngay: '22' }, { ngay: '29' }] } },
  { lop: 'Lý 6ONL1', thang: '2026-11', chiTiet: { dd: [{ ngay: '24' }] } },
  { lop: 'Hoá Sinh 6ONL1', thang: '2026-12', chiTiet: { dd: [{ ngay: '5' }, { ngay: 'x' }, { ngay: '19' }] } }];
let l = quaLich_(['Lý 6ONL1', 'Hoá Sinh 6ONL1', 'Lớp mới'], ht, '2026-12-27', '20:00');
that(l[0].cuoi === "2026-12-22" && l[0].thu === 2 && !l[0].homNayHoc, 'buổi gần nhất chưa tính ngày sau hôm nay ' + JSON.stringify(l[0]));
that(l[1].cuoi === '2026-12-19' && l[1].thu === 6, 'bỏ ngày lạ ' + JSON.stringify(l[1]));
that(l[2].cuoi === '' && l[2].homNayHoc === false, 'lớp chưa có điểm danh thì không khoá');
that(quaLich_(['Lý 6ONL1'], ht, '2026-12-29', '12:00')[0].homNayHoc === true, 'ngày học từ 12 giờ trưa thì khoá');
that(quaLich_(['Lý 6ONL1'], ht, '2026-12-29', '11:59')[0].homNayHoc === false, 'ngày học trước 12 giờ trưa vẫn dùng được');
that(quaLich_(['Lý 6ONL1'], ht, '2026-12-29', '20:00')[0].cuoi === '2026-12-22', 'vé dùng cho buổi trước hôm nay, kể cả khi Sheet đã ghi buổi hôm nay');
that(quaLich_(['Lý 6ONL1'], ht, '2026-12-30', '20:00')[0].homNayHoc === false && quaLich_(['Lý 6ONL1'], ht, '2026-12-30', '20:00')[0].cuoi === '2026-12-29', 'hôm sau buổi học không khoá, vé cho buổi hôm qua');
that(quaVeCon(QUA_MOC, {}, []) === 0 && quaVeCon(QUA_MOC, { 3: 'x' }, []) === 1 && quaVeCon(QUA_MOC, { 3: 'x' }, [{}]) === 0, 'đếm vé');
that(QUA_MOC.map(m => m.cap).join() === '2,3,4,5,7,9', 'các mốc quà');

const M = await duaMoiTruong(18794), { goi, qt, hsTk, hsMa, tk } = M;
const v = async (fn, a) => { const r = await goi(fn, a); if (!r.ok) throw new Error(fn + ': ' + r.error); return r.v; };
const datExp = async tong => {
  const t = await qt('tab', { ten: 'Exp', so: 500 }), h = (t.hang || []).find(x => String(x.o[0]) === hsMa);
  if (h) await qt('tab-sua', { ten: 'Exp', sua: [{ hang: h.i, cot: 6, v: String(tong) }] });
  else await qt('tab-sua', { ten: 'Exp', them: [[hsMa, 'Em thử', M.lop, 0, 0, tong, 0, 0, 0, '', '', 0, 0, 0]] });
};
that(!(await goi('modQuaXem', ['HS0001.gia'])).ok, 'chặn vé giả');
await datExp(150);
let x = await v('modQuaXem', [hsTk]);
that(x.cap === 1 && x.moc.length === 6 && x.moc.every(m => !m.nhan) && x.ve.con === 0, 'cấp 1 chưa có quà ' + x.cap);
that(!(await goi('modQuaNhan', [hsTk, 2])).ok, 'chưa đủ cấp thì không nhận được');
that(!(await goi('modQuaNhan', [hsTk, 6])).ok, 'mốc không có quà');
await datExp(2600);   /* cấp 5 */
x = await v('modQuaXem', [hsTk]);
that(x.cap === 5, 'lên cấp 5 ' + x.cap);
/* bấm liên tục / 2 máy cùng bấm: nhận 1 lần, đồ avatar vào tủ */
await Promise.all([1, 2, 3].map(() => goi('modQuaNhan', [hsTk, 2])));
x = await v('modQuaNhan', [hsTk, 3]);
that(x.moc.find(m => m.cap === 2).nhan && x.moc.find(m => m.cap === 3).nhan && x.ve.con === 1 && x.vua === 3, 'nhận quà cấp 2, 3; có 1 vé');
const av = await v('modAvXem', [hsTk]);
that(av.co.join() === 'luoiTrai' && av.vang === 200, 'quà cấp 2 vào tủ đồ, không trừ vàng ' + av.co + ' ' + av.vang);
const t4 = (await v('modQuaNhan', [hsTk, 5])).moc.find(m => m.cap === 5).nhan;
that(!!t4 && (await v('modQuaNhan', [hsTk, 5])).moc.find(m => m.cap === 5).nhan === t4, 'bấm lại không đổi giờ nhận');
/* vé pass */
const lop = x.lich[0] && x.lich[0].lop;
const d1 = await goi('modQuaDungVe', [hsTk, lop]);
if (x.lich[0] && x.lich[0].homNayHoc) that(!d1.ok && /12 giờ trưa/.test(d1.error), 'ngày học không dùng được vé');
else {
  that(d1.ok && d1.v.ve.con === 0 && d1.v.ve.dung.length === 1, 'dùng vé ' + JSON.stringify(d1));
  const d2 = await goi('modQuaDungVe', [hsTk, lop]);
  that(!d2.ok, 'không dùng 2 lần cho 1 buổi / hết vé');
}
that(!(await goi('modQuaDungVe', [hsTk, 'Lớp lạ'])).ok, 'lớp không phải của em');
/* giáo viên */
let g = await v('gvQuaDs', [tk]);
that(g.qua.length === 1 && g.qua[0].cap === 5 && g.qua[0].tien === 35000 && !g.qua[0].gui, 'giáo viên thấy quà trà sữa chờ gửi ' + JSON.stringify(g.qua));
that(!(await goi('gvQuaDs', [hsTk])).ok, 'học sinh không xem được danh sách');
that(!(await goi('gvQuaGui', [tk, hsMa, 3, true])).ok, 'vé không phải quà gửi');
that(!(await goi('gvQuaGui', [tk, hsMa, 7, true])).ok, 'em chưa nhận thì chưa gửi');
g = await v('gvQuaGui', [tk, hsMa, 5, true]);
that(g.qua[0].gui && g.qua[0].gv === 'Cô Test', 'đánh dấu đã gửi');
x = await v('modQuaXem', [hsTk]);
that(!!x.moc.find(m => m.cap === 5).gui, 'học sinh thấy đã gửi');
g = await v('gvQuaGui', [tk, hsMa, 5, false]);
that(!g.qua[0].gui, 'bỏ đánh dấu');
M.sv.close(); console.log(ok + ' đúng, ' + fail + ' sai'); process.exit(fail ? 1 : 0);
