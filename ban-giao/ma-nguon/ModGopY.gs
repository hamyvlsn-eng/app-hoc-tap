/* ================= Hòm thư góp ý =================
   Học sinh và giáo viên gửi góp ý (🐞 Báo lỗi · 💡 Ý tưởng · 😊 Khen / khác).
   CHỈ người quản trị xem được hòm thư (CauHinh GOPY_NGUOI_XEM, tên giáo viên cách nhau dấu phẩy; mặc định "Hà My" – cô chốt 2/1/2027).
   Người quản trị gắn nhãn (Đã xem / Sẽ làm / Đã làm / Chưa phù hợp), trả lời 1 câu, thưởng vàng cho học sinh (0–100).
   Học sinh nhận thông báo khi được trả lời; vàng thưởng cộng vào vàng tặng của em (avHs_ → gyThuong_).
   Tab GopY: Ma, ThoiGian, NguoiGui, VaiTro, Ten, Lop, Loai, NoiDung, TrangThai, TraLoi, TraLuc, Thuong */

var GY_TAB = 'GopY';
var GY_HEAD = ['Ma', 'ThoiGian', 'NguoiGui', 'VaiTro', 'Ten', 'Lop', 'Loai', 'NoiDung', 'TrangThai', 'TraLoi', 'TraLuc', 'Thuong'];
var GY_LOAI = { loi: '🐞 Báo lỗi', y: '💡 Ý tưởng', khen: '😊 Khen / khác' };
var GY_NHAN = { xem: 'Đã xem', lam: 'Sẽ làm', xong: 'Đã làm ✅', khong: 'Chưa phù hợp' };
var GY_NGAY_HS = 2, GY_NGAY_GV = 5, GY_DAI = 300, GY_THUONG_MAX = 100;
if (typeof HEADERS !== 'undefined') HEADERS.GopY = GY_HEAD;

function gySheet_(tao) {
  var ss = SpreadsheetApp.getActive(), sh = ss.getSheetByName(GY_TAB);
  if (!sh && tao) { sh = ss.insertSheet(GY_TAB); sh.getRange(1, 1, 1, GY_HEAD.length).setValues([GY_HEAD]); try { sh.setFrozenRows(1); } catch (e) { } }
  return sh;
}
function gyDoc_() {
  var sh = gySheet_(false);
  if (!sh || sh.getLastRow() < 2) return [];
  return sh.getRange(2, 1, sh.getLastRow() - 1, GY_HEAD.length).getValues();
}
function gyXuat_(r) {
  return { ma: String(r[0]), luc: String(r[1]).slice(0, 16), nguoi: String(r[2]), vai: String(r[3]), ten: String(r[4]), lop: String(r[5]), loai: String(r[6]),
    noiDung: String(r[7]), trangThai: String(r[8] || ''), traLoi: String(r[9] || ''), traLuc: String(r[10] || '').slice(0, 16), thuong: Number(r[11]) || 0 };
}
/** Người quản trị hòm thư (hàm thuần trên chuỗi cấu hình). */
function gyLaQuanTri_(ten, cauHinh) {
  var ds = String(cauHinh == null || cauHinh === '' ? 'Hà My' : cauHinh).split(',').map(function (s) { return boDau_(s.trim()); }).filter(String);
  return ds.indexOf(boDau_(String(ten || '').trim())) >= 0;
}
function gyQuanTri_(a) { return gyLaQuanTri_(a.ten, (docCauHinh_() || {}).GOPY_NGUOI_XEM); }
function gyChuan_(o) {
  o = o || {};
  var loai = GY_LOAI[String(o.loai)] ? String(o.loai) : '';
  var nd = String(o.noiDung || '').replace(/\s+/g, ' ').trim().slice(0, GY_DAI);
  if (!loai) throw new Error('Chọn loại góp ý nhé.');
  if (nd.length < 5) throw new Error('Viết rõ hơn một chút nhé (ít nhất 5 chữ cái).');
  return { loai: loai, noiDung: nd };
}
function gyDemHomNay_(ds, nguoi) {
  var hn = homNay_();
  return ds.filter(function (r) { return String(r[2]) === nguoi && String(r[1]).slice(0, 10) === hn; }).length;
}
function gyThem_(nguoi, vai, ten, lop, o, toiDa) {
  var lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    var sh = gySheet_(true), ds = gyDoc_();
    var da = gyDemHomNay_(ds, nguoi);
    if (da >= toiDa) throw new Error('Hôm nay đã gửi đủ ' + toiDa + ' góp ý rồi, mai gửi tiếp nhé.');
    var ma = 'GY' + Utilities.getUuid().replace(/-/g, '').slice(0, 8);
    sh.appendRow([ma, gioNay_(), nguoi, vai, ten, lop, o.loai, o.noiDung, '', '', '', 0]);
    return toiDa - da - 1;
  } finally { lock.releaseLock(); }
}

/* ---------- Học sinh ---------- */
function modGopYGui(token, o) {
  var hs = auth_(token);
  gyThem_(hs.ma, 'hs', hs.hoTen, hs.lop, gyChuan_(o), GY_NGAY_HS);
  return modGopYCuaEm(token);
}
function modGopYCuaEm(token) {
  var hs = auth_(token), ds = gyDoc_();
  var cua = ds.filter(function (r) { return String(r[2]) === hs.ma; }).reverse().slice(0, 20).map(gyXuat_);
  return { ds: cua, conLai: Math.max(0, GY_NGAY_HS - gyDemHomNay_(ds, hs.ma)), loai: GY_LOAI, nhan: GY_NHAN };
}
/** Tổng vàng thưởng góp ý của 1 em (cộng vào vàng tặng ở avHs_). */
function gyThuong_(ma) {
  try { return gyDoc_().reduce(function (s, r) { return s + (String(r[2]) === ma && String(r[3]) === 'hs' ? (Number(r[11]) || 0) : 0); }, 0); } catch (e) { return 0; }
}

/* ---------- Giáo viên ---------- */
function gvGopYGui(token, o) {
  var a = gvAuth_(token);
  var con = gyThem_('GV:' + a.ten, 'gv', a.ten, '', gyChuan_(o), GY_NGAY_GV);
  return { ok: true, conLai: con };
}
/** → { quanTri, moi } cho chấm đỏ menu. */
function gvGopYDem(token) {
  var a = gvAuth_(token);
  if (!gyQuanTri_(a)) return { quanTri: false, moi: 0, conLai: Math.max(0, GY_NGAY_GV - gyDemHomNay_(gyDoc_(), 'GV:' + a.ten)) };
  return { quanTri: true, moi: gyDoc_().filter(function (r) { return !r[8]; }).length };
}
function gvGopYDs(token) {
  var a = gvAuth_(token);
  if (!gyQuanTri_(a)) throw new Error('Chỉ người quản trị xem được hòm thư góp ý.');
  return { ds: gyDoc_().reverse().slice(0, 300).map(gyXuat_), loai: GY_LOAI, nhan: GY_NHAN, thuongMax: GY_THUONG_MAX };
}
/** o = { trangThai, traLoi, thuong } */
function gvGopYTraLoi(token, ma, o) {
  var a = gvAuth_(token);
  if (!gyQuanTri_(a)) throw new Error('Chỉ người quản trị trả lời được góp ý.');
  o = o || {};
  var tt = GY_NHAN[String(o.trangThai)] ? String(o.trangThai) : '';
  if (!tt) throw new Error('Chọn nhãn trả lời.');
  var traLoi = String(o.traLoi || '').replace(/\s+/g, ' ').trim().slice(0, 200);
  var thuong = Math.max(0, Math.min(GY_THUONG_MAX, Math.round(Number(o.thuong) || 0)));
  var lock = LockService.getScriptLock(); lock.waitLock(20000);
  var r, them = 0;
  try {
    var sh = gySheet_(false); if (!sh) throw new Error('Không thấy góp ý này.');
    var ds = gyDoc_(), i = -1;
    ds.forEach(function (x, k) { if (String(x[0]) === String(ma)) i = k; });
    if (i < 0) throw new Error('Không thấy góp ý này.');
    r = ds[i];
    var cu = Number(r[11]) || 0;
    if (String(r[3]) !== 'hs') thuong = 0;
    thuong = Math.max(cu, thuong);
    them = thuong - cu;
    sh.getRange(i + 2, 9, 1, 4).setValues([[tt, traLoi, gioNay_(), thuong]]);
  } finally { lock.releaseLock(); }
  if (String(r[3]) === 'hs') {
    try {
      tbThem_([String(r[2])], { tieuDe: '📮 Cô đã trả lời góp ý của em: ' + GY_NHAN[tt], noiDung: (traLoi || String(r[7]).slice(0, 80)) + (them > 0 ? ' · 🪙 +' + them + ' vàng cảm ơn em!' : ''), loai: 'gopy', tag: 'gopy-' + ma });
    } catch (e) { }
  }
  return gvGopYDs(token);
}

if (typeof module !== 'undefined') module.exports = Object.assign(module.exports || {}, { gyLaQuanTri_: gyLaQuanTri_ });
