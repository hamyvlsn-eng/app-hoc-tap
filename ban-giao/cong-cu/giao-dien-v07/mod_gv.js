/* ===== Mô-đun C (v0.7): Trang giáo viên (cộng/trừ điểm lớp, Zoom, lịch sử) ===== */
window.GV = window.GV || {};
GV.man = GV.man || [];
var GVS = { tk: '', ten: '', lops: [], lop: '', ky: 'tuan', tab: 'lop', du: null, chon: {}, nhieu: false, tm: 0, zoom: null, ls: null, toastTm: 0 };

function gvGoi_(fn, args) {
  return call(fn, [GVS.tk].concat(args || [])).then(function (r) { return r; }, function (e) {
    var m = (e && e.message) ? e.message : String(e || '');
    if (m.indexOf('hết hạn') >= 0) { toast('Phiên giáo viên đã hết hạn, đăng nhập lại.'); setTimeout(function () { gvThoat_(); }, 900); }
    throw e;
  });
}
function gvLoi_(e) { toast((e && e.message) ? e.message : String(e || 'Có lỗi, thử lại.')); }
function gvThoat_() {
  luu('gvToken', null); luu('gvTen', null); luu('gvLop', null); luu('gvLopChon', null);
  location.reload();
}

/* ---------- Nút ở màn đăng nhập học sinh + màn đăng nhập giáo viên ---------- */
onHook('sau_ve', function (t) {
  if (t !== 'dn') return;
  var c = document.querySelector('#app .card.dn'); if (!c || c.querySelector('.gv-vao')) return;
  var b = document.createElement('button');
  b.className = 'gv-vao'; b.type = 'button'; b.textContent = '👩‍🏫 Giáo viên đăng nhập';
  b.onclick = function () { gvVeDangNhap_(''); };
  c.appendChild(b);
});

function gvVeDangNhap_(loi) {
  $('nav').classList.add('hide'); $('who').classList.add('hide');
  $('app').dataset.v = 'dn';
  $('app').innerHTML = '<div class="card dn"><div class="dnhero"><span>👩‍🏫</span><span>🐾</span><span>⭐</span></div>' +
    '<h2>Giáo viên đăng nhập</h2><p class="muted small" style="margin:0 0 16px">Nhập tên và mật khẩu giáo viên.</p>' +
    '<input id="gTen" class="inp" placeholder="Mã giáo viên (VD: GV01) hoặc tên" autocomplete="username" autocapitalize="characters" style="margin-bottom:10px">' +
    '<input id="gMk" class="inp" type="password" placeholder="Mật khẩu" autocomplete="current-password" style="margin-bottom:14px">' +
    (loi ? '<div class="warn">' + esc(loi) + '</div>' : '') +
    '<button class="btn" id="gDn">Đăng nhập</button>' +
    '<button class="gv-vao" id="gVe" type="button">← Về trang học sinh</button></div>';
  $('gTen').value = doc('gvTen') || '';
  $('gVe').onclick = function () { veDangNhap(); };
  var xong = function () {
    var t = $('gTen').value.replace(/^\s+|\s+$/g, ''), m = $('gMk').value;
    if (!t || !m) { toast('Nhập đủ tên và mật khẩu.'); return; }
    var b = $('gDn'); b.disabled = true; b.textContent = 'Đang kiểm tra…';
    call('gvDangNhap', [t, m]).then(function (r) {
      luu('gvToken', r.token); luu('gvTen', r.ten || t); luu('gvLop', r.lop || []); luu('gvLopChon', null);
      GV.batDau();
    }, function (e) {
      gvVeDangNhap_((e && e.message) ? e.message : 'Đăng nhập chưa được.');
    });
  };
  $('gDn').onclick = xong;
  $('gMk').onkeydown = function (ev) { if (ev.keyCode === 13) xong(); };
}

/* ---------- Khung giáo viên ---------- */
GV.batDau = function () {
  var tk = doc('gvToken'); if (!tk) return false;
  GVS.tk = tk; GVS.ten = doc('gvTen') || ''; GVS.lop = doc('gvLopChon') || '';
  GVS.lops = (doc('gvLop') || []).filter(function (x) { return x && x !== '*'; });
  if (GVS.lops.indexOf(GVS.lop) < 0) GVS.lop = GVS.lops[0] || '';
  GVS.chon = {}; GVS.nhieu = false; GVS.du = null; GVS.zoom = null; GVS.ls = null; GVS.cdLoai = doc('gvCdLoai') === 'quiz' ? 'quiz' : 'zoom';
  $('who').classList.add('hide');
  $('nav').classList.remove('hide');
  gvVeNav_();
  gvVao_('lop');
  return true;
};

function gvVeNav_() {
  var h = '<button data-gv="lop"><b>🐾</b>Lớp</button><button data-gv="zoom"><b>➕</b>Cộng điểm</button><button data-gv="ls"><b>🕘</b>Lịch sử</button>';
  if (GV.man.length > (GVM_BAT ? 1 : 2)) h += '<button data-gv="them"><b>➕</b>Thêm</button>';
  else GV.man.forEach(function (m) { h += '<button data-gv="man:' + esc(m.id) + '"><b>' + esc(m.icon) + '</b>' + esc(m.ten) + '</button>'; });
  $('nav').innerHTML = '<div>' + h + '</div>';
  gvNutThoatTren_();
  Array.prototype.forEach.call($('nav').querySelectorAll('button'), function (b) {
    b.onclick = function () {
      if (b.dataset.gv === 'thoat') { if (confirm('Thoát trang giáo viên?')) gvThoat_(); return; }
      gvVao_(b.dataset.gv);
    };
  });
}

/* nút Thoát đặt trên thanh đầu trang (cạnh nút âm thanh / sáng tối), không nằm ở thanh mục */
function gvNutThoatTren_() {
  var br = document.querySelector('.brand'); if (!br || br.querySelector('.gv-thoat-tren')) return;
  var n = document.createElement('button');
  n.type = 'button'; n.className = 'gv-thoat-tren'; n.innerHTML = '<span>🚪</span>Thoát'; n.title = 'Thoát trang giáo viên';
  n.onclick = function () { if (confirm('Thoát trang giáo viên?')) gvThoat_(); };
  br.appendChild(n);   /* ngoài cùng bên phải, sau nút sáng / tối */
  br.classList.add('co-thoat');
}

function gvVao_(tab) {
  if (GVS.tm) { clearInterval(GVS.tm); GVS.tm = 0; }
  GVS.tab = tab;
  Array.prototype.forEach.call($('nav').querySelectorAll('button'), function (b) {
    b.classList.toggle('on', b.dataset.gv === tab || (tab.indexOf('man:') === 0 && b.dataset.gv === 'them'));
  });
  $('app').dataset.v = 'gv';
  if (tab === 'lop') gvVeLop_();
  else if (tab === 'zoom') gvVeZoom_();
  else if (tab === 'ls') gvVeLichSu_();
  else if (tab === 'them') gvVeThem_();
  else if (tab.indexOf('man:') === 0) gvVeMan_(tab.slice(4));
  window.scrollTo(0, 0);
}

function gvChonLop_(id) {
  if (GVS.lops.length < 2) return '<span class="gv-lopten">🏫 ' + esc(GVS.lop || 'Chưa có lớp') + '</span>';
  return '<select class="gv-sel" id="' + id + '">' + GVS.lops.map(function (l) {
    return '<option value="' + esc(l) + '"' + (l === GVS.lop ? ' selected' : '') + '>' + esc(l) + '</option>';
  }).join('') + '</select>';
}
function gvGanLop_(id, xong) {
  var s = $(id); if (!s) return;
  s.onchange = function () { GVS.lop = s.value; luu('gvLopChon', GVS.lop); GVS.du = null; GVS.chon = {}; GVS.zoom = null; GVS.ls = null; xong(); };
}
function gvTop_(tieu, idSel) {
  return '<div class="gv-top"><div class="gv-ten"><small>👩‍🏫 ' + esc(GVS.ten) + '</small><h2>' + tieu + '</h2></div><div class="gv-chonlop">' + (GVS.lops.length < 2 ? '' : '<label for="' + idSel + '">🏫 Chọn lớp</label>') + gvChonLop_(idSel) + '</div></div>';
}

/* ---------- Màn Lớp ---------- */
function gvLvSvg_(it) {
  try {
    if (it.linhVat && window.LVH && LVH.evo && window.lvMuc) return LVH.evo(it.linhVat, 'base', lvMuc(it.cap));
  } catch (e) { }
  return '<span class="gv-egg">🥚</span>';
}

function gvVeLop_() {
  var h = gvTop_('Điểm lớp', 'gvSelL') + '<div id="gvChao"></div><div id="gvNhac"></div>' +
    '<div class="seg" id="gvKy"><button data-k="tuan">Tuần</button><button data-k="thang">Tháng</button><button data-k="tong">Tổng</button></div>' +
    '<div class="gv-bar" id="gvBar"></div><div id="gvLuoi" class="gv-luoi"><div class="spin">Đang tải lớp…</div></div>';
  $('app').innerHTML = h;
  gvGanLop_('gvSelL', gvVeLop_);
  Array.prototype.forEach.call($('gvKy').querySelectorAll('button'), function (b) {
    b.classList.toggle('on', b.dataset.k === GVS.ky);
    b.onclick = function () { GVS.ky = b.dataset.k; GVS.du = null; gvVeLop_(); };
  });
  $('gvLuoi').onclick = gvBamLuoi_;
  gvNapNhac_();
  if (typeof gvNapChao_ === 'function') gvNapChao_();
  gvTaiLop_(false);
  GVS.tm = setInterval(function () {
    if (document.hidden || GVS.tab !== 'lop' || $('gvBang')) return;
    gvTaiLop_(true);
  }, 30000);
}

function gvTaiLop_(nen) {
  if (!GVS.lop) { $('gvLuoi').innerHTML = '<div class="warn">Tài khoản này chưa có lớp nào.</div>'; return; }
  var lop = GVS.lop, ky = GVS.ky;
  gvGoi_('gvLop', [lop, ky]).then(function (r) {
    if (GVS.tab !== 'lop' || lop !== GVS.lop || ky !== GVS.ky) return;
    GVS.du = r;
    var alive = {}; (r.ds || []).forEach(function (x) { alive[x.ma] = 1; });
    Object.keys(GVS.chon).forEach(function (m) { if (!alive[m]) delete GVS.chon[m]; });
    gvVeLuoi_();
  }, function (e) { if (!nen) { $('gvLuoi').innerHTML = '<div class="warn">' + esc((e && e.message) || 'Không tải được lớp.') + '</div>'; } });
}

/* ---------- Tìm em theo tên gõ tay (bỏ dấu, khớp họ tên / tên hiển thị / một phần tên) ---------- */
function gvBoDau_(s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/\s+/g, ' ').trim(); }
function gvTimEm_(chu, ds) {
  var k = gvBoDau_(chu); if (!k) return null;
  var bac = [
    function (x) { return gvBoDau_(x.ten) === k || gvBoDau_(x.hoTen) === k; },
    function (x) { return (' ' + gvBoDau_(x.hoTen) + ' ').indexOf(' ' + k + ' ') >= 0 || (' ' + gvBoDau_(x.ten) + ' ').indexOf(' ' + k + ' ') >= 0; },
    function (x) { return gvBoDau_(x.hoTen).indexOf(k) >= 0 || gvBoDau_(x.ten).indexOf(k) >= 0; }
  ];
  for (var i = 0; i < bac.length; i++) {
    var kq = ds.filter(bac[i]);
    if (kq.length === 1) return kq[0];
    if (kq.length > 1) return { trung: kq };
  }
  return null;
}
function gvDsGoiY_(id, ds) {
  return '<datalist id="' + id + '">' + ds.map(function (x) {
    return '<option value="' + esc(x.ten) + '">' + esc(x.hoTen && x.hoTen !== x.ten ? x.hoTen : '') + '</option>';
  }).join('') + '</datalist>';
}

function gvSoChon_() { return Object.keys(GVS.chon).length; }

function gvVeLuoi_() {
  var d = GVS.du; if (!d || !$('gvLuoi')) return;
  var ds = d.ds || [];
  var bar = '<button class="gv-nut' + (GVS.nhieu ? ' on' : '') + '" id="gvNhieu">' + (GVS.nhieu ? '✅ Đang chọn nhiều' : '☑️ Chọn nhiều') + '</button>' +
    (GVS.nhieu || d.tuDong === false ? '' : '<button class="gv-nut gv-td" id="gvTuDong" title="Đọc lại Sheet lớp, cộng điểm danh/BTVN/vở/quiz/KT/luyện đề">🔄 Cập nhật điểm tự động</button>');
  if (GVS.nhieu) {
    bar += '<span class="gv-dem">Đã chọn <b>' + gvSoChon_() + '</b></span>' +
      '<button class="gv-nut" id="gvHet">Chọn hết</button><button class="gv-nut" id="gvBo">Bỏ chọn</button>' +
      '<button class="gv-nut gv-chinh" id="gvCongN"' + (gvSoChon_() ? '' : ' disabled') + '>➕ Cộng điểm</button>';
  }
  bar += '<button class="gv-nut gv-ch" id="gvChuong" title="Chọn các chương lớp đã học: học sinh chỉ luyện đề trong các chương này">📚 Chương đã học</button>';
  bar += '<div class="gv-go"><input class="inp" id="gvGoTen" list="gvGoDs" placeholder="✍️ Gõ tên rồi Enter để chọn (gõ nhiều tên, cách nhau dấu phẩy)" autocomplete="off">' + gvDsGoiY_('gvGoDs', ds) + '</div>';
  $('gvBar').innerHTML = bar;
  if ($('gvChuong')) $('gvChuong').onclick = gvMoChuong_;
  gvThieuCh_();
  var go = $('gvGoTen');
  var chonTen = function (chu) {
    var phan = String(chu || '').split(/[,;\n]+/).map(function (x) { return x.trim(); }).filter(String), duoc = 0, loi = [];
    phan.forEach(function (p) {
      var e = gvTimEm_(p, ds);
      if (e && e.ma) { GVS.chon[e.ma] = 1; duoc++; }
      else loi.push(p + (e && e.trung ? ' (trùng ' + e.trung.length + ' em, gõ thêm họ)' : ' (không thấy)'));
    });
    if (duoc) GVS.nhieu = true;
    if (loi.length) toast('⚠️ ' + loi.join(', '));
    return duoc;
  };
  go.onkeydown = function (ev) {
    if (ev.key !== 'Enter') return;
    ev.preventDefault();
    if (chonTen(go.value)) { gvVeLuoi_(); if ($('gvGoTen')) $('gvGoTen').focus(); }
  };
  go.oninput = function () {   /* chọn từ gợi ý thì chọn ngay */
    var v = go.value;
    if (ds.some(function (x) { return x.ten === v; }) && chonTen(v)) { gvVeLuoi_(); if ($('gvGoTen')) $('gvGoTen').focus(); }
  };
  $('gvNhieu').onclick = function () { GVS.nhieu = !GVS.nhieu; GVS.chon = {}; gvVeLuoi_(); };
  if ($('gvTuDong')) $('gvTuDong').onclick = gvCapNhatTuDong_;
  if (GVS.nhieu) {
    $('gvHet').onclick = function () { ds.forEach(function (x) { GVS.chon[x.ma] = 1; }); gvVeLuoi_(); };
    $('gvBo').onclick = function () { GVS.chon = {}; gvVeLuoi_(); };
    $('gvCongN').onclick = function () {
      var l = Object.keys(GVS.chon); if (!l.length) return;
      gvMoBang_(l, l.length + ' em đã chọn');
    };
  }
  var h = '<button class="gv-o gv-lop" data-ma="*LOP*"><span class="gv-lv">🏫</span><b>Cả lớp</b><span class="gv-bd' + (d.tongLop < 0 ? ' neg' : '') + '">' + (d.tongLop == null ? ds.length : d.tongLop) + '</span></button>';
  ds.forEach(function (x) {
    var d0 = Number(x.diem) || 0, sz = 54 + Math.min(Number(x.cap) || 0, 8) * 5;
    h += '<button class="gv-o' + (GVS.chon[x.ma] ? ' chon' : '') + (x.chuaVao ? ' gv-chua' : '') + '" data-ma="' + esc(x.ma) + '"' + (x.chuaVao ? ' title="Em chưa đăng nhập app lần nào"' : '') + '>' +
      '<span class="gv-lv" style="width:' + sz + '%">' + gvLvSvg_(x) + '</span>' +
      '<b>' + esc(x.ten) + '</b>' + gvChuoiSvg_(x.chuoi) + '<span class="gv-bd' + (d0 < 0 ? ' neg' : '') + '">' + (d0 > 0 ? '+' : (d0 < 0 ? '−' : '')) + Math.abs(d0) + '</span>' +
      (x.chuaVao ? '<span class="gv-chua-n">Chưa đăng nhập</span>' : '') +
      (GVS.chon[x.ma] ? '<i class="gv-tick">✓</i>' : '') + '</button>';
  });
  if (!ds.length) h += '<div class="warn" style="grid-column:1/-1">Lớp chưa có học sinh.</div>';
  $('gvLuoi').innerHTML = h;
}

/** Nút "Cập nhật điểm tự động": đọc lại Sheet lớp đang chọn rồi cộng điểm theo QuyTacDiem. */
function gvCapNhatTuDong_() {
  var b = $('gvTuDong'), lop = GVS.lop; if (!b || !lop) return;
  var tra = function () { if ($('gvTuDong')) { $('gvTuDong').disabled = false; $('gvTuDong').textContent = '🔄 Cập nhật điểm tự động'; } };
  b.disabled = true; b.textContent = '⏳ Đang đọc Sheet lớp…';
  gvGoi_('gvCapNhatNgay', [lop]).then(function (r) {
    var m = r.moi ? '🤖 Đã cộng ' + r.moi + ' lượt điểm tự động' : '🤖 Không có điểm tự động mới';
    if (r.go) m += ' · gỡ ' + r.go + ' lượt (Sheet đã sửa)';
    toast(m);
    if (r.loi && r.loi.length) setTimeout(function () { toast('⚠️ ' + r.loi[0]); }, 2500);
    GVS.ls = null;
    tra();
    if (lop === GVS.lop && GVS.tab === 'lop') gvTaiLop_(true);
  }, function (e) { tra(); gvLoi_(e); });
}

function gvTenEm_(ma) {
  var l = (GVS.du && GVS.du.ds) || [];
  for (var i = 0; i < l.length; i++) if (l[i].ma === ma) return l[i].ten;
  return ma;
}

function gvBamLuoi_(ev) {
  var t = ev.target; while (t && t !== this && !(t.dataset && t.dataset.ma)) t = t.parentNode;
  if (!t || t === this) return;
  var ma = t.dataset.ma;
  if (ma === '*LOP*') { gvMoBang_(['*LOP*'], 'Cả lớp (' + ((GVS.du && GVS.du.ds && GVS.du.ds.length) || 0) + ' em)'); return; }
  if (GVS.nhieu) {
    if (GVS.chon[ma]) delete GVS.chon[ma]; else GVS.chon[ma] = 1;
    gvVeLuoi_(); return;
  }
  gvMoBang_([ma], gvTenEm_(ma));
}

/* ---------- Bảng cộng/trừ ---------- */
function gvMoBang_(dsMa, tieu) {
  var d = GVS.du || {}, loai = d.loai || [];
  var cong = loai.filter(function (l) { return Number(l.diem) >= 0; }), tru = loai.filter(function (l) { return Number(l.diem) < 0; });
  var nut = function (l) {
    var dg = Number(l.diem);
    return '<button class="gv-l' + (dg < 0 ? ' tru' : '') + '" data-ma="' + esc(l.ma) + '"><span>' + esc(l.icon) + '</span><b>' + esc(l.ten) + '</b><em>' + (dg > 0 ? '+' : '−') + Math.abs(dg) + '</em></button>';
  };
  var em = null;
  if (dsMa.length === 1 && dsMa[0] !== '*LOP*') (d.ds || []).forEach(function (x) { if (x.ma === dsMa[0]) em = x; });
  var o = document.createElement('div'); o.className = 'gv-bk'; o.id = 'gvBang';
  o.innerHTML = '<div class="gv-sh"><div class="gv-sh-top"><h3>' + esc(tieu) + '</h3><button class="gv-x" id="gvX" aria-label="Đóng">✕</button></div>' +
    '<div class="seg gv-sh-tab"><button class="on" data-tb="diem">➕ Cho điểm</button><button data-tb="tin">💬 Gửi tin nhắn</button>' + (em ? '<button data-tb="ten">😊 Tùy chỉnh</button>' : '') + '</div>' +
    '<div id="gvTbTin" class="hide"><textarea class="inp" id="gvTin" rows="4" maxlength="500" placeholder="Gõ tin nhắn cho ' + (em ? esc(em.ten) : 'các em') + '…"></textarea>' +
    '<div class="muted small">Em thấy tin ở mục Tôi (máy bật thông báo thì được báo ngay).</div><button type="button" class="gv-nut gv-chinh" id="gvTinGui">📨 Gửi</button></div>' +
    (em ? '<div id="gvTbTen" class="hide"></div>' : '') +
    '<div id="gvTbDiem"><div class="gv-2c"><div><div class="gv-ct cong">➕ Cộng</div>' + cong.map(nut).join('') + '</div>' +
    '<div><div class="gv-ct tru">➖ Trừ</div>' + tru.map(nut).join('') + '</div></div>' +
    '<input class="inp" id="gvGc" placeholder="Ghi chú (không bắt buộc)" maxlength="80">' +
    '<div class="gv-tuy"><input class="inp" id="gvSo" type="number" min="1" max="20" value="1" inputmode="numeric"><button class="gv-nut gv-chinh" id="gvTC">➕ Cộng</button><button class="gv-nut gv-do" id="gvTT">➖ Trừ</button></div></div></div>';
  document.body.appendChild(o);
  if (em) gvGanTuyChinh_(o, em, function (tenMoi) { tieu = tenMoi; o.querySelector('h3').textContent = tenMoi; });
  gvGanTab_(o);
  gvGanTin_(o, dsMa);
  var dong = function () { if (o.parentNode) o.parentNode.removeChild(o); };
  o.onclick = function (ev) { if (ev.target === o) dong(); };
  $('gvX').onclick = dong;
  Array.prototype.forEach.call(o.querySelectorAll('.gv-l'), function (b) {
    b.onclick = function () {
      var l = null; loai.forEach(function (x) { if (x.ma === b.dataset.ma) l = x; });
      if (!l) return;
      var gc = o.querySelector('#gvGc').value; dong(); gvLamCong_(dsMa, l.ma, Number(l.diem), '', l.icon, l.ten, gc);
    };
  });
  var tuy = function (dau) {
    var n = Math.round(Number($('gvSo').value));
    if (!n || n < 1 || n > 50) { toast('Nhập số điểm từ 1 đến 50.'); return; }
    var gc = $('gvGc').value; dong();
    gvLamCong_(dsMa, '', dau * n, '', dau > 0 ? '➕' : '➖', gc || 'Điểm tuỳ ý', gc);
  };
  $('gvTC').onclick = function () { tuy(1); };
  $('gvTT').onclick = function () { tuy(-1); };
}

/* Tab Tùy chỉnh: tên gọi của 1 em (để trống / giữ nguyên = tên mặc định; trùng tên thì app tự thêm họ) */
function gvGanTuyChinh_(o, em, doiTieu) {
  var w = String(em.hoTen || '').split(/\s+/).filter(String), macDinh = w.slice(-2).join(' ');
  var trung = !!em.hoTen && !em.tenGoi && gvBoDau_(em.ten) !== gvBoDau_(macDinh);
  var ve = function () {
    var t = o.querySelector('#gvTbTen');
    t.innerHTML = '<div class="gv-tc"><div class="gv-tc-av">' + gvLvSvg_(em) + '</div>' +
      (trung ? '<div class="warn small">⚠️ Tên <b>' + esc(macDinh) + '</b> trùng với bạn khác trong lớp nên app đã tự thêm họ. Thầy cô có thể đặt biệt danh cho dễ nhận.</div>' : '') +
      '<label class="de-lb">Tên gọi / biệt danh<input class="inp" id="gvTcTen" maxlength="40" value="' + esc(em.tenGoi || em.ten) + '"></label>' +
      '<label class="de-lb">Họ tên đầy đủ (theo Sheet lớp)<input class="inp" value="' + esc(em.hoTen || '') + '" disabled></label>' +
      '<div class="muted small">Không sửa thì giữ tên như cũ. Tên gọi hiện trên lưới lớp, bảng xếp hạng và lịch sử.</div>' +
      '<div class="gv-tc-nut">' + (em.tenGoi ? '<button class="gv-nut" id="gvTcMd">↺ Về tên mặc định</button>' : '<span></span>') +
      '<button class="gv-nut gv-chinh" id="gvTcLuu">💾 Lưu</button></div></div>';
    var luu = function (ten) {
      var b = o.querySelector('#gvTcLuu'); if (b) { b.disabled = true; b.textContent = 'Đang lưu…'; }
      gvGoi_('gvDoiTen', [GVS.lop, em.ma, ten]).then(function (r) {
        em.ten = r.ten; em.tenGoi = r.tenGoi; trung = !r.tenGoi && gvBoDau_(r.ten) !== gvBoDau_(macDinh);
        toast('✅ Đã lưu tên: ' + r.ten); doiTieu(r.ten); ve(); gvVeLuoi_(); GVS.ls = null;
      }, function (e) { if (b) { b.disabled = false; b.textContent = '💾 Lưu'; } gvLoi_(e); });
    };
    o.querySelector('#gvTcLuu').onclick = function () {
      var v = o.querySelector('#gvTcTen').value.replace(/\s+/g, ' ').trim();
      if (v === (em.tenGoi || em.ten)) { toast('Tên không đổi.'); return; }
      luu(!v || (!em.tenGoi && v === em.ten) ? '' : v);
    };
    if (o.querySelector('#gvTcMd')) o.querySelector('#gvTcMd').onclick = function () { luu(''); };
  };
  ve();
}

function gvGanTab_(o) {
  Array.prototype.forEach.call(o.querySelectorAll('[data-tb]'), function (b) {
    b.onclick = function () {
      Array.prototype.forEach.call(o.querySelectorAll('[data-tb]'), function (x) { x.classList.toggle('on', x === b); });
      [['gvTbDiem', 'diem'], ['gvTbTin', 'tin'], ['gvTbTen', 'ten']].forEach(function (p) {
        var x = o.querySelector('#' + p[0]); if (x) x.classList.toggle('hide', b.dataset.tb !== p[1]);
      });
    };
  });
}

/* Tab Gửi tin nhắn: 1 em, các em đã chọn hoặc cả lớp */
function gvGanTin_(o, dsMa) {
  var nut = o.querySelector('#gvTinGui'), lop = GVS.lop;
  nut.onclick = function () {
    var nd = o.querySelector('#gvTin').value.replace(/\s+/g, ' ').trim();
    if (!nd) { toast('Thầy cô gõ tin nhắn trước nhé.'); return; }
    if (dsMa[0] === '*LOP*' && !confirm('Gửi tin nhắn cho cả lớp ' + lop + '?')) return;
    nut.disabled = true; nut.textContent = 'Đang gửi…';
    gvGoi_('gvGuiTin', [lop, dsMa, nd]).then(function (r) {
      toast('📨 Đã gửi tin nhắn cho ' + r.so + ' em.');
      if (o.parentNode) o.parentNode.removeChild(o);
    }, function (e) { nut.disabled = false; nut.textContent = '📨 Gửi'; gvLoi_(e); });
  };
}

/* ---------- Chương đã học của lớp (học sinh chỉ luyện các chương này) ---------- */
/* Lớp chưa có tiến trình học (chưa tích chương, Kế hoạch dạy học chưa có lịch): nút Chương đã học nhấp nháy, ô chọn lớp có ⚠️.
   Học sinh lớp đó tạm dùng tiến trình của lớp gần nhất (máy chủ: cmBanDung_). */
function gvThieuCh_(moi) {
  var ve = function () {
    var m = GVS.thieuCh || {}, b = $('gvChuong');
    if (b) { b.classList.toggle('gv-nhay', m.hasOwnProperty(GVS.lop)); b.title = m.hasOwnProperty(GVS.lop) ? 'Lớp chưa có tiến trình học' + (m[GVS.lop] ? ': học sinh đang dùng tạm của lớp ' + m[GVS.lop] : '') + '. Bấm để tích chương đã học.' : 'Chọn các chương lớp đã học: học sinh chỉ luyện đề trong các chương này'; }
    Array.prototype.forEach.call(document.querySelectorAll('.gv-sel option'), function (o) { o.textContent = (m.hasOwnProperty(o.value) ? '⚠️ ' : '') + o.value; });
  };
  if (GVS.thieuCh && !moi && Date.now() - (GVS.thieuChLuc || 0) < 600000) { ve(); return; }
  gvGoi_('gvLopThieuChuong', []).then(function (r) { GVS.thieuCh = r || {}; GVS.thieuChLuc = Date.now(); ve(); }, function () { });
}
function gvMoChuong_() {
  var o = document.createElement('div'); o.className = 'gv-bk'; o.id = 'gvBangCh';
  o.innerHTML = '<div class="gv-sh"><div class="gv-sh-top"><h3>📚 Chương đã học · ' + esc(GVS.lop) + '</h3><button class="gv-x" aria-label="Đóng">✕</button></div><div id="gvChNd"><div class="spin">Đang tải…</div></div></div>';
  document.body.appendChild(o);
  var dong = function () { if (o.parentNode) o.parentNode.removeChild(o); };
  o.querySelector('.gv-x').onclick = dong;
  o.onclick = function (e) { if (e.target === o) dong(); };
  var ve = function (r) {
    var nd = o.querySelector('#gvChNd'), coGoiY = r.ds.some(function (x) { return x.goiY; });
    var h = '<p class="muted small">Tích các chương lớp đã học: học sinh lớp này chỉ thấy và chỉ được ra đề (kể cả đề tổng hợp) trong các chương đã tích. ' +
      'Môn nào không tích chương nào thì vẫn mở hết như cũ.</p>';
    if (r.thieu) h += '<div class="gv-chmuon">⚠️ <b>Lớp chưa có tiến trình học.</b> ' + (r.muon ? 'Học sinh đang tạm dùng tiến trình của lớp <b>' + esc(r.muon) + '</b>.' : 'Chưa có lớp nào gần để mượn nên học sinh đang được luyện mọi chương.') + ' Tích các chương lớp đã học rồi bấm Lưu để dùng riêng.</div>';
    if (coGoiY) h += '<div class="gv-chgy">📅 <b>Theo kế hoạch dạy học</b>, lớp đã học tới hôm nay các chương có dấu <span class="gv-chtag">kế hoạch</span>' +
      (r.goiYLuc ? ' (đọc lúc ' + esc(r.goiYLuc) + ')' : '') + '.</div>';
    else if (!r.coKeHoach) h += '<div class="muted small">Chưa nối Sheet kế hoạch dạy học nên chưa có gợi ý.</div>';
    r.mons.forEach(function (m) {
      var ds = r.ds.filter(function (x) { return x.mon === m; });
      if (!ds.length) return;
      h += '<h4 class="gv-chmon">' + esc(m) + '</h4>' + ds.map(function (x) {
        var k = r.ds.indexOf(x), bai = x.bai || [];
        return '<div class="gv-chk" data-k="' + k + '"><div class="gv-chd"><input type="checkbox" class="gv-chc"' + (x.mo ? ' checked' : '') + '>' +
          '<span class="sp"><b>' + esc(x.ten) + '</b><small>' + (x.soCau ? x.soCau + ' câu trong kho' : 'chưa có câu') + (x.chuaGan ? ' (' + x.chuaGan + ' câu chưa gắn bài)' : '') +
          (x.sgk ? '' : ' · ngoài mục lục SGK') + (x.baiGoiY ? ' · đã dạy: ' + esc(x.baiGoiY) : '') + '</small></span>' +
          (x.goiY ? '<span class="gv-chtag">kế hoạch</span>' : '') + (bai.length ? '<button type="button" class="gv-chx">' + bai.length + ' bài ▾</button>' : '') + '</div>' +
          (bai.length ? '<div class="gv-chb hide">' + bai.map(function (b, j) {
            return '<label class="gv-chbi"><input type="checkbox" class="gv-cbb" data-j="' + j + '"' + (b.mo ? ' checked' : '') + '><span class="sp">' + esc(b.ten) +
              '<small>' + (b.soCau ? b.soCau + ' câu' : 'chưa có câu') + '</small></span>' + (b.goiY ? '<span class="gv-chtag">kế hoạch</span>' : '') + '</label>';
          }).join('') + '</div>' : '') + '</div>';
      }).join('');
    });
    h += '<div class="gv-chnut">' + (coGoiY ? '<button class="gv-nut" id="gvChGy">📅 Theo kế hoạch</button>' : '') +
      '<button class="gv-nut" id="gvChHet">Mở hết</button><button class="gv-nut gv-chinh" id="gvChLuu">💾 Lưu</button></div>';
    nd.innerHTML = h;
    var khoi = nd.querySelectorAll('.gv-chk');
    var dongBo = function (kb) {   /* ô chương: tích khi có bài tích, gạch ngang khi tích một phần */
      var cc = kb.querySelector('.gv-chc'), bb = kb.querySelectorAll('.gv-cbb'); if (!bb.length) return;
      var n = 0; Array.prototype.forEach.call(bb, function (b) { if (b.checked) n++; });
      cc.checked = n > 0; cc.indeterminate = n > 0 && n < bb.length;
    };
    Array.prototype.forEach.call(khoi, function (kb) {
      var cc = kb.querySelector('.gv-chc'), bb = kb.querySelectorAll('.gv-cbb'), nx = kb.querySelector('.gv-chx');
      cc.onchange = function () { Array.prototype.forEach.call(bb, function (b) { b.checked = cc.checked; }); cc.indeterminate = false; };
      Array.prototype.forEach.call(bb, function (b) { b.onchange = function () { dongBo(kb); }; });
      if (nx) nx.onclick = function () { var d = kb.querySelector('.gv-chb'); d.classList.toggle('hide'); nx.textContent = bb.length + ' bài ' + (d.classList.contains('hide') ? '▾' : '▴'); };
      dongBo(kb);
    });
    if ($('gvChGy')) $('gvChGy').onclick = function () {
      Array.prototype.forEach.call(khoi, function (kb) {
        var x = r.ds[+kb.dataset.k], bb = kb.querySelectorAll('.gv-cbb');
        kb.querySelector('.gv-chc').checked = !!x.goiY;
        Array.prototype.forEach.call(bb, function (b) { b.checked = !!x.goiY && !!(x.bai[+b.dataset.j] || {}).goiY; });
        dongBo(kb);
      });
      toast('Đã tích theo kế hoạch. Bấm Lưu để áp dụng.');
    };
    $('gvChHet').onclick = function () {
      Array.prototype.forEach.call(nd.querySelectorAll('input[type=checkbox]'), function (c) { c.checked = false; c.indeterminate = false; });
      toast('Bỏ tích hết = mở mọi chương. Bấm Lưu để áp dụng.');
    };
    $('gvChLuu').onclick = function () {
      var mo = [];
      Array.prototype.forEach.call(khoi, function (kb) {
        var x = r.ds[+kb.dataset.k], bb = kb.querySelectorAll('.gv-cbb'), co = [];
        if (!kb.querySelector('.gv-chc').checked) return;
        Array.prototype.forEach.call(bb, function (b) { if (b.checked) co.push(x.bai[+b.dataset.j].ten); });
        mo.push(co.length && co.length < bb.length ? { ten: x.ten, mon: x.mon, bai: co } : { ten: x.ten, mon: x.mon });
      });
      var b = this; b.disabled = true; b.textContent = 'Đang lưu…';
      gvGoi_('gvChuongLuu', [GVS.lop, mo]).then(function (r2) {
        toast(mo.length ? '✅ Đã mở ' + mo.length + ' chương cho lớp ' + GVS.lop : '✅ Lớp ' + GVS.lop + ' được luyện mọi chương'); ve(r2); gvThieuCh_(true);
      }, function (e) { b.disabled = false; b.textContent = '💾 Lưu'; gvLoi_(e); });
    };
  };
  gvGoi_('gvChuongLop', [GVS.lop]).then(ve, function (e) { dong(); gvLoi_(e); });
}

function gvApDung_(dsMa, diem, dau) {
  var d = GVS.du; if (!d) return;
  var ca = dsMa.length === 1 && dsMa[0] === '*LOP*', n = 0, set = {};
  dsMa.forEach(function (m) { set[m] = 1; });
  (d.ds || []).forEach(function (x) { if (ca || set[x.ma]) { x.diem = (Number(x.diem) || 0) + diem * dau; n++; } });
  if (d.tongLop != null) d.tongLop = (Number(d.tongLop) || 0) + diem * dau * n;
}

function gvLamCong_(dsMa, maLoai, diem, x, icon, ten, ghiChu) {
  var lop = GVS.lop, ky = GVS.ky;
  gvApDung_(dsMa, diem, 1); gvVeLuoi_();
  var ai = (dsMa.length === 1 && dsMa[0] === '*LOP*') ? 'cả lớp' : (dsMa.length === 1 ? gvTenEm_(dsMa[0]) : dsMa.length + ' em');
  gvGoi_('gvCong', [lop, dsMa, maLoai, diem, ghiChu || '']).then(function (r) {
    gvToastHoan_('✅ ' + (diem > 0 ? '+' : '−') + Math.abs(diem) + ' ' + ten + ' cho ' + ai, function () {
      gvGoi_('gvHoanTac', [r.maLan]).then(function () {
        gvApDung_(dsMa, diem, -1); gvVeLuoi_(); toast('↩️ Đã hoàn tác');
        gvTaiLop_(true);
      }, gvLoi_);
    });
    GVS.chon = {}; if (GVS.nhieu) GVS.nhieu = false;
    gvTaiLop_(true);
  }, function (e) { gvApDung_(dsMa, diem, -1); gvVeLuoi_(); gvLoi_(e); });
}

function gvToastHoan_(msg, hoan) {
  var c = $('gvToast'); if (c) c.parentNode.removeChild(c);
  if (GVS.toastTm) clearTimeout(GVS.toastTm);
  var t = document.createElement('div'); t.className = 'gv-toast'; t.id = 'gvToast';
  t.innerHTML = '<span>' + esc(msg) + '</span><button type="button">↩️ Hoàn tác</button>';
  document.body.appendChild(t);
  var go = function () { if (t.parentNode) t.parentNode.removeChild(t); };
  t.querySelector('button').onclick = function () { go(); hoan(); };
  GVS.toastTm = setTimeout(go, 10000);
}

/* thầy cô gán tên Zoom / tên quiz cho một em → nhớ ngay trên máy chủ, lần sau tự ghép (cả lớp khác em đó học) */
function gvNhoTen_(inp) {
  var hang = inp.closest('.gv-zr'); if (!hang || hang.classList.contains('gv-lenh')) return;
  var tenEl = hang.querySelector('.gv-zt b'), ten = tenEl ? tenEl.textContent.trim() : '';
  var ma = inp.dataset.ma || '';
  if (!ten || inp.dataset.daNho === ma) return;
  if (!ma && inp.value.trim()) return;
  inp.dataset.daNho = ma;
  gvGoi_('gvBiDanhNho', [GVS.lop, ten, ma]).then(function () {
    var cg = hang.querySelector('.gv-cg');
    if (cg && ma) { cg.textContent = 'đã nhớ'; cg.className = 'gv-cg'; }
  }, function () { inp.dataset.daNho = ''; });
}

/* ---------- Màn Cộng điểm: chọn nguồn (chat Zoom / kết quả quiz) ---------- */
function gvCdChon_(loai) {
  return '<div class="seg gv-cd" role="tablist">' +
    '<button type="button" data-cd="zoom" class="' + (loai === 'zoom' ? 'on' : '') + '">💬 Chat Zoom</button>' +
    '<button type="button" data-cd="quiz" class="' + (loai === 'quiz' ? 'on' : '') + '">🎯 Quiz</button></div>';
}
document.addEventListener('click', function (e) {
  var b = e.target && e.target.closest ? e.target.closest('[data-cd]') : null;
  if (!b || GVS.tab !== 'zoom') return;
  if (GVS.cdLoai === b.dataset.cd || (!GVS.cdLoai && b.dataset.cd === 'zoom')) return;
  GVS.cdLoai = b.dataset.cd; luu('gvCdLoai', GVS.cdLoai); gvVeZoom_(); window.scrollTo(0, 0);
});

/* ---------- Màn Zoom ---------- */
function gvVeZoom_() {
  var z = GVS.zoom;
  if (GVS.cdLoai === 'quiz' && typeof gvVeQuiz_ === 'function') { gvVeQuiz_(); return; }
  var h = gvTop_('Cộng điểm', 'gvSelZ') + gvCdChon_('zoom') +
    '<div class="card"><p class="muted small" style="margin:0 0 10px">Chọn file chat Zoom (.txt) hoặc dán nội dung vào ô dưới. ' +
    'App tự nhận ra tin <b>trả lời</b> (đáp án A–D, Đ/S, số, câu trả lời ngay sau câu hỏi của thầy cô) và bỏ tin <b>nói chuyện riêng</b> (cô ơi, em xong rồi, hỏi việc khác…) cùng tin spam. ' +
    'Trong giờ học thầy/cô gõ <b>-1 Minh Anh nói chuyện</b> hoặc <b>+2 Gia Bảo: trả lời hay</b> vào chat, app sẽ đọc ra ở đây.</p>' +
    '<label class="gv-nut gv-file">📂 Chọn file .txt<input type="file" id="gvFile" accept=".txt" class="hide"></label>' +
    '<textarea id="gvTxt" class="inp gv-ta" placeholder="Hoặc dán nội dung chat Zoom vào đây…"></textarea>' +
    '<button class="btn" id="gvDoc" style="margin-top:10px">Đọc file</button></div><div id="gvKq"></div>';
  $('app').innerHTML = h;
  gvGanLop_('gvSelZ', gvVeZoom_);
  if (z) { $('gvTxt').value = z.nd; if (z.r && z.lop === GVS.lop) gvVeBangZoom_(); }
  $('gvFile').onchange = function () {
    var f = this.files && this.files[0]; if (!f) return;
    /* Zoom lưu file chat ngay trong buổi học → ngày lưu file = ngày học */
    GVS.zNgayFile = f.lastModified ? gvNgayIso_(new Date(f.lastModified)) : '';
    var rd = new FileReader();
    rd.onload = function () { $('gvTxt').value = String(rd.result || ''); toast('Đã nạp ' + f.name); };
    rd.readAsText(f, 'utf-8');
  };
  $('gvTxt').oninput = function () { GVS.zNgayFile = ''; };
  $('gvDoc').onclick = function () {
    var nd = $('gvTxt').value; if (!nd.replace(/\s/g, '')) { toast('Chưa có nội dung chat.'); return; }
    if (!GVS.lop) { toast('Chưa có lớp.'); return; }
    var b = $('gvDoc'); b.disabled = true; b.textContent = 'Đang đọc…';
    gvGoi_('gvZoomDoc', [GVS.lop, nd, { ngayFile: GVS.zNgayFile || '', ngayNhac: GVS.zNgayNhac || '' }]).then(function (r) {
      GVS.zoom = { nd: nd, r: r, lop: GVS.lop, xong: !!r.daNhap };
      b.disabled = false; b.textContent = 'Đọc file';
      gvVeBangZoom_();
    }, function (e) { b.disabled = false; b.textContent = 'Đọc file'; gvLoi_(e); });
  };
}

/* Link trong chat Zoom (Azota, quiz…): [{link, ten, gio}], bỏ link trùng và link bị cắt trong tin trích dẫn. Hàm thuần. */
function gvLinkZoom_(nd) {
  var reTin = /^\s*(\d{1,2}:\d{2})(?::\d{2})?(?:\s+(?:From|Từ|Tu)\s+(.+?)(?:\s+(?:to|đến|tới|den|toi)\s+[^:]*?)?\s*:|\t+([^\t:]+?)\s*:)(?=\s|$)/i;
  var reLink = /(^|[^\w@.\/-])((?:https?:\/\/|www\.)[^\s<>"'“”‘’]+|(?:[a-z0-9-]+\.)+(?:com|vn|net|org|edu|io|app|gle|ly|me)(?![\w.-]*@)(?![\w-])(?:[\/?#][^\s<>"'“”‘’]*)?)/gi;
  var ds = [], co = {}, ten = '', gio = '';
  String(nd || '').split(/\r\n|\r|\n/).forEach(function (s) {
    s = s.normalize ? s.normalize('NFC') : s;
    var t = reTin.exec(s), m;
    if (t) { gio = t[1]; ten = (t[2] || t[3] || '').replace(/\s+/g, ' ').trim(); s = s.slice(t[0].length); }
    reLink.lastIndex = 0;
    while ((m = reLink.exec(s))) {
      if (/(\.\.\.|…)$/.test(m[2])) continue;
      var l = m[2].replace(/[.,;:!?)\]}]+$/, ''), k = l.replace(/^https?:[/]{2}/i, '').replace(/\/$/, '');
      if (!k || co['_' + k]) continue;
      co['_' + k] = 1; ds.push({ link: l, ten: ten, gio: gio });
    }
  });
  return ds;
}
function gvHopLinkZoom_(nd) {
  var ds = gvLinkZoom_(nd); if (!ds.length) return '';
  return '<div class="gv-zlink"><b>🔗 Hôm nay cô có gửi link:</b><ul>' + ds.map(function (x) {
    var u = /^https?:/i.test(x.link) ? x.link : 'https:/' + '/' + x.link;
    return '<li><a href="' + esc(u) + '" target="_blank" rel="noopener noreferrer">' + esc(x.link) + '</a>' +
      (x.ten ? '<small>' + esc(x.ten) + (x.gio ? ' · ' + esc(x.gio) : '') + '</small>' : '') + '</li>';
  }).join('') + '</ul><p>Cô xem đây có phải link làm bài tập không? Nếu có, cô hãy gửi điểm cho hệ thống để cộng điểm cho các em nhé.</p></div>';
}

function gvVeBangZoom_() {
  var z = GVS.zoom, r = z.r, kq = $('gvKq'); if (!kq) return;
  var hs = (r.dsHs || []).map(function (x) { return { ma: x.ma, ten: x.ten, hoTen: x.ten, goi: x.tenGoi || '' }; });
  var ch = r.diemCH || { coTin: 0, moiTin: 1, toiDa: 5 };
  var diemTu = function (n) { return n >= 1 ? Math.min(ch.toiDa, ch.coTin + ch.moiTin * n) : 0; };
  var tenCua = function (ma) { for (var i = 0; i < hs.length; i++) if (hs[i].ma === ma) return hs[i].ten; return ''; };
  var nhanLoai = { tl: '✅ trả lời', nc: '💬 nói chuyện', bo: '🚫 spam', cx: '👍 cảm xúc' };
  var oTen = function (ma) {
    return '<div class="gv-zten"><input class="inp gv-zs" list="gvZDs" placeholder="Gõ tên học sinh…" autocomplete="off" value="' + esc(tenCua(ma)) + '" data-ma="' + esc(ma || '') + '" data-da-nho="' + esc(ma || '') + '"><em class="gv-zk"></em></div>';
  };
  var h = gvHopLinkZoom_(z.nd) + gvDsGoiY_('gvZDs', hs.map(function (x) { return { ten: x.ten, hoTen: x.goi && x.goi !== x.ten ? x.goi : '' }; }));
  if (z.xong) h += '<div class="warn">⚠️ File chat này đã được cộng điểm rồi, không cộng lại được.</div>';
  else h += gvOBuoiZoom_(r);
  if (!(r.dong || []).length && !(r.lenh || []).length) h += '<div class="warn">Không thấy tin nhắn của học sinh nào trong file.</div>';
  if ((r.dong || []).length) h += '<p class="muted small">Chỉ tin <b>✅ trả lời</b> được tính điểm. Bấm "Xem tin nhắn" ở từng bạn để tích thêm hoặc bỏ tích, điểm tự tính lại. App <b>nhớ</b> câu cô bỏ tích / tích thêm cho lần sau (🧠 = app đã học).</p>' +
    (z.xong ? '' : '<div class="gv-zall"><b class="small">Cả lớp:</b><button type="button" class="gv-nut" data-allg="tg">☑ Chọn tất cả tin</button><button type="button" class="gv-nut" data-allg="tl">↺ Như app gợi ý</button></div>');
  h += '<div class="gv-zl">';
  (r.dong || []).forEach(function (x, i) {
    var cg = x.cachGhep === 'nho' ? '<em class="gv-cg">đã nhớ</em>' : (x.cachGhep === 'ten' ? '<em class="gv-cg">khớp tên</em>' : '<em class="gv-cg chua">chưa ghép</em>');
    var tin = x.tin || [];
    h += '<div class="gv-zr" data-i="' + i + '"><div class="gv-zt"><b>' + esc(x.tenZoom) + '</b>' + (x.noiNhieu ? '<em class="gv-cg chua">😶 không tập trung</em>' : '') + '<span class="gv-zso">' + x.soTin + ' trả lời' +
      (x.soNc ? ' · ' + x.soNc + ' nói chuyện' : '') + (x.soBo ? ' · <s class="gv-spam">' + x.soBo + ' spam</s>' : '') + (x.soCx ? ' · ' + x.soCx + ' cảm xúc' : '') + '</span>' + cg + '</div>' +
      '<div class="gv-zc">' + oTen(x.ma) + '<input class="inp gv-zd" type="number" min="0" max="20" value="' + (Number(x.diem) || 0) + '" inputmode="numeric"></div>' +
      (tin.length ? '<details class="gv-ztin"><summary>💬 Xem tin nhắn (' + tin.length + ')</summary>' +
        (z.xong ? '' : '<div class="gv-zall"><button type="button" class="gv-nut" data-all="tg">☑ Chọn tất cả</button><button type="button" class="gv-nut" data-all="tl">↺ Như app gợi ý</button></div>') + tin.map(function (t, k) {
        return '<label class="gv-zm ' + t.loai + '"><input type="checkbox" data-k="' + k + '"' + (t.loai === 'tl' ? ' checked' : '') + (z.xong ? ' disabled' : '') + '>' +
          '<span class="gv-zg">' + esc(t.gio) + '</span><span class="gv-zn">' + esc(t.nd) + '</span><em title="' + esc(t.lyDo || '') + '">' + nhanLoai[t.loai] + (/đã (bỏ|tích) câu này|từ khoá spam/.test(t.lyDo || '') ? ' 🧠' : '') + '</em></label>';
      }).join('') + '</details>' : '') + '</div>';
  });
  h += '</div>';
  var lenh = r.lenh || [];
  var oLenh = function (x, i) {
    return '<div class="gv-zr gv-lenh" data-l="' + i + '"><div class="gv-zt"><b>' + esc(x.goc) + '</b>' + (x.ma ? '<em class="gv-cg">khớp tên</em>' : '<em class="gv-cg chua">gõ tên em</em>') + '</div>' +
      '<div class="gv-zc">' + oTen(x.ma) + '<input class="inp gv-zd" type="number" min="-20" max="20" value="' + (Number(x.diem) || 0) + '" inputmode="numeric"></div>' +
      (x.lyDo && !x.tuDong ? '<div class="muted small">Lý do: ' + esc(x.lyDo) + '</div>' : '') + '</div>';
  };
  var nhomL = [false, true].map(function (td) { return lenh.map(function (x, i) { return { x: x, i: i }; }).filter(function (o) { return !!o.x.tuDong === td; }); });
  if (nhomL[0].length) h += '<h3 class="gv-zh">✍️ Lệnh của thầy/cô trong chat (' + nhomL[0].length + ')</h3><div class="gv-zl">' + nhomL[0].map(function (o) { return oLenh(o.x, o.i); }).join('') + '</div>';
  if (nhomL[1].length) h += '<h3 class="gv-zh">😶 Không tập trung trong giờ (' + nhomL[1].length + ')</h3>' +
    '<p class="muted small">Số tin không liên quan bài (nói chuyện riêng, spam) vượt ngưỡng so với trung bình lớp. Thả cảm xúc không tính, trừ khi thả đi thả lại vào cùng 1 tin. App gợi ý trừ điểm; cô sửa số hoặc để 0 nếu không muốn trừ.</p>' +
    '<div class="gv-zl">' + nhomL[1].map(function (o) { return oLenh(o.x, o.i); }).join('') + '</div>';
  h += '<div class="gv-zf"><span id="gvZn" class="muted"></span><button class="btn" id="gvZG"' + (z.xong ? ' disabled' : '') + '>➕ Cộng điểm</button></div>';
  kq.innerHTML = h;
  var hang = kq.querySelectorAll('.gv-zr:not(.gv-lenh)'), hangL = kq.querySelectorAll('.gv-lenh');
  /* ô tên: gõ tự khớp */
  Array.prototype.forEach.call(kq.querySelectorAll('.gv-zs'), function (inp) {
    var k = inp.parentNode.querySelector('.gv-zk');
    var khop = function () {
      var v = inp.value.trim();
      if (!v) { inp.dataset.ma = ''; k.textContent = '— bỏ qua'; k.className = 'gv-zk'; return; }
      var e = gvTimEm_(v, hs);
      if (e && e.ma) { inp.dataset.ma = e.ma; k.textContent = '✓ ' + (e.ten === v ? '' : e.ten); k.className = 'gv-zk ok'; }
      else { inp.dataset.ma = ''; k.textContent = e && e.trung ? '⚠️ trùng ' + e.trung.length + ' em' : '⚠️ không thấy'; k.className = 'gv-zk loi'; }
    };
    inp.oninput = function () { khop(); dem(); };
    inp.onchange = function () { var e = gvTimEm_(inp.value, hs); if (e && e.ma) inp.value = e.ten; khop(); gvNhoTen_(inp); dem(); };
    if (z.xong) inp.disabled = true;
    khop();
  });
  /* tích tin nhắn → tính lại điểm */
  Array.prototype.forEach.call(hang, function (e) {
    var cb = e.querySelectorAll('.gv-ztin input[type=checkbox]');
    Array.prototype.forEach.call(cb, function (c) {
      c.onchange = function () {
        var n = 0; Array.prototype.forEach.call(cb, function (x) { if (x.checked) n++; });
        c.parentNode.classList.toggle('chon', c.checked);
        e.querySelector('.gv-zd').value = diemTu(n);
        var zdem = e.querySelector('.gv-zdem'); if (zdem) zdem.textContent = n;
        dem(); nutTich();
      };
    });
  });
  /* chọn tất cả: từng bạn (data-all) hoặc cả lớp (data-allg) */
  var datTich = function (e, kieu) {
    var cb = e.querySelectorAll('.gv-ztin input[type=checkbox]');
    Array.prototype.forEach.call(cb, function (c) {
      var lb = c.parentNode, v = kieu === 'tl' ? lb.classList.contains('tl') : kieu === '1';
      if (c.checked !== v) { c.checked = v; c.onchange(); }
    });
  };
  /* một nút bật/tắt: chưa tích hết thì chọn tất cả, đã tích hết thì bỏ chọn hết */
  var tichHet = function (ds) {
    var cb = [];
    Array.prototype.forEach.call(ds, function (e) { Array.prototype.push.apply(cb, e.querySelectorAll('.gv-ztin input[type=checkbox]')); });
    return cb.length > 0 && cb.every(function (c) { return c.checked; });
  };
  function nutTich() {
    Array.prototype.forEach.call(hang, function (e) {
      var b = e.querySelector('[data-all="tg"]');
      if (b) b.textContent = tichHet([e]) ? '☐ Bỏ chọn' : '☑ Chọn tất cả';
    });
    var g = kq.querySelector('[data-allg="tg"]');
    if (g) g.textContent = tichHet(hang) ? '☐ Bỏ chọn hết' : '☑ Chọn tất cả tin';
  }
  Array.prototype.forEach.call(hang, function (e) {
    Array.prototype.forEach.call(e.querySelectorAll('[data-all]'), function (b) {
      b.onclick = function () { datTich(e, b.dataset.all === 'tg' ? (tichHet([e]) ? '0' : '1') : b.dataset.all); nutTich(); };
    });
  });
  Array.prototype.forEach.call(kq.querySelectorAll('[data-allg]'), function (b) {
    b.onclick = function () {
      var kieu = b.dataset.allg === 'tg' ? (tichHet(hang) ? '0' : '1') : b.dataset.allg;
      Array.prototype.forEach.call(hang, function (e) { datTich(e, kieu); });
      nutTich();
    };
  });
  nutTich();
  Array.prototype.forEach.call(kq.querySelectorAll('.gv-zd'), function (x) { x.oninput = dem; if (z.xong) x.disabled = true; });
  function lay() {
    var o = [];
    Array.prototype.forEach.call(hang, function (e, i) {
      var ma = e.querySelector('.gv-zs').dataset.ma, dg = Math.round(Number(e.querySelector('.gv-zd').value) || 0);
      if (ma && dg !== 0) o.push({ tenZoom: r.dong[i].tenZoom, ma: ma, diem: dg });
    });
    Array.prototype.forEach.call(hangL, function (e) {
      var i = Number(e.dataset.l), ma = e.querySelector('.gv-zs').dataset.ma, dg = Math.round(Number(e.querySelector('.gv-zd').value) || 0);
      if (ma && dg !== 0) o.push({ lenh: true, tuDong: !!lenh[i].tuDong, lyDo: lenh[i].lyDo || '', tenZoom: '', ma: ma, diem: dg });
    });
    return o;
  }
  function dem() { var l = lay(), t = 0; l.forEach(function (x) { t += x.diem; }); $('gvZn').textContent = 'Sẽ cộng cho ' + l.length + ' em (tổng ' + t + ' điểm)'; }
  dem();
  $('gvZG').onclick = function () {
    var l = lay(); if (!l.length) { toast('Chưa có em nào để cộng.'); return; }
    var nb = gvLayBuoiZoom_(r);
    if (nb.loi) { toast(nb.loi); return; }
    if (nb.coZoom && !confirm('Buổi ' + gvNgayNgan_(nb.ngay) + ' đã nhập chat Zoom rồi. Vẫn cộng thêm file này cho buổi đó?')) return;
    if (!confirm('Cộng điểm Zoom cho ' + l.length + ' em' + (nb.ngay ? ' (buổi ' + gvNgayNgan_(nb.ngay) + ')' : '') + '?')) return;
    var b = $('gvZG'); b.disabled = true; b.textContent = 'Đang ghi…';
    /* app học từ cô: câu app tích mà cô bỏ, câu app bỏ mà cô tích */
    var hoc = { bo: [], tl: [] };
    Array.prototype.forEach.call(hang, function (e) {
      var d = r.dong[Number(e.dataset.i)], tin = (d && d.tin) || [];
      Array.prototype.forEach.call(e.querySelectorAll('.gv-ztin input[type=checkbox]'), function (c) {
        var t = tin[Number(c.dataset.k)]; if (!t) return;
        if (t.loai === 'tl' && !c.checked) hoc.bo.push(t.nd);
        else if (t.loai !== 'tl' && c.checked && !/lặp lại|dồn dập/.test(t.lyDo || '')) hoc.tl.push(t.nd);
      });
    });
    gvGoi_('gvZoomGhi', [GVS.lop, r.maBam, l, nb.ngay, hoc]).then(function () {
      GVS.zNgayNhac = ''; GVS.zNgayFile = ''; GVS.nhac = null;
      z.xong = true; toast('✅ Đã cộng điểm Zoom cho ' + l.length + ' em'); GVS.du = null; GVS.ls = null; gvVeBangZoom_();
    }, function (e) { b.disabled = false; b.textContent = '➕ Cộng điểm'; gvLoi_(e); });
  };
}

/* ---------- Chat Zoom: chọn buổi học ---------- */
function gvNgayIso_(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
function gvNgayNgan_(s) { return s ? Number(s.slice(8, 10)) + '/' + Number(s.slice(5, 7)) : ''; }
function gvOBuoiZoom_(r) {
  var ds = r.buoi || [], chon = r.ngayChon || '';
  var theo = { nhac: 'theo lời nhắc', file: 'theo ngày lưu file chat', chua: 'buổi gần nhất chưa nhập Zoom', moi: 'buổi gần nhất' }[r.theo] || '';
  var h = '<div class="gv-zbuoi"><label for="gvZB">Chat của buổi</label>';
  if (ds.length) {
    h += '<select id="gvZB" class="inp">' + ds.map(function (b) {
      return '<option value="' + b.ngay + '"' + (b.ngay === chon ? ' selected' : '') + '>' + (GV_THU[b.thu] || '') + ' ' + gvNgayNgan_(b.ngay) + ' · buổi ' + b.buoi + (b.coZoom ? ' (đã nhập Zoom)' : '') + '</option>';
    }).join('') + '<option value="khac"' + (chon && !ds.some(function (b) { return b.ngay === chon; }) ? ' selected' : '') + '>Ngày khác…</option></select>';
  }
  h += '<input type="date" id="gvZBn" class="inp' + (ds.length && (!chon || ds.some(function (b) { return b.ngay === chon; })) ? ' hide' : '') + '" max="' + esc(r.homNay || '') + '" value="' + esc(chon || r.homNay || '') + '">';
  if (theo) h += '<small class="muted">App chọn sẵn ' + theo + '. Sai thì cô chọn lại.</small>';
  return h + '</div>';
}
function gvLayBuoiZoom_(r) {
  var sel = $('gvZB'), o = $('gvZBn');
  var v = sel && sel.value !== 'khac' ? sel.value : (o ? o.value : '');
  if (!v) return { loi: 'Chọn buổi học của file chat.' };
  if (r.homNay && v > r.homNay) return { loi: 'Ngày buổi học chưa tới.' };
  var b = (r.buoi || []).filter(function (x) { return x.ngay === v; })[0];
  return { ngay: v, coZoom: !!(b && b.coZoom) };
}
document.addEventListener('change', function (e) {
  if (e.target && e.target.id === 'gvZB') { var o = $('gvZBn'); if (o) o.classList.toggle('hide', e.target.value !== 'khac'); }
});

/* ---------- Màn Lịch sử ---------- */
function gvVeLichSu_() {
  $('app').innerHTML = gvTop_('Lịch sử cộng/trừ', 'gvSelH') + '<div id="gvLs"><div class="spin">Đang tải…</div></div>';
  gvGanLop_('gvSelH', gvVeLichSu_);
  if (!GVS.lop) { $('gvLs').innerHTML = '<div class="warn">Chưa có lớp.</div>'; return; }
  var lop = GVS.lop;
  gvGoi_('gvLichSu', [lop]).then(function (ds) {
    if (GVS.tab !== 'ls' || lop !== GVS.lop || !$('gvLs')) return;
    if (!ds.length) { $('gvLs').innerHTML = '<div class="card muted">Chưa có lần cộng/trừ nào.</div>'; return; }
    var h = '';
    ds.forEach(function (x) {
      var dg = Number(x.diem), ai = x.soEm > 1 ? x.soEm + ' em' : (x.tenEm || '1 em');
      h += '<div class="gv-ls"><span class="gv-lsi">' + esc(x.icon || '⭐') + '</span><div class="gv-lsn"><b>' + esc(x.ten || 'Điểm') + '</b> · ' + esc(ai) +
        '<small>' + esc(x.thoiGian) + ' · ' + esc(x.giaoVien) + (x.nguon === 'zoom' ? ' · 💬 Zoom' : x.nguon === 'quiz' ? ' · 🎯 Quiz' : (x.nguon === 'tudong' ? ' · 🤖 tự động' : '')) + '</small></div>' +
        (function () {
          var ds2 = (x.dsDiem || []).map(Number), mn = ds2.length ? Math.min.apply(null, ds2) : dg, mx = ds2.length ? Math.max.apply(null, ds2) : dg;
          var f = function (v) { return (v > 0 ? '+' : (v < 0 ? '−' : '')) + Math.abs(v); };
          return mn === mx ? '<span class="gv-bd gv-bd-l' + (dg < 0 ? ' neg' : '') + '">' + f(dg) + '</span>'
            : (mx > 0 ? '<span class="gv-bd gv-bd-l" title="Mỗi em một số điểm khác nhau, bấm Xem lại">+</span>' : '') +
              (mn < 0 ? '<span class="gv-bd gv-bd-l neg" title="Có em bị trừ, bấm Xem lại">−</span>' : '');
        })() +
        '<button class="gv-nut gv-xl" data-xl="' + esc(x.maLan) + '">Xem lại</button><button class="gv-nut gv-do" data-ml="' + esc(x.maLan) + '">Xoá</button></div>' +
        '<div class="gv-lsct" id="gvCt' + esc(x.maLan) + '" hidden>' + (x.ghiChu ? '<div class="muted small">📝 ' + esc(x.ghiChu) + '</div>' : '') +
        '<div class="gv-lsem">' + (x.dsEm || []).map(function (t, k) {
          var d = x.dsDiem ? Number(x.dsDiem[k]) : dg;
          return '<span>' + esc(t) + ' <b class="' + (d < 0 ? 'am' : '') + '">' + (d > 0 ? '+' : d < 0 ? '−' : '') + Math.abs(d) + '</b></span>';
        }).join('') + '</div></div>';
    });
    $('gvLs').innerHTML = h;
    Array.prototype.forEach.call($('gvLs').querySelectorAll('[data-xl]'), function (b) {
      b.onclick = function () { var c = $('gvCt' + b.dataset.xl); if (!c) return; c.hidden = !c.hidden; b.textContent = c.hidden ? 'Xem lại' : 'Thu gọn'; b.classList.toggle('on', !c.hidden); };
    });
    Array.prototype.forEach.call($('gvLs').querySelectorAll('[data-ml]'), function (b) {
      b.onclick = function () {
        if (!confirm('Xoá lần cộng/trừ này? Điểm của các em sẽ trả về như trước.')) return;
        b.disabled = true;
        gvGoi_('gvHoanTac', [b.dataset.ml]).then(function () { toast('↩️ Đã xoá'); GVS.du = null; gvVeLichSu_(); }, function (e) { b.disabled = false; gvLoi_(e); });
      };
    });
  }, function (e) { if ($('gvLs')) $('gvLs').innerHTML = '<div class="warn">' + esc((e && e.message) || 'Không tải được.') + '</div>'; });
}

/* ---------- Màn đăng ký thêm (GV.man) ---------- */
function gvVeThem_() {
  var h = '<div class="gv-top"><div class="gv-ten"><small>👩‍🏫 ' + esc(GVS.ten) + '</small><h2>Công cụ khác</h2></div></div><div class="gv-them">';
  GV.man.forEach(function (m) {
    h += '<button class="gv-mb" data-id="' + esc(m.id) + '"><span>' + esc(m.icon) + '</span><b>' + esc(m.ten) + '</b></button>';
  });
  h += '</div>';
  $('app').innerHTML = h;
  Array.prototype.forEach.call($('app').querySelectorAll('.gv-mb'), function (b) {
    b.onclick = function () { gvVao_('man:' + b.dataset.id); };
  });
}

function gvVeMan_(id) {
  var m = null; GV.man.forEach(function (x) { if (x.id === id) m = x; });
  $('app').innerHTML = (GV.man.length > 2 ? '<button class="gv-nut gv-lui" id="gvLui">← Công cụ khác</button>' : '') + '<div id="gvManEl"></div>';
  if ($('gvLui')) $('gvLui').onclick = function () { gvVao_('them'); };
  if (!m) { $('gvManEl').innerHTML = '<div class="warn">Không tìm thấy công cụ.</div>'; return; }
  try { m.ve($('gvManEl')); } catch (e) { $('gvManEl').innerHTML = '<div class="warn">Lỗi: ' + esc(e && e.message) + '</div>'; }
}


/* ---------- Nhắc việc sau buổi học (đầu trang Lớp) ---------- */
/** Mở màn nhập chat Zoom đúng lớp, đúng buổi (kể cả khi lần trước đang để ở Quiz). */
function gvMoZoomBuoi_(lop, ngay) {
  var gon = function (x) { return String(x || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/gi, 'd').toLowerCase().replace(/\s+/g, ''); };
  GVS.lop = (GVS.lops || []).filter(function (l) { return gon(l) === gon(lop); })[0] || lop;
  luu('gvLopChon', GVS.lop); GVS.du = null; GVS.chon = {}; GVS.ls = null; GVS.zoom = null; GVS.zNgayNhac = ngay;
  GVS.cdLoai = 'zoom'; luu('gvCdLoai', 'zoom'); gvVao_('zoom');
}
var GV_THU = ['CN', 'Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7'];
function gvNapNhac_() {
  var o = $('gvNhac'); if (!o) return;
  var ve = function (r) { if ($('gvNhac')) gvVeNhac_(r); };
  if (GVS.nhac && Date.now() - GVS.nhac.luc < 120000) { ve(GVS.nhac.r); return; }
  call('gvNhacViec', [doc('gvToken')]).then(function (r) { GVS.nhac = { r: gvGopVo_(r), luc: Date.now() }; ve(r); }).catch(function () { });
}
/* gộp buổi chưa có vở ghi (r.vo) vào danh sách việc, mới nhất trước */
function gvGopVo_(r) { return r; }
function gvNgayVo_(v) { return v.ngay.slice(8, 10) + '/' + v.ngay.slice(5, 7); }
/* link nhờ Claude kiểm vở: nhom = [{lop, sheet, ds: [buổi]}] */
function gvLinkAiVo_(nhom) {
  var nho = 'Kiểm tra vở ghi các buổi còn thiếu:\n' + nhom.map(function (g) {
    return '- ' + g.lop + ': ' + g.ds.map(function (v) { return 'buổi ' + v.buoi + ' (' + gvNgayVo_(v) + ')'; }).join(', ');
  }).join('\n') + '\nĐọc nhóm Zalo từng lớp xem bạn nào đã gửi ảnh vở ghi của buổi đó, đối chiếu với danh sách lớp. ' +
    'Cho cô xem trước danh sách từng lớp: đầy đủ, sạch đẹp, muộn, thiếu, chưa nộp; ảnh nào không chắc thì ghi rõ. Cô đồng ý thì tích vào Sổ theo dõi trên web jobs (lớp chưa có sổ web thì điền vào Sheet học tập của lớp).';
  return 'https:' + '/' + '/claude.ai/new?q=' + encodeURIComponent(nho);
}
/* một khối gọn cho mọi buổi thiếu vở ghi; bấm mới xổ danh sách theo lớp */
function gvKhoiVo_(vo, linkSo, motLop) {
  if (!vo || !vo.length) return '';
  var nhom = [], theo = {};
  vo.slice().sort(function (a, b) { return a.ngay < b.ngay ? -1 : a.ngay > b.ngay ? 1 : 0; }).forEach(function (v) {
    if (!theo[v.lop]) { theo[v.lop] = { lop: v.lop, sheet: v.sheet, ds: [] }; nhom.push(theo[v.lop]); }
    theo[v.lop].ds.push(v);
  });
  nhom.sort(function (a, b) { return b.ds.length - a.ds.length || a.lop.localeCompare(b.lop, 'vi'); });
  return '<details class="gv-vo"' + (GVS.voMo ? ' open' : '') + '><summary><span class="gv-vo-ic">📓</span><span class="gv-vo-chu"><b>' +
    (motLop ? 'Lớp này chưa có vở ghi ở các buổi sau' : 'Các lớp của cô chưa có vở ghi ở các buổi sau') + '</b><small>' + (motLop ? '' : nhom.length + ' lớp · ') + vo.length + ' buổi · bấm để xem</small></span><i>▾</i></summary>' +
    '<div class="gv-vo-than">' + nhom.map(function (g) {
      return '<div class="gv-vo-lop">' + (motLop ? '' : '<b>' + esc(g.lop) + '</b>') + '<div class="gv-vo-ngay">' + g.ds.map(function (v) {
        return '<button type="button" data-vo-bo="' + esc(v.khoa) + '" title="Bấm để tắt nhắc buổi này">' + gvNgayVo_(v) + (v.co ? ' <small>' + v.co + '/' + v.mat + ' em</small>' : '') + ' <i>✕</i></button>';
      }).join('') + '</div><div class="gv-nhac-nut"><a class="gv-nut" target="_blank" rel="noopener" href="' + esc(g.sheet || linkSo || '') + '">📗 Mở Sheet ↗</a>' +
        '<a class="gv-nut" target="_blank" rel="noopener" href="' + esc(gvLinkAiVo_([g])) + '">🤖 Nhờ AI ↗</a></div></div>';
    }).join('') + '<p>Điền xong, lời nhắc tự mất sau khoảng 1 giờ. Buổi nào không có vở ghi thì bấm ✕ ở ngày đó.</p>' +
    (nhom.length > 1 ? '<a class="gv-nut gv-vo-het" target="_blank" rel="noopener" href="' + esc(gvLinkAiVo_(nhom)) + '">🤖 Nhờ AI kiểm tất cả ↗</a>' : '') + '</div></details>';
}
function gvGanVo_(o, vo, veLai) {
  var d = o.querySelector('.gv-vo'); if (!d) return;
  d.addEventListener('toggle', function () { GVS.voMo = d.open; });
  Array.prototype.forEach.call(d.querySelectorAll('[data-vo-bo]'), function (b) {
    b.onclick = function () {
      var k = b.getAttribute('data-vo-bo'), v = vo.filter(function (x) { return x.khoa === k; })[0], gc = v.co ? 'Vở đã điền đủ' : 'Không có vở ghi';
      if (!confirm('Tắt nhắc vở ghi ' + v.lop + ' ngày ' + gvNgayVo_(v) + ' (' + gc + ')?')) return;
      b.disabled = true;
      call('gvNhacBo', [doc('gvToken'), k, gc]).then(function () {
        if (GVS.nhac) GVS.nhac.r.vo = (GVS.nhac.r.vo || []).filter(function (x) { return x.khoa !== k; });
        GVS.voMo = true;
        var y = window.scrollY; veLai(); window.scrollTo(0, y); toast('Đã ghi: ' + gc);
      }).catch(function (e) { b.disabled = false; toast('⚠️ ' + ((e && e.message) || e)); });
    };
  });
}
function gvVeNhac_(r0) {
  var gon = function (x) { return String(x || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/gi, 'd').toLowerCase().replace(/\s+/g, ''); };
  var dungLop = function (l) { return gon(l) === gon(GVS.lop); };
  var r = { thang: r0.thang, linkSo: r0.linkSo, kt: (r0.kt || []).filter(dungLop), viec: (r0.viec || []).filter(function (v) { return dungLop(v.lop); }) };
  var o = $('gvNhac'), h = '', ngay = function (s) { return s.slice(8, 10) + '/' + s.slice(5, 7); };
  if (r.kt && r.kt.length) h += '<div class="gv-nhac-kt">📝 <b>Tháng ' + Number(r.thang.slice(5, 7)) + ' lớp này chưa có bài kiểm tra nào.</b>' +
    '<small>Mỗi lớp cần ít nhất 1 bài kiểm tra trong tháng. Nhập điểm vào Sổ theo dõi; Sheet lớp cập nhật thì nhắc tự mất.</small>' +
    '<div class="gv-nhac-nut"><a class="gv-nut" target="_blank" rel="noopener" href="' + 'https:' + '/' + '/claude.ai/new?q=' + encodeURIComponent('/cham-azota-gui-phu-huynh Chấm bài kiểm tra lớp ' + GVS.lop + ' tháng ' + Number(r.thang.slice(5, 7)) + ', nhập điểm và nhận xét vào Sổ theo dõi. Cô gửi kèm file zip kết quả Azota và file Excel bảng điểm.') + '">🤖 Chấm bài với Claude ↗</a>' +
    '<a class="gv-nut phu" target="_blank" rel="noopener" href="' + esc(r.linkSo || '') + '">📒 Mở Sổ theo dõi ↗</a></div></div>';
  var ds = r.viec || [], vo = (r0.vo || []).filter(function (v) { return dungLop(v.lop); });
  h += gvKhoiVo_(vo, r.linkSo, true);
  if (ds.length) {
    h += '<div class="gv-nhac"><div class="gv-nhac-dau">🔔 <b>Việc cần làm sau buổi học</b><span>' + ds.length + '</span></div>' +
      ds.map(function (v, i) {
        var nut = v.loai === 'zoom'
          ? '<button class="gv-nut" data-nv-zoom="' + esc(v.lop) + '" data-ngay="' + esc(v.ngay) + '">💬 Nhập chat Zoom</button><button class="gv-nut phu" data-nv-bo="' + esc(v.khoa) + '" data-gc="Không có Zoom">Buổi này không có Zoom</button>'
          : '<button class="gv-nut phu" data-nv-bo="' + esc(v.khoa) + '" data-gc="Không có BTVN">Buổi đó không có BTVN</button><a class="gv-nut" href="' + esc(r.linkSo) + '" target="_blank" rel="noopener">📒 Chuyển tới web Sổ theo dõi ↗</a>';
        return '<div class="gv-nhac-dong' + (i >= 4 ? ' an' : '') + '"><div class="sp"><b>' + (v.loai === 'zoom' ? '💬 Chưa nhập chat Zoom' : '📚 Chưa có điểm BTVN') + '</b>' +
          '<small>' + GV_THU[v.thu] + ' ' + ngay(v.ngay) + ' · buổi ' + v.buoi + '</small></div><div class="gv-nhac-nut">' + nut + '</div></div>';
      }).join('') +
      (ds.length > 4 ? '<button class="gv-nhac-them" id="gvNhacThem">Xem thêm ' + (ds.length - 4) + ' việc ▾</button>' : '') + '</div>';
  }
  o.innerHTML = h;
  gvGanVo_(o, vo, function () { gvVeNhac_(GVS.nhac ? GVS.nhac.r : r0); });
  if ($('gvNhacThem')) $('gvNhacThem').onclick = function () {
    Array.prototype.forEach.call(o.querySelectorAll('.gv-nhac-dong.an'), function (x) { x.classList.remove('an'); });
    this.remove();
  };
  Array.prototype.forEach.call(o.querySelectorAll('[data-nv-zoom]'), function (b) {
    b.onclick = function () { gvMoZoomBuoi_(b.getAttribute('data-nv-zoom'), b.getAttribute('data-ngay') || ''); };
  });
  Array.prototype.forEach.call(o.querySelectorAll('[data-nv-bo]'), function (b) {
    b.onclick = function () {
      var k = b.getAttribute('data-nv-bo'), dong = b.closest('.gv-nhac-dong');
      b.disabled = true;
      call('gvNhacBo', [doc('gvToken'), k, b.getAttribute('data-gc')]).then(function () {
        if (GVS.nhac) GVS.nhac.r.viec = GVS.nhac.r.viec.filter(function (v) { return v.khoa !== k; });
        gvVeNhac_(GVS.nhac ? GVS.nhac.r : { kt: r0.kt, viec: [], thang: r0.thang, linkSo: r0.linkSo });
        if (typeof toast === 'function') toast('Đã ghi: ' + b.getAttribute('data-gc'));
      }).catch(function (e) { b.disabled = false; if (typeof toast === 'function') toast('⚠️ ' + ((e && e.message) || e)); });
    };
  });
}

/* Huy hiệu chuỗi ngày luyện đề: ngọn lửa cam nhiều lưỡi, viền đậm, số trắng ở giữa. */
var GV_CHUOI_ID = 0;
function gvChuoiSvg_(n) {
  n = Number(n) || 0; if (n < 1) return '';
  /* màu theo độ dài chuỗi: [đỉnh, đáy, lớp giữa, lõi, viền] — 1–6 cam, 7–29 xanh dương (lửa nóng hơn), 30–99 tím, từ 100 hồng */
  var m = n >= 100 ? ['#ff5fd6', '#d21fae', '#ff9ae6', '#ffd6f5', '#4a0a3c'] : n >= 30 ? ['#a46bff', '#6a2fd6', '#c9a4ff', '#ede1ff', '#24104d'] :
    n >= 7 ? ['#4dabf7', '#1c5fd6', '#8fd0ff', '#e3f6ff', '#0b2a5c'] : ['#ff7a1a', '#e8410f', '#ffad3b', '#ffdd6e', '#3b1607'];
  var id = 'gcl' + (++GV_CHUOI_ID), so = n > 999 ? '999+' : String(n), co = so.length >= 3 ? 20 : so.length === 2 ? 27 : 30;
  return '<span class="gv-chuoi" title="Chuỗi ' + n + ' ngày luyện đề liên tiếp"><svg viewBox="0 0 60 72" aria-hidden="true">' +
    '<defs><linearGradient id="' + id + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + m[0] + '"/><stop offset="1" stop-color="' + m[1] + '"/></linearGradient></defs>' +
    '<path d="M30 69C14 69 4 59 5 46C6 37 11 31 13 24C15 30 17 33 20 33C18 24 20 13 27 3C27 13 31 18 34 22C35 16 38 12 42 8C42 17 46 22 48 28C50 25 51 21 51 17C57 26 57 37 55 45C57 59 46 69 30 69Z" fill="url(#' + id + ')" stroke="' + m[4] + '" stroke-width="2.6" stroke-linejoin="round"/>' +
    '<path d="M30 66C18 66 11 59 12 50C13 44 17 40 19 35C21 40 23 42 26 42C25 36 27 30 31 25C32 32 36 35 39 39C40 36 41 33 41 31C46 37 47 46 45 52C45 61 39 66 30 66Z" fill="' + m[2] + '"/>' +
    '<path d="M30 64C22 64 18 59 19 54C20 50 23 48 25 45C26 48 28 50 30 50C30 47 32 44 34 42C35 47 38 49 39 52C40 59 36 64 30 64Z" fill="' + m[3] + '"/>' +
    '<text x="30" y="' + (so.length >= 3 ? 58 : 60) + '" text-anchor="middle" style="font:900 ' + co + 'px Nunito,Arial,sans-serif;fill:#fff;stroke:' + m[4] + ';stroke-width:5px;stroke-linejoin:round;paint-order:stroke">' + so + '</text>' +
    '</svg></span>';
}
