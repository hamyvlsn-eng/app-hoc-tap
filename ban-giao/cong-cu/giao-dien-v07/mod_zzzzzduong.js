/* ---------- Biệt đội Mèo (tên cũ: Đường cung thủ) – một người chơi (tiền tố dc-), chỉ bản beta. Cô My chốt 28/12/2026 ----------
   Bong bóng bay theo đường ngoằn ngoèo. Đúng 1 câu = 5 điểm; 15 điểm đặt 1 mèo cấp 1 (đặt tự do, ngoài đường), tự bắn.
   Chạm mèo để nâng cấp (20 điểm lên cấp 2, 25 điểm lên cấp 3: đắt hơn mua mới). Bóng vẫn bay trong lúc đọc câu hỏi, đợt sau đông và dày hơn, mỗi 5 đợt có bóng trùm.
   Điểm chỉ có từ trả lời đúng; hạ bóng được XP để xếp hạng (chưa cộng vào EXP của app).
   Dùng lại bảng xếp hạng của Thủ thành (gt-) và phòng câu hỏi (modThanhMo + modDuaTraLoi). */
/* ---- các bản đồ: mỗi ván bốc 1 bản (khác bản vừa chơi), có thể lật trái phải ---- */
var DC_W = 480, DC_H = 440;
function dcSong_() {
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
/* bo tròn các góc gấp khúc */
function dcBo_(goc) {
  var ds = [goc[0]];
  for (var i = 1; i < goc.length - 1; i++) {
    var p = goc[i], a = goc[i - 1], b = goc[i + 1], la = Math.hypot(a[0] - p[0], a[1] - p[1]), lb = Math.hypot(b[0] - p[0], b[1] - p[1]), r = Math.min(36, la / 2, lb / 2);
    var d = [p[0] + (a[0] - p[0]) * r / la, p[1] + (a[1] - p[1]) * r / la], e = [p[0] + (b[0] - p[0]) * r / lb, p[1] + (b[1] - p[1]) * r / lb];
    for (var k = 0; k <= 8; k++) { var t = k / 8, u = 1 - t; ds.push([u * u * d[0] + 2 * u * t * p[0] + t * t * e[0], u * u * d[1] + 2 * u * t * p[1] + t * t * e[1]]); }
  }
  ds.push(goc[goc.length - 1]);
  return ds;
}
var DC_BAN = [
  { ten: 'Đồng cỏ gợn sóng', nen: '#8fce6a', dom: 'rgba(255,255,255,.09)', vien: '#a77b45', duong: '#e6c58c', cay: 'hoa', khung: '#3f7d2c', duongDi: dcSong_ },
  { ten: 'Sa mạc xoắn ốc', nen: '#f2d288', dom: 'rgba(190,120,40,.12)', vien: '#8d5a34', duong: '#c98f57', cay: 'xuongrong', khung: '#a8641c', duongDi: function () { return dcBo_([[-20, 50], [430, 50], [430, 392], [52, 392], [52, 136], [342, 136], [342, 308], [142, 308], [142, 222], [262, 222]]); } },
  { ten: 'Núi tuyết', nen: '#e8f3fb', dom: 'rgba(90,150,200,.14)', vien: '#5f86a8', duong: '#a9c9e4', cay: 'thong', khung: '#2f6690', duongDi: function () { return dcBo_([[50, -20], [50, 390], [145, 390], [145, 60], [240, 60], [240, 390], [335, 390], [335, 60], [430, 60], [430, 388]]); } },
  { ten: 'Rừng đêm', nen: '#233a52', dom: 'rgba(255,255,200,.16)', vien: '#1a1f2e', duong: '#8b7a9e', cay: 'nam', khung: '#4b3a75', duongDi: function () { return dcBo_([[-20, 46], [428, 58], [52, 160], [428, 212], [52, 300], [424, 388]]); } }
];
var DC_DUONG, DC_DAI, DC_B = 0, DC_LAT = false, DC_NEN = null;
function dcChonBan_(i, lat) {
  DC_B = i; DC_LAT = !!lat;
  DC_DUONG = DC_BAN[i].duongDi();
  if (lat) DC_DUONG = DC_DUONG.map(function (p) { return [DC_W - p[0], p[1]]; });
  DC_DAI = DC_DUONG.reduce(function (t, p, k) { return k ? t + Math.hypot(p[0] - DC_DUONG[k - 1][0], p[1] - DC_DUONG[k - 1][1]) : 0; }, 0);
  DC_NEN = null;
}
function dcBocBan_() {
  var i = Math.floor(Math.random() * DC_BAN.length);
  if (i === DC_B) i = (i + 1) % DC_BAN.length;
  dcChonBan_(i, Math.random() < 0.5);
}
dcChonBan_(0);
var DC_DIEM = 5, DC_GIA = 15, DC_CAP = 3, DC_TIM = 10, DC_TOC = 18, DC_BAY = 0.22;
var DC_NANG = { 1: 20, 2: 25 };
var DC_TAM = [0, 100, 110, 135, 200, 120, 130, 150, 125], DC_NHIP = [0, 1.6, 1.1, 1, 2.2, 1.3, 1.8, 2.4, 1.4], DC_LUC = [0, 1, 1, 2, 1, 1, 1, 2, 1];
/* loại 4 = mèo xạ thủ: bắn xa nhưng yếu, không lên cấp; viên giấy bay thẳng, xuyên tối đa DC_XUYEN bóng, mỗi bóng 1 lớp */
var DC_XUYEN = 2, DC_XA_TOC = 600;
var DC_XA = 4, DC_KINH = 5, DC_HOA = 6, DC_DA = 7, DC_NC = 8, DC_GIA_MEO = [0, 15, 30, 45, 20, 35, 50, 40, 25];
/* bóng cứng: lop = số lớp vỏ, khac = loại mèo khắc chế (DC_KHAC_PHAT phát là vỡ). Mèo cấp 3 mỗi phát 1 lớp; kính lúp đốt thêm được vỏ sắt.
   loại 6 = mèo hoá học (axit nổ lan, ăn hợp kim), 7 = mèo máy bắn đá (đập đá, đánh trùm mạnh), 8 = mèo nam châm (hút vỏ sắt) */
var DC_VO = {
  sat: { lop: 20, khac: 8, ma: 101, tu: 11, bao: '🔩 Bóng bọc sắt!' },
  da: { lop: 20, khac: 7, ma: 102, tu: 13, bao: '🪨 Bóng đá!' },
  hk: { lop: 20, khac: 6, ma: 103, tu: 15, bao: '⚙️ Bóng hợp kim chắp vá!' }
};
var DC_LAN = 45, DC_LAN_TOI_DA = 5, DC_DA_TRUM = 4, DC_KHAC_PHAT = 5;
/* loại 5 = mèo kính lúp: mở khoá 1 lần bằng Vàng của app; thấy bóng tàng hình, bắn được bóng bọc sắt (yếu) */
function dcTen_(cap) { return cap === DC_XA ? 'mèo xạ thủ' : cap === DC_KINH ? 'mèo kính lúp' : cap === DC_HOA ? 'mèo hoá học' : cap === DC_DA ? 'mèo máy bắn đá' : cap === DC_NC ? 'mèo nam châm' : 'mèo cấp ' + cap; }
/* mèo loại cap có đánh được bóng q không: tàng hình chỉ kính lúp thấy; bóng cứng chỉ mèo cấp 3 và mèo khắc chế (sắt thêm kính lúp) */
function dcDanhDuoc_(cap, q) { return (!q.an || cap === DC_KINH) && (!q.vo || cap === 3 || cap === DC_VO[q.vo].khac || (cap === DC_KINH && q.vo === 'sat')); }
function dcSatThuong_(cap, q) {
  if (q.vo) return cap === DC_VO[q.vo].khac ? Math.ceil(q.max / DC_KHAC_PHAT) : 1;
  return q.trum && cap === DC_DA ? DC_DA_TRUM : DC_LUC[cap];
}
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
function dcMoi_() { return { t: 0, quai: [], ten: [], cung: [], chet: [], dot: 0, choDot: 25, cho: [], choCon: 0, tim: DC_TIM, diem: 0, dung: 0, xp: 0, ha: 0, so: 0, xong: '', bao: [] }; }
/* bóng cấp 1–5 (đỏ, lam, lục, vàng, hồng): bắn vỡ 1 lớp thì xuống cấp dưới, cấp càng cao bay càng nhanh.
   cấp 6 (đen) nổ ra 2 bóng hồng; cấp 7 (cầu vồng) nổ ra 2 bóng đen. */
var DC_MAU = ['#ef4444', '#3b82f6', '#22c55e', '#facc15', '#f472b6', '#334155'];
var DC_NHANH = [1, 1.15, 1.3, 1.55, 1.75, 1.2, 1.3];
/* đợt thứ w (từ 1): mỗi số là cấp của 1 quả bóng; đợt 5, 10, 15… kèm 1 bóng trùm (số âm = máu) */
var DC_CAP_DOT = [1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 5, 6, 6, 6, 6, 7], DC_TRUM = 14, DC_THUONG = 15;
function dcDot_(w) {
  var n = w < 5 ? 1 + w : 2 + w, dinh = DC_CAP_DOT[Math.min(w, DC_CAP_DOT.length) - 1], ds = [];
  for (var i = 0; i < n; i++) ds.push(Math.max(1, dinh - i % 3));
  /* bóng đặc biệt: từ đợt 8 có tàng hình (200 + cấp), bóng cứng: sắt từ đợt 11, đá từ đợt 13, hợp kim từ đợt 15 */
  if (w >= 8) for (var k = 0; k < Math.min(4, Math.floor((w - 4) / 4)); k++) ds.splice(2 + k * 2, 1, 200 + Math.min(3, dinh));
  Object.keys(DC_VO).forEach(function (k) { var v = DC_VO[k]; if (w >= v.tu) for (var j = 0; j < (w >= v.tu + 8 ? 2 : 1); j++) ds.push(v.ma); });
  if (w % 5 === 0) ds.push(-DC_TRUM * w / 5 * (1 + w / 5) / 2);
  return ds;
}
/* từ đợt DC_GAT: mỗi đợt bóng nhanh thêm 5%, vỏ bóng cứng và máu trùm dày thêm 10% (cộng dồn) để ván nào rồi cũng kết thúc (cô My chốt 2/1/2027) */
var DC_GAT = 20;
function dcGat_(w, buoc) { return w < DC_GAT ? 1 : Math.pow(1 + buoc, w - DC_GAT + 1); }
function dcBong_(g, lv, s) {
  var vo = Object.keys(DC_VO).filter(function (k) { return DC_VO[k].ma === lv; })[0];
  var lop = vo && Math.round(DC_VO[vo].lop * dcGat_(g.dot, 0.1));
  if (vo) return Object.assign(dcBong_(g, 1, s), { vo: vo, mau: lop, max: lop });
  if (lv > 200) return Object.assign(dcBong_(g, lv - 200, s), { an: true });
  var trum = lv < 0, cap = trum ? 0 : lv, mau = trum ? Math.round(-lv * dcGat_(g.dot, 0.1)) : lv > 5 ? 1 : lv;
  return { id: ++g.so, trum: trum, lv: cap, mau: mau, max: mau, s: s === undefined ? (g.so > 1 ? 0 : 45) : s, rung: 0 };
}
function dcToc_(q) { return q.trum ? 0.55 : DC_NHANH[q.lv - 1]; }
/* quả bóng q bị bắn trúng với lực luc tại điểm p */
function dcTrung_(g, q, luc, p) {
  var y = p[1] - (q.trum ? 30 : 18), mauNo = q.trum ? '#f97316' : q.lv > 6 ? '#fff' : DC_MAU[q.lv - 1];
  g.xp += 10 * Math.min(luc, q.mau);
  if (q.vo === 'da') g.bich = true; else if (q.vo) g.keng = true;
  g.no = (g.no || 0) + 1; if (q.trum && q.mau <= luc) g.noTo = true;
  q.mau -= luc; q.rung = 0.2;
  if (q.mau > 0) { if (q.vo) { g.chet.push({ x: p[0], y: y, mau: '#fff3b0', to: 0.5, t: 0.25 }); return; } if (!q.trum) { g.chet.push({ x: p[0], y: y, mau: mauNo, to: 0.6, t: 0.35 }); q.lv = q.mau; } return; }
  g.quai.splice(g.quai.indexOf(q), 1); g.ha++;
  g.chet.push({ x: p[0], y: y, mau: mauNo, to: q.trum ? 2.6 : 1, t: 0.35 });
  /* bóng to nổ ra bóng con */
  var con = q.trum ? [5, 5, 5, 5] : q.vo ? [5, 5] : q.lv === 6 ? [5, 5] : q.lv === 7 ? [6, 6] : [];
  con.forEach(function (lv, i) { var b = dcBong_(g, lv, Math.max(0, q.s - i * 16)); b.an = q.an; g.quai.push(b); });
  if (q.trum) { g.diem += DC_THUONG; g.bao.push('Hạ trùm! +' + DC_THUONG + ' vàng'); }
}
/* bình axit vỡ tại p: bóng trúng đích và vài bóng sát bên cùng chịu */
function dcNoLan_(g, q, p) {
  var ds = [q].concat(g.quai.filter(function (k) {
    if (k === q || !dcDanhDuoc_(DC_HOA, k)) return false;
    var a = dcCho_(k.s);
    return a[0] >= 0 && Math.hypot(a[0] - p[0], a[1] - p[1]) <= DC_LAN;
  }).slice(0, DC_LAN_TOI_DA - 1)).map(function (k) { return [k, dcCho_(k.s)]; });
  g.chet.push({ x: p[0], y: p[1] - 18, mau: '#84cc16', to: 2, t: 0.35 });
  g.no = (g.no || 0) + 1; g.noTo = true;
  ds.forEach(function (o) { dcTrung_(g, o[0], dcSatThuong_(DC_HOA, o[0]), o[1]); });
}
/* viên giấy bay thẳng một bước dt: nổ những bóng nằm trên đoạn vừa bay qua; false là viên giấy đã hết */
function dcXuyen_(g, a, dt) {
  var R = DC_TAM[DC_XA], tu = a.p * R;
  a.p = Math.min(1, a.p + dt * DC_XA_TOC / R);
  var den = a.p * R;
  g.quai.map(function (q) {
    if (q.id > a.moc || a.trung.indexOf(q.id) >= 0 || !dcDanhDuoc_(DC_XA, q)) return null;
    var p = dcCho_(q.s);
    if (p[0] < 0) return null;
    var x = p[0] - a.x, y = p[1] - (q.trum ? 30 : 18) - a.y, t = Math.max(tu, Math.min(den, x * a.ux + y * a.uy));
    return Math.hypot(x - a.ux * t, y - a.uy * t) <= (q.trum ? 28 : 15) ? { q: q, p: p, t: t } : null;
  }).filter(Boolean).sort(function (m, n) { return m.t - n.t; }).forEach(function (o) {
    if (a.trung.length >= DC_XUYEN) return;
    a.trung.push(o.q.id); if (a.q === o.q.id) a.q = 0;
    dcTrung_(g, o.q, a.luc, o.p);
  });
  return a.p < 1 && a.trung.length < DC_XUYEN;
}
/* chạm vào chỗ (x, y): trúng cung thủ thì nâng cấp, chỗ trống ngoài đường thì đặt mới. Trả về lời báo */
function dcCham_(g, x, y, cap) {
  var dat = cap && !dcChoXau_(g, x, y);
  cap = cap || 1;
  if (g.xong) return '';
  var c = g.cung.filter(function (a) { return Math.hypot(a.x - x, a.y - 16 - y) < 26; })[0];
  if (c && !dat) {
    g.chon = c;
    if (c.cap >= DC_XA) { var t = dcTen_(c.cap); return t.charAt(0).toUpperCase() + t.slice(1) + ' không lên cấp'; }
    if (c.cap >= DC_CAP) return 'Mèo này đã cấp cao nhất';
    if (g.diem < DC_NANG[c.cap]) return 'Cần ' + DC_NANG[c.cap] + ' vàng để nâng cấp';
    g.diem -= DC_NANG[c.cap]; c.cap++; return '⬆️ Mèo lên cấp ' + c.cap;
  }
  g.chon = null;
  var gia = DC_GIA_MEO[cap], loi = dcChoXau_(g, x, y);
  if (g.diem < gia) return 'Cần ' + gia + ' điểm để đặt ' + dcTen_(cap);
  if (loi) return loi;
  g.diem -= gia; g.cung.push({ x: x, y: y, cap: cap, cho: 0, vua: 0 }); g.chon = g.cung[g.cung.length - 1];
  return '🐱 Đã đặt ' + dcTen_(cap);
}
/* vì sao không đặt được ở (x, y); '' là đặt được */
function dcChoXau_(g, x, y) {
  if (dcCachDuong_(x, y) < 27) return 'Không đặt trên đường đi';
  if (x < 18 || x > DC_W - 18 || y < 30 || y > DC_H - 6) return 'Đặt vào trong một chút';
  var cuoi = DC_DUONG[DC_DUONG.length - 1];
  if (Math.hypot(cuoi[0] - x, cuoi[1] - y) < 50) return 'Sát kho báu quá';
  if (g.cung.some(function (a) { return Math.hypot(a.x - x, a.y - y) < 36; })) return 'Chỗ này sát bạn mèo khác';
  return '';
}
function dcDung_(g) { g.dung++; g.diem += DC_DIEM; }
function dcBuoc_(g, dt) {
  if (g.xong) return;
  g.t += dt;
  if (!g.cho.length && (g.choDot -= dt) <= 0) { g.dot++; g.cho = dcDot_(g.dot); g.choCon = 0; g.choDot = 18; g.bao.push('Đợt ' + g.dot); if (g.dot === DC_GAT) g.bao.push('🔥 Từ giờ bóng nhanh và trâu dần!'); }
  if (g.cho.length && (g.choCon -= dt) <= 0) { var ra = g.cho.shift(); if (ra > 200 && !g.coAn) { g.coAn = true; g.bao.push('👻 Bóng tàng hình xuất hiện!'); } Object.keys(DC_VO).forEach(function (k) { g.coVo = g.coVo || {}; if (ra === DC_VO[k].ma && !g.coVo[k]) { g.coVo[k] = true; g.bao.push(DC_VO[k].bao); } }); g.quai.push(dcBong_(g, ra)); g.choCon = Math.max(0.9, 3.6 - g.dot * 0.2); }
  g.cung.forEach(function (c) {
    c.cho -= dt; c.vua = Math.max(0, c.vua - dt);
    if (c.cho > 0) return;
    var q = null, uu = function (k) { return k.vo && DC_VO[k.vo].khac === c.cap ? 1 : 0; };   /* mèo khắc chế nhắm bóng của mình trước */
    g.quai.forEach(function (k) {
      var p = dcCho_(k.s);
      if (p[0] < 0 || !dcDanhDuoc_(c.cap, k) || Math.hypot(p[0] - c.x, p[1] - c.y) > DC_TAM[c.cap] || (q && (uu(k) < uu(q) || (uu(k) === uu(q) && k.s <= q.s)))) return;
      var bay = g.ten.reduce(function (t, a) { return t + (a.q === k.id ? dcSatThuong_(a.cap, k) : 0); }, 0);
      if (k.mau > bay) q = k;
    });
    if (!q) { c.cho = 0; return; }
    c.trai = dcCho_(q.s)[0] < c.x;
    var ten = { q: q.id, x: c.x, y: c.y - 24, p: 0, luc: DC_LUC[c.cap], cap: c.cap };
    if (c.cap === DC_XA) {
      var dich = dcCho_(q.s), ux = dich[0] - ten.x, uy = dich[1] - (q.trum ? 30 : 18) - ten.y, dai = Math.hypot(ux, uy) || 1;
      ten.giay = true; ten.ux = ux / dai; ten.uy = uy / dai; ten.moc = g.so; ten.trung = [];
      ten.dx = ten.x + ten.ux * DC_TAM[DC_XA]; ten.dy = ten.y + ten.uy * DC_TAM[DC_XA];
    }
    g.ten.push(ten); c.cho = DC_NHIP[c.cap]; c.vua = 0.4;
  });
  g.ten = g.ten.filter(function (a) {
    if (a.giay) return dcXuyen_(g, a, dt);
    var q = g.quai.filter(function (k) { return k.id === a.q; })[0];
    if (!q) return false;
    var p = dcCho_(q.s); a.dx = p[0]; a.dy = p[1] - (q.trum ? 30 : 18);
    if ((a.p += dt / DC_BAY) < 1) return true;
    if (a.cap === DC_HOA) dcNoLan_(g, q, p); else dcTrung_(g, q, dcSatThuong_(a.cap, q), p);
    return false;
  });
  g.chet = g.chet.filter(function (q) { return (q.t -= dt) > 0; });
  g.quai = g.quai.filter(function (q) {
    q.s += DC_TOC * dcToc_(q) * (1 + Math.max(0, g.dot - 16) * 0.03) * dcGat_(g.dot, 0.05) * dt; q.rung = Math.max(0, q.rung - dt);
    if (q.s < DC_DAI) return true;
    g.tim -= q.trum ? 3 : 1; return false;
  });
  if (g.tim <= 0) { g.tim = 0; g.xong = 'thua'; }
}

/* ---- vẽ ---- */
var DC_HINH = null;
function dcHinh_() {
  if (DC_HINH) return DC_HINH;
  DC_HINH = {};
  Object.keys(DC_ANH).forEach(function (k) { var im = new Image(); im.src = DC_ANH[k]; DC_HINH[k] = im; });
  return DC_HINH;
}
/* (x, y) = giữa đáy; lat = quay ngược hướng ảnh gốc */
function dcDan_(c, k, x, y, lat) {
  var im = dcHinh_()[k]; if (!im || !im.complete || !im.naturalHeight) return;
  var w = im.naturalWidth / 2.4, h = im.naturalHeight / 2.4;
  c.save(); c.translate(x, y); if (lat) c.scale(-1, 1); c.drawImage(im, -w / 2, -h, w, h); c.restore();
}
function dcCay_(c, kieu, x, y) {
  var tron = function (mau, dx, dy, r) { c.fillStyle = mau; c.beginPath(); c.arc(x + dx, y + dy, r, 0, 7); c.fill(); };
  var tg = function (mau, dy, w, h) { c.fillStyle = mau; c.beginPath(); c.moveTo(x, y + dy - h); c.lineTo(x - w, y + dy); c.lineTo(x + w, y + dy); c.fill(); };
  if (kieu === 'hoa') { [[0, -5], [5, 0], [0, 5], [-5, 0]].forEach(function (p) { tron('#fff', p[0], p[1], 4); }); tron('#ffc83d', 0, 0, 3.5); }
  else if (kieu === 'xuongrong') { c.strokeStyle = '#3f8f4f'; c.lineCap = 'round'; c.lineWidth = 7; c.beginPath(); c.moveTo(x, y + 10); c.lineTo(x, y - 12); c.stroke(); c.lineWidth = 4; c.beginPath(); c.moveTo(x, y); c.lineTo(x - 8, y); c.lineTo(x - 8, y - 7); c.moveTo(x, y + 3); c.lineTo(x + 8, y + 3); c.lineTo(x + 8, y - 4); c.stroke(); }
  else if (kieu === 'thong') { tg('#2f7d5b', 6, 11, 16); tg('#368f68', -3, 8, 13); tg('#fff', -10, 4, 6); }
  else { c.fillStyle = '#f3e7d0'; c.fillRect(x - 3, y - 2, 6, 10); c.fillStyle = '#e2607a'; c.beginPath(); c.arc(x, y - 2, 10, Math.PI, 0); c.fill(); tron('#fff', -4, -6, 2); tron('#fff', 4, -5, 2); }
}
function dcNen_() {
  if (DC_NEN) return DC_NEN;
  var B = DC_BAN[DC_B], cv = document.createElement('canvas'); cv.width = DC_W * 2; cv.height = DC_H * 2;
  var c = cv.getContext('2d'); c.scale(2, 2);
  c.fillStyle = B.nen; c.fillRect(0, 0, DC_W, DC_H);
  c.fillStyle = B.dom;
  for (var i = 0; i < 90; i++) { c.beginPath(); c.arc((i * 97) % DC_W, (i * 53 + (i % 7) * 31) % DC_H, 3 + i % 9, 0, 7); c.fill(); }
  c.lineJoin = 'round'; c.lineCap = 'round';
  [[38, B.vien], [30, B.duong]].forEach(function (k) {
    c.lineWidth = k[0]; c.strokeStyle = k[1]; c.beginPath();
    DC_DUONG.forEach(function (p, i) { if (i) c.lineTo(p[0], p[1]); else c.moveTo(p[0], p[1]); }); c.stroke();
  });
  var dat = [];
  for (var j = 1; j < 500 && dat.length < 16; j++) {
    var x = 16 + (j * 173) % (DC_W - 32), y = 24 + (j * 89) % (DC_H - 40);
    if (dcCachDuong_(x, y) > 32 && !dat.some(function (p) { return Math.hypot(p[0] - x, p[1] - y) < 70; })) { dat.push([x, y]); c.globalAlpha = 0.85; dcCay_(c, B.cay, x, y); c.globalAlpha = 1; }
  }
  DC_NEN = cv;
  return cv;
}
/* kho báu ở cuối đường (mất tim khi bóng bay tới) */
function dcKho_(c, x, y) { dcDan_(c, 'ruong_mo', x, y + 26); }
/* hoạ tiết vỏ bóng cứng + vết nứt theo số lớp đã mất */
function dcVeVo_(c, q, x, y, r) {
  var cham = function (mau, dx, dy, k) { c.fillStyle = mau; c.beginPath(); c.arc(x + r * dx, y + r * dy, k, 0, 7); c.fill(); };
  if (q.vo === 'sat') {
    c.fillStyle = '#4b5563'; c.fillRect(x - r * 0.9, y - 2.5, r * 1.8, 5);
    [-0.6, 0, 0.6].forEach(function (k) { cham('#e5e7eb', k, 0, 1.4); });
  } else if (q.vo === 'da') {
    [[-0.45, 0.3, 2], [0.35, -0.15, 1.6], [0.2, 0.6, 2.2], [-0.1, -0.7, 1.3], [0.55, 0.3, 1.3], [-0.55, -0.15, 1.2]].forEach(function (p) { cham('rgba(50,42,35,.55)', p[0], p[1], p[2]); });
    c.strokeStyle = 'rgba(50,42,35,.6)'; c.lineWidth = 1; c.beginPath(); c.moveTo(x - r * 0.85, y); c.lineTo(x - r * 0.3, y + 3); c.lineTo(x + r * 0.15, y - 2); c.lineTo(x + r * 0.85, y + 2); c.stroke();
  } else {
    c.save(); c.beginPath(); c.ellipse(x, y, r * 0.86, r * 1.06, 0, 0, 7); c.clip();
    [['#d97706', -1, -1.2, 1, 0.9], ['#94a3b8', 0, -1.2, 1.1, 1.3], ['#eab308', -1, -0.3, 1.1, 0.8], ['#b45309', 0.1, 0.1, 1, 1.1], ['#64748b', -1, 0.5, 1.1, 0.8]].forEach(function (m) { c.fillStyle = m[0]; c.fillRect(x + r * m[1], y + r * m[2], r * m[3], r * m[4]); c.strokeStyle = 'rgba(30,30,40,.7)'; c.lineWidth = 1; c.strokeRect(x + r * m[1], y + r * m[2], r * m[3], r * m[4]); });
    c.restore();
    [[-0.15, -0.6], [0.2, -0.05], [-0.15, 0.3], [0.25, 0.65], [-0.55, -0.3], [0.55, 0.1]].forEach(function (p) { cham('#f8fafc', p[0], p[1], 1.2); });
  }
  var mat = q.max - q.mau;
  if (mat > 0) { c.strokeStyle = '#111827'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(x - 2, y - r); c.lineTo(x + 3, y - r * 0.5); c.lineTo(x - 1, y - r * 0.2); if (mat > q.max / 3) { c.lineTo(x + 5, y + r * 0.3); c.lineTo(x + 1, y + r * 0.8); } if (mat > q.max * 2 / 3) { c.moveTo(x - 1, y - r * 0.2); c.lineTo(x - r * 0.7, y + r * 0.35); } c.stroke(); }
}
/* quả bóng tự vẽ: (x, y) = chỗ trên đường, bóng lơ lửng phía trên */
function dcVeBong_(c, q, p, lac) {
  var r = q.trum ? 27 : 12.5, x = p[0], y = p[1] - (q.trum ? 30 : 18) + lac;
  c.save(); if (q.an) c.globalAlpha = 0.38;
  c.fillStyle = 'rgba(0,0,0,.16)'; c.beginPath(); c.ellipse(x, p[1] + 9, r * 0.7, r * 0.22, 0, 0, 7); c.fill();
  c.strokeStyle = 'rgba(30,30,50,.55)'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(x, y + r * 1.15); c.quadraticCurveTo(x + 5, y + r * 1.15 + 7, x - 1, y + r * 1.15 + 13); c.stroke();
  if (q.trum) c.fillStyle = '#f97316';
  else if (q.lv === 7) { var cv = c.createLinearGradient(x, y - r, x, y + r); DC_MAU.slice(0, 5).forEach(function (m, i) { cv.addColorStop(i / 4, m); }); c.fillStyle = cv; }
  else c.fillStyle = DC_MAU[q.lv - 1];
  if (q.vo) { var kl = c.createLinearGradient(x - r, y - r, x + r, y + r), m3 = q.vo === 'da' ? ['#d6cfc4', '#8f8578', '#5b5249'] : ['#e5e7eb', '#6b7280', '#374151']; m3.forEach(function (m, i) { kl.addColorStop(i / 2, m); }); c.fillStyle = kl; }
  c.lineWidth = q.trum ? 3 : 1.8; c.strokeStyle = q.rung ? '#fff' : 'rgba(30,30,50,.75)';
  c.beginPath(); c.moveTo(x, y + r * 1.02); c.lineTo(x - 3.5, y + r * 1.3); c.lineTo(x + 3.5, y + r * 1.3); c.closePath(); c.fill(); c.stroke();
  c.beginPath(); c.ellipse(x, y, r * 0.92, r * 1.12, 0, 0, 7); c.fill(); c.stroke();
  c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.ellipse(x - r * 0.35, y - r * 0.45, r * 0.18, r * 0.3, 0.6, 0, 7); c.fill();
  if (q.vo) dcVeVo_(c, q, x, y, r);
  if (q.trum) { c.fillStyle = '#fff'; c.fillRect(x - 24, y - r - 14, 48, 6); c.fillStyle = '#e8413c'; c.fillRect(x - 24, y - r - 14, 48 * q.mau / q.max, 6); }
  c.restore();
}
/* bóng nổ: tia văng ra */
function dcNo_(c, o) {
  var d = (1 - o.t / 0.35) * 12 * o.to + 7 * o.to;
  c.strokeStyle = o.mau; c.lineWidth = 3; c.lineCap = 'round';
  for (var i = 0; i < 8; i++) { var a = i * Math.PI / 4; c.beginPath(); c.moveTo(o.x + Math.cos(a) * d * 0.55, o.y + Math.sin(a) * d * 0.55); c.lineTo(o.x + Math.cos(a) * d, o.y + Math.sin(a) * d); c.stroke(); }
}
function dcVe_(c, g, chop) {
  var nen = dcNen_();
  c.drawImage(nen, 0, 0, DC_W, DC_H);
  if (g.chon && g.cung.indexOf(g.chon) >= 0) { c.beginPath(); c.arc(g.chon.x, g.chon.y - 12, DC_TAM[g.chon.cap], 0, 7); c.fillStyle = 'rgba(255,255,255,.22)'; c.fill(); }
  if (g.keo) { c.beginPath(); c.arc(g.keo.x, g.keo.y - 12, DC_TAM[g.keo.cap], 0, 7); c.fillStyle = g.keo.ok ? 'rgba(255,255,255,.3)' : 'rgba(232,65,60,.3)'; c.fill(); c.lineWidth = 2; c.strokeStyle = g.keo.ok ? '#fff' : '#e8413c'; c.stroke(); }
  var cuoi = DC_DUONG[DC_DUONG.length - 1], ds = [{ y: cuoi[1] + 20, ve: function () { dcKho_(c, Math.max(40, Math.min(DC_W - 40, cuoi[0])), cuoi[1]); } }];
  g.chet.forEach(function (o) { ds.push({ y: 1e4, ve: function () { dcNo_(c, o); } }); });
  g.quai.forEach(function (q) {
    var p = dcCho_(q.s);
    ds.push({ y: p[1], ve: function () { dcVeBong_(c, q, p, Math.sin(g.t * 4 + q.id) * 2); } });
  });
  g.cung.forEach(function (a) {
    ds.push({ y: a.y, ve: function () {
      /* mèo vẽ quay sang phải: bóng ở bên trái thì lật lại */
      dcDan_(c, 'meo' + a.cap + '_' + (a.vua > 0.2 ? 'ban' : a.cho < 0.35 && g.quai.length ? 'keo' : 'cho'), a.x, a.y, a.trai);
      c.font = 'bold 11px sans-serif'; c.textAlign = 'center';
      c.fillStyle = ['', '#64748b', '#2563eb', '#d97706', '#0f766e', '#b45309', '#4d7c0f', '#7c2d12', '#b91c1c'][a.cap]; c.beginPath(); c.arc(a.x + 14, a.y - 4, 8, 0, 7); c.fill();
      c.fillStyle = '#fff'; c.fillText(a.cap === DC_XA ? '🔭' : a.cap === DC_KINH ? '🔍' : a.cap === DC_HOA ? '🧪' : a.cap === DC_DA ? '💥' : a.cap === DC_NC ? '🧲' : a.cap, a.x + 14, a.y);
    } });
  });
  ds.sort(function (a, b) { return a.y - b.y; }).forEach(function (o) { o.ve(); });
  g.ten.forEach(function (a) {
    var x = a.x + (a.dx - a.x) * a.p, y = a.y + (a.dy - a.y) * a.p, goc = Math.atan2(a.dy - a.y, a.dx - a.x);
    if (a.giay) { c.beginPath(); c.arc(x, y, 6, 0, 7); c.fillStyle = '#fff'; c.fill(); c.lineWidth = 1.5; c.strokeStyle = '#6b6b7a'; c.stroke(); c.beginPath(); c.moveTo(x - 3, y - 2); c.lineTo(x + 1, y + 1); c.lineTo(x + 4, y - 2); c.stroke(); return; }
    if (a.cap === DC_HOA) { c.save(); c.translate(x, y - Math.sin(Math.PI * a.p) * 18); c.rotate(a.p * 7); c.beginPath(); c.moveTo(-2.5, -9); c.lineTo(2.5, -9); c.lineTo(2.5, -3); c.lineTo(8, 7); c.lineTo(-8, 7); c.lineTo(-2.5, -3); c.closePath(); c.fillStyle = '#a3e635'; c.fill(); c.lineWidth = 1.5; c.strokeStyle = '#3f6212'; c.stroke(); c.restore(); return; }
    if (a.cap === DC_DA) { c.save(); c.translate(x, y - Math.sin(Math.PI * a.p) * 30); c.rotate(a.p * 9); c.fillStyle = '#f472b6'; c.fillRect(-9, -5.5, 10, 11); c.fillStyle = '#3b82f6'; c.fillRect(1, -5.5, 8, 11); c.lineWidth = 1.5; c.strokeStyle = '#1f2937'; c.strokeRect(-9, -5.5, 18, 11); c.restore(); return; }
    if (a.cap === DC_NC) { c.save(); c.translate(x, y); c.rotate(goc); c.lineCap = 'round'; c.strokeStyle = '#38bdf8'; [[0, 9], [-6, 7], [-12, 5]].forEach(function (k, i) { c.lineWidth = 3 - i * 0.7; c.beginPath(); c.arc(k[0], 0, k[1], -1, 1); c.stroke(); }); c.restore(); return; }
    if (a.cap === DC_KINH) { c.save(); c.lineCap = 'round'; c.strokeStyle = 'rgba(255,170,0,.55)'; c.lineWidth = 7; c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(x, y); c.stroke(); c.strokeStyle = '#fff6b0'; c.lineWidth = 2.5; c.stroke(); c.beginPath(); c.arc(x, y, 5, 0, 7); c.fillStyle = '#ffd43b'; c.fill(); c.restore(); return; }
    c.save(); c.translate(x, y); c.rotate(goc); c.lineWidth = 1.5; c.strokeStyle = '#4a4a5a'; c.lineJoin = 'round';
    c.fillStyle = '#fff'; c.beginPath(); c.moveTo(10, 0); c.lineTo(-9, -8); c.lineTo(-4, 0); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#d9d9e3'; c.beginPath(); c.moveTo(10, 0); c.lineTo(-4, 0); c.lineTo(-8, 6); c.closePath(); c.fill(); c.stroke(); c.restore();
  });
  if (chop) { c.font = 'bold 26px sans-serif'; c.textAlign = 'center'; c.lineWidth = 5; c.strokeStyle = '#fff'; c.strokeText(chop, DC_W / 2, 265); c.fillStyle = '#7a2d00'; c.fillText(chop, DC_W / 2, 265); }
}

/* ---- nhạc nền (Pixabay "Along to the fortress" – greendreams96) có nút riêng 🎵, tiếng hiệu ứng theo nút 🔊 ---- */
var DC_NHAC = null;
function dcCoNhac_() { try { return localStorage.getItem('dc_nhac') !== '0'; } catch (e) { return true; } }
var DC_TUA = 1, DC_MUC = [1, 1.5, 2];
function dcNhanh_() { DC_TUA = DC_MUC[(DC_MUC.indexOf(DC_TUA) + 1) % DC_MUC.length]; $('dcNhanh').textContent = '×' + String(DC_TUA).replace('.', ','); $('dcNhanh').classList.toggle('bat', DC_TUA > 1); }
function dcNhac_(mo) {
  if (!DC_NHAC) {
    if (!mo) return;
    DC_NHAC = new Audio('/anh/nhac-duong-meo.mp3'); DC_NHAC.loop = true; DC_NHAC.volume = 0.35;
  }
  if (mo && dcCoNhac_()) { var p = DC_NHAC.play(); if (p) p.catch(function () { }); }
  else DC_NHAC.pause();
}
function dcTieng_() {
  if (typeof FX === 'undefined') return;
  FX.on = !FX.on; luu('fx_snd', FX.on ? 1 : 0); fxNutTieng();
  $('dcTieng').textContent = FX.on ? '🔊' : '🔇';
}
function dcNutNhac_() {
  var bat = !dcCoNhac_();
  try { localStorage.setItem('dc_nhac', bat ? '1' : '0'); } catch (e) { }
  $('dcNhacNut').classList.toggle('tat', !bat);
  dcNhac_(!!(DC && !DC.g.xong));
}
document.addEventListener('visibilitychange', function () { dcNhac_(!!(!document.hidden && DC && !DC.g.xong)); });
/* tiếng bóng nổ tự tạo (không cần tệp): một nhát ồn ngắn; trùm nổ thì trầm và dài hơn */
var DC_ON = null, DC_NO_LUC = 0;
function dcTiengNo_(to, nay) {
  if (typeof FX === 'undefined' || !FX.on || (!to && nay - DC_NO_LUC < 70)) return;
  var a = fxAc(); if (!a) return;
  DC_NO_LUC = nay;
  if (!DC_ON || DC_ON.sampleRate !== a.sampleRate) {
    DC_ON = a.createBuffer(1, Math.round(a.sampleRate * 0.3), a.sampleRate);
    var d = DC_ON.getChannelData(0);
    for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  var t = a.currentTime, dai = to ? 0.3 : 0.07, n = a.createBufferSource(), loc = a.createBiquadFilter(), g = a.createGain();
  n.buffer = DC_ON; loc.type = to ? 'lowpass' : 'bandpass'; loc.frequency.value = to ? 500 : 1200 + Math.random() * 900; loc.Q.value = 0.8;
  g.gain.setValueAtTime(to ? 0.9 : 0.5, t); g.gain.exponentialRampToValueAtTime(0.001, t + dai);
  n.connect(loc); loc.connect(g); g.connect(a.destination); n.start(t); n.stop(t + dai);
}

/* tiếng va vào sắt: mấy nốt cao lệch nhau, tắt nhanh */
var DC_KENG_LUC = 0;
function dcTiengKeng_(nay) {
  if (typeof FX === 'undefined' || !FX.on || nay - DC_KENG_LUC < 120) return;
  var a = fxAc(); if (!a) return;
  DC_KENG_LUC = nay;
  var t = a.currentTime;
  [[523, 0.22], [1307, 0.16], [2093, 0.1], [3260, 0.06]].forEach(function (n) {
    var o = a.createOscillator(), g = a.createGain();
    o.type = 'triangle'; o.frequency.value = n[0];
    g.gain.setValueAtTime(n[1], t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.35);
    o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + 0.36);
  });
}

/* tiếng đập vào đá: một tiếng trầm, đục */
var DC_BICH_LUC = 0;
function dcTiengDa_(nay) {
  if (typeof FX === 'undefined' || !FX.on || nay - DC_BICH_LUC < 120) return;
  var a = fxAc(); if (!a) return;
  DC_BICH_LUC = nay;
  var t = a.currentTime, o = a.createOscillator(), g = a.createGain();
  o.type = 'square'; o.frequency.setValueAtTime(160, t); o.frequency.exponentialRampToValueAtTime(55, t + 0.15);
  g.gain.setValueAtTime(0.25, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
  o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + 0.2);
}

/* đếm ngược trước ván (giây còn lại → chữ); hết đếm thì bóng ra ngay */
var DC_DEM = 2.4;
function dcDemChu_(con) { return String(Math.max(1, Math.ceil(con / 0.8))); }

/* ---- chức năng từng mèo: một nút ⓘ chung, bảng che khung câu hỏi, bóng tạm dừng (sau này tab "tất cả các con" dùng chung bảng này) ---- */
var DC_GT = {
  1: 'Ném máy bay giấy, tầm gần. Nâng cấp được.',
  2: 'Ném nhanh hơn và xa hơn cấp 1 một chút. Nâng cấp được.',
  3: 'Mỗi phát phá 2 lớp bóng. Bắn được mọi bóng cứng nhưng yếu (20 phát mới vỡ).',
  4: 'Bắn rất xa nhưng chậm, viên giấy xuyên được 2 bóng. Không lên cấp.',
  5: 'Thấy bóng tàng hình 👻. Đốt được bóng bọc sắt 🔩 nhưng yếu (20 phát mới vỡ). Không lên cấp. Mở khoá 1 lần bằng Vàng của app.',
  6: 'Ném bình axit nổ lan nhiều bóng. Axit ăn thủng bóng hợp kim ⚙️ trong 5 phát. Không lên cấp. Mở khoá 1 lần bằng Vàng của app.',
  7: 'Bắn cục tẩy to: đập vỡ bóng đá 🪨 trong 5 phát, đánh bóng trùm rất đau. Bắn chậm, không lên cấp. Mở khoá 1 lần bằng Vàng của app.',
  8: 'Hút bật vỏ sắt: phá bóng bọc sắt 🔩 trong 5 phát. Không lên cấp. Mở khoá 1 lần bằng Vàng của app.'
};
function dcGioiThieu_() {
  var phai = $('dcMan').querySelector('.dc-phai'), cu = $('dcGt');
  if (cu) { cu.remove(); phai.classList.remove('dc-xem'); DC.xem = false; return; }
  phai.classList.add('dc-xem'); DC.xem = true;
  phai.insertAdjacentHTML('afterbegin', '<div class="dc-gt" id="dcGt"><b>Các bạn mèo làm được gì?</b>' + [1, 2, 3, DC_XA, DC_KINH, DC_HOA, DC_DA, DC_NC].map(function (cap) {
    var ten = dcTen_(cap);
    return '<div class="dc-gt-dong"><img src="' + DC_ANH['meo' + cap + '_cho'] + '" alt=""><p><b>' + ten.charAt(0).toUpperCase() + ten.slice(1) + '</b><br>' + DC_GT[cap] + '</p></div>';
  }).join('') + '<button type="button" id="dcGtDong">Đóng</button></div>');
  $('dcGtDong').onclick = dcGioiThieu_;
  phai.scrollTop = 0;
}

/* ---- kéo mèo từ thanh bên (chạm 1 lần rồi chạm bản đồ cũng được) ---- */
function dcBoChon_() {
  if (!DC) return;
  DC.chonCap = 0;
  Array.prototype.forEach.call(document.querySelectorAll('#dcKhoMeo button'), function (b) { b.classList.remove('chon'); });
}
function dcKeo_() {
  Array.prototype.forEach.call(document.querySelectorAll('#dcKhoMeo button'), function (b) {
    var cap = +b.dataset.cap;
    b.onpointerdown = function (e) {
      if (!DC || DC.g.xong) return;
      if (DC_KHOA_ID[cap] && !DC.mo[cap]) return dcMoKhoa_(cap);
      if (DC.g.diem < DC_GIA_MEO[cap]) { $('dcGoiY').textContent = 'Chưa đủ vàng: ' + dcTen_(cap) + ' cần ' + DC_GIA_MEO[cap]; return; }
      e.preventDefault();
      var T = DC, x0 = e.clientX, y0 = e.clientY, bong = null;
      /* đặt mèo cao hơn ngón tay một chút cho khỏi bị che */
      var cho = function (ev) {
        var o = $('dcSan').getBoundingClientRect(), x = (ev.clientX - o.left) * DC_W / o.width, y = (ev.clientY - 24 - o.top) * DC_H / o.height;
        return x >= 0 && x <= DC_W && y >= 0 && y <= DC_H ? { x: x, y: y, cap: cap, ok: !dcChoXau_(T.g, x, y) } : null;
      };
      var di = function (ev) {
        if (!bong && Math.hypot(ev.clientX - x0, ev.clientY - y0) < 8) return;
        if (!bong) { bong = document.createElement('img'); bong.className = 'dc-bong'; bong.src = b.querySelector('img').src; $('dcMan').appendChild(bong); }
        bong.style.left = ev.clientX + 'px'; bong.style.top = (ev.clientY - 24) + 'px';
        T.g.keo = cho(ev);
      };
      var het = function (ev) {
        window.removeEventListener('pointermove', di); window.removeEventListener('pointerup', het); window.removeEventListener('pointercancel', het);
        var keo = !!bong; if (bong) bong.remove();
        T.g.keo = null;
        if (DC !== T || T.g.xong || ev.type === 'pointercancel') return;
        if (!keo) {
          var bo = T.chonCap === cap; dcBoChon_();
          if (!bo) { T.chonCap = cap; b.classList.add('chon'); $('dcGoiY').textContent = 'Chạm vào chỗ trống trên bản đồ để đặt'; }
          return;
        }
        var c = cho(ev); dcBoChon_();
        if (c) $('dcGoiY').textContent = dcCham_(T.g, c.x, c.y, cap);
      };
      window.addEventListener('pointermove', di); window.addEventListener('pointerup', het); window.addEventListener('pointercancel', het);
    };
  });
}

/* ---- mèo phải mở khoá bằng Vàng của app (mở 1 lần, dùng mãi; trong ván vẫn mua bằng vàng như thường) ---- */
var DC_KHOA_ID = { 5: 'meoKinhLup', 6: 'meoHoaHoc', 7: 'meoBanDa', 8: 'meoNamCham' }, DC_KHOA_IC = { 5: '🔍', 6: '🧪', 7: '💥', 8: '🧲' };
function dcDaMo_(cap) {
  if (!DC) return;
  DC.mo[cap] = true;
  var b = document.querySelector('#dcKhoMeo button[data-cap="' + cap + '"]');
  if (b) { b.classList.remove('khoa'); var o = b.querySelector('.dc-o-khoa'); if (o) o.textContent = DC_KHOA_IC[cap]; }
}
function dcXemKhoa_() {
  if (String(DC.ma).indexOf('GV') === 0) return Object.keys(DC_KHOA_ID).forEach(function (k) { dcDaMo_(+k); });
  var T = DC;
  dxGoi_('modAvXem', [S.token]).then(function (r) {
    if (DC !== T) return;
    T.vang = r.vang; T.giaKhoa = {};
    Object.keys(DC_KHOA_ID).forEach(function (k) {
      var id = DC_KHOA_ID[k];
      if (r.gia[id]) T.giaKhoa[k] = r.gia[id][2];
      if (r.co.indexOf(id) >= 0) dcDaMo_(+k);
    });
  }).catch(function () { });
}
function dcMoKhoa_(cap) {
  var T = DC, o = $('dcGoiY'), ten = dcTen_(cap);
  if (T.vang === undefined) { o.textContent = 'Đang xem ví vàng, em bấm lại sau vài giây.'; return dcXemKhoa_(); }
  var gia = (T.giaKhoa && T.giaKhoa[cap]) || (cap === DC_KINH ? 80 : 100);
  if (T.vang < gia) { o.textContent = '🔒 ' + ten.charAt(0).toUpperCase() + ten.slice(1) + ' giá ' + gia + ' Vàng của app (mở 1 lần, dùng mãi). Em đang có ' + T.vang + ' vàng.'; return; }
  if (!T.hoiMo || T.hoiCap !== cap || Date.now() - T.hoiMo > 6000) { T.hoiMo = Date.now(); T.hoiCap = cap; o.textContent = '🔒 Bấm lần nữa để mở ' + ten + ' bằng ' + gia + ' Vàng của app (em có ' + T.vang + ').'; return; }
  T.hoiMo = 0; o.textContent = 'Đang mở khoá…';
  dxGoi_('modAvMua', [S.token, DC_KHOA_ID[cap]]).then(function (r) {
    if (DC !== T) return;
    T.vang = r.vang; dcDaMo_(cap); $('dcGoiY').textContent = '🎉 Đã mở ' + ten + '! Từ giờ ván nào em cũng mua được.';
  }).catch(function (e) { if (DC === T) $('dcGoiY').textContent = '⚠️ ' + ((e && e.message) || e); });
}

/* ---- màn chơi ---- */
var DC = null;
function dcMo_(r) {
  dcDong_();
  var m = document.createElement('div'); m.id = 'dcMan'; m.className = 'dx-man';
  dcBocBan_();
  m.style.setProperty('--dc', DC_BAN[DC_B].khung);
  m.innerHTML = '<div class="dx-trong"><div class="dc-dau"><div><b>🐱 Biệt đội Mèo</b><small>🗺️ ' + DC_BAN[DC_B].ten + '</small></div><button type="button" class="dx-thoat dc-tieng" id="dcTieng" title="Tiếng hiệu ứng">' + (typeof FX !== 'undefined' && !FX.on ? '🔇' : '🔊') + '</button><button type="button" class="dx-thoat dc-tieng' + (dcCoNhac_() ? '' : ' tat') + '" id="dcNhacNut" title="Nhạc nền">🎵</button><button type="button" class="dx-thoat dc-tieng' + (DC_TUA > 1 ? ' bat' : '') + '" id="dcNhanh" title="Tốc độ">×' + String(DC_TUA).replace('.', ',') + '</button><button type="button" class="dx-thoat" id="dcThoat">Thoát</button></div><div class="dc-so" id="dcSo"></div>' +
    '<div class="dc-chia"><div class="dc-trai"><div class="dc-hang"><canvas class="dc-san" id="dcSan" width="' + DC_W * 2 + '" height="' + DC_H * 2 + '"></canvas><div class="dc-kho" id="dcKhoMeo">' + [1, DC_XA, DC_NC, 2, DC_KINH, DC_DA, 3, DC_HOA].map(function (cap) { return '<button type="button" data-cap="' + cap + '" class="mo' + (DC_KHOA_ID[cap] ? ' khoa' : '') + '"><img src="' + DC_ANH['meo' + cap + '_cho'] + '" alt="' + dcTen_(cap) + '" draggable="false"><b>' + (cap === DC_XA ? '🔭' : DC_KHOA_ID[cap] ? '<i class="dc-o-khoa">🔒</i>' : '') + '🪙 ' + DC_GIA_MEO[cap] + '</b></button>'; }).join('') + '<div class="dc-hoi" id="dcHoi" role="button" aria-label="Xem chức năng các bạn mèo">ⓘ</div></div></div><div class="muted small dc-goiy" id="dcGoiY"></div>' +
    '</div><div class="dc-phai"><div class="dx-bao" id="dcBao"></div><div id="dcNoi"></div></div></div></div>';
  document.body.appendChild(m);
  DC = { g: dcMoi_(), id: r.phong.id, ma: r.ma, ve: r.ve, gui: false, luc: 0, chop: '', chopHet: 0, khoa: 0, raf: 0, dem: DC_DEM, cho: true, mo: {}, khoaLuc: r.khoaSau >= 0 ? Date.now() + r.khoaSau * 1000 : 0 };
  DC.g.choDot = 0;
  /* màn chuẩn bị: em bấm Sẵn sàng thì mới đếm 3, 2, 1 */
  m.querySelector('.dx-trong').insertAdjacentHTML('beforeend', '<div class="dc-cho" id="dcCho"><div class="dc-cho-hop"><b>Em sẵn sàng chưa?</b><p>Đúng 1 câu được ' + DC_DIEM + ' điểm. Đủ ' + DC_GIA + ' điểm: kéo mèo ở thanh bên thả vào chỗ trống. Chạm mèo trên bản đồ để nâng cấp (' + DC_NANG[1] + ' vàng lên cấp 2, ' + DC_NANG[2] + ' vàng lên cấp 3). 👻 Bóng tàng hình: chỉ mèo kính lúp thấy. Bóng cứng: 🔩 sắt (mèo nam châm), 🪨 đá (mèo máy bắn đá), ⚙️ hợp kim (mèo hoá học) chỉ cần 5 phát; mèo cấp 3 phải bắn 20 phát. Bấm ⓘ dưới thanh mèo để xem chức năng.</p><button type="button" id="dcSanSang">▶ Em sẵn sàng!</button></div></div>');
  $('dcSanSang').onclick = function () {
    if (!DC) return;
    if (typeof FX !== 'undefined' && FX.on) fxAc();
    $('dcCho').remove(); DC.cho = false; DC.dem = DC_DEM; dcNhac_(true);
  };
  $('dcThoat').onclick = dcThoat_;
  $('dcTieng').onclick = dcTieng_;
  $('dcNhacNut').onclick = dcNutNhac_;
  $('dcNhanh').onclick = dcNhanh_;
  dcNhac_(true);
  $('dcSan').onclick = function (e) {
    if (!DC || DC.g.xong) return;
    var o = this.getBoundingClientRect(), x = (e.clientX - o.left) * DC_W / o.width, y = (e.clientY - o.top) * DC_H / o.height;
    var cu = DC.g.cung.some(function (a) { return Math.hypot(a.x - x, a.y - 16 - y) < 26; });
    $('dcGoiY').textContent = cu || DC.chonCap ? dcCham_(DC.g, x, y, DC.chonCap) : 'Kéo mèo ở thanh bên vào chỗ trống';
    if (!cu && DC.g.chon) dcBoChon_();
  };
  dcKeo_();
  $('dcHoi').onclick = dcGioiThieu_;
  dcXemKhoa_();
  dcCau_(r.cau);
  DC.raf = requestAnimationFrame(dcKhung_);
}
function dcDong_() {
  if (DC) dcNhac_(false);
  if (DC) { cancelAnimationFrame(DC.raf); if (!DC.g.xong && DC.g.xp) dcGhi_(DC).catch(function () { }); }
  DC = null;
  var m = $('dcMan'); if (m) m.remove();
}
function dcThoat_() {
  if (!DC || DC.g.xong) return dcDong_();
  DC.g.xong = 'thoat'; cancelAnimationFrame(DC.raf); dcNhac_(false);
  $('dcSan').hidden = true; $('dcGoiY').hidden = true;
  if ($('dcCho')) $('dcCho').remove();
  dcHet_();
}
function dcKhung_(nay) {
  if (!DC || !$('dcSan')) return;
  var g = DC.g, dt = DC.luc ? Math.min(0.1, (nay - DC.luc) / 1000) : 0;
  if (DC.khoaLuc && !g.xong && Date.now() >= DC.khoaLuc) { g.xong = 'thoat'; toast('⏰ Tới giờ học rồi, game tạm khoá. Điểm của em đã được lưu.'); $('dcSan').hidden = true; $('dcGoiY').hidden = true; if ($('dcCho')) $('dcCho').remove(); return dcHet_(); }
  DC.luc = nay;
  if (!document.hidden && !DC.cho && !DC.xem) { if (DC.dem > 0) DC.dem -= dt; else { var nua = dt * DC_TUA / 2; dcBuoc_(g, nua); dcBuoc_(g, nua); } }
  if ((g.no || 0) !== (DC.no || 0)) { DC.no = g.no; dcTiengNo_(g.noTo, nay); g.noTo = false; }
  if (g.keng) { g.keng = false; dcTiengKeng_(nay); }
  if (g.bich) { g.bich = false; dcTiengDa_(nay); }
  if (g.bao.length && nay >= DC.chopHet) { DC.chop = g.bao.shift(); DC.chopHet = nay + (DC.chop.indexOf('👻') === 0 ? 2200 : 1100); }
  var c = $('dcSan').getContext('2d'); c.setTransform(2, 0, 0, 2, 0, 0);
  dcVe_(c, g, DC.cho ? '' : DC.xem ? '⏸ Tạm dừng' : DC.dem > 0 ? dcDemChu_(DC.dem) : nay < DC.chopHet ? DC.chop : '');
  var so = '<span>❤️ ' + g.tim + '</span><span class="' + (g.diem >= DC_GIA ? 'du' : '') + '">🪙 ' + g.diem + '</span><span>⭐ ' + g.xp + ' XP</span>';
  if (DC.so !== so) {
    $('dcSo').innerHTML = DC.so = so;
    Array.prototype.forEach.call(document.querySelectorAll('#dcKhoMeo button'), function (b) { b.classList.toggle('mo', g.diem < DC_GIA_MEO[b.dataset.cap]); });
  }
  if (DC.khoa && Date.now() >= DC.khoa) { DC.khoa = 0; dcNutBat_(); var ph = document.querySelector('#dcNoi .dc-phat'); if (ph) ph.remove(); }
  if (g.xong) return dcHet_();
  DC.raf = requestAnimationFrame(dcKhung_);
}
function dcNutBat_() { Array.prototype.forEach.call(document.querySelectorAll('#dcNoi button'), function (b) { b.disabled = !!(DC && (DC.gui || DC.khoa)); }); }
function dcCau_(c) {
  var noi = $('dcNoi'); if (!noi) return;
  if (!c) { noi.innerHTML = '<div class="dx-to">Hết giờ của ván này. Em bấm Thoát rồi mở ván mới nhé.</div>'; return; }
  DC.cau = c;
  dxVeCau_(noi, c, dcTra_);
  var chon = noi.querySelector('.dx-chon');   /* đáp án ngắn: xếp 2 cột cho vừa màn điện thoại */
  if (chon && c.luaChon && c.luaChon.every(function (o) { return String(o).length <= 16; })) chon.classList.add('dc-2cot');
  if (String(DC.ma).indexOf('GV') === 0) {   /* giáo viên chơi thử: thấy khó thì bỏ câu khỏi game */
    (noi.querySelector('.dx-cau') || noi).insertAdjacentHTML('beforeend', '<button type="button" class="dc-boqua">🚩 Khó quá, bỏ câu này khỏi game</button>');
    noi.querySelector('.dc-boqua').onclick = function () { dcBoCau_(c.stt); };
  }
  if (c.cho) DC.khoa = Date.now() + c.cho;
  dcNutBat_();
}
function dcBoCau_(stt) {
  if (!DC || DC.gui || DC.khoa || DC.g.xong) return;
  var T = DC; T.gui = true; dcNutBat_();
  gvGoi_('gvDuongKho', [T.id, T.ma, T.ve, stt]).then(function (r) {
    if (DC !== T || T.g.xong) return;
    T.gui = false;
    if (r.ketQua) { $('dcBao').className = 'dx-bao'; $('dcBao').textContent = '🚩 Đã bỏ câu này khỏi game'; }
    dcCau_(r.cau);
  }).catch(function (e) { if (DC !== T || T.g.xong) return; T.gui = false; dcNutBat_(); toast('⚠️ ' + ((e && e.message) || 'Mạng chậm, cô bấm lại nhé.')); });
}
function dcTra_(stt, v) {
  if (!DC || DC.gui || DC.khoa || DC.g.xong) return;
  if (typeof FX !== 'undefined' && FX.on) fxAc();
  var T = DC; T.gui = true; dcNutBat_();
  var vua = T.cau;
  dxGoi_('modDuaTraLoi', [T.id, T.ma, T.ve, stt, v]).then(function (r) {
    if (DC !== T || T.g.xong) return;
    T.gui = false;
    if (r.nhanh) { toast('Đọc kĩ rồi bấm nhé!'); T.khoa = Date.now() + 700; return dcNutBat_(); }
    if (r.ketQua) {
      var bao = $('dcBao');
      if (r.ketQua.dung) dcDung_(T.g);
      if (!r.ketQua.boQua && vua && vua.stt === stt) (T.lich = T.lich || []).push({ cau: vua, chon: v, dung: r.ketQua.dung, dapAn: r.ketQua.dapAn, maCau: r.ketQua.maCau });
      bao.className = 'dx-bao ' + (r.ketQua.dung ? 'dung' : 'sai');
      bao.textContent = r.ketQua.dung ? '✅ Chính xác! +' + DC_DIEM + ' điểm' : '❌ Sai rồi.' + (r.ketQua.dapAn ? ' Đáp án: ' + r.ketQua.dapAn : '');
    }
    dcCau_(r.cau);
    /* đồng hồ quay ngược giữa bảng đáp án: đang bị phạt, hết giờ thì mở lại */
    if (r.ketQua && !r.ketQua.dung && T.khoa) ($('dcNoi').querySelector('.dx-chon') || $('dcNoi')).insertAdjacentHTML('beforeend', '<span class="dc-phat" role="img" aria-label="Đang bị phạt, chờ 3 giây"><i class="h"></i><i class="m"></i><i class="c"></i></span>');
  }).catch(function (e) {
    if (DC !== T || T.g.xong) return;
    T.gui = false; dcNutBat_(); toast('⚠️ Mạng chậm, em bấm lại nhé. ' + ((e && e.message) || ''));
  });
}
/* bảng điểm cho giáo viên: thêm đợt, thời gian chơi, thua hay thoát của ván điểm cao nhất */
function dcBangGv_(ds) {
  if (!ds.length) return gtBang_(ds);
  var luc = function (s) { return s == null ? '—' : s < 60 ? s + ' giây' : Math.round(s / 60) + ' phút'; };
  return '<div style="overflow-x:auto"><table class="tc-bang"><tr><th></th><th>Tên</th><th>XP</th><th>Bóng hạ</th><th>Tới đợt</th><th>Chơi</th><th>Kết thúc</th></tr>' + ds.map(function (x, i) {
    return '<tr><td>' + (['🥇', '🥈', '🥉'][i] || i + 1) + '</td><td>' + esc(x.ten) + '</td><td>' + x.xp + '</td><td>' + x.ha + '</td><td>' + (x.dot || '—') + '</td><td>' + luc(x.giay) + '</td><td>' + (x.thoat == null ? '—' : x.thoat ? 'Thoát' : 'Thua') + '</td></tr>';
  }).join('') + '</table></div>';
}
function dcGhi_(T) { return dxGoi_('modDuongDiem', [T.id, T.ma, T.ve, T.g.xp, T.g.ha, T.g.dot, T.g.xong !== 'thua']); }
function dcHet_() {
  var T = DC, g = T.g, noi = $('dcNoi');
  dcNhac_(false);
  $('dcBao').textContent = ''; $('dcThoat').textContent = 'Đóng'; $('dcSo').textContent = '🏁 Kết thúc ván';
  noi.innerHTML = '<div class="dx-to"><b>' + (g.xong === 'thoat' ? '🏁</b>Điểm ván này' : '💥</b>Kho báu đã bị cướp!') + '<div class="gt-diem">⭐ ' + g.xp + ' XP</div><div class="muted small">Hạ ' + g.ha + ' quả bóng · tới đợt ' + g.dot + '</div><button type="button" class="btn" id="dcLai">🔁 Chơi ván mới, phá kỉ lục</button></div>' + dcTomTat_(T.lich) + '<div class="card" id="dcBang"><div class="spin">Đang tải bảng xếp hạng…</div></div>';
  $('dcLai').onclick = function () { this.disabled = true; DC.mo(); };
  if ($('dcXemSai')) $('dcXemSai').onclick = function () { dcXemLai_(T, true); };
  var hien = function (ds, ten) { if (DC === T && $('dcBang')) $('dcBang').innerHTML = '<b>🏆 Bảng xếp hạng của lớp</b>' + gtBang_(ds, ten); };
  var loi = function () { if (DC === T && $('dcBang')) $('dcBang').innerHTML = '<div class="muted small">Chưa tải được bảng xếp hạng (mạng chậm).</div>'; };
  dcGhi_(T).then(function (r) {
    if (r.bang) return hien(r.bang, r.ten);
    if (String(T.ma).indexOf('GV') === 0) return gvGoi_('gvDuongBang', [GVS.lop]).then(function (ds) { hien(ds); }, loi);
    loi();
  }).catch(loi);
}
/* hết ván: số câu em làm / sai, bấm xem lại câu sai kèm nút khiếu nại (cô My yêu cầu 2/1/2027) */
function dcTomTat_(lich) {
  var ds = lich || [], sai = ds.filter(function (x) { return !x.dung; }).length;
  if (!ds.length) return '';
  return '<div class="card dc-tom"><div class="dc-tom-so"><span><b>' + ds.length + '</b>câu em làm</span><span class="sai"><b>' + sai + '</b>câu sai</span></div>' +
    (sai ? '<button type="button" class="btn" id="dcXemSai">📝 Xem lại câu sai</button>' : '<div class="muted small">Em không sai câu nào 🎉</div>') + '</div>';
}
function dcXemLai_(T, mo) {
  var noi = $('dcNoi'), cu = $('dcLaiSai');
  if (!noi) return;
  if (cu) cu.remove();
  Array.prototype.forEach.call(noi.children, function (e) { e.hidden = mo; });
  if (!mo) return;
  var sai = (T.lich || []).filter(function (x) { return !x.dung; });
  var hs = String(T.ma).indexOf('GV') !== 0 && typeof knMo_ === 'function', da = hs ? knDaGui_() : [];
  var khung = document.createElement('div'); khung.id = 'dcLaiSai';
  khung.innerHTML = '<button type="button" class="btn ghost" id="dcVe">‹ Quay lại</button>' + sai.map(function (x, i) {
    var c = x.cau, pa = c.loai === 'DS1' ? [['Đ', 'Đúng'], ['S', 'Sai']] : c.loai === 'TN' ? c.luaChon.map(function (o, j) { return ['ABCD'[j], o]; }) : [];
    return '<div class="card dc-sai"><div class="muted small">Câu sai ' + (i + 1) + '/' + sai.length + '</div><div>' + deHtml(c.de) + '</div>' +
      (c.anh || []).map(function (u) { return '<img src="' + esc(u) + '" alt="">'; }).join('') +
      pa.map(function (o) { var k = o[0] === x.dapAn ? ' dung' : o[0] === x.chon ? ' chon' : ''; return '<div class="dc-pa' + k + '">' + (c.loai === 'TN' ? o[0] + '. ' : '') + deHtml(o[1]) + (o[0] === x.chon ? ' <b>← em chọn</b>' : '') + '</div>'; }).join('') +
      (pa.length ? '' : '<div class="dc-pa chon">Em trả lời: ' + esc(x.chon) + '</div>' + (x.dapAn ? '<div class="dc-pa dung">Đáp án: ' + esc(x.dapAn) + '</div>' : '')) +
      (hs && x.maCau ? '<button type="button" class="kn-link' + (da.indexOf(x.maCau) >= 0 ? ' da' : '') + '" data-ma="' + esc(x.maCau) + '">' + (da.indexOf(x.maCau) >= 0 ? '✓ Đã gửi khiếu nại' : 'Khiếu nại câu này') + '</button>' : '') + '</div>';
  }).join('');
  noi.appendChild(khung);
  noi.scrollTop = 0;
  $('dcVe').onclick = function () { dcXemLai_(T, false); };
  Array.prototype.forEach.call(khung.querySelectorAll('[data-ma]'), function (b) { b.onclick = function () { knMo_(b.dataset.ma, b); }; });
}
function dcVao_(mo, nut) {
  if (typeof FX !== 'undefined' && FX.on) fxAc();
  var chu = nut && nut.textContent;
  if (nut) { nut.disabled = true; nut.textContent = 'Đang mở…'; }
  dcNhac_(true);
  var tra = function () { if (nut) { nut.disabled = false; nut.textContent = chu; } };
  mo().then(function (r) { tra(); dcMo_(r); DC.mo = function () { dcVao_(mo, $('dcLai')); }; })
    .catch(function (e) { tra(); dcNhac_(false); toast('⚠️ ' + ((e && e.message) || e)); });
}
function dcThe_() {
  var app = $('app'), cu = $('dcThe'), man = app && app.dataset.v;
  if (!app || !S.token || !S.data || S.tab !== 'luyen' || man === 'gv' || man === 'dn' || (S.de && !S.de.kq)) { if (cu) cu.remove(); return; }
  if (cu) return;
  var d = document.createElement('div');
  d.id = 'dcThe'; d.className = 'card dx-moi';
  d.innerHTML = '<div class="sp"><b>🐱 Biệt đội Mèo</b><div class="muted small">Trả lời đúng để mua mèo chặn bóng</div></div><button class="btn" type="button">Chơi</button>';
  app.insertBefore(d, app.firstChild);
  d.querySelector('button').onclick = function () { dcVao_(function () { return dxGoi_('modThanhMo', [S.token]); }, this); };
}
/* bảng xếp hạng trò chơi: nút nằm ngay ở màn Xếp hạng chính của học sinh (cô yêu cầu 29/12) */
function dcBxh_() {
  var m = document.createElement('div'); m.className = 'dc-bxh';
  m.innerHTML = '<div class="dc-bxh-hop"><div class="dc-bxh-dau"><b>🐱 Biệt đội Mèo</b><button type="button" class="dc-bxh-dong" aria-label="Đóng">✕</button></div><div class="dc-bxh-than"><div class="spin">Đang tải…</div></div></div>';
  document.body.appendChild(m);
  var than = m.querySelector('.dc-bxh-than');
  m.onclick = function (e) { if (e.target === m) m.remove(); };
  m.querySelector('.dc-bxh-dong').onclick = function () { m.remove(); };
  dxGoi_('modDuongBang', [S.token]).then(function (r) {
    than.innerHTML = (r.bang.length ? r.bang.map(function (x, i) {
      return '<div class="dc-hang-bxh' + (i < 3 ? ' top' + (i + 1) : '') + (x.ten === r.ten ? ' toi' : '') + '"><span class="n">' + (['🥇', '🥈', '🥉'][i] || i + 1) + '</span><b>' + esc(x.ten) + (x.ten === r.ten ? ' (em)' : '') + '</b><span class="d">' + x.xp + '<small>XP</small></span></div>';
    }).join('') : '<p class="muted">Chưa có ai ghi điểm. Em là người đầu tiên nhé!</p>') + '<button type="button" class="btn dc-bxh-choi">▶ Chơi ngay</button>';
    than.querySelector('.dc-bxh-choi').onclick = function () { m.remove(); dcVao_(function () { return dxGoi_('modThanhMo', [S.token]); }, this); };
  }).catch(function (e) { than.textContent = (e && e.message) || 'Chưa tải được bảng xếp hạng.'; });
}
function dcNutBxh_() {
  var app = $('app');
  if (!app || app.dataset.v !== 'hang' || $('dcNutBxh')) return;
  var seg = app.querySelector('[data-p]');
  if (!seg) return;
  var b = document.createElement('button'); b.type = 'button'; b.id = 'dcNutBxh'; b.className = 'dc-nut-bxh'; b.textContent = '🎮 Trò chơi';
  seg.parentNode.appendChild(b);
  b.onclick = dcBxh_;
}
function dcSaiHtml_(r) {
  var h = !r.tong ? '<div class="muted small">Chưa có lượt trả lời nào.</div>' :
    '<p><b>' + Math.round(r.sai * 100 / r.tong) + '%</b> trả lời sai (' + r.sai + '/' + r.tong + ' lượt).</p>' +
    (r.ds.length ? '<div class="muted small">Câu sai nhiều nhất:</div><ol class="dc-ds-bo">' + r.ds.map(function (c) { return '<li>' + deHtml(c.de) + ' <b>(' + c.sai + '/' + c.tong + ')</b></li>'; }).join('') + '</ol>' : '');
  return h;
}
function dcKhoHtml_(r) {
  if (!r.kho.length) return '<div class="muted small">Chưa bỏ câu nào. Khi chơi thử, thấy câu khó thì bấm 🚩 dưới câu hỏi.</div>';
  return '<ol class="dc-ds-bo">' + r.kho.map(function (c) { return '<li>' + deHtml(c.de) + ' <button type="button" class="dc-cholai" data-ma="' + esc(c.ma) + '">Cho lại</button></li>'; }).join('') + '</ol>';
}
function dcGvSo_() {
  gvGoi_('gvDuongBoQua', [GVS.lop]).then(function (r) {
    if (!$('dcSaiGv')) return;
    $('dcSaiGv').innerHTML = dcSaiHtml_(r); $('dcKhoGv').innerHTML = dcKhoHtml_(r);
    Array.prototype.forEach.call($('dcKhoGv').querySelectorAll('.dc-cholai'), function (b) {
      b.onclick = function () { b.disabled = true; gvGoi_('gvDuongChoLai', [b.dataset.ma]).then(dcGvSo_).catch(function () { b.disabled = false; toast('⚠️ Mạng chậm, cô bấm lại nhé.'); }); };
    });
  }).catch(function (e) { if ($('dcSaiGv')) $('dcSaiGv').textContent = $('dcKhoGv').textContent = (e && e.message) || String(e); });
}
function dcGvVe_(el) {
  el.innerHTML = gvTop_('🐱 Biệt đội Mèo', 'gvSelDc') + '<button type="button" class="tc-ve" id="dcVeTro">‹ Các trò chơi</button>' +
    '<div class="card"><p>Trò chơi một mình: học sinh mở tab <b>Luyện đề</b> → thẻ <b>Biệt đội Mèo</b> → <b>Chơi</b>. Đúng 1 câu 5 điểm, kéo mèo cấp 1, 2, 3 (15, 30, 45 điểm) vào bản đồ, chạm mèo để nâng cấp (20 điểm lên cấp 2, 25 lên cấp 3) để bắn bong bóng. Game này không ra câu trả lời ngắn (gõ đáp số). Trả lời sai phải chờ 3 giây. Mỗi 5 đợt có bóng trùm. Ai nhiều XP hơn đứng trên. Chưa cộng vào EXP của app.</p><div class="dx-nut"><button type="button" class="btn" id="dcThu">Cô chơi thử</button></div></div>' +
    '<div class="card"><b>🏆 Điểm cao của lớp</b><div id="dcBangGv"><div class="spin">Đang tải…</div></div></div>' +
    '<div class="card"><b>❌ Trả lời sai</b><div id="dcSaiGv"><div class="spin">Đang tải…</div></div></div>' +
    '<div class="card"><b>🚩 Câu cô đã bỏ khỏi game</b><div id="dcKhoGv"><div class="spin">Đang tải…</div></div></div>';
  dcGvSo_();
  gvGoi_('gvDuongBang', [GVS.lop]).then(function (r) { if ($('dcBangGv')) $('dcBangGv').innerHTML = dcBangGv_(r); }).catch(function (e) { if ($('dcBangGv')) $('dcBangGv').textContent = (e && e.message) || String(e); });
  gvGanLop_('gvSelDc', function () { dcGvVe_(el); });
  $('dcVeTro').onclick = function () { tcVe_(el); };
  $('dcThu').onclick = function () { dcVao_(function () { return gvGoi_('gvThanhThu', [GVS.lop]); }, this); };
}
var DC_MO = true;   /* Biệt đội Mèo lên chính thức 1.23.0; Đua xe/Rương vàng/Thủ thành vẫn theo DX_BAT (beta) */
if (DC_MO) {
  TC_TRO.push({ id: 'duong', icon: '🐱', ten: 'Biệt đội Mèo', mota: 'Một người: mua mèo chặn bóng trên đường', ve: dcGvVe_ });
  onHook('sau_ve', function () { setTimeout(dcThe_, 0); setTimeout(dcNutBxh_, 0); });
}
