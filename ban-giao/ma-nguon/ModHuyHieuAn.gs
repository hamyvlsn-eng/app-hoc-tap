/** Mô-đun B: huy hiệu ẩn (bí mật). Chỉ tính từ lượt luyện đề, không ghi Sheet. */

var HHA_DS = [
  { ma: 'CU_DEM', ten: 'Cú đêm' },
  { ma: 'GA_GAY', ten: 'Gà gáy sớm' },
  { ma: 'BA_LIEN_10', ten: 'Ba liền mười' },
  { ma: 'NGAY_2011', ten: 'Ngày tri ân' },
  { ma: 'TRO_LAI', ten: 'Trở lại rồi đây' },
  { ma: 'NGHIN_CAU', ten: 'Nghìn câu đúng' },
  { ma: 'CAY_NAM_DE', ten: 'Năm đề một ngày' },
  { ma: 'DUNG_DAY', ten: 'Ngã đâu đứng đó' },
  { ma: 'BACH_PHAT', ten: 'Bách phát bách trúng' },
  { ma: 'TAP_TRUNG', ten: 'Tập trung tuyệt đối' },
  { ma: 'CANH_TAY_VANG', ten: 'Cánh tay vàng' },
  { ma: 'NAM_MOI', ten: 'Khởi đầu năm mới' },
  { ma: 'NOP_SOM', ten: 'Nộp sớm' },
  { ma: 'TRUYEN_LUA', ten: 'Người truyền lửa' }
];

function hhaGio_(t) { return Number(String(t).slice(11, 13)) || 0; }

/** Ngày yyyy-MM-dd → số ngày (UTC) để trừ nhau. */
function hhaSoNgay_(s) {
  return Math.round(Date.UTC(Number(s.slice(0, 4)), Number(s.slice(5, 7)) - 1, Number(s.slice(8, 10))) / 86400000);
}

/** Hàm thuần: nhận mảng lượt {thoiGian, soCau, soDung, de, roiLan} (+ điểm lớp [{thoiGian, diem, nguon}]), trả về [{ma, ten, ngay}] đã đạt. */
function modTinhHuyHieuAn_(luot, diemLop, them) {
  them = them || {};
  var ls = (luot || []).filter(function (l) { return l && l.thoiGian; })
    .sort(function (a, b) { return a.thoiGian < b.thoiGian ? -1 : a.thoiGian > b.thoiGian ? 1 : 0; });
  var ten = {};
  HHA_DS.forEach(function (h) { ten[h.ma] = h.ten; });
  var dat = {};
  function cho(ma, l) { if (!dat[ma]) dat[ma] = String(l.thoiGian).slice(0, 10); }
  var tongDung = 0, demNgay = {}, lien10 = 0, i;
  for (i = 0; i < ls.length; i++) {
    var l = ls[i], g = hhaGio_(l.thoiGian), ng = String(l.thoiGian).slice(0, 10);
    if (g >= 22 || g < 5) cho('CU_DEM', l);
    if (g === 5) cho('GA_GAY', l);
    if (ng.slice(5) === '11-20') cho('NGAY_2011', l);
    if (ng.slice(5) === '01-01') cho('NAM_MOI', l);
    var tron = l.soCau >= 10 && l.soDung >= l.soCau;
    lien10 = tron ? lien10 + 1 : 0;
    if (lien10 >= 3) cho('BA_LIEN_10', l);
    if (lien10 >= 5) cho('BACH_PHAT', l);
    /* đề cô giao: không rời bài lần nào, đúng từ 80% */
    if (/\[GD\d+\]\s*$/.test(String(l.de || '')) && !(Number(l.roiLan) > 0) && l.soCau > 0 && l.soDung / l.soCau >= 0.8) cho('TAP_TRUNG', l);
    /* nộp đề cô giao trước hạn ít nhất 2 ngày */
    var gd = /\[(GD\d+)\]\s*$/.exec(String(l.de || '')), han = gd && them.hanGiao ? them.hanGiao[gd[1]] : '';
    if (han && hhaSoNgay_(han) - hhaSoNgay_(ng) >= 2) cho('NOP_SOM', l);
    tongDung += l.soDung || 0;
    if (tongDung >= 1000) cho('NGHIN_CAU', l);
    demNgay[ng] = (demNgay[ng] || 0) + 1;
    if (demNgay[ng] >= 5) cho('CAY_NAM_DE', l);
    if (i > 0) {
      var p = ls[i - 1], np = String(p.thoiGian).slice(0, 10);
      if (hhaSoNgay_(ng) - hhaSoNgay_(np) >= 8) cho('TRO_LAI', l);
      if (p.soCau > 0 && p.soDung / p.soCau <= 0.4 && l.soCau > 0 && l.soDung / l.soCau >= 0.8) cho('DUNG_DAY', l);
    }
  }
  /* Cánh tay vàng: thầy cô cộng điểm lớp (bằng tay hoặc chat Zoom, không tính điểm tự động) từ 10 lần trong 1 tháng */
  var theoThang = {};
  (diemLop || []).slice().sort(function (a, b) { return a.thoiGian < b.thoiGian ? -1 : 1; }).forEach(function (r) {
    if (!(Number(r.diem) > 0) || (r.nguon !== 'tay' && r.nguon !== 'zoom')) return;
    var th = String(r.thoiGian).slice(0, 7);
    theoThang[th] = (theoThang[th] || 0) + 1;
    if (theoThang[th] >= 10) cho('CANH_TAY_VANG', r);
  });
  /* Người truyền lửa: cổ vũ bạn 10 lần (ngayCoVu: ngày của từng lần cổ vũ) */
  var cv = (them.ngayCoVu || []).slice().sort();
  if (cv.length >= 10) cho('TRUYEN_LUA', { thoiGian: cv[9] });
  return HHA_DS.filter(function (h) { return dat[h.ma]; })
    .map(function (h) { return { ma: h.ma, ten: ten[h.ma], ngay: dat[h.ma] }; });
}

/** Lượt được xét huy hiệu: bỏ lượt bị app tự nộp vì rời bài quá số lần, và lượt không đúng câu nào. Hàm thuần. */
function hhaLuotHopLe_(luot) {
  return (luot || []).filter(function (l) { return l && !l.tuNopRoi && Number(l.soDung) > 0; });
}

/** Gắn vào d.mod.HuyHieuAn. */
function modDuLieuHuyHieuAn_(hs, d) {
  var dl = [];
  try { dl = ddDongDiem_().filter(function (r) { return r.ma === hs.ma; }); } catch (e) { }
  var them = { hanGiao: {}, ngayCoVu: [] };
  try { kdDocGiao_().forEach(function (g) { if (g.han) them.hanGiao[g.ma] = g.han; }); } catch (e) { }
  try { modTtDoc_(CV_TAB, CV_HEAD.length).forEach(function (r) { if (String(r[0]) === hs.ma && r[2]) them.ngayCoVu.push(String(r[2])); }); } catch (e) { }
  var dem = {}; try { dem = hhDemDat_(); } catch (e) { }
  return { ds: modTinhHuyHieuAn_(hhaLuotHopLe_(luotCuaHs_(hs.ma)), dl, them), tong: HHA_DS.length, deo: hhDeoCua_(hs.ma), dem: dem };
}

/* ---------- Huy hiệu đeo ở avatar: em chọn 1 huy hiệu đã đạt (thường hoặc bí mật), cả lớp thấy ở bảng xếp hạng ----------
   ScriptProperty HH_DEO = { maHS: maHuyHieu } */
function hhDeoDoc_() { try { return JSON.parse(PropertiesService.getScriptProperties().getProperty('HH_DEO') || '{}') || {}; } catch (e) { return {}; } }
function hhDeoCua_(ma) { return hhDeoDoc_()[String(ma)] || ''; }
function modHhDeo(token, maHH) {
  var hs = auth_(token);
  maHH = String(maHH || '').trim().toUpperCase().slice(0, 30);
  if (maHH) {
    var exp = expCuaHs_(hs.ma), tongDung = luotCuaHs_(hs.ma).reduce(function (s, l) { return s + l.soDung; }, 0);
    var co = tinhHuyHieu_(hocTapCuaHs_(hs.ma), { chuoi: exp.chuoi, cap: exp.cap }, tongDung).some(function (h) { return h.dat && h.ma === maHH; });
    if (!co) try { co = modDuLieuHuyHieuAn_(hs, {}).ds.some(function (h) { return h.ma === maHH; }); } catch (e) { }
    if (!co) throw new Error('Em chưa đạt huy hiệu này.');
  }
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var m = hhDeoDoc_();
    if (maHH) m[hs.ma] = maHH; else delete m[hs.ma];
    PropertiesService.getScriptProperties().setProperty('HH_DEO', JSON.stringify(m));
  } finally { lock.releaseLock(); }
  return { deo: maHH };
}

/* ---------- Đếm số em trong trung tâm đã đạt từng huy hiệu (thường + bí mật), không tính tài khoản TN. Lưu đệm 30 phút. ---------- */
function hhDemDat_() {
  var cache = CacheService.getScriptCache(), c = cache.get('hh_dem');
  if (c) return JSON.parse(c);
  var dem = {}, hsDs = hsConHoc_().filter(function (h) { return !/^TN\d/.test(h.ma); });
  var ht = {}, lu = {}, ex = {}, dl = {}, han = {}, cv = {};
  docBang_(TAB.HOCTAP).forEach(function (r) { if (r[0]) (ht[r[0]] = ht[r[0]] || []).push({ lop: r[1], thang: r[2], tomTat: JSON.parse(r[4] || '{}'), chiTiet: {} }); });
  docBang_(TAB.LUOT).forEach(function (r) {
    if (!r[1]) return;
    var roi = null; try { roi = r[9] ? JSON.parse(String(r[9])) : null; } catch (e) { }
    (lu[String(r[1])] = lu[String(r[1])] || []).push({ thoiGian: String(r[2]), de: r[3], soCau: Number(r[4]), soDung: Number(r[5]), tuNopRoi: !!(roi && roi.tuNop), roiLan: roi ? Number(roi.lan) || 0 : 0 });
  });
  docBang_(TAB.EXP).forEach(function (r) { ex[String(r[0])] = { chuoi: Number(r[8]) || 0, cap: Number(r[6]) || 0 }; });
  try { ddDongDiem_().forEach(function (r) { (dl[r.ma] = dl[r.ma] || []).push(r); }); } catch (e) { }
  try { kdDocGiao_().forEach(function (g) { if (g.han) han[g.ma] = g.han; }); } catch (e) { }
  try { modTtDoc_(CV_TAB, CV_HEAD.length).forEach(function (r) { if (r[2]) (cv[String(r[0])] = cv[String(r[0])] || []).push(String(r[2])); }); } catch (e) { }
  function cong(m) { dem[m] = (dem[m] || 0) + 1; }
  hsDs.forEach(function (h) {
    var l = lu[h.ma] || [], td = l.reduce(function (s, x) { return s + (x.soDung || 0); }, 0);
    try { tinhHuyHieu_(ht[h.ma] || [], ex[h.ma] || { chuoi: 0, cap: 0 }, td).forEach(function (b) { if (b.dat) cong(b.ma); }); } catch (e) { }
    try { modTinhHuyHieuAn_(hhaLuotHopLe_(l), dl[h.ma] || [], { hanGiao: han, ngayCoVu: cv[h.ma] || [] }).forEach(function (b) { cong(b.ma); }); } catch (e) { }
  });
  dem._tong = hsDs.length;
  try { cache.put('hh_dem', JSON.stringify(dem), 1800); } catch (e) { }
  return dem;
}
