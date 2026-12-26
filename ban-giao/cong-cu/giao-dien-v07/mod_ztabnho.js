/* ===== Tải lại trang (F5) thì giữ nguyên màn đang xem, cả học sinh lẫn giáo viên =====
   Nhớ trong sessionStorage: đóng hẳn tab / mở app mới thì vẫn về màn mặc định. Mở cho mọi bản từ 1.17.0. */
var TNH_BAT = true;   /* mở từ 1.17.0 */
function tnhLay_(k) { try { return sessionStorage.getItem(k) || ''; } catch (e) { return ''; } }
function tnhGhi_(k, v) { try { sessionStorage.setItem(k, v); } catch (e) { } }
if (TNH_BAT) {
  (function () {
    var t = tnhLay_('tab_hs');
    if (/^(toi|lop|hoc|hang|luyen)$/.test(t) && window.S) S.tab = t;
  })();
  onHook('sau_ve', function () { if (window.S && S.tab && !S.gv) tnhGhi_('tab_hs', S.tab); });
  if (typeof gvVao_ === 'function') {
    var tnhGocGv_ = gvVao_, tnhDau_ = true;
    gvVao_ = function (tab) {
      if (tnhDau_) {
        tnhDau_ = false;
        var t = tnhLay_('tab_gv');
        var coMan = t.indexOf('man:') === 0 && window.GV && GV.man && GV.man.some(function (m) { return 'man:' + m.id === t; });
        if (tab === 'lop' && t && (coMan || ($('nav') && $('nav').querySelector('[data-gv="' + t + '"]')))) tab = t;
      }
      tnhGhi_('tab_gv', tab);
      return tnhGocGv_.call(this, tab);
    };
  }
}
