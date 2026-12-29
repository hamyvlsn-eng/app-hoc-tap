/* ===== Chặn học sinh chép chữ (sao chép, cắt, bảng giữ-lâu); giáo viên và ô nhập không bị chặn ===== */
['copy', 'cut', 'contextmenu'].forEach(function (ten) {
  document.addEventListener(ten, function (e) {
    var app = document.getElementById('app'), t = e.target;
    if ((app && app.dataset.v === 'gv') || (t && t.closest && t.closest('input, textarea'))) return;
    e.preventDefault();
  }, true);
});
