/* Kiểm thử trò chuyện nhóm lớp trên REST giả lập. node test/kiem-thu-chat.mjs (chạy sau node cong-cu/dung.mjs) */
process.env.TZ = 'Asia/Ho_Chi_Minh';
import { duaMoiTruong } from './moi-truong-dua.mjs';
import { chatTuTuc } from '../supabase/functions/api/chat.mjs';
let ok = 0, fail = 0;
const that = (c, m) => { if (c) ok++; else { fail++; console.log('SAI:', m); } };

that(chatTuTuc('Đm bài khó') && chatTuTuc('vcl!') && !chatTuTuc('VL 8: đổi 5 dm ra m') && !chatTuTuc('du lịch, lớn, cặp, buổi học'), 'lọc từ tục');

/* chạy lúc nào cũng được: giả giờ ban ngày cho máy chủ */
const That = Date, lech = new That('2027-01-04T09:00:00+07:00').getTime() - That.now();
globalThis.Date = class extends That { constructor(...a) { if (a.length) super(...a); else super(That.now() + lech); } static now() { return That.now() + lech; } };

const M = await duaMoiTruong(18796), { goi, qt, tk, hsTk, hsMa, lop, tab } = M;
const v = async (fn, a) => { const r = await goi(fn, a); if (!r.ok) throw new Error(fn + ': ' + r.error); return r.v; };
const exp = async () => Number(((await tab('Exp')).find(r => r[0] === hsMa) || [])[5] || 0);

that(!(await goi('modChatXem', ['HS0001.gia'])).ok, 'chặn vé giả');
that(!(await goi('gvChatXem', [hsTk, lop])).ok, 'học sinh không gọi được hàm giáo viên');
let x = await v('modChatGui', [hsTk, '', 'Bài 3 làm thế nào ạ?']);
that(x.lop === lop && x.tin.length === 1 && x.tin[0].minh && !x.khoa, 'gửi được ' + JSON.stringify(x));
that(/chưa phù hợp/.test((await goi('modChatGui', [hsTk, lop, 'đm khó thế'])).error || ''), 'chặn từ tục');
that(!(await goi('modChatGui', [hsTk, 'Lớp khác', 'hi'])).ok, 'không vào được lớp khác');
that(!(await goi('modChatBao', [hsTk, x.tin[0].id])).ok, 'không tự báo cáo mình');
const id = x.tin[0].id;
let g = await v('gvChatGui', [tk, lop, 'Em xem lại công thức nhé', '']);
that(g.tin.length === 2 && g.tin[1].gv, 'giáo viên nhắn được');
await M.db.query("insert into chat_bao(tin,ma,ten,lop) values ($1,'HSKHAC','Bạn Khác',$2)", [id, lop]);
that((await v('gvChatLop', [tk])).lop.find(l => l.lop === lop).cho === 1, 'đếm tin bị báo cáo');
that((await v('modChatMoi', [hsTk, {}])).so === 1 && (await v('modChatMoi', [hsTk, { [lop]: g.tin[1].id }])).so === 0, 'học sinh đếm tin mới của người khác');
that((await v('gvChatLop', [tk, {}])).lop.find(l => l.lop === lop).moi === 1, 'giáo viên đếm tin mới');
that((await v('gvChatXem', [tk, lop])).tin[0].bao[0] === 'Bạn Khác', 'giáo viên thấy ai báo');
that(!(await goi('gvChatTru', [hsTk, id])).ok, 'học sinh không trừ được');

const datExp = async tong => {
  const t = await qt('tab', { ten: 'Exp', so: 500 }), h = (t.hang || []).find(r => String(r.o[0]) === hsMa);
  if (h) await qt('tab-sua', { ten: 'Exp', sua: [[4, 0], [5, tong], [6, tong], [12, 0], [14, 0]].map(c => ({ hang: h.i, cot: c[0], v: String(c[1]) })) });
  else await qt('tab-sua', { ten: 'Exp', them: [[hsMa, 'Em thử', lop, 0, tong, tong, 1, 0, 0, '', '', 0, 0, 0]] });
};
await datExp(250);
g = await v('gvChatTru', [tk, id]);
that(g.so === 100 && await exp() === 150 && g.tin[0].an && g.tin[0].tru === 100 && !g.tin[0].bao.length, 'trừ 100 EXP ' + g.so + ' ' + await exp());
await v('gvChatTru', [tk, id]);
that(await exp() === 150, 'bấm lại không trừ hai lần');
that((await v('modChatXem', [hsTk, lop])).tin.length === 1, 'học sinh không thấy tin đã ẩn');
that(!(await goi('gvChatAn', [tk, id, false])).ok, 'chưa hoàn thì không hiện lại');
g = await v('gvChatTru', [tk, id, true]);
that(g.so === 100 && await exp() === 250, 'hoàn lại EXP ' + await exp());
await datExp(30);
g = await v('gvChatTru', [tk, id]);
that(g.so === 30 && await exp() === 0, 'không để EXP âm ' + g.so);

console.log(ok + ' đúng, ' + fail + ' sai');
M.sv.close(); process.exit(fail ? 1 : 0);
