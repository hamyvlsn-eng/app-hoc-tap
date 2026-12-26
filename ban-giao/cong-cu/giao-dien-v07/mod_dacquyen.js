/* ===== Linh vật đặc quyền (máy chủ: ModDacQuyen.gs) =====
   d.mod.DacQuyen = { ds: [{ id, lv, ten, ic, moc, trao, dat, exp, mo }], lv: [{ id, n, ic, st }] }
   - lv: linh vật đã mở cho riêng em → thêm vào danh sách chọn linh vật (em khác không có).
   - Lần đầu thấy mo = true: popup chúc mừng (nhớ theo em: dq:mo:<id>:<ma>). */
function dqDuLieu_() { try { return (S.data && S.data.mod && S.data.mod.DacQuyen) || null; } catch (e) { return null; } }
function dqDangKy_() {
  var d = dqDuLieu_(); if (!d || !d.lv || !d.lv.length || !window.LVH || !LVH.LINES) return;
  d.lv.forEach(function (x) {
    if (!x || !x.id) return;
    LVH.LINES[x.id] = { g: 'moi', n: x.n, ic: x.ic || '⭐', st: (x.st || []).slice(0, 10) };
    if (typeof LV_DS !== 'undefined' && LV_DS.indexOf(x.id) < 0) LV_DS.push(x.id);
    if (typeof LV_XUNG !== 'undefined') LV_XUNG[x.id] = x.n;
  });
}
function dqChucMung_() {
  var d = dqDuLieu_(); if (!d || !d.ds || !S.data.hs || typeof fxHangVao !== 'function') return;
  d.ds.forEach(function (q) {
    if (!q.mo) return;
    var k = 'dq:mo:' + q.id + ':' + S.data.hs.ma;
    try { if (localStorage.getItem(k)) return; localStorage.setItem(k, '1'); } catch (e) { return; }
    fxHangVao({ e: q.ic || '🎁', ten: q.ten, nhan: '🔓 LINH VẬT ĐỘC QUYỀN',
      thoai: ['Chúc mừng em đã đạt ' + q.exp + ' EXP – vượt mốc ' + q.moc + '!', 'Vào màn Tôi → Linh vật để chọn ' + q.ten + ' nhé.'] });
  });
}
(function () {
  if (typeof onHook === 'function') onHook('sau_ve', function () { try { dqDangKy_(); dqChucMung_(); } catch (e) { } });
})();
