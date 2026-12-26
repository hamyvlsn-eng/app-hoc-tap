/* ===== Sneak peek: bộ linh vật Chú Thuật Sư – phần thưởng cho em đạt 700 EXP trong tháng 12/2026 ===== */
var SNEAK = { khoa: 'sneak:cts:202612', moc: 700, lv: 'mmxoh594p', tu: '2026-12-21', het: '2026-12-31' };   /* hiện từ 'tu' tới hết 'het' */
function sneakVe_() {
  try {
    if (!S.data || !S.data.hs || S.gv || document.querySelector('#app .snk-the')) return;
    var nay = new Date(), ngay = nay.getFullYear() + '-' + ('0' + (nay.getMonth() + 1)).slice(-2) + '-' + ('0' + nay.getDate()).slice(-2);
    if (ngay < SNEAK.tu || ngay > SNEAK.het) return;
    var k = SNEAK.khoa + ':' + S.data.hs.ma;
    if (localStorage.getItem(k)) return;
    var app = document.getElementById('app'); if (!app) return;
    var xp = Math.max(0, Number(S.data.exp && S.data.exp.thangNay) || 0), dq = (((S.data.mod || {}).DacQuyen || {}).ds || []).filter(function (q) { return q.lv === SNEAK.lv; })[0];
    var dat = xp >= SNEAK.moc || !!(dq && dq.dat), pt = dat ? 100 : Math.min(100, Math.round(xp * 100 / SNEAK.moc));
    var u = typeof lvaUrl_ === 'function' ? lvaUrl_(SNEAK.lv, 0) : '';
    var d = document.createElement('div');
    d.className = 'card snk-the';
    d.innerHTML = '<div class="snk-h"><div class="snk-anh">' + (u ? '<img src="' + esc(u) + '" alt="" draggable="false">' : '<span>👹</span>') + '<b>?</b></div>' +
      '<div class="snk-tx"><div class="snk-nhan">🔮 LINH VẬT ĐỘC QUYỀN</div><div class="snk-ten"><b>Chú Thuật Sư</b> 👹</div>' +
      '<div class="snk-mo">Đạt <b>' + SNEAK.moc + ' EXP trước cuối tháng này (31/12)</b> để nhận linh vật độc quyền <b>Chú Thuật Sư</b>. Cô sẽ trao cho các em đạt mốc vào đầu tháng 1.</div></div></div>' +
      '<div class="snk-thanh"><i style="width:' + pt + '%"></i></div>' +
      '<div class="snk-so">' + (dat ? '🎉 Em đã đạt mốc! Cô sẽ trao linh vật vào đầu tháng 1 nhé.' : 'Tháng này em có <b>' + xp + '</b>/' + SNEAK.moc + ' EXP · còn ' + (SNEAK.moc - xp) + ' EXP') + '</div>' +
      '<button type="button" class="btn ghost snk-nut">Em đã biết 👀</button>';
    var lm = app.querySelector('.lm-the');
    if (lm && lm.nextSibling) app.insertBefore(d, lm.nextSibling); else app.insertBefore(d, app.firstChild);
    d.querySelector('.snk-nut').onclick = function () { try { localStorage.setItem(k, '1'); } catch (e) { } d.remove(); if (typeof hcHen_ === 'function') hcHen_(); };
  } catch (e) { }
}
(function () {
  ['veToi'].forEach(function (ten) {
    var goc = window[ten]; if (typeof goc !== 'function') return;
    window[ten] = function () { var r = goc.apply(this, arguments); sneakVe_(); return r; };
  });
})();
