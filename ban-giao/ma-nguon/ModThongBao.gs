/** Mô-đun thông báo đẩy (Web Push).
    - ThongBaoDK: mỗi máy đã bật 🔔 (Nguoi = mã HS hoặc 'GV:<tên>').
    - ThongBaoCho: hàng chờ. Máy chủ (Edge Function / GitHub Actions) lấy các tin đến hạn bằng tbLayCanGui_(),
      mã hoá + gửi (day.mjs), rồi báo lại bằng tbBaoKetQua_().
    - Giờ yên lặng (mặc định 22h–6h): tin phát sinh lúc đó dồn lại gửi lúc TB_GIO_SANG (mặc định 7h).
    - Nhắc tối (mặc định 20h, chạy trong capNhatMoiGio_): chuỗi ngày sắp đứt, đề cô giao sắp hết hạn, việc chưa làm của giáo viên. */

var TB_DK = 'ThongBaoDK', TB_CHO = 'ThongBaoCho';
var TB_HEAD = {
  ThongBaoDK: ['Nguoi', 'Endpoint', 'P256dh', 'Auth', 'ThietBi', 'TaoLuc', 'LanCuoi'],
  ThongBaoCho: ['Id', 'Nguoi', 'TieuDe', 'NoiDung', 'Url', 'Loai', 'Tag', 'TaoLuc', 'GuiSau', 'TrangThai']
};

function tbTab_(ten) {
  var ss = SpreadsheetApp.getActive(), sh = ss.getSheetByName(ten);
  if (!sh) {
    sh = ss.insertSheet(ten);
    sh.getRange(1, 1, 1, TB_HEAD[ten].length).setValues([TB_HEAD[ten]]);
    try { sh.setFrozenRows(1); } catch (e) { }
  }
  return sh;
}
function tbDoc_(ten) {
  var sh = SpreadsheetApp.getActive().getSheetByName(ten);
  if (!sh || sh.getLastRow() < 2) return [];
  return sh.getRange(2, 1, sh.getLastRow() - 1, TB_HEAD[ten].length).getValues();
}
function tbCH_() {
  var c = docCauHinh_(), so = function (k, md) { var v = Number(c[k]); return c[k] === '' || c[k] == null || !isFinite(v) ? md : v; };
  return { bat: String(c.TB_BAT == null ? 'TRUE' : c.TB_BAT).toUpperCase() !== 'FALSE', nhac: so('TB_GIO_NHAC', 20), yenTu: so('TB_YEN_TU', 22), yenDen: so('TB_YEN_DEN', 6), sang: so('TB_GIO_SANG', 7) };
}

/** Giờ gửi: trong giờ yên lặng thì dời tới TB_GIO_SANG. Hàm thuần: gio = 'yyyy-MM-dd HH:mm:ss'. */
function tbGioGui_(gio, ch) {
  var h = Number(gio.slice(11, 13)), ngay = gio.slice(0, 10);
  var yen = ch.yenTu > ch.yenDen ? (h >= ch.yenTu || h < ch.yenDen) : (h >= ch.yenTu && h < ch.yenDen);
  if (!yen) return gio;
  var p = function (n) { return (n < 10 ? '0' : '') + n; };
  if (h >= ch.yenTu && ch.yenTu > ch.yenDen) ngay = nvNgayCong_(ngay, 1);
  return ngay + ' ' + p(ch.sang) + ':00:00';
}

/** Đưa tin vào hàng chờ cho những người ĐÃ bật thông báo. ds: mã HS / 'GV:<tên>'. tin: {tieuDe, noiDung, url, loai, tag}. → số người. */
function tbThem_(ds, tin) {
  if (typeof htThem_ === 'function') htThem_(ds, tin);   /* hộp thông báo trong app (ModHopThu.gs), kể cả người chưa bật đẩy */
  try {
    var ch = tbCH_();
    if (!ch.bat) return 0;
    var co = {};
    tbDoc_(TB_DK).forEach(function (r) { if (r[0] && r[1]) co[String(r[0])] = 1; });
    var nguoi = (ds || []).map(String).filter(function (x, i, a) { return x && co[x] && a.indexOf(x) === i; });
    if (!nguoi.length) return 0;
    var gio = gioNay_(), sau = tbGioGui_(gio, ch), sh = tbTab_(TB_CHO);
    var rows = nguoi.map(function (n) {
      return ['T' + Utilities.getUuid().replace(/-/g, '').slice(0, 12), n, String(tin.tieuDe || '').slice(0, 80), String(tin.noiDung || '').slice(0, 220),
        String(tin.url || './'), String(tin.loai || ''), String(tin.tag || ''), gio, sau, 'cho'];
    });
    sh.getRange(sh.getLastRow() + 1, 1, rows.length, TB_HEAD.ThongBaoCho.length).setNumberFormat('@').setValues(rows);
    var p = PropertiesService.getScriptProperties(), cu = p.getProperty('TB_CO');
    if (!cu || sau < cu) p.setProperty('TB_CO', sau);   /* mốc tin sớm nhất đang chờ: máy chủ chỉ mở hàng chờ khi đã tới mốc */
    return nguoi.length;
  } catch (e) { return 0; }
}

/** Máy chủ gọi: các tin đến hạn kèm địa chỉ máy nhận. → [{id, endpoint, p256dh, auth, tin:{tieuDe, noiDung, url, tag}}] */
function tbLayCanGui_() {
  var p = PropertiesService.getScriptProperties(), moc = p.getProperty('TB_CO'), gio = gioNay_();
  if (!moc || moc > gio) return [];
  var dk = {};
  tbDoc_(TB_DK).forEach(function (r) { if (r[0] && r[1]) (dk[String(r[0])] = dk[String(r[0])] || []).push(r); });
  var out = [], conSom = '';
  tbDoc_(TB_CHO).forEach(function (r) {
    if (String(r[9]) !== 'cho') return;
    if (String(r[8]) > gio) { if (!conSom || String(r[8]) < conSom) conSom = String(r[8]); return; }
    (dk[String(r[1])] || []).forEach(function (d) {
      out.push({ id: String(r[0]), endpoint: String(d[1]), p256dh: String(d[2]), auth: String(d[3]),
        tin: { tieuDe: String(r[2]), noiDung: String(r[3]), url: String(r[4]) || './', tag: String(r[6] || r[5] || '') } });
    });
  });
  if (conSom) p.setProperty('TB_CO', conSom); else p.deleteProperty('TB_CO');
  /* đánh dấu đã lấy ngay (tránh 2 máy chủ cùng gửi 1 tin) */
  var ids = {};
  out.forEach(function (x) { ids[x.id] = 1; });
  var sh = SpreadsheetApp.getActive().getSheetByName(TB_CHO);
  if (sh && out.length) {
    var v = sh.getRange(2, 1, sh.getLastRow() - 1, TB_HEAD.ThongBaoCho.length).getValues();
    v.forEach(function (r, i) { if (ids[String(r[0])] && String(r[9]) === 'cho') sh.getRange(i + 2, 10).setValue('gui'); });
  }
  return out;
}

/** Máy chủ báo lại: kq = [{endpoint, ok, hetHan}]. Xoá máy đã huỷ đăng ký (410/404); dọn tin cũ quá 7 ngày. */
function tbBaoKetQua_(kq) {
  var het = {};
  (kq || []).forEach(function (x) { if (x && x.hetHan) het[String(x.endpoint)] = 1; });
  var sh = SpreadsheetApp.getActive().getSheetByName(TB_DK);
  if (sh && Object.keys(het).length) {
    var v = tbDoc_(TB_DK);
    for (var i = v.length - 1; i >= 0; i--) if (het[String(v[i][1])]) sh.deleteRow(i + 2);
  }
  var shC = SpreadsheetApp.getActive().getSheetByName(TB_CHO);
  if (shC) {
    var c = tbDoc_(TB_CHO), han = nvNgayCong_(homNay_(), -7);
    for (var j = c.length - 1; j >= 0; j--) if (String(c[j][9]) !== 'cho' && String(c[j][7]).slice(0, 10) < han) shC.deleteRow(j + 2);
  }
  return { xoaMay: Object.keys(het).length };
}

/* ---------- Đăng ký / huỷ trên từng máy ---------- */

function tbLuuDk_(nguoi, sub, thietBi) {
  sub = sub || {};
  var ep = String(sub.endpoint || ''), k = sub.keys || {};
  if (!/^https:\/\/[^\s]{10,900}$/.test(ep) || !k.p256dh || !k.auth) throw new Error('Đăng ký thông báo không hợp lệ.');
  var sh = tbTab_(TB_DK), v = tbDoc_(TB_DK), gio = gioNay_();
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    for (var i = v.length - 1; i >= 0; i--) if (String(v[i][1]) === ep) sh.deleteRow(i + 2);   /* 1 máy chỉ thuộc 1 người: người đăng nhập sau cùng */
    sh.getRange(sh.getLastRow() + 1, 1, 1, TB_HEAD.ThongBaoDK.length).setNumberFormat('@')
      .setValues([[nguoi, ep, String(k.p256dh).slice(0, 200), String(k.auth).slice(0, 100), String(thietBi || '').slice(0, 120), gio, gio]]);
  } finally { lock.releaseLock(); }
  return { ok: true };
}
function tbXoaDk_(nguoi, endpoint) {
  var sh = SpreadsheetApp.getActive().getSheetByName(TB_DK);
  if (!sh) return { ok: true };
  var v = tbDoc_(TB_DK), ep = String(endpoint || '');
  for (var i = v.length - 1; i >= 0; i--) if (String(v[i][1]) === ep && String(v[i][0]) === nguoi) sh.deleteRow(i + 2);
  return { ok: true };
}
function tbCoDk_(nguoi, endpoint) {
  return tbDoc_(TB_DK).some(function (r) { return String(r[0]) === nguoi && String(r[1]) === String(endpoint || ''); });
}

/** Học sinh bật / tắt 🔔 trên máy đang dùng. */
function modTbDangKy(token, sub, thietBi) { var hs = auth_(token); return tbLuuDk_(hs.ma, sub, thietBi); }
function modTbHuy(token, endpoint) { var hs = auth_(token); return tbXoaDk_(hs.ma, endpoint); }
function modTbKiem(token, endpoint) { var hs = auth_(token); return { co: tbCoDk_(hs.ma, endpoint) }; }
/** Giáo viên bật / tắt 🔔. */
function gvTbDangKy(token, sub, thietBi) { var a = gvAuth_(token); return tbLuuDk_('GV:' + a.ten, sub, thietBi); }
function gvTbHuy(token, endpoint) { var a = gvAuth_(token); return tbXoaDk_('GV:' + a.ten, endpoint); }
/** Gửi thử tới chính mình (nút trong tab Hướng dẫn). */
function modTbThu(token) { var hs = auth_(token); return { so: tbThem_([hs.ma], { tieuDe: '🔔 Thông báo đã bật', noiDung: 'Em sẽ nhận tin khi cô giao đề, khi được cộng điểm và lời nhắc giữ chuỗi.', loai: 'thu', tag: 'thu' }) }; }
function gvTbThu(token) { var a = gvAuth_(token); return { so: tbThem_(['GV:' + a.ten], { tieuDe: '🔔 Thông báo đã bật', noiDung: 'Thầy cô sẽ nhận lời nhắc việc buổi tối và tin học sinh nộp đề.', loai: 'thu', tag: 'thu' }) }; }

/* ---------- Sự kiện ---------- */

function tbNgayChu_(n) {
  var t = ['CN', 'Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7'], d = new Date(n + 'T00:00:00Z');
  return isNaN(d) ? n : t[d.getUTCDay()] + ' ' + n.slice(8, 10) + '/' + n.slice(5, 7);
}

/** Thầy cô cộng / trừ điểm (tay hoặc chat Zoom). ds: [{ma, diem}]; lyDo: chữ ngắn; ngay: ngày buổi học. */
function tbDiemLop_(ds, lyDo, ngay, zoom) {
  var theo = {};
  (ds || []).forEach(function (x) { if (x && x.ma && x.diem) theo[x.ma] = (theo[x.ma] || 0) + Number(x.diem); });
  Object.keys(theo).forEach(function (ma) {
    var d = theo[ma], buoi = ngay ? ' (buổi ' + tbNgayChu_(ngay) + ')' : '';
    tbThem_([ma], d > 0
      ? { tieuDe: '⭐ Em được cộng ' + d + ' điểm', noiDung: (zoom ? 'Cộng điểm trên chat Zoom' : 'Lý do: ' + lyDo) + buoi + '. Giỏi lắm!', loai: 'diem', tag: 'diem' }
      : { tieuDe: '📝 Em bị trừ ' + Math.abs(d) + ' điểm', noiDung: (zoom ? 'Trên chat Zoom' : 'Lý do: ' + lyDo) + buoi + '. Buổi sau cố gắng hơn nhé!', loai: 'diem', tag: 'diem' });
  });
}

/** Cô vừa giao đề: báo các em trong lớp. */
function tbDeMoi_(lops, tenDe, soCau, han, phut) {
  var ma = [];
  docBang_(TAB.HS).forEach(function (r) {
    if (/nghỉ|gộp/i.test(String(r[5]))) return;
    var cac = (String(r[2]) + ',' + String(r[7] || '')).split(/\s*,\s*/);
    if (lops.some(function (l) { return cac.some(function (c) { return c && ddLopBang_(c, l); }); })) ma.push(String(r[0]));
  });
  return tbThem_(ma, { tieuDe: '📌 Cô vừa giao đề mới', noiDung: tenDe + ' · ' + soCau + ' câu' + (phut ? ' · ' + phut + ' phút' : '') + (han ? ' · hạn ' + han.slice(8, 10) + '/' + han.slice(5, 7) : '') + '. Vào mục Luyện để làm nhé!', loai: 'de', tag: 'de' });
}

/** Học sinh nộp đề cô giao: báo thầy cô đã giao. */
function tbNopDe_(g, hs, soDung, soCau, roi) {
  if (!g || !g.giaoVien) return 0;
  var tu = roi && roi.tuNop;
  return tbThem_(['GV:' + g.giaoVien], tu
    ? { tieuDe: '🚪 ' + hs.hoTen + ' bị tự nộp bài', noiDung: g.ten + ': rời bài ' + roi.lan + ' lần (quá số cho phép), ' + soDung + '/' + soCau + ' câu đúng.', loai: 'nop', tag: 'nop' }
    : { tieuDe: '📤 ' + hs.hoTen + ' đã nộp bài', noiDung: g.ten + ': ' + soDung + '/' + soCau + ' câu đúng' + (roi && roi.lan ? ' · rời bài ' + roi.lan + ' lần' : '') + '.', loai: 'nop', tag: 'nop' });
}

/** Lớp đạt / sắp đạt thử thách tháng (mỗi mốc báo 1 lần). */
function tbThuThach_(lop, thang, ten, tienDo, mucTieu, gop) {
  if (!mucTieu) return;
  var p = PropertiesService.getScriptProperties(), moc = tienDo >= mucTieu ? 'dat' : tienDo >= 0.8 * mucTieu ? 'gan' : '';
  if (!moc) return;
  var k = 'TB_TT_' + thang + '_' + ddKhoaLop_(lop), cu = p.getProperty(k) || '';
  if (cu === 'dat' || cu === moc) return;
  p.setProperty(k, moc);
  var ma = ddHsLop_(lop).map(function (h) { return h.ma; });
  if (moc === 'gan') tbThem_(ma, { tieuDe: '🏆 Lớp sắp đạt thử thách tháng!', noiDung: 'Lớp ' + lop + ' đã được ' + Math.round(tienDo / mucTieu * 100) + '% mục tiêu. Cùng luyện thêm vài đề nữa nhé!', loai: 'tt', tag: 'tt' });
  else {
    var co = {}; (gop || []).forEach(function (m) { co[m] = 1; });
    tbThem_(ma.filter(function (m) { return co[m]; }), { tieuDe: '🎉 Lớp đã đạt thử thách tháng!', noiDung: ten + ': em có góp câu đúng nên được thưởng EXP. Cảm ơn em!', loai: 'tt', tag: 'tt' });
    tbThem_(ma.filter(function (m) { return !co[m]; }), { tieuDe: '🎉 Lớp đã đạt thử thách tháng!', noiDung: ten + ': lần sau em cùng luyện đề để được thưởng nhé!', loai: 'tt', tag: 'tt' });
  }
}

/* ---------- Nhắc tối (capNhatMoiGio_ gọi mỗi giờ) ---------- */

function tbTheoGio_(gio) {
  var ch = tbCH_();
  if (!ch.bat || gio !== ch.nhac) return;
  var p = PropertiesService.getScriptProperties(), hn = homNay_();
  if (p.getProperty('TB_NHAC_NGAY') === hn) return;
  p.setProperty('TB_NHAC_NGAY', hn);
  var co = {};
  tbDoc_(TB_DK).forEach(function (r) { if (r[0]) co[String(r[0])] = 1; });
  if (!Object.keys(co).length) return;
  try { tbNhacChuoi_(co, hn); } catch (e) { }
  try { tbNhacHanDe_(co, hn); } catch (e) { }
  try { tbNhacGv_(co); } catch (e) { }
}

/** Em có chuỗi ≥ 2 ngày, hôm qua có luyện mà hôm nay chưa: nhắc giữ chuỗi. */
function tbNhacChuoi_(co, hn) {
  var hq = nvNgayCong_(hn, -1);
  docBang_(TAB.EXP).forEach(function (r) {
    var ma = String(r[0]), n = Number(r[8]) || 0, cuoi = String(r[9] || '').slice(0, 10);
    if (!co[ma] || n < 2 || cuoi !== hq) return;
    tbThem_([ma], { tieuDe: '🔥 Chuỗi ' + n + ' ngày sắp đứt!', noiDung: 'Hôm nay em chưa luyện đề. Làm 1 đề ngắn trước khi ngủ để giữ chuỗi nhé!', loai: 'chuoi', tag: 'chuoi' });
  });
}

/** Đề cô giao hết hạn ngày mai mà em chưa làm lần nào. */
function tbNhacHanDe_(co, hn) {
  var mai = nvNgayCong_(hn, 1), luot = docBang_(TAB.LUOT);
  kdDocGiao_().filter(function (g) { return g.bat && g.han === mai; }).forEach(function (g) {
    var daLam = {};
    kdLuotCuaGiao_(luot, g.ma).forEach(function (l) { daLam[String(l[1])] = 1; });
    docBang_(TAB.HS).forEach(function (r) {
      var ma = String(r[0]);
      if (!co[ma] || daLam[ma] || /nghỉ|gộp/i.test(String(r[5]))) return;
      if (!kdHsTrongGiao_({ ma: ma, lop: String(r[2]), lops: String(r[7] || r[2]).split(/\s*,\s*/) }, g)) return;
      tbThem_([ma], { tieuDe: '⏰ Mai hết hạn đề cô giao', noiDung: g.ten + ': em chưa làm. Vào mục Luyện để làm trước hạn nhé!', loai: 'han', tag: 'han' });
    });
  });
}

/** Giáo viên: tóm tắt việc chưa làm (giống ô nhắc việc ở tab Lớp). */
function tbNhacGv_(co) {
  ddDoc_('GiaoVien').forEach(function (r) {
    var ten = String(r[0]);
    if (!ten || !co['GV:' + ten] || !ddGvHoatDong_(r)) return;
    var a; try { var l = ddLopGv_(r[1]); a = { ten: ten, lop: l.lop, tatCa: l.tatCa }; } catch (e) { return; }
    var nv; try { nv = nvNhacCuaGv_(a); } catch (e) { return; }
    var zoom = nv.viec.filter(function (v) { return v.loai === 'zoom'; }).length, btvn = nv.viec.filter(function (v) { return v.loai === 'btvn'; }).length;
    var phan = [];
    if (zoom) phan.push(zoom + ' buổi chưa nhập chat Zoom');
    if (btvn) phan.push(btvn + ' buổi chưa tích BTVN');
    if (nv.kt.length) phan.push(nv.kt.length + ' lớp chưa có bài kiểm tra tháng này');
    if (!phan.length) return;
    tbThem_(['GV:' + ten], { tieuDe: '📝 Việc còn lại hôm nay', noiDung: phan.join(' · ') + '. Mở tab Lớp để xem chi tiết.', loai: 'nhac', tag: 'nhac' });
  });
}

/** Sau mỗi lượt nộp: báo thầy cô (nếu là đề cô giao) và xét mốc thử thách tháng của lớp em. */
function tbSauNop_(hs, de, soDung, roi) {
  var m = /\[(GD\d+)\]\s*$/.exec(String(de.chuong || ''));
  if (m) {
    var g = kdDocGiao_().filter(function (x) { return x.ma === m[1]; })[0];
    if (g) tbNopDe_(g, hs, soDung, de.cau.length, roi);
  }
  if (soDung > 0 && !/^TN\d/.test(hs.ma)) tbTtLop_(hs.lop);
}

/** Tiến độ thử thách tháng của 1 lớp → báo khi qua mốc 80% / 100%. */
function tbTtLop_(lop) {
  var thang = homNay_().slice(0, 7), t = modTtChonThuThach_(thang, lop);
  if (!t) return;
  var siSo = docBang_(TAB.HS).filter(function (r) { return String(r[2]) === lop && !/nghỉ|gộp/i.test(String(r[5])); }).length || 1;
  var muc = t.lop === '*' ? Math.max(10, Math.round(t.mucTieu * siSo)) : t.mucTieu;
  var td = modTtTienDo_(thang, lop);
  tbThuThach_(lop, thang, t.ten, td.tong, muc, Object.keys(td.m).filter(function (k) { return td.m[k] > 0; }));
}
