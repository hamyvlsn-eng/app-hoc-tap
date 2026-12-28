/* ===== Linh vật mới (gói 23/12/2026): hình có cử động, lời thoại mới, truyện «Ngọn đèn thứ chín mươi" =====
   Mã gói nằm ở anh/lv/ (linh-vat.css, linh-vat.js, thoai.js, truyen.js), tải sau khi màn đầu đã hiện.
   Tên tệp bắt đầu bằng lv0 để chạy TRƯỚC mod_lvanh: ảnh cô tự tải lên vẫn được ưu tiên hơn hình vẽ.
   Hình mới: bật ở mọi bản (1.16.0). Lời thoại mới và truyện: tạm chỉ bật ở bản beta. */
var LVN_BAT = true;
var LVN_BETA = true;   /* lời thoại mới + truyện: mở từ 1.17.0 */
var LVN = { xong: false, dang: false, cham: [] };

/* ---- 1. Hình: chọn hình mới khi đã tải, không thì hình cũ ---- */
(function () {
  if (!LVN_BAT || !window.LVH || !LVH.evo) return;
  /* BỌC LVH.evo: các tệp mod_*.js nạp theo thứ tự tên, lớp bọc sau gọi lớp trước. Bọc ở: mod_lv0moi.js (hình linh vật mới); mod_lvanh.js (ảnh cô tự tải lên, ưu tiên nhất) */
  var goc = LVH.evo, gocFx = LVH.evfx;
  LVH.evo = function (l, s, k, c) {
    var j = Math.max(0, Math.min(9, Number(k) || 0));
    if (LVN.xong && window.LINHVAT && LINHVAT.CO(l, j)) return window.evo(l, s, j, c);
    return goc.apply(this, arguments);
  };
  LVH.evfx = function (l, k, inner) {
    if (/class="ev lvat/.test(inner || '')) return '<span class="evfx lvm lv' + k + '">' + inner + '</span>';
    return gocFx.apply(this, arguments);
  };
})();

function lvnTai_(src, css) {
  return new Promise(function (ok, loi) {
    var e = document.createElement(css ? 'link' : 'script');
    if (css) { e.rel = 'stylesheet'; e.href = src; } else { e.src = src; e.async = false; }
    e.onload = function () { ok(); }; e.onerror = function () { loi(new Error('Không tải được ' + src)); };
    document.head.appendChild(e);
  });
}

function lvnNap_() {
  if (!LVN_BAT || LVN.dang || LVN.xong || !window.LVH) return;
  LVN.dang = true;
  window.LINES = LVH.LINES;
  window.TA_BR = (window.TTU && TTU.BR) || { dragon_d: {}, satan: {}, matu: {}, fox: {}, blackhole: {}, jiang: {} };
  var v = '?v=20261227a';
  var ds = [lvnTai_('anh/lv/linh-vat.css' + v, 1), lvnTai_('anh/lv/linh-vat.js' + v)];
  if (LVN_BETA) ds.push(lvnTai_('anh/lv/thoai.js' + v), lvnTai_('anh/lv/truyen.js' + v));
  Promise.all(ds)
    .then(function () {
      if (!window.LINHVAT || !window.evo) throw new Error('thiếu LINHVAT');
      LVN.xong = true;
      lvnTaTu_();
      try { if (window.S && S.token && typeof ve === 'function' && !S.de) ve(); } catch (e) { }
    })
    .catch(function (e) { LVN.dang = false; if (window.console) console.warn('Linh vật mới:', e); });
}

/* Tà tu: hình mới + lời thoại mới (giữ dạng TTU.SAY cũ để mod_tatu đọc như trước) */
function lvnTaTu_() {
  if (!window.TTU) return;
  var cu = TTU.ve;
  TTU.ve = function (br, k, cls) {
    var j = Math.max(1, Math.min(5, Number(k) || 1));
    return LINHVAT.CO(br, j) ? window.evoTaB(br, j, cls) : cu.apply(this, arguments);
  };
  if (LVN_BETA && window.THOAI_MOI && TTU.SAY) TRUYEN_TT_().forEach(function (br) {
    var m = THOAI_MOI[br]; if (!m || !m.v) return;
    TTU.SAY[br] = { sit: m.sit || {}, v: m.v.map(function (o) { return (o.base || []).slice(); }) };
  });
}
function TRUYEN_TT_() { return ['dragon_d', 'satan', 'matu', 'fox', 'blackhole', 'jiang']; }

/* ---- 2. Lời thoại mới cho 8 linh vật chính đạo ---- */
function lvnHop_(t) { return t && !/\{(badge|quota|total|done|need2_3|test|kiep)\}|Thiên kiếp|sinh nhật|tick|thói quen|phạt/i.test(t); }
function lvnHoa_(t) { t = String(t); return t.charAt(0).toUpperCase() + t.slice(1); }
function lvnTuoi_(d) { return Math.max(0, Math.min(19, (d.cap && d.cap.cap) || 0)); }
function lvnDien_(t, d, ln) {
  var m = THOAI_MOI[ln], i = lvnTuoi_(d), nv = d.nhiemVu || [], con = nv.filter(function (n) { return !n.xong; }).length;
  var chuoi = (d.exp && d.exp.chuoi) || 0, can = Math.max(0, ((d.cap && d.cap.mocSau) || 0) - ((d.exp && d.exp.tong) || 0));
  t = String(t).replace(/\bXP\b/g, 'EXP').replace(/\{left\} việc/g, '{left} nhiệm vụ')
    .replace(/\{ta\}/g, m.xung ? m.xung[i] : 'ta').replace(/\{goi\}/g, m.goi ? m.goi[i] : 'em')
    .replace(/\{left\}/g, con).replace(/\{streak\}/g, chuoi).replace(/\{day\}/g, chuoi).replace(/\{need\}/g, can);
  return lvnHoa_(t.replace(/([.!?] (?:… )?)([a-zà-ỹđ])/g, function (_, a, b) { return a + b.toUpperCase(); }));
}
function lvnChon_(ds) { ds = (ds || []).filter(lvnHop_); return ds.length ? ds[Math.floor(Math.random() * ds.length)] : ''; }

function lvnCau_(d, ln, dung) {
  var m = window.THOAI_MOI && THOAI_MOI[ln];
  if (!m || !m.sit) return null;
  var sit = m.sit, h = new Date().getHours(), bay = Date.now(), t = '';
  LVN.cham = LVN.cham.filter(function (x) { return bay - x < 8000; }); LVN.cham.push(bay);
  if (LVN.cham.length >= 6) return lvnDien_(lvnChon_(sit.angry), d, ln);
  var sk = S.lvSuKien;
  if (sk && bay - sk.t > 30 * 60e3) sk = S.lvSuKien = null;
  if (sk && sk.loai === 'cap') { if (dung) S.lvSuKien = null; return lvnDien_(lvnChon_(sit.lvup), d, ln); }
  if (sk && sk.loai === 'kq') return null;
  var sp = typeof lvNgay === 'function' ? lvNgay(d) : null, md = String(d.homNay || '').slice(5);
  if (sp) {
    var kh = sp.khoa === 'truocTet' ? 'tet0' : sp.khoa === 'tet' ? 'tet1' : sp.khoa === 'nhaGiao' ? 'nhaGiao' : md === '01-01' ? 'namMoi' : (md === '03-08' || md === '10-20') ? 'hoa' : (md === '12-24' || md === '12-25') ? 'noel' : '';
    if (kh && m.ngay && m.ngay[kh] && Math.random() < 0.6) return lvnDien_(m.ngay[kh], d, ln);
    if (sp.khoa === 'thi' || sp.khoa === 'ganThi') return null;
  }
  var daLuyen = (d.nhiemVu && d.nhiemVu[0] && d.nhiemVu[0].xong) || d.expHomNay > 0;
  var vang = (typeof lvNgaySo === 'function') ? lvNgaySo(d.homNay) - lvNgaySo(d.exp && d.exp.ngayLuyenCuoi) : 0;
  var khoaNgay = 'lvn_chao_' + (S.data && S.data.hs && S.data.hs.ma || '') , dau = false;
  try { dau = localStorage.getItem(khoaNgay) !== d.homNay; if (dau) localStorage.setItem(khoaNgay, d.homNay); } catch (e) { }
  if (!daLuyen && vang >= 3) t = lvnChon_(sit.away);
  else if (!daLuyen && vang === 2) t = lvnChon_(sit.missed);
  else if (dau) t = lvnChon_(sit.first);
  if (!t) {
    var chuoi = (d.exp && d.exp.chuoi) || 0, can = ((d.cap && d.cap.mocSau) || 0) - ((d.exp && d.exp.tong) || 0);
    var r = Math.random(), vc = null;
    (m.voice || []).forEach(function (x) { if (lvnTuoi_(d) >= x[0]) vc = x[2]; });
    if ((chuoi === 30 || chuoi === 60 || chuoi === 90) && r < 0.5) t = lvnChon_(sit.milestone);
    else if (can > 0 && can <= 60 && r < 0.4) t = lvnChon_((vc && vc.ned && vc.ned.length ? vc.ned : sit.near));
    else if (h >= 4 && h < 6 && r < 0.5) t = lvnChon_(sit.dawn);
    else if ((h >= 23 || h < 4) && r < 0.6) t = lvnChon_(sit.late);
    else if (daLuyen && h < 9 && r < 0.4) t = lvnChon_(sit.early);
    else if (chuoi >= 3 && vc && vc.stk && r < 0.25) t = lvnChon_(vc.stk);
    else if (r < 0.5) {
      var b = h >= 5 && h < 11 ? 'morning' : h < 14 ? 'noon' : h < 18 ? 'afternoon' : h < 22 ? 'evening' : 'night';
      var g = m.greet && m.greet[b]; if (g) t = lvnChon_(g[daLuyen ? 1 : 0]);
    }
    if (!t && vc) {
      var nv = d.nhiemVu || [], con = nv.filter(function (n) { return !n.xong; }).length;
      t = lvnChon_((vc.base || []).concat(con > 0 ? vc.not || [] : vc.dn || []));
    }
  }
  if (/\{left\}/.test(t) && !(d.nhiemVu || []).some(function (n) { return !n.xong; })) t = vc && vc.base ? lvnChon_(vc.base) : '';
  return t ? lvnDien_(t, d, ln) : null;
}

(function () {
  if (!LVN_BAT) return;
  if (typeof lvCau === 'function') {
    var cu = lvCau;
    window.lvCau = function (d, ln, dung) {
      var t = null;
      if (LVN.xong && LVN_BETA) { try { t = lvnCau_(d, ln, dung); } catch (e) { t = null; } }
      return t || cu.apply(this, arguments);
    };
  }
  if (typeof lvKhung === 'function') {
    var kcu = lvKhung;
    window.lvKhung = function (d, ln, id, lop) {
      var h = kcu.apply(this, arguments);
      if (!LVN.xong || !window.LINHVAT) return h;
      var k = lvMuc(d.cap.cap);
      if (!LINHVAT.CO(ln, k)) return h;
      var moi = LVH.evfx(ln, k, LVH.evo(ln, 'base', k, 'big'));
      var i = h.indexOf('<span class="evfx'); if (i < 0) return h;
      var j = h.indexOf('<span class="sky"', i); if (j < 0) return h;
      return h.slice(0, i) + moi + h.slice(j);
    };
  }
})();

/* ---- 3. Truyện ---- */
var LVT_MON = [4, 12, 20, 26];
function lvtKhoa_() { return 'lvtr_' + ((S.data && S.data.hs && S.data.hs.ma) || 'x'); }
function lvtNgay_() { return (S.data && S.data.homNay) || new Date().toISOString().slice(0, 10); }
function lvtDoc_() { try { var x = JSON.parse(localStorage.getItem(lvtKhoa_()) || '{}'); return x && typeof x === 'object' ? x : {}; } catch (e) { return {}; } }
function lvtChuan_(x) {
  x = x || {}; var r = { t: {}, h: {}, k: x.k || '', kh: x.kh || null, cm: Number(x.cm) || 0, cmd: x.cmd || '' };
  Object.keys(x.t || {}).forEach(function (l) {
    var s = x.t[l] || {}, o = {};
    if (s.n) o.n = Math.min(10, Number(s.n) || 0); if (s.d) o.d = s.d; if (s.b) o.b = s.b; if (s.chay) o.chay = 1;
    if (s.c) o.c = s.c; if (s.u) o.u = s.u; r.t[l] = o;
  });
  Object.keys(x.h || {}).forEach(function (k) { if (x.h[k]) r.h[k] = 1; });
  return r;
}
function lvtGop_(a, b) {
  a = lvtChuan_(a); b = lvtChuan_(b);
  var r = { t: {}, h: {}, k: a.k && b.k ? (a.k < b.k ? a.k : b.k) : a.k || b.k, cm: Math.max(a.cm, b.cm), cmd: a.cmd > b.cmd ? a.cmd : b.cmd };
  r.kh = !a.kh ? b.kh : !b.kh ? a.kh : (b.kh.d > a.kh.d ? b.kh : a.kh);
  Object.keys(a.t).concat(Object.keys(b.t)).forEach(function (l) {
    if (r.t[l]) return;
    var x = a.t[l] || {}, y = b.t[l] || {}, o = {};
    var n = Math.max(x.n || 0, y.n || 0); if (n) o.n = n;
    var dd = (x.d || '') > (y.d || '') ? x.d : y.d; if (dd) o.d = dd;
    var bb = x.b && y.b ? (x.b < y.b ? x.b : y.b) : x.b || y.b; if (bb) o.b = bb;
    if (x.chay || y.chay) o.chay = 1;
    var c = {}, u = {};
    Object.keys(x.c || {}).concat(Object.keys(y.c || {})).forEach(function (k) {
      var tx = (x.u || {})[k] || 0, ty = (y.u || {})[k] || 0, lay = !(x.c || {})[k] || ((y.c || {})[k] && ty > tx);
      c[k] = lay ? y.c[k] : x.c[k]; var tt = lay ? ty : tx; if (tt) u[k] = tt;
    });
    if (Object.keys(c).length) o.c = c; if (Object.keys(u).length) o.u = u;
    r.t[l] = o;
  });
  Object.keys(a.h).concat(Object.keys(b.h)).forEach(function (k) { r.h[k] = 1; });
  return r;
}
var LVT = { srv: '', hen: 0, cho: false };
function lvtGhi_(g) {
  var j = JSON.stringify(lvtChuan_(g));
  try { localStorage.setItem(lvtKhoa_(), j); } catch (e) { }
  clearTimeout(LVT.hen); LVT.hen = setTimeout(lvtGui_, 1500);
}
function lvtGui_() {
  if (window.DEMO_CALL || typeof call !== 'function' || !S.token) return;
  var g = lvtChuan_(lvtDoc_()), j = JSON.stringify(g);
  if (j === LVT.srv || LVT.cho) return;
  LVT.cho = true;
  call('modTruyenLuu', [S.token, g]).then(function (r) {
    LVT.cho = false;
    var gg = lvtGop_(lvtDoc_(), r || {}); LVT.srv = JSON.stringify(lvtChuan_(r || {}));
    try { localStorage.setItem(lvtKhoa_(), JSON.stringify(gg)); } catch (e) { }
  }).catch(function () { LVT.cho = false; });
}
/* Mỗi lần có dữ liệu mới: gộp bản máy chủ vào máy; đếm ngày có luyện (5 ngày = thêm 1 chương) */
function lvtNhan_() {
  var d = S.data; if (!d) return null;
  var sv = (d.mod && d.mod.Truyen && d.mod.Truyen.tienDo) || null;
  var g = lvtGop_(lvtDoc_(), sv || {});
  if (sv) LVT.srv = JSON.stringify(lvtChuan_(sv));
  var daLuyen = (d.nhiemVu && d.nhiemVu[0] && d.nhiemVu[0].xong) || d.expHomNay > 0;
  if (daLuyen && g.cmd !== d.homNay) { g.cm = (g.cm || 0) + 1; g.cmd = d.homNay; }
  var j = JSON.stringify(g);
  if (j !== JSON.stringify(lvtChuan_(lvtDoc_())) || j !== LVT.srv) lvtGhi_(g);
  return g;
}

function lvtTT_() { return ['dragon_d', 'satan', 'matu', 'fox', 'blackhole', 'jiang']; }
function lvtLaTa_(l) { return lvtTT_().indexOf(l) >= 0; }
function lvtHinh_(l, i) { return lvtLaTa_(l) ? window.evoTaB(l, Math.min(5, 1 + Math.floor(i / 2)), 'big canh phai') : window.evo(l, 'base', i, 'big canh phai'); }
function lvtDien_(l) {
  return function (t, i) {
    var m = THOAI_MOI[l] || {}, d = S.data || {};
    t = String(t).replace(/\{tick\}/g, String((d.lichSuLuyen || []).length >= 20 ? 'hơn 20' : (d.lichSuLuyen || []).length || 'vài'));
    if (m.xung) t = t.replace(/\{ta\}/g, m.xung[i]).replace(/\{goi\}/g, m.goi[i]);
    return lvnHoa_(TRUYEN.hoa(t.replace(/([.!?] (?:… )?|^… |^– |[.!?…] – )([a-zà-ỹđ])/g, function (_, a, b) { return a + b.toUpperCase(); })));
  };
}
function lvtSo_(g, l) { return (g.t[l] && g.t[l].n) || 0; }
function lvtMon_(g) { var s = 0; Object.keys(g.t).forEach(function (l) { s += Math.min(9, lvtSo_(g, l)); }); return s; }
function lvtDen_(g) { return Object.keys(g.t).filter(function (l) { return g.t[l].chay; }).length; }
/* Chương mở của linh vật mình nuôi: mỗi mức tiến hoá 1 chương, hoặc cứ 5 ngày có luyện thêm 1 chương (cái nào nhiều hơn) */
function lvtMo_(g) { var d = S.data; return Math.min(10, Math.max(lvMuc(d.cap.cap) + 1, 1 + Math.floor((g.cm || 0) / 5))); }
/* Trạng thái một linh vật: n đã nghe, mo mở tới, hen = hôm nay đã nghe chương mới rồi */
function lvtTrang_(g, l) {
  var ln = lvMa(), s = g.t[l] || {}, n = s.n || 0, nay = lvtNgay_();
  if (l === ln) { var mo = lvtMo_(g); return { n: n, mo: Math.max(n, mo), hen: n < mo && s.d === nay, vao: true }; }
  if (lvtLaTa_(l) && !lvtDen_(g)) return { n: n, mo: n, hen: false, vao: n > 0 };
  var kh = g.kh, khach = kh && kh.d === nay;
  var duoc = n < 10 && (!khach || kh.ln === l) && !(khach && kh.ln === l && s.d === nay);
  return { n: n, mo: duoc ? n + 1 : n, hen: !duoc && n < 10, vao: n > 0 || !khach || kh.ln === l };
}
function lvtCoMoi_(g) { var ln = lvMa(); if (!ln) return false; var t = lvtTrang_(g, ln); return t.n < t.mo && !t.hen; }

function lvtKe_(l, i) {
  var g = lvtDoc_(), s = g.t[l] = g.t[l] || {}, nay = lvtNgay_();
  if (!s.b) { s.b = nay; lvtGhi_(g); }
  TRUYEN.doc({
    ln: l, i: i, hinh: lvtHinh_, dien: lvtDien_(l),
    nho: { c: s.c || {}, vang: false, biet: TRUYEN.biet(l, function (x) { return lvtSo_(lvtDoc_(), x); }) },
    chon: function (ch, x) { var g2 = lvtDoc_(), s2 = g2.t[l] = g2.t[l] || {}; (s2.c = s2.c || {})[ch] = x; (s2.u = s2.u || {})[ch] = Math.floor(Date.now() / 1000); lvtGhi_(g2); },
    het: function () {
      var g2 = lvtDoc_(), s2 = g2.t[l] = g2.t[l] || {};
      if ((s2.n || 0) < i + 1) { s2.n = i + 1; s2.d = lvtNgay_(); if (l !== lvMa()) g2.kh = { d: lvtNgay_(), ln: l }; }
      if (i === 9) s2.chay = 1;
      lvtGhi_(g2); lvtVeNut_();
    },
    ben: lvtBen_, hop: function () { return lvtHopMo_(lvtChuan_(lvtDoc_())); }, moHop: lvtHop_
  });
}
function lvtMuc_(l) {
  var g = lvtDoc_(), t = lvtTrang_(g, l);
  TRUYEN.muc({
    ln: l, n: t.n, mo: t.mo, hen: t.hen,
    dieu: function (i) { return l === lvMa() ? 'Mở khi linh vật lên mức ' + (i + 1) + ' hoặc chăm luyện thêm vài ngày' : 'Mỗi ngày mời được một vị khách kể một chương'; },
    doc: function (i) { lvtKe_(l, i); }, ben: lvtBen_
  });
}
function lvtBen_() {
  var g = lvtChuan_(lvtDoc_());
  var ln = lvMa(), kh = g.kh && g.kh.d === lvtNgay_() ? g.kh.ln : '';
  TRUYEN.ben({
    hinh: lvtHinh_, daHop: lvtChuan_(g).h, moHop: lvtHop_, moKet: lvtKet_,
    khach: kh ? 'Khách hôm nay: ' + TRUYEN.TEN[kh] + '. Mai mời tiếp được.' : 'Ngoài ' + (TRUYEN.TEN[ln] || 'linh vật của em') + ', mỗi ngày mời thêm được một khách kể một chương.' + (lvtDen_(lvtChuan_(g)) ? '' : ' Tà tu thì đợi bến có một ngọn đèn sáng mới chịu ra.'),
    tt: function (l) { var g2 = lvtChuan_(lvtDoc_()), t = lvtTrang_(g2, l), s = g2.t[l] || {}; return { n: t.n, chay: !!s.chay, vao: t.vao, moi: l === ln && lvtCoMoi_(g2) }; },
    mo: lvtMuc_
  });
}
function lvtHopMo_(g) { for (var k = 0; k < 4; k++) if (!g.h[k]) return lvtMon_(g) >= LVT_MON[k] ? k : -1; return -1; }
function lvtKetMo_(g) { return lvtDen_(g) >= 3 && [0, 1, 2, 3].every(function (k) { return g.h[k]; }); }
function lvtHop_(k) {
  TRUYEN.hop(k, { hinh: lvtHinh_, moKet: lvtKet_, ketMo: function () { var g = lvtChuan_(lvtDoc_()); return lvtKetMo_(g) && !g.k; }, xong: function () { var g = lvtDoc_(); g.h[k] = 1; lvtGhi_(g); lvtVeNut_(); } });
}
function lvtKet_() {
  var g = lvtDoc_(); if (!g.k) { g.k = lvtNgay_(); lvtGhi_(g); }
  TRUYEN.ket({ hinh: lvtHinh_ });
}

/* Nút trên thẻ linh vật ở màn Tôi */
function lvtVeNut_() {
  var the = document.querySelector('#slot-toi-top .lv-card'), ln = lvMa();
  if (!the || !ln || !LVN.xong || !window.TRUYEN || LVH.doi) return;
  var g = lvtChuan_(lvtDoc_()), moi = lvtCoMoi_(g), hop = lvtHopMo_(g), ket = lvtKetMo_(g) && !g.k;
  var o = the.querySelector('.lvt-hang'); if (!o) { o = document.createElement('div'); o.className = 'lvt-hang'; the.appendChild(o); }
  var t = lvtTrang_(g, ln);
  o.innerHTML = '<button class="lvt-nut' + (moi ? ' moi' : '') + '" data-lvt="ke">🏮 ' + (moi ? 'Có chương mới · nghe ' + esc(TRUYEN.TEN[ln]) + ' kể' : 'Chuyện của ' + esc(TRUYEN.TEN[ln]) + ' · ' + t.n + '/10') + '</button>' +
    '<button class="lvt-nut" data-lvt="ben">🌊 Bến đèn' + (lvtDen_(g) ? ' · ' + lvtDen_(g) + ' đèn' : '') + '</button>' +
    (hop >= 0 ? '<button class="lvt-nut moi" data-lvt="hop">🌫️ Họp trong sương</button>' : '') +
    (ket || g.k ? '<button class="lvt-nut' + (ket ? ' moi' : '') + '" data-lvt="ket">✨ Hồi kết</button>' : '');
  Array.prototype.forEach.call(o.querySelectorAll('[data-lvt]'), function (b) {
    b.onclick = function (e) {
      e.stopPropagation();
      var v = b.getAttribute('data-lvt'), g2 = lvtDoc_();
      if (v === 'ke') { var t2 = lvtTrang_(g2, ln); if (t2.n < t2.mo && !t2.hen) lvtKe_(ln, t2.n); else lvtMuc_(ln); }
      else if (v === 'ben') lvtBen_();
      else if (v === 'hop') { var k = lvtHopMo_(lvtChuan_(g2)); if (k >= 0) lvtHop_(k); }
      else if (v === 'ket') lvtKet_();
    };
  });
  var big = document.getElementById('lvBig'); if (big) big.classList.toggle('lvt-den', moi);
}

onHook('sau_ve', function (man) {
  if (!LVN_BAT) return;
  if (!LVN.xong) { if (S.token && S.data) setTimeout(lvnNap_, 1200); return; }
  if (man === 'toi' && S.data && LVN_BETA) { try { lvtNhan_(); lvtVeNut_(); } catch (e) { if (window.console) console.warn(e); } }
});

/* Màn giáo viên (Điểm lớp) cũng dùng hình mới: tải bộ hình rồi vẽ lại lưới (trước đây chỉ học sinh đăng nhập mới tải) */
function lvnGv_() {
  if (!LVN_BAT || LVN.xong || LVN.choGv || !window.LVH) return;
  lvnNap_();
  var lan = 0;
  LVN.choGv = setInterval(function () {
    if (!LVN.xong && ++lan < 100) return;
    clearInterval(LVN.choGv); LVN.choGv = 0;
    if (LVN.xong && window.GVS && GVS.tab === 'lop') gvVeLuoi_();
  }, 150);
}
if (typeof gvVeLuoi_ === 'function') { var lvnGocLuoi = gvVeLuoi_; gvVeLuoi_ = function () { var r = lvnGocLuoi.apply(this, arguments); lvnGv_(); return r; }; }
