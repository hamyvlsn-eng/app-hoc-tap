/* ================= Linh vật đặc quyền (phần thưởng theo tháng) =================
   DQ_DS: mỗi đợt thưởng = 1 linh vật đang ẨN (LV_MOI an:true) mở riêng cho em đạt `moc` EXP trong tháng `thang`.
   - Tự chạy: mỗi lần đồng bộ (Code.gs, sau khi tính bảng Exp) ghi lại em có EXP tháng (cột thangNay) ≥ moc
     vào thuộc tính LV_DQ = { id: { MaHS: { exp, luc } } }. Đã đạt là giữ, EXP cao hơn thì cập nhật.
   - Từ ngày `trao` (giờ VN): em đã đạt được chọn linh vật đó (lvHopLe_ ở ModLinhVat.gs vẫn coi là ẩn với em khác).
   - Không tính tài khoản TNxxx. */
var DQ_DS = [
  { id: 'cts', lv: 'mmxoh594p', ten: 'Chú Thuật Sư', ic: '👹', thang: '2026-12', moc: 700, trao: '2027-01-01' }
];

function dqDoc_() { try { return JSON.parse(PropertiesService.getScriptProperties().getProperty('LV_DQ') || '{}') || {}; } catch (e) { return {}; } }
function dqGhi_(o) { PropertiesService.getScriptProperties().setProperty('LV_DQ', JSON.stringify(o)); }
function dqLuc_() { return Utilities.formatDate(new Date(), 'Asia/Ho_Chi_Minh', 'yyyy-MM-dd HH:mm'); }

/** Gọi sau khi tính bảng Exp. expRows: [ma, hoTen, lop, hocTap, luyen, tong, cap, thangNay, …]. */
function dqCapNhat_(expRows, homNay) {
  var thang = String(homNay).slice(0, 7), dq = null, doi = false;
  DQ_DS.forEach(function (q) {
    if (q.thang !== thang) return;
    dq = dq || dqDoc_();
    var ds = dq[q.id] = dq[q.id] || {};
    (expRows || []).forEach(function (r) {
      var ma = String(r[0] || ''), e = Math.round(Number(r[7]) || 0);
      if (!ma || /^TN\d/.test(ma) || e < q.moc) return;
      if (!ds[ma]) { ds[ma] = { exp: e, luc: dqLuc_() }; doi = true; }
      else if (e > ds[ma].exp) { ds[ma].exp = e; doi = true; }
    });
  });
  if (doi) dqGhi_(dq);
}

/** Em đã đạt đợt q chưa, đã tới ngày trao chưa. */
function dqCua_(ma, homNay) {
  var dq = dqDoc_(); homNay = homNay || homNay_();
  return DQ_DS.map(function (q) {
    var x = (dq[q.id] || {})[ma] || null;
    return { id: q.id, lv: q.lv, ten: q.ten, ic: q.ic, thang: q.thang, moc: q.moc, trao: q.trao, dat: !!x, exp: x ? x.exp : 0, mo: !!x && homNay >= q.trao };
  });
}
function dqDuocDung_(ma, lv) {
  return dqCua_(ma).some(function (q) { return q.lv === lv && q.mo; });
}

/** Gắn vào layDuLieu: d.mod.DacQuyen = { ds: [đợt…], lv: [linh vật đã mở cho em: { id, n, ic, st }] }. */
function modDuLieuDacQuyen_(hs, d) {
  var ds = dqCua_(hs.ma), mo = ds.filter(function (q) { return q.mo; }).map(function (q) { return q.lv; });
  var lv = mo.length ? lvMoiDoc_().filter(function (x) { return mo.indexOf(x.id) >= 0; }).map(function (x) { return { id: x.id, n: x.n, ic: x.ic, st: x.st }; }) : [];
  return { ds: ds, lv: lv };
}

/** Trang quản trị: danh sách tự cập nhật – em đã đạt + em gần đạt (≥ 60% mốc) trong tháng đang chạy. */
function qtDacQuyen_() {
  var dq = dqDoc_(), homNay = homNay_(), thang = homNay.slice(0, 7), hs = {};
  docBang_(TAB.HS).forEach(function (r) { hs[String(r[0])] = { ten: String(r[1] || ''), lop: String(r[2] || '') }; });
  var exp = {};
  docBang_(TAB.EXP).forEach(function (r) { exp[String(r[0])] = Math.round(Number(r[7]) || 0); });
  return DQ_DS.map(function (q) {
    var d = dq[q.id] || {}, dat = Object.keys(d).map(function (ma) {
      return { ma: ma, ten: (hs[ma] || {}).ten || ma, lop: (hs[ma] || {}).lop || '', exp: Math.max(d[ma].exp, q.thang === thang ? (exp[ma] || 0) : 0), luc: d[ma].luc };
    }).sort(function (a, b) { return b.exp - a.exp; });
    var gan = q.thang !== thang ? [] : Object.keys(exp).filter(function (ma) { return !d[ma] && !/^TN\d/.test(ma) && exp[ma] >= q.moc * 0.6 && hs[ma]; })
      .map(function (ma) { return { ma: ma, ten: hs[ma].ten, lop: hs[ma].lop, exp: exp[ma] }; }).sort(function (a, b) { return b.exp - a.exp; });
    return { id: q.id, ten: q.ten, ic: q.ic, lv: q.lv, thang: q.thang, moc: q.moc, trao: q.trao, dangChay: q.thang === thang, daTrao: homNay >= q.trao, dat: dat, gan: gan };
  });
}
