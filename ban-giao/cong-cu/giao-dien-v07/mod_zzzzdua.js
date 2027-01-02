/* ---------- Đua xe cả lớp (tiền tố dx-) — chỉ bản beta. Máy chủ: dua.mjs + ModDua.gs ----------
   Giáo viên: Công cụ khác → 🎮 Trò chơi → Đua xe (mở phòng, ▶ ⏸ ⏹, chiếu đường đua, thử tải 30 học sinh ảo).
   Học sinh: thẻ "Phòng đua xe đang mở" ở tab Tôi / Luyện đề. */
var DX_BAT = LA_BETA;   /* Đua xe, Rương vàng, Thủ thành: cô chưa up (2/1/2027) */
var DX = { p: null, ve: '', ma: '', tm: 0, gui: false, nhan: 0, coLuc: 0, co: null, luot: 0, khoa: 0, veCau: '', bao: null };
var DXG = { kieu: 'dua', p: null, tm: 0, tai: null, dangKt: false, lenh: false, luot: 0, loi: '' };

function dxGio_(ms) { var s = Math.ceil(Math.max(0, ms) / 1000); return Math.floor(s / 60) + ':' + ('0' + (s % 60)).slice(-2); }
/* đường đua chung: cả lớp trong một cảnh, mỗi bạn một xe, chỉ chạy ngang. Giữ nguyên thẻ cũ nên xe trượt mượt. */
function dxMau_(ma) { var h = 0; for (var i = 0; i < ma.length; i++) h = (h * 31 + ma.charCodeAt(i)) % 997; return (h * 47) % 360; }
function dxHinh_(t, lop) { return '<img' + (lop ? ' class="' + lop + '"' : '') + ' src="' + DX_ANH[t] + '" alt="" draggable="false">'; }
/* toi = mã của em (bản học sinh): chỉ ghi tên em và 3 bạn dẫn đầu cho đỡ rối màn nhỏ; giáo viên ('') ghi tên cả lớp */
function dxCanh_(el, p, toi) {
  if (!el) return;
  var duong = el.querySelector('.dx-mat');
  if (!duong) {
    el.innerHTML = '<div class="dx-co"><span class="dx-dh"></span>' + dxHinh_('dich', 'dx-cong') + '</div><i class="dx-le"></i><div class="dx-mat"><i class="dx-xp"></i><i class="dx-dich"></i></div><i class="dx-le"></i><div class="dx-co duoi"></div>';
    el.style.setProperty('--co', 'url("' + DX_ANH.co2 + '")');
    el.style.setProperty('--nhua', 'url("' + DX_ANH.nhua + '")');
    duong = el.querySelector('.dx-mat');
  }
  el.classList.toggle('chay', p.tt === 'chay');
  el.querySelector('.dx-dh').textContent = p.tt === 'xong' ? '🏁' : dxGio_(p.conLai);
  var hang = {}; p.hs.forEach(function (h, i) { hang[h.ma] = i; });
  var ds = p.hs.slice().sort(function (x, y) { return String(x.ma).localeCompare(String(y.ma)); }), n = ds.length;
  el.style.setProperty('--n', n);
  var H = duong.clientHeight || 360, cao = Math.max(18, Math.min(40, H / Math.max(n, 1) * 1.6));
  duong.style.setProperty('--cao', cao + 'px');
  var dau0 = el.classList.contains('nho') ? 44 : 26;   /* vạch xuất phát chừa chỗ cho tên */
  el.querySelector('.dx-xp').style.left = dau0 + '%';
  var cu = {};
  Array.prototype.forEach.call(duong.querySelectorAll('.dx-tay'), function (d) { cu[d.dataset.ma] = d; });
  ds.forEach(function (h, i) {
    var d = cu[h.ma];
    if (!d) {
      d = document.createElement('div'); d.className = 'dx-tay'; d.dataset.ma = h.ma;
      d.innerHTML = '<span class="dx-nhan"></span>' + dxHinh_('xe' + dxMau_(String(h.ma)) % 10);
      d.style.left = dau0 + '%'; duong.appendChild(d); void d.offsetWidth;
    }
    delete cu[h.ma];
    var r = hang[h.ma], dau = h.xong != null ? '🏆 ' : r < 3 && h.tien > 0 ? ['🥇 ', '🥈 ', '🥉 '][r] : '';
    d.firstChild.textContent = !toi || h.ma === toi || r < 3 ? dau + h.ten : '';
    d.classList.toggle('toi', h.ma === toi);
    d.style.zIndex = h.ma === toi ? 999 : i + 1;
    d.style.top = 'calc((100% - ' + cao + 'px) * ' + (n > 1 ? i / (n - 1) : 0.5) + ')';
    d.style.left = (dau0 + Math.min(1, h.tien / p.vach) * (93 - dau0)) + '%';
  });
  Object.keys(cu).forEach(function (k) { cu[k].remove(); });
}
/* Rương vàng không có đường đua: thay bằng bảng vàng (giáo viên thấy cả lớp, học sinh thấy top 3 + mình) */
function dxSan_(el, p, toi) {
  if (!el) return;
  if (p.kieu !== 'ruong') return dxCanh_(el, p, toi);
  el.classList.remove('dx-canh', 'nho'); el.classList.add('rv-bang');
  var max = Math.max(1, p.hs.length ? p.hs[0].vang : 1);
  var h = '<div class="rv-dau">' + dxHinh_('xu') + '<b>Bảng vàng</b><span class="dx-dh">' + (p.tt === 'xong' ? '🏁' : dxGio_(p.conLai)) + '</span></div><div class="rv-ds">' +
    p.hs.map(function (x, i) { return { x: x, i: i }; }).filter(function (o) { return !toi || o.i < 3 || o.x.ma === toi; }).map(function (o) {
      return '<div class="rv-hang' + (o.x.ma === toi ? ' toi' : '') + '"><i style="width:' + Math.round(o.x.vang / max * 100) + '%"></i><span>' + (o.x.vang > 0 && o.i < 3 ? ['🥇', '🥈', '🥉'][o.i] : (o.i + 1) + '.') + ' ' + esc(o.x.ten) + '</span><b>' + o.x.vang + '</b></div>';
    }).join('') + '</div>';
  if (el._h !== h) { el._h = h; el.innerHTML = h; }
}
function dxBuc_(hs, kieu) {
  var rv = kieu === 'ruong', top = hs.filter(function (h) { return (rv ? h.vang : h.dung) > 0; }).slice(0, 3);
  if (!top.length) return '';
  return '<div class="dx-bucxe">' + [1, 0, 2].filter(function (i) { return top[i]; }).map(function (i) {
    return '<div class="dx-buc h' + (i + 1) + '">' + dxHinh_('cup' + (i + 1), 'dx-cup') + esc(top[i].ten) + '<div class="muted small">' + (rv ? top[i].vang + ' vàng' : top[i].dung + ' câu đúng') + '</div></div>';
  }).join('') + '</div>';
}

/* mạng chập hoặc máy chủ bận trong chốc lát thì tự gửi lại 1 lần (máy chủ không đếm đôi) */
function dxGoi_(fn, args, lai) {
  return call(fn, args).catch(function (e) {
    var m = e && e.message;
    if (!(e instanceof TypeError || e instanceof SyntaxError || !m || m === 'undefined')) throw e;
    if (lai) lai();
    return new Promise(function (ok) { setTimeout(ok, 700); }).then(function () { return call(fn, args); });
  });
}

/* ================= Học sinh ================= */
function dxHoi_() {
  if (!DX_BAT || !S.token || !S.data || DX.p || document.hidden) return;
  if (Date.now() - DX.coLuc < 20000) return dxThe_();
  DX.coLuc = Date.now();
  call('modDuaCo', [S.token]).then(function (p) { DX.co = p; dxThe_(); }).catch(function () { });
}
function dxThe_() {
  var app = $('app'), cu = $('dxMoi'), man = app && app.dataset.v;
  if (!app || !DX.co || DX.p || (S.tab !== 'toi' && S.tab !== 'luyen') || man === 'gv' || man === 'dn' || (S.de && !S.de.kq)) { if (cu) cu.remove(); return; }
  if (cu) return;
  var d = document.createElement('div');
  d.id = 'dxMoi'; d.className = 'card dx-moi';
  d.innerHTML = '<div class="sp"><b>' + (DX.co.kieu === 'ruong' ? '💰 Phòng Rương vàng đang mở' : '🏎️ Phòng đua xe đang mở') + '</b><div class="muted small">' + esc(DX.co.lop) + ' · ' + esc(DX.co.chuong) + '</div></div><button class="btn" type="button">Vào phòng</button>';
  app.insertBefore(d, app.firstChild);
  d.querySelector('button').onclick = function () {
    var b = this; b.disabled = true; b.textContent = 'Đang vào…';
    dxGoi_('modDuaVao', [S.token, DX.co.id]).then(dxMo_).catch(function (e) {
      toast('⚠️ ' + ((e && e.message) || e)); DX.coLuc = 0; DX.co = null; d.remove();
    });
  };
}
function dxMo_(r) {
  DX.p = r.phong.id; DX.ve = r.ve; DX.ma = r.ma; DX.gui = false; DX.veCau = ''; DX.bao = null;
  var m = document.createElement('div'); m.id = 'dxMan'; m.className = 'dx-man';
  m.innerHTML = '<div class="dx-trong"><div class="dx-dau"><span>' + (r.phong.kieu === 'ruong' ? '💰 Rương vàng' : '🏎️ Đua xe') + '</span><span class="dx-gio" id="dxGio"></span><button type="button" class="dx-thoat" id="dxThoat">Thoát</button></div>' +
    '<div class="dx-canh nho" id="dxDuong"></div><div class="dx-bao" id="dxBao"></div><div id="dxNoi"></div></div>';
  document.body.appendChild(m);
  $('dxThoat').onclick = dxDong_;
  dxNhan_(r);
  if (DX.tm) clearInterval(DX.tm);
  DX.tm = setInterval(dxNhip_, 500);
}
function dxDong_() {
  if (DX.tm) { clearInterval(DX.tm); DX.tm = 0; }
  var m = $('dxMan'); if (m) m.remove();
  DX.p = null; DX.co = null; DX.coLuc = 0; dxHoi_();
}
function dxNhan_(r) {
  if (!DX.p || r.phong.id !== DX.p) return;
  DX.luc = Date.now(); DX.r = r; DX.nhan = Date.now();
  if (r.cau && r.cau.cho) DX.khoa = Date.now() + r.cau.cho;
  if (r.ruongKq) DX.bao = { c: r.ruongKq.loai === 'mat' || r.ruongKq.loai === 'trong' ? 'sai' : 'dung', t: rvChu_(r.ruongKq), het: Date.now() + 3500 };
  if (r.ketQua) DX.bao = r.ketQua.dung
    ? { c: 'dung', t: r.phong.kieu === 'ruong' ? '✅ Đúng – chọn 1 rương!' : r.ketQua.tang ? '🔥 Đúng 3 câu liền – tăng tốc!' : '✅ Đúng – xe tiến lên!', het: Date.now() + 2000 }
    : { c: 'sai', t: '❌ Sai rồi.' + (r.ketQua.dapAn ? ' Đáp án: ' + r.ketQua.dapAn : '') + ' · chờ 3 giây', het: Date.now() + 3200 };
  dxVe_();
}
function dxVe_() {
  var r = DX.r, p = r.phong, noi = $('dxNoi'); if (!noi) return;
  dxSan_($('dxDuong'), p, DX.ma);
  var hang = 0; p.hs.forEach(function (h, i) { if (h.ma === DX.ma) hang = i + 1; });
  var khung = p.tt === 'cho' ? 'cho' : p.tt === 'tam' ? 'tam' : p.tt === 'xong' || p.tt === 'hetgio' ? 'xong' : r.toi.xong != null ? 've' : r.toi.ruong != null ? 'r' + r.toi.ruong : r.cau ? 'c' + r.cau.stt : '';
  if (khung === DX.veCau && khung !== 'cho' && khung !== 've' && khung !== 'xong') return;
  DX.veCau = khung;
  if (khung === 'cho') noi.innerHTML = '<div class="dx-to"><b>🚦</b>Em đã vào phòng. Chờ thầy cô bấm Bắt đầu nhé!<div class="muted small">' + p.hs.length + ' bạn đã vào</div></div>';
  else if (khung === 'tam') noi.innerHTML = '<div class="dx-to"><b>⏸</b>Đang tạm dừng</div>';
  else if (khung === 've') noi.innerHTML = '<div class="dx-to">' + dxHinh_('dich', 'dx-biendich') + 'Em đã về đích, hạng ' + hang + '!<div class="muted small">Chờ các bạn về nốt…</div></div>';
  else if (khung === 'xong') noi.innerHTML = '<div class="dx-to">' + dxHinh_('dich', 'dx-biendich') + 'Hết ván · em đứng hạng ' + hang + '/' + p.hs.length + (p.kieu === 'ruong' ? ' · ' + r.toi.vang + ' vàng' : '') + '<div class="muted small">Đúng ' + r.toi.dung + '/' + r.toi.so + ' câu</div></div>' + dxBuc_(p.hs, p.kieu);
  else if (r.toi.ruong != null) rvChon_(noi, r.toi.ruong);
  else if (r.cau) dxVeCau_(noi, r.cau);
}
function rvChu_(k) {
  return k.loai === 'them' ? '💰 Được ' + k.so + ' vàng!' : k.loai === 'nhan2' ? '✨ Nhân đôi! +' + k.so + ' vàng' : k.loai === 'mat' ? '💨 Rương thủng, mất ' + k.so + ' vàng'
    : k.loai === 'lay' ? '🦊 Lấy được ' + k.so + ' vàng của ' + k.ban : k.loai === 'doi' ? '🔄 Đổi vàng với ' + k.ban + ' (' + (k.so >= 0 ? '+' : '') + k.so + ')' : '🕸️ Rương rỗng';
}
function rvChon_(noi, stt) {
  noi.innerHTML = '<div class="dx-cau rv-chon"><div class="dx-de">Chọn 1 rương</div><div>' + [1, 2, 3].map(function (i) { return '<button type="button" data-r="' + i + '">' + dxHinh_('hop') + '</button>'; }).join('') + '</div></div>';
  Array.prototype.forEach.call(noi.querySelectorAll('[data-r]'), function (b) {
    b.onclick = function () {
      if (DX.gui) return;
      DX.gui = true; b.classList.add('mo'); dxKhoa_();
      var id = DX.p;
      dxGoi_('modDuaRuong', [id, DX.ma, DX.ve, stt]).then(function (r) { DX.gui = false; if (DX.p === id) dxNhan_(r); })
        .catch(function () { DX.gui = false; dxKhoa_(); toast('⚠️ Mạng chậm, em bấm lại nhé.'); });
    };
  });
}
/* tra = hàm nhận câu trả lời (Thủ thành dùng); bỏ trống là Đua xe / Rương vàng */
function dxVeCau_(noi, c, tra) {
  var h = '<div class="dx-cau"><div class="dx-de">' + deHtml(c.de) + '</div>' +
    (c.anh || []).map(function (u) { return '<img src="' + esc(u) + '" alt="">'; }).join('');
  if (c.loai === 'TLN') h += '<div class="dx-tln"><input class="inp" id="dxTln" inputmode="decimal" autocomplete="off" placeholder="Đáp số"><button type="button" class="btn" id="dxGui">Trả lời</button></div>';
  else {
    var ds = c.loai === 'DS1' ? [['Đ', '✔️ Đúng'], ['S', '✖️ Sai']] : c.luaChon.map(function (o, i) { return ['ABCD'[i], 'ABCD'[i] + '. ' + o]; });
    h += '<div class="dx-chon">' + ds.map(function (o) { return '<button type="button" data-v="' + o[0] + '">' + deHtml(o[1]) + '</button>'; }).join('') + '</div>';
  }
  noi.innerHTML = h + '</div>';
  Array.prototype.forEach.call(noi.querySelectorAll('[data-v]'), function (b) { b.onclick = function () { (tra || dxTra_)(c.stt, b.dataset.v); }; });
  var g = $('dxGui');
  if (g) {
    var gui = function () { var v = $('dxTln').value.trim(); if (v) (tra || dxTra_)(c.stt, v); };
    g.onclick = gui; $('dxTln').onkeydown = function (e) { if (e.key === 'Enter') gui(); };
  }
  if (!tra) dxKhoa_();
}
function dxKhoa_() {
  var noi = $('dxNoi'); if (!noi) return;
  var k = DX.gui || Date.now() < DX.khoa;
  Array.prototype.forEach.call(noi.querySelectorAll('.dx-cau button'), function (b) { b.disabled = k; });
}
function dxTra_(stt, v) {
  if (DX.gui || Date.now() < DX.khoa) return;
  DX.gui = true; dxKhoa_();
  var id = DX.p;
  dxGoi_('modDuaTraLoi', [id, DX.ma, DX.ve, stt, v]).then(function (r) {
    DX.gui = false;
    if (r.nhanh) { toast('Đọc kĩ rồi bấm nhé!'); DX.khoa = Math.max(DX.khoa, Date.now() + 700); }
    if (DX.p === id) dxNhan_(r);
    dxKhoa_();
  }).catch(function (e) { DX.gui = false; dxKhoa_(); toast('⚠️ Mạng chậm, em bấm lại nhé. ' + ((e && e.message) || '')); });
}
function dxNhip_() {
  var r = DX.r; if (!r || !$('dxMan')) return;
  var p = r.phong, con = p.tt === 'chay' ? p.conLai - (Date.now() - DX.luc) : p.conLai;
  if ($('dxGio')) $('dxGio').textContent = p.tt === 'xong' ? '' : dxGio_(con);
  var bao = $('dxBao'); if (bao) { var b = DX.bao && Date.now() < DX.bao.het ? DX.bao : null; bao.className = 'dx-bao' + (b ? ' ' + b.c : ''); bao.textContent = b ? b.t : ''; }
  dxKhoa_();
  if (p.tt === 'xong' || document.hidden || DX.gui || DX.dangXem) return;
  var cho = p.tt === 'chay' && con > 0 ? 3000 : 2500;
  if (Date.now() - DX.nhan < cho) return;
  DX.dangXem = true;
  call('modDuaXem', [DX.p, DX.ma, DX.ve]).then(function (x) { DX.dangXem = false; if (!DX.gui) dxNhan_(x); })
    .catch(function (e) {
      DX.dangXem = false; DX.nhan = Date.now();
      var m = (e && e.message) || '';
      if (/mời em ra|vào lại phòng/.test(m)) { toast(m); dxDong_(); }
      else if (/đóng/.test(m)) { toast('Thầy cô đã đóng phòng.'); dxDong_(); }
    });
}
if (DX_BAT) {
  onHook('sau_ve', function () { setTimeout(dxHoi_, 0); });
  setInterval(function () { if ((S.tab === 'toi' || S.tab === 'luyen') && !(window.GVS && GVS.tk)) dxHoi_(); }, 20000);
}

/* ================= Giáo viên ================= */
function dxGvDung_() { if (DXG.tm) { clearTimeout(DXG.tm); DXG.tm = 0; } DXG.luot++; DXG.tai = null; }
function dxGvVe_(el) {
  dxGvDung_(); DXG.el = el; DXG.p = null; DXG.dangKt = false; DXG.lenh = false; DXG.ketQua = '';
  el.innerHTML = gvTop_(DXG.kieu === 'ruong' ? '💰 Rương vàng' : '🏎️ Đua xe', 'gvSelDx') + '<button type="button" class="tc-ve" id="dxVeTro">‹ Các trò chơi</button><div id="dxGv"><div class="spin">Đang tải…</div></div>';
  gvGanLop_('gvSelDx', function () { dxGvVe_(el); });
  $('dxVeTro').onclick = function () { dxGvDung_(); tcVe_(el); };
  var luot = DXG.luot;
  gvGoi_('gvDuaCu', [GVS.lop, DXG.kieu]).then(function (cu) {
    if (luot !== DXG.luot || !$('dxGv')) return;
    if (cu) { DXG.id = cu.id; DXG.khoa = cu.khoa; return dxGvPhong_(); }
    dxGvTao_();
  }).catch(dxGvLoi_);
}
function dxGvLoi_(e) { var o = $('dxGv'); if (o) o.innerHTML = '<div class="warn">' + esc((e && e.message) || String(e)) + '</div>'; }
/* mở phòng theo cài đặt (lần đầu từ form, "Chơi lại" dùng cài đặt đã nhớ) */
function dxGvMo_(o2, loi) {
  var luot = DXG.luot;
  gvGoi_('gvDuaMo', [GVS.lop, o2]).then(function (p) {
    if (luot !== DXG.luot) return;
    DXG.id = p.id; DXG.khoa = p.khoa; DXG.ketQua = ''; DXG.dangKt = false; dxGvPhong_();
    if (o2.thu) dxThuTai_();
  }).catch(function (e) { gvLoi_(e); if (loi) loi(); });
}
function dxGvTao_() {
  var luot = DXG.luot;
  gvGoi_('gvDuaChuong', [GVS.lop]).then(function (r) {
    var o = $('dxGv'); if (!o || luot !== DXG.luot) return;
    var cd = tcNho_(DXG.kieu);
    var chon = function (id, ds, macDinh, don) { return '<select class="gv-sel" id="' + id + '">' + ds.map(function (x) { return '<option value="' + x + '"' + (x === macDinh ? ' selected' : '') + '>' + x + don + '</option>'; }).join('') + '</select>'; };
    var tich = function (id, bat, chu) { return '<label class="ngang"><input type="checkbox" id="' + id + '"' + (bat === false ? '' : ' checked') + '> ' + chu + '</label>'; };
    o.innerHTML = '<div class="card dx-form"><label>Câu hỏi lấy từ<select class="gv-sel" id="dxCh"><option value="">Các chương lớp đã học (' + r.daHoc + ' câu)</option>' +
      r.ds.map(function (c) {
        var muc = function (gt, chu, so) { return '<option value="' + esc(gt) + '"' + (cd.chuong === gt ? ' selected' : '') + (so < 5 ? ' disabled' : '') + '>' + esc(chu) + ' (' + so + ' câu' + (so < 5 ? ', cần 5' : '') + ')</option>'; };
        return '<optgroup label="' + esc(c.mon + ' · ' + c.ten) + '">' + muc(c.ten, 'Cả chương: ' + c.ten, c.so) +
          (c.bai || []).map(function (b) { return muc(c.ten + '¦' + b.ten, b.ten, b.so); }).join('') + '</optgroup>';
      }).join('') + '</select></label>' +
      '<label>Thời gian' + chon('dxPhut', [3, 5, 7, 10], cd.phut || 5, ' phút') + '</label>' +
      tich('dxCong', cd.cong, 'Cộng điểm lớp cho top 3 (+3 / +2 / +1)') +
      tich('dxMuon', cd.muon, 'Cho bạn đến muộn vào khi ván đã chạy') +
      tich('dxHien', cd.hienDa, 'Trả lời sai thì hiện đáp án đúng') +
      (DXG.kieu === 'ruong' ? '<div class="muted small">Đúng 1 câu được mở 1 trong 3 rương: được vàng, nhân đôi, mất vàng, lấy hoặc đổi vàng với bạn. Hết giờ ai nhiều vàng nhất thắng.</div>' :
      '<div class="tc-rieng">Riêng Đua xe</div><label>Độ dài đường đua' + chon('dxVach', [10, 15, 20], cd.vach || 15, ' nấc') + '</label>' +
      '<div class="muted small">Mỗi câu đúng tiến 1 nấc, đúng 3 câu liền được thêm 1 nấc; sai phải chờ 3 giây.</div>') +
      '<div class="dx-nut"><button type="button" class="btn" id="dxMoPhong">Mở phòng</button></div></div>' +
      '<div class="tc-thu"><button type="button" id="dxThu">🤖 Thử tải 30 học sinh ảo</button></div>';
    var mo = function (thu) {
      $('dxMoPhong').disabled = $('dxThu').disabled = true;
      var o2 = { chuong: $('dxCh').value, phut: Number($('dxPhut').value), vach: $('dxVach') ? Number($('dxVach').value) : 15, kieu: DXG.kieu, cong: $('dxCong').checked, muon: $('dxMuon').checked, hienDa: $('dxHien').checked };
      if (thu) { o2.thu = true; o2.phut = 2; o2.vach = 10; } else tcNho_(DXG.kieu, o2);
      dxGvMo_(o2, function () { if ($('dxMoPhong')) $('dxMoPhong').disabled = $('dxThu').disabled = false; });
    };
    $('dxMoPhong').onclick = function () { mo(false); };
    $('dxThu').onclick = function () { mo(true); };
  }).catch(dxGvLoi_);
}
function dxGvPhong_() {
  var o = $('dxGv'); if (!o) return;
  o.innerHTML = '<div class="card"><div class="dx-dau"><span id="dxTt"></span><span class="dx-gio" id="dxGvGio"></span></div><div class="dx-nut" id="dxLenh"></div>' +
    (o.requestFullscreen ? '<button type="button" class="tc-ve" id="dxToan">⛶ Chiếu toàn màn hình</button>' : '') + '</div>' +
    '<div id="dxTai"></div><div id="dxCho"></div><div class="dx-canh" id="dxGvDuong"></div><div id="dxBucGv"></div>' +
    '<details class="card tc-sai" id="dxSaiHop" hidden><summary>📊 Câu sai nhiều nhất</summary><div id="dxSai"></div></details><div id="dxKq"></div>';
  if ($('dxToan')) $('dxToan').onclick = function () { if (document.fullscreenElement) document.exitFullscreen(); else o.requestFullscreen(); };
  dxGvHoi_();
}
function dxGvHoi_() {
  clearTimeout(DXG.tm);
  var luot = DXG.luot;
  if (!$('dxGvDuong')) return;
  call('gvDuaXem', [DXG.id, DXG.khoa]).then(function (p) {
    if (luot !== DXG.luot || !$('dxGvDuong')) return;
    dxGvCapNhat_(p);
    if (p.tt === 'hetgio' || (p.tt === 'chay' && p.hs.length && p.hs.every(function (h) { return h.xong != null; }))) dxGvKetThuc_();
    else if (p.tt !== 'xong') DXG.tm = setTimeout(dxGvHoi_, 1200);
  }).catch(function (e) {
    if (luot !== DXG.luot) return;
    if (/đóng/.test((e && e.message) || '')) return dxGvVe_(DXG.el);
    DXG.tm = setTimeout(dxGvHoi_, 3000);
  });
}
/* chỉ ghi lại khi nội dung đổi, để khỏi chớp và không mất chỗ đang bấm */
function dxDat_(id, h) { var o = $(id); if (o && o._h !== h) { o._h = h; o.innerHTML = h; return true; } return false; }
function dxGvCapNhat_(p) {
  DXG.p = p;
  var xong = p.tt === 'xong';
  $('dxTt').textContent = p.lop + ' · ' + ({ cho: 'Phòng chờ', chay: 'Đang chơi', tam: 'Tạm dừng', hetgio: 'Hết giờ', xong: 'Kết quả' })[p.tt] + ' · ' + p.hs.length + (p.siSo ? '/' + p.siSo : '') + ' bạn' + (p.thu ? ' (thử tải)' : '');
  $('dxGvGio').textContent = xong ? '' : dxGio_(p.conLai);
  var nut = p.tt === 'cho' ? [['batdau', '▶ Bắt đầu'], ['huy', 'Đóng phòng']] : p.tt === 'chay' ? [['tam', '⏸ Tạm dừng'], ['kt', '⏹ Kết thúc']]
    : p.tt === 'tam' ? [['tiep', '▶ Tiếp tục'], ['kt', '⏹ Kết thúc']] : p.tt === 'hetgio' ? [['kt', p.thu ? '⏹ Kết thúc' : '💾 Lưu kết quả']]
      : p.thu ? [['huy', 'Đóng, làm ván mới']] : p.luu ? [['lai', '🔁 Chơi lại'], ['moi', 'Đổi cài đặt']] : [['kt', '💾 Lưu kết quả']];
  var box = $('dxLenh'), khoa = nut.map(function (n) { return n[0]; }).join() + DXG.dangKt;
  if (box.dataset.k !== khoa) {
    box.dataset.k = khoa;
    box.innerHTML = nut.map(function (n, i) { return '<button type="button" class="btn' + (i ? ' ghost' : '') + '" data-l="' + n[0] + '"' + (DXG.dangKt ? ' disabled' : '') + '>' + n[1] + '</button>'; }).join('');
    Array.prototype.forEach.call(box.querySelectorAll('button'), function (b) { b.onclick = function () { dxGvLenh_(b.dataset.l); }; });
  }
  /* phòng chờ: ai đã vào (bấm tên để mời ra), ai chưa vào */
  var cho = '';
  if (p.tt === 'cho') {
    cho = '<div class="card tc-cho"><div class="muted">Em mở <b>' + esc(location.host + location.pathname) + '</b> → bấm <b>Vào phòng</b></div>' +
      '<h4>Đã vào: ' + p.hs.length + '</h4><div class="tc-ten">' + (p.hs.map(function (h) { return '<button type="button" data-moi="' + esc(h.ma) + '" data-ten="' + esc(h.ten) + '" title="Mời ra">' + esc(h.ten) + '</button>'; }).join('') || '<span class="muted">Chưa có bạn nào</span>') + '</div>' +
      (p.vang && p.vang.length ? '<h4>Chưa vào: ' + p.vang.length + '</h4><div class="tc-ten vang">' + p.vang.map(function (t) { return '<span>' + esc(t) + '</span>'; }).join('') + '</div>' : '') + '</div>';
  }
  if (dxDat_('dxCho', cho)) Array.prototype.forEach.call($('dxCho').querySelectorAll('[data-moi]'), function (b) {
    b.onclick = function () { if (confirm('Mời ' + b.dataset.ten + ' ra khỏi phòng này?')) dxGvLenh_('moi', b.dataset.moi); };
  });
  $('dxGvDuong').hidden = p.tt === 'cho';
  dxSan_($('dxGvDuong'), p, '');
  if (xong) dxDat_('dxBucGv', dxBuc_(p.hs, p.kieu) + (DXG.ketQua ? '<div class="card">' + DXG.ketQua + '</div>' : ''));
  /* câu sai: đang chơi thì gấp lại và giấu đáp án (đang chiếu cho lớp), xong ván mới mở */
  var sai = p.sai || [], hop = $('dxSaiHop');
  hop.hidden = !sai.length;
  dxDat_('dxSai', sai.map(function (c) {
    return '<div class="tc-cau"><b>' + c.sai + '/' + c.tong + ' lượt sai</b><div>' + deHtml(c.de) + '</div>' + (xong ? '<div class="muted small">Đáp án: ' + deHtml(c.dapAn) + '</div>' : '') + '</div>';
  }).join(''));
  if (xong && !hop.dataset.mo) { hop.dataset.mo = '1'; hop.open = true; }
  dxDat_('dxKq', xong && p.hs.length ? '<div class="card"><b>Từng bạn</b><table class="tc-bang"><tr><th></th><th>Tên</th>' + (p.kieu === 'ruong' ? '<th>Vàng</th>' : '') + '<th>Đúng</th><th>Tỉ lệ</th></tr>' +
    p.hs.map(function (h, i) { return '<tr><td>' + (i + 1) + '</td><td>' + esc(h.ten) + '</td>' + (p.kieu === 'ruong' ? '<td>' + h.vang + '</td>' : '') + '<td>' + h.dung + '/' + h.so + '</td><td>' + (h.so ? Math.round(h.dung / h.so * 100) + '%' : '–') + '</td></tr>'; }).join('') + '</table>' +
    (p.vang && p.vang.length ? '<div class="muted small">Không tham gia: ' + p.vang.map(esc).join(', ') + '</div>' : '') + '</div>' : '');
}
function dxGvLenh_(l, ma) {
  if (l === 'kt') { if (DXG.p.tt !== 'hetgio' && DXG.p.tt !== 'xong' && !confirm('Kết thúc ván chơi?')) return; return dxGvKetThuc_(); }
  if (l === 'moi' && !ma) return dxGvVe_(DXG.el);
  if (l === 'lai') {
    var cd = tcNho_(DXG.kieu);
    Array.prototype.forEach.call($('dxLenh').querySelectorAll('button'), function (b) { b.disabled = true; });
    clearTimeout(DXG.tm);
    return dxGvMo_(cd, function () { dxGvPhong_(); });
  }
  if (l === 'batdau' && !DXG.p.hs.length) return toast('Chưa có bạn nào vào phòng.');
  if (DXG.lenh) return;
  DXG.lenh = true;
  call('gvDuaLenh', [DXG.id, DXG.khoa, l, ma || '']).then(function (r) {
    DXG.lenh = false;
    if (r.huy) { DXG.ketQua = ''; return dxGvVe_(DXG.el); }
    if ($('dxGvDuong')) { dxGvCapNhat_(r); dxGvHoi_(); }
  }).catch(function (e) { DXG.lenh = false; gvLoi_(e); });
}
function dxGvKetThuc_() {
  if (DXG.dangKt) return;
  DXG.dangKt = true; clearTimeout(DXG.tm);
  var luot = DXG.luot;
  if ($('dxTt')) $('dxTt').textContent = 'Đang kết thúc và lưu kết quả…';
  gvGoi_('gvDuaKetThuc', [DXG.id]).then(function (p) {
    DXG.dangKt = false;
    if (luot !== DXG.luot || !$('dxGvDuong')) return;
    DXG.ketQua = p.daLuu ? '✅ Đã lưu lượt luyện cho ' + p.daLuu.em + ' em (+' + p.daLuu.exp + ' EXP)' + (p.daLuu.thuong.length ? ', cộng điểm lớp cho top ' + p.daLuu.thuong.length : '') + '.' : '';
    dxGvCapNhat_(p);
  }).catch(function (e) {
    DXG.dangKt = false; gvLoi_(e);
    if (luot === DXG.luot && $('dxGvDuong')) DXG.tm = setTimeout(dxGvHoi_, 4000);
  });
}

/* ---- Thử tải: 30 học sinh ảo gửi yêu cầu thật tới máy chủ, đo thời gian phản hồi ---- */
function dxThuTai_() {
  var T = DXG.tai = { ms: [], lai: 0, loi: 0, vao: 0, loiCuoi: '' }, id = DXG.id, khoa = DXG.khoa, so = 30;
  function song() { return DXG.tai === T && $('dxTai'); }
  function do_(fn, args) {
    var t0 = Date.now();
    return dxGoi_(fn, args, function () { T.lai++; }).then(function (r) { T.ms.push(Date.now() - t0); ve(); return r; }, function (e) { T.loi++; T.loiCuoi = (e && e.message) || String(e); ve(); throw e; });
  }
  function ve(xong) {
    if (!song()) return;
    var a = T.ms.slice().sort(function (x, y) { return x - y; }), q = function (f) { return a.length ? (a[Math.min(a.length - 1, Math.floor(a.length * f))] / 1000).toFixed(1).replace('.', ',') + 's' : '–'; };
    var tot = !T.loi && a.length && a[Math.floor(a.length * 0.95)] < 4000 && T.vao === so;
    $('dxTai').innerHTML = '<div class="card"><b>🤖 Thử tải ' + so + ' học sinh ảo</b><div class="dx-so"><div><b>' + T.vao + '/' + so + '</b>đã vào phòng</div><div><b>' + a.length + '</b>yêu cầu xong</div><div><b>' + T.loi + '</b>lỗi</div>' +
      '<div><b>' + q(0.5) + '</b>phản hồi thường gặp</div><div><b>' + q(0.95) + '</b>95% nhanh hơn</div><div><b>' + q(1) + '</b>chậm nhất</div></div>' +
      (T.lai ? '<div class="muted small">' + T.lai + ' yêu cầu bị chập, app tự gửi lại.</div>' : '') +
      (T.xong ? '<div class="' + (tot ? 'muted' : 'warn') + '">' + (tot ? '✅ Ổn: cả 30 bạn vào được, không lỗi.' : '⚠️ Chưa ổn: ' + (T.loi ? 'có ' + T.loi + ' lỗi (' + esc(T.loiCuoi) + ')' : 'phản hồi chậm') + '.') + '</div>' : '') + '</div>';
  }
  var ds = [];
  for (var i = 1; i <= so; i++) ds.push(i);
  ve();
  Promise.all(ds.map(function (n) {
    return do_('modDuaAoVao', [id, khoa, n]).then(function (r) { T.vao++; ve(); return r; }, function () { return null; });
  })).then(function (ao) {
    ao = ao.filter(Boolean);
    if (!song() || !ao.length) { T.xong = true; return ve(); }
    return do_('gvDuaLenh', [id, khoa, 'batdau']).then(function (r) {
      if (!song()) return;
      dxGvCapNhat_(r); dxGvHoi_();
      return Promise.all(ao.map(function (b) {
        return new Promise(function (xong) {
          var stt = 0, lan = 0;
          (function buoc() {
            if (!song() || lan++ > 40 || (DXG.p && (DXG.p.tt === 'xong' || DXG.p.tt === 'hetgio'))) return xong();
            setTimeout(function () {
              do_('modDuaTraLoi', [id, b.ma, b.ve, stt, 'A']).then(function (r) {
                stt = r.toi.so;
                if (r.toi.ruong != null) return do_('modDuaRuong', [id, b.ma, b.ve, r.toi.ruong]).then(buoc, buoc);
                if (r.toi.xong != null || r.phong.tt !== 'chay' && r.phong.tt !== 'tam') return xong();
                buoc();
              }, buoc);
            }, 3200 + Math.random() * 3000);
          })();
        });
      }));
    }).then(function () { T.xong = true; ve(); });
  }).catch(function () { T.xong = true; ve(); });
}

if (DX_BAT) {
  TC_TRO.push({ id: 'dua', icon: '🏎️', ten: 'Đua xe', mota: 'Cả lớp cùng đua, trả lời đúng thì xe chạy', ve: function (el) { DXG.kieu = 'dua'; dxGvVe_(el); }, dung: dxGvDung_ });
  TC_TRO.push({ id: 'ruong', icon: '💰', ten: 'Rương vàng', mota: 'Cả lớp: trả lời đúng thì mở rương', ve: function (el) { DXG.kieu = 'ruong'; dxGvVe_(el); }, dung: dxGvDung_ });
}
