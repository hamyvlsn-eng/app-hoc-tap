/* ===== Chặn học sinh chép chữ (sao chép, cắt, bảng giữ-lâu); giáo viên và ô nhập không bị chặn ===== */
var CHUDE_MO = true;   /* chữ to, chặn chép, nút câu nhỏ: đã up 1.21.2 (30/12) */
if (CHUDE_MO) { document.documentElement.classList.add('chude');
['copy', 'cut', 'contextmenu'].forEach(function (ten) {
  document.addEventListener(ten, function (e) {
    var app = document.getElementById('app'), t = e.target;
    if ((app && app.dataset.v === 'gv') || (t && t.closest && t.closest('input, textarea'))) return;
    e.preventDefault();
  }, true);
});
}
