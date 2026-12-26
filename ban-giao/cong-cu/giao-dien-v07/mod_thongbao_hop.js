/* ---------- Hộp thông báo (tiền tố ht-): bấm 🔔 ở đầu trang → danh sách tin mới, chấm đỏ đếm tin chưa đọc ----------
   Máy chủ: ModHopThu.gs (modHtDs / modHtDaDoc, gvHtDs / gvHtDaDoc, d.mod.HopThu.chuaDoc).
   Bật / tắt thông báo đẩy trên máy này chuyển xuống cuối hộp (mod_thongbao.js: tbBam_). */
var HT = { so: 0, gvLuc: 0, daMo: false };
function htSo_() {
  var v = tbVai_(); if (!v) return 0;
  if (!v.gv) { var m = S.data && S.data.mod && S.data.mod.HopThu; return m && !m.loi ? Number(m.chuaDoc) || 0 : 0; }
  if (Date.now() - HT.gvLuc > 300000) {
    HT.gvLuc = Date.now();
    call('gvHtDs', [v.tk]).then(function (r) { HT.so = r.chuaDoc || 0; htVeNut_(); }).catch(function () { });
  }
  return HT.so;
}
function htVeNut_() {
  var b = tbNut_(); if (!b) return;
  var n = htSo_();
  b.onclick = htMo_;
  b.classList.remove('bat', 'nut-tat');
  b.innerHTML = '🔔' + (n ? '<span class="ht-so">' + (n > 9 ? '9+' : n) + '</span>' : '');
  b.title = n ? n + ' thông báo mới' : 'Thông báo';
  b.setAttribute('aria-label', b.title);
}
if (typeof tbVeNut_ === 'function') {
  tbVeNut_ = function () {
    htVeNut_();
    if (!tbHoTro_() || Notification.permission !== 'granted') { TB.day = false; return; }
    tbDangKyHienTai_().then(function (s) { TB.day = !!s && !!tbVai_(); htVeDay_(); });
  };
}
function htGio_(s) {
  var t = new Date(String(s).replace(' ', 'T') + ':00+07:00').getTime(), p = Math.round((Date.now() - t) / 60000);
  if (!isFinite(p)) return s;
  if (p < 1) return 'Vừa xong';
  if (p < 60) return p + ' phút trước';
  if (p < 1440) return Math.floor(p / 60) + ' giờ trước';
  if (p < 2880) return 'Hôm qua ' + String(s).slice(11, 16);
  return String(s).slice(8, 10) + '/' + String(s).slice(5, 7) + ' ' + String(s).slice(11, 16);
}
function htVeDay_() {
  var o = $('htDay'); if (!o) return;
  var ho = tbHoTro_();
  o.innerHTML = '<span class="sp">📲 Báo lên điện thoại / máy tính kể cả khi không mở app: <b>' + (TB.day ? 'đang bật' : 'đang tắt') + '</b></span>' +
    '<button type="button" class="btn ' + (TB.day ? 'ghost ' : '') + 'ht-daynut" id="htDayNut">' + (TB.day ? 'Tắt' : (ho ? 'Bật' : 'Cách bật')) + '</button>';
  $('htDayNut').onclick = function () { htDong_(); tbBam_(); };
}
function htDong_() { var p = $('htHop'); if (p) p.remove(); HT.daMo = false; document.removeEventListener('pointerdown', htNgoai_, true); }
function htNgoai_(e) { var p = $('htHop'), b = $('tbBtn'); if (p && !p.contains(e.target) && !(b && b.contains(e.target))) htDong_(); }
function htMo_() {
  if (HT.daMo) { htDong_(); return; }
  var v = tbVai_();
  if (!v) { toast('Đăng nhập trước để xem thông báo'); return; }
  HT.daMo = true;
  var p = document.createElement('div'); p.id = 'htHop'; p.className = 'ht-hop';
  p.innerHTML = '<div class="ht-dau"><b>Thông báo</b><button type="button" class="ht-x" aria-label="Đóng">✕</button></div><div class="ht-ds" id="htDs"><div class="ht-cho">Đang tải…</div></div><div class="ht-day" id="htDay"></div>';
  document.body.appendChild(p);
  var b = $('tbBtn');
  if (b) { var r = b.getBoundingClientRect(), w = Math.min(380, innerWidth - 20); p.style.top = Math.max(10, Math.round(r.bottom + 8)) + 'px'; p.style.right = 'auto'; p.style.left = Math.round(Math.max(10, Math.min(innerWidth - w - 10, r.right - w))) + 'px'; }
  p.querySelector('.ht-x').onclick = htDong_;
  setTimeout(function () { document.addEventListener('pointerdown', htNgoai_, true); }, 0);
  htVeDay_();
  call(v.gv ? 'gvHtDs' : 'modHtDs', [v.tk]).then(function (r) {
    var o = $('htDs'); if (!o) return;
    o.innerHTML = r.ds.length ? r.ds.map(function (x) {
      return '<div class="ht-tin' + (x.moi ? ' moi' : '') + '"><div class="sp"><div class="ht-td">' + esc(x.tieuDe) + '</div>' +
        (x.noiDung ? '<div class="ht-nd">' + esc(x.noiDung) + '</div>' : '') + '<div class="ht-luc">' + esc(htGio_(x.luc)) + '</div></div>' + (x.moi ? '<i class="ht-cham"></i>' : '') + '</div>';
    }).join('') : '<div class="ht-cho">Chưa có thông báo nào trong 30 ngày qua.</div>';
    if (r.chuaDoc) {
      call(v.gv ? 'gvHtDaDoc' : 'modHtDaDoc', [v.tk]).catch(function () { });
      HT.so = 0; if (S.data && S.data.mod && S.data.mod.HopThu) S.data.mod.HopThu.chuaDoc = 0;
      htVeNut_();
    }
  }).catch(function (e) { var o = $('htDs'); if (o) o.innerHTML = '<div class="ht-cho">⚠️ ' + esc((e && e.message) || e) + '</div>'; });
}
