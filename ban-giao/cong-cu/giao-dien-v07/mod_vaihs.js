/* ===== Giáo viên: nút nhỏ "📺 Đóng vai HS" cạnh nút Hướng dẫn ở tab Lớp → mở màn học sinh minh hoạ (demo, không lưu gì).
   Nhấp nháy tới khi thầy cô bấm lần đầu (nhớ trên máy: vaihs_da). ===== */
function vaiHsMo_() {
  try { localStorage.setItem('vaihs_da', '1'); } catch (e) { }
  var u = location.pathname + '?demo=1&vai=hs';
  var w = window.open(u, '_blank');
  if (!w) location.href = u;
}
function vaiHsGan_() {
  try {
    var app = document.getElementById('app');
    if (!app || !window.GVS || GVS.tab !== 'lop' || !document.getElementById('gvLuoi')) return;
    var hd = app.querySelector('.hd-mo'), nut = app.querySelector('.vaihs-nut');
    if (nut && (!hd || nut.previousElementSibling === hd)) return;
    if (!nut) {
      nut = document.createElement('button'); nut.type = 'button'; nut.className = 'vaihs-nut';
      nut.innerHTML = '📺 Đóng vai HS'; nut.title = 'Mở màn học sinh (dữ liệu minh hoạ) để chiếu hướng dẫn cả lớp. Bấm gì cũng không lưu.';
      nut.onclick = function () { nut.classList.remove('nhay'); vaiHsMo_(); };
    }
    var da = false; try { da = localStorage.getItem('vaihs_da') === '1'; } catch (e) { }
    nut.classList.toggle('nhay', !da);
    if (hd) hd.parentNode.insertBefore(nut, hd.nextSibling); else app.insertBefore(nut, app.firstChild);
  } catch (e) { }
}
(function () {
  if (typeof gvVeLop_ === 'function') {
    var goc = gvVeLop_;
    gvVeLop_ = function () { var r = goc.apply(this, arguments); vaiHsGan_(); setTimeout(vaiHsGan_, 50); return r; };
  }
  if (typeof onHook === 'function') onHook('sau_ve', function () { setTimeout(vaiHsGan_, 20); });
})();
