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
})();
