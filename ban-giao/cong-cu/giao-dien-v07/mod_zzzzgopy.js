/* ===== Hòm thư góp ý (ModGopY.gs) =====
   Học sinh: nút ⚙️ Cài đặt → "📮 Góp ý cho cô" → chọn loại, viết, gửi (2 góp ý/ngày); xem cô trả lời.
   Giáo viên: Công cụ khác → 📮 Hòm thư góp ý. Người quản trị thấy cả hòm thư, gắn nhãn, trả lời, thưởng vàng;
   giáo viên khác chỉ có ô gửi góp ý. */
var GY_MO = true;

var GY = (function () {
  var LOAI = { loi: '🐞 Báo lỗi', y: '💡 Ý tưởng', khen: '😊 Khen / khác' };
  var NHAN = { xem: 'Đã xem', lam: 'Sẽ làm', xong: 'Đã làm ✅', khong: 'Chưa phù hợp' };
  var gioDep = function (s) { s = String(s || ''); return s ? s.slice(11, 16) + ' ' + s.slice(8, 10) + '/' + s.slice(5, 7) : ''; };

  function oSoan(tenNut) {
    return '<div class="gy-loai">' + Object.keys(LOAI).map(function (k, i) { return '<button type="button" class="gy-chip' + (i === 1 ? ' on' : '') + '" data-loai="' + k + '">' + LOAI[k] + '</button>'; }).join('') + '</div>' +
      '<textarea class="gy-nd" maxlength="300" rows="4" placeholder="Em thấy app có lỗi gì, muốn thêm gì, hay muốn khen gì…"></textarea>' +
      '<div class="gy-duoi"><small class="gy-dem">0/300</small><button type="button" class="btn gy-gui">' + tenNut + '</button></div>';
  }
  function ganSoan(o, gui) {
    var loai = 'y';
    Array.prototype.forEach.call(o.querySelectorAll('.gy-chip'), function (b) {
      b.onclick = function () { loai = b.dataset.loai; Array.prototype.forEach.call(o.querySelectorAll('.gy-chip'), function (x) { x.classList.toggle('on', x === b); }); };
    });
    var nd = o.querySelector('.gy-nd'), dem = o.querySelector('.gy-dem');
    nd.oninput = function () { dem.textContent = nd.value.length + '/300'; };
    o.querySelector('.gy-gui').onclick = function () {
      var b = this, v = nd.value.trim();
      if (v.length < 5) return toast('Viết rõ hơn một chút nhé.');
      b.disabled = true;
      gui({ loai: loai, noiDung: v }).then(function () { nd.value = ''; dem.textContent = '0/300'; toast('📮 Đã gửi, cảm ơn nhé!'); })
        .catch(function (e) { toast(e.message || e); }).then(function () { b.disabled = false; });
    };
  }

  /* ---------- học sinh ---------- */
  function moHs() {
    var n = document.createElement('div');
    n.className = 'gy-nen';
    n.innerHTML = '<div class="gy-hop"><button type="button" class="gy-x" aria-label="Đóng">✕</button><h2>📮 Góp ý cho cô</h2><p class="muted small gy-con"></p>' + oSoan('Gửi góp ý') + '<h3 style="margin-top:18px">Góp ý của em</h3><div class="gy-ds muted">Đang tải…</div></div>';
    document.body.appendChild(n);
    var dong = function () { n.remove(); };
    n.querySelector('.gy-x').onclick = dong;
    n.onclick = function (e) { if (e.target === n) dong(); };
    var ve = function (r) {
      n.querySelector('.gy-con').textContent = 'Hôm nay em còn gửi được ' + r.conLai + ' góp ý. Chỉ cô quản trị đọc được.';
      var ds = n.querySelector('.gy-ds'); ds.classList.remove('muted');
      ds.innerHTML = r.ds.length ? r.ds.map(function (g) {
        return '<div class="gy-dong"><div class="gy-dau"><b>' + esc(LOAI[g.loai] || '') + '</b><small>' + gioDep(g.luc) + '</small></div><p>' + esc(g.noiDung) + '</p>' +
          (g.trangThai ? '<div class="gy-tl"><span class="gy-nhan n-' + g.trangThai + '">' + esc(NHAN[g.trangThai]) + '</span>' + (g.traLoi ? ' ' + esc(g.traLoi) : '') + (g.thuong ? ' · 🪙 +' + g.thuong + ' vàng' : '') + '</div>' : '<div class="gy-tl muted small">Cô chưa đọc</div>') + '</div>';
      }).join('') : '<p class="muted small">Em chưa gửi góp ý nào.</p>';
    };
    ganSoan(n, function (o) { return call('modGopYGui', [S.token, o]).then(ve); });
    call('modGopYCuaEm', [S.token]).then(ve).catch(function (e) { n.querySelector('.gy-ds').textContent = e.message || String(e); });
  }

  /* ---------- giáo viên ---------- */
  function veGv(el) {
    var tk = (window.GVS && GVS.tk) || '';
    el.innerHTML = '<div class="gv-top"><div class="gv-ten"><small>👩‍🏫 ' + esc(window.GVS ? GVS.ten : '') + '</small><h2>📮 Hòm thư góp ý</h2></div></div><div class="gy-gv muted">Đang tải…</div>';
    var o = el.querySelector('.gy-gv');
    var soanGv = '<div class="card"><h3>Gửi góp ý</h3><p class="muted small">Góp ý về app gửi tới người quản trị (tối đa 5 góp ý/ngày).</p>' + oSoan('Gửi') + '</div>';
    call('gvGopYDem', [tk]).then(function (d) {
      o.classList.remove('muted');
      if (!d.quanTri) { o.innerHTML = soanGv; ganSoan(o, function (x) { return call('gvGopYGui', [tk, x]); }); return; }
      var loc = { loai: '', tt: 'moi' };
      var ve = function (r) {
        var ds = r.ds.filter(function (g) { return (!loc.loai || g.loai === loc.loai) && (loc.tt === 'tat' || (loc.tt === 'moi' ? !g.trangThai : !!g.trangThai)); });
        var moi = r.ds.filter(function (g) { return !g.trangThai; }).length;
        o.innerHTML = '<div class="gy-loc">' +
          [['moi', 'Chưa trả lời (' + moi + ')'], ['da', 'Đã trả lời'], ['tat', 'Tất cả']].map(function (x) { return '<button type="button" class="gy-chip' + (loc.tt === x[0] ? ' on' : '') + '" data-tt="' + x[0] + '">' + x[1] + '</button>'; }).join('') +
          '<span class="gy-vach"></span>' + [['', 'Mọi loại']].concat(Object.keys(LOAI).map(function (k) { return [k, LOAI[k]]; })).map(function (x) { return '<button type="button" class="gy-chip' + (loc.loai === x[0] ? ' on' : '') + '" data-lo="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div>' +
          (ds.length ? ds.map(function (g) {
            return '<div class="card gy-mot" data-ma="' + esc(g.ma) + '"><div class="gy-dau"><b>' + esc(LOAI[g.loai] || '') + '</b><small>' + (g.vai === 'gv' ? '👩‍🏫 ' : '🧒 ') + esc(g.ten) + (g.lop ? ' · ' + esc(g.lop) : '') + ' · ' + gioDep(g.luc) + '</small></div><p>' + esc(g.noiDung) + '</p>' +
              '<div class="gy-tra">' + Object.keys(NHAN).map(function (k) { return '<button type="button" class="gy-chip' + (g.trangThai === k ? ' on' : '') + '" data-nhan="' + k + '">' + NHAN[k] + '</button>'; }).join('') +
              '<input class="gy-loi" maxlength="200" placeholder="Trả lời 1 câu (không bắt buộc)" value="' + esc(g.traLoi) + '">' +
              (g.vai === 'hs' ? '<label class="gy-vang">🪙 <input type="number" class="gy-th" min="0" max="' + r.thuongMax + '" step="10" value="' + (g.thuong || 0) + '"> vàng</label>' : '') +
              '<button type="button" class="btn gy-luu">Lưu</button></div></div>';
          }).join('') : '<p class="muted">Không có góp ý nào.</p>') + soanGv;
        Array.prototype.forEach.call(o.querySelectorAll('[data-tt]'), function (b) { b.onclick = function () { loc.tt = b.dataset.tt; ve(r); }; });
        Array.prototype.forEach.call(o.querySelectorAll('[data-lo]'), function (b) { b.onclick = function () { loc.loai = b.dataset.lo; ve(r); }; });
        Array.prototype.forEach.call(o.querySelectorAll('.gy-mot'), function (c) {
          var nhan = ((c.querySelector('[data-nhan].on') || {}).dataset || {}).nhan || '';
          Array.prototype.forEach.call(c.querySelectorAll('[data-nhan]'), function (b) {
            b.onclick = function () { nhan = b.dataset.nhan; Array.prototype.forEach.call(c.querySelectorAll('[data-nhan]'), function (x) { x.classList.toggle('on', x === b); }); };
          });
          c.querySelector('.gy-luu').onclick = function () {
            var b = this; if (!nhan) return toast('Chọn nhãn trước nhé.');
            var th = c.querySelector('.gy-th');
            b.disabled = true;
            call('gvGopYTraLoi', [tk, c.dataset.ma, { trangThai: nhan, traLoi: c.querySelector('.gy-loi').value, thuong: th ? th.value : 0 }])
              .then(function (kq) { toast('Đã lưu'); ve(kq); }).catch(function (e) { b.disabled = false; toast(e.message || e); });
          };
        });
        var khung = o.querySelector('.gy-loai') && o.querySelector('.gy-loai').parentNode;
        if (khung) ganSoan(khung, function (x) { return call('gvGopYGui', [tk, x]); });
      };
      call('gvGopYDs', [tk]).then(ve).catch(function (e) { o.textContent = e.message || String(e); });
    }).catch(function (e) { o.textContent = e.message || String(e); });
  }
  return { moHs: moHs, veGv: veGv };
})();

if (GY_MO) {
  /* BỌC gdmVeCaiDat_ (mod_zzgdm.js): thêm dòng góp ý vào cuối hộp ⚙️ Cài đặt của học sinh */
  if (typeof gdmVeCaiDat_ === 'function') {
    var gyGocCaiDat_ = gdmVeCaiDat_;
    gdmVeCaiDat_ = function () {
      gyGocCaiDat_.apply(this, arguments);
      var ds = document.querySelector('#gdmHop .gdm-ds');
      if (!ds || !S.token || !S.data || S.gv) return;
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'gdm-dong gy-cai';
      b.innerHTML = '<span class="sp"><b>📮 Góp ý cho cô</b><small>Báo lỗi, gợi ý, khen app – ý hay được thưởng vàng</small></span><span aria-hidden="true">›</span>';
      b.onclick = function () { gdmDongCaiDat_(); GY.moHs(); };
      ds.appendChild(b);
    };
  }
  if (window.GV && GV.man) {
    GV.man.push({ id: 'gopy', icon: '📮', ten: 'Hòm thư góp ý', ve: GY.veGv });
    if (typeof GVM_ICON_CU !== 'undefined') {
      GVM_ICON_CU.gopy = '<path d="M4 9h16v10H4zM4 9l8 5 8-5M8 9V5h8v4"/>';
      GVM_MOTA.gopy = 'Góp ý của học sinh, giáo viên về app';
    }
  }
}
