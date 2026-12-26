/* ===== Màn chào mừng trước trang đăng nhập (chưa đăng nhập, 1 lần / phiên): thẻ nảy lên rồi bắn pháo hoa ===== */
(function () {
  if (typeof veDangNhap !== 'function') return;
  var cu = veDangNhap;
  veDangNhap = function () {
    var self = this, args = arguments;
    var da = false; try { da = sessionStorage.getItem('chao_da') === '1'; } catch (e) { }
    var ep = /[?&]chao=1/.test(location.search);
    if (!ep && (da || /[?&]demo=1/.test(location.search))) return cu.apply(self, args);
    try { sessionStorage.setItem('chao_da', '1'); } catch (e) { }
    document.body.classList.add('cm-dang');
    $('app').innerHTML = '<div class="cm-man"><canvas class="cm-phao" id="cmPhao"></canvas><div class="cm-the">' +
      '<img class="cm-logo" src="anh/vlsn-logo-ngang.png" alt="Vật Lý Siêu Nhẩm">' +
      '<h1>Chào mừng các em đến với<br><span>Góc học tập VLSN</span></h1>' +
      '<p>Nơi học tập kết hợp giải trí dành riêng cho học sinh Vật Lý Siêu Nhẩm: cày EXP, chăm linh vật, đấu rank cùng bạn bè và cập nhật lời nhắn từ thầy cô.</p>' +
      '<button type="button" class="btn cm-tiep" id="cmTiep">Khám phá ngay ›</button></div></div>';
    setTimeout(function () { cmPhaoHoa_($('cmPhao')); }, 650);
    $('cmTiep').onclick = function () { document.body.classList.remove('cm-dang'); cu.apply(self, args); };
  };
})();
/* pháo hoa màu thương hiệu (xanh lá, đỏ, vàng), 2 đợt rồi tắt */
function cmPhaoHoa_(cv) {
  if (!cv || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)) return;
  var g = cv.getContext('2d'), dpr = Math.min(2, window.devicePixelRatio || 1), W, H, hat = [], MAU = ['#2a8540', '#5fd17a', '#e03131', '#ffd43b', '#ffffff', '#20c997'];
  var co = function () { W = cv.clientWidth; H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr; g.setTransform(dpr, 0, 0, dpr, 0, 0); };
  co();
  var no = function (x, y) {
    var n = 46, m = MAU[(Math.random() * MAU.length) | 0];
    for (var i = 0; i < n; i++) { var a = Math.PI * 2 * i / n + Math.random() * .2, v = 2.2 + Math.random() * 2.6;
      hat.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, s: 60 + Math.random() * 30, m: Math.random() < .25 ? '#fff' : m, r: 2 + Math.random() * 1.6 }); }
  };
  [[.25, .28, 0], [.75, .24, 180], [.5, .14, 380], [.2, .42, 700], [.8, .4, 820]].forEach(function (d) { setTimeout(function () { no(W * d[0], H * d[1]); }, d[2]); });
  var t0 = performance.now();
  (function buoc() {
    if (!document.body.contains(cv)) return;
    g.clearRect(0, 0, W, H);
    hat = hat.filter(function (p) { return p.s > 0; });
    hat.forEach(function (p) { p.x += p.vx; p.y += p.vy; p.vx *= .975; p.vy = p.vy * .975 + .06; p.s--;
      g.globalAlpha = Math.min(1, p.s / 30); g.fillStyle = p.m; g.beginPath(); g.arc(p.x, p.y, p.r, 0, 7); g.fill(); });
    g.globalAlpha = 1;
    if (hat.length || performance.now() - t0 < 1200) requestAnimationFrame(buoc); else g.clearRect(0, 0, W, H);
  })();
}
