/* ===== Huy hiệu đeo ở góc avatar: em chọn 1 huy hiệu đã đạt (thường hoặc bí mật), cả lớp thấy ở bảng xếp hạng =====
   Máy chủ: modHhDeo (ModHuyHieuAn.gs), d.mod.HuyHieuAn.deo, xepHang top[].hh. */
var HH_IC_THUONG = { CHUYEN_CAN: ['📅', 'Chuyên cần'], VO_DEP: ['📒', 'Vở đẹp'], BTVN_DU: ['📚', 'Không nợ bài'], DIEM_10: ['💯', 'Điểm 10'], CHUOI_7: ['🔥', 'Bền bỉ'], CAU_100: ['🎯', 'Trăm câu'], CAP_5: ['⭐', 'Cấp 5'] };
function hhIc_(ma) {
  if (!ma) return '';
  if (HH_IC_THUONG[ma]) return HH_IC_THUONG[ma][0];
  return (typeof FX_AN !== 'undefined' && FX_AN[ma] && FX_AN[ma].e) || '🏅';
}
function hhTen_(ma) { return HH_IC_THUONG[ma] ? HH_IC_THUONG[ma][1] : (typeof FX_AN !== 'undefined' && FX_AN[ma] && FX_AN[ma].ten) || ma; }
function hhGan_(el, ma) {
  if (!el) return;
  var cu = el.querySelector(':scope > .hh-deo'); if (cu) cu.remove();
  if (!ma) return;
  el.classList.add('hh-co');
  el.insertAdjacentHTML('beforeend', '<span class="hh-deo ' + hhHao_(ma) + '" title="' + esc(hhTen_(ma)) + '">' + hhIc_(ma) + '</span>');
}
function hhHao_(ma) { return HH_IC_THUONG[ma] ? 'hh-vang' : 'hh-tim'; }
function hhLvHtml_() {
  var ma = hhCuaToi_(); if (!ma) return '';
  return '<span class="lv-hh" title="' + esc(hhTen_(ma)) + '">' + hhIc_(ma) + '</span>';
}
function hhCuaToi_() { var m = S.data && S.data.mod && S.data.mod.HuyHieuAn; return (m && m.deo) || ''; }
function hhGanAvatar_() { hhGan_(document.getElementById('avt'), hhCuaToi_()); }
(function () {
  function hhLvGan_() {
    var b = hhLvHtml_();
    Array.prototype.forEach.call(document.querySelectorAll('.dl-the-lv, .evbig'), function (el) {
      var cu = el.querySelector(':scope > .lv-hh');
      if (cu && (!b || cu.outerHTML !== b)) { cu.remove(); cu = null; }
      if (b && !cu) { el.classList.add('hh-co'); el.insertAdjacentHTML('beforeend', b); }
    });
  }
  window.hhLvGan_ = hhLvGan_;
  var hhHen = 0;
  try { new MutationObserver(function () { clearTimeout(hhHen); hhHen = setTimeout(hhLvGan_, 60); }).observe(document.body, { childList: true, subtree: true }); } catch (e) { }
  if (typeof veToi === 'function') {
    var gocToi = veToi;
    veToi = function () {
      gocToi.apply(this, arguments);
      try {
        var d = S.data, deo = hhCuaToi_();
        hhGanAvatar_();
        var av = document.querySelectorAll('#app .card .who .av'); if (av.length) hhGan_(av[av.length - 1], deo);
        var sec = document.querySelector('#app .sec-hh'); if (!sec) return;
        var co = (d.huyHieu || []).filter(function (b) { return b.dat; }).map(function (b) { return b.ma; })
          .concat(((d.mod && d.mod.HuyHieuAn && d.mod.HuyHieuAn.ds) || []).map(function (h) { return h.ma; }));
        var hop = document.createElement('div');
        hop.className = 'card hh-chon';
        hop.innerHTML = co.length
          ? '<div class="sp"><b>🎖 Huy hiệu đeo ở avatar</b><div class="muted small">Cả lớp thấy ở bảng xếp hạng</div></div><select class="inp" id="hhDeo"><option value="">— Không đeo —</option>' +
            co.map(function (m) { return '<option value="' + esc(m) + '"' + (m === deo ? ' selected' : '') + '>' + hhIc_(m) + ' ' + esc(hhTen_(m)) + '</option>'; }).join('') + '</select>'
          : '<div class="sp"><b>🎖 Huy hiệu đeo ở avatar</b><div class="muted small">Đạt huy hiệu đầu tiên để đeo ở góc avatar cho cả lớp thấy nhé!</div></div>';
        sec.parentNode.insertBefore(hop, sec.nextSibling);
        var s = document.getElementById('hhDeo');
        if (s) s.onchange = function () {
          var v = s.value; s.disabled = true;
          call('modHhDeo', [S.token, v]).then(function (r) {
            S.data.mod = S.data.mod || {}; S.data.mod.HuyHieuAn = S.data.mod.HuyHieuAn || {}; S.data.mod.HuyHieuAn.deo = r.deo;
            hhGanAvatar_(); hhLvGan_(); var a2 = document.querySelectorAll('#app .card .who .av'); if (a2.length) hhGan_(a2[a2.length - 1], r.deo);
            toast(r.deo ? 'Đã đeo ' + hhIc_(r.deo) + ' ' + hhTen_(r.deo) + '!' : 'Đã tháo huy hiệu.');
          }).catch(function (e) { toast('⚠️ ' + (e.message || e)); s.value = deo; }).then(function () { s.disabled = false; });
        };
      } catch (e) { }
    };
  }
  if (typeof call === 'function') {
    /* BỌC call: các tệp mod_*.js nạp theo thứ tự tên, lớp bọc sau gọi lớp trước. Bọc ở: mod_hhdeo.js (gửi kèm huy hiệu đang đeo); mod_tgcau.js (ghi thời gian từng câu); mod_thachdau.js (lượt thách đấu) */
    var gocCall = call;
    call = function (fn) {
      var p = gocCall.apply(this, arguments);
      if (fn === 'xepHang') p.then(function (r) { setTimeout(function () { hhTrangTriXh_(r); }, 0); });
      return p;
    };
  }
  function hhTrangTriXh_(r) {
    try {
      hhGanAvatar_();
      var b = r[S.xh && S.xh.pham] || r.lop, top = b.top || [];
      var pd = document.querySelectorAll('#xhBody .podium .pd'), bu = [top[1], top[0], top[2]];
      Array.prototype.forEach.call(pd, function (el, i) { if (bu[i]) hhGan_(el.querySelector('.pav'), bu[i].hh); });
      var hang = document.querySelectorAll('#xhBody .card:not(.podium):not(.xh-an) > .rank'), sau = top.slice(3);
      Array.prototype.forEach.call(hang, function (el, i) { if (sau[i]) hhGan_(el.querySelector('.xh-lv') || el.querySelector('.n'), sau[i].hh); });
    } catch (e) { }
  }
})();
