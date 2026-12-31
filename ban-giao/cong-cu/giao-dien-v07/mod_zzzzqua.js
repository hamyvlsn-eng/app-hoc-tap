/* ---------- Quà theo cấp (tiền tố qua-) — chỉ bản beta.
   Học sinh: chấm đỏ ở góc phải trên ô linh vật (thang 10 con) khi tới mốc có quà → bấm xem quà → "Ấn vào đây để nhận quà".
   Màn Quà của em: các mốc, vé pass BTVN (khoá trong ngày học). Giáo viên: Công cụ khác → 🎁 Quà học sinh.
   Máy chủ: supabase/functions/api/qua.mjs + ma-nguon/ModQua.gs. CSS: mod_zzzzqua.css ---------- */
var QUA_MO = true;   /* lên chính thức 1.23.0 */

var QUA = (function () {
  var D = null, luc = 0, dang = null;
  var SVG = {
    hop: '<svg viewBox="0 0 120 120" aria-hidden="true"><rect x="18" y="52" width="84" height="56" rx="8" fill="#0F766E"/><rect x="12" y="38" width="96" height="22" rx="7" fill="#14B8A6"/><rect x="52" y="38" width="16" height="70" fill="#FBBF24"/><path d="M60 38C44 36 30 30 34 18C38 8 56 16 60 38C64 16 82 8 86 18C90 30 76 36 60 38Z" fill="#FBBF24" stroke="#B45309" stroke-width="3"/></svg>',
    trasua: '<svg viewBox="0 0 100 120" aria-hidden="true"><path d="M60 6L52 40" stroke="#0F766E" stroke-width="7" stroke-linecap="round"/><path d="M22 40h56l-7 72H29z" fill="#FCD9B0"/><rect x="18" y="32" width="64" height="11" rx="5" fill="#B45309"/><g fill="#4A2511"><circle cx="40" cy="99" r="6"/><circle cx="54" cy="102" r="6"/><circle cx="63" cy="90" r="6"/><circle cx="47" cy="88" r="6"/></g></svg>',
    sach: '<svg viewBox="0 0 80 108" aria-hidden="true"><rect x="2" y="2" width="76" height="104" rx="6" fill="#1E3A8A"/><rect x="2" y="2" width="11" height="104" rx="4" fill="#172554"/><rect x="22" y="22" width="48" height="7" rx="3" fill="#FDE68A"/><rect x="28" y="35" width="36" height="7" rx="3" fill="#FDE68A"/><rect x="31" y="84" width="30" height="5" rx="2" fill="#93C5FD"/></svg>',
    ve: '<svg viewBox="0 0 120 80" aria-hidden="true"><path d="M8 14h104v18a8 8 0 0 0 0 16v18H8V48a8 8 0 0 0 0-16z" fill="#FDE68A" stroke="#B45309" stroke-width="4"/><path d="M80 18v44" stroke="#B45309" stroke-width="3" stroke-dasharray="5 5"/><text x="44" y="47" font-size="16" font-weight="900" text-anchor="middle" fill="#78350F" font-family="Nunito,sans-serif">PASS</text></svg>',
    dau: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="12" fill="#CCFBF1"/><path d="M6.5 12.5l3.5 3.5 7.5-8" fill="none" stroke="#0F766E" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    nho: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"><path d="M4 11h16v9H4zM3 7h18v4H3zM12 7v13M12 7C9 2 5 5 8 7M12 7c3-5 7-2 4 0"/></svg>',
    khoa: '<svg viewBox="0 0 120 120" aria-hidden="true"><rect x="18" y="52" width="84" height="56" rx="8" fill="#475569"/><rect x="12" y="38" width="96" height="22" rx="7" fill="#64748B"/><rect x="52" y="38" width="16" height="70" fill="#94A3B8"/><rect x="44" y="66" width="32" height="26" rx="5" fill="#FBBF24"/><path d="M50 66v-7a10 10 0 0 1 20 0v7" fill="none" stroke="#FBBF24" stroke-width="5"/><text x="60" y="32" font-size="26" font-weight="900" text-anchor="middle" fill="#64748B" font-family="Nunito,sans-serif">?</text></svg>',
    i: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.01"/></svg>'
  };
  function hinh(m) { if (m.khoa) return SVG.khoa; return m.ma === 'trasua' ? SVG.trasua : m.ma === 'sach' ? SVG.sach : m.ma === 've' ? SVG.ve : SVG.hop; }
  function gio(s) { var m = /^(\d{4})-(\d{2})-(\d{2}) (\d{2}):(\d{2})/.exec(String(s || '')); return m ? m[4] + ':' + m[5] + ', ' + m[3] + '/' + m[2] + '/' + m[1] : ''; }
  function ngay(s) { var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(s || '')); return m ? m[3] + '/' + m[2] : ''; }
  function so(n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.'); }
  function cua() { return S.data && S.data.hs && S.data.hs.ma; }
  function xem(moi) {
    if (!moi && D && D.cua === cua() && Date.now() - luc < 120000) return Promise.resolve(D);
    if (dang) return dang;
    var ma = cua();
    dang = call('modQuaXem', [S.token]).then(function (r) { dang = null; return nhan(r, ma); }, function (e) { dang = null; throw e; });
    return dang;
  }
  function nhan(r, ma) { D = r; D.cua = ma || cua(); luc = Date.now(); return D; }
  function moc(cap) { return D && D.moc.filter(function (m) { return m.cap === cap; })[0]; }
  function chuaNhan() { return D ? D.moc.filter(function (m) { return D.cap >= m.cap && !m.nhan; }) : []; }

  /* ---------- khung bật lên từ dưới ---------- */
  function the(html, gan, rong) {
    dong();
    var n = document.createElement('div');
    n.className = 'qua-nen'; n.id = 'quaNen';
    n.innerHTML = '<div class="qua-the' + (rong ? ' qua-rong' : '') + '" role="dialog" aria-modal="true" tabindex="-1">' + html + '</div>';
    n.onclick = function (e) { if (e.target === n) dong(); };
    document.body.appendChild(n);
    Array.prototype.forEach.call(n.querySelectorAll('[data-q="dong"]'), function (b) { b.onclick = dong; });
    if (gan) gan(n);
    try { n.firstChild.focus({ preventScroll: true }); } catch (e) { }
    return n;
  }
  function dong() { var n = $('quaNen'); if (n) n.remove(); }
  function nut(q, chu, phu, tat) { return '<button type="button" class="qua-nut' + (phu ? ' phu' : '') + '" data-q="' + q + '"' + (tat ? ' disabled' : '') + '>' + chu + '</button>'; }

  /* ---------- hộp quà 1 mốc ---------- */
  function moTa(m) {
    if (m.ma === 'trasua') return '1 cốc trà sữa thơm ngon<br>Buồn một nỗi cô/thầy lại không biết quán nào ngon ở gần nhà em, vậy nên...';
    return esc(m.mo);
  }
  function hop(m) {
    if (m.nhan) return daNhan(m);
    var duoc = D.cap >= m.cap;
    if (m.khoa) return the('<div class="qua-hinh">' + SVG.khoa + '</div><div class="qua-nho">QUÀ CẤP ' + m.cap + '</div><h3>🔒 Quà bí mật</h3><p>' + esc(m.mo) + '</p><div class="qua-day">' + nut('dong', 'Đóng', 1) + '</div>');
    the('<div class="qua-hinh">' + hinh(m) + '</div><div class="qua-nho">QUÀ CẤP ' + m.cap + '</div><h3>' + esc(m.ten) + '</h3>' +
      '<div class="qua-hopchu">' + moTa(m) + '</div><div class="qua-day">' +
      (duoc ? nut('nhan', 'Ấn vào đây để nhận quà') + nut('dong', 'Để sau', 1) : nut('x', 'Lên cấp ' + m.cap + ' để nhận', 0, 1) + nut('dong', 'Đóng', 1)) + '</div>', function (n) {
      var b = n.querySelector('[data-q="nhan"]'); if (!b) return;
      b.onclick = function () {
        b.disabled = true; b.textContent = 'Đang nhận…';
        call('modQuaNhan', [S.token, m.cap]).then(function (r) {
          nhan(r);
          if (m.do && window.AV && AV.quen) AV.quen();
          daNhan(moc(m.cap)); veLai();
        }).catch(function (e) { b.disabled = false; b.textContent = 'Ấn vào đây để nhận quà'; toast(e.message || e); });
      };
    });
  }
  function daNhan(m) {
    var ten = esc((D.hoTen || (S.data.hs && S.data.hs.hoTen) || '')), lop = esc(((S.data.hs && (S.data.hs.lops || [S.data.hs.lop])) || []).join(' · '));
    if (m.hienVat) {
      var loi = m.ma === 'trasua' ? '...cô/thầy gửi <b>' + so(m.tien || 35000) + 'đ</b> để em tự chọn quán em thích nhé!<br><br><b>Em chụp ảnh màn hình này</b>, bố mẹ gửi kèm mã QR cho cô/thầy qua Zalo.'
        : '<b>Em chụp ảnh màn hình này</b>, bố mẹ gửi kèm địa chỉ nhận quà cho cô/thầy qua Zalo nhé!';
      the('<div class="qua-hinh nho">' + hinh(m) + '</div><div class="qua-nho">EM ĐÃ NHẬN QUÀ CẤP ' + m.cap + '</div><h3>' + esc(m.ten) + '</h3>' +
        '<div class="qua-hopchu"><b>' + ten + '</b>' + (lop ? ' · ' + lop : '') + '<br>Nhận lúc ' + gio(m.nhan) + '<br><br>' + loi +
        (m.gui ? '<div class="qua-gui">' + SVG.dau + ' Cô/thầy đã gửi quà ngày ' + ngay(m.gui) + '</div>' : '') + '</div>' +
        '<div class="qua-day">' + nut('dong', 'Đóng') + '</div>');
      return;
    }
    var la = m.ma === 've';
    the('<div class="qua-tich">' + SVG.dau + '</div><h3>Em đã nhận quà!</h3><div class="qua-phieu"><b>' + (la ? 'VÉ PASS BTVN' : esc(m.ten).toUpperCase()) + '</b><span>' +
      (la ? 'Dùng được 1 buổi · đã cất vào Quà của em' : 'Đã cất vào tủ đồ · mặc ở Chỉnh sửa giao diện') + '</span></div>' +
      '<div class="qua-day">' + (la ? nut('cuaem', 'Xem Quà của em') : window.AV && typeof AV_MO !== 'undefined' && AV_MO ? nut('mac', 'Mặc thử ngay') : '') + nut('dong', 'Đóng', la || !!(window.AV && typeof AV_MO !== 'undefined' && AV_MO)) + '</div>', function (n) {
      var c = n.querySelector('[data-q="cuaem"]'); if (c) c.onclick = cuaEm;
      var k = n.querySelector('[data-q="mac"]'); if (k) k.onclick = function () { dong(); AV.mo(m.do && m.do[0] === 'notNhac' ? 'hu' : m.do && m.do[0] === 'nSan' ? 'nen' : 'mu'); };
    });
  }
  function sach() {
    var m = moc(7) || { cap: 7, ten: 'Sách "Vào đời thông minh"', mo: '' };
    the('<div class="qua-nho">QUÀ CẤP 7 · SÁCH CỦA TRUNG TÂM</div><div class="qua-hinh sach">' + SVG.sach + '</div><h3>Vào đời thông minh</h3><div class="muted">Thầy Trần Quang Quý</div>' +
      '<div class="qua-hopchu">' + esc(m.mo) + '</div><div class="qua-day">' + nut('dong', 'Đóng') + '</div>');
  }

  /* ---------- Quà của em ---------- */
  function cuaEm() {
    var sau = D.moc.filter(function (m) { return D.cap < m.cap; })[0], tren = '';
    if (sau) {
      var can = 100 * sau.cap * sau.cap, pt = Math.min(100, Math.round(D.tong / can * 100));
      tren = '<div class="qua-tien"><b>Còn ' + so(can - D.tong) + ' EXP nữa tới quà cấp ' + sau.cap + '</b><div class="qua-thanh"><i style="width:' + pt + '%"></i></div><small>' + so(D.tong) + ' / ' + so(can) + ' EXP</small></div>';
    } else tren = '<div class="qua-tien"><b>Em đã đi hết các mốc quà! 🌟</b></div>';
    var ve = '';
    if (D.ve.con > 0 || D.ve.dung.length) {
      var lich = (D.lich && D.lich.length ? D.lich : [{ lop: '', homNayHoc: false }]).map(function (l, i) { l._i = i; return l; }).filter(function (l) { return !l.khong; });
      ve = '<div class="qua-vehop"><div class="qua-vehd"><span class="qua-veic">' + SVG.ve + '</span><div><b>Vé pass BTVN · ' + D.ve.con + '</b><small>Nộp BTVN muộn tới trước buổi học sau nữa mà không bị trừ điểm</small></div></div>' +
        (D.ve.con > 0 ? lich.map(function (l, i) {
          var ten = l.lop && lich.length > 1 ? ' · ' + esc(l.lop) : '';
          return l.homNayHoc ? '<div class="qua-vedong"><button type="button" class="qua-nut nho" disabled>Đang khoá' + ten + '</button><small>' + esc(l.cauKhoa || 'Hôm nay em có buổi học, vé bị khoá, ngày mai mở lại.') + '</small></div>'
            : '<button type="button" class="qua-nut nho vang" data-ve="' + l._i + '">Dùng vé' + ten + '</button>';
        }).join('') : '') +
        (D.ve.dung.length ? '<div class="qua-vecu">Đã dùng: ' + D.ve.dung.map(function (x) { return esc(x.lop) + (x.buoi ? ' (BTVN buổi ' + ngay(x.buoi) + ')' : ''); }).join('; ') + '</div>' : '') + '</div>';
    }
    var ds = D.moc.map(function (m) {
      var phai = m.nhan ? '<b class="qua-ok">' + (m.gui ? 'Đã gửi' : 'Đã nhận') + '</b>'
        : D.cap >= m.cap ? '<button type="button" class="qua-nut nho" data-nhan="' + m.cap + '">Nhận</button>' : '<span class="muted">' + so(100 * m.cap * m.cap) + '</span>';
      return '<div class="qua-dong' + (m.khoa ? ' qua-bimat' : '') + '" data-xem="' + m.cap + '"><span><b>Cấp ' + m.cap + '</b> · ' + (m.khoa ? '🔒 ' : '') + esc(m.ten) + (m.ma === 'sach' ? ' <button type="button" class="qua-i" data-sach="1" aria-label="Giới thiệu sách">' + SVG.i + '</button>' : '') + '</span>' + phai + '</div>';
    }).join('');
    the('<h3 class="qua-tieude">🎁 Quà của em</h3>' + tren + ve + '<div class="qua-ds">' + ds + '</div><div class="qua-day">' + nut('dong', 'Đóng', 1) + '</div>', function (n) {
      Array.prototype.forEach.call(n.querySelectorAll('[data-nhan],[data-xem]'), function (b) {
        b.onclick = function (e) { if (e.target.closest('[data-sach]')) return; e.stopPropagation(); hop(moc(Number(b.dataset.nhan || b.dataset.xem))); };
      });
      Array.prototype.forEach.call(n.querySelectorAll('[data-sach]'), function (b) { b.onclick = function (e) { e.stopPropagation(); sach(); }; });
      Array.prototype.forEach.call(n.querySelectorAll('[data-ve]'), function (b) { b.onclick = function () { hoiVe((D.lich || [])[Number(b.dataset.ve)] || { lop: '' }); }; });
    }, true);
  }
  function hoiVe(l) {
    the('<div class="qua-hinh ve">' + SVG.ve + '</div><h3>Dùng 1 vé pass?</h3><div class="qua-hopchu">' + (l.lop ? 'Lớp <b>' + esc(l.lop) + '</b><br>' : '') +
      'BTVN ' + (l.cuoi ? 'buổi ' + ngay(l.cuoi) : 'buổi vừa rồi') + ' em được nộp muộn tới trước buổi học sau nữa mà không bị trừ điểm. Tới buổi đó vẫn bắt buộc phải có bài nhé.</div>' +
      '<div class="qua-day">' + nut('dung', 'Dùng vé') + nut('cuaem', 'Thôi', 1) + '</div>', function (n) {
      n.querySelector('[data-q="cuaem"]').onclick = cuaEm;
      var b = n.querySelector('[data-q="dung"]');
      b.onclick = function () {
        b.disabled = true;
        call('modQuaDungVe', [S.token, l.lop]).then(function (r) { nhan(r); toast('Đã dùng vé pass cho ' + (l.lop || 'lớp của em')); cuaEm(); veLai(); })
          .catch(function (e) { b.disabled = false; toast(e.message || e); });
      };
    });
  }

  /* ---------- gắn vào thang linh vật ở màn Tôi ---------- */
  function trangTri() {
    var o = $('slot-toi-top'), card = o && o.querySelector('.lv-card'), thang = card && card.querySelector('.lv-thang');
    if (!thang || !D || D.cua !== cua() || D.khongQua || card.querySelector('.qua-hang')) return;
    var dau = null;
    thang.classList.add('qua-bat');
    Array.prototype.forEach.call(thang.children, function (t, j) {
      var m = moc(j); if (!m) return;
      t.classList.add('qua-o');
      var duoc = D.cap >= m.cap;
      if (duoc && !m.nhan) { t.classList.add('qua-co'); t.insertAdjacentHTML('beforeend', '<i class="qua-cham" aria-hidden="true"></i>'); if (!dau) dau = t; }
      else if (m.nhan) t.insertAdjacentHTML('beforeend', '<i class="qua-da">Đã nhận</i>');
      else t.insertAdjacentHTML('beforeend', '<i class="qua-hopnho">' + SVG.nho + '</i>');
      t.setAttribute('role', 'button'); t.tabIndex = 0;
      if (m.khoa) t.classList.add('qua-bimat');
      t.setAttribute('aria-label', 'Cấp ' + m.cap + ': ' + m.ten + (duoc && !m.nhan ? ', có quà, bấm để nhận' : ''));
      t.onclick = function () { hop(moc(j)); };
      t.onkeydown = function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); hop(moc(j)); } };
    });
    if (dau) thang.scrollLeft = Math.max(0, dau.offsetLeft - thang.offsetLeft - 8);
    var m10 = moc(10), con = chuaNhan().length;
    var h = document.createElement('div'); h.className = 'qua-hang';
    h.innerHTML = (m10 ? '<button type="button" class="qua-muc10' + (D.cap >= 10 && !m10.nhan ? ' qua-co' : '') + '">' + SVG.nho + '<span><b>Cấp 10</b> · ' + esc(m10.ten) + '</span>' + (D.cap >= 10 && !m10.nhan ? '<i class="qua-cham"></i>' : m10.nhan ? '<i class="qua-da">Đã nhận</i>' : '') + '</button>' : '') +
      '<button type="button" class="qua-cuaem">🎁 Quà của em' + (con ? '<em>' + con + '</em>' : '') + '</button>';
    thang.parentNode.insertBefore(h, thang.nextSibling);
    var b10 = h.querySelector('.qua-muc10'); if (b10) b10.onclick = function () { hop(moc(10)); };
    h.querySelector('.qua-cuaem').onclick = cuaEm;
  }
  function veLai() { var o = $('slot-toi-top'), h = o && o.querySelector('.qua-hang'); if (!h) return; Array.prototype.forEach.call(o.querySelectorAll('.qua-cham,.qua-da,.qua-hopnho'), function (x) { x.remove(); }); Array.prototype.forEach.call(o.querySelectorAll('.qua-co'), function (x) { x.classList.remove('qua-co'); }); h.remove(); trangTri(); }
  function veToi() {
    if (!S.data || !S.token) return;
    if (D && D.cua === cua()) trangTri();
    xem().then(function () { veLai(); trangTri(); }).catch(function () { });
  }

  /* ---------- giáo viên: Công cụ khác → 🎁 Quà học sinh ---------- */
  function veGv(el) {
    el.innerHTML = '<div class="gv-top"><div class="gv-ten"><small>👩‍🏫 ' + esc(window.GVS ? GVS.ten : '') + '</small><h2>🎁 Quà học sinh</h2></div></div><div class="qua-gv muted">Đang tải…</div>';
    var tk = (window.GVS && GVS.tk) || doc('gvToken') || '';
    var veDs = function (r) {
      var o = el.querySelector('.qua-gv'); if (!o) return;
      var cho = r.qua.filter(function (x) { return !x.gui; }).length;
      o.classList.remove('muted');
      o.innerHTML = '<div class="card"><h3>Quà cần gửi' + (cho ? ' · ' + cho : '') + '</h3><div class="muted small">Bố mẹ nhắn mã QR / địa chỉ qua Zalo kèm ảnh chụp màn hình. Đối chiếu tên và ngày nhận ở đây trước khi gửi.</div>' +
        (r.qua.length ? r.qua.map(function (x) {
          return '<div class="qua-gvdong' + (x.gui ? ' xong' : '') + '"><div><b>' + esc(x.hoTen) + '</b> <span class="muted small">' + esc(x.lop) + '</span><div class="small">Cấp ' + x.cap + ' · ' + esc(x.ten) + (x.tien ? ' (' + so(x.tien) + 'đ)' : '') + ' · nhận ' + gio(x.luc) + '</div>' +
            (x.gui ? '<div class="small qua-ok">Đã gửi ' + gio(x.gui) + (x.gv ? ' · ' + esc(x.gv) : '') + '</div>' : '') + '</div>' +
            '<button type="button" class="btn' + (x.gui ? ' ghost' : '') + ' qua-gvnut" data-ma="' + esc(x.ma) + '" data-cap="' + x.cap + '" data-bat="' + (x.gui ? '0' : '1') + '">' + (x.gui ? 'Bỏ đánh dấu' : 'Đã gửi') + '</button></div>';
        }).join('') : '<div class="muted qua-trong">Chưa em nào nhận quà cần gửi.</div>') + '</div>' +
        '<div class="card"><h3>Vé pass BTVN đã dùng</h3><div class="muted small">Em dùng vé được nộp BTVN muộn tới trước buổi học sau nữa, không trừ điểm.</div>' +
        (r.ve.length ? r.ve.map(function (x) { return '<div class="qua-gvdong"><div><b>' + esc(x.hoTen) + '</b> <span class="muted small">' + esc(x.lop) + '</span><div class="small">BTVN buổi ' + ngay(x.buoi) + ' · dùng lúc ' + gio(x.luc) + '</div></div></div>'; }).join('') : '<div class="muted qua-trong">Chưa em nào dùng vé.</div>') + '</div>';
      Array.prototype.forEach.call(o.querySelectorAll('.qua-gvnut'), function (b) {
        b.onclick = function () {
          b.disabled = true;
          call('gvQuaGui', [tk, b.dataset.ma, Number(b.dataset.cap), b.dataset.bat === '1']).then(veDs).catch(function (e) { b.disabled = false; toast(e.message || e); });
        };
      });
    };
    call('gvQuaDs', [tk]).then(veDs).catch(function (e) { var o = el.querySelector('.qua-gv'); if (o) o.textContent = e.message || String(e); });
  }

  return { veToi: veToi, veGv: veGv, cuaEm: cuaEm, quen: function () { D = null; }, _: { trangThai: function () { return D; } } };
})();

/* ---------- Thẻ giữ chuỗi trên bản đồ nhiệt (chuỗi 10, 20, 30… ngày được 1 thẻ; hết thẻ tuần thì tự dùng vé) ---------- */
/* hôm qua được thẻ giữ chuỗi mà hôm nay chưa luyện: thanh nhắc ngay trên thẻ chuỗi */
function quaBaoGiu_(the, m) {
  var cu = document.querySelector('#slot-toi-giua .qua-baogiu'); if (cu) cu.remove();
  if (!m.homNay || !m.chuoi || (m.ngay && m.ngay[m.homNay])) return;
  var t = new Date(m.homNay + 'T00:00:00Z'); t.setUTCDate(t.getUTCDate() - 1);
  var qua = t.toISOString().slice(0, 10);
  if ((m.dongBang || []).indexOf(qua) < 0 && (m.canCuu || []).indexOf(qua) < 0) return;
  the.insertAdjacentHTML('beforebegin', '<div class="qua-baogiu" role="status">❄️ Hôm qua bạn đã dùng thẻ giữ chuỗi rồi, hôm nay số ngày vẫn được giữ nguyên. Tham gia hôm nay để không bị mất chuỗi nhé.</div>');
}

function quaChuoi_() {
  var the = document.querySelector('#slot-toi-giua .ch-card'), m = S.data && S.data.mod && S.data.mod.Chuoi, v = m && !m.loi && m.veChuoi;
  if (the && m && !m.loi) quaBaoGiu_(the, m);
  if (!the || !v || the.querySelector('.qua-chhang')) return;
  (v.moc || []).forEach(function (ng) {
    var o = the.querySelector('[data-ng="' + ng + '"]');
    if (o) { o.classList.add('qua-chmoc'); if (!o.textContent) o.textContent = '🎟️'; o.setAttribute('aria-label', o.getAttribute('aria-label') + ': chuỗi chạm mốc 10 ngày'); }
  });
  var leg = the.querySelector('.ch-leg'); if (leg) leg.insertAdjacentHTML('beforeend', '<span class="ch-nhe"> · 🎟️ mốc 10 ngày</span>');
  var h = document.createElement('div'); h.className = 'qua-chhang';
  h.innerHTML = (v.con > 0 ? '<div class="qua-chve">🎟️ Em có <b>' + v.con + '</b> thẻ giữ chuỗi · hết thẻ tuần, thẻ tự giữ chuỗi cho em</div>' : '') + (v.choNhan && v.choNhan.length
    ? '<button type="button" class="qua-chnhan">🎟️ Nhận thẻ giữ chuỗi' + (v.choNhan.length > 1 ? ' (' + v.choNhan.length + ')' : '') + '<i class="qua-cham"></i></button>'
    : v.con > 0 ? '' : '<div class="muted small">Chuỗi đạt 10, 20, 30… ngày được 1 thẻ giữ chuỗi. Hết thẻ tuần, thẻ tự giữ chuỗi cho em.</div>');
  (leg || the.lastChild).insertAdjacentElement('afterend', h);
  var b = h.querySelector('.qua-chnhan'); if (!b) return;
  b.onclick = function () {
    b.disabled = true;
    call('modChuoiNhanVe', [S.token]).then(function (kq) {
      if (S.data && S.data.mod) S.data.mod.Chuoi = kq;
      toast('🎟️ Em nhận được ' + (kq.vuaNhan || 1) + ' thẻ giữ chuỗi!');
      if (typeof chVe_ === 'function') chVe_();
    }).catch(function (e) { b.disabled = false; toast(e.message || e); });
  };
}

if (QUA_MO) {
  if (typeof chVe_ === 'function') (function () { var cu = chVe_; window.chVe_ = function () { var r = cu.apply(this, arguments); try { quaChuoi_(); } catch (e) { } return r; }; })();
  onHook('sau_ve', function (man) { if (man === 'toi') QUA.veToi(); });
  onHook('nop_bai', function () { QUA.quen(); });
  if (window.GV && GV.man) {
    GV.man.push({ id: 'qua', icon: '🎁', ten: 'Quà học sinh', ve: QUA.veGv });
    if (typeof GVM_ICON_CU !== 'undefined') {
      GVM_ICON_CU.qua = '<path d="M4 11h16v9H4zM3 7h18v4H3zM12 7v13M12 7C9 2 5 5 8 7M12 7c3-5 7-2 4 0"/>';
      GVM_MOTA.qua = 'Quà học sinh đã nhận cần gửi, vé pass BTVN đã dùng';
    }
  }
}
