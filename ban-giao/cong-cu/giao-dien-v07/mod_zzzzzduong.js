/* ---------- Đường cung thủ – một người chơi (tiền tố dc-), chỉ bản beta. Cô My chốt 28/12/2026 ----------
   Quái đi theo đường ngoằn ngoèo. Đúng 1 câu = 5 điểm; 30 điểm đặt 1 cung thủ (đặt tự do, ngoài đường), tự bắn.
   Chạm cung thủ để nâng cấp (30 điểm, tối đa cấp 3). Quái vẫn đi trong lúc đọc câu hỏi, đợt sau đông và khoẻ hơn.
   Điểm chỉ có từ trả lời đúng; hạ quái được XP để xếp hạng (chưa cộng vào EXP của app).
   Dùng lại hình, tiếng, bảng xếp hạng của Thủ thành (gt-) và phòng câu hỏi (modThanhMo + modDuaTraLoi). */
/* đường uốn lượn: 5 hàng gợn sóng nối nhau bằng khúc quay tròn */
function dcTaoDuong_() {
  var ds = [[-20, 58]], hang = [58, 138, 218, 298, 378];
  var y = function (i, x) { return hang[i] + 22 * Math.sin((x - 50) / 42); };
  hang.forEach(function (h, i) {
    var xuoi = i % 2 === 0, tu = xuoi ? (i ? 50 : 0) : 420, den = xuoi ? 420 : 50;
    for (var k = 0; k <= 24; k++) { var x = tu + (den - tu) * k / 24; ds.push([x, y(i, x)]); }
    if (i === hang.length - 1) return;
    var y0 = y(i, den), y1 = y(i + 1, den);
    for (var j = 1; j < 8; j++) { var g = Math.PI * j / 8; ds.push([den + (xuoi ? 1 : -1) * 36 * Math.sin(g), y0 + (y1 - y0) * (1 - Math.cos(g)) / 2]); }
  });
  return ds;
}
var DC_W = 480, DC_H = 440, DC_DUONG = dcTaoDuong_();
var DC_DIEM = 5, DC_GIA = 30, DC_CAP = 3, DC_TIM = 10, DC_TOC = 18, DC_BAY = 0.22;
var DC_TAM = [0, 100, 110, 135], DC_NHIP = [0, 1.6, 1.1, 1], DC_LUC = [0, 1, 1, 2];
var DC_DAI = DC_DUONG.reduce(function (t, p, i) { return i ? t + Math.hypot(p[0] - DC_DUONG[i - 1][0], p[1] - DC_DUONG[i - 1][1]) : 0; }, 0);
function dcCho_(s) {
  for (var i = 1; i < DC_DUONG.length; i++) {
    var a = DC_DUONG[i - 1], b = DC_DUONG[i], d = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (s <= d || i === DC_DUONG.length - 1) return [a[0] + (b[0] - a[0]) * s / d, a[1] + (b[1] - a[1]) * s / d];
    s -= d;
  }
}
function dcCachDuong_(x, y) {
  var m = 1e9;
  for (var i = 1; i < DC_DUONG.length; i++) {
    var a = DC_DUONG[i - 1], b = DC_DUONG[i], dx = b[0] - a[0], dy = b[1] - a[1];
    var t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy)));
    m = Math.min(m, Math.hypot(x - a[0] - t * dx, y - a[1] - t * dy));
  }
  return m;
}
function dcMoi_() { return { t: 0, quai: [], ten: [], cung: [], chet: [], dot: 0, choDot: 25, cho: [], choCon: 0, tim: DC_TIM, diem: 0, dung: 0, xp: 0, ha: 0, so: 0, xong: '', bao: [], keuLuc: -9 }; }
/* đợt thứ w (từ 1): số con tăng dần, loại khoẻ xuất hiện dần, sau đợt 8 máu dày thêm */
function dcDot_(w) {
  var n = Math.min(10, 1 + Math.ceil(w / 2)), ds = [];
  for (var i = 0; i < n; i++) ds.push(w >= 9 && i % 5 === 4 ? 10 : w >= 6 && i % 3 === 2 ? 7 : w >= 3 && i % 2 === 1 ? 5 : 3);
  return ds;
}
function dcMau_(loai, w) { return Math.round(loai * (1 + Math.max(0, w - 8) * 0.15)); }
/* chạm vào chỗ (x, y): trúng cung thủ thì nâng cấp, chỗ trống ngoài đường thì đặt mới. Trả về lời báo */
function dcCham_(g, x, y) {
  if (g.xong) return '';
  var c = g.cung.filter(function (a) { return Math.hypot(a.x - x, a.y - 16 - y) < 26; })[0];
  if (c) {
    g.chon = c;
    if (c.cap >= DC_CAP) return 'Cung thủ này đã cấp cao nhất';
    if (g.diem < DC_GIA) return 'Cần ' + DC_GIA + ' điểm để nâng cấp';
    g.diem -= DC_GIA; c.cap++; return '⬆️ Cung thủ lên cấp ' + c.cap;
  }
  g.chon = null;
  if (g.diem < DC_GIA) return 'Cần ' + DC_GIA + ' điểm để đặt cung thủ';
  if (dcCachDuong_(x, y) < 27) return 'Không đặt trên đường đi';
  if (x < 18 || x > DC_W - 18 || y < 30 || y > DC_H - 6) return 'Đặt vào trong một chút';
  if (g.cung.some(function (a) { return Math.hypot(a.x - x, a.y - y) < 36; })) return 'Chỗ này sát cung thủ khác';
  g.diem -= DC_GIA; g.cung.push({ x: x, y: y, cap: 1, cho: 0, vua: 0 }); g.chon = g.cung[g.cung.length - 1];
  return '🏹 Đã đặt cung thủ';
}
function dcDung_(g) { g.dung++; g.diem += DC_DIEM; }
function dcBuoc_(g, dt) {
  if (g.xong) return;
  g.t += dt;
  if (!g.cho.length && (g.choDot -= dt) <= 0) { g.dot++; g.cho = dcDot_(g.dot); g.choCon = 0; g.choDot = 18; g.bao.push('Đợt ' + g.dot); }
  if (g.cho.length && (g.choCon -= dt) <= 0) { var l = g.cho.shift(), m = dcMau_(l, g.dot); g.quai.push({ id: ++g.so, loai: l, mau: m, max: m, s: 0, rung: 0 }); g.choCon = Math.max(3.5, 6 - g.dot * 0.2); }
  g.cung.forEach(function (c) {
    c.cho -= dt; c.vua = Math.max(0, c.vua - dt);
    if (c.cho > 0) return;
    var q = null;
    g.quai.forEach(function (k) {
      var p = dcCho_(k.s);
      if (p[0] < 0 || Math.hypot(p[0] - c.x, p[1] - c.y) > DC_TAM[c.cap] || (q && k.s <= q.s)) return;
      var bay = g.ten.reduce(function (t, a) { return t + (a.q === k.id ? a.luc : 0); }, 0);
      if (k.mau > bay) q = k;
    });
    if (!q) { c.cho = 0; return; }
    g.ten.push({ q: q.id, x: c.x, y: c.y - 24, p: 0, luc: DC_LUC[c.cap] }); c.cho = DC_NHIP[c.cap]; c.vua = 0.4;
  });
  g.ten = g.ten.filter(function (a) {
    var q = g.quai.filter(function (k) { return k.id === a.q; })[0];
    if (!q) return false;
    var p = dcCho_(q.s); a.dx = p[0]; a.dy = p[1] - 14;
    if ((a.p += dt / DC_BAY) < 1) return true;
    q.mau -= a.luc; q.rung = 0.2;
    if (q.mau <= 0) { g.quai.splice(g.quai.indexOf(q), 1); g.chet.push({ x: p[0], y: p[1], loai: q.loai, t: 0.6 }); g.ha++; g.xp += GT_QUAI[q.loai].xp; }
    return false;
  });
  g.chet = g.chet.filter(function (q) { return (q.t -= dt) > 0; });
  g.quai = g.quai.filter(function (q) {
    q.s += DC_TOC * dt; q.rung = Math.max(0, q.rung - dt);
    if (q.loai <= 5 && q.s > 30 && Math.floor(g.t * 1.25 + q.id * 0.5) !== Math.floor((g.t - dt) * 1.25 + q.id * 0.5) && g.t - g.keuLuc >= 0.9) { g.am = 1; g.keuLuc = g.t; }
    if (q.s < DC_DAI) return true;
    g.tim--; return false;
  });
  if (g.tim <= 0) { g.tim = 0; g.xong = 'thua'; }
}

/* ---- vẽ ---- */
var DC_NEN = null;
function dcNen_() {
  if (DC_NEN) return DC_NEN;
  var cv = document.createElement('canvas'); cv.width = DC_W * 2; cv.height = DC_H * 2;
  var c = cv.getContext('2d'); c.scale(2, 2);
  c.fillStyle = '#8fce6a'; c.fillRect(0, 0, DC_W, DC_H);
  c.fillStyle = 'rgba(255,255,255,.08)';
  for (var i = 0; i < 90; i++) { c.beginPath(); c.arc((i * 97) % DC_W, (i * 53 + (i % 7) * 31) % DC_H, 3 + i % 9, 0, 7); c.fill(); }
  c.lineJoin = 'round'; c.lineCap = 'round';
  [[46, '#a77b45'], [38, '#e6c58c']].forEach(function (k) {
    c.lineWidth = k[0] - 8; c.strokeStyle = k[1]; c.beginPath();
    DC_DUONG.forEach(function (p, i) { if (i) c.lineTo(p[0], p[1]); else c.moveTo(p[0], p[1]); }); c.stroke();
  });
  return cv;
}
function dcVe_(c, g, chop) {
  var hinh = gtHinh_(), nen = dcNen_();
  c.drawImage(nen, 0, 0, DC_W, DC_H);
  if (g.chon && g.cung.indexOf(g.chon) >= 0) { c.beginPath(); c.arc(g.chon.x, g.chon.y - 12, DC_TAM[g.chon.cap], 0, 7); c.fillStyle = 'rgba(255,255,255,.22)'; c.fill(); }
  var ds = [{ y: DC_DUONG[DC_DUONG.length - 1][1] + 30, ve: function () { gtDan_(c, 'thanh', 444, DC_H - 14, 96); } }];
  g.chet.forEach(function (q) { ds.push({ y: q.y, ve: function () { c.globalAlpha = Math.min(1, q.t * 2.5); gtQuai_(c, 'q' + q.loai + '_chet', q.x, q.y + 14, 0.6); c.globalAlpha = 1; } }); });
  g.quai.forEach(function (q) {
    var p = dcCho_(q.s), nhay = q.loai <= 5 ? Math.abs(Math.sin((g.t * 1.25 + q.id * 0.5) * Math.PI)) * 9 : Math.abs(Math.sin(g.t * 8 + q.id)) * 3;
    ds.push({ y: p[1], ve: function () {
      var dang = q.rung ? 'dau' : (g.t * 2.5 + q.id) % 2 < 1 ? 'di1' : 'di2', anh = 'q' + q.loai + '_' + dang;
      if (!hinh[anh]) anh = 'q' + q.loai + '_di1';
      gtQuai_(c, anh, p[0], p[1] + 14 - nhay, 0.6);
      var y = p[1] + 8 - GT_CAO[q.loai] * 0.6 - nhay;
      c.fillStyle = '#fff'; c.fillRect(p[0] - 15, y, 30, 5); c.fillStyle = '#e8413c'; c.fillRect(p[0] - 15, y, 30 * q.mau / q.max, 5);
    } });
  });
  g.cung.forEach(function (a) {
    ds.push({ y: a.y, ve: function () {
      gtDan_(c, a.vua > 0.2 ? 'linh_ban' : a.cho < 0.35 && g.quai.length ? 'linh_keo' : 'linh_cho', a.x, a.y, 44 + a.cap * 3);
      c.font = 'bold 11px sans-serif'; c.textAlign = 'center';
      c.fillStyle = ['', '#64748b', '#2563eb', '#d97706'][a.cap]; c.beginPath(); c.arc(a.x + 14, a.y - 4, 8, 0, 7); c.fill();
      c.fillStyle = '#fff'; c.fillText(a.cap, a.x + 14, a.y);
    } });
  });
  ds.sort(function (a, b) { return a.y - b.y; }).forEach(function (o) { o.ve(); });
  g.ten.forEach(function (a) {
    var x = a.x + (a.dx - a.x) * a.p, y = a.y + (a.dy - a.y) * a.p, goc = Math.atan2(a.dy - a.y, a.dx - a.x);
    c.save(); c.translate(x, y); c.rotate(goc); c.strokeStyle = '#4a2c10'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(-14, 0); c.lineTo(2, 0); c.stroke();
    c.fillStyle = '#333'; c.beginPath(); c.moveTo(7, 0); c.lineTo(1, -4); c.lineTo(1, 4); c.fill(); c.restore();
  });
  if (chop) { c.font = 'bold 26px sans-serif'; c.textAlign = 'center'; c.lineWidth = 5; c.strokeStyle = '#fff'; c.strokeText(chop, DC_W / 2, 265); c.fillStyle = '#7a2d00'; c.fillText(chop, DC_W / 2, 265); }
}

/* ---- màn chơi ---- */
var DC = null;
function dcMo_(r) {
  dcDong_();
  var m = document.createElement('div'); m.id = 'dcMan'; m.className = 'dx-man';
  m.innerHTML = '<div class="dx-trong"><div class="dx-dau"><span>🏹</span><span class="gt-so" id="dcSo"></span><button type="button" class="dx-thoat" id="dcThoat">Thoát</button></div>' +
    '<canvas class="dc-san" id="dcSan" width="' + DC_W * 2 + '" height="' + DC_H * 2 + '"></canvas><div class="muted small dc-goiy" id="dcGoiY">Đúng 1 câu được ' + DC_DIEM + ' điểm. Đủ ' + DC_GIA + ' điểm: chạm vào bãi cỏ để đặt cung thủ, chạm cung thủ để nâng cấp.</div>' +
    '<div class="dx-bao" id="dcBao"></div><div id="dcNoi"></div></div>';
  document.body.appendChild(m);
  DC = { g: dcMoi_(), id: r.phong.id, ma: r.ma, ve: r.ve, gui: false, luc: 0, chop: '', chopHet: 0, khoa: 0, raf: 0 };
  gtTaiAm_();
  $('dcThoat').onclick = dcThoat_;
  $('dcSan').onclick = function (e) {
    if (!DC || DC.g.xong) return;
    var o = this.getBoundingClientRect(), loi = dcCham_(DC.g, (e.clientX - o.left) * DC_W / o.width, (e.clientY - o.top) * DC_H / o.height);
    $('dcGoiY').textContent = loi;
  };
  dcCau_(r.cau);
  DC.raf = requestAnimationFrame(dcKhung_);
}
function dcDong_() {
  if (DC) { cancelAnimationFrame(DC.raf); if (!DC.g.xong && DC.g.xp) dcGhi_(DC).catch(function () { }); }
  DC = null;
  var m = $('dcMan'); if (m) m.remove();
}
function dcThoat_() {
  if (!DC || DC.g.xong) return dcDong_();
  DC.g.xong = 'thoat'; cancelAnimationFrame(DC.raf);
  $('dcSan').hidden = true; $('dcGoiY').hidden = true;
  dcHet_();
}
function dcKhung_(nay) {
  if (!DC || !$('dcSan')) return;
  var g = DC.g, dt = DC.luc ? Math.min(0.1, (nay - DC.luc) / 1000) : 0;
  DC.luc = nay;
  if (!document.hidden) dcBuoc_(g, dt);
  if (g.am) { gtKeu_(); g.am = 0; }
  if (g.bao.length && nay >= DC.chopHet) { DC.chop = g.bao.shift(); DC.chopHet = nay + 1100; }
  var c = $('dcSan').getContext('2d'); c.setTransform(2, 0, 0, 2, 0, 0);
  dcVe_(c, g, nay < DC.chopHet ? DC.chop : '');
  var so = '❤️ ' + g.tim + ' · 🪙 ' + g.diem + '/' + DC_GIA + ' · ⭐ ' + g.xp + ' XP';
  if ($('dcSo').textContent !== so) $('dcSo').textContent = so;
  if (DC.khoa && Date.now() >= DC.khoa) { DC.khoa = 0; dcNutBat_(); }
  if (g.xong) return dcHet_();
  DC.raf = requestAnimationFrame(dcKhung_);
}
function dcNutBat_() { Array.prototype.forEach.call(document.querySelectorAll('#dcNoi button'), function (b) { b.disabled = !!(DC && (DC.gui || DC.khoa)); }); }
function dcCau_(c) {
  var noi = $('dcNoi'); if (!noi) return;
  if (!c) { noi.innerHTML = '<div class="dx-to">Hết giờ của ván này. Em bấm Thoát rồi mở ván mới nhé.</div>'; return; }
  dxVeCau_(noi, c, dcTra_);
  if (c.cho) DC.khoa = Date.now() + c.cho;
  dcNutBat_();
}
function dcTra_(stt, v) {
  if (!DC || DC.gui || DC.khoa || DC.g.xong) return;
  if (typeof FX !== 'undefined' && FX.on) fxAc();
  var T = DC; T.gui = true; dcNutBat_();
  dxGoi_('modDuaTraLoi', [T.id, T.ma, T.ve, stt, v]).then(function (r) {
    if (DC !== T || T.g.xong) return;
    T.gui = false;
    if (r.nhanh) { toast('Đọc kĩ rồi bấm nhé!'); T.khoa = Date.now() + 700; return dcNutBat_(); }
    if (r.ketQua) {
      var bao = $('dcBao');
      if (r.ketQua.dung) dcDung_(T.g);
      bao.className = 'dx-bao ' + (r.ketQua.dung ? 'dung' : 'sai');
      bao.textContent = r.ketQua.dung ? '✅ Chính xác! +' + DC_DIEM + ' điểm' : '❌ Sai rồi.' + (r.ketQua.dapAn ? ' Đáp án: ' + r.ketQua.dapAn : '');
    }
    dcCau_(r.cau);
  }).catch(function (e) {
    if (DC !== T || T.g.xong) return;
    T.gui = false; dcNutBat_(); toast('⚠️ Mạng chậm, em bấm lại nhé. ' + ((e && e.message) || ''));
  });
}
function dcGhi_(T) { return dxGoi_('modDuongDiem', [T.id, T.ma, T.ve, T.g.xp, T.g.ha]); }
function dcHet_() {
  var T = DC, g = T.g, noi = $('dcNoi');
  $('dcBao').textContent = ''; $('dcThoat').textContent = 'Đóng'; $('dcSo').textContent = '🏁 Kết thúc ván';
  noi.innerHTML = '<div class="dx-to"><b>' + (g.xong === 'thoat' ? '🏁</b>Điểm ván này' : '💥</b>Thành đã bị phá!') + '<div class="gt-diem">⭐ ' + g.xp + ' XP</div><div class="muted small">Hạ ' + g.ha + ' con quái · tới đợt ' + g.dot + '</div><button type="button" class="btn" id="dcLai">🔁 Chơi ván mới, phá kỉ lục</button></div><div class="card" id="dcBang"><div class="spin">Đang tải bảng xếp hạng…</div></div>';
  $('dcLai').onclick = function () { this.disabled = true; DC.mo(); };
  var hien = function (ds, ten) { if (DC === T && $('dcBang')) $('dcBang').innerHTML = '<b>🏆 Bảng xếp hạng của lớp</b>' + gtBang_(ds, ten); };
  var loi = function () { if (DC === T && $('dcBang')) $('dcBang').innerHTML = '<div class="muted small">Chưa tải được bảng xếp hạng (mạng chậm).</div>'; };
  dcGhi_(T).then(function (r) {
    if (r.bang) return hien(r.bang, r.ten);
    if (String(T.ma).indexOf('GV') === 0) return gvGoi_('gvDuongBang', [GVS.lop]).then(function (ds) { hien(ds); }, loi);
    loi();
  }).catch(loi);
}
function dcVao_(mo, nut) {
  if (typeof FX !== 'undefined' && FX.on) fxAc();
  var chu = nut && nut.textContent;
  if (nut) { nut.disabled = true; nut.textContent = 'Đang mở…'; }
  var tra = function () { if (nut) { nut.disabled = false; nut.textContent = chu; } };
  mo().then(function (r) { tra(); dcMo_(r); DC.mo = function () { dcVao_(mo, $('dcLai')); }; })
    .catch(function (e) { tra(); toast('⚠️ ' + ((e && e.message) || e)); });
}
function dcThe_() {
  var app = $('app'), cu = $('dcThe'), man = app && app.dataset.v;
  if (!app || !S.token || !S.data || S.tab !== 'luyen' || man === 'gv' || man === 'dn' || (S.de && !S.de.kq)) { if (cu) cu.remove(); return; }
  if (cu) return;
  var d = document.createElement('div');
  d.id = 'dcThe'; d.className = 'card dx-moi';
  d.innerHTML = '<div class="sp"><b>🏹 Đường cung thủ</b><div class="muted small">Trả lời đúng để mua cung thủ chặn quái</div></div><button class="btn" type="button">Chơi</button>';
  app.insertBefore(d, app.firstChild);
  d.querySelector('button').onclick = function () { dcVao_(function () { return dxGoi_('modThanhMo', [S.token]); }, this); };
}
function dcGvVe_(el) {
  el.innerHTML = gvTop_('🏹 Đường cung thủ', 'gvSelDc') + '<button type="button" class="tc-ve" id="dcVeTro">‹ Các trò chơi</button>' +
    '<div class="card"><p>Trò chơi một mình: học sinh mở tab <b>Luyện đề</b> → thẻ <b>Đường cung thủ</b> → <b>Chơi</b>. Đúng 1 câu 5 điểm, 30 điểm mua hoặc nâng một cung thủ. Ai nhiều XP hơn đứng trên. Chưa cộng vào EXP của app.</p><div class="dx-nut"><button type="button" class="btn" id="dcThu">Cô chơi thử</button></div></div>' +
    '<div class="card"><b>🏆 Điểm cao của lớp</b><div id="dcBangGv"><div class="spin">Đang tải…</div></div></div>';
  gvGoi_('gvDuongBang', [GVS.lop]).then(function (r) { if ($('dcBangGv')) $('dcBangGv').innerHTML = gtBang_(r); }).catch(function (e) { if ($('dcBangGv')) $('dcBangGv').textContent = (e && e.message) || String(e); });
  gvGanLop_('gvSelDc', function () { dcGvVe_(el); });
  $('dcVeTro').onclick = function () { tcVe_(el); };
  $('dcThu').onclick = function () { dcVao_(function () { return gvGoi_('gvThanhThu', [GVS.lop]); }, this); };
}
if (DX_BAT) {
  TC_TRO.push({ id: 'duong', icon: '🏹', ten: 'Đường cung thủ', mota: 'Một người: mua cung thủ chặn quái trên đường', ve: dcGvVe_ });
  onHook('sau_ve', function () { setTimeout(dcThe_, 0); });
}
