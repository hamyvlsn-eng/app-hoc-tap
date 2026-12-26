/* Tà tu – Nhập ma: thẻ ở màn Tôi, chọn nhánh + ký khế ước, báo tẩu hoả / thiên kiếp, Ma giới.
   Dữ liệu: S.data.mod.TaTu (modDuLieuTaTu_); gọi máy chủ: modTaTuXem, modTaTuNhap, modTaTuBang. Hình + lời thoại: TTU (mod_tatu_hinh.js). */
var TTX = { cau: 0 };
var TTX_MON = { 'Vật lý': 'Lý', 'Hoá học': 'Hoá', 'Sinh học': 'Sinh' };
var TTX_THU = ['dragon_d', 'satan', 'matu', 'fox', 'blackhole', 'jiang'];

function ttxYeuCau_(L) { var n = L.cauMoiMon || 40; return n + ' câu Lý, ' + n + ' câu Hoá, ' + n + ' câu Sinh'; }
function ttxDl_() { return S.data && S.data.mod && S.data.mod.TaTu; }
function ttxNgay_(s) { s = String(s || ''); return s.slice(8, 10) + '/' + s.slice(5, 7); }
function ttxHinh_(br, cap, cls) {
  try {
    var u = typeof lvaUrl_ === 'function' ? lvaUrl_('ta_' + br, Math.max(0, Math.min(4, (Number(cap) || 1) - 1))) : '';
    if (u) return '<img class="ttu-ev ev-anh l-' + esc(br) + ' ' + esc(cls || '') + '" src="' + esc(u) + '" alt="" draggable="false" loading="lazy">';
    return TTU.ve(br, cap || 1, cls || '');
  } catch (e) { return ''; }
}

/* Lời thoại gốc viết cho app thói quen: đổi chữ cho hợp học sinh, bỏ câu nói về chạy bộ / đọc sách / thói quen */
function ttxDoi_(t, v) {
  if (!t) return '';
  t = String(t).replace(/\b(\d+)\s*XP\b/g, function (m, n) { return (n === '1000' ? v.phat : n === '150' || n === '250' || n === '400' ? v.thuong : n) + ' EXP'; })
    .replace(/\bXP\b/g, 'EXP').replace(/\btick\b/gi, 'làm').replace(/bảng việc/g, 'bảng luyện đề').replace(/bảng thói quen/g, 'bảng luyện đề')
    .replace(/2\/3 thói quen/g, 'đủ đề tuần').replace(/đủ 2\/3/g, 'đủ đề tuần').replace(/2\/3/g, 'đủ đề tuần').replace(/thói quen/g, 'đề luyện')
    .replace(/\{left\} việc/g, '{left} đề').replace(/\{day\}/g, v.day).replace(/\{left\}/g, v.left).replace(/\{kiep\}/g, v.kiep).replace(/\{test\}/g, v.test || 'luyện đề đạt cao');
  return t;
}
function ttxHop_(t) { return t && !/chạy bộ|đọc sách|cam kết|\{done\}|\{total\}|\{need2_3\}|đi bộ|ngủ trước|giờ ngủ|\{badge\}|sinh nhật|tuổi/i.test(t); }
function ttxCau_(br, cap, loai, v) {
  var S0 = (TTU.SAY || {})[br]; if (!S0) return '';
  var ds = [];
  if (loai && S0.sit && S0.sit[loai]) ds = S0.sit[loai].map(function (x) { return x[1]; });
  else ds = ((S0.v || [])[Math.max(0, Math.min(4, (cap || 1) - 1))] || []).slice();
  ds = ds.filter(ttxHop_);
  if (!ds.length) return '';
  return ttxDoi_(ds[Math.abs(TTX.cau) % ds.length], v);
}
function ttxRich_(t) {   /* "Người: … / Bóng: *…*" → xuống dòng, *…* in nghiêng */
  return esc(t).replace(/\s\/\s/g, '<br>').replace(/\*([^*]+)\*/g, '<i>$1</i>');
}

/* ---------- thẻ ở màn Tôi ---------- */
function ttxVeThe_() {
  var el = $('slot-toi-top'), t = ttxDl_();
  if (!el || !t || !t.bat) return;
  var box = document.getElementById('ttx-the');
  if (!box) { box = document.createElement('div'); box.id = 'ttx-the'; el.appendChild(box); }
  var h = '';
  if (t.dang && t.dang.choBatDau) {
    var b0 = TTU.BR[t.dang.br] || {};
    h = '<div class="ttx-card"><div class="ttx-row"><div class="ttx-pic">' + ttxHinh_(t.dang.br, 1) + '</div><div class="ttx-info">' +
      '<b class="ttx-tt">😈 Khế ước đã ký: ' + esc(b0.n || '') + '</b><small>Có hiệu lực từ 0 giờ ngày ' + ttxNgay_(t.dang.S) + '. Từ đó mỗi tuần luyện đủ ' +
      ttxYeuCau_(t.luat) + ' và đi học đủ buổi.</small></div></div></div>';
  } else if (t.dang) {
    h = ttxTheDang_(t);
  } else if (t.cho) {
    h = '<div class="ttx-card mo"><b class="ttx-tt">💀 Tẩu hoả nhập ma</b><small>' + esc(t.cuoi ? t.cuoi.ly : '') + '. Còn ' + t.cho + ' ngày nữa mới được nhập ma lại.</small></div>';
  } else if (t.duDk) {
    h = '<div class="ttx-card mo ttx-cua" role="button" tabindex="0"><div class="ttx-row"><div class="ttx-hang">' +
      TTX_THU.slice(0, 3).map(function (b) { return '<span>' + ttxHinh_(b, 5) + '</span>'; }).join('') + '</div><div class="ttx-info">' +
      '<b class="ttx-tt ttx-mau">Tà tu · Nhập ma</b><small>Chế độ khó, tự nguyện: EXP luyện đề x2, 6 nhánh ma đạo tiến hoá theo ngày trụ. Lỡ hẹn là tẩu hoả.</small>' +
      '<span class="ttx-nut">😈 Xem khế ước</span></div></div></div>';
  } else {
    h = '<div class="ttx-card khoa"><b class="ttx-tt">🔒 Tà tu · Nhập ma</b><small>Mở khi đạt cấp ' + t.dk.capVao + ' (em đang cấp ' + t.dk.cap + ') hoặc chuỗi luyện ' + t.dk.chuoiVao + ' ngày (em đang ' + t.dk.chuoi + ' ngày).</small></div>';
  }
  box.innerHTML = h;
  var cua = box.querySelector('.ttx-cua'); if (cua) cua.onclick = ttxMoKheUoc_;
  var pic = box.querySelector('.ttx-pic.noi');
  if (pic) pic.onclick = function () { TTX.cau++; ttxVeThe_(); };
  var ln = box.querySelector('[data-ttx=luyen]');
  if (ln) ln.onclick = function () { S.tab = 'luyen'; ve(); };
  var mg = box.querySelector('[data-ttx=ma]'); if (mg) mg.onclick = ttxMaGioi_;
  ttxBao_(t);
}

function ttxTheDang_(t) {
  var d = t.dang, B = TTU.BR[d.br] || {}, tu = d.tuan, k = d.kiep;
  var v = { day: d.tru, left: tu.cau ? (tu.monCo || []).filter(function (m) { return (tu.dem[m] || 0) < tu.canMon; }).length : Math.max(0, tu.can - tu.da), kiep: Math.max(0, k.con), phat: t.luat.phat, thuong: k.thuong,
    test: 'luyện đề đạt ' + k.pt + '%' + (k.can > 1 ? ' (' + k.can + ' lượt)' : '') };
  var noi = k.con === 0 ? ttxCau_(d.br, d.cap, 'ta_kiep', v) : k.bao ? ttxCau_(d.br, d.cap, 'ta_warn', v) : ttxCau_(d.br, d.cap, '', v);
  var mon = (tu.monCo.length ? tu.monCo : ['Vật lý']).map(function (m) {
    var n = tu.dem[m] || 0;
    if (tu.cau) return '<span class="' + (n >= tu.canMon ? 'ok' : '') + '">' + TTX_MON[m] + ' ' + Math.min(n, 999) + '/' + tu.canMon + '</span>';
    return '<span class="' + (n >= t.luat.soMoiMon ? 'ok' : '') + '">' + TTX_MON[m] + ' ' + Math.min(n, 9) + '/' + (tu.monCo.length > 1 ? t.luat.soMoiMon : tu.can) + '</span>';
  }).join('');
  var band = '';
  if (k.con === 0) band = '<div class="ttx-kiep now">⚡ Hôm nay độ thiên kiếp lần ' + k.n + ': ' + esc(v.test) + ' · vượt +' + k.thuong + ' EXP, trượt −' + t.luat.kiepPhat + ' EXP</div>';
  else if (k.bao) band = '<div class="ttx-kiep">⚡ ' + (k.con === 1 ? 'Ngày mai' : 'Còn ' + k.con + ' ngày tới') + ' thiên kiếp lần ' + k.n + ' (' + ttxNgay_(k.ngay) + '): ' + esc(v.test) + '</div>';
  return '<div class="ttx-card big"><div class="ttx-row"><div class="ttx-pic noi" title="Chạm để nghe nói">' + ttxHinh_(d.br, d.cap, 'big') + '</div><div class="ttx-info">' +
    '<span class="ttx-br">' + esc(B.ic || '😈') + ' ' + esc(B.n || '') + ' · <i>Tà cấp ' + d.cap + '</i></span>' +
    '<b class="ttx-st ttx-mau">' + esc((B.st || [])[d.cap] || '') + '</b>' +
    '<small>Ngày trụ thứ <b>' + d.tru + '</b> · EXP tà tu ' + (t.expTaTu >= 0 ? '+' : '') + t.expTaTu + '</small>' +
    '<div class="ttx-chk">Tuần này ' + tu.da + '/' + tu.can + (tu.cau ? ' câu' : ' đề') + ': ' + mon + '</div>' +
    (tu.xongHomNay ? '<small class="ok">' + (tu.cau ? '✓ Tuần này đã đủ câu' : '✓ Hôm nay đã luyện đạt') + '</small>' : (tu.goiY ? '<small>Hôm nay nên luyện: <b>' + esc(tu.goiY) + '</b></small>' : '')) +
    '</div></div>' + band +
    (noi ? '<div class="ttx-bub">' + ttxRich_(noi) + '</div>' : '') +
    '<div class="ttx-nuts">' + (tu.xongHomNay ? '' : '<button class="btn ttx-btn" data-ttx="luyen">📝 Luyện ngay</button>') + '<button class="btn ghost" data-ttx="ma">🏯 Ma giới</button></div></div>';
}

/* ---------- báo tẩu hoả (1 lần) ---------- */
function ttxBao_(t) {
  if (!t.cuoi || !t.cho) return;
  var k = 'ttx-bao-' + t.cuoi.S + '-' + t.cuoi.E;
  try { if (localStorage.getItem(k)) return; localStorage.setItem(k, '1'); } catch (e) { return; }
  var v = { day: t.cuoi.tru || 0, left: 0, kiep: 0, phat: t.luat.phat, thuong: 0 };
  var noi = ttxCau_(t.cuoi.br, t.cuoi.cap || 1, 'ta_fall', v);
  ttxHop_Modal('<div class="ttx-modal-h">' + ttxHinh_(t.cuoi.br, t.cuoi.cap || 1) + '</div><h3 class="ttx-mau">Tẩu hoả nhập ma</h3><p>' + esc(t.cuoi.ly) + '.</p>' +
    (noi ? '<div class="ttx-bub">' + ttxRich_(noi) + '</div>' : '') + '<p class="muted small">Em về chính đạo, trừ tối đa ' + t.luat.phat + ' EXP (không tụt quá 1 cấp). ' + t.luat.cho + ' ngày sau có thể nhập ma lại.</p>');
}

function ttxHop_Modal(html) {
  var o = document.createElement('div'); o.className = 'ttx-bk';
  o.innerHTML = '<div class="ttx-modal"><button class="ttx-x" aria-label="Đóng">✕</button>' + html + '</div>';
  document.body.appendChild(o);
  var dong = function () { if (o.parentNode) o.parentNode.removeChild(o); };
  o.onclick = function (e) { if (e.target === o) dong(); };
  o.querySelector('.ttx-x').onclick = dong;
  return { el: o, dong: dong };
}

/* ---------- chọn nhánh + ký khế ước ---------- */
function ttxMoKheUoc_() {
  var t = ttxDl_(); if (!t) return;
  var L = t.luat, chon = '';
  var m = ttxHop_Modal('<h3 class="ttx-mau" style="margin-top:0">😈 Khế ước Tà tu</h3>' +
    '<div class="ttx-luat"><b>Luật</b><ul>' +
    '<li>Mỗi tuần luyện đủ <b>' + ttxYeuCau_(L) + '</b> (chỉ tính câu của lượt đạt từ ' + L.pt + '%; làm ngày nào, môn nào trước cũng được). Chốt 12 giờ trưa thứ Hai.</li>' +
    '<li>Buổi học trong tuần: có mặt, không thiếu vở, BTVN từ 50%.</li>' +
    '<li>Thưởng: <b>EXP luyện đề x2</b>. Cứ 5 ngày trụ lên 1 tà cấp, nhân vật tiến hoá.</li>' +
    '<li>Thiên kiếp mỗi 10 ngày: luyện đạt ' + L.ptKiep + '%. Vượt được thưởng, trượt −' + L.kiepPhat + ' EXP; trượt 2 kiếp liền là tẩu hoả.</li>' +
    '<li>Lỡ hẹn là <b>tẩu hoả</b>: −' + L.phat + ' EXP (không tụt quá 1 cấp), về chính đạo, ' + L.cho + ' ngày sau mới được vào lại.</li>' +
    '<li>Ký rồi <b>không tự thoát</b>, không đổi nhánh. Khế ước có hiệu lực từ 0 giờ ngày mai.</li></ul></div>' +
    '<b>Chọn nhánh ma đạo</b><div class="ttx-nhanh">' + TTX_THU.map(function (b) {
      var B = TTU.BR[b] || {};
      return '<button class="ttx-nh" data-br="' + b + '"><span class="ttx-nh-h">' + ttxHinh_(b, 1) + '</span><b>' + esc(B.ic + ' ' + B.n) + '</b><small>' + esc(B.tag || '') + '</small></button>';
    }).join('') + '</div><div id="ttxXem"></div>' +
    '<button class="btn ttx-btn ttx-ky" id="ttxKy" disabled>🩸 Ký khế ước bằng máu</button>');
  var el = m.el;
  Array.prototype.forEach.call(el.querySelectorAll('.ttx-nh'), function (b) {
    b.onclick = function () {
      chon = b.dataset.br;
      Array.prototype.forEach.call(el.querySelectorAll('.ttx-nh'), function (x) { x.classList.toggle('on', x === b); });
      var B = TTU.BR[chon] || {};
      el.querySelector('#ttxXem').innerHTML = '<div class="ttx-tienhoa">' + [1, 2, 3, 4, 5].map(function (k) {
        return '<div><span>' + ttxHinh_(chon, k) + '</span><small>' + esc((B.st || [])[k] || '') + '</small></div>'; }).join('') + '</div>';
      el.querySelector('#ttxKy').disabled = false;
    };
  });
  el.querySelector('#ttxKy').onclick = function () {
    if (!chon) return;
    var B = TTU.BR[chon] || {};
    if (!confirm('Ký khế ước nhánh ' + B.n + '? Ký rồi không tự thoát được, chỉ ra khi tẩu hoả.')) return;
    var k = this; k.disabled = true; k.textContent = 'Đang ký…';
    call('modTaTuNhap', [S.token, chon]).then(function (r) {
      S.data.mod = S.data.mod || {}; S.data.mod.TaTu = r; m.dong(); toast('😈 Đã ký khế ước ' + B.n + '. Hiệu lực từ 0 giờ ngày mai.'); ttxVeThe_();
    }).catch(function (e) { k.disabled = false; k.textContent = '🩸 Ký khế ước bằng máu'; toast('⚠️ ' + (e.message || e)); });
  };
}

/* ---------- Ma giới ---------- */
function ttxMaGioi_() {
  var m = ttxHop_Modal('<h3 class="ttx-mau" style="margin-top:0">🏯 Ma giới</h3><div id="ttxMg" class="muted small">Đang tải…</div>');
  call('modTaTuBang', [S.token]).then(function (ds) {
    var me = S.data && S.data.hs && S.data.hs.ma;
    m.el.querySelector('#ttxMg').innerHTML = ds.length ? ds.map(function (x, i) {
      var B = TTU.BR[x.br] || {};
      return '<div class="ttx-mg' + (x.ma === me ? ' toi' : '') + '"><span class="ttx-mg-n">' + (i + 1) + '</span><span class="ttx-mg-h">' + ttxHinh_(x.br, x.cap) + '</span>' +
        '<div class="sp"><b>' + esc(x.ten) + (x.ma === me ? ' (em)' : '') + '</b><small>' + esc((B.st || [])[x.cap] || B.n || '') + ' · ' + esc(x.lop) + '</small></div><b>' + x.tru + ' ngày</b></div>';
    }).join('') : 'Chưa ai nhập ma.';
  }).catch(function (e) { m.el.querySelector('#ttxMg').textContent = '⚠️ ' + (e.message || e); });
}

onHook('sau_ve', function (man) { if (man === 'toi') ttxVeThe_(); });
