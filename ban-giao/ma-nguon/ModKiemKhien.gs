/** Kiếm & Khiên (tiền tố kk): mỗi ngày làm đủ KK_SO_DE đề (mặc định 2) được chọn 1 trong 2:
    - 🗡️ Kiếm: tấn công 1 bạn cùng lớp (đã từng vào app) → bạn đó −KK_EXP (20) EXP, em +đúng số đó (bạn có ít hơn 20 thì lấy hết phần bạn có).
    - 🛡️ Khiên: chặn 1 lần bị tấn công.
    - Mỗi em bị đánh TRÚNG tối đa KK_TOI_DA_BI lần/ngày (mặc định 1; 0 = không giới hạn).
    Kiếm / khiên chỉ dùng trong ngày nhận (hết ngày là mất). Bị tấn công (trúng hay chặn) đều được báo tên người tấn công.
    EXP tính vào EXP luyện đề + EXP tháng (cộng qua kkThuongTatCa_ lúc đồng bộ, cộng ngay bằng thdCongExp_ cho khớp số). */

var KK_TAB = 'KiemKhien';
var KK_HEAD = ['Ma', 'Loai', 'TuMa', 'DenMa', 'Lop', 'Ngay', 'Luc', 'KetQua', 'Exp', 'DaXem'];

function kkCH_() {
  var c = docCauHinh_(), so = function (k, md) { var v = Number(c[k]); return c[k] === '' || c[k] == null || !isFinite(v) ? md : v; };
  return { soDe: so('KK_SO_DE', 2), exp: so('KK_EXP', 20), soCauToiThieu: so('KK_SO_CAU_TOI_THIEU', 5), toiDaBi: so('KK_TOI_DA_BI', 1) };
}
function kkTab_() { return modTtTaoTab_(KK_TAB, KK_HEAD, null); }
function kkDoc_() {
  return modTtDoc_(KK_TAB, KK_HEAD.length).map(function (r, i) {
    var o = { dong: i + 2 };
    KK_HEAD.forEach(function (h, k) { o[h] = r[k] instanceof Date ? Utilities.formatDate(r[k], 'Asia/Ho_Chi_Minh', 'yyyy-MM-dd HH:mm:ss') : String(r[k] == null ? '' : r[k]); });
    return o;
  }).filter(function (o) { return o.Ma; });
}
function kkThem_(o) {
  var sh = SpreadsheetApp.getActive().getSheetByName(KK_TAB);
  sh.getRange(sh.getLastRow() + 1, 1, 1, KK_HEAD.length).setNumberFormat('@').setValues([KK_HEAD.map(function (h) { return o[h] == null ? '' : o[h]; })]);
}

/** Số đề hôm nay của em (lượt hợp lệ, ≥ soCauToiThieu câu). Hàm thuần: luot = dòng LuotLuyen. */
function kkSoDe_(luot, ma, ngay, toiThieu) {
  return luot.filter(function (r) {
    return String(r[1]) === ma && String(r[2]).slice(0, 10) === ngay && (Number(r[4]) || 0) >= toiThieu && luotHopLe_(r[5], r[9]);
  }).length;
}

/** Trạng thái kiếm / khiên của em trong ngày. Hàm thuần. */
function kkTrangThai_(ds, ma, ngay, soDe, can) {
  var dsNhan = ds.filter(function (o) { return o.Loai === 'nhan' && o.TuMa === ma && o.Ngay === ngay; }), nhan = dsNhan[0];
  var soKiem = dsNhan.filter(function (o) { return o.KetQua === 'kiem'; }).length;   /* thường 1; thầy cô có thể cấp thêm */
  var soDanh = ds.filter(function (o) { return o.Loai === 'tc' && o.TuMa === ma && o.Ngay === ngay; }).length, daDanh = soDanh > 0;
  var soChan = ds.filter(function (o) { return o.Loai === 'tc' && o.DenMa === ma && o.Ngay === ngay && o.KetQua === 'chan'; }).length, daChan = soChan > 0;
  var soKhien = dsNhan.filter(function (o) { return o.KetQua === 'khien'; }).length;
  var vat = nhan ? nhan.KetQua : '';
  return {
    soDe: soDe, can: can, moChon: !nhan && soDe >= can, vat: vat,
    kiem: soKiem > soDanh, soKiem: Math.max(0, soKiem - soDanh), daDanh: daDanh,
    khien: soKhien > soChan, daChan: daChan
  };
}

/** Những em đã bị đánh TRÚNG trong ngày đủ toiDa lần (0 = không giới hạn) → { ma: 1 }. Hàm thuần.
    Đòn bị Khiên chặn không tính (em không mất EXP). */
function kkDaBiDu_(ds, ngay, toiDa) {
  var dem = {}, out = {};
  if (!toiDa) return out;
  ds.forEach(function (o) { if (o.Loai === 'tc' && o.Ngay === ngay && o.KetQua === 'trung') dem[o.DenMa] = (dem[o.DenMa] || 0) + 1; });
  Object.keys(dem).forEach(function (m) { if (dem[m] >= toiDa) out[m] = 1; });
  return out;
}

/** Kết quả 1 đòn. Hàm thuần. → { kq: 'chan' | 'trung', exp } */
function kkDon_(ds, den, ngay, tongDen, ch) {
  var t = kkTrangThai_(ds, den, ngay, 0, 1);
  if (t.khien) return { kq: 'chan', exp: 0 };
  return { kq: 'trung', exp: Math.max(0, Math.min(ch.exp, Math.floor(Number(tongDen) || 0))) };
}

function kkTongExp_(ma) {
  var r = docBang_(TAB.EXP).filter(function (x) { return String(x[0]) === ma; })[0];
  return r ? Number(r[5]) || 0 : 0;
}
function kkLaThu_(ma) { return /^TN\d/.test(String(ma)); }

/** Bạn cùng lớp em được tấn công: đang học, đã từng vào app, không phải em. TN chỉ đánh TN, HS chỉ đánh HS. */
function kkDsBan_(hs) {
  var vao = hsDaVao_(), lops = hs.lops || [hs.lop], thu = kkLaThu_(hs.ma);
  return docBang_(TAB.HS).filter(function (r) {
    var ma = String(r[0]);
    if (!ma || ma === hs.ma || /nghỉ|gộp/i.test(String(r[5])) || kkLaThu_(ma) !== thu || !vao[ma]) return false;
    return cacLopCuaDong_(r).some(function (l) { return l && lops.indexOf(l) >= 0; });
  }).map(function (r) { return { ma: String(r[0]), ten: String(r[1]) }; })
    .sort(function (a, b) { return modTtTenNgan_(a.ten).localeCompare(modTtTenNgan_(b.ten), 'vi'); });
}

/* ---------- API học sinh ---------- */

/** Chọn vật phẩm hôm nay: 'kiem' | 'khien'. */
function modKkChon(token, vat) {
  var hs = auth_(token), ch = kkCH_();
  if (vat !== 'kiem' && vat !== 'khien') throw new Error('Vật phẩm không hợp lệ.');
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    kkTab_();
    var hn = homNay_(), t = kkTrangThai_(kkDoc_(), hs.ma, hn, kkSoDe_(docBang_(TAB.LUOT), hs.ma, hn, ch.soCauToiThieu), ch.soDe);
    if (t.vat) throw new Error('Hôm nay em đã nhận ' + (t.vat === 'kiem' ? 'Kiếm' : 'Khiên') + ' rồi.');
    if (!t.moChon) throw new Error('Em cần làm đủ ' + ch.soDe + ' đề hôm nay (đã làm ' + t.soDe + ').');
    kkThem_({ Ma: 'KK' + Utilities.getUuid().replace(/-/g, '').slice(0, 8).toUpperCase(), Loai: 'nhan', TuMa: hs.ma, Lop: hs.lop, Ngay: hn, Luc: gioNay_(), KetQua: vat });
    return { ok: true, vat: vat };
  } finally { lock.releaseLock(); }
}

/** Dùng kiếm tấn công bạn denMa. */
function modKkTanCong(token, denMa) {
  var hs = auth_(token), ch = kkCH_();
  denMa = String(denMa || '').trim().toUpperCase();
  if (!denMa || denMa === hs.ma) throw new Error('Em không thể tự tấn công mình.');
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    kkTab_();
    var hn = homNay_(), ds = kkDoc_(), t = kkTrangThai_(ds, hs.ma, hn, 0, 1);
    if (!t.kiem) throw new Error(t.daDanh ? 'Hôm nay em đã dùng Kiếm rồi.' : 'Em chưa có Kiếm hôm nay.');
    var ban = kkDsBan_(hs).filter(function (b) { return b.ma === denMa; })[0];
    if (!ban) throw new Error('Chỉ tấn công được bạn cùng lớp đã vào app.');
    if (kkDaBiDu_(ds, hn, ch.toiDaBi)[denMa]) throw new Error(modTtTenNgan_(ban.ten) + ' hôm nay đã bị tấn công rồi. Mỗi bạn chỉ bị tấn công ' + ch.toiDaBi + ' lần/ngày, em chọn bạn khác nhé!');
    var don = kkDon_(ds, denMa, hn, kkTongExp_(denMa), ch), toi = modTtTenNgan_(hs.hoTen), tenBan = modTtTenNgan_(ban.ten);
    kkThem_({ Ma: 'KK' + Utilities.getUuid().replace(/-/g, '').slice(0, 8).toUpperCase(), Loai: 'tc', TuMa: hs.ma, DenMa: denMa, Lop: hs.lop, Ngay: hn, Luc: gioNay_(), KetQua: don.kq, Exp: don.exp });
    if (don.exp) { thdCongExp_(denMa, -don.exp); thdCongExp_(hs.ma, don.exp); }
    try {
      tbThem_([denMa], don.kq === 'chan'
        ? { tieuDe: '🛡️ Khiên đã chặn đòn của ' + toi, noiDung: toi + ' vừa tấn công em nhưng Khiên đã đỡ được. Em không mất EXP nào!', loai: 'kk', tag: 'kk' }
        : { tieuDe: '🗡️ ' + toi + ' đã tấn công em!', noiDung: 'Em bị −' + don.exp + ' EXP. Làm đủ ' + ch.soDe + ' đề mỗi ngày để nhận Khiên tự vệ hoặc Kiếm phản công nhé!', loai: 'kk', tag: 'kk' });
    } catch (e) { }
    return { kq: don.kq, exp: don.exp, ten: tenBan };
  } finally { lock.releaseLock(); }
}

/** Em đã xem các lần bị tấn công. */
function modKkDaXem(token) {
  var hs = auth_(token);
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var sh = SpreadsheetApp.getActive().getSheetByName(KK_TAB); if (!sh) return { ok: true };
    var gio = gioNay_(), c = KK_HEAD.indexOf('DaXem') + 1;
    kkDoc_().forEach(function (o) { if (o.Loai === 'tc' && o.DenMa === hs.ma && !o.DaXem) sh.getRange(o.dong, c).setNumberFormat('@').setValue(gio); });
    return { ok: true };
  } finally { lock.releaseLock(); }
}

/** Danh sách bạn tấn công được (mở khi bấm Tấn công). */
function modKkDsBan(token) {
  var hs = auth_(token), du = kkDaBiDu_(kkDoc_(), homNay_(), kkCH_().toiDaBi);
  return kkDsBan_(hs).map(function (b) { return { ma: b.ma, ten: b.ten, daBi: !!du[b.ma] }; });
}

/** Gắn vào d.mod.KiemKhien. */
function modDuLieuKiemKhien_(hs, d) {
  var ch = kkCH_(), hn = homNay_(), ds = kkDoc_();
  var t = kkTrangThai_(ds, hs.ma, hn, kkSoDe_(docBang_(TAB.LUOT), hs.ma, hn, ch.soCauToiThieu), ch.soDe);
  var tenM = {}, ten = function (m) { return tenM[m] || (tenM[m] = thdTen_(m)); };
  var bi = ds.filter(function (o) { return o.Loai === 'tc' && o.DenMa === hs.ma; }).sort(function (a, b) { return a.Luc < b.Luc ? 1 : -1; });
  var danh = ds.filter(function (o) { return o.Loai === 'tc' && o.TuMa === hs.ma; }).sort(function (a, b) { return a.Luc < b.Luc ? 1 : -1; });
  t.exp = ch.exp;
  t.daBi = Object.keys(kkDaBiDu_(ds, hn, ch.toiDaBi)); t.toiDaBi = ch.toiDaBi;
  t.biMoi = bi.filter(function (o) { return !o.DaXem; }).map(function (o) { return { ten: ten(o.TuMa), kq: o.KetQua, exp: Number(o.Exp) || 0, luc: o.Luc.slice(0, 16) }; });
  t.lichSu = bi.slice(0, 6).map(function (o) { return { bi: true, ten: ten(o.TuMa), kq: o.KetQua, exp: Number(o.Exp) || 0, luc: o.Luc.slice(0, 16) }; })
    .concat(danh.slice(0, 6).map(function (o) { return { bi: false, ten: ten(o.DenMa), kq: o.KetQua, exp: Number(o.Exp) || 0, luc: o.Luc.slice(0, 16) }; }))
    .sort(function (a, b) { return a.luc < b.luc ? 1 : -1; }).slice(0, 8);
  return t;
}

/** EXP kiếm khiên cho bảng EXP (đồng bộ): { ma: { exp, thang } } (người bị đánh âm). */
function kkThuongTatCa_(homNay) {
  var out = {}, th = String(homNay).slice(0, 7);
  kkDoc_().forEach(function (o) {
    var v = Number(o.Exp) || 0; if (o.Loai !== 'tc' || !v) return;
    [[o.TuMa, v], [o.DenMa, -v]].forEach(function (p) {
      var x = out[p[0]] = out[p[0]] || { exp: 0, thang: 0 };
      x.exp += p[1]; if (o.Ngay.slice(0, 7) === th) x.thang += p[1];
    });
  });
  return out;
}
