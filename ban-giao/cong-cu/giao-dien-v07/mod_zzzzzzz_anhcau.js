/* ===== Ảnh câu hỏi: màn kết quả hiện lại ảnh; ảnh tải lỗi (mạng yếu) thì tự thử lại, sau đó chạm để tải (30/12) ===== */
(function () {
  if (typeof veKetQua === 'function') {
    var cu = veKetQua;
    veKetQua = function () {
      cu.apply(this, arguments);
      var de = S.de && S.de.de, the = document.querySelectorAll('#app .kqc');
      if (!de || !de.cau) return;
      Array.prototype.forEach.call(the, function (el, i) {
        var c = de.cau[i], sau = el.querySelector('.qde');
        if (!c || !sau || !c.anh || !c.anh.length || el.querySelector('img.qimg')) return;
        sau.insertAdjacentHTML('afterend', [].concat(c.anh).map(function (a) { return '<img class="qimg" src="' + esc(a) + '" alt="Hình câu ' + (i + 1) + '">'; }).join(''));
      });
      goiY();
    };
  }
  function taiLai(im) { var u = im.getAttribute('src'); im.removeAttribute('src'); im.setAttribute('src', u); }
  document.addEventListener('error', function (e) {
    var im = e.target;
    if (!im || !im.classList || !im.classList.contains('qimg')) return;
    var lan = Number(im.dataset.lan || 0) + 1;
    im.dataset.lan = lan;
    if (lan <= 2) { setTimeout(function () { taiLai(im); }, lan * 1500); return; }
    im.alt = '⚠️ Ảnh chưa tải được, chạm vào đây để thử lại';
    im.style.cursor = 'pointer';
    im.onclick = function () { im.dataset.lan = 0; taiLai(im); };
  }, true);
  /* chạm ảnh để phóng to (ảnh ngang dài lên điện thoại chữ quá bé) */
  document.addEventListener('click', function (e) {
    var im = e.target;
    if (!im || !im.matches || !im.matches('img.qimg') || !im.naturalWidth) return;
    var lop = document.createElement('div');
    lop.className = 'qzoom';
    lop.innerHTML = '<div class="qzoom-cuon"><img alt="Hình phóng to" src="' + esc(im.getAttribute('src')) + '"></div><button type="button">✕ Đóng</button>';
    lop.onclick = function () { lop.remove(); };
    document.body.appendChild(lop);
    var cuon = lop.firstChild, to = cuon.firstChild;
    to.style.width = Math.round(Math.max(window.innerWidth, Math.min(im.naturalWidth * 1.2, window.innerWidth * 2.2))) + 'px';
  });
  function goiY() {
    Array.prototype.forEach.call(document.querySelectorAll('#app img.qimg'), function (im) {
      var sau = im.nextElementSibling;
      if (sau && (sau.className === 'qzoom-goiy' || sau.matches('img.qimg'))) return;
      im.insertAdjacentHTML('afterend', '<div class="qzoom-goiy">🔍 Chạm vào hình để phóng to</div>');
    });
  }
  if (typeof onHook === 'function') onHook('sau_ve', goiY);
})();
