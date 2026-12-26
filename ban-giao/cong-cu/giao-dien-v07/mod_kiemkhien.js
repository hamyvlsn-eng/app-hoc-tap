/* ---------- Kiếm & Khiên (tiền tố kk-): khu ở tab Luyện đề, ngay dưới Thách đấu; chọn bạn để tấn công ở tab Lớp ----------
   Máy chủ: ModKiemKhien.gs (modKkChon, modKkTanCong, modKkDsBan, modKkDaXem, d.mod.KiemKhien). */
var KKX = { dangBao: false };
/* chưa mở cho học sinh: chỉ hiện ở bản beta (và tệp thử trên máy) */
var KK_MO = false;   /* 27/12/2026: cất Kiếm & Khiên (lấy EXP của bạn dễ bị lạm dụng); phần cướp vàng sẽ ghép vào trò Rương vàng */
function kkDuLieu_() { return KK_MO && S.data && S.data.mod && S.data.mod.KiemKhien && !S.data.mod.KiemKhien.loi ? S.data.mod.KiemKhien : null; }
function kkNgay_(s) { return String(s || '').slice(11, 16) + ' ' + String(s || '').slice(8, 10) + '/' + String(s || '').slice(5, 7); }

function kkVe_() {
  var m = kkDuLieu_(), app = $('app');
  if (!app || !m) return;
  var cu = $('kkKhung'); if (cu) cu.remove();
  var k = document.createElement('div'); k.id = 'kkKhung';
  var giua = '';
  if (m.moChon) {
    giua = '<div class="kk-tieu">🎉 Em đã làm đủ ' + m.can + ' đề hôm nay! Chọn 1 vật phẩm:</div><div class="kk-chon">' +
      '<button class="kk-vat" data-kk="kiem"><span class="kk-ic">🗡️</span><b>Kiếm</b><span class="small muted">Tấn công 1 bạn cùng lớp: bạn −' + m.exp + ' EXP, em +' + m.exp + '</span></button>' +
      '<button class="kk-vat" data-kk="khien"><span class="kk-ic">🛡️</span><b>Khiên</b><span class="small muted">Chặn 1 lần bị tấn công trong hôm nay</span></button></div>';
  } else if (m.kiem) {
    giua = '<div class="kk-dang"><span class="kk-ic">🗡️</span><div class="sp"><b>Em đang có ' + (m.soKiem > 1 ? m.soKiem + ' ' : '') + 'Kiếm</b><div class="small muted">Dùng trước hết hôm nay nhé</div></div><button class="btn kk-nut" data-kk="tc">Tấn công ›</button></div>';
  } else if (m.khien) {
    giua = '<div class="kk-dang"><span class="kk-ic">🛡️</span><div class="sp"><b>Khiên đang bật</b><div class="small muted">Chặn được 1 lần bị tấn công, tới hết hôm nay</div></div></div>';
  } else if (m.vat) {
    giua = '<div class="kk-dang"><span class="kk-ic">' + (m.vat === 'kiem' ? '🗡️' : '🛡️') + '</span><div class="sp"><b>' + (m.vat === 'kiem' ? 'Em đã dùng Kiếm hôm nay' : 'Khiên đã đỡ 1 đòn hôm nay') + '</b><div class="small muted">Mai làm đủ ' + m.can + ' đề để nhận tiếp nhé</div></div></div>';
  } else {
    var pt = Math.min(100, Math.round(100 * m.soDe / Math.max(1, m.can)));
    giua = '<div class="kk-khoa"><div class="small">🔒 Làm đủ <b>' + m.can + ' đề</b> hôm nay để nhận <b>🗡️ Kiếm</b> hoặc <b>🛡️ Khiên</b> · đã làm ' + Math.min(m.soDe, m.can) + '/' + m.can + '</div><div class="kk-thanh"><i style="width:' + pt + '%"></i></div></div>';
  }
  var ls = (m.lichSu || []).map(function (x) {
    var t = x.bi ? (x.kq === 'chan' ? '🛡️ Khiên chặn đòn của <b>' + esc(x.ten) + '</b>' : '🗡️ <b>' + esc(x.ten) + '</b> tấn công em <span class="kk-tru">−' + x.exp + '</span>')
      : (x.kq === 'chan' ? '🛡️ <b>' + esc(x.ten) + '</b> đỡ được đòn của em' : '🗡️ Em tấn công <b>' + esc(x.ten) + '</b> <span class="kk-cong">+' + x.exp + '</span>');
    return '<div class="kk-ls small"><span>' + t + '</span><span class="muted">' + esc(kkNgay_(x.luc)) + '</span></div>';
  }).join('');
  k.innerHTML = '<div class="sec-h"><h3>🗡️ Kiếm &amp; Khiên 🛡️</h3></div><div class="card kk-card">' + giua + (ls ? '<div class="kk-lsk">' + ls + '</div>' : '') + '</div>';
  var neo = $('tdKhung') || $('slot-luyen-top');
  if (neo && neo.parentNode) neo.parentNode.insertBefore(k, neo.nextSibling); else app.insertBefore(k, app.firstChild);
  Array.prototype.forEach.call(k.querySelectorAll('[data-kk]'), function (b) {
    b.onclick = function () {
      var v = b.dataset.kk;
      if (v === 'tc') { kkChonBan_(); return; }
      if (!confirm(v === 'kiem' ? 'Nhận 🗡️ Kiếm hôm nay?\n\nNhận Kiếm thì hôm nay em không có Khiên tự vệ.' : 'Nhận 🛡️ Khiên hôm nay?\n\nNhận Khiên thì hôm nay em không tấn công được bạn.')) return;
      b.disabled = true;
      call('modKkChon', [S.token, v]).then(function () { toast(v === 'kiem' ? '🗡️ Đã nhận Kiếm!' : '🛡️ Khiên đã bật!'); taiDuLieu(true); })
        .catch(function (e) { b.disabled = false; toast('⚠️ ' + ((e && e.message) || e)); });
    };
  });
}

/* emoji động (Noto Animated Emoji, Google); không tải được thì dùng emoji thường có CSS lắc */
function kkEmo_(ma, chu, cls) {
  return '<span class="kk-emo ' + (cls || '') + '"><img src="https:/' + '/fonts.gstatic.com/s/e/notoemoji/latest/' + ma + '/512.webp" alt="' + chu + '" onerror="this.parentNode.innerHTML=\'<span class=kk-emo-chu>' + chu + '</span>\'"></span>';
}

/* nút Tấn công ở Luyện đề → sang tab Lớp, bật chế độ chọn bạn */
function kkChonBan_() { KKX.cheDo = true; S.tab = 'lop'; S.de = null; ve(); }

/* tab Lớp: chế độ chọn bạn để tấn công */
function kkLopTrangTri_() {
  var m = kkDuLieu_(), g = $('dl-luoi'), app = $('app');
  var cu = $('kkLopBang'); if (cu) cu.remove();
  if (!g || !app || app.dataset.v !== 'lop') return;
  if (!m || !m.kiem) { KKX.cheDo = false; g.classList.remove('kk-che'); return; }
  try { kkTaiAm_(); } catch (e) { }
  var b = document.createElement('div'); b.id = 'kkLopBang';
  b.className = 'kk-lopbang' + (KKX.cheDo ? ' bat' : '');
  b.innerHTML = KKX.cheDo
    ? '<span class="kk-ic">🗡️</span><div class="sp"><b>Bấm vào bạn em muốn tấn công</b><div class="small">Trúng: bạn −' + m.exp + ' EXP, em +' + m.exp + '</div></div><button type="button" class="btn ghost kk-nut" data-kkl="tat">✕ Thôi</button>'
    : '<span class="kk-ic">🗡️</span><div class="sp"><b>Em đang có ' + (m.soKiem > 1 ? m.soKiem + ' ' : '') + 'Kiếm</b><div class="small muted">Dùng trước hết hôm nay nhé</div></div><button type="button" class="btn kk-nut" data-kkl="bat">Chọn bạn ›</button>';
  g.parentNode.insertBefore(b, g);
  b.querySelector('[data-kkl]').onclick = function () { KKX.cheDo = this.dataset.kkl === 'bat'; kkLopTrangTri_(); };
  g.classList.toggle('kk-che', !!KKX.cheDo);
  var daBi = {}; (m.daBi || []).forEach(function (x) { daBi[x] = 1; });
  Array.prototype.forEach.call(g.querySelectorAll('.dl-o[data-ma]'), function (o) { o.classList.toggle('kk-dabi', !!(KKX.cheDo && daBi[o.dataset.ma])); });
  if (!g.kkGan) {
    g.kkGan = true;
    g.addEventListener('click', function (e) {
      if (!KKX.cheDo || !g.classList.contains('kk-che')) return;
      var t = e.target;
      while (t && t !== g && !(t.dataset && t.dataset.ma)) t = t.parentNode;
      e.stopPropagation(); e.preventDefault();
      if (!t || t === g) return;
      if (S.data && t.dataset.ma === S.data.hs.ma) { toast('Em không thể tự tấn công mình 😅'); return; }
      if (t.classList.contains('kk-dabi')) { toast('🩹 Bạn này hôm nay đã bị tấn công rồi, em chọn bạn khác nhé!'); return; }
      var ten = (t.querySelector('.dl-ten') || {}).textContent || '';
      kkHoiTanCong_(t.dataset.ma, ten);
    }, true);
  }
}

var KK_SO = [['1f62d', '😭'], ['1f61f', '😟'], ['1f616', '😖'], ['1f97a', '🥺'], ['1f628', '😨'], ['1f631', '😱'], ['1f630', '😰'], ['1fae3', '🫣'], ['1f640', '🙀'], ['1f623', '😣']];
/* mỗi lượt tấn công 1 mặt sợ hãi, lượt sau đổi sang mặt kế tiếp */
function kkSoHai_() {
  var i = 0;
  try { i = (Number(localStorage.getItem('kk_mat')) || 0) % KK_SO.length; localStorage.setItem('kk_mat', String(i + 1)); } catch (e) { i = Math.floor(Math.random() * KK_SO.length); }
  return KK_SO[i];
}
/* kiếm dài vẽ bằng SVG (emoji 🗡️ là dao găm ngắn) */
var KK_KIEM = '<svg class="kk-kiemdai" viewBox="0 0 40 160" aria-hidden="true"><defs><linearGradient id="kkLuoi" x1="0" x2="1"><stop offset="0" stop-color="#eef3f8"/><stop offset=".5" stop-color="#b8c4d2"/><stop offset="1" stop-color="#8795a8"/></linearGradient></defs>' +
  '<path d="M20 2 L27 16 L27 112 L13 112 L13 16 Z" fill="url(#kkLuoi)" stroke="#5c6b7e" stroke-width="1.5"/><line x1="20" y1="10" x2="20" y2="110" stroke="#7d8a9b" stroke-width="1.2"/>' +
  '<rect x="3" y="111" width="34" height="8" rx="4" fill="#d4a017" stroke="#8a6400" stroke-width="1.5"/><rect x="16" y="119" width="8" height="28" rx="3" fill="#7b4a26" stroke="#4d2c12" stroke-width="1.5"/>' +
  '<circle cx="20" cy="152" r="6" fill="#d4a017" stroke="#8a6400" stroke-width="1.5"/></svg>';
/* tiếng kiếm (tệp anh/kiem.mp3, Pixabay "sword slice", cắt 0,7 giây): phát 2 lần (cách 0,75 giây), theo nút tắt tiếng chung */
var KK_AM = { buf: null, dang: false, khien: null, dangK: false };
function kkTaiTep_(url, xong) {
  if (typeof fxAc !== 'function' || !window.fetch) return;
  var a = fxAc(); if (!a) return;
  fetch(url).then(function (r) { return r.arrayBuffer(); }).then(function (ab) {
    return new Promise(function (ok, loi) { a.decodeAudioData(ab, ok, loi); });
  }).then(function (b) { xong(b); }).catch(function () { xong(null); });
}
function kkTaiAm_() {
  if (!KK_AM.buf && !KK_AM.dang) { KK_AM.dang = true; kkTaiTep_('/anh/kiem.mp3', function (b) { KK_AM.buf = b; KK_AM.dang = false; }); }
  if (!KK_AM.khien && !KK_AM.dangK) { KK_AM.dangK = true; kkTaiTep_('/anh/khien.mp3', function (b) { KK_AM.khien = b; KK_AM.dangK = false; }); }
}
/* tiếng kiếm chém vào khiên (tệp anh/khien.mp3, Pixabay): khi đòn bị Khiên chặn – cả bên tấn công lẫn bên có Khiên */
function kkAmKhien_() {
  if (typeof FX === 'undefined' || !FX.on || typeof fxAc !== 'function') return;
  var a = fxAc(); if (!a) return;
  var phat = function () { if (!KK_AM.khien) return; var s = a.createBufferSource(); s.buffer = KK_AM.khien; s.connect(a.destination); s.start(a.currentTime + 0.02); };
  if (KK_AM.khien) phat(); else { KK_AM.dangK = true; kkTaiTep_('/anh/khien.mp3', function (b) { KK_AM.khien = b; KK_AM.dangK = false; phat(); }); }
}
function kkAmKiem_() {
  if (typeof FX === 'undefined' || !FX.on || typeof fxAc !== 'function') return;
  var a = fxAc(); if (!a || !KK_AM.buf) return;
  var t = a.currentTime + 0.02;
  [0, 0.75].forEach(function (d, k) {
    var s = a.createBufferSource(), g = a.createGain();
    s.buffer = KK_AM.buf; s.playbackRate.value = [1, 0.95][k];
    g.gain.value = k ? 1 : 0.85;
    s.connect(g); g.connect(a.destination); s.start(t + d);
  });
}
function kkHoiTanCong_(ma, ten) {
  var m = kkDuLieu_() || { exp: 20 }, sq = kkSoHai_();
  try { kkTaiAm_(); } catch (e) { }
  hienOver('<div class="card kk-hop"><span class="kk-trungkhung" id="kkMat">' + kkEmo_(sq[0], sq[1], 'run') + '</span><div id="kkNoi">' +
    '<h3>Tấn công ' + esc(ten) + '?</h3><div class="small muted">Trúng: bạn −' + m.exp + ' EXP, em +' + m.exp + '. Nếu bạn có 🛡️ Khiên thì đòn bị chặn và Kiếm vẫn mất.</div>' +
    '<div class="kk-2nut"><button type="button" class="btn ghost" id="kkThoi">Thôi</button><button type="button" class="btn kk-danh" id="kkDanh">🗡️ Tấn công</button></div></div>' +
    '<button type="button" data-dong="x" id="kkDong" hidden></button></div>', function () { });
  var dong = function () { var x = $('kkDong'); if (x) x.click(); };
  $('kkThoi').onclick = dong;
  $('kkDanh').onclick = function () {
    var mat = $('kkMat'), noi = $('kkNoi'), bd = Date.now();
    try { kkAmKiem_(); } catch (e) { }
    mat.insertAdjacentHTML('beforeend', '<span class="kk-kiembay">' + KK_KIEM + '</span>');
    noi.innerHTML = '<h3>Đang tấn công ' + esc(ten) + '…</h3>';
    call('modKkTanCong', [S.token, ma]).then(function (r) {
      setTimeout(function () {
        KKX.cheDo = false;
        var k = mat.querySelector('.kk-kiembay'); if (k) k.remove();
        var e0 = mat.querySelector('.kk-emo');
        if (r.kq === 'chan') {
          if (e0) { e0.classList.remove('run'); var im = e0.querySelector('img'); if (im) im.src = im.src.replace('/512.webp', '/emoji.svg'); }
          mat.insertAdjacentHTML('beforeend', '<span class="kk-khienbat">🛡️</span>');
          try { kkAmKhien_(); } catch (e) { }
        } else mat.innerHTML = kkEmo_('1f635', '😵', 'trung');
        noi.innerHTML = '<h3>' + (r.kq === 'chan' ? esc(r.ten) + ' đã đỡ được!' : 'Trúng đòn!') + '</h3><p>' +
          (r.kq === 'chan' ? 'Bạn ấy có Khiên nên đòn bị chặn. Mai thử lại nhé!' : esc(r.ten) + ' −' + r.exp + ' EXP · em <b class="kk-cong">+' + r.exp + ' EXP</b>') +
          '</p><button type="button" class="btn" id="kkOk">OK</button>';
        $('kkOk').onclick = function () { dong(); taiDuLieu(true); };
      }, Math.max(0, 1700 - (Date.now() - bd)));
    }).catch(function (e) { dong(); toast('⚠️ ' + ((e && e.message) || e)); });
  };
}
if (typeof dlVeLuoi_ === 'function') {
  var kkGocLuoi_ = dlVeLuoi_;
  dlVeLuoi_ = function () { kkGocLuoi_.apply(this, arguments); kkLopTrangTri_(); };
}

function kkBaoBi_() {
  var m = kkDuLieu_();
  if (!m || !m.biMoi || !m.biMoi.length || KKX.dangBao) return;
  KKX.dangBao = true;
  var tru = m.biMoi.reduce(function (s, x) { return s + (x.kq === 'chan' ? 0 : x.exp); }, 0);
  var coChan = m.biMoi.some(function (x) { return x.kq === 'chan'; });
  hienOver('<div class="card kk-hop" id="kkBiMo"><div class="kk-to">' + (coChan ? '🛡️' : '⚔️') + '</div><h3>Em vừa bị tấn công!</h3>' + m.biMoi.map(function (x) {
    return '<p class="kk-ls"><span>' + (x.kq === 'chan' ? '🛡️ Khiên chặn đòn của <b>' + esc(x.ten) + '</b>' : '🗡️ <b>' + esc(x.ten) + '</b> tấn công em <span class="kk-tru">−' + x.exp + ' EXP</span>') + '</span><span class="muted small">' + esc(kkNgay_(x.luc)) + '</span></p>';
  }).join('') + (tru ? '<p class="small muted">Làm đủ ' + m.can + ' đề mỗi ngày để nhận Khiên tự vệ hoặc Kiếm phản công!</p>' : '') +
    '<button type="button" class="btn" data-dong="ok">Đã hiểu</button></div>', function () {
    KKX.dangBao = false; m.biMoi = []; call('modKkDaXem', [S.token]).catch(function () { });
  });
  if (!coChan) return;
  try { kkTaiAm_(); } catch (e) { }
  /* bảng có thể đang xếp hàng sau bảng khác: đợi bảng hiện ra mới phát tiếng khiên;
     trình duyệt chưa cho phát tiếng (em chưa chạm vào trang) thì phát ở lần chạm đầu tiên */
  var lan = 0, cho = setInterval(function () {
    if (++lan > 600) { clearInterval(cho); return; }
    if (!$('kkBiMo')) return;
    clearInterval(cho);
    var a = typeof fxAc === 'function' ? fxAc() : null;
    if (a && a.state === 'running') { kkAmKhien_(); return; }
    var cham = function () { document.removeEventListener('pointerdown', cham, true); if ($('kkBiMo')) kkAmKhien_(); };
    document.addEventListener('pointerdown', cham, true);
  }, 300);
}

onHook('sau_ve', function (man) {
  if (man === 'luyen' && !S.de) setTimeout(kkVe_, 0);
  if (man === 'lop') setTimeout(kkLopTrangTri_, 0);
  if (!S.de) kkBaoBi_();
});
