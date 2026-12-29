/* Kiểm thử Rương vàng (1 học sinh thật + 30 ảo) và Thủ thành một người, trên REST giả lập. node test/kiem-thu-tro-moi.mjs */
process.env.TZ = 'Asia/Ho_Chi_Minh';
import { duaMoiTruong } from './moi-truong-dua.mjs';
let ok = 0, fail = 0;
const that = (c, m) => { if (c) ok++; else { fail++; console.log('SAI:', m); } };
const M = await duaMoiTruong(18792);
const { goi, tk, hsTk, hsMa, lop } = M;
const v = async (fn, args) => { const r = await goi(fn, args); if (!r.ok) throw new Error(fn + ': ' + r.error); return r.v; };
const ngu = ms => new Promise(r => setTimeout(r, ms));
const dapAn = async (id, st) => (await M.db.query('select cau from dua_phong where id=$1', [id])).rows[0].cau.find(c => c.De === st.cau.de).DapAn;

const p = await v('gvDuaMo', [tk, lop, { phut: 3, kieu: 'ruong' }]);
that((await v('gvDuaCu', [tk, lop])) === null && (await v('gvDuaCu', [tk, lop, 'ruong'])).id === p.id, 'phòng rương không lẫn sang Đua xe');
that((await v('modDuaCo', [hsTk])).kieu === 'ruong', 'học sinh biết là phòng rương');
const vao = await v('modDuaVao', [hsTk, p.id]);
await v('gvDuaLenh', [p.id, p.khoa, 'batdau']);
let s = await v('modDuaXem', [p.id, hsMa, vao.ve]);
await ngu(2100);
s = await v('modDuaTraLoi', [p.id, hsMa, vao.ve, s.cau.stt, await dapAn(p.id, s)]);
that(s.ketQua.dung && s.toi.ruong === 0 && !s.cau, 'đúng thì có rương, chưa sang câu ' + JSON.stringify(s.toi));
const s2 = await v('modDuaTraLoi', [p.id, hsMa, vao.ve, 1, 'A']);
that(s2.toi.so === 1, 'còn rương thì không nhận câu mới');
const mo = await Promise.all([1, 2, 3].map(() => v('modDuaRuong', [p.id, hsMa, vao.ve, 0])));
that(mo.filter(x => x.ruongKq).length === 1, 'bấm mở 3 lần cùng lúc chỉ được 1 rương');
s = await v('modDuaXem', [p.id, hsMa, vao.ve]);
that(s.cau && s.toi.ruong === null, 'mở xong thì có câu mới');
const th = {};
for (let i = 0; i < 12; i++) {
  await ngu(2100);
  s = await v('modDuaTraLoi', [p.id, hsMa, vao.ve, s.cau.stt, await dapAn(p.id, s)]);
  s = await v('modDuaRuong', [p.id, hsMa, vao.ve, s.toi.ruong]);
  th[s.ruongKq.loai] = 1;
  that(s.toi.vang >= 0 && Number.isInteger(s.toi.vang), 'vàng không âm');
}
const k = await v('gvDuaKetThuc', [tk, p.id]);
that(k.daLuu && k.daLuu.em === 1 && k.daLuu.exp > 0, 'lưu lượt luyện ' + JSON.stringify(k.daLuu));
that((await M.tab('LuotLuyen')).some(r => String(r[3]).startsWith('Rương vàng')), 'lượt ghi tên Rương vàng');
that((await M.tab('DiemLop')).some(r => String(r[6]).startsWith('Rương vàng')), 'điểm lớp ghi tên Rương vàng');

/* 30 bạn ảo cùng mở rương: vàng không sinh thêm / mất do đè nhau khi chỉ lấy của nhau */
const t = await v('gvDuaMo', [tk, lop, { phut: 2, thu: true, kieu: 'ruong' }]);
const ao = await Promise.all(Array.from({ length: 30 }, (_, i) => v('modDuaAoVao', [t.id, t.khoa, i + 1])));
await v('gvDuaLenh', [t.id, t.khoa, 'batdau']);
for (let vong = 0; vong < 4; vong++) {
  const tl = await Promise.all(ao.map(x => v('modDuaXem', [t.id, x.ma, x.ve]).then(st => st.cau ? v('modDuaTraLoi', [t.id, x.ma, x.ve, st.cau.stt, 'A']) : st)));
  await Promise.all(tl.map((st, i) => st.toi.ruong != null ? v('modDuaRuong', [t.id, ao[i].ma, ao[i].ve, st.toi.ruong]) : null));
  await ngu(3100);
}
const x = await v('gvDuaXem', [t.id, t.khoa]);
that(x.kieu === 'ruong' && x.hs.length === 30 && x.hs[0].vang > 0 && x.hs.every((h, i) => !i || h.vang <= x.hs[i - 1].vang), 'xếp theo vàng ' + x.hs.slice(0, 5).map(h => h.vang));

/* Thủ thành */
const q = await v('modThanhMo', [hsTk]);
that(q.cau && q.ve && q.phong.kieu === 'thanh' && !JSON.stringify(q).includes('DapAn'), 'mở ván một người');
that((await v('modDuaCo', [hsTk])) === null || (await v('modDuaCo', [hsTk])).kieu !== 'thanh', 'ván riêng không hiện thành phòng lớp');
await ngu(2100);
const q2 = await v('modDuaTraLoi', [q.phong.id, q.ma, q.ve, q.cau.stt, await dapAn(q.phong.id, q)]);
that(q2.ketQua.dung && q2.cau && q2.cau.stt === 1, 'đúng thì sang câu');
const q3 = await v('modThanhMo', [hsTk]);
that(q3.phong.id !== q.phong.id && (await M.db.query("select count(*)::int n from dua_phong where kieu='thanh'")).rows[0].n === 1, 'mở ván mới thì xoá ván cũ của mình');
await ngu(800);
let d = await v('modThanhDiem', [q3.phong.id, q3.ma, q3.ve, 999999, 500]);
that(d.bang.length === 1 && d.bang[0].xp > 0 && d.bang[0].xp < 100, 'XP khai khống bị chặn trần ' + JSON.stringify(d.bang));
const tran = d.bang[0].xp;
d = await v('modThanhDiem', [q3.phong.id, q3.ma, q3.ve, 5, 0]);
that(d.bang[0].xp === tran, 'giữ kỉ lục cao nhất');
that((await v('gvThanhBang', [tk, lop])).length === 1, 'giáo viên xem bảng điểm lớp');
const g = await v('gvThanhThu', [tk, lop]);
that((await v('modThanhDiem', [g.phong.id, g.ma, g.ve, 50, 2])).bang === null, 'chơi thử không ghi điểm');
that(g.cau && g.phong.kieu === 'thanh', 'giáo viên chơi thử');
/* Đường cung thủ: bảng riêng, chưa đủ 6 câu đúng thì 0 XP */
let dc = await v('modDuongDiem', [q3.phong.id, q3.ma, q3.ve, 500, 9]);
that(dc.bang && dc.bang.length === 1 && dc.bang[0].xp === 0, 'đường cung thủ: chưa đủ câu đúng thì 0 XP ' + JSON.stringify(dc.bang));
that((await v('gvDuongBang', [tk, lop])).length === 1 && (await v('gvThanhBang', [tk, lop])).length === 1, 'hai bảng xếp hạng tách nhau');
that(!(await goi('gvThanhThu', ['GV:gia.abc', lop])).ok && !(await goi('modThanhMo', ['bậy'])).ok, 'chặn vé giả');
/* Khó quá (giáo viên chơi thử): câu bị bỏ khỏi game; học sinh không bỏ qua được */
const bq = await v('modThanhMo', [hsTk]);
const bq2 = await v('modDuaTraLoi', [bq.phong.id, bq.ma, bq.ve, bq.cau.stt, '_BOQUA']);
that(!bq2.ketQua || !bq2.ketQua.boQua, 'học sinh không bỏ qua được');
const gk = await v('gvThanhThu', [tk, lop]);
that(!(await goi('gvDuongKho', ['bậy', gk.phong.id, gk.ma, gk.ve, gk.cau.stt])).ok, 'người lạ không bỏ câu được');
const gk2 = await v('gvDuongKho', [tk, gk.phong.id, gk.ma, gk.ve, gk.cau.stt]);
that(gk2.cau && gk2.cau.stt === 1, 'bỏ câu thì sang câu khác');
const tl = await v('gvDuongBoQua', [tk, lop]);
that(tl.kho.length === 1 && tl.kho[0].de !== tl.kho[0].ma && tl.tong >= 2 && tl.ds.every(x => x.sai >= 1), 'thống kê sai + câu đã bỏ ' + JSON.stringify(tl));
const gk3 = await v('gvThanhThu', [tk, lop]);
const conDe = (await M.db.query("select cau from dua_phong where id=$1", [gk3.phong.id])).rows[0].cau;
that(!conDe.some(x => String(x.MaCau) === tl.kho[0].ma), 'ván mới không ra câu đã bỏ');
await v('gvDuongChoLai', [tk, tl.kho[0].ma]);
that((await v('gvDuongBoQua', [tk, lop])).kho.length === 0, 'cho lại thì hết trong danh sách');
const xh = await v('modDuongBang', [hsTk]);
that(Array.isArray(xh.bang) && xh.bang.length === 1 && xh.ten && xh.lop === lop, 'học sinh xem xếp hạng trò chơi ' + JSON.stringify(xh));
/* hai hàm trùng tên trong giao diện sẽ đè nhau (30/12: nút bỏ câu đè mất hàm vẽ rương) */
const { readdirSync, readFileSync } = await import('node:fs');
const thuMuc = new URL('../ban-giao/cong-cu/giao-dien-v07/', import.meta.url), tenHam = {};
for (const f of readdirSync(thuMuc).filter(f => f.startsWith('mod_') && f.endsWith('.js'))) for (const m of readFileSync(new URL(f, thuMuc), 'utf8').matchAll(/^function ([\w$]+)\(/gm)) tenHam[m[1]] = (tenHam[m[1]] || 0) + 1;
const trung = Object.keys(tenHam).filter(k => tenHam[k] > 1);
that(!trung.length, 'không có hàm trùng tên ' + trung.join(', '));
console.log(ok + ' đúng, ' + fail + ' sai');
M.sv.close();
process.exit(fail ? 1 : 0);
