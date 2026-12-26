/* ================= Cộng điểm từ kết quả quiz trên lớp (quiz.com, Playground…) =================
   Giao diện đọc ảnh / PDF / Excel kết quả trên máy thầy cô (mod_quiz.js), gửi lên danh sách { ten, diem, toiDa }.
   gvQuizDoc : ghép tên trong quiz với học sinh lớp (dùng chung bí danh với chat Zoom), gợi ý buổi học.
   gvQuizGhi : cộng điểm lớp (MaLoai QUIZ, Nguon quiz) cho các em đạt ngưỡng thầy cô chọn; mỗi bảng kết quả chỉ cộng một lần. */

var QZ_TOI_DA_DONG = 300;

/** Chuẩn hoá dòng kết quả gửi lên. Hàm thuần. */
function qzChuanDong_(dong) {
  return (Array.isArray(dong) ? dong : []).slice(0, QZ_TOI_DA_DONG).map(function (x) {
    var ten = String(x && x.ten || '').replace(/\s+/g, ' ').trim().slice(0, 80);
    var diem = Number(x && x.diem), toiDa = Number(x && x.toiDa);
    return { ten: ten, diem: isFinite(diem) ? Math.max(0, Math.round(diem * 100) / 100) : 0, toiDa: isFinite(toiDa) && toiDa > 0 ? Math.round(toiDa * 100) / 100 : 0 };
  }).filter(function (x) { return x.ten; });
}

/** Phần trăm của từng dòng: có toiDa thì diem/toiDa, không thì so với điểm tối đa chung (theo = số) hoặc bạn cao nhất. Hàm thuần. */
function qzPhanTram_(dong, toiDaChung) {
  var cao = 0;
  dong.forEach(function (x) { if (x.diem > cao) cao = x.diem; });
  var mau = Number(toiDaChung) > 0 ? Number(toiDaChung) : cao;
  return dong.map(function (x) {
    var m = x.toiDa > 0 ? x.toiDa : mau;
    return m > 0 ? Math.min(100, Math.round(x.diem / m * 1000) / 10) : 0;
  });
}

function qzBam_(lop, dong) {
  return bam_('quiz|' + boDau_(lop) + '|' + dong.map(function (x) { return boDau_(x.ten) + ':' + x.diem + '/' + x.toiDa; }).sort().join('|'));
}

function gvQuizDoc(token, lop, dong, goiY) {
  var a = gvAuth_(token);
  lop = ddLopCuaGv_(a, lop);
  dong = qzChuanDong_(dong);
  if (!dong.length) throw new Error('Chưa đọc được tên nào trong kết quả quiz.');
  var dsHs = ddHsLop_(lop), bd = SpreadsheetApp.getActive().getSheetByName('ZoomBiDanh') ? ddDoc_('ZoomBiDanh') : [];
  var daGhep = {};
  var out = dong.map(function (x) {
    var g = ddGhepZoom_(lop, x.ten, dsHs, bd), h = dsHs.filter(function (y) { return y.ma === g.ma; })[0];
    if (g.ma && daGhep[g.ma]) g = { ma: '', cachGhep: '' }, h = null;
    if (g.ma) daGhep[g.ma] = 1;
    return { ten: x.ten, diem: x.diem, toiDa: x.toiDa, ma: g.ma, tenHs: h ? h.hoTen : '', cachGhep: g.cachGhep };
  });
  var maBam = qzBam_(lop, dong);
  var daNhap = SpreadsheetApp.getActive().getSheetByName('QuizDaNhap') ? ddDoc_('QuizDaNhap').some(function (r) { return String(r[0]) === maBam; }) : false;
  var ht = ddTenHienThi_(dsHs, ddTenGoi_());
  var ds = dsHs.map(function (h) { return { ma: h.ma, ten: h.hoTen, tenGoi: ht[h.ma] || '' }; })
    .sort(function (x, y) { var p = boDau_(ddSoDuoi_(x.ten)), q = boDau_(ddSoDuoi_(y.ten)); return p < q ? -1 : p > q ? 1 : 0; });
  goiY = goiY || {};
  var buoi = typeof nvBuoiCuaLop_ === 'function' ? nvBuoiCuaLop_(a, lop, 35) : [];
  var ngayFile = /^\d{4}-\d{2}-\d{2}$/.test(String(goiY.ngayFile || '')) ? String(goiY.ngayFile) : '';
  var chon = { ngay: '', theo: '' };
  if (ngayFile) { var f = buoi.filter(function (b) { return b.ngay <= ngayFile && ngayFile < nvNgayCong_(b.ngay, 7); })[0]; if (f) chon = { ngay: f.ngay, theo: 'file' }; }
  if (!chon.ngay && buoi.length) chon = { ngay: buoi[0].ngay, theo: 'moi' };
  if (!chon.ngay) chon = { ngay: homNay_(), theo: '' };
  return { maBam: maBam, daNhap: daNhap, dong: out, dsHs: ds, buoi: buoi, ngayChon: chon.ngay, theo: chon.theo, homNay: homNay_(), diemToiDa: DD_DIEM_TOI_DA };
}

/** dong: [{ ten, ma, diem (điểm lớp cộng), pt (% đúng) }]; info: { ten (tên quiz), nguong (%), nhan: [{ ma, noiDung }] lời nhắn riêng (vd em bỏ nhiều câu vì mạng yếu) }. */
function gvQuizGhi(token, lop, maBam, dong, ngayBuoi, info) {
  var a = gvAuth_(token);
  lop = ddLopCuaGv_(a, lop);
  maBam = String(maBam || '');
  ngayBuoi = String(ngayBuoi || '');
  info = info || {};
  var tenQuiz = String(info.ten || '').replace(/\s+/g, ' ').trim().slice(0, 60), nguong = Math.max(0, Math.min(100, Number(info.nguong) || 0));
  if (ngayBuoi && (!/^\d{4}-\d{2}-\d{2}$/.test(ngayBuoi) || ngayBuoi > homNay_() || ngayBuoi < nvNgayCong_(homNay_(), -62))) throw new Error('Ngày buổi học không hợp lệ (chỉ chọn trong 2 tháng gần đây).');
  if (!/^[0-9a-f]{64}$/.test(maBam)) throw new Error('Mã kết quả quiz không hợp lệ, hãy đọc lại.');
  var dsHs = ddHsLop_(lop), hang = [], da = {};
  (Array.isArray(dong) ? dong : []).forEach(function (x) {
    var ma = String(x && x.ma || ''), d = ddSoNguyen_(x && x.diem), pt = Math.max(0, Math.min(100, Number(x && x.pt) || 0));
    if (!ma || !isFinite(d) || d === 0) return;
    if (!dsHs.some(function (h) { return h.ma === ma; })) throw new Error('Mã ' + ma + ' không thuộc lớp ' + lop + '.');
    if (Math.abs(d) > DD_DIEM_TOI_DA) throw new Error('Số điểm tối đa ' + DD_DIEM_TOI_DA + '.');
    if (da[ma]) throw new Error('Một em bị ghép hai lần, cô xem lại cột học sinh.');
    da[ma] = 1;
    hang.push({ ten: String(x.ten || '').trim().slice(0, 80), ma: ma, diem: d,
      ghiChu: 'Quiz' + (tenQuiz ? ' "' + tenQuiz + '"' : '') + ': đúng ' + (Math.round(pt * 10) / 10) + '%' + (nguong ? ' (đạt từ ' + nguong + '%)' : '') });
  });
  var nhan = [], daNhan = {};
  (Array.isArray(info.nhan) ? info.nhan : []).slice(0, QZ_TOI_DA_DONG).forEach(function (x) {
    var ma = String(x && x.ma || ''), nd = String(x && x.noiDung || '').trim();
    if (!ma || !nd || daNhan[ma]) return;
    if (!dsHs.some(function (h) { return h.ma === ma; })) throw new Error('Mã ' + ma + ' không thuộc lớp ' + lop + '.');
    daNhan[ma] = 1; nhan.push({ ma: ma, noiDung: nd.slice(0, 300) });
  });
  if (!hang.length && !nhan.length) throw new Error('Chưa có em nào đạt ngưỡng để cộng điểm.');
  ddDamBaoTab_(['LoaiDiem', 'DiemLop', 'ZoomBiDanh', 'QuizDaNhap']);
  if (nhan.length && typeof lnDamBao_ === 'function') lnDamBao_();
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    if (ddDoc_('QuizDaNhap').some(function (r) { return String(r[0]) === maBam; })) throw new Error('Bảng kết quả quiz này đã được cộng điểm rồi.');
    var maLan = ddMaLan_('Q'), gio = gioNay_();
    var gioDiem = ngayBuoi && ngayBuoi !== gio.slice(0, 10) ? ngayBuoi + gio.slice(10) : gio;
    var soNhan = nhan.length && typeof lnThem_ === 'function' ? lnThem_(nhan, lop, a.ten, 'quiz') : 0;
    if (hang.length) ddThem_('DiemLop', hang.map(function (h) { return [maLan, gioDiem, lop, h.ma, h.diem, 'QUIZ', h.ghiChu, 'quiz', a.ten, '']; }));
    if (hang.length && typeof capNhatExpDiemLop_ === 'function') try { capNhatExpDiemLop_(hang.map(function (h) { return h.ma; })); } catch (e) { }
    /* nhớ tên trong quiz (biệt danh) cho lần sau, dùng chung bảng bí danh với chat Zoom */
    var sh = SpreadsheetApp.getActive().getSheetByName('ZoomBiDanh'), bd = ddDoc_('ZoomBiDanh'), moi = [];
    hang.forEach(function (h) {
      if (!h.ten) return;
      var tuDong = ddGhepZoom_(lop, h.ten, dsHs, []), cu = -1;
      bd.forEach(function (r, i) { if (ddLopBang_(r[0], lop) && boDau_(r[1]) === boDau_(h.ten)) cu = i; });
      if (cu >= 0) { if (String(bd[cu][2]) !== h.ma) { sh.getRange(cu + 2, 3).setValue(h.ma); bd[cu][2] = h.ma; } }
      else if (tuDong.ma !== h.ma && !moi.some(function (r) { return boDau_(r[1]) === boDau_(h.ten); })) moi.push([lop, h.ten, h.ma]);
    });
    ddThem_('ZoomBiDanh', moi);
    ddThem_('QuizDaNhap', [[maBam, lop, gio, a.ten, ngayBuoi, tenQuiz, nguong]]);
    if (hang.length && typeof tbDiemLop_ === 'function') try { tbDiemLop_(hang, '', gioDiem.slice(0, 10), true); } catch (e) { }
    ddTangPhienBan_(lop);
    return { maLan: maLan, so: hang.length, soNhan: soNhan };
  } finally {
    lock.releaseLock();
  }
}

if (typeof module !== 'undefined') module.exports = Object.assign(module.exports || {}, { qzChuanDong_: qzChuanDong_, qzPhanTram_: qzPhanTram_ });
