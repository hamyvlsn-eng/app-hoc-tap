/**
 * Quà theo cấp – phần dùng dữ liệu app (kiểm vé, tính cấp, lịch học từng lớp, học sinh của giáo viên).
 * Quà đã nhận, vé đã dùng, quà đã gửi nằm ở bảng riêng qua_hs (supabase/functions/api/qua.mjs): mỗi em 1 dòng.
 * Hàm kết thúc bằng "_" nên trình duyệt không gọi thẳng được.
 */
/* Các mốc quà. do = món avatar trao luôn khi bấm nhận; ve = số vé pass BTVN; hienVat = quà cầm được, giáo viên gửi. */
var QUA_MOC = [
  { cap: 2, ma: 'avatar', ten: 'Nền Sân trường', mo: 'Phông nền Sân trường cho linh vật của em. Chỉ có ở quà này, cửa hàng không bán.', do: ['nSan'] },
  { cap: 3, ma: 've', ten: '1 vé pass BTVN', mo: 'Được nộp muộn tới trước buổi học sau nữa mà không bị trừ điểm.', ve: 1 },
  { cap: 4, ma: 'hiem', ten: 'Đồ hiếm + hiệu ứng', mo: 'Vương miện và hiệu ứng Nốt nhạc cho linh vật của em. Chỉ có ở quà này, cửa hàng không bán.', do: ['vuongMien', 'notNhac'] },
  { cap: 5, ma: 'trasua', ten: '1 cốc trà sữa', mo: 'Cô/thầy gửi 35.000đ để em tự chọn quán em thích.', hienVat: true, tien: 35000 },
  { cap: 7, ma: 'sach', ten: 'Sách "Vào đời thông minh"', mo: 'Sách của trung tâm, thầy Trần Quang Quý viết. Gửi bưu điện về nhà em.', hienVat: true },
  { cap: 9, ma: 'quato', ten: 'Quà to gửi về nhà', mo: 'Cô sẽ công bố sau.', hienVat: true }
];

function quaThu_(ngay) { return new Date(ngay + 'T00:00:00Z').getUTCDay(); }

/** Lịch học từng lớp của 1 em, đoán từ ngày điểm danh trên Sheet lớp (mỗi lớp 1 buổi/tuần). Hàm thuần.
 *  hocTap: [{lop, thang:'yyyy-MM', chiTiet:{dd:[{ngay:'8'}]}}], gio 'HH:mm' → [{lop, cuoi: buổi gần nhất TRƯỚC hôm nay, thu, homNayHoc: đúng thứ học và đã từ 12 giờ trưa (khoá vé)}] */
var QUA_GIO_KHOA = '12:00';
function quaLich_(lops, hocTap, homNay, gio) {
  return (lops || []).map(function (lop) {
    var cuoi = '';
    (hocTap || []).forEach(function (h) {
      if (!lopBang_(h.lop, lop) || !/^\d{4}-\d{2}$/.test(String(h.thang))) return;
      ((h.chiTiet && h.chiTiet.dd) || []).forEach(function (x) {
        var d = Number(x && x.ngay);
        if (!(d >= 1 && d <= 31)) return;
        var ngay = h.thang + '-' + ('0' + d).slice(-2);
        if (ngay < homNay && ngay > cuoi) cuoi = ngay;
      });
    });
    if (!cuoi) return { lop: lop, cuoi: '', thu: -1, homNayHoc: false };
    var thu = quaThu_(cuoi);
    return { lop: lop, cuoi: cuoi, thu: thu, homNayHoc: quaThu_(homNay) === thu && String(gio || '') >= QUA_GIO_KHOA };
  });
}

function quaHs_(token) {
  var hs = auth_(token), hn = homNay_(), e = expCuaHs_(hs.ma), lops = hs.lops && hs.lops.length ? hs.lops : [hs.lop];
  return { ma: hs.ma, hoTen: hs.hoTen, lops: lops, tong: e.tong, cap: capTuExp_(e.tong).cap, homNay: hn, gio: gioNay_(),
    lich: quaLich_(lops, hocTapCuaHs_(hs.ma), hn, gioNay_().slice(11, 16)), moc: QUA_MOC };
}

/** Học sinh giáo viên phụ trách → { ten, tatCa, hs: { ma: { hoTen, lop } } } */
function quaGv_(token) {
  var a = gvAuth_(token), o = {};
  hsConHoc_().forEach(function (h) {
    var lops = h.lops && h.lops.length ? h.lops : [h.lop];
    var l = a.tatCa ? lops[0] : lops.filter(function (x) { return a.lop.some(function (y) { return lopBang_(x, y); }); })[0];
    if (l) o[h.ma] = { hoTen: h.hoTen, lop: l, lops: lops };
  });
  return { ten: a.ten, tatCa: !!a.tatCa, hs: o, gio: gioNay_(), moc: QUA_MOC };
}

/* Vé pass BTVN đã dùng → tab VePass (MaHS, Lop, Buoi, Luc) để ModNopVo không trừ điểm "chưa nộp tới buổi sau" của buổi đó. */
var QUA_VE_TAB = 'VePass', QUA_VE_HEAD = ['MaHS', 'Lop', 'Buoi', 'Luc'];
if (typeof HEADERS !== 'undefined') HEADERS[QUA_VE_TAB] = QUA_VE_HEAD;
function quaGhiVePass_(ma, lop, buoi, luc) {
  var ss = SpreadsheetApp.getActive(), sh = ss.getSheetByName(QUA_VE_TAB);
  if (!sh) { sh = ss.insertSheet(QUA_VE_TAB); sh.getRange(1, 1, 1, QUA_VE_HEAD.length).setValues([QUA_VE_HEAD]); }
  var co = sh.getLastRow() > 1 && sh.getRange(2, 1, sh.getLastRow() - 1, 3).getValues().some(function (r) { return String(r[0]) === ma && lopBang_(r[1], lop) && String(r[2]) === buoi; });
  if (!co) sh.getRange(Math.max(sh.getLastRow(), 1) + 1, 1, 1, 4).setNumberFormat('@').setValues([[ma, lop, buoi, luc]]);
  return true;
}
/** { 'ma|lớp gọn|ngày buổi': 1 } các buổi đã dùng vé */
function quaDocVePass_() {
  var sh = SpreadsheetApp.getActive().getSheetByName(QUA_VE_TAB), o = {};
  if (!sh || sh.getLastRow() < 2) return o;
  sh.getRange(2, 1, sh.getLastRow() - 1, 3).getValues().forEach(function (r) { if (r[0]) o[String(r[0]) + '|' + boDau_(r[1]).replace(/\s+/g, '') + '|' + String(r[2]).slice(0, 10)] = 1; });
  return o;
}

if (typeof module !== 'undefined') module.exports = Object.assign(module.exports || {}, { quaLich_: quaLich_, QUA_MOC: QUA_MOC });
