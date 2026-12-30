/* ---------- Giao diện mới (bản beta): kiểu Tailwind, phông Be Vietnam Pro, thanh chuyển trang biểu tượng nét ----------
   Chỉ bật ở bản beta (đường dẫn /beta/) hoặc tệp thử trên máy; bản chính thức giữ nguyên. CSS: mod_zzgdm.css (html.gdm). */
var GDM_BAT = true;   /* giao diện mới: mở từ 1.17.0 */
var GDM_ICON = {
  toi: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  lop: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 14a6 6 0 0 1 3.5 6"/>',
  hoc: '<path d="M8 21h8M12 17v4M7 4h10v6a5 5 0 0 1-10 0Z"/><path d="M17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3"/>',
  luyen: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/>'
};
function gdmNav_() {
  Array.prototype.forEach.call(document.querySelectorAll('#nav button[data-tab]'), function (b) {
    var i = GDM_ICON[b.dataset.tab], o = b.querySelector('b');
    if (!i || !o || o.dataset.gdm) return;
    o.dataset.gdm = '1';
    o.innerHTML = '<svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + i + '</svg>';
  });
}
if (GDM_BAT) {
  document.documentElement.classList.add('gdm');
  try {
    var gdmL = document.createElement('link');
    gdmL.rel = 'stylesheet';
    gdmL.href = 'https:/' + '/fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;500;600;700;800&display=swap';
    document.head.appendChild(gdmL);
  } catch (e) { }
  gdmNav_();
  onHook('sau_ve', function () { gdmNav_(); });
}

/* ---------- Hộp cài đặt (⚙️): gom nút âm thanh, bật/tắt thông báo trên máy và sáng/tối thành các dòng có công tắc ----------
   Chuông 🔔 giữ lại để mở hộp thông báo (tin mới). */
function gdmCongTac_(id, nhan, phu, bat) {
  return '<div class="gdm-dong"><div class="sp"><b>' + nhan + '</b>' + (phu ? '<small>' + phu + '</small>' : '') + '</div>' +
    '<button type="button" role="switch" aria-checked="' + (bat ? 'true' : 'false') + '" aria-label="' + nhan + '" class="gdm-ct' + (bat ? ' bat' : '') + '" id="' + id + '"><i></i></button></div>';
}
function gdmVeCaiDat_() {
  var p = $('gdmHop'); if (!p) return;
  var toi = document.documentElement.getAttribute('data-theme') !== 'light';
  var day = typeof TB !== 'undefined' && !!TB.day, am = typeof FX !== 'undefined' && !!FX.on;
  p.querySelector('.gdm-ds').innerHTML =
    gdmCongTac_('gdmAm', 'Âm thanh', 'Tiếng hiệu ứng khi làm bài, nhận điểm', am) +
    gdmCongTac_('gdmDay', 'Thông báo trên máy này', 'Báo lên điện thoại / máy tính kể cả khi không mở app', day) +
    gdmCongTac_('gdmToi', 'Chế độ tối', 'Nền tối, dịu mắt buổi tối', toi);
  $('gdmAm').onclick = function () { if (typeof FX === 'undefined') return; FX.on = !FX.on; luu('fx_snd', FX.on ? 1 : 0); if (typeof fxNutTieng === 'function') fxNutTieng(); if (FX.on && typeof fxSfx === 'function') fxSfx('pop'); gdmVeCaiDat_(); };
  $('gdmDay').onclick = function () { gdmDongCaiDat_(); if (typeof tbBam_ === 'function') tbBam_(); };
  $('gdmToi').onclick = function () { if (typeof datNen === 'function') datNen(toi ? 'light' : 'dark', true); gdmVeCaiDat_(); };
}
function gdmDongCaiDat_() { var p = $('gdmHop'); if (p) p.remove(); document.removeEventListener('pointerdown', gdmNgoai_, true); }
function gdmNgoai_(e) { var p = $('gdmHop'), b = $('gdmCai'); if (p && !p.contains(e.target) && !(b && b.contains(e.target))) gdmDongCaiDat_(); }
function gdmMoCaiDat_() {
  if ($('gdmHop')) { gdmDongCaiDat_(); return; }
  var p = document.createElement('div'); p.id = 'gdmHop'; p.className = 'gdm-hop';
  p.setAttribute('role', 'dialog'); p.setAttribute('aria-label', 'Cài đặt');
  p.innerHTML = '<div class="gdm-dau"><b>Cài đặt</b><button type="button" class="gdm-x" aria-label="Đóng">✕</button></div><div class="gdm-ds"></div>';
  document.body.appendChild(p);
  var b = $('gdmCai'); if (b) { var r = b.getBoundingClientRect(), w = Math.min(360, innerWidth - 20); p.style.top = Math.max(10, Math.round(r.bottom + 8)) + 'px'; p.style.right = 'auto'; p.style.left = Math.round(Math.max(10, Math.min(innerWidth - w - 10, r.right - w))) + 'px'; }
  p.querySelector('.gdm-x').onclick = gdmDongCaiDat_;
  setTimeout(function () { document.addEventListener('pointerdown', gdmNgoai_, true); }, 0);
  gdmVeCaiDat_();
}
function gdmNutCaiDat_() {
  var s = $('slot-brand'); if (!s || $('gdmCai')) return;
  var b = document.createElement('button');
  b.id = 'gdmCai'; b.type = 'button'; b.className = 'themebtn gdm-cai'; b.title = 'Cài đặt'; b.setAttribute('aria-label', 'Cài đặt');
  b.innerHTML = '<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z"/></svg>';
  b.onclick = gdmMoCaiDat_;
  s.appendChild(b);
}
if (GDM_BAT) {
  gdmNutCaiDat_();
  onHook('sau_ve', function () { gdmNutCaiDat_(); });
}

/* chuông 🔔 (hộp thông báo) cũng thành biểu tượng nét */
if (GDM_BAT && typeof htVeNut_ === 'function') {
  /* BỌC htVeNut_: các tệp mod_*.js nạp theo thứ tự tên, lớp bọc sau gọi lớp trước. Bọc ở: mod_thongbao_hop.js (gốc); mod_zzgdm.js #1 (chuông nét); mod_zzgdm.js #2 (cộng số thẻ cập nhật) */
  var gdmGocChuong_ = htVeNut_;
  htVeNut_ = function () {
    gdmGocChuong_.apply(this, arguments);
    var b = $('tbBtn'); if (!b) return;
    b.innerHTML = b.innerHTML.replace('🔔', '<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg>');
    b.style.color = 'var(--ink)';
  };
  htVeNut_();
}

/* ---------- Bước 2: màn Tôi theo mockup (thẻ chào xanh, 3 ô số, nhiệm vụ lên trên) ---------- */
var GDM_IC = {
  lua: '<path d="M12 2c1 4 6 6 6 12a6 6 0 0 1-12 0c0-3 2-5 3-6 0 2 1 3 2 3 0-3-1-6 1-9Z"/>',
  lich: '<rect x="3" y="4" width="18" height="17" rx="2"/><path d="M8 2v4M16 2v4M3 10h18"/>',
  sach: '<path d="M4 19.5V5a2 2 0 0 1 2-2h14v18H6.5A2.5 2.5 0 0 1 4 18.5"/><path d="M8 7h8M8 11h6"/>'
};
function gdmSvg_(k, n) { return '<svg aria-hidden="true" width="' + (n || 18) + '" height="' + (n || 18) + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + GDM_IC[k] + '</svg>'; }
function gdmToi_() {
  var app = $('app'), d = S.data;
  if (!app || app.dataset.v !== 'toi' || !d || !d.cap || !d.exp) return;
  var c = d.cap, tong = d.exp.tong, pt = c.mocSau > c.moc ? Math.max(0, Math.min(1, (tong - c.moc) / (c.mocSau - c.moc))) : 0;
  var ln = typeof lvMa === 'function' ? lvMa() : '', anh = '';
  if (ln && window.LVH) { try { anh = LVH.evo(ln, 'base', lvMuc(c.cap)); } catch (e) { anh = ''; } }
  if (!anh) anh = '<b class="gdm-chu">' + esc(String(d.hs.hoTen || '?').trim().split(/\s+/).pop().charAt(0).toUpperCase()) + '</b>';
  var hero = app.querySelector('.gdm-hero');
  if (!hero) { hero = document.createElement('section'); hero.className = 'gdm-hero'; }
  if (app.firstChild !== hero) app.insertBefore(hero, app.firstChild);
  hero.innerHTML = '<div class="gdm-h1"><span class="gdm-av">' + anh + '</span><div class="gdm-ten"><small>Xin chào</small><b>' + esc(d.hs.hoTen || '') + '</b></div>' +
    '<span class="gdm-cap">Cấp ' + c.cap + '</span></div>' +
    '<div class="gdm-h2"><span>Tổng EXP</span><span>' + Math.max(0, c.mocSau - tong) + ' EXP nữa lên Cấp ' + (c.cap + 1) + '</span></div>' +
    '<div class="gdm-so">' + tong + '</div><div class="gdm-thanh"><i style="width:' + Math.round(pt * 100) + '%"></i></div>';
  var lv = app.querySelector('.lvcard'); if (lv) lv.style.display = 'none';
  var g = app.querySelector('.grid3');
  if (g && !g.classList.contains('gdm-o3')) {
    g.classList.add('gdm-o3');
    g.innerHTML = [['lua', 'vang', d.exp.chuoi, 'ngày liên tiếp'], ['lich', 'tim', '+' + d.exp.thangNay, 'EXP tháng'], ['sach', 'xanh', d.exp.expLuyen, 'EXP luyện đề']].map(function (x) {
      return '<div><span class="gdm-ic ' + x[1] + '">' + gdmSvg_(x[0]) + '</span><b>' + x[2] + '</b><span>' + x[3] + '</span></div>';
    }).join('');
  }
  if (g) app.insertBefore(g, hero.nextSibling);
  var nv = $('nvThe'), sec = nv && nv.previousElementSibling;
  if (nv && g) {
    var bo = app.querySelector('.gdm-nv');
    if (!bo) { bo = document.createElement('div'); bo.className = 'gdm-nv'; }
    app.insertBefore(bo, g.nextSibling);
    if (sec && sec.classList.contains('sec') && sec.parentNode !== bo) bo.appendChild(sec);
    if (nv.parentNode !== bo) bo.appendChild(nv);
    var hd = app.querySelector(':scope > .hd-mo'); if (hd && bo.nextSibling !== hd) app.insertBefore(hd, bo.nextSibling);
  }
  if (typeof hcHen_ === 'function' && !gdmToi_.da) { gdmToi_.da = 1; hcHen_(); setTimeout(function () { gdmToi_.da = 0; }, 2000); }
}
if (GDM_BAT) onHook('sau_ve', function () { gdmToi_(); setTimeout(gdmToi_, 0); setTimeout(gdmToi_, 400); setTimeout(gdmToi_, 1500); });

/* ---------- Hộp thông báo 🔔 gom: Thách đấu, Kiếm & Khiên, thưởng thử thách tháng, Luật mới, Chú Thuật Sư. Dài thì "Xem thêm" ----------
   Thanh tiến độ thử thách tháng vẫn ở tab Luyện đề. */
var GDM_TIN_SEL = ['#tdKhung', '#kkKhung', '#gdmTt', '.lm-the', '.snk-the'];
function gdmKho_() {
  var k = $('gdmTinKho');
  if (!k) { k = document.createElement('div'); k.id = 'gdmTinKho'; k.hidden = true; document.body.appendChild(k); }
  return k;
}
function gdmTtTin_() {
  var m = typeof ttDuLieu === 'function' ? ttDuLieu() : null, t = m && m.thuThach, cu = $('gdmTt');
  if (!t || (!t.moTa && !t.thuongExp && !t.xong)) { if (cu) cu.remove(); return; }
  var h = '<div class="sec-h"><h3>🏆 Thử thách tháng</h3></div><div class="card gdm-tt"><b>' + esc(t.ten || '') + '</b>' +
    (t.moTa ? '<div class="muted small">' + esc(t.moTa) + '</div>' : '') +
    (t.xong ? '<div class="tt-chuc">Cả lớp đã hoàn thành thử thách! ' + (t.thuongExp ? (t.emDong >= 1 ? 'Em được thưởng +' + so(t.thuongExp) + ' EXP 💚' : 'Em chưa góp câu đúng nào nên chưa được thưởng.') : '') + '</div>'
      : (t.thuongExp ? '<div class="small">Hoàn thành: bạn nào <b>có góp câu đúng</b> được thưởng <b>+' + so(t.thuongExp) + ' EXP</b>' + (t.emDong >= 1 ? ' (em đã góp ✓)' : ' (em chưa góp: luyện 1 đề để được tính)') + '</div>' : '')) + '</div>';
  if (cu && cu.getAttribute('data-h') === h) return;
  if (cu) cu.remove();
  var e = document.createElement('div'); e.id = 'gdmTt'; e.setAttribute('data-h', h); e.innerHTML = h;
  gdmKho_().appendChild(e);
}
function gdmGomTin_() {
  var app = $('app'); if (!app || !S.data || S.gv) return;
  var kho = gdmKho_();
  gdmTtTin_();
  GDM_TIN_SEL.forEach(function (sel) {
    var e = app.querySelector(sel); if (!e) return;
    var cn = $('gdmCn'), o = cn && cn.querySelector('.gdm-tin-nd > ' + sel);
    if (o && o !== e) o.closest('.gdm-tin').remove();
    var c = kho.querySelector(':scope > ' + sel); if (c && c !== e) c.remove();
    if (cn && cn.style.display !== 'none') cn.appendChild(gdmBoc_(e)); else kho.appendChild(e);
  });
  if (typeof htVeNut_ === 'function') htVeNut_();
}
/* đang ở tab khác thì tự vẽ khu Thách đấu / Kiếm & Khiên rồi gom vào hộp */
function gdmNapTin_() {
  if (!S.data || S.gv || !$('app')) return;
  try { if (typeof tdVe_ === 'function' && !$('tdKhung')) tdVe_(); } catch (e) { }
  try { if (typeof kkVe_ === 'function' && !$('kkKhung')) kkVe_(); } catch (e) { }
  gdmGomTin_();
}
function gdmMoiCua_(e) {
  if (e.matches('.lm-the,.snk-the')) return 1;
  if (e.id === 'tdKhung') return e.querySelectorAll('[data-td="tuchoi"]').length;
  if (e.id === 'kkKhung') return e.querySelector('[data-kk="kiem"]') ? 1 : 0;
  return 0;
}
function gdmSoTin_() {
  var n = 0, k = $('gdmTinKho'), h = $('gdmCn');
  if (k) Array.prototype.forEach.call(k.children, function (e) { n += gdmMoiCua_(e); });
  if (h) Array.prototype.forEach.call(h.querySelectorAll('.gdm-tin-nd > *'), function (e) { n += gdmMoiCua_(e); });
  return n;
}
function gdmBoc_(e) {
  var w = document.createElement('div'); w.className = 'gdm-tin gon';
  w.innerHTML = '<div class="gdm-tin-nd"></div><button type="button" class="gdm-them">Xem thêm ▾</button>';
  w.firstChild.appendChild(e);
  w.querySelector('.gdm-them').onclick = function (ev) {
    ev.stopPropagation();
    var mo = w.classList.toggle('gon');
    this.textContent = mo ? 'Xem thêm ▾' : 'Thu gọn ▴';
  };
  setTimeout(function () { var nd = w.firstChild, b = w.querySelector('.gdm-them'); if (b && nd.scrollHeight <= nd.clientHeight + 4) { w.classList.remove('gon'); b.remove(); } }, 0);
  return w;
}
var GDM_TAB = '';
if (GDM_BAT && typeof htMo_ === 'function' && typeof htDong_ === 'function') {
  var gdmGocMo_ = htMo_, gdmGocDong_ = htDong_;
  htMo_ = function () {
    gdmNapTin_();
    gdmGocMo_.apply(this, arguments);
    var p = $('htHop'), ds = $('htDs'), kho = $('gdmTinKho');
    if (!p || !ds || !kho || !kho.children.length) return;
    var cn = document.createElement('div'); cn.id = 'gdmCn'; cn.className = 'gdm-cn';
    cn.innerHTML = '<div class="gdm-cn-dau">📌 Cập nhật mới</div>';
    var ds0 = Array.prototype.slice.call(kho.children), thu = function (e) { for (var i = 0; i < GDM_TIN_SEL.length; i++) if (e.matches(GDM_TIN_SEL[i])) return i; return 99; };
    ds0.sort(function (a, b) { return thu(a) - thu(b); }).forEach(function (e) { cn.appendChild(gdmBoc_(e)); });
    ds.parentNode.insertBefore(cn, ds);
    new MutationObserver(function () {
      Array.prototype.forEach.call(cn.querySelectorAll('.gdm-tin'), function (w) { if (!w.firstChild.children.length) w.remove(); });
      htVeNut_();
    }).observe(cn, { childList: true, subtree: true });
  };
  htDong_ = function () {
    var cn = $('gdmCn'), kho = gdmKho_();
    if (cn) Array.prototype.forEach.call(cn.querySelectorAll('.gdm-tin-nd > *'), function (e) { kho.appendChild(e); });
    return gdmGocDong_.apply(this, arguments);
  };
  /* BỌC htVeNut_: các tệp mod_*.js nạp theo thứ tự tên, lớp bọc sau gọi lớp trước. Bọc ở: mod_thongbao_hop.js (gốc); mod_zzgdm.js #1 (chuông nét); mod_zzgdm.js #2 (cộng số thẻ cập nhật) */
  var gdmGocChuong2_ = htVeNut_;
  htVeNut_ = function () {
    gdmGocChuong2_.apply(this, arguments);
    var b = $('tbBtn'), them = gdmSoTin_(); if (!b || !them) return;
    var s = b.querySelector('.ht-so'), n = (s ? parseInt(s.textContent, 10) || 9 : 0) + them;
    if (!s) { s = document.createElement('span'); s.className = 'ht-so'; b.appendChild(s); }
    s.textContent = n > 9 ? '9+' : n;
    b.title = n + ' thông báo mới'; b.setAttribute('aria-label', b.title);
  };
  onHook('sau_ve', function () {
    if (S.tab !== GDM_TAB) { GDM_TAB = S.tab; if ($('htHop')) htDong_(); }
    gdmNapTin_(); setTimeout(gdmGomTin_, 0); setTimeout(gdmGomTin_, 400); setTimeout(gdmGomTin_, 1500);
  });
  onHook('du_lieu', function () { setTimeout(gdmGomTin_, 0); });
}

/* ---------- Tab Luyện đề: "Lượt gần đây" chỉ hiện 3 lượt trong 3 ngày gần nhất, còn lại bấm Xem tất cả; quá 3 ngày chưa làm thì nhắc ở đầu trang ---------- */
function gdmNgaySo_(s) { var p = String(s || '').slice(0, 10).split('-'); return p.length === 3 ? Date.UTC(+p[0], +p[1] - 1, +p[2]) / 864e5 : NaN; }
function gdmDongLuot_(l) {
  var k = l.soCau ? l.soDung / l.soCau : 0, mau = k >= .8 ? 'mint' : k >= .5 ? 'gold' : 'pink';
  return '<div class="row"><span class="score" style="background:var(--' + mau + '-soft);color:var(--' + mau + ')">' + so(l.soDung, 1) + '/' + l.soCau + '</span><div class="sp"><b>' + esc(l.de) + '</b><div class="muted small">' + esc(String(l.thoiGian || '').slice(0, 16)) + '</div></div><span class="chip">+' + l.exp + '</span></div>';
}
function gdmLuyen_() {
  var app = $('app'), d = S.data;
  if (!app || app.dataset.v !== 'luyen' || !d) return;
  var ds = d.lichSuLuyen || [], nay = gdmNgaySo_(d.homNay);
  var doi = false, sec = Array.prototype.filter.call(app.querySelectorAll('.sec'), function (e) { return /Lượt gần đây/.test(e.textContent); })[0];
  if (sec && !sec.classList.contains('gdm-luot')) {
    sec.classList.add('gdm-luot'); doi = true;
    var the = sec.nextElementSibling, gan = ds.filter(function (l) { return nay - gdmNgaySo_(l.thoiGian) <= 2; }).slice(0, 3);
    if (the && the.querySelector('.list')) {
      sec.querySelector('span').textContent = gan.length ? '3 ngày gần nhất' : '';
      the.innerHTML = '<div class="list gdm-luot-gan">' + (gan.length ? gan.map(gdmDongLuot_).join('') : '<div class="muted small" style="padding:6px 4px">Chưa có lượt nào trong 3 ngày gần nhất.</div>') + '</div>' +
        '<div class="list gdm-luot-het" hidden>' + ds.map(gdmDongLuot_).join('') + '</div>' +
        (ds.length > gan.length ? '<button type="button" class="gdm-them gdm-luot-nut">Xem tất cả ' + ds.length + ' lượt ▾</button>' : '');
      var nut = the.querySelector('.gdm-luot-nut');
      if (nut) nut.onclick = function () {
        var het = the.querySelector('.gdm-luot-het'), mo = het.hidden;
        het.hidden = !mo; the.querySelector('.gdm-luot-gan').hidden = mo;
        nut.textContent = mo ? 'Thu gọn ▴' : 'Xem tất cả ' + ds.length + ' lượt ▾';
      };
    }
  }
  if (gdmGopDe_(app)) doi = true;
  gdmIcon2_(app);
  var vang = nay - gdmNgaySo_(d.exp && d.exp.ngayLuyenCuoi), nhac = app.querySelector('.gdm-nhac');
  if (vang > 3 && isFinite(vang) && !nhac) {
    nhac = document.createElement('div'); nhac.className = 'card gdm-nhac';
    nhac.innerHTML = '<span class="gdm-nhac-ic">⏰</span><div class="sp"><b>Em đã ' + vang + ' ngày chưa làm đề</b><div class="small muted">Làm luôn 1 đề ngay bây giờ nhé, chỉ 10 câu thôi!</div></div><button type="button" class="btn gdm-nhac-nut">Làm ngay ›</button>';
    var hd = app.querySelector(':scope > .hd-mo');
    app.insertBefore(nhac, hd ? hd.nextSibling : app.firstChild); doi = true;
    nhac.querySelector('.gdm-nhac-nut').onclick = function () {
      var c = Array.prototype.filter.call(app.querySelectorAll('.chcard'), function (e) { return /Tổng hợp/.test(e.textContent); })[0];
      var go = c && (c.querySelector('.go') || c); if (go) go.click();
    };
  }
  if (gdmKhoi_(app)) doi = true;
  if (doi && typeof hcHen_ === 'function') hcHen_();
}
/* gom mỗi mục (tiêu đề .sec + các thẻ đi sau) thành 1 khối, để chia 2 cột trên máy tính không tách tiêu đề khỏi thẻ, không tách các môn */
function gdmKhoi_(app) {
  if (app.querySelector('.gdm-khoi')) return false;
  if (typeof hcGo_ === 'function') hcGo_(app);
  var con = Array.prototype.slice.call(app.children), co = false;
  con.forEach(function (e, i) {
    if (!e.classList.contains('sec') || e.parentNode !== app) return;
    var k = document.createElement('div'); k.className = 'gdm-khoi';
    app.insertBefore(k, e);
    var x = e;
    while (x && (x === e || !x.classList.contains('sec'))) { var sau = x.nextElementSibling; k.appendChild(x); x = sau; if (x && (x.classList.contains('hd-mo') || x.classList.contains('gdm-khoi'))) break; }
    co = true;
  });
  return co;
}
if (GDM_BAT) onHook('sau_ve', function () { gdmLuyen_(); setTimeout(gdmLuyen_, 0); });

/* Gộp "Tổng hợp mọi chương" + "Luyện nhiều phần một lúc" thành 1 thẻ: Làm ngay (mọi phần lớp đã học) / Chọn phần */
function gdmGopDe_(app) {
  if (app.querySelector('.gdm-gop')) return false;
  var th = app.querySelector('.chcard[data-ch=""]'), nh = Array.prototype.filter.call(app.querySelectorAll('.cp-the'), function (e) { return !e.classList.contains('inde-the'); })[0];
  if (!th || !nh) return false;
  var so = (th.querySelector('.muted') || {}).textContent || '';
  th.classList.add('gdm-gop');
  th.querySelector('.sp').innerHTML = '<b>Luyện đề 10 câu</b><div class="muted small">Mọi phần lớp đã học · ' + esc(so.replace(' trong ngân hàng', '')) + ' · có cộng EXP</div>';
  var go = th.querySelector('.go');
  if (go) go.outerHTML = '<span class="gdm-gop-nut"><span class="go">Làm ngay ›</span><button type="button" class="gdm-chon">Ôn bài cụ thể</button></span>';
  th.querySelector('.gdm-chon').onclick = function (e) { e.stopPropagation(); nh.click(); };
  var kho = $('gdmDeKho'); if (!kho) { kho = document.createElement('div'); kho.id = 'gdmDeKho'; kho.hidden = true; document.body.appendChild(kho); }
  kho.innerHTML = ''; kho.appendChild(nh);
  /* "In đề" là chữ nhỏ cạnh tiêu đề "Chọn đề", thay dòng phụ, cho trang gọn (cô My 30/12) */
  var inDe = app.querySelector('.inde-the');
  var h3 = Array.prototype.filter.call(app.querySelectorAll('.sec h3'), function (h) { return h.textContent === 'Chọn đề'; })[0];
  if (inDe && h3) {
    Array.prototype.slice.call(h3.parentNode.children).forEach(function (c) { if (c !== h3) c.remove(); });
    h3.parentNode.insertAdjacentHTML('beforeend', '<button type="button" class="gdm-in">🖨 In đề ra giấy</button>');
    h3.parentNode.querySelector('.gdm-in').onclick = function () { inDe.click(); };
    kho.appendChild(inDe);
  }
  return true;
}

/* Icon hai tông (kiểu D) cho các thẻ chức năng ở tab Luyện đề: nét đậm + tô màu nhạt bên trong */
var GDM_IC2 = {
  xuc: ['<rect x="3" y="3" width="18" height="18" rx="4"/><circle cx="8" cy="8" r="1.4" fill="currentColor"/><circle cx="16" cy="16" r="1.4" fill="currentColor"/><circle cx="12" cy="12" r="1.4" fill="currentColor"/><circle cx="16" cy="8" r="1.4" fill="currentColor"/><circle cx="8" cy="16" r="1.4" fill="currentColor"/>', 'xanh'],
  ly: ['<path d="M13 2 4 14h7l-1 8 9-12h-7Z"/>', 'duong'],
  hoa: ['<path d="M9 3h6M10 3v6L4.5 19a1.5 1.5 0 0 0 1.3 2h12.4a1.5 1.5 0 0 0 1.3-2L14 9V3"/><path d="M7 15h10"/>', 'hong'],
  sinh: ['<path d="M11 20A7 7 0 0 1 4 13c0-6 6-10 16-10 0 10-4 16-10 16Z"/><path d="M4 21c3-6 7-9 12-11" fill="none"/>', 'la'],
  giay: ['<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z"/><path d="M14 2v6h6" fill="none"/><path d="M8 13h8M8 17h5" fill="none"/>', 'vang'],
  xong: ['<rect x="3" y="3" width="18" height="18" rx="4"/><path d="m8 12 3 3 5-6" fill="none"/>', 'la'],
  ghim: ['<path d="M12 17v5"/><path d="M9 3h6l-1 6 4 4v2H6v-2l4-4Z"/>', 'vang']
};
function gdmSvg2_(k) { var x = GDM_IC2[k]; return '<svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="var(--ic2-to)" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">' + x[0] + '</svg>'; }
function gdmDatIc_(el, k) { if (!el || el.getAttribute('data-ic2') === k) return; el.setAttribute('data-ic2', k); el.className = el.className.replace(/\bic2-\S+/g, '') + ' ic2 ic2-' + GDM_IC2[k][1]; el.removeAttribute('style'); el.innerHTML = gdmSvg2_(k); }
function gdmIcon2_(app) {
  gdmDatIc_(app.querySelector('.inde-the .chic'), 'giay');
  var th = app.querySelector('.chcard[data-ch=""] .chic'); if (th) gdmDatIc_(th, 'xuc');
  Array.prototype.forEach.call(app.querySelectorAll('.monbox > summary'), function (sm) {
    var t = sm.textContent, k = /Vật lý/.test(t) ? 'ly' : /Hoá học|Hóa học/.test(t) ? 'hoa' : /Sinh học/.test(t) ? 'sinh' : '';
    var ic = sm.querySelector('.chic') || sm.firstElementChild; if (k && ic) gdmDatIc_(ic, k);
  });
  Array.prototype.forEach.call(app.querySelectorAll('.degiao .chic'), function (ic) { gdmDatIc_(ic, /✅/.test(ic.textContent) || ic.getAttribute('data-ic2') === 'xong' ? 'xong' : 'ghim'); });
}

/* ---------- Bước 3: tab Lớp (tên lớp + số bạn, thẻ "Cả lớp", điểm từng bạn màu nhạt) và tab Học tập (icon hai tông) ---------- */
GDM_IC2.cup = ['<path d="M8 21h8M12 17v4"/><path d="M7 4h10v6a5 5 0 0 1-10 0Z"/><path d="M17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3" fill="none"/>', 'vang'];
GDM_IC2.lich = ['<rect x="3" y="4" width="18" height="17" rx="2"/><path d="M8 2v4M16 2v4M3 10h18" fill="none"/>', 'la'];
GDM_IC2.sach = ['<path d="M4 19.5V5a2 2 0 0 1 2-2h14v18H6.5A2.5 2.5 0 0 1 4 18.5Z"/><path d="M8 7h8M8 11h6" fill="none"/>', 'duong'];
GDM_IC2.vo = ['<path d="M6 3h12a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H6Z"/><path d="M6 3v18M4 7h2M4 12h2M4 17h2M10 8h6" fill="none"/>', 'vang'];
GDM_IC2.but = ['<path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/><path d="M12 20h9" fill="none"/>', 'hong'];
GDM_IC2.cay = ['<path d="M12 21v-8"/><path d="M12 13C12 8 8 5 3 5c0 5 4 8 9 8Z"/><path d="M12 11c0-4 3-7 9-7 0 4-3 7-9 7Z"/>', 'la'];
GDM_IC2.bieudo = ['<path d="M3 3v18h18" fill="none"/><rect x="7" y="12" width="3" height="6"/><rect x="12" y="8" width="3" height="10"/><rect x="17" y="5" width="3" height="13"/>', 'hong'];
GDM_IC2.tia = ['<path d="M13 2 4 14h7l-1 8 9-12h-7Z"/>', 'xanh'];
var GDM_EMO_IC = { '⚡': 'tia', '📅': 'lich', '📚': 'sach', '📒': 'vo', '✍️': 'but', '✍': 'but', '🌱': 'cay', '📈': 'bieudo', '🧪': 'hoa' };
function gdmEmoIc_(el) {
  if (!el || el.getAttribute('data-ic2')) return;
  var t = el.textContent.trim(), k = GDM_EMO_IC[t] || GDM_EMO_IC[t.replace(/\uFE0F/g, '')];
  if (k) gdmDatIc_(el, k);
}
function gdmHocTap_() {
  var app = $('app'); if (!app || app.dataset.v !== 'hoc') return;
  Array.prototype.forEach.call(app.querySelectorAll('.card > h3 > .ic, .thang .kchip > .e'), gdmEmoIc_);
}
function gdmLopTab_() {
  var app = $('app'), seg = app && app.querySelector('.dl-seg'), luoi = $('dl-luoi');
  if (!seg || !luoi) return;
  var tile = luoi.querySelector('.dl-lop'), so = luoi.querySelectorAll('.dl-o:not(.dl-lop)').length;
  var ten = (window.DL && DL.lop) || (S.data && S.data.hs && S.data.hs.lop) || '';
  var dau = app.querySelector('.gdm-lop-dau');
  if (!dau) { dau = document.createElement('div'); dau.className = 'gdm-lop-dau'; seg.parentNode.insertBefore(dau, seg); }
  dau.innerHTML = '<div><small>Lớp của em</small><h2>' + esc(ten) + '</h2></div><span class="gdm-chip">' + so + ' bạn</span>';
  var tong = app.querySelector('.gdm-lop-tong');
  if (tile) {
    var ky = ((seg.querySelector('.on') || {}).textContent || 'tuần này').trim().toLowerCase();
    if (!tong) { tong = document.createElement('div'); tong.className = 'card gdm-lop-tong'; luoi.parentNode.insertBefore(tong, luoi); }
    tong.innerHTML = '<span class="chic"></span><div class="sp"><small>Cả lớp ' + esc(ky === 'tổng' ? 'từ trước tới nay' : ky) + '</small><b>' + esc((tile.querySelector('.dl-lop-so') || {}).textContent || '0') + ' điểm</b></div>';
    gdmDatIc_(tong.querySelector('.chic'), 'cup');
  }
}
if (GDM_BAT) onHook('sau_ve', function () { gdmHocTap_(); gdmLopTab_(); setTimeout(function () { gdmHocTap_(); gdmLopTab_(); }, 0); setTimeout(gdmLopTab_, 600); });
