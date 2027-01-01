/* Avatar & Vàng: ví vàng, cửa hàng, lưu bộ đang mặc. Bảng avatar_hs (mỗi em 1 dòng). Giá do máy chủ giữ.
   modAvXem [token] · modAvMua [token, mã món] · modAvLuu [token, {nen, ds, vt}] · modAvNhieu [token, [mã HS…]] */
export const HAM_AV = /^modAv(Xem|Mua|Luu|Nhieu)$/;
/* mã món: [loại, độ hiếm (t thường, h hiếm, w đồ tuần, k khoá: không bán, chỉ mở bằng thành tựu/quà), giá] */
export const AV_DO = {
  muLen: ['mu', 't', 60], luoiTrai: ['mu', 't', 70], noHong: ['mu', 't', 80], muCoi: ['mu', 't', 90], taiTho: ['mu', 'h', 350], muPhuThuy: ['mu', 'h', 450], vuongMien: ['mu', 'k', 0], muNoel: ['mu', 'w', 400],
  muCaoBoi: ['mu', 't', 120], muThamTu: ['mu', 't', 140], muHiepSi: ['mu', 'h', 500], trumCam: ['mu', 't', 160], trumDau: ['mu', 't', 160], trumHeo: ['mu', 'h', 350], trumEch: ['mu', 'h', 350], trumVoi: ['mu', 'h', 400], kinhLup: ['tay', 't', 90], mayAnh: ['tay', 't', 130], dayThung: ['tay', 't', 100], khienSao: ['tay', 'h', 300], noBuom: ['co', 't', 60], khanYem: ['co', 't', 80], khoacNgan: ['co', 't', 150],
  kinhTron: ['kinh', 't', 60], kinhRam: ['kinh', 't', 100], kinhTim: ['kinh', 'h', 300], kinhSao: ['kinh', 'w', 350],
  kinhBauDuc: ['kinh', 't', 90], kinhTrang: ['kinh', 't', 120], kinhLucGiac: ['kinh', 't', 130], kinhTronTim: ['kinh', 't', 130], kinhPhiCong: ['kinh', 't', 140], kinhVuong: ['kinh', 't', 150],
  kinhMeoHong: ['kinh', 'h', 320], kinhMeoBao: ['kinh', 'h', 320], kinhTheThao: ['kinh', 'h', 450],
  bongBay: ['tay', 't', 60], butChi: ['tay', 't', 80], traSua: ['tay', 't', 120], kiemGo: ['tay', 't', 150], dua: ['tay', 'h', 400], longDen: ['tay', 'w', 300],
  canhBuom: ['canh', 'h', 500], canhThien: ['canh', 'h', 700], canhDoi: ['canh', 'h', 600], aoChoang: ['canh', 't', 150],
  lapLanh: ['hu', 't', 150], timBay: ['hu', 't', 180], notNhac: ['hu', 'k', 0], lua: ['hu', 'h', 900], phaoHoa: ['hu', 'w', 500],
  meoKinhLup: ['meo', 'h', 80], meoHoaHoc: ['meo', 'h', 100], meoBanDa: ['meo', 'h', 100], meoNamCham: ['meo', 'h', 100],   /* mở khoá mèo trong Biệt đội Mèo (không phải đồ mặc) */
  nTron: ['nen', 't', 0], nSan: ['nen', 'k', 0], nLop: ['nen', 't', 100], nBien: ['nen', 't', 120], nDem: ['nen', 'h', 350], nVuTru: ['nen', 'h', 600], nTet: ['nen', 'w', 400]
};
const AV_MAX = { mu: 1, kinh: 1, co: 1, canh: 1, hu: 2, tay: 6 };
const AV_TUAN = Object.keys(AV_DO).filter(i => AV_DO[i][1] === 'w');

/* đồ bán trong tuần chứa ngày d (thứ Hai → Chủ nhật): tới hết 10/1/2027 bán cả bộ năm mới, sau đó mỗi tuần 3 món xoay vòng */
export function avTuan(d) {
  const t = Math.floor((Date.parse(d + 'T00:00:00Z') / 864e5 + 3) / 7), het = new Date((t * 7 - 3 + 7) * 864e5).toISOString().slice(0, 10);
  if (d <= '2027-01-10') return { ds: AV_TUAN.slice(), het };
  return { ds: [0, 1, 2].map(i => AV_TUAN[(t * 3 + i) % AV_TUAN.length]), het };
}

/* bộ đồ gửi lên: chỉ nhận món em có, đúng số lượng mỗi loại, toạ độ trong khung */
export function avChuan(m, co) {
  m = m && typeof m === 'object' ? m : {};
  const la = i => typeof i === 'string' && Object.prototype.hasOwnProperty.call(AV_DO, i), cua = i => la(i) && (i === 'nTron' || co.includes(i)), dem = {}, ds = [];
  (Array.isArray(m.ds) ? m.ds : []).slice(0, 40).forEach(i => {
    if (ds.includes(i)) return;
    if (i === 'pet') return ds.push(i);
    if (!cua(i) || AV_DO[i][0] === 'nen') return;
    const l = AV_DO[i][0]; dem[l] = (dem[l] || 0) + 1;
    if (dem[l] <= AV_MAX[l]) ds.push(i);
  });
  if (!ds.includes('pet')) ds.unshift('pet');
  const vt = {}, so = (v, a, b) => Math.round(Math.max(a, Math.min(b, Number(v))) * 10) / 10;
  Object.keys(m.vt && typeof m.vt === 'object' ? m.vt : {}).filter(k => /^[a-z0-9_]{1,16}$/.test(k)).slice(-12).forEach(k => {
    const o = {}, v = m.vt[k];
    Object.keys(v && typeof v === 'object' ? v : {}).slice(0, 40).forEach(i => {
      const p = v[i];
      if (cua(i) && Array.isArray(p) && p.length === 5 && p.every(x => Number.isFinite(Number(x)))) o[i] = [so(p[0], 0, 100), so(p[1], 0, 100), so(p[2], 5, 120), so(p[3] % 360, -360, 360), Number(p[4]) < 0 ? -1 : 1];
    });
    if (Object.keys(o).length) vt[k] = o;
  });
  /* hình theo cấp em chọn: app tự chặn cấp chưa đạt lúc vẽ */
  const cap = x => { const o = {}; Object.entries(x && typeof x === 'object' ? x : {}).slice(0, 40).forEach(([k, v]) => { if (/^[a-z0-9_]{1,16}$/.test(k) && Number.isInteger(v) && v >= 0 && v <= 9) o[k] = v; }); return o; };
  const hinh = cap(m.hinh), hoi = cap(m.hoi);   /* hoi: cấp lúc hỏi em gần nhất */
  return { nen: cua(m.nen) && AV_DO[m.nen][0] === 'nen' ? m.nen : 'nTron', ds, vt, hinh, hoi };
}

export function taoAvatar({ kho, may }) {
  const eq = v => 'eq.' + encodeURIComponent(v);
  const dong = async ma => {
    const doc = async () => (await kho.bang('avatar_hs?select=*&ma=' + eq(ma)))[0];
    let r = await doc();
    if (!r) { await kho.bang('avatar_hs?on_conflict=ma', { method: 'POST', headers: { Prefer: 'return=minimal,resolution=ignore-duplicates' }, body: [{ ma }] }); r = await doc(); }
    return r;
  };
  const sua = (duong, o) => kho.bang(duong, { method: 'PATCH', headers: { Prefer: 'return=representation' }, body: o });
  /* game một người (Biệt đội Mèo, Thủ thành): mỗi câu đúng = 0,5 vàng so với luyện đề (cô My chốt 2/1/2027).
     Đếm từ nhật ký trả lời tc_tra_loi; câu dưới 2 giây không tính; làm tròn xuống theo từng ngày (giờ Việt Nam) */
  const GAME_TU = '2027-01-02', GAME_MOI_CAU = 0.5;
  const vangGame = async ma => {
    const dem = {}, o = {};
    try {
      for (let tu = 0; tu < 30000; tu += 1000) {
        const r = await kho.bang('tc_tra_loi?select=luc,ms&ma=' + eq(ma) + '&kq=' + eq('dung') + '&order=id.desc&limit=1000&offset=' + tu);
        let cu = false;
        r.forEach(x => { const d = new Date(new Date(x.luc).getTime() + 7 * 3600e3).toISOString().slice(0, 10); if (d < GAME_TU) cu = true; else if (Number(x.ms) >= 2000) dem[d] = (dem[d] || 0) + 1; });
        if (cu || r.length < 1000) break;
      }
    } catch (e) { }
    Object.keys(dem).forEach(d => { o[d] = Math.floor(dem[d] * GAME_MOI_CAU); });
    return o;
  };
  const hsCua = async token => {
    const them = await vangGame((await may.chay(G => G.avMa_(token))).kq);
    return (await may.chay(G => G.avHs_(token, them))).kq;
  };
  /* vé đăng nhập đã kiểm: nhớ 10 phút cho lưu bộ đồ + xem bạn bè (không đụng vàng) */
  const ve = new Map(), veGv = new Map();
  const maCua = async token => {
    const k = String(token || ''), c = ve.get(k);
    if (c && Date.now() - c.luc < 600e3) return c.ma;
    const ma = (await may.chay(G => G.avMa_(token))).kq;
    ve.set(k, { ma, luc: Date.now() }); if (ve.size > 800) ve.delete(ve.keys().next().value);
    return ma;
  };
  const gui = (h, r) => {
    const t = avTuan(h.homNay);
    return { vang: Math.max(0, h.tang + h.kiem - r.tieu), hom: h.hom, tran: h.tran, tang: h.tang, co: r.co, mac: r.mac, tuan: t.ds, hetTuan: t.het, homNay: h.homNay, gia: AV_DO };
  };
  return async function (fn, args) {
    const [token, a] = args;
    if (fn === 'modAvXem') { const h = await hsCua(token); return gui(h, await dong(h.ma)); }
    if (fn === 'modAvMua') {
      const id = String(a || ''), m = Object.prototype.hasOwnProperty.call(AV_DO, id) && AV_DO[id];
      if (m && m[1] === 'k') throw new Error('Món này không bán. Em đạt thành tựu để mở nhé.');
      if (!m || !m[2]) throw new Error('Không có món này.');
      const h = await hsCua(token);
      if (m[1] === 'w' && !avTuan(h.homNay).ds.includes(id)) throw new Error('Tuần này cửa hàng không bán món này.');
      for (let lan = 0; lan < 5; lan++) {
        const r = await dong(h.ma);
        if (r.co.includes(id)) return gui(h, r);                         /* bấm 2 lần: chỉ trừ vàng 1 lần */
        const con = h.tang + h.kiem - r.tieu;
        if (con < m[2]) throw new Error('Em còn thiếu ' + (m[2] - Math.max(0, con)) + ' vàng.');
        const ghi = await sua('avatar_hs?ma=' + eq(h.ma) + '&phien=eq.' + r.phien, { co: r.co.concat(id), tieu: r.tieu + m[2], phien: r.phien + 1 });
        if (ghi && ghi.length) return gui(h, ghi[0]);
      }
      throw new Error('Máy chủ đang bận, em bấm lại nhé.');
    }
    if (fn === 'modAvLuu') {
      const ma = await maCua(token), r = await dong(ma), mac = avChuan(a, r.co);
      await sua('avatar_hs?ma=' + eq(ma), { mac, luc: new Date().toISOString() });
      return { mac };
    }
    if (fn === 'modAvNhieu') {   /* giáo viên cũng xem được; vé giáo viên nhớ riêng, không dùng để mua / lưu */
      const k = String(token || '');
      if (k.startsWith('GV:')) { const c = veGv.get(k); if (!c || Date.now() - c > 600e3) { await may.chay(G => G.avXem_(token)); veGv.set(k, Date.now()); if (veGv.size > 100) veGv.delete(veGv.keys().next().value); } }
      else await maCua(token);
      const ds = (Array.isArray(a) ? a : []).map(String).filter(x => /^[A-Za-z0-9_-]{1,20}$/.test(x)).slice(0, 80), o = {};
      if (ds.length) (await kho.bang('avatar_hs?select=ma,mac&ma=in.(' + ds.map(x => '"' + x + '"').join(',') + ')')).forEach(r => { if (r.mac && r.mac.ds) o[r.ma] = r.mac; });
      return o;
    }
  };
}
