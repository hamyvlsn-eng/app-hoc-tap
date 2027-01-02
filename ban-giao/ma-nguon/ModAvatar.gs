/**
 * Avatar & Vàng – phần dùng dữ liệu app (kiểm vé, linh vật, đếm vàng kiếm được).
 * Ví, đồ đã mua, bộ đang mặc nằm ở bảng riêng avatar_hs (supabase/functions/api/avatar.mjs): mỗi em 1 dòng, không đè nhau.
 * Vàng còn = AV_TANG (tặng 1 lần) + vàng kiếm được (tính lại từ LuotLuyen, không lưu riêng nên không cộng đôi) − vàng đã tiêu.
 * Vàng tách hẳn EXP. Hàm kết thúc bằng "_" nên trình duyệt không gọi thẳng được.
 */
var AV_TU = '2027-01-01';      /* tính vàng từ ngày ra mắt; tài khoản thử TNxxx tính mọi lượt */
var AV_TANG = 200, AV_MOI_CAU = 1, AV_TRAN_NGAY = 50, AV_LUOT_GIAY = 2;

/** Vàng kiếm được từ các lượt luyện / trò chơi. Hàm thuần. rows: dòng LuotLuyen. → { tong, hom } */
function avKiem_(rows, ma, homNay, tu, them) {
  var ngay = {};
  Object.keys(them || {}).forEach(function (d) { ngay[d] = them[d]; });   /* vàng từ game một người, chung trần mỗi ngày */
  rows.forEach(function (r) {
    if (String(r[1]) !== ma) return;
    var d = String(r[2]).slice(0, 10), so = Number(r[4]) || 0, giay = Number(r[6]) || 0, dung = 0;
    if (d < tu || !so || giay / so < AV_LUOT_GIAY) return;   /* lướt quá nhanh cả đề: không ra vàng */
    try { JSON.parse(r[8] || '[]').forEach(function (c) { if (Number(c[2]) >= 1) dung++; }); } catch (e) { dung = Math.floor(Number(r[5]) || 0); }
    ngay[d] = (ngay[d] || 0) + dung * AV_MOI_CAU;
  });
  var tong = 0;
  Object.keys(ngay).forEach(function (d) { tong += Math.min(AV_TRAN_NGAY, ngay[d]); });
  return { tong: tong, hom: Math.min(AV_TRAN_NGAY, ngay[homNay] || 0) };
}

function avHs_(token, them) {
  var hs = auth_(token), hn = homNay_(), k = avKiem_(docBang_(TAB.LUOT), hs.ma, hn, /^TN\d/.test(hs.ma) ? '' : AV_TU, them);
  return { ma: hs.ma, homNay: hn, kiem: k.tong, hom: k.hom, tang: AV_TANG + (typeof gyThuong_ === 'function' ? gyThuong_(hs.ma) : 0) + (typeof ltVang_ === 'function' ? ltVang_(hs.ma) : 0), tran: AV_TRAN_NGAY };
}
function avMa_(token) { return auth_(token).ma; }
/** Ai được xem bộ đồ của các bạn: học sinh hoặc giáo viên đã đăng nhập (chỉ xem). */
function avXem_(token) { return String(token || '').indexOf('GV:') === 0 ? 'GV:' + gvAuth_(token).ten : auth_(token).ma; }

if (typeof module !== 'undefined') module.exports = Object.assign(module.exports || {}, { avKiem_: avKiem_ });
