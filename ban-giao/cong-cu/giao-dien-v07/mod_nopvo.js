/* ===== Nộp vở ghi / BTVN bằng ảnh chụp (beta) =====
   Học sinh: thẻ "Nộp vở & BTVN" ở tab Học tập → chụp ảnh → máy kiểm mờ / tối / quá nhỏ ngay trên điện thoại → gửi,
   máy chủ nhờ AI so với ảnh bảng (nopvo.mjs). Giáo viên: công cụ "Vở & BTVN" (mở buổi, tải ảnh bảng, lưới duyệt, danh sách thiếu).
   Máy chủ: ModNopVo.gs, chỉ bật cho lớp trong CauHinh NOP_VO_LOP. */
var NV_MO = true;   /* lên chính thức 1.30.0; lớp nào được nộp do CauHinh NOP_VO_LOP */
var NV = { anh: [], dang: false, buoi: null, gv: { lop: '', ct: null, buoi: null } };
var NV_TT = { dat: ['✅', 'Đạt', 'nv-dat'], chuaDat: ['↻', 'Chụp lại', 'nv-lai'], cho: ['⏳', 'Chờ cô xem', 'nv-cho'], khongDat: ['↻', 'Cô trả lại', 'nv-lai'] };
var NV_TEN = { vo: 'Vở ghi', btvn: 'BTVN' };

function nvNgayNgan_(s) { return s ? Number(s.slice(8, 10)) + '/' + Number(s.slice(5, 7)) : ''; }
function nvHomNay_() { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
function nvChip_(nop) {
  if (!nop) return '<span class="nv-chip nv-chua">Chưa nộp</span>';
  var t = NV_TT[nop.tt] || NV_TT.cho;
  return '<span class="nv-chip ' + t[2] + '">' + t[0] + ' ' + t[1] + (nop.tiLe != null && nop.tt === 'dat' ? ' · ' + nop.tiLe + '%' : '') + '</span>';
}

/* ---------- Ảnh: thu nhỏ + kiểm chất lượng ngay trên máy ---------- */
function nvMoAnh_(file) {
  if (window.createImageBitmap) return createImageBitmap(file, { imageOrientation: 'from-image' }).catch(function () { return nvMoAnhCu_(file); });
  return nvMoAnhCu_(file);
}
function nvMoAnhCu_(file) {
  return new Promise(function (ok, loi) {
    var u = URL.createObjectURL(file), im = new Image();
    im.onload = function () { ok(im); };
    im.onerror = function () { loi(new Error('Không mở được ảnh.')); };
    im.src = u;
  });
}
function nvXam_(src, w, h, r) {
  var k = Math.min(1, r / Math.max(w, h)), cw = Math.max(3, Math.round(w * k)), ch = Math.max(3, Math.round(h * k));
  var cv = document.createElement('canvas'); cv.width = cw; cv.height = ch;
  var g = cv.getContext('2d'); g.drawImage(src, 0, 0, cw, ch);
  var d = g.getImageData(0, 0, cw, ch).data, xam = new Float32Array(cw * ch);
  for (var i = 0; i < cw * ch; i++) xam[i] = 0.299 * d[i * 4] + 0.587 * d[i * 4 + 1] + 0.114 * d[i * 4 + 2];
  return { x: xam, w: cw, h: ch };
}
function nvKiemChatLuong_(src, w, h) {
  if (Math.min(w, h) < 480) return 'Ảnh quá nhỏ';
  var a = nvXam_(src, w, h, 220), n = a.w * a.h, tong = 0, tong2 = 0;
  for (var i = 0; i < n; i++) { tong += a.x[i]; tong2 += a.x[i] * a.x[i]; }
  var tb = tong / n, lech = Math.sqrt(Math.max(0, tong2 / n - tb * tb));
  if (tb < 55) return 'Ảnh quá tối';
  if (lech < 12) return 'Ảnh gần như trống';
  var b = nvXam_(src, w, h, 600), s = 0, s2 = 0, m = 0, cw = b.w;
  for (var y = 1; y < b.h - 1; y++) for (var x = 1; x < cw - 1; x++) {
    var j = y * cw + x, l = 4 * b.x[j] - b.x[j - 1] - b.x[j + 1] - b.x[j - cw] - b.x[j + cw];
    s += l; s2 += l * l; m++;
  }
  if (m && s2 / m - (s / m) * (s / m) < 12) return 'Ảnh bị mờ';
  return '';
}
/* Chống gian lận: đọc máy chụp + giờ chụp trong ảnh (EXIF của JPEG) trước khi thu nhỏ (thu nhỏ làm mất thông tin này) */
function nvExif_(buf) {
  var v = new DataView(buf), ra = { may: '', gio: '' };
  if (v.byteLength < 4 || v.getUint16(0) !== 0xFFD8) return ra;
  var o = 2;
  while (o + 4 < v.byteLength) {
    var mk = v.getUint16(o), len = v.getUint16(o + 2);
    if (mk === 0xFFE1 && v.getUint32(o + 4) === 0x45786966) {
      var t = o + 10, le = v.getUint16(t) === 0x4949;
      var u16 = function (p) { return v.getUint16(p, le); }, u32 = function (p) { return v.getUint32(p, le); };
      var chu = function (p, n) { var s2 = ''; for (var i = 0; i < n && p + i < v.byteLength; i++) { var c = v.getUint8(p + i); if (!c) break; s2 += String.fromCharCode(c); } return s2.trim(); };
      var doc = function (ifd, can) {
        var kq = {}, n = u16(t + ifd);
        for (var i = 0; i < n; i++) {
          var e = t + ifd + 2 + i * 12, tag = u16(e), dem = u32(e + 4), vt = dem > 4 ? t + u32(e + 8) : e + 8;
          if (can.indexOf(tag) >= 0) kq[tag] = tag === 0x8769 ? u32(e + 8) : chu(vt, dem);
        }
        return kq;
      };
      try {
        var a = doc(u32(t + 4), [0x010F, 0x0110, 0x0132, 0x8769]);
        ra.may = ((a[0x010F] || '') + ' ' + (a[0x0110] || '')).trim();
        var g = a[0x0132] || '';
        if (a[0x8769]) { var b = doc(a[0x8769], [0x9003]); g = b[0x9003] || g; }
        var m = /^(\d{4}):(\d\d):(\d\d) (\d\d):(\d\d)/.exec(g);
        if (m) ra.gio = m[1] + '-' + m[2] + '-' + m[3] + 'T' + m[4] + ':' + m[5] + ':00+07:00';
      } catch (e) { }
      return ra;
    }
    if (mk === 0xFFDA || len < 2) break;
    o += 2 + len;
  }
  return ra;
}
/* Mã ảnh (dHash 256 bit, 64 ký tự hex): 2 ảnh gần giống nhau có mã gần giống nhau → bắt ảnh trùng giữa các bạn */
function nvMaAnh_(src, w, h) {
  var cv = document.createElement('canvas'); cv.width = 17; cv.height = 16;
  var g = cv.getContext('2d'); g.drawImage(src, 0, 0, 17, 16);
  var d = g.getImageData(0, 0, 17, 16).data, bit = '', hex = '';
  for (var y = 0; y < 16; y++) for (var x = 0; x < 16; x++) {
    var i = (y * 17 + x) * 4, j = i + 4;
    bit += (d[i] + d[i + 1] + d[i + 2]) > (d[j] + d[j + 1] + d[j + 2]) ? '1' : '0';
  }
  for (var k = 0; k < 256; k += 4) hex += parseInt(bit.substr(k, 4), 2).toString(16);
  return hex;
}
function nvXuLyAnh_(file) {
  if (String(file.type).indexOf('image/') !== 0) return Promise.reject(new Error('File không phải ảnh.'));
  var exif = (file.slice ? file.slice(0, 196608).arrayBuffer() : Promise.resolve(new ArrayBuffer(0))).then(nvExif_, function () { return { may: '', gio: '' }; });
  return Promise.all([nvMoAnh_(file), exif]).then(function (x) {
    var src = x[0], meta = x[1];
    if (!meta.gio && file.lastModified) meta.gio = new Date(file.lastModified).toISOString();
    var w = src.width || src.naturalWidth, h = src.height || src.naturalHeight;
    var loi = nvKiemChatLuong_(src, w, h);
    meta.hash = nvMaAnh_(src, w, h);
    var k = Math.min(1, 1280 / Math.max(w, h)), cv = document.createElement('canvas');
    cv.width = Math.round(w * k); cv.height = Math.round(h * k);
    var g = cv.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, cv.width, cv.height); g.drawImage(src, 0, 0, cv.width, cv.height);
    if (src.close) try { src.close(); } catch (e) { }
    var url = cv.toDataURL('image/jpeg', 0.72);
    return { url: url, b64: url.split(',')[1], loi: loi, meta: meta };
  });
}

/* ---------- Học sinh ---------- */
function nvDuLieu_() { return S && S.data && S.data.mod && S.data.mod.NopVo; }
function nvVeThe_() {
  if (!NV_MO) return;
  var app = $('app'); if (!app || app.dataset.v !== 'hoc') return;
  var d = nvDuLieu_(); if (!d || !d.bat) return;
  var the = app.querySelector('.nv-the');
  if (!the) { the = document.createElement('div'); the.className = 'card nv-the'; app.insertBefore(the, app.firstChild ? app.firstChild.nextSibling : null); }
  var ds = d.buoi || [];
  var h = '<h3><span class="ic">📸</span> Nộp vở ghi & BTVN</h3>';
  if (!ds.length) h += '<p class="nv-trong">Chưa có buổi nào cô mở để nộp ảnh.</p>';
  else h += '<div class="nv-ds">' + ds.map(function (b, i) {
    var xong = b.nop && b.nop.tt === 'dat' && b.nop.coDuyet;
    var han = !b.nop && b.ngay === nvHomNay_() ? '<small class="nv-han">⏰ Hạn 23h59 hôm nay – nộp đúng hạn +2 điểm</small>' : (!b.nop && b.ngay < nvHomNay_() ? '<small class="nv-han nv-tre">Đã quá hạn – nộp ngay kẻo bị −2 ở buổi sau</small>' : '');
    return '<div class="nv-dong"><div class="nv-dong-t"><b>' + NV_TEN[b.loai] + ' · ' + nvNgayNgan_(b.ngay) + '</b><small>' + esc(b.lop) + '</small>' + han +
      (b.nop && b.nop.lyDo && b.nop.tt !== 'dat' ? '<em>' + esc(b.nop.lyDo) + '</em>' : '') + '</div>' + nvChip_(b.nop) +
      (xong ? '' : '<button class="nv-nut' + (b.nop && b.nop.tt === 'dat' ? ' nv-nut-p' : '') + '" data-nv="' + i + '">' + (b.nop ? '✏️ Sửa bài' : 'Nộp') + '</button>') + '</div>';
  }).join('') + '</div>';
  the.innerHTML = h;
  Array.prototype.forEach.call(the.querySelectorAll('[data-nv]'), function (b) {
    b.onclick = function () {
      var x = ds[Number(b.dataset.nv)];
      if (x.nop && x.nop.tt === 'dat' && !confirm('Bài này đã đạt. Sửa bài thì máy sẽ chấm lại từ đầu, em chắc chưa?')) return;
      nvMoNop_(x);
    };
  });
}
onHook('sau_ve', function () { nvVeThe_(); setTimeout(nvVeThe_, 0); setTimeout(nvVeThe_, 500); });

function nvMoNop_(b) {
  NV.buoi = b; NV.anh = []; NV.dang = false;
  var o = document.createElement('div'); o.className = 'nv-phu'; o.id = 'nvPhu';
  o.innerHTML = '<div class="nv-hop"><div class="nv-dau"><b>📸 ' + NV_TEN[b.loai] + ' · ' + nvNgayNgan_(b.ngay) + '</b><button class="nv-x" id="nvDong">✕</button></div>' +
    '<div class="nv-meo">' + (b.loai === 'vo' ? 'Chụp <b>từng trang vở</b> của buổi này, thẳng, đủ sáng, thấy rõ chữ.' : 'Chụp <b>từng trang bài làm</b>, thấy rõ số câu và lời giải.') +
    ' Tối đa ' + ((nvDuLieu_() || {}).toiDa || 6) + ' ảnh.</div>' +
    '<div class="nv-luoi" id="nvLuoi"></div>' +
    '<label class="nv-chup"><input type="file" accept="image/*" capture="environment" id="nvTep" hidden>📷 Chụp ảnh (mỗi lần 1 trang)</label>' +
    '<div id="nvKq"></div><button class="nv-gui" id="nvGui" disabled>Gửi bài</button></div>';
  document.body.appendChild(o);
  $('nvDong').onclick = function () { if (!NV.dang) o.remove(); };
  $('nvTep').onchange = function () { nvThemAnh_(this.files); this.value = ''; };
  $('nvGui').onclick = nvGui_;
  nvVeLuoi_();
}
function nvThemAnh_(files) {
  var toiDa = (nvDuLieu_() || {}).toiDa || 6, ds = Array.prototype.slice.call(files || []);
  if (NV.anh.length + ds.length > toiDa) { toast('Tối đa ' + toiDa + ' ảnh.'); ds = ds.slice(0, Math.max(0, toiDa - NV.anh.length)); }
  var lam = function () {
    if (!ds.length) { nvVeLuoi_(); return; }
    var f = ds.shift();
    NV.anh.push({ dang: true }); var it = NV.anh[NV.anh.length - 1]; nvVeLuoi_();
    nvXuLyAnh_(f).then(function (a) { it.dang = false; it.url = a.url; it.b64 = a.b64; it.loi = a.loi; it.meta = a.meta; }, function (e) { NV.anh.splice(NV.anh.indexOf(it), 1); toast(e.message); }).then(lam);
  };
  lam();
}
function nvVeLuoi_() {
  var l = $('nvLuoi'); if (!l) return;
  l.innerHTML = NV.anh.map(function (a, i) {
    if (a.dang) return '<div class="nv-o nv-o-dang"><span class="spin"></span></div>';
    return '<div class="nv-o' + (a.loi ? ' nv-o-loi' : '') + '"><img src="' + a.url + '" alt=""><span class="nv-so">' + (i + 1) + '</span>' +
      (a.loi ? '<span class="nv-o-ly">⚠️ ' + esc(a.loi) + ' – chụp lại</span>' : '') + '<button class="nv-o-x" data-x="' + i + '">✕</button></div>';
  }).join('');
  Array.prototype.forEach.call(l.querySelectorAll('[data-x]'), function (b) { b.onclick = function () { NV.anh.splice(Number(b.dataset.x), 1); nvVeLuoi_(); }; });
  var tot = NV.anh.length && NV.anh.every(function (a) { return !a.dang && !a.loi; });
  var g = $('nvGui'); if (g) { g.disabled = !tot || NV.dang; g.textContent = NV.anh.some(function (a) { return a.loi; }) ? 'Bỏ ảnh lỗi rồi gửi' : 'Gửi bài'; }
}
function nvGui_() {
  if (NV.dang) return;
  var b = NV.buoi; NV.dang = true; nvVeLuoi_();
  $('nvKq').innerHTML = '<div class="nv-dangcham"><span class="spin"></span> Đang gửi, máy đang xem bài của em…</div>';
  call('modNopVoTai', [S.token, b.lop, b.ngay, b.loai, NV.anh.map(function (a) { return a.b64; }), NV.anh.map(function (a) { return a.meta || {}; })]).then(function (r) {
    NV.dang = false;
    b.nop = { tt: r.tt, tiLe: r.tiLe, lyDo: r.lyDo, soAnh: NV.anh.length };
    var t = NV_TT[r.tt] || NV_TT.cho;
    $('nvKq').innerHTML = '<div class="nv-kq ' + t[2] + '"><b>' + t[0] + ' ' + (r.tt === 'dat' ? 'Đạt rồi!' : r.tt === 'cho' ? 'Đã nộp – chờ cô xem' : 'Chưa đạt') + '</b><p>' + esc(r.lyDo || '') + '</p>' +
      (r.sachDep && r.tt === 'dat' ? '<p class="nv-muon nv-ok">🌟 Vở sạch đẹp – nhiều màu, trình bày kĩ!</p>' : '') +
      (r.muon && r.tt !== 'chuaDat' ? '<p class="nv-muon">⏰ Em nộp sau 23h59 ngày học nên không được cộng điểm đúng hạn. Lần sau nộp sớm hơn nhé!</p>' : (r.tt !== 'chuaDat' ? '<p class="nv-muon nv-ok">🎉 Nộp đúng hạn: +2 điểm lớp</p>' : '')) + '</div>';
    if (r.muon && window.toast) toast('⏰ Nộp muộn – không được cộng điểm');
    if (r.tt === 'chuaDat') { NV.anh = []; nvVeLuoi_(); }
    else { $('nvGui').textContent = 'Xong'; $('nvGui').disabled = false; $('nvGui').onclick = function () { $('nvPhu').remove(); }; $('nvTep').parentNode.style.display = 'none'; Array.prototype.forEach.call(document.querySelectorAll('.nv-o-x'), function (x) { x.remove(); }); }
    if (r.tt === 'dat' && window.confetti) try { confetti(); } catch (e) { }
    nvVeThe_();
  }, function (e) {
    NV.dang = false; nvVeLuoi_();
    $('nvKq').innerHTML = '<div class="nv-kq nv-lai"><b>Chưa gửi được</b><p>' + esc((e && e.message) || 'Lỗi mạng, em thử lại.') + '</p></div>';
  });
}

/* ---------- Giáo viên ---------- */
if (NV_MO && window.GV && GV.man) GV.man.push({ id: 'nopvo', icon: '📸', ten: 'Vở & BTVN', ve: nvGvVe_ });

function nvGvVe_(el) {
  NV.gv.el = el;
  el.innerHTML = gvTop_('📸 Vở & BTVN', 'nvSel') +
    '<div class="card nv-mo"><b>Mở buổi nộp ảnh</b><div class="nv-mo-h"><input type="date" id="nvNgay" value="' + nvHomNay_() + '">' +
    '<select id="nvLoai"><option value="vo">Vở ghi</option><option value="btvn">BTVN</option></select></div>' +
    '<div class="nv-mo-h"><label class="nv-nut nv-nut-c"><input type="file" accept="image/*,application/pdf" multiple id="nvBangTep" hidden>📷 Tải ảnh / PDF bảng, phiếu</label>' +
    '<button class="nv-nut nv-nut-p" id="nvMoKhong">Mở không cần ảnh</button></div>' +
    '<small>Có ảnh bảng thì máy so vở của các em với bảng. Không có thì máy chỉ kiểm ảnh rõ, đủ trang.</small></div>' +
    '<div id="nvGvDs"><div class="spin">Đang tải…</div></div>';
  gvGanLop_('nvSel', function () { nvGvVe_(el); });
  $('nvMoKhong').onclick = function () {
    var n = $('nvNgay').value, l = $('nvLoai').value;
    gvGoi_('gvNopVoMoBuoi', [GVS.lop, n, l]).then(function () { toast('✅ Đã mở buổi'); nvGvTai_(); }, gvLoi_);
  };
  $('nvBangTep').onchange = function () { nvGvTaiBang_(this.files, $('nvNgay').value, $('nvLoai').value); this.value = ''; };
  nvGvTai_();
}
function nvGvTaiBang_(files, ngay, loai) {
  var ds = Array.prototype.slice.call(files || []).slice(0, 6); if (!ds.length) return;
  toast('⏳ Đang tải ảnh bảng…');
  Promise.all(ds.map(function (f) { return /pdf/i.test(f.type) || /\.pdf$/i.test(f.name) ? nvDocPdf_(f) : nvXuLyAnh_(f); })).then(function (a) {
    return gvGoi_('gvNopVoBang', [GVS.lop, ngay, loai, a.map(function (x) { return x.pdf ? x.url : x.b64; })]);
  }).then(function (r) { toast(r.coChu ? '✅ Đã lưu ảnh bảng, máy đã đọc chữ' : '✅ Đã lưu ảnh bảng' + (r.loiAi ? ' – máy chưa đọc được chữ: ' + r.loiAi : '')); nvGvTai_(); if (NV.gv.ct) nvGvChiTiet_(ngay, loai); }, gvLoi_);
}
function nvDocPdf_(f) {
  return new Promise(function (ok, loi) {
    if (f.size > 7 * 1024 * 1024) { loi(new Error('File PDF quá lớn (tối đa 7 MB).')); return; }
    var r = new FileReader();
    r.onload = function () { ok({ pdf: true, url: String(r.result).replace(/^data:[^;,]*/, 'data:application/pdf') }); };
    r.onerror = function () { loi(new Error('Không đọc được file PDF.')); };
    r.readAsDataURL(f);
  });
}
function nvGvTai_() {
  var o = $('nvGvDs'); if (!o) return;
  gvGoi_('gvNopVoBuoi', [GVS.lop]).then(function (r) {
    if (!$('nvGvDs')) return;
    if (!r.buoi.length) { o.innerHTML = '<div class="card nv-trong">Chưa mở buổi nào.</div>'; return; }
    o.innerHTML = '<div class="card"><h3>Các buổi</h3>' + r.buoi.map(function (b) {
      var chua = Math.max(0, r.siSo - b.dat - b.cho - b.chuaDat - b.khongDat);
      return '<button class="nv-gv-dong" data-n="' + b.ngay + '" data-l="' + b.loai + '"><b>' + nvNgayNgan_(b.ngay) + ' · ' + NV_TEN[b.loai] + (b.soAnh ? ' 🖼️' : '') + '</b>' +
        '<span><i class="nv-dat">✅ ' + b.dat + '</i><i class="nv-cho">⏳ ' + b.cho + '</i><i class="nv-lai">↻ ' + (b.chuaDat + b.khongDat) + '</i><i class="nv-chua">— ' + chua + '</i></span></button>';
    }).join('') + '<small>✅ đạt · ⏳ chờ cô duyệt · ↻ phải chụp lại · — chưa nộp (sĩ số ' + r.siSo + ')</small></div>';
    Array.prototype.forEach.call(o.querySelectorAll('.nv-gv-dong'), function (b) { b.onclick = function () { nvGvChiTiet_(b.dataset.n, b.dataset.l); }; });
  }, function (e) { if ($('nvGvDs')) o.innerHTML = '<div class="warn">' + esc((e && e.message) || 'Không tải được.') + '</div>'; });
}
function nvGvChiTiet_(ngay, loai) {
  var el = NV.gv.el; if (!el) return;
  el.innerHTML = '<button class="gv-nut gv-lui" id="nvLui">← Các buổi</button><div id="nvCt"><div class="spin">Đang tải bài nộp…</div></div>';
  $('nvLui').onclick = function () { NV.gv.ct = null; nvGvVe_(el); };
  gvGoi_('gvNopVoChiTiet', [GVS.lop, ngay, loai]).then(function (r) { NV.gv.ct = r; nvGvVeCt_(); }, function (e) { $('nvCt').innerHTML = '<div class="warn">' + esc(e.message) + '</div>'; });
}
function nvGvVeCt_() {
  var r = NV.gv.ct, o = $('nvCt'); if (!r || !o) return;
  var chua = r.hs.filter(function (h) { return !h.nop || h.nop.tt === 'chuaDat' || h.nop.tt === 'khongDat'; });
  var cho = r.hs.filter(function (h) { return h.nop && h.nop.tt === 'cho'; });
  var h = '<div class="card"><h3>' + NV_TEN[r.loai] + ' · ' + nvNgayNgan_(r.ngay) + ' · ' + esc(r.lop) + '</h3>';
  h += '<div class="nv-bang">' + (r.anhBang.length ? r.anhBang.map(function (u, i) { return '<span class="nv-bo">' + (r.laPdf && r.laPdf[i] ? '<a class="nv-pdf" href="' + esc(u) + '" target="_blank" rel="noopener">📄 PDF bảng</a>' : '<img src="' + esc(u) + '" data-xem="' + esc(u) + '" alt="">') + '<button class="nv-bo-x" data-xoaanh="' + i + '" title="Xoá ảnh này">✕</button></span>'; }).join('') : '<small>Chưa có ảnh bảng.</small>') +
    '<label class="nv-nut nv-nut-c"><input type="file" accept="image/*,application/pdf" multiple id="nvThemBang" hidden>＋ Ảnh / PDF bảng</label></div>';
  h += '<details class="nv-chu"' + (r.noiDung ? '' : ' open') + '><summary>' + (r.noiDung ? 'Chữ máy đọc từ bảng (bấm để xem / sửa)' : '⚠️ Máy chưa đọc được chữ trên bảng') + '</summary>' +
    '<textarea class="inp nv-chu-o" id="nvChuO" rows="6" placeholder="Chữ trên bảng (máy dùng để so với vở các em). Cô có thể tự gõ / sửa.">' + esc(r.noiDung || '') + '</textarea>' +
    '<div class="nv-mo-h"><button class="nv-nut" id="nvLuuChu">💾 Lưu chữ</button>' + (r.anhBang.length ? '<button class="nv-nut nv-nut-c" id="nvDocLai">🔄 Máy đọc lại từ ảnh</button>' : '') + '</div></details>';
  h += '<div class="nv-thieu"><b>Chưa nộp / phải chụp lại (' + chua.length + '):</b> ' + (chua.length ? chua.map(function (x) { return esc(x.hoTen); }).join(', ') : 'không có') +
    (chua.length ? ' <button class="nv-nut" id="nvChep">📋 Chép danh sách</button>' : '') + '</div>';
  var nghi = r.hs.filter(function (x) { return x.nop && (x.nop.co || []).some(function (c) { return c.indexOf('ℹ️') !== 0; }); });
  if (nghi.length) h += '<div class="nv-thieu" style="color:#a61e4d"><b>⚠️ Nghi gian lận (' + nghi.length + '):</b> ' + nghi.map(function (x) { return esc(x.hoTen); }).join(', ') + ' – cô xem kĩ ảnh rồi bấm Đạt hoặc Trả lại.</div>';
  if (cho.length) h += '<div class="nv-thieu nv-cho-n"><b>⏳ Chờ cô duyệt: ' + cho.length + ' bài</b> <button class="nv-nut nv-nut-c" id="nvChamLai">🤖 Máy chấm lại các bài này</button></div>';
  h += '<div class="nv-mo-h" style="margin-top:10px"><button class="nv-nut nv-nut-p" id="nvXoaBuoi">🗑 Xoá buổi này</button></div>';
  h += '</div><div class="nv-gv-luoi">' + r.hs.map(function (x, i) {
    var n = x.nop;
    return '<div class="nv-gv-o ' + (n ? (NV_TT[n.tt] || NV_TT.cho)[2] : 'nv-chua') + '">' +
      (n && n.anh[0] ? '<img src="' + esc(n.anh[0]) + '" data-em="' + i + '" alt="">' + (n.anh.length > 1 ? '<span class="nv-so">' + n.anh.length + ' ảnh</span>' : '') : '<div class="nv-gv-trong">Chưa nộp</div>') +
      '<div class="nv-gv-ten"><b>' + esc(x.hoTen) + (n && n.sachDep ? ' 🌟' : '') + '</b>' + nvChip_(n) + (n && n.lyDo && n.tt !== 'dat' ? '<small>' + esc(n.lyDo) + '</small>' : '') +
      (n && n.co && n.co.length ? '<div class="nv-co">' + n.co.map(function (c) { return '<span>' + (c.indexOf('ℹ️') === 0 ? '' : '⚠️ ') + esc(c) + '</span>'; }).join('') + '</div>' : '') + '</div>' +
      (n ? '<div class="nv-gv-nut"><button data-dat="' + i + '"' + (n.tt === 'dat' ? ' disabled' : '') + '>✅ Đạt</button><button data-tra="' + i + '"' + (n.tt === 'khongDat' ? ' disabled' : '') + '>↻ Trả lại</button>' +
        (r.loai === 'vo' ? '<button data-sd="' + i + '" class="nv-sd' + (n.sachDep ? ' on' : '') + '" aria-pressed="' + (n.sachDep ? 'true' : 'false') + '" title="Vở sạch đẹp (15 EXP)">🌟</button>' : '') + '</div>' : '') +
      '</div>';
  }).join('') + '</div>';
  o.innerHTML = h;
  Array.prototype.forEach.call(o.querySelectorAll('[data-xoaanh]'), function (b) {
    b.onclick = function () {
      if (!confirm('Xoá ảnh bảng này?')) return;
      gvGoi_('gvNopVoSuaBang', [r.lop, r.ngay, r.loai, { xoaAnh: Number(b.dataset.xoaanh) }]).then(function () { toast('🗑 Đã xoá ảnh'); nvGvChiTiet_(r.ngay, r.loai); }, gvLoi_);
    };
  });
  if ($('nvLuuChu')) $('nvLuuChu').onclick = function () {
    var t = $('nvChuO').value;
    gvGoi_('gvNopVoSuaBang', [r.lop, r.ngay, r.loai, { noiDung: t }]).then(function () { r.noiDung = t; toast('✅ Đã lưu chữ bảng'); }, gvLoi_);
  };
  if ($('nvDocLai')) $('nvDocLai').onclick = function () {
    var b = this; b.disabled = true; b.textContent = '⏳ Máy đang đọc…';
    gvGoi_('gvNopVoDocLai', [r.lop, r.ngay, r.loai]).then(function (k) { r.noiDung = k.noiDung; toast('✅ Máy đã đọc chữ'); nvGvVeCt_(); }, function (e) { b.disabled = false; b.textContent = '🔄 Máy đọc lại từ ảnh'; gvLoi_(e); });
  };
  if ($('nvChamLai')) $('nvChamLai').onclick = function () {
    var b = this; b.disabled = true; b.textContent = '⏳ Máy đang chấm…';
    gvGoi_('gvNopVoChamLai', [r.lop, r.ngay, r.loai]).then(function (k) {
      toast(k.conCho ? '🤖 Đã chấm ' + k.so + ' bài, máy đang bận nên còn bài chờ – thử lại sau ít phút' : '🤖 Đã chấm lại ' + k.so + ' bài');
      nvGvChiTiet_(r.ngay, r.loai);
    }, function (e) { b.disabled = false; b.textContent = '🤖 Máy chấm lại các bài này'; gvLoi_(e); });
  };
  if ($('nvXoaBuoi')) $('nvXoaBuoi').onclick = function () {
    if (!confirm('Xoá buổi ' + NV_TEN[r.loai] + ' ' + nvNgayNgan_(r.ngay) + '? Học sinh sẽ không nộp buổi này được nữa (bài đã nộp vẫn giữ).')) return;
    gvGoi_('gvNopVoXoaBuoi', [r.lop, r.ngay, r.loai]).then(function () { toast('🗑 Đã xoá buổi'); NV.gv.ct = null; nvGvVe_(NV.gv.el); }, gvLoi_);
  };
  if ($('nvThemBang')) $('nvThemBang').onchange = function () { nvGvTaiBang_(this.files, r.ngay, r.loai); this.value = ''; };
  if ($('nvChep')) $('nvChep').onclick = function () {
    var chu = r.lop + ' – ' + NV_TEN[r.loai] + ' ' + nvNgayNgan_(r.ngay) + ' – chưa nộp: ' + chua.map(function (x) { return x.hoTen; }).join(', ');
    (navigator.clipboard ? navigator.clipboard.writeText(chu) : Promise.reject()).then(function () { toast('📋 Đã chép'); }, function () { prompt('Chép danh sách:', chu); });
  };
  Array.prototype.forEach.call(o.querySelectorAll('[data-xem]'), function (im) { im.onclick = function () { nvXemAnh_([im.dataset.xem], 0); }; });
  Array.prototype.forEach.call(o.querySelectorAll('[data-em]'), function (im) { im.onclick = function () { nvXemAnh_(r.hs[Number(im.dataset.em)].nop.anh, 0); }; });
  Array.prototype.forEach.call(o.querySelectorAll('[data-sd]'), function (b) {
    b.onclick = function () {
      var x = r.hs[Number(b.dataset.sd)], bat = !x.nop.sachDep;
      b.disabled = true;
      gvGoi_('gvNopVoSachDep', [x.nop.id, bat]).then(function () { x.nop.sachDep = bat; toast(bat ? '🌟 Đã chấm vở sạch đẹp' : 'Đã bỏ vở sạch đẹp'); nvGvVeCt_(); }, function (e) { b.disabled = false; gvLoi_(e); });
    };
  });
  Array.prototype.forEach.call(o.querySelectorAll('[data-dat],[data-tra]'), function (b) {
    b.onclick = function () {
      var dat = b.hasAttribute('data-dat'), x = r.hs[Number(dat ? b.dataset.dat : b.dataset.tra)], ly = '';
      if (!dat) { ly = prompt('Lý do trả lại (em sẽ thấy):', 'Bài chưa đủ, em chụp lại nhé.'); if (ly == null) return; }
      b.disabled = true;
      gvGoi_('gvNopVoDuyet', [x.nop.id, dat ? 'dat' : 'khongDat', ly]).then(function () {
        x.nop.tt = dat ? 'dat' : 'khongDat'; x.nop.lyDo = ly; nvGvVeCt_();
      }, function (e) { b.disabled = false; gvLoi_(e); });
    };
  });
}
function nvXemAnh_(ds, i) {
  var o = document.createElement('div'); o.className = 'nv-xem';
  var ve = function () {
    o.innerHTML = '<img src="' + esc(ds[i]) + '" alt="">' + (ds.length > 1 ? '<button class="nv-xem-t" data-d="-1">‹</button><button class="nv-xem-s" data-d="1">›</button><span class="nv-xem-so">' + (i + 1) + '/' + ds.length + '</span>' : '') + '<button class="nv-xem-x">✕</button>';
    Array.prototype.forEach.call(o.querySelectorAll('[data-d]'), function (b) { b.onclick = function (ev) { ev.stopPropagation(); i = (i + Number(b.dataset.d) + ds.length) % ds.length; ve(); }; });
  };
  o.onclick = function (ev) { if (ev.target === o || ev.target.className === 'nv-xem-x') o.remove(); };
  ve(); document.body.appendChild(o);
}
