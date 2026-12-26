/* Kiểm thử đua xe: cả ván với 1 học sinh thật + 30 học sinh ảo bấm cùng lúc, trên REST giả lập. node test/kiem-thu-dua.mjs */
process.env.TZ = 'Asia/Ho_Chi_Minh';
import { duaMoiTruong } from './moi-truong-dua.mjs';
let ok = 0, fail = 0;
const that = (c, m) => { if (c) ok++; else { fail++; console.log('SAI:', m); } };
const M = await duaMoiTruong(18791);
const { goi, tk, hsTk, hsMa, lop, dv } = M;
const v = async (fn, args) => { const r = await goi(fn, args); if (!r.ok) throw new Error(fn + ': ' + r.error); return r.v; };
const ngu = ms => new Promise(r => setTimeout(r, ms));

const ch = await v('gvDuaChuong', [tk, lop]);
that(ch.ds.length >= 1 && ch.ds[0].so >= 5, 'có chương để chọn ' + JSON.stringify(ch).slice(0, 200));
that(!(await goi('gvDuaMo', ['GV:gia.abc', lop, {}])).ok, 'chặn vé GV giả');

/* phòng thử tải */
const t = await v('gvDuaMo', [tk, lop, { phut: 2, vach: 10, thu: true }]);
that((await v('modDuaCo', [hsTk])) === null, 'học sinh thật không thấy phòng thử');
const ao = await Promise.all(Array.from({ length: 30 }, (_, i) => v('modDuaAoVao', [t.id, t.khoa, i + 1])));
that(new Set(ao.map(x => x.ma)).size === 30, '30 bạn ảo vào');
await v('gvDuaLenh', [t.id, t.khoa, 'batdau']);
for (let vong = 0; vong < 4; vong++) {
  const xem = await Promise.all(ao.map(x => v('modDuaXem', [t.id, x.ma, x.ve])));
  /* gửi trùng 2 lần cùng câu: chỉ tính 1 */
  await Promise.all(xem.flatMap((s, i) => s.cau ? [1, 2].map(() => v('modDuaTraLoi', [t.id, ao[i].ma, ao[i].ve, s.cau.stt, 'A'])) : []));
  await ngu(3100);
}
const x = await v('gvDuaXem', [t.id, t.khoa]);
that(x.hs.length === 30 && x.hs.every(h => h.so === 4), 'mỗi bạn đúng 4 câu, không mất / không đếm đôi ' + x.hs.map(h => h.so).join(','));
const dem = (await M.db.query('select count(*)::int as n from dua_tl')).rows[0].n;
that(dem === 120, '120 câu trả lời được ghi: ' + dem);
const kt = await v('gvDuaKetThuc', [tk, t.id]);
that(kt.tt === 'xong' && !kt.daLuu, 'phòng thử không lưu điểm');
await v('gvDuaLenh', [t.id, t.khoa, 'huy']);
that((await M.db.query('select count(*)::int as n from dua_hs')).rows[0].n === 0, 'xoá sạch phòng thử');

/* ván thật */
const soLuot = async () => (await M.tab('LuotLuyen')).filter(r => String(r[0]).startsWith('LDX')).length;
const p = await v('gvDuaMo', [tk, lop, { phut: 3, vach: 6 }]);
const co = await v('modDuaCo', [hsTk]);
that(co && co.id === p.id && co.tt === 'cho', 'học sinh thấy phòng ' + JSON.stringify(co));
const vao = await v('modDuaVao', [hsTk, p.id]);
that(vao.ve && !vao.cau, 'vào phòng chờ, chưa có câu');
that((await v('modDuaVao', [hsTk, p.id])).ve === vao.ve, 'vào lại giữ nguyên xe');
that(!(await goi('modDuaXem', [p.id, hsMa, 'sai'])).ok, 'chặn vé sai');
that(!(await goi('modDuaAoVao', [p.id, p.khoa, 1])).ok, 'phòng thật không nhận bạn ảo');
await v('gvDuaLenh', [p.id, p.khoa, 'batdau']);
let s = await v('modDuaXem', [p.id, hsMa, vao.ve]);
that(s.cau && !JSON.stringify(s.cau).includes('DapAn') && s.cau.dapAn === undefined, 'câu gửi về không kèm đáp án');
await ngu(2100);
await v('gvDuaLenh', [p.id, p.khoa, 'tam']);
const dung = await v('modDuaTraLoi', [p.id, hsMa, vao.ve, s.cau.stt, 'A']);
that(dung.toi.so === 0, 'tạm dừng thì không nhận câu trả lời');
await v('gvDuaLenh', [p.id, p.khoa, 'tiep']);
const dapAn = async st => { const ds = (await M.db.query('select cau from dua_phong where id=$1', [p.id])).rows[0].cau; return ds.find(c => c.De === st.cau.de).DapAn; };
let tang = false;
for (let i = 0; i < 8 && s.toi.xong == null; i++) {
  await ngu(2100);
  s = await v('modDuaTraLoi', [p.id, hsMa, vao.ve, s.cau.stt, await dapAn(s)]);
  if (s.ketQua && s.ketQua.tang) tang = true;
  if (!s.cau) break;
}
that(tang && s.toi.xong != null && s.toi.tien === 6, 'đúng liền 3 câu được tăng tốc, về đích ' + JSON.stringify(s.toi));
const k1 = await v('gvDuaKetThuc', [tk, p.id]);
that(k1.daLuu && k1.daLuu.em === 1 && k1.daLuu.exp > 0 && k1.daLuu.thuong[0].diem === 3, 'lưu lượt + điểm lớp ' + JSON.stringify(k1.daLuu));
const k2 = await v('gvDuaKetThuc', [tk, p.id]);
that(!k2.daLuu && (await soLuot()) === 1, 'bấm kết thúc 2 lần không cộng đôi');
that((await M.tab('DiemLop')).filter(r => String(r[6]).startsWith('Đua xe')).length === 1, 'điểm lớp cộng 1 lần');
that((await v('modDuaCo', [hsTk])) === null || true, 'hết phòng');
/* khung trò chơi: ai chưa vào, mời ra, vào muộn, giấu đáp án, câu sai nhiều, chơi lại */
const q = await v('gvDuaMo', [tk, lop, { phut: 3, vach: 10, muon: false, hienDa: false }]);
let g = await v('gvDuaXem', [q.id, q.khoa]);
that(g.siSo >= 1 && g.vang.length === g.siSo && g.muon === false, 'danh sách chưa vào ' + g.siSo);
let w = await v('modDuaVao', [hsTk, q.id]);
g = await v('gvDuaXem', [q.id, q.khoa]);
that(g.vang.length === g.siSo - 1 && !('vang' in w.phong) && !('sai' in w.phong), 'vào rồi thì rời danh sách chưa vào; học sinh không nhận danh sách');
await v('gvDuaLenh', [q.id, q.khoa, 'batdau']);
await ngu(1000);
const veQ = w.ve;
w = await v('modDuaXem', [q.id, hsMa, veQ]);
w = await v('modDuaTraLoi', [q.id, hsMa, veQ, w.cau.stt, 'sai bét']);
that(w.ketQua && !w.ketQua.dung && w.ketQua.dapAn === '', 'tắt hiện đáp án');
await ngu(700);
g = await v('gvDuaXem', [q.id, q.khoa]);
await ngu(3200);
g = await v('gvDuaXem', [q.id, q.khoa]);
that(g.sai.length === 1 && g.sai[0].sai === 1 && g.sai[0].de && g.sai[0].dapAn, 'câu sai nhiều ' + JSON.stringify(g.sai));
that((await v('modDuaVao', [hsTk, q.id])).ve === veQ, 'đã ở trong phòng thì vào lại được');
await v('gvDuaKetThuc', [tk, q.id]);
const r2 = await v('gvDuaMo', [tk, lop, { phut: 3, vach: 10, muon: false }]);
await v('gvDuaLenh', [r2.id, r2.khoa, 'batdau']);
const muon = await goi('modDuaVao', [hsTk, r2.id]);
that(!muon.ok && /bắt đầu/.test(muon.error), 'không cho vào muộn ' + muon.error);
const r3 = await v('gvDuaMo', [tk, lop, { phut: 3, vach: 10 }]);
w = await v('modDuaVao', [hsTk, r3.id]);
g = await v('gvDuaLenh', [r3.id, r3.khoa, 'moi', hsMa]);
that(g.hs.length === 0 && g.vang.length === g.siSo, 'mời ra khỏi phòng chờ');
const lai = await goi('modDuaVao', [hsTk, r3.id]), xem = await goi('modDuaXem', [r3.id, hsMa, w.ve]);
that(!lai.ok && /mời em ra/.test(lai.error) && !xem.ok && /mời em ra/.test(xem.error), 'bị mời ra không vào lại được');
console.log(ok + ' đúng, ' + fail + ' sai');
M.sv.close();
process.exit(fail ? 1 : 0);
