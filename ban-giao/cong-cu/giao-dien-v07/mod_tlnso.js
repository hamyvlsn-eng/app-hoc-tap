/* ===== Câu trả lời ngắn: chỉ được nhập số =====
   Em gõ thêm chữ / đơn vị ("có 3 lớp", "12 cm") thì báo đỏ ngay dưới ô và chưa cho sang câu khác / nộp bài,
   tới khi ô chỉ còn con số. (Máy chủ vẫn chấm theo số nếu lỡ lọt.) */
var TLN_SO_RE = /^\s*-?\d+([.,]\d+)?\s*$/;
function tlnSoLoi_() {
  var o = document.getElementById('iTln');
  return o && o.value.trim() && !TLN_SO_RE.test(o.value) ? o : null;
}
function tlnSoBao_() {
  var o = document.getElementById('iTln'); if (!o) return;
  var b = document.getElementById('tlnSoBao'), loi = tlnSoLoi_();
  o.classList.toggle('tln-loi', !!loi);
  if (!loi) { if (b) b.remove(); return; }
  if (!b) { b = document.createElement('div'); b.id = 'tlnSoBao'; b.className = 'tln-bao'; o.insertAdjacentElement('afterend', b); }
  b.textContent = '⚠️ Chỉ ghi con số, không ghi chữ hay đơn vị (VD: 3 hoặc 1,5).';
}
document.addEventListener('input', function (e) { if (e.target && e.target.id === 'iTln') tlnSoBao_(); }, true);
document.addEventListener('click', function (e) {
  var t = e.target && e.target.closest ? e.target.closest('#bSau, #bTruoc, #bNop, [data-qi]') : null;
  if (!t || !tlnSoLoi_()) return;
  e.preventDefault(); e.stopImmediatePropagation();
  tlnSoBao_(); var o = tlnSoLoi_(); if (o) { o.focus(); o.classList.remove('hu-lac'); void o.offsetWidth; o.classList.add('hu-lac'); }
  toast('⚠️ Ô đáp số chỉ ghi con số thôi em nhé.');
}, true);
document.addEventListener('keydown', function (e) {
  if ((e.key === 'Enter' || e.key === 'ArrowRight' || e.key === 'ArrowLeft') && e.target && e.target.id === 'iTln' && tlnSoLoi_()) {
    e.preventDefault(); e.stopImmediatePropagation(); tlnSoBao_(); toast('⚠️ Ô đáp số chỉ ghi con số thôi em nhé.');
  }
}, true);
onHook('sau_ve', function () { tlnSoBao_(); });
