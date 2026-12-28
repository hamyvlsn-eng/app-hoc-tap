/* Quà theo cấp: bấm nhận quà, vé pass BTVN, giáo viên đánh dấu đã gửi quà. Bảng qua_hs (mỗi em 1 dòng). Mốc quà do máy chủ giữ (ModQua.gs QUA_MOC).
   modQuaXem [token] · modQuaNhan [token, cấp] · modQuaDungVe [token, lớp] · gvQuaDs [token] · gvQuaGui [token, mã HS, cấp, true|false] */
export const HAM_QUA = /^(modQua(Xem|Nhan|DungVe)|gvQua(Ds|Gui))$/;

/* số vé pass còn: vé từ quà đã nhận − vé đã dùng */
export function quaVeCon(moc, nhan, veDung) {
  const co = moc.reduce((s, m) => s + (m.ve && nhan[m.cap] ? m.ve : 0), 0);
  return Math.max(0, co - (veDung || []).length);
}

export function taoQua({ kho, may }) {
  const eq = v => 'eq.' + encodeURIComponent(v);
  const dong = async ma => {
    const doc = async () => (await kho.bang('qua_hs?select=*&ma=' + eq(ma)))[0];
    let r = await doc();
    if (!r) { await kho.bang('qua_hs?on_conflict=ma', { method: 'POST', headers: { Prefer: 'return=minimal,resolution=ignore-duplicates' }, body: [{ ma }] }); r = await doc(); }
    return r;
  };
  const sua = (bang, ma, phien, o) => kho.bang(bang + '?ma=' + eq(ma) + '&phien=eq.' + phien, { method: 'PATCH', headers: { Prefer: 'return=representation' }, body: Object.assign(o, { phien: phien + 1, luc: new Date().toISOString() }) });
  /* ghi có kiểm phiên: đọc → đổi → ghi, ai ghi trước thì người sau đọc lại (tối đa 5 lần) */
  const ghi = async (ma, doi) => {
    for (let lan = 0; lan < 5; lan++) {
      const r = await dong(ma), o = doi(r);
      if (!o) return r;
      const kq = await sua('qua_hs', ma, r.phien, o);
      if (kq && kq.length) return kq[0];
    }
    throw new Error('Máy chủ đang bận, em bấm lại nhé.');
  };
  /* trao món avatar (không bao giờ mất, không trừ vàng) */
  const traoDo = async (ma, ds) => {
    if (!ds || !ds.length) return;
    const doc = async () => (await kho.bang('avatar_hs?select=*&ma=' + eq(ma)))[0];
    for (let lan = 0; lan < 5; lan++) {
      let r = await doc();
      if (!r) { await kho.bang('avatar_hs?on_conflict=ma', { method: 'POST', headers: { Prefer: 'return=minimal,resolution=ignore-duplicates' }, body: [{ ma }] }); r = await doc(); }
      const them = ds.filter(i => !r.co.includes(i));
      if (!them.length) return;
      const kq = await sua('avatar_hs', ma, r.phien, { co: r.co.concat(them) });
      if (kq && kq.length) return;
    }
    throw new Error('Máy chủ đang bận, em bấm lại nhé.');
  };
  const hsCua = async token => (await may.chay(G => G.quaHs_(token))).kq;
  const gui = (h, r) => ({
    cap: h.cap, tong: h.tong, homNay: h.homNay, hoTen: h.hoTen, lich: h.lich, khongQua: !!h.khongQua,
    moc: h.moc.map(m => Object.assign({}, m, { nhan: r.nhan[m.cap] || '', gui: (r.gui[m.cap] && r.gui[m.cap].luc) || '' })),
    ve: { con: quaVeCon(h.moc, r.nhan, r.ve_dung), dung: r.ve_dung }
  });
  return async function (fn, args) {
    const [token, a, b, c] = args;
    if (fn === 'modQuaXem') { const h = await hsCua(token); return gui(h, await dong(h.ma)); }
    if (fn === 'modQuaNhan') {
      const h = await hsCua(token), cap = Number(a), m = h.moc.find(x => x.cap === cap);
      if (h.khongQua) throw new Error('Lớp 9 vào để luyện đề nên không có quà theo cấp.');
      if (!m) throw new Error('Không có quà ở mốc này.');
      if (h.cap < cap) throw new Error('Em cần lên cấp ' + cap + ' mới nhận được quà này.');
      await traoDo(h.ma, m.do);   /* trao đồ trước: lỡ máy chủ ngắt giữa chừng thì bấm lại vẫn nhận đủ */
      const r = await ghi(h.ma, r => r.nhan[cap] ? null : { nhan: Object.assign({}, r.nhan, { [cap]: h.gio }) });
      return Object.assign(gui(h, r), { vua: cap });
    }
    if (fn === 'modQuaDungVe') {
      const h = await hsCua(token), l = h.lich.find(x => String(x.lop) === String(a)) || (h.lich.length === 1 && !a ? h.lich[0] : null);
      if (h.khongQua) throw new Error('Lớp 9 vào để luyện đề nên không dùng vé pass.');
      if (!l) throw new Error('Em chọn lớp muốn dùng vé nhé.');
      if (l.khong) throw new Error('Lớp ' + l.lop + ' không cần nộp vở ghi nữa nên không dùng vé pass.');
      if (l.homNayHoc) throw new Error(l.cauKhoa || 'Hôm nay em có buổi học, vé pass bị khoá, ngày mai mở lại.');
      const r = await ghi(h.ma, r => {
        if (r.ve_dung.some(x => x.lop === l.lop && x.buoi === l.cuoi)) throw new Error('Em đã dùng vé cho buổi này rồi.');
        if (quaVeCon(h.moc, r.nhan, r.ve_dung) < 1) throw new Error('Em chưa có vé pass BTVN.');
        return { ve_dung: r.ve_dung.concat({ lop: l.lop, buoi: l.cuoi, luc: h.gio }) };
      });
      await may.chay(G => G.quaGhiVePass_(h.ma, l.lop, l.cuoi, h.gio));   /* để Nộp vở không trừ điểm buổi này */
      return Object.assign(gui(h, r), { vuaDung: l.lop });
    }
    if (fn === 'gvQuaDs' || fn === 'gvQuaGui') {
      const g = (await may.chay(G => G.quaGv_(token))).kq, hienVat = {};
      g.moc.forEach(m => { if (m.hienVat) hienVat[m.cap] = m; });
      if (fn === 'gvQuaGui') {
        const ma = String(a || ''), cap = Number(b);
        if (!g.hs[ma]) throw new Error('Em này không thuộc lớp thầy/cô phụ trách.');
        if (!hienVat[cap]) throw new Error('Quà này không cần gửi.');
        await ghi(ma, r => {
          if (!r.nhan[cap]) throw new Error('Em chưa bấm nhận quà này.');
          const o = Object.assign({}, r.gui);
          if (c === false) { if (!o[cap]) return null; delete o[cap]; } else { if (o[cap]) return null; o[cap] = { luc: g.gio, gv: g.ten }; }
          return { gui: o };
        });
      }
      const ma = Object.keys(g.hs), qua = [], ve = [];
      for (let i = 0; i < ma.length; i += 80) {
        (await kho.bang('qua_hs?select=ma,nhan,ve_dung,gui&ma=in.(' + ma.slice(i, i + 80).map(x => '"' + x + '"').join(',') + ')')).forEach(r => {
          const h = g.hs[r.ma];
          Object.keys(r.nhan || {}).forEach(k => { if (hienVat[k]) qua.push({ ma: r.ma, hoTen: h.hoTen, lop: h.lop, cap: Number(k), ten: hienVat[k].ten, tien: hienVat[k].tien || 0, luc: r.nhan[k], gui: (r.gui[k] && r.gui[k].luc) || '', gv: (r.gui[k] && r.gui[k].gv) || '' }); });
          (r.ve_dung || []).forEach(v => ve.push({ ma: r.ma, hoTen: h.hoTen, lop: v.lop, buoi: v.buoi, luc: v.luc }));
        });
      }
      qua.sort((x, y) => (!!x.gui - !!y.gui) || (x.luc < y.luc ? 1 : -1));
      ve.sort((x, y) => (x.luc < y.luc ? 1 : -1));
      return { qua, ve, tatCa: g.tatCa };
    }
  };
}
