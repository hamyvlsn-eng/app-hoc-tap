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
  { cap: 9, ma: 'quato', ten: 'Quà to gửi về nhà', mo: 'Cô sẽ công bố sau.', hienVat: true, biMat: 1 }
];

/** Quà bí mật (cô chốt 30/12/2026): em còn cách mốc từ 2 cấp trở lên thì không xem được quà – chỉ thấy hộp khoá; lên tới cấp liền trước (vd cấp 8 với quà cấp 9) mới hé lộ. */
function quaMocCho_(cap) {
  return QUA_MOC.map(function (m) {
    if (!m.biMat || cap >= m.cap - 1) return m;
    return { cap: m.cap, ma: 'bimat', ten: 'Quà bí mật', mo: 'Lên cấp ' + (m.cap - 1) + ' để hé lộ món quà này nhé!', khoa: 1, hienVat: m.hienVat };
  });
}

function quaThu_(ngay) { return new Date(ngay + 'T00:00:00Z').getUTCDay(); }

/* Lịch học từng lớp (cô ghi 28/12/2026). thu: 0 = CN, 1 = T2 … 6 = T7. khoa: từ giờ này của ngày học thì không dùng vé pass ('00:00' = khoá cả ngày).
   khong: lớp chỉ vào luyện đề – không dùng vé, không có quà theo cấp (lớp 9, cô chốt 28/12). Em chỉ học các lớp này thì không có quà theo cấp. Lớp chưa có ở đây: đoán thứ từ ngày điểm danh Sheet lớp, khoá từ 12 giờ trưa. */
var QUA_GIO_KHOA = '12:00';
var QUA_LICH_LOP = [
  { lop: 'Lý Hoá Sinh 6ONL1', thu: 2, gio: '18:00', khoa: '12:00' },
  { lop: 'Lý Hoá Sinh 6ONL2', thu: 0, gio: '18:00', khoa: '12:00' },
  { lop: 'Lý 7ONL1', thu: 4, gio: '20:00', khoa: '12:00' },
  { lop: 'Lý 7ONL2', thu: 6, gio: '18:00', khoa: '12:00' },
  { lop: 'Lý 7ONL3', thu: 5, gio: '18:00', khoa: '12:00' },
  { lop: 'Hoá Sinh 7ONL1', thu: 1, gio: '20:00', khoa: '12:00' },
  { lop: 'Hoá Sinh 7ONL2', thu: 2, gio: '18:00', khoa: '12:00' },
  { lop: 'Hoá Sinh 7ONL3', thu: 0, gio: '14:00', khoa: '00:00' },
  { lop: 'Lý 8ONL1', thu: 2, gio: '20:00', khoa: '12:00' },
  { lop: 'Lý 8ONL2', thu: 0, gio: '18:00', khoa: '12:00' },
  { lop: 'Lý 8ONL3', thu: 6, gio: '14:00', khoa: '00:00' },
  { lop: 'Hoá Sinh 8ONL1', thu: 4, gio: '20:00', khoa: '12:00' },
  { lop: 'Hoá Sinh 8ONL2', thu: 1, gio: '20:00', khoa: '12:00' },
  { lop: 'Hoá Sinh 8ONL3', thu: 3, gio: '20:00', khoa: '12:00' },
  { lop: 'Lý 9ONL1', khong: true },
  { lop: 'Hoá Sinh 9ONL1', khong: true },
  { lop: 'Hoá Sinh 9ONL4', khong: true },
  { lop: 'Hoá Sinh 9ONL5', khong: true }
];
/* Khoá game một người (Biệt đội Mèo, Thủ thành) trong giờ học: GAME_KHOA_PHUT phút kể từ giờ vào lớp (cô My yêu cầu 2/1/2027) */
var GAME_KHOA_PHUT = 120;
/** Hàm thuần. lops: các lớp của em; homNay 'yyyy-MM-dd', gio 'HH:mm' giờ Việt Nam → { cau: '' nếu đang được chơi, sau: còn bao nhiêu giây thì tới giờ khoá hôm nay (-1: hôm nay không khoá nữa) } */
function gameKhoa_(lops, homNay, gio) {
  var phut = function (s) { return Number(s.slice(0, 2)) * 60 + Number(s.slice(3, 5)); };
  var chu = function (p) { p = p % 1440; return Math.floor(p / 60) + ' giờ' + (p % 60 ? ' ' + ('0' + p % 60).slice(-2) : ''); };
  var nay = phut(gio) * 60 + Number(gio.slice(6, 8) || 0), kq = { cau: '', sau: -1 };
  (lops || []).forEach(function (lop) {
    QUA_LICH_LOP.forEach(function (c) {
      if (c.khong || !c.gio || !lopBang_(c.lop, lop) || quaThu_(homNay) !== c.thu) return;
      var tu = phut(c.gio) * 60, den = tu + GAME_KHOA_PHUT * 60;
      if (nay >= tu && nay < den) kq.cau = 'Đang giờ học lớp ' + c.lop + ': luyện đề, thách đấu và game mở lại lúc ' + chu(den / 60) + '.';
      else if (nay < tu && (kq.sau < 0 || tu - nay < kq.sau)) kq.sau = tu - nay;
    });
  });
  return kq;
}
function gameKhoaNay_(lops) { return gameKhoa_(lops, homNay_(), gioNay_().slice(11, 19)); }
function chanGioHoc_(hs) {
  var k = gameKhoaNay_(hs.lops && hs.lops.length ? hs.lops : [hs.lop]);
  if (k.cau) throw new Error(k.cau);
}
function gameKhoaHs_(ma) {
  var lops = [];
  hsConHoc_().forEach(function (h) { if (h.ma === ma) lops = lops.concat(h.lops && h.lops.length ? h.lops : [h.lop]); });
  return gameKhoaNay_(lops);
}
function quaLuiNgay_(ngay, so) { var d = new Date(ngay + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() - so); return d.toISOString().slice(0, 10); }

/** Lịch học từng lớp của 1 em (mỗi lớp 1 buổi/tuần). Hàm thuần. gio 'HH:mm' (giờ Việt Nam).
 *  → [{lop, cuoi: buổi gần nhất TRƯỚC hôm nay, thu, khoa, homNayHoc: hôm nay là ngày học và đã tới giờ khoá, khong: lớp không dùng vé}] */
function quaLich_(lops, hocTap, homNay, gio) {
  return (lops || []).map(function (lop) {
    var cfg = QUA_LICH_LOP.filter(function (c) { return lopBang_(c.lop, lop); })[0];
    if (cfg && cfg.khong) return { lop: lop, cuoi: '', thu: -1, khoa: '', homNayHoc: false, khong: true };
    var thu = -1, cuoi = '', khoa = (cfg && cfg.khoa) || QUA_GIO_KHOA;
    if (cfg) {
      thu = cfg.thu;
      cuoi = quaLuiNgay_(homNay, ((quaThu_(homNay) - thu + 7) % 7) || 7);
    } else {
      (hocTap || []).forEach(function (h) {
        if (!lopBang_(h.lop, lop) || !/^\d{4}-\d{2}$/.test(String(h.thang))) return;
        ((h.chiTiet && h.chiTiet.dd) || []).forEach(function (x) {
          var d = Number(x && x.ngay);
          if (!(d >= 1 && d <= 31)) return;
          var ngay = h.thang + '-' + ('0' + d).slice(-2);
          if (ngay < homNay && ngay > cuoi) cuoi = ngay;
        });
      });
      if (!cuoi) return { lop: lop, cuoi: '', thu: -1, khoa: khoa, homNayHoc: false };
      thu = quaThu_(cuoi);
    }
    return { lop: lop, cuoi: cuoi, thu: thu, khoa: khoa, homNayHoc: quaThu_(homNay) === thu && String(gio || '') >= khoa };
  });
}
/** Em chỉ học lớp luyện đề (lớp 9) → không có quà theo cấp */
function quaKhongQua_(lops) { var l = (lops || []).filter(Boolean); return l.length > 0 && l.every(function (x) { return QUA_LICH_LOP.some(function (c) { return c.khong && lopBang_(c.lop, x); }); }); }
/** Câu báo khi vé bị khoá */
function quaCauKhoa_(l) { return 'Hôm nay em có buổi học: ' + (l.khoa && l.khoa !== '00:00' ? 'từ ' + Number(l.khoa.slice(0, 2)) + ' giờ' + (l.khoa.slice(3) !== '00' ? ' ' + l.khoa.slice(3) : '') + ' vé pass bị khoá' : 'vé pass bị khoá cả ngày') + ', ngày mai mở lại.'; }

function quaHs_(token) {
  var hs = auth_(token), hn = homNay_(), e = expCuaHs_(hs.ma), lops = hs.lops && hs.lops.length ? hs.lops : [hs.lop], cap = capTuExp_(e.tong).cap;
  return { ma: hs.ma, hoTen: hs.hoTen, lops: lops, tong: e.tong, cap: cap, homNay: hn, gio: gioNay_(),
    lich: quaLich_(lops, hocTapCuaHs_(hs.ma), hn, gioNay_().slice(11, 16)).map(function (l) { l.cauKhoa = quaCauKhoa_(l); return l; }), moc: quaMocCho_(cap),
    khongQua: quaKhongQua_(lops) };
}

/** Học sinh giáo viên phụ trách → { ten, tatCa, hs: { ma: { hoTen, lop } } } */
function quaGv_(token) {
  var a = gvAuth_(token), o = {};
  hsConHoc_().forEach(function (h) {
    var lops = h.lops && h.lops.length ? h.lops : [h.lop];
    var l = a.tatCa ? lops[0] : lops.filter(function (x) { return a.lop.some(function (y) { return lopBang_(x, y); }); })[0];
    if (l && !quaKhongQua_(lops)) o[h.ma] = { hoTen: h.hoTen, lop: l, lops: lops };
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

if (typeof module !== 'undefined') module.exports = Object.assign(module.exports || {}, { quaLich_: quaLich_, QUA_MOC: QUA_MOC, quaCauKhoa_: quaCauKhoa_, QUA_LICH_LOP: QUA_LICH_LOP, quaKhongQua_: quaKhongQua_, quaMocCho_: quaMocCho_, gameKhoa_: gameKhoa_ });
