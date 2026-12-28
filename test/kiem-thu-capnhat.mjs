/* Kiểm thử Thông báo cập nhật (ModCapNhat.gs) trên REST giả lập. node test/kiem-thu-capnhat.mjs (chạy sau node cong-cu/dung.mjs) */
process.env.TZ = 'Asia/Ho_Chi_Minh';
import { duaMoiTruong } from './moi-truong-dua.mjs';
let ok = 0, fail = 0;
const that = (c, m) => { if (c) ok++; else { fail++; console.log('SAI:', m); } };
const M = await duaMoiTruong(18796), { goi, tk, hsTk, lop } = M;
const v = async (fn, a) => { const r = await goi(fn, a); if (!r.ok) throw new Error(fn + ': ' + r.error); return r.v; };

that(!(await goi('gvCnDs', [hsTk])).ok, 'học sinh không mở được màn giáo viên');
that(!(await goi('gvCnThem', [tk, { tieuDe: '', lops: [lop] }])).ok, 'thiếu tiêu đề');
let g = await v('gvCnDs', [tk]);
that(g.ds.length === 0 && g.lops.indexOf(lop) >= 0, 'danh sách rỗng, có lớp ' + JSON.stringify(g.lops));
g = await v('gvCnThem', [tk, { tieuDe: '✨ Sự kiện mới: trang bị quần áo cho linh vật', noiDung: 'Vào tab Tôi để thử.', lops: [lop], gui: '' }]);
that(g.ds.length === 1 && g.ds[0].daGui && g.ds[0].so >= 1, 'gửi ngay ' + JSON.stringify(g.ds[0]));
g = await v('gvCnThem', [tk, { tieuDe: 'Tin hẹn', noiDung: '', lops: [lop], gui: '2099-01-01 07:00' }]);
that(g.ds[0].tieuDe === 'Tin hẹn' && !g.ds[0].daGui, 'tin hẹn chưa gửi');
let d = await v('layDuLieu', [hsTk]);
let moi = d.mod && d.mod.CapNhat && d.mod.CapNhat.moi || [];
that(moi.length === 1 && /quần áo/.test(moi[0].tieuDe), 'em thấy bảng Có gì mới ' + JSON.stringify(d.mod && d.mod.CapNhat));
const hop = await v('modHtDs', [hsTk]);
that(hop.ds.some(t => t.loai === 'capnhat'), 'tin nằm trong hộp 🔔');
await v('modCnDaXem', [hsTk, moi.map(t => t.id)]);
d = await v('layDuLieu', [hsTk]);
that((d.mod.CapNhat.moi || []).length === 0, 'đã xem thì không hiện lại');
g = await v('gvCnHuy', [tk, g.ds[0].id]);
that(g.ds.length === 1, 'huỷ tin hẹn');
that(!(await goi('gvCnHuy', [tk, g.ds[0].id])).ok, 'tin đã gửi không huỷ được');
M.sv.close(); console.log(ok + ' đúng, ' + fail + ' sai'); process.exit(fail ? 1 : 0);
