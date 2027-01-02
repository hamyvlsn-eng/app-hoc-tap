/* Trò chuyện nhóm lớp. Bảng riêng chat_tin / chat_bao, ảnh ở kho riêng tư anh-vo.
   Số tin mới: modChatMoi [token, {lớp: id tin đã đọc}] · gvChatLop [token, {…}]
   Học sinh: modChatXem [token, lớp] · modChatGui [token, lớp, chữ, ảnh base64] · modChatBao [token, id]
   Giáo viên: gvChatLop [token] · gvChatXem [token, lớp] · gvChatGui [token, lớp, chữ, ảnh] · gvChatAn [token, id, ẩn] · gvChatTru [token, id, hoàn] · gvChatBo [token, id] */
export const HAM_CHAT = /^(modChat(Xem|Gui|Bao|Moi)|gvChat(Lop|Xem|Gui|An|Tru|Bo))$/;
const CHAT_ANH_NGAY = 5, CHAT_DAI = 500, CHAT_SO_TIN = 60;

/* chỉ chặn từ tục rõ ràng, khớp nguyên từ, giữ dấu; không chặn "vl" (Vật lý), "dm" (đề-xi-mét) */
const TU_CAM = ['địt', 'đụ', 'lồn', 'cặc', 'buồi', 'đéo', 'đĩ', 'đm', 'đmm', 'đcm', 'đcmm', 'đkm', 'dcm', 'dkm', 'cdmm', 'vcl', 'vkl', 'cmm', 'cmnr', 'clm', 'fuck', 'fck', 'shit', 'bitch'];
export function chatTuTuc(s) {
  return String(s || '').normalize('NFC').toLowerCase().split(/[^\p{L}\p{N}]+/u).some(w => TU_CAM.includes(w));
}

export function taoChat({ kho, may }) {
  const eq = v => 'eq.' + encodeURIComponent(v);
  const trong = ds => 'in.(' + ds.map(x => '"' + String(x).replace(/["\\]/g, '\\$&') + '"').join(',') + ')';
  const demAi = new Map(), demLink = new Map(), lanGui = new Map();
  /* nhớ 45 giây để cả lớp hỏi liên tục không phải đọc dữ liệu app mỗi lần */
  async function ai(token, moi) {
    const c = demAi.get(token);
    if (!moi && c && Date.now() - c.luc < 45000) return c.v;
    const v = (await may.chay(G => G.chatAi_(token))).kq;
    demAi.set(token, { luc: Date.now(), v });
    if (demAi.size > 800) demAi.delete(demAi.keys().next().value);
    return v;
  }
  const lopCua = (a, lop) => {
    const l = a.lops.find(x => x === String(lop || '')) || (lop ? null : a.lops[0]);
    if (!l) throw new Error(a.gv ? 'Thầy/cô không phụ trách lớp này.' : 'Em không học lớp này.');
    return l;
  };
  const motTin = async (a, id) => {
    const t = (await kho.bang('chat_tin?select=*&id=' + eq(Number(id) || 0)))[0];
    if (!t || !a.lops.includes(t.lop)) throw new Error('Không thấy tin nhắn này.');
    return t;
  };
  const suaTin = (id, o) => kho.bang('chat_tin?id=' + eq(id), { method: 'PATCH', headers: { Prefer: 'return=representation' }, body: o });
  const xongBao = id => kho.bang('chat_bao?tin=' + eq(id), { method: 'PATCH', headers: { Prefer: 'return=representation' }, body: { xong: true } });

  /* link ảnh giữ nguyên 50 phút để máy không tải lại ảnh mỗi lần hỏi */
  async function linkAnh(ds) {
    const can = ds.filter(p => p && !(demLink.get(p) && Date.now() - demLink.get(p).luc < 3000e3));
    if (can.length) { const o = await kho.kyAnhVo(can, 3600); Object.keys(o).forEach(p => demLink.set(p, { luc: Date.now(), url: o[p] })); }
    return p => (p && demLink.get(p) ? demLink.get(p).url : '');
  }
  async function xem(a, lop) {
    if (a.khoa) return { lop, cacLop: a.lops, khoa: a.khoa, tin: [] };
    let ds = await kho.bang('chat_tin?select=*&lop=' + eq(lop) + (a.gv ? '' : '&an=eq.false') + '&order=id.desc&limit=' + CHAT_SO_TIN);
    const bao = await kho.bang('chat_bao?select=tin,ma,ten&lop=' + eq(lop) + (a.gv ? '&xong=eq.false' : '&ma=' + eq(a.ma)));
    if (a.gv) {   /* tin bị báo cáo đã trôi lên trên vẫn phải hiện để xử lí */
      const thieu = [...new Set(bao.map(b => Number(b.tin)))].filter(i => !ds.some(t => Number(t.id) === i));
      if (thieu.length) ds = ds.concat(await kho.bang('chat_tin?select=*&id=' + trong(thieu)));
    }
    ds.sort((x, y) => Number(x.id) - Number(y.id));
    const link = await linkAnh(ds.map(t => t.anh));
    const tin = ds.map(t => {
      const o = { id: Number(t.id), ten: t.ten, gv: t.gv, minh: t.ma === a.ma, noi: t.noi, anh: link(t.anh), luc: new Date(t.tao_luc).getTime() };
      const b = bao.filter(x => Number(x.tin) === Number(t.id));
      if (a.gv) Object.assign(o, { an: t.an, tru: t.tru, bao: b.map(x => x.ten) });
      else o.daBao = b.length > 0;
      return o;
    });
    return { lop, cacLop: a.lops, khoa: '', tin };
  }

  async function gui(a, lop, noi, anh) {
    if (a.khoa) throw new Error(a.khoa);
    noi = String(noi || '').replace(/[\u0000-\u0009\u000b-\u001f]/g, ' ').replace(/\n{3,}/g, '\n\n').trim();
    if (!noi && !anh) throw new Error('Em gõ tin nhắn trước nhé.');
    if (noi.length > CHAT_DAI) throw new Error('Tin nhắn tối đa ' + CHAT_DAI + ' kí tự.');
    if (!a.gv && chatTuTuc(noi)) throw new Error('Tin có từ ngữ chưa phù hợp nên không gửi được. Em viết lại lịch sự nhé.');
    if (!a.gv && Date.now() - (lanGui.get(a.ma) || 0) < 1500) throw new Error('Em gửi chậm lại một chút nhé.');
    const ngay = new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 10);
    let duong = '';
    if (anh) {
      const bytes = Uint8Array.from(atob(String(anh).replace(/^data:[^,]*,/, '')), c => c.charCodeAt(0));
      if (bytes[0] !== 0xff || bytes[1] !== 0xd8 || bytes.length > 2e6) throw new Error('Ảnh không hợp lệ hoặc quá lớn.');
      if (!a.gv && (await kho.bang('chat_tin?select=id&ma=' + eq(a.ma) + '&ngay=' + eq(ngay) + '&anh=neq.')).length >= CHAT_ANH_NGAY) throw new Error('Mỗi ngày em gửi tối đa ' + CHAT_ANH_NGAY + ' ảnh.');
      duong = await kho.taiAnhVo('chat/' + ngay.slice(0, 7) + '/' + Date.now().toString(36) + Math.random().toString(36).slice(2, 10) + '.jpg', bytes, 'image/jpeg');
    }
    lanGui.set(a.ma, Date.now());
    await kho.bang('chat_tin', { method: 'POST', headers: { Prefer: 'return=minimal' }, body: [{ lop, ma: a.ma, ten: a.ten, gv: a.gv, noi, anh: duong, ngay }] });
    return xem(a, lop);
  }

  /* số tin của người khác mới hơn tin đã đọc; đếm tối đa 10 (giao diện ghi 9+) */
  const demMoi = async (a, lop, doc) => {
    const ds = await kho.bang('chat_tin?select=id&lop=' + eq(lop) + '&an=eq.false&ma=neq.' + encodeURIComponent(a.ma) + '&order=id.desc&limit=10');
    const da = Number(doc && doc[lop]) || 0;
    return ds.filter(t => Number(t.id) > da).length;
  };

  return async function (fn, args) {
    const [token, x, y, z] = args;
    const laGv = fn.indexOf('gv') === 0;
    const a = await ai(token, !/(Xem|Moi|Lop)$/.test(fn));
    if (a.gv !== laGv) throw new Error('Không đúng loại tài khoản.');
    if (fn === 'modChatXem' || fn === 'gvChatXem') return xem(a, lopCua(a, x));
    if (fn === 'modChatGui' || fn === 'gvChatGui') return gui(a, lopCua(a, x), y, z);
    if (fn === 'modChatMoi') return { so: a.khoa ? 0 : (await Promise.all(a.lops.map(l => demMoi(a, l, x)))).reduce((s, n) => s + n, 0) };
    if (fn === 'gvChatLop') {
      const bao = a.lops.length ? await kho.bang('chat_bao?select=tin,lop&xong=eq.false&lop=' + trong(a.lops)) : [];
      const moi = await Promise.all(a.lops.map(l => demMoi(a, l, x)));
      return { lop: a.lops.map((l, i) => ({ lop: l, moi: moi[i], cho: new Set(bao.filter(b => b.lop === l).map(b => String(b.tin))).size })) };
    }
    const t = await motTin(a, x);
    if (fn === 'modChatBao') {
      if (a.khoa) throw new Error(a.khoa);
      if (t.gv || t.ma === a.ma || t.an) throw new Error('Tin này không cần báo cáo.');
      await kho.bang('chat_bao?on_conflict=tin,ma', { method: 'POST', headers: { Prefer: 'return=minimal,resolution=ignore-duplicates' }, body: [{ tin: Number(t.id), ma: a.ma, ten: a.ten, lop: t.lop }] });
      return { ok: true };
    }
    if (fn === 'gvChatBo') { await xongBao(t.id); return xem(a, t.lop); }
    if (fn === 'gvChatAn') {
      const an = y !== false;
      if (!an && t.tru) throw new Error('Hoàn EXP trước rồi mới hiện lại tin này.');
      await suaTin(t.id, { an, an_boi: an ? a.ten : '' }); if (an) await xongBao(t.id);
      return xem(a, t.lop);
    }
    if (fn === 'gvChatTru') {
      if (t.gv) throw new Error('Không trừ EXP tin của giáo viên.');
      const hoan = y === true;
      const so = (await may.chay(G => G.chatPhat_(token, t.ma, t.lop, String(t.id), hoan))).kq;
      await suaTin(t.id, hoan ? { tru: 0 } : { tru: so, an: true, an_boi: a.ten });
      if (!hoan) await xongBao(t.id);
      return Object.assign(await xem(a, t.lop), { so });
    }
    throw new Error('Không có hàm ' + fn);
  };
}
