/* ===== Lời nhắn riêng của thầy cô (vd sau quiz: em bỏ nhiều câu vì mạng yếu) — hiện đầu màn Tôi =====
   Máy chủ: ModLoiNhan.gs (d.mod.LoiNhan.ds, modLoiNhanDaXem). */
function lnDs_() { var m = S.data && S.data.mod && S.data.mod.LoiNhan; return m && !m.loi && m.ds ? m.ds : []; }

function lnCau_(c) {
  var lc = c.luaChon.map(function (o, i) {
    var chu = c.loai === 'TN' ? 'ABCDEF'[i] : 'abcdefghij'[i], dung = c.loai === 'TN' && c.dapAn.indexOf(chu + '. ') === 0;
    return '<div' + (dung ? ' class="ln-dung"' : '') + '>' + (dung ? '✅ ' : '') + '<b>' + chu + '.</b> ' + deHtml(o) + '</div>';
  }).join('');
  return '<div>' + deHtml(c.de) + '</div>' + (c.anh ? '<img class="ln-anh" src="' + esc(c.anh) + '" alt="Hình của câu hỏi">' : '') + lc +
    '<div class="ln-da">Đáp án đúng: <b>' + esc(c.dapAn) + '</b></div>' + (c.loiGiai ? '<div class="muted small">' + deHtml(c.loiGiai) + '</div>' : '');
}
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
      (x.cau ? '<details class="ln-cau"><summary>👀 Xem lại câu hỏi</summary>' + lnCau_(x.cau) + '</details>' : '') +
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
