/* ===== Ảnh linh vật tự vẽ + linh vật cô tự thêm (trang quản trị → tab 🐉 Ảnh linh vật) =====
   Máy chủ: modLvDs() = { anh: { dragon: { "0": url, "4": url }, mxxx: {…} }, moi: [{ id, n, ic, st[10] }] }.
   Ảnh mức k dùng cho mức k trở lên. Linh vật / mức chưa có ảnh: giữ hình vẽ sẵn (LVH.evo).
   Nhớ bản gần nhất trên máy để mở app là có ảnh ngay. */
var LVA = {}, LVM = [];
try { var lvc0 = JSON.parse(localStorage.getItem('lv_ds') || 'null'); if (lvc0) { LVA = lvc0.anh || {}; LVM = lvc0.moi || []; } else LVA = JSON.parse(localStorage.getItem('lv_anh') || '{}') || {}; } catch (e) { LVA = {}; LVM = []; }
var LVA_GOC = {};
function lvaUrl_(line, k) {
  var m = LVA && LVA[line]; if (!m) return '';
  var tot = -1;
  Object.keys(m).forEach(function (x) { var n = Number(x); if (n <= k && n > tot && m[x]) tot = n; });
  if (tot < 0 && !LVA_GOC[line]) Object.keys(m).forEach(function (x) { var n = Number(x); if (m[x] && (tot < 0 || n < tot)) tot = n; });
  return tot >= 0 ? m[String(tot)] : '';
}
/* đưa linh vật mới vào danh sách chọn / bảng tên */
function lvaDangKy_() {
  if (!window.LVH || !LVH.LINES) return;
  LVM.forEach(function (x) {
    if (!x || !x.id || LVA_GOC[x.id]) return;
    LVH.LINES[x.id] = { g: 'moi', n: x.n, ic: x.ic || '⭐', st: (x.st || []).slice(0, 10) };
    if (typeof LV_DS !== 'undefined' && LV_DS.indexOf(x.id) < 0) LV_DS.push(x.id);
    if (typeof LV_XUNG !== 'undefined') LV_XUNG[x.id] = x.n;
  });
}
(function () {
  if (!window.LVH || !LVH.evo) return;
  Object.keys(LVH.LINES).forEach(function (k) { LVA_GOC[k] = 1; });
  lvaDangKy_();
  /* BỌC LVH.evo: các tệp mod_*.js nạp theo thứ tự tên, lớp bọc sau gọi lớp trước. Bọc ở: mod_lv0moi.js (hình linh vật mới); mod_lvanh.js (ảnh cô tự tải lên, ưu tiên nhất) */
  var cu = LVH.evo;
  LVH.evo = function (line, skin, k, cls) {
    var u = lvaUrl_(line, Math.max(0, Math.min(9, Number(k) || 0)));
    if (u) return '<img class="ev ev-anh l-' + esc(line) + ' k' + (Number(k) || 0) + ' ' + esc(cls || '') + '" src="' + esc(u) + '" alt="" draggable="false" loading="lazy">';
    if (!LVA_GOC[line]) { var L = LVH.LINES[line]; return '<span class="ev ev-emo ' + esc(cls || '') + '">' + esc((L && L.ic) || '🥚') + '</span>'; }
    return cu.apply(this, arguments);
  };
  setTimeout(function () {
    if (typeof call !== 'function') return;
    call('modLvDs', []).then(function (r) {
      r = r || {};
      var moiS = JSON.stringify({ anh: r.anh || {}, moi: r.moi || [] });
      if (moiS === JSON.stringify({ anh: LVA, moi: LVM })) return;
      LVA = r.anh || {}; LVM = r.moi || [];
      try { localStorage.setItem('lv_ds', moiS); } catch (e) { }
      lvaDangKy_();
      try { if (window.S && S.token && S.tab === 'toi' && typeof ve === 'function' && !S.de) ve(); } catch (e) { }
    }).catch(function () { });
  }, 800);
})();
