/* ===== Thanh thông báo luật mới cho học sinh (hiện ở đầu trang Tôi / Luyện đề tới khi em bấm "Đã hiểu") ===== */
var LUAT_MOI_KHOA = 'luat:20261220';
function luatMoiVe_() {
  try {
    if (!S.data || !S.data.hs || S.gv || document.querySelector('#app .lm-the')) return;
    var k = LUAT_MOI_KHOA + ':' + S.data.hs.ma;
    if (localStorage.getItem(k)) return;
    var app = document.getElementById('app'); if (!app) return;
    var d = document.createElement('div');
    d.className = 'card lm-the';
    d.innerHTML = '<div class="lm-dau">📢 Luật mới từ 20/12</div><ul class="lm-ds">' +
      '<li>⚔️ <b>Thách đấu:</b> chỉ bạn <b>thắng</b> được +25 EXP (hoà mỗi bạn một nửa). Làm đề thách đấu không cộng EXP luyện đề nữa. Lần đầu đấu với một bạn mới: cả 2 được thêm +10 EXP.</li>' +
      '<li>🚪 <b>Rời khỏi bài khi thách đấu:</b> từ lần thứ 2, mỗi lần bị trừ 1 câu đúng.</li>' +
      '<li>⚡ <b>Câu trả lời dưới 2 giây</b> không được cộng EXP; lướt quá nửa đề thì cả lượt 0 EXP. Đọc kỹ rồi hãy chọn nhé!</li>' +
      '<li>✨ <b>Mới:</b> in đề ra giấy tự ôn, luyện nhiều phần một lúc, làm đề bằng bàn phím (A B C D, ← →), đeo huy hiệu ở avatar.</li>' +
      '</ul><button type="button" class="btn lm-nut">👍 Em đã hiểu</button>';
    app.insertBefore(d, app.firstChild);
    d.querySelector('.lm-nut').onclick = function () { try { localStorage.setItem(k, '1'); } catch (e) { } d.remove(); if (typeof hcHen_ === 'function') hcHen_(); };
  } catch (e) { }
}
(function () {
  ['veToi', 'veLuyen'].forEach(function (ten) {
    var goc = window[ten]; if (typeof goc !== 'function') return;
    window[ten] = function () { var r = goc.apply(this, arguments); luatMoiVe_(); return r; };
  });
})();
