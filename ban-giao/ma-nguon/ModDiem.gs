/* ================= Mô-đun A (v0.7): Điểm lớp + giáo viên =================
   Điểm lớp kiểu ClassDojo, tách riêng, KHÔNG đụng EXP.
   Tab (tự tạo khi cần, cột ngày giờ lưu dạng chữ):
   - LoaiDiem   : Ma, Ten, Icon, Diem, Bat
   - DiemLop    : MaLan, ThoiGian, Lop, MaHS, Diem, MaLoai, GhiChu, Nguon, GiaoVien, Xoa, KhoaTuDong (cột cuối: ModTuDong)
   - GiaoVien   : Ten, Lop (phẩy ngăn, * = mọi lớp), MatKhauBam, TrangThai
   - ZoomBiDanh : Lop, TenZoom, MaHS
   - ZoomDaNhap : MaBam, Lop, ThoiGian, GiaoVien, NgayBuoi (ngày buổi học của file chat)
   - QuizDaNhap : MaBam, Lop, ThoiGian, GiaoVien, NgayBuoi, TenQuiz, Nguong (ModQuiz.gs)
   - ZoomTuHoc  : Khoa (câu đã chuẩn hoá), Loai (bo = thầy cô bỏ tích / tl = thầy cô tích), SoLan, Lop, GiaoVien, CapNhat — app học từ thầy cô
   Đọc không bao giờ tạo tab hay ghi Sheet; ghi nằm trong LockService.
   Script Properties: DLX_<ma> (mốc đã xem), DL_VER_<lop> (đổi sau mỗi lần ghi, đưa vào khoá đệm). */

var DD_HEAD = {
  LoaiDiem: ['Ma', 'Ten', 'Icon', 'Diem', 'Bat'],
  DiemLop: ['MaLan', 'ThoiGian', 'Lop', 'MaHS', 'Diem', 'MaLoai', 'GhiChu', 'Nguon', 'GiaoVien', 'Xoa', 'KhoaTuDong'],
  GiaoVien: ['Ten', 'Lop', 'MatKhauBam', 'TrangThai', 'Ma', 'Email'],
  NhacViec: ['Khoa', 'Lop', 'Loai', 'Ngay', 'GhiChu', 'GiaoVien', 'Luc'],
  ZoomBiDanh: ['Lop', 'TenZoom', 'MaHS'],
  ZoomDaNhap: ['MaBam', 'Lop', 'ThoiGian', 'GiaoVien', 'NgayBuoi'],
  ZoomTuHoc: ['Khoa', 'Loai', 'SoLan', 'Lop', 'GiaoVien', 'CapNhat'],
  QuizDaNhap: ['MaBam', 'Lop', 'ThoiGian', 'GiaoVien', 'NgayBuoi', 'TenQuiz', 'Nguong'],
  TenGoi: ['MaHS', 'TenGoi', 'GiaoVien', 'ThoiGian']
};

var DD_LOAI_MAU = [
  ['PHATBIEU', 'Phát biểu', '🙋', 1, true],
  ['BAITOT', 'Làm bài tốt', '⭐', 2, true],
  ['GIUPBAN', 'Giúp bạn', '🤝', 1, true],
  ['CAUHOI', 'Câu hỏi hay', '💡', 1, true],
  ['BTVN', 'Hoàn thành BTVN', '✅', 1, true],
  ['MATTT', 'Mất tập trung', '💤', -1, true],
  ['DIENTHOAI', 'Dùng điện thoại', '📵', -1, true],
  ['VAOMUON', 'Vào muộn', '⏰', -1, true]
];

var DD_LOP_CA = '*LOP*';
var DD_KY = ['tuan', 'thang', 'tong'];
var DD_DIEM_TOI_DA = 50;

/* ---------- Tab ---------- */

/** Tạo các tab còn thiếu (có khoá riêng, KHÔNG gọi khi đang giữ khoá). LoaiDiem được điền 8 dòng mẫu. */
function ddDamBaoTab_(ds) {
  var ss = SpreadsheetApp.getActive();
  if (ds.every(function (t) { return ss.getSheetByName(t); })) return;
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    ds.forEach(function (t) {
      if (ss.getSheetByName(t)) return;
      var sh = ss.insertSheet(t), h = DD_HEAD[t];
      sh.getRange(1, 1, 1, h.length).setValues([h]);
      try { sh.setFrozenRows(1); } catch (e) { }
      if (t === 'LoaiDiem') {
        sh.getRange(2, 1, DD_LOAI_MAU.length, h.length).setNumberFormat('@').setValues(DD_LOAI_MAU);
      }
    });
  } finally {
    lock.releaseLock();
  }
}

function ddDoc_(ten) {
  var sh = SpreadsheetApp.getActive().getSheetByName(ten);
  if (!sh || sh.getLastRow() < 2) return [];
  return sh.getRange(2, 1, sh.getLastRow() - 1, DD_HEAD[ten].length).getValues();
}

function ddThem_(ten, rows) {
  if (!rows.length) return;
  var sh = SpreadsheetApp.getActive().getSheetByName(ten), n = DD_HEAD[ten].length;
  rows = rows.map(function (r) { r = r.slice(0, n); while (r.length < n) r.push(''); return r; });
  sh.getRange(sh.getLastRow() + 1, 1, rows.length, n).setNumberFormat('@').setValues(rows);
}

function ddBat_(v) { return v === true || /^(true|1|x|có|co)$/i.test(String(v).trim()); }

/** Loại điểm đang có (chưa có tab thì dùng bộ mẫu trong mã). */
function ddLoai_() {
  var rows = ddDoc_('LoaiDiem');
  if (!rows.length) rows = DD_LOAI_MAU;
  return rows.filter(function (r) { return r[0]; }).map(function (r) {
    return { ma: String(r[0]), ten: String(r[1]), icon: String(r[2]), diem: Number(r[3]) || 0, bat: ddBat_(r[4]) };
  });
}

function ddThongTinLoai_(ma, dsLoai) {
  var l = dsLoai.filter(function (x) { return x.ma === ma; })[0];
  if (l) return l;
  if (ma === 'ZOOM') return { ma: ma, ten: 'Chat Zoom', icon: '💬', diem: 0, bat: true };
  if (ma === 'QUIZ') return { ma: ma, ten: 'Quiz trên lớp', icon: '🎯', diem: 0, bat: true };
  if (ma.indexOf('TD_') === 0 && typeof tdQuyTac_ === 'function') {
    var q = tdQuyTac_()[ma.slice(3)];
    if (q) return { ma: ma, ten: q.ten, icon: q.icon, diem: q.diem, bat: true };
  }
  return { ma: ma, ten: ma === 'TUY' ? 'Điểm khác' : String(ma), icon: '⭐', diem: 0, bat: true };
}

/* ---------- Tiện ích ---------- */

function ddKhoaLop_(lop) { return boDau_(lop).replace(/[^a-z0-9]+/g, '_'); }
function ddSoDuoi_(s) { return String(s).split(/\s+/).filter(String).slice(-2).join(' '); }
/** Tên gọi thầy cô đặt: { ma: tên } (tab TenGoi, dòng sau đè dòng trước, tên trống = bỏ). */
function ddTenGoi_() {
  var o = {};
  if (!SpreadsheetApp.getActive().getSheetByName('TenGoi')) return o;
  ddDoc_('TenGoi').forEach(function (r) { var m = String(r[0] || ''); if (!m) return; var t = String(r[1] || '').trim(); if (t) o[m] = t; else delete o[m]; });
  return o;
}

/** Tên hiện trên lưới lớp: tên gọi nếu có; không thì 2 chữ cuối, trùng trong lớp thì thêm chữ (3 chữ → họ tên đầy đủ → kèm mã). Hàm thuần. → { ma: tên } */
function ddTenHienThi_(dsHs, tenGoi) {
  tenGoi = tenGoi || {};
  var out = {}, con = dsHs.filter(function (h) { if (tenGoi[h.ma]) { out[h.ma] = tenGoi[h.ma]; return false; } return true; });
  var dai = function (h, n) { var w = String(h.hoTen).split(/\s+/).filter(String); return n >= w.length ? w.join(' ') : w.slice(-n).join(' '); };
  var dangCho = con.map(function (h) { return { h: h, n: 2 }; });
  for (var vong = 0; vong < 6 && dangCho.length; vong++) {
    var dem = {};
    dangCho.forEach(function (x) { x.t = dai(x.h, x.n); var k = boDau_(x.t); dem[k] = (dem[k] || 0) + 1; });
    Object.keys(out).forEach(function (m) { var k = boDau_(out[m]); if (dem[k]) dem[k]++; });
    dangCho = dangCho.filter(function (x) {
      if (dem[boDau_(x.t)] === 1) { out[x.h.ma] = x.t; return false; }
      var w = String(x.h.hoTen).split(/\s+/).filter(String).length;
      if (x.n >= w) { out[x.h.ma] = x.t + ' (' + x.h.ma + ')'; return false; }
      x.n++; return true;
    });
  }
  dangCho.forEach(function (x) { out[x.h.ma] = x.t; });
  return out;
}

function ddLopBang_(a, b) { return boDau_(a) === boDau_(b); }

function ddPhienBan_(lop) {
  return phienBanDuLieu_() + '.' + (PropertiesService.getScriptProperties().getProperty('DL_VER_' + ddKhoaLop_(lop)) || '0');
}

function ddTangPhienBan_(lop) {
  var p = PropertiesService.getScriptProperties(), k = 'DL_VER_' + ddKhoaLop_(lop);
  p.setProperty(k, String((Number(p.getProperty(k)) || 0) + 1));
  try { var c = CacheService.getScriptCache(); DD_KY.forEach(function (ky) { c.remove('dl:' + ddPhienBan_(lop) + ':' + ddKhoaLop_(lop) + ':' + ky); }); } catch (e) { }
}

function ddSoNguyen_(v) {
  var n = Number(v);
  return isFinite(n) && Math.floor(n) === n ? n : NaN;
}

/** Dòng DiemLop còn hiệu lực (Xoa trống). */
function ddDongDiem_() {
  var anTuDong = typeof diemTuDongBat_ === 'function' && !diemTuDongBat_();
  return ddDoc_('DiemLop').filter(function (r) { return r[0] && String(r[9]).trim() === '' && !(anTuDong && String(r[7]) === 'tudong' && !/^TD_NV_/.test(String(r[5]))); }).map(function (r) {
    return { maLan: String(r[0]), thoiGian: String(r[1]), lop: String(r[2]), ma: String(r[3]), diem: Number(r[4]) || 0,
      maLoai: String(r[5]), ghiChu: String(r[6]), nguon: String(r[7]), giaoVien: String(r[8]) };
  });
}

/** Điểm từng em (cả 3 kỳ) trong 1 lớp: { ma: {tuan, thang, tong} }. */
function ddTongDiem_(lop, dong) {
  var homNay = homNay_(), dt = dauTuan_(homNay), thang = homNay.slice(0, 7), out = {};
  dong.forEach(function (r) {
    if (!ddLopBang_(r.lop, lop)) return;
    var o = out[r.ma] = out[r.ma] || { tuan: 0, thang: 0, tong: 0 }, ng = r.thoiGian.slice(0, 10);
    o.tong += r.diem;
    if (ng.slice(0, 7) === thang) o.thang += r.diem;
    if (ng >= dt && ng <= homNay) o.tuan += r.diem;
  });
  return out;
}

function ddHsLop_(lop) {
  /* giáo viên, Zoom và lưới lớp thấy cả em chưa có PIN */
  return hsConHoc_().filter(function (h) { return hsCoLop_(h, lop); });
}

/* ---------- Học sinh ---------- */

/** Gắn vào layDuLieu: d.mod.Diem. Chỉ đọc. */
function modDuLieuDiem_(hs, d) {
  var dong = ddDongDiem_(), ds = ddHsLop_(hs.lop), tong = ddTongDiem_(hs.lop, dong), t = tong[hs.ma] || { tuan: 0, thang: 0, tong: 0 };
  /* Em học nhiều lớp: điểm ở thẻ là tổng các lớp; thứ hạng tính trong lớp chính */
  var tc = { tuan: t.tuan, thang: t.thang, tong: t.tong };
  (hs.lops || []).forEach(function (l) {
    if (ddLopBang_(l, hs.lop)) return;
    var x = ddTongDiem_(l, dong)[hs.ma];
    if (x) { tc.tuan += x.tuan; tc.thang += x.thang; tc.tong += x.tong; }
  });
  var hang = 1, vao = hsDaVao_();
  ds = ds.filter(function (h) { return vao[h.ma] || h.ma === hs.ma; });
  ds.forEach(function (h) { if (h.ma !== hs.ma && (tong[h.ma] ? tong[h.ma].tuan : 0) > t.tuan) hang++; });
  /* chưa có mốc đã xem: chỉ báo các lần từ đầu tuần này */
  var moc = PropertiesService.getScriptProperties().getProperty('DLX_' + hs.ma) || (dauTuan_(homNay_()) + ' 00:00:00'), loai = ddLoai_();
  var moi = dong.filter(function (r) { return r.ma === hs.ma && r.thoiGian > moc; })
    .sort(function (x, y) { return x.thoiGian < y.thoiGian ? -1 : x.thoiGian > y.thoiGian ? 1 : 0; })
    .slice(-10).map(function (r) {
      var l = ddThongTinLoai_(r.maLoai, loai);
      return { maLan: r.maLan, diem: r.diem, ten: l.ten, icon: l.icon, ghiChu: r.ghiChu, thoiGian: r.thoiGian };
    });
  /* Em học từ 2 lớp: điểm + thứ hạng riêng từng lớp (thẻ ở màn Tôi tách mỗi lớp một ô) */
  var theoLop = [];
  if ((hs.lops || []).length > 1) hs.lops.forEach(function (l) {
    var tl = ddTongDiem_(l, dong), x = tl[hs.ma] || { tuan: 0, thang: 0, tong: 0 }, dsl = ddHsLop_(l).filter(function (h) { return vao[h.ma] || h.ma === hs.ma; }), hg = 1;
    dsl.forEach(function (h) { if (h.ma !== hs.ma && (tl[h.ma] ? tl[h.ma].tuan : 0) > x.tuan) hg++; });
    theoLop.push({ lop: l, tuan: x.tuan, thang: x.thang, tong: x.tong, hang: hg, siSo: dsl.length });
  });
  return { tuan: tc.tuan, thang: tc.thang, tong: tc.tong, hang: hang, siSo: ds.length, moi: moi, lop: hs.lop, lops: hs.lops || [hs.lop], theoLop: theoLop,
    ganDay: ddGanDayHs_(dong, hs.ma, loai, homNay_()) };
}

/** Chuỗi ngày luyện còn giữ: lần luyện cuối là hôm nay hoặc hôm qua thì còn, lâu hơn thì đã đứt (0). */
function ddChuoiConHan_(chuoi, cuoi, homNay) {
  chuoi = Number(chuoi) || 0; cuoi = String(cuoi || '').slice(0, 10);
  if (!chuoi || !cuoi) return 0;
  var hq = new Date(homNay + 'T00:00:00Z'); hq.setUTCDate(hq.getUTCDate() - 1);
  return cuoi >= hq.toISOString().slice(0, 10) ? chuoi : 0;
}

/** Học sinh xem lại: những lần thầy cô cộng/trừ điểm lớp trong 45 ngày gần đây (mới trước, tối đa 60 dòng). */
function ddGanDayHs_(dong, ma, loai, homNay) {
  var t = new Date(homNay + 'T00:00:00Z'); t.setUTCDate(t.getUTCDate() - 45);
  var tu = t.toISOString().slice(0, 10);
  return dong.filter(function (r) { return r.ma === ma && r.thoiGian.slice(0, 10) >= tu && r.diem !== 0; })
    .sort(function (x, y) { return x.thoiGian < y.thoiGian ? 1 : x.thoiGian > y.thoiGian ? -1 : 0; })
    .slice(0, 60).map(function (r) {
      var l = ddThongTinLoai_(r.maLoai, loai);
      return { diem: r.diem, ten: l.ten, icon: l.icon, ghiChu: r.ghiChu, ngay: r.thoiGian.slice(0, 10), lop: r.lop, zoom: r.maLoai === 'ZOOM' || /^Chat Zoom/.test(r.ghiChu) };
    });
}

function ddBangLop_(lop, ky) {
  ky = DD_KY.indexOf(ky) >= 0 ? ky : 'tuan';
  var cache = CacheService.getScriptCache(), key = 'dl:' + ddPhienBan_(lop) + ':' + ddKhoaLop_(lop) + ':' + ky + ':' + homNay_(), c = cache.get(key);
  if (c) return JSON.parse(c);
  var tong = ddTongDiem_(lop, ddDongDiem_()), tongLop = 0, dsHs = ddHsLop_(lop), tenHT = ddTenHienThi_(dsHs, ddTenGoi_());
  var ds = dsHs.map(function (h) {
    var lv = '', cap = 0, chuoi = 0, diem = tong[h.ma] ? tong[h.ma][ky] : 0;
    try { lv = modLinhVatCongKhai_(h.ma); } catch (e) { }
    try { var ex = expCuaHs_(h.ma); cap = ex.cap; chuoi = ddChuoiConHan_(ex.chuoi, ex.ngayLuyenCuoi, homNay_()); } catch (e) { }
    tongLop += diem;
    return { ma: h.ma, ten: tenHT[h.ma] || ddSoDuoi_(h.hoTen), linhVat: lv, cap: cap, diem: diem, chuoi: chuoi };
  });
  ds.sort(function (x, y) {
    var a = boDau_(x.ten), b = boDau_(y.ten);
    return a < b ? -1 : a > b ? 1 : (x.ma < y.ma ? -1 : 1);
  });
  var out = { ky: ky, lop: lop, tongLop: tongLop, ds: ds };
  try { cache.put(key, JSON.stringify(out), 30); } catch (e) { }
  return out;
}

function modDiemLop(token, ky, lop) {
  var hs = auth_(token);
  var l = (hs.lops || []).filter(function (x) { return lop && ddLopBang_(x, lop); })[0] || hs.lop;
  return ddAnChuaVao_(ddBangLop_(l, ky), hsDaVao_(), hs.ma);
}

/** Bảng lớp cho học sinh: em chưa từng vào app → vẫn hiện tên, khoá điểm / linh vật, nhãn "Chưa đăng nhập", xếp cuối; không tính vào tổng lớp. Hàm thuần. */
function ddAnChuaVao_(bang, vao, toi) {
  var co = [], an = [], tong = 0;
  (bang.ds || []).forEach(function (x) {
    if (vao[x.ma] || x.ma === toi) { co.push(x); tong += Number(x.diem) || 0; }
    else an.push({ an: true, ma: '', ten: x.ten, diem: 0, cap: 0, linhVat: '', chuoi: 0, nhan: 'Chưa đăng nhập' });
  });
  return { ky: bang.ky, lop: bang.lop, tongLop: tong, ds: co.concat(an), chuaVao: an.length };
}

function modDiemDaXem(token) {
  var hs = auth_(token);
  PropertiesService.getScriptProperties().setProperty('DLX_' + hs.ma, gioNay_());
  return { ok: true };
}

/* ---------- Giáo viên: đăng nhập ---------- */

function ddKyGv_(ten, matKhauBam) {
  var sig = Utilities.computeHmacSha256Signature('GV|' + ten + '|' + matKhauBam, biMat_());
  return 'GV:' + ten + '.' + Utilities.base64EncodeWebSafe(sig).replace(/=+$/, '');
}

function ddDongGv_(ten) {
  var k = boDau_(ten);
  /* đăng nhập bằng tên hoặc mã giáo viên (GV01…) */
  return ddDoc_('GiaoVien').filter(function (r) { return r[0] && (boDau_(r[0]) === k || (r[4] && boDau_(r[4]) === k)); })[0] || null;
}

function ddGvHoatDong_(r) { return !/nghỉ|nghi|khoá|khoa|tắt|tat/i.test(String(r[3] || '')); }

/** Các lớp giáo viên được phép: dấu * = mọi lớp đang có học sinh. */
function ddLopGv_(chuoi) {
  var ds = String(chuoi || '').split(',').map(function (s) { return s.trim(); }).filter(String);
  var tatCa = ds.indexOf('*') >= 0;
  if (tatCa) {
    ds = [];
    hsConHoc_().forEach(function (h) { (h.lops || [h.lop]).forEach(function (l) { if (l && ds.indexOf(l) < 0) ds.push(l); }); });
    ds.sort();
  }
  return { lop: ds, tatCa: tatCa };
}

/* Dòng lẻ: trước đây đặt mật khẩu bằng mã (GV005) tạo ra dòng mới tên "GV005", không lớp, không mã, còn dòng thật (Ma = GV005) không đổi mật khẩu.
   Khi đăng nhập bằng mã mà mật khẩu khớp dòng lẻ: chép mật khẩu sang dòng thật (băm lại theo tên thật), xoá mật khẩu ở dòng lẻ. → dòng thật hoặc null. */
function ddGvGopDongLe_(ten, matKhau) {
  var k = boDau_(ten), v = ddDoc_('GiaoVien'), le = -1, that = -1;
  v.forEach(function (r, i) {
    if (!r[0]) return;
    var laLe = !String(r[1] || '').trim() && !String(r[4] || '').trim();
    if (laLe && boDau_(r[0]) === k && r[2]) le = i;
    else if (!laLe && r[4] && boDau_(r[4]) === k) that = i;
  });
  if (le < 0 || that < 0 || !ddGvHoatDong_(v[that])) return null;
  if (bam_(String(v[le][0]) + ':' + String(matKhau || '')) !== String(v[le][2])) return null;
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var sh = SpreadsheetApp.getActive().getSheetByName('GiaoVien'), moi = bam_(String(v[that][0]) + ':' + String(matKhau || ''));
    sh.getRange(that + 2, 3).setNumberFormat('@').setValue(moi);
    sh.getRange(le + 2, 3, 1, 2).setNumberFormat('@').setValues([['', 'Đã gộp vào ' + String(v[that][4])]]);
    v[that][2] = moi;
  } finally {
    lock.releaseLock();
  }
  return v[that];
}

function gvDangNhap(ten, matKhau) {
  ten = String(ten || '').trim();
  var cache = CacheService.getScriptCache(), kSai = 'gvsai:' + boDau_(ten), sai = Number(cache.get(kSai) || 0);
  if (sai >= 5) throw new Error('Nhập sai quá nhiều lần, thử lại sau 30 phút.');
  var r = ten ? ddDongGv_(ten) : null;
  if (r && ddGvHoatDong_(r) && (!r[2] || bam_(String(r[0]) + ':' + String(matKhau || '')) !== String(r[2]))) r = ddGvGopDongLe_(ten, matKhau) || r;
  if (!r || !r[2] || !ddGvHoatDong_(r) || bam_(String(r[0]) + ':' + String(matKhau || '')) !== String(r[2])) {
    cache.put(kSai, String(sai + 1), 1800);
    throw new Error('Sai tên hoặc mật khẩu.');
  }
  cache.remove(kSai);
  return { token: ddKyGv_(String(r[0]), String(r[2])), ten: String(r[0]), lop: ddLopGv_(r[1]).lop };
}

/** → { ten, lop: [...], tatCa }. Sai thì báo lỗi. */
function gvAuth_(token) {
  token = String(token || '');
  var i = token.lastIndexOf('.'), ten = token.indexOf('GV:') === 0 && i > 3 ? token.slice(3, i) : '';
  var r = ten && ddDongGv_(ten);
  if (!r || !r[2] || !ddGvHoatDong_(r) || ddKyGv_(String(r[0]), String(r[2])) !== token) throw new Error('Phiên đăng nhập giáo viên hết hạn.');
  var l = ddLopGv_(r[1]);
  return { ten: String(r[0]), lop: l.lop, tatCa: l.tatCa };
}

function ddLopCuaGv_(a, lop) {
  var l = a.lop.filter(function (x) { return ddLopBang_(x, lop); })[0];
  if (!l) throw new Error('Thầy/cô không phụ trách lớp này.');
  return l;
}

/* ---------- Giáo viên: điểm ---------- */

function gvLop(token, lop, ky) {
  var a = gvAuth_(token);
  lop = ddLopCuaGv_(a, lop);
  ddDamBaoTab_(['LoaiDiem']);
  var out = JSON.parse(JSON.stringify(ddBangLop_(lop, ky))), hoTen = {}, goi = ddTenGoi_();
  ddHsLop_(lop).forEach(function (h) { hoTen[h.ma] = h.hoTen; });
  var vao = typeof hsDaVao_ === 'function' ? hsDaVao_() : null;
  out.ds.forEach(function (x) { x.hoTen = hoTen[x.ma] || x.ten; x.tenGoi = goi[x.ma] || ''; if (vao && !vao[x.ma]) x.chuaVao = true; });
  out.tuDong = typeof diemTuDongBat_ !== 'function' || diemTuDongBat_();
  out.loai = ddLoai_().filter(function (l) { return l.bat; }).map(function (l) { return { ma: l.ma, ten: l.ten, icon: l.icon, diem: l.diem }; });
  return out;
}

/** gvExp(token, lop) → EXP của học sinh trong lớp (lop = '*' : toàn trung tâm, chỉ GV quyền tất cả lớp).
 *  { lop, cacLop, tatCa, capNhat, ds: [{ ma, hoTen, lop, tong, thang, hocTap, luyen, diemLop, cap, chuoi, luyenCuoi }] } (EXP cao trước) */
function gvExp(token, lop) {
  var a = gvAuth_(token), toanTT = String(lop || '') === '*';
  if (toanTT && !a.tatCa) throw new Error('Chỉ tài khoản phụ trách tất cả lớp mới xem được toàn trung tâm.');
  if (!toanTT) lop = ddLopCuaGv_(a, lop || a.lop[0]);
  var exp = {}, capNhat = '';
  docBang_(TAB.EXP).forEach(function (r) {
    if (!r[0]) return;
    exp[String(r[0])] = r;
    if (String(r[10] || '') > capNhat) capNhat = String(r[10] || '');
  });
  var theoLop = {};   /* EXP học tập tách theo lớp (em học nhiều lớp, VD Lý 7ONL1 + Hoá Sinh 7ONL1) */
  docBang_(TAB.HOCTAP).forEach(function (r) {
    var m = String(r[0] || ''), e = 0; if (!m) return;
    try { e = (JSON.parse(r[4] || '{}').exp || {}).tong || 0; } catch (x) { }
    var o = theoLop[m] = theoLop[m] || {}; o[String(r[1])] = (o[String(r[1])] || 0) + e;
  });
  var ds = hsConHoc_().filter(function (h) {
    return toanTT || (h.lops || [h.lop]).some(function (l) { return ddLopBang_(l, lop); });
  }).map(function (h) {
    var r = exp[h.ma] || [];
    return { ma: h.ma, hoTen: h.hoTen, lop: h.lop, tong: Number(r[5]) || 0, thang: Number(r[7]) || 0, hocTap: Number(r[3]) || 0,
      luyen: Number(r[4]) || 0, diemLop: Number(r[11]) || 0, taTu: Number(r[13]) || 0, cap: Number(r[6]) || 0, chuoi: Number(r[8]) || 0, luyenCuoi: String(r[9] || ''),
      theoLop: Object.keys(theoLop[h.ma] || {}).map(function (l) { return { lop: l, exp: theoLop[h.ma][l] }; }) };
  });
  ds.sort(function (x, y) { return y.tong - x.tong || x.hoTen.localeCompare(y.hoTen, 'vi'); });
  return { lop: toanTT ? '*' : lop, cacLop: a.lop, tatCa: a.tatCa, capNhat: capNhat, ds: ds };
}

/** gvDoiTen(token, lop, ma, tenMoi) → { ten }: đặt tên gọi cho 1 em (trống = về tên mặc định). */
function gvDoiTen(token, lop, ma, tenMoi) {
  var a = gvAuth_(token);
  lop = ddLopCuaGv_(a, lop);
  ma = String(ma || '');
  var h = ddHsLop_(lop).filter(function (x) { return x.ma === ma; })[0];
  if (!h) throw new Error('Không thấy học sinh này trong lớp ' + lop + '.');
  tenMoi = String(tenMoi == null ? '' : tenMoi).replace(/[\u0000-\u001f<>]/g, '').replace(/\s+/g, ' ').trim();
  if (tenMoi.length > 40) throw new Error('Tên gọi tối đa 40 kí tự.');
  ddDamBaoTab_(['TenGoi']);
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    ddThem_('TenGoi', [[ma, tenMoi, a.ten, gioNay_()]]);
    PropertiesService.getScriptProperties().setProperty('DATA_VER', String(Date.now()));
  } finally { lock.releaseLock(); }
  var t = ddTenHienThi_(ddHsLop_(lop), ddTenGoi_());
  return { ten: t[ma] || ddSoDuoi_(h.hoTen), tenGoi: tenMoi };
}

function ddMaLan_(tien) { return tien + Utilities.getUuid().replace(/-/g, '').slice(0, 10); }

function gvCong(token, lop, dsMa, maLoai, diem, ghiChu) {
  var a = gvAuth_(token);
  lop = ddLopCuaGv_(a, lop);
  ddDamBaoTab_(['LoaiDiem', 'DiemLop']);
  var hsLop = ddHsLop_(lop), ma;
  dsMa = Array.isArray(dsMa) ? dsMa.map(String) : [];
  if (!dsMa.length) throw new Error('Chưa chọn học sinh.');
  if (dsMa.indexOf(DD_LOP_CA) >= 0) ma = hsLop.map(function (h) { return h.ma; });
  else {
    ma = [];
    dsMa.forEach(function (m) {
      if (!hsLop.some(function (h) { return h.ma === m; })) throw new Error('Mã ' + m + ' không thuộc lớp ' + lop + '.');
      if (ma.indexOf(m) < 0) ma.push(m);
    });
  }
  if (!ma.length) throw new Error('Lớp chưa có học sinh.');
  maLoai = String(maLoai || '').trim();
  var l = maLoai && ddLoai_().filter(function (x) { return x.ma === maLoai && x.bat; })[0];
  if (maLoai && !l) throw new Error('Loại điểm không hợp lệ.');
  var d = (diem === '' || diem == null) ? (l ? l.diem : NaN) : ddSoNguyen_(diem);
  if (!isFinite(d) || d === 0 || Math.abs(d) > DD_DIEM_TOI_DA) throw new Error('Số điểm phải là số nguyên khác 0, tối đa ' + DD_DIEM_TOI_DA + '.');
  if (!l) maLoai = 'TUY';
  ghiChu = String(ghiChu || '').replace(/[\r\n\t]+/g, ' ').trim().slice(0, 200);
  var maLan = ddMaLan_('L'), gio = gioNay_();
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    ddThem_('DiemLop', ma.map(function (m) { return [maLan, gio, lop, m, d, maLoai, ghiChu, 'tay', a.ten, '']; }));
    if (typeof tbDiemLop_ === 'function') try { tbDiemLop_(ma.map(function (m) { return { ma: m, diem: d }; }), (l ? l.ten : 'Thầy cô cộng điểm') + (ghiChu ? ' – ' + ghiChu : ''), '', false); } catch (e) { }
    if (typeof capNhatExpDiemLop_ === 'function') try { capNhatExpDiemLop_(ma); } catch (e) { }
    ddTangPhienBan_(lop);
  } finally {
    lock.releaseLock();
  }
  return { maLan: maLan, so: ma.length };
}

function gvHoanTac(token, maLan) {
  var a = gvAuth_(token);
  maLan = String(maLan || '');
  var sh = SpreadsheetApp.getActive().getSheetByName('DiemLop');
  if (!sh || sh.getLastRow() < 2) throw new Error('Không tìm thấy lần cộng điểm này.');
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var v = sh.getRange(2, 1, sh.getLastRow() - 1, DD_HEAD.DiemLop.length).getValues(), hang = [];
    v.forEach(function (r, i) { if (String(r[0]) === maLan && String(r[9]).trim() === '') hang.push(i); });
    if (!hang.length) throw new Error('Không tìm thấy lần cộng điểm này.');
    var lopCua = {};
    hang.forEach(function (i) {
      var lop = String(v[i][2]);
      lopCua[lop] = 1;
      if (!a.lop.some(function (x) { return ddLopBang_(x, lop); })) throw new Error('Thầy/cô không phụ trách lớp này.');
      if (!a.tatCa && String(v[i][8]) !== a.ten && String(v[i][7]) !== 'tudong') throw new Error('Chỉ người đã cộng điểm hoặc giáo viên phụ trách mọi lớp mới xoá được.');
    });
    var gio = gioNay_();
    hang.forEach(function (i) { sh.getRange(i + 2, 10).setValue(gio); });
    if (typeof capNhatExpDiemLop_ === 'function') try { capNhatExpDiemLop_(hang.map(function (i) { return String(v[i][3]); })); } catch (e) { }
    Object.keys(lopCua).forEach(ddTangPhienBan_);
    return { ok: true, so: hang.length };
  } finally {
    lock.releaseLock();
  }
}

function gvLichSu(token, lop) {
  var a = gvAuth_(token);
  lop = ddLopCuaGv_(a, lop);
  var loai = ddLoai_(), ten = {}, nhom = {}, thuTu = [];
  var hsL = ddHsLop_(lop), ht = ddTenHienThi_(hsL, ddTenGoi_());
  hsL.forEach(function (h) { ten[h.ma] = ht[h.ma] || ddSoDuoi_(h.hoTen); });
  ddDongDiem_().forEach(function (r) {
    if (!ddLopBang_(r.lop, lop)) return;
    var g = nhom[r.maLan];
    if (!g) { g = nhom[r.maLan] = { r: r, ds: [] }; thuTu.push(r.maLan); }
    g.ds.push(r.ma);
    (g.dg = g.dg || []).push(r.diem);
  });
  return thuTu.slice(-30).reverse().map(function (m) {
    var g = nhom[m], l = ddThongTinLoai_(g.r.maLoai, loai);
    return { maLan: m, thoiGian: g.r.thoiGian, giaoVien: g.r.giaoVien, nguon: g.r.nguon, ten: l.ten, icon: l.icon, diem: g.r.diem,
      soEm: g.ds.length, tenEm: g.ds.length === 1 ? (ten[g.ds[0]] || g.ds[0]) : '',
      dsEm: g.ds.map(function (x) { return ten[x] || x; }), dsDiem: g.dg, ghiChu: String(g.r.ghiChu || '') };
  });
}

/* ---------- Chat Zoom ---------- */

/** Từ đệm / chào hỏi: tin chỉ gồm các từ này không tính là câu trả lời. Thêm từ ở CauHinh CHAT_TU_BO (phẩy ngăn). */
var DD_TU_DEM = ['ok', 'oke', 'okie', 'okay', 'okela', 'da', 'vang', 'u', 'uk', 'um', 'uh', 'hi', 'hii', 'hello', 'helo', 'alo', 'em', 'con',
  'chao', 'thay', 'co', 'moi', 'nguoi', 'ca', 'lop', 'nha', 'nhe', 'a', 'ah', 'oh', 'o', 'yes', 'yeah', 'yep', 'thanks', 'thank', 'you', 'cam', 'on', 'nghe', 'ro', 'roi'];

/** Zoom ghi lại việc thả / gỡ cảm xúc thành tin: "Đã phản ứng với "…" bằng 👍", "Đã xóa 👍 khỏi "…"", "Reacted to "…" with", "Removed a 👍 reaction from "…"". */
var DD_RE_CAM_XUC = /^(da phan ung voi |da tha (cam xuc|bieu tuong)|reacted to |da (xoa|go|bo) .{0,12}khoi |removed (a |an )?.{0,12}(reaction )?from )/;
/** Tin chỉ có dòng trích dẫn "Trả lời "…"" / "Replying to "…"" mà không có nội dung. */
/** Thả cảm xúc (không phải gỡ): mỗi em thả nhiều lần vào CÙNG 1 tin thì từ lần thứ 2 tính là spam. */
var DD_RE_THA_CX = /^(da phan ung voi |da tha (cam xuc|bieu tuong)|reacted to )/;
var DD_RE_TRICH = /^(tra loi|replying to|reply to)\s*["\u201c\u2018'][^"\u201d]*["\u201d\u2019']?\s*:?\s*$/;

/** Đọc chat Zoom. Hàm thuần.
    → [{ten, soTin, soNc, soBo, tin}] theo thứ tự xuất hiện:
      soTin = số tin TRẢ LỜI (được tính điểm), soNc = tin nói chuyện riêng / hỏi việc khác, soBo = tin spam,
      soCx = số lần thả / gỡ cảm xúc (không tính điểm, không tính là spam — trừ khi thả đi thả lại vào cùng 1 tin);
      tin = [{gio, nd, loai: 'tl'|'nc'|'bo'|'cx', lyDo}] (tối đa 80 tin/em) để thầy cô xem và tích lại.
    Bỏ tin của thầy/cô/GV. dsGv (tuỳ chọn): tên giáo viên cần bỏ thêm.
    tuyChon: { giay: khoảng cách tối thiểu giữa 2 tin trả lời của 1 em (mặc định 5), tuBo: [từ đệm thêm] }.
    Spam: không có chữ/số, "Reacted to…", chỉ gồm từ đệm/chào hỏi, lặp lại trong 60 giây, gửi dồn dập.
    Trả lời: chữ cái A–D, Đ/S, có số / phép tính / đơn vị; câu khác tính là trả lời nếu gửi trong 3 phút sau câu hỏi của thầy cô
    (khi file không có câu hỏi nào của thầy cô thì câu bình thường cũng tính là trả lời).
    Nói chuyện: gọi "cô/thầy ơi", hỏi lại (?, đâu, sao, không ạ…), xin phép, báo mạng/mic/cam, nhờ kéo slide… */
function docChatZoom_(noiDung, dsGv, tuyChon) {
  tuyChon = tuyChon || {};
  var bo = (dsGv || []).map(boDau_), dong = String(noiDung || '').replace(/^﻿/, '').split(/\r\n|\r|\n/);
  var giayMin = tuyChon.giay == null || tuyChon.giay === '' || !isFinite(Number(tuyChon.giay)) ? 5 : Number(tuyChon.giay);
  var dem = {};
  DD_TU_DEM.concat((tuyChon.tuBo || []).map(boDau_)).forEach(function (w) { String(w).split(/\s+/).forEach(function (x) { if (x) dem[x] = 1; }); });
  var tin = docTinZoom_(dong.join('\n'));
  /* câu hỏi của thầy cô: mốc thời gian để nhận ra câu trả lời */
  var hoi = [];
  tin.forEach(function (t) { if (laGvZoom_(t.ten, bo) && ddLaCauHoiGv_(t.nd)) hoi.push(t.giay); });
  var khoa = {}, ds = [];
  tin.forEach(function (t) {
    var k = boDau_(t.ten);
    if (!k || laGvZoom_(t.ten, bo)) return;
    var o = khoa[k];
    if (!o) { o = khoa[k] = { ten: t.ten, soTin: 0, soNc: 0, soBo: 0, soCx: 0, cx: {}, tin: [], ganDay: [], giayCuoi: null }; ds.push(o); }
    var goc = String(t.nd || '').trim();
    var nd = boDau_(goc).replace(/[^a-z0-9\s]+/g, ' ').replace(/\s+/g, ' ').trim();
    var tu = nd ? nd.split(' ').map(function (w) { return w.replace(/(.)\1{2,}/g, '$1'); }) : [];
    var loai = 'tl', lyDo = '';
    var gocK = boDau_(goc);
    if (DD_RE_CAM_XUC.test(gocK)) {
      loai = 'cx'; lyDo = 'thả / gỡ cảm xúc (không tính)';
      if (DD_RE_THA_CX.test(gocK)) {
        var dich = /["\u201c\u2018]([^"\u201d\u2019]*)/.exec(goc), kd = boDau_(dich ? dich[1] : goc).replace(/[^a-z0-9]+/g, ' ').trim();
        o.cx[kd] = (o.cx[kd] || 0) + 1;
        if (o.cx[kd] >= 2) { loai = 'bo'; lyDo = 'thả cảm xúc lặp lại vào cùng 1 tin (lần ' + o.cx[kd] + ')'; }
      }
    }
    else if (!tu.length) { loai = 'bo'; lyDo = 'chỉ có emoji / ký hiệu'; }
    else if (DD_RE_TRICH.test(gocK)) { loai = 'bo'; lyDo = 'chỉ trích dẫn tin khác'; }
    else if (tu.every(function (w) { return dem[w] || /^(ha|hi|he|ho|ke|k)+$/.test(w) || /^(.)\1+$/.test(w) && w.length > 2; }) &&
      !(tu.length === 1 && /^[a-d]$/.test(tu[0]))) { loai = 'bo'; lyDo = 'chào hỏi / từ đệm'; }
    o.ganDay = o.ganDay.filter(function (g) { return t.giay >= g.giay && t.giay - g.giay <= 60; });
    if (loai === 'tl' && o.ganDay.some(function (g) { return g.nd === nd; })) { loai = 'bo'; lyDo = 'lặp lại'; }
    if (loai === 'tl') {
      var p = ddPhanLoaiTin_(goc, nd, tu);
      if (p === 'nc') { loai = 'nc'; lyDo = 'nói chuyện / hỏi việc khác'; }
      else if (p !== 'tl') {   /* câu bình thường: tính khi trả lời câu hỏi của thầy cô */
        var sauHoi = hoi.some(function (g) { return t.giay >= g && t.giay - g <= 180; });
        if (hoi.length && !sauHoi) { loai = 'nc'; lyDo = 'không ngay sau câu hỏi của thầy cô'; }
      }
    }
    /* học từ thầy cô: câu đã từng bỏ tích / tích tay; câu có từ khoá spam đã học */
    var hoc = tuyChon.hoc, kh = hoc ? ddKhoaTin_(goc) : '';
    if (hoc && kh) {
      if (loai === 'cx') { }
      else if (hoc.tl[kh]) { if (loai !== 'tl' && lyDo !== 'lặp lại') { loai = 'tl'; lyDo = 'thầy cô đã tích câu này trước đây'; } }
      else if (hoc.bo[kh]) { if (loai !== 'bo') { loai = 'bo'; lyDo = 'thầy cô đã bỏ câu này trước đây'; } }
      else if (loai === 'tl' && ddPhanLoaiTin_(goc, nd, tu) !== 'tl') {
        var tk = ddTimTuKhoa_(kh, hoc.tuKhoa);
        if (tk) { loai = 'bo'; lyDo = 'có từ khoá spam đã học: "' + tk + '"'; }
      }
    }
    if (loai === 'tl' && o.giayCuoi != null && t.giay >= o.giayCuoi && t.giay - o.giayCuoi < giayMin) { loai = 'bo'; lyDo = 'gửi dồn dập'; }
    if (nd && loai !== 'cx') o.ganDay.push({ nd: nd, giay: t.giay });
    if (loai === 'tl') { o.soTin++; o.giayCuoi = t.giay; } else if (loai === 'nc') o.soNc++; else if (loai === 'cx') o.soCx++; else o.soBo++;
    if (o.tin.length < 80) {
      var hh = Math.floor(t.giay / 3600), mm = Math.floor(t.giay / 60) % 60, ss = t.giay % 60, p2 = function (x) { return (x < 10 ? '0' : '') + x; };
      o.tin.push({ gio: p2(hh) + ':' + p2(mm) + ':' + p2(ss), nd: goc.slice(0, 300), loai: loai, lyDo: lyDo });
    }
  });
  return ds.map(function (o) { return { ten: o.ten, soTin: o.soTin, soNc: o.soNc, soBo: o.soBo, soCx: o.soCx, tin: o.tin }; });
}

/** Tin của thầy cô có phải câu hỏi cho lớp không. */
function ddLaCauHoiGv_(s) {
  var k = boDau_(s);
  return /\?/.test(s) || /(^|\s)(cau \d+|cau hoi|ai (tra loi|biet|giai|lam)|bao nhieu|la gi|vi sao|tai sao|the nao|nhu the nao|dap an|tra loi|giai thich|neu |cho biet|tinh |chon |hay |cac em (chon|tra|tinh|cho))/.test(' ' + k + ' ');
}

/** Phân loại nội dung 1 tin học sinh: 'tl' (rõ là trả lời), 'nc' (rõ là nói chuyện), '' (chưa rõ). Hàm thuần. */
function ddPhanLoaiTin_(goc, nd, tu) {
  /* rõ là trả lời: 1 chữ cái A–D (có thể kèm "câu 3", "đáp án", "ạ"), Đ/S, có số, phép tính, đơn vị */
  var gon = tu.filter(function (w) { return !/^(a|da|dap|an|cau|em|chon|la|nha|ne|thua)$/.test(w) || /^[a-d]$/.test(w); });
  if (/^(\s*(cau\s*\d+\s*[:.)-]?\s*)?(dap an|da|chon)?\s*[a-d]\s*(a|nha|ne|thua co|thua thay)?\s*)$/.test(nd)) return 'tl';
  if (/^([dđs][\s,.;-]*){2,4}$/i.test(goc.trim()) || /^(dung|sai)( (a|ne|nha))?$/.test(nd)) return 'tl';
  if (/\d/.test(goc) || /[=+×÷^*\/]/.test(goc.replace(/https?:\/\/\S+/g, ''))) {
    if (!/(phut|giay nua|ti nua|lat nua|so dien thoai|zalo)/.test(nd)) return 'tl';
  }
  /* rõ là nói chuyện */
  var s = ' ' + nd + ' ';
  if (/\?/.test(goc)) return 'nc';
  if (/ (co|thay|anh|chi) oi /.test(s) || /^(cô|thầy)\s/i.test(String(goc).trim().normalize ? String(goc).trim().normalize('NFC') : String(goc).trim())) return 'nc';
  if (/ (dau|sao|ha|hong|khum|khong a|ko a|k a|duoc khong|dc khong|dc k|duoc k|chua a|the a|vay a|a co|nhi) $/.test(s)) return 'nc';
  if (/^(em|con|minh|tui|toi|to) (xin|xong|xg|vao|ra|out|thoat|di|bi|ko|khong|k|chua|can|muon|hoi|hieu|nghe|thay|lag|mat|roi|quen|chep|nop|gui|co viec|phai)( |$)/.test(nd)) return 'nc';
  if (/ (mic|micro|cam|camera|mang|lag|giat|wifi|link|slide|keo (xuong|len)|chup|anh man hinh|chep|ghi chep|vao lai|rot|out ra|zalo|dien thoai|loa|am thanh|tieng|bai tap ve nha|btvn|vo ghi|nop bai|diem danh) /.test(s)) return 'nc';
  if (gon.length === 0) return '';
  return '';
}

/** Tin nhắn thô trong file chat Zoom: [{ten, giay, nd}]. Nội dung cùng dòng hoặc ở dòng sau. Hàm thuần. */
function docTinZoom_(noiDung) {
  /* Zoom tiếng Anh: "21:40:29 From An to Everyone : …"; tiếng Việt: "21:40:29 Từ An Nhiên : …" / "Từ An đến Mọi người : …";
     Zoom mới: "21:40:29<tab>An Nhiên:<tab>…" */
  var re = /^\s*(\d{1,2}):(\d{2})(?::(\d{2}))?\s+(?:From|Từ|Tu)\s+(.+?)(?:\s+(?:to|đến|tới|den|toi)\s+[^:]*?)?\s*:\s*(.*)$/i;
  var reTab = /^\s*(\d{1,2}):(\d{2})(?::(\d{2}))?\t+([^\t:]+?)\s*:\s*\t*(.*)$/;
  var tin = [], cur = null;
  String(noiDung || '').replace(/^\uFEFF/, '').split(/\r\n|\r|\n/).forEach(function (s) {
    s = s.normalize ? s.normalize('NFC') : s;
    var m = re.exec(s) || reTab.exec(s);
    if (m) {
      cur = { ten: m[4].replace(/\s+/g, ' ').trim(), giay: Number(m[1]) * 3600 + Number(m[2]) * 60 + Number(m[3] || 0), nd: m[5] };
      tin.push(cur);
    } else if (cur && !cur.nd.trim() && s.trim()) cur.nd = s.trim();
  });
  return tin;
}

/** Người gửi là thầy/cô: tên bắt đầu bằng thầy/cô/GV, hoặc có trong danh sách (đã bỏ dấu). */
function laGvZoom_(ten, dsBoDau) {
  var k = boDau_(ten);
  return /^(thay|co|gv)(\s|$|[-_.:(])/.test(k) || (dsBoDau || []).indexOf(k) >= 0;
}

/**
 * Lệnh cộng/trừ điểm thầy/cô gõ trong chat Zoom. Hàm thuần. Chỉ đọc tin của thầy/cô.
 * Dạng: "-1 Minh Anh nói chuyện riêng" · "+2 Gia Bảo: trả lời hay" · "trừ 1 Minh Anh, Khánh Linh: không bật cam" · "cộng 3 điểm Hà An"
 * → [{goc, diem, ten (chữ sau số, chưa tách lý do), lyDo (sau dấu :), nhieu (đã tách theo dấu phẩy)}]
 */
function docLenhGvZoom_(noiDung, dsGv) {
  var bo = (dsGv || []).map(boDau_), out = [];
  var re = /^\s*(?:([+\-−–])\s*(\d{1,2})|(cộng|trừ|cong|tru)\s*(\d{1,2}))\s*(?:điểm|diem|đ)?\s*[,.]?\s+(.+)$/i;
  docTinZoom_(noiDung).forEach(function (t) {
    if (!laGvZoom_(t.ten, bo)) return;
    var m = re.exec(String(t.nd || '').trim());
    if (!m) return;
    var dau = m[1] ? (m[1] === '+' ? 1 : -1) : (/^c/i.test(boDau_(m[3])) ? 1 : -1);
    var so = Number(m[2] || m[4]);
    if (!so) return;
    var phan = m[5], i = phan.indexOf(':'), ten = i >= 0 ? phan.slice(0, i) : phan, lyDo = i >= 0 ? phan.slice(i + 1).trim() : '';
    var ds = i >= 0 ? ten.split(/[,;]| và /).map(function (x) { return x.trim(); }).filter(String) : [ten.trim()];
    ds.forEach(function (x) { out.push({ goc: t.nd.trim(), diem: dau * so, ten: x, lyDo: lyDo, tachLyDo: i < 0 }); });
  });
  return out;
}

/** Ghép tên trong lệnh với 1 em của lớp. tachLyDo: chưa có dấu ":" nên thử bỏ dần chữ cuối ("Minh Anh nói chuyện" → "Minh Anh").
    → { ma, lyDo } (ma rỗng nếu không chắc). */
function ddGhepLenh_(chu, tachLyDo, dsHs) {
  var tu = String(chu || '').trim().split(/\s+/), lyDoGoc = '';
  for (var n = tu.length; n >= 1; n--) {
    var k = boDau_(tu.slice(0, n).join(' ')), lyDo = tu.slice(n).join(' ');
    var bac = [
      function (h) { return boDau_(h.hoTen) === k; },
      function (h) { return boDau_(ddSoDuoi_(h.hoTen)) === k; },
      function (h) { var t = boDau_(h.hoTen); return k.indexOf(' ') > 0 && (t.slice(-(k.length + 1)) === ' ' + k); },
      function (h) { return k.indexOf(' ') < 0 && boDau_(h.hoTen).split(' ').pop() === k; }
    ];
    for (var b = 0; b < bac.length; b++) {
      var kq = dsHs.filter(bac[b]);
      if (kq.length === 1) return { ma: kq[0].ma, lyDo: lyDo };
      if (kq.length > 1) return { ma: '', lyDo: lyDo };
    }
    if (!tachLyDo) break;
  }
  return { ma: '', lyDo: lyDoGoc };
}

/** Tuỳ chọn lọc spam từ CauHinh. */
function ddTuyChonChat_() {
  var c = docCauHinh_();
  return { giay: c.CHAT_GIAY_GIUA_2_TIN, tuBo: String(c.CHAT_TU_BO || '').split(',').map(function (x) { return x.trim(); }).filter(String), hoc: ddHocZoom_() };
}

/* ---------- App học từ thầy cô (chat Zoom) ---------- */

/** Khoá so sánh 1 câu chat: bỏ dấu, bỏ ký tự đặc biệt, gộp chữ lặp ("hahaaa" → "haha"). Hàm thuần. */
function ddKhoaTin_(goc) {
  return boDau_(goc).replace(/[^a-z0-9\s]+/g, ' ').replace(/\s+/g, ' ').trim().split(' ')
    .map(function (w) { return w.replace(/(.)\1{2,}/g, '$1$1'); }).join(' ').slice(0, 120);
}

/** Từ hay gặp, không bao giờ coi là từ khoá spam. */
var DD_TU_THUONG = ['em', 'con', 'co', 'thay', 'la', 'va', 'cua', 'khong', 'ko', 'k', 'duoc', 'dc', 'roi', 'cho', 'voi', 'nay', 'do', 'thi', 'ma',
  'lam', 'bai', 'cau', 'de', 'gi', 'sao', 'nhu', 'vay', 'nao', 'oi', 'cung', 'nhe', 'nha', 'a', 'mot', 'hai', 'ba', 'bon', 'nam', 'cai', 'nguoi',
  'ban', 'minh', 'toi', 'tui', 'no', 'cac', 'nhung', 'co', 'trong', 'ngoai', 'len', 'xuong', 'vao', 'ra', 'di', 'den', 'tu', 'hay', 'qua', 'rat', 'lai', 'nua'];

/** Từ khoá spam: từ (≥ 2 ký tự, không phải số / từ thường) có trong ≥ 3 câu thầy cô đã bỏ và không có trong câu nào thầy cô đã tích. Hàm thuần. */
function ddTuKhoaSpam_(bo, tl) {
  var dem = {}, coTl = {};
  Object.keys(tl).forEach(function (k) { k.split(' ').forEach(function (w) { coTl[w] = 1; }); });
  Object.keys(bo).forEach(function (k) {
    var da = {};
    k.split(' ').forEach(function (w) {
      if (da[w] || w.length < 2 || /\d/.test(w) || DD_TU_THUONG.indexOf(w) >= 0 || coTl[w]) return;
      da[w] = 1; dem[w] = (dem[w] || 0) + 1;
    });
  });
  return Object.keys(dem).filter(function (w) { return dem[w] >= 3; }).sort();
}

function ddTimTuKhoa_(kh, tuKhoa) {
  var s = ' ' + kh + ' ';
  for (var i = 0; i < (tuKhoa || []).length; i++) if (s.indexOf(' ' + tuKhoa[i] + ' ') >= 0) return tuKhoa[i];
  return '';
}

/** Đọc những gì đã học: { bo: {khoa:1}, tl: {khoa:1}, tuKhoa: [...] } (null nếu chưa có tab). */
function ddHocZoom_() {
  if (!SpreadsheetApp.getActive().getSheetByName('ZoomTuHoc')) return null;
  var bo = {}, tl = {};
  ddDoc_('ZoomTuHoc').forEach(function (r) { var k = String(r[0] || ''); if (!k) return; if (String(r[1]) === 'tl') tl[k] = 1; else if (String(r[1]) === 'bo') bo[k] = 1; });
  return { bo: bo, tl: tl, tuKhoa: ddTuKhoaSpam_(bo, tl) };
}

/** Ghi những gì thầy cô sửa so với app gợi ý. hoc = { bo: [câu bỏ tích], tl: [câu tích thêm] }. Câu trông như đáp án (A–D, số…) không học bỏ. */
function ddGhiHocZoom_(lop, gv, hoc) {
  if (!hoc || typeof hoc !== 'object') return 0;
  var moi = {};
  ['bo', 'tl'].forEach(function (loai) {
    (Array.isArray(hoc[loai]) ? hoc[loai] : []).slice(0, 300).forEach(function (goc) {
      goc = String(goc || '').trim();
      var k = ddKhoaTin_(goc);
      if (!k || k.length > 100) return;
      if (loai === 'bo') {
        var tu = k.split(' ');
        if (ddPhanLoaiTin_(goc, k, tu) === 'tl') return;
      }
      moi[k] = loai;
    });
  });
  var ks = Object.keys(moi);
  if (!ks.length) return 0;
  ddDamBaoTab_(['ZoomTuHoc']);
  var sh = SpreadsheetApp.getActive().getSheetByName('ZoomTuHoc'), cu = ddDoc_('ZoomTuHoc'), gio = gioNay_(), them = [];
  ks.forEach(function (k) {
    var i = -1;
    cu.forEach(function (r, j) { if (String(r[0]) === k) i = j; });
    if (i >= 0) sh.getRange(i + 2, 2, 1, 5).setValues([[moi[k], (Number(cu[i][2]) || 0) + 1, lop, gv, gio]]);
    else them.push([k, moi[k], 1, lop, gv, gio]);
  });
  ddThem_('ZoomTuHoc', them);
  return ks.length;
}

function ddChuanZoom_(s) {
  return String(s || '').replace(/^﻿/, '').replace(/\r\n|\r/g, '\n').split('\n').map(function (x) { return x.replace(/\s+$/, ''); }).join('\n').trim();
}

/** Ghép tên Zoom với 1 em: { ma, cachGhep } ('nho' theo bí danh, 'ten' theo tên, '' chưa ghép). */
function ddGhepZoom_(lop, tenZoom, dsHs, biDanh) {
  /* tên đã nhớ: ưu tiên của chính lớp này; không có thì lấy tên cô đã gán ở lớp khác mà em đó cũng học (Lý ↔ Hoá Sinh) */
  var k = boDau_(tenZoom), coEm = function (r) { return r[2] && dsHs.some(function (h) { return h.ma === String(r[2]); }); };
  var cung = biDanh.filter(function (r) { return boDau_(r[1]) === k; });
  var nho = cung.filter(function (r) { return ddLopBang_(r[0], lop); })[0];
  if (nho && !String(nho[2])) return { ma: '', cachGhep: '' };
  if (!nho || !coEm(nho)) nho = cung.filter(coEm).slice(-1)[0];
  if (nho && coEm(nho)) return { ma: String(nho[2]), cachGhep: 'nho' };
  var kz = ' ' + k + ' ';
  var bac = [
    function (h) { return boDau_(h.hoTen) === k; },
    function (h) { return kz.indexOf(' ' + boDau_(h.hoTen) + ' ') >= 0; },
    function (h) { var t = boDau_(ddSoDuoi_(h.hoTen)); return t.indexOf(' ') > 0 && kz.indexOf(' ' + t + ' ') >= 0; }
  ];
  for (var i = 0; i < bac.length; i++) {
    var kq = dsHs.filter(bac[i]);
    if (kq.length === 1) return { ma: kq[0].ma, cachGhep: 'ten' };
    if (kq.length > 1) return { ma: '', cachGhep: '' };
  }
  return { ma: '', cachGhep: '' };
}

function ddDiemZoom_(soTin) {
  var c = docCauHinh_(), toiDa = Number(c.ZOOM_DIEM_TOI_DA), coTin = Number(c.ZOOM_DIEM_CO_TIN), moiTin = Number(c.ZOOM_DIEM_MOI_TIN);
  if (!isFinite(toiDa) || c.ZOOM_DIEM_TOI_DA === '' || c.ZOOM_DIEM_TOI_DA == null) toiDa = 5;
  if (!isFinite(coTin) || c.ZOOM_DIEM_CO_TIN === '' || c.ZOOM_DIEM_CO_TIN == null) coTin = 0;
  if (!isFinite(moiTin) || c.ZOOM_DIEM_MOI_TIN === '' || c.ZOOM_DIEM_MOI_TIN == null) moiTin = 1;
  return soTin >= 1 ? Math.min(toiDa, coTin + moiTin * soTin) : 0;
}

/** Em không tập trung trong giờ (nhắn nhiều tin không liên quan bài): so[i] = số tin không phải trả lời của em i. TB tính trên các em có nhắn tin.
    Gắn cờ khi so > heSo × TB và so ≥ toiThieu. Hàm thuần. → { tb, nguong, co: [bool] } */
function ddNoiNhieu_(so, heSo, toiThieu) {
  var n = so.length, tong = 0;
  so.forEach(function (x) { tong += x; });
  var tb = n ? Math.round(tong / n * 10) / 10 : 0, nguong = Math.round(tb * heSo * 10) / 10;
  return { tb: tb, nguong: nguong, co: so.map(function (x) { return heSo > 0 && n >= 3 && x > nguong && x >= toiThieu; }) };
}

function gvZoomDoc(token, lop, noiDung, goiY) {
  var a = gvAuth_(token);
  lop = ddLopCuaGv_(a, lop);
  var nd = ddChuanZoom_(noiDung);
  if (nd.length > 3000000) throw new Error('File chat quá lớn.');
  var maBam = bam_(nd), dsHs = ddHsLop_(lop), bd = ddDoc_('ZoomBiDanh');
  var gv = ddDoc_('GiaoVien').map(function (r) { return String(r[0]); })
    .concat(String(docCauHinh_().ZOOM_TEN_GV || '').split(',').map(function (x) { return x.trim(); }).filter(String));
  var dong = docChatZoom_(nd, gv, ddTuyChonChat_()).map(function (z) {
    var g = ddGhepZoom_(lop, z.ten, dsHs, bd), h = dsHs.filter(function (x) { return x.ma === g.ma; })[0];
    return { tenZoom: z.ten, soTin: z.soTin, soNc: z.soNc, soBo: z.soBo, soCx: z.soCx || 0, tin: z.tin, ma: g.ma, tenHs: h ? h.hoTen : '', diem: ddDiemZoom_(z.soTin), cachGhep: g.cachGhep };
  });
  var daNhap = ddDoc_('ZoomDaNhap').some(function (r) { return String(r[0]) === maBam; });
  var ht = ddTenHienThi_(dsHs, ddTenGoi_());
  var ds = dsHs.map(function (h) { return { ma: h.ma, ten: h.hoTen, tenGoi: ht[h.ma] || '' }; })
    .sort(function (x, y) { var p = boDau_(ddSoDuoi_(x.ten)), q = boDau_(ddSoDuoi_(y.ten)); return p < q ? -1 : p > q ? 1 : 0; });
  var lenh = docLenhGvZoom_(nd, gv).map(function (l) {
    var g = ddGhepLenh_(l.ten, l.tachLyDo, dsHs), h = dsHs.filter(function (x) { return x.ma === g.ma; })[0];
    return { goc: l.goc, ten: l.ten, ma: g.ma, tenHs: h ? h.hoTen : '', diem: Math.max(-DD_DIEM_TOI_DA, Math.min(DD_DIEM_TOI_DA, l.diem)), lyDo: l.lyDo || g.lyDo };
  });
  var c = docCauHinh_(), soCh = function (k, md) { var v = Number(c[k]); return c[k] === '' || c[k] == null || !isFinite(v) ? md : v; };
  /* không tập trung: số tin nói chuyện + spam (không tính thả cảm xúc) vượt (hệ số × trung bình lớp) → gợi ý trừ điểm */
  var nn = ddNoiNhieu_(dong.map(function (x) { return (x.soNc || 0) + (x.soBo || 0); }), soCh('ZOOM_NOI_NHIEU_HE_SO', 2), soCh('ZOOM_NOI_NHIEU_TOI_THIEU', 5));
  dong.forEach(function (x, i) {
    if (!nn.co[i]) return;
    x.noiNhieu = true;
    var so = (x.soNc || 0) + (x.soBo || 0);
    lenh.push({ tuDong: true, goc: x.tenZoom + ': ' + so + ' tin không liên quan bài (TB lớp ' + nn.tb + ', ngưỡng ' + nn.nguong + ')', ten: x.tenZoom,
      ma: x.ma, tenHs: x.tenHs, diem: Math.max(-DD_DIEM_TOI_DA, Math.min(0, soCh('ZOOM_NOI_NHIEU_DIEM', -1))), lyDo: 'Không tập trung trong giờ (' + so + ' tin không liên quan bài, TB lớp ' + nn.tb + ')' });
  });
  goiY = goiY || {};
  var kemVo = {}, buoi = typeof nvBuoiCuaLop_ === 'function' ? nvBuoiCuaLop_(a, lop, 35, kemVo) : [];
  var chon = typeof nvChonBuoiZoom_ === 'function' ? nvChonBuoiZoom_(buoi, String(goiY.ngayNhac || ''), String(goiY.ngayFile || '')) : { ngay: '', theo: '' };
  return { maBam: maBam, daNhap: daNhap, dong: dong, lenh: lenh, dsHs: ds, buoi: buoi, ngayChon: chon.ngay, theo: chon.theo, homNay: homNay_(), sheetLuc: kemVo.docLuc || '',
    diemCH: { coTin: soCh('ZOOM_DIEM_CO_TIN', 0), moiTin: soCh('ZOOM_DIEM_MOI_TIN', 1), toiDa: soCh('ZOOM_DIEM_TOI_DA', 5) } };
}

function gvZoomGhi(token, lop, maBam, dong, ngayBuoi, hoc) {
  var a = gvAuth_(token);
  lop = ddLopCuaGv_(a, lop);
  maBam = String(maBam || '');
  ngayBuoi = String(ngayBuoi || '');
  if (ngayBuoi && (!/^\d{4}-\d{2}-\d{2}$/.test(ngayBuoi) || ngayBuoi > homNay_() || ngayBuoi < nvNgayCong_(homNay_(), -62))) throw new Error('Ngày buổi học không hợp lệ (chỉ chọn trong 2 tháng gần đây).');
  if (!/^[0-9a-f]{64}$/.test(maBam)) throw new Error('Mã file chat không hợp lệ, hãy đọc file lại.');
  var dsHs = ddHsLop_(lop), hang = [];
  (Array.isArray(dong) ? dong : []).forEach(function (x) {
    var ma = String(x && x.ma || ''), d = ddSoNguyen_(x && x.diem);
    if (!ma || !isFinite(d) || d === 0) return;
    if (!dsHs.some(function (h) { return h.ma === ma; })) throw new Error('Mã ' + ma + ' không thuộc lớp ' + lop + '.');
    if (Math.abs(d) > DD_DIEM_TOI_DA) throw new Error('Số điểm tối đa ' + DD_DIEM_TOI_DA + '.');
    hang.push({ tenZoom: x.lenh ? '' : String(x.tenZoom || '').trim().slice(0, 100), ma: ma, diem: d,
      ghiChu: x.lenh ? (x.tuDong ? 'Chat Zoom' : 'Thầy/cô (chat Zoom)') + (x.lyDo ? ': ' + String(x.lyDo).trim().slice(0, 100) : '') : '' });
  });
  if (!hang.length) throw new Error('Chưa có em nào được ghép để cộng điểm.');
  ddDamBaoTab_(['LoaiDiem', 'DiemLop', 'ZoomBiDanh', 'ZoomDaNhap']);
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    if (ddDoc_('ZoomDaNhap').some(function (r) { return String(r[0]) === maBam; })) throw new Error('File chat này đã được cộng điểm rồi.');
    var maLan = ddMaLan_('Z'), gio = gioNay_();
    /* điểm tính vào ngày buổi học (không phải ngày nhập) để tuần/tháng đúng */
    var gioDiem = ngayBuoi && ngayBuoi !== gio.slice(0, 10) ? ngayBuoi + gio.slice(10) : gio;
    ddThem_('DiemLop', hang.map(function (h) { return [maLan, gioDiem, lop, h.ma, h.diem, 'ZOOM', h.ghiChu || ('Chat Zoom: ' + h.tenZoom), 'zoom', a.ten, '']; }));
    if (typeof capNhatExpDiemLop_ === 'function') try { capNhatExpDiemLop_(hang.map(function (h) { return h.ma; })); } catch (e) { }
    /* nhớ bí danh cho dòng ghép tay (tự ghép theo tên được cùng kết quả thì không cần nhớ) */
    var sh = SpreadsheetApp.getActive().getSheetByName('ZoomBiDanh'), bd = ddDoc_('ZoomBiDanh'), moi = [];
    hang.forEach(function (h) {
      if (!h.tenZoom) return;
      var tuDong = ddGhepZoom_(lop, h.tenZoom, dsHs, []);
      var cu = -1;
      bd.forEach(function (r, i) { if (ddLopBang_(r[0], lop) && boDau_(r[1]) === boDau_(h.tenZoom)) cu = i; });
      if (cu >= 0) {
        if (String(bd[cu][2]) !== h.ma) { sh.getRange(cu + 2, 3).setValue(h.ma); bd[cu][2] = h.ma; }
      } else if (tuDong.ma !== h.ma && !moi.some(function (r) { return boDau_(r[1]) === boDau_(h.tenZoom); })) {
        moi.push([lop, h.tenZoom, h.ma]);
      }
    });
    ddThem_('ZoomBiDanh', moi);
    ddThem_('ZoomDaNhap', [[maBam, lop, gio, a.ten, ngayBuoi]]);
    if (typeof tbDiemLop_ === 'function') try { tbDiemLop_(hang, '', gioDiem.slice(0, 10), true); } catch (e) { }
    try { ddGhiHocZoom_(lop, a.ten, hoc); } catch (e) { }
    ddTangPhienBan_(lop);
    return { maLan: maLan, so: hang.length };
  } finally {
    lock.releaseLock();
  }
}

/** Nhớ ngay tên Zoom / tên trong quiz mà thầy cô vừa gán cho một em (không cần chờ bấm Cộng điểm).
    ma = '' : thầy cô xoá ghép → lần sau không tự ghép tên này nữa ở lớp này. */
function gvBiDanhNho(token, lop, ten, ma) {
  var a = gvAuth_(token);
  lop = ddLopCuaGv_(a, lop);
  ten = String(ten || '').replace(/\s+/g, ' ').trim().slice(0, 100);
  ma = String(ma || '');
  if (!ten) throw new Error('Thiếu tên.');
  var dsHs = ddHsLop_(lop);
  if (ma && !dsHs.some(function (h) { return h.ma === ma; })) throw new Error('Mã ' + ma + ' không thuộc lớp ' + lop + '.');
  ddDamBaoTab_(['ZoomBiDanh']);
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var sh = SpreadsheetApp.getActive().getSheetByName('ZoomBiDanh'), bd = ddDoc_('ZoomBiDanh'), cu = -1;
    bd.forEach(function (r, i) { if (ddLopBang_(r[0], lop) && boDau_(r[1]) === boDau_(ten)) cu = i; });
    if (cu >= 0) { if (String(bd[cu][2]) !== ma) sh.getRange(cu + 2, 3).setValue(ma); }
    else if (ma) {
      var tuDong = ddGhepZoom_(lop, ten, dsHs, bd);
      if (tuDong.ma !== ma || tuDong.cachGhep !== 'nho') ddThem_('ZoomBiDanh', [[lop, ten, ma]]);
    } else {
      var tu = ddGhepZoom_(lop, ten, dsHs, bd);
      if (tu.ma) ddThem_('ZoomBiDanh', [[lop, ten, '']]);
    }
    return { ok: true };
  } finally {
    lock.releaseLock();
  }
}

/* ---------- Menu Sheet: đặt mật khẩu giáo viên ---------- */

function datMatKhauGV() {
  var ui = SpreadsheetApp.getUi();
  var t = ui.prompt('Mật khẩu giáo viên', 'Nhập tên giáo viên (tên đăng nhập). Chưa có thì sẽ tạo mới.', ui.ButtonSet.OK_CANCEL);
  if (t.getSelectedButton() !== ui.Button.OK) return;
  var ten = t.getResponseText().trim();
  if (!ten) return ui.alert('Chưa nhập tên.');
  ddDamBaoTab_(['GiaoVien']);
  var lop = null;
  if (!ddDongGv_(ten)) {
    var l = ui.prompt('Lớp phụ trách', 'Nhập các lớp, cách nhau dấu phẩy. Dấu * = mọi lớp.', ui.ButtonSet.OK_CANCEL);
    if (l.getSelectedButton() !== ui.Button.OK) return;
    lop = l.getResponseText().trim() || '*';
  }
  var m = ui.prompt('Mật khẩu mới', 'Nhập mật khẩu cho "' + ten + '" (từ 6 kí tự).', ui.ButtonSet.OK_CANCEL);
  if (m.getSelectedButton() !== ui.Button.OK) return;
  var mk = m.getResponseText();
  if (mk.length < 6) return ui.alert('Mật khẩu phải từ 6 kí tự.');
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var sh = SpreadsheetApp.getActive().getSheetByName('GiaoVien'), v = ddDoc_('GiaoVien'), k = boDau_(ten), i = -1;
    v.forEach(function (r, j) { if (r[0] && boDau_(r[0]) === k) i = j; });
    /* gõ mã (GV005) thì đặt cho đúng dòng có mã đó, không tạo dòng mới tên "GV005" */
    if (i < 0) v.forEach(function (r, j) { if (i < 0 && r[0] && r[4] && boDau_(r[4]) === k) i = j; });
    if (i >= 0) {
      ten = String(v[i][0]);
      sh.getRange(i + 2, 3, 1, 2).setNumberFormat('@').setValues([[bam_(String(v[i][0]) + ':' + mk), '']]);
    } else {
      ddThem_('GiaoVien', [[ten, lop, bam_(ten + ':' + mk), '']]);
    }
  } finally {
    lock.releaseLock();
  }
  ui.alert('Đã đặt mật khẩu cho "' + ten + '". Giáo viên đăng nhập ở nút "Giáo viên đăng nhập" trên màn đăng nhập của app.');
}


/* ---------- Menu Sheet: tạo mã giáo viên từ bảng phân công ---------- */

/** Tên lớp trong bảng phân công ("VL 8ONL 1", "HS 7ONL 1", "6ONL 1", "HS 9A") → tên lớp trong tab Lop, hoặc ''. Hàm thuần. */
function pcChuanLop_(ten, dsLop) {
  var gon = function (x) { return boDau_(x).replace(/[^a-z0-9]/g, ''); };
  var k = gon(ten).replace(/^vl(?=\d)/, 'ly').replace(/^hs(?=\d)/, 'hoasinh').replace(/^lhs(?=\d)/, 'lyhoasinh');
  if (!k) return '';
  var dung = dsLop.filter(function (l) { return gon(l) === k; });
  if (dung.length === 1) return dung[0];
  if (/^\d/.test(k)) {
    var duoi = dsLop.filter(function (l) { var g = gon(l); return g.slice(-k.length) === k && /^[a-z]+$/.test(g.slice(0, -k.length)); });
    if (duoi.length === 1) return duoi[0];
  }
  return '';
}

/** Bỏ danh xưng: "Cô Hà My" → "Hà My". */
function pcTenGon_(ten) { return chuanChu_(String(ten || '').replace(/^\s*(cô|thầy|co|thay|gv|ta)\.?\s+/i, '')); }

/**
 * Đọc bảng phân công (dòng đầu là tiêu đề, có cột Tên Lớp, Giáo viên, Tên Người Phụ Trách, Email Người Phụ Trách). Hàm thuần.
 * → { nguoi: [{ten, email, lop: [..], vaiTro}], khongKhop: [tên lớp không có trong tab Lop] }
 */
function pcDocPhanCong_(values, dsLop) {
  var h = (values[0] || []).map(boDau_), cot = function (re) { for (var i = 0; i < h.length; i++) if (re.test(h[i])) return i; return -1; };
  var cLop = cot(/^ten lop/), cGv = cot(/^giao vien/), cPt = cot(/^(ten )?nguoi phu trach/), cEm = cot(/^email/);
  if (cLop < 0) throw new Error('Không thấy cột "Tên Lớp" trong bảng phân công.');
  var m = {}, thuTu = [], khong = [];
  function them(ten, email, lop, vaiTro) {
    ten = pcTenGon_(ten);
    var k = boDau_(ten);
    if (!k) return;
    var o = m[k];
    if (!o) { o = m[k] = { ten: ten, email: '', lop: [], vaiTro: vaiTro }; thuTu.push(k); }
    if (email && !o.email) o.email = email;
    if (vaiTro === 'Giáo viên') o.vaiTro = 'Giáo viên';
    if (lop && o.lop.indexOf(lop) < 0) o.lop.push(lop);
  }
  values.slice(1).forEach(function (r) {
    var tenLop = String(r[cLop] || '').trim();
    if (!tenLop) return;
    var lop = pcChuanLop_(tenLop, dsLop);
    if (!lop && khong.indexOf(tenLop) < 0) khong.push(tenLop);
    if (cGv >= 0) them(r[cGv], '', lop, 'Giáo viên');
    if (cPt >= 0) them(r[cPt], cEm >= 0 ? String(r[cEm] || '').trim() : '', lop, 'Phụ trách');
  });
  return { nguoi: thuTu.map(function (k) { return m[k]; }), khongKhop: khong };
}

function pcMatKhau_() {
  var n = parseInt(Utilities.getUuid().replace(/[^0-9a-f]/gi, '').slice(0, 12), 16);
  return ('000000' + (n % 1000000)).slice(-6);
}

/** Menu 10: đọc bảng phân công → tạo / cập nhật tài khoản giáo viên, hiện phiếu mã + mật khẩu (chỉ cho tài khoản mới). */
function taoMaGiaoVien() {
  var ui = SpreadsheetApp.getUi(), cu = String(docCauHinh_().PHAN_CONG_GV || '');
  var t = ui.prompt('Tạo mã giáo viên', 'Dán link Google Sheet phân công (tab DanhSachLop: Tên Lớp, Giáo viên, Tên Người Phụ Trách).' +
    (cu ? '\nĐể trống = dùng link lần trước.' : ''), ui.ButtonSet.OK_CANCEL);
  if (t.getSelectedButton() !== ui.Button.OK) return;
  var link = t.getResponseText().trim() || cu, id = layIdFile_(link);
  if (!id) return ui.alert('Chưa có link bảng phân công.');
  var ss = SpreadsheetApp.openById(id), sh = ss.getSheetByName('DanhSachLop') || ss.getSheets()[0];
  var dsLop = docBang_(TAB.LOP).filter(function (r) { return r[0]; }).map(function (r) { return chuanChu_(r[0]); });
  var pc = pcDocPhanCong_(sh.getDataRange().getDisplayValues(), dsLop);
  ddDamBaoTab_(['GiaoVien']);
  var phieu = [], capNhat = [], lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var shGv = SpreadsheetApp.getActive().getSheetByName('GiaoVien');
    damBaoTieuDe_(shGv, DD_HEAD.GiaoVien);
    var v = ddDoc_('GiaoVien'), soCuoi = 0;
    v.forEach(function (r) { var so = Number(String(r[4] || '').replace(/\D/g, '')); if (so > soCuoi) soCuoi = so; });
    pc.nguoi.forEach(function (p) {
      if (!p.lop.length) return;
      var i = -1;
      v.forEach(function (r, j) { if (r[0] && boDau_(r[0]) === boDau_(p.ten)) i = j; });
      if (i >= 0) {
        var r = v[i], lop = String(r[1]).trim() === '*' ? '*' : p.lop.join(', '), ma = String(r[4] || '');
        if (!ma) { soCuoi++; ma = 'GV' + ('0' + soCuoi).slice(-2); }
        shGv.getRange(i + 2, 2).setNumberFormat('@').setValues([[lop]]);
        shGv.getRange(i + 2, 5, 1, 2).setNumberFormat('@').setValues([[ma, r[5] || p.email]]);
        if (!r[2]) {
          var mk0 = pcMatKhau_();
          shGv.getRange(i + 2, 3).setNumberFormat('@').setValues([[bam_(String(r[0]) + ':' + mk0)]]);
          phieu.push({ ten: String(r[0]), ma: ma, lop: lop, mk: mk0, vaiTro: p.vaiTro });
        } else capNhat.push(String(r[0]) + ' (' + ma + ')');
      } else {
        soCuoi++;
        var ma2 = 'GV' + ('0' + soCuoi).slice(-2), mk = pcMatKhau_();
        ddThem_('GiaoVien', [[p.ten, p.lop.join(', '), bam_(p.ten + ':' + mk), '', ma2, p.email]]);
        v.push([p.ten, p.lop.join(', '), 'x', '', ma2, p.email]);
        phieu.push({ ten: p.ten, ma: ma2, lop: p.lop.join(', '), mk: mk, vaiTro: p.vaiTro });
      }
    });
    luuCauHinh_('PHAN_CONG_GV', link, 'Link bảng phân công giáo viên (menu 10)');
  } finally {
    lock.releaseLock();
  }
  var appLink = String(docCauHinh_().LINK_APP || '');
  ui.showModalDialog(HtmlService.createHtmlOutput(phieuGvHtml_(phieu, capNhat, pc.khongKhop, appLink)).setWidth(900).setHeight(640), 'Mã giáo viên');
}

function luuCauHinh_(khoa, giaTri, ghiChu) {
  var sh = SpreadsheetApp.getActive().getSheetByName(TAB.CH), rows = sh.getLastRow() >= 2 ? sh.getRange(2, 1, sh.getLastRow() - 1, 1).getValues() : [], i = -1;
  rows.forEach(function (r, j) { if (String(r[0]) === khoa) i = j; });
  if (i >= 0) sh.getRange(i + 2, 2).setValues([[giaTri]]);
  else sh.getRange(sh.getLastRow() + 1, 1, 1, 3).setValues([[khoa, giaTri, ghiChu]]);
}

function phieuGvHtml_(phieu, capNhat, khongKhop, link) {
  function e(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var h = '<style>body{font-family:Arial,sans-serif;margin:8px}.g{display:grid;grid-template-columns:repeat(2,1fr);gap:8px}' +
    '.p{border:1px dashed #555;border-radius:8px;padding:10px;page-break-inside:avoid}.p b{font-size:15px}.mk{font-size:22px;letter-spacing:3px;font-weight:bold}' +
    '.no{margin-bottom:10px}@media print{.no{display:none}}small{color:#555}</style>' +
    '<div class="no"><button onclick="window.print()">🖨 In phiếu</button> Đóng cửa sổ này là mật khẩu không xem lại được (chạy menu 9 để đặt lại).' +
    (capNhat.length ? '<br>Đã cập nhật lớp, giữ mật khẩu cũ: ' + e(capNhat.join(', ')) : '') +
    (khongKhop.length ? '<br>⚠️ Lớp trong bảng phân công không có trong tab Lop (bỏ qua): ' + e(khongKhop.join(', ')) : '') + '</div>';
  if (!phieu.length) return h + '<p>Không có tài khoản mới.</p>';
  return h + '<div class="g">' + phieu.map(function (p) {
    return '<div class="p"><b>' + e(p.ten) + '</b> <small>(' + e(p.vaiTro) + ')</small><br><small>' + e(p.lop) + '</small><br>' +
      'Đăng nhập: <b>' + e(p.ma) + '</b> (hoặc gõ tên)<br>Mật khẩu: <span class="mk">' + e(p.mk) + '</span>' +
      (link ? '<br><small>' + e(link) + '</small><br><small>Bấm "👩‍🏫 Giáo viên đăng nhập"</small>' : '') + '</div>';
  }).join('') + '</div>';
}
