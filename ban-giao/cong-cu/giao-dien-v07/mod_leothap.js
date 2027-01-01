/* ---------- Leo tháp kiến thức (tiền tố lt): thẻ ở tab Luyện đề, chỉ bản beta. Máy chủ: ModLeoThap.gs ---------- */
var LTX = { d: null, chon: [], ban: false };
function ltPhut_(g) { return Math.floor(g / 60) + ':' + ('0' + (g % 60)).slice(-2); }
function ltDong_() { var k = $('ltMan'); if (k) k.remove(); LTX.d = null; }
function ltMan_(h) {
  var k = $('ltMan');
  if (!k) { k = document.createElement('div'); k.id = 'ltMan'; document.body.appendChild(k); }
  k.innerHTML = '<div class="lt-trong"><div class="lt-dau"><b>🗼 Leo tháp kiến thức</b><button type="button" class="btn" id="ltThoat">Đóng</button></div>' + h + '</div>';
  k.scrollTop = 0;
  $('ltThoat').onclick = ltDong_;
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
  h += '<p class="small">Cả trung tâm làm chung một bộ câu trong tuần. 4 tầng ứng với lớp 6, 7, 8, 9, mỗi tầng ' + d.soCau + ' câu. Đúng từ ' + d.dat + ' câu thì leo tiếp. Mỗi tuần 1 lượt.</p>';
  if (l && l.ketQua.length) h += '<div class="card">' + l.ketQua.map(function (t) {
    return '<div><b>Tầng ' + t.tang + ' (lớp ' + (t.tang + 5) + ')</b>: ' + t.dung + '/' + d.soCau + ' <span class="muted small">' + Object.keys(t.mon).map(function (m) { return esc(m) + ' ' + t.mon[m][0] + '/' + t.mon[m][1]; }).join(' · ') + '</span></div>';
  }).join('') + '</div>';
  if (!l || !l.xong) h += '<button type="button" class="btn lt-to" id="ltVao">' + (l ? 'Leo tiếp tầng ' + l.tang : 'Bắt đầu leo') + '</button><p class="muted small">Đồng hồ chạy từ lúc mở tầng. Bảng xếp hạng so tầng, rồi số câu đúng, rồi thời gian.</p>';
  h += '<h3>🏆 Xếp hạng tuần này</h3>' + ltBang_(d.bxh);
  ltMan_(h);
  var b = $('ltVao');
  if (b) b.onclick = function () {
    b.disabled = true;
    call('modLtVao', [S.token]).then(ltLam_).catch(function (e) { b.disabled = false; toast('⚠️ ' + ((e && e.message) || e)); });
  };
}
function ltLam_(d) {
  var tang = d.luot.tang, khoa = 'lt_' + S.token.split('.')[0] + '_' + d.tuan + '_' + tang;
  var chon = [];
  try { chon = JSON.parse(localStorage.getItem(khoa)) || []; } catch (e) { }
  var k = ltMan_('<p><b>Tầng ' + tang + ' · lớp ' + (tang + 5) + '</b></p>' + d.cau.map(function (c, i) {
    return '<div class="card lt-cau"><div class="muted small">Câu ' + (i + 1) + ' · ' + esc(c.mon) + '</div><div>' + deHtml(c.de) + '</div>' +
      c.anh.map(function (a) { return '<img src="' + esc(a) + '" alt="Hình của câu hỏi">'; }).join('') +
      c.luaChon.map(function (o, j) { var chu = 'ABCDEF'[j]; return '<button type="button" class="lt-pa' + (chon[i] === chu ? ' chon' : '') + '" data-i="' + i + '" data-c="' + chu + '"><b>' + chu + '.</b> ' + deHtml(o) + '</button>'; }).join('') + '</div>';
  }).join('') + '<button type="button" class="btn lt-to" id="ltNop">Nộp tầng ' + tang + '</button>');
  Array.prototype.forEach.call(k.querySelectorAll('.lt-pa'), function (b) {
    b.onclick = function () {
      var i = Number(b.dataset.i);
      chon[i] = b.dataset.c;
      try { localStorage.setItem(khoa, JSON.stringify(chon)); } catch (e) { }
      Array.prototype.forEach.call(b.parentNode.querySelectorAll('.lt-pa'), function (x) { x.classList.toggle('chon', x === b); });
    };
  });
  $('ltNop').onclick = function () {
    var du = d.cau.filter(function (c, i) { return chon[i]; }).length, nut = this;
    if (!confirm(du < d.cau.length ? 'Em còn ' + (d.cau.length - du) + ' câu chưa chọn. Vẫn nộp?' : 'Em chắc chắn nộp tầng này?')) return;
    nut.disabled = true;
    call('modLtNop', [S.token, d.tuan, tang, d.cau.map(function (c, i) { return chon[i] || ''; })]).then(ltTrangChu_)
      .catch(function (e) { nut.disabled = false; toast('⚠️ ' + ((e && e.message) || e)); });
  };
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
if (typeof LA_BETA !== 'undefined' && LA_BETA) onHook('sau_ve', function (man) { if (man === 'luyen' && !S.de) setTimeout(ltThe_, 0); });
