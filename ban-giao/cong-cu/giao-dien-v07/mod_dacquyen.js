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
    return dqHopMo_(q);   /* 1.23.0: chính thức cũng dùng hộp chúc mừng */
    fxHangVao({ e: q.ic || '🎁', ten: q.ten, nhan: '🔓 LINH VẬT ĐỘC QUYỀN',
      thoai: ['Chúc mừng em đã đạt ' + q.exp + ' EXP – vượt mốc ' + q.moc + '!', 'Vào màn Tôi → Linh vật để chọn ' + q.ten + ' nhé.'] });
  });
}
/* Bản beta: hộp chúc mừng có hình linh vật + nút chọn luôn (không phải tự tìm trong màn Tôi) */
function dqHopMo_(q) {
  var L = window.LVH && LVH.LINES && LVH.LINES[q.lv], hinh = '', muc = 0;
  try { muc = typeof lvMuc === 'function' ? lvMuc(S.data.cap.cap) : 0; } catch (e) { muc = 0; }
  var url = typeof lvaUrl_ === 'function' ? lvaUrl_(q.lv, muc) : '';
  if (url) hinh = '<div class="dq-xem"><img src="' + esc(url) + '" alt="' + esc(q.ten) + '"></div>';
  else try { if (L) { var k = typeof lvMuc === 'function' ? lvMuc(S.data.cap.cap) : 0; hinh = '<div class="lv-xem dq-xem">' + LVH.evfx(q.lv, k, LVH.evo(q.lv, 'base', k)) + '</div>'; } } catch (e) { hinh = ''; }
  if (!hinh) hinh = '<div class="fx-hh">' + (q.ic || '🎁') + '</div>';
  var dang = typeof lvMa === 'function' && lvMa() === q.lv;
  hienOver('<div class="dq-hop">' + hinh + '<div class="muted fx-nhan">🔓 LINH VẬT ĐỘC QUYỀN</div><h2>' + esc(q.ten) + '</h2>' +
    '<p class="fx-thoai">Chúc mừng em đã đạt ' + q.exp + ' EXP trong tháng – vượt mốc ' + q.moc + '!</p>' +
    '<p class="fx-thoai">Chỉ những bạn đạt mốc mới có linh vật này.</p>' +
    (dang ? '<button class="btn" data-dong="huy" style="margin-top:14px;min-width:200px">Tuyệt vời</button>'
      : '<button class="btn" data-dong="ok" style="margin-top:14px;min-width:220px">✨ Chọn ' + esc(q.ten) + ' ngay</button><br><button class="btn ghost" data-dong="huy" style="margin-top:8px">Để sau</button>') +
    '</div>', function (v) {
    if (v !== 'ok') return;
    var xong = function (r) {
      S.data.mod = S.data.mod || {}; S.data.mod.LinhVat = S.data.mod.LinhVat || {}; S.data.mod.LinhVat.linhVat = r.linhVat;
      try { luu('data', S.data); } catch (e) { }
      if (window.LVH) LVH.doi = false;
      toast((q.ic || '✨') + ' Em đã có ' + q.ten + '!'); ve();
    };
    if (window.DEMO_CALL) return xong({ linhVat: q.lv });
    call('modLinhVatChon', [S.token, q.lv]).then(xong).catch(function (e) { toast('Chưa chọn được: ' + (e.message || e) + '. Em vào Tôi → Đổi linh vật nhé.'); });
  });
  try { if (typeof fxPhao === 'function') fxPhao(true); if (typeof fxSfx === 'function') { fxSfx('twinkle'); setTimeout(function () { fxSfx('fanfare'); }, 450); } } catch (e) { }
}
(function () {
  if (typeof onHook === 'function') onHook('sau_ve', function () { try { dqDangKy_(); dqChucMung_(); } catch (e) { } });
})();
