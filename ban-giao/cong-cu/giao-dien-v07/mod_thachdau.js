/* ---------- Mô-đun thách đấu (tiền tố td-): nút ⚔️ trong hồ sơ bạn (tab Lớp) + khu "Thách đấu" ở tab Luyện đề ----------
   Máy chủ: ModThachDau.gs (modTdTao, layDe '@td:<mã>', modTdTuChoi, modTdTreu, modTdDaXem, d.mod.ThachDau). */
var TDX = { dangBao: false };
function tdDuLieu_() { return S.data && S.data.mod && S.data.mod.ThachDau && !S.data.mod.ThachDau.loi ? S.data.mod.ThachDau : null; }
function tdSo_(x) { return String(Math.round((Number(x) || 0) * 100) / 100).replace('.', ','); }

/* làm đề của 1 trận (cả người thách lẫn người nhận lời) */
function tdLamDe_(ma) {
  S.tab = 'luyen';
  $('app').innerHTML = '<div class="spin">Đang lấy đề thách đấu…</div>';
  call('layDe', [S.token, '@td:' + ma]).then(function (de) {
    S.de = { de: de, i: 0, tl: {}, kq: null }; veDe();
  }).catch(function (e) { toast('⚠️ ' + (e.message || e)); S.de = null; ve(); });
}

/* hồ sơ bạn: thêm nút thách đấu + lời nhắc nếu bạn ít vào app */
if (typeof ttMoHoSo === 'function') {
  ttMoHoSo = function (ma) {
    call('modThuThachHoSo', [S.token, ma]).then(function (h) {
      var html = ttHoSoHtml(h, S.data), td = '';
      if (!h.laToi && h.cungLop) {
        var nut = h.tdDang === 'cho' ? '<button class="btn ghost td-nut" disabled>⏳ Đang chờ bạn nhận lời</button>'
          : h.tdDang === 'nhan' ? '<button class="btn td-nut" data-dong="nhanloi">⚔️ Bạn ấy đang thách em: nhận lời</button>'
          : h.tdDang === 'nhap' ? '<button class="btn td-nut" data-dong="thach">⚔️ Làm tiếp đề thách đấu</button>'
          : h.tdDang === 'banlam' ? '<button class="btn ghost td-nut" disabled>⏳ Bạn ấy đang làm đề thách đấu em, làm xong em sẽ được báo</button>'
          : '<button class="btn td-nut" data-dong="thach">⚔️ Thách đấu làm đề (+' + (h.tdExp || 25) + ' EXP)</button>';
        td = nut + (h.canhBaoTd && h.tdDang !== 'nhan' ? '<div class="td-canh">⚠️ ' + esc(h.canhBaoTd) + '</div>' : '');
      }
      html = html.replace('<button class="btn ghost tt-dong"', td + '<button class="btn ghost tt-dong"');
      hienOver(html, function (v) {
        if (v === 'covu') {
          call('modThuThachCoVu', [S.token, h.ma]).then(function (r) { toast('👏 Đã cổ vũ ' + r.ten + '! Em còn ' + r.conLai + ' lượt hôm nay'); })
            .catch(function (e) { toast(String((e && e.message) || e)); });
        } else if (v === 'nhanloi') tdLamDe_(h.tdMa);
        else if (v === 'thach') {
          if (h.tdDang !== 'nhap' && !confirm('Thách đấu ' + h.ten + '?\n\nEm làm 10 câu trước, bạn ấy sẽ làm đúng 10 câu đó. Ai đúng nhiều hơn được +' + (h.tdExp || 25) + ' EXP (bằng điểm thì ai nhanh hơn thắng).' + (h.canhBaoTd ? '\n\n⚠️ ' + h.canhBaoTd : ''))) return;
          call('modTdTao', [S.token, h.ma]).then(function (r) { tdLamDe_(r.ma); }).catch(function (e) { toast('⚠️ ' + ((e && e.message) || e)); });
        }
      });
    }).catch(function (e) { toast(String((e && e.message) || e)); });
  };
}

/* khu Thách đấu ở tab Luyện đề */
function tdVe_() {
  var m = tdDuLieu_(), app = $('app');
  if (!app || !m) return;
  var cu = $('tdKhung'); if (cu) cu.remove();
  var co = m.nhan.length + m.nhap.length + m.cho.length + m.xong.length;
  var k = document.createElement('div'); k.id = 'tdKhung';
  var dong = function (x) {
    var trai = '', phai = '';
    if (x.tt === 'cho' && !x.laTu) {
      trai = '<b>⚔️ ' + esc(x.ban) + ' thách đấu em!</b><div class="muted small">' + x.soCau + ' câu · bạn ấy đã làm xong, đến lượt em · thắng +' + m.expThang + ' EXP</div>';
      phai = '<button class="btn td-nho" data-td="lam" data-ma="' + esc(x.ma) + '">Nhận lời ›</button><button class="btn ghost td-nho" data-td="tuchoi" data-ma="' + esc(x.ma) + '">Từ chối</button>';
    } else if (x.tt === 'nhap') {
      trai = '<b>⚔️ Đề thách đấu ' + esc(x.ban) + '</b><div class="muted small">Em chưa làm xong, làm để gửi lời thách</div>';
      phai = '<button class="btn td-nho" data-td="lam" data-ma="' + esc(x.ma) + '">Làm ›</button>';
    } else if (x.tt === 'cho') {
      trai = '<b>⏳ Chờ ' + esc(x.ban) + ' nhận lời</b><div class="muted small">Em được ' + tdSo_(x.toi) + '/' + x.soCau + ' · quá ' + m.han + ' ngày không trả lời: em được +' + m.expTuChoi + ' EXP</div>';
    } else if (x.tt === 'xong') {
      var ic = x.kq === 'thang' ? '🏆' : x.kq === 'hoa' ? '🤝' : '😅', ch = x.kq === 'thang' ? 'Em thắng ' : x.kq === 'hoa' ? 'Hoà với ' : 'Em thua ';
      trai = '<b>' + ic + ' ' + ch + esc(x.ban) + '</b><div class="muted small">Tỉ số ' + tdSo_(x.toi) + ' – ' + tdSo_(x.banDung) + ' · ' + esc(x.ngay.slice(8, 10) + '/' + x.ngay.slice(5, 7)) + '</div>';
      trai += (x.nhanDen ? '<div class="small td-treu">💬 ' + esc(x.ban) + ': ' + esc(x.nhanDen) + '</div>' : '') + (x.nhanDi ? '<div class="muted small">Em đã nhắn: ' + esc(x.nhanDi) + '</div>' : '');
      phai = (x.thuong ? '<span class="td-exp">+' + x.thuong + ' EXP</span>' : '') + (!x.daNhan && m.mauNhan ? '<button class="btn ghost td-nho" data-td="nhan" data-kq="' + x.kq + '" data-ma="' + esc(x.ma) + '">💬 Nhắn</button>' : '');
    } else if (x.laTu) {
      trai = '<b>' + (x.tt === 'het' ? '⌛ ' + esc(x.ban) + ' không nhận lời' : '🙅 ' + esc(x.ban) + ' đã từ chối') + '</b><div class="muted small">' + (x.daTreu ? 'Em đã gửi lời nhắn' : 'Em có thể gửi 1 lời nhắn cho bạn ấy') + '</div>';
      phai = (x.thuong ? '<span class="td-exp">+' + x.thuong + ' EXP</span>' : '') + (x.daTreu ? '' : '<button class="btn ghost td-nho" data-td="treu" data-ma="' + esc(x.ma) + '">💬 Nhắn</button>');
    } else {
      trai = '<b>' + (x.tt === 'het' ? '⌛ Lời thách của ' + esc(x.ban) + ' đã hết hạn' : '🙅 Em đã từ chối ' + esc(x.ban)) + '</b>' + (x.treu ? '<div class="small td-treu">💬 ' + esc(x.ban) + ': ' + esc(x.treu) + '</div>' : '');
    }
    return '<div class="td-dong' + (x.tt === 'cho' && !x.laTu ? ' td-moi' : '') + '"><div class="td-trai">' + trai + '</div>' + (phai ? '<div class="td-phai">' + phai + '</div>' : '') + '</div>';
  };
  var ds = m.nhan.concat(m.nhap, m.cho, m.xong);
  k.innerHTML = '<div class="sec"><h3>⚔️ Thách đấu</h3><span>' + (m.nhan.length ? m.nhan.length + ' lời mời' : '') + '</span></div>' +
    '<div class="card td-card">' + (co ? ds.map(dong).join('') : '') +
    '<div class="muted small td-goiy">' + (co ? '' : 'Chưa có trận nào. ') + 'Vào tab <b>Lớp</b>, bấm vào một bạn → <b>⚔️ Thách đấu</b>. Ai đúng nhiều hơn được +' + m.expThang + ' EXP. Lần đầu đấu với một bạn mới: cả 2 được thêm +10 EXP.</div></div>';
  var neo = $('slot-luyen-top');
  if (neo && neo.parentNode) neo.parentNode.insertBefore(k, neo.nextSibling); else app.insertBefore(k, app.firstChild);
  Array.prototype.forEach.call(k.querySelectorAll('[data-td]'), function (b) {
    b.onclick = function () {
      var ma = b.dataset.ma, l = b.dataset.td;
      if (l === 'lam') tdLamDe_(ma);
      else if (l === 'tuchoi') {
        if (!confirm('Từ chối lời thách đấu này? Bạn ấy vẫn được +' + m.expTuChoi + ' EXP và có thể nhắn lại cho em.')) return;
        call('modTdTuChoi', [S.token, ma]).then(function () { toast('Đã từ chối'); taiDuLieu(true); }).catch(function (e) { toast('⚠️ ' + e.message); });
      } else if (l === 'treu') tdChonTreu_(ma, m.mau);
      else if (l === 'nhan') tdChonTreu_(ma, m.mauNhan[b.dataset.kq] || [], 'modTdNhan');
    };
  });
}
function tdChonTreu_(ma, mau, fn) {
  var h = '<div class="card td-hop"><h3>💬 Nhắn bạn ấy</h3><div class="td-mau">' + mau.map(function (t, i) {
    return '<button class="btn ghost" data-dong="m' + i + '">' + esc(t) + '</button>';
  }).join('') + '</div><button class="btn ghost tt-dong" data-dong="dong">Thôi</button></div>';
  hienOver(h, function (v) {
    if (!/^m\d+$/.test(v)) return;
    call(fn || 'modTdTreu', [S.token, ma, Number(v.slice(1))]).then(function () { toast('💬 Đã gửi'); taiDuLieu(true); }).catch(function (e) { toast('⚠️ ' + e.message); });
  });
}
/* lời nhắn mới cho em (sau khi em từ chối) */
function tdBaoTreu_() {
  var m = tdDuLieu_();
  if (TDX.dangBao || !m) return;
  if (!m.treu.length && (m.nhanMoi || []).length) {
    TDX.dangBao = true;
    hienOver('<div class="card td-hop"><div class="td-to">💬</div>' + m.nhanMoi.map(function (x) { return '<p><b>' + esc(x.ban) + '</b> nhắn em sau trận: <b>' + esc(x.nd) + '</b></p>'; }).join('') +
      '<div class="muted small">Em có thể nhắn lại ở mục ⚔️ Thách đấu (tab Luyện đề).</div><button class="btn" data-dong="ok" style="margin-top:12px;min-width:160px">OK 👍</button></div>',
      function () { TDX.dangBao = false; m.nhanMoi = []; call('modTdNhanXem', [S.token]).catch(function () { }); });
    return;
  }
  if (!m.treu.length) return;
  TDX.dangBao = true;
  var h = '<div class="card td-hop"><div class="td-to">💬</div>' + m.treu.map(function (x) { return '<p><b>' + esc(x.ban) + '</b> nhắn em: <b>' + esc(x.treu) + '</b></p>'; }).join('') +
    '<div class="muted small">Lần sau nhận lời thách đấu để chứng minh nhé! 💪</div><button class="btn" data-dong="ok" style="margin-top:12px;min-width:160px">Được thôi 😎</button></div>';
  hienOver(h, function () { TDX.dangBao = false; m.treu = []; call('modTdDaXem', [S.token]).catch(function () { }); });
}
/* sau khi nộp đề thách đấu */
(function () {
  if (typeof call !== 'function') return;
  /* BỌC call: các tệp mod_*.js nạp theo thứ tự tên, lớp bọc sau gọi lớp trước. Bọc ở: mod_hhdeo.js (gửi kèm huy hiệu đang đeo); mod_tgcau.js (ghi thời gian từng câu); mod_thachdau.js (lượt thách đấu) */
  var goc = call;
  call = function (fn, args) {
    var p = goc(fn, args);
    if (fn === 'nopBai') p.then(function (kq) {
      var t = kq && kq.thachDau; if (!t) return;
      if (t.cho) toast('⚔️ Đã gửi lời thách đấu tới ' + t.ten + '!');
      if (t.xong) {
        /* hiện ngay trên thẻ kết quả: EXP thắng + câu nhắn có sẵn cho bạn kia */
        kq.exp = (Number(kq.exp) || 0) + (Number(t.thuong) || 0);
        kq.lyDo = (t.ketQua === 'thang' ? '🏆 Em thắng ' : t.ketQua === 'hoa' ? '🤝 Hoà với ' : '😅 Em thua ') + t.ten + ' · tỉ số ' + t.tiSo +
          (t.thuong ? ' · +' + t.thuong + ' EXP thách đấu' + (t.banMoi ? ' (có +' + t.banMoi + ' vì lần đầu đấu với bạn này)' : '') : ' · Luyện thêm rồi thách lại bạn ấy nhé!');
        TDX.kqMoi = t;
      }
    }, function () { });
    return p;
  };
})();

onHook('sau_ve', function (man) {
  if (man === 'luyen' && !S.de) tdVe_();
  tdBaoTreu_();
});

/* thẻ "Nhắn bạn ấy" ngay dưới kết quả trận vừa xong */
(function () {
  if (typeof veKetQua !== 'function') return;
  /* BỌC veKetQua: các tệp mod_*.js nạp theo thứ tự tên, lớp bọc sau gọi lớp trước. Bọc ở: mod_khieunai.js (nút khiếu nại); mod_thachdau.js (kết quả thách đấu) */
  var goc = veKetQua;
  veKetQua = function () {
    var r = goc.apply(this, arguments);
    try {
      var t = TDX.kqMoi, m = tdDuLieu_() || {}, mau = (m.mauNhan || {})[t && t.ketQua];
      if (!t || !t.ma || !mau) return r;
      var the = document.querySelector('#app .card');
      if (!the || document.getElementById('tdNhanKq')) return r;
      var d = document.createElement('div');
      d.className = 'card td-card'; d.id = 'tdNhanKq';
      d.innerHTML = '<div style="font-weight:800;margin-bottom:8px">' + (t.ketQua === 'thang' ? '🏆' : t.ketQua === 'hoa' ? '🤝' : '😅') + ' Nhắn ' + esc(t.ten) + ' một câu</div><div class="td-mau">' +
        mau.map(function (x, i) { return '<button type="button" class="btn ghost" data-i="' + i + '">' + esc(x) + '</button>'; }).join('') + '</div>';
      the.parentNode.insertBefore(d, the.nextSibling);
      d.onclick = function (e) {
        var b = e.target.closest('[data-i]'); if (!b) return;
        Array.prototype.forEach.call(d.querySelectorAll('button'), function (x) { x.disabled = true; });
        call('modTdNhan', [S.token, t.ma, Number(b.dataset.i)]).then(function () {
          d.innerHTML = '<div class="muted">💬 Đã nhắn ' + esc(t.ten) + ': <b>' + esc(mau[Number(b.dataset.i)]) + '</b></div>'; TDX.kqMoi = null;
        }).catch(function (er) { toast('⚠️ ' + (er.message || er)); Array.prototype.forEach.call(d.querySelectorAll('button'), function (x) { x.disabled = false; }); });
      };
    } catch (e) { }
    return r;
  };
})();
