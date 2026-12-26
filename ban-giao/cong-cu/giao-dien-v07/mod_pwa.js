/* ---------- Mô-đun PWA: cài app ra màn hình chính (theo mẫu APP HABIT v19.11.128) ---------- */
var PWA = { bip: null };
function pwaLaApp_() { try { return matchMedia('(display-mode: standalone)').matches || navigator.standalone === true; } catch (e) { return false; } }
var PWA_IOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
var PWA_TRONG_APP = /Zalo|FBAN|FBAV|FB_IAB|FBIOS|Messenger|Instagram|Line[/]/i.test(navigator.userAgent);
var PWA_DT = PWA_IOS || /Android/i.test(navigator.userAgent);
function pwaThe_() {
  if (window.DEMO_CALL || pwaLaApp_() || (!PWA_DT && !PWA.bip)) return '';
  try { if (Date.now() < Number(localStorage.getItem('ht_inst_x') || 0)) return ''; } catch (e) { }
  var body, btn = '';
  if (PWA_TRONG_APP) body = 'Em đang mở trong <b>Zalo / Messenger</b>. Bấm <b>⋯</b> ở góc trên → <b>Mở bằng trình duyệt</b> (' + (PWA_IOS ? 'Safari' : 'Chrome') + '), rồi cài app.';
  else if (PWA.bip) { body = 'Mở nhanh bằng 1 chạm như app thật.'; btn = '<button class="btn" data-inst="go">📲 Cài app</button>'; }
  else if (PWA_IOS) body = /CriOS|FxiOS|EdgiOS/.test(navigator.userAgent) ? 'Mở link này bằng <b>Safari</b>, bấm <b>Chia sẻ ⬆︎</b> → <b>Thêm vào MH chính</b> → <b>Thêm</b>.' : 'Bấm <b>Chia sẻ ⬆︎</b> ở thanh dưới Safari → <b>Thêm vào MH chính</b> → <b>Thêm</b>.';
  else body = 'Bấm menu <b>⋮</b> của Chrome → <b>Cài đặt ứng dụng</b> hoặc <b>Thêm vào màn hình chính</b>.';
  return '<div class="card pwa-the"><div><b>📲 Cài app ra màn hình chính</b><small>' + body + '</small></div><div class="pwa-nut">' + btn + '<button class="btn ghost" data-inst="later">Để sau</button></div></div>';
}
function pwaGan_() {
  var cu = document.querySelector('.pwa-the'); if (cu) cu.remove();
  var app = $('app'), v = app && app.dataset.v;
  if (v !== 'dn' && v !== 'toi') return;
  var h = pwaThe_(); if (!h) return;
  app.insertAdjacentHTML('afterbegin', h);
}
onHook('sau_ve', function () { pwaGan_(); });
window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); PWA.bip = e; pwaGan_(); });
window.addEventListener('appinstalled', function () { PWA.bip = null; toast('✅ Đã cài app. Từ nay mở bằng biểu tượng trên màn hình chính'); pwaGan_(); });
document.addEventListener('click', function (e) {
  var b = e.target.closest && e.target.closest('[data-inst]'); if (!b) return;
  if (b.dataset.inst === 'later') { try { localStorage.setItem('ht_inst_x', String(Date.now() + 3 * 864e5)); } catch (_) { } pwaGan_(); return; }
  if (!PWA.bip) return;
  var p = PWA.bip; PWA.bip = null;
  try {
    p.prompt();
    p.userChoice.then(function (c) { if (c && c.outcome !== 'accepted') PWA.bip = p; pwaGan_(); }, function () { pwaGan_(); });
  } catch (_) { pwaGan_(); }
});
if ('serviceWorker' in navigator && location.protocol === 'https:') {
  try { navigator.serviceWorker.register('sw.js').catch(function () { }); } catch (e) { }
}
