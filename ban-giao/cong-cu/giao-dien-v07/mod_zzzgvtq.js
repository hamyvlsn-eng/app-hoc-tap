/* ---------- Tổng quan giáo viên + Hồ sơ học sinh (chỉ bản beta) ----------
   Mục 📊 Tổng quan đứng đầu menu giáo viên: thẻ từng lớp, việc cần làm, tuần này, danh sách cần chú ý.
   Hồ sơ học sinh: tab 📋 Hồ sơ trong bảng cộng điểm của 1 em (màn Lớp), hoặc chạm tên em ở Tổng quan.
   Máy chủ: ModTongQuan.gs (gvTongQuan, gvHoSoHs). CSS: mod_zzzgvtq.css */
var GVTQ_BAT = true;
var GVTQ_ICON = '<rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/>';
function tqTk_() { return (window.GVS && GVS.tk) || doc('gvToken') || ''; }
function tqNgay_(s) { s = String(s || ''); return s.length >= 10 ? s.slice(8, 10) + '/' + s.slice(5, 7) : s; }
function tqGio_(s) { s = String(s || ''); return s.length >= 16 ? tqNgay_(s) + ' ' + s.slice(11, 16) : tqNgay_(s); }
function tqSo_(n) { return Number(n || 0).toLocaleString('vi-VN'); }
function tqDiem_(d) { if (d == null || d === '') return '–'; var x = Number(d); if (!isFinite(x)) return esc(String(d)); if (x > 10) return '<span title="Ô điểm trên Sheet bị đổi thành ngày">⚠️</span>'; return String(Math.round(x * 100) / 100).replace('.', ','); }
function tqTenNgan_(t) { return String(t || '').trim().split(/\s+/).slice(-2).join(' '); }

/* ===== Nav ===== */
function tqNav_() {
  if (!GVTQ_BAT) return;
  var nav = $('nav'), dau = nav && nav.querySelector('div'); if (!dau || dau.querySelector('[data-gv="tq"]')) return;
  var b = document.createElement('button');
  b.dataset.gv = 'tq';
  b.innerHTML = '<b><svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + GVTQ_ICON + '</svg></b>Tổng quan';
  b.onclick = function () { gvVao_('tq'); };
  dau.insertBefore(b, dau.firstChild);
}

/* ===== Màn Tổng quan ===== */
function tqVe_() {
  var app = $('app');
  app.innerHTML = '<div class="gv-top"><div class="gv-ten"><small>👩‍🏫 ' + esc(GVS.ten || '') + '</small><h2>Tổng quan</h2></div><div><span class="gv-lopten">' + (GVS.lops || []).length + ' lớp</span></div></div>' + tqIcon_() + '<div id="tqNd"><div class="spin" style="min-height:30vh">Đang tổng hợp các lớp…</div></div>';
  Array.prototype.forEach.call(app.querySelectorAll('[data-tqapp]'), function (b) { b.onclick = function () { gvVao_(b.dataset.tqapp); }; });
  call('gvTongQuan', [tqTk_()]).then(function (r) {
    if (GVS.tab !== 'tq') return;
    var h = '';
    var viec = [];
    if (r.viec.khieuNai) viec.push('<button class="tq-viec" data-di="man:de">⚑ <b>' + r.viec.khieuNai + '</b> khiếu nại chờ trả lời</button>');
    if (NV_MO && r.viec.voCho) viec.push('<button class="tq-viec" data-di="man:nopvo">📸 <b>' + r.viec.voCho + '</b> bài nộp chờ duyệt</button>');
    h += '<div class="sec"><h3>Việc cần làm</h3></div>' + (viec.length ? '<div class="tq-viecs">' + viec.join('') + '</div>' : '') +
      '<div id="tqNhac" data-co="' + (viec.length ? 1 : 0) + '"><div class="card muted small">Đang xem các buổi đã học…</div></div>';
    h += '<div class="sec"><h3>Tuần này</h3><span>từ ' + tqNgay_(r.dauTuan) + '</span></div><div class="tq-so">' +
      '<div><b>' + r.tuan.hsLuyen + '<small>/' + r.tuan.siSo + '</small></b><span>em đã luyện đề</span></div>' +
      '<div><b>' + tqSo_(r.tuan.luot) + '</b><span>lượt luyện đề</span></div>' +
      '<div><b>' + tqSo_(r.tuan.thachDau) + '</b><span>trận thách đấu</span></div>' +
      '<div><b>' + r.soChuY + '</b><span>em cần chú ý</span></div></div>';
    h += '<div class="sec"><h3>Các lớp</h3><span>bấm để mở lớp</span></div><div class="tq-lops">' + r.lop.map(function (l) {
      var pv = l.siSo ? Math.round(l.daVao / l.siSo * 100) : 0, pl = l.siSo ? Math.round(l.luyenTuan / l.siSo * 100) : 0;
      return '<button class="tq-lop" data-lop="' + esc(l.lop) + '"><div class="tq-lt"><b>' + esc(l.lop) + '</b><span>' + l.siSo + ' em</span></div>' +
        '<div class="tq-dong"><span>Đã vào app</span><b>' + l.daVao + '/' + l.siSo + '</b></div><div class="tq-thanh"><i style="width:' + pv + '%"></i></div>' +
        '<div class="tq-dong"><span>Luyện đề tuần này</span><b>' + l.luyenTuan + '/' + l.siSo + '</b></div><div class="tq-thanh xanh"><i style="width:' + pl + '%"></i></div>' +
        '<div class="tq-chan"><span>⭐ TB ' + tqSo_(l.expTB) + ' EXP</span>' + (l.chuY ? '<span class="do">⚠️ ' + l.chuY + ' cần chú ý</span>' : '<span class="tot">👍 Ổn</span>') + (NV_MO && l.voCho ? '<span>📸 ' + l.voCho + ' chờ duyệt</span>' : '') + '</div></button>';
    }).join('') + '</div>';
    if (r.top.length) h += '<div class="sec"><h3>Chăm nhất tuần</h3><span>EXP luyện đề</span></div><div class="card tq-top">' + r.top.map(function (t, i) {
      return '<button class="tq-em" data-hs="' + esc(t.ma) + '"><span class="tq-n">' + ['🥇', '🥈', '🥉', '4', '5'][i] + '</span><div class="sp"><b>' + esc(t.hoTen) + '</b><small>' + esc(t.lop) + ' · ' + t.luot + ' lượt</small></div><b class="tq-exp">+' + tqSo_(t.exp) + '</b></button>';
    }).join('') + '</div>';
    h += '<div class="sec"><h3>Cần chú ý</h3><span>' + r.soChuY + ' em</span></div>';
    if (!r.chuY.length) h += '<div class="card tq-ok">🎉 Chưa có em nào cần chú ý.</div>';
    else h += '<div class="card tq-cy">' + r.chuY.map(function (c, i) {
      return '<button class="tq-em' + (i >= 12 ? ' tq-an' : '') + '" data-hs="' + esc(c.ma) + '"><div class="sp"><b>' + esc(c.hoTen) + '</b><small>' + esc(c.lop) + (c.vaoCuoi ? ' · vào app ' + tqNgay_(c.vaoCuoi) : '') + '</small>' +
        '<div class="tq-ly">' + c.ly.map(function (x) { return '<span>' + esc(x) + '</span>'; }).join('') + '</div></div><i aria-hidden="true">›</i></button>';
    }).join('') + (r.chuY.length > 12 ? '<button class="gv-nut tq-them" id="tqThem">Xem thêm ' + (r.chuY.length - 12) + ' em</button>' : '') + '</div>';
    h += '<p class="foot">Cần chú ý: quá ' + 3 + ' ngày chưa luyện đề, rời bài từ 3 lần trong 7 ngày, cảnh báo tháng này từ Sheet lớp (vắng, BTVN, vở…).</p>';
    $('tqNd').innerHTML = h;
    tqSoDo_('man:de', r.viec.khieuNai);
    if (NV_MO) tqSoDo_('man:nopvo', r.viec.voCho);
    tqNapNhac_();
    Array.prototype.forEach.call(app.querySelectorAll('[data-di]'), function (b) { b.onclick = function () { gvVao_(b.dataset.di); }; });
    Array.prototype.forEach.call(app.querySelectorAll('[data-lop]'), function (b) {
      b.onclick = function () { GVS.lop = b.dataset.lop; luu('gvLopChon', GVS.lop); GVS.du = null; GVS.chon = {}; GVS.zoom = null; GVS.ls = null; gvVao_('lop'); };
    });
    Array.prototype.forEach.call(app.querySelectorAll('#tqNd [data-hs]'), function (b) { b.onclick = function () { tqMoHoSo_(b.dataset.hs, b.querySelector('b').textContent); }; });
    if ($('tqThem')) $('tqThem').onclick = function () { Array.prototype.forEach.call(app.querySelectorAll('.tq-an'), function (x) { x.classList.remove('tq-an'); }); this.remove(); };
  }).catch(function (e) { if ($('tqNd')) $('tqNd').innerHTML = '<div class="warn">' + esc(e.message || e) + '</div>'; });
}

/* ===== Hàng icon công cụ kiểu màn hình chính iPhone ===== */
function tqIcon_() {
  var ds = [['lop', 'Lớp', ''], ['zoom', 'Cộng điểm', ''], ['ls', 'Lịch sử', '']].concat(((window.GV && GV.man) || []).map(function (m) { return ['man:' + m.id, m.ten, m.icon, m.id]; }));
  return '<div class="tc-ds tq-app">' + ds.map(function (x) {
    var ma = x[3] || x[0], ve = (window.GVM_ICON && (GVM_ICON[ma] || GVM_ICON_CU[ma])) || '';
    var hinh = ve ? '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + ve + '</svg>' : esc(x[2]);
    return '<button type="button" class="tc-the" data-tqapp="' + esc(x[0]) + '"><span>' + hinh + '</span><b>' + esc(x[1]) + '</b></button>';
  }).join('') + '</div>';
}
function tqSoDo_(tab, n) {
  var b = document.querySelector('#app [data-tqapp="' + tab + '"]'); if (!b || !n) return;
  b.insertAdjacentHTML('beforeend', '<em>' + Number(n) + '</em>');
}

/* ===== Buổi đã học chưa nhập chat Zoom / BTVN (dùng lại gvNhacViec của màn Lớp) ===== */
function tqNapNhac_() {
  if (GVS.nhac && Date.now() - GVS.nhac.luc < 120000) { tqVeNhac_(); return; }
  call('gvNhacViec', [tqTk_()]).then(function (r) { GVS.nhac = { r: gvGopVo_(r), luc: Date.now() }; tqVeNhac_(); })
    .catch(function () { if ($('tqNhac')) $('tqNhac').innerHTML = '<div class="warn">Chưa tải được danh sách buổi còn thiếu. Mở lại Tổng quan để thử lại.</div>'; });
}
function tqVeNhac_() {
  var o = $('tqNhac'); if (!o || !GVS.nhac) return;
  var r = GVS.nhac.r, ds = r.viec || [], vo = r.vo || [], khoiVo = gvKhoiVo_(vo, r.linkSo), coKhac = o.getAttribute('data-co') === '1';
  if (!ds.length && !khoiVo) { o.innerHTML = coKhac ? '' : '<div class="card tq-ok">✅ Không có việc gì đang chờ.</div>'; return; }
  o.innerHTML = khoiVo + (!ds.length ? '' : '<div class="gv-nhac tq-nhac"><div class="gv-nhac-dau">🔔 <b>Buổi đã học còn thiếu</b><span>' + ds.length + '</span></div>' +
    ds.map(function (v, i) {
      var z = v.loai === 'zoom', chu = '<b>' + esc(v.lop) + ' · ' + GV_THU[v.thu] + ' ' + tqNgay_(v.ngay) + '</b><small>' + (z ? '💬 Chưa up đoạn chat Zoom' : '📚 Chưa up BTVN') + ' · buổi ' + v.buoi + '</small>';
      var mo = z ? '<button class="gv-nut" data-tq-zoom="' + i + '">💬 Up chat</button>' : '<a class="gv-nut" href="' + esc(r.linkSo) + '" target="_blank" rel="noopener">📒 Up BTVN ↗</a>';
      return '<div class="gv-nhac-dong' + (i >= 6 && !GVS.nhacMo ? ' an' : '') + '"><div class="sp">' + chu + '</div><div class="gv-nhac-nut">' + mo +
        '<button class="gv-nut phu" data-tq-bo="' + i + '">' + 'Không có ' + (z ? 'Zoom' : 'BTVN') + '</button></div></div>';
    }).join('') + (ds.length > 6 && !GVS.nhacMo ? '<button class="gv-nhac-them" id="tqNhacThem">Xem thêm ' + (ds.length - 6) + ' việc ▾</button>' : '') + '</div>');
  gvGanVo_(o, vo, tqVeNhac_);
  if ($('tqNhacThem')) $('tqNhacThem').onclick = function () {
    Array.prototype.forEach.call(o.querySelectorAll('.gv-nhac-dong.an'), function (x) { x.classList.remove('an'); }); this.remove(); GVS.nhacMo = true;
  };
  Array.prototype.forEach.call(o.querySelectorAll('[data-tq-zoom]'), function (b) {
    b.onclick = function () { var v = ds[Number(b.getAttribute('data-tq-zoom'))]; gvMoZoomBuoi_(v.lop, v.ngay); };
  });
  Array.prototype.forEach.call(o.querySelectorAll('[data-tq-bo]'), function (b) {
    b.onclick = function () {
      var v = ds[Number(b.getAttribute('data-tq-bo'))], gc = v.loai === 'zoom' ? 'Không có Zoom' : 'Không có BTVN';
      if (!confirm('Tắt nhắc ' + v.lop + ' ngày ' + tqNgay_(v.ngay) + ' (' + gc + ')?')) return;
      b.disabled = true;
      call('gvNhacBo', [tqTk_(), v.khoa, gc]).then(function () {
        if (GVS.nhac) GVS.nhac.r.viec = GVS.nhac.r.viec.filter(function (x) { return x.khoa !== v.khoa; });
        var y = window.scrollY; tqVeNhac_(); window.scrollTo(0, y); toast('Đã ghi: ' + gc);
      }).catch(function (e) { b.disabled = false; toast('⚠️ ' + ((e && e.message) || e)); });
    };
  });
}

/* ===== Hồ sơ học sinh ===== */
function tqMoHoSo_(ma, ten) {
  var o = document.createElement('div'); o.className = 'gv-bk'; o.id = 'tqHoSo';
  o.innerHTML = '<div class="gv-sh"><div class="gv-sh-top"><h3>' + esc(ten || 'Hồ sơ') + '</h3><button class="gv-x" aria-label="Đóng">✕</button></div><div class="tq-hs-nd"></div></div>';
  document.body.appendChild(o);
  var dong = function () { if (o.parentNode) o.parentNode.removeChild(o); };
  o.onclick = function (ev) { if (ev.target === o) dong(); };
  o.querySelector('.gv-x').onclick = dong;
  tqVeHoSo_(o.querySelector('.tq-hs-nd'), ma);
}
var TQ_DD = { x: ['✓', 'tot', 'Có mặt'], xm: ['M', 'vua', 'Đi muộn'], p: ['P', 'vua', 'Vắng có phép'], v: ['✕', 'do', 'Vắng'] };
function tqVo_(v) {
  v = String(v || '');
  if (!v) return ['–', '', 'Chưa có'];
  if (/sạch|đẹp/i.test(v)) return ['🌟', 'tot', v];
  if (/muộn/i.test(v)) return ['M', 'vua', v];
  if (/đầy đủ/i.test(v)) return ['✓', 'tot', v];
  if (/thiếu|chưa|không/i.test(v)) return ['✕', 'do', v];
  return ['•', '', v];
}
function tqVeHoSo_(el, ma) {
  el.innerHTML = '<div class="spin" style="min-height:24vh">Đang tải hồ sơ…</div>';
  call('gvHoSoHs', [tqTk_(), ma]).then(function (r) {
    var e = r.exp, h = '';
    h += '<div class="tq-hs-dau"><div><b>' + tqSo_(e.tong) + '</b><span>Tổng EXP</span></div><div><b>' + e.cap + '</b><span>Cấp</span></div><div><b>🔥 ' + e.chuoi + '</b><span>Ngày liên tiếp</span></div><div><b>+' + tqSo_(e.thang) + '</b><span>EXP tháng</span></div></div>';
    h += '<div class="tq-hs-phu">' + esc(r.lops.join(' · ')) + ' · ' + (r.vaoCuoi ? 'Vào app gần nhất <b>' + tqNgay_(r.vaoCuoi) + '</b>' : '<b>Chưa vào app</b>') + '</div>';
    h += '<div class="tq-hs-phu">EXP: học tập ' + tqSo_(e.hocTap) + ' · luyện đề ' + tqSo_(e.luyen) + ' · điểm lớp ' + tqSo_(e.diemLop) + (e.taTu ? ' · Tà tu ' + tqSo_(e.taTu) : '') + '</div>';
    if (r.canhBao.length) h += '<div class="tq-ly tq-cb">' + r.canhBao.map(function (c) { return '<span>⚠️ ' + esc(c) + '</span>'; }).join('') + '</div>';
    h += '<div class="seg tq-hs-tab"><button class="on" data-t="hoc">📚 Học tập</button><button data-t="luyen">📝 Luyện đề</button><button data-t="td">⚔️ Thách đấu</button>' + (r.taTu ? '<button data-t="tt">🩸 Tà tu</button>' : '') + '</div>';
    /* học tập */
    var hoc = '';
    if (!r.hoc.length) hoc += '<div class="card muted small">Tháng này chưa có dữ liệu từ Sheet lớp.</div>';
    r.hoc.forEach(function (x) {
      var t = x.tt || {}, vo = t.vo || {};
      hoc += '<div class="card tq-hoc"><div class="tq-hoc-dau"><b>' + esc(x.lop) + '</b><span>' + (t.exp ? '+' + t.exp.tong + ' EXP học tập' : '') + '</span></div>';
      hoc += '<div class="tq-hang"><span class="tq-nhan">Điểm danh</span><div class="tq-o">' + (x.dd.length ? x.dd.map(function (d) { var k = TQ_DD[String(d.v || '').toLowerCase()] || ['•', '', String(d.v || '')]; return '<i class="' + k[1] + '" title="Buổi ' + d.n + ' (' + esc(d.ngay || '') + '): ' + esc(k[2]) + '">' + k[0] + '<small>' + esc(d.ngay || d.n) + '</small></i>'; }).join('') : '<em>–</em>') + '</div></div>';
      hoc += '<div class="tq-hang"><span class="tq-nhan">Vở ghi</span><div class="tq-o">' + (x.vo.length ? x.vo.map(function (d) { var k = tqVo_(d.v); return '<i class="' + k[1] + '" title="Buổi ' + d.n + ': ' + esc(k[2]) + '">' + k[0] + '<small>' + esc(d.ngay || d.n) + '</small></i>'; }).join('') : '<em>–</em>') + '</div></div>';
      hoc += '<div class="tq-hang"><span class="tq-nhan">BTVN</span><div class="tq-o">' + (x.btvn.length ? x.btvn.map(function (b) { var p = Number(b.pt); var c = !isFinite(p) ? '' : p >= 80 ? 'tot' : p >= 50 ? 'vua' : 'do'; return '<i class="' + c + ' rong" title="' + esc(b.nx || ('Bài ' + b.n)) + '">' + (isFinite(p) ? p + '%' : esc(String(b.pt))) + '<small>bài ' + esc(b.n) + '</small></i>'; }).join('') : '<em>–</em>') + '</div></div>';
      var kt = x.kt15.map(function (k) { return { t: '15p', k: k }; }).concat(x.kt50.map(function (k) { return { t: '50p', k: k }; }));
      if (kt.length) hoc += '<div class="tq-hang"><span class="tq-nhan">Kiểm tra</span><div class="tq-o">' + kt.map(function (z) { return '<i class="rong" title="' + esc(z.k.nx || '') + '">' + tqDiem_(z.k.d) + '<small>' + z.t + '</small></i>'; }).join('') + '</div></div>';
      hoc += '<div class="tq-tom">Có mặt ' + (t.coMat || 0) + '/' + (t.soBuoi || 0) + (t.vang ? ' · vắng ' + t.vang : '') + (t.muon ? ' · muộn ' + t.muon : '') + ' · Vở đủ ' + ((vo.dayDu || 0) + (vo.sachDep || 0)) + (vo.thieu ? ', thiếu ' + vo.thieu : '') + (vo.chuaNop ? ', chưa nộp ' + vo.chuaNop : '') + (t.btvnTB != null ? ' · BTVN TB ' + t.btvnTB + '%' : '') + '</div>';
      if (t.tdTongKet) hoc += '<div class="tq-tom muted">' + esc(t.tdTongKet) + '</div>';
      hoc += '</div>';
    });
    if (NV_MO && r.nop.length) hoc += '<div class="card"><b>📸 Nộp bằng ảnh</b>' + r.nop.map(function (n) {
      var tt = { dat: ['✅ Đạt', 'tot'], cho: ['⏳ Chờ cô xem', 'vua'], chuaDat: ['↻ Chưa đạt', 'do'], khongDat: ['✕ Không đạt', 'do'] }[n.tt] || [n.tt, ''];
      return '<div class="tq-dong2"><span>' + (n.loai === 'vo' ? 'Vở ghi' : 'BTVN') + ' buổi ' + tqNgay_(n.ngay) + '<small> · nộp ' + tqGio_(n.luc) + '</small></span><b class="' + tt[1] + '">' + tt[0] + (n.tiLe ? ' ' + n.tiLe + '%' : '') + '</b></div>';
    }).join('') + '</div>';
    /* luyện đề */
    var l = r.luyen, lu = '<div class="tq-so nho"><div><b>' + l.tong + '</b><span>lượt (tất cả)</span></div><div><b>' + l.tuan + '</b><span>lượt tuần này</span></div><div><b class="' + (l.roi7 >= 3 ? 'do' : '') + '">' + l.roi7 + '</b><span>rời bài 7 ngày</span></div></div>';
    lu += l.ds.length ? '<div class="card">' + l.ds.map(function (x) {
      var pt = x.soCau ? Math.round(x.soDung / x.soCau * 100) : 0;
      return '<div class="tq-dong2"><span>' + esc(x.de || 'Đề luyện') + '<small> · ' + tqGio_(x.luc) + (x.giay ? ' · ' + Math.round(x.giay / 60) + ' phút' : '') + (x.roi ? ' · <em class="do">rời bài ' + x.roi + '</em>' : '') + '</small></span><b class="' + (pt >= 80 ? 'tot' : pt >= 50 ? 'vua' : 'do') + '">' + String(Math.round(x.soDung * 100) / 100).replace('.', ',') + '/' + x.soCau + '<small> +' + x.exp + '</small></b></div>';
    }).join('') + '</div>' : '<div class="card muted small">Em chưa luyện đề lần nào.</div>';
    /* thách đấu */
    var td = r.thachDau, tdh = '<div class="tq-so nho"><div><b class="tot">' + td.tong.thang + '</b><span>thắng</span></div><div><b class="do">' + td.tong.thua + '</b><span>thua</span></div><div><b>' + td.tong.hoa + '</b><span>hoà</span></div></div>';
    tdh += td.ds.length ? '<div class="card">' + td.ds.map(function (x) {
      var k = { thang: ['Thắng', 'tot'], thua: ['Thua', 'do'], hoa: ['Hoà', ''] }[x.kq] || [x.tt === 'cho' ? 'Chờ nhận lời' : x.tt === 'tuChoi' ? 'Từ chối' : 'Chưa xong', 'muted'];
      return '<div class="tq-dong2"><span>' + (x.laTu ? 'Thách ' : 'Được thách bởi ') + esc(tqTenNgan_(x.ban)) + '<small> · ' + tqGio_(x.luc) + '</small></span><b class="' + k[1] + '">' + k[0] + (x.kq ? ' <small>' + String(x.toi).replace('.', ',') + ' – ' + String(x.ban2).replace('.', ',') + '</small>' : '') + '</b></div>';
    }).join('') + '</div>' : '<div class="card muted small">Em chưa có trận thách đấu nào.</div>';
    /* tà tu */
    var tth = '';
    if (r.taTu) {
      var t2 = r.taTu;
      if (t2.dang && t2.tuan) {
        tth += '<div class="card"><b>🩸 Đang Tà tu</b> · ngày thứ ' + t2.ngay + ' · cấp ' + t2.cap + '<div class="tq-mon">' + (t2.tuan.monCo || []).map(function (m) {
          var d = (t2.tuan.dem || {})[m] || 0, c = t2.tuan.canMon || 1, p = Math.min(100, Math.round(d / c * 100));
          return '<div class="tq-dong"><span>' + esc(m) + '</span><b>' + d + '/' + c + ' câu</b></div><div class="tq-thanh ' + (p >= 100 ? 'xanh' : 'do') + '"><i style="width:' + p + '%"></i></div>';
        }).join('') + '</div>' + (t2.kiep ? '<div class="tq-tom">Thiên kiếp lần ' + t2.kiep.n + ': ' + tqNgay_(t2.kiep.ngay) + (t2.kiep.con >= 0 ? ' (còn ' + t2.kiep.con + ' ngày)' : '') + '</div>' : '') + '</div>';
      } else tth += '<div class="card">Không còn Tà tu.' + (t2.cuoi ? ' Lần cuối dừng ' + tqNgay_(t2.cuoi.ngay) + ': ' + esc(t2.cuoi.ly || '') : '') + '</div>';
      tth += '<p class="foot">Đã Tà tu ' + t2.soLan + ' lần.</p>';
    }
    h += '<div data-p="hoc">' + hoc + '</div><div data-p="luyen" class="hide">' + lu + '</div><div data-p="td" class="hide">' + tdh + '</div>' + (r.taTu ? '<div data-p="tt" class="hide">' + tth + '</div>' : '');
    el.innerHTML = h;
    Array.prototype.forEach.call(el.querySelectorAll('.tq-hs-tab [data-t]'), function (b) {
      b.onclick = function () {
        Array.prototype.forEach.call(el.querySelectorAll('.tq-hs-tab [data-t]'), function (x) { x.classList.toggle('on', x === b); });
        Array.prototype.forEach.call(el.querySelectorAll('[data-p]'), function (p) { p.classList.toggle('hide', p.dataset.p !== b.dataset.t); });
      };
    });
  }).catch(function (e) { el.innerHTML = '<div class="warn">' + esc(e.message || e) + '</div>'; });
}

/* Tab 📋 Hồ sơ trong bảng cộng điểm 1 em (màn Lớp) */
function tqGanTabBang_(dsMa) {
  var o = $('gvBang'); if (!o || !dsMa || dsMa.length !== 1 || dsMa[0] === '*LOP*') return;
  var seg = o.querySelector('.gv-sh-tab'); if (!seg || seg.querySelector('[data-tqhs]')) return;
  var b = document.createElement('button'); b.dataset.tqhs = '1'; b.textContent = '📋 Hồ sơ';
  seg.insertBefore(b, seg.children[1] || null);
  var nd = document.createElement('div'); nd.id = 'gvTbHs'; nd.className = 'hide tq-hs-nd';
  seg.insertAdjacentElement('afterend', nd);
  var nap = false;
  b.onclick = function () {
    Array.prototype.forEach.call(seg.children, function (x) { x.classList.toggle('on', x === b); });
    ['gvTbDiem', 'gvTbTen'].forEach(function (id) { var x = o.querySelector('#' + id); if (x) x.classList.add('hide'); });
    nd.classList.remove('hide');
    if (!nap) { nap = true; tqVeHoSo_(nd, dsMa[0]); }
  };
  Array.prototype.forEach.call(seg.querySelectorAll('[data-tb]'), function (x) {
    x.addEventListener('click', function () { b.classList.remove('on'); nd.classList.add('hide'); });
  });
}

if (GVTQ_BAT) {
  if (typeof gvVeNav_ === 'function') { var tqGocNav = gvVeNav_; gvVeNav_ = function () { var r = tqGocNav.apply(this, arguments); tqNav_(); return r; }; }
  if (typeof gvVao_ === 'function') {
    var tqGocVao = gvVao_;
    gvVao_ = function (tab) {
      var r = tqGocVao.apply(this, arguments);
      var b = document.querySelector('#nav [data-gv="tq"]'); if (b) b.classList.toggle('on', tab === 'tq');
      if (tab === 'tq') tqVe_();
      return r;
    };
  }
  if (typeof gvMoBang_ === 'function') { var tqGocBang = gvMoBang_; gvMoBang_ = function (dsMa) { var r = tqGocBang.apply(this, arguments); tqGanTabBang_(dsMa); return r; }; }
}
