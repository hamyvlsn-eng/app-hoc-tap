/* ---------- Leo tháp kiến thức (tiền tố lt): thẻ ở tab Luyện đề. Máy chủ: ModLeoThap.gs ---------- */
var LTX = { d: null, chon: [], ban: false };
function ltPhut_(g) { return Math.floor(g / 60) + ':' + ('0' + (g % 60)).slice(-2); }
function ltDong_() { var k = $('ltMan'); if (k) k.remove(); LTX.lam = null; }
function ltMan_(h) {
  var k = $('ltMan');
  if (!k) { k = document.createElement('div'); k.id = 'ltMan'; document.body.appendChild(k); }
  k.innerHTML = '<div class="lt-trong"><div class="lt-dau"><b>🗼 Leo tháp kiến thức</b><button type="button" class="btn" id="ltThoat">Đóng</button></div>' + h + '</div>';
  k.scrollTop = 0;
  $('ltThoat').onclick = ltDong_;
  if (!k.querySelector('.lt-so')) LTX.lam = null;
  else $('ltThoat').style.display = 'none';   /* đang làm đề: không tự thoát được */
  return k;
}
function ltBang_(ds) {
  if (!ds.length) return '<p class="muted small">Chưa có ai leo tuần này. Em mở hàng nhé!</p>';
  return '<table class="lt-bang"><tr><th>#</th><th>Bạn</th><th>Tầng</th><th>Đúng</th><th>Thời gian</th></tr>' + ds.map(function (x) {
    return '<tr' + (x.toi ? ' class="toi"' : '') + '><td>' + x.hang + '</td><td>' + esc(x.ten) + '<div class="muted small">' + esc(x.lop) + '</div></td><td>' + x.qua + '</td><td>' + x.dung + '</td><td>' + ltPhut_(x.giay) + '</td></tr>';
  }).join('') + '</table>';
}
function ltTrangChu_(d) {
  var l = d.luot, h = '';
  if (d.vua) h += '<div class="card lt-vua"><b>Tầng ' + d.vua.tang + ': đúng ' + d.vua.dung + '/' + d.soCau + '</b><div>' + (d.vua.len ? (d.vua.tang < 4 ? 'Em được leo lên tầng tiếp theo.' : 'Em đã lên đỉnh tháp!') : 'Cần đúng ' + d.dat + ' câu để leo tiếp. Hẹn em tuần sau nhé.') + '</div></div>';
  h += '<p class="small">Cả trung tâm làm chung một bộ câu trong tuần. 4 tầng ứng với lớp 6, 7, 8, 9, mỗi tầng ' + d.soCau + ' câu. Đúng từ ' + d.dat + ' câu thì leo tiếp. Mỗi tuần 1 lượt. Đã vào làm thì phải nộp tầng mới thoát được.</p><p class="small lt-canh">⚠️ Rời phòng thi quá <b>5 phút</b> thì máy tự nộp bài, kể cả khi em chưa làm xong.</p><p class="small">🎁 Qua mỗi tầng +5 EXP. Vàng tăng dần: tầng 1 +5, tầng 2 +10, tầng 3 +15, tầng 4 +20 (đủ 4 tầng được 50 🪙). Không tính vào mức tối đa mỗi ngày.</p>';
  if (l && l.ketQua.length) h += '<div class="card">' + l.ketQua.map(function (t) {
    return '<div><b>Tầng ' + t.tang + ' (lớp ' + (t.tang + 5) + ')</b>: ' + t.dung + '/' + d.soCau + ' <span class="muted small">' + Object.keys(t.mon).map(function (m) { return esc(m) + ' ' + t.mon[m][0] + '/' + t.mon[m][1]; }).join(' · ') + '</span></div>';
  }).join('') + '</div>';
  if (!l || !l.xong) h += '<button type="button" class="btn lt-to" id="ltVao">' + (l ? 'Leo tiếp tầng ' + l.tang : 'Bắt đầu leo') + '</button><p class="muted small">Đồng hồ chạy từ lúc mở tầng. Bảng xếp hạng so tầng, rồi số câu đúng, rồi thời gian.</p>';
  h += '<h3>🏆 Xếp hạng tuần này</h3>' + ltBang_(d.bxh);
  ltMan_(h);
  var b = $('ltVao');
  if (b) b.onclick = function () {
    if (!confirm('⚠️ Rời phòng thi quá 5 phút thì máy tự nộp bài. Đã vào thì không tự thoát được. Em sẵn sàng chưa?')) return;
    b.disabled = true;
    call('modLtVao', [S.token]).then(ltLam_).catch(function (e) { b.disabled = false; toast('⚠️ ' + ((e && e.message) || e)); });
  };
}
function ltLam_(d) {
  var tang = d.luot.tang, khoa = 'lt_' + S.token.split('.')[0] + '_' + d.tuan + '_' + tang, luu = {};
  try { luu = JSON.parse(localStorage.getItem(khoa)) || {}; } catch (e) { }
  LTX.lam = { d: d, goc: Date.now() - (d.daQua || 0) * 1000, bo: !!luu.thay && Date.now() - luu.thay >= LT_ROI_MS, tang: tang, khoa: khoa, chon: luu.chon || [], roi: luu.roi || 0, i: 0, tu: 0, an: false };
  ltTheoDoi_();
  ltGiu_();
  ltCau_();
  ltGio_(LTX.lam);
}
/* đồng hồ đếm xuôi. Rời phòng thi quá 5 phút thì tự nộp (kể cả thoát hẳn rồi mới mở lại); lỗi mạng thì 5 giây sau nộp lại */
var LT_ROI_MS = 5 * 60 * 1000;
function ltGiay_(l) { return Math.max(0, Math.floor((Date.now() - l.goc) / 1000)); }
function ltGio_(l) {
  if (LTX.lam !== l || !$('ltMan')) return;
  var o = $('ltGio');
  if (o) o.textContent = '⏱ ' + ltPhut_(ltGiay_(l));
  if (l.tu && Date.now() - l.tu >= LT_ROI_MS) l.bo = true;
  if (!l.tu && !l.bo) ltNho_();
  if (l.bo && !l.dang && Date.now() >= (l.thuLai || 0)) { toast('⚠️ Em đã rời phòng thi quá 5 phút, máy đang nộp bài cho em.'); ltGui_(); }
  setTimeout(function () { ltGio_(l); }, 500);
}
/* đang làm đề: chặn nút Back, hỏi lại khi tải lại hoặc đóng trang. Lỗi mạng, sập máy thì mở lại vẫn "Leo tiếp" được. */
function ltGiu_() {
  history.pushState({ lt: 1 }, '');
  if (LTX.giu) return;
  LTX.giu = true;
  window.addEventListener('popstate', function () {
    if (!LTX.lam || !$('ltMan')) return;
    history.pushState({ lt: 1 }, '');
    toast('Em đang leo tháp, nộp tầng xong mới thoát được nhé!');
  });
  window.addEventListener('beforeunload', function (e) {
    if (!LTX.lam || !$('ltMan')) return;
    e.preventDefault(); e.returnValue = '';
  });
}
function ltNho_() {
  var l = LTX.lam;
  try { localStorage.setItem(l.khoa, JSON.stringify({ chon: l.chon, roi: l.roi, thay: l.tu || Date.now() })); } catch (e) { }
}
function ltCau_() {
  var l = LTX.lam, d = l.d, i = l.i, c = d.cau[i], n = d.cau.length;
  var k = ltMan_('<p><b>Tầng ' + l.tang + ' · lớp ' + (l.tang + 5) + '</b> · Câu ' + (i + 1) + '/' + n + ' · <b id="ltGio">⏱ ' + ltPhut_(ltGiay_(l)) + '</b></p><div class="lt-so">' + d.cau.map(function (x, j) {
    return '<button type="button" data-so="' + j + '" class="' + (l.chon[j] ? 'da ' : '') + (j === i ? 'nay' : '') + '">' + (j + 1) + '</button>';
  }).join('') + '</div><div class="card lt-cau"><div class="muted small">' + esc(c.mon) + '</div><div>' + deHtml(c.de) + '</div>' +
    c.anh.map(function (a) { return '<img src="' + esc(a) + '" alt="Hình của câu hỏi">'; }).join('') +
    c.luaChon.map(function (o, j) { var chu = 'ABCDEF'[j]; return '<button type="button" class="lt-pa' + (l.chon[i] === chu ? ' chon' : '') + '" data-c="' + chu + '"><b>' + chu + '.</b> ' + deHtml(o) + '</button>'; }).join('') +
    '</div><div class="lt-nut">' + (i ? '<button type="button" class="btn" id="ltTruoc">‹ Câu trước</button>' : '<span></span>') +
    (i < n - 1 ? '<button type="button" class="btn" id="ltSau">Câu sau ›</button>' : '<button type="button" class="btn" id="ltNop">Nộp tầng ' + l.tang + '</button>') + '</div>');
  Array.prototype.forEach.call(k.querySelectorAll('.lt-pa'), function (b) {
    b.onclick = function () { l.chon[i] = b.dataset.c; ltNho_(); ltCau_(); };
  });
  Array.prototype.forEach.call(k.querySelectorAll('[data-so]'), function (b) {
    b.onclick = function () { l.i = Number(b.dataset.so); ltCau_(); };
  });
  if ($('ltTruoc')) $('ltTruoc').onclick = function () { l.i--; ltCau_(); };
  if ($('ltSau')) $('ltSau').onclick = function () { l.i++; ltCau_(); };
  if ($('ltNop')) $('ltNop').onclick = ltNop_;
}
function ltNop_() {
  var l = LTX.lam, d = l.d;
  var thieu = d.cau.filter(function (c, i) { return !l.chon[i]; }).length;
  l.hoi = true;
  var ok = confirm(thieu ? 'Em còn ' + thieu + ' câu chưa chọn. Vẫn nộp?' : 'Em chắc chắn nộp tầng này?');
  l.hoi = false;
  if (ok) ltGui_();
}
function ltGui_() {
  var l = LTX.lam;
  if (!l || l.dang) return;
  var d = l.d;
  l.dang = true;
  if ($('ltNop')) $('ltNop').disabled = true;
  call('modLtNop', [S.token, d.tuan, l.tang, d.cau.map(function (c, i) { return l.chon[i] || ''; }), l.roi]).then(function (r) {
    LTX.lam = null;
    ltTrangChu_(r);
    ltMung_(r);
  }).catch(function (e) {
    l.dang = false; l.thuLai = Date.now() + 5000;
    if ($('ltNop')) $('ltNop').disabled = false;
    toast('⚠️ ' + ((e && e.message) || e));
    if ($('ltThoat')) $('ltThoat').style.display = '';   /* nộp bị lỗi: cho thoát để vào lại, bài chọn vẫn còn trong máy */
  });
}
/* rời phòng thi: chuyển tab, sang app khác, tắt màn hình → nhắc khi quay lại và đếm cho thầy cô */
function ltTheoDoi_() {
  if (LTX.nghe) return;
  LTX.nghe = true;
  var dang = function () { return LTX.lam && $('ltMan') && !LTX.lam.hoi; };
  var roi = function () {
    if (!dang()) return;
    if (!LTX.lam.tu) LTX.lam.tu = Date.now();
    if (document.hidden) LTX.lam.an = true;
  };
  var ve = function () {
    if (!dang() || document.hidden || !LTX.lam.tu) return;
    var l = LTX.lam, ms = Date.now() - l.tu, an = l.an;
    l.tu = 0; l.an = false;
    if (ms >= LT_ROI_MS) l.bo = true;
    if (ms < 400 || (!an && ms < 2000)) return;
    l.roi++;
    ltNho_();
    ltBaoRoi_(l.roi, Math.round(ms / 1000));
  };
  document.addEventListener('visibilitychange', function () { if (document.hidden) roi(); else ve(); });
  window.addEventListener('blur', function () { setTimeout(function () { if (!document.hasFocus() || document.hidden) roi(); }, 0); });
  window.addEventListener('focus', ve);
  window.addEventListener('pageshow', ve);
}
function ltBaoRoi_(lan, giay) {
  var o = $('roiBai');
  if (o) o.remove();
  o = document.createElement('div'); o.id = 'roiBai'; o.className = 'roibai'; o.style.zIndex = 90;
  o.innerHTML = '<div class="roibai-h"><b>🚪 Em đã rời phòng thi ' + lan + ' lần</b> (vừa rồi ' + giay + ' giây)</div><div>Thầy cô sẽ thấy số lần này trên bảng kết quả. Rời quá 5 phút máy sẽ tự nộp bài.</div><button class="btn" type="button">Em làm tiếp</button>';
  document.body.appendChild(o);
  o.querySelector('button').onclick = function () { o.remove(); };
}
/* chúc mừng / chưa qua. Ảnh: leothap-qua (qua 1 tầng), leothap-dinh (đỉnh tháp), leothap-truot. Ảnh lỗi thì hiện emoji. */
function ltAnh_(ten, emoji) {
  return '<img src="https:/' + '/my.vatlysieunham.edu.vn/anh/leothap-' + ten + '.png" alt="" data-emoji="' + emoji + '">';
}
function ltAnhLoi_(o) {
  Array.prototype.forEach.call(o.querySelectorAll('img[data-emoji]'), function (a) {
    a.onerror = function () { var s = document.createElement('span'); s.textContent = a.dataset.emoji; if (a.parentNode) a.parentNode.replaceChild(s, a); };
  });
}
/* bục kiểu trao giải: 5 bậc 0 → 4, mèo nhảy từ bậc tang-1 lên bậc tang */
function ltBuc_(tang) {
  var bac = '';
  for (var i = 0; i <= 4; i++) bac += '<div class="lt-bac b' + i + (i <= tang ? ' da' : '') + (i === tang ? ' toi' : '') + '"><b>' + i + '</b></div>';
  return '<div class="lt-buc">' + bac + '<div class="lt-leo" style="left:' + ((tang - 1) * 20) + '%;bottom:' + ltCao_(tang - 1) + 'px">' + ltAnh_('qua', '🐱') + '</div></div>';
}
function ltCao_(i) { return 18 + i * 24; }
function ltTreo_(o, tang, xong) {
  var m = o.querySelector('.lt-leo');
  if (!m) return;
  var tu = { left: ((tang - 1) * 20) + '%', bottom: ltCao_(tang - 1) + 'px' }, den = { left: (tang * 20) + '%', bottom: ltCao_(tang) + 'px' };
  var dat = function () { m.style.left = den.left; m.style.bottom = den.bottom; if (xong) xong(); };
  if (!m.animate || (window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches)) { dat(); return; }
  var giua = { left: (tang * 20 - 10) + '%', bottom: (ltCao_(tang) + 34) + 'px' };
  setTimeout(function () {
    m.animate([tu, giua, den], { duration: 1500, easing: 'ease-in-out', fill: 'forwards' }).onfinish = dat;
  }, 600);
}
function ltMung_(r) {
  if (!r.vua) return;
  var qua = r.vua.len, tang = r.vua.tang, dinh = qua && tang >= 4, o = document.createElement('div');
  o.id = 'ltMung'; o.className = qua ? 'qua' : 'truot';
  var giay = '';
  if (qua) for (var i = 0; i < 24; i++) giay += '<i style="left:' + (i * 4.2) + '%;animation-delay:' + ((i % 8) * 0.18) + 's;background:' + ['#f59e0b', '#2563eb', '#ec4899', '#10b981'][i % 4] + '"></i>';
  o.innerHTML = giay + '<div class="lt-hop">' + (qua ? ltBuc_(tang) : '<div class="lt-vat">' + ltAnh_('truot', '😿') + '</div>') + '<h3>' +
    (dinh ? 'Tuyệt đỉnh! Em đã chinh phục cả 4 tầng!' : qua ? 'Chúc mừng em đã vượt qua tầng ' + tang + '!' : 'Ôi buồn quá, em chưa qua tầng này rồi 🥺') + '</h3><p>Đúng ' + r.vua.dung + '/' + r.soCau + ' câu' + (r.vua.exp ? ' · <b>+' + r.vua.exp + ' EXP</b>' : '') + (r.vua.vang ? ' · <b>🪙 +' + r.vua.vang + ' vàng</b>' : '') + '</p><button type="button" class="btn">' + (dinh ? 'Xem bảng xếp hạng' : qua ? 'Tiếp tục' : 'Tuần sau em phục thù') + '</button></div>';
  document.body.appendChild(o);
  ltAnhLoi_(o);
  if (qua) ltTreo_(o, tang, dinh ? function () {
    setTimeout(function () {
      var bc = o.querySelector('.lt-buc');
      if (!bc) return;
      var v = document.createElement('div'); v.className = 'lt-vat'; v.innerHTML = ltAnh_('dinh', '🏆');
      bc.parentNode.replaceChild(v, bc); ltAnhLoi_(v);
    }, 900);
  } : null);
  o.querySelector('button').onclick = function () { o.remove(); };
}
function ltThe_() {
  var app = $('app');
  if (!app || $('ltThe')) return;
  var k = document.createElement('div'); k.id = 'ltThe';
  k.innerHTML = '<div class="card lt-the"><span>🗼</span><div class="sp"><b>Leo tháp kiến thức</b><div class="small muted">Một bộ câu chung mỗi tuần, xem ai leo cao nhất</div></div><button type="button" class="btn" id="ltMo">Vào ›</button></div>';
  var neo = $('slot-luyen-top');
  if (neo && neo.parentNode) neo.parentNode.insertBefore(k, neo.nextSibling); else app.insertBefore(k, app.firstChild);
  $('ltMo').onclick = function () {
    var b = this; b.disabled = true;
    call('modLt', [S.token]).then(function (d) { b.disabled = false; ltTrangChu_(d); }).catch(function (e) { b.disabled = false; toast('⚠️ ' + ((e && e.message) || e)); });
  };
}
onHook('sau_ve', function (man) { if (man === 'luyen' && !S.de) setTimeout(ltThe_, 0); });
