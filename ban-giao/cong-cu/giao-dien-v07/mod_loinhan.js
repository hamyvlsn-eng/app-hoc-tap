/* ===== Lời nhắn riêng của thầy cô (vd sau quiz: em bỏ nhiều câu vì mạng yếu) — hiện đầu màn Tôi =====
   Máy chủ: ModLoiNhan.gs (d.mod.LoiNhan.ds, modLoiNhanDaXem). */
function lnDs_() { var m = S.data && S.data.mod && S.data.mod.LoiNhan; return m && !m.loi && m.ds ? m.ds : []; }

function lnVe_() {
  var cu = $('ln-the'); if (cu) cu.remove();
  if (S.tab !== 'toi') return;
  /* hướng dẫn lần đầu chạy trước, lời nhắn hiện sau */
  if (typeof hdSapChay_ === 'function' && hdSapChay_()) { clearTimeout(lnVe_.hen); lnVe_.hen = setTimeout(lnVe_, 800); return; }
  var ds = lnDs_(), el = $('slot-toi-dau');
  if (!el || !ds.length) return;
  var d = document.createElement('div');
  d.className = 'card ln-the'; d.id = 'ln-the';
  d.innerHTML = '<div class="ln-dau">💬 Lời nhắn của thầy cô</div>' + ds.map(function (x) {
    var ng = x.ngay ? Number(x.ngay.slice(8, 10)) + '/' + Number(x.ngay.slice(5, 7)) : '';
    return '<div class="ln-dong" data-ln="' + esc(x.ma) + '"><div class="ln-nd">' + esc(x.noiDung) + '</div>' +
      '<div class="ln-cuoi"><span class="muted small">' + (x.gv ? 'Cô ' + esc(x.gv) : 'Thầy cô') + (ng ? ' · ' + ng : '') + '</span>' +
      '<button type="button" class="gv-nut ln-ok">Con hiểu rồi</button></div></div>';
  }).join('');
  el.insertBefore(d, el.firstChild);
  Array.prototype.forEach.call(d.querySelectorAll('.ln-dong'), function (r) {
    r.querySelector('.ln-ok').onclick = function () {
      var ma = r.dataset.ln;
      r.classList.add('ln-xong');
      call('modLoiNhanDaXem', [S.token, ma]).then(function () { }, function () { });
      var m = S.data.mod.LoiNhan; m.ds = m.ds.filter(function (x) { return x.ma !== ma; });
      setTimeout(function () { r.remove(); if (!d.querySelector('.ln-dong')) d.remove(); }, 260);
    };
  });
}
onHook('sau_ve', function (man) { if (man === 'toi') setTimeout(lnVe_, 0); });
onHook('du_lieu', function () { if (S.tab === 'toi') setTimeout(lnVe_, 0); });
