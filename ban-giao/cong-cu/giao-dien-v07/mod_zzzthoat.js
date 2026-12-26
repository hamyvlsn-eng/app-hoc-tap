/* ===== Nút Đăng xuất ở cuối menu dọc bên trái (máy tính, giao diện mới) – cả học sinh và giáo viên ===== */
function thoatGan_() {
  var nav = document.getElementById('nav');
  if (!nav || nav.querySelector('.nav-thoat')) return;
  var b = document.createElement('button');
  b.type = 'button'; b.className = 'nav-thoat';
  b.innerHTML = '<b><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3"></path><path d="M10 16l-4-4 4-4"></path><path d="M6 12h10"></path></svg></b>Đăng xuất';
  b.onclick = function () {
    var laGv = window.GVS && GVS.tk;
    if (!confirm(laGv ? 'Thoát trang giáo viên?' : 'Em muốn đăng xuất?')) return;
    if (laGv && typeof gvThoat_ === 'function') gvThoat_();
    else if (typeof dangXuat === 'function') dangXuat();
  };
  nav.appendChild(b);
}
onHook('sau_ve', thoatGan_);
if (typeof gvVeNav_ === 'function') {
  /* BỌC gvVeNav_: dựng lại menu giáo viên thì gắn lại nút Đăng xuất */
  var thoatGvNavGoc_ = gvVeNav_;
  gvVeNav_ = function () { var r = thoatGvNavGoc_.apply(this, arguments); thoatGan_(); return r; };
}
