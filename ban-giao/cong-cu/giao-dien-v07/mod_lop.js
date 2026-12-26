/* ===== Mô-đun B: Điểm lớp + màn Lớp (tiền tố dl-) ===== */
var DL = { ky: 'tuan', lop: '', ds: null, tongLop: 0, timer: 0, tai: 0, daBao: {}, dangBao: false, diemToiCu: null, loi: '' };

function dlMod_() {
  var m = S.data && S.data.mod && S.data.mod.Diem;
  return m && !m.loi ? m : null;
}

function dlSo_(n) {
  n = +n || 0;
  return n > 0 ? '+' + n : n < 0 ? '−' + Math.abs(n) : '0';
}

function dlLinhVat_(ln, cap, px) {
  var k = lvMuc(cap || 0);
  if (ln && window.LVH && LVH.LINES && LVH.LINES[ln]) {
    return '<span class="dl-lv" style="width:' + px + 'px;height:' + px + 'px">' + LVH.evo(ln, 'base', k) + '</span>';
  }
  return '<span class="dl-lv dl-trung" style="width:' + px + 'px;height:' + px + 'px;font-size:' + Math.round(px * 0.7) + 'px">🥚</span>';
}

function dlLinhVatToi_() {
  var ln = typeof lvMa === 'function' ? lvMa() : '';
  if (!ln && DL.ds && S.data) {
    var i;
    for (i = 0; i < DL.ds.length; i++) if (DL.ds[i].ma === S.data.hs.ma) ln = DL.ds[i].linhVat;
  }
  return ln || '';
}

/* ---------- Thẻ điểm ở màn Tôi ---------- */
function dlVeThe_() {
  var el = $('slot-toi-dau'), m = dlMod_();
  if (!el || !m || !S.data) return;
  var cap = S.data.cap ? S.data.cap.cap : 0;
  if (m.theoLop && m.theoLop.length > 1) {   /* học từ 2 lớp: mỗi lớp một ô */
    el.innerHTML = '<div class="dl-2o">' + m.theoLop.map(function (x) {
      return '<div class="card dl-the" role="button" tabindex="0" data-dl-lop="' + esc(x.lop) + '">' +
        '<div class="dl-the-lv">' + dlLinhVat_(dlLinhVatToi_(), cap, 64) + '</div>' +
        '<div class="dl-the-tx"><div class="dl-the-lop">' + esc(x.lop) + '</div>' +
        '<div class="dl-the-diem' + (x.tuan < 0 ? ' am' : '') + '">⭐ <b>' + (+x.tuan || 0) + '</b> điểm tuần này</div>' +
        (x.siSo ? '<div class="dl-the-hang">Thứ <b>' + x.hang + '</b>/' + x.siSo + ' trong lớp</div>' : '') +
        '<div class="dl-the-phu">Tháng: ' + (+x.thang || 0) + ' · Tổng: ' + (+x.tong || 0) + '</div></div>' +
        '<span class="dl-the-mui">›</span></div>';
    }).join('') + '</div>';
    Array.prototype.forEach.call(el.querySelectorAll('[data-dl-lop]'), function (t) {
      t.onclick = function () { DL.lop = t.dataset.dlLop; DL.ds = null; S.tab = 'lop'; ve(); };
      t.onkeydown = function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); t.onclick(); } };
    });
    return;
  }
  var h = '<div class="card dl-the" id="dl-the" role="button" tabindex="0">' +
    '<div class="dl-the-lv">' + dlLinhVat_(dlLinhVatToi_(), cap, 84) + '</div>' +
    '<div class="dl-the-tx"><div class="dl-the-diem' + (m.tuan < 0 ? ' am' : '') + '">⭐ <b>' + (+m.tuan || 0) + '</b> điểm tuần này</div>';
  if (m.hang && m.siSo) h += '<div class="dl-the-hang">Thứ <b>' + m.hang + '</b>/' + m.siSo + ' trong lớp' + (m.lops && m.lops.length > 1 ? ' ' + esc(m.lop) : '') + '</div>';
  if (m.lops && m.lops.length > 1) h += '<div class="dl-the-phu">Cộng cả ' + m.lops.length + ' lớp: ' + esc(m.lops.join(', ')) + '</div>';
  h += '<div class="dl-the-phu">Tháng: ' + (+m.thang || 0) + ' · Tổng: ' + (+m.tong || 0) + '</div></div>' +
    '<span class="dl-the-mui">›</span></div>';
  el.innerHTML = h;
  var t = $('dl-the');
  if (t) {
    t.onclick = function () { S.tab = 'lop'; ve(); };
    t.onkeydown = function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); t.onclick(); } };
  }
}

/* ---------- Thầy cô đã cộng điểm cho em (màn Tôi, theo từng buổi) ---------- */
var DL_THU = ['Chủ nhật', 'Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7'];
function dlNgayChu_(n) {
  var d = new Date(n + 'T00:00:00');
  return isNaN(d) ? n : DL_THU[d.getDay()] + ', ' + n.slice(8, 10) + '/' + n.slice(5, 7);
}
function dlVeGanDay_(mo) {
  var el = $('slot-toi-dau'), m = dlMod_();
  if (!el || !m || !m.ganDay || !m.ganDay.length) return;
  var cu = $('dl-gd'); if (cu) cu.remove();
  var nhom = [], theo = {};
  m.ganDay.forEach(function (x) {
    var k = x.ngay + '|' + x.lop;
    if (!theo[k]) { theo[k] = { ngay: x.ngay, lop: x.lop, ds: [], tong: 0 }; nhom.push(theo[k]); }
    theo[k].ds.push(x); theo[k].tong += +x.diem || 0;
  });
  var hien = mo ? nhom : nhom.slice(0, 3), nhieuLop = (m.lops || []).length > 1;
  var h = '<div class="card dl-gd" id="dl-gd"><div class="dl-gd-dau">🌟 Thầy cô đã cộng điểm cho em</div>' +
    hien.map(function (g) {
      return '<div class="dl-gd-buoi"><div class="dl-gd-ngay"><span>Buổi học ' + esc(dlNgayChu_(g.ngay)) + (nhieuLop ? ' · ' + esc(g.lop) : '') + '</span>' +
        '<b class="' + (g.tong < 0 ? 'am' : '') + '">' + dlSo_(g.tong) + '</b></div>' +
        g.ds.map(function (x) {
          var am = (+x.diem || 0) < 0, zoom = x.zoom || /zoom/i.test(x.ten || ''), ly = zoom ? ' trên chat Zoom' : ' vì ' + x.ten + (x.ghiChu ? ' – ' + x.ghiChu : '');
          return '<div class="dl-gd-dong' + (am ? ' am' : '') + '"><span class="dl-gd-ic">' + esc(zoom ? '💬' : x.icon || (am ? '📝' : '⭐')) + '</span>' +
            '<span class="dl-gd-ly">' + (am ? 'Bị trừ ' : 'Được cộng ') + '<b>' + Math.abs(+x.diem || 0) + ' điểm</b>' + esc(ly) + '</span></div>';
        }).join('') + '</div>';
    }).join('') +
    (nhom.length > 3 ? '<button type="button" class="dl-gd-them" id="dl-gd-them">' + (mo ? 'Thu gọn ▴' : 'Xem thêm ' + (nhom.length - 3) + ' buổi ▾') + '</button>' : '') + '</div>';
  el.insertAdjacentHTML('beforeend', h);
  var b = $('dl-gd-them'); if (b) b.onclick = function () { dlVeGanDay_(!mo); };
}

/* ---------- Màn Lớp ---------- */
function dlDungHen_() {
  if (DL.timer) { clearInterval(DL.timer); DL.timer = 0; }
}

function dlBatHen_() {
  dlDungHen_();
  DL.timer = setInterval(function () {
    if (S.tab !== 'lop' || document.hidden) return;
    dlTai_(true);
  }, 30000);
}

function dlLuoi_() {
  var ds = DL.ds || [], ma = S.data ? S.data.hs.ma : '', h = '', i, e, px, am;
  h += '<div class="dl-o dl-lop"><span class="dl-lop-ic">🏫</span><b>Lớp</b><span class="dl-lop-so ' + (DL.tongLop < 0 ? 'am' : '') + '">' + dlSo_(DL.tongLop).replace('+', '') + '</span></div>';
  for (i = 0; i < ds.length; i++) {
    e = ds[i];
    if (e.an) { h += '<div class="dl-o dl-an" aria-label="' + esc(e.ten) + ', chưa đăng nhập"><span class="dl-hy khoa">🔒</span>' + dlLinhVat_('', 0, 44) + '<span class="dl-ten">' + esc(e.ten) + '</span><span class="dl-chua">Chưa đăng nhập</span></div>'; continue; }
    px = 44 + Math.min(Math.max(+e.cap || 0, 0), 9) * 3;
    am = (+e.diem || 0) < 0;
    h += '<button type="button" class="dl-o' + (e.ma === ma ? ' toi' : '') + '" data-ma="' + esc(e.ma) + '" aria-label="' + esc(e.ten) + ', ' + (+e.diem || 0) + ' điểm">' +
      '<span class="dl-hy ' + (am ? 'am' : 'duong') + '">' + dlSo_(e.diem).replace('+', '') + '</span>' +
      dlLinhVat_(e.linhVat, e.cap, px) + '<span class="dl-ten">' + esc(e.ten) + '</span></button>';
  }
  return h;
}

function dlVeLuoi_() {
  var g = $('dl-luoi');
  if (!g) return;
  if (!DL.ds) return;
  if (!DL.ds.length) { g.innerHTML = '<div class="card dl-rong">Lớp chưa có bạn nào để hiện.</div>'; g.className = 'dl-luoi trong'; return; }
  g.className = 'dl-luoi';
  g.innerHTML = dlLuoi_();
}

function dlCacLop_() {
  var hs = S.data && S.data.hs;
  return hs && hs.lops && hs.lops.length ? hs.lops : (hs && hs.lop ? [hs.lop] : []);
}

function dlTai_(nen) {
  var ky = DL.ky, tt = ++DL.tai, ls = dlCacLop_();
  if (ls.indexOf(DL.lop) < 0) DL.lop = ls[0] || '';
  var lop = DL.lop;
  return call('modDiemLop', [S.token, ky, lop]).then(function (r) {
    if (tt !== DL.tai || S.tab !== 'lop' || ky !== DL.ky || lop !== DL.lop) return;
    DL.ds = r.ds || []; DL.tongLop = r.tongLop || 0; DL.loi = '';
    var toi = null, i;
    for (i = 0; i < DL.ds.length; i++) if (DL.ds[i].ma === S.data.hs.ma) toi = DL.ds[i];
    dlVeLuoi_();
    if (ky === 'tuan' && toi) {
      var cu = DL.diemToiCu;
      DL.diemToiCu = toi.diem;
      if (nen && cu != null && cu !== toi.diem) taiDuLieu(true);
    }
  }).catch(function (e) {
    if (tt !== DL.tai) return;
    if (!nen || !DL.ds) {
      var g = $('dl-luoi');
      if (g) g.innerHTML = '<div class="warn">' + esc((e && e.message) || e) + '</div>';
    }
  });
}

MAN.lop = function () {
  var app = $('app');
  app.dataset.v = 'lop';
  var ls = dlCacLop_();
  if (ls.indexOf(DL.lop) < 0) DL.lop = ls[0] || '';
  var h = (ls.length > 1 ? '<div class="chips dl-cl">' + ls.map(function (l) {
    return '<button type="button" data-cl="' + esc(l) + '" class="' + (l === DL.lop ? 'on' : '') + '">' + esc(l) + '</button>'; }).join('') + '</div>' : '') +
    '<div class="seg dl-seg">' + [['tuan', 'Tuần này'], ['thang', 'Tháng này'], ['tong', 'Tổng']].map(function (a) {
    return '<button type="button" data-ky="' + a[0] + '" class="' + (DL.ky === a[0] ? 'on' : '') + '">' + a[1] + '</button>'; }).join('') + '</div>' +
    '<div class="dl-luoi' + (DL.ds ? '' : ' cho') + '" id="dl-luoi">' + (DL.ds ? '' : '<div class="spin" style="min-height:30vh">Đang tải…</div>') + '</div>' +
    '<p class="foot">Điểm lớp do thầy cô cộng, riêng với EXP. Bấm vào một bạn để xem hồ sơ.</p>' +
    '<div style="text-align:center"><button type="button" class="btn ghost dl-tt" id="dl-tt">🏫 Bảng toàn trung tâm</button></div>';
  app.innerHTML = h;
  if (DL.ds) dlVeLuoi_();
  Array.prototype.forEach.call(app.querySelectorAll('[data-ky]'), function (b) {
    b.onclick = function () { DL.ky = b.dataset.ky; DL.ds = null; MAN.lop(); };
  });
  Array.prototype.forEach.call(app.querySelectorAll('[data-cl]'), function (b) {
    b.onclick = function () { DL.lop = b.dataset.cl; DL.ds = null; MAN.lop(); };
  });
  var g = $('dl-luoi');
  if (g) g.onclick = function (e) {
    var b = e.target;
    while (b && b !== g && !(b.dataset && b.dataset.ma)) b = b.parentNode;
    if (!b || b === g) return;
    if (typeof ttMoHoSo === 'function') ttMoHoSo(b.dataset.ma);
  };
  var t = $('dl-tt');
  if (t) t.onclick = function () { S.tab = 'hang'; S.xh.pham = 'tatCa'; ve(); };
  HOOK('sau_ve', 'lop');
  dlTai_(false);
  dlBatHen_();
};

/* ---------- Thông báo điểm mới ---------- */
function dlHtmlMoi_(o) {
  var am = (+o.diem || 0) < 0, ten = o.ten || (am ? 'Trừ điểm' : 'Cộng điểm');
  return '<div class="dl-ov' + (am ? ' am' : '') + '"><div class="dl-ov-ic">' + esc(o.icon || (am ? '📝' : '⭐')) + '</div>' +
    '<h2 class="dl-ov-so">' + dlSo_(o.diem) + ' ' + esc(ten) + '</h2>' +
    (o.ghiChu && !/^Chat Zoom/.test(o.ghiChu) ? '<p class="dl-ov-gc">' + esc(o.ghiChu) + '</p>' : '') +
    (/^Chat Zoom/.test(o.ghiChu || '') ? '<p class="dl-ov-gc">Cộng điểm trên chat Zoom</p>' : '') +
    (o.thoiGian ? '<p class="dl-ov-gc">Buổi học ' + esc(dlNgayChu_(String(o.thoiGian).slice(0, 10))) + '</p>' : '') +
    '<p class="dl-ov-ph">' + (am ? 'Không sao, buổi sau em làm tốt hơn nhé.' : 'Giỏi lắm, cố lên em!') + '</p>' +
    '<button type="button" class="btn" data-dong="ok" style="margin-top:18px;min-width:180px">' + (am ? 'Em hiểu rồi' : 'Tuyệt!') + '</button></div>';
}

function dlBaoMoi_(d) {
  var m = d && d.mod && d.mod.Diem;
  if (!m || m.loi || !m.moi || !m.moi.length || DL.dangBao) return;
  var ds = [], i;
  for (i = 0; i < m.moi.length; i++) if (!DL.daBao[m.moi[i].maLan]) ds.push(m.moi[i]);
  if (!ds.length) return;
  DL.dangBao = true;
  var con = ds.length;
  ds.forEach(function (o) {
    DL.daBao[o.maLan] = 1;
    hienOver(dlHtmlMoi_(o), function () {
      con--;
      if (con > 0) return;
      DL.dangBao = false;
      call('modDiemDaXem', [S.token]).catch(function () { });
    });
    if ((+o.diem || 0) > 0) { fxPhao(false); fxSfx('twinkle'); }
  });
}

onHook('du_lieu', dlBaoMoi_);
onHook('sau_ve', function (man) {
  if (man === 'toi') { dlVeThe_(); dlVeGanDay_(false); }
  if (man !== 'lop') { dlDungHen_(); DL.ds = null; DL.diemToiCu = null; }
});
document.addEventListener('visibilitychange', function () {
  if (!document.hidden && S.tab === 'lop' && S.data) dlTai_(true);
});
