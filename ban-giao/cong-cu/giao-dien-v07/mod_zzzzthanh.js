/* ---------- Thủ thành – chơi một mình (tiền tố gt-), chỉ bản beta. Thiết kế của cô My 27/12/2026 ----------
   Em là cung thủ trên lâu đài: đúng 1 câu = 1 mũi tên. Quái chịu 3/5/7/10 phát, mỗi loại XP riêng, đi 30 giây tới thành.
   Mỗi câu đúng được thêm 1/3/5 vàng; đủ 30 vàng thì có 1 lính dưới chân thành, 15 giây bắn 1 lần (tối đa 5).
   Câu hỏi và chấm: phòng riêng một người (modThanhMo + modDuaTraLoi). Không có thắng: quái ra mãi cho tới khi thành bị phá, ai nhiều XP hơn đứng trên (bảng điểm của lớp).
   XP chỉ tính trong trò, chưa cộng vào EXP của app. */
var GT_NHAY = 3, GT_BAY = 0.4, GT_DI = 45, GT_LINH_NHIP = 15, GT_LINH_LEN = 30, GT_LINH_CAP = 3, GT_LINH_GIA = 30, GT_LINH_MAX = 3, GT_TIM = 3, GT_CACH = 30;
var GT_QUAI = { 3: { xp: 10, mau: '#6cc04a', r: 27 }, 5: { xp: 20, mau: '#4a9be0', r: 32 }, 7: { xp: 35, mau: '#a56ad9', r: 37 }, 10: { xp: 60, mau: '#e0564a', r: 44 } };
var GT_DOT = [3, 3, 3, 5, 3, 5, 5, 7, 5, 7, 7, 10];

function gtLoai_(i) { return i < GT_DOT.length ? GT_DOT[i] : [7, 5, 10, 7, 10][(i - GT_DOT.length) % 5]; }

/* phần luật chơi (không đụng màn hình – để thử được bằng máy). x: 1 = chỗ quái xuất hiện, 0 = tới thành */
/* lính phụ: cứ 30 giây lên 1 cấp, mỗi cấp đợi bớt 5 giây (15 → 10 → 5), cấp 3 là hết; tối đa 3 lính */
function gtCap_(l) { return Math.min(GT_LINH_CAP, 1 + Math.floor((l.tuoi || 0) / GT_LINH_LEN)); }
function gtNhip_(l) { return GT_LINH_NHIP - 5 * (gtCap_(l) - 1); }
function gtMoi_() { return { dung: 0, timMax: GT_TIM, t: 0, chet: [], quai: [], ten: [], ra: 0, choRa: 4, tim: GT_TIM, vang: 0, linh: [], xp: 0, ha: 0, xong: '', bao: [], so: 0 }; }
/* mũi tên nhắm con gần thành nhất mà số tên đang bay chưa đủ hạ */
function gtNham_(g) {
  return g.quai.slice().sort(function (a, b) { return a.x - b.x; }).filter(function (q) { return q.mau > g.ten.filter(function (m) { return !m.truot && m.q === q.id; }).length; })[0];
}
function gtBan_(g, tu) {
  var q = gtNham_(g);
  if (!q) return false;
  g.ten.push({ q: q.id, p: 0, tu: tu });
  return true;
}
/* đã đúng 10 câu thì mỗi lần bắn 2 mũi, 20 câu thì 3 mũi */
function gtSoTen_(g) { return g.dung >= 20 ? 3 : g.dung >= 10 ? 2 : 1; }
/* bấm đáp án là bắn ngay, không đợi máy chủ: tên bay lơ lửng (cho) tới khi biết đúng hay sai */
function gtKeo_(g) {
  var ds = [];
  for (var i = 0; i < gtSoTen_(g); i++) {
    var q = gtNham_(g), m = { q: q ? q.id : 0, x: q ? q.x : 0.8, p: 0, tu: -1, cho: true, lan: i };
    g.ten.push(m); ds.push(m);
  }
  ds[0].kem = ds.slice(1); return ds[0];
}
function gtBo_(g, a) { [a].concat((a && a.kem) || []).forEach(function (m) { var i = g.ten.indexOf(m); if (i >= 0) g.ten.splice(i, 1); }); }
/* trả lời sai: tên đang bay lệch đi, cắm xuống đất */
function gtTruot_(g, a) {
  if (a && g.ten.indexOf(a) >= 0) { [a].concat(a.kem || []).forEach(function (m) { m.cho = false; m.truot = true; m.lech = 0; }); return; }
  var q = g.quai.slice().sort(function (x, y) { return x.x - y.x; })[0]; g.ten.push({ q: 0, truot: true, x: q ? q.x : 0.6, p: 0, tu: -1 });
}
/* trả lời đúng: tên trúng (chưa có quái thì giữ lại), thêm vàng, đủ vàng thì tuyển lính, đủ mốc câu đúng thì nâng cấp */
function gtDung_(g, rnd, a) {
  var r = (rnd || Math.random)(), them = r < 0.5 ? 1 : r < 0.85 ? 3 : 5;
  var ds = a ? [a].concat(a.kem || []) : [], n = a ? ds.length : gtSoTen_(g);
  for (var i = 0; i < n; i++) {
    var m = ds[i];
    if (m && g.ten.indexOf(m) >= 0 && g.quai.some(function (q) { return q.id === m.q; })) { m.cho = false; continue; }
    var j = g.ten.indexOf(m); if (j >= 0) g.ten.splice(j, 1);
    if (!gtBan_(g, -1)) g.so++;
  }
  g.dung++;
  if (g.dung === 10) g.bao.push('⚡ Từ giờ bắn 2 mũi tên!');
  if (g.dung === 15) { g.timMax = 5; g.tim = 5; g.bao.push('❤️ Thành lên 5 tim!'); }
  if (g.dung === 20) g.bao.push('⚡ Từ giờ bắn 3 mũi tên!');
  g.vang += them;
  while (g.vang >= GT_LINH_GIA && g.linh.length < GT_LINH_MAX) { g.vang -= GT_LINH_GIA; g.linh.push({ cho: GT_LINH_NHIP, tuoi: 0, vua: 0 }); g.bao.push('🏹 Thêm một lính thủ thành!'); }
  return them;
}
function gtBuoc_(g, dt) {
  if (g.xong) return;
  g.t += dt;
  g.choRa -= dt;
  if ((g.choRa <= 0 || (!g.quai.length && g.choRa > 3 && g.ra > 0))) {
    if (g.choRa > 0) g.choRa = 3;
    else { var m = gtLoai_(g.ra++); g.quai.push({ id: g.ra, loai: m, mau: m, x: 1, rung: 0 }); g.choRa = Math.max(14, GT_CACH - Math.max(0, g.ra - GT_DOT.length)); if (m >= 7) g.tb = { k: 'bao' + m, t: 2 }; }
  }
  while (g.so > 0 && gtNham_(g)) { g.so--; gtBan_(g, -1); }
  g.linh.forEach(function (l, i) {
    var cu = gtCap_(l);
    l.tuoi = (l.tuoi || 0) + dt; l.vua = Math.max(0, (l.vua || 0) - dt); l.cho -= dt;
    if (gtCap_(l) > cu) { l.cho = Math.min(l.cho, gtNhip_(l)); g.bao.push('⬆️ Lính phụ lên cấp ' + gtCap_(l) + '!'); }
    if (l.cho <= 0) { if (gtBan_(g, i)) { l.cho = gtNhip_(l); l.vua = 0.7; } else l.cho = 0; }
  });
  g.ten = g.ten.filter(function (a) {
    var q = g.quai.filter(function (x) { return x.id === a.q; })[0];
    if (q) a.x = q.x;
    if (a.cho) { a.p = Math.min(0.85, a.p + dt / 0.6 * (a.p < 0.45 ? 1 : 0.08)); return true; }
    if (a.truot && a.lech < 1) a.lech = Math.min(1, a.lech + dt / 0.15);
    a.p += dt / 0.6;
    if (a.p < 1) return true;
    if (a.truot) return false;
    if (q) { q.mau--; q.rung = 0.25; if (q.mau <= 0) { g.quai.splice(g.quai.indexOf(q), 1); g.chet.push({ x: q.x, loai: q.loai, t: 0.8 }); g.ha++; g.xp += GT_QUAI[q.loai].xp; g.bao.push('+' + GT_QUAI[q.loai].xp + ' XP'); } }
    return false;
  });
  g.chet = g.chet.filter(function (q) { q.t -= dt; return q.t > 0; });
  g.quai = g.quai.filter(function (q) {
    q.x -= dt / GT_DI; q.rung = Math.max(0, q.rung - dt);
    /* slime chạm đất sau mỗi bước nhảy: kêu "bẹt"; nhiều con thì cách nhau ít nhất 2 giây */
    var truoc = gtPha_(g.t - dt, q), nay = gtPha_(g.t, q);
    if (q.loai <= 5 && q.x >= 0.14 && truoc < GT_BAY && nay >= GT_BAY && !(g.t - g.keuLuc < 2)) { g.am = 'nhay'; g.keuLuc = g.t; }
    if (q.x > 0) return true;
    g.tim--; g.no = 1; return false;
  });
  if (g.no) g.no = Math.max(0, g.no - dt);
  if (g.tb && (g.tb.t -= dt) <= 0) g.tb = null;
  if (g.tim <= 0) g.xong = 'thua';
}

/* ---- vẽ (hình của cô, khung 640×340) ---- */
var GT_HINH = null;
function gtHinh_() {
  if (GT_HINH) return GT_HINH;
  GT_HINH = {};
  Object.keys(GT_ANH).forEach(function (k) { var im = new Image(); im.src = GT_ANH[k]; GT_HINH[k] = im; });
  return GT_HINH;
}
/* vẽ hình k cao h, (x, y) = giữa đáy */
function gtDan_(c, k, x, y, h) {
  var im = gtHinh_()[k]; if (!im.complete || !im.naturalHeight) return;
  var w = h * im.naturalWidth / im.naturalHeight; c.drawImage(im, x - w / 2, y - h, w, h);
}
var GT_CAO = { 3: 54, 5: 64, 7: 78, 10: 98 };
/* ảnh quái giữ đúng tỉ lệ giữa các dáng (lưu gấp 1,6 lần) */
function gtQuai_(c, k, x, y, to) { var im = gtHinh_()[k]; if (im && im.complete && im.naturalHeight) gtDan_(c, k, x, y, im.naturalHeight / 1.6 * to); }
function gtTim_(c, x, y, r, con) {
  c.beginPath(); c.moveTo(x, y + r);
  c.bezierCurveTo(x - r * 1.8, y - r * 0.2, x - r * 0.8, y - r * 1.4, x, y - r * 0.4);
  c.bezierCurveTo(x + r * 0.8, y - r * 1.4, x + r * 1.8, y - r * 0.2, x, y + r);
  c.fillStyle = con ? '#e8413c' : '#4a5468'; c.fill(); c.lineWidth = 1.5; c.strokeStyle = '#3b1d1d'; c.stroke();
}
/* trời, mây, đồi, cây, đường và tháp đứng yên: vẽ 1 lần rồi dán lại mỗi khung cho máy yếu đỡ nặng */
var GT_NEN = null;
function gtNen_() {
  if (GT_NEN) return GT_NEN;
  var cv = document.createElement('canvas'); cv.width = 1280; cv.height = 680;
  var c = cv.getContext('2d'); c.setTransform(2, 0, 0, 2, 0, 0);
  var troi = c.createLinearGradient(0, 0, 0, 260); troi.addColorStop(0, '#8fd3ff'); troi.addColorStop(1, '#e4f5ff');
  c.fillStyle = troi; c.fillRect(0, 0, 640, 340);
  gtDan_(c, 'may', 225, 78, 46); gtDan_(c, 'may', 440, 52, 36); gtDan_(c, 'may', 570, 112, 30);
  c.fillStyle = '#b5de7e'; c.beginPath(); c.moveTo(0, 260); c.quadraticCurveTo(220, 180, 420, 250); c.quadraticCurveTo(540, 205, 640, 240); c.lineTo(640, 340); c.lineTo(0, 340); c.fill();
  gtDan_(c, 'cay', 300, 258, 70); gtDan_(c, 'bui', 345, 262, 26); gtDan_(c, 'cay', 560, 262, 84); gtDan_(c, 'bui', 470, 264, 24);
  c.fillStyle = '#6cbc45'; c.fillRect(0, 260, 640, 80);
  c.fillStyle = '#d9b77a'; c.fillRect(0, 280, 640, 38);
  c.fillStyle = '#b98f55'; c.fillRect(0, 318, 640, 4);
  [[150, 278], [260, 338], [390, 278], [455, 340], [590, 336], [620, 279]].forEach(function (p) { gtDan_(c, 'co', p[0], p[1], 16); });
  gtDan_(c, 'thanh', 62, 318, 236);
  if (Object.keys(gtHinh_()).every(function (k) { return GT_HINH[k].complete; })) GT_NEN = cv;
  return cv;
}
function gtCung_(c, x, y, h, keo) { gtDan_(c, 'cung', x - (keo ? 3 : 0), y, h); }
function gtQuaiX_(q) { return 140 + q.x * 468; }
/* slime đi từng bước: trong 3 giây thì nhảy một quãng dài ở 1,2 giây đầu rồi nằm nghỉ. Chỉ đổi chỗ vẽ, luật chơi vẫn đi đều */
function gtPha_(t, q) { return ((t / GT_NHAY + q.id * 0.37) % 1 + 1) % 1; }
function gtVeX_(g, q) {
  if (!(q.loai <= 5)) return gtQuaiX_(q);
  var u = gtPha_(g.t, q), v = Math.min(1, u / GT_BAY);
  return gtQuaiX_(q) + 468 * GT_NHAY / GT_DI * (u - v * v * (3 - 2 * v));
}
function gtVe_(c, g, chop) {
  c.drawImage(gtNen_(), 0, 0, 640, 340);
  c.save(); c.beginPath(); c.rect(0, 0, 640, 127); c.clip();
  gtCung_(c, 66, 148, 68, g.ten.some(function (a) { return a.tu === -1 && a.p < 0.35; }));
  c.restore();
  for (var n = 0; n < g.timMax; n++) gtTim_(c, g.timMax > 3 ? 34 + n * 14 : 42 + n * 20, 170, g.timMax > 3 ? 6 : 8, n < g.tim);
  /* lính dưới chân thành */
  g.linh.forEach(function (l, k) {
    var x = 132 + k * 34, y = 320 + (k % 2) * 12, cap = gtCap_(l);
    gtDan_(c, l.vua > 0 ? 'linh_ban' : l.cho < 1.5 ? 'linh_keo' : 'linh_cho', x, y + 2, 54);
    c.fillStyle = '#1d2433'; c.fillRect(x - 11, y + 2, 22, 5); c.fillStyle = '#ffd43b'; c.fillRect(x - 10, y + 3, 20 * (1 - Math.max(0, l.cho) / gtNhip_(l)), 3);
    c.beginPath(); c.arc(x - 17, y + 2, 7, 0, 7); c.fillStyle = ['#c98b4a', '#cfd6e0', '#ffd43b'][cap - 1]; c.fill(); c.lineWidth = 1.5; c.strokeStyle = '#1d2433'; c.stroke();
    c.fillStyle = '#1d2433'; c.font = 'bold 10px sans-serif'; c.textAlign = 'center'; c.fillText(cap, x - 17, y + 5.5); c.textAlign = 'left';
  });
  g.chet.forEach(function (q) { c.globalAlpha = Math.min(1, q.t * 2); gtQuai_(c, 'q' + q.loai + '_chet', gtQuaiX_(q), 312, 1); c.globalAlpha = 1; });
  /* quái: con ở gần thành vẽ sau cùng; đi thì đổi 2 dáng, trúng tên thì nhăn mặt, sát thành thì gầm */
  g.quai.slice().sort(function (a, b) { return b.x - a.x; }).forEach(function (q) {
    var k = GT_QUAI[q.loai], x = gtVeX_(g, q) + (q.rung ? Math.sin(q.rung * 80) * 3 : 0), buoc = (g.t * 2.5 + q.id) % 2, nhay = q.loai <= 5 ? Math.sin(Math.min(1, gtPha_(g.t, q) / GT_BAY) * Math.PI) * 26 : Math.abs(Math.sin(g.t * Math.PI * 2.5 + q.id * Math.PI)) * 7;
    var dang = q.rung ? 'dau' : q.x < 0.14 ? 'tan' : buoc < 1 ? 'di1' : 'di2';
    var anh = gtHinh_()['q' + q.loai + '_' + dang] ? 'q' + q.loai + '_' + dang : 'q' + q.loai + '_di1';
    gtQuai_(c, anh, x, 310 - nhay, q.rung && anh.slice(-3) === 'di1' ? 1.1 : 1);
    var cao = GT_CAO[q.loai];
    var dau = 310 - nhay - cao, w = q.loai * 10;
    c.lineWidth = 1; c.strokeStyle = '#1d2433';
    for (var i = 0; i < q.loai; i++) { c.fillStyle = i < q.mau ? '#e8413c' : '#fff'; c.fillRect(x - w / 2 + i * 10, dau - 15, 9, 12); c.strokeRect(x - w / 2 + i * 10, dau - 15, 9, 12); }
    c.font = 'bold 20px sans-serif'; c.textAlign = 'center'; c.lineWidth = 4; c.strokeStyle = '#fff'; c.strokeText(k.xp + ' XP', x, dau - 20); c.fillStyle = '#7a4a00'; c.fillText(k.xp + ' XP', x, dau - 20); c.textAlign = 'left';
  });
  /* mũi tên bay vòng cung; tên trượt cắm xuống đất */
  g.ten.forEach(function (a) {
    var q = g.quai.filter(function (x) { return x.id === a.q; })[0]; if (!q && !a.truot && !a.cho) return;
    var x0 = a.tu < 0 ? 92 : 140 + a.tu * 34, y0 = a.tu < 0 ? 112 : 296 + (a.tu % 2) * 12, x1 = q ? gtVeX_(g, q) : gtQuaiX_(a), y1 = q ? 306 - GT_QUAI[q.loai].r : 290, cong = a.tu < 0 ? 40 : 60;
    if (a.truot) { var l = a.lech === undefined ? 1 : a.lech; x1 += (62 + (a.lan || 0) * 18) * l; y1 += (312 - y1) * l; }
    y0 += (a.lan || 0) * 9; cong += (a.lan || 0) * 16;
    var vt = function (p) { return [x0 + (x1 - x0) * p, y0 + (y1 - y0) * p - Math.sin(p * Math.PI) * cong]; };
    var d = vt(a.p), t = vt(Math.max(0, a.p - 0.07)), im = gtHinh_().ten;
    if (!im.complete) return;
    c.save(); c.translate(d[0], d[1]); c.rotate(Math.atan2(d[1] - t[1], d[0] - t[0]));
    c.drawImage(im, -36, -6, 42, 42 * im.naturalHeight / im.naturalWidth); c.restore();
  });
  if (g.no > 0) gtDan_(c, 'phao', 160, 262, 140);
  if (g.tb) gtDan_(c, g.tb.k, 350, 62, 38);
  if (chop) { c.font = 'bold 34px sans-serif'; c.textAlign = 'center'; c.lineWidth = 5; c.strokeStyle = '#fff'; c.strokeText(chop, 350, 110); c.fillStyle = '#1d2433'; c.fillText(chop, 350, 110); c.textAlign = 'left'; }
}

/* ---- tiếng slime nhảy (anh/slime-nhay.mp3, Pixabay "slimejump" (freesound_community)), theo nút tắt tiếng chung ---- */
var GT_AM = { buf: null, dang: false };
function gtTaiAm_() {
  if (typeof fxAc !== 'function' || !window.fetch || GT_AM.buf || GT_AM.dang) return;
  var a = fxAc(); if (!a) return;
  GT_AM.dang = true;
  fetch('/anh/slime-nhay.mp3').then(function (r) { if (!r.ok) throw r.status; return r.arrayBuffer(); }).then(function (ab) {
    return new Promise(function (ok, loi) { a.decodeAudioData(ab, ok, loi); });
  }).then(function (b) { GT_AM.buf = b; GT_AM.dang = false; }).catch(function () { GT_AM.dang = false; });
}
function gtKeu_() {
  if (typeof FX === 'undefined' || !FX.on || typeof fxAc !== 'function' || !GT_AM.buf) return;
  var a = fxAc(); if (!a) return;
  var s = a.createBufferSource(), g = a.createGain(); s.buffer = GT_AM.buf; g.gain.value = 1.4; s.connect(g); g.connect(a.destination); s.start();
}

/* ---- màn chơi ---- */
var GT = null;
function gtMo_(r) {
  gtDong_();
  var m = document.createElement('div'); m.id = 'gtMan'; m.className = 'dx-man';
  m.innerHTML = '<div class="dx-trong"><div class="dx-dau"><span>🏰</span><span class="gt-so" id="gtSo"></span><button type="button" class="dx-thoat" id="gtThoat">Thoát</button></div>' +
    '<canvas class="gt-san" id="gtSan" width="1280" height="680"></canvas><div class="dx-bao" id="gtBao"></div><div id="gtNoi"></div></div>';
  document.body.appendChild(m);
  GT = { g: gtMoi_(), r: r, id: r.phong.id, ma: r.ma, ve: r.ve, gui: false, luc: 0, chop: '', chopHet: 0, khoa: 0, raf: 0 };
  $('gtThoat').onclick = gtThoat_;
  gtTaiAm_();
  gtCau_(r.cau);
  GT.raf = requestAnimationFrame(gtKhung_);
}
function gtDong_() {
  if (GT) { cancelAnimationFrame(GT.raf); if (!GT.g.xong && GT.g.xp) gtGhi_(GT).catch(function () { }); }
  GT = null;
  var m = $('gtMan'); if (m) m.remove();
}
/* bấm Thoát giữa ván: dừng ván, hiện điểm + bảng xếp hạng; bấm lần nữa (Đóng) mới tắt */
function gtThoat_() {
  if (!GT || GT.g.xong) return gtDong_();
  GT.g.xong = 'thoat'; cancelAnimationFrame(GT.raf); clearTimeout(GT.hen);
  $('gtSan').hidden = true;
  gtHet_();
}
function gtKhung_(nay) {
  if (!GT || !$('gtSan')) return;
  var g = GT.g, dt = GT.luc ? Math.min(0.1, (nay - GT.luc) / 1000) : 0;
  GT.luc = nay;
  if (!document.hidden) gtBuoc_(g, dt);
  if (g.am) { gtKeu_(); g.am = ''; }
  if (g.bao.length && nay >= GT.chopHet) { GT.chop = g.bao.shift(); GT.chopHet = nay + 900; }
  var c = $('gtSan').getContext('2d'); c.setTransform(2, 0, 0, 2, 0, 0);
  gtVe_(c, g, nay < GT.chopHet ? GT.chop : '');
  $('gtSo').textContent = '⭐ ' + g.xp + ' XP · 🪙 ' + g.vang + (g.linh.length < GT_LINH_MAX ? '/' + GT_LINH_GIA : '') + ' · 👾 ' + g.ha;
  if (GT.khoa && Date.now() >= GT.khoa) { GT.khoa = 0; gtNutBat_(); }
  if (g.xong) return gtHet_();
  GT.raf = requestAnimationFrame(gtKhung_);
}
function gtNutBat_() { Array.prototype.forEach.call(document.querySelectorAll('#gtNoi button'), function (b) { b.disabled = !!(GT && (GT.gui || GT.khoa)); }); }
function gtCau_(c) {
  var noi = $('gtNoi'); if (!noi) return;
  if (!c) { noi.innerHTML = '<div class="dx-to">Hết giờ của ván này. Em bấm Thoát rồi mở ván mới nhé.</div>'; return; }
  dxVeCau_(noi, c, gtTra_);
  (noi.querySelector('.dx-cau') || noi).insertAdjacentHTML('beforeend', '<button type="button" class="dc-boqua">⏭️ Khó quá, bỏ qua</button>');
  noi.querySelector('.dc-boqua').onclick = function () { gtBoQua_(c.stt); };
  if (c.cho) GT.khoa = Date.now() + c.cho;
  gtNutBat_();
}
/* bỏ qua: không bắn tên, chỉ sang câu khác */
function gtBoQua_(stt) {
  if (!GT || GT.gui || GT.khoa || GT.g.xong) return;
  var T = GT; T.gui = true; gtNutBat_();
  dxGoi_('modDuaTraLoi', [T.id, T.ma, T.ve, stt, '_BOQUA']).then(function (r) {
    if (GT !== T || T.g.xong) return;
    T.gui = false; $('gtBao').className = 'dx-bao'; $('gtBao').textContent = r.ketQua ? '⏭️ Đã bỏ qua câu này' : '';
    gtCau_(r.cau);
  }).catch(function () { if (GT !== T || T.g.xong) return; T.gui = false; gtNutBat_(); toast('⚠️ Mạng chậm, em bấm lại nhé.'); });
}
function gtTra_(stt, v) {
  if (!GT || GT.gui || GT.khoa || GT.g.xong) return;
  if (FX.on) fxAc();
  var T = GT; T.gui = true; gtNutBat_();
  var ten = gtKeo_(T.g);
  $('gtBao').textContent = '🏹 …'; $('gtBao').className = 'dx-bao';
  dxGoi_('modDuaTraLoi', [T.id, T.ma, T.ve, stt, v]).then(function (r) {
    if (GT !== T || T.g.xong) return;
    T.gui = false;
    if (r.nhanh) { gtBo_(T.g, ten); $('gtBao').textContent = ''; toast('Đọc kĩ rồi bấm nhé!'); T.khoa = Date.now() + 700; return gtNutBat_(); }
    var bao = $('gtBao');
    if (r.ketQua) {
      var dung = r.ketQua.dung, chu;
      if (dung) chu = '✅ Chính xác! +' + gtDung_(T.g, null, ten) + ' vàng';
      else { gtTruot_(T.g, ten); chu = '❌ Trượt rồi!' + (r.ketQua.dapAn ? ' Đáp án: ' + r.ketQua.dapAn : ''); }
      clearTimeout(T.hen);
      T.hen = setTimeout(function () { if (GT !== T) return; T.chop = dung ? 'Chính xác!' : 'Trượt rồi!'; T.chopHet = performance.now() + 900; bao.className = 'dx-bao ' + (dung ? 'dung' : 'sai'); bao.textContent = chu; }, Math.max(80, (1 - ten.p) * 600 + 40));
    }
    if (!r.ketQua) gtBo_(T.g, ten);
    gtCau_(r.cau);
  }).catch(function (e) {
    if (GT !== T || T.g.xong) return;
    T.gui = false; gtBo_(T.g, ten); $('gtBao').textContent = ''; gtNutBat_(); toast('⚠️ Mạng chậm, em bấm lại nhé. ' + ((e && e.message) || ''));
  });
}
function gtGhi_(T) { return dxGoi_('modThanhDiem', [T.id, T.ma, T.ve, T.g.xp, T.g.ha]); }
function gtBang_(ds, ten) {
  return ds.length ? '<table class="tc-bang"><tr><th></th><th>Tên</th><th>XP</th><th>Quái hạ</th></tr>' + ds.map(function (x, i) {
    return '<tr' + (x.ten === ten ? ' class="gt-toi"' : '') + '><td>' + (['🥇', '🥈', '🥉'][i] || i + 1) + '</td><td>' + esc(x.ten) + '</td><td>' + x.xp + '</td><td>' + x.ha + '</td></tr>';
  }).join('') + '</table>' : '<div class="muted small">Chưa có ai ghi điểm.</div>';
}
function gtHet_() {
  var T = GT, g = T.g, noi = $('gtNoi'), thoat = g.xong === 'thoat';
  $('gtBao').textContent = ''; $('gtThoat').textContent = 'Đóng';
  $('gtSo').textContent = '🏁 Kết thúc ván';
  noi.innerHTML = '<div class="dx-to"><b>' + (thoat ? '🏁</b>Điểm ván này' : '💥</b>Thành đã bị phá!') + '<div class="gt-diem">⭐ ' + g.xp + ' XP</div><div class="muted small">Hạ ' + g.ha + ' con quái</div><button type="button" class="btn" id="gtLai">🔁 Chơi ván mới, phá kỉ lục</button></div><div class="card" id="gtBang"><div class="spin">Đang tải bảng xếp hạng…</div></div>';
  $('gtLai').onclick = function () { this.disabled = true; GT.mo(); };
  var hien = function (ds, ten) { if (GT === T && $('gtBang')) $('gtBang').innerHTML = '<b>🏆 Bảng xếp hạng của lớp</b>' + gtBang_(ds, ten); };
  var loi = function () { if (GT === T && $('gtBang')) $('gtBang').innerHTML = '<div class="muted small">Chưa tải được bảng xếp hạng (mạng chậm).</div>'; };
  gtGhi_(T).then(function (r) {
    if (r.bang) return hien(r.bang, r.ten);
    /* giáo viên chơi thử: không ghi điểm, chỉ xem bảng của lớp */
    if (String(T.ma).indexOf('GV') === 0) return gvGoi_('gvThanhBang', [GVS.lop]).then(function (ds) { hien(ds); }, loi);
    loi();
  }).catch(loi);
}
/* mo = cách xin ván mới (học sinh: modThanhMo; giáo viên chơi thử: gvThanhThu) */
function gtVao_(mo, nut) {
  if (typeof FX !== 'undefined' && FX.on) fxAc();
  var chu = nut && nut.textContent;
  if (nut) { nut.disabled = true; nut.textContent = 'Đang mở…'; }
  var tra = function () { if (nut) { nut.disabled = false; nut.textContent = chu; } };
  mo().then(function (r) { tra(); gtMo_(r); GT.mo = function () { gtVao_(mo, $('gtLai')); }; })
    .catch(function (e) { tra(); toast('⚠️ ' + ((e && e.message) || e)); });
}
/* thẻ ở tab Luyện đề của học sinh */
function gtThe_() {
  var app = $('app'), cu = $('gtThe'), man = app && app.dataset.v;
  if (!app || !S.token || !S.data || S.tab !== 'luyen' || man === 'gv' || man === 'dn' || (S.de && !S.de.kq)) { if (cu) cu.remove(); return; }
  if (cu) return;
  var d = document.createElement('div');
  d.id = 'gtThe'; d.className = 'card dx-moi';
  d.innerHTML = '<div class="sp"><b>🏰 Thủ thành</b><div class="muted small">Chơi một mình: trả lời đúng để bắn quái</div></div><button class="btn" type="button">Chơi</button>';
  app.insertBefore(d, app.firstChild);
  d.querySelector('button').onclick = function () { gtVao_(function () { return dxGoi_('modThanhMo', [S.token]); }, this); };
}
function gtGvVe_(el) {
  el.innerHTML = gvTop_('🏰 Thủ thành', 'gvSelTt') + '<button type="button" class="tc-ve" id="gtVeTro">‹ Các trò chơi</button>' +
    '<div class="card"><p>Trò chơi một mình: học sinh mở tab <b>Luyện đề</b> → thẻ <b>Thủ thành</b> → <b>Chơi</b>. Quái ra mãi tới khi thành bị phá, ai nhiều XP hơn đứng trên. Chưa cộng vào EXP của app.</p><div class="dx-nut"><button type="button" class="btn" id="gtThu">Cô chơi thử</button></div></div>' +
    '<div class="card"><b>🏆 Điểm cao của lớp</b><div id="gtBangGv"><div class="spin">Đang tải…</div></div></div>';
  gvGoi_('gvThanhBang', [GVS.lop]).then(function (r) { if ($('gtBangGv')) $('gtBangGv').innerHTML = gtBang_(r); }).catch(function (e) { if ($('gtBangGv')) $('gtBangGv').textContent = (e && e.message) || String(e); });
  gvGanLop_('gvSelTt', function () { gtGvVe_(el); });
  $('gtVeTro').onclick = function () { tcVe_(el); };
  $('gtThu').onclick = function () { gtVao_(function () { return gvGoi_('gvThanhThu', [GVS.lop]); }, this); };
}
if (DX_BAT) {
  TC_TRO.push({ id: 'thanh', icon: '🏰', ten: 'Thủ thành', mota: 'Đang khoá', ve: gtGvVe_, khoa: true });
  /* Thủ thành đang khoá (cô My 29/12): học sinh chỉ còn trò mèo. Mở lại: bỏ khoa: true và thêm onHook('sau_ve', …gtThe_) */
}
