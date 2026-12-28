/* ================= Mô-đun T (v0.8): Điểm lớp TỰ ĐỘNG =================
   Biến dữ liệu đã có thành điểm lớp (kiểu ClassDojo), thầy/cô không phải bấm tay:
   - Sheet lớp (qua HocTap sau mỗi lần đồng bộ): điểm danh, BTVN, vở ghi, quiz, kiểm tra.
   - Trong app (LuotLuyen): luyện đề đạt, giữ chuỗi 7 ngày.
   Quy tắc ở tab QuyTacDiem (tự tạo, sửa điểm / ngưỡng / bật-tắt ngay trên Sheet):
     Ma, Ten, Icon, Diem, Nguong, Bat, GhiChu
   Điểm ghi vào DiemLop với Nguon = 'tudong', GiaoVien = 'Tự động', MaLoai = 'TD_<Ma>',
   cột KhoaTuDong = khoá sự kiện → mỗi sự kiện chỉ cộng 1 lần, kể cả khi đã bị hoàn tác.
   Sheet lớp sửa lại (vd vắng → có mặt): dòng cũ tự gỡ (Xoa = 'tự gỡ …'), dòng mới được cộng.
   Chỉ tính sự kiện từ ngày TUDONG_TU_NGAY (CauHinh; trống thì lần chạy đầu tự điền hôm nay). */

var TD_HEAD = ['Ma', 'Ten', 'Icon', 'Diem', 'Nguong', 'Bat', 'GhiChu'];

/* Ma, Ten, Icon, Diem, Nguong, Bat, GhiChu */
var TD_MAU = [
  ['DD_COMAT', 'Có mặt', '✅', 1, '', true, 'Mỗi buổi điểm danh x'],
  ['DD_MUON', 'Đi muộn', '⏰', -1, '', true, 'Mỗi buổi điểm danh xm'],
  ['DD_VANG', 'Vắng không phép', '🚫', -2, '', true, 'Mỗi buổi điểm danh v (p = có phép: không trừ)'],
  ['BTVN_TOT', 'BTVN tốt', '📘', 2, 80, true, 'Mỗi bài BTVN có % ≥ ngưỡng'],
  ['BTVN_DAT', 'BTVN đạt', '📗', 1, 50, true, 'Mỗi bài BTVN có % ≥ ngưỡng này nhưng dưới ngưỡng BTVN tốt'],
  ['BTVN_CHUA', 'BTVN chưa đạt', '📕', -1, 50, true, 'Mỗi bài BTVN đã chấm có % dưới ngưỡng (kể cả 0%)'],
  ['VO_SACHDEP', 'Vở sạch đẹp', '🌟', 2, '', true, 'Vở ghi có chữ "sạch"'],
  ['VO_DAYDU', 'Vở đầy đủ', '📒', 1, '', true, 'Vở ghi "Đầy đủ"'],
  ['VO_THIEU', 'Vở thiếu / chưa nộp', '📝', -1, '', true, 'Vở ghi có chữ "thiếu" hoặc "chưa nộp"'],
  ['QUIZ_GIOI', 'Quiz giỏi', '🧠', 2, 8, true, 'Điểm quiz (thang 10) ≥ ngưỡng'],
  ['QUIZ_KHA', 'Quiz khá', '💪', 1, 6.5, true, 'Điểm quiz ≥ ngưỡng này nhưng dưới ngưỡng Quiz giỏi'],
  ['KT_GIOI', 'Kiểm tra giỏi', '🏆', 3, 8, true, 'KT 15p/50p (lấy điểm cao hơn nếu có kiểm tra lại) ≥ ngưỡng'],
  ['KT_KHA', 'Kiểm tra khá', '🎯', 1, 6.5, true, 'KT ≥ ngưỡng này nhưng dưới ngưỡng Kiểm tra giỏi'],
  ['LUYEN_TOT', 'Luyện đề tốt', '📝', 1, 70, true, 'Mỗi lượt luyện đề đúng ≥ ngưỡng %, không nộp quá nhanh; tối đa TUDONG_LUYEN_TOI_DA_NGAY lượt/ngày'],
  ['CHUOI_7', 'Giữ chuỗi 7 ngày', '🔥', 3, 7, true, 'Mỗi lần chuỗi ngày luyện đề chạm bội số của ngưỡng (7, 14, 21…)'],
  ['NV_DUNGHAN', 'Nộp vở / BTVN đúng hạn', '📸', 2, '', true, 'Lớp nộp vở bằng ảnh: nộp lần đầu trước 23h59 ngày học, bài được đạt hoặc đang chờ cô'],
  ['NV_KHONGNOP', 'Không nộp vở / BTVN', '🚫', -2, '', true, 'Lớp nộp vở bằng ảnh: tới buổi học sau vẫn chưa nộp (hoặc bị trả lại chưa nộp lại)']
];
var TD_TU_GO_KHAC = ['NV_DUNGHAN', 'NV_KHONGNOP'];   /* quy tắc tự gỡ được ngoài Sheet lớp (bài bị trả lại, nộp bù) */

var TD_TU_SHEET = ['DD_COMAT', 'DD_MUON', 'DD_VANG', 'BTVN_TOT', 'BTVN_DAT', 'BTVN_CHUA', 'VO_SACHDEP', 'VO_DAYDU', 'VO_THIEU',
  'QUIZ_GIOI', 'QUIZ_KHA', 'KT_GIOI', 'KT_KHA'];
var TD_NGUON = 'tudong', TD_GV = 'Tự động', TD_COT_KHOA = 11;

/* ---------- Quy tắc ---------- */

function tdDamBaoTab_() {
  /* Luôn gọi khi đang giữ khoá: tự tạo tab, không lấy khoá lần nữa. */
  TD_NHO = null;
  var ss = SpreadsheetApp.getActive();
  if (!ss.getSheetByName('QuyTacDiem')) {
    var sh = ss.insertSheet('QuyTacDiem');
    sh.getRange(1, 1, 1, TD_HEAD.length).setValues([TD_HEAD]);
    try { sh.setFrozenRows(1); } catch (e) { }
    sh.getRange(2, 1, TD_MAU.length, TD_HEAD.length).setValues(TD_MAU);
  } else {
    /* quy tắc mới thêm sau này: bổ sung vào tab đã có, không đụng dòng cô đã sửa */
    var qs = ss.getSheetByName('QuyTacDiem'), co = {};
    if (qs.getLastRow() >= 2) qs.getRange(2, 1, qs.getLastRow() - 1, 1).getValues().forEach(function (r) { co[String(r[0])] = 1; });
    var thieu = TD_MAU.filter(function (r) { return !co[r[0]]; });
    if (thieu.length) qs.getRange(qs.getLastRow() + 1, 1, thieu.length, TD_HEAD.length).setValues(thieu);
  }
  ['LoaiDiem', 'DiemLop'].forEach(function (t) {
    if (ss.getSheetByName(t)) return;
    var s2 = ss.insertSheet(t), h = DD_HEAD[t];
    s2.getRange(1, 1, 1, h.length).setValues([h]);
    try { s2.setFrozenRows(1); } catch (e) { }
    if (t === 'LoaiDiem') s2.getRange(2, 1, DD_LOAI_MAU.length, h.length).setNumberFormat('@').setValues(DD_LOAI_MAU);
  });
  var dl = ss.getSheetByName('DiemLop');
  if (String(dl.getRange(1, TD_COT_KHOA).getValues()[0][0]) !== 'KhoaTuDong') dl.getRange(1, TD_COT_KHOA).setValues([['KhoaTuDong']]);
}

/** Quy tắc đang có: { MA: {ma, ten, icon, diem, nguong, bat} } (chưa có tab thì dùng bộ mẫu). */
var TD_NHO = null;
function tdQuyTac_() {
  if (TD_NHO && Date.now() - TD_NHO.t < 5000) return TD_NHO.v;
  var sh = SpreadsheetApp.getActive().getSheetByName('QuyTacDiem');
  var rows = sh && sh.getLastRow() >= 2 ? sh.getRange(2, 1, sh.getLastRow() - 1, TD_HEAD.length).getValues() : TD_MAU;
  var out = {};
  TD_MAU.concat(rows).forEach(function (r) {
    var ma = String(r[0] || '').trim().toUpperCase();
    if (!ma) return;
    var ng = String(r[4]).replace(',', '.').trim();
    out[ma] = { ma: ma, ten: String(r[1] || ma), icon: String(r[2] || '⭐'), diem: ddSoNguyen_(r[3]) || 0,
      nguong: ng === '' || isNaN(Number(ng)) ? null : Number(ng), bat: ddBat_(r[5]) };
  });
  TD_NHO = { t: Date.now(), v: out };
  return out;
}

function tdNguong_(qt, ma, macDinh) { return qt[ma] && qt[ma].nguong != null ? qt[ma].nguong : macDinh; }

/* ---------- Hàm thuần: sự kiện ---------- */

/** "9" / "09/11" / "9/11/2026" trong tháng "2026-11" → "2026-11-09"; không đọc được → ''. */
function tdNgayBuoi_(thang, s) {
  s = String(s || '').trim();
  var m = /^(\d{1,2})(?:[\/\-.](\d{1,2})(?:[\/\-.](\d{2,4}))?)?$/.exec(s);
  if (!m || !/^\d{4}-\d{2}$/.test(String(thang))) return '';
  var d = Number(m[1]), t = m[2] ? Number(m[2]) : Number(thang.slice(5, 7)), y = Number(thang.slice(0, 4));
  if (m[3]) y = m[3].length === 2 ? 2000 + Number(m[3]) : Number(m[3]);
  else if (t - Number(thang.slice(5, 7)) > 6) y--;
  else if (Number(thang.slice(5, 7)) - t > 6) y++;
  if (d < 1 || d > 31 || t < 1 || t > 12) return '';
  return y + '-' + (t < 10 ? '0' : '') + t + '-' + (d < 10 ? '0' : '') + d;
}

function tdKhoaLop_(lop) { return boDau_(lop).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); }

function tdSo_(v) {
  if (typeof v === 'number') return isFinite(v) ? v : null;
  var s = String(v == null ? '' : v).replace(',', '.').replace('%', '').trim();
  return s !== '' && !isNaN(Number(s)) ? Number(s) : null;
}

/** Bậc theo ngưỡng: điểm ≥ cao → maCao, ≥ thap → maThap, còn lại → maDuoi (có thể ''). Quy tắc tắt thì bỏ qua. */
function tdBac_(qt, x, maCao, ngCao, maThap, ngThap, maDuoi) {
  if (x == null) return '';
  var cao = tdNguong_(qt, maCao, ngCao), thap = tdNguong_(qt, maThap, ngThap);
  var ma = x >= cao ? maCao : (x >= thap ? maThap : maDuoi || '');
  if (ma === maDuoi && maDuoi && x >= tdNguong_(qt, maDuoi, thap)) ma = '';
  return ma;
}

/**
 * Sự kiện từ 1 dòng HocTap (1 em, 1 tháng). ct = ChiTiet đã parse.
 * → [{khoa, quyTac, ma, lop, ghiChu, ngay}] (chưa lọc bật/tắt, chưa lọc ngày).
 */
function tdSuKienThang_(ma, lop, thang, ct, qt) {
  var out = [];
  function them(quyTac, phan, ghiChu, ngay) {
    if (!quyTac) return;
    /* khoá có tên lớp: em học nhiều lớp thì bài 1 lớp Lý và bài 1 lớp Hoá là 2 sự kiện khác nhau */
    out.push({ khoa: quyTac + '|' + ma + '|' + thang + '|' + phan + '@' + tdKhoaLop_(lop), quyTac: quyTac, ma: ma, lop: lop, ghiChu: ghiChu, ngay: ngay || '' });
  }
  var nhan = 'T' + Number(String(thang).slice(5, 7));
  (ct.dd || []).forEach(function (d) {
    var v = String(d.v || '').trim().toLowerCase(), ngay = tdNgayBuoi_(thang, d.ngay);
    var q = v === 'x' ? 'DD_COMAT' : v === 'xm' ? 'DD_MUON' : v === 'v' ? 'DD_VANG' : '';
    them(q, 'dd' + d.n, 'Buổi ' + d.n + (ngay ? ' (' + ngay.slice(8) + '/' + ngay.slice(5, 7) + ')' : ' ' + nhan), ngay);
  });
  (ct.vo || []).forEach(function (d) {
    if (d.n === 'app') return;   /* nộp ảnh trong app: tính bằng NV_DUNGHAN / NV_KHONGNOP */
    var v = chuanTieuDe_(d.v), ngay = tdNgayBuoi_(thang, d.ngay), q = '';
    if (v.indexOf('THIEU') >= 0 || v.indexOf('CHUA NOP') >= 0) q = 'VO_THIEU';
    else if (v.indexOf('SACH') >= 0) q = 'VO_SACHDEP';
    else if (v.indexOf('DAY DU') >= 0 || v.indexOf('DU') === 0) q = 'VO_DAYDU';
    them(q, 'vo' + d.n, 'Vở buổi ' + d.n + ' ' + nhan, ngay);
  });
  (ct.btvn || []).forEach(function (b) {
    if (/^app/.test(String(b.n))) return;
    var p = tdSo_(b.pt);
    if (p == null) return;
    them(tdBac_(qt, p, 'BTVN_TOT', 80, 'BTVN_DAT', 50, 'BTVN_CHUA'), 'bt' + b.n, 'BTVN bài ' + b.n + ' ' + nhan + ': ' + p + '%',
      tdNgayBuoi_(thang, b.han));
  });
  (ct.quiz || []).forEach(function (q) {
    var x = tdSo_(q.d);
    them(tdBac_(qt, x, 'QUIZ_GIOI', 8, 'QUIZ_KHA', 6.5, ''), 'qz' + q.n, 'Quiz ' + q.n + ' ' + nhan + ': ' + x, '');
  });
  ['kt15', 'kt50'].forEach(function (k) {
    (ct[k] || []).forEach(function (t) {
      var d = tdSo_(t.d), l = tdSo_(t.lai), x = l != null ? Math.max(l, d || 0) : d;
      them(tdBac_(qt, x, 'KT_GIOI', 8, 'KT_KHA', 6.5, ''), k + '-' + t.n,
        (k === 'kt15' ? 'KT 15p' : 'KT 50p') + ' bài ' + t.n + ' ' + nhan + ': ' + x, '');
    });
  });
  return out;
}

/**
 * Sự kiện từ LuotLuyen của 1 em. luot: [{maLuot, thoiGian, soCau, soDung, giay}] (thứ tự bất kì).
 * LUYEN_TOT: đúng ≥ ngưỡng %, giây ≥ số câu × giayMin, tối đa toiDaNgay lượt/ngày.
 * CHUOI_7: mỗi ngày chuỗi chạm bội số của ngưỡng.
 */
function tdSuKienLuyen_(ma, lop, luot, qt, giayMin, toiDaNgay) {
  var out = [], ng = tdNguong_(qt, 'LUYEN_TOT', 70), demNgay = {};
  luot = luot.slice().sort(function (a, b) { return a.thoiGian < b.thoiGian ? -1 : a.thoiGian > b.thoiGian ? 1 : 0; });
  luot.forEach(function (l) {
    var ngay = String(l.thoiGian).slice(0, 10), pt = l.soCau ? l.soDung / l.soCau * 100 : 0;
    if (pt + 1e-9 < ng || l.giay < l.soCau * giayMin) return;
    demNgay[ngay] = (demNgay[ngay] || 0) + 1;
    if (demNgay[ngay] > toiDaNgay) return;
    out.push({ khoa: 'LUYEN_TOT|' + ma + '|' + l.maLuot, quyTac: 'LUYEN_TOT', ma: ma, lop: lop, ngay: ngay,
      ghiChu: 'Luyện đề ' + Math.round(l.soDung * 100) / 100 + '/' + l.soCau + ' câu đúng' });
  });
  var buoc = Math.max(2, Math.round(tdNguong_(qt, 'CHUOI_7', 7))), ngays = {}, truoc = '', chuoi = 0;
  luot.forEach(function (l) { ngays[String(l.thoiGian).slice(0, 10)] = 1; });
  Object.keys(ngays).sort().forEach(function (n) {
    chuoi = truoc && tdCongNgay_(truoc, 1) === n ? chuoi + 1 : 1;
    truoc = n;
    if (chuoi % buoc === 0) out.push({ khoa: 'CHUOI_7|' + ma + '|' + n, quyTac: 'CHUOI_7', ma: ma, lop: lop, ngay: n, ghiChu: 'Chuỗi ' + chuoi + ' ngày luyện đề' });
  });
  return out;
}

function tdCongNgay_(ngay, n) {
  var d = new Date(ngay + 'T00:00:00Z');
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

/** Sự kiện có được tính không: quy tắc bật + có điểm + sau mốc bắt đầu (sự kiện không có ngày: xét theo tháng). */
function tdTinh_(sk, qt, tuNgay) {
  var q = qt[sk.quyTac];
  if (!q || !q.bat || !q.diem) return false;
  if (!tuNgay) return true;
  if (sk.ngay) return sk.ngay >= tuNgay;
  var th = (sk.khoa.split('|')[2] || '');
  return /^\d{4}-\d{2}$/.test(th) ? th >= tuNgay.slice(0, 7) : true;
}

/* ---------- Đọc / ghi ---------- */

/** Dòng DiemLop do mô-đun này ghi: [{hang, khoa, xoa, lop, quyTac}] (hang tính từ 2). */
function tdDongCu_() {
  var sh = SpreadsheetApp.getActive().getSheetByName('DiemLop');
  if (!sh || sh.getLastRow() < 2) return [];
  var v = sh.getRange(2, 1, sh.getLastRow() - 1, TD_COT_KHOA).getValues(), out = [];
  v.forEach(function (r, i) {
    var k = String(r[10] || '');
    var x = String(r[9]).trim();
    if (k && String(r[7]) === TD_NGUON) out.push({ hang: i + 2, khoa: k, xoa: x !== '', tuGo: x.indexOf('tự gỡ') === 0, lop: String(r[2]), quyTac: k.split('|')[0] });
  });
  return out;
}

function tdTuNgay_() {
  var ch = docCauHinh_(), v = String(ch.TUDONG_TU_NGAY || '').trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(v)) return v;
  v = homNay_();
  var sh = SpreadsheetApp.getActive().getSheetByName(TAB.CH);
  if (sh) {
    var rows = sh.getLastRow() >= 2 ? sh.getRange(2, 1, sh.getLastRow() - 1, 1).getValues() : [], i = -1;
    rows.forEach(function (r, j) { if (String(r[0]) === 'TUDONG_TU_NGAY') i = j; });
    if (i >= 0) sh.getRange(i + 2, 2).setValues([[v]]);
    else sh.getRange(sh.getLastRow() + 1, 1, 1, 3).setValues([['TUDONG_TU_NGAY', v, 'Điểm tự động chỉ tính sự kiện từ ngày này (yyyy-mm-dd)']]);
  }
  return v;
}

function tdLuotTheoHs_() {
  var m = {};
  docBang_(TAB.LUOT).forEach(function (r) {
    if (!r[0] || !r[1]) return;
    (m[String(r[1])] = m[String(r[1])] || []).push({ maLuot: String(r[0]), thoiGian: String(r[2]), soCau: Number(r[4]) || 0, soDung: Number(r[5]) || 0, giay: Number(r[6]) || 0 });
  });
  return m;
}

/**
 * Cộng điểm tự động. GỌI KHI ĐANG GIỮ KHOÁ (dongBo_ gọi ở cuối).
 * hocTap: dòng HocTap [Ma, Lop, Thang, HoTen, TomTat, ChiTiet, ...]; lopMoi: các lớp vừa đọc Sheet thành công
 * (chỉ những lớp này mới được tự gỡ điểm cũ); chiMa (tuỳ chọn): chỉ xét 1 em (dùng sau khi nộp bài).
 * → { moi, go }
 */
function tdApDung_(hocTap, lopMoi, chiMa) {
  var cfg = docCauHinh_();
  /* Điểm tự động tắt (DIEM_LOP_TU_DONG = FALSE): vẫn chạy riêng điểm nộp vở bằng ảnh nếu có lớp bật (cô yêu cầu +2 / −2) */
  var chiNV = typeof diemTuDongBat_ === 'function' && !diemTuDongBat_(cfg);
  if (chiNV && !String(cfg.NOP_VO_LOP || '').trim()) return { moi: 0, go: 0, tat: true };
  tdDamBaoTab_();
  var qt = tdQuyTac_(), tuNgay = tdTuNgay_();
  var dangHoc = {}, lopCua = {};
  hsDangHocKhongDem_().forEach(function (h) { dangHoc[h.ma] = 1; lopCua[h.ma] = h.lop; });
  var can = [], khoaSheet = {};
  if (!chiMa && !chiNV) {
    hocTap.forEach(function (r) {
      var ma = String(r[0]);
      if (!dangHoc[ma]) return;
      var ct;
      try { ct = JSON.parse(r[5] || '{}'); } catch (e) { return; }
      tdSuKienThang_(ma, String(r[1]), String(r[2]), ct, qt).forEach(function (sk) {
        if (!tdTinh_(sk, qt, tuNgay)) return;
        khoaSheet[sk.khoa] = 1;
        can.push(sk);
      });
    });
  }
  var luot = tdLuotTheoHs_(), giayMin = soCH_(cfg, 'GIAY_TOI_THIEU_MOI_CAU'), toiDa = soCH_(cfg, 'TUDONG_LUYEN_TOI_DA_NGAY');
  Object.keys(luot).forEach(function (ma) {
    if (chiNV || !dangHoc[ma] || (chiMa && ma !== chiMa)) return;
    tdSuKienLuyen_(ma, lopCua[ma], luot[ma], qt, giayMin, toiDa).forEach(function (sk) { if (tdTinh_(sk, qt, tuNgay)) can.push(sk); });
  });

  if (typeof nvSuKienDiem_ === 'function') {
    nvSuKienDiem_(chiMa).forEach(function (sk) { if (!dangHoc[sk.ma] || !tdTinh_(sk, qt, tuNgay)) return; khoaSheet[sk.khoa] = 1; can.push(sk); });
  }
  var cu = tdDongCu_(), daCo = {}, tuGo = {}, sh = SpreadsheetApp.getActive().getSheetByName('DiemLop');
  cu.forEach(function (c) {
    if (!c.tuGo) { daCo[c.khoa] = 1; delete tuGo[c.khoa]; }
    else if (!daCo[c.khoa]) tuGo[c.khoa] = c;
  });
  var gio = gioNay_(), maLan = {}, hang = [], lopDoi = {}, batLai = 0;
  can.forEach(function (sk) {
    if (daCo[sk.khoa]) return;
    if (tuGo[sk.khoa]) {
      /* Sheet sửa lại như cũ: bật lại dòng đã tự gỡ (dòng thầy/cô hoàn tác thì không bật lại) */
      sh.getRange(tuGo[sk.khoa].hang, 10).setValues([['']]);
      tuGo[sk.khoa].xoa = false;
      daCo[sk.khoa] = 1;
      lopDoi[sk.lop] = 1;
      batLai++;
      return;
    }
    daCo[sk.khoa] = 1;
    var g = sk.lop + '|' + sk.quyTac;
    if (!maLan[g]) maLan[g] = ddMaLan_('T');
    hang.push([maLan[g], gio, sk.lop, sk.ma, qt[sk.quyTac].diem, 'TD_' + sk.quyTac, sk.ghiChu, TD_NGUON, TD_GV, '', sk.khoa]);
    lopDoi[sk.lop] = 1;
  });
  /* Tự gỡ: dòng còn hiệu lực của quy tắc Sheet đang bật, thuộc lớp vừa đọc, mà sự kiện không còn nữa */
  var go = 0;
  var lopOk = (lopMoi || []).map(boDau_);
  {
    cu.forEach(function (c) {
      if (c.xoa || khoaSheet[c.khoa] || !(qt[c.quyTac] && qt[c.quyTac].bat)) return;
      var khac = TD_TU_GO_KHAC.indexOf(c.quyTac) >= 0;
      if (chiNV && !khac) return;
      if (khac) { if (chiMa && c.khoa.split('|')[1] !== chiMa) return; }
      else if (chiMa || TD_TU_SHEET.indexOf(c.quyTac) < 0 || lopOk.indexOf(boDau_(c.lop)) < 0) return;
      sh.getRange(c.hang, 10).setValues([['tự gỡ ' + gio]]);
      lopDoi[c.lop] = 1;
      go++;
    });
  }
  if (hang.length) ddThem_('DiemLop', hang);
  Object.keys(lopDoi).forEach(ddTangPhienBan_);
  if ((hang.length || go || batLai) && typeof capNhatExpDiemLop_ === 'function') try { capNhatExpDiemLop_(chiMa ? [chiMa] : null); } catch (e) { }
  return { moi: hang.length + batLai, go: go };
}

/** hsDangHoc_ không qua bộ đệm (dongBo_ vừa đổi dữ liệu). */
function hsDangHocKhongDem_() {
  return docBang_(TAB.HS).filter(function (r) { return r[0] && !/nghỉ|gộp/i.test(String(r[5])); })
    .map(function (r) { return { ma: String(r[0]), hoTen: String(r[1]).trim(), lop: String(r[2]).trim() }; });
}

/** Gọi sau khi học sinh nộp bài (đang giữ khoá): cộng ngay điểm luyện đề / chuỗi của em đó. Không bao giờ làm hỏng việc nộp bài. */
function tdSauNopBai_(ma) {
  try { return tdApDung_([], [], ma); } catch (e) { Logger.log('tdSauNopBai_: ' + e.message); return { moi: 0, go: 0 }; }
}

/* ---------- Chạy theo giờ ---------- */

/** Trigger mỗi giờ (menu 4). Chạy trong khung TUDONG_GIO_TU..TUDONG_GIO_DEN, và luôn chạy lúc GIO_DONG_BO. */
function capNhatMoiGio_() {
  var ch = docCauHinh_(), gio = Number(Utilities.formatDate(new Date(), 'Asia/Ho_Chi_Minh', 'HH'));
  var tu = soCH_(ch, 'TUDONG_GIO_TU'), den = soCH_(ch, 'TUDONG_GIO_DEN'), dem = Number(ch.GIO_DONG_BO) || 22;
  if (typeof tbTheoGio_ === 'function') try { tbTheoGio_(gio); } catch (e) { }
  if (typeof vmBaoTuan_ === 'function') try { vmBaoTuan_(gio); } catch (e) { }
  if (typeof cnChay_ === 'function') try { cnChay_(); } catch (e) { }
  /* lúc GIO_DONG_BO đọc lại toàn bộ; các giờ khác chỉ đọc tháng trước + tháng này cho nhanh */
  if (gio === dem) dongBo_();
  else if (gio >= tu && gio <= den) dongBo_('', { nhanh: true });
}

/* ---------- Giáo viên: cập nhật ngay ---------- */

/** Đọc lại Sheet của 1 lớp rồi cộng điểm tự động. Mỗi lớp tối đa 1 lần / 60 giây. */
function gvCapNhatNgay(token, lop) {
  var a = gvAuth_(token);
  lop = ddLopCuaGv_(a, lop);
  var cache = CacheService.getScriptCache(), k = 'tdnow:' + ddKhoaLop_(lop);
  if (cache.get(k)) throw new Error('Lớp này vừa cập nhật, đợi 1 phút rồi thử lại.');
  cache.put(k, '1', 60);
  var kq = dongBo_(lop, { nhanh: true });
  if (kq.loi && kq.loi.length && !kq.soDong) throw new Error('Không đọc được Sheet lớp: ' + kq.loi[0]);
  var td = kq.tuDong || { moi: 0, go: 0 };
  return { moi: td.moi, go: td.go, loi: (kq.loi || []).slice(0, 3), luc: gioNay_() };
}

/** Quy tắc cho trang giáo viên (chỉ đọc). */
function gvQuyTac(token) {
  gvAuth_(token);
  var qt = tdQuyTac_();
  return TD_MAU.map(function (m) { return qt[m[0]]; }).filter(Boolean)
    .map(function (q) { return { ma: q.ma, ten: q.ten, icon: q.icon, diem: q.diem, nguong: q.nguong, bat: q.bat }; });
}
