/* ---------- Đăng nhập ---------- */
function veDangNhap(loi, cheDoMa) {
  $('nav').classList.add('hide'); $('who').classList.add('hide');
  $('app').dataset.v = 'dn';
  var chon = { ma: doc('ma') || '', ten: doc('ten') || '' };
  var o = '';
  if (cheDoMa) {
    o = '<input id="iMa" class="inp" placeholder="Mã học sinh (VD: HS0001)" autocapitalize="characters" autocomplete="username" style="margin-bottom:10px">';
  } else {
    o = '<select id="iLop" class="inp" style="margin-bottom:10px"><option value="">Chọn lớp…</option></select>' +
      '<div class="dn-ten"><input id="iTen" class="inp" placeholder="Tên em, VD: Minh Anh" autocomplete="off" style="margin-bottom:6px">' +
      '<div id="goiY" class="dn-goiy"></div></div>';
  }
  $('app').innerHTML =
    '<div class="card dn"><div class="dnhero"><span>📚</span><span>🎯</span><span>🏆</span></div>' +
    '<h2>Chào em!</h2><p class="muted small" style="margin:0 0 16px">' + (cheDoMa ? 'Nhập mã học sinh và mã PIN thầy phát.' : 'Chọn lớp, gõ 2 chữ cuối của tên rồi nhập mã PIN.') + '</p>' + o +
    '<input id="iPin" class="inp" placeholder="Mã PIN" inputmode="numeric" type="password" autocomplete="current-password" style="margin:8px 0 14px">' +
    (loi ? '<div class="warn">' + esc(loi) + '</div>' : '') +
    '<button class="btn" id="bDn">Đăng nhập</button>' +
    '<button class="btn ghost" id="bDoi" style="margin-top:10px;border:0;background:none;color:var(--muted)">' + (cheDoMa ? 'Đăng nhập bằng lớp và tên' : 'Đăng nhập bằng mã học sinh') + '</button></div>' +
    '<div class="grid3 nho"><div>📊<b>Học tập</b><span>Điểm, BTVN, vở</span></div><div>📝<b>Luyện đề</b><span>Nhận EXP</span></div><div>🏆<b>Xếp hạng</b><span>Lên cấp</span></div></div>';
  HOOK('sau_ve', 'dn');
  $('bDoi').onclick = function () { veDangNhap('', !cheDoMa); };
  if (cheDoMa) $('iMa').value = chon.ma;
  else ganChonTen_(chon);
  $('bDn').onclick = function () {
    var ma = cheDoMa ? $('iMa').value : chon.ma;
    if (!cheDoMa && (!chon.ma || $('iTen').value.trim() !== chon.ten)) return veLoiDn_('Chạm vào tên em trong danh sách gợi ý.');
    var b = this; b.disabled = true; b.textContent = 'Đang kiểm tra…';
    call('dangNhap', [ma, $('iPin').value]).then(function (r) {
      S.token = r.token; luu('token', r.token); luu('ma', r.ma);
      if (!cheDoMa) { luu('ten', chon.ten); luu('lop', $('iLop').value); }
      taiDuLieu();
    }).catch(function (e) { veDangNhap(e.message || String(e), cheDoMa); });
  };
}
function veLoiDn_(m) {
  var w = document.querySelector('.dn .warn');
  if (!w) { w = document.createElement('div'); w.className = 'warn'; $('bDn').parentNode.insertBefore(w, $('bDn')); }
  w.textContent = m;
}
function ganChonTen_(chon) {
  var sel = $('iLop'), inp = $('iTen'), gy = $('goiY'), hen = null, lan = 0;
  function datLop(ds) {
    var cu = sel.value || doc('lop') || '';
    sel.innerHTML = '<option value="">Chọn lớp…</option>' + ds.map(function (l) { return '<option' + (l === cu ? ' selected' : '') + '>' + esc(l) + '</option>'; }).join('');
  }
  datLop(doc('dsLop') || []);
  call('dsLop', []).then(function (ds) { luu('dsLop', ds); if ($('iLop') === sel) datLop(ds); }).catch(function () { });
  if (chon.ten) inp.value = chon.ten;
  function boChon() { chon.ma = ''; chon.ten = ''; }
  function tim() {
    var q = inp.value.trim(), k = ++lan;
    if (!sel.value) { gy.innerHTML = '<div class="muted small">Chọn lớp trước nhé.</div>'; return; }
    if (q.split(/\s+/).length < 2) { gy.innerHTML = q ? '<div class="muted small">Gõ thêm chữ thứ 2 của tên, VD: Minh Anh.</div>' : ''; return; }
    call('goiYTen', [sel.value, q]).then(function (ds) {
      if (k !== lan) return;
      gy.innerHTML = ds.length ? ds.map(function (h) { return '<button type="button" data-gy="' + esc(h.ma) + '">' + esc(h.ten) + '</button>'; }).join('') :
        '<div class="muted small">Không thấy tên này trong lớp. Thử gõ tên khác hoặc hỏi thầy.</div>';
      Array.prototype.forEach.call(gy.querySelectorAll('[data-gy]'), function (b) {
        b.onclick = function () { chon.ma = b.dataset.gy; chon.ten = b.textContent; inp.value = chon.ten; gy.innerHTML = ''; $('iPin').focus(); };
      });
    }).catch(function () { });
  }
  inp.oninput = function () { boChon(); clearTimeout(hen); hen = setTimeout(tim, 250); };
  sel.onchange = function () { boChon(); inp.value = ''; gy.innerHTML = ''; inp.focus(); };
}
