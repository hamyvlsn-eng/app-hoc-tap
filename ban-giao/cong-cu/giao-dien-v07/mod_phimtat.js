/* ===== Học sinh làm đề bằng bàn phím (không cần di chuột) =====
   A B C D hoặc 1 2 3 4: chọn đáp án trắc nghiệm · D (Đúng) / S (Sai): câu Đúng/Sai (4 ý thì điền lần lượt ý chưa làm)
   ← →: câu trước / câu sau · Enter: câu sau · gõ số: tự nhảy vào ô đáp số. */
(function () {
  function bam(sel) { var b = document.querySelector(sel); if (b && !b.disabled) { b.click(); return true; } return false; }
  document.addEventListener('keydown', function (e) {
    var app = document.getElementById('app');
    if (!app || app.dataset.v !== 'de' || document.querySelector('.kn-ov') || e.ctrlKey || e.metaKey || e.altKey) return;
    var t = e.target, k = e.key || '', low = k.toLowerCase();
    if (/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)) {
      if (k === 'Enter' && t.id === 'iTln') { e.preventDefault(); t.blur(); bam('#bSau'); }
      return;
    }
    if (k === 'ArrowRight' || k === 'Enter') { if (bam('#bSau')) e.preventDefault(); return; }
    if (k === 'ArrowLeft') { if (bam('#bTruoc')) e.preventDefault(); return; }
    var tn = app.querySelectorAll('[data-tn]');
    if (tn.length) {
      var i = 'abcd'.indexOf(low); if (i < 0) i = '1234'.indexOf(k);
      if (i >= 0 && tn[i]) { e.preventDefault(); tn[i].click(); }
      return;
    }
    var v = low === 'd' || low === 'đ' || k === '1' ? 'Đ' : low === 's' || k === '2' ? 'S' : '';
    if (app.querySelector('.de-ds1')) { if (v) { e.preventDefault(); bam('#app .de-ds1 [data-v="' + v + '"]'); } return; }
    var hang = app.querySelectorAll('.ds .tf');
    if (hang.length) {
      if (!v) return;
      for (var j = 0; j < hang.length; j++) if (!hang[j].querySelector('.on')) { e.preventDefault(); bam('#app [data-ds="' + j + '"][data-v="' + v + '"]'); return; }
      return;
    }
    var o = document.getElementById('iTln');
    if (o && /^[0-9.,\-]$/.test(k)) o.focus();
  });
  if (typeof veDe !== 'function') return;
  /* BỌC veDe: các tệp mod_*.js nạp theo thứ tự tên, lớp bọc sau gọi lớp trước. Bọc ở: mod_phimtat.js (phím tắt làm đề); mod_tgcau.js (bấm giờ từng câu) */
  var goc = veDe;
  veDe = function () {
    goc.apply(this, arguments);
    var f = document.querySelector('#app .foot');
    if (f && document.getElementById('app').dataset.v === 'de') f.insertAdjacentHTML('afterend', '<p class="pt-goiy">⌨️ Dùng bàn phím: <b>A B C D</b> chọn đáp án · <b>D</b>/<b>S</b> hoặc <b>1</b>/<b>2</b> Đúng/Sai · <b>← →</b> đổi câu · <b>Enter</b> câu sau</p>');
  };
})();
