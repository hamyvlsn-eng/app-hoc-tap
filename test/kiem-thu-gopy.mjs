/* Kiểm thử Hòm thư góp ý (ModGopY.gs) trên REST giả lập. node test/kiem-thu-gopy.mjs (chạy sau node cong-cu/dung.mjs) */
process.env.TZ = 'Asia/Ho_Chi_Minh';
import { duaMoiTruong } from './moi-truong-dua.mjs';
let ok = 0, fail = 0;
const that = (c, m) => { if (c) ok++; else { fail++; console.log('SAI:', m); } };
const M = await duaMoiTruong(18797), { goi, qt, tk, hsTk } = M;
const v = async (fn, a) => { const r = await goi(fn, a); if (!r.ok) throw new Error(fn + ': ' + r.error); return r.v; };
const vi = async () => (await v('modAvXem', [hsTk])).vang;

const vangDau = await vi();
let h = await v('modGopYGui', [hsTk, { loai: 'loi', noiDung: 'Nút luyện đề bị lệch' }]);
that(h.ds.length === 1 && h.conLai === 1, 'gửi lần 1 ' + JSON.stringify(h));
await v('modGopYGui', [hsTk, { loai: 'y', noiDung: 'Thêm trò chơi mới ạ' }]);
that(!(await goi('modGopYGui', [hsTk, { loai: 'y', noiDung: 'Lần thứ ba trong ngày' }])).ok, 'học sinh bị chặn ở lần 3');
h = await v('modGopYCuaEm', [hsTk]);
that(h.ds.length === 2 && h.ds[0].noiDung === 'Thêm trò chơi mới ạ' && h.conLai === 0, 'liệt kê góp ý vừa gửi ' + JSON.stringify(h.ds));

/* giáo viên không phải quản trị */
that((await v('gvGopYDem', [tk])).quanTri === false, 'gvGopYDem trả quanTri false');
that(!(await goi('gvGopYDs', [tk])).ok, 'giáo viên thường không xem được hòm thư');
that(!(await goi('gvGopYTraLoi', [tk, h.ds[0].ma, { trangThai: 'xem' }])).ok, 'giáo viên thường không trả lời được');
that((await goi('gvGopYGui', [tk, { loai: 'khen', noiDung: 'App dùng tốt lắm' }])).ok, 'giáo viên gửi được');
that(!(await goi('gvGopYDs', [hsTk])).ok, 'học sinh không xem được hòm thư');

/* người quản trị "Hà My" */
await qt('chay', { ham: 'datMatKhauGV', nhap: ['Hà My', '*', 'matkhau123'] });
const ql = (await v('gvDangNhap', ['Hà My', 'matkhau123'])).token;
that((await v('gvGopYDem', [ql])).moi === 3, 'quản trị thấy 3 góp ý mới');
let ds = (await v('gvGopYDs', [ql])).ds;
const cuaEm = ds.find(g => g.vai === 'hs');
ds = (await v('gvGopYTraLoi', [ql, cuaEm.ma, { trangThai: 'xong', traLoi: 'Cô sửa rồi nhé', thuong: 500 }])).ds;
that(ds.find(g => g.ma === cuaEm.ma).thuong === 100, 'thưởng tối đa 100 vàng');
that(await vi() === vangDau + 100, 'vàng thưởng vào ví ' + vangDau + ' → ' + await vi());
await v('gvGopYTraLoi', [ql, cuaEm.ma, { trangThai: 'xong', thuong: 0 }]);
that(await vi() === vangDau + 100, 'lưu lại không trừ hay cộng thêm vàng');
that((await v('modHtDs', [hsTk])).ds.some(t => t.loai === 'gopy'), 'em nhận thông báo trong hộp 🔔');
M.sv.close(); console.log(ok + ' đúng, ' + fail + ' sai'); process.exit(fail ? 1 : 0);
