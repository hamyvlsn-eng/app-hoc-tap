/* ---------- Làm tươi dữ liệu: số EXP ở trang Tôi khớp bảng xếp hạng ----------
   Trước đây trang Tôi giữ số lúc mở app (app để chạy nền trên điện thoại hàng giờ vẫn hiện số cũ),
   còn bảng xếp hạng đọc số mới → lệch. Giờ: quay lại app sau ≥ 2 phút hoặc mở tab Xếp hạng thì tải lại dữ liệu ngầm. */
var LT = { luc: Date.now(), dang: false };
if (typeof taiDuLieu === 'function') {
  var ltGocTai_ = taiDuLieu;
  taiDuLieu = function () {
    LT.dang = true;
    var p = ltGocTai_.apply(this, arguments);
    return p && p.then ? p.then(function (x) { LT.luc = Date.now(); LT.dang = false; return x; }, function (e) { LT.dang = false; throw e; }) : p;
  };
}
function ltLamTuoi_(cho) {
  if (!S.token || S.de || LT.dang || Date.now() - LT.luc < cho) return;
  taiDuLieu(true);
}
document.addEventListener('visibilitychange', function () { if (!document.hidden) ltLamTuoi_(120000); });
onHook('sau_ve', function (man) { if (man === 'hang') ltLamTuoi_(30000); });
