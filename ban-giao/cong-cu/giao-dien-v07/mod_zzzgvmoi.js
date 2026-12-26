/* ---------- Màn giáo viên kiểu mới (chỉ bản beta): thẻ đầu trang xanh, nút công cụ dạng viên thuốc, ô học sinh trắng gọn,
   Công cụ khác thành danh sách có dòng mô tả, thanh chuyển trang biểu tượng nét. CSS: mod_zzzgvmoi.css */
var GVM_BAT = true;
var GVM_ICON = {
  lop: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 14a6 6 0 0 1 3.5 6"/>',
  zoom: '<circle cx="12" cy="12" r="9"/><path d="M12 8v8M8 12h8"/>',
  ls: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5M12 7v5l3 2"/>',
  them: '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z"/>'
};
var GVM_ICON_CU = {
  de: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5Z"/><path d="M4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5"/><path d="M9 7h7M9 11h5"/>',
  exp: '<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9Z"/>',
  nopvo: '<path d="M4 8h3l2-3h6l2 3h3a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1Z"/><circle cx="12" cy="13.5" r="3.5"/>',
  kk: '<path d="M14.5 17.5 3 6V3h3l11.5 11.5"/><path d="m13 19 6-6M16 16l4 4M19 21l2-2"/>'
};
function gvmSvg_(d) { return '<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + d + '</svg>'; }
var GVM_MOTA = { de: 'Ngân hàng câu, bộ đề, giao đề, khiếu nại', exp: 'EXP từng em, thử thách tháng', nopvo: 'Duyệt ảnh vở ghi, BTVN, danh sách thiếu' };
function gvmNav_() {
  if (!GVM_BAT) return;
  Array.prototype.forEach.call(document.querySelectorAll('#nav button[data-gv]'), function (b) {
    var i = GVM_ICON[b.dataset.gv], o = b.querySelector('b');
    if (!i || !o || o.dataset.gvm) return;
    o.dataset.gvm = '1';
    o.innerHTML = '<svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + i + '</svg>';
  });
}
/* Công cụ khác thành thư mục: bấm thì xổ danh sách công cụ ngay trong menu (máy tính) hoặc bật lên trên thanh dưới (điện thoại), không mở màn riêng */
function gvmThuMuc_() {
  if (!GVM_BAT || !window.GV || !GV.man || GV.man.length < 2) return;
  var nav = $('nav'), nut = nav && nav.querySelector('button[data-gv="them"]'); if (!nut || nut.dataset.gvmTm) return;
  nut.dataset.gvmTm = '1';
  nut.classList.add('gvm-tm');
  nut.lastChild.nodeType === 3 ? (nut.lastChild.nodeValue = 'Công cụ khác') : nut.appendChild(document.createTextNode('Công cụ khác'));
  nut.insertAdjacentHTML('beforeend', '<i class="gvm-mui" aria-hidden="true">›</i>');
  nut.setAttribute('aria-expanded', 'false');
  var hop = document.createElement('div');
  hop.className = 'gvm-thu'; hop.id = 'gvmThu';
  hop.innerHTML = GV.man.map(function (m) {
    return '<button type="button" data-gvm="' + esc(m.id) + '"><span>' + (GVM_ICON_CU[m.id] ? gvmSvg_(GVM_ICON_CU[m.id]) : esc(m.icon)) + '</span>' + esc(m.ten) + '</button>';
  }).join('');
  nut.insertAdjacentElement('afterend', hop);
  var mo = function (bat) { nav.classList.toggle('gvm-mo', bat); nut.setAttribute('aria-expanded', bat ? 'true' : 'false'); };
  nut.onclick = function (e) { e.stopPropagation(); mo(!nav.classList.contains('gvm-mo')); };
  Array.prototype.forEach.call(hop.querySelectorAll('button'), function (b) {
    b.onclick = function (e) { e.stopPropagation(); if (window.innerWidth < 1100) mo(false); gvVao_('man:' + b.dataset.gvm); gvmDanh_(); };
  });
  document.addEventListener('click', function (e) { if (window.innerWidth < 1100 && !nav.contains(e.target)) mo(false); });
  gvmDanh_();
}
function gvmDanh_() {
  var t = window.GVS && GVS.tab || '';
  Array.prototype.forEach.call(document.querySelectorAll('#gvmThu button'), function (b) { b.classList.toggle('on', t === 'man:' + b.dataset.gvm); });
  if (t.indexOf('man:') === 0 && window.innerWidth >= 1100 && $('nav')) $('nav').classList.add('gvm-mo');
}
function gvmThem_() {
  if (!GVM_BAT) return;
  Array.prototype.forEach.call(document.querySelectorAll('#app .gv-mb'), function (b) {
    if (b.querySelector('small')) return;
    var m = GVM_MOTA[b.dataset.id];
    b.insertAdjacentHTML('beforeend', (m ? '<small>' + esc(m) + '</small>' : '') + '<i aria-hidden="true">›</i>');
  });
}
if (GVM_BAT) {
  document.documentElement.classList.add('gvm');
  if (typeof gvVeNav_ === 'function') { var gvmGocNav = gvVeNav_; gvVeNav_ = function () { var r = gvmGocNav.apply(this, arguments); gvmNav_(); gvmThuMuc_(); return r; }; }
  if (typeof gvVao_ === 'function') { var gvmGocVao = gvVao_; gvVao_ = function () { var r = gvmGocVao.apply(this, arguments); gvmDanh_(); return r; }; }
  if (typeof gvVeThem_ === 'function') { var gvmGocThem = gvVeThem_; gvVeThem_ = function () { var r = gvmGocThem.apply(this, arguments); gvmThem_(); return r; }; }
}
