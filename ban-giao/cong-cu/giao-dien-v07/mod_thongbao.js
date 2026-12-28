/* ---------- Mô-đun thông báo đẩy: nút 🔔 cạnh nút sáng / tối + tab "📖 Hướng dẫn" (học sinh và giáo viên) ----------
   Bấm 🔔: xin quyền → đăng ký Web Push (khoá VAPID của máy chủ) → gửi đăng ký lên máy chủ → gửi 1 tin thử.
   Bấm lại khi đang bật: tắt trên máy này. Đăng xuất / Thoát: tự tắt để máy dùng chung không nhận tin của người trước. */
var TB = { pub: '', dangLam: false };
function tbHoTro_() { return 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window && location.protocol === 'https:'; }
function tbLaApp_() { try { return matchMedia('(display-mode: standalone)').matches || navigator.standalone === true; } catch (e) { return false; } }
var TB_IOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
var TB_TRONG_APP = /Zalo|FBAN|FBAV|FB_IAB|FBIOS|Messenger|Instagram|Line[/]/i.test(navigator.userAgent);

function tbVai_() {
  if (window.GVS && GVS.tk) return { gv: true, tk: GVS.tk };
  if (window.S && S.token) return { gv: false, tk: S.token };
  return null;
}
function tbThietBi_() {
  var u = navigator.userAgent;
  var may = TB_IOS ? (/iPad/.test(u) ? 'iPad' : 'iPhone') : /Android/.test(u) ? 'Android' : /Windows/.test(u) ? 'Windows' : /Mac/.test(u) ? 'Mac' : 'Máy tính';
  var tr = /Edg[/]/.test(u) ? 'Edge' : /CocCoc|coc_coc/i.test(u) ? 'Cốc Cốc' : /Firefox|FxiOS/.test(u) ? 'Firefox' : /Chrome|CriOS/.test(u) ? 'Chrome' : /Safari/.test(u) ? 'Safari' : '';
  return may + (tr ? ' · ' + tr : '') + (tbLaApp_() ? ' · app' : '');
}
function tbKhoa_(s) {
  var p = '='.repeat((4 - s.length % 4) % 4), b = atob((s + p).replace(/-/g, '+').replace(/_/g, '/')), o = new Uint8Array(b.length);
  for (var i = 0; i < b.length; i++) o[i] = b.charCodeAt(i);
  return o;
}
function tbDangKyHienTai_() {
  if (!tbHoTro_()) return Promise.resolve(null);
  return navigator.serviceWorker.getRegistration().then(function (r) { return r ? r.pushManager.getSubscription() : null; }).catch(function () { return null; });
}

/* ---------- Nút 🔔 ---------- */
function tbNut_() {
  var br = document.querySelector('.brand'), th = $('themeBtn');
  if (!br || !th) return null;
  var b = $('tbBtn');
  if (!b) {
    b = document.createElement('button'); b.id = 'tbBtn'; b.type = 'button'; b.className = 'themebtn tb-nut';
    b.onclick = tbBam_;
    br.insertBefore(b, th);
  }
  return b;
}
function tbVeNut_() {
  var b = tbNut_(); if (!b) return;
  var dat = function (bat) {
    b.innerHTML = bat ? '🔔' : '🔕';
    b.classList.toggle('nut-tat', !bat);
    b.classList.toggle('bat', !!bat);
    b.title = bat ? 'Thông báo đang bật trên máy này (bấm để tắt)' : 'Bật thông báo trên máy này';
    b.setAttribute('aria-label', b.title);
  };
  if (!tbHoTro_() || Notification.permission !== 'granted') { dat(false); return; }
  tbDangKyHienTai_().then(function (s) { dat(!!s && !!tbVai_()); });
}
function tbBam_() {
  if (TB.dangLam) return;
  var v = tbVai_();
  if (!v) { toast('Đăng nhập trước rồi bấm 🔔 để bật thông báo'); return; }
  if (!tbHoTro_() || Notification.permission === 'denied') { tbMoHuongDan_(); return; }
  TB.dangLam = true;
  var xong = function () { TB.dangLam = false; tbVeNut_(); };
  /* chưa cho phép: xin quyền NGAY trong lúc bấm (Safari iPhone / iPad chỉ cho xin trong thao tác bấm) */
  if (Notification.permission !== 'granted') {
    tbBat_(v).catch(function (e) { toast('⚠️ ' + (e && e.message || e)); }).then(xong);
    return;
  }
  tbDangKyHienTai_().then(function (s) {
    if (s && Notification.permission === 'granted') {
      if (!confirm('Tắt thông báo trên máy này?')) return;
      return tbTat_(v, s).then(function () { toast('🔕 Đã tắt thông báo trên máy này'); });
    }
    return tbBat_(v);
  }).catch(function (e) { toast('⚠️ ' + (e && e.message || e)); }).then(function () { TB.dangLam = false; tbVeNut_(); });
}
function tbBat_(v) {
  return Notification.requestPermission().then(function (q) {
    if (q !== 'granted') { tbMoHuongDan_(); throw new Error('Chưa cho phép thông báo'); }
    return Promise.all([TB.pub ? TB.pub : call('tbKhoa', []).then(function (k) { TB.pub = k.pub; return k.pub; }), navigator.serviceWorker.ready]);
  }).then(function (x) {
    return x[1].pushManager.getSubscription().then(function (cu) {
      return cu || x[1].pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: tbKhoa_(x[0]) });
    });
  }).then(function (s) {
    return call(v.gv ? 'gvTbDangKy' : 'modTbDangKy', [v.tk, JSON.parse(JSON.stringify(s)), tbThietBi_()]);
  }).then(function () {
    toast('🔔 Đã bật thông báo. Sắp có 1 tin thử gửi tới máy này');
    return call(v.gv ? 'gvTbThu' : 'modTbThu', [v.tk]).catch(function () { });
  });
}
function tbTat_(v, s) {
  var ep = s.endpoint;
  return s.unsubscribe().catch(function () { }).then(function () {
    if (v) return call(v.gv ? 'gvTbHuy' : 'modTbHuy', [v.tk, ep]).catch(function () { });
  });
}
/* đăng xuất / thoát: tắt trên máy này trước khi xoá phiên */
function tbTatKhiThoat_() {
  var v = tbVai_();
  return tbDangKyHienTai_().then(function (s) { if (s) return tbTat_(v, s); }).catch(function () { });
}
(function () {
  if (typeof dangXuat === 'function') {
    var dx = dangXuat;
    dangXuat = function () { var a = arguments, t = this; tbTatKhiThoat_().then(function () { dx.apply(t, a); tbVeNut_(); }); };
  }
  if (typeof gvThoat_ === 'function') {
    var gt = gvThoat_;
    gvThoat_ = function () { var a = arguments, t = this; tbTatKhiThoat_().then(function () { gt.apply(t, a); }); };
  }
})();

/* ---------- Hộp hướng dẫn bật thông báo (khi máy chưa bật được: iPhone chưa thêm vào MH chính, lỡ bấm Chặn, mở trong Zalo…) ---------- */
function tbMucMay_() {
  var u = navigator.userAgent, la = TB_IOS ? 'ios' : /Android/.test(u) ? 'android' : 'pc';
  var muc = [
    { id: 'ios', t: '📱 iPhone / iPad', d: '<ol><li>Mở trang bằng <b>Safari</b> (không mở trong Zalo / Messenger).</li><li>Bấm <b>Chia sẻ ⬆︎</b> ở thanh dưới → <b>Thêm vào MH chính</b> → <b>Thêm</b>.</li><li>Mở app từ <b>biểu tượng mới trên màn hình chính</b>, đăng nhập.</li><li>Bấm nút <b>🔕</b> ở góc trên → <b>Cho phép</b>.</li></ol><p class="muted small">Cần iOS 16.4 trở lên.</p>' },
    { id: 'android', t: '🤖 Điện thoại Android', d: '<ol><li>Mở trang bằng <b>Chrome</b> (đang ở Zalo / Messenger: bấm <b>⋯</b> → <b>Mở bằng trình duyệt</b>).</li><li>Bấm nút <b>🔕</b> ở góc trên → <b>Cho phép</b>.</li></ol>' },
    { id: 'pc', t: '💻 Máy tính', d: '<ol><li>Dùng Chrome, Edge, Cốc Cốc hoặc Firefox.</li><li>Bấm nút <b>🔕</b> ở góc trên → <b>Cho phép</b> (hộp hỏi hiện cạnh thanh địa chỉ).</li></ol>' },
    { id: 'chan', t: '🚫 Lỡ bấm "Chặn"', d: '<ul><li><b>Máy tính / Android:</b> bấm <b>ổ khoá</b> cạnh địa chỉ trang → <b>Thông báo</b> → <b>Cho phép</b>, rồi tải lại trang.</li><li><b>iPhone:</b> Cài đặt → <b>Thông báo</b> → app <b>Học tập VLSN</b> → bật <b>Cho phép thông báo</b>.</li></ul>' }
  ];
  var dau = window.Notification && Notification.permission === 'denied' ? 'chan' : la;
  return muc.sort(function (a, b) { return (b.id === dau) - (a.id === dau); });
}
function tbMoHuongDan_() {
  var cu = $('tbHop'); if (cu) cu.remove();
  var o = document.createElement('div'); o.id = 'tbHop'; o.className = 'tb-hop';
  o.innerHTML = '<div class="tb-hopn" role="dialog"><b class="tb-h3">🔔 Cách bật thông báo</b>' + tbMucMay_().map(function (m, i) {
    return '<details class="tb-may"' + (i === 0 ? ' open' : '') + '><summary>' + m.t + '</summary><div class="tb-mayd">' + m.d + '</div></details>';
  }).join('') + '<button class="btn" type="button" id="tbHopDong">Đã hiểu</button></div>';
  document.body.appendChild(o);
  o.onclick = function (e) { if (e.target === o) o.remove(); };
  $('tbHopDong').onclick = function () { o.remove(); };
}

onHook('sau_ve', function () { tbVeNut_(); });
setTimeout(function () { tbVeNut_(); }, 0);
setInterval(function () { if (!document.hidden) tbVeNut_(); }, 60000);
