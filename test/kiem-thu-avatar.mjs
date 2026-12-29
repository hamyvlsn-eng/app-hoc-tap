/* Kiểm thử Avatar & Vàng trên REST giả lập. node test/kiem-thu-avatar.mjs */
process.env.TZ = 'Asia/Ho_Chi_Minh';
import fs from 'node:fs';
import { duaMoiTruong } from './moi-truong-dua.mjs';
import { AV_DO, avTuan, avChuan } from '../supabase/functions/api/avatar.mjs';
let ok = 0, fail = 0;
const that = (c, m) => { if (c) ok++; else { fail++; console.log('SAI:', m); } };
/* đếm vàng (hàm thuần) */
const gs = fs.readFileSync(new URL('../ban-giao/ma-nguon/ModAvatar.gs', import.meta.url), 'utf8');
const mod = { exports: {} }; new Function('module', gs)(mod);
const ct = (d, s) => JSON.stringify([...Array(d).fill(['C', 'A', 1]), ...Array(s).fill(['C', 'B', 0.5])]);
const R = (ma, luc, dung, sai, giay) => ['L', ma, luc, 'Đề', dung + sai, dung, giay, 0, ct(dung, sai)];
const K = (rows, tu) => mod.exports.avKiem_(rows, 'HS1', '2027-01-02', tu == null ? '2027-01-01' : tu);
that(K([R('HS1', '2027-01-02 08:00:00', 7, 3, 100)]).tong === 7, '1 vàng mỗi câu đúng, câu đúng một phần không tính');
that(K([R('HS1', '2027-01-02 08:00:00', 30, 0, 100), R('HS1', '2027-01-02 09:00:00', 30, 0, 100), R('HS1', '2027-01-01 09:00:00', 10, 0, 100)]).tong === 60, 'trần 50 mỗi ngày');
that(K([R('HS1', '2026-12-31 08:00:00', 7, 3, 100)]).tong === 0, 'trước ngày ra mắt không tính');
that(K([R('HS1', '2027-01-02 08:00:00', 10, 0, 12)]).tong === 0, 'lướt nhanh không ra vàng');
that(K([R('HS2', '2027-01-02 08:00:00', 10, 0, 100)]).tong === 0, 'không lấy lượt của bạn khác');
/* đồ tuần */
that(avTuan('2027-01-01').ds.length === 5 && avTuan('2027-01-01').het === '2027-01-04', 'tuần ra mắt ' + JSON.stringify(avTuan('2027-01-01')));
that(avTuan('2027-01-11').ds.length === 3 && avTuan('2027-01-17').ds.join() === avTuan('2027-01-11').ds.join() && avTuan('2027-01-18').ds.join() !== avTuan('2027-01-11').ds.join(), 'đổi mỗi thứ Hai');
that(new Set([11, 18].flatMap(n => avTuan('2027-01-' + n).ds)).size === 5, '2 tuần đi hết 5 món');
/* chuẩn hoá */
const c = avChuan({ nen: 'nVuTru', ds: ['muLen', 'luoiTrai', 'pet', 'dua', '__proto__', 'x', 'muLen'], vt: { cat4: { muLen: [500, -5, 999, 725, -3], dua: [1, 1, 1, 1, 1], x: [1, 1, 1, 1, 1] }, 'A<b': {} } }, ['muLen', 'luoiTrai']);
that(c.nen === 'nTron' && c.ds.join() === 'muLen,pet' && JSON.stringify(c.vt) === '{"cat4":{"muLen":[100,0,120,5,-1]}}', 'chặn món chưa mua, thừa loại, toạ độ lạ ' + JSON.stringify(c));
that(avChuan(null, []).ds.join() === 'pet', 'dữ liệu rỗng');

const M = await duaMoiTruong(18793), { goi, hsTk, hsMa } = M;
const v = async (fn, a) => { const r = await goi(fn, a); if (!r.ok) throw new Error(fn + ': ' + r.error); return r.v; };
that(!(await goi('modAvXem', ['HS0001.gia'])).ok, 'chặn vé giả');
that(!(await goi('modAvNhieu', ['x', []])).ok, 'chặn vé giả khi xem bạn');
let x = await v('modAvXem', [hsTk]);
that(x.vang === 200 && x.co.length === 0, 'tặng 200 vàng ' + x.vang);
that((await v('modAvXem', [hsTk])).vang === 200, 'mở lại không tặng thêm');
that(!(await goi('modAvMua', [hsTk, 'muPhuThuy'])).ok, 'thiếu vàng thì không mua được');
that(!(await goi('modAvMua', [hsTk, 'constructor'])).ok && !(await goi('modAvMua', [hsTk, 'nTron'])).ok, 'mã lạ');
const kh = await goi('modAvMua', [hsTk, 'nSan']);
that(!kh.ok && /thành tựu/.test(JSON.stringify(kh)) && !(await v('modAvXem', [hsTk])).co.length, 'nền Sân trường khoá, không mua được');
{ const { avChuan: ac, AV_DO: ad } = await import('../supabase/functions/api/avatar.mjs'), r = ac({ ds: ['pet', 'noBuom', 'khanYem', 'trumEch', 'kinhLup'] }, ['noBuom', 'khanYem', 'trumEch', 'kinhLup']);
  that(r.ds.join() === 'pet,noBuom,trumEch,kinhLup', 'đồ ở cổ chỉ đeo 1 món');
  const gd = fs.readFileSync(new URL('../ban-giao/cong-cu/giao-dien-v07/mod_zzzzavatar.js', import.meta.url), 'utf8');
  that(Object.keys(ad).filter(i => ad[i][0] !== 'meo').every(i => gd.includes("['" + i + "', ")), 'món nào có giá cũng có hình trong giao diện'); }
for (const i of ['vuongMien', 'notNhac']) { const k2 = await goi('modAvMua', [hsTk, i]); that(!k2.ok && /thành tựu/.test(JSON.stringify(k2)), i + ' khoá, không mua được'); }
/* bấm liên tục + 2 máy cùng mua */
await Promise.all([1, 2, 3, 4].map(() => goi('modAvMua', [hsTk, 'muLen'])));
x = await v('modAvXem', [hsTk]);
that(x.vang === 140 && x.co.join() === 'muLen', 'bấm 4 lần chỉ trừ 1 lần ' + x.vang + ' ' + x.co);
const kq = await Promise.all(['kinhTron', 'nLop', 'bongBay', 'kinhRam'].map(i => goi('modAvMua', [hsTk, i])));
x = await v('modAvXem', [hsTk]);
const chi = x.co.reduce((s, i) => s + AV_DO[i][2], 0);
that(x.vang === 200 - chi && x.vang >= 0 && kq.filter(k => k.ok).length === x.co.length - 1, 'mua cùng lúc không âm vàng, không mất món ' + x.vang + ' ' + x.co);
await v('modAvLuu', [hsTk, { nen: 'nVuTru', ds: ['pet', 'muLen', 'vuongMien'], vt: { cat4: { muLen: [40, 20, 30, 0, 1] } } }]);
x = await v('modAvXem', [hsTk]);
that(x.mac.nen === 'nTron' && x.mac.ds.join() === 'pet,muLen' && x.mac.vt.cat4.muLen[0] === 40, 'lưu bộ đồ, bỏ món chưa có');
const n = await v('modAvNhieu', [hsTk, [hsMa, 'HS9999', 'a"),or=(1']]);
that(Object.keys(n).join() === hsMa && !JSON.stringify(n).includes('tieu'), 'xem avatar bạn, không lộ ví');
that(JSON.stringify(avChuan({ hinh: { dragon: 2, cat: 12, 'x y': 1, wolf: 'a' } }, []).hinh) === '{"dragon":2}', 'lưu hình theo cấp, bỏ giá trị lạ');
const ng = await v('modAvNhieu', [M.tk, [hsMa]]);
that(ng[hsMa] && ng[hsMa].ds.join() === 'pet,muLen', 'giáo viên xem được đồ của học sinh');
that(!(await goi('modAvNhieu', ['GV:Cô Test.saichuky', [hsMa]])).ok, 'chặn vé giáo viên giả');
that(!(await goi('modAvLuu', [M.tk, {}])).ok && !(await goi('modAvMua', [M.tk, 'noHong'])).ok, 'vé giáo viên không mua, không lưu được');
/* làm 1 đề → có vàng (tài khoản thật chỉ tính từ 1/1/2027) */
const homNay = (await v('modAvXem', [hsTk])).homNay;
console.log('ngày thử', homNay);
M.sv.close(); console.log(ok + ' đúng, ' + fail + ' sai'); process.exit(fail ? 1 : 0);
