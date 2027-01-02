/* ---------- Khung Trò chơi (tiền tố tc-) — chỉ bản beta. Công cụ khác → 🎮 Trò chơi.
   Trò mới: TC_TRO.push({ id, icon, ten, mota, ve(el), dung() }) trong mô-đun của trò. Cài đặt đã chọn nhớ bằng tcNho_(id, o). ---------- */
var TC_TRO = [];
var TC_SAP = [['🧟', 'Sinh tồn'], ['🎣', 'Câu cá']];
function tcNho_(id, o) {
  try {
    if (o) localStorage.setItem('tc_' + id, JSON.stringify(o));
    return o || JSON.parse(localStorage.getItem('tc_' + id)) || {};
  } catch (e) { return o || {}; }
}
function tcDung_() { TC_TRO.forEach(function (t) { if (t.dung) t.dung(); }); }
function tcVe_(el) {
  tcDung_();
  el.innerHTML = '<div class="gv-top"><div class="gv-ten"><small>👩‍🏫 ' + esc(GVS.ten) + '</small><h2>🎮 Trò chơi</h2></div></div><div class="tc-ds">' +
    TC_TRO.map(function (t) { return '<button type="button" class="tc-the" data-tro="' + t.id + '" title="' + esc(t.mota) + '"' + (t.khoa ? ' disabled' : '') + '><span>' + t.icon + '</span><b>' + esc(t.ten) + '</b><small>' + (t.khoa ? '🔒 Đã khoá' : esc(t.mota)) + '</small></button>'; }).join('') +
    TC_SAP.map(function (t) { return '<button type="button" class="tc-the" disabled><span>' + t[0] + '</span><b>' + t[1] + '</b><small>Sắp có</small></button>'; }).join('') + '</div>';
  Array.prototype.forEach.call(el.querySelectorAll('[data-tro]'), function (b) {
    b.onclick = function () { TC_TRO.filter(function (t) { return t.id === b.dataset.tro; })[0].ve(el); };
  });
}
if (window.GV && GV.man) {   /* 1.23.0: chính thức chỉ có Biệt đội Mèo */
  GV.man.push({ id: 'choi', icon: '🎮', ten: 'Trò chơi', ve: tcVe_ });
  if (typeof GVM_ICON_CU !== 'undefined') {
    GVM_ICON_CU.choi = '<rect x="2" y="7" width="20" height="11" rx="5"/><path d="M7 10.5v4M5 12.5h4"/><circle cx="15.5" cy="11.5" r="1"/><circle cx="18" cy="14" r="1"/>';
    GVM_MOTA.choi = LA_BETA ? 'Đua xe, Rương vàng, Biệt đội Mèo' : 'Biệt đội Mèo';
  }
}
/* rời màn Trò chơi thì các trò ngừng hỏi máy chủ */
if (typeof gvVao_ === 'function') { var tcGocVao = gvVao_; gvVao_ = function (tab) { if (tab !== 'man:choi') tcDung_(); return tcGocVao.apply(this, arguments); }; }
