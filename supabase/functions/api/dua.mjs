/* Đua xe cả lớp – phần chạy trực tiếp. Bảng riêng dua_phong / dua_hs / dua_tl: mỗi em chỉ sửa dòng của mình nên
   cả lớp bấm cùng giây không đè nhau. Trình duyệt hỏi lại mỗi 1–3 giây; phần này không đọc dữ liệu app (nhanh, nhẹ).
   Hàm gọi từ app:
   - Giáo viên (vé đăng nhập GV): gvDuaChuong [token, lớp] · gvDuaCu [token, lớp] · gvDuaMo [token, lớp, {chuong,phut,vach,thu,cong}] · gvDuaKetThuc [token, id]
   - Giáo viên (khoá phòng): gvDuaXem / gvDuaLenh [id, khoá, lệnh: batdau|tam|tiep|huy]
   - Học sinh: modDuaCo [token] · modDuaVao [token, id] → vé · modDuaXem [id, mã, vé] · modDuaTraLoi [id, mã, vé, stt, trả lời]
   - Học sinh ảo (chỉ phòng thử): modDuaAoVao [id, khoá GV, số thứ tự] */

export const HAM_DUA = /^(gvDua(Chuong|Cu|Mo|KetThuc|Xem|Lenh)|modDua(Co|Vao|Xem|TraLoi|AoVao|Ruong)|modThanh(Mo|Diem)|gvThanh(Thu|Bang)|modDuongDiem|gvDuongBang|gvDuongBoQua|gvDuongKho|gvDuongChoLai|modDuongBang)$/;
const DUA_PHAT = 3000, DUA_TOI_THIEU = 700, DUA_COT = 'id,lop,gv,khoa_gv,trang_thai,chuong,phut,vach,het,con_lai,thu,cong,luu,tao_luc,muon,hien_da,ds,moi_ra,kieu';
/* rương vàng: [loại, giá trị, tỉ trọng] */
const RUONG = [['them', 10, 22], ['them', 20, 22], ['them', 30, 16], ['them', 50, 8], ['nhan2', 0, 5], ['mat', 25, 9], ['lay', 25, 10], ['doi', 0, 4], ['trong', 0, 4]];
function boc() { let r = Math.random() * RUONG.reduce((t, x) => t + x[2], 0); return RUONG.find(x => (r -= x[2]) < 0) || RUONG[0]; }

export function taoDua({ kho, may }) {
  const eq = v => 'eq.' + encodeURIComponent(v);
  const doc = duong => kho.bang(duong);
  const them = (bang, hang, tuy) => kho.bang(bang + (tuy || ''), { method: 'POST', headers: { Prefer: 'return=minimal' + (tuy ? ',resolution=ignore-duplicates' : '') }, body: hang });
  const sua = (duong, o) => kho.bang(duong, { method: 'PATCH', headers: { Prefer: 'return=representation' }, body: o });
  const ngauNhien = n => Array.from(crypto.getRandomValues(new Uint8Array(n)), b => 'abcdefghjkmnpqrstuvwxyz23456789'[b % 31]).join('');

  /* đệm ngắn để 30 máy hỏi cùng lúc chỉ đọc cơ sở dữ liệu 1–2 lần mỗi giây */
  const demPhong = new Map(), demCau = new Map(), demHs = new Map(), demVe = new Map();
  async function nho(m, k, ms, lay) {
    const c = m.get(k);
    if (c && Date.now() - c.luc < ms) return c.v;
    const v = lay(); m.set(k, { luc: Date.now(), v });
    if (m.size > 500) m.delete(m.keys().next().value);
    try { return await v; } catch (e) { m.delete(k); throw e; }
  }
  const quen = id => { demPhong.delete(id); demHs.delete(id); };
  const phong = (id, moi) => { if (moi) demPhong.delete(id); return nho(demPhong, String(id), 700, async () => (await doc('dua_phong?select=' + DUA_COT + '&id=' + eq(id)))[0] || null); };
  const cauCua = id => nho(demCau, id, 3600e3, async () => ((await doc('dua_phong?select=cau&id=' + eq(id)))[0] || { cau: [] }).cau);
  const dsHs = id => nho(demHs, id, 600, () => doc('dua_hs?select=ma,ten,linh_vat,ao,so,dung,tien,xong,toi,vang&phong=' + eq(id)));
  const motHs = async (id, ma) => (await doc('dua_hs?select=*&phong=' + eq(id) + '&ma=' + eq(ma)))[0] || null;

  async function canPhong(id, moi) { const p = await phong(String(id || ''), moi); if (!p) throw new Error('Phòng đua đã đóng.'); return p; }
  async function canGv(id, khoa) { const p = await canPhong(id, true); if (p.khoa_gv !== String(khoa || '')) throw new Error('Không phải phòng của thầy cô.'); return p; }

  const conLai = p => p.trang_thai === 'chay' ? Math.max(0, Number(p.het) - Date.now()) : Number(p.con_lai) || 0;
  const daChay = p => p.phut * 60000 - conLai(p);
  const tt = p => p.trang_thai === 'chay' && conLai(p) <= 0 ? 'hetgio' : p.trang_thai;

  /* hạng: về đích trước đứng trên; chưa về thì ai đi xa hơn, cùng nấc thì ai tới trước */
  function xep(ds, kieu) {
    return ds.slice().sort((a, b) => {
      if (kieu === 'ruong') return (b.vang - a.vang) || (b.dung - a.dung) || String(a.ma).localeCompare(String(b.ma));
      const xa = a.xong == null ? Infinity : Number(a.xong), xb = b.xong == null ? Infinity : Number(b.xong);
      if (xa !== xb) return xa < xb ? -1 : 1;
      return (b.tien - a.tien) || (Number(a.toi) - Number(b.toi)) || String(a.ma).localeCompare(String(b.ma));
    });
  }
  async function cang(p) {
    return { id: p.id, lop: p.lop, chuong: p.chuong, phut: p.phut, vach: p.vach, thu: p.thu, cong: p.cong, luu: p.luu, tt: tt(p), conLai: conLai(p), kieu: p.kieu,
      hs: xep(await dsHs(p.id), p.kieu).map(h => ({ ma: h.ma, vang: h.vang, ten: h.ten, lv: h.linh_vat, tien: h.tien, so: h.so, dung: h.dung, xong: h.xong == null ? null : Number(h.xong) })) };
  }

  /* màn giáo viên có thêm: ai trong lớp chưa vào, câu nào đang sai nhiều (học sinh không nhận 2 mục này) */
  const demSai = new Map();
  async function cauSai(p) {
    const tl = [];
    for (let tu = 0; ; tu += 1000) { const r = await doc('dua_tl?select=ma_cau,diem&phong=' + eq(p.id) + '&order=ma.asc,stt.asc&limit=1000&offset=' + tu); tl.push(...r); if (r.length < 1000) break; }
    if (!tl.length) return [];
    const dem = {};
    tl.forEach(t => { const x = dem[t.ma_cau] || (dem[t.ma_cau] = { sai: 0, tong: 0 }); x.tong++; if (t.diem < 1) x.sai++; });
    const ds = await cauCua(p.id);
    return Object.keys(dem).filter(k => dem[k].sai).sort((a, b) => (dem[b].sai - dem[a].sai) || (dem[b].sai / dem[b].tong - dem[a].sai / dem[a].tong)).slice(0, 5).map(k => {
      const c = ds.find(x => x.MaCau === k) || {};
      let dapAn = String(c.DapAn || '');
      if (c.Loai === 'TN') try { const o = JSON.parse(c.LuaChon)['ABCD'.indexOf(dapAn)]; if (o != null) dapAn += '. ' + o; } catch (e) { }
      return { de: c.De || k, dapAn, sai: dem[k].sai, tong: dem[k].tong };
    });
  }
  async function cangGv(p) {
    const o = await cang(p), co = new Set(o.hs.map(h => h.ma));
    o.muon = p.muon;
    o.vang = (p.ds || []).filter(x => !co.has(x.ma)).map(x => x.ten);
    o.siSo = (p.ds || []).length;
    o.sai = p.trang_thai === 'cho' ? [] : await nho(demSai, p.id + p.trang_thai, p.trang_thai === 'xong' ? 500 : 3000, () => cauSai(p));
    return o;
  }

  /* thứ tự câu riêng từng em (ngồi cạnh nhau không trùng câu), hết vòng thì xáo lại */
  function chiSo(hat, n, so) {
    let h = 2166136261;
    const s = hat + '|' + Math.floor(so / n);
    for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619) >>> 0;
    const a = Array.from({ length: n }, (_, i) => i);
    for (let i = n - 1; i > 0; i--) { h = (Math.imul(h, 1664525) + 1013904223) >>> 0; const j = Math.floor(h / 4294967296 * (i + 1)); const t = a[i]; a[i] = a[j]; a[j] = t; }
    return a[so % n];
  }
  /* game một người đã xếp sẵn thứ tự (cứ 5 câu ngắn 1 câu tính dài) nên đi lần lượt; phòng cả lớp thì xáo riêng từng em */
  const viTri = (p, id, ma, n, so) => p.kieu === 'thanh' ? so % n : chiSo(id + ma, n, so);
  async function cauDang(p, h) {
    if (tt(p) !== 'chay' || h.xong != null || h.ruong >= 0) return null;
    const ds = await cauCua(p.id), c = ds[viTri(p, p.id, h.ma, ds.length, h.so)];
    let lc = []; try { lc = c.LuaChon ? JSON.parse(c.LuaChon) : []; } catch (e) { }
    return { stt: h.so, loai: c.Loai, de: c.De, luaChon: c.Loai === 'TN' ? lc : [], anh: c.Anh ? String(c.Anh).split(';') : [], cho: Math.max(0, Number(h.khoa_den) - Date.now()) };
  }
  async function choHs(p, h) { return { phong: await cang(p), toi: { ma: h.ma, tien: h.tien, chuoi: h.chuoi, dung: h.dung, so: h.so, xong: h.xong, vang: h.vang, ruong: h.ruong >= 0 ? h.ruong : null }, cau: await cauDang(p, h) }; }

  async function veHs(id, ma, ve) {
    const k = id + '|' + ma;
    if (demVe.get(k) !== String(ve)) {
      const h = await motHs(id, ma);
      if (!h) throw new Error(MOI_RA);   /* dòng của em đã bị xoá khỏi phòng */
      if (h.ve !== String(ve)) throw new Error('Em vào lại phòng nhé.');
      demVe.set(k, h.ve);
      if (demVe.size > 500) demVe.delete(demVe.keys().next().value);
    }
  }

  /* kiểm vé đăng nhập bằng dữ liệu app – chỉ làm khi vào phòng, nhớ 10 phút */
  const demToken = new Map();
  let demCo = null;
  const hsTuToken = token => nho(demToken, String(token || ''), 10 * 60e3, async () => (await may.chay(G => G.duaHs_(token))).kq);

  const MOI_RA = 'Thầy cô đã mời em ra khỏi phòng này.';
  async function vaoPhong(id, h) {
    const cu = await motHs(id, h.ma);
    if (cu) return cu.ve;
    const ve = ngauNhien(16);
    await them('dua_hs', [{ phong: id, ma: h.ma, ve, ten: h.ten, linh_vat: h.linhVat || '', ao: !!h.ao }], '?on_conflict=phong,ma');
    demHs.delete(id);
    return (await motHs(id, h.ma)).ve;
  }

  const demKhoa = new Map();
  async function traLoi(id, ma, ve, stt, tl) {
    await veHs(id, ma, ve);
    let p = await canPhong(id);
    if (tt(p) !== 'chay') p = await canPhong(id, true);
    const h = await motHs(id, ma), nay = Date.now();
    if (!h) throw new Error(MOI_RA);
    if (p.kieu === 'thanh' && String(ma).indexOf('GV') !== 0) {   /* đang chơi mà tới giờ học: không nhận câu trả lời nữa */
      let k = demKhoa.get(ma);
      if (!k || nay - k.luc > 30000) { k = { luc: nay, cau: (await may.chay(G => G.gameKhoaHs_(ma))).kq.cau }; demKhoa.set(ma, k); }
      if (k.cau) throw new Error(k.cau);
    }
    if (tt(p) !== 'chay' || h.xong != null || h.ruong >= 0 || h.so !== Number(stt)) return choHs(p, h);
    /* "Khó quá, bỏ qua" (game một người): bấm lúc nào cũng được, không tính đúng, chỉ chờ 1 giây */
    const bo = tl === '_BOQUA' && p.kieu === 'thanh' && String(ma).indexOf('GV') === 0;
    if (nay < Number(h.khoa_den) || (!bo && !h.ao && h.moc && nay - Number(h.moc) < DUA_TOI_THIEU)) return Object.assign(await choHs(p, h), { nhanh: true });
    const ds = await cauCua(id), c = ds[viTri(p, id, ma, ds.length, h.so)];
    tl = String(tl == null ? '' : tl).slice(0, 100);
    const diem = bo ? 0 : h.ao && p.thu ? (Math.random() < 0.7 ? 1 : 0) : may.G.chamCau_(c, tl);
    const dung = diem >= 1, chuoi = dung ? h.chuoi + 1 : 0, tang = dung && chuoi % 3 === 0;   /* đúng 3 câu liền: tăng tốc thêm 1 nấc */
    const tien = Math.min(p.vach, h.tien + (dung ? (tang ? 2 : 1) : 0)), chay = daChay(p);
    const moi = { so: h.so + 1, dung: h.dung + (dung ? 1 : 0), chuoi, tien, moc: dung ? nay : nay + (bo ? 1000 : DUA_PHAT), khoa_den: dung ? 0 : nay + (bo ? 1000 : DUA_PHAT) };
    if (dung) moi.toi = chay;
    if (p.kieu === 'ruong') { moi.tien = 0; if (dung) moi.ruong = h.so; }   /* đúng thì được mở 1 rương trước khi sang câu sau */
    else if (p.kieu === 'thanh') moi.tien = 0;
    else if (tien >= p.vach) moi.xong = chay;
    /* chỉ ghi nếu chưa ai ghi câu này (bấm 2 lần / mạng gửi lại) */
    const ghi = await sua('dua_hs?phong=' + eq(id) + '&ma=' + eq(ma) + '&so=eq.' + h.so, moi);
    if (!ghi || !ghi.length) return choHs(p, await motHs(id, ma));
    await them('dua_tl', [{ phong: id, ma, stt: h.so, ma_cau: c.MaCau, tra_loi: tl, diem, ms: h.moc ? Math.max(0, Math.min(3600e3, nay - Number(h.moc))) : 5000 }], '?on_conflict=phong,ma,stt');
    if (p.kieu === 'thanh' && p.gv) {   /* giữ lâu dài để xem tỷ lệ bỏ qua (phòng một người bị xoá khi mở ván mới) */
      try { await them('tc_tra_loi', [{ lop: p.gv, ma, ma_cau: String(c.MaCau), kq: bo ? 'boqua' : dung ? 'dung' : 'sai', ms: h.moc ? Math.max(0, Math.min(3600e3, Math.round(nay - Number(h.moc)))) : 0 }]); } catch (e) { }
    }
    demHs.delete(id);
    return Object.assign(await choHs(p, ghi[0]), { ketQua: { dung, tang, boQua: bo, dapAn: bo || dung || p.hien_da === false ? '' : c.DapAn, maCau: String(c.MaCau) } });
  }

  /* đổi vàng của 1 bạn mà không đè lên lần đổi khác đang chạy cùng lúc; trả [cũ, mới] */
  async function doiVang(id, ma, tinh) {
    for (let lan = 0; lan < 6; lan++) {
      const h = await motHs(id, ma);
      if (!h) return [0, 0];
      const moi = Math.max(0, Math.round(tinh(h.vang)));
      const ghi = await sua('dua_hs?phong=' + eq(id) + '&ma=' + eq(ma) + '&vang=eq.' + h.vang, { vang: moi });
      if (ghi && ghi.length) return [h.vang, moi];
    }
    return [0, 0];
  }
  async function moRuong(id, ma, ve, stt) {
    await veHs(id, ma, ve);
    const p = await canPhong(id, true);
    if (p.kieu !== 'ruong' || tt(p) !== 'chay' || !(Number(stt) >= 0)) return choHs(p, await motHs(id, ma));
    const nhan = await sua('dua_hs?phong=' + eq(id) + '&ma=' + eq(ma) + '&ruong=eq.' + Math.floor(Number(stt)), { ruong: -1, moc: Date.now() });   /* mỗi rương mở 1 lần */
    if (!nhan || !nhan.length) return choHs(p, await motHs(id, ma));
    let [loai, gt] = boc(), ban = null, so = 0;
    const khac = (await doc('dua_hs?select=ma,ten,vang&phong=' + eq(id))).filter(x => x.ma !== ma && x.vang > 0);
    if ((loai === 'lay' || loai === 'doi') && !khac.length) { loai = 'them'; gt = 20; }
    if ((loai === 'mat' || loai === 'nhan2') && !nhan[0].vang) { loai = 'them'; gt = 20; }
    if (loai === 'lay' || loai === 'doi') ban = khac[Math.floor(Math.random() * khac.length)];
    if (loai === 'them') { await doiVang(id, ma, v => v + gt); so = gt; }
    else if (loai === 'nhan2') { const [cu, moi] = await doiVang(id, ma, v => v * 2); so = moi - cu; }
    else if (loai === 'mat') { const [cu, moi] = await doiVang(id, ma, v => v - Math.ceil(v * gt / 100)); so = cu - moi; }
    else if (loai === 'lay') { const [cu, moi] = await doiVang(id, ban.ma, v => v - Math.ceil(v * gt / 100)); so = cu - moi; await doiVang(id, ma, v => v + so); }
    else if (loai === 'doi') {
      const [cuaBan] = await doiVang(id, ban.ma, () => (ban.cuaToi = nhan[0].vang));
      await doiVang(id, ma, () => cuaBan); so = cuaBan - nhan[0].vang;
    }
    demHs.delete(id);
    return Object.assign(await choHs(p, await motHs(id, ma)), { ruongKq: { loai, so, ban: ban ? ban.ten : '' } });
  }

  /* Thủ thành: phòng riêng một người (lop = '~' + mã) để chấm câu bằng đường nhanh như Đua xe; không lưu điểm */
  /* mã cố định cho mỗi giáo viên + lớp, để ván chơi thử cũng nhớ câu đã gặp */
  const bam = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619) >>> 0; return h.toString(36); };
  /* câu giáo viên bấm "Khó quá" khi chơi thử: cất chung trong tc_tra_loi (lớp đặc biệt '!kho'), game một người không ra nữa */
  const khoaKho = 'tc_tra_loi?lop=' + eq('!kho');
  const cauKho = async () => new Set((await doc(khoaKho + '&select=ma_cau')).map(r => String(r.ma_cau)));
  async function moThanh(de, ma, ten, lopHs) {
    const an = await cauKho();
    if (an.size) { const con = de.cau.filter(c => !an.has(String(c.MaCau))); if (con.length >= 5) de = Object.assign({}, de, { cau: con }); }
    /* game một người: bỏ câu trả lời ngắn (gõ đáp số) vì các em hay bấm bừa; chỉ giữ lại nếu phần còn lại quá ít */
    const chon = de.cau.filter(c => c.Loai !== 'TLN');
    if (chon.length >= 5) de = Object.assign({}, de, { cau: chon });
    const lop = '~' + ma, id = ngauNhien(10), khoa = ngauNhien(20);
    /* nhớ câu đã gặp: ván cũ giữ danh sách (cột ds) + các câu em vừa trả lời; ưu tiên câu chưa gặp, gần hết kho thì quay lại từ đầu */
    let daGap = [];
    const cu = (await doc('dua_phong?select=id,ds,cau&lop=' + eq(lop)))[0];
    if (cu) {
      const h = await motHs(cu.id, ma), ds = cu.cau || [], da = new Set(cu.ds || []);
      for (let i = 0; h && i < Math.min(h.so, ds.length); i++) da.add(ds[i % ds.length].MaCau);
      daGap = [...da];
    }
    /* game cần phản xạ: chủ yếu câu ngắn (đề + đáp án ≤ 150 chữ, không hình), cứ 5 câu ngắn thì 1 câu tính toán dài (cô chốt 29/12) */
    const dai = c => String(c.De || '').length + String([].concat(c.LuaChon || '').join('')).length + (c.Anh && String(c.Anh).length ? 200 : 0);
    const tinh = c => dai(c) > 150 && /\d/.test(String(c.De)) && /\d/.test(String(c.LuaChon || c.DapAn));
    let ngan = de.cau.filter(c => dai(c) <= 150), lau = de.cau.filter(tinh);
    if (ngan.length < 40) ngan = de.cau.slice().sort((x, y) => dai(x) - dai(y)).slice(0, 40);
    lau = lau.filter(c => !ngan.includes(c));
    /* mỗi nhóm: câu chưa gặp trước; còn quá ít thì quay lại từ đầu nhóm đó */
    const da = new Set(daGap), lay = (nhom, it) => {
      const moi = nhom.filter(c => !da.has(c.MaCau));
      if (moi.length >= Math.min(it, nhom.length)) return moi;
      nhom.forEach(c => da.delete(c.MaCau));
      return nhom;
    };
    const A = lay(ngan, 40), B = lay(lau, 5), xep = [];
    for (let i = 0, j = 0; i < A.length && xep.length < 200; i++) {
      xep.push(A[i]);
      if (i % 5 === 4 && B.length) xep.push(B[j++ % B.length]);
    }
    daGap = [...da];
    de = Object.assign({}, de, { cau: xep });
    await kho.bang('dua_phong?lop=' + eq(lop), { method: 'DELETE' });   /* ván cũ của chính người này */
    await them('dua_phong', [{ id, lop, gv: lopHs || '', khoa_gv: khoa, kieu: 'thanh', trang_thai: 'chay', chuong: de.nhan, phut: 30, vach: 30, het: Date.now() + 30 * 60000, con_lai: null, cong: false, luu: true, hien_da: true, ds: daGap, cau: de.cau }]);
    const ve = await vaoPhong(id, { ma, ten });
    const p = await canPhong(id, true);
    return Object.assign(await choHs(p, await motHs(id, ma)), { ma, ve });
  }

  const bangThanh = async lop => (await doc('tt_diem?select=ten,xp,ha' + (String(lop).indexOf('duong:') === 0 ? ',dot,giay,thoat' : '') + '&lop=' + eq(lop) + '&order=xp.desc,ha.desc,luc.asc&limit=40'));
  /* Đường cung thủ: dùng chung bảng tt_diem, khoá lớp thêm tiền tố để tách bảng xếp hạng. Chưa đủ 3 câu đúng (15 điểm) thì chưa có mèo → 0 XP */
  async function ghiDuong(id, ma, ve, xp, ha, dot, thoat) {
    await veHs(id, ma, ve);
    const p = await canPhong(id, true), h = await motHs(id, ma);
    if (p.kieu !== 'thanh' || !p.gv || !h) return { bang: null };
    const giay = Math.max(0, (Date.now() - Date.parse(p.tao_luc)) / 1000);
    xp = Math.max(0, Math.min(Math.round(Number(xp) || 0), h.dung >= 3 ? Math.ceil(giay * 120) : 0));   /* bóng tách nhiều, chơi được ×2 nên trần rộng */
    ha = Math.max(0, Math.min(Math.round(Number(ha) || 0), Math.floor(xp / 10)));
    /* thông tin ván điểm cao nhất: tới đợt mấy, chơi bao lâu, thua hay tự thoát (bản cũ không gửi thì để trống) */
    const van = { dot: Number(dot) > 0 ? Math.min(100000, Math.round(Number(dot))) : null, giay: Math.round(giay), thoat: typeof thoat === 'boolean' ? thoat : null };
    const lop = 'duong:' + p.gv, duong = 'tt_diem?lop=' + eq(lop) + '&ma=' + eq(ma);
    const cu = (await doc(duong + '&select=xp'))[0];
    if (!cu) await them('tt_diem', [Object.assign({ lop, ma, ten: h.ten, xp, ha }, van)], '?on_conflict=lop,ma');
    else if (xp > cu.xp) await sua(duong, Object.assign({ xp, ha, ten: h.ten, luc: new Date().toISOString() }, van));
    return { bang: await bangThanh(lop), ten: h.ten };
  }
  /* XP do máy học sinh báo: chặn trên theo số câu đúng và thời gian chơi (lính bắn 15 giây 1 mũi) */
  async function ghiThanh(id, ma, ve, xp, ha) {
    await veHs(id, ma, ve);
    const p = await canPhong(id, true), h = await motHs(id, ma);
    if (p.kieu !== 'thanh' || !p.gv || !h) return { bang: null };   /* giáo viên chơi thử: không ghi */
    const giay = Math.max(0, (Date.now() - Date.parse(p.tao_luc)) / 1000);
    xp = Math.max(0, Math.min(Math.round(Number(xp) || 0), Math.ceil((h.dung + Math.max(0, h.dung - 10) + Math.max(0, h.dung - 20) + 3 * giay / 5) * 6)));
    ha = Math.max(0, Math.min(Math.round(Number(ha) || 0), Math.floor(xp / 10)));
    const duong = 'tt_diem?lop=' + eq(p.gv) + '&ma=' + eq(ma);
    const cu = (await doc(duong + '&select=xp'))[0];
    if (!cu) await them('tt_diem', [{ lop: p.gv, ma, ten: h.ten, xp, ha }], '?on_conflict=lop,ma');
    else if (xp > cu.xp) await sua(duong, { xp, ha, ten: h.ten, luc: new Date().toISOString() });
    return { bang: await bangThanh(p.gv), ten: h.ten };
  }

  async function ketThuc(token, id) {
    await may.chay(G => G.gvAuth_(token));
    let p = await canPhong(id, true);
    await may.chay(G => G.ddLopCuaGv_(G.gvAuth_(token), p.lop));
    if (p.trang_thai !== 'xong') {
      await sua('dua_phong?id=' + eq(id), { trang_thai: 'xong', con_lai: conLai(p), het: null });
      quen(id); p = await canPhong(id, true);
    }
    let luu = null;
    if (!p.thu) {
      const giu = await sua('dua_phong?id=' + eq(id) + '&luu=eq.false', { luu: true });   /* giành quyền lưu: bấm 2 lần không cộng 2 lần */
      if (giu && giu.length) {
        try {
          const hs = xep(await doc('dua_hs?select=ma,xong,tien,toi,vang,dung&phong=' + eq(id)), p.kieu), tl = [];
          for (let tu = 0; ; tu += 1000) { const r = await doc('dua_tl?select=ma,stt,ma_cau,tra_loi,diem,ms&phong=' + eq(id) + '&order=ma.asc,stt.asc&limit=1000&offset=' + tu); tl.push(...r); if (r.length < 1000) break; }
          const giay = Math.round(daChay(p) / 1000);
          const ds = hs.map((h, i) => ({ ma: h.ma, hang: i + 1, giay: h.xong == null ? giay : Math.round(Number(h.xong) / 1000), tl: tl.filter(x => x.ma === h.ma).map(x => [x.ma_cau, x.tra_loi, x.diem, x.ms]) }));
          luu = (await may.chay(G => G.duaLuu_(token, { id: p.id, lop: p.lop, chuong: p.chuong, cong: p.cong, kieu: p.kieu }, ds))).kq;
        } catch (e) { await sua('dua_phong?id=' + eq(id), { luu: false }); throw e; }
      }
      quen(id); p = await canPhong(id, true);
    }
    return Object.assign(await cangGv(p), { daLuu: luu });
  }

  return async function (fn, args) {
    const [a, b, c, d, e] = args;
    if (fn === 'gvDuaChuong') return (await may.chay(G => G.duaChuong_(a, b))).kq;
    if (fn === 'gvDuaCu') {
      const lop = (await may.chay(G => G.ddLopCuaGv_(G.gvAuth_(a), b))).kq;
      const p = (await doc('dua_phong?select=id,khoa_gv,trang_thai,thu,luu,tao_luc&lop=' + eq(lop) + '&kieu=' + eq(c === 'ruong' ? 'ruong' : 'dua') + '&order=tao_luc.desc&limit=1'))[0];
      const con = p && !p.thu && !p.luu && Date.now() - Date.parse(p.tao_luc) < 24 * 3600e3;
      return con ? { id: p.id, khoa: p.khoa_gv } : null;
    }
    if (fn === 'gvDuaMo') {
      const o = c || {};
      const de = (await may.chay(G => G.duaDe_(a, b, o.chuong))).kq;
      /* đóng phòng chờ cũ của lớp; xoá phòng thử cũ (chỉ có dữ liệu ảo) */
      await kho.bang('dua_phong?lop=' + eq(de.lop) + '&thu=eq.true', { method: 'DELETE' });
      await sua('dua_phong?lop=' + eq(de.lop) + '&trang_thai=eq.cho', { trang_thai: 'xong', luu: true });
      demPhong.clear();
      const phut = Math.min(15, Math.max(1, Math.round(Number(o.phut) || 5))), vach = Math.min(30, Math.max(5, Math.round(Number(o.vach) || 15)));
      const id = ngauNhien(8), khoa = ngauNhien(20);
      await them('dua_phong', [{ id, lop: de.lop, gv: de.gv, khoa_gv: khoa, kieu: o.kieu === 'ruong' ? 'ruong' : 'dua', chuong: de.nhan, phut, vach, con_lai: phut * 60000, thu: !!o.thu, cong: o.cong !== false, muon: o.muon !== false, hien_da: o.hienDa !== false, ds: o.thu ? [] : de.ds, cau: de.cau }]);
      demCo = null;
      return { id, khoa };
    }
    if (fn === 'gvDuaXem') return cangGv(await canGv(a, b));
    if (fn === 'gvDuaLenh') {
      const p = await canGv(a, b), nay = Date.now();
      if (c === 'batdau' || c === 'tiep') {
        if (p.trang_thai === (c === 'batdau' ? 'cho' : 'tam')) await sua('dua_phong?id=' + eq(a), { trang_thai: 'chay', het: nay + Number(p.con_lai), con_lai: null });
        if (c === 'batdau') await sua('dua_hs?phong=' + eq(a), { moc: nay });
      } else if (c === 'tam') {
        if (p.trang_thai === 'chay') await sua('dua_phong?id=' + eq(a), { trang_thai: 'tam', con_lai: conLai(p), het: null });
      } else if (c === 'moi') {
        if (p.trang_thai === 'cho' && d) {
          await sua('dua_phong?id=' + eq(a), { moi_ra: [...(p.moi_ra || []), String(d)] });
          await kho.bang('dua_hs?phong=' + eq(a) + '&ma=' + eq(d), { method: 'DELETE' });
          demVe.delete(a + '|' + d);
        }
      } else if (c === 'huy') {
        if (p.thu) await kho.bang('dua_phong?id=' + eq(a), { method: 'DELETE' });
        else await sua('dua_phong?id=' + eq(a), { trang_thai: 'xong', luu: true, het: null });
        quen(a); demCo = null;
        return { huy: true };
      }
      quen(a); demCo = null;
      return cangGv(await canPhong(a, true));
    }
    if (fn === 'gvDuaKetThuc') return ketThuc(a, b);
    if (fn === 'modDuaCo') {
      const h = await hsTuToken(a);
      if (!demCo || Date.now() - demCo.luc > 3000) demCo = { luc: Date.now(), v: doc('dua_phong?select=id,lop,trang_thai,chuong,tao_luc,kieu&thu=eq.false&trang_thai=neq.xong&order=tao_luc.desc&limit=20') };
      const ds = await demCo.v;
      const lops = h.lops.map(may.G.boDau_);
      const p = ds.find(x => lops.includes(may.G.boDau_(x.lop)) && Date.now() - Date.parse(x.tao_luc) < 3 * 3600e3);
      return p ? { id: p.id, lop: p.lop, chuong: p.chuong, tt: p.trang_thai, kieu: p.kieu } : null;
    }
    if (fn === 'modDuaVao') {
      const h = await hsTuToken(a), p = await canPhong(b, true);
      if (p.thu || p.trang_thai === 'xong' || !h.lops.some(l => may.G.boDau_(l) === may.G.boDau_(p.lop))) throw new Error('Phòng này không mở cho em.');
      if ((p.moi_ra || []).includes(h.ma)) throw new Error(MOI_RA);
      if (p.muon === false && p.trang_thai !== 'cho' && !(await motHs(p.id, h.ma))) throw new Error('Ván đã bắt đầu, em chờ ván sau nhé.');
      const ve = await vaoPhong(p.id, h);
      return Object.assign(await choHs(p, await motHs(p.id, h.ma)), { ma: h.ma, ve });
    }
    if (fn === 'modDuaAoVao') {
      const p = await canGv(a, b);
      if (!p.thu) throw new Error('Chỉ phòng thử tải mới có học sinh ảo.');
      await may.dongBo();   /* tốn thời gian như lúc kiểm tra đăng nhập của học sinh thật */
      const so = Math.max(1, Math.min(40, Number(c) || 1)), ma = 'AO' + String(so).padStart(2, '0');
      const ve = await vaoPhong(p.id, { ma, ten: 'Bạn ảo ' + so, ao: true });
      return { ma, ve };
    }
    if (fn === 'modDuaXem') {
      await veHs(a, b, c);
      const h = await motHs(a, b);
      if (!h) throw new Error(MOI_RA);
      return choHs(await canPhong(a), h);
    }
    if (fn === 'modDuaTraLoi') return traLoi(a, b, c, d, e);
    if (fn === 'modDuaRuong') return moRuong(a, b, c, d);
    if (fn === 'modThanhMo') {
      const h = await hsTuToken(a);
      const khoa = (await may.chay(G => G.gameKhoaNay_(h.lops))).kq;
      if (khoa.cau) throw new Error(khoa.cau);
      const de = (await may.chay(G => G.thanhDe_(a))).kq;
      return Object.assign(await moThanh(de, h.ma, h.ten, h.lops[0]), { khoaSau: khoa.sau });
    }
    if (fn === 'modThanhDiem') return ghiThanh(a, b, c, d, e);
    if (fn === 'gvThanhBang') return bangThanh((await may.chay(G => G.ddLopCuaGv_(G.gvAuth_(a), b))).kq);
    if (fn === 'modDuongDiem') return ghiDuong(a, b, c, d, e, ...args.slice(5, 7));
    if (fn === 'modDuongBang') { const h = await hsTuToken(a); return { bang: await bangThanh('duong:' + h.lops[0]), ten: h.ten, lop: h.lops[0] }; }
    if (fn === 'gvDuongBang') return bangThanh('duong:' + (await may.chay(G => G.ddLopCuaGv_(G.gvAuth_(a), b))).kq);
    if (fn === 'gvDuongBoQua') {   /* tỷ lệ trả lời sai, 10 câu sai nhiều nhất của lớp, các câu cô đã bỏ khỏi game */
      const de = (await may.chay(G => G.duaDe_(a, b, '', 5000))).kq, dong = [];
      for (let tu = 0; tu < 20000; tu += 1000) { const r = await doc('tc_tra_loi?select=ma_cau,kq&lop=' + eq(de.lop) + '&order=id.desc&limit=1000&offset=' + tu); dong.push(...r); if (r.length < 1000) break; }
      /* duaDe_ chỉ bốc câu trắc nghiệm nhanh; lấy đề của mọi câu đã ghi từ cả ngân hàng */
      const cau = new Map((await may.chay(G => G.nganHang_().map(x => [String(x.MaCau), String(x.De)]))).kq), dem = new Map();
      for (const r of dong) { if (r.kq === 'boqua') continue; const x = dem.get(r.ma_cau) || { sai: 0, tong: 0 }; x.tong++; if (r.kq === 'sai') x.sai++; dem.set(r.ma_cau, x); }
      const chu = m => String(cau.get(m) || m).slice(0, 300);
      const ds = [...dem].filter(([m, x]) => x.sai && cau.has(m)).sort((m, n) => n[1].sai - m[1].sai || n[1].sai / n[1].tong - m[1].sai / m[1].tong).slice(0, 10)
        .map(([m, x]) => ({ de: chu(m), sai: x.sai, tong: x.tong }));
      const tong = [...dem.values()].reduce((t, x) => t + x.tong, 0), sai = [...dem.values()].reduce((t, x) => t + x.sai, 0);
      return { tong, sai, ds, kho: [...await cauKho()].map(m => ({ ma: m, de: chu(m) })) };
    }
    if (fn === 'gvDuongKho') {   /* [token, phòng, mã, vé, stt]: chỉ trong ván chơi thử của giáo viên */
      await may.chay(G => G.gvAuth_(a));
      if (String(c).indexOf('GV') !== 0) throw new Error('Chỉ dùng được khi giáo viên chơi thử.');
      await veHs(b, c, d);
      const p = await canPhong(b, true), h = await motHs(b, c);
      if (p.kieu !== 'thanh' || !h || h.so !== Number(e)) return choHs(p, h);
      const ds = await cauCua(b), x = ds[viTri(p, b, c, ds.length, h.so)];
      if (!(await cauKho()).has(String(x.MaCau))) await them('tc_tra_loi', [{ lop: '!kho', ma: c, ma_cau: String(x.MaCau), kq: 'kho', ms: 0 }]);
      return traLoi(b, c, d, e, '_BOQUA');
    }
    if (fn === 'gvDuongChoLai') {   /* [token, mã câu] */
      await may.chay(G => G.gvAuth_(a));
      await kho.bang(khoaKho + '&ma_cau=' + eq(String(b)), { method: 'DELETE' });
      return true;
    }
    if (fn === 'gvThanhThu') {
      const de = (await may.chay(G => G.duaDe_(a, b, '', 5000))).kq;
      return moThanh(de, 'GV' + bam(de.gv + '|' + String(b || '')), 'Chơi thử');
    }
    return undefined;
  };
}
