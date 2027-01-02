/* App Học Tập – logic máy chủ (tự sinh từ ma-nguon/*.gs) */
/* ===== Code.gs ===== */
/**
 * App Học Tập – Vật Lý Siêu Nhẩm
 * Phần 1: database + đồng bộ (chỉ đọc) từ Google Sheet các lớp.
 * Gắn script này vào Sheet database trong thư mục APP HOC TAP.
 */
var APP_VER = '0.9.0';

var TAB = {
  LOP: 'Lop', HS: 'HocSinh', BIDANH: 'BiDanh', CHO: 'ChoGhep', HOCTAP: 'HocTap',
  CAU: 'NganHangCau', LUOT: 'LuotLuyen', EXP: 'Exp', NV: 'NhiemVu', HH: 'HuyHieu', CH: 'CauHinh', TQ: 'TongQuan'
};

var HEADERS = {
  Lop: ['TenLop', 'LinkHoacID', 'Bat', 'DongBoCuoi', 'GhiChu', 'NhomHS'],
  HocSinh: ['Ma', 'HoTen', 'Lop', 'NgayVaoLop', 'PinBam', 'TrangThai', 'TaoLuc', 'CacLop'],
  BiDanh: ['Lop', 'KhoaTen', 'NgayVao', 'Ma', 'Nguon', 'TaoLuc'],
  ChoGhep: ['Lop', 'HoTen', 'NgayVao', 'KhoaTen', 'CacThang', 'LyDo', 'GoiY', 'GanMa'],
  HocTap: ['Ma', 'Lop', 'Thang', 'HoTen', 'TomTat', 'ChiTiet', 'DongBoLuc'],
  NganHangCau: ['MaCau', 'Chuong', 'Dang', 'DoKho', 'Loai', 'De', 'LuaChon', 'DapAn', 'LoiGiai', 'Anh', 'Nguon', 'Bat', 'Lop', 'Mon', 'Bai'],
  LuotLuyen: ['MaLuot', 'Ma', 'ThoiGian', 'De', 'SoCau', 'SoDung', 'GiayLam', 'Exp', 'ChiTiet', 'RoiBai'],
  TaTu: ['MaHS', 'JSON', 'CapNhat'],
  ChuongMo: ['Lop', 'JSON', 'GiaoVien', 'CapNhat'],
  Exp: ['Ma', 'HoTen', 'Lop', 'ExpHocTap', 'ExpLuyen', 'TongExp', 'Cap', 'ExpThangNay', 'ChuoiNgay', 'NgayLuyenCuoi', 'CapNhat', 'ExpDiemLop', 'ExpDiemLopThang', 'ExpTaTu'],
  NhiemVu: ['MaNV', 'Ten', 'Loai', 'DieuKien', 'Exp', 'Bat'],
  HuyHieu: ['MaHH', 'Ten', 'MoTa', 'DieuKien', 'Bat'],
  CauHinh: ['Khoa', 'GiaTri', 'GhiChu'],
  TongQuan: ['Lop', 'Ma', 'HoTen', 'Thang', 'ChuyenCan%', 'Vang', 'BtvnTB%', 'VoThieu', 'KT15', 'KT50', 'ExpThangNay', 'TongExp', 'Cap', 'NgayLuyenCuoi', 'SoCanhBao', 'CanhBao']
};

var CAUHINH_MAC_DINH = [
  ['EXP_CO_MAT', 20, 'Mỗi buổi có mặt (x)'],
  ['EXP_MUON', 10, 'Mỗi buổi đi muộn (xm)'],
  ['EXP_CO_PHEP', 0, 'Vắng có phép (p)'],
  ['EXP_VANG', 0, 'Vắng không phép (v)'],
  ['EXP_BTVN_HE_SO', 0.3, 'Mỗi bài BTVN: EXP = % × hệ số (100% → 30)'],
  ['EXP_VO_DAY_DU', 10, 'Vở ghi Đầy đủ'],
  ['EXP_VO_SACH_DEP', 15, 'Vở sạch chữ đẹp'],
  ['EXP_VO_MUON', 3, 'Vở ghi nộp muộn'],
  ['EXP_VO_MUON_TU', '2026-12-26', 'Từ ngày này (yyyy-mm-dd): vở có chữ Muộn chỉ được EXP_VO_MUON, kể cả đầy đủ / sạch đẹp'],
  ['EXP_QUIZ_HE_SO', 2, 'Mỗi bài quiz: điểm × hệ số'],
  ['EXP_KT15_HE_SO', 5, 'KT 15 phút: điểm (lấy điểm cao hơn nếu kiểm tra lại) × hệ số'],
  ['EXP_KT50_HE_SO', 10, 'KT 50 phút: (điểm − mốc) × hệ số'],
  ['KT_DIEM_SAN', 7, 'Kiểm tra 15p / 50p: chỉ cộng EXP cho phần điểm trên mốc này (VD 9 điểm → 2 × hệ số)'],
  ['EXP_THUONG_CHUYEN_CAN', 50, 'Thưởng tháng: đi đủ mọi buổi (ít nhất 4 buổi), không vắng không phép'],
  ['EXP_THUONG_BTVN_DU', 50, 'Thưởng tháng: từ 2 bài trở lên, bài nào cũng ≥ 80%'],
  ['EXP_CAU_DUNG', 2, 'Mỗi câu luyện đề đúng'],
  ['EXP_LUYEN_TOI_DA_NGAY', 30, 'Tối đa EXP luyện đề mỗi ngày'],
  ['GIAY_TOI_THIEU_MOI_CAU', 5, 'Nộp nhanh hơn (số câu × số giây này) thì không nhận EXP'],
  ['GIAY_LUOT_CAU', 2, 'Câu trả lời trong ít hơn số giây này coi là lướt: không cộng EXP câu đó; quá nửa đề lướt thì 0 EXP'],
  ['CAP_HE_SO', 100, 'Lên cấp n cần tổng EXP = hệ số × n²'],
  ['NGUONG_TEN_GIONG', 0.85, 'Độ giống tên để đưa vào chờ xác nhận'],
  ['GIO_DONG_BO', 22, 'Giờ đồng bộ tự động mỗi ngày'],
  ['LINK_APP', '', 'Link app cho học sinh (in trên phiếu PIN)'],
  ['LUYEN_DO_KHO_TOI_DA', 2, 'Luyện đề chỉ lấy câu có độ khó ≤ số này (trống độ khó = dễ); 0 = lấy mọi câu'],
  ['ZOOM_DIEM_CO_TIN', 0, 'Chat: điểm cho em có ít nhất 1 lần trả lời hợp lệ'],
  ['ZOOM_DIEM_MOI_TIN', 1, 'Chat: điểm cho mỗi lần trả lời hợp lệ (đã lọc spam)'],
  ['ZOOM_DIEM_TOI_DA', 5, 'Chat: điểm tối đa mỗi em mỗi buổi'],
  ['DO_KHO_TU_DONG_TOI_THIEU', 10, 'Độ khó tự động: câu có ít nhất bấy nhiêu em đã làm thì app tự đặt độ khó theo tỉ lệ làm đúng ở lần đầu (0 = tắt)'],
  ['ZOOM_NOI_NHIEU_HE_SO', 2, 'Chat: em có số tin nhắn KHÔNG phải trả lời (nói chuyện + spam) (không tính thả cảm xúc) gấp bao nhiêu lần trung bình lớp thì gắn "không tập trung trong giờ" (0 = tắt)'],
  ['ZOOM_NOI_NHIEU_TOI_THIEU', 5, 'Chat: phải có ít nhất bấy nhiêu tin không phải trả lời mới bị gắn "không tập trung trong giờ"'],
  ['GV_XEM_MOI_DE', 'Hà My', 'Giáo viên được XEM mọi đề đã giao và kết quả, kể cả lớp mình không dạy (nhiều người cách nhau dấu phẩy; không cho thu hồi)'],
  ['TD_EXP_THANG', 25, 'Thách đấu: EXP cho người thắng (hoà: mỗi bạn một nửa)'],
  ['TD_EXP_BAN_MOI', 10, 'Thách đấu: trận đầu tiên giữa 2 bạn, cả 2 được thêm bấy nhiêu EXP'],
  ['TD_EXP_TUCHOI', 10, 'Thách đấu: EXP mặc định cho người thách khi bạn từ chối / không trả lời'],
  ['TD_HAN_NGAY', 3, 'Thách đấu: số ngày chờ bạn nhận lời, quá hạn tính như từ chối'],
  ['TD_TOI_DA_NGAY', 3, 'Thách đấu: mỗi em gửi tối đa bao nhiêu lời thách mỗi ngày'],
  ['TB_BAT', true, 'Thông báo đẩy: bật (TRUE) / tắt toàn bộ (FALSE)'],
  ['TB_GIO_NHAC', 20, 'Thông báo: giờ nhắc buổi tối (giữ chuỗi, đề sắp hết hạn, việc chưa làm của giáo viên)'],
  ['TB_YEN_TU', 22, 'Thông báo: giờ yên lặng từ (không gửi)'],
  ['TB_YEN_DEN', 6, 'Thông báo: giờ yên lặng đến'],
  ['TB_GIO_SANG', 7, 'Thông báo: tin phát sinh trong giờ yên lặng được gửi lúc giờ này'],
  ['ZOOM_NOI_NHIEU_DIEM', -1, 'Chat: điểm gợi ý cho em không tập trung trong giờ (thầy cô sửa / bỏ được trước khi cộng)'],
  ['CHAT_GIAY_GIUA_2_TIN', 5, 'Chat: 2 tin của 1 em cách nhau ít hơn số giây này thì tin sau bị loại (dồn dập)'],
  ['ZOOM_TEN_GV', '', 'Chat Zoom: tên Zoom của thầy/cô (phẩy ngăn), vd "Siêu Nhẩm Vật Lý". Tin của các tên này không tính điểm trả lời và được đọc lệnh +1/-1'],
  ['CHAT_TU_BO', '', 'Chat: từ đệm thêm, không tính là trả lời (phẩy ngăn). Đã có sẵn: ok, dạ, vâng, chào thầy/cô, haha…'],
  ['TUDONG_TU_NGAY', '', 'Điểm lớp tự động: chỉ tính sự kiện từ ngày này (yyyy-mm-dd); trống = lần chạy đầu tự điền hôm nay'],
  ['TUDONG_GIO_TU', 7, 'Cập nhật mỗi giờ: từ giờ này'],
  ['TUDONG_GIO_DEN', 22, 'Cập nhật mỗi giờ: đến giờ này'],
  ['TUDONG_LUYEN_TOI_DA_NGAY', 2, 'Điểm lớp "Luyện đề tốt": tối đa số lượt mỗi ngày'],
  ['TU_DANH_DAU_NGHI', 'TRUE', 'Mỗi lần đồng bộ: em không còn tên trong tháng mới nhất của mọi lớp, bị bỏ số thứ tự ở cột đầu, hoặc ghi "nghỉ" ở cột Ngày vào lớp → tự đánh dấu Nghỉ; có lại → tự học lại'],
  ['EXP_MOI_DIEM_LOP', 5, 'Mỗi 1 điểm lớp (thầy cô cộng/trừ, Zoom) đổi ra bao nhiêu EXP; 0 = không đổi'],
  ['KE_HOACH_DAY_HOC', '', 'Link Google Sheet kế hoạch dạy học (lộ trình từng lớp): app gợi ý chương lớp đã học tới hôm nay'],
  ['TATU_BAT', 'TRUE', 'Tà tu – Nhập ma cho học sinh: TRUE bật, FALSE tắt'],
  ['TATU_CAP_VAO', 3, 'Tà tu: cấp tối thiểu để nhập ma (hoặc đủ chuỗi ở dòng dưới)'],
  ['TATU_CHUOI_VAO', 7, 'Tà tu: chuỗi ngày luyện tối thiểu để nhập ma'],
  ['TATU_DE_MOI_MON', 2, 'Tà tu: mỗi tuần cần bao nhiêu đề đạt mỗi môn Lý / Hoá / Sinh (luyện xoay vòng)'],
  ['TATU_PT', 50, 'Tà tu: lượt luyện đạt từ bao nhiêu % thì được tính'],
  ['TATU_PT_KIEP', 80, 'Tà tu: ngày thiên kiếp phải luyện đạt bao nhiêu %'],
  ['TATU_PHAT', 200, 'Tà tu: tẩu hoả trừ bao nhiêu EXP (không tụt quá 1 cấp)'],
  ['TATU_KIEP_PHAT', 100, 'Tà tu: trượt thiên kiếp trừ bao nhiêu EXP'],
  ['TATU_CHO', 7, 'Tà tu: tẩu hoả xong chờ bao nhiêu ngày mới nhập ma lại'],
  ['DIEM_LOP_TU_DONG', 'TRUE', 'TRUE = tự cộng điểm lớp từ Sheet lớp (có mặt, vở, BTVN…); FALSE = tắt: không tự sinh, không hiện, điểm lớp chỉ gồm điểm thầy cô cộng tay và Zoom'],
  ['EXP_DIEM_LOP_TU', '', 'Chỉ đổi điểm lớp ra EXP từ thời điểm này (vd 2026-12-08 08:55); để trống = không giới hạn'],
  ['EXP_CA_DIEM_TU_DONG', 'FALSE', 'TRUE = đổi cả điểm lớp tự động (từ Sheet lớp) ra EXP; FALSE = không (tránh tính 2 lần vì Sheet lớp đã cho EXP học tập)'],
  ['DONG_BO_TU_THANG', '', 'Chỉ lấy dữ liệu Sheet lớp từ tháng này trở đi (VD 12/2026); để trống = lấy mọi tháng'],
  ['LOP_KHONG_TU_NGHI', '9A, 9B, 8A, 8B', 'Lớp không tự đánh dấu nghỉ (VD lớp offline), cách nhau dấu phẩy; khớp theo đuôi tên lớp'],
  ['LOP_BO_BTVN_VO', '', 'Lớp không lấy BTVN và vở ghi từ Sheet lớp (không hiện, không tính EXP), cách nhau dấu phẩy; khớp theo đuôi tên lớp (VD 9ONL1, 9A)'],
  ['NOP_VO_LOP', '', 'Lớp bật nộp vở ghi / BTVN bằng ảnh chụp trong app, cách nhau dấu phẩy, khớp đuôi tên lớp; * = mọi lớp'],
  ['NOP_VO_NGUONG_VO', 70, 'AI chấm vở ghi đạt khi chép được từ … % nội dung bảng'],
  ['NOP_VO_NGUONG_BTVN', 80, 'AI chấm BTVN đạt khi làm được từ … % số câu'],
  ['NOP_VO_SO_NGAY', 10, 'Học sinh thấy các buổi nộp ảnh trong … ngày gần nhất'],
  ['NOP_VO_SO_ANH', 6, 'Mỗi bài nộp tối đa … ảnh'],
  ['NOP_VO_GIO_CU', 48, 'Ảnh vở chụp trước quá … giờ (theo thông tin trong ảnh) thì không tự chấm đạt, chờ cô xem'],
  ['NOP_VO_MO_HINH', 'gemini-flash-lite-latest', 'Mô hình Gemini đọc ảnh (cần secret GEMINI_API_KEY; hết lượt thì chờ cô duyệt tay)']
];

/* ================= Menu & cài đặt ================= */

function caiDat() {
  var ss = SpreadsheetApp.getActive();
  Object.keys(HEADERS).forEach(function (name) {
    var sh = ss.getSheetByName(name) || ss.insertSheet(name);
    var h = HEADERS[name];
    if (sh.getLastRow() === 0) {
      sh.getRange(1, 1, 1, h.length).setValues([h]).setFontWeight('bold');
      sh.setFrozenRows(1);
      sh.getRange(1, 1, sh.getMaxRows(), h.length).setNumberFormat('@');
    } else damBaoTieuDe_(sh, h);
  });
  var ch = ss.getSheetByName(TAB.CH);
  var coSan = {};
  if (ch.getLastRow() > 1) ch.getRange(2, 1, ch.getLastRow() - 1, 1).getValues().forEach(function (r) { coSan[r[0]] = 1; });
  var thieu = CAUHINH_MAC_DINH.filter(function (r) { return !coSan[r[0]]; });
  if (thieu.length) ch.getRange(ch.getLastRow() + 1, 1, thieu.length, 3).setValues(thieu);
  var lop = ss.getSheetByName(TAB.LOP);
  lop.getRange('C2:C').setNumberFormat('General');
  try { lop.getRange('C2:C200').insertCheckboxes(); } catch (e) { }
  var def = ss.getSheetByName('Sheet1') || ss.getSheetByName('Trang tính1');
  if (def && def.getLastRow() === 0 && ss.getSheets().length > 1) ss.deleteSheet(def);
  thongBao_('Đã cài đặt các tab. Điền tab Lop (TenLop, LinkHoacID, Bat = TRUE) rồi chọn "Đồng bộ ngay".');
}

/** Tab đã có từ bản cũ: thêm tiêu đề các cột mới ở cuối (không đụng dữ liệu). */
function damBaoTieuDe_(sh, h) {
  var cu = sh.getRange(1, 1, 1, h.length).getValues()[0];
  for (var i = 0; i < h.length; i++) if (String(cu[i] || '') === '') sh.getRange(1, i + 1).setValues([[h[i]]]);
}

function batDongBoTuDong() {
  ScriptApp.getProjectTriggers().forEach(function (t) {
    var h = t.getHandlerFunction();
    if (h === 'dongBoTuDong_' || h === 'capNhatMoiGio_') ScriptApp.deleteTrigger(t);
  });
  var ch = docCauHinh_();
  ScriptApp.newTrigger('capNhatMoiGio_').timeBased().everyHours(1).create();
  thongBao_('Đã bật: đồng bộ + cộng điểm lớp tự động mỗi giờ từ ' + soCH_(ch, 'TUDONG_GIO_TU') + 'h đến ' + soCH_(ch, 'TUDONG_GIO_DEN') +
    'h, và lúc ' + (Number(ch.GIO_DONG_BO) || 22) + 'h.');
}

function dongBoTuDong_() { dongBo_(); }

function dongBoNgay() {
  var kq = dongBo_();
  thongBao_(kq.tomTat);
}

function thongBao_(s) {
  try { SpreadsheetApp.getActive().toast(s, 'App Học Tập', 8); } catch (e) { Logger.log(s); }
}

/* ================= Hàm thuần: chuẩn hoá ================= */

/* boDau_ dùng chung: định nghĩa ở Api.gs (một bản duy nhất). */
/** Chuẩn hoá tiêu đề: bỏ dấu, viết hoa, gộp khoảng trắng. */
function chuanTieuDe_(s) {
  return boDau_(s).toUpperCase().replace(/\s+/g, ' ').trim();
}

/** Chuẩn hoá chữ thường: NFC, gộp khoảng trắng. */
function chuanChu_(s) {
  return String(s == null ? '' : s).normalize('NFC').replace(/\s+/g, ' ').trim();
}

/** Khoá tên dùng để ghép: họ + tên, chữ thường, giữ dấu. */
function khoaTen_(ho, ten) {
  return dauKieuMoi_(chuanChu_(chuanChu_(ho) + ' ' + chuanChu_(ten)).toLowerCase());
}

/** Bỏ dấu kiểu cũ / mới về một kiểu để so tên: "Thuỷ" = "Thủy", "Hoà" = "Hòa". */
function dauKieuMoi_(s) {
  return String(s).normalize('NFD').replace(/([oOuU])([aAeEyY])([\u0300\u0301\u0303\u0309\u0323])/g, '$1$3$2').normalize('NFC');
}

function soHoacNull_(v) {
  var s = String(v == null ? '' : v).trim().replace(',', '.').replace('%', '');
  if (s === '' || !/^-?\d+(\.\d+)?$/.test(s)) return null;
  return Number(s);
}

/**
 * Ô điểm gõ "9.1" bị Google hiểu là ngày 9/1, đọc ra số thứ tự ngày (vd 46031). Ngày = phần nguyên, tháng = phần lẻ.
 * Tháng 1–9 có thể là ",m" hoặc ",0m": lấy ",0m" khi nhận xét ghi đúng như vậy. Không ra điểm 0–10 thì giữ nguyên.
 */
function diemTuNgay_(raw, nx) {
  if (!/^4[5-8]\d{3}$/.test(raw)) return raw;
  var t = new Date(Date.UTC(1899, 11, 30) + Number(raw) * 86400000), d = t.getUTCDate(), m = t.getUTCMonth() + 1;
  var coLe0 = m < 10 && new RegExp('(^|[^0-9.,])' + d + '[.,]0' + m + '(?![0-9])').test(String(nx || ''));
  var x = d + m / (m < 10 && !coLe0 ? 10 : 100);
  return x <= 10 ? String(x) : raw;
}

/** "T11_2026" -> "2026-11"; tab khác -> null. */
function thangTuTenTab_(name) {
  var m = /^T(\d{1,2})_(\d{4})$/i.exec(String(name).trim());
  if (!m) return null;
  var t = Number(m[1]);
  if (t < 1 || t > 12) return null;
  return m[2] + '-' + (t < 10 ? '0' : '') + t;
}

/** Độ giống 0..1 theo khoảng cách Levenshtein. */
function doGiong_(a, b) {
  if (a === b) return 1;
  var n = a.length, m = b.length;
  if (!n || !m) return 0;
  var prev = [], cur = [], i, j;
  for (j = 0; j <= m; j++) prev[j] = j;
  for (i = 1; i <= n; i++) {
    cur = [i];
    for (j = 1; j <= m; j++) {
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
    prev = cur;
  }
  return 1 - prev[m] / Math.max(n, m);
}

/**
 * Hai tên có thể là một người: giống >= ngưỡng, hoặc tên ngắn (>=2 chữ) nằm trọn ở
 * đầu/cuối tên dài (thiếu họ, thêm họ, gõ thừa chữ, thêm số "02").
 */
function tenCoTheTrung_(a, b, nguong) {
  if (doGiong_(a, b) >= nguong) return true;
  var ngan = a.length <= b.length ? a : b, dai = a.length <= b.length ? b : a;
  if (ngan.split(' ').length < 2) return false;
  return dai.slice(-(ngan.length + 1)) === ' ' + ngan || dai.slice(0, ngan.length + 1) === ngan + ' ';
}

/* ================= Hàm thuần: đọc 1 tab tháng ================= */

/**
 * Đọc 1 tab tháng (mảng 2 chiều giá trị hiển thị) thành danh sách học sinh.
 * Tìm cột theo tên tiêu đề nên vị trí cột lệch giữa các tháng vẫn đọc đúng.
 */
function docTabThang_(values, thang) {
  var hRow = -1, i, c;
  for (i = 0; i < Math.min(values.length, 10); i++) {
    var r = values[i].map(chuanTieuDe_);
    if (r.indexOf('TEN') >= 0 && r.indexOf('HO') >= 0) { hRow = i; break; }
  }
  if (hRow < 1) return { loi: 'Không thấy dòng tiêu đề Họ/Tên', hocSinh: [] };
  var g = values[hRow - 1], h = values[hRow], s = values[hRow + 1] || [];
  var nCol = h.length;
  var cot = { ho: -1, ten: -1, ngayVao: -1, ma: -1 };
  for (c = 0; c < nCol; c++) {
    var t = chuanTieuDe_(h[c]);
    if (t === 'HO') cot.ho = c;
    else if (t === 'TEN') cot.ten = c;
    else if (t.indexOf('NGAY VAO') === 0) cot.ngayVao = c;
    else if (t === 'MA HS') cot.ma = c;
  }
  // Bản đồ cột theo nhóm
  var map = [], nhom = '', bai = 0;
  for (c = 0; c < nCol; c++) {
    var gt = chuanTieuDe_(g[c]);
    if (gt) {
      if (gt.indexOf('DIEM DANH') >= 0) nhom = 'dd';
      else if (gt.indexOf('BAI TAP') >= 0) nhom = 'btvn';
      else if (gt.indexOf('VO GHI') >= 0) nhom = 'vo';
      else if (gt.indexOf('THAI DO') >= 0) nhom = 'td';
      else if (gt.indexOf('QUIZ') >= 0 || gt.indexOf('QIUIZ') >= 0) nhom = 'quiz';
      else if (gt.indexOf('15P') >= 0) nhom = 'kt15';
      else if (gt.indexOf('50P') >= 0) nhom = 'kt50';
      else nhom = '';
      bai = 0;
    }
    if (!nhom) continue;
    var ht = chuanTieuDe_(h[c]), st = chuanTieuDe_(s[c]);
    var so = /^\d+$/.test(ht) ? Number(ht) : 0;
    var e = null;
    if (nhom === 'dd' || nhom === 'vo' || nhom === 'td') {
      if (so) e = { k: 'buoi', n: so, ngay: String(s[c] || '').trim() };
      else if (ht.indexOf('NOP MUON') === 0) e = { k: 'nopMuon' };
      else if (ht.indexOf('TONG KET') === 0) e = { k: 'tongKet' };
    } else if (nhom === 'btvn') {
      if (so) { bai = so; e = { k: 'pt', n: so, han: /^\d+$/.test(st) ? String(s[c]).trim() : '' }; }
      else if (st === 'NX' && bai) e = { k: 'nx', n: bai };
      else if (ht.indexOf('NOP MUON') === 0) e = { k: 'nopMuon' };
      else if (ht.indexOf('TI LE') === 0) e = { k: 'tiLe' };
    } else if (nhom === 'quiz') {
      if (so) e = { k: 'diem', n: so };
    } else if (nhom === 'kt15' || nhom === 'kt50') {
      var mNx = /^NX (\d+)$/.exec(ht);
      if (so) { bai = so; e = { k: 'diem', n: so }; }
      else if (mNx) e = { k: 'nx', n: Number(mNx[1]) };
      else if (ht.indexOf('KTRA LAI') === 0 && bai) e = { k: 'lai', n: bai };
      else if (ht === 'NX LAI' && bai) e = { k: 'nxLai', n: bai };
    }
    if (e) { e.nhom = nhom; e.c = c; map.push(e); }
  }

  var ds = [];
  for (i = hRow + 2; i < values.length; i++) {
    var row = values[i];
    var ten = chuanChu_(row[cot.ten]);
    if (!ten) continue;
    var hs = {
      dong: i + 1, thang: thang,
      maCu: cot.ma >= 0 ? chuanChu_(row[cot.ma]) : '', coCotMa: cot.ma >= 0,
      ho: chuanChu_(row[cot.ho]), ten: ten,
      ngayVao: cot.ngayVao >= 0 ? chuanChu_(row[cot.ngayVao]) : '',
      dd: [], vo: [], td: [], btvn: {}, quiz: [], kt15: {}, kt50: {},
      btvnTiLe: null, btvnNopMuon: '', voNopMuon: '', tdTongKet: ''
    };
    map.forEach(function (e) {
      var raw = chuanChu_(row[e.c]);
      if (e.nhom === 'dd' || e.nhom === 'vo' || e.nhom === 'td') {
        if (e.k === 'buoi') { if (raw) hs[e.nhom].push({ n: e.n, ngay: e.ngay, v: raw }); }
        else if (e.k === 'nopMuon') hs[e.nhom === 'vo' ? 'voNopMuon' : 'btvnNopMuon'] = raw;
        else if (e.k === 'tongKet') hs.tdTongKet = raw;
      } else if (e.nhom === 'btvn') {
        if (e.k === 'pt' || e.k === 'nx') {
          var b = hs.btvn[e.n] || (hs.btvn[e.n] = { n: e.n });
          if (e.k === 'pt') { b.pt = soHoacNull_(raw); b.ptRaw = raw; if (e.han) b.han = e.han; }
          else b.nx = raw;
        } else if (e.k === 'nopMuon') hs.btvnNopMuon = raw;
        else if (e.k === 'tiLe') hs.btvnTiLe = soHoacNull_(raw);
      } else if (e.nhom === 'quiz') {
        if (raw) hs.quiz.push({ n: e.n, d: soHoacNull_(raw), raw: raw });
      } else {
        var k = hs[e.nhom][e.n] || (hs[e.nhom][e.n] = { n: e.n });
        if (e.k === 'diem') { k.d = soHoacNull_(raw); k.raw = raw; }
        else if (e.k === 'nx') k.nx = raw;
        else if (e.k === 'lai') { k.lai = soHoacNull_(raw); k.laiRaw = raw; }
        else if (e.k === 'nxLai') k.nxLai = raw;
      }
    });
    /* Điểm bị Google đổi thành ngày: đổi ngược lại, dùng nhận xét để phân biệt 7,8 và 7,08 */
    hs.quiz.forEach(function (q) { q.raw = diemTuNgay_(q.raw, ''); q.d = soHoacNull_(q.raw); });
    ['kt15', 'kt50'].forEach(function (f) {
      Object.keys(hs[f]).forEach(function (n) {
        var k = hs[f][n];
        if (k.raw) { k.raw = diemTuNgay_(k.raw, k.nx); k.d = soHoacNull_(k.raw); }
        if (k.laiRaw) { k.laiRaw = diemTuNgay_(k.laiRaw, k.nxLai || k.nx); k.lai = soHoacNull_(k.laiRaw); }
      });
    });
    ['btvn', 'kt15', 'kt50'].forEach(function (f) {
      hs[f] = Object.keys(hs[f]).map(function (n) { return hs[f][n]; })
        .filter(function (x) { return (x.ptRaw || x.raw || x.nx || x.laiRaw || x.nxLai); });
    });
    ds.push(hs);
  }
  return { hocSinh: ds, soCot: map.length };
}

/** Tóm tắt số liệu 1 học sinh trong 1 tháng (dùng cho app và EXP). */
function tomTatThang_(hs) {
  var dem = { x: 0, xm: 0, v: 0, p: 0, khac: 0 };
  hs.dd.forEach(function (d) {
    var v = d.v.toLowerCase();
    if (dem.hasOwnProperty(v)) dem[v]++; else dem.khac++;
  });
  var voDem = { dayDu: 0, sachDep: 0, muon: 0, thieu: 0, chuaNop: 0 };
  hs.vo.forEach(function (d) {
    var v = chuanTieuDe_(d.v);
    if (v.indexOf('SACH') >= 0) voDem.sachDep++;
    if (v.indexOf('DAY DU') >= 0 || v.indexOf('DU') === 0) voDem.dayDu++;
    if (v.indexOf('MUON') >= 0) voDem.muon++;
    if (v.indexOf('THIEU') >= 0) voDem.thieu++;
    if (v.indexOf('CHUA NOP') >= 0) voDem.chuaNop++;
  });
  function tb(arr) {
    var a = arr.filter(function (x) { return typeof x === 'number'; });
    return a.length ? Math.round(a.reduce(function (s, x) { return s + x; }, 0) / a.length * 100) / 100 : null;
  }
  function diemCuoi(k) { return typeof k.lai === 'number' ? Math.max(k.lai, k.d || 0) : k.d; }
  return {
    soBuoi: hs.dd.length, coMat: dem.x, muon: dem.xm, vang: dem.v, coPhep: dem.p,
    btvnTB: tb(hs.btvn.map(function (b) { return b.pt; })), btvnSoBai: hs.btvn.length, btvnTiLe: hs.btvnTiLe,
    vo: voDem, voSoBuoi: hs.vo.length,
    quizTB: tb(hs.quiz.map(function (q) { return q.d; })),
    kt15TB: tb(hs.kt15.map(diemCuoi)), kt50TB: tb(hs.kt50.map(diemCuoi)),
    tdTongKet: hs.tdTongKet
  };
}

/* ================= Hàm thuần: EXP và cấp ================= */

function soCH_(cfg, k) {
  var v = Number(cfg[k]);
  if (isNaN(v)) { for (var i = 0; i < CAUHINH_MAC_DINH.length; i++) if (CAUHINH_MAC_DINH[i][0] === k) return CAUHINH_MAC_DINH[i][1]; return 0; }
  return v;
}

/** Bỏ BTVN và vở ghi của một học sinh (lớp trong CauHinh LOP_BO_BTVN_VO). Hàm thuần, trả bản sao. */
function boBtvnVo_(hs) {
  var o = {}; Object.keys(hs).forEach(function (k) { o[k] = hs[k]; });
  o.vo = []; o.btvn = []; o.btvnTiLe = null; o.btvnNopMuon = ''; o.voNopMuon = '';
  return o;
}

/** Bỏ các ô điểm danh / vở / BTVN ghi ngày sau hôm nay (Sheet điền trước). Hàm thuần, trả bản sao. */
function boNgayToi_(hs, thang, homNay) {
  if (!hs || !homNay || typeof tdNgayBuoi_ !== 'function') return hs;
  var toi = function (s) { var n = tdNgayBuoi_(thang, s); return !!n && n > homNay; };
  var o = {}; Object.keys(hs).forEach(function (k) { o[k] = hs[k]; });
  o.dd = (hs.dd || []).filter(function (d) { return !toi(d.ngay); });
  o.vo = (hs.vo || []).filter(function (d) { return !toi(d.ngay); });
  o.btvn = (hs.btvn || []).filter(function (b) { return !toi(b.han); });
  return o;
}

/** EXP học tập của 1 học sinh trong 1 tháng (từ dữ liệu docTabThang_). Kết quả là số nguyên. */
function tinhExpThang_(hs, cfg) {
  var e = { dd: 0, btvn: 0, vo: 0, quiz: 0, kt15: 0, kt50: 0, thuong: 0 };
  var vang = 0;
  hs.dd.forEach(function (d) {
    var v = d.v.toLowerCase();
    if (v === 'x') e.dd += soCH_(cfg, 'EXP_CO_MAT');
    else if (v === 'xm') e.dd += soCH_(cfg, 'EXP_MUON');
    else if (v === 'p') e.dd += soCH_(cfg, 'EXP_CO_PHEP');
    else if (v === 'v') { e.dd += soCH_(cfg, 'EXP_VANG'); vang++; }
  });
  hs.btvn.forEach(function (b) { if (typeof b.pt === 'number') e.btvn += Math.max(0, Math.min(100, b.pt)) * soCH_(cfg, 'EXP_BTVN_HE_SO'); });
  var mocMuon = String(cfg.EXP_VO_MUON_TU || '').trim();
  hs.vo.forEach(function (d) {
    var v = chuanTieuDe_(d.v);
    /* từ mốc EXP_VO_MUON_TU: có chữ "Muộn" thì chỉ được mức muộn, kể cả đầy đủ / sạch đẹp (trước mốc giữ cách tính cũ) */
    var ngay = mocMuon && hs.thang && typeof tdNgayBuoi_ === 'function' ? tdNgayBuoi_(hs.thang, d.ngay) : '';
    if (mocMuon && v.indexOf('MUON') >= 0 && ngay && ngay >= mocMuon) { e.vo += soCH_(cfg, 'EXP_VO_MUON'); return; }
    if (v.indexOf('SACH') >= 0) e.vo += soCH_(cfg, 'EXP_VO_SACH_DEP');
    else if (v.indexOf('DAY DU') >= 0) e.vo += soCH_(cfg, 'EXP_VO_DAY_DU');
    else if (v.indexOf('MUON') >= 0) e.vo += soCH_(cfg, 'EXP_VO_MUON');
  });
  hs.quiz.forEach(function (q) { if (typeof q.d === 'number') e.quiz += Math.min(10, q.d) * soCH_(cfg, 'EXP_QUIZ_HE_SO'); });
  var san = cfg.KT_DIEM_SAN === '' || cfg.KT_DIEM_SAN == null || isNaN(Number(cfg.KT_DIEM_SAN)) ? 7 : Number(cfg.KT_DIEM_SAN);
  function kt(arr, k) {
    var s = 0;
    arr.forEach(function (x) {
      var d = typeof x.lai === 'number' ? Math.max(x.lai, x.d || 0) : x.d;
      if (typeof d === 'number') s += Math.max(0, Math.min(10, d) - san) * soCH_(cfg, k);   /* chỉ phần điểm trên mốc (mặc định 7) */
    });
    return s;
  }
  e.kt15 = kt(hs.kt15, 'EXP_KT15_HE_SO');
  e.kt50 = kt(hs.kt50, 'EXP_KT50_HE_SO');
  if (hs.dd.length >= 4 && vang === 0) e.thuong += soCH_(cfg, 'EXP_THUONG_CHUYEN_CAN');
  var bt = hs.btvn.filter(function (b) { return typeof b.pt === 'number'; });
  if (bt.length >= 2 && bt.every(function (b) { return b.pt >= 80; })) e.thuong += soCH_(cfg, 'EXP_THUONG_BTVN_DU');
  var tong = 0;
  Object.keys(e).forEach(function (k) { e[k] = Math.round(e[k]); tong += e[k]; });
  e.tong = tong;
  return e;
}

/** Cấp từ tổng EXP: cấp n cần heSo × n². Trả cấp, EXP mốc cấp này và cấp sau. */
function capTuExp_(exp, heSo) {
  heSo = heSo || 100;
  var cap = Math.floor(Math.sqrt(Math.max(0, exp) / heSo));
  return { cap: cap, moc: heSo * cap * cap, mocSau: heSo * (cap + 1) * (cap + 1) };
}

/** Chuỗi ngày luyện liên tiếp tính đến hôm nay (hoặc hôm qua nếu hôm nay chưa luyện). */
/** Lượt luyện được tính chuỗi ngày: mọi lượt (kể cả 0 câu đúng), trừ lượt bị app tự nộp vì rời bài quá số lần. */
function luotHopLe_(soDung, roiBai) {
  if (roiBai) { try { var o = typeof roiBai === 'string' ? JSON.parse(roiBai) : roiBai; if (o && o.tuNop) return false; } catch (e) { } }
  return true;
}

function chuoiNgay_(ngays, homNay) {
  var co = {};
  ngays.forEach(function (d) { co[d] = 1; });
  function lui(d) { var t = new Date(d + 'T00:00:00Z'); t.setUTCDate(t.getUTCDate() - 1); return t.toISOString().slice(0, 10); }
  var d = co[homNay] ? homNay : lui(homNay), n = 0;
  while (co[d]) { n++; d = lui(d); }
  return n;
}

/**
 * Bảng Exp: EXP học tập (cộng từ HocTap, tính lại mỗi lần đồng bộ nên không cộng trùng)
 * + EXP luyện đề (cộng từ LuotLuyen). hocTap: dòng HocTap; luot: dòng LuotLuyen.
 */
function tongHopExp_(hocTap, luot, homNay, heSoCap, gio, diemLop, taTu, thuongTT) {
  var m = {}, order = [], thangNay = homNay.slice(0, 7);
  function lay(ma) { if (!m[ma]) { m[ma] = { hoTen: '', lop: '', thangLop: '', hocTap: 0, luyen: 0, thangNay: 0, ngays: [], cuoi: '', dl: 0, dlThang: 0 }; order.push(ma); } return m[ma]; }
  hocTap.forEach(function (r) {
    var o = lay(r[0]), exp = (JSON.parse(r[4]).exp || {}).tong || 0;
    o.hocTap += exp;
    if (r[2] >= o.thangLop) { o.thangLop = r[2]; o.lop = r[1]; o.hoTen = r[3]; }
    if (r[2] === thangNay) o.thangNay += exp;
  });
  luot.forEach(function (r) {
    if (!r[1]) return;
    var o = lay(String(r[1])), ngay = String(r[2]).slice(0, 10), exp = Number(r[7]) || 0;
    o.luyen += exp;
    if (ngay.slice(0, 7) === thangNay) o.thangNay += exp;
    if (luotHopLe_(r[5], r[9])) { o.ngays.push(ngay); if (ngay > o.cuoi) o.cuoi = ngay; }
  });
  /* v0.9.2: điểm lớp đổi ra EXP – diemLop: { ma: { exp, thang, hoTen, lop } } (đã nhân hệ số) */
  Object.keys(diemLop || {}).forEach(function (ma) {
    var d = diemLop[ma], o = lay(ma);
    o.dl = d.exp || 0; o.dlThang = d.thang || 0;
    if (!o.hoTen) { o.hoTen = d.hoTen || ''; o.lop = d.lop || ''; }
  });
  /* v0.10: EXP tà tu (thưởng x2, thiên kiếp, tẩu hoả) – taTu: { ma: exp } */
  Object.keys(taTu || {}).forEach(function (ma) { lay(ma).tt = Number(taTu[ma]) || 0; });
  /* thưởng thử thách tháng của lớp (chỉ em có góp câu đúng) – thuongTT: { ma: { exp, thang } }, tính vào EXP luyện đề */
  Object.keys(thuongTT || {}).forEach(function (ma) { var o = lay(ma), t = thuongTT[ma]; o.luyen += Number(t.exp) || 0; o.thangNay += Number(t.thang) || 0; });
  return order.map(function (ma) {
    var o = m[ma], tt = o.tt || 0, tong = Math.max(0, o.hocTap + o.luyen + o.dl + tt);
    return [ma, o.hoTen, o.lop, o.hocTap, o.luyen, tong, capTuExp_(tong, heSoCap).cap, o.thangNay + o.dlThang, chuoiNgay_(o.ngays, homNay), o.cuoi, gio, o.dl, o.dlThang, tt];
  });
}

/**
 * EXP từ điểm lớp (hàm thuần). dong: [{ ma, diem, thoiGian }] (đã bỏ dòng xoá); heSo: EXP mỗi điểm;
 * tuThang: chỉ tính từ tháng này ('yyyy-MM' hoặc ''). → { ma: { exp, thang } }
 */
function expTuDiemLop_(dong, heSo, homNay, tuThang, caTuDong, tuLuc) {
  var out = {}, thangNay = String(homNay).slice(0, 7);
  heSo = Number(heSo) || 0;
  if (!heSo) return out;
  dong.forEach(function (r) {
    var t = String(r.thoiGian || '').slice(0, 7);
    if (!r.ma || (tuThang && t < tuThang)) return;
    if (!caTuDong && String(r.nguon || '') === 'tudong' && !/^TD_NV_/.test(String(r.maLoai || ''))) return;   /* điểm nộp vở (+2/−2) đổi EXP như điểm cô cộng */
    if (tuLuc && String(r.thoiGian || '') < tuLuc) return;
    var o = out[r.ma] = out[r.ma] || { exp: 0, thang: 0 }, e = (Number(r.diem) || 0) * heSo;
    o.exp += e;
    if (t === thangNay) o.thang += e;
  });
  return out;
}

/** EXP từ điểm lớp cho mọi em (đọc tab DiemLop). */
function expDiemLopTatCa_(cfg, homNay) {
  if (typeof ddDongDiem_ !== 'function' || !SpreadsheetApp.getActive().getSheetByName('DiemLop')) return {};
  return expTuDiemLop_(ddDongDiem_(), soCH_(cfg, 'EXP_MOI_DIEM_LOP'), homNay, thangTuCauHinh_(cfg.DONG_BO_TU_THANG),
    /^(true|có|co|1)$/i.test(String(cfg.EXP_CA_DIEM_TU_DONG || '').trim()), mocGioExp_(cfg.EXP_DIEM_LOP_TU));
}

/** '2026-12-08 08:55', '08/12/2026 8:55', '2026-12-08' hoặc ô ngày → 'yyyy-MM-dd HH:mm:ss' ('' nếu trống/sai). */
function mocGioExp_(v) {
  if (v instanceof Date) return Utilities.formatDate(v, 'Asia/Ho_Chi_Minh', 'yyyy-MM-dd HH:mm:ss');
  var s = String(v || '').trim(), m, p2 = function (x) { return ('0' + x).slice(-2); };
  if ((m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})(?:[ T](\d{1,2}):(\d{2}))?/))) return m[1] + '-' + p2(m[2]) + '-' + p2(m[3]) + ' ' + p2(m[4] || 0) + ':' + (m[5] || '00') + ':00';
  if ((m = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})(?:\s+(\d{1,2}):(\d{2}))?/))) return m[3] + '-' + p2(m[2]) + '-' + p2(m[1]) + ' ' + p2(m[4] || 0) + ':' + (m[5] || '00') + ':00';
  return '';
}

/** Sau khi điểm lớp đổi: cập nhật ngay dòng Exp của các em (mas: mảng mã; null = mọi em). */
function capNhatExpDiemLop_(mas) {
  var sh = SpreadsheetApp.getActive().getSheetByName(TAB.EXP);
  if (!sh) return;
  damBaoTieuDe_(sh, HEADERS.Exp);
  var cfg = docCauHinh_(), hn = Utilities.formatDate(new Date(), 'Asia/Ho_Chi_Minh', 'yyyy-MM-dd');
  var dl = expDiemLopTatCa_(cfg, hn), heSoCap = soCH_(cfg, 'CAP_HE_SO'), chon = mas ? {} : null;
  (mas || []).forEach(function (m) { chon[String(m)] = 1; });
  var n = Math.max(0, sh.getLastRow() - 1), w = HEADERS.Exp.length;
  var v = n ? sh.getRange(2, 1, n, w).getValues() : [], co = {}, doi = false, gio = gioNay_();
  v.forEach(function (r) {
    var ma = String(r[0]); if (!ma) return;
    co[ma] = 1;
    if (chon && !chon[ma]) return;
    var d = dl[ma] || { exp: 0, thang: 0 }, cuDl = Number(r[11]) || 0, cuThang = Number(r[12]) || 0;
    if (cuDl === d.exp && cuThang === d.thang) return;
    var tong = Math.max(0, (Number(r[3]) || 0) + (Number(r[4]) || 0) + d.exp + (Number(r[13]) || 0));
    r[5] = tong; r[6] = capTuExp_(tong, heSoCap).cap; r[7] = (Number(r[7]) || 0) - cuThang + d.thang; r[10] = gio; r[11] = d.exp; r[12] = d.thang;
    doi = true;
  });
  if (doi) sh.getRange(2, 1, n, w).setValues(v);
  /* em mới chỉ có điểm lớp, chưa có dòng Exp */
  var them = Object.keys(dl).filter(function (ma) { return !co[ma] && (!chon || chon[ma]) && dl[ma].exp; });
  if (them.length) {
    var hs = {};
    docBang_(TAB.HS).forEach(function (r) { hs[String(r[0])] = r; });
    sh.getRange(n + 2, 1, them.length, w).setValues(them.map(function (ma) {
      var d = dl[ma], tong = Math.max(0, d.exp), h = hs[ma] || [];
      return [ma, h[1] || '', h[2] || '', 0, 0, tong, capTuExp_(tong, heSoCap).cap, d.thang, 0, '', gio, d.exp, d.thang, 0];
    }));
  }
  if (doi || them.length) PropertiesService.getScriptProperties().setProperty('DATA_VER', String(Date.now()));
}

/* ================= Hàm thuần: ghép học sinh ================= */

/**
 * Ghép các dòng của 1 lớp (đã sắp theo tháng) với danh bạ.
 * st: { hocSinh:[{ma,hoTen,khoa,lop}], biDanh:{'lop|khoa|ngayVao': ma}, soCuoi:n, nguong }
 * Trả { ghep:[{hs, ma}], cho:{khoa: {...}}, moi:[...] }. st được cập nhật (thêm HS mới, bí danh).
 */
function ghepLop_(lop, cacThang, st, gioLam) {
  var ghep = [], cho = {}, moi = [];
  var demThang = {}, sau = [];
  cacThang.forEach(function (th) {
    var dem = demThang[th.thang] = {};
    /* Sheet có cột số thứ tự (Mã HS) mà dòng để trống số = em đã nghỉ / đã chuyển lớp:
       không tính trùng tên, không tự ghép, không tạo mã mới, không đưa vào chờ ghép. */
    var conStt = function (hs) { return !hs.coCotMa || !!String(hs.maCu || '').trim(); };
    th.hocSinh.forEach(function (hs) { if (!conStt(hs)) return; var k = khoaTen_(hs.ho, hs.ten); dem[k] = (dem[k] || 0) + 1; });
    th.hocSinh.forEach(function (hs) {
      var k = khoaTen_(hs.ho, hs.ten), nv = hs.ngayVao.toLowerCase();
      var hoTen = chuanChu_(hs.ho + ' ' + hs.ten);
      var ma = st.biDanh[lop + '|' + k + '|' + nv];
      if (!conStt(hs)) { sau.push({ hs: hs, k: k, nv: nv, dem: dem }); return; }
      if (!ma && dem[k] === 1) ma = st.biDanh[lop + '|' + k + '|'];
      if (ma) { ghep.push({ hs: hs, ma: ma }); return; }
      var lyDo = '', goiY = [];
      var nhom = st.nhom && st.nhom[boDau_(lop)];
      if (dem[k] === 1) {
        var ma2 = timGhepTuDong_(st, lop, nhom, k);
        if (ma2) {
          st.biDanh[lop + '|' + k + '|'] = ma2.ma;
          st.biDanhMoi.push([lop, k, '', ma2.ma, ma2.lyDo, gioLam]);
          ghep.push({ hs: hs, ma: ma2.ma });
          return;
        }
      }
      if (dem[k] > 1) {
        lyDo = 'Trùng tên trong tháng';
        goiY = st.hocSinh.filter(function (x) { return x.khoa === k; });
      } else {
        goiY = st.hocSinh.filter(function (x) {
          return (x.lop !== lop && x.khoa === k) || (x.khoa !== k && tenCoTheTrung_(x.khoa, k, st.nguong));
        });
        /* lớp đã chia khối (NhomHS): em trùng/giống tên ở KHỐI KHÁC coi là em khác, không bắt chờ xác nhận */
        if (nhom) goiY = goiY.filter(function (x) { var n = st.nhom[boDau_(x.lop)]; return !n || n === nhom; });
        if (goiY.length) lyDo = goiY.some(function (x) { return x.khoa === k; }) ? 'Trùng tên ở lớp khác (chuyển lớp?)' : 'Tên gần giống';
      }
      if (lyDo) {
        var ck = k + '|' + (dem[k] > 1 ? nv : '');
        var o = cho[ck] || (cho[ck] = { lop: lop, hoTen: hoTen, ngayVao: dem[k] > 1 ? hs.ngayVao : '', khoa: k, thang: [], lyDo: lyDo, goiY: goiY.map(function (x) { return x.ma + ' ' + x.hoTen + ' (' + x.lop + ')'; }) });
        if (o.thang.indexOf(th.thang) < 0) o.thang.push(th.thang);
        return;
      }
      st.soCuoi++;
      var maMoi = 'HS' + ('000' + st.soCuoi).slice(-4);
      var rec = { ma: maMoi, hoTen: hoTen, khoa: k, lop: lop, ngayVao: hs.ngayVao, moi: true, taoLuc: gioLam };
      st.hocSinh.push(rec); moi.push(rec);
      st.biDanh[lop + '|' + k + '|'] = maMoi;
      st.biDanhMoi.push([lop, k, '', maMoi, 'Tự động', gioLam]);
      ghep.push({ hs: hs, ma: maMoi });
    });
  });
  /* dòng đã nghỉ: xét sau cùng (khi mọi mã của các tháng đã có), chỉ giữ dữ liệu nếu em đã có mã sẵn — để suy trạng thái Nghỉ.
     Tháng đó còn dòng cùng tên có số thứ tự thì bỏ dòng thừa. */
  sau.forEach(function (x) {
    if (x.dem[x.k]) return;
    var ma = st.biDanh[lop + '|' + x.k + '|' + x.nv] || st.biDanh[lop + '|' + x.k + '|'];
    if (ma) ghep.push({ hs: x.hs, ma: ma });
  });
  return { ghep: ghep, cho: cho, moi: moi };
}

/** Tự ghép không cần thầy/cô xác nhận (đều phải là ứng viên DUY NHẤT):
    1. Lớp khác cùng nhóm học sinh (NhomHS) có đúng 1 em trùng họ tên → cùng 1 em (học thêm môn / chuyển lớp trong khối).
    2. Tên viết ngắn / đầy đủ: tên này là phần cuối (≥ 2 chữ) của đúng 1 tên trong cùng lớp hoặc cùng nhóm, hoặc ngược lại
       ("Minh Du" ↔ "Dương Minh Du"). → {ma, lyDo} hoặc null */
function timGhepTuDong_(st, lop, nhom, k) {
  var cungCho = function (x) { return boDau_(x.lop) === boDau_(lop) || (nhom && st.nhom[boDau_(x.lop)] === nhom); };
  if (nhom) {
    var cung = st.hocSinh.filter(function (x) { return x.khoa === k && boDau_(x.lop) !== boDau_(lop) && st.nhom[boDau_(x.lop)] === nhom; });
    if (cung.length === 1) return { ma: cung[0].ma, lyDo: 'Tự động (cùng nhóm)' };
    if (cung.length > 1) return null;
  }
  if (k.split(' ').length < 2) return null;
  var duoi = function (dai, ngan) { return dai.length > ngan.length && dai.slice(-(ngan.length + 1)) === ' ' + ngan; };
  /* không bao giờ ghép 2 họ tên đầy đủ khác họ: mã đã gắn tên đầy đủ (≥ 3 chữ) khác hẳn tên này thì loại */
  var khacHo = function (x) {
    var dsKhoa = (st.khoaCuaMa && st.khoaCuaMa[x.ma]) || [x.khoa];
    return dsKhoa.some(function (a) { return a !== k && a.split(' ').length >= 3 && k.split(' ').length >= 3 && !duoi(a, k) && !duoi(k, a); });
  };
  var ung = st.hocSinh.filter(function (x) { return x.khoa !== k && cungCho(x) && (duoi(x.khoa, k) || duoi(k, x.khoa)) && Math.min(x.khoa.split(' ').length, k.split(' ').length) >= 2 && !khacHo(x); });
  var ma = {};
  ung.forEach(function (x) { ma[x.ma] = 1; });
  if (Object.keys(ma).length === 1 && !st.hocSinh.some(function (x) { return x.khoa === k && cungCho(x); })) return { ma: ung[0].ma, lyDo: 'Tự động (tên ngắn/đầy đủ)' };
  return null;
}

/** Các lớp em đang học, từ HocTap: em có tên trong tháng mới nhất của lớp đó. Hàm thuần.
    hocTap: [Ma, Lop, Thang, ...] → { ma: [lop, ...] } */
/** Dòng HocTap (cột ChiTiet) cho thấy em đã nghỉ lớp đó: Ngày vào lớp ghi "nghỉ", "sang…", "chỉ học…", hoặc bỏ trống số thứ tự. */
function laDongNghi_(ct) {
  try {
    var o = JSON.parse(ct || '{}'), nv = String(o.ngayVao || '');
    return /nghỉ|nghi hoc|thôi học|^\s*sang\b|chỉ học/i.test(nv) || (o.coStt === true && !String(o.stt || '').trim());
  } catch (e) { return false; }
}

function cacLopTuHocTap_(hocTap) {
  var moi = {}, out = {};
  hocTap.forEach(function (r) { var l = String(r[1]), t = String(r[2]); if (!moi[l] || t > moi[l]) moi[l] = t; });
  hocTap.forEach(function (r) {
    var ma = String(r[0]), l = String(r[1]);
    if (!ma || String(r[2]) !== moi[l] || laDongNghi_(r[5])) return;
    var a = out[ma] = out[ma] || [];
    if (a.indexOf(l) < 0) a.push(l);
  });
  return out;
}

/**
 * Suy trạng thái nghỉ học từ HocTap (v0.9.2). Hàm thuần.
 * - Em "đang học" lớp L nếu có tên trong tháng mới nhất của L, cột Ngày vào lớp không ghi "nghỉ" và còn số thứ tự ở cột đầu (Mã HS).
 * - Không còn đang học lớp nào → 'Nghỉ (tự động…)'. Có tên lại → 'Đang học'. Nghỉ / gộp do thầy cô ghi tay thì giữ nguyên.
 * - Lớp chính không còn học nhưng vẫn học lớp khác → đổi lớp chính.
 * - Em có dính lớp trong boQua (VD lớp offline 9A, 9B…) → bỏ qua.
 * hsRows: các dòng HocSinh (Ma, HoTen, Lop, NgayVao, PinBam, TrangThai, ...). → [{ i, trangThai?, lop? }]
 */
var NGHI_TU_DONG = 'Nghỉ (tự động: không còn tên trong tháng mới nhất)';
function suyNghiHoc_(hocTap, hsRows, boQua) {
  var moi = {}, dangHoc = {}, daCo = {}, out = [];
  /* nghỉ: cột Ngày vào lớp ghi "nghỉ…", hoặc Sheet có cột số thứ tự (Mã HS) mà dòng của em để trống số */
  var laNghi = laDongNghi_;
  hocTap.forEach(function (r) { var l = String(r[1]), t = String(r[2]); if (r[0] && (!moi[l] || t > moi[l])) moi[l] = t; });
  hocTap.forEach(function (r) {
    var ma = String(r[0]), l = String(r[1]);
    if (!ma) return;
    (daCo[ma] = daCo[ma] || {})[l] = 1;
    if (String(r[2]) === moi[l] && !laNghi(r[5])) { var a = dangHoc[ma] = dangHoc[ma] || []; if (a.indexOf(l) < 0) a.push(l); }
  });
  var bq = (boQua || []).map(function (x) { return boDau_(x); }).filter(String);
  var trongBoQua = function (l) { var b = boDau_(l), cuoi = b.split(' ').pop(); return bq.some(function (x) { return b === x || cuoi === x || (x.indexOf(' ') > 0 && b.slice(-x.length - 1) === ' ' + x); }); };
  hsRows.forEach(function (r, i) {
    var ma = String(r[0]), tt = String(r[5] || ''), tuDong = tt.indexOf('Nghỉ (tự động') === 0;
    if (!ma || /^TN\d/.test(ma) || /gộp/i.test(tt) || (/nghỉ/i.test(tt) && !tuDong)) return;
    var tatCa = Object.keys(daCo[ma] || {}).concat([String(r[2])]);
    if (tatCa.some(trongBoQua)) return;
    var dh = dangHoc[ma] || [], doi = { i: i };
    if (!dh.length) { if (!tuDong) doi.trangThai = NGHI_TU_DONG; }
    else {
      if (tuDong) doi.trangThai = 'Đang học';
      if (!dh.some(function (l) { return boDau_(l) === boDau_(r[2]); })) doi.lop = dh[0];
    }
    if (doi.trangThai || doi.lop) out.push(doi);
  });
  return out;
}

/** '12/2026', '2026-12', 'T12_2026', 'tháng 12/2026' → '2026-12' ('' nếu trống / sai). */
function thangTuCauHinh_(v) {
  var s = String(v == null ? '' : v).trim();
  if (!s) return '';
  if (Object.prototype.toString.call(v) === '[object Date]') return Utilities.formatDate(v, 'Asia/Ho_Chi_Minh', 'yyyy-MM');
  var m = /^(\d{4})-(\d{1,2})/.exec(s) || null;
  if (m) return m[1] + '-' + ('0' + m[2]).slice(-2);
  m = /(\d{1,2})\s*[\/_\-.]\s*(\d{4})/.exec(s);
  if (m && Number(m[1]) >= 1 && Number(m[1]) <= 12) return m[2] + '-' + ('0' + m[1]).slice(-2);
  return '';
}

/** Ghi kết quả suyNghiHoc_ vào HocSinh. → { nghi, hocLai, doiLop } */
function apNghiHoc_(hocTap, cfg) {
  if (String(cfg.TU_DANH_DAU_NGHI).toUpperCase() === 'FALSE') return null;
  var sh = SpreadsheetApp.getActive().getSheetByName(TAB.HS);
  if (!sh || sh.getLastRow() < 2) return null;
  var n = sh.getLastRow() - 1, v = sh.getRange(2, 1, n, 6).getValues();
  var boQua = String(cfg.LOP_KHONG_TU_NGHI == null ? '9A, 9B, 8A, 8B' : cfg.LOP_KHONG_TU_NGHI).split(',').map(function (x) { return x.trim(); }).filter(String);
  var doi = suyNghiHoc_(hocTap, v, boQua), kq = { nghi: 0, hocLai: 0, doiLop: 0 };
  if (!doi.length) return kq;
  doi.forEach(function (d) {
    if (d.trangThai) { v[d.i][5] = d.trangThai; if (d.trangThai === 'Đang học') kq.hocLai++; else kq.nghi++; }
    if (d.lop) { v[d.i][2] = d.lop; kq.doiLop++; }
  });
  sh.getRange(2, 3, n, 1).setValues(v.map(function (r) { return [r[2]]; }));
  sh.getRange(2, 6, n, 1).setValues(v.map(function (r) { return [r[5]]; }));
  return kq;
}

/** Ghi cột CacLop của HocSinh (lớp chính đứng đầu). */
function ghiCacLop_(hocTap) {
  var sh = SpreadsheetApp.getActive().getSheetByName(TAB.HS);
  if (!sh || sh.getLastRow() < 2) return;
  damBaoTieuDe_(sh, HEADERS.HocSinh);
  var m = cacLopTuHocTap_(hocTap), n = sh.getLastRow() - 1, v = sh.getRange(2, 1, n, 3).getValues();
  sh.getRange(2, 8, n, 1).setNumberFormat('@').setValues(v.map(function (r) {
    var chinh = String(r[2]).trim(), ds = (m[String(r[0])] || []).filter(function (l) { return boDau_(l) !== boDau_(chinh); });
    return [[chinh].concat(ds).filter(String).join(', ')];
  }));
}

/** Lấy ID file từ link hoặc ID. */
function layIdFile_(s) {
  s = String(s || '').trim();
  var m = /\/d\/([a-zA-Z0-9_-]{20,})/.exec(s);
  return m ? m[1] : s;
}

/* ================= Đồng bộ (đọc Sheet lớp, ghi database) ================= */

/** Điểm lớp tự động có bật không (CauHinh DIEM_LOP_TU_DONG, trống = bật). */
function diemTuDongBat_(cfg) {
  var v = String((cfg || docCauHinh_()).DIEM_LOP_TU_DONG == null ? '' : (cfg || docCauHinh_()).DIEM_LOP_TU_DONG).trim();
  return !/^(false|không|khong|0|tắt|tat)$/i.test(v);
}

function docCauHinh_() {
  var sh = SpreadsheetApp.getActive().getSheetByName(TAB.CH), o = {};
  if (!sh || sh.getLastRow() < 2) return o;
  sh.getRange(2, 1, sh.getLastRow() - 1, 2).getValues().forEach(function (r) { if (r[0]) o[r[0]] = r[1]; });
  return o;
}

function docBang_(name) {
  var sh = SpreadsheetApp.getActive().getSheetByName(name);
  if (!sh || sh.getLastRow() < 2) return [];
  return sh.getRange(2, 1, sh.getLastRow() - 1, HEADERS[name].length).getValues();
}

function ghiBang_(name, rows) {
  var sh = SpreadsheetApp.getActive().getSheetByName(name), n = HEADERS[name].length;
  if (sh.getLastRow() > 1) sh.getRange(2, 1, sh.getLastRow() - 1, n).clearContent();
  if (rows.length) {
    if (sh.getMaxRows() < rows.length + 1) sh.insertRowsAfter(sh.getMaxRows(), rows.length + 1 - sh.getMaxRows());
    sh.getRange(2, 1, rows.length, n).setNumberFormat(name === TAB.EXP || name === TAB.TQ ? 'General' : '@').setValues(rows);
  }
}

function themDong_(name, rows) {
  if (!rows.length) return;
  var sh = SpreadsheetApp.getActive().getSheetByName(name);
  sh.getRange(sh.getLastRow() + 1, 1, rows.length, rows[0].length).setNumberFormat('@').setValues(rows);
}

function napTrangThai_() {
  var ch = docCauHinh_();
  var st = { hocSinh: [], biDanh: {}, biDanhMoi: [], soCuoi: 0, nguong: Number(ch['NGUONG_TEN_GIONG']) || 0.85, nhom: {} };
  /* Nhóm học sinh (cột NhomHS tab Lop): các lớp cùng nhóm là cùng một nhóm học sinh học nhiều môn */
  docBang_(TAB.LOP).forEach(function (r) {
    var n = boDau_(r[5]);
    if (r[0] && n) st.nhom[boDau_(chuanChu_(r[0]))] = n;
  });
  docBang_(TAB.HS).forEach(function (r) {
    if (!r[0]) return;
    st.hocSinh.push({ ma: String(r[0]), hoTen: String(r[1]), khoa: dauKieuMoi_(chuanChu_(r[1]).toLowerCase()), lop: String(r[2]) });
    var so = Number(String(r[0]).replace(/\D/g, ''));
    if (so > st.soCuoi) st.soCuoi = so;
  });
  st.khoaCuaMa = {};
  st.hocSinh.forEach(function (x) { st.khoaCuaMa[x.ma] = [x.khoa]; });
  docBang_(TAB.BIDANH).forEach(function (r) {
    if (r[0] && r[1] && r[3]) st.biDanh[r[0] + '|' + r[1] + '|' + String(r[2] || '').toLowerCase()] = String(r[3]);
    var a = r[3] && (st.khoaCuaMa[String(r[3])] = st.khoaCuaMa[String(r[3])] || []);
    if (a && r[1] && a.indexOf(String(r[1])) < 0) a.push(String(r[1]));
  });
  return st;
}

/** Đồng bộ toàn bộ (hoặc chỉ 1 lớp nếu có chiLop). Chỉ ĐỌC Sheet lớp; chỉ GHI vào Sheet database này.
    Cuối cùng cộng điểm lớp tự động (ModTuDong) nếu có. */
function dongBo_(chiLop, tuy) {
  chiLop = typeof chiLop === 'string' && chiLop.trim() ? chiLop.trim() : '';
  tuy = tuy || {};
  /* nhanh: chỉ đọc tab tháng trước + tháng này, tháng cũ hơn giữ nguyên từ HocTap */
  var tuThang = '';
  if (tuy.nhanh) {
    var d0 = new Date(Utilities.formatDate(new Date(), 'Asia/Ho_Chi_Minh', 'yyyy-MM') + '-01T00:00:00Z');
    d0.setUTCMonth(d0.getUTCMonth() - 1);
    tuThang = d0.toISOString().slice(0, 7);
  }
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(30000)) return { tomTat: 'Đang có lượt đồng bộ khác chạy, thử lại sau.' };
  try {
    var gio = Utilities.formatDate(new Date(), 'Asia/Ho_Chi_Minh', 'yyyy-MM-dd HH:mm');
    var st = napTrangThai_();
    var cfg = docCauHinh_();
    var lopRows = docBang_(TAB.LOP);
    var hocTap = [], cho = [], loi = [], moi = 0, soDong = 0, lopOk = [], nvBai = null;
    var tuCfg = thangTuCauHinh_(cfg.DONG_BO_TU_THANG);   /* v0.9.2: bỏ hẳn các tháng trước mốc */
    var tuDoc = tuCfg && (!tuThang || tuCfg > tuThang) ? tuCfg : tuThang;
    var cungLop = function (a) { return boDau_(a) === boDau_(chiLop); };
    var boBV = String(cfg.LOP_BO_BTVN_VO || '').split(',').map(function (x) { return boDau_(x).replace(/\s+/g, ''); }).filter(String);
    var khongBV = function (l) { var k = boDau_(l).replace(/\s+/g, ''); return boBV.some(function (d) { return k.slice(-d.length) === d; }); };
    lopRows.forEach(function (r, idx) {
      var tenLop = chuanChu_(r[0]), id = layIdFile_(r[1]);
      var bat = r[2] === true || String(r[2]).toUpperCase() === 'TRUE';
      if (!tenLop || !id || !bat) return;
      if (chiLop && !cungLop(tenLop)) return;
      try {
        var file = SpreadsheetApp.openById(id);
        var thangs = file.getSheets().map(function (sh) {
          var th = thangTuTenTab_(sh.getName());
          return th ? { th: th, sh: sh } : null;
        }).filter(function (x) { return x && (!tuDoc || x.th >= tuDoc); }).sort(function (a, b) { return a.th < b.th ? -1 : 1; });
        var cacThang = thangs.map(function (x) {
          var d = docTabThang_(x.sh.getDataRange().getDisplayValues(), x.th);
          if (d.loi) loi.push(tenLop + ' ' + x.sh.getName() + ': ' + d.loi);
          d.hocSinh = (d.hocSinh || []).map(function (h) { return boNgayToi_(h, x.th, homNay_()); });   /* ô ghi ngày chưa tới: chưa tính */
          if (khongBV(tenLop)) d.hocSinh = d.hocSinh.map(boBtvnVo_);   /* lớp không lấy BTVN, vở ghi (CauHinh LOP_BO_BTVN_VO) */
          return { thang: x.th, hocSinh: d.hocSinh };
        });
        var kq = ghepLop_(tenLop, cacThang, st, gio);
        moi += kq.moi.length;
        var nvLop = typeof nvBat_ === 'function' && nvBat_(tenLop, cfg) && !khongBV(tenLop);
        if (nvLop && !nvBai) nvBai = nvBaiTinh_();
        kq.ghep.forEach(function (g) {
          soDong++;
          if (nvLop) g.hs = nvGopHocTap_(g.hs, g.hs.thang, nvBai[g.ma + '|' + nvGon_(tenLop)]);   /* vở / BTVN nộp ảnh trong app (ModNopVo.gs) */
          var ct = { dd: g.hs.dd, vo: g.hs.vo, td: g.hs.td, btvn: g.hs.btvn, quiz: g.hs.quiz, kt15: g.hs.kt15, kt50: g.hs.kt50,
            btvnNopMuon: g.hs.btvnNopMuon, voNopMuon: g.hs.voNopMuon, ngayVao: g.hs.ngayVao, dong: g.hs.dong,
            stt: g.hs.maCu || '', coStt: !!g.hs.coCotMa };
          var tt = tomTatThang_(g.hs);
          tt.exp = tinhExpThang_(g.hs, cfg);
          hocTap.push([g.ma, tenLop, g.hs.thang, chuanChu_(g.hs.ho + ' ' + g.hs.ten),
            JSON.stringify(tt), JSON.stringify(ct), gio]);
        });
        Object.keys(kq.cho).forEach(function (k) {
          var o = kq.cho[k];
          cho.push([o.lop, o.hoTen, o.ngayVao, o.khoa, o.thang.join(', '), o.lyDo, o.goiY.join('; '), '']);
        });
        lopRows[idx][3] = gio;
        lopOk.push(tenLop);
      } catch (e) {
        loi.push(tenLop + ': ' + e.message);
      }
    });
    themDong_(TAB.HS, st.hocSinh.filter(function (x) { return x.moi; })
      .map(function (x) { return [x.ma, x.hoTen, x.lop, x.ngayVao, '', 'Đang học', x.taoLuc, '']; }));
    themDong_(TAB.BIDANH, st.biDanhMoi);
    /* Giữ dòng học sinh dùng thử (mã TN…): không có trong Sheet lớp, không đưa vào tổng quan. */
    var laThu = function (r) { return /^TN\d/.test(String(r[0])); };
    /* Giữ dòng cũ: lớp không đọc được (mất quyền…) giữ nguyên; chế độ nhanh giữ các tháng chưa đọc lại */
    var daDoc = {};
    lopOk.forEach(function (l) { daDoc[boDau_(l)] = 1; });
    if (!chiLop) {
      hocTap = hocTap.concat(docBang_(TAB.HOCTAP).filter(function (r) {
        if (!r[0] || laThu(r)) return false;
        if (!daDoc[boDau_(r[1])]) return true;
        return !!tuThang && String(r[2]) < tuThang;
      }));
    }
    if (chiLop) {
      if (!lopOk.length) return { tomTat: 'Không đọc được lớp ' + chiLop + (loi.length ? ': ' + loi[0] : ''), soDong: 0, moi: 0, cho: 0, loi: loi.length ? loi : ['Không thấy lớp đang bật trong tab Lop'] };
      /* chỉ thay dòng của lớp này, giữ dòng các lớp khác */
      hocTap = hocTap.concat(docBang_(TAB.HOCTAP).filter(function (r) { return r[0] && !laThu(r) && (!cungLop(r[1]) || (!!tuThang && String(r[2]) < tuThang)); }));
      cho = cho.concat(docBang_(TAB.CHO).filter(function (r) { return r[0] && !cungLop(r[0]); }));
    }
    if (tuCfg) hocTap = hocTap.filter(function (r) { return String(r[2]) >= tuCfg; });
    var hocTapThat = hocTap;
    hocTap = hocTap.concat(docBang_(TAB.HOCTAP).filter(laThu));
    ghiBang_(TAB.HOCTAP, hocTap);
    var nghi = null;
    try { nghi = apNghiHoc_(hocTapThat, cfg); } catch (e) { loi.push('Đánh dấu nghỉ: ' + e.message); }
    ghiCacLop_(hocTapThat);
    var homNay = gio.slice(0, 10);
    if (!chiLop && typeof cmCapNhatGoiY_ === 'function') try { cmCapNhatGoiY_(); } catch (e) { loi.push('Kế hoạch dạy học: ' + e.message); }
    var taTuExp = {};
    if (typeof ttExpTatCa_ === 'function') try { taTuExp = ttExpTatCa_(); } catch (e) { loi.push('Tà tu: ' + e.message); }
    var thuongTT = {};
    if (typeof ttThuongTatCa_ === 'function') try { thuongTT = ttThuongTatCa_(homNay); } catch (e) { loi.push('Thưởng thử thách: ' + e.message); }
    if (typeof thdThuongTatCa_ === 'function') try {
      var tdT = thdThuongTatCa_(homNay);
      Object.keys(tdT).forEach(function (m) { var x = thuongTT[m] = thuongTT[m] || { exp: 0, thang: 0 }; x.exp = (Number(x.exp) || 0) + tdT[m].exp; x.thang = (Number(x.thang) || 0) + tdT[m].thang; });
    } catch (e) { loi.push('Thưởng thách đấu: ' + e.message); }
    if (typeof kkThuongTatCa_ === 'function') try {
      var kkT = kkThuongTatCa_(homNay);
      Object.keys(kkT).forEach(function (m) { var x = thuongTT[m] = thuongTT[m] || { exp: 0, thang: 0 }; x.exp = (Number(x.exp) || 0) + kkT[m].exp; x.thang = (Number(x.thang) || 0) + kkT[m].thang; });
    } catch (e) { loi.push('Kiếm khiên: ' + e.message); }
    if (typeof ltThuongTatCa_ === 'function') try {
      var ltT = ltThuongTatCa_(homNay);
      Object.keys(ltT).forEach(function (m) { var x = thuongTT[m] = thuongTT[m] || { exp: 0, thang: 0 }; x.exp = (Number(x.exp) || 0) + ltT[m].exp; x.thang = (Number(x.thang) || 0) + ltT[m].thang; });
    } catch (e) { loi.push('Leo tháp: ' + e.message); }
    if (typeof chatPhatTatCa_ === 'function') try {
      var chT = chatPhatTatCa_(homNay);
      Object.keys(chT).forEach(function (m) { var x = thuongTT[m] = thuongTT[m] || { exp: 0, thang: 0 }; x.exp = (Number(x.exp) || 0) + chT[m].exp; x.thang = (Number(x.thang) || 0) + chT[m].thang; });
    } catch (e) { loi.push('Trừ EXP chat: ' + e.message); }
    var expRows = tongHopExp_(hocTap, docBang_(TAB.LUOT), homNay, soCH_(cfg, 'CAP_HE_SO'), gio, expDiemLopTatCa_(cfg, homNay), taTuExp, thuongTT);
    ghiBang_(TAB.EXP, expRows);
    if (typeof dqCapNhat_ === 'function') try { dqCapNhat_(expRows, homNay); } catch (e) { loi.push('Linh vật đặc quyền: ' + e.message); }
    if (typeof tongQuan_ === 'function') ghiBang_(TAB.TQ, tongQuan_(hocTapThat, expRows.filter(function (r) { return !laThu(r); }), docBang_(TAB.HS).filter(function (r) { return !laThu(r); }), homNay));
    ghiBang_(TAB.CHO, cho);
    PropertiesService.getScriptProperties().setProperty('DATA_VER', String(Date.now()));
    if (lopRows.length) {
      SpreadsheetApp.getActive().getSheetByName(TAB.LOP).getRange(2, 4, lopRows.length, 1)
        .setValues(lopRows.map(function (r) { return [r[3]]; }));
    }
    var tuDong = null;
    if (typeof tdApDung_ === 'function') {
      try { tuDong = tdApDung_(hocTapThat, lopOk); } catch (e) { loi.push('Điểm tự động: ' + e.message); }
    }
    var doKhoTD = null;
    if (typeof kdDatDoKhoTuDong_ === 'function') { try { doKhoTD = kdDatDoKhoTuDong_(); } catch (e) { loi.push('Độ khó tự động: ' + e.message); } }
    var tomTat = 'Đồng bộ xong' + (chiLop ? ' lớp ' + chiLop : '') + ': ' + soDong + ' dòng học tập, ' + moi + ' HS mới, ' + cho.length + ' ca chờ xác nhận' +
      (doKhoTD && doKhoTD.doi ? ', đổi độ khó ' + doKhoTD.doi + ' câu' : '') +
      (tuDong && !tuDong.tat ? ', điểm lớp tự động +' + tuDong.moi + ' lần' + (tuDong.go ? ' (gỡ ' + tuDong.go + ')' : '') : '') +
      (nghi && (nghi.nghi || nghi.hocLai || nghi.doiLop) ? ', nghỉ học: +' + nghi.nghi + ' em' + (nghi.hocLai ? ', học lại ' + nghi.hocLai : '') + (nghi.doiLop ? ', đổi lớp chính ' + nghi.doiLop : '') : '') +
      (loi.length ? ', ' + loi.length + ' lỗi: ' + loi.slice(0, 3).join(' | ') : '') + '.';
    Logger.log(tomTat);
    return { tomTat: tomTat, soDong: soDong, moi: moi, cho: cho.length, loi: loi, tuDong: tuDong, nghi: nghi, lopOk: lopOk };
  } finally {
    lock.releaseLock();
  }
}

/**
 * Áp dụng các dòng ChoGhep thầy đã điền cột GanMa:
 *  - mã có sẵn (vd HS0040) → ghép vào em đó;
 *  - MOI → tạo mã mới.
 * Sau đó đồng bộ lại.
 */
function apDungXacNhan() {
  var lock = LockService.getScriptLock();
  lock.waitLock(30000);
  var daApDung = 0;
  try {
    var gio = Utilities.formatDate(new Date(), 'Asia/Ho_Chi_Minh', 'yyyy-MM-dd HH:mm');
    var st = napTrangThai_();
    var coMa = {};
    st.hocSinh.forEach(function (x) { coMa[x.ma] = true; });
    var hsMoi = [], bd = [];
    docBang_(TAB.CHO).forEach(function (r) {
      var gan = chuanChu_(r[7]).toUpperCase();
      if (!gan) return;
      var ma;
      if (gan === 'MOI' || gan === 'MỚI') {
        st.soCuoi++;
        ma = 'HS' + ('000' + st.soCuoi).slice(-4);
        hsMoi.push([ma, r[1], r[0], r[2], '', 'Đang học', gio, '']);
      } else if (coMa[gan]) {
        ma = gan;
      } else return;
      bd.push([r[0], r[3], String(r[2] || '').toLowerCase(), ma, 'Thầy xác nhận', gio]);
      daApDung++;
    });
    themDong_(TAB.HS, hsMoi);
    themDong_(TAB.BIDANH, bd);
  } finally {
    lock.releaseLock();
  }
  var kq = dongBo_();
  thongBao_('Đã áp dụng ' + daApDung + ' xác nhận. ' + kq.tomTat);
}

/* Cho phép node kiểm thử hàm thuần */
if (typeof module !== 'undefined') {
  module.exports = { tongHopExp_: tongHopExp_, chuoiNgay_: chuoiNgay_, luotHopLe_: luotHopLe_, tinhExpThang_: tinhExpThang_, capTuExp_: capTuExp_, docTabThang_: docTabThang_, tomTatThang_: tomTatThang_, ghepLop_: ghepLop_,
    thangTuTenTab_: thangTuTenTab_, khoaTen_: khoaTen_, doGiong_: doGiong_, tenCoTheTrung_: tenCoTheTrung_, layIdFile_: layIdFile_ };
}

/* ===== Api.gs ===== */
/**
 * App Học Tập – Phần 2: API cho app học sinh (đăng nhập, dữ liệu, luyện đề, xếp hạng).
 * Dán cùng project với Code.gs.
 */

/* ================= Hàm thuần: luyện đề ================= */

function soTLN_(s) {
  var t = String(s == null ? '' : s).trim().replace(/\s/g, '').replace(',', '.').replace(/[−–]/g, '-');
  if (/^-?\d+(\.\d+)?$/.test(t)) return Number(t);
  /* em gõ kèm chữ / đơn vị ("có 3 lớp", "12 cm"): đúng một con số thì lấy số đó */
  var so = String(s == null ? '' : s).replace(/[−–]/g, '-').match(/-?\d+(?:[.,]\d+)?/g);
  return so && so.length === 1 ? Number(so[0].replace(',', '.')) : null;
}

/** Đáp án câu trả lời ngắn có thể có nhiều giá trị đúng: "3 | 3,0" hoặc "3; 3,0". Hàm thuần. */
function dsDapTLN_(s) { return String(s == null ? '' : s).split(/[|;]/).map(function (x) { return x.trim(); }).filter(String); }

/** Chấm 1 câu. cau: {Loai, DapAn}; tl: 'B' | 'ĐSĐS' | '1,8'. Trả 0..1 (ĐS: số ý đúng / 4). */
function chamCau_(cau, tl) {
  tl = String(tl == null ? '' : tl).trim();
  if (!tl) return 0;
  if (cau.Loai === 'TN') return tl.toUpperCase() === String(cau.DapAn).toUpperCase() ? 1 : 0;
  if (cau.Loai === 'DS') {
    var da = String(cau.DapAn).toUpperCase().replace(/D/g, 'Đ'), t = tl.toUpperCase().replace(/D/g, 'Đ'), n = 0;
    for (var i = 0; i < da.length; i++) if (t[i] === da[i]) n++;
    if (da.length === 4) return [0, 0.1, 0.25, 0.5, 1][n];   /* như thi THPT: đúng 1/2/3/4 ý = 10% / 25% / 50% / 100% */
    return da.length ? n / da.length : 0;
  }
  if (cau.Loai === 'TLN') {
    var b = soTLN_(tl);
    return dsDapTLN_(cau.DapAn).some(function (x) {   /* nhiều đáp án đúng: cách nhau dấu | hoặc ; */
      var a = soTLN_(x);
      if (a !== null && b !== null) return Math.abs(a - b) < 1e-9;
      return chuanChu_(x).toLowerCase() === chuanChu_(tl).toLowerCase();
    }) ? 1 : 0;
  }
  /* Kiểu câu mới (mô-đun Đề): CHAM_KIEU_[Loai](cau, traLoi) trả 0..1 */
  if (typeof CHAM_KIEU_ !== 'undefined' && CHAM_KIEU_[cau.Loai]) return CHAM_KIEU_[cau.Loai](cau, tl);
  return 0;
}

/** EXP 1 lượt: điểm × EXP_CAU_DUNG, không vượt phần còn lại trong ngày; làm quá nhanh thì 0. */
/** EXP bị trừ vì rời bài n lần: lần 1 chỉ nhắc (không trừ), lần 2 trừ P, lần 3 trừ 2P, lần 4 trừ 3P… (P = CauHinh PHAT_ROI_BAI, mặc định 5). Hàm thuần. */
function phatRoiBai_(lan, cfg) {
  var p = Number(cfg && cfg.PHAT_ROI_BAI); if (!(p >= 0) || (cfg && cfg.PHAT_ROI_BAI === undefined)) p = 5;
  lan = Math.max(0, Math.floor(Number(lan) || 0));
  return p * lan * (lan - 1) / 2;
}

/* Nước rút cuối năm 2026 (cô chốt 28/12): em bắt đầu luyện đề từ 14/12 trở đi được trần EXP luyện đề 60/ngày
   từ 28/12 đến hết 31/12; em vào sớm hơn (đội đầu) giữ trần thường. Hết ngày 31/12 tự tắt. */
var NUOC_RUT = { tu: '2026-12-28', den: '2026-12-31', batDauTu: '2026-12-14', tran: 60 };
function nuocRutCfg_(cfg, ma, hn, luot) {
  hn = hn || homNay_();
  if (!ma || hn < NUOC_RUT.tu || hn > NUOC_RUT.den || /^TN\d/.test(ma)) return cfg;
  var dau = ''; (luot || luotCuaHs_(ma)).forEach(function (l) { var d = String(l.thoiGian || '').slice(0, 10); if (d && (!dau || d < dau)) dau = d; });
  if (dau && dau < NUOC_RUT.batDauTu) return cfg;
  var o = {}; Object.keys(cfg || {}).forEach(function (k) { o[k] = cfg[k]; });
  o.EXP_LUYEN_TOI_DA_NGAY = Math.max(NUOC_RUT.tran, soCH_(cfg, 'EXP_LUYEN_TOI_DA_NGAY'));
  return o;
}
function tinhExpLuot_(diem, soCau, giay, daCoHomNay, cfg) {
  if (giay < soCau * soCH_(cfg, 'GIAY_TOI_THIEU_MOI_CAU')) return { exp: 0, lyDo: 'Làm quá nhanh nên không tính EXP' };
  var conLai = Math.max(0, soCH_(cfg, 'EXP_LUYEN_TOI_DA_NGAY') - daCoHomNay);
  var exp = Math.min(conLai, Math.round(diem * soCH_(cfg, 'EXP_CAU_DUNG')));
  return { exp: exp, lyDo: conLai === 0 ? 'Đã đủ EXP luyện đề hôm nay' : '' };
}

/** Chọn n câu ngẫu nhiên đang bật, theo chương (rỗng = mọi chương). rnd: hàm 0..1. */
/** Môn của 1 câu: cột Mon, không có thì đoán theo tên chương. */
function monCau_(c) {
  var m = String(c.Mon || '');
  if (m) return m;
  return typeof ttMonLuot_ === 'function' ? ttMonLuot_([], {}, c.Chuong) || 'Vật lý' : 'Vật lý';
}

/** Tên hiển thị của phần luyện: '' / '@mon:' / '@bai:' / '@nhieu:[...]' / tên chương. */
function nhanPhan_(chuong) {
  chuong = String(chuong || '');
  if (chuong.indexOf('@nhieu:') === 0) {
    var ks = []; try { ks = JSON.parse(chuong.slice(7)); } catch (e) { }
    ks = ks instanceof Array ? ks : [];
    if (ks.length === 1) return nhanPhan_(ks[0]);
    var t = ks.map(function (k) { return nhanPhan_(k).replace(/^(Chương|Bài)\s+[0-9IVXLC]+\.\s*/i, ''); }).join(', ');
    return 'Ôn ' + ks.length + ' phần: ' + (t.length > 70 ? t.slice(0, 68) + '…' : t);
  }
  if (chuong.indexOf('@mon:') === 0) return 'Tổng hợp ' + chuong.slice(5);
  if (chuong.indexOf('@bai:') === 0) return chuong.slice(5).split('|').slice(1).join('|');
  return chuong;
}

/** chuong: '' = mọi chương; '@mon:Vật lý' = tổng hợp cả môn; '@bai:<chương>|<bài>' = 1 bài; còn lại = đúng tên chương. */
function chonCau_(bank, chuong, n, rnd) {
  chuong = String(chuong || '');
  if (chuong.indexOf('@nhieu:') === 0) {
    var ks = []; try { ks = JSON.parse(chuong.slice(7)); } catch (e) { }
    ks = (ks instanceof Array ? ks : []).map(String).filter(function (k) { return k.indexOf('@nhieu:') !== 0; }).slice(0, 80);
    if (!ks.length) return chonCau_(bank, '', n, rnd);
    var daCo = {}, gom = [];
    ks.forEach(function (k) { chonCau_(bank, k, 100000, rnd).forEach(function (c) { if (!daCo[c.MaCau]) { daCo[c.MaCau] = 1; gom.push(c); } }); });
    for (var q = gom.length - 1; q > 0; q--) { var w = Math.floor(rnd() * (q + 1)), x = gom[q]; gom[q] = gom[w]; gom[w] = x; }
    return chiaDeuMon_(uuTienCau_(gom, rnd), n, rnd);
  }
  var mon = chuong.indexOf('@mon:') === 0 ? chuong.slice(5) : '', bai = '';
  if (chuong.indexOf('@bai:') === 0) { var p = chuong.slice(5).split('|'); chuong = p[0]; bai = p.slice(1).join('|'); }
  var ds = bank.filter(function (c) {
    return String(c.Bat).toUpperCase() !== 'FALSE' && (!chuong || (mon ? monCau_(c) === mon : c.Chuong === chuong)) && (!bai || String(c.Bai || '') === bai);
  });
  for (var i = ds.length - 1; i > 0; i--) { var j = Math.floor(rnd() * (i + 1)), t = ds[i]; ds[i] = ds[j]; ds[j] = t; }
  ds = uuTienCau_(ds, rnd);
  return chuong ? ds.slice(0, n) : chiaDeuMon_(ds, n, rnd);   /* '' = mọi chương: chia đều các môn */
}

/** Đề gộp nhiều môn: lấy lần lượt mỗi môn 1 câu (giữ thứ tự ưu tiên trong từng môn) để các môn gần bằng nhau, môn thiếu câu thì môn khác bù. */
function chiaDeuMon_(ds, n, rnd) {
  var nhom = {}, mons = [];
  ds.forEach(function (c) { var m = monCau_(c); if (!nhom[m]) { nhom[m] = []; mons.push(m); } nhom[m].push(c); });
  if (mons.length < 2) return ds.slice(0, n);
  for (var i = mons.length - 1; i > 0; i--) { var j = Math.floor(rnd() * (i + 1)), t = mons[i]; mons[i] = mons[j]; mons[j] = t; }
  var out = [], vi = {};
  while (out.length < n) {
    var them = false;
    mons.forEach(function (m) { if (out.length >= n) return; var k = vi[m] || 0; if (k < nhom[m].length) { out.push(nhom[m][k]); vi[m] = k + 1; them = true; } });
    if (!them) break;
  }
  for (var a = out.length - 1; a > 0; a--) { var b = Math.floor(rnd() * (a + 1)), x = out[a]; out[a] = out[b]; out[b] = x; }
  return out;
}

/* Ưu tiên câu ít người làm / em chưa làm: CAU_UU_TIEN_ = { maCau: trọng số } (đặt bởi datUuTienCau_ trước khi chọn đề).
   Không đặt thì giữ ngẫu nhiên như cũ. Cô chốt 29/12: câu em CHƯA làm (w > 1) luôn đứng trước câu em làm rồi (w = 1);
   trong mỗi nhóm xáo có trọng số: khoá = rnd^(1/w), lớn trước. */
var CAU_UU_TIEN_ = null;
function uuTienCau_(ds, rnd) {
  if (!CAU_UU_TIEN_) return ds;
  return ds.map(function (c) { var w = CAU_UU_TIEN_[String(c.MaCau)] || 1; return { c: c, k: (w > 1 ? 1 : 0) + Math.pow(Math.max(1e-9, rnd()), 1 / w) }; })
    .sort(function (a, b) { return b.k - a.k; }).map(function (x) { return x.c; });
}
/** Trọng số: em chưa làm & chưa ai làm = 6; em chưa làm & cả trung tâm < 10 lượt = 4; em chưa làm = 2; em làm rồi = 1. */
function datUuTienCau_(maHs) {
  CAU_UU_TIEN_ = null;
  try {
    var cache = CacheService.getScriptCache(), dem = null, rows = docBang_(TAB.LUOT);
    try { dem = JSON.parse(cache.get('cau_lam') || 'null'); } catch (e) { }
    if (!dem) {
      dem = {};
      var tk = kdThongKeCau_(rows); Object.keys(tk).forEach(function (m) { dem[m] = tk[m].lam; });
      try { cache.put('cau_lam', JSON.stringify(dem), 600); } catch (e) { }
    }
    var emLam = {};
    rows.forEach(function (r) { if (String(r[1]) !== String(maHs)) return; var ct; try { ct = JSON.parse(r[8] || '[]'); } catch (e) { return; } (ct || []).forEach(function (x) { if (x && x[0]) emLam[String(x[0])] = 1; }); });
    var w = {};
    nganHang_().forEach(function (c) {
      var m = String(c.MaCau), lam = dem[m] || 0;
      w[m] = emLam[m] ? 1 : lam === 0 ? 6 : lam < 10 ? 4 : 2;
    });
    CAU_UU_TIEN_ = w;
  } catch (e) { CAU_UU_TIEN_ = null; }
}

/** Đếm câu trả lời lướt: tgCau = { maCau: mili-giây em xem câu đó } (trình duyệt gửi). Không có thì không xét. Hàm thuần. */
function demCauLuot_(ketQua, tgCau, nguong) {
  var diemExp = 0, so = 0;
  ketQua.forEach(function (k) {
    var t = tgCau && typeof tgCau === 'object' ? Number(tgCau[k.maCau]) : NaN;
    var luot = isFinite(t) && t >= 0 && t < nguong * 1000 && String(k.traLoi || '').replace(/-/g, '') !== '';
    if (luot) so++; else diemExp += k.diem;
  });
  return { diemExp: diemExp, so: so };
}

/** Huy hiệu tính từ dữ liệu (GĐ1). */
function tinhHuyHieu_(hocTap, exp, tongCauDung) {
  var thang = hocTap.map(function (h) { return h.tomTat || {}; });
  function co(f) { return thang.some(f); }
  /* Chuyên cần / Vở đẹp / Không nợ bài: gộp mọi lớp của em trong cùng tháng (em học 2 lớp có gấp đôi số buổi) */
  var gop = {};
  hocTap.forEach(function (h) {
    var t = h.tomTat || {}, k = String(h.thang || ''), g = gop[k] || (gop[k] = { buoi: 0, vang: 0, voBuoi: 0, sachDep: 0, bt: [] });
    g.buoi += Number(t.soBuoi) || 0; g.vang += Number(t.vang) || 0;
    g.voBuoi += Number(t.voSoBuoi) || 0; g.sachDep += t.vo ? Number(t.vo.sachDep) || 0 : 0;
    ((h.chiTiet || {}).btvn || []).forEach(function (b) { if (typeof b.pt === 'number') g.bt.push(b.pt); });
  });
  function coThang(f) { return Object.keys(gop).some(function (k) { return f(gop[k]); }); }
  return [
    { ma: 'CHUYEN_CAN', ten: 'Chuyên cần', moTa: 'Một tháng đi đủ mọi buổi (ít nhất 4 buổi), không vắng', dat: coThang(function (g) { return g.buoi >= 4 && g.vang === 0; }) },
    { ma: 'VO_DEP', ten: 'Vở đẹp', moTa: 'Một tháng có từ 4 buổi vở sạch chữ đẹp, chiếm từ 3/4 số buổi chấm vở', dat: coThang(function (g) { return g.sachDep >= 4 && g.sachDep >= 0.75 * g.voBuoi; }) },
    { ma: 'BTVN_DU', ten: 'Không nợ bài', moTa: 'Một tháng có từ 2 bài BTVN, bài nào cũng từ 80%', dat: coThang(function (g) { return g.bt.length >= 2 && g.bt.every(function (x) { return x >= 80; }); }) },
    { ma: 'DIEM_10', ten: 'Điểm 10', moTa: 'Đạt 10 điểm trung bình kiểm tra trong một tháng', dat: co(function (t) { return t.kt15TB === 10 || t.kt50TB === 10; }) },
    { ma: 'CHUOI_7', ten: 'Bền bỉ', moTa: 'Luyện đề 7 ngày liên tiếp', dat: (exp.chuoi || 0) >= 7 },
    { ma: 'CAU_100', ten: 'Trăm câu', moTa: 'Làm đúng 100 câu luyện đề', dat: tongCauDung >= 100 },
    { ma: 'CAP_5', ten: 'Cấp 5', moTa: 'Đạt cấp 5', dat: (exp.cap || 0) >= 5 }
  ];
}

/** Ngày thứ Hai đầu tuần của ngày yyyy-MM-dd. */
function dauTuan_(ngay) {
  var t = new Date(ngay + 'T00:00:00Z'), w = (t.getUTCDay() + 6) % 7;
  t.setUTCDate(t.getUTCDate() - w);
  return t.toISOString().slice(0, 10);
}

/* ================= Cổng gọi ================= */

/** Dùng chung cho doPost và google.script.run. */
function goi(fn, args) {
  fn = String(fn);
  if (/^(mod|gv)[A-Z][A-Za-z0-9]*$/.test(fn) && typeof globalThis[fn] === 'function') return globalThis[fn].apply(null, args || []);
  if (!/^[A-Za-z0-9]+$/.test(fn) || !Object.prototype.hasOwnProperty.call(API, fn)) throw new Error('Không có chức năng ' + fn);
  return API[fn].apply(null, args || []);
}

/** Mô-đun phụ: mỗi mô-đun có thể khai báo modDuLieu<Ten>_(hs, d) để gắn thêm dữ liệu vào d.mod.<Ten>. */
var MOD_DS = ['VaoMoi', 'ChuongMo', 'LinhVat', 'HuyHieuAn', 'Chuoi', 'ThuThach', 'Diem', 'TaTu', 'ThachDau', 'LoiNhan', 'KhieuNai', 'DacQuyen', 'KiemKhien', 'HopThu', 'Truyen', 'NopVo', 'CapNhat'];
/** Những em ĐÃ TỪNG vào app (đăng nhập / mở app / đã xem điểm / có lượt luyện / chọn linh vật / cổ vũ).
    Bảng lớp và bảng toàn trung tâm phía học sinh chỉ hiện tên + điểm các em này; em chưa vào ghi "Chưa đăng nhập", xếp cuối. */
function hsDaVao_() {
  var o = {};
  try {
    var p = PropertiesService.getScriptProperties().getProperties() || {};
    Object.keys(p).forEach(function (k) { var m = /^(VAO|DLX|DN)_(.+)$/.exec(k); if (m) o[m[2]] = 1; });
  } catch (e) { }
  try { docBang_(TAB.LUOT).forEach(function (r) { if (r[1]) o[String(r[1])] = 1; }); } catch (e) { }
  ['LinhVat', 'CoVu'].forEach(function (t) {
    try { var sh = SpreadsheetApp.getActive().getSheetByName(t); if (sh && sh.getLastRow() > 1) sh.getRange(2, 1, sh.getLastRow() - 1, 1).getValues().forEach(function (r) { if (r[0]) o[String(r[0])] = 1; }); } catch (e) { }
  });
  return o;
}

function modDuLieu_(hs, d) {
  var out = {};
  MOD_DS.forEach(function (ten) {
    var f = globalThis['modDuLieu' + ten + '_'];
    if (typeof f !== 'function') return;
    try { out[ten] = f(hs, d); } catch (e) { out[ten] = { loi: e.message }; }
  });
  return out;
}

/* ================= Tiện ích ================= */

function homNay_() { return Utilities.formatDate(new Date(), 'Asia/Ho_Chi_Minh', 'yyyy-MM-dd'); }
function gioNay_() { return Utilities.formatDate(new Date(), 'Asia/Ho_Chi_Minh', 'yyyy-MM-dd HH:mm:ss'); }

function bam_(s) {
  return Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, s, Utilities.Charset.UTF_8)
    .map(function (b) { return ('0' + (b & 255).toString(16)).slice(-2); }).join('');
}

function biMat_() {
  var p = PropertiesService.getScriptProperties(), k = p.getProperty('TOKEN_SECRET');
  if (!k) { k = Utilities.getUuid() + Utilities.getUuid(); p.setProperty('TOKEN_SECRET', k); }
  return k;
}

function kyToken_(ma, pinBam) {
  var sig = Utilities.computeHmacSha256Signature(ma + '|' + pinBam, biMat_());
  return ma + '.' + Utilities.base64EncodeWebSafe(sig).replace(/=+$/, '');
}

function boDau_(s) {
  return String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[đĐ]/g, 'd').toLowerCase().replace(/\s+/g, ' ').trim();
}

/** Học sinh còn học và đã có PIN: [{ma, hoTen, lop}] (đệm 5 phút). */
function hsDangHoc_() {
  var cache = CacheService.getScriptCache(), key = 'hsdh' + phienBanDuLieu_(), c = cache.get(key);
  if (c) return JSON.parse(c);
  var ds = docBang_(TAB.HS).filter(function (r) { return r[0] && r[4] && !/nghỉ|gộp/i.test(String(r[5])); })
    .map(function (r) { return { ma: String(r[0]), hoTen: String(r[1]).trim(), lop: String(r[2]).trim(), lops: cacLopCuaDong_(r) }; });
  try { cache.put(key, JSON.stringify(ds), 300); } catch (e) { }
  return ds;
}

/** Mọi em còn học (kể cả chưa có PIN) – cho lưới lớp, giáo viên, Zoom: [{ma, hoTen, lop, lops}] (đệm 5 phút). */
/* khoá sắp tên kiểu Việt: tên trước, rồi họ đệm */
function tenSapXep_(t) { var p = String(t || '').trim().split(/\s+/); return (p.pop() || '') + ' ' + p.join(' '); }

function hsConHoc_() {
  var cache = CacheService.getScriptCache(), key = 'hsch' + phienBanDuLieu_(), c = cache.get(key);
  if (c) return JSON.parse(c);
  var ds = docBang_(TAB.HS).filter(function (r) { return r[0] && !/nghỉ|gộp/i.test(String(r[5])); })
    .map(function (r) { return { ma: String(r[0]), hoTen: String(r[1]).trim(), lop: String(r[2]).trim(), lops: cacLopCuaDong_(r) }; });
  try { cache.put(key, JSON.stringify(ds), 300); } catch (e) { }
  return ds;
}

function timHs_(ma) {
  var r = docBang_(TAB.HS).filter(function (x) { return String(x[0]) === ma; })[0];
  return r ? { ma: String(r[0]), hoTen: String(r[1]), lop: String(r[2]), pinBam: String(r[4]), trangThai: String(r[5]), lops: cacLopCuaDong_(r) } : null;
}

/** Các lớp của 1 dòng HocSinh: cột CacLop (phẩy ngăn), luôn có lớp chính đứng đầu. */
function cacLopCuaDong_(r) {
  var chinh = String(r[2] || '').trim(), ds = chinh ? [chinh] : [];
  String(r[7] || '').split(',').forEach(function (l) {
    l = l.trim();
    if (l && !ds.some(function (x) { return lopBang_(x, l); })) ds.push(l);
  });
  return ds;
}

function lopBang_(a, b) { return boDau_(a) === boDau_(b); }

/** Em có học lớp này không (lớp chính hoặc lớp học thêm môn). */
function hsCoLop_(h, lop) {
  return (h.lops && h.lops.length ? h.lops : [h.lop]).some(function (l) { return lopBang_(l, lop); });
}

function auth_(token) {
  var ma = String(token || '').split('.')[0];
  var hs = ma && timHs_(ma);
  if (!hs || !hs.pinBam || /nghỉ|gộp/i.test(hs.trangThai) || kyToken_(ma, hs.pinBam) !== token) throw new Error('Phiên đăng nhập hết hạn, mời đăng nhập lại.');
  return hs;
}

function phienBanDuLieu_() {
  return PropertiesService.getScriptProperties().getProperty('DATA_VER') || '0';
}

/** HocTap của 1 em, có đệm theo phiên bản dữ liệu (đổi sau mỗi lần đồng bộ). */
function hocTapCuaHs_(ma) {
  var cache = CacheService.getScriptCache(), ver = phienBanDuLieu_(), c = cache.get('ht' + ver + ':' + ma);
  if (c) return JSON.parse(c);
  var all = {}, put = {};
  docBang_(TAB.HOCTAP).forEach(function (r) {
    if (!r[0]) return;
    (all[r[0]] = all[r[0]] || []).push({ lop: r[1], thang: r[2], tomTat: JSON.parse(r[4] || '{}'), chiTiet: JSON.parse(r[5] || '{}') });
  });
  Object.keys(all).forEach(function (m) {
    var v = JSON.stringify(all[m]);
    if (v.length < 90000) put['ht' + ver + ':' + m] = v;
  });
  try { cache.putAll(put, 21600); } catch (e) { }
  return all[ma] || [];
}

function expCuaHs_(ma) {
  var r = docBang_(TAB.EXP).filter(function (x) { return String(x[0]) === ma; })[0];
  return r ? { expHocTap: Number(r[3]) || 0, expLuyen: Number(r[4]) || 0, tong: Number(r[5]) || 0, cap: Number(r[6]) || 0,
    thangNay: Number(r[7]) || 0, chuoi: Number(r[8]) || 0, ngayLuyenCuoi: String(r[9] || ''), expDiemLop: Number(r[11]) || 0, expTaTu: Number(r[13]) || 0 } :
    { expHocTap: 0, expLuyen: 0, tong: 0, cap: 0, thangNay: 0, chuoi: 0, ngayLuyenCuoi: '', expDiemLop: 0, expTaTu: 0 };
}

/* ---------- Vé đề: đề đang làm được ký và gửi kèm về máy học sinh ----------
 * Bộ nhớ đệm trên máy chủ có thể mất khi máy chủ khởi động lại (làm đề lâu thì không nộp được).
 * Vé chứa mã HS, danh sách mã câu, giờ bắt đầu, tên đề + chữ ký HMAC; nộp bài thì dựng lại đề từ vé. */
var DE_HAN_GIAY = 7200;
function kyVeDe_(maLuot, o) {
  var du = encodeURIComponent(JSON.stringify(o));
  var sig = Utilities.base64EncodeWebSafe(Utilities.computeHmacSha256Signature('de|' + maLuot + '|' + du, biMat_())).replace(/=+$/, '');
  return du + '.' + sig;
}
function deTuVe_(maLuot, ve, hs) {
  if (!ve || typeof ve !== 'string' || ve.indexOf('.') < 0) return null;
  var cat = ve.lastIndexOf('.'), du = ve.slice(0, cat), sig = ve.slice(cat + 1);
  var dung = Utilities.base64EncodeWebSafe(Utilities.computeHmacSha256Signature('de|' + maLuot + '|' + du, biMat_())).replace(/=+$/, '');
  if (dung !== sig) return null;
  var o;
  try { o = JSON.parse(decodeURIComponent(du)); } catch (e) { return null; }
  if (!o || o.m !== hs.ma || !(Date.now() - Number(o.b) < DE_HAN_GIAY * 1000)) return null;
  var theoMa = {};
  nganHang_().forEach(function (c) { theoMa[c.MaCau] = c; });
  var cau = (o.c || []).map(function (m) { return theoMa[m]; }).filter(Boolean);
  if (!cau.length) return null;
  return { ma: o.m, chuong: o.n || '', cau: cau, bd: Number(o.b) };
}

function luotCuaHs_(ma) {
  return docBang_(TAB.LUOT).filter(function (r) { return String(r[1]) === ma; }).map(function (r) {
    var roi = null; try { roi = r[9] ? JSON.parse(String(r[9])) : null; } catch (e) { }
    return { maLuot: r[0], thoiGian: String(r[2]), de: r[3], soCau: Number(r[4]), soDung: Number(r[5]), giay: Number(r[6]), exp: Number(r[7]), tuNopRoi: !!(roi && roi.tuNop), roiLan: roi ? Number(roi.lan) || 0 : 0 };
  });
}

/** Đề đã nộp mà app gửi nộp lại (bấm 2 lần, mạng chậm rớt phản hồi): trả lại đúng kết quả đã lưu, không ghi thêm lượt, không cộng thêm EXP. Chưa nộp → null. */
function ketQuaDaNop_(hs, de, maLuot) {
  var r = docBang_(TAB.LUOT).filter(function (x) { return String(x[0]) === String(maLuot) && String(x[1]) === hs.ma; })[0];
  if (!r) return null;
  var ct = []; try { ct = JSON.parse(r[8] || '[]'); } catch (e) { }
  var theoMa = {}; ct.forEach(function (x) { theoMa[String(x[0])] = x; });
  var moi = expCuaHs_(hs.ma), exp = Number(r[7]) || 0;
  return { soCau: Number(r[4]), soDung: Number(r[5]), exp: exp, lyDo: 'Máy đã nhận bài này rồi, đây là kết quả của em (không cộng EXP lần nữa)', giay: Number(r[6]),
    ketQua: de.cau.map(function (c) { var x = theoMa[String(c.MaCau)] || []; return { maCau: c.MaCau, diem: Number(x[2]) || 0, dapAn: c.DapAn, loiGiai: c.LoiGiai || '', traLoi: x[1] || '' }; }),
    phatRoi: 0, expGoc: exp, roiLan: 0, tongExp: moi.tong, cap: moi.cap, lenCap: false, thachDau: null };
}

function nganHang_() {
  var cache = CacheService.getScriptCache(), key = 'bank' + phienBanDuLieu_(), c = cache.get(key);
  if (c) return JSON.parse(c);
  var soPhan = Number(cache.get(key + '_n')) || 0;
  if (soPhan) {
    var ks = [];
    for (var j = 0; j < soPhan; j++) ks.push(key + '_' + j);
    var got = cache.getAll(ks), ghep = '', du = true;
    ks.forEach(function (k) { if (got[k] == null) du = false; else ghep += got[k]; });
    if (du) { try { return JSON.parse(ghep); } catch (e) { } }
  }
  var h = HEADERS.NganHangCau;
  var bank = docBang_(TAB.CAU).filter(function (r) { return r[0]; }).map(function (r) {
    var o = {};
    h.forEach(function (k, i) { o[k] = r[i]; });
    return o;
  });
  var v = JSON.stringify(bank);
  try {
    if (v.length < 90000) cache.put(key, v, 21600);
    else if (v.length < 2400000) {
      var phan = {}, n = Math.ceil(v.length / 90000);
      for (var i = 0; i < n; i++) phan[key + '_' + i] = v.slice(i * 90000, (i + 1) * 90000);
      phan[key + '_n'] = String(n);
      cache.putAll(phan, 21600);
    }
  } catch (e) { }
  return bank;
}

/** Cập nhật dòng Exp của 1 em ngay sau khi nộp bài (đồng bộ tối sẽ tính lại từ đầu). */
function capNhatExpSauLuot_(hs, them, hn, cfg) {
  var sh = SpreadsheetApp.getActive().getSheetByName(TAB.EXP);
  var f = sh.getRange('A:A').createTextFinder(hs.ma).matchEntireCell(true).findNext();
  var ngays = luotCuaHs_(hs.ma).filter(function (l) { return !l.tuNopRoi; }).map(function (l) { return l.thoiGian.slice(0, 10); });
  var chuoi = chuoiNgay_(ngays, hn), heSo = soCH_(cfg, 'CAP_HE_SO');
  if (f) {
    var row = f.getRow(), v = sh.getRange(row, 1, 1, HEADERS.Exp.length).getValues()[0];
    var luyen = (Number(v[4]) || 0) + them, tong = Math.max(0, (Number(v[3]) || 0) + luyen + (Number(v[11]) || 0) + (Number(v[13]) || 0));
    sh.getRange(row, 5, 1, 7).setValues([[luyen, tong, capTuExp_(tong, heSo).cap, (Number(v[7]) || 0) + them, chuoi, hn, gioNay_()]]);
  } else {
    sh.appendRow([hs.ma, hs.hoTen, hs.lop, 0, them, them, capTuExp_(them, heSo).cap, them, chuoi, hn, gioNay_(), 0, 0, 0]);
  }
}

/* ================= API ================= */

var API = {
  /** Danh sách lớp để chọn khi đăng nhập (chỉ tên lớp). */
  dsLop: function () {
    var m = {};
    hsDangHoc_().forEach(function (h) { (h.lops || [h.lop]).forEach(function (l) { if (l) m[l] = 1; }); });
    return Object.keys(m).sort();
  },

  /** Gợi ý tối đa 5 tên trong lớp khớp chữ đã gõ (ít nhất 2 từ, không cần dấu) để không lộ sĩ số lớp. */
  goiYTen: function (lop, chu) {
    var q = boDau_(chu);
    if (q.split(' ').length < 2) return [];
    var ds = hsDangHoc_().filter(function (h) { return hsCoLop_(h, String(lop || '')); });
    var dem = {};
    ds.forEach(function (h) { var k = boDau_(h.hoTen); dem[k] = (dem[k] || 0) + 1; });
    return ds.filter(function (h) {
      var t = boDau_(h.hoTen);
      return t.indexOf(q) === 0 || t.indexOf(' ' + q) >= 0;
    }).slice(0, 5).map(function (h) {
      return { ma: h.ma, ten: h.hoTen + (dem[boDau_(h.hoTen)] > 1 ? ' (' + h.ma + ')' : '') };
    });
  },

  dangNhap: function (ma, pin) {
    ma = String(ma || '').trim().toUpperCase();
    var cache = CacheService.getScriptCache(), kSai = 'sai:' + ma, sai = Number(cache.get(kSai) || 0);
    if (sai >= 5) throw new Error('Nhập sai quá nhiều lần, thử lại sau 30 phút.');
    var hs = timHs_(ma);
    if (!hs || !hs.pinBam || /nghỉ|gộp/i.test(hs.trangThai) || bam_(ma + ':' + String(pin || '').trim()) !== hs.pinBam) {
      cache.put(kSai, String(sai + 1), 1800);
      throw new Error('Sai mã học sinh hoặc mã PIN.');
    }
    cache.remove(kSai);
    try { var pDn = PropertiesService.getScriptProperties(); if (!pDn.getProperty('DN_' + ma)) pDn.setProperty('DN_' + ma, gioNay_()); } catch (e) { }
    return { token: kyToken_(ma, hs.pinBam), ma: ma, hoTen: hs.hoTen };
  },

  layDuLieu: function (token) {
    var hs = auth_(token), cfg = docCauHinh_();
    var ht = hocTapCuaHs_(hs.ma), exp = expCuaHs_(hs.ma), luot = luotCuaHs_(hs.ma), hn = homNay_();
    var homNay = luot.filter(function (l) { return l.thoiGian.slice(0, 10) === hn; });
    var expHomNay = homNay.reduce(function (s, l) { return s + l.exp; }, 0);
    var tongDung = luot.reduce(function (s, l) { return s + l.soDung; }, 0);
    var capInfo = capTuExp_(exp.tong, soCH_(cfg, 'CAP_HE_SO'));
    var chuong = {}, monCh = {}, baiCh = {};
    (typeof nganHangHs_ === 'function' ? nganHangHs_(hs) : nganHang_()).forEach(function (c) {
      if (String(c.Bat).toUpperCase() !== 'FALSE' && c.Chuong) {
        chuong[c.Chuong] = (chuong[c.Chuong] || 0) + 1;
        var m = monCh[c.Chuong] = monCh[c.Chuong] || {}, mc = monCau_(c); m[mc] = (m[mc] || 0) + 1;
        if (c.Bai) { var bb = baiCh[c.Chuong] = baiCh[c.Chuong] || {}; bb[c.Bai] = (bb[c.Bai] || 0) + 1; }
      }
    });
    var monChinh = function (k) { var m = monCh[k] || {}, best = 'Vật lý', n = 0; Object.keys(m).forEach(function (x) { if (m[x] > n) { n = m[x]; best = x; } }); return best; };
    var toiDa = soCH_(nuocRutCfg_(cfg, hs.ma, hn, luot), 'EXP_LUYEN_TOI_DA_NGAY');
    var d = {
      ver: APP_VER, homNay: hn, hs: { ma: hs.ma, hoTen: hs.hoTen, lop: hs.lop, lops: hs.lops || [hs.lop] },
      exp: exp, cap: capInfo,
      hocTap: ht.sort(function (a, b) { return a.thang < b.thang ? 1 : -1; }),
      chuong: Object.keys(chuong).sort().map(function (k) {
        var bb = baiCh[k] || {};
        return { ten: k, soCau: chuong[k], mon: monChinh(k),
          bai: Object.keys(bb).sort(function (x, y) { return (parseInt(x.replace(/\D+/, ''), 10) || 0) - (parseInt(y.replace(/\D+/, ''), 10) || 0) || (x < y ? -1 : 1); })
            .map(function (b) { return { ten: b, soCau: bb[b] }; }) };
      }),
      nhiemVu: [
        { ten: 'Làm 1 đề hôm nay', xong: homNay.length > 0 },
        { ten: 'Đúng từ 8/10 câu trong 1 đề', xong: homNay.some(function (l) { return l.soDung >= 8; }) },
        { ten: 'Nhận đủ ' + toiDa + ' EXP luyện đề', xong: expHomNay >= toiDa }
      ],
      expHomNay: expHomNay, expToiDaNgay: toiDa,
      huyHieu: tinhHuyHieu_(ht, { chuoi: exp.chuoi, cap: capInfo.cap }, tongDung),
      lichSuLuyen: luot.slice(-20).reverse()
    };
    try { d.deGiao = typeof deGiaoCuaHs_ === 'function' ? deGiaoCuaHs_(hs, luot) : []; } catch (e) { d.deGiao = []; }
    d.mod = modDuLieu_(hs, d);
    /* giờ khoá sắp tới hôm nay (mốc thời gian tuyệt đối) để app nhắc trước 10 phút */
    try { var gk = gameKhoaNay_(hs.lops && hs.lops.length ? hs.lops : [hs.lop]); d.gioHocLuc = gk.sau >= 0 ? Date.now() + gk.sau * 1000 : 0; } catch (e) { d.gioHocLuc = 0; }
    return d;
  },

  layDe: function (token, chuong) {
    var hs = auth_(token);
    /* giờ học: khoá tự luyện và thách đấu; đề cô giao (@giao:) vẫn làm được (cô My yêu cầu 2/1/2027) */
    if (String(chuong || '').indexOf('@giao:') !== 0) chanGioHoc_(hs);
    var dkMax = Number(docCauHinh_()['LUYEN_DO_KHO_TOI_DA']) || 0, bank = typeof nganHangHs_ === 'function' ? nganHangHs_(hs) : nganHang_();
    if (dkMax) { var de_ = bank.filter(function (c) { return !(Number(c.DoKho) > dkMax); }); if (de_.length >= 10) bank = de_; }
    var giao = String(chuong || '').indexOf('@giao:') === 0 && typeof kdCauDeGiao_ === 'function' ? kdCauDeGiao_(hs, String(chuong).slice(6)) : null;
    if (!giao && String(chuong || '').indexOf('@td:') === 0 && typeof thdCauDe_ === 'function') giao = thdCauDe_(hs, String(chuong).slice(4));
    if (!giao) datUuTienCau_(hs.ma);
    var cau = giao ? giao.cau : chonCau_(bank, chuong || '', 10, Math.random);
    CAU_UU_TIEN_ = null;
    if (!cau.length) throw new Error('Chưa có câu hỏi cho chương này.');
    var maLuot = 'L' + Utilities.getUuid().replace(/-/g, '').slice(0, 10);
    var nhanDe = giao ? giao.nhan : nhanPhan_(chuong);
    var bd = Date.now();
    CacheService.getScriptCache().put('de:' + maLuot, JSON.stringify({ ma: hs.ma, chuong: nhanDe, cau: cau, bd: bd }), 7200);
    return {
      maLuot: maLuot, chuong: nhanDe || 'Tổng hợp', phut: giao && giao.phut ? giao.phut : 0, giao: !!(giao && !/\[TD[0-9A-F]+\]$/.test(giao.nhan)), roiToiDa: giao && giao.roi ? giao.roi : 0, ve: kyVeDe_(maLuot, { m: hs.ma, c: cau.map(function (c) { return c.MaCau; }), b: bd, n: nhanDe }),
      cau: cau.map(function (c) {
        var o = { maCau: c.MaCau, loai: c.Loai, de: c.De, luaChon: c.LuaChon ? JSON.parse(c.LuaChon) : [], anh: c.Anh ? String(c.Anh).split(';') : [] };
        return typeof modDeGuiCau_ === 'function' ? modDeGuiCau_(c, o) : o;
      })
    };
  },

  /** roi (mọi đề: giao, thách đấu, tự luyện): { lan, giay, tuNop } — số lần học sinh rời bài (chuyển tab, thu nhỏ, tắt màn hình) do trình duyệt báo. */
  nopBai: function (token, maLuot, traLoi, ve, roi, tgCau) {
    var hs = auth_(token), cache = CacheService.getScriptCache(), raw = cache.get('de:' + maLuot);
    var de = raw ? JSON.parse(raw) : deTuVe_(maLuot, ve, hs);
    if (!de) throw new Error('Đề đã nộp hoặc đã hết hạn.');
    if (de.ma !== hs.ma) throw new Error('Đề không thuộc tài khoản này.');
    var cu = ketQuaDaNop_(hs, de, maLuot);
    if (cu) { cache.remove('de:' + maLuot); return cu; }
    cache.remove('de:' + maLuot);
    traLoi = traLoi || {};
    var cfg = docCauHinh_(), giay = Math.round((Date.now() - de.bd) / 1000);
    var ketQua = de.cau.map(function (c) {
      return { maCau: c.MaCau, diem: chamCau_(c, traLoi[c.MaCau]), dapAn: c.DapAn, loiGiai: c.LoiGiai || '', traLoi: traLoi[c.MaCau] || '' };
    });
    var diem = ketQua.reduce(function (s, k) { return s + k.diem; }, 0);
    var soDung = Math.round(diem * 100) / 100;
    var lock = LockService.getScriptLock();
    lock.waitLock(20000);
    try {
      var vuaNop = ketQuaDaNop_(hs, de, maLuot);   /* 2 lần nộp chạy cùng lúc */
      if (vuaNop) return vuaNop;
      var hn = homNay_();
      var daCo = luotCuaHs_(hs.ma).filter(function (l) { return l.thoiGian.slice(0, 10) === hn; })
        .reduce(function (s, l) { return s + l.exp; }, 0);
      /* câu trả lời lướt (dưới GIAY_LUOT_CAU giây, mặc định 2): vẫn chấm đúng/sai nhưng không cộng EXP; quá nửa đề lướt → 0 EXP */
      var luot = typeof demCauLuot_ === 'function' ? demCauLuot_(ketQua, tgCau, soCH_(cfg, 'GIAY_LUOT_CAU') || 2) : { diemExp: diem, so: 0 };
      var e = tinhExpLuot_(luot.diemExp, de.cau.length, giay, daCo, nuocRutCfg_(cfg, hs.ma, hn)), phatRoi = 0, expGoc = e.exp;
      if (/\[TD[0-9A-F]+\]\s*$/.test(String(de.chuong || ''))) e = { exp: 0, lyDo: 'Thách đấu chỉ cộng EXP khi thắng (+' + soCH_(cfg, 'TD_EXP_THANG') + ')' };
      else if (luot.so * 2 > de.cau.length) e = { exp: 0, lyDo: 'Em lướt quá nhanh ' + luot.so + '/' + de.cau.length + ' câu nên lượt này không tính EXP' };
      else if (luot.so && e.exp && !e.lyDo) e.lyDo = luot.so + ' câu em trả lời quá nhanh (dưới ' + (soCH_(cfg, 'GIAY_LUOT_CAU') || 2) + ' giây) không được cộng EXP';
      expGoc = e.exp;
      if (roi && typeof roi === 'object' && Number(roi.lan) > 0) {
        phatRoi = phatRoiBai_(Math.min(999, Number(roi.lan)), cfg);
        e = { exp: Math.max(0, e.exp - phatRoi), lyDo: e.lyDo };   /* trừ nhiều hơn EXP bài này thì về 0, không âm */
      }
      var capCu = expCuaHs_(hs.ma).cap;
      var roiS = '';
      if (roi && typeof roi === 'object' && (Number(roi.lan) > 0 || roi.tuNop)) {
        roiS = JSON.stringify({ lan: Math.max(0, Math.min(999, Math.round(Number(roi.lan) || 0))), giay: Math.max(0, Math.min(86400, Math.round(Number(roi.giay) || 0))), tuNop: !!roi.tuNop });
        var shL = SpreadsheetApp.getActive().getSheetByName(TAB.LUOT);
        if (shL && typeof damBaoTieuDe_ === 'function') damBaoTieuDe_(shL, HEADERS.LuotLuyen);
      }
      themDong_(TAB.LUOT, [[maLuot, hs.ma, gioNay_(), de.chuong || 'Tổng hợp', de.cau.length, soDung, giay, e.exp,
        JSON.stringify(ketQua.map(function (k) { return [k.maCau, k.traLoi, k.diem]; }))].concat(roiS ? [roiS] : [])]);
      capNhatExpSauLuot_(hs, e.exp, hn, cfg);
      if (typeof tbSauNop_ === 'function') try { tbSauNop_(hs, de, soDung, roiS ? JSON.parse(roiS) : null); } catch (e2) { }
      var td = null;
      /* thách đấu: rời bài từ lần 2, mỗi lần trừ 1 câu đúng khi tính thắng thua (không cho ra ngoài tra đáp án) */
      var dungTD = Math.max(0, soDung - (roi && Number(roi.lan) > 1 ? Math.min(999, Number(roi.lan)) - 1 : 0));
      if (typeof thdSauNop_ === 'function') try { td = thdSauNop_(hs, de, dungTD, giay, maLuot); } catch (e3) { Logger.log('thdSauNop_: ' + e3.message); }
      if (typeof ttSauLuot_ === 'function') try { ttSauLuot_(hs); } catch (e) { Logger.log('ttSauLuot_: ' + e.message); }
      var moi = expCuaHs_(hs.ma);
      return { soCau: de.cau.length, soDung: soDung, exp: e.exp, lyDo: e.lyDo, giay: giay, ketQua: ketQua, phatRoi: phatRoi, expGoc: expGoc, roiLan: roi ? Number(roi.lan) || 0 : 0,
        tongExp: moi.tong, cap: moi.cap, lenCap: moi.cap > capCu, thachDau: td };
    } finally {
      lock.releaseLock();
    }
  },

  xepHang: function (token, loai, lop) {
    var hs = auth_(token), cache = CacheService.getScriptCache();
    loai = ['tuan', 'thang', 'tong'].indexOf(loai) >= 0 ? loai : 'tuan';
    var key = 'xh' + phienBanDuLieu_() + ':' + loai, c = cache.get(key), ds;
    if (c) ds = JSON.parse(c);
    else {
      var nghi = {};
      docBang_(TAB.HS).forEach(function (r) { if (/nghỉ|gộp/i.test(String(r[5]))) nghi[r[0]] = 1; });
      var exp = docBang_(TAB.EXP).filter(function (r) { return r[0] && !nghi[r[0]]; });
      if (loai === 'tuan') {
        var dt = dauTuan_(homNay_()), m = {};
        docBang_(TAB.LUOT).forEach(function (r) { if (String(r[2]).slice(0, 10) >= dt) m[r[1]] = (m[r[1]] || 0) + (Number(r[7]) || 0); });
        ds = exp.map(function (r) { return [String(r[0]), r[1], r[2], m[r[0]] || 0, Number(r[6]) || 0]; });
      } else {
        var col = loai === 'thang' ? 7 : 5;
        ds = exp.map(function (r) { return [String(r[0]), r[1], r[2], Number(r[col]) || 0, Number(r[6]) || 0]; });
      }
      ds = ds.filter(function (r) { return r[3] > 0; }).sort(function (a, b) { return b[3] - a[3]; });
      try { cache.put(key, JSON.stringify(ds), 60); } catch (e) { }   /* 60 giây: số EXP vừa nộp bài ở trang Tôi khớp bảng nhanh hơn (trước là 5 phút) */
    }
    var deoHH = typeof hhDeoDoc_ === 'function' ? hhDeoDoc_() : {};
    function bang(list) {
      var toi = -1;
      list.forEach(function (r, i) { if (r[0] === hs.ma) toi = i; });
      return {
        top: list.slice(0, 20).map(function (r, i) {
          var lv = '';
          try { if (typeof modLinhVatCongKhai_ === 'function') lv = modLinhVatCongKhai_(r[0]) || ''; } catch (e) { }
          return { hang: i + 1, ma: r[0], hoTen: r[1], lop: r[2], diem: r[3], cap: r[4], linhVat: lv, laToi: r[0] === hs.ma, hh: deoHH[r[0]] || '' };
        }),
        hangToi: toi + 1, diemToi: toi >= 0 ? list[toi][3] : 0, tong: list.length
      };
    }
    /* "Lớp em" = các bạn trong MỘT lớp em đang chọn (em học nhiều lớp thì chọn từng lớp; mặc định lớp chính).
       Trước v0.9.1 gộp mọi lớp em học → em học cả Lý và Hoá Sinh thấy gần gấp đôi sĩ số. */
    var cacLop = hs.lops && hs.lops.length ? hs.lops : [hs.lop];
    var chon = cacLop.filter(function (l) { return lop && lopBang_(l, lop); })[0] || hs.lop || cacLop[0];
    var cung = {};
    hsConHoc_().forEach(function (h) { if (hsCoLop_(h, chon)) cung[h.ma] = 1; });
    cung[hs.ma] = 1;
    var vao = hsDaVao_(); vao[hs.ma] = 1;
    ds = ds.filter(function (r) { return vao[r[0]] && (!/^TN\d/.test(r[0]) || r[0] === hs.ma); });   /* tài khoản thử nghiệm TNxxx không lên bảng */
    var bl = bang(ds.filter(function (r) { return cung[r[0]]; }));
    bl.siSo = Object.keys(cung).filter(function (m) { return vao[m]; }).length;
    bl.chuaVao = Object.keys(cung).length - bl.siSo;
    /* bạn trong lớp chưa từng vào app: vẫn hiện tên + quả trứng ở cuối bảng, không xếp hạng, không hiện điểm */
    var hsCH = hsConHoc_(), xep = function (a, b) { return a.lop === b.lop ? tenSapXep_(a.hoTen).localeCompare(tenSapXep_(b.hoTen), 'vi') : a.lop.localeCompare(b.lop, 'vi'); };
    bl.an = hsCH.filter(function (h) { return cung[h.ma] && !vao[h.ma] && !/^TN\d/.test(h.ma); }).map(function (h) { return { hoTen: h.hoTen, lop: chon }; }).sort(xep);
    var tc = bang(ds);
    tc.an = [];   /* bảng Toàn trung tâm không liệt kê các bạn chưa đăng nhập */
    return { loai: loai, lopChon: chon, cacLop: cacLop, lop: bl, tatCa: tc };
  }
};

if (typeof module !== 'undefined') {
  module.exports = Object.assign(module.exports || {}, { chamCau_: chamCau_, tinhExpLuot_: tinhExpLuot_, chonCau_: chonCau_,
    tinhHuyHieu_: tinhHuyHieu_, dauTuan_: dauTuan_, soTLN_: soTLN_, API: API, goi: goi, modDuLieu_: modDuLieu_, boDau_: boDau_ });
}

/* ===== QuanLy.gs ===== */
/**
 * App Học Tập – Phần 3: công cụ quản lý cho thầy (chạy từ menu "App Học Tập" trong Sheet database).
 * Dán cùng project với Code.gs và Api.gs.
 */

/* ================= Hàm thuần ================= */

/** PIN 4 chữ số từ chuỗi ngẫu nhiên (hex), cho học sinh dễ nhớ. */
function pinTuHex_(hex) {
  var n = parseInt(String(hex).replace(/[^0-9a-f]/gi, '').slice(0, 12), 16);
  return ('0000' + (n % 10000)).slice(-4);
}

/**
 * Tổng quan lớp: mỗi em 1 dòng, lấy tháng gần nhất, kèm cảnh báo.
 * hocTap: dòng HocTap; exp: dòng Exp; hsRows: dòng HocSinh; homNay: yyyy-MM-dd.
 */
function tongQuan_(hocTap, exp, hsRows, homNay) {
  var nghi = {};
  hsRows.forEach(function (r) { if (/nghỉ|gộp/i.test(String(r[5]))) nghi[r[0]] = 1; });
  var theoHs = {};
  hocTap.forEach(function (r) {
    if (!r[0] || nghi[r[0]]) return;
    (theoHs[r[0]] = theoHs[r[0]] || []).push({ lop: r[1], thang: r[2], hoTen: r[3], t: JSON.parse(r[4] || '{}') });
  });
  var ex = {};
  exp.forEach(function (r) { ex[r[0]] = r; });
  function tru(d, n) { var t = new Date(d + 'T00:00:00Z'); t.setUTCDate(t.getUTCDate() - n); return t.toISOString().slice(0, 10); }
  var moc7 = tru(homNay, 7);
  var out = Object.keys(theoHs).map(function (ma) {
    var ds = theoHs[ma].sort(function (a, b) { return a.thang < b.thang ? 1 : -1; });
    var m = ds[0], t = m.t, truoc = ds[1] ? ds[1].t : null;
    var tinh = (t.soBuoi || 0) - (t.coPhep || 0);
    var cc = tinh > 0 ? Math.round(((t.coMat || 0) + (t.muon || 0)) / tinh * 100) : '';
    var vo = t.vo || {};
    var e = ex[ma] || [];
    var canh = [];
    if ((t.vang || 0) >= 2) canh.push('Vắng ' + t.vang + ' buổi');
    if (typeof t.btvnTB === 'number' && t.btvnTB < 50) canh.push('BTVN ' + t.btvnTB + '%');
    if ((vo.chuaNop || 0) + (vo.thieu || 0) >= 2) canh.push('Vở thiếu/chưa nộp ' + ((vo.chuaNop || 0) + (vo.thieu || 0)));
    ['kt15TB', 'kt50TB'].forEach(function (k) {
      if (truoc && typeof t[k] === 'number' && typeof truoc[k] === 'number' && truoc[k] - t[k] >= 2) {
        canh.push((k === 'kt15TB' ? 'KT15' : 'KT50') + ' giảm ' + Math.round((truoc[k] - t[k]) * 100) / 100);
      }
    });
    var ngayLuyen = String(e[9] || '');
    if (ngayLuyen && ngayLuyen < moc7) canh.push('Bỏ luyện đề từ ' + ngayLuyen);
    return [m.lop, ma, m.hoTen, m.thang, cc, t.vang || 0, t.btvnTB == null ? '' : t.btvnTB, (vo.chuaNop || 0) + (vo.thieu || 0),
      t.kt15TB == null ? '' : t.kt15TB, t.kt50TB == null ? '' : t.kt50TB, Number(e[7]) || 0, Number(e[5]) || 0, Number(e[6]) || 0,
      ngayLuyen, canh.length, canh.join('; ')];
  });
  return out.sort(function (a, b) { return a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : b[14] - a[14] || (a[2] < b[2] ? -1 : 1); });
}

/** Gộp mã cũ vào mã giữ lại: đổi mã trong BiDanh và LuotLuyen. Trả số dòng đã đổi. */
function gopMaTrongBang_(rows, cot, maCu, maGiu) {
  var n = 0;
  rows.forEach(function (r) { if (String(r[cot]) === maCu) { r[cot] = maGiu; n++; } });
  return n;
}

/* ================= Menu: PIN ================= */

function capPinChuaCo() {
  var ui = SpreadsheetApp.getUi();
  var lop = ui.prompt('Cấp PIN', 'Nhập tên lớp (để trống = mọi lớp). Chỉ cấp cho em CHƯA có PIN.', ui.ButtonSet.OK_CANCEL);
  if (lop.getSelectedButton() !== ui.Button.OK) return;
  phatPin_(function (r) { return !r[4] && (!lop.getResponseText().trim() || chuanChu_(r[2]) === chuanChu_(lop.getResponseText())); });
}

function datLaiPin() {
  var ui = SpreadsheetApp.getUi();
  var r = ui.prompt('Đặt lại PIN', 'Nhập mã học sinh (VD: HS0012). Có thể nhập nhiều mã, cách nhau dấu phẩy.', ui.ButtonSet.OK_CANCEL);
  if (r.getSelectedButton() !== ui.Button.OK) return;
  var ds = r.getResponseText().toUpperCase().split(/[\s,;]+/).filter(String);
  phatPin_(function (x) { return ds.indexOf(String(x[0])) >= 0; });
}

/** Cấp PIN mới cho các dòng HocSinh thoả điều kiện, rồi mở phiếu in. PIN không lưu dạng chữ. */
function phatPin_(chon) {
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  var phieu = [];
  try {
    var sh = SpreadsheetApp.getActive().getSheetByName(TAB.HS);
    if (sh.getLastRow() < 2) return thongBao_('Chưa có học sinh. Chạy "Đồng bộ ngay" trước.');
    var rg = sh.getRange(2, 1, sh.getLastRow() - 1, HEADERS.HocSinh.length), v = rg.getValues();
    v.forEach(function (r) {
      if (!r[0] || /nghỉ|gộp/i.test(String(r[5])) || !chon(r)) return;
      var pin = pinTuHex_(Utilities.getUuid());
      r[4] = bam_(String(r[0]) + ':' + pin);
      phieu.push({ ma: String(r[0]), hoTen: String(r[1]), lop: String(r[7] || r[2]), pin: pin });
    });
    if (!phieu.length) return thongBao_('Không có em nào cần cấp PIN.');
    sh.getRange(2, 5, v.length, 1).setValues(v.map(function (r) { return [r[4]]; }));
  } finally {
    lock.releaseLock();
  }
  var link = String(docCauHinh_()['LINK_APP'] || '');
  SpreadsheetApp.getUi().showModalDialog(HtmlService.createHtmlOutput(phieuHtml_(phieu, link)).setWidth(900).setHeight(640),
    'Phiếu PIN (' + phieu.length + ' em) – in ngay, PIN không được lưu lại');
}

function phieuHtml_(phieu, link) {
  function e(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  return '<style>body{font-family:Arial,sans-serif;margin:8px}.g{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}' +
    '.p{border:1px dashed #555;border-radius:8px;padding:10px;page-break-inside:avoid}.p b{font-size:15px}.pin{font-size:22px;letter-spacing:3px;font-weight:bold}' +
    '.no{margin-bottom:10px}@media print{.no{display:none}}</style>' +
    '<div class="no"><button onclick="window.print()">🖨 In phiếu</button> Đóng cửa sổ này là PIN không xem lại được (chỉ đặt lại được).</div><div class="g">' +
    phieu.map(function (p) {
      return '<div class="p"><b>' + e(p.hoTen) + '</b><br>' + e(p.lop) + '<br>Mã: <b>' + e(p.ma) + '</b><br>PIN: <span class="pin">' + e(p.pin) + '</span>' +
        (link ? '<br><small>' + e(link) + '</small>' : '') + '</div>';
    }).join('') + '</div>';
}

/* ================= Menu: gộp mã, nghỉ học ================= */

function gopHaiMa() {
  var ui = SpreadsheetApp.getUi();
  var r = ui.prompt('Gộp 2 mã', 'Nhập: MÃ_BỎ, MÃ_GIỮ (VD: HS0071, HS0037). Lịch sử luyện đề và bí danh của MÃ_BỎ chuyển sang MÃ_GIỮ.', ui.ButtonSet.OK_CANCEL);
  if (r.getSelectedButton() !== ui.Button.OK) return;
  var p = r.getResponseText().toUpperCase().split(/[\s,;]+/).filter(String);
  if (p.length !== 2 || p[0] === p[1]) return ui.alert('Cần đúng 2 mã khác nhau.');
  var kq = gopMa_(p[0], p[1]);
  ui.alert(kq);
}

function gopMa_(maBo, maGiu) {
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var ss = SpreadsheetApp.getActive(), hs = ss.getSheetByName(TAB.HS);
    var hv = hs.getRange(2, 1, Math.max(1, hs.getLastRow() - 1), HEADERS.HocSinh.length).getValues();
    var iBo = -1, iGiu = -1;
    hv.forEach(function (x, i) { if (String(x[0]) === maBo) iBo = i; if (String(x[0]) === maGiu) iGiu = i; });
    if (iBo < 0 || iGiu < 0) return 'Không thấy mã ' + (iBo < 0 ? maBo : maGiu) + '.';
    var thangBo = {}, trung = [];
    docBang_(TAB.HOCTAP).forEach(function (r) { if (String(r[0]) === maBo) thangBo[r[2]] = 1; });
    docBang_(TAB.HOCTAP).forEach(function (r) { if (String(r[0]) === maGiu && thangBo[r[2]] && trung.indexOf(r[2]) < 0) trung.push(r[2]); });
    if (trung.length) return 'Không gộp: hai mã cùng có số liệu tháng ' + trung.join(', ') + ', có thể là 2 em khác nhau.';
    var n = 0;
    [[TAB.BIDANH, 3], [TAB.LUOT, 1]].forEach(function (t) {
      var sh = ss.getSheetByName(t[0]);
      if (sh.getLastRow() < 2) return;
      var rg = sh.getRange(2, 1, sh.getLastRow() - 1, HEADERS[t[0]].length), v = rg.getValues();
      var k = gopMaTrongBang_(v, t[1], maBo, maGiu);
      if (k) { rg.setValues(v); n += k; }
    });
    hs.getRange(iBo + 2, 6).setValue('Đã gộp vào ' + maGiu);
    hs.getRange(iBo + 2, 5).setValue('');
  } finally {
    lock.releaseLock();
  }
  var d = dongBo_();
  return 'Đã gộp ' + maBo + ' → ' + maGiu + ' (' + n + ' dòng). ' + d.tomTat;
}

function danhDauNghi() {
  var ui = SpreadsheetApp.getUi();
  var r = ui.prompt('Đánh dấu nghỉ học', 'Nhập mã học sinh (nhiều mã cách nhau dấu phẩy). Em nghỉ học không đăng nhập được và không hiện trong xếp hạng.', ui.ButtonSet.OK_CANCEL);
  if (r.getSelectedButton() !== ui.Button.OK) return;
  var ds = r.getResponseText().toUpperCase().split(/[\s,;]+/).filter(String);
  var sh = SpreadsheetApp.getActive().getSheetByName(TAB.HS), v = sh.getRange(2, 1, Math.max(1, sh.getLastRow() - 1), 6).getValues(), n = 0;
  v.forEach(function (x, i) { if (ds.indexOf(String(x[0])) >= 0) { sh.getRange(i + 2, 6).setValue('Nghỉ học'); n++; } });
  ui.alert('Đã đánh dấu ' + n + ' em nghỉ học.');
}

if (typeof module !== 'undefined') {
  module.exports = Object.assign(module.exports || {}, { pinTuHex_: pinTuHex_, tongQuan_: tongQuan_, gopMaTrongBang_: gopMaTrongBang_ });
}

/* ===== ModChuoi.gs ===== */
/**
 * Mô-đun C: Bản đồ nhiệt + giữ chuỗi (thẻ đóng băng).
 * Tab mới: DongBang (MaHS, Ngay, TuanBatDau, ThoiGian), cột ngày để dạng chữ.
 * Quy tắc: mỗi tuần (bắt đầu thứ Hai) có 1 thẻ. Lỡ ĐÚNG 1 ngày (ngày liền trước và liền sau đều có luyện/đóng băng)
 * và tuần của ngày lỡ còn thẻ thì dùng thẻ. Lỡ 2 ngày liên tiếp thì đứt chuỗi.
 * Hôm nay chưa luyện không tính là lỡ.
 * Ngày luyện = có ít nhất 1 lượt trong LuotLuyen (giống chuoiNgay_ của lõi).
 */
var CHUOI_THE_TUAN = 1;
var CHUOI_TAB = 'DongBang';
var CHUOI_TIEUDE = ['MaHS', 'Ngay', 'TuanBatDau', 'ThoiGian'];
var CHUOI_SO_TUAN = 12;

function chuoiLech_(ngay, n) {
  var t = new Date(ngay + 'T00:00:00Z');
  t.setUTCDate(t.getUTCDate() + n);
  return t.toISOString().slice(0, 10);
}

/** Thuần: hd = {ngày: 1} những ngày có luyện; dongBang = [ngày đã đóng băng]; thuong = số vé giữ chuỗi (thưởng chuỗi 10 ngày) còn dùng được.
 *  Hết thẻ tuần thì dùng vé thưởng. Trả {chuoi, cuu:[ngày cần dùng thẻ], theConTuan, theThuong}. */
function chuoiTinh_(hd, dongBang, homNay, soThe, thuong) {
  soThe = soThe == null ? CHUOI_THE_TUAN : soThe;
  var thuongCon = Math.max(0, Number(thuong) || 0);
  var db = {}, dung = {};
  dongBang.forEach(function (d) { if (!db[d]) { db[d] = 1; var w = dauTuan_(d); dung[w] = (dung[w] || 0) + 1; } });
  function co(d) { return !!(hd[d] || db[d]); }
  var cuu = [], chuoi = 0, c = co(homNay) ? homNay : chuoiLech_(homNay, -1);
  for (var g = 0; g < 5000; g++) {
    if (hd[c]) { chuoi++; c = chuoiLech_(c, -1); continue; }
    if (db[c]) { c = chuoiLech_(c, -1); continue; }
    var w = dauTuan_(c);
    if (co(chuoiLech_(c, -1)) && ((dung[w] || 0) < soThe || thuongCon > 0)) {
      if ((dung[w] || 0) >= soThe) thuongCon--;
      cuu.push(c); db[c] = 1; dung[w] = (dung[w] || 0) + 1; c = chuoiLech_(c, -1); continue;
    }
    break;
  }
  return { chuoi: chuoi, cuu: cuu.reverse(), theConTuan: Math.max(0, soThe - (dung[dauTuan_(homNay)] || 0)), theThuong: thuongCon };
}

/* ---------- Vé giữ chuỗi: chuỗi đạt 10, 20, 30… ngày được 1 thẻ (bấm nhận ở bản đồ nhiệt). Tab VeChuoi (MaHS, Moc, NhanLuc). ---------- */
var CHUOI_VE_TAB = 'VeChuoi', CHUOI_VE_HEAD = ['MaHS', 'Moc', 'NhanLuc'], CHUOI_VE_MOI = 10;
if (typeof HEADERS !== 'undefined') HEADERS[CHUOI_VE_TAB] = CHUOI_VE_HEAD;

/** Thuần: các ngày chuỗi chạm 10, 20, 30… (tính như chuỗi: ngày đóng băng giữ chuỗi nhưng không cộng ngày). */
function chuoiMoc10_(hd, dongBang, homNay) {
  var db = {}, ds = Object.keys(hd).concat(dongBang).filter(function (d) { return d && d <= homNay; }).sort(), out = [];
  dongBang.forEach(function (d) { db[d] = 1; });
  if (!ds.length) return out;
  for (var d = ds[0], s = 0, g = 0; d <= homNay && g < 4000; d = chuoiLech_(d, 1), g++) {
    if (hd[d]) { s++; if (s % CHUOI_VE_MOI === 0) out.push(d); }
    else if (!db[d] && d !== homNay) s = 0;
  }
  return out;
}
/** Thuần: vé thưởng đã dùng = số ngày đóng băng vượt thẻ tuần, cộng mọi tuần. */
function chuoiVeDaDung_(dongBang, soThe) {
  var dem = {}, n = 0;
  dongBang.forEach(function (d) { var w = dauTuan_(d); dem[w] = (dem[w] || 0) + 1; });
  Object.keys(dem).forEach(function (w) { n += Math.max(0, dem[w] - soThe); });
  return n;
}
function chuoiDocVe_(ma) {
  var sh = SpreadsheetApp.getActive().getSheetByName(CHUOI_VE_TAB);
  if (!sh || sh.getLastRow() < 2) return [];
  return sh.getRange(2, 1, sh.getLastRow() - 1, 2).getValues().filter(function (r) { return String(r[0]) === ma; }).map(function (r) { return chuoiNgayChu_(r[1]); });
}

function chuoiNgayChu_(v) {
  if (Object.prototype.toString.call(v) === '[object Date]') return Utilities.formatDate(v, 'Asia/Ho_Chi_Minh', 'yyyy-MM-dd');
  return String(v || '').slice(0, 10);
}

function chuoiDocDongBang_(ma) {
  var sh = SpreadsheetApp.getActive().getSheetByName(CHUOI_TAB);
  if (!sh || sh.getLastRow() < 2) return [];
  return sh.getRange(2, 1, sh.getLastRow() - 1, 4).getValues()
    .filter(function (r) { return String(r[0]) === ma; })
    .map(function (r) { return chuoiNgayChu_(r[1]); }).filter(function (x) { return x; });
}

function chuoiPhanTich_(ma) {
  var hn = homNay_(), ngay = {}, hd = {};
  luotCuaHs_(ma).forEach(function (l) {
    var k = String(l.thoiGian).slice(0, 10);
    if (!k) return;
    var o = ngay[k] || (ngay[k] = { de: 0, dung: 0 });
    o.de++; o.dung += Number(l.soDung) || 0;
    if (!l.tuNopRoi) hd[k] = 1;   /* lượt bị tự nộp vì rời bài quá số lần: không giữ chuỗi */
  });
  var dongBang = chuoiDocDongBang_(ma), veNhan = chuoiDocVe_(ma);
  var thuong = Math.max(0, veNhan.length - chuoiVeDaDung_(dongBang, CHUOI_THE_TUAN));
  var t = chuoiTinh_(hd, dongBang, hn, CHUOI_THE_TUAN, thuong);
  var moc = chuoiMoc10_(hd, dongBang, hn);
  return { hn: hn, ngay: ngay, hd: hd, dongBang: dongBang, kq: t, moc: moc, veNhan: veNhan };
}

/** Gắn vào d.mod.Chuoi. Không ghi Sheet. canCuu = ngày sẽ được dùng thẻ (giao diện gọi modChuoiGiu). chuoi đã tính cả các ngày canCuu. */
function modDuLieuChuoi_(hs, d) {
  var p = chuoiPhanTich_(hs.ma), tu = chuoiLech_(dauTuan_(p.hn), -7 * (CHUOI_SO_TUAN - 1)), ngay = {};
  Object.keys(p.ngay).forEach(function (k) {
    if (k >= tu) ngay[k] = { de: p.ngay[k].de, dung: Math.round(p.ngay[k].dung * 100) / 100 };
  });
  return {
    ngay: ngay,
    dongBang: p.dongBang.filter(function (x) { return x >= tu; }).sort(),
    chuoi: p.kq.chuoi,
    theConTuan: p.kq.theConTuan,
    canCuu: p.kq.cuu,
    homNay: p.hn,
    veChuoi: { con: p.kq.theThuong, moc: p.moc.filter(function (x) { return x >= tu; }), choNhan: p.moc.filter(function (x) { return p.veNhan.indexOf(x) < 0; }) }
  };
}

function chuoiTaoTab_() {
  var ss = SpreadsheetApp.getActive(), sh = ss.getSheetByName(CHUOI_TAB) || ss.insertSheet(CHUOI_TAB);
  if (sh.getLastRow() < 1) sh.getRange(1, 1, 1, 4).setValues([CHUOI_TIEUDE]);
  return sh;
}

/** Học sinh bấm nhận vé giữ chuỗi (mọi mốc 10 ngày chưa nhận). Gọi lặp không ghi trùng. */
function modChuoiNhanVe(token) {
  var hs = auth_(token), lock = LockService.getScriptLock();
  lock.waitLock(20000);
  var moi = [];
  try {
    var p = chuoiPhanTich_(hs.ma), ss = SpreadsheetApp.getActive(), sh = ss.getSheetByName(CHUOI_VE_TAB);
    p.moc.forEach(function (m) { if (p.veNhan.indexOf(m) < 0) moi.push(m); });
    if (moi.length) {
      if (!sh) { sh = ss.insertSheet(CHUOI_VE_TAB); sh.getRange(1, 1, 1, 3).setValues([CHUOI_VE_HEAD]); }
      moi.forEach(function (m) { sh.getRange(Math.max(sh.getLastRow(), 1) + 1, 1, 1, 3).setNumberFormat('@').setValues([[hs.ma, m, gioNay_()]]); });
    }
  } finally {
    lock.releaseLock();
  }
  var out = modDuLieuChuoi_(hs, null);
  out.vuaNhan = moi.length;
  return out;
}

/** Tự dùng thẻ đóng băng để giữ chuỗi. Tính lại trong khoá nên gọi lặp không ghi trùng. */
function modChuoiGiu(token) {
  var hs = auth_(token);
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  var daDung = [];
  try {
    var p = chuoiPhanTich_(hs.ma);
    if (p.kq.cuu.length) {
      var sh = chuoiTaoTab_(), co = {};
      p.dongBang.forEach(function (x) { co[x] = 1; });
      p.kq.cuu.forEach(function (ng) {
        if (co[ng]) return;
        var row = Math.max(sh.getLastRow(), 1) + 1;
        sh.getRange(row, 1, 1, 4).setNumberFormat('@').setValues([[hs.ma, ng, dauTuan_(ng), gioNay_()]]);
        daDung.push(ng);
      });
    }
  } finally {
    lock.releaseLock();
  }
  var out = modDuLieuChuoi_(hs, null);
  out.daDung = daDung;
  return out;
}

/* ===== ModDe.gs ===== */
/**
 * App Học Tập – Mô-đun Đề (v0.7.0): kiểu câu mới + kho đề do giáo viên dán chữ.
 * Kiểu câu mới (cột Loai của NganHangCau): DS1, GHEP, DIEN, SAPXEP.
 * Dán cùng project với Code.gs, Api.gs, ModDiem.gs (gvAuth_).
 *
 * Cách trộn (an toàn): khi gửi câu GHEP / SAPXEP cho học sinh, máy chủ trộn vế phải / các bước
 * theo hoán vị sinh từ (bí mật máy chủ + MaCau + khoá trộn k). Chỉ gửi k (chuỗi ngẫu nhiên), không gửi hoán vị.
 * Học sinh nộp "k:nội dung" (chỉ số theo thứ tự đang thấy). Lúc chấm máy chủ tự dựng lại hoán vị từ k,
 * nên không phải ghi gì vào cache đề, và học sinh không suy ra được đáp án từ dữ liệu gửi về.
 */

var KIEU_MOI_DE_ = ['DS1', 'GHEP', 'DIEN', 'SAPXEP'];
var DE_TOI_DA_CAU_ = 200;
var DE_TOI_DA_CHU_ = 60000;

/* ================= Hàm thuần ================= */

function deChuanChu_(s) {
  return String(s == null ? '' : s).normalize('NFC').replace(/ /g, ' ').replace(/\s+/g, ' ').trim();
}

function deChuanDS_(s) {
  var t = deChuanChu_(s).toUpperCase().replace(/[.。]+$/, '');
  if (t === 'Đ' || t === 'D' || t === 'ĐÚNG' || t === 'DÚNG' || t === 'DUNG') return 'Đ';
  if (t === 'S' || t === 'SAI') return 'S';
  return '';
}

/** Hoán vị n phần tử theo hạt giống chuỗi (xác định). p[j] = chỉ số gốc của phần tử hiện ở vị trí j. */
function deHoanVi_(n, hat, khongDongNhat) {
  var h = deBam_(hat), s = parseInt(h.slice(0, 8), 16) >>> 0;
  function rnd() { s = (s + 0x6D2B79F5) >>> 0; var t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
  var p = [], i;
  for (i = 0; i < n; i++) p.push(i);
  for (i = n - 1; i > 0; i--) { var j = Math.floor(rnd() * (i + 1)), t2 = p[i]; p[i] = p[j]; p[j] = t2; }
  if (khongDongNhat && n > 1) {
    var dn = true;
    for (i = 0; i < n; i++) if (p[i] !== i) dn = false;
    if (dn) p.push(p.shift());
  }
  return p;
}

function deBam_(s) {
  if (typeof bam_ === 'function') return bam_(s);
  var h = 0, i;
  for (i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return ('00000000' + h.toString(16)).slice(-8) + '00000000';
}

function deBiMat_() { return typeof biMat_ === 'function' ? biMat_() : 'dev'; }

function deHatGiong_(maCau, k) { return deBiMat_() + '|' + maCau + '|' + k; }

function deKhoaMoi_() {
  var s = '';
  while (s.length < 10) s += Math.floor(Math.random() * 36).toString(36);
  return s;
}

/** Tách "k:nội dung". Sai dạng thì k = ''. */
function deTachTraLoi_(tl) {
  var m = /^([0-9a-z]{6,20}):(.*)$/.exec(String(tl == null ? '' : tl).trim());
  return m ? { k: m[1], nd: m[2] } : { k: '', nd: '' };
}

function deLuaChon_(cau) {
  try { return JSON.parse(cau.LuaChon || 'null'); } catch (e) { return null; }
}

/* ================= Chấm từng kiểu (0..1) ================= */

var CHAM_KIEU_ = {
  DS1: function (cau, tl) {
    var a = deChuanDS_(cau.DapAn), b = deChuanDS_(tl);
    return a && a === b ? 1 : 0;
  },
  DIEN: function (cau, tl) {
    var da = String(cau.DapAn == null ? '' : cau.DapAn).split('|'), t = String(tl == null ? '' : tl).split('|'), n = 0, i;
    function chuan(x) { return deChuanChu_(x).toLowerCase(); }
    for (i = 0; i < da.length; i++) if (chuan(da[i]) !== '' && chuan(da[i]) === chuan(t[i])) n++;
    return da.length ? n / da.length : 0;
  },
  GHEP: function (cau, tl) {
    var lc = deLuaChon_(cau), x = deTachTraLoi_(tl);
    if (!lc || !lc.trai || !x.k) return 0;
    var n = lc.trai.length, p = deHoanVi_(lc.phai.length, deHatGiong_(cau.MaCau, x.k), false), da = {}, dem = 0;
    x.nd.split(',').forEach(function (c) {
      var m = /^(\d+)-(\d+)$/.exec(c.trim());
      if (!m) return;
      var a = Number(m[1]), b = Number(m[2]);
      if (a >= n || b >= p.length || da[a]) return;
      da[a] = 1;
      if (p[b] === a) dem++;
    });
    return n ? dem / n : 0;
  },
  SAPXEP: function (cau, tl) {
    var lc = deLuaChon_(cau), x = deTachTraLoi_(tl);
    if (!lc || !lc.length || !x.k) return 0;
    var n = lc.length, p = deHoanVi_(n, deHatGiong_(cau.MaCau, x.k), true), ds = x.nd.split(','), dem = 0, k;
    for (k = 0; k < n && k < ds.length; k++) {
      var d = Number(ds[k]);
      if (/^\d+$/.test(ds[k].trim()) && d < n && p[d] === k) dem++;
    }
    return dem / n;
  }
};

/* ================= Gửi câu cho học sinh (trộn) ================= */

/** layDe gọi: c = dòng ngân hàng, o = câu sắp gửi. Trả o đã chỉnh. */
function modDeGuiCau_(c, o) {
  if (KIEU_MOI_DE_.indexOf(c.Loai) < 0) return o;
  var lc = o.luaChon, k, p, i;
  if (c.Loai === 'GHEP' && lc && lc.phai) {
    k = deKhoaMoi_();
    p = deHoanVi_(lc.phai.length, deHatGiong_(c.MaCau, k), false);
    o.luaChon = { trai: lc.trai, phai: p.map(function (j) { return lc.phai[j]; }) };
    o.k = k;
  } else if (c.Loai === 'SAPXEP' && lc && lc.length) {
    k = deKhoaMoi_();
    p = deHoanVi_(lc.length, deHatGiong_(c.MaCau, k), true);
    o.luaChon = p.map(function (j) { return lc[j]; });
    o.k = k;
  } else if (c.Loai === 'DIEN' && lc && lc.tu) {
    var tu = lc.tu.slice();
    for (i = tu.length - 1; i > 0; i--) { var j2 = Math.floor(Math.random() * (i + 1)), t = tu[i]; tu[i] = tu[j2]; tu[j2] = t; }
    o.luaChon = { tu: tu };
  } else if (c.Loai === 'DS1') {
    o.luaChon = [];
  }
  return o;
}

/* ================= Đọc mẫu chữ ================= */

var DE_DAU_ = /^\s*\[\s*(TN|DS1|DS|TLN|GHEP|DIEN|SAPXEP)\s*\]\s*(.*)$/i;

function deChanDong_(s) {
  return deChuanChu_(String(s || '').replace(/^﻿/, ''));
}

/**
 * Đọc mẫu chữ → { cau: [{Loai, De, LuaChon, DapAn, LoiGiai, Anh, dong}], loi: [{dong, lyDo}] }.
 * LuaChon là chuỗi JSON (đúng dạng lưu NganHangCau); DapAn theo bảng trong HOP-DONG
 * Khác bảng hợp đồng: GHEP và SAPXEP lưu DapAn là JSON chữ (GHEP: vế phải theo thứ tự vế trái; SAPXEP: các bước đúng thứ tự)
 * để màn kết quả hiện được đáp án dù vế phải / các bước đã bị trộn. Máy chủ chấm theo LuaChon, không theo DapAn.
 * DIEN: các từ đúng nối bằng "|".
 */
/* choTrong: câu chưa đánh dấu đáp án vẫn được trả về (thieu: true) để người chấm bấm chọn. Lúc lưu vẫn bắt buộc đủ đáp án. */
function docMauDe_(chu, choTrong) {
  var loi = [], cau = [];
  chu = String(chu == null ? '' : chu).replace(/\r/g, '');
  if (chu.length > DE_TOI_DA_CHU_) return { cau: [], loi: [{ dong: 1, lyDo: 'Văn bản quá dài (tối đa ' + DE_TOI_DA_CHU_ + ' kí tự). Hãy chia nhỏ.' }] };
  var dong = chu.split('\n'), khoi = null, khois = [], i, chHien = '', baiHien = '';
  for (i = 0; i < dong.length; i++) {
    var t = deChanDong_(dong[i]), m = DE_DAU_.exec(dong[i].replace(/^﻿/, ''));
    /* dòng tiêu đề chia phần: "## Chương III. Tốc độ" / "### Bài 8. Tốc độ chuyển động" → gắn chương / bài cho các câu bên dưới */
    var td = !m && /^\s*(#{1,4}\s*|PHẦN\s*[^:]*:\s*)?(chương\s+[ivxlc\d]+\s*[.:\-–]|bài\s+\d+\s*[.:\-–])/i.test(dong[i]) && (/^\s*#/.test(dong[i]) || !khoi || !khoi.ds.length && !khoi.dau || /^\s*$/.test(dong[i - 1] || '')) ? deChanDong_(dong[i].replace(/^\s*#{1,4}\s*|^\s*PHẦN\s*[^:]*:\s*/i, '').replace(/\s*#+\s*$/, '')) : '';
    /* "## Mở đầu": dòng ## / ### luôn là tiêu đề chương / bài, kể cả khi không có chữ "Chương", "Bài" */
    var th = !m && !td && /^\s*(#{2,4})\s+(.+)$/.exec(dong[i]);
    if (th) td = deChanDong_(th[2].replace(/\s*#+\s*$/, ''));
    if (th && th[1] === '##' && !/^bài/i.test(td)) { chHien = td.slice(0, 150); baiHien = ''; khoi = null; continue; }
    if (td) {
      if (/^chương/i.test(td)) { chHien = td.slice(0, 150); baiHien = ''; } else baiHien = td.slice(0, 150);
      khoi = null; continue;
    }
    if (m) { khoi = { loai: m[1].toUpperCase(), dong: i + 1, dau: deChanDong_(m[2]), ds: [], ch: chHien, bai: baiHien }; khois.push(khoi); }
    else if (t) {
      if (!khoi) { loi.push({ dong: i + 1, lyDo: 'Dòng nằm ngoài câu: thiếu dòng mở đầu như [TN], [DS1], [GHEP]…' }); }
      else khoi.ds.push({ dong: i + 1, t: t });
    }
  }
  khois.forEach(function (k) {
    if (cau.length >= DE_TOI_DA_CAU_) { return; }
    k.choTrong = choTrong === true;
    var r = deDocKhoi_(k);
    if (!r.loi) { if (k.ch) r.cau.chuongRieng = k.ch; if (k.bai) r.cau.baiRieng = k.bai; }
    if (r.loi) loi.push(r.loi); else cau.push(r.cau);
  });
  if (khois.length > DE_TOI_DA_CAU_) loi.push({ dong: khois[DE_TOI_DA_CAU_].dong, lyDo: 'Mỗi lần đọc tối đa ' + DE_TOI_DA_CAU_ + ' câu, các câu sau bị bỏ.' });
  loi.sort(function (a, b) { return a.dong - b.dong; });
  return { cau: cau, loi: loi };
}

function deDocKhoi_(k) {
  var loiGiai = [], anh = [], noiDung = [], loi = null, i;
  function bao(dong, ly) { if (!loi) loi = { dong: dong, lyDo: ly }; }
  k.ds.forEach(function (d) {
    var m1 = /^(lời giải|loi giai|lời giải chi tiết)\s*[:：]\s*(.*)$/i.exec(d.t), m2 = /^(ảnh|anh|hình|hinh)\s*[:：]\s*(.*)$/i.exec(d.t);
    if (m1) loiGiai.push(m1[2]);
    else if (m2) {
      m2[2].split(/[;\s]+/).forEach(function (u) {
        if (!u) return;
        if (!/^https?:\/\/\S+$/i.test(u)) bao(d.dong, 'Link ảnh phải bắt đầu bằng http:// hoặc https://.');
        else anh.push(u);
      });
    } else noiDung.push(d);
  });
  var out = { Loai: k.loai, De: '', LuaChon: '[]', DapAn: '', LoiGiai: loiGiai.join(' '), Anh: anh.join(';'), dong: k.dong };
  var tl = k.loai;

  /* ghép đề + các dòng đầu (cho DS1, TLN, DIEN: đề có thể xuống dòng) */
  function gopDe(dsDong) { return deChuanChu_([k.dau].concat(dsDong.map(function (d) { return d.t; })).join(' ')); }
  function tachMuiTen(s) {
    var j = s.lastIndexOf('=>');
    return j < 0 ? null : { truoc: deChuanChu_(s.slice(0, j)), sau: deChuanChu_(s.slice(j + 2)) };
  }

  if (tl === 'TN') {
    var dapA = '', ops = [], de = [k.dau], ketThucDe = false;
    noiDung.forEach(function (d) {
      var mo = /^(\*?)\s*([A-D])\s*[.):]\s*(.*)$/i.exec(d.t), md = /^(đáp án|dap an|đ\/a)\s*[:：]\s*([A-D])\s*$/i.exec(d.t);
      if (md) { if (dapA) bao(d.dong, 'Có hơn một đáp án đúng.'); dapA = md[2].toUpperCase(); ketThucDe = true; }
      else if (mo) {
        ketThucDe = true;
        var ch = mo[2].toUpperCase();
        if (ch !== 'ABCD'[ops.length]) bao(d.dong, 'Các phương án phải theo thứ tự A, B, C, D (gặp ' + ch + ').');
        if (!mo[3].trim()) bao(d.dong, 'Phương án ' + ch + ' đang trống.');
        ops.push(deChuanChu_(mo[3]));
        if (mo[1]) { if (dapA) bao(d.dong, 'Có hơn một đáp án đúng (dấu *).'); dapA = ch; }
      } else if (!ketThucDe) de.push(d.t);
      else bao(d.dong, 'Dòng không hiểu sau các phương án: "' + d.t.slice(0, 40) + '".');
    });
    out.De = deChuanChu_(de.join(' '));
    if (!out.De) bao(k.dong, 'Thiếu nội dung câu hỏi.');
    if (ops.length !== 4) bao(k.dong, 'Câu TN cần đúng 4 phương án A, B, C, D (đang có ' + ops.length + ').');
    if (!dapA && k.choTrong) out.thieu = true;
    else if (!dapA) bao(k.dong, 'Chưa đánh dấu đáp án đúng: đặt * trước phương án đúng (ví dụ *B. N).');
    out.LuaChon = JSON.stringify(ops); out.DapAn = dapA;
  } else if (tl === 'DS1') {
    var x1 = tachMuiTen(gopDe(noiDung));
    if (!x1) bao(k.dong, 'Câu [DS1] cần "=> Đ" hoặc "=> S" ở cuối.');
    else {
      var d1 = deChuanDS_(x1.sau);
      if (!d1 && k.choTrong && x1.sau === '?') out.thieu = true;
      else if (!d1) bao(k.dong, 'Sau => phải là Đ hoặc S (đang là "' + x1.sau.slice(0, 20) + '").');
      if (!x1.truoc) bao(k.dong, 'Thiếu nội dung nhận định.');
      out.De = x1.truoc; out.DapAn = d1;
    }
  } else if (tl === 'DS') {
    var ys = [], dapDS = '', de2 = [k.dau], batDau = false;
    noiDung.forEach(function (d) {
      var my = /^([a-d])\s*[.)]\s*(.*)$/i.exec(d.t);
      if (my) {
        batDau = true;
        var ch2 = my[1].toLowerCase();
        if (ch2 !== 'abcd'[ys.length]) bao(d.dong, 'Các ý phải theo thứ tự a, b, c, d (gặp ' + ch2 + ').');
        var xy = tachMuiTen(my[2]);
        if (!xy) { bao(d.dong, 'Ý ' + ch2 + ' thiếu "=> Đ" hoặc "=> S".'); ys.push(deChuanChu_(my[2])); dapDS += '?'; }
        else {
          var dd = deChuanDS_(xy.sau);
          if (!dd && k.choTrong && xy.sau === '?') out.thieu = true;
          else if (!dd) bao(d.dong, 'Ý ' + ch2 + ': sau => phải là Đ hoặc S.');
          if (!xy.truoc) bao(d.dong, 'Ý ' + ch2 + ' đang trống.');
          ys.push(xy.truoc); dapDS += dd || '?';
        }
      } else if (!batDau) de2.push(d.t);
      else bao(d.dong, 'Dòng không hiểu sau các ý: "' + d.t.slice(0, 40) + '".');
    });
    out.De = deChuanChu_(de2.join(' '));
    if (!out.De) bao(k.dong, 'Thiếu nội dung câu hỏi.');
    if (ys.length !== 4) bao(k.dong, 'Câu [DS] cần đúng 4 ý a), b), c), d) (đang có ' + ys.length + ').');
    out.LuaChon = JSON.stringify(ys); out.DapAn = dapDS;
  } else if (tl === 'TLN') {
    var x3 = tachMuiTen(gopDe(noiDung));
    if (!x3) bao(k.dong, 'Câu [TLN] cần "=> đáp số" ở cuối.');
    else {
      if (!x3.truoc) bao(k.dong, 'Thiếu nội dung câu hỏi.');
      if (k.choTrong && x3.sau === '?') out.thieu = true;
      else if (typeof soTLN_ === 'function') String(x3.sau).split(/[|;]/).forEach(function (p) { if (soTLN_(p) === null) bao(k.dong, 'Mỗi đáp số phải là một số, nhiều đáp án đúng thì cách nhau dấu | (đang là "' + x3.sau.slice(0, 20) + '").'); });
      out.De = x3.truoc; out.DapAn = x3.sau.replace(/\s/g, '');
    }
  } else if (tl === 'GHEP') {
    var tr = [], ph = [];
    out.De = deChuanChu_(k.dau);
    if (!out.De) bao(k.dong, 'Thiếu nội dung câu hỏi (viết sau [GHEP]).');
    noiDung.forEach(function (d) {
      var s = d.t.replace(/^(\d+\s*[.)]|[-•*])\s*/, ''), j = s.indexOf(' = ');
      if (j < 0) j = s.indexOf('=');
      if (j <= 0 || j >= s.length - 1) { bao(d.dong, 'Dòng ghép phải có dạng "vế trái = vế phải".'); return; }
      var a = deChuanChu_(s.slice(0, j)), b = deChuanChu_(s.slice(j + (s.slice(j, j + 3) === ' = ' ? 3 : 1)));
      if (!a || !b) { bao(d.dong, 'Dòng ghép có vế trống.'); return; }
      tr.push(a); ph.push(b);
    });
    if (tr.length < 2 || tr.length > 8) bao(k.dong, 'Câu [GHEP] cần từ 2 đến 8 cặp (đang có ' + tr.length + ').');
    var seen = {};
    ph.concat(tr).forEach(function (v) { var key = v.toLowerCase(); if (seen[key]) bao(k.dong, 'Hai ô giống nhau "' + v.slice(0, 20) + '": học sinh không phân biệt được.'); seen[key] = 1; });
    out.LuaChon = JSON.stringify({ trai: tr, phai: ph });
    out.DapAn = JSON.stringify(ph);
  } else if (tl === 'DIEN') {
    var full = gopDe(noiDung), x4 = tachMuiTen(full);
    if (!x4) bao(k.dong, 'Câu [DIEN] cần "=> từ1 | từ2 ; nhiễu: từ3, từ4" ở cuối.');
    else {
      var de4 = x4.truoc.replace(/_{3,}/g, '___'), soCho = (de4.match(/___/g) || []).length;
      var phan = x4.sau.split(';'), dung = phan[0].split('|').map(deChuanChu_), nhieu = [];
      for (i = 1; i < phan.length; i++) {
        var mn = /^(nhiễu|nhieu|gợi ý thêm|nhiễu)\s*[:：]\s*(.*)$/i.exec(deChuanChu_(phan[i]));
        if (mn) nhieu = nhieu.concat(mn[2].split(/[,|]/).map(deChuanChu_).filter(function (z) { return z; }));
        else if (deChuanChu_(phan[i])) bao(k.dong, 'Phần sau dấu ; phải bắt đầu bằng "nhiễu:".');
      }
      if (!soCho) bao(k.dong, 'Đề câu [DIEN] cần có ___ (3 gạch dưới) cho mỗi chỗ trống.');
      if (soCho > 6) bao(k.dong, 'Tối đa 6 chỗ trống.');
      if (dung.some(function (z) { return !z; })) bao(k.dong, 'Có từ đáp án bị trống.');
      if (soCho && dung.length !== soCho) bao(k.dong, 'Đề có ' + soCho + ' chỗ trống nhưng đáp án có ' + dung.length + ' từ (ngăn cách bằng dấu |).');
      out.De = de4; out.DapAn = dung.join('|');
      out.LuaChon = JSON.stringify({ tu: dung.concat(nhieu) });
    }
  } else if (tl === 'SAPXEP') {
    var bw = [];
    out.De = deChuanChu_(k.dau);
    if (!out.De) bao(k.dong, 'Thiếu nội dung câu hỏi (viết sau [SAPXEP]).');
    noiDung.forEach(function (d) {
      var s = deChuanChu_(d.t.replace(/^(\d+\s*[.):]|[-•*])\s*/, ''));
      if (!s) bao(d.dong, 'Bước trống.'); else bw.push(s);
    });
    if (bw.length < 2 || bw.length > 8) bao(k.dong, 'Câu [SAPXEP] cần từ 2 đến 8 bước (đang có ' + bw.length + ').');
    var seen2 = {};
    bw.forEach(function (v) { var key = v.toLowerCase(); if (seen2[key]) bao(k.dong, 'Hai bước giống nhau "' + v.slice(0, 20) + '".'); seen2[key] = 1; });
    out.LuaChon = JSON.stringify(bw);
    out.DapAn = JSON.stringify(bw);
  }
  if (out.De.length > 1500) bao(k.dong, 'Đề quá dài (tối đa 1500 kí tự).');
  return loi ? { loi: loi } : { cau: out };
}

/** Kiểm lại 1 câu do giao diện gửi lên: dựng khối chữ rồi đọc lại bằng docMauDe_ (không tin dữ liệu từ giao diện). */
function deDungLaiChu_(c) {
  var l = String(c.Loai || '').toUpperCase(), lc, s;
  try { lc = JSON.parse(c.LuaChon || 'null'); } catch (e) { return ''; }
  var de = String(c.De || '').replace(/\n/g, ' ');
  if (l === 'TN') { if (!(lc instanceof Array)) return ''; s = '[TN] ' + de + '\n' + lc.map(function (o, i) { return (String(c.DapAn) === 'ABCD'[i] ? '*' : '') + 'ABCD'[i] + '. ' + String(o).replace(/\n/g, ' '); }).join('\n'); }
  else if (l === 'DS') { if (!(lc instanceof Array)) return ''; s = '[DS] ' + de + '\n' + lc.map(function (o, i) { return 'abcd'[i] + ') ' + String(o).replace(/\n/g, ' ') + ' => ' + String(c.DapAn || '').charAt(i); }).join('\n'); }
  else if (l === 'DS1') s = '[DS1] ' + de + ' => ' + c.DapAn;
  else if (l === 'TLN') s = '[TLN] ' + de + ' => ' + c.DapAn;
  else if (l === 'GHEP') { if (!lc || !(lc.trai instanceof Array) || !(lc.phai instanceof Array) || lc.trai.length !== lc.phai.length) return ''; s = '[GHEP] ' + de + '\n' + lc.trai.map(function (a, i) { return String(a).replace(/\n/g, ' ') + ' = ' + String(lc.phai[i]).replace(/\n/g, ' '); }).join('\n'); }
  else if (l === 'DIEN') { if (!lc || !(lc.tu instanceof Array)) return ''; var dd = String(c.DapAn || '').split('|'); s = '[DIEN] ' + de + ' => ' + dd.join(' | ') + ' ; nhiễu: ' + lc.tu.slice(dd.length).join(', '); }
  else if (l === 'SAPXEP') { if (!(lc instanceof Array)) return ''; s = '[SAPXEP] ' + de + '\n' + lc.map(function (o, i) { return (i + 1) + '. ' + String(o).replace(/\n/g, ' '); }).join('\n'); }
  else return '';
  if (c.LoiGiai) s += '\nLời giải: ' + String(c.LoiGiai).replace(/\n/g, ' ');
  if (c.Anh) s += '\nẢnh: ' + String(c.Anh).replace(/;/g, ' ');
  return s;
}

/* ================= Giáo viên: kho đề ================= */

function deQuyenTatCa_(gv) { return gv.tatCa === true || (gv.lop || []).indexOf('*') >= 0; }

/** gvDeDoc(token, chu) → { cau, loi } (chỉ đọc, không ghi gì). */
function gvDeDoc(token, chu, choTrong) {
  gvAuth_(token);
  var r = docMauDe_(chu, choTrong === true);
  try { r.trung = deTimTrung_(r.cau, nganHang_()); } catch (e) { r.trung = []; }
  return r;
}

/* ---------- Câu trùng với câu đã có (v1.x) ---------- */
/** Các từ của 1 câu để so: đề + lựa chọn, bỏ dấu, giữ số. Hàm thuần. */
function deTuSo_(de, luaChon) {
  var lc = luaChon;
  if (typeof lc === 'string') { try { lc = JSON.parse(lc || '[]'); } catch (e) { lc = []; } }
  var phang = [];
  (function di(x) { if (x instanceof Array) x.forEach(di); else if (x && typeof x === 'object') Object.keys(x).forEach(function (k) { di(x[k]); }); else if (x != null) phang.push(String(x)); })(lc);
  return boDau_(String(de || '') + ' ' + phang.join(' ')).replace(/(\d),(\d)/g, '$1.$2').replace(/[^a-z0-9.]+/g, ' ').trim().split(' ').filter(function (w) { return w && w !== '.'; });
}
/** Cặp từ liền nhau của 1 câu (câu 1 từ thì lấy chính từ đó) → { d: {cặp: số lần}, n: tổng }. */
function deCap_(t) {
  var o = {}, n = 0;
  if (t.length === 1) { o[t[0]] = 1; n = 1; }
  for (var i = 0; i + 1 < t.length; i++) { var k = t[i] + ' ' + t[i + 1]; o[k] = (o[k] || 0) + 1; n++; }
  return { d: o, n: n };
}
/** Với mỗi câu mới: câu giống nhất trong kho (và trong chính lô đang nhập).
    loai: 'trung' (≥ 90% giống cả số liệu) | 'gan' (≥ 75%) | 'dang' (giống lời ≥ 85% nhưng khác số liệu: cùng dạng, không phải trùng). Hàm thuần.
    Dùng bảng tra "cặp từ → câu nào có" để chỉ cộng phần chung, không so từng đôi: kho vài nghìn câu vẫn kịp giới hạn CPU của máy chủ. */
function deTimTrung_(cauMoi, bank) {
  var ds = [], bangT = Object.create(null), bangC = Object.create(null);
  function them(bang, cap, i) { for (var k in cap.d) (bang[k] || (bang[k] = [])).push(i, cap.d[k]); }
  function nap(ma, de, t, chu) {
    var i = ds.length, ct = deCap_(t), cc = deCap_(chu);
    ds.push({ ma: ma, de: de, len: t.length, nt: ct.n, nc: cc.n });
    them(bangT, ct, i); them(bangC, cc, i);
  }
  function chung(bang, cap) {
    var o = {};
    for (var k in cap.d) {
      var p = bang[k]; if (!p) continue;
      var a = cap.d[k];
      for (var j = 0; j < p.length; j += 2) o[p[j]] = (o[p[j]] || 0) + Math.min(a, p[j + 1]);
    }
    return o;
  }
  var chuThoi = function (w) { return !/\d/.test(w); };
  (bank || []).forEach(function (c) { var t = deTuSo_(c.De, c.LuaChon); nap(String(c.MaCau), String(c.De || ''), t, t.filter(chuThoi)); });
  return (cauMoi || []).map(function (c, i) {
    var t = deTuSo_(c.De, c.LuaChon), chu = t.filter(chuThoi), tot = null, ct = deCap_(t), cc = deCap_(chu);
    var A = chung(bangT, ct), B = chung(bangC, cc);
    /* câu không chung cặp từ nào thì độ giống = 0; duyệt theo đúng thứ tự trong kho */
    var ung = Object.keys(B).filter(function (j) { return !(j in A); }).concat(Object.keys(A)).map(Number).sort(function (a, b) { return a - b; });
    ung.forEach(function (j) {
      var x = ds[j];
      if (Math.abs(x.len - t.length) > Math.max(x.len, t.length) * 0.5) return;
      var g = x.nt + ct.n ? 2 * (A[j] || 0) / (ct.n + x.nt) : 0, gc = x.nc + cc.n ? 2 * (B[j] || 0) / (cc.n + x.nc) : 0;
      var loai = g >= 0.9 ? 'trung' : g >= 0.75 ? 'gan' : gc >= 0.85 && t.length >= 6 ? 'dang' : '';
      var diem = loai === 'trung' ? 3 + g : loai === 'gan' ? 2 + g : loai === 'dang' ? 1 + gc : 0;
      if (loai && (!tot || diem > tot.diem)) tot = { loai: loai, ma: x.ma, giong: Math.round((loai === 'dang' ? gc : g) * 100), de: x.de.slice(0, 140), diem: diem };
    });
    nap('câu ' + (i + 1) + ' trong lô này', String(c.De || ''), t, chu);
    if (tot) delete tot.diem;
    return tot;
  });
}

/** gvDeLuu(token, cau, chuong, doKho, pl) → { them, bo, ma, boDe }. cau: mảng do gvDeDoc trả về (được đọc lại và kiểm lại).
 *  pl (tuỳ chọn, v0.9): { lop: '6'..'9', mon: 'Vật lý'|'Hoá học'|'Sinh học', bai, boDe: 'tên bộ đề' (có thì gom luôn thành bộ đề) } */
function gvDeLuu(token, cau, chuong, doKho, pl) {
  var gv = gvAuth_(token);
  pl = pl && typeof pl === 'object' ? pl : {};
  var plLop = /^[6-9]$/.test(String(pl.lop || '')) ? String(pl.lop) : '';
  var plMon = (typeof KD_MON !== 'undefined' && KD_MON.indexOf(pl.mon) >= 0) ? pl.mon : '';
  var plBai = deChuanChu_(pl.bai || '').slice(0, 150), tenBo = deChuanChu_(pl.boDe || '').slice(0, 120);
  chuong = deChuanChu_(chuong);
  if (!chuong) throw new Error('Hãy chọn hoặc gõ tên chương.');
  if (chuong.length > 150) throw new Error('Tên chương quá dài.');
  doKho = Math.round(Number(doKho));
  if (!(doKho >= 1 && doKho <= 5)) doKho = 1;
  if (!(cau instanceof Array) || !cau.length) throw new Error('Không có câu nào để lưu.');
  if (cau.length > DE_TOI_DA_CAU_) throw new Error('Mỗi lần lưu tối đa ' + DE_TOI_DA_CAU_ + ' câu.');
  var hop = [], bo = 0;
  cau.forEach(function (c) {
    var chu = c && typeof c === 'object' ? deDungLaiChu_(c) : '';
    var r = chu ? docMauDe_(chu) : { cau: [], loi: [1] };
    if (r.loi.length || r.cau.length !== 1) { bo++; return; }
    var dk = Math.round(Number(c.doKhoRieng)), ch = deChuanChu_(c.chuongRieng || '').slice(0, 150);
    r.cau[0]._doKho = dk >= 1 && dk <= 5 ? dk : doKho;   // đề lẫn: độ khó / chương riêng từng câu
    r.cau[0]._chuong = ch || chuong;
    r.cau[0]._bai = deChuanChu_(c.baiRieng || '').slice(0, 150);
    hop.push(r.cau[0]);
  });
  if (!hop.length) throw new Error('Không có câu hợp lệ để lưu.');
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var shC = SpreadsheetApp.getActive().getSheetByName(TAB.CAU);
    if (shC && typeof damBaoTieuDe_ === 'function') damBaoTieuDe_(shC, HEADERS.NganHangCau);
    var max = 0;
    docBang_(TAB.CAU).forEach(function (r) { var m = /^Q(\d+)$/.exec(String(r[0])); if (m && Number(m[1]) > max) max = Number(m[1]); });
    var rows = hop.map(function (c) {
      max++;
      return ['Q' + ('0000' + max).slice(-4), c._chuong, '', String(c._doKho), c.Loai, c.De, c.LuaChon, c.DapAn, c.LoiGiai, c.Anh, gv.ten, 'TRUE', plLop, plMon, c._bai || (c._chuong === chuong ? plBai : '')];
    });
    themDong_(TAB.CAU, rows);
    var ma = rows.map(function (r) { return r[0]; }), boDe = '';
    if (tenBo && typeof kdTaoBoDe_ === 'function') boDe = kdTaoBoDe_(tenBo, plLop, plMon, ma, gv.ten, pl.nguon || 'Nhập chữ / file Word');
    PropertiesService.getScriptProperties().setProperty('DATA_VER', String(Date.now()));
    return { them: rows.length, bo: bo, ma: ma, boDe: boDe };
  } finally {
    lock.releaseLock();
  }
}

/** gvDeGanDay(token) → { ds: câu đã up gần đây (mới nhất trước, tối đa 30), chuong: [{ten, soCau}] gợi ý chương }. */
function gvDeGanDay(token) {
  var gv = gvAuth_(token), tatCa = deQuyenTatCa_(gv), ds = [], dem = {};
  nganHang_().forEach(function (c) { var t = String(c.Chuong || ''); if (t) dem[t] = (dem[t] || 0) + 1; });
  docBang_(TAB.CAU).forEach(function (r) {
    if (!/^Q\d+$/.test(String(r[0])) || !r[10]) return;
    if (!tatCa && String(r[10]) !== gv.ten) return;
    ds.push({ maCau: String(r[0]), chuong: String(r[1]), doKho: Number(r[3]) || 1, loai: String(r[4]), de: String(r[5]).slice(0, 140),
      nguon: String(r[10]), bat: String(r[11]).toUpperCase() !== 'FALSE' });
  });
  return { ds: ds.slice(-30).reverse(), chuong: Object.keys(dem).sort().map(function (t) { return { ten: t, soCau: dem[t] }; }) };
}

/** gvDeSuaKho(token, dsMa, doKho, chuong) → { so, boQua }: đổi độ khó (1–5) cho nhiều câu đã có trong kho;
 *  chuong (tuỳ chọn) thì đổi luôn tên chương. GV thường chỉ sửa câu mình up; GV quyền "tất cả lớp" sửa được mọi câu. */
function gvDeSuaKho(token, dsMa, doKho, chuong) {
  var gv = gvAuth_(token), tatCa = deQuyenTatCa_(gv);
  doKho = Math.round(Number(doKho));
  if (!(doKho >= 1 && doKho <= 5)) throw new Error('Độ khó phải từ 1 đến 5.');
  chuong = chuong == null ? '' : deChuanChu_(chuong).slice(0, 150);
  dsMa = (dsMa instanceof Array ? dsMa : [dsMa]).map(String).filter(function (m, i, a) { return m && a.indexOf(m) === i; });
  if (!dsMa.length) throw new Error('Chưa chọn câu nào.');
  if (dsMa.length > 500) throw new Error('Mỗi lần sửa tối đa 500 câu.');
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var sh = SpreadsheetApp.getActive().getSheetByName(TAB.CAU), rows = docBang_(TAB.CAU), can = {}, so = 0, boQua = 0;
    dsMa.forEach(function (m) { can[m] = 1; });
    var cK = HEADERS.NganHangCau.indexOf('DoKho') + 1, cC = HEADERS.NganHangCau.indexOf('Chuong') + 1;
    rows.forEach(function (r, i) {
      if (!can[String(r[0])]) return;
      if (!tatCa && String(r[10]) !== gv.ten) { boQua++; return; }
      sh.getRange(i + 2, cK, 1, 1).setNumberFormat('@').setValue(String(doKho));
      if (chuong) sh.getRange(i + 2, cC, 1, 1).setValue(chuong);
      so++;
    });
    if (!so && boQua) throw new Error('Các câu này do giáo viên khác up, thầy cô không sửa được.');
    PropertiesService.getScriptProperties().setProperty('DATA_VER', String(Date.now()));
    return { so: so, boQua: boQua };
  } finally {
    lock.releaseLock();
  }
}

/** gvDeSuaBai(token, dsMa, bai) → { so, boQua }: gắn tên bài cho câu đã có (bai rỗng = bỏ gắn). */
function gvDeSuaBai(token, dsMa, bai) {
  gvAuth_(token); /* gắn bài: giáo viên nào cũng gắn được mọi câu */
  bai = deChuanChu_(bai || '').slice(0, 150);
  dsMa = (dsMa instanceof Array ? dsMa : [dsMa]).map(String).filter(String).slice(0, 500);
  if (!dsMa.length) throw new Error('Chưa chọn câu nào.');
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var sh = SpreadsheetApp.getActive().getSheetByName(TAB.CAU), rows = docBang_(TAB.CAU), can = {}, so = 0;
    dsMa.forEach(function (m) { can[m] = 1; });
    var cB = HEADERS.NganHangCau.indexOf('Bai') + 1;
    rows.forEach(function (r, i) {
      if (!can[String(r[0])]) return;
      sh.getRange(i + 2, cB, 1, 1).setValue(bai); so++;
    });
    PropertiesService.getScriptProperties().setProperty('DATA_VER', String(Date.now()));
    return { so: so, boQua: 0 };
  } finally { lock.releaseLock(); }
}

/** gvDeLayCau(token, maCau) → { maCau, chu (mẫu chữ để sửa), doKho, chuong, bai, lop, mon, nguon, bat, sua (có quyền sửa) }. */
function gvDeLayCau(token, maCau) {
  var gv = gvAuth_(token), tatCa = deQuyenTatCa_(gv);
  maCau = String(maCau || '');
  var c = null;
  docBang_(TAB.CAU).forEach(function (r) { if (String(r[0]) === maCau) c = r; });
  if (!c) throw new Error('Không thấy câu ' + maCau + '.');
  var H = HEADERS.NganHangCau, o = {};
  H.forEach(function (h, i) { o[h] = c[i]; });
  return { maCau: maCau, chu: deDungLaiChu_(o), doKho: Number(o.DoKho) || 1, chuong: String(o.Chuong || ''), bai: String(o.Bai || ''),
    lop: String(o.Lop || ''), mon: String(o.Mon || ''), nguon: String(o.Nguon || ''), bat: String(o.Bat).toUpperCase() !== 'FALSE',
    sua: tatCa || String(o.Nguon) === gv.ten, cau: typeof kdTomCau_ === 'function' ? kdTomCau_(o) : null };
}

/** gvDeSuaCau(token, maCau, chu, tt) → { ok, cau }: sửa 1 câu đã có trong kho (giữ nguyên mã câu, người up, bật/tắt).
 *  chu: mẫu chữ của đúng 1 câu (đọc lại bằng docMauDe_). tt: { doKho 1–5, chuong, bai, lop '6'..'9'|'', mon }.
 *  GV thường chỉ sửa câu mình up; GV quyền "tất cả lớp" sửa được mọi câu. Bài đã làm trước đó không bị chấm lại. */
function gvDeSuaCau(token, maCau, chu, tt) {
  var gv = gvAuth_(token), tatCa = deQuyenTatCa_(gv);
  maCau = String(maCau || ''); tt = tt && typeof tt === 'object' ? tt : {};
  var r = docMauDe_(chu);
  if (r.loi.length) throw new Error('Dòng ' + r.loi[0].dong + ': ' + r.loi[0].lyDo);
  if (r.cau.length !== 1) throw new Error('Ô nội dung phải có đúng 1 câu (đang có ' + r.cau.length + ').');
  var c = r.cau[0], H = HEADERS.NganHangCau;
  var chuong = deChuanChu_(tt.chuong || '').slice(0, 150);
  if (!chuong) throw new Error('Hãy chọn hoặc gõ tên chương.');
  var dk = Math.round(Number(tt.doKho));
  if (!(dk >= 1 && dk <= 5)) throw new Error('Độ khó phải từ 1 đến 5.');
  var lop = /^[6-9]$/.test(String(tt.lop || '')) ? String(tt.lop) : '';
  var mon = (typeof KD_MON !== 'undefined' && KD_MON.indexOf(tt.mon) >= 0) ? tt.mon : '';
  var bai = deChuanChu_(tt.bai || '').slice(0, 150);
  var chB = bai && typeof kdChuongCuaBai_ === 'function' ? kdChuongCuaBai_(lop, bai) : '';
  if (chB) chuong = chB;
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var rows = docBang_(TAB.CAU), idx = -1;
    rows.forEach(function (x, i) { if (String(x[0]) === maCau) idx = i; });
    if (idx < 0) throw new Error('Không thấy câu ' + maCau + '.');
    if (!tatCa && String(rows[idx][10]) !== gv.ten) throw new Error('Câu này do giáo viên khác up, thầy cô không sửa được.');
    var moi = rows[idx].slice(0, H.length);
    while (moi.length < H.length) moi.push('');
    var dat = { Chuong: chuong, DoKho: String(dk), Loai: c.Loai, De: c.De, LuaChon: c.LuaChon, DapAn: c.DapAn, LoiGiai: c.LoiGiai, Anh: c.Anh, Lop: lop, Mon: mon, Bai: bai };
    Object.keys(dat).forEach(function (k) { var j = H.indexOf(k); if (j >= 0) moi[j] = dat[k]; });
    var sh = SpreadsheetApp.getActive().getSheetByName(TAB.CAU);
    sh.getRange(idx + 2, 1, 1, H.length).setNumberFormat('@').setValues([moi]);
    PropertiesService.getScriptProperties().setProperty('DATA_VER', String(Date.now()));
    var o = {}; H.forEach(function (h, i) { o[h] = moi[i]; });
    return { ok: true, cau: typeof kdTomCau_ === 'function' ? kdTomCau_(o) : null };
  } finally { lock.releaseLock(); }
}

/** gvDeDoiPhanLoai(token, maCau, tt) → { ok, cau }: câu "không thuộc lớp/môn này" → chọn lại lớp, môn, chương, bài (giữ nội dung).
 *  tt: { lop '6'..'9', mon, chuong, bai }. Có bài thì chương lấy theo bài. Quyền như sửa câu. */
function gvDeDoiPhanLoai(token, maCau, tt) {
  var gv = gvAuth_(token), tatCa = deQuyenTatCa_(gv);
  maCau = String(maCau || ''); tt = tt && typeof tt === 'object' ? tt : {};
  var lop = /^[6-9]$/.test(String(tt.lop || '')) ? String(tt.lop) : '';
  if (!lop) throw new Error('Hãy chọn lớp.');
  var mon = (typeof KD_MON !== 'undefined' && KD_MON.indexOf(tt.mon) >= 0) ? tt.mon : '';
  if (!mon) throw new Error('Hãy chọn môn.');
  var bai = deChuanChu_(tt.bai || '').slice(0, 150), chuong = deChuanChu_(tt.chuong || '').slice(0, 150);
  var chB = bai && typeof kdChuongCuaBai_ === 'function' ? kdChuongCuaBai_(lop, bai) : '';
  if (chB) chuong = chB;
  if (!chuong) throw new Error('Hãy chọn chương.');
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var rows = docBang_(TAB.CAU), idx = -1, H = HEADERS.NganHangCau;
    rows.forEach(function (x, i) { if (String(x[0]) === maCau) idx = i; });
    if (idx < 0) throw new Error('Không thấy câu ' + maCau + '.');
    if (!tatCa && String(rows[idx][10]) !== gv.ten) throw new Error('Câu này do giáo viên khác up, thầy cô không sửa được.');
    var moi = rows[idx].slice(0, H.length);
    while (moi.length < H.length) moi.push('');
    var dat = { Lop: lop, Mon: mon, Chuong: chuong, Bai: bai };
    Object.keys(dat).forEach(function (k) { var j = H.indexOf(k); if (j >= 0) moi[j] = dat[k]; });
    SpreadsheetApp.getActive().getSheetByName(TAB.CAU).getRange(idx + 2, 1, 1, H.length).setNumberFormat('@').setValues([moi]);
    PropertiesService.getScriptProperties().setProperty('DATA_VER', String(Date.now()));
    var o = {}; H.forEach(function (h, i) { o[h] = moi[i]; });
    return { ok: true, cau: typeof kdTomCau_ === 'function' ? kdTomCau_(o) : null };
  } finally { lock.releaseLock(); }
}

/** gvDeTat(token, maCau, bat) → { ok, bat }. bat === true thì bật lại; mặc định tắt (Bat FALSE). */
function gvDeTat(token, maCau, bat) {
  var gv = gvAuth_(token), tatCa = deQuyenTatCa_(gv);
  maCau = String(maCau || '');
  if (!/^Q\d+$/.test(maCau)) throw new Error('Chỉ tắt/bật được câu do giáo viên up (mã Q…).');
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var rows = docBang_(TAB.CAU), idx = -1;
    rows.forEach(function (r, i) { if (String(r[0]) === maCau) idx = i; });
    if (idx < 0) throw new Error('Không thấy câu ' + maCau + '.');
    if (!tatCa && String(rows[idx][10]) !== gv.ten) throw new Error('Câu này do giáo viên khác up.');
    var sh = SpreadsheetApp.getActive().getSheetByName(TAB.CAU), v = bat === true ? 'TRUE' : 'FALSE';
    sh.getRange(idx + 2, HEADERS.NganHangCau.indexOf('Bat') + 1, 1, 1).setNumberFormat('@').setValue(v);
    PropertiesService.getScriptProperties().setProperty('DATA_VER', String(Date.now()));
    return { ok: true, bat: v === 'TRUE' };
  } finally {
    lock.releaseLock();
  }
}

if (typeof module !== 'undefined') {
  module.exports = Object.assign(module.exports || {}, { docMauDe_: docMauDe_, CHAM_KIEU_: CHAM_KIEU_, modDeGuiCau_: modDeGuiCau_, deHoanVi_: deHoanVi_ });
}

/* ===== ModDiem.gs ===== */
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
  var buoi = typeof nvBuoiCuaLop_ === 'function' ? nvBuoiCuaLop_(a, lop, 35) : [];
  var chon = typeof nvChonBuoiZoom_ === 'function' ? nvChonBuoiZoom_(buoi, String(goiY.ngayNhac || ''), String(goiY.ngayFile || '')) : { ngay: '', theo: '' };
  return { maBam: maBam, daNhap: daNhap, dong: dong, lenh: lenh, dsHs: ds, buoi: buoi, ngayChon: chon.ngay, theo: chon.theo, homNay: homNay_(),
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

/* ===== ModHuyHieuAn.gs ===== */
/** Mô-đun B: huy hiệu ẩn (bí mật). Chỉ tính từ lượt luyện đề, không ghi Sheet. */

var HHA_DS = [
  { ma: 'CU_DEM', ten: 'Cú đêm' },
  { ma: 'GA_GAY', ten: 'Gà gáy sớm' },
  { ma: 'BA_LIEN_10', ten: 'Ba liền mười' },
  { ma: 'NGAY_2011', ten: 'Ngày tri ân' },
  { ma: 'TRO_LAI', ten: 'Trở lại rồi đây' },
  { ma: 'NGHIN_CAU', ten: 'Nghìn câu đúng' },
  { ma: 'CAY_NAM_DE', ten: 'Năm đề một ngày' },
  { ma: 'DUNG_DAY', ten: 'Ngã đâu đứng đó' },
  { ma: 'BACH_PHAT', ten: 'Bách phát bách trúng' },
  { ma: 'TAP_TRUNG', ten: 'Tập trung tuyệt đối' },
  { ma: 'CANH_TAY_VANG', ten: 'Cánh tay vàng' },
  { ma: 'NAM_MOI', ten: 'Khởi đầu năm mới' },
  { ma: 'NOP_SOM', ten: 'Nộp sớm' },
  { ma: 'TRUYEN_LUA', ten: 'Người truyền lửa' }
];

function hhaGio_(t) { return Number(String(t).slice(11, 13)) || 0; }

/** Ngày yyyy-MM-dd → số ngày (UTC) để trừ nhau. */
function hhaSoNgay_(s) {
  return Math.round(Date.UTC(Number(s.slice(0, 4)), Number(s.slice(5, 7)) - 1, Number(s.slice(8, 10))) / 86400000);
}

/** Hàm thuần: nhận mảng lượt {thoiGian, soCau, soDung, de, roiLan} (+ điểm lớp [{thoiGian, diem, nguon}]), trả về [{ma, ten, ngay}] đã đạt. */
function modTinhHuyHieuAn_(luot, diemLop, them) {
  them = them || {};
  var ls = (luot || []).filter(function (l) { return l && l.thoiGian; })
    .sort(function (a, b) { return a.thoiGian < b.thoiGian ? -1 : a.thoiGian > b.thoiGian ? 1 : 0; });
  var ten = {};
  HHA_DS.forEach(function (h) { ten[h.ma] = h.ten; });
  var dat = {};
  function cho(ma, l) { if (!dat[ma]) dat[ma] = String(l.thoiGian).slice(0, 10); }
  var tongDung = 0, demNgay = {}, lien10 = 0, i;
  for (i = 0; i < ls.length; i++) {
    var l = ls[i], g = hhaGio_(l.thoiGian), ng = String(l.thoiGian).slice(0, 10);
    if (g >= 22 || g < 5) cho('CU_DEM', l);
    if (g === 5) cho('GA_GAY', l);
    if (ng.slice(5) === '11-20') cho('NGAY_2011', l);
    if (ng.slice(5) === '01-01') cho('NAM_MOI', l);
    var tron = l.soCau >= 10 && l.soDung >= l.soCau;
    lien10 = tron ? lien10 + 1 : 0;
    if (lien10 >= 3) cho('BA_LIEN_10', l);
    if (lien10 >= 5) cho('BACH_PHAT', l);
    /* đề cô giao: không rời bài lần nào, đúng từ 80% */
    if (/\[GD\d+\]\s*$/.test(String(l.de || '')) && !(Number(l.roiLan) > 0) && l.soCau > 0 && l.soDung / l.soCau >= 0.8) cho('TAP_TRUNG', l);
    /* nộp đề cô giao trước hạn ít nhất 2 ngày */
    var gd = /\[(GD\d+)\]\s*$/.exec(String(l.de || '')), han = gd && them.hanGiao ? them.hanGiao[gd[1]] : '';
    if (han && hhaSoNgay_(han) - hhaSoNgay_(ng) >= 2) cho('NOP_SOM', l);
    tongDung += l.soDung || 0;
    if (tongDung >= 1000) cho('NGHIN_CAU', l);
    demNgay[ng] = (demNgay[ng] || 0) + 1;
    if (demNgay[ng] >= 5) cho('CAY_NAM_DE', l);
    if (i > 0) {
      var p = ls[i - 1], np = String(p.thoiGian).slice(0, 10);
      if (hhaSoNgay_(ng) - hhaSoNgay_(np) >= 8) cho('TRO_LAI', l);
      if (p.soCau > 0 && p.soDung / p.soCau <= 0.4 && l.soCau > 0 && l.soDung / l.soCau >= 0.8) cho('DUNG_DAY', l);
    }
  }
  /* Cánh tay vàng: thầy cô cộng điểm lớp (bằng tay hoặc chat Zoom, không tính điểm tự động) từ 10 lần trong 1 tháng */
  var theoThang = {};
  (diemLop || []).slice().sort(function (a, b) { return a.thoiGian < b.thoiGian ? -1 : 1; }).forEach(function (r) {
    if (!(Number(r.diem) > 0) || (r.nguon !== 'tay' && r.nguon !== 'zoom')) return;
    var th = String(r.thoiGian).slice(0, 7);
    theoThang[th] = (theoThang[th] || 0) + 1;
    if (theoThang[th] >= 10) cho('CANH_TAY_VANG', r);
  });
  /* Người truyền lửa: cổ vũ bạn 10 lần (ngayCoVu: ngày của từng lần cổ vũ) */
  var cv = (them.ngayCoVu || []).slice().sort();
  if (cv.length >= 10) cho('TRUYEN_LUA', { thoiGian: cv[9] });
  return HHA_DS.filter(function (h) { return dat[h.ma]; })
    .map(function (h) { return { ma: h.ma, ten: ten[h.ma], ngay: dat[h.ma] }; });
}

/** Lượt được xét huy hiệu: bỏ lượt bị app tự nộp vì rời bài quá số lần, và lượt không đúng câu nào. Hàm thuần. */
function hhaLuotHopLe_(luot) {
  return (luot || []).filter(function (l) { return l && !l.tuNopRoi && Number(l.soDung) > 0; });
}

/** Gắn vào d.mod.HuyHieuAn. */
function modDuLieuHuyHieuAn_(hs, d) {
  var dl = [];
  try { dl = ddDongDiem_().filter(function (r) { return r.ma === hs.ma; }); } catch (e) { }
  var them = { hanGiao: {}, ngayCoVu: [] };
  try { kdDocGiao_().forEach(function (g) { if (g.han) them.hanGiao[g.ma] = g.han; }); } catch (e) { }
  try { modTtDoc_(CV_TAB, CV_HEAD.length).forEach(function (r) { if (String(r[0]) === hs.ma && r[2]) them.ngayCoVu.push(String(r[2])); }); } catch (e) { }
  var dem = {}; try { dem = hhDemDat_(); } catch (e) { }
  return { ds: modTinhHuyHieuAn_(hhaLuotHopLe_(luotCuaHs_(hs.ma)), dl, them), tong: HHA_DS.length, deo: hhDeoCua_(hs.ma), dem: dem };
}

/* ---------- Huy hiệu đeo ở avatar: em chọn 1 huy hiệu đã đạt (thường hoặc bí mật), cả lớp thấy ở bảng xếp hạng ----------
   ScriptProperty HH_DEO = { maHS: maHuyHieu } */
function hhDeoDoc_() { try { return JSON.parse(PropertiesService.getScriptProperties().getProperty('HH_DEO') || '{}') || {}; } catch (e) { return {}; } }
function hhDeoCua_(ma) { return hhDeoDoc_()[String(ma)] || ''; }
function modHhDeo(token, maHH) {
  var hs = auth_(token);
  maHH = String(maHH || '').trim().toUpperCase().slice(0, 30);
  if (maHH) {
    var exp = expCuaHs_(hs.ma), tongDung = luotCuaHs_(hs.ma).reduce(function (s, l) { return s + l.soDung; }, 0);
    var co = tinhHuyHieu_(hocTapCuaHs_(hs.ma), { chuoi: exp.chuoi, cap: exp.cap }, tongDung).some(function (h) { return h.dat && h.ma === maHH; });
    if (!co) try { co = modDuLieuHuyHieuAn_(hs, {}).ds.some(function (h) { return h.ma === maHH; }); } catch (e) { }
    if (!co) throw new Error('Em chưa đạt huy hiệu này.');
  }
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var m = hhDeoDoc_();
    if (maHH) m[hs.ma] = maHH; else delete m[hs.ma];
    PropertiesService.getScriptProperties().setProperty('HH_DEO', JSON.stringify(m));
  } finally { lock.releaseLock(); }
  return { deo: maHH };
}

/* ---------- Đếm số em trong trung tâm đã đạt từng huy hiệu (thường + bí mật), không tính tài khoản TN. Lưu đệm 30 phút. ---------- */
function hhDemDat_() {
  var cache = CacheService.getScriptCache(), c = cache.get('hh_dem');
  if (c) return JSON.parse(c);
  var dem = {}, hsDs = hsConHoc_().filter(function (h) { return !/^TN\d/.test(h.ma); });
  var ht = {}, lu = {}, ex = {}, dl = {}, han = {}, cv = {};
  docBang_(TAB.HOCTAP).forEach(function (r) { if (r[0]) (ht[r[0]] = ht[r[0]] || []).push({ lop: r[1], thang: r[2], tomTat: JSON.parse(r[4] || '{}'), chiTiet: {} }); });
  docBang_(TAB.LUOT).forEach(function (r) {
    if (!r[1]) return;
    var roi = null; try { roi = r[9] ? JSON.parse(String(r[9])) : null; } catch (e) { }
    (lu[String(r[1])] = lu[String(r[1])] || []).push({ thoiGian: String(r[2]), de: r[3], soCau: Number(r[4]), soDung: Number(r[5]), tuNopRoi: !!(roi && roi.tuNop), roiLan: roi ? Number(roi.lan) || 0 : 0 });
  });
  docBang_(TAB.EXP).forEach(function (r) { ex[String(r[0])] = { chuoi: Number(r[8]) || 0, cap: Number(r[6]) || 0 }; });
  try { ddDongDiem_().forEach(function (r) { (dl[r.ma] = dl[r.ma] || []).push(r); }); } catch (e) { }
  try { kdDocGiao_().forEach(function (g) { if (g.han) han[g.ma] = g.han; }); } catch (e) { }
  try { modTtDoc_(CV_TAB, CV_HEAD.length).forEach(function (r) { if (r[2]) (cv[String(r[0])] = cv[String(r[0])] || []).push(String(r[2])); }); } catch (e) { }
  function cong(m) { dem[m] = (dem[m] || 0) + 1; }
  hsDs.forEach(function (h) {
    var l = lu[h.ma] || [], td = l.reduce(function (s, x) { return s + (x.soDung || 0); }, 0);
    try { tinhHuyHieu_(ht[h.ma] || [], ex[h.ma] || { chuoi: 0, cap: 0 }, td).forEach(function (b) { if (b.dat) cong(b.ma); }); } catch (e) { }
    try { modTinhHuyHieuAn_(hhaLuotHopLe_(l), dl[h.ma] || [], { hanGiao: han, ngayCoVu: cv[h.ma] || [] }).forEach(function (b) { cong(b.ma); }); } catch (e) { }
  });
  dem._tong = hsDs.length;
  try { cache.put('hh_dem', JSON.stringify(dem), 1800); } catch (e) { }
  return dem;
}

/* ===== ModLinhVat.gs ===== */
/* ================= Mô-đun A: Linh vật =================
   Tab LinhVat (MaHS, LinhVat, NgayChon): mỗi em 1 dòng, đổi linh vật thì ghi đè dòng đó.
   Ngày thi (tuỳ chọn): thêm dòng NGAY_THI vào tab CauHinh (ngày hoặc chữ yyyy-MM-dd), linh vật sẽ nhắc trước 7 ngày. */

var LV_TAB = 'LinhVat';
var LV_HEAD = ['MaHS', 'LinhVat', 'NgayChon'];
var LV_HOP_LE = ['dragon', 'phoenix', 'cat', 'wolf', 'hero', 'sage', 'tree', 'star'];

function lvDocTab_() {
  var sh = SpreadsheetApp.getActive().getSheetByName(LV_TAB);
  if (!sh || sh.getLastRow() < 2) return [];
  return sh.getRange(2, 1, sh.getLastRow() - 1, LV_HEAD.length).getValues();
}

/** Linh vật của 1 em ('' nếu chưa chọn). Dùng cả cho hồ sơ bạn (mô-đun D). */
function modLinhVatCongKhai_(ma) {
  ma = String(ma || '');
  var r = lvDocTab_().filter(function (x) { return String(x[0]) === ma; })[0];
  var l = r ? String(r[1]) : '';
  return lvHopLe_(l, true) ? l : '';
}

function lvNgayThi_() {
  var v = docCauHinh_().NGAY_THI;
  if (!v) return '';
  if (Object.prototype.toString.call(v) === '[object Date]') return Utilities.formatDate(v, 'Asia/Ho_Chi_Minh', 'yyyy-MM-dd');
  var s = String(v).trim(), m = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (m) return m[3] + '-' + ('0' + m[2]).slice(-2) + '-' + ('0' + m[1]).slice(-2);
  return /^\d{4}-\d{2}-\d{2}$/.test(s) ? s : '';
}

/** Gắn vào layDuLieu: d.mod.LinhVat = { linhVat, ngayThi }. Chỉ đọc. */
function modDuLieuLinhVat_(hs, d) {
  var ngayThi = '';
  try { ngayThi = lvNgayThi_(); } catch (e) { }
  return { linhVat: modLinhVatCongKhai_(hs.ma), ngayThi: ngayThi };
}

/** Em chọn hoặc đổi linh vật. */
function modLinhVatChon(token, ma) {
  var hs = auth_(token);
  ma = String(ma || '').trim();
  if (!lvHopLe_(ma) && !(typeof dqDuocDung_ === 'function' && dqDuocDung_(hs.ma, ma))) throw new Error('Linh vật không hợp lệ.');
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var ss = SpreadsheetApp.getActive(), sh = ss.getSheetByName(LV_TAB);
    if (!sh) {
      sh = ss.insertSheet(LV_TAB);
      sh.getRange(1, 1, 1, LV_HEAD.length).setValues([LV_HEAD]);
      sh.setFrozenRows(1);
      sh.getRange('C:C').setNumberFormat('@');
    }
    var ds = sh.getLastRow() > 1 ? sh.getRange(2, 1, sh.getLastRow() - 1, 1).getValues() : [], i;
    for (i = 0; i < ds.length; i++) if (String(ds[i][0]) === hs.ma) break;
    if (i < ds.length) sh.getRange(i + 2, 2, 1, 2).setValues([[ma, homNay_()]]);
    else sh.appendRow([hs.ma, ma, homNay_()]);
  } finally {
    lock.releaseLock();
  }
  return { linhVat: ma };
}

/* ---------- Ảnh linh vật tự vẽ (trang quản trị tải lên) ----------
   ScriptProperties LV_ANH = { dragon: { "0": url, "4": url }, … }: ảnh ở mức k dùng cho mức k trở lên,
   tới mức có ảnh khác. Linh vật / mức không có ảnh thì vẽ như cũ. */
function lvAnhDoc_() {
  try { return JSON.parse(PropertiesService.getScriptProperties().getProperty('LV_ANH') || '{}') || {}; } catch (e) { return {}; }
}
/** Quản trị: đặt / xoá ảnh cho (linh vật, mức 0–9). url rỗng = xoá. */
function qtLvAnhDat_(line, k, url) {
  line = String(line || ''); k = Math.floor(Number(k));
  if (!lvHopLe_(line, true)) throw new Error('Linh vật không hợp lệ.');
  if (!(k >= 0 && k <= 9)) throw new Error('Mức phải từ 1 đến 10.');
  url = String(url || '');
  if (url && !/^https:\/\/[^\s"'<>]+$/.test(url)) throw new Error('Link ảnh không hợp lệ.');
  var m = lvAnhDoc_();
  m[line] = m[line] || {};
  if (url) m[line][String(k)] = url; else delete m[line][String(k)];
  if (!Object.keys(m[line]).length) delete m[line];
  PropertiesService.getScriptProperties().setProperty('LV_ANH', JSON.stringify(m));
  return m;
}

/* ---------- Linh vật cô tự thêm ----------
   ScriptProperties LV_MOI = [{ id: 'm…', n: 'Tên', ic: '🦊', st: [10 tên mức], an: false }].
   Em chỉ chọn được linh vật mới khi đã có ảnh ở Mức 1 và không bị ẩn. Em đang dùng linh vật bị ẩn vẫn giữ được. */
function lvMoiDoc_() {
  try { var v = JSON.parse(PropertiesService.getScriptProperties().getProperty('LV_MOI') || '[]'); return Array.isArray(v) ? v : []; } catch (e) { return []; }
}
function lvMoiGhi_(ds) { PropertiesService.getScriptProperties().setProperty('LV_MOI', JSON.stringify(ds)); }
/** ma có phải linh vật hợp lệ? coAn = tính cả linh vật đã ẩn (để em đang dùng vẫn giữ). */
function lvHopLe_(ma, coAn) {
  ma = String(ma || '');
  if (LV_HOP_LE.indexOf(ma) >= 0) return true;
  if (/^ta_(dragon_d|satan|matu|fox|blackhole|jiang)$/.test(ma)) return true;   /* nhánh Tà tu: 5 mức (0–4) */
  var anh = lvAnhDoc_();
  return lvMoiDoc_().some(function (x) { return x.id === ma && (coAn || (!x.an && anh[ma] && anh[ma]['0'])); });
}
/** Công khai: ảnh + danh sách linh vật mới (chỉ con đang mở, có ảnh mức 1). */
function lvTatDoc_() { try { return JSON.parse(PropertiesService.getScriptProperties().getProperty('LV_TAT') || '[]') || []; } catch (e) { return []; } }
function modLvDs() {
  var anh = lvAnhDoc_(), tat = lvTatDoc_();
  tat.forEach(function (l) { delete anh[l]; });
  return { anh: anh, moi: lvMoiDoc_().filter(function (x) { return !x.an && anh[x.id] && anh[x.id]['0']; }).map(function (x) { return { id: x.id, n: x.n, ic: x.ic, st: x.st }; }) };
}
function lvChuanMoi_(o) {
  var n = String(o.n || '').replace(/\s+/g, ' ').trim().slice(0, 40);
  if (!n) throw new Error('Đặt tên linh vật trước nhé.');
  var ic = String(o.ic || '').trim().slice(0, 8) || '⭐';
  var st = (Array.isArray(o.st) ? o.st : String(o.st || '').split(/\n|,/)).map(function (x) { return String(x || '').trim().slice(0, 40); });
  var ra = [];
  for (var i = 0; i < 10; i++) ra.push(st[i] || (n + ' ' + (i + 1)));
  return { n: n, ic: ic, st: ra };
}
/** Quản trị: thêm / sửa / ẩn / hiện linh vật mới. → { anh, moi (tất cả) } */
function qtLvMoi_(viec, o) {
  o = o || {};
  var ds = lvMoiDoc_();
  if (viec === 'them') {
    var c = lvChuanMoi_(o);
    if (ds.length >= 30) throw new Error('Tối đa 30 linh vật thêm.');
    c.id = 'm' + Date.now().toString(36); c.an = false;
    ds.push(c);
  } else {
    var x = ds.filter(function (y) { return y.id === String(o.id || ''); })[0];
    if (!x) throw new Error('Không thấy linh vật này.');
    if (viec === 'sua') { var c2 = lvChuanMoi_(o); x.n = c2.n; x.ic = c2.ic; x.st = c2.st; }
    else if (viec === 'an') x.an = !!o.an;
    else throw new Error('Việc không hợp lệ.');
  }
  lvMoiGhi_(ds);
  return { anh: lvAnhDoc_(), moi: ds };
}
function qtLvTatCa_() { return { anh: lvAnhDoc_(), moi: lvMoiDoc_(), tat: lvTatDoc_() }; }

/** Quản trị: bật/tắt ảnh tự vẽ của 1 linh vật (tắt = dùng hình mặc định, ảnh vẫn giữ). */
function qtLvBatTat_(line, tat) {
  var ds = lvTatDoc_().filter(function (l) { return l !== String(line); });
  if (tat) ds.push(String(line));
  PropertiesService.getScriptProperties().setProperty('LV_TAT', JSON.stringify(ds));
  return qtLvTatCa_();
}

/* ===== ModThuThach.gs ===== */
/**
 * Mô-đun D – Thử thách tháng của lớp + Hồ sơ bạn + Cổ vũ.
 * Tab mới: ThuThach (thầy đặt), CoVu (app ghi). Chỉ ĐỌC Sheet lớp; không tự cộng EXP thưởng.
 * Cần Code.gs (TAB, docBang_, docCauHinh_) và Api.gs (auth_, timHs_, homNay_, gioNay_, luotCuaHs_, expCuaHs_, hocTapCuaHs_, tinhHuyHieu_).
 */
var TT_TAB = 'ThuThach';
var CV_TAB = 'CoVu';
var TT_HEAD = ['Thang', 'Lop', 'TenThuThach', 'MucTieuCauDung', 'PhanThuongEXP', 'MoTa'];
var CV_HEAD = ['TuMa', 'DenMa', 'Ngay', 'ThoiGian', 'DaXem'];
var CV_TOI_DA_NGAY = 3;
var TT_DEM_GIAY = 300;

/** Tên rút gọn: 2 từ cuối (không để lộ họ tên đầy đủ). */
function modTtTenNgan_(ten) {
  var w = String(ten || '').trim().split(/\s+/).filter(Boolean);
  return w.slice(-2).join(' ') || '?';
}

function modTtThangStr_(v) {
  if (v instanceof Date) return Utilities.formatDate(v, 'Asia/Ho_Chi_Minh', 'yyyy-MM');
  return String(v == null ? '' : v).trim().slice(0, 7);
}

/** Đọc tab theo số cột của chính mô-đun (docBang_ chỉ biết các tab có trong HEADERS). */
function modTtDoc_(ten, soCot) {
  var sh = SpreadsheetApp.getActive().getSheetByName(ten);
  if (!sh || sh.getLastRow() < 2) return [];
  return sh.getRange(2, 1, sh.getLastRow() - 1, soCot).getValues();
}

/** Tạo tab nếu chưa có. Gọi trong Lock hoặc từ trình soạn thảo. Cột ngày để dạng chữ. */
function modTtTaoTab_(ten, tieuDe, dongMau) {
  var ss = SpreadsheetApp.getActive(), sh = ss.getSheetByName(ten);
  if (sh) return sh;
  sh = ss.insertSheet(ten);
  sh.getRange(1, 1, 1, tieuDe.length).setValues([tieuDe]).setFontWeight('bold');
  sh.setFrozenRows(1);
  sh.getRange('A:E').setNumberFormat('@');
  if (dongMau) sh.getRange(2, 1, 1, dongMau.length).setNumberFormat('@').setValues([dongMau]);
  return sh;
}

/** Chạy tay 1 lần từ trình soạn thảo (hoặc tự chạy khi cần): tạo 2 tab mới. */
function modThuThachCaiDat() {
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    modTtTaoTab_(TT_TAB, TT_HEAD, [homNay_().slice(0, 7), '*', 'Thử thách tháng: cả lớp cùng luyện đề', 60, 50,
      'Mỗi lớp một mục tiêu riêng (trung bình 60 câu đúng mỗi bạn). Cả lớp cùng luyện đề: đủ số câu đúng là cả lớp được thưởng!']);
    modTtTaoTab_(CV_TAB, CV_HEAD, null);
  } finally { lock.releaseLock(); }
  return 'Đã có tab ' + TT_TAB + ' và ' + CV_TAB;
}

/** Thử thách của tháng áp dụng cho lớp: dòng riêng của lớp được ưu tiên hơn dòng "*". */
function modTtChonThuThach_(thang, lop) {
  var rows = modTtDoc_(TT_TAB, TT_HEAD.length), chung = null, rieng = null;
  rows.forEach(function (r) {
    if (modTtThangStr_(r[0]) !== thang || !String(r[2]).trim()) return;
    var l = String(r[1]).trim();
    if (l === '*' || l === '') { if (!chung) chung = r; } else if (l === lop) { if (!rieng) rieng = r; }
  });
  var r = rieng || chung;
  if (!r) return null;
  return { thang: thang, lop: String(r[1]).trim() || '*', ten: String(r[2]).replace(/\s*\(sửa dòng này\)\s*/i, '').trim() || 'Thử thách tháng', mucTieu: Number(r[3]) || 0, thuongExp: Number(r[4]) || 0, moTa: String(r[5] || '') };
}

/** Tổng câu đúng luyện đề trong tháng: { tong, m: {ma: soDung} }. Đệm 5 phút theo (tháng, lớp). */
/** Môn của lượt có hợp với lớp không: lớp "Lý …" tính câu Vật lý, lớp "Hoá Sinh …" tính câu Hoá + Sinh, lớp ghép "Lý Hoá Sinh" / khác tính mọi môn. Hàm thuần. */
function ttMonHopLop_(lop, mon) {
  var l = boDau_(lop || ''), m = boDau_(mon || '');
  var coLy = /(^|\s)ly(\s|$)/.test(l), coHS = /(^|\s)(hoa|sinh)(\s|$)/.test(l);
  if (!m || (coLy && coHS) || (!coLy && !coHS)) return true;
  if (coLy) return /vat ly/.test(m);
  return /hoa|sinh/.test(m);
}
/** Các lớp của em (lớp chính + CacLop) theo mã. */
function ttLopCuaHs_() {
  var o = {};
  docBang_(TAB.HS).forEach(function (r) { if (r[0]) o[String(r[0])] = { lops: cacLopCuaDong_(r), conHoc: !/nghỉ|gộp/i.test(String(r[5])) }; });
  return o;
}
/** Câu đúng của 1 lượt chia theo môn (theo câu trong ChiTiet; không đọc được thì theo tên chương). */
function ttDungTheoMon_(r, monCau) {
  var out = {}, kq = null;
  try { kq = JSON.parse(String(r[8] || '')); } catch (e) { }
  if (kq instanceof Array && kq.length) {
    kq.forEach(function (k) { var mo = monCau[String(k[0])] || ttMonLuot_([], {}, r[3]) || 'Vật lý'; out[mo] = (out[mo] || 0) + (Number(k[2]) || 0); });
  } else { var mo = ttMonLuot_([], {}, r[3]) || 'Vật lý'; out[mo] = Number(r[5]) || 0; }
  return out;
}
function ttMonCau_() {
  var o = {};
  try { nganHang_().forEach(function (c) { o[String(c.MaCau)] = monCau_(c); }); } catch (e) { }
  return o;
}

function modTtTienDo_(thang, lop) {
  var cache = CacheService.getScriptCache(), key = 'tt:' + thang + ':' + lop + ':m', c = cache.get(key);
  if (c) return JSON.parse(c);
  var chung = lop === '*', lopCua = chung ? {} : ttLopCuaHs_(), monCau = chung ? {} : ttMonCau_();
  var m = {}, tong = 0;
  docBang_(TAB.LUOT).forEach(function (r) {
    if (String(r[2]).slice(0, 7) !== thang) return;
    var ma = String(r[1]), dung = 0;
    if (chung) dung = Number(r[5]) || 0;
    else {
      if (!lopCua[ma] || lopCua[ma].lops.indexOf(lop) < 0) return;
      var tm = ttDungTheoMon_(r, monCau);
      Object.keys(tm).forEach(function (mo) { if (ttMonHopLop_(lop, mo)) dung += tm[mo]; });
    }
    m[ma] = (m[ma] || 0) + dung; tong += dung;
  });
  var kq = { tong: Math.round(tong * 100) / 100, m: m };
  try { cache.put(key, JSON.stringify(kq), TT_DEM_GIAY); } catch (e) { }
  return kq;
}

/** Cổ vũ chưa xem của 1 em (không ghi). */
function modTtCoVuChuaXem_(ma) {
  var rows = modTtDoc_(CV_TAB, CV_HEAD.length).filter(function (r) { return String(r[1]) === ma && String(r[4]) !== 'x'; });
  if (!rows.length) return [];
  var ten = {};
  docBang_(TAB.HS).forEach(function (r) { ten[String(r[0])] = String(r[1]); });
  return rows.slice(-10).map(function (r) { return { tu: String(r[0]), ten: modTtTenNgan_(ten[String(r[0])]), thoiGian: String(r[3]) }; });
}

/** Gắn vào layDuLieu → d.mod.ThuThach. Nhanh, không ghi Sheet (nếu chưa có tab thì chỉ báo chua). */
function modDuLieuThuThach_(hs, d) {
  var hn = homNay_(), thang = hn.slice(0, 7), ss = SpreadsheetApp.getActive();
  var out = { thang: thang, thuThach: null, coVu: [], coVuConLai: CV_TOI_DA_NGAY };
  if (!ss.getSheetByName(TT_TAB)) {
    try { modThuThachCaiDat(); } catch (e) { out.chua = true; return out; }
  }
  var t = modTtChonThuThach_(thang, hs.lop);
  if (t) {
    /* dòng "*" = thử thách chung cho MỌI lớp nhưng mỗi lớp tính riêng: cột MucTieuCauDung là số câu đúng trung bình mỗi em,
       mục tiêu của lớp = số đó × sĩ số lớp. Dòng ghi tên lớp cụ thể: MucTieuCauDung là mục tiêu của cả lớp. */
    if (t.lop === '*') {
      var siSo = docBang_(TAB.HS).filter(function (r) { return cacLopCuaDong_(r).indexOf(hs.lop) >= 0 && !/nghỉ|gộp/i.test(String(r[5])); }).length || 1;
      t.moiEm = t.mucTieu; t.siSo = siSo;
      t.mucTieu = Math.max(10, Math.round(t.mucTieu * siSo));
      t.lop = hs.lop;
    }
    var td = modTtTienDo_(thang, t.lop);
    t.tienDo = td.tong;
    t.emDong = Math.round((td.m[hs.ma] || 0) * 100) / 100;
    t.soEm = Object.keys(td.m).length;
    t.xong = t.mucTieu > 0 && td.tong >= t.mucTieu;
    out.thuThach = t;
  }
  var homNay = modTtDoc_(CV_TAB, CV_HEAD.length).filter(function (r) { return String(r[0]) === hs.ma && String(r[2]) === hn; });
  out.coVuConLai = Math.max(0, CV_TOI_DA_NGAY - homNay.length);
  out.coVu = modTtCoVuChuaXem_(hs.ma);
  return out;
}

/** Hồ sơ công khai của 1 bạn: không trả điểm chi tiết, PIN, số điện thoại. */
function modThuThachHoSo(token, ma) {
  var hs = auth_(token);
  ma = String(ma || '').trim().toUpperCase();
  var ban = ma && timHs_(ma);
  if (!ban || /nghỉ|gộp/i.test(ban.trangThai)) throw new Error('Không tìm thấy bạn này.');
  if (ban.ma !== hs.ma && typeof hsDaVao_ === 'function' && !hsDaVao_()[ban.ma]) throw new Error('Bạn này chưa đăng nhập app.');
  var exp = expCuaHs_(ma), tongDung = luotCuaHs_(ma).reduce(function (s, l) { return s + l.soDung; }, 0);
  var hh = tinhHuyHieu_(hocTapCuaHs_(ma), { chuoi: exp.chuoi, cap: exp.cap }, tongDung);
  var hn = homNay_();
  var homNay = modTtDoc_(CV_TAB, CV_HEAD.length).filter(function (r) { return String(r[0]) === hs.ma && String(r[2]) === hn; });
  var kq = {
    ma: ban.ma, ten: modTtTenNgan_(ban.hoTen), lop: ban.lop, cap: exp.cap, exp: exp.tong, chuoi: exp.chuoi,
    soHuyHieu: hh.filter(function (h) { return h.dat; }).length, tongHuyHieu: hh.length,
    laToi: ban.ma === hs.ma, hh: typeof hhDeoCua_ === 'function' ? hhDeoCua_(ban.ma) : '',
    coVuConLai: Math.max(0, CV_TOI_DA_NGAY - homNay.length),
    daCoVuHomNay: homNay.some(function (r) { return String(r[1]) === ban.ma; })
  };
  if (typeof modLinhVatCongKhai_ === 'function') {
    try { kq.linhVat = modLinhVatCongKhai_(ban.ma); } catch (e) { }
  }
  if (!kq.laToi && typeof thdHoSoThem_ === 'function') {
    try { var t = thdHoSoThem_(hs, ban); Object.keys(t).forEach(function (k) { kq[k] = t[k]; }); } catch (e) { }
  }
  return kq;
}

/** Cổ vũ 1 bạn. Tối đa 3 lần/ngày, không tự cổ vũ mình, không cổ vũ 1 bạn 2 lần trong ngày. */
function modThuThachCoVu(token, denMa) {
  var hs = auth_(token);
  denMa = String(denMa || '').trim().toUpperCase();
  if (denMa === hs.ma) throw new Error('Em không thể tự cổ vũ mình.');
  var ban = denMa && timHs_(denMa);
  if (!ban || /nghỉ|gộp/i.test(ban.trangThai)) throw new Error('Không tìm thấy bạn này.');
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    modTtTaoTab_(CV_TAB, CV_HEAD, null);
    var hn = homNay_();
    var homNay = modTtDoc_(CV_TAB, CV_HEAD.length).filter(function (r) { return String(r[0]) === hs.ma && String(r[2]) === hn; });
    if (homNay.length >= CV_TOI_DA_NGAY) throw new Error('Hôm nay em đã cổ vũ đủ ' + CV_TOI_DA_NGAY + ' lần, mai tiếp nhé!');
    if (homNay.some(function (r) { return String(r[1]) === denMa; })) throw new Error('Hôm nay em đã cổ vũ bạn này rồi.');
    var sh = SpreadsheetApp.getActive().getSheetByName(CV_TAB);
    sh.getRange(sh.getLastRow() + 1, 1, 1, CV_HEAD.length).setNumberFormat('@').setValues([[hs.ma, denMa, hn, gioNay_(), '']]);
    return { ok: true, conLai: CV_TOI_DA_NGAY - homNay.length - 1, ten: modTtTenNgan_(ban.hoTen) };
  } finally { lock.releaseLock(); }
}

/** Người nhận đánh dấu đã xem hết cổ vũ của mình. */
function modThuThachDaXem(token) {
  var hs = auth_(token);
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var sh = SpreadsheetApp.getActive().getSheetByName(CV_TAB);
    if (!sh || sh.getLastRow() < 2) return { ok: true, soDong: 0 };
    var n = sh.getLastRow() - 1, v = sh.getRange(2, 1, n, CV_HEAD.length).getValues(), dem = 0;
    var cot = v.map(function (r) {
      if (String(r[1]) === hs.ma && String(r[4]) !== 'x') { dem++; return ['x']; }
      return [r[4]];
    });
    if (dem) sh.getRange(2, 5, n, 1).setNumberFormat('@').setValues(cot);
    return { ok: true, soDong: dem };
  } finally { lock.releaseLock(); }
}

/* ---------- Thưởng thử thách: lớp đạt mục tiêu → chỉ em có góp câu đúng mới được cộng EXP ---------- */
/** Hàm thuần. rows: dòng ThuThach; hs: [{ma, lop, conHoc}]; luot: [{ma, thang, dung}].
    → { ma: { exp, thang } } (thang = phần EXP thuộc tháng homNay) */
function ttTinhThuong_(rows, hs, luot, homNay) {
  var out = {}, thangNay = String(homNay).slice(0, 7), lopCua = {}, siSo = {}, dung = {};
  /* h.lops: mọi lớp của em (lớp chính + CacLop); l.mon: { môn: câu đúng } (không có thì tính cho mọi lớp) */
  hs.forEach(function (h) { var ls = h.lops || [h.lop]; lopCua[h.ma] = ls; if (h.conHoc) ls.forEach(function (x) { siSo[x] = (siSo[x] || 0) + 1; }); });
  var dungLop = function (thang, ma, lop) {
    return luot.reduce(function (s, l) {
      if (l.ma !== ma || l.thang !== thang) return s;
      if (!l.mon) return s + (Number(l.dung) || 0);
      return s + Object.keys(l.mon).reduce(function (t, mo) { return t + (ttMonHopLop_(lop, mo) ? Number(l.mon[mo]) || 0 : 0); }, 0);
    }, 0);
  };
  var thangs = {};
  rows.forEach(function (r) { var t = modTtThangStr_(r[0]); if (t && String(r[2]).trim()) thangs[t] = 1; });
  Object.keys(thangs).forEach(function (thang) {
    var chung = null, rieng = {};
    rows.forEach(function (r) {
      if (modTtThangStr_(r[0]) !== thang || !String(r[2]).trim()) return;
      var l = String(r[1]).trim();
      if (l === '*' || l === '') { if (!chung) chung = r; } else if (!rieng[l]) rieng[l] = r;
    });
    Object.keys(siSo).forEach(function (lop) {
      var r = rieng[lop] || chung; if (!r) return;
      var thuong = Number(r[4]) || 0, muc = Number(r[3]) || 0;
      if (!(thuong > 0) || !(muc > 0)) return;
      if (!rieng[lop]) muc = Math.max(10, Math.round(muc * siSo[lop]));
      var em = Object.keys(lopCua).filter(function (ma) { return lopCua[ma].indexOf(lop) >= 0; });
      em.forEach(function (ma) { dung[thang + '|' + ma + '|' + lop] = dungLop(thang, ma, lop); });
      var tong = em.reduce(function (s, ma) { return s + dung[thang + '|' + ma + '|' + lop]; }, 0);
      if (tong < muc) return;
      em.forEach(function (ma) {
        if (dung[thang + '|' + ma + '|' + lop] < 1) return;   /* không góp câu đúng nào cho lớp này → không thưởng */
        var o = out[ma] = out[ma] || { exp: 0, thang: 0 };
        o.exp += thuong; if (thang === thangNay) o.thang += thuong;
      });
    });
  });
  return out;
}

function ttThuongTatCa_(homNay) {
  var rows = modTtDoc_(TT_TAB, TT_HEAD.length);
  if (!rows.length) return {};
  var hs = docBang_(TAB.HS).filter(function (r) { return r[0] && !/^TN\d/.test(String(r[0])); })
    .map(function (r) { return { ma: String(r[0]), lop: String(r[2]), lops: cacLopCuaDong_(r), conHoc: !/nghỉ|gộp/i.test(String(r[5])) }; });
  var monCau = ttMonCau_();
  var luot = docBang_(TAB.LUOT).filter(function (r) { return r[1] && r[0] !== 'MaLuot'; })
    .map(function (r) { return { ma: String(r[1]), thang: String(r[2]).slice(0, 7), dung: Number(r[5]) || 0, mon: ttDungTheoMon_(r, monCau) }; });
  return ttTinhThuong_(rows, hs, luot, homNay || homNay_());
}

/** Giáo viên (màn EXP): thử thách tháng của 1 lớp như học sinh thấy + mức hoàn thành của từng em.
    Mỗi em: số câu đúng tháng này, % so với phần của mỗi em (mục tiêu lớp ÷ sĩ số). */
function gvThuThachLop(token, lop) {
  var a = gvAuth_(token);
  lop = ddLopCuaGv_(a, String(lop || ''));
  var thang = homNay_().slice(0, 7), t = modTtChonThuThach_(thang, lop);
  if (!t) return { coThuThach: false, lop: lop };
  var em = docBang_(TAB.HS).filter(function (r) { return cacLopCuaDong_(r).indexOf(lop) >= 0 && !/nghỉ|gộp/i.test(String(r[5])); });
  var siSo = em.length || 1, moiEm;
  if (t.lop === '*') { moiEm = t.mucTieu; t.mucTieu = Math.max(10, Math.round(t.mucTieu * siSo)); }
  else moiEm = t.mucTieu / siSo;
  var td = modTtTienDo_(thang, lop);
  var ds = em.map(function (r) {
    var d = Math.round((td.m[String(r[0])] || 0) * 100) / 100;
    return { ma: String(r[0]), ten: String(r[1]), dung: d, pt: moiEm > 0 ? Math.round(d / moiEm * 100) : 0 };
  }).sort(function (x, y) { return y.dung - x.dung || x.ten.localeCompare(y.ten); });
  return { coThuThach: true, lop: lop, ten: t.ten, thang: thang, moTa: t.moTa, thuongExp: t.thuongExp, mucTieu: t.mucTieu,
    moiEm: Math.round(moiEm * 10) / 10, siSo: siSo, tienDo: td.tong, xong: t.mucTieu > 0 && td.tong >= t.mucTieu, em: ds };
}

/* ===== ModTuDong.gs ===== */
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

/* ===== ModKhoDe.gs ===== */
/* ================= Mô-đun K (v0.9): Kho đề theo chương trình KHTN 6–9 =================
   - Mục lục SGK Khoa học tự nhiên 6, 7, 8, 9 bộ Kết nối tri thức, tách Vật lý / Hoá học / Sinh học
     (chương "Mở đầu" thuộc cả 3 môn). Dùng cho dropdown Lớp → Môn → Chương → Bài.
   - NganHangCau thêm cột Lop, Mon, Bai (cột Chuong giữ tên chương).
   - Tab BoDe: MaBoDe, Ten, Lop, Mon, DsMaCau, GiaoVien, TaoLuc, Nguon, Bat.
   - Tìm câu theo từ khoá (không dấu, mọi từ phải có), chọn câu → bộ đề.
   - Đọc file Word .docx → chữ theo mẫu [TN]/[DS]/[TLN] (xem docxXmlSangMau_) → giáo viên xem lại → lưu. */

var KD_MON = ['Vật lý', 'Hoá học', 'Sinh học'];

/* m: 'C' = chung cả 3 môn, 'L' = Vật lý, 'H' = Hoá học, 'S' = Sinh học */
var CT_KHTN = {
  6: [
    ['C', 'Chương I. Mở đầu về Khoa học tự nhiên', ['Bài 1. Giới thiệu về Khoa học tự nhiên', 'Bài 2. An toàn trong phòng thực hành', 'Bài 3. Sử dụng kính lúp',
      'Bài 4. Sử dụng kính hiển vi quang học', 'Bài 5. Đo chiều dài', 'Bài 6. Đo khối lượng', 'Bài 7. Đo thời gian', 'Bài 8. Đo nhiệt độ']],
    ['H', 'Chương II. Chất quanh ta', ['Bài 9. Sự đa dạng của chất', 'Bài 10. Các thể của chất và sự chuyển thể', 'Bài 11. Oxygen. Không khí']],
    ['H', 'Chương III. Một số vật liệu, nguyên liệu, nhiên liệu, lương thực – thực phẩm thông dụng', ['Bài 12. Một số vật liệu', 'Bài 13. Một số nguyên liệu',
      'Bài 14. Một số nhiên liệu', 'Bài 15. Một số lương thực, thực phẩm']],
    ['H', 'Chương IV. Hỗn hợp. Tách chất ra khỏi hỗn hợp', ['Bài 16. Hỗn hợp các chất', 'Bài 17. Tách chất khỏi hỗn hợp']],
    ['S', 'Chương V. Tế bào', ['Bài 18. Tế bào – Đơn vị cơ bản của sự sống', 'Bài 19. Cấu tạo và chức năng các thành phần của tế bào', 'Bài 20. Sự lớn lên và sinh sản của tế bào',
      'Bài 21. Thực hành: Quan sát và phân biệt một số loại tế bào']],
    ['S', 'Chương VI. Từ tế bào đến cơ thể', ['Bài 22. Cơ thể sinh vật', 'Bài 23. Tổ chức cơ thể đa bào', 'Bài 24. Thực hành: Quan sát và mô tả cơ thể đơn bào, cơ thể đa bào']],
    ['S', 'Chương VII. Đa dạng thế giới sống', ['Bài 25. Hệ thống phân loại sinh vật', 'Bài 26. Khoá lưỡng phân', 'Bài 27. Vi khuẩn', 'Bài 28. Thực hành: Làm sữa chua và quan sát vi khuẩn',
      'Bài 29. Virus', 'Bài 30. Nguyên sinh vật', 'Bài 31. Thực hành: Quan sát nguyên sinh vật', 'Bài 32. Nấm', 'Bài 33. Thực hành: Quan sát các loại nấm', 'Bài 34. Thực vật',
      'Bài 35. Thực hành: Quan sát và phân biệt một số nhóm thực vật', 'Bài 36. Động vật', 'Bài 37. Thực hành: Quan sát và nhận biết một số nhóm động vật ngoài thiên nhiên',
      'Bài 38. Đa dạng sinh học', 'Bài 39. Tìm hiểu sinh vật ngoài thiên nhiên']],
    ['L', 'Chương VIII. Lực trong đời sống', ['Bài 40. Lực là gì?', 'Bài 41. Biểu diễn lực', 'Bài 42. Biến dạng của lò xo', 'Bài 43. Trọng lượng, lực hấp dẫn', 'Bài 44. Lực ma sát',
      'Bài 45. Lực cản của nước']],
    ['L', 'Chương IX. Năng lượng', ['Bài 46. Năng lượng và sự truyền năng lượng', 'Bài 47. Một số dạng năng lượng', 'Bài 48. Sự chuyển hoá năng lượng', 'Bài 49. Năng lượng hao phí',
      'Bài 50. Năng lượng tái tạo', 'Bài 51. Tiết kiệm năng lượng']],
    ['L', 'Chương X. Trái Đất và bầu trời', ['Bài 52. Chuyển động nhìn thấy của Mặt Trời. Thiên thể', 'Bài 53. Mặt Trăng', 'Bài 54. Hệ Mặt Trời', 'Bài 55. Ngân Hà']]
  ],
  7: [
    ['C', 'Mở đầu', ['Bài 1. Phương pháp và kĩ năng học tập môn Khoa học tự nhiên']],
    ['H', 'Chương I. Nguyên tử. Sơ lược về bảng tuần hoàn các nguyên tố hoá học', ['Bài 2. Nguyên tử', 'Bài 3. Nguyên tố hoá học', 'Bài 4. Sơ lược về bảng tuần hoàn các nguyên tố hoá học']],
    ['H', 'Chương II. Phân tử. Liên kết hoá học', ['Bài 5. Phân tử – Đơn chất – Hợp chất', 'Bài 6. Giới thiệu về liên kết hoá học', 'Bài 7. Hoá trị và công thức hoá học']],
    ['L', 'Chương III. Tốc độ', ['Bài 8. Tốc độ chuyển động', 'Bài 9. Đo tốc độ', 'Bài 10. Đồ thị quãng đường – thời gian', 'Bài 11. Thảo luận về ảnh hưởng của tốc độ trong an toàn giao thông']],
    ['L', 'Chương IV. Âm thanh', ['Bài 12. Sóng âm', 'Bài 13. Độ to và độ cao của âm', 'Bài 14. Phản xạ âm, chống ô nhiễm tiếng ồn']],
    ['L', 'Chương V. Ánh sáng', ['Bài 15. Năng lượng ánh sáng. Tia sáng, vùng tối', 'Bài 16. Sự phản xạ ánh sáng', 'Bài 17. Ảnh của vật qua gương phẳng']],
    ['L', 'Chương VI. Từ', ['Bài 18. Nam châm', 'Bài 19. Từ trường', 'Bài 20. Chế tạo nam châm điện đơn giản']],
    ['S', 'Chương VII. Trao đổi chất và chuyển hoá năng lượng ở sinh vật', ['Bài 21. Khái quát về trao đổi chất và chuyển hoá năng lượng', 'Bài 22. Quang hợp ở thực vật',
      'Bài 23. Một số yếu tố ảnh hưởng đến quang hợp', 'Bài 24. Thực hành: Chứng minh quang hợp ở cây xanh', 'Bài 25. Hô hấp tế bào', 'Bài 26. Một số yếu tố ảnh hưởng đến hô hấp tế bào',
      'Bài 27. Thực hành: Hô hấp tế bào ở thực vật', 'Bài 28. Trao đổi khí ở sinh vật', 'Bài 29. Vai trò của nước và các chất dinh dưỡng đối với cơ thể sinh vật',
      'Bài 30. Trao đổi nước và chất dinh dưỡng ở thực vật', 'Bài 31. Trao đổi nước và chất dinh dưỡng ở động vật', 'Bài 32. Thực hành: Chứng minh thân vận chuyển nước và lá thoát hơi nước']],
    ['S', 'Chương VIII. Cảm ứng ở sinh vật', ['Bài 33. Cảm ứng ở sinh vật và tập tính ở động vật', 'Bài 34. Vận dụng hiện tượng cảm ứng ở sinh vật vào thực tiễn', 'Bài 35. Thực hành: Cảm ứng ở sinh vật']],
    ['S', 'Chương IX. Sinh trưởng và phát triển ở sinh vật', ['Bài 36. Khái quát về sinh trưởng và phát triển ở sinh vật', 'Bài 37. Ứng dụng sinh trưởng và phát triển ở sinh vật vào thực tiễn',
      'Bài 38. Thực hành: Quan sát, mô tả sự sinh trưởng và phát triển ở một số sinh vật']],
    ['S', 'Chương X. Sinh sản ở sinh vật', ['Bài 39. Sinh sản vô tính ở sinh vật', 'Bài 40. Sinh sản hữu tính ở sinh vật', 'Bài 41. Một số yếu tố ảnh hưởng và điều hoà, điều khiển sinh sản ở sinh vật',
      'Bài 42. Cơ thể sinh vật là một thể thống nhất']]
  ],
  8: [
    ['C', 'Mở đầu', ['Bài 1. Sử dụng một số hoá chất, thiết bị cơ bản trong phòng thí nghiệm']],
    ['H', 'Chương I. Phản ứng hoá học', ['Bài 2. Phản ứng hoá học', 'Bài 3. Mol và tỉ khối chất khí', 'Bài 4. Dung dịch và nồng độ', 'Bài 5. Định luật bảo toàn khối lượng và phương trình hoá học',
      'Bài 6. Tính theo phương trình hoá học', 'Bài 7. Tốc độ phản ứng và chất xúc tác']],
    ['H', 'Chương II. Một số hợp chất thông dụng', ['Bài 8. Acid', 'Bài 9. Base. Thang pH', 'Bài 10. Oxide', 'Bài 11. Muối', 'Bài 12. Phân bón hoá học']],
    ['L', 'Chương III. Khối lượng riêng và áp suất', ['Bài 13. Khối lượng riêng', 'Bài 14. Thực hành xác định khối lượng riêng', 'Bài 15. Áp suất trên một bề mặt',
      'Bài 16. Áp suất chất lỏng. Áp suất khí quyển', 'Bài 17. Lực đẩy Archimedes']],
    ['L', 'Chương IV. Tác dụng làm quay của lực', ['Bài 18. Tác dụng làm quay của lực. Moment lực', 'Bài 19. Đòn bẩy và ứng dụng']],
    ['L', 'Chương V. Điện', ['Bài 20. Hiện tượng nhiễm điện do cọ xát', 'Bài 21. Dòng điện, nguồn điện', 'Bài 22. Mạch điện đơn giản', 'Bài 23. Tác dụng của dòng điện',
      'Bài 24. Cường độ dòng điện và hiệu điện thế', 'Bài 25. Thực hành đo cường độ dòng điện và hiệu điện thế']],
    ['L', 'Chương VI. Nhiệt', ['Bài 26. Năng lượng nhiệt và nội năng', 'Bài 27. Thực hành đo năng lượng nhiệt bằng joulemeter', 'Bài 28. Sự truyền nhiệt', 'Bài 29. Sự nở vì nhiệt']],
    ['S', 'Chương VII. Sinh học cơ thể người', ['Bài 30. Khái quát về cơ thể người', 'Bài 31. Hệ vận động ở người', 'Bài 32. Dinh dưỡng và tiêu hoá ở người',
      'Bài 33. Máu và hệ tuần hoàn của cơ thể người', 'Bài 34. Hệ hô hấp ở người', 'Bài 35. Hệ bài tiết ở người', 'Bài 36. Điều hoà môi trường trong của cơ thể người',
      'Bài 37. Hệ thần kinh và các giác quan ở người', 'Bài 38. Hệ nội tiết ở người', 'Bài 39. Da và điều hoà thân nhiệt ở người', 'Bài 40. Sinh sản ở người']],
    ['S', 'Chương VIII. Sinh vật và môi trường', ['Bài 41. Môi trường và các nhân tố sinh thái', 'Bài 42. Quần thể sinh vật', 'Bài 43. Quần xã sinh vật', 'Bài 44. Hệ sinh thái',
      'Bài 45. Sinh quyển', 'Bài 46. Cân bằng tự nhiên', 'Bài 47. Bảo vệ môi trường']]
  ],
  9: [
    ['C', 'Mở đầu', ['Bài 1. Nhận biết một số dụng cụ, hoá chất. Thuyết trình một vấn đề khoa học']],
    ['L', 'Chương I. Năng lượng cơ học', ['Bài 2. Động năng. Thế năng', 'Bài 3. Cơ năng', 'Bài 4. Công và công suất']],
    ['L', 'Chương II. Ánh sáng', ['Bài 5. Khúc xạ ánh sáng', 'Bài 6. Phản xạ toàn phần', 'Bài 7. Lăng kính', 'Bài 8. Thấu kính', 'Bài 9. Thực hành đo tiêu cự của thấu kính hội tụ',
      'Bài 10. Kính lúp. Bài tập thấu kính']],
    ['L', 'Chương III. Điện', ['Bài 11. Điện trở. Định luật Ohm', 'Bài 12. Đoạn mạch nối tiếp, song song', 'Bài 13. Năng lượng của dòng điện và công suất điện']],
    ['L', 'Chương IV. Điện từ', ['Bài 14. Cảm ứng điện từ. Nguyên tắc tạo ra dòng điện xoay chiều', 'Bài 15. Tác dụng của dòng điện xoay chiều']],
    ['L', 'Chương V. Năng lượng với cuộc sống', ['Bài 16. Vòng năng lượng trên Trái Đất. Năng lượng hoá thạch', 'Bài 17. Một số dạng năng lượng tái tạo']],
    ['H', 'Chương VI. Kim loại. Sự khác nhau cơ bản giữa phi kim và kim loại', ['Bài 18. Tính chất chung của kim loại', 'Bài 19. Dãy hoạt động hoá học',
      'Bài 20. Tách kim loại và việc sử dụng hợp kim', 'Bài 21. Sự khác nhau cơ bản giữa phi kim và kim loại']],
    ['H', 'Chương VII. Giới thiệu chất hữu cơ. Hydrocarbon và nguồn nhiên liệu', ['Bài 22. Giới thiệu về hợp chất hữu cơ', 'Bài 23. Alkane', 'Bài 24. Alkene', 'Bài 25. Nguồn nhiên liệu']],
    ['H', 'Chương VIII. Ethylic alcohol và acetic acid', ['Bài 26. Ethylic alcohol', 'Bài 27. Acetic acid']],
    ['H', 'Chương IX. Lipid. Carbohydrate. Protein. Polymer', ['Bài 28. Lipid', 'Bài 29. Carbohydrate. Glucose và saccharose', 'Bài 30. Tinh bột và cellulose', 'Bài 31. Protein',
      'Bài 32. Polymer']],
    ['H', 'Chương X. Khai thác tài nguyên từ vỏ Trái Đất', ['Bài 33. Sơ lược về hoá học vỏ Trái Đất và khai thác tài nguyên từ vỏ Trái Đất', 'Bài 34. Khai thác đá vôi. Công nghiệp silicate',
      'Bài 35. Khai thác nhiên liệu hoá thạch. Nguồn carbon. Chu trình carbon và sự ấm lên toàn cầu']],
    ['S', 'Chương XI. Di truyền học Mendel. Cơ sở phân tử của hiện tượng di truyền', ['Bài 36. Khái quát về di truyền học', 'Bài 37. Các quy luật di truyền của Mendel',
      'Bài 38. Nucleic acid và gene', 'Bài 39. Tái bản DNA và phiên mã tạo RNA', 'Bài 40. Dịch mã và mối quan hệ từ gene đến tính trạng', 'Bài 41. Đột biến gene']],
    ['S', 'Chương XII. Di truyền nhiễm sắc thể', ['Bài 42. Nhiễm sắc thể và bộ nhiễm sắc thể', 'Bài 43. Nguyên phân và giảm phân', 'Bài 44. Nhiễm sắc thể giới tính và cơ chế xác định giới tính',
      'Bài 45. Di truyền liên kết', 'Bài 46. Đột biến nhiễm sắc thể']],
    ['S', 'Chương XIII. Di truyền học với con người và đời sống', ['Bài 47. Di truyền học với con người', 'Bài 48. Ứng dụng công nghệ di truyền vào đời sống']],
    ['S', 'Chương XIV. Tiến hoá', ['Bài 49. Khái niệm tiến hoá và các hình thức chọn lọc', 'Bài 50. Cơ chế tiến hoá', 'Bài 51. Sự phát sinh và phát triển của sự sống trên Trái Đất']]
  ]
};

/** Cây chương trình cho giao diện: { '6': { 'Vật lý': [{chuong, bai:[]}], ... }, ... } */
function kdCay_() {
  var ma = { L: 'Vật lý', H: 'Hoá học', S: 'Sinh học' }, out = {};
  Object.keys(CT_KHTN).forEach(function (lop) {
    var o = out[lop] = {};
    KD_MON.forEach(function (m) { o[m] = []; });
    CT_KHTN[lop].forEach(function (c) {
      (c[0] === 'C' ? KD_MON : [ma[c[0]]]).forEach(function (m) { o[m].push({ chuong: c[1], bai: c[2].slice() }); });
    });
  });
  return out;
}

/** Chương SGK chứa bài (theo lớp; không rõ lớp thì tìm ở mọi lớp, chỉ nhận khi duy nhất). '' nếu không thấy. Hàm thuần. */
function kdChuongCuaBai_(lop, bai) {
  var k = boDau_(bai), ra = [];
  if (!k) return '';
  (/^[6-9]$/.test(String(lop || '')) ? [String(lop)] : Object.keys(CT_KHTN)).forEach(function (l) {
    (CT_KHTN[l] || []).forEach(function (c) { c[2].forEach(function (b) { if (boDau_(b) === k && ra.indexOf(c[1]) < 0) ra.push(c[1]); }); });
  });
  return ra.length === 1 ? ra[0] : '';
}

/* ---------- Bảng ---------- */

var KD_BODE_HEAD = ['MaBoDe', 'Ten', 'Lop', 'Mon', 'DsMaCau', 'GiaoVien', 'TaoLuc', 'Nguon', 'Bat'];

function kdDamBaoTab_() {
  var ss = SpreadsheetApp.getActive(), sh = ss.getSheetByName('BoDe');
  if (!sh) {
    sh = ss.insertSheet('BoDe');
    sh.getRange(1, 1, 1, KD_BODE_HEAD.length).setValues([KD_BODE_HEAD]);
    try { sh.setFrozenRows(1); } catch (e) { }
  }
  var c = ss.getSheetByName(TAB.CAU);
  if (c && typeof damBaoTieuDe_ === 'function') damBaoTieuDe_(c, HEADERS.NganHangCau);
  return sh;
}

function kdDocBoDe_() {
  var sh = SpreadsheetApp.getActive().getSheetByName('BoDe');
  if (!sh || sh.getLastRow() < 2) return [];
  return sh.getRange(2, 1, sh.getLastRow() - 1, KD_BODE_HEAD.length).getValues().filter(function (r) { return r[0]; });
}

/* ---------- Học sinh: chỉ luyện câu đúng khối ---------- */

/** Khối của em từ tên lớp: "Lý 8ONL1" → ['8']. */
function khoiCuaHs_(hs) {
  var out = [];
  (hs.lops && hs.lops.length ? hs.lops : [hs.lop]).forEach(function (l) {
    var m = /(?:^|\D)([6-9])\s*(?:ONL|[A-Z]\b|[A-Z]\d|\s|$)/i.exec(String(l || ''));
    if (m && out.indexOf(m[1]) < 0) out.push(m[1]);
  });
  return out;
}

/** Ngân hàng câu cho 1 em: câu không ghi lớp, hoặc đúng khối của em. */
function nganHangHs_(hs) {
  var k = khoiCuaHs_(hs), bank = nganHang_();
  if (k.length) bank = bank.filter(function (c) { var l = String(c.Lop || '').trim(); return !l || k.indexOf(l) >= 0; });
  /* v0.10.1: chỉ chương lớp đã học (giáo viên tích) */
  if (typeof cmLoc_ === 'function') try { bank = cmLoc_(hs, bank); } catch (e) { Logger.log('cmLoc_: ' + e.message); }
  return bank;
}

/* ---------- Giáo viên: tìm câu ---------- */

/** Cây chương trình + số câu từng chương/bài. */
function gvKhoCay(token) {
  gvAuth_(token);
  var dem = {};
  nganHang_().forEach(function (c) {
    if (String(c.Bat).toUpperCase() === 'FALSE') return;
    var k1 = [c.Lop, c.Mon, c.Chuong].join('|'), k2 = k1 + '|' + c.Bai;
    dem[k1] = (dem[k1] || 0) + 1;
    if (c.Bai) dem[k2] = (dem[k2] || 0) + 1;
  });
  return { cay: kdCay_(), dem: dem };
}

/** Tách từ khoá không dấu. */
function kdTu_(s) { return boDau_(s).replace(/[^a-z0-9%.,\/+\-]+/g, ' ').trim().split(' ').filter(String); }

/**
 * Lọc + tìm câu. loc: { lop, mon, chuong, bai, loai, tuKhoa, trang }. Hàm thuần nhận bank để test.
 * → { ds: [...], tong }
 */
function kdLocCau_(bank, loc) {
  loc = loc || {};
  var tu = kdTu_(loc.tuKhoa || ''), out = [];
  bank.forEach(function (c) {
    if (!c.MaCau) return;
    if (loc.lop && String(c.Lop) !== String(loc.lop)) return;
    if (loc.mon && String(c.Mon) !== loc.mon) return;
    if (loc.chuong && String(c.Chuong) !== loc.chuong) return;
    if (loc.bai && String(c.Bai) !== loc.bai) return;
    if (loc.loai && String(c.Loai).toUpperCase() !== String(loc.loai).toUpperCase()) return;
    if (tu.length) {
      var chu = ' ' + kdTu_([c.MaCau, c.De, c.LuaChon, c.LoiGiai, c.Chuong, c.Bai, c.Nguon].join(' ')).join(' ') + ' ';
      if (!tu.every(function (w) { return chu.indexOf(w) >= 0; })) return;
    }
    out.push(c);
  });
  return out;
}

function kdTomCau_(c) {
  var lc = [];
  try { lc = JSON.parse(c.LuaChon || '[]'); } catch (e) { }
  return { maCau: String(c.MaCau), lop: String(c.Lop || ''), mon: String(c.Mon || ''), chuong: String(c.Chuong || ''), bai: String(c.Bai || ''),
    loai: String(c.Loai || ''), de: String(c.De || ''), luaChon: lc instanceof Array ? lc : [], dapAn: String(c.DapAn || ''), loiGiai: String(c.LoiGiai || ''),
    anh: String(c.Anh || ''), nguon: String(c.Nguon || ''), bat: String(c.Bat).toUpperCase() !== 'FALSE', doKho: Number(c.DoKho) || 0 };
}

function gvKhoTim(token, loc) {
  gvAuth_(token);
  var ds = kdLocCau_(nganHang_(), loc || {}), trang = Math.max(0, Math.floor(Number((loc || {}).trang) || 0)), co = 50;
  return { tong: ds.length, trang: trang, ds: kdGanTiLe_(ds.slice(trang * co, trang * co + co).map(kdTomCau_)) };
}

/* ---------- Bộ đề ---------- */

function kdTaoBoDe_(ten, lop, mon, dsMa, gvTen, nguon) {
  var sh = kdDamBaoTab_(), v = kdDocBoDe_(), max = 0;
  v.forEach(function (r) { var m = /^BD(\d+)$/.exec(String(r[0])); if (m && Number(m[1]) > max) max = Number(m[1]); });
  var ma = 'BD' + ('000' + (max + 1)).slice(-3);
  sh.getRange(sh.getLastRow() + 1, 1, 1, KD_BODE_HEAD.length).setNumberFormat('@')
    .setValues([[ma, ten, String(lop || ''), String(mon || ''), dsMa.join(','), gvTen, gioNay_(), String(nguon || '').slice(0, 200), 'TRUE']]);
  return ma;
}

function gvBoDeLuu(token, ten, lop, mon, dsMa) {
  var gv = gvAuth_(token);
  ten = deChuanChu_(ten);
  if (!ten) throw new Error('Hãy đặt tên bộ đề.');
  if (ten.length > 120) throw new Error('Tên bộ đề quá dài.');
  dsMa = (dsMa instanceof Array ? dsMa : []).map(String).filter(function (m, i, a) { return /^[A-Z]{1,3}\d+$/i.test(m) && a.indexOf(m) === i; });
  if (!dsMa.length) throw new Error('Chưa chọn câu nào.');
  if (dsMa.length > 200) throw new Error('Mỗi bộ đề tối đa 200 câu.');
  var co = {};
  nganHang_().forEach(function (c) { co[String(c.MaCau)] = 1; });
  var thieu = dsMa.filter(function (m) { return !co[m]; });
  if (thieu.length) throw new Error('Không thấy câu: ' + thieu.slice(0, 5).join(', '));
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    return { ma: kdTaoBoDe_(ten, lop, mon, dsMa, gv.ten, 'Chọn từ kho'), so: dsMa.length };
  } finally { lock.releaseLock(); }
}

function gvBoDeDs(token) {
  gvAuth_(token);
  return kdDocBoDe_().filter(function (r) { return String(r[8]).toUpperCase() !== 'FALSE'; }).map(function (r) {
    return { ma: String(r[0]), ten: String(r[1]), lop: String(r[2]), mon: String(r[3]), soCau: String(r[4]).split(',').filter(String).length,
      giaoVien: String(r[5]), taoLuc: String(r[6]), nguon: String(r[7]) };
  }).reverse();
}

function gvBoDeXem(token, ma) {
  gvAuth_(token);
  var r = kdDocBoDe_().filter(function (x) { return String(x[0]) === String(ma); })[0];
  if (!r) throw new Error('Không thấy bộ đề ' + ma + '.');
  var theoMa = {};
  nganHang_().forEach(function (c) { theoMa[String(c.MaCau)] = c; });
  return { ma: String(r[0]), ten: String(r[1]), lop: String(r[2]), mon: String(r[3]),
    cau: kdGanTiLe_(String(r[4]).split(',').filter(function (m) { return theoMa[m]; }).map(function (m) { return kdTomCau_(theoMa[m]); })) };
}

function gvBoDeXoa(token, ma) {
  var gv = gvAuth_(token), tatCa = deQuyenTatCa_(gv);
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var v = kdDocBoDe_(), i = -1;
    v.forEach(function (r, j) { if (String(r[0]) === String(ma)) i = j; });
    if (i < 0) throw new Error('Không thấy bộ đề ' + ma + '.');
    if (!tatCa && String(v[i][5]) !== gv.ten) throw new Error('Bộ đề này do giáo viên khác tạo.');
    SpreadsheetApp.getActive().getSheetByName('BoDe').getRange(i + 2, 9).setValues([['FALSE']]);
    return { ok: true };
  } finally { lock.releaseLock(); }
}

function gvBoDeDoiTen(token, ma, ten) {
  var gv = gvAuth_(token), tatCa = deQuyenTatCa_(gv);
  ten = deChuanChu_(ten);
  if (!ten) throw new Error('Hãy đặt tên bộ đề.');
  if (ten.length > 120) throw new Error('Tên bộ đề quá dài.');
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var v = kdDocBoDe_(), i = -1;
    v.forEach(function (r, j) { if (String(r[0]) === String(ma)) i = j; });
    if (i < 0) throw new Error('Không thấy bộ đề ' + ma + '.');
    if (!tatCa && String(v[i][5]) !== gv.ten) throw new Error('Bộ đề này do giáo viên khác tạo.');
    SpreadsheetApp.getActive().getSheetByName('BoDe').getRange(i + 2, 2).setValues([[ten]]);
    return { ok: true, ten: ten };
  } finally { lock.releaseLock(); }
}

/* ---------- File Word (.docx) ---------- */

/** gvDeDocx(token, base64, tenFile) → { chu, baoCao } : chữ theo mẫu để đưa vào ô "Dán câu hỏi". */
function gvDeDocx(token, b64, tenFile) {
  gvAuth_(token);
  b64 = String(b64 || '').replace(/^data:[^,]*,/, '');
  if (!b64) throw new Error('Chưa có file.');
  if (b64.length > 14000000) throw new Error('File quá lớn (tối đa khoảng 10 MB).');
  var files;
  try { files = Utilities.unzip(Utilities.newBlob(Utilities.base64Decode(b64), 'application/zip', 'de.zip')); }
  catch (e) { throw new Error('Không mở được file. Hãy lưu lại dưới dạng Word .docx (không phải .doc cũ hay PDF).'); }
  var doc = '', num = '';
  files.forEach(function (f) {
    var n = f.getName();
    if (n === 'word/document.xml') doc = f.getDataAsString('UTF-8');
    else if (n === 'word/numbering.xml') num = f.getDataAsString('UTF-8');
  });
  if (!doc) throw new Error('File không phải Word .docx.');
  var kq = docxXmlSangMau_(doc, num);
  kq.chu = kq.chu.replace(/\nẢnh: @docx:[^\n]*/g, '');
  kq.baoCao.tenFile = String(tenFile || '');
  return kq;
}

/** Trình duyệt đã tự giải nén .docx (đỡ phải gửi cả ảnh trong file): chỉ gửi document.xml + numbering.xml. */
function gvDeDocxXml(token, docXml, numXml, tenFile, coAnh) {
  gvAuth_(token);
  docXml = String(docXml || '');
  if (!/<w:body/.test(docXml)) throw new Error('File không phải Word .docx.');
  if (docXml.length > 20000000) throw new Error('File quá lớn.');
  var kq = docxXmlSangMau_(docXml, String(numXml || ''));
  if (!coAnh) kq.chu = kq.chu.replace(/\nẢnh: @docx:[^\n]*/g, '');   /* giao diện cũ chưa tải được ảnh trong file */
  kq.baoCao.tenFile = String(tenFile || '');
  return kq;
}

/* ---------- XML tối giản (hàm thuần) ---------- */

function kdGiaiThucThe_(s) {
  return String(s).replace(/&(#x[0-9a-f]+|#\d+|lt|gt|amp|quot|apos);/gi, function (m, e) {
    var k = e.toLowerCase();
    if (k[0] === '#') return String.fromCodePoint(k[1] === 'x' ? parseInt(k.slice(2), 16) : parseInt(k.slice(1), 10));
    return { lt: '<', gt: '>', amp: '&', quot: '"', apos: "'" }[k];
  });
}

/** → nút gốc { n:'#', c:[...] }; nút thẻ { n, a (chuỗi thuộc tính), c }, nút chữ { t }. */
function kdXml_(s) {
  var goc = { n: '#', a: '', c: [] }, ngan = [goc], re = /<!--[\s\S]*?-->|<\?[\s\S]*?\?>|<!\[CDATA\[([\s\S]*?)\]\]>|<(\/?)([A-Za-z_][\w:.\-]*)([^>]*?)(\/?)>|([^<]+)/g, m;
  while ((m = re.exec(s))) {
    var top = ngan[ngan.length - 1];
    if (m[6] != null) { top.c.push({ t: kdGiaiThucThe_(m[6]) }); continue; }
    if (m[1] != null) { top.c.push({ t: m[1] }); continue; }
    if (!m[3]) continue;
    if (m[2]) { for (var i = ngan.length - 1; i > 0; i--) if (ngan[i].n === m[3]) { ngan.length = i; break; } continue; }
    var nut = { n: m[3], a: m[4] || '', c: [] };
    top.c.push(nut);
    if (!m[5] && !/\/\s*$/.test(m[4] || '')) ngan.push(nut);
  }
  return goc;
}

function kdThuocTinh_(nut, ten) {
  var m = new RegExp('(?:^|\\s)' + ten.replace(/[:.]/g, '\\$&') + '="([^"]*)"').exec(nut && nut.a || '');
  return m ? kdGiaiThucThe_(m[1]) : null;
}

function kdCon_(nut, ten) { for (var i = 0; i < (nut.c || []).length; i++) if (nut.c[i].n === ten) return nut.c[i]; return null; }
function kdCacCon_(nut, ten) { return (nut.c || []).filter(function (x) { return x.n === ten; }); }

/** Chữ của công thức OMML (m:oMath) theo dạng một dòng: a/b, x^2, x_1, √(…). */
function kdOmml_(nut) {
  function con(n, ten) { var x = kdCon_(n, ten); return x ? kd(x) : ''; }
  function boc(s) { return /^[\w.,]+$/.test(s) ? s : '(' + s + ')'; }
  function kd(n) {
    if (n.t != null) return '';
    switch (n.n) {
      case 'm:t': return (n.c || []).map(function (x) { return x.t || ''; }).join('');
      case 'm:f': return boc(con(n, 'm:num')) + '/' + boc(con(n, 'm:den'));
      case 'm:sSup': return con(n, 'm:e') + '^' + boc(con(n, 'm:sup'));
      case 'm:sSub': return con(n, 'm:e') + '_' + boc(con(n, 'm:sub'));
      case 'm:sSubSup': return con(n, 'm:e') + '_' + boc(con(n, 'm:sub')) + '^' + boc(con(n, 'm:sup'));
      case 'm:rad': var deg = con(n, 'm:deg'); return (deg ? deg : '') + '√' + boc(con(n, 'm:e'));
      case 'm:d':
        var pr = kdCon_(n, 'm:dPr'), b = pr && kdCon_(pr, 'm:begChr'), e = pr && kdCon_(pr, 'm:endChr');
        var bc = b ? kdThuocTinh_(b, 'm:val') : '(', ec = e ? kdThuocTinh_(e, 'm:val') : ')';
        return (bc == null ? '(' : bc) + kdCacCon_(n, 'm:e').map(kd).join(', ') + (ec == null ? ')' : ec);
      case 'm:rPr': case 'm:fPr': case 'm:radPr': case 'm:sSupPr': case 'm:sSubPr': case 'm:dPr': case 'w:rPr': case 'm:ctrlPr': return '';
      default: return (n.c || []).map(kd).join('');
    }
  }
  return kd(nut);
}

/* ---------- docx → dòng ---------- */

function kdDangRun_(rPr) {
  var f = { u: false, red: false, hl: false, b: false };
  if (!rPr) return f;
  var u = kdCon_(rPr, 'w:u'), c = kdCon_(rPr, 'w:color'), h = kdCon_(rPr, 'w:highlight'), b = kdCon_(rPr, 'w:b'), shd = kdCon_(rPr, 'w:shd');
  if (u) { var uv = kdThuocTinh_(u, 'w:val'); f.u = uv !== 'none' && uv !== '0'; }
  if (c) {
    var cv = String(kdThuocTinh_(c, 'w:val') || '').replace('#', '');
    if (/^[0-9a-f]{6}$/i.test(cv)) { var R = parseInt(cv.slice(0, 2), 16), G = parseInt(cv.slice(2, 4), 16), B = parseInt(cv.slice(4, 6), 16); f.red = R >= 0xB0 && G < 0x70 && B < 0x70; }
    else f.red = /^red$/i.test(cv);
  }
  if (h) { var hv = kdThuocTinh_(h, 'w:val'); f.hl = !!hv && hv !== 'none'; }
  if (shd) { var fill = String(kdThuocTinh_(shd, 'w:fill') || ''); if (/^(ffff00|ffff0[0-9a-f]|ffc000|00ff00|ffe599|fff2cc)$/i.test(fill)) f.hl = true; }
  if (b) { var bv = kdThuocTinh_(b, 'w:val'); f.b = bv !== '0' && bv !== 'false'; }
  return f;
}

/** Bộ đếm danh sách tự động (numbering.xml). */
function kdDanhSo_(numXml) {
  var abs = {}, map = {}, dem = {};
  if (numXml) {
    var g = kdXml_(numXml), root = kdCon_(g, 'w:numbering') || g;
    kdCacCon_(root, 'w:abstractNum').forEach(function (a) {
      var id = kdThuocTinh_(a, 'w:abstractNumId'), lv = {};
      kdCacCon_(a, 'w:lvl').forEach(function (l) {
        var st = kdCon_(l, 'w:start'), fm = kdCon_(l, 'w:numFmt'), tx = kdCon_(l, 'w:lvlText');
        lv[kdThuocTinh_(l, 'w:ilvl')] = { start: st ? Number(kdThuocTinh_(st, 'w:val')) || 1 : 1, fmt: fm ? kdThuocTinh_(fm, 'w:val') : 'decimal', text: tx ? kdThuocTinh_(tx, 'w:val') : '' };
      });
      abs[id] = lv;
    });
    kdCacCon_(root, 'w:num').forEach(function (n) { var a = kdCon_(n, 'w:abstractNumId'); if (a) map[kdThuocTinh_(n, 'w:numId')] = kdThuocTinh_(a, 'w:val'); });
  }
  function la(n) { var s = ''; while (n > 0) { n--; s = String.fromCharCode(65 + n % 26) + s; n = Math.floor(n / 26); } return s; }
  function lm(n) { var v = [[1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']], s = ''; v.forEach(function (p) { while (n >= p[0]) { s += p[1]; n -= p[0]; } }); return s; }
  function dang(n, f) { return f === 'upperLetter' ? la(n) : f === 'lowerLetter' ? la(n).toLowerCase() : f === 'upperRoman' ? lm(n) : f === 'lowerRoman' ? lm(n).toLowerCase() : String(n); }
  return function (numId, ilvl) {
    var a = map[numId], lv = a != null && abs[a];
    if (!lv || !lv[ilvl] || lv[ilvl].fmt === 'bullet' || lv[ilvl].fmt === 'none') return '';
    var d = dem[a] = dem[a] || {}, i = Number(ilvl);
    d[i] = d[i] == null ? lv[ilvl].start : d[i] + 1;
    Object.keys(d).forEach(function (k) { if (Number(k) > i) delete d[k]; });
    return String(lv[ilvl].text || '').replace(/%(\d)/g, function (m, k) {
      var l = Number(k) - 1, L = lv[String(l)];
      return dang(d[l] == null ? (L ? L.start : 1) : d[l], L ? L.fmt : 'decimal');
    }) + ' ';
  };
}

/** Một đoạn (w:p) → { t, runs: [{s, e, f}], img } */
function kdDoan_(p, danhSo) {
  var t = '', runs = [], img = false;
  var pPr = kdCon_(p, 'w:pPr'), numPr = pPr && kdCon_(pPr, 'w:numPr');
  if (numPr && danhSo) {
    var il = kdCon_(numPr, 'w:ilvl'), ni = kdCon_(numPr, 'w:numId');
    t = danhSo(ni ? kdThuocTinh_(ni, 'w:val') : '', il ? kdThuocTinh_(il, 'w:val') : '0');
  }
  function them(s, f) { if (!s) return; runs.push({ s: t.length, e: t.length + s.length, f: f }); t += s; }
  function di(n) {
    if (n.t != null) return;
    if (n.n === 'w:r') {
      var f = kdDangRun_(kdCon_(n, 'w:rPr'));
      (n.c || []).forEach(function (x) {
        if (x.n === 'w:t') them((x.c || []).map(function (y) { return y.t || ''; }).join(''), f);
        else if (x.n === 'w:tab') them('\t', f);
        else if (x.n === 'w:br' || x.n === 'w:cr') them(' ', f);
        else if (x.n === 'w:drawing' || x.n === 'w:pict' || x.n === 'w:object') {
          img = true;
          var rid = x.n === 'w:drawing' ? (function tim(y) { if (y.n === 'a:blip') return kdThuocTinh_(y, 'r:embed'); var o = null; (y.c || []).forEach(function (z) { if (!o && z.n) o = tim(z); }); return o; })(x) : null;
          them(rid ? ' [HÌNH#' + rid + '] ' : ' [HÌNH] ', f);
        }
      });
    } else if (n.n === 'm:oMath' || n.n === 'm:oMathPara') {
      var mf = { u: false, red: false, hl: false, b: false };
      (function tim(x) { if (x.n === 'w:rPr') { var g = kdDangRun_(x); mf.u = mf.u || g.u; mf.red = mf.red || g.red; mf.hl = mf.hl || g.hl; } (x.c || []).forEach(function (y) { if (y.n) tim(y); }); })(n);
      them(kdOmml_(n), mf);
    } else if (n.n === 'w:pPr' || n.n === 'w:rPr') return;
    else (n.c || []).forEach(di);
  }
  (p.c || []).forEach(di);
  return { t: t, runs: runs, img: img };
}

/** document.xml → dãy khối: { k:'p', ...đoạn } | { k:'tbl', rows: [[ [đoạn...] ]] } */
function kdKhoi_(docXml, numXml) {
  var g = kdXml_(docXml), danhSo = kdDanhSo_(numXml), out = [];
  function body(n) {
    if (n.n === 'w:body') return n;
    for (var i = 0; i < (n.c || []).length; i++) { if (!n.c[i].n) continue; var b = body(n.c[i]); if (b) return b; }
    return null;
  }
  function duyet(ds, dich) {
    ds.forEach(function (n) {
      if (!n.n) return;
      if (n.n === 'w:p') { var d = kdDoan_(n, danhSo); d.k = 'p'; dich.push(d); }
      else if (n.n === 'w:tbl') {
        var rows = kdCacCon_(n, 'w:tr').map(function (tr) {
          return kdCacCon_(tr, 'w:tc').map(function (tc) { var o = []; duyet(tc.c || [], o); return o.filter(function (x) { return x.k === 'p'; }); });
        });
        dich.push({ k: 'tbl', rows: rows });
      } else if (n.n === 'w:sdt' || n.n === 'w:sdtContent' || n.n === 'w:customXml' || n.n === 'w:ins' || n.n === 'w:smartTag') duyet(n.c || [], dich);
    });
  }
  var b = body(g);
  duyet(b ? b.c : g.c, out);
  return out;
}

/* ---------- dòng → câu hỏi ---------- */

function kdDanhDau_(doan, s, e) {
  var u = 0, red = 0, hl = 0, b = 0, tong = 0;
  doan.runs.forEach(function (r) {
    var a = Math.max(r.s, s), z = Math.min(r.e, e);
    if (z <= a) return;
    var txt = doan.t.slice(a, z).replace(/\s/g, ''), n = txt.length;
    if (!n) return;
    tong += n;
    if (r.f.u) u += n;
    if (r.f.red) red += n;
    if (r.f.hl) hl += n;
    if (r.f.b) b += n;
  });
  return { dau: tong > 0 && (u + red + hl) * 2 >= tong, dam: tong > 0 && b * 2 >= tong };
}

var KD_RE_CAU = /^\s*(?:câu|cau|câu hỏi|question)\s*(\d{1,3})\s*(?:\([^)]{0,30}\))?\s*[:.)\-–]?\s*/i;
var KD_RE_PHAN = /^\s*ph[ầa]n\s+(iv|iii|ii|i|[1-4])\b/i;
var KD_RE_KHOA = /^\s*(?:[ivx]+\s*[.\-–]\s*)?(?:bảng\s+đáp án|đáp án|hướng dẫn (?:giải|chấm)|lời giải|gợi ý (?:giải|đáp án))(?:\s+(?:trắc nghiệm|đúng[\s\-–\/]*sai|trả lời ngắn|tham khảo|chi tiết|phần\s+(?:iv|i{1,3}|[1-4])|đề(?:\s+số)?\s+\d+|và\s+(?:hướng dẫn(?: giải)?|lời giải)))*\s*[:.]?\s*$/i;
var KD_RE_PHAN_LM = /^\s*(iv|iii|ii|i)\s*[.\-–]\s*(?=.*(?:trắc nghiệm|đúng[\s\-–\/]*sai|trả lời ngắn|tự luận))/i;
var KD_RE_TU_LUAN = /^\s*(?:(?:[ivx]{1,4}|[a-d]|\d)\s*[.\-–)]\s*|phần\s+(?:iv|i{1,3}|[a-d1-4])\s*[.:\-–]?\s*)?(?:(?:phần|hướng dẫn(?: chấm| giải)?|đáp án|lời giải|câu hỏi)\s+){0,2}tự luận(?![A-Za-zÀ-ỹ])/i;
var KD_RE_CHO = /(?:…|\.{2,})+\s*\(\s*([1-6])\s*\)\s*(?:…|\.{2,})+/g;
var KD_RE_CAP = /^(?:câu\s*)?(\d{1,3})\s*[.\-–:)]?\s*([A-D])\s*[.;,]?$/i;

/** Bảng cuối đề có phải bảng đáp án không (kể cả khi file không có dòng tiêu đề). Hàm thuần. */
function kdLaBangKhoa_(rows) {
  var o = [];
  rows.forEach(function (r) { r.forEach(function (c) { if (String(c).trim()) o.push(String(c).trim()); }); });
  if (o.length >= 2 && o.every(function (c) { return KD_RE_CAP.test(c); })) return true;
  if (rows.length && rows.every(kdHangCapNgang_)) return true;
  return rows.some(function (r, i) {
    var sau = rows[i + 1];
    if (!sau) return false;
    if (/^cau/.test(boDau_(r[0] || '')) && /^(dap an|da$|d\.an|chon)/.test(boDau_(sau[0] || '').trim())) return true;
    return kdHangSoChu_(r, sau);
  });
}
/** Hàng kiểu "1 | A | 3 | C | …": số câu và chữ cái xen kẽ. Hàm thuần. */
function kdHangCapNgang_(r) {
  return r.length >= 4 && r.length % 2 === 0 && r.every(function (x, i) { return (i % 2 ? /^\s*[A-D]\s*$/i : /^\s*\d{1,3}\s*$/).test(x); });
}
/** Hàng trên toàn số câu, hàng dưới toàn A–D (ô đầu có thể là nhãn). Hàm thuần. */
function kdHangSoChu_(tren, duoi) {
  var bo = /^\s*\d{1,3}\s*$/.test(tren[0] || '') ? 0 : 1, a = tren.slice(bo), b = duoi.slice(bo);
  return a.length >= 2 && a.length === b.length && a.every(function (x) { return /^\s*\d{1,3}\s*$/.test(x); }) && b.every(function (x) { return /^\s*[A-D]\s*$/i.test(x); });
}
var KD_RE_GIAI = /^\s*(?:lời giải|loi giai|hướng dẫn( giải)?|giải|gợi ý)\s*(?:chi tiết)?\s*[:.]\s*/i;

function kdLoaiPhan_(chu, so) {
  var b = boDau_(chu);
  if (/dung sai|dung\/sai|dung hoac sai/.test(b)) return 'DS';
  if (/tra loi ngan|dien dap so|dien ket qua/.test(b)) return 'TLN';
  if (/tu luan/.test(b)) return 'TL';
  if (/nhieu phuong an|nhieu lua chon|trac nghiem|lua chon/.test(b)) return 'TN';
  return ['TN', 'DS', 'TLN', 'TL'][so - 1] || 'TN';
}

function kdSoLaMa_(s) { s = String(s).toLowerCase(); return { i: 1, ii: 2, iii: 3, iv: 4 }[s] || Number(s) || 1; }

/** Chuỗi Đ/S từ chữ: "Đúng", "S", "đ" → 'Đ' | 'S' | '' */
function kdDS_(s) {
  var b = boDau_(String(s || '')).replace(/[^a-z]/g, '');
  if (b === 'd' || b === 'dung' || b === 't' || b === 'true') return 'Đ';
  if (b === 's' || b === 'sai' || b === 'f' || b === 'false') return 'S';
  return '';
}

/**
 * docx (document.xml + numbering.xml) → { chu: mẫu [TN]/[DS]/[TLN], baoCao }. Hàm thuần.
 * Nhận: "Câu N" mở câu; "PHẦN I/II/III" (trắc nghiệm / đúng sai / trả lời ngắn / tự luận – bỏ qua tự luận);
 * phương án A–D (mỗi dòng hoặc chung dòng, hoặc trong bảng); ý a)–d);
 * đáp án: gạch chân / chữ đỏ / tô nền ở phương án (hoặc in đậm nếu chỉ 1 phương án đậm), dấu * ,
 * dòng "Đáp án: B" trong câu, hoặc mục ĐÁP ÁN / HƯỚNG DẪN GIẢI cuối file (dạng "1.B 2.C", "Câu 1: Chọn B", bảng Câu/Đáp án);
 * lời giải sau "Lời giải:" / "Hướng dẫn:" hoặc trong mục hướng dẫn giải; công thức Word (OMML) đổi sang chữ một dòng.
 * Câu có hình / công thức MathType (ảnh) được đánh dấu [HÌNH] và liệt kê trong báo cáo.
 */
function docxXmlSangMau_(docXml, numXml) {
  var khoi = kdKhoi_(docXml, numXml), dong = [];
  khoi.forEach(function (k) {
    if (k.k === 'p') { dong.push(k); return; }
    /* bảng: nếu ô bắt đầu bằng A./a) thì coi mỗi ô là một dòng; nếu không thì mỗi hàng là một dòng (ghép " | ") */
    var laPhuongAn = k.rows.some(function (r) { return r.some(function (c) { return c.length && /^\s*\*?([A-Da-d])\s*[.)]/.test(c[0].t); }); });
    if (laPhuongAn) k.rows.forEach(function (r) { r.forEach(function (c) { c.forEach(function (d) { d.k = 'p'; dong.push(d); }); }); });
    else dong.push({ k: 'tbl', rows: k.rows.map(function (r) { return r.map(function (c) { return c.map(function (d) { return d.t; }).join(' ').replace(/\s+/g, ' ').trim(); }); }), doan: k.rows });
  });

  /* File đã viết sẵn theo mẫu thẻ của app ([TN] … *A. …, [DS] …, [TLN] … => …): giữ nguyên chữ, chỉ tách ảnh theo từng câu. */
  var THE_MAU = /^\s*\[(TN|DS1?|TLN|GHEP|DIEN|SAPXEP)\]/i;
  var dongChu = dong.map(function (d) { return d.k === 'p' ? String(d.t || '') : d.rows.map(function (r) { return r.join(' | '); }).join('\n'); });
  if (dongChu.filter(function (t) { return THE_MAU.test(t); }).length >= 1 && !dongChu.some(function (t) { return /^\s*câu\s*\d+\s*[.:)]/i.test(t); })) {
    var khoiThe = [], hien = null, bcT = { tong: 0, TN: 0, DS: 0, TLN: 0, boQuaTuLuan: 0, coHinh: [], thieuDapAn: [], mauThe: true };
    dongChu.forEach(function (t) {
      t = t.replace(/[ \t]+$/, '');
      var m = THE_MAU.exec(t), tieuDe = /^\s*#{0,4}\s*(chương\s+[ivxlc\d]+|bài\s+\d+)\s*[.:\-–]/i.exec(t);
      if (!m && tieuDe) { khoiThe.push([(/^bài/i.test(tieuDe[1]) ? '### ' : '## ') + t.replace(/^\s*#+\s*/, '').trim()]); hien = null; return; }
      if (m) { hien = []; khoiThe.push(hien); var l = m[1].toUpperCase(); bcT[l] = (bcT[l] || 0) + 1; bcT.tong++; }
      if (hien && t.replace(/\[HÌNH#[^\]]+\]/g, '').trim() || (hien && /\[HÌNH#/.test(t))) hien.push(t.trim());
    });
    return { chu: khoiThe.map(function (k) { return kdTachAnh_(k.join('\n')); }).join('\n\n'), baoCao: bcT };
  }

  var phan = null, soPhan = 0, cau = [], q = null, cheDoKhoa = false, chTieu = '', baiTieu = '', boKhoaTL = false, phanKhoa = 0, khoa = {}, kq = null, boQuaTL = 0;
  function k_(p, n) { var o = khoa[p] = khoa[p] || {}; return o[n] = o[n] || { tn: '', ds: {}, tln: '', giai: [] }; }
  function laySoPhan() { return soPhan || 1; }
  function moCau(n, conLai, d) {
    q = { ch: chTieu, bai: baiTieu, phan: phan, soPhan: laySoPhan(), n: n, de: [], ops: [], ys: [], giai: [], img: false, dapIn: '', trongGiai: false };
    cau.push(q);
    if (conLai) themDe(conLai, d, d.t.length - conLai.length);
  }
  function themDe(s, d) { s = s.replace(/\s+/g, ' ').trim(); if (s) q.de.push(s); if (d && d.img) q.img = true; }

  /* tách phương án A–D trong 1 dòng của câu */
  function tachPA(d) {
    var re = /(^|[\s\t])(\*?)([A-D])\s*[.)]/g, m, ds = [], can = 'ABCD'.charAt(q.ops.length);
    while ((m = re.exec(d.t))) {
      if (m[3] !== can) continue;
      if (!ds.length && !q.ops.length && d.t.slice(0, m.index + m[1].length).trim()) return false;
      ds.push({ chu: m[3], sao: !!m[2], s: m.index + m[1].length, nd: m.index + m[0].length });
      can = 'ABCD'.charAt(q.ops.length + ds.length);
      if (!can) break;
    }
    if (!ds.length) return false;
    if (q.ops.length && ds[0].s > 0 && d.t.slice(0, ds[0].s).trim()) {
      var dau = q.ops[q.ops.length - 1]; dau.t += ' ' + d.t.slice(0, ds[0].s).trim();
    }
    ds.forEach(function (x, i) {
      var e = i + 1 < ds.length ? ds[i + 1].s : d.t.length, mk = kdDanhDau_(d, x.s, e), nhan = kdDanhDau_(d, x.s, x.nd);
      q.ops.push({ t: d.t.slice(x.nd, e).replace(/\s+/g, ' ').trim(), sao: x.sao, dau: mk.dau || nhan.dau, dam: kdDanhDau_(d, x.nd, e).dam });
    });
    if (d.img) q.img = true;
    return true;
  }
  function tachY(d) {
    var m = /^\s*([a-d])\s*[).]\s*/i.exec(d.t);
    if (!m || m[1].toLowerCase() !== 'abcd'.charAt(q.ys.length)) return false;
    var nd = d.t.slice(m[0].length), ds = '', m2 = /\s*[(\[–\-:]\s*(đúng|sai|đ|s)\s*[)\]]?\s*$/i.exec(nd);
    if (m2) { ds = kdDS_(m2[1]); nd = nd.slice(0, m2.index); }
    q.ys.push({ t: nd.replace(/\s+/g, ' ').trim(), ds: ds, dau: kdDanhDau_(d, m[0].length, d.t.length).dau });
    if (d.img) q.img = true;
    return true;
  }
  /* đáp án gọn trong 1 dòng của mục đáp án: "1.B 2.C", "1-B; 2-C", "Câu 1: B" */
  function docKhoaGon(t) {
    var re = /(?:câu\s*)?(\d{1,3})\s*[.\-–:)]\s*([A-D])(?![A-Za-zÀ-ỹ])/gi, m, co = false;
    while ((m = re.exec(t))) { k_(phanKhoa || 1, Number(m[1])).tn = m[2].toUpperCase(); co = true; }
    return co;
  }
  function docKhoaCau(kk, t) {
    var m = /(?:chọn|đáp án|đa|đáp số|kết quả)\s*[:.]?\s*([A-D])(?![A-Za-zÀ-ỹ])/i.exec(t);
    if (m) kk.tn = m[1].toUpperCase();
    var re = /(?:^|[\s;,(])([a-d])\s*[).:\-–]?\s*(đúng|sai|đ|s)(?![A-Za-zÀ-ỹ])/gi, m2;
    while ((m2 = re.exec(t))) kk.ds[m2[1].toLowerCase()] = kdDS_(m2[2]);
    var m3 = /(?:đáp số|đáp án|kết quả|ĐS)\s*[:=]\s*(-?\d+(?:[.,]\d+)?)/i.exec(t);
    if (m3) kk.tln = m3[1];
  }
  /* dòng trong mục đáp án chỉ ghi đáp án (không có lời giải) thì không đưa vào Lời giải */
  function themGiaiKhoa(kk, t) {
    t = String(t || '').replace(KD_RE_GIAI, '').trim();
    var con = t.replace(/(?:^|[\s;,(])[a-d]\s*[).:\-–]?\s*(?:đúng|sai|đ|s)(?![A-Za-zÀ-ỹ])/gi, ' ')
      .replace(/(?:chọn|đáp án|đáp số|kết quả|ĐS)\s*[:.=]?\s*(?:[A-D](?![A-Za-zÀ-ỹ])|-?\d+(?:[.,]\d+)?)/gi, ' ').replace(/[^A-Za-zÀ-ỹ0-9]/g, '');
    if (con.length >= 4) kk.giai.push(t);
  }
  function docBangKhoa(rows) {
    var dung = {};   /* hàng đã đọc theo cặp "số câu / chữ cái" hoặc "1.B" */
    rows.forEach(function (r, i) {
      var o = r.filter(function (c) { return String(c).trim(); });
      if (kdHangCapNgang_(r)) {
        for (var z = 0; z < r.length; z += 2) k_(phanKhoa || 1, Number(r[z])).tn = r[z + 1].trim().toUpperCase();
        dung[i] = 1;
        return;
      }
      if (o.length && o.every(function (c) { return KD_RE_CAP.test(String(c).trim()); })) {
        o.forEach(function (c) { var m = KD_RE_CAP.exec(String(c).trim()); k_(phanKhoa || 1, Number(m[1])).tn = m[2].toUpperCase(); });
        dung[i] = 1;
      } else if (rows[i + 1] && kdHangSoChu_(r, rows[i + 1])) {
        r.forEach(function (c, j) { if (/^\s*\d{1,3}\s*$/.test(c) && /^\s*[A-D]\s*$/i.test(rows[i + 1][j] || '')) k_(phanKhoa || 1, Number(c)).tn = rows[i + 1][j].trim().toUpperCase(); });
        dung[i] = dung[i + 1] = 1;
      }
    });
    rows = rows.filter(function (r, i) { return !dung[i]; });
    /* hàng "Câu | 1 | 2 | 3" + hàng "Đáp án | B | C | A" (có thể lặp nhiều cặp) */
    for (var i = 0; i < rows.length; i++) {
      var r = rows[i], c0 = boDau_(r[0] || '');
      if (/^cau/.test(c0) && r.length >= 2 && r.slice(1).every(function (x) { return /^\s*\(\s*\d\s*\)\s*$/.test(x); })) {
        while (rows[i + 1] && /^\s*\d{1,3}\s*$/.test(rows[i + 1][0] || '')) {
          i++;
          k_(phanKhoa || 1, Number(rows[i][0])).dien = rows[i].slice(1).map(function (x) { return String(x).trim(); }).filter(String);
        }
        continue;
      }
      if (/^cau/.test(c0) && rows[i + 1] && /^(dap an|da|chon)/.test(boDau_(rows[i + 1][0] || ''))) {
        for (var j = 1; j < r.length; j++) {
          var n = Number(String(r[j]).replace(/\D/g, '')), v = String(rows[i + 1][j] || '').trim();
          if (!n || !v) continue;
          var kk = k_(phanKhoa || 1, n);
          if (/^[A-D]$/i.test(v)) kk.tn = v.toUpperCase();
          else if (/^[ĐSđs]{4}$/.test(v.replace(/[\s,\-]/g, ''))) v.replace(/[\s,\-]/g, '').split('').forEach(function (x, z) { kk.ds['abcd'[z]] = kdDS_(x); });
          else if (/^-?\d+([.,]\d+)?$/.test(v)) kk.tln = v;
          else docKhoaCau(kk, v);
        }
        i++;
        continue;
      }
      /* hàng "1 | a) Đ b) S…" hoặc "1 | a | Đ" hoặc "1 | B" hoặc "1 | 2,5" */
      var n2 = Number(String(r[0] || '').replace(/^câu\s*/i, '').replace(/\D/g, ''));
      if (n2 && r.length >= 2) {
        var kk2 = k_(phanKhoa || 1, n2), rest = r.slice(1).join(' ').trim();
        if (r.length >= 3 && /^[a-d]\)?$/i.test(String(r[1]).trim()) && kdDS_(r[2])) kk2.ds[String(r[1]).trim().charAt(0).toLowerCase()] = kdDS_(r[2]);
        else if (/^[A-D]$/i.test(rest)) kk2.tn = rest.toUpperCase();
        else if (r.length >= 3 && /^-?\d+([.,]\d+)?$/.test(String(r[1]).trim())) { kk2.tln = String(r[1]).trim(); themGiaiKhoa(kk2, r.slice(2).join(' ').trim()); }
        else if (/^-?\d+([.,]\d+)?$/.test(rest)) kk2.tln = rest;
        else docKhoaCau(kk2, rest);
      } else if (/^[a-d]\)?$/i.test(String(r[0] || '').trim()) && kq && r.length >= 2 && kdDS_(r[r.length - 1])) {
        kq.ds[String(r[0]).trim().charAt(0).toLowerCase()] = kdDS_(r[r.length - 1]);
      } else r.forEach(function (c) { docKhoaGon(c); });
    }
  }

  dong.forEach(function (d) {
    if (d.k === 'tbl') {
      if (!cheDoKhoa && q) {
        var rows = d.rows, dau = (rows[0] || []).filter(function (c, i, a) { return c && a.indexOf(c) === i; });
        var coTieuDe = dau.length === 1 && KD_RE_KHOA.test(dau[0]);
        if (coTieuDe) rows = rows.slice(1);
        if (coTieuDe || kdLaBangKhoa_(rows)) { cheDoKhoa = true; phanKhoa = soPhan ? 1 : 0; q = null; kq = null; docBangKhoa(rows); return; }
      }
      if (cheDoKhoa) { if (!boKhoaTL) docBangKhoa(d.rows); return; }
      if (q && !q.trongGiai) { d.rows.forEach(function (r) { themDe(r.join(' | ')); }); }
      else if (q && q.trongGiai) d.rows.forEach(function (r) { q.giai.push(r.join(' | ')); });
      return;
    }
    var t = d.t.replace(/ /g, ' ');
    d.t = t;
    var tt = t.trim();
    if (!tt && !d.img) return;
    /* tiêu đề tự luận: bỏ câu tự luận, và bỏ luôn lời giải / hình của nó ở cuối đề (tránh ghép sang câu trắc nghiệm trùng số) */
    if (tt.length < 100 && KD_RE_TU_LUAN.test(tt)) { if (cheDoKhoa) { boKhoaTL = true; kq = null; } else { phan = 'TL'; q = null; } return; }
    var mp = KD_RE_PHAN.exec(tt) || (!cheDoKhoa && KD_RE_PHAN_LM.exec(tt));
    if (mp && tt.length < 160 && !KD_RE_CAU.test(tt)) {
      var so = kdSoLaMa_(mp[1]);
      if (cheDoKhoa) { phanKhoa = so; kq = null; boKhoaTL = false; return; }
      soPhan = so; phan = kdLoaiPhan_(tt, so); q = null; return;
    }
    if (KD_RE_KHOA.test(tt) && tt.length <= 60) {
      var mk = /phần\s+(iv|iii|ii|i|[1-4])/i.exec(tt);
      if (!cheDoKhoa) { cheDoKhoa = true; phanKhoa = mk ? kdSoLaMa_(mk[1]) : soPhan ? 1 : 0; q = null; kq = null; return; }
      if (mk) { phanKhoa = kdSoLaMa_(mk[1]); kq = null; return; }
    }
    /* tiêu đề "Bài N. …" / "Chương …" trong đề: giữ lại cho các câu bên dưới */
    if (!cheDoKhoa && !d.img && tt.length <= 100 && !/[?]$/.test(tt) && !KD_RE_CAU.test(tt)) {
      var tb = (cau.length ? /^(bài\s+\d+\s*[.:\-–]\s*\S.*)$/i : /(?:^|\s)(bài\s+\d+\s*[.:\-–]\s*\S.*)$/i).exec(tt), tc = /^(chương\s+[ivxlc\d]+\s*[.:\-–]\s*\S.*)$/i.exec(tt);
      if (tb) { baiTieu = tb[1].trim(); q = null; return; }
      if (tc) { chTieu = tc[1].trim(); baiTieu = ''; q = null; return; }
    }
    var mc = KD_RE_CAU.exec(t);
    if (cheDoKhoa) {
      var lm = tt.length < 100 && !mc && KD_RE_PHAN_LM.exec(tt);
      if (lm) { phanKhoa = kdSoLaMa_(lm[1]); kq = null; boKhoaTL = false; return; }
      if (boKhoaTL) return;
      if (mc) {
        kq = k_(phanKhoa || 1, Number(mc[1]));
        /* số câu đã có lời giải lại xuất hiện lần nữa (không có tiêu đề): là phần sau, không ghép đè */
        if (kq.giai.length) { boKhoaTL = true; kq = null; return; }
        var r0 = t.slice(mc[0].length).trim(), gon = r0.replace(/[\s,\-]/g, '');
        docKhoaCau(kq, r0);
        var mb = /^([A-D])(?![A-Za-zÀ-ỹ])/.exec(r0);
        if (mb && !kq.tn) kq.tn = mb[1];
        if (/^[ĐSđs]{4}$/.test(gon)) gon.split('').forEach(function (x, z) { kq.ds['abcd'[z]] = kdDS_(x); });
        if (/^-?\d+([.,]\d+)?$/.test(r0)) kq.tln = r0;
        if (r0 && !/^[A-D][.;,]?$/.test(r0) && !/^[ĐSđs]{4}$/.test(gon) && !/^-?\d+([.,]\d+)?$/.test(r0)) themGiaiKhoa(kq, r0.replace(/^[A-D](?![A-Za-zÀ-ỹ])\s*[.;,:]?\s*/, ''));
        return;
      }
      if (!kq && docKhoaGon(tt)) return;
      if (kq) { docKhoaCau(kq, tt); themGiaiKhoa(kq, tt); }
      return;
    }
    if (mc) {
      if (phan === 'TL') { boQuaTL++; q = null; return; }
      var rest = t.slice(mc[0].length), off = mc[0].length;
      if (phan === 'TN' || !phan) {
        /* câu và phương án chung một dòng: "Câu 1: … A. … B. …" */
        var re0 = /(^|\s)\*?A\s*[.)]\s/.exec(rest);
        if (re0 && re0.index > 0 && /\sB\s*[.)]\s/.test(rest.slice(re0.index + 1))) {
          var s0 = re0.index + re0[1].length, o = off + s0;
          moCau(Number(mc[1]), rest.slice(0, s0), d);
          tachPA({ t: d.t.slice(o), runs: d.runs.map(function (r) { return { s: r.s - o, e: r.e - o, f: r.f }; }), img: d.img });
          return;
        }
      }
      moCau(Number(mc[1]), rest, d);
      return;
    }
    if (!q) return;
    var mg = KD_RE_GIAI.exec(tt), md = /^\s*(?:đáp án|đáp số|ĐA|đ\/a)\s*[:.]\s*(.+)$/i.exec(tt) || /^\s*(?:chọn)\s*(?:đáp án\s*)?([A-D])\s*[.]?\s*$/i.exec(tt);
    if (md && !q.trongGiai) { if (/[A-Za-zÀ-ỹ0-9]/.test(md[1])) q.dapIn = md[1].trim(); return; }   /* "Đáp án:______" là chỗ cho học sinh ghi */
    if (mg) { q.trongGiai = true; var gg = tt.slice(mg[0].length).trim(); if (gg) q.giai.push(gg); return; }
    if (q.trongGiai) { q.giai.push(tt); return; }
    var loai = q.phan;
    if ((loai === 'TN' || !loai) && tachPA(d)) return;
    if ((loai === 'DS' || (!loai && !q.ops.length)) && tachY(d)) return;
    if (q.ops.length) { q.ops[q.ops.length - 1].t += ' ' + tt; if (d.img) q.img = true; return; }
    if (q.ys.length) { q.ys[q.ys.length - 1].t += ' ' + tt; if (d.img) q.img = true; return; }
    themDe(tt, d);
  });

  /* ráp thành chữ mẫu */
  var out = [], bc = { tong: 0, TN: 0, DS: 0, TLN: 0, boQuaTuLuan: boQuaTL, coHinh: [], thieuDapAn: [] };
  var chDa = '', baiDa = '';
  cau.forEach(function (c) {
    var loai = c.phan === 'TN' || c.phan === 'DS' || c.phan === 'TLN' ? c.phan : (c.ops.length >= 2 ? 'TN' : c.ys.length >= 2 ? 'DS' : 'TLN');
    if (c.phan === 'TL') return;
    var dau = [];
    if (c.ch && c.ch !== chDa) { dau.push('## ' + c.ch); chDa = c.ch; baiDa = ''; }
    if (c.bai && c.bai !== baiDa) { dau.push('### ' + c.bai); baiDa = c.bai; }
    if (dau.length) out.push(dau.join('\n'));
    var nhan = (soPhan ? 'Phần ' + ['I', 'II', 'III', 'IV'][c.soPhan - 1] + ' – ' : '') + 'Câu ' + c.n;
    var kk = (khoa[c.soPhan] || {})[c.n];
    var de = c.de.join(' ').replace(/\s+/g, ' ').trim(), giai = c.giai.concat(kk && kk.giai ? kk.giai.filter(String) : []).join(' ').replace(/\s+/g, ' ').trim();
    if (c.img) { de += ' [HÌNH]'; bc.coHinh.push(nhan); }
    var s = '', thieu = false;
    if (loai === 'TN') {
      var dung = '';
      var sao = c.ops.filter(function (o) { return o.sao; }), dau = c.ops.filter(function (o) { return o.dau; }), dam = c.ops.filter(function (o) { return o.dam; });
      if (sao.length === 1) dung = 'ABCD'.charAt(c.ops.indexOf(sao[0]));
      else if (/^[A-D]$/i.test(c.dapIn)) dung = c.dapIn.toUpperCase();
      else if (kk && kk.tn) dung = kk.tn;
      else if (dau.length === 1) dung = 'ABCD'.charAt(c.ops.indexOf(dau[0]));
      else if (dam.length === 1 && c.ops.length > 1) dung = 'ABCD'.charAt(c.ops.indexOf(dam[0]));
      if (!dung) thieu = true;
      s = '[TN] ' + de + '\n' + c.ops.map(function (o, i) { return (dung === 'ABCD'.charAt(i) ? '*' : '') + 'ABCD'.charAt(i) + '. ' + o.t; }).join('\n');
    } else if (loai === 'DS' && c.ys.length && c.ys.length !== 4) {
      /* không đủ 4 ý: tách mỗi ý thành một câu Đúng/Sai đơn [DS1] */
      var coDau1 = c.ys.some(function (y) { return y.dau; });
      c.ys.forEach(function (y, i) {
        var ch = 'abcd'.charAt(i), v = y.ds || (kk && kk.ds[ch]) || (coDau1 ? (y.dau ? 'Đ' : 'S') : '');
        if (!v) { thieu = true; v = '?'; }
        out.push(kdTachAnh_('[DS1] ' + (de ? de + ' ' : '') + y.t + ' => ' + v + (giai ? '\nLời giải: ' + giai : '')));
        bc.DS1 = (bc.DS1 || 0) + 1; bc.tong++;
      });
      if (thieu) bc.thieuDapAn.push(nhan);
      return;
    } else if (loai === 'DS') {
      var coDau = c.ys.some(function (y) { return y.dau; });
      s = '[DS] ' + de + '\n' + c.ys.map(function (y, i) {
        var ch = 'abcd'.charAt(i), v = y.ds || (kk && kk.ds[ch]) || (coDau ? (y.dau ? 'Đ' : 'S') : '');
        if (!v) { thieu = true; v = '?'; }
        return ch + ') ' + y.t + ' => ' + v;
      }).join('\n');
    } else if (kk && kk.dien && (de.match(KD_RE_CHO) || []).length === kk.dien.length) {
      loai = 'DIEN';
      s = '[DIEN] ' + de.replace(KD_RE_CHO, '___') + ' => ' + kk.dien.join(' | ');
    } else {
      var ds = c.dapIn || (kk && kk.tln) || '';
      var mso = /-?\d+(?:[.,]\d+)?/.exec(ds || '');
      if (!mso) { thieu = true; ds = '?'; } else ds = mso[0];
      s = '[TLN] ' + de + ' => ' + ds;
    }
    if (giai) s += '\nLời giải: ' + giai;
    s = kdTachAnh_(s);
    if (thieu) bc.thieuDapAn.push(nhan);
    bc[loai] = (bc[loai] || 0) + 1; bc.tong++;
    out.push(s);
  });
  return { chu: out.join('\n\n'), baoCao: bc };
}

/** Ảnh nhúng trong Word: bỏ dấu [HÌNH#rIdX] khỏi chữ, thêm dòng "Ảnh: @docx:rIdX" (trình duyệt tải ảnh lên rồi thay bằng link). Hàm thuần. */
function kdTachAnh_(s) {
  var ids = [];
  s = String(s).replace(/[ \t]*\[HÌNH#([A-Za-z0-9_]+)\][ \t]*/g, function (m, id) { if (ids.indexOf(id) < 0) ids.push(id); return ' '; })
    .replace(/[ \t]+\n/g, '\n').replace(/\n[ \t]*(?=\n|$)/g, '').replace(/[ \t]{2,}/g, ' ').replace(/^[ \t]+|[ \t]+$/gm, '');
  if (!ids.length) return s;
  s = s.replace(/\s*\[HÌNH\](?=\s*(=>|\n|$))/, '');
  return s + '\nẢnh: ' + ids.map(function (i) { return '@docx:' + i; }).join(' ');
}

if (typeof module !== 'undefined') {
  module.exports = Object.assign(module.exports || {}, { docxXmlSangMau_: docxXmlSangMau_, kdCay_: kdCay_, kdLocCau_: kdLocCau_ });
}

/* ---------- Giao bộ đề cho lớp (v1.x) ----------
   Tab GiaoDe: MaGiao, MaBoDe, TenDe, Lop (các lớp, cách dấu phẩy), HanNop (YYYY-MM-DD, trống = không hạn), SoLan (0 = không giới hạn),
   TronCau (TRUE/FALSE), GiaoVien, TaoLuc, Bat.
   Học sinh làm đề giao qua layDe(token, '@giao:GDxxx'); lượt ghi vào LuotLuyen với tên đề "… [GDxxx]". */
var KD_GIAO_HEAD = ['MaGiao', 'MaBoDe', 'TenDe', 'Lop', 'HanNop', 'SoLan', 'TronCau', 'GiaoVien', 'TaoLuc', 'Bat', 'PhutLam', 'RoiToiDa', 'Tai', 'Loai', 'LayDiem'];

function kdTabGiao_() {
  var ss = SpreadsheetApp.getActive(), sh = ss.getSheetByName('GiaoDe');
  if (!sh) { sh = ss.insertSheet('GiaoDe'); try { sh.setFrozenRows(1); } catch (e) { } }
  sh.getRange(1, 1, 1, KD_GIAO_HEAD.length).setValues([KD_GIAO_HEAD]);
  return sh;
}

/** Các lần giao: [{ma, maBoDe, ten, lop:[], han, soLan, tron, giaoVien, taoLuc, bat, dong}] */
var KD_GIAO_AN_DIEM = 7, KD_GIAO_AN_NGAY = 14;
function kdDocGiao_() {
  var sh = SpreadsheetApp.getActive().getSheetByName('GiaoDe');
  if (!sh || sh.getLastRow() < 2) return [];
  return sh.getRange(2, 1, sh.getLastRow() - 1, KD_GIAO_HEAD.length).getValues().map(function (r, i) {
    var han = r[4] instanceof Date ? Utilities.formatDate(r[4], 'Asia/Ho_Chi_Minh', 'yyyy-MM-dd') : String(r[4] || '').slice(0, 10);
    return { ma: String(r[0]), maBoDe: String(r[1]), ten: String(r[2]), lop: String(r[3]).split(',').map(function (x) { return x.trim(); }).filter(String),
      han: han, soLan: Number(r[5]) || 0, tron: String(r[6]).toUpperCase() !== 'FALSE', giaoVien: String(r[7]), taoLuc: String(r[8]),
      bat: String(r[9]).toUpperCase() !== 'FALSE', phut: Math.max(0, Math.round(Number(r[10]) || 0)), roi: Math.max(0, Math.round(Number(r[11]) || 0)), tai: String(r[12]).toUpperCase() === 'TRUE', loai: String(r[13] || ''), layDiem: /^(dau|tb)$/.test(String(r[14] || '')) ? String(r[14]) : 'cao', dong: i + 2 };
  }).filter(function (g) { return g.ma; });
}

/** Các lượt của 1 lần giao trong danh sách lượt (tên đề kết thúc bằng "[GDxxx]"). Hàm thuần. */
function kdLuotCuaGiao_(luot, maGiao) {
  var duoi = '[' + maGiao + ']';
  return luot.filter(function (l) { var d = String(l.de || ''); return d.slice(-duoi.length) === duoi; });
}

/** Điểm thang 10 ghi sổ của 1 em: lần làm đầu tiên, lần cao nhất hoặc trung bình các lần (cô chọn khi giao). luotGiao xếp theo thứ tự làm. Hàm thuần. */
function kdDiemLay_(g, luotGiao) {
  var ds = luotGiao.map(function (l) { return l.soCau ? l.soDung / l.soCau * 10 : 0; });
  if (!ds.length) return null;
  return Math.round((g.layDiem === 'dau' ? ds[0] : g.layDiem === 'tb' ? ds.reduce(function (a, b) { return a + b; }, 0) / ds.length : Math.max.apply(null, ds)) * 10) / 10;
}

/** Em có thuộc lần giao này không. */
function kdHsTrongGiao_(hs, g) {
  var lops = hs.lops && hs.lops.length ? hs.lops : [hs.lop];
  return g.lop.some(function (l) { return lops.some(function (x) { return ddLopBang_(x, l); }); });
}

/** Trạng thái 1 lần giao với 1 em. Hàm thuần. → {soLanLam, diemCao, soCau, conLuot, hetHan} */
function kdTrangThaiGiao_(g, luotGiao, homNay) {
  var cao = null, soCau = 0;
  luotGiao.forEach(function (l) { var d = l.soCau ? l.soDung / l.soCau * 10 : 0; if (cao === null || d > cao) { cao = d; soCau = l.soCau; } });
  var hetHan = !!g.han && homNay > g.han, hetLuot = g.soLan > 0 && luotGiao.length >= g.soLan;
  return { soLanLam: luotGiao.length, diemCao: cao === null ? null : Math.round(cao * 10) / 10, soCau: soCau, conLuot: !hetHan && !hetLuot, hetHan: hetHan };
}

/** Đề cô giao cho 1 em (layDuLieu). Ẩn đề đã hết hạn quá 7 ngày. */
function deGiaoCuaHs_(hs, luot) {
  var hn = homNay_(), boDe = {};
  var ds = kdDocGiao_().filter(function (g) { return g.bat && kdHsTrongGiao_(hs, g) && (!g.han || hn <= nvNgayCong_(g.han, 7)); });
  if (!ds.length) return [];
  kdDocBoDe_().forEach(function (r) { boDe[String(r[0])] = String(r[4]).split(',').filter(String).length; });
  return ds.map(function (g) {
    var tt = kdTrangThaiGiao_(g, kdLuotCuaGiao_(luot, g.ma), hn);
    return { ma: g.ma, ten: g.ten, soCau: boDe[g.maBoDe] || 0, han: g.han, soLan: g.soLan, phut: g.phut, roiToiDa: g.roi, tai: g.tai, giaoVien: g.giaoVien,
      soLanLam: tt.soLanLam, diemCao: tt.diemCao, conLuot: tt.conLuot, hetHan: tt.hetHan, taoLuc: g.taoLuc };
  }).filter(function (x) {
    /* ẩn đề đã hết hạn, đề em đã làm đạt từ 7/10, và đề giao quá 2 tuần */
    if (x.hetHan) return false;
    if (x.soLanLam && Number(x.diemCao) >= KD_GIAO_AN_DIEM) return false;
    var t = String(x.taoLuc || '').slice(0, 10);
    return !/^\d{4}-\d{2}-\d{2}$/.test(t) || hn <= nvNgayCong_(t, KD_GIAO_AN_NGAY);
  }).reverse();
}

/** Câu của đề giao cho em (layDe '@giao:…'). → { cau, nhan } */
function kdCauDeGiao_(hs, maGiao) {
  var g = kdDocGiao_().filter(function (x) { return x.ma === maGiao; })[0];
  if (!g || !g.bat) throw new Error('Đề này cô đã thu hồi hoặc không còn.');
  if (!kdHsTrongGiao_(hs, g)) throw new Error('Đề này không giao cho lớp của em.');
  var tt = kdTrangThaiGiao_(g, kdLuotCuaGiao_(luotCuaHs_(hs.ma), g.ma), homNay_());
  if (tt.hetHan) throw new Error('Đề đã hết hạn nộp.');
  if (!tt.conLuot) throw new Error('Em đã làm đủ ' + g.soLan + ' lần cho đề này.');
  var r = kdDocBoDe_().filter(function (x) { return String(x[0]) === g.maBoDe; })[0];
  if (!r || String(r[8]).toUpperCase() === 'FALSE') throw new Error('Bộ đề không còn.');
  var theoMa = {};
  nganHang_().forEach(function (c) { if (!/^(false|0|tắt)$/i.test(String(c.Bat == null ? '' : c.Bat))) theoMa[String(c.MaCau)] = c; });
  var cau = String(r[4]).split(',').filter(function (m) { return theoMa[m]; }).map(function (m) { return theoMa[m]; });
  if (!cau.length) throw new Error('Bộ đề chưa có câu nào dùng được.');
  if (g.tron) for (var i = cau.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = cau[i]; cau[i] = cau[j]; cau[j] = t; }
  return { cau: cau, nhan: 'Đề cô giao: ' + g.ten + ' [' + g.ma + ']', phut: g.phut, roi: g.roi };
}

/** gvGiaoDe(token, maBoDe, dsLop, han, soLan, tron, phut) → { ma }. phut: thời gian làm bài (0 = không tính giờ). */
function gvGiaoDe(token, maBoDe, dsLop, han, soLan, tron, phut, roiToiDa, choTai, loai, layDiem) {
  var a = gvAuth_(token);
  var bo = kdDocBoDe_().filter(function (r) { return String(r[0]) === String(maBoDe) && String(r[8]).toUpperCase() !== 'FALSE'; })[0];
  if (!bo) throw new Error('Không thấy bộ đề ' + maBoDe + '.');
  var lops = (Array.isArray(dsLop) ? dsLop : []).map(function (l) { return ddLopCuaGv_(a, String(l)); }).filter(function (l, i, x) { return x.indexOf(l) === i; });
  if (!lops.length) throw new Error('Chọn ít nhất 1 lớp.');
  han = String(han || '');
  if (han && (!/^\d{4}-\d{2}-\d{2}$/.test(han) || han < homNay_())) throw new Error('Hạn nộp không hợp lệ.');
  soLan = Math.max(0, Math.min(20, Math.round(Number(soLan) || 0)));
  phut = Math.max(0, Math.min(180, Math.round(Number(phut) || 0)));
  roiToiDa = Math.max(0, Math.min(20, Math.round(Number(roiToiDa) || 0)));
  loai = /^(btvn|kt15|kt50)$/.test(String(loai)) ? String(loai) : '';
  layDiem = /^(dau|tb)$/.test(String(layDiem)) ? String(layDiem) : 'cao';
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var sh = kdTabGiao_(), max = 0;
    kdDocGiao_().forEach(function (g) { var m = /^GD(\d+)$/.exec(g.ma); if (m && Number(m[1]) > max) max = Number(m[1]); });
    var ma = 'GD' + ('000' + (max + 1)).slice(-3);
    sh.getRange(sh.getLastRow() + 1, 1, 1, KD_GIAO_HEAD.length).setNumberFormat('@')
      .setValues([[ma, String(bo[0]), String(bo[1]), lops.join(', '), han, String(soLan), tron === false || choTai === true ? 'FALSE' : 'TRUE', a.ten, gioNay_(), 'TRUE', String(phut), String(roiToiDa), choTai === true ? 'TRUE' : 'FALSE', loai, layDiem]]);
    if (typeof tbDeMoi_ === 'function') try { tbDeMoi_(lops, String(bo[1]), String(bo[4]).split(',').filter(String).length, han, phut); } catch (e) { }
    return { ma: ma, lop: lops };
  } finally { lock.releaseLock(); }
}

/** Các lần giao cho lớp của thầy cô, kèm tiến độ. */
/** Xem (không sửa) mọi đề đã giao: tài khoản phụ trách tất cả lớp, hoặc có tên trong cấu hình GV_XEM_MOI_DE. */
function kdXemMoiDe_(a) {
  if (deQuyenTatCa_(a)) return true;
  var v = docCauHinh_().GV_XEM_MOI_DE;
  if (v === undefined || v === null) v = 'Hà My';
  return String(v).split(',').some(function (t) { return t.trim() === a.ten; });
}

function gvGiaoDeDs(token) {
  var a = gvAuth_(token), hn = homNay_();
  var xemMoi = kdXemMoiDe_(a);
  var ds = kdDocGiao_().filter(function (g) { return g.bat && (xemMoi || g.lop.some(function (l) { return a.lop.some(function (x) { return ddLopBang_(x, l); }); })); });
  var hs = hsConHoc_(), luot = docBang_(TAB.LUOT);
  return { lop: a.lop, ds: ds.map(function (g) {
    var em = hs.filter(function (h) { return kdHsTrongGiao_(h, g); }), daLam = 0, tong = 0, n = 0;
    em.forEach(function (h) {
      var l = kdLuotCuaGiao_(luot.filter(function (r) { return String(r[1]) === h.ma; }).map(function (r) { return { de: r[3], soCau: Number(r[4]), soDung: Number(r[5]) }; }), g.ma);
      var tt = kdTrangThaiGiao_(g, l, hn);
      if (tt.soLanLam) { daLam++; tong += kdDiemLay_(g, l); n++; }
    });
    return { ma: g.ma, maBoDe: g.maBoDe, ten: g.ten, lop: g.lop, han: g.han, soLan: g.soLan, tron: g.tron, phut: g.phut, roiToiDa: g.roi, tai: g.tai, loai: g.loai, layDiem: g.layDiem, giaoVien: g.giaoVien, taoLuc: g.taoLuc,
      soEm: em.length, daLam: daLam, tb: n ? Math.round(tong / n * 10) / 10 : null, hetHan: !!g.han && hn > g.han };
  }).reverse() };
}

/** Câu trả lời của học sinh viết ra cho giáo viên đọc. */
function kdChuTraLoi_(c, v) {
  if (v && typeof v === 'object') v = JSON.stringify(v);
  v = String(v == null ? '' : v);
  if (!v) return '';
  if (c.Loai === 'TN') {
    var lc = []; try { lc = JSON.parse(c.LuaChon || '[]'); } catch (e) { }
    var i = 'ABCD'.indexOf(v.toUpperCase());
    return i >= 0 && lc[i] != null ? v.toUpperCase() + '. ' + lc[i] : v;
  }
  if (v.charAt(0) === '[') { try { return JSON.parse(v).join(' · '); } catch (e) { } }
  return v;
}

/** Danh sách mã câu của 1 bộ đề và bảng tra câu. */
function kdCauCuaBo_(maBoDe, boRows, theoMa) {
  var r = boRows.filter(function (x) { return String(x[0]) === maBoDe; })[0];
  return r ? String(r[4]).split(',').filter(function (m) { return theoMa[m]; }) : [];
}

/** Bài làm của 1 em trong 1 đề giao: lấy lần điểm cao nhất (bằng nhau thì lần sau). rows = các dòng LuotLuyen của em. */
function kdBaiLam_(rows, maGiao, dsMa, theoMa, layDau) {
  var chon = null, cao = -1;
  rows.forEach(function (r) {
    if (!kdLuotCuaGiao_([{ de: r[3] }], maGiao).length) return;
    var d = Number(r[4]) ? Number(r[5]) / Number(r[4]) : 0;
    if (layDau ? !chon : d >= cao) { cao = d; chon = r; }
  });
  if (!chon) return null;
  var ct = []; try { ct = JSON.parse(chon[8] || '[]'); } catch (e) { }
  var tl = {}; (ct instanceof Array ? ct : []).forEach(function (x) { if (x instanceof Array && x[0]) tl[String(x[0])] = x; });
  var o = { luc: String(chon[2] || ''), soCau: 0, daTraLoi: 0, dung: 0, sai: 0, trong: 0, ct: {} };
  dsMa.forEach(function (m) {
    var x = tl[m]; if (!x) return;
    var chu = kdChuTraLoi_(theoMa[m], x[1]), d = Number(x[2]) || 0;
    o.soCau++;
    if (chu) { o.daTraLoi++; if (d >= 1) o.dung++; else o.sai++; } else o.trong++;
    o.ct[m] = [chu, d];
  });
  return o;
}

/** Các đề đã giao cho 1 em kèm từng câu đúng / sai (dùng cho "In dữ liệu học tập"). */
function kdDeGiaoChiTiet_(hs, rows) {
  var theoMa = {}; nganHang_().forEach(function (c) { theoMa[String(c.MaCau)] = c; });
  var boRows = kdDocBoDe_();
  return kdDocGiao_().filter(function (g) { return g.bat && kdHsTrongGiao_(hs, g); }).map(function (g) {
    var dsMa = kdCauCuaBo_(g.maBoDe, boRows, theoMa), b = kdBaiLam_(rows, g.ma, dsMa, theoMa, g.layDiem === 'dau');
    var lan = rows.filter(function (r) { return kdLuotCuaGiao_([{ de: r[3] }], g.ma).length; }).length;
    var o = { ma: g.ma, ten: g.ten, han: g.han, lan: lan, soCau: b ? b.soCau : dsMa.length };
    if (!b) return o;
    o.luc = b.luc; o.daTraLoi = b.daTraLoi; o.dung = b.dung; o.sai = b.sai; o.trong = b.trong;
    o.cau = [];
    dsMa.forEach(function (m, i) {
      var x = b.ct[m]; if (!x) return;
      var c = theoMa[m];
      o.cau.push({ so: i + 1, de: String(c.De || ''), traLoi: x[0], dapAn: kdChuTraLoi_(c, c.DapAn), diem: x[1] });
    });
    return o;
  }).reverse();
}

/** Kết quả từng em của 1 lần giao. */
function gvGiaoDeKq(token, maGiao, layDiem) {
  var a = gvAuth_(token), hn = homNay_();
  var g = kdDocGiao_().filter(function (x) { return x.ma === maGiao; })[0];
  if (!g) throw new Error('Không thấy lần giao ' + maGiao + '.');
  if (!kdXemMoiDe_(a) && !g.lop.some(function (l) { return a.lop.some(function (x) { return ddLopBang_(x, l); }); })) throw new Error('Thầy/cô không phụ trách lớp này.');
  if (/^(dau|cao|tb)$/.test(String(layDiem))) g.layDiem = layDiem;   /* xem/ghi theo cách lấy điểm khác lúc giao */
  return kdKetQua_(g);
}

/** Đề BTVN đã hết hạn (trong 7 ngày qua) chưa tự ghi vào Sheet lớp. Đề không có hạn thì không tự ghi. */
function kdCanGhiSheet_() {
  var hn = homNay_(), tu = new Date(Date.parse(hn + 'T00:00:00Z') - 7 * 86400000).toISOString().slice(0, 10), p = PropertiesService.getScriptProperties();
  return kdDocGiao_().filter(function (g) { return g.bat && g.loai === 'btvn' && g.han && g.han < hn && g.han >= tu && !p.getProperty('GHI_SHEET_' + g.ma); }).map(kdKetQua_);
}
function kdDaGhiSheet_(ma) { PropertiesService.getScriptProperties().setProperty('GHI_SHEET_' + ma, homNay_()); }

/** Kết quả 1 lần giao (không kiểm quyền – nơi gọi phải kiểm). */
function kdKetQua_(g) {
  var hn = homNay_();
  var luot = docBang_(TAB.LUOT);
  var theoMa = {}; nganHang_().forEach(function (c) { theoMa[String(c.MaCau)] = c; });
  var dsMa = kdCauCuaBo_(g.maBoDe, kdDocBoDe_(), theoMa);
  var em = hsConHoc_().filter(function (h) { return kdHsTrongGiao_(h, g); }).map(function (h) {
    var bl = kdBaiLam_(luot.filter(function (r) { return String(r[1]) === h.ma; }), g.ma, dsMa, theoMa, g.layDiem === 'dau');
    var l = kdLuotCuaGiao_(luot.filter(function (r) { return String(r[1]) === h.ma; }).map(function (r) {
      var rb = null; try { rb = r[9] ? JSON.parse(r[9]) : null; } catch (e) { }
      return { de: r[3], soCau: Number(r[4]), soDung: Number(r[5]), thoiGian: String(r[2]), giay: Number(r[6]), roi: rb };
    }), g.ma);
    var tt = kdTrangThaiGiao_(g, l, hn), cuoi = l[l.length - 1];
    var roiLan = 0, roiGiay = 0, tuNop = false;
    l.forEach(function (x) { if (x.roi) { roiLan += Number(x.roi.lan) || 0; roiGiay += Number(x.roi.giay) || 0; if (x.roi.tuNop) tuNop = true; } });
    var lopEm = (h.lops && h.lops.length ? h.lops : [h.lop]).filter(function (x) { return g.lop.some(function (y) { return ddLopBang_(x, y); }); })[0] || h.lop;
    return { ma: h.ma, ten: h.hoTen, lop: lopEm, soLanLam: tt.soLanLam, diemCao: kdDiemLay_(g, l), lanCuoi: cuoi ? cuoi.thoiGian.slice(0, 16) : '', giay: cuoi ? cuoi.giay : 0, roiLan: roiLan, roiGiay: roiGiay, tuNop: tuNop, bai: bl };
  });
  em.sort(function (x, y) { return x.lop < y.lop ? -1 : x.lop > y.lop ? 1 : (x.diemCao === null) - (y.diemCao === null) || (y.diemCao || 0) - (x.diemCao || 0); });
  var cau = dsMa.map(function (m) { var c = theoMa[m]; return { maCau: m, de: String(c.De || ''), bai: String(c.Bai || c.Chuong || ''), dapAn: kdChuTraLoi_(c, c.DapAn) }; });
  return { ma: g.ma, ten: g.ten, lop: g.lop, han: g.han, soLan: g.soLan, loai: g.loai, layDiem: g.layDiem, taoLuc: g.taoLuc, em: em, cau: cau };
}

/** Thu hồi (ẩn với học sinh); lượt đã làm vẫn giữ. */
function gvGiaoDeThu(token, maGiao) {
  var a = gvAuth_(token), tatCa = deQuyenTatCa_(a);
  var g = kdDocGiao_().filter(function (x) { return x.ma === maGiao; })[0];
  if (!g) throw new Error('Không thấy lần giao ' + maGiao + '.');
  if (!tatCa && g.giaoVien !== a.ten) throw new Error('Đề này do giáo viên khác giao.');
  SpreadsheetApp.getActive().getSheetByName('GiaoDe').getRange(g.dong, 10).setValues([['FALSE']]);
  return { ok: true };
}

/** Kiểm tra phiên giáo viên (dùng trước khi tải ảnh lên kho ảnh). */
function gvXacThuc(token) { var a = gvAuth_(token); return { ten: a.ten }; }

/* ---------- Độ khó tự động theo tỉ lệ học sinh làm đúng (v1.x) ----------
   > 80% đúng → 1 Dễ · 60–80% → 2 Vừa · 40–60% → 3 Khá · 20–40% → 4 Khó · < 20% → 5 Rất khó.
   Mỗi lượt luyện / đề giao trong LuotLuyen (cột ChiTiet = [[maCau, traLoi, diem], …]); câu có điểm lẻ (Đ/S, ghép…) tính theo điểm. */
function kdDoKhoTheoTiLe_(tl) { return tl > 0.8 ? 1 : tl >= 0.6 ? 2 : tl >= 0.4 ? 3 : tl >= 0.2 ? 4 : 5; }

/** Thống kê từng câu từ các dòng LuotLuyen. Hàm thuần. → { maCau: { lam, dung, tiLe, doKho } }
    Chỉ tính LẦN ĐẦU mỗi em gặp câu đó (cô chốt 29/12): làm lại đã biết đáp án nên không còn khách quan. lam = số em đã làm. */
function kdThongKeCau_(luotRows) {
  var o = {}, daLam = Object.create(null);
  (luotRows || []).forEach(function (r) {
    var ct; try { ct = JSON.parse(r[8] || '[]'); } catch (e) { return; }
    if (!(ct instanceof Array)) return;
    ct.forEach(function (x) {
      if (!(x instanceof Array) || !x[0]) return;
      var m = String(x[0]), d = Math.max(0, Math.min(1, Number(x[2]) || 0)), khoa = String(r[1]) + '|' + m;
      if (daLam[khoa]) return;
      daLam[khoa] = 1;
      var t = o[m] || (o[m] = { lam: 0, dung: 0 });
      t.lam++; t.dung += d;
    });
  });
  Object.keys(o).forEach(function (m) { var t = o[m]; t.tiLe = t.lam ? t.dung / t.lam : 0; t.doKho = kdDoKhoTheoTiLe_(t.tiLe); t.dung = Math.round(t.dung * 100) / 100; });
  return o;
}

/** Ghi độ khó cho câu đủ số lượt. → { doi, xet } */
function kdDatDoKhoTuDong_(toiThieu) {
  if (toiThieu == null) { var v = Number(docCauHinh_()['DO_KHO_TU_DONG_TOI_THIEU']); toiThieu = isFinite(v) && String(docCauHinh_()['DO_KHO_TU_DONG_TOI_THIEU']) !== '' ? v : 10; }
  if (!(toiThieu > 0)) return { doi: 0, xet: 0, tat: true };
  var tk = kdThongKeCau_(docBang_(TAB.LUOT)), sh = SpreadsheetApp.getActive().getSheetByName(TAB.CAU);
  if (!sh) return { doi: 0, xet: 0 };
  var rows = docBang_(TAB.CAU), cK = HEADERS.NganHangCau.indexOf('DoKho') + 1, doi = 0, xet = 0;
  rows.forEach(function (r, i) {
    var t = tk[String(r[0])];
    if (!t || t.lam < toiThieu) return;
    xet++;
    if (String(r[cK - 1]) === String(t.doKho)) return;
    sh.getRange(i + 2, cK, 1, 1).setNumberFormat('@').setValue(String(t.doKho));
    doi++;
  });
  if (doi) PropertiesService.getScriptProperties().setProperty('DATA_VER', String(Date.now()));
  return { doi: doi, xet: xet };
}

/** Giáo viên: xem thống kê + cập nhật ngay. */
function gvDoKhoTuDong(token, apDung) {
  var a = gvAuth_(token), cfg = docCauHinh_(), v = Number(cfg['DO_KHO_TU_DONG_TOI_THIEU']);
  var toiThieu = String(cfg['DO_KHO_TU_DONG_TOI_THIEU'] == null ? '' : cfg['DO_KHO_TU_DONG_TOI_THIEU']) !== '' && isFinite(v) ? v : 10;
  var kq = null;
  if (apDung) {
    var lock = LockService.getScriptLock(); lock.waitLock(20000);
    try { kq = kdDatDoKhoTuDong_(toiThieu > 0 ? toiThieu : 10); } finally { lock.releaseLock(); }
  }
  var tk = kdThongKeCau_(docBang_(TAB.LUOT)), dem = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 }, du = 0, chua = 0;
  Object.keys(tk).forEach(function (m) { if (tk[m].lam >= (toiThieu || 10)) { du++; dem[tk[m].doKho]++; } else chua++; });
  return { toiThieu: toiThieu, tat: !(toiThieu > 0), du: du, chua: chua, dem: dem, kq: kq };
}

/** Tỉ lệ làm đúng gửi kèm câu cho màn kho (gvKhoTim / gvBoDeXem). */
function kdGanTiLe_(ds) {
  var tk = kdThongKeCau_(docBang_(TAB.LUOT));
  ds.forEach(function (c) { var t = tk[c.maCau]; if (t) { c.lam = t.lam; c.tiLe = Math.round(t.tiLe * 100); } });
  return ds;
}

/* ---------- Tạo đề ngẫu nhiên theo mức (1 Dễ · 2 Vừa · 3 Khá · 4 Khó · 5 Rất khó) ---------- */
var KD_MUC = {
  khoidong: { ten: '🌱 Khởi động', phan: [[[1], 0.8, 'Dễ'], [[3, 4, 5], 0.2, 'Thử thách']] },
  vungvang: { ten: '🚶 Vững vàng', phan: [[[1, 2], 0.6, 'Dễ + Vừa'], [[3], 0.4, 'Khá']] },
  tangtoc: { ten: '🔥 Tăng tốc', phan: [[[1, 2], 0.3, 'Dễ + Vừa'], [[3], 0.5, 'Khá'], [[4, 5], 0.2, 'Khó + Rất khó']] },
  chinhphuc: { ten: '🏆 Chinh phục', phan: [[[2], 0.2, 'Vừa'], [[3], 0.4, 'Khá'], [[4, 5], 0.4, 'Khó + Rất khó']] }
};
var KD_MON_GOP = { HOA_SINH: ['Hoá học', 'Sinh học'] };

/** Câu thuộc phần lớp đã học? daHoc = { bai: {tên không dấu:1}, chuong: {chương học trọn:1} }.
    Câu có bài: bài phải được tích. Câu chỉ có chương: chương phải được tích trọn. Hàm thuần. */
function kdDaHoc_(c, daHoc) {
  var b = boDau_(String(c.Bai || ''));
  if (b) return !!daHoc.bai[b];
  var ch = boDau_(String(c.Chuong || ''));
  return !!(ch && daHoc.chuong[ch]);
}

/** Số thứ tự bài trong SGK KHTN của câu (bài ghi "Bài 13. …" → 13; chỉ có chương → bài cuối của chương). 0 nếu không rõ. Hàm thuần. */
function kdSoBai_(lop, c) {
  var m = /^\s*bài\s*(\d+)/i.exec(String(c.Bai || ''));
  if (m) return Number(m[1]);
  var ch = boDau_(String(c.Chuong || '')), ct = CT_KHTN[String(lop)] || [], so = 0;
  if (!ch) return 0;
  ct.forEach(function (x) {
    if (boDau_(x[1]) !== ch) return;
    x[2].forEach(function (b) { var k = /^\s*bài\s*(\d+)/i.exec(b); if (k) so = Math.max(so, Number(k[1])); });
  });
  return so;
}

/** Chia n câu theo tỉ lệ (phần dư lớn nhất). Hàm thuần. */
function kdChiaSo_(n, tiLe) {
  var g = tiLe.map(function (t) { return n * t; }), ra = g.map(Math.floor), con = n - ra.reduce(function (a, b) { return a + b; }, 0);
  g.map(function (x, i) { return [x - Math.floor(x), i]; }).sort(function (a, b) { return b[0] - a[0] || a[1] - b[1]; })
    .slice(0, con).forEach(function (x) { ra[x[1]]++; });
  return ra;
}
function kdTron_(a, rnd) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor((rnd || Math.random)() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
function kdDk_(c) { var d = Math.round(Number(c.DoKho) || 1); return d < 1 ? 1 : d > 5 ? 5 : d; }

/** Lấy ngẫu nhiên theo mức. Hàm thuần (rnd tuỳ chọn để test). → { ds: [câu gốc], bao: [chuỗi], chia: [{nhan, can, co}] } */
function kdLayNgauNhien_(pool, soCau, muc, rnd) {
  var cfg = KD_MUC[muc] || KD_MUC.khoidong, dung = {}, ds = [], bao = [], chia = [];
  var theoDk = { 1: [], 2: [], 3: [], 4: [], 5: [] };
  kdTron_(pool, rnd).forEach(function (c) { theoDk[kdDk_(c)].push(c); });
  var so = kdChiaSo_(soCau, cfg.phan.map(function (p) { return p[1]; }));
  cfg.phan.forEach(function (p, i) {
    var gop = [];
    p[0].forEach(function (d) { gop = gop.concat(theoDk[d]); });
    theoDk['g' + i] = kdTron_(gop, rnd);
    var ra = [];
    theoDk['g' + i].forEach(function (c) { if (ra.length < so[i] && !dung[c.MaCau]) { ra.push(c); dung[c.MaCau] = 1; } });
    var thieu = so[i] - ra.length, bu = 0, nguon = [];
    if (thieu > 0) {
      var min = Math.min.apply(null, p[0]), max = Math.max.apply(null, p[0]), thu = [];
      for (var d = min - 1; d >= 1; d--) thu.push(d);
      for (d = max + 1; d <= 5; d++) thu.push(d);
      thu.forEach(function (d) {
        theoDk[d].forEach(function (c) { if (bu < thieu && !dung[c.MaCau]) { ds.push(c); dung[c.MaCau] = 1; bu++; if (nguon.indexOf(KD_TEN_DK[d]) < 0) nguon.push(KD_TEN_DK[d]); } });
      });
      bao.push('Cần ' + so[i] + ' câu ' + p[2] + ', kho chỉ có ' + ra.length + (bu ? ' → đã bù ' + bu + ' câu ' + nguon.join(', ') : '') + '.');
    }
    chia.push({ nhan: p[2], can: so[i], co: ra.length });
    ds = ds.concat(ra);
  });
  if (ds.length < soCau) bao.push('Kho chỉ đủ ' + ds.length + '/' + soCau + ' câu theo bộ lọc này.');
  ds.sort(function (a, b) { return kdDk_(a) - kdDk_(b); });
  return { ds: ds, bao: bao, chia: chia };
}
var KD_TEN_DK = { 1: 'Dễ', 2: 'Vừa', 3: 'Khá', 4: 'Khó', 5: 'Rất khó' };

/** gvDeNgauNhien(token, loc {lop, mon | 'HOA_SINH', chuong, bai, loai, denBai, daHoc: {bai:[], chuong:[]} các bài/chương lớp đã học}, soCau, muc, doi?) 
    doi = { tru: [mã đang có], doKho }: lấy 1 câu thay (cùng độ khó nếu còn). */
function gvDeNgauNhien(token, loc, soCau, muc, doi) {
  gvAuth_(token);
  loc = loc || {};
  var gop = KD_MON_GOP[loc.mon], l2 = { lop: loc.lop, loai: loc.loai };
  if (!gop) { l2.mon = loc.mon; l2.chuong = loc.chuong; l2.bai = loc.bai; }
  if (!l2.lop) throw new Error('Chọn lớp trước nhé.');
  var denBai = Math.floor(Number(loc.denBai) || 0);
  var daHoc = null;
  if (loc.daHoc && (loc.daHoc.bai || []).length + (loc.daHoc.chuong || []).length) {
    daHoc = { bai: {}, chuong: {} };
    (loc.daHoc.bai || []).forEach(function (x) { daHoc.bai[boDau_(String(x))] = 1; });
    (loc.daHoc.chuong || []).forEach(function (x) { daHoc.chuong[boDau_(String(x))] = 1; });
  }
  var pool = kdLocCau_(nganHang_(), l2).filter(function (c) {
    if (/^(false|0|không)$/i.test(String(c.Bat))) return false;
    if (gop && gop.indexOf(String(c.Mon)) < 0) return false;
    if (denBai) { var sb = kdSoBai_(l2.lop, c); if (sb && sb > denBai) return false; }
    if (daHoc && !kdDaHoc_(c, daHoc)) return false;
    return true;
  });
  if (doi) {
    var tru = {}; (doi.tru || []).forEach(function (m) { tru[String(m)] = 1; });
    var con = kdTron_(pool.filter(function (c) { return !tru[String(c.MaCau)]; }));
    var dk = Number(doi.doKho) || 1, c1 = con.filter(function (c) { return kdDk_(c) === dk; })[0] || con.sort(function (a, b) { return Math.abs(kdDk_(a) - dk) - Math.abs(kdDk_(b) - dk); })[0];
    if (!c1) throw new Error('Hết câu khác để đổi.');
    return { cau: kdGanTiLe_([kdTomCau_(c1)])[0] };
  }
  soCau = Math.max(1, Math.min(100, Math.floor(Number(soCau) || 10)));
  if (!pool.length) throw new Error('Không có câu nào khớp bộ lọc.');
  var r = kdLayNgauNhien_(pool, soCau, muc);
  return { ds: kdGanTiLe_(r.ds.map(kdTomCau_)), bao: r.bao, chia: r.chia, tong: pool.length, muc: (KD_MUC[muc] || KD_MUC.khoidong).ten };
}

/* ---------- Học sinh in đề ra giấy tự ôn (không chấm, không cộng EXP, không kèm đáp án) ---------- */
var IN_DE_TOI_DA_NGAY = 5;
function modInDe(token, chuong, soCau) {
  var hs = auth_(token);
  chuong = String(chuong || '');
  if (/^@(giao|td):/.test(chuong)) throw new Error('Đề cô giao và thách đấu không in được.');
  var props = PropertiesService.getScriptProperties(), k = 'IN_DE_' + hs.ma, hn = homNay_();
  var cu = String(props.getProperty(k) || '').split('|'), dem = cu[0] === hn ? Number(cu[1]) || 0 : 0;
  if (dem >= IN_DE_TOI_DA_NGAY) throw new Error('Hôm nay em đã in ' + IN_DE_TOI_DA_NGAY + ' đề rồi, mai in tiếp nhé.');
  var bank = typeof nganHangHs_ === 'function' ? nganHangHs_(hs) : nganHang_();
  var n = Math.max(5, Math.min(40, Math.floor(Number(soCau) || 20)));
  var cau = chonCau_(bank, chuong, n, Math.random);
  if (!cau.length) throw new Error('Chưa có câu hỏi cho phần này.');
  props.setProperty(k, hn + '|' + (dem + 1));
  var ten = nhanPhan_(chuong) || 'Tổng hợp mọi chương';
  return {
    ten: ten, lop: hs.lop, conLai: IN_DE_TOI_DA_NGAY - dem - 1,
    cau: cau.map(function (c) {
      var lc = []; try { lc = JSON.parse(c.LuaChon || '[]'); } catch (e) { }
      return { loai: String(c.Loai || ''), de: String(c.De || ''), luaChon: lc instanceof Array ? lc : [], anh: String(c.Anh || '') };
    })
  };
}

/** Học sinh tải đề cô giao (chỉ khi cô bật "Cho tải đề"): không kèm đáp án, không tính là một lần làm. */
function modTaiDe(token, maGiao) {
  var hs = auth_(token);
  maGiao = String(maGiao || '');
  var g = kdDocGiao_().filter(function (x) { return x.ma === maGiao; })[0];
  if (!g || !g.tai) throw new Error('Đề này cô không cho tải xuống.');
  var de = kdCauDeGiao_(hs, maGiao);
  return {
    ten: g.ten, lop: hs.lop, phut: g.phut,
    cau: de.cau.map(function (c) {
      var lc = []; try { lc = JSON.parse(c.LuaChon || '[]'); } catch (e) { }
      var loai = String(c.Loai || '');
      if (loai === 'GHEP' && lc && lc.phai) lc = { trai: lc.trai, phai: kdTron_(lc.phai.slice()) };
      else if (loai === 'SAPXEP' && lc instanceof Array) lc = kdTron_(lc.slice());
      return { loai: loai, de: String(c.De || ''), luaChon: lc || [], anh: String(c.Anh || '') };
    })
  };
}

/* ===== ModTaTu.gs ===== */
/* ================= Tà tu – Nhập ma (v0.10, chuyển từ app 90 Days Rich Habits, luật viết lại cho học sinh) =================
 * Tab TaTu: MaHS | JSON {a: {br, S} | null, h: [{br, S, E, ly, exp}]} | CapNhat
 * Luật (số chỉnh ở CauHinh TATU_*):
 *  - Vào: cấp ≥ TATU_CAP_VAO hoặc chuỗi luyện ≥ TATU_CHUOI_VAO; chọn 1/6 nhánh; khế ước có hiệu lực từ 0 giờ hôm sau; không tự thoát.
 *  - Từ tuần TATU_CAU_TU (21/12/2026): mỗi tuần đủ TATU_CAU_MOI_MON câu Lý + Hoá + Sinh (cộng số câu của các lượt đạt ≥ TATU_PT %, làm lúc nào cũng được).
 *  - Trước đó: mỗi tuần (T2–CN): luyện đề xoay vòng đủ 2 Lý + 2 Hoá + 2 Sinh (lượt đạt ≥ TATU_PT %, mỗi ngày tính 1 đề, hôm sau khác môn hôm trước).
 *    Môn khối em chưa có câu hỏi thì môn khác bù. Tuần đầu (vào giữa tuần) cần ít hơn. Chốt 12:00 trưa thứ Hai tuần sau.
 *  - Buổi học trên Sheet lớp trong tuần: có mặt, vở không thiếu, BTVN ≥ 50%. Xét khi Sheet đã có dữ liệu.
 *  - Thưởng: EXP luyện đề x2 trong những ngày tà tu. Cứ 5 ngày trụ lên 1 tà cấp (tối đa 5).
 *  - Thiên kiếp mỗi 10 ngày trụ (báo trước 3 ngày): ngày đó luyện đạt ≥ TATU_PT_KIEP % (từ kiếp 3: 2 lượt). Vượt +50/+80/+120, trượt −100 và tụt 1 tà cấp; trượt 2 kiếp liền = tẩu hoả.
 *  - Tẩu hoả: −TATU_PHAT EXP (không tụt quá 1 cấp), về chính đạo, chờ TATU_CHO ngày mới vào lại.
 */
var TTU_NHANH = ['dragon_d', 'satan', 'matu', 'fox', 'blackhole', 'jiang'];
var TTU_MON = ['Vật lý', 'Hoá học', 'Sinh học'];
var TTU_HEAD = ['MaHS', 'JSON', 'CapNhat'];

function ttCfg_(cfg) {
  cfg = cfg || docCauHinh_();
  var so = function (k, md) { var v = Number(cfg[k]); return cfg[k] === '' || cfg[k] == null || !isFinite(v) ? md : v; };
  return { capVao: so('TATU_CAP_VAO', 3), chuoiVao: so('TATU_CHUOI_VAO', 7), pt: so('TATU_PT', 50), ptKiep: so('TATU_PT_KIEP', 80),
    cho: so('TATU_CHO', 7), phat: so('TATU_PHAT', 200), kiepPhat: so('TATU_KIEP_PHAT', 100), soMoiMon: so('TATU_DE_MOI_MON', 2), cauMoiMon: so('TATU_CAU_MOI_MON', 40), cauTu: String(cfg.TATU_CAU_TU || '2026-12-21'),
    bat: !/^(false|không|khong|0|tắt|tat)$/i.test(String(cfg.TATU_BAT == null ? '' : cfg.TATU_BAT).trim()) };
}

/* ---------- ngày ---------- */
function ttNgay_(s) { var p = String(s).slice(0, 10).split('-'); return new Date(Date.UTC(+p[0], +p[1] - 1, +p[2])); }
function ttChu_(d) { return d.toISOString().slice(0, 10); }
function ttCong_(s, n) { var d = ttNgay_(s); d.setUTCDate(d.getUTCDate() + n); return ttChu_(d); }
function ttCach_(a, b) { return Math.round((ttNgay_(b) - ttNgay_(a)) / 86400000); }
function ttDauTuan_(s) { var d = ttNgay_(s), t = (d.getUTCDay() + 6) % 7; d.setUTCDate(d.getUTCDate() - t); return ttChu_(d); }
function ttKiepThuong_(n) { return n <= 2 ? 50 : n <= 5 ? 80 : 120; }

/** Môn của 1 lượt: môn của đa số câu (theo kho), không rõ thì đoán theo tên chương. */
function ttMonLuot_(ketQua, monCau, chuong) {
  var dem = {}, best = '', n = 0;
  (ketQua || []).forEach(function (k) { var m = monCau[String(k[0])]; if (m) dem[m] = (dem[m] || 0) + 1; });
  Object.keys(dem).forEach(function (m) { if (dem[m] > n) { n = dem[m]; best = m; } });
  if (best) return best;
  var c = boDau_(chuong || '');
  if (/sinh|te bao|co the|di truyen|sinh vat|thuc vat|dong vat|he sinh thai|trao doi chat|vi khuan|virus|tieu hoa|ho hap|tuan hoan|than kinh/.test(c)) return 'Sinh học';
  if (/hoa|chat|nguyen to|nguyen tu|phan tu|lien ket|phan ung|axit|acid|bazo|base|muoi|oxide|oxit|kim loai|phi kim|mol|dung dich|hydrocarbon|polymer|ethylic|acetic/.test(c)) return 'Hoá học';
  return c ? 'Vật lý' : '';
}

/**
 * Tính trạng thái Tà tu (hàm thuần).
 *  a: {br, S}; luyen: [{ngay, mon, pt, exp}]; buoi: [{ngay, ok, ly}]; monCo: môn khối em có câu hỏi;
 *  homNay 'yyyy-MM-dd', gio (0–23), c: ttCfg_.
 *  → { br, S, tru, cap, nga: {ngay, ly} | null, exp, su: [{ngay, loai, exp, ghi}], tuan: {...}, kiep: {...}, kiepHomNay }
 */
function ttTinh_(a, luyen, buoi, monCo, homNay, gio, c) {
  var S = a.S, su = [], nga = null, capTru = 0, truotLien = 0;
  var daChot = function (ngay) { return ngay < ttCong_(homNay, -1) || (ngay === ttCong_(homNay, -1) && gio >= 12); };
  monCo = (monCo || []).filter(function (m) { return TTU_MON.indexOf(m) >= 0; });
  var xoay = monCo.length > 1;
  /* lượt đạt theo ngày */
  var theoNgay = {};
  luyen.forEach(function (l) { if (l.ngay >= S) (theoNgay[l.ngay] = theoNgay[l.ngay] || []).push(l); });
  /* đếm đề tuần: mỗi ngày tối đa 1 đề đạt, khác môn hôm trước */
  var monTruoc = '', tuanDem = {};
  var cuoi = homNay < S ? S : homNay;
  for (var d = S; d <= cuoi; d = ttCong_(d, 1)) {
    var tk = ttDauTuan_(d), t = tuanDem[tk] = tuanDem[tk] || { dem: {}, ngay: [] };
    var dat = (theoNgay[d] || []).filter(function (l) { return l.pt >= c.pt; });
    var hop = dat.filter(function (l) { return !xoay || !monTruoc || l.mon !== monTruoc; });
    if (!hop.length) continue;
    var canMon = function (l) { return (t.dem[l.mon] || 0) < c.soMoiMon; };
    var chon = hop.filter(canMon)[0] || hop[0], mon = chon.mon || '?';
    t.dem[mon] = (t.dem[mon] || 0) + 1; t.ngay.push({ ngay: d, mon: mon }); monTruoc = mon;
  }
  var canTuan = function (tk) {   /* số đề cần trong tuần tk */
    var conNgay = 7 - ttCach_(tk, S > tk ? S : tk), du = 3 * c.soMoiMon;
    return conNgay >= 7 ? du : Math.max(0, Math.min(du, conNgay - 1));
  };
  /* luật mới (tuần từ c.cauTu): đếm SỐ CÂU của các lượt đạt, mỗi môn đủ c.cauMoiMon câu, không xoay môn */
  var cauTuan = {};
  luyen.forEach(function (l) {
    if (l.ngay < S || l.pt < c.pt) return;
    var tk = ttDauTuan_(l.ngay); if (tk < c.cauTu) return;
    var t = cauTuan[tk] = cauTuan[tk] || {}, ms = l.monSo && Object.keys(l.monSo).length ? l.monSo : null;
    if (ms) Object.keys(ms).forEach(function (m) { t[m] = (t[m] || 0) + (Number(ms[m]) || 0); });
    else t[l.mon || '?'] = (t[l.mon || '?'] || 0) + (Number(l.soCau) || 0);
  });
  var canMonCau = function (tk) {
    var conNgay = 7 - ttCach_(tk, S > tk ? S : tk);
    return conNgay >= 7 ? c.cauMoiMon : Math.max(0, Math.ceil(c.cauMoiMon * (conNgay - 1) / 7 / 5) * 5);
  };
  var datTuanCau = function (tk) {
    var t = cauTuan[tk] || {}, cm = canMonCau(tk), can = 3 * cm, tong = 0, thieuMon = [];
    Object.keys(t).forEach(function (m) { tong += Math.min(t[m], cm + (monCo.length ? 3 - monCo.length : 3) * cm); });
    monCo.forEach(function (m) { if ((t[m] || 0) < cm) thieuMon.push(m); });
    return { ok: tong >= can && !thieuMon.length, tong: tong, can: can, canMon: cm, thieuMon: thieuMon, dem: t, cau: true };
  };
  var datTuan = function (tk) {
    if (tk >= c.cauTu) return datTuanCau(tk);
    var t = tuanDem[tk] || { dem: {} }, can = canTuan(tk), tong = 0, thieuMon = [];
    Object.keys(t.dem).forEach(function (m) { tong += Math.min(t.dem[m], c.soMoiMon + (monCo.length ? 3 - monCo.length : 3) * c.soMoiMon); });
    if (can >= 3 * c.soMoiMon) monCo.forEach(function (m) { if ((t.dem[m] || 0) < c.soMoiMon) thieuMon.push(m); });
    return { ok: tong >= can && !thieuMon.length, tong: tong, can: can, thieuMon: thieuMon, dem: t.dem };
  };
  /* duyệt sự kiện theo thời gian */
  var ev = [];
  for (var tk2 = ttDauTuan_(S); tk2 <= ttDauTuan_(homNay); tk2 = ttCong_(tk2, 7)) {
    var chot = ttCong_(tk2, 7);   /* thứ Hai tuần sau, xét lúc 12:00 */
    if (homNay > chot || (homNay === chot && gio >= 12)) ev.push({ ngay: chot, loai: 'tuan', tk: tk2 });
  }
  buoi.forEach(function (b) { if (b.ngay >= S && b.ngay <= homNay && !b.ok) ev.push({ ngay: b.ngay, loai: 'buoi', ly: b.ly }); });
  for (var n = 1; ; n++) {
    var nk = ttCong_(S, 10 * n - 1);
    if (nk > homNay || !daChot(nk)) break;
    ev.push({ ngay: nk, loai: 'kiep', n: n });
  }
  ev.sort(function (x, y) { return x.ngay < y.ngay ? -1 : x.ngay > y.ngay ? 1 : (x.loai === 'kiep' ? -1 : 1); });
  for (var i = 0; i < ev.length && !nga; i++) {
    var e = ev[i];
    if (e.loai === 'tuan') {
      var dt = datTuan(e.tk);
      if (!dt.ok) nga = { ngay: e.ngay, ly: 'Tuần ' + e.tk.slice(8) + '/' + e.tk.slice(5, 7) + ' chỉ có ' + dt.tong + '/' + dt.can + (dt.cau ? ' câu' : ' đề') + ' đạt' + (dt.thieuMon.length ? ' (thiếu ' + dt.thieuMon.join(', ') + ')' : '') };
    } else if (e.loai === 'buoi') {
      nga = { ngay: e.ngay, ly: 'Buổi học ' + e.ngay.slice(8) + '/' + e.ngay.slice(5, 7) + ': ' + e.ly };
    } else {
      var can2 = e.n >= 3 ? 2 : 1, du = (theoNgay[e.ngay] || []).filter(function (l) { return l.pt >= c.ptKiep; }).length;
      if (du >= can2) { truotLien = 0; su.push({ ngay: e.ngay, loai: 'kiep_qua', exp: ttKiepThuong_(e.n), ghi: 'Vượt thiên kiếp lần ' + e.n }); }
      else {
        truotLien++; capTru++;
        su.push({ ngay: e.ngay, loai: 'kiep_truot', exp: -c.kiepPhat, ghi: 'Trượt thiên kiếp lần ' + e.n });
        if (truotLien >= 2) nga = { ngay: e.ngay, ly: 'Trượt 2 thiên kiếp liên tiếp' };
      }
    }
  }
  /* thưởng x2: EXP các lượt luyện trong những ngày tà tu (trước ngày tẩu hoả) */
  var het = nga ? nga.ngay : ttCong_(homNay, 1), x2 = 0;
  luyen.forEach(function (l) { if (l.ngay >= S && l.ngay < het) x2 += Number(l.exp) || 0; });
  if (x2) su.unshift({ ngay: S, loai: 'x2', exp: x2, ghi: 'EXP luyện đề x2' });
  if (nga) su.push({ ngay: nga.ngay, loai: 'tau_hoa', exp: -c.phat, ghi: 'Tẩu hoả nhập ma' });
  var denNgay = nga ? nga.ngay : homNay, tru = homNay < S ? 0 : Math.max(0, ttCach_(S, denNgay) + 1);
  var cap = Math.max(1, Math.min(5, 1 + Math.floor(Math.max(0, tru - 1) / 5)) - capTru);
  /* thiên kiếp sắp tới */
  var nSau = Math.floor(tru / 10) + 1, ngayK = ttCong_(S, 10 * nSau - 1), conK = ttCach_(homNay, ngayK);
  var tuanNay = datTuan(ttDauTuan_(homNay < S ? S : homNay));
  var goiY = '';
  if (tuanNay.cau) {
    goiY = monCo.filter(function (m) { return (tuanNay.dem[m] || 0) < tuanNay.canMon; }).sort(function (x, y) { return (tuanNay.dem[x] || 0) - (tuanNay.dem[y] || 0); })[0] || '';
  } else if (xoay) {
    var ln = (tuanDem[ttDauTuan_(homNay)] || { ngay: [] }).ngay, homQua = '';
    Object.keys(tuanDem).forEach(function (k) { tuanDem[k].ngay.forEach(function (x) { if (x.ngay < homNay && x.ngay >= (homQua.ngay || '')) homQua = x; }); });
    var thieu = monCo.filter(function (m) { return (tuanNay.dem[m] || 0) < c.soMoiMon && m !== (homQua.mon || ''); });
    goiY = thieu[0] || monCo.filter(function (m) { return m !== (homQua.mon || ''); })[0] || '';
    if (ln.some(function (x) { return x.ngay === homNay; })) goiY = '';
  }
  var exp = su.reduce(function (s, x) { return s + x.exp; }, 0);
  return { br: a.br, S: S, tru: tru, cap: cap, nga: nga, exp: exp, su: su,
    tuan: { dauTuan: ttDauTuan_(homNay), da: tuanNay.tong, can: tuanNay.can, dem: tuanNay.dem, monCo: monCo, xoay: tuanNay.cau ? false : xoay, goiY: goiY,
      cau: !!tuanNay.cau, canMon: tuanNay.canMon || 0,
      xongHomNay: tuanNay.cau ? tuanNay.ok : (theoNgay[homNay] || []).some(function (l) { return l.pt >= c.pt; }) },
    kiep: { n: nSau, ngay: ngayK, con: conK, can: nSau >= 3 ? 2 : 1, pt: c.ptKiep, thuong: ttKiepThuong_(nSau), bao: conK >= 0 && conK <= 3 },
    choBatDau: homNay < S };
}

/* ---------- đọc dữ liệu ---------- */
function ttDamBaoTab_() {
  var ss = SpreadsheetApp.getActive(), sh = ss.getSheetByName('TaTu');
  if (sh) return sh;
  sh = ss.insertSheet('TaTu');
  sh.getRange(1, 1, 1, TTU_HEAD.length).setValues([TTU_HEAD]);
  return sh;
}
function ttDocHet_() {
  var o = {};
  if (!SpreadsheetApp.getActive().getSheetByName('TaTu')) return o;
  docBang_('TaTu').forEach(function (r, i) {
    var ma = String(r[0] || ''); if (!ma) return;
    var st; try { st = JSON.parse(r[1] || '{}'); } catch (e) { st = {}; }
    o[ma] = { dong: i + 2, st: { a: st.a || null, h: st.h || [] } };
  });
  return o;
}
function ttGhi_(ma, st, dong) {
  var sh = ttDamBaoTab_(), v = [[ma, JSON.stringify(st), gioNay_()]];
  if (dong) sh.getRange(dong, 1, 1, 3).setNumberFormat('@').setValues(v); else themDong_('TaTu', v);
}
/* môn của từng câu: dùng chung ttMonCau_ (ModThuThach.gs: cột Mon, câu chưa ghi môn thì đoán theo tên chương) */
function ttxMonCau_() { return ttMonCau_(); }
/** Lượt luyện của em: mon = môn chiếm nhiều câu nhất (luật cũ xoay môn), monSo = số câu từng môn (luật mới: đề gộp nhiều môn chia đúng câu cho từng môn). */
function ttLuyenCua_(ma, monCau) {
  return docBang_(TAB.LUOT).filter(function (r) { return String(r[1]) === ma; }).map(function (r) {
    var kq = []; try { kq = JSON.parse(r[8] || '[]'); } catch (e) { }
    var so = Number(r[4]) || 0, mon = ttMonLuot_(kq, monCau, r[3]), monSo = {}, dem = 0;
    (kq || []).forEach(function (k) { var m = monCau[String(k && k[0])]; if (m) { monSo[m] = (monSo[m] || 0) + 1; dem++; } });
    if (dem < so && mon) monSo[mon] = (monSo[mon] || 0) + (so - dem);   /* câu đã xoá khỏi ngân hàng: tính vào môn chính của lượt */
    return { ngay: String(r[2]).slice(0, 10), mon: mon, monSo: monSo, pt: so ? Math.round(Number(r[5]) / so * 100) : 0, exp: Number(r[7]) || 0, soCau: so };
  });
}
/** Buổi học từ HocTap (ChiTiet của Sheet lớp): [{ngay, ok, ly}] – chỉ buổi có ngày. */
function ttBuoiCua_(ma) {
  var out = [];
  docBang_(TAB.HOCTAP).forEach(function (r) {
    if (String(r[0]) !== ma) return;
    var ct; try { ct = JSON.parse(r[5] || '{}'); } catch (e) { return; }
    var thang = String(r[2] || ''), buoi = {};
    var lay = function (n, ngay) { var k = 'b' + n; return buoi[k] = buoi[k] || { ngay: ngay, loi: [] }; };
    (ct.dd || []).forEach(function (d) {
      var ngay = tdNgayBuoi_(thang, d.ngay); if (!ngay) return;
      var b = lay(d.n, ngay), v = String(d.v || '').trim().toLowerCase();
      b.co = true;
      if (v === 'v') b.loi.push('vắng');
    });
    (ct.vo || []).forEach(function (d) {
      var v = chuanTieuDe_(d.v); if (!v) return;
      var b = buoi['b' + d.n]; if (!b) return;
      if (v.indexOf('THIEU') >= 0 || v.indexOf('CHUA NOP') >= 0) b.loi.push('thiếu vở');
    });
    (ct.btvn || []).forEach(function (x) {
      var p = tdSo_(x.pt), b = buoi['b' + x.n]; if (p == null || !b) return;
      if (p < 50) b.loi.push('BTVN ' + p + '%');
    });
    Object.keys(buoi).forEach(function (k) { var b = buoi[k]; if (b.co) out.push({ ngay: b.ngay, ok: !b.loi.length, ly: b.loi.join(', ') }); });
  });
  return out;
}
function ttMonCo_(hs) {
  var co = {};
  try { (typeof nganHangHs_ === 'function' ? nganHangHs_(hs) : nganHang_()).forEach(function (c) { if (c.Mon) co[String(c.Mon)] = 1; }); } catch (e) { }
  return TTU_MON.filter(function (m) { return co[m]; });
}

/** Tính lại 1 em, chốt tẩu hoả vào lịch sử nếu có. → { st, kq (null nếu không tà tu), expTatCa } */
function ttCapNhatEm_(hs, ban, cfg, monCau) {
  var c = ttCfg_(cfg), st = ban ? ban.st : { a: null, h: [] }, kq = null, doi = false;
  var hn = homNay_(), gio = Number(Utilities.formatDate(new Date(), 'Asia/Ho_Chi_Minh', 'H'));
  if (st.a) {
    kq = ttTinh_(st.a, ttLuyenCua_(hs.ma, monCau || ttxMonCau_()), ttBuoiCua_(hs.ma), ttMonCo_(hs), hn, gio, c);
    if (kq.nga) {
      /* phạt tẩu hoả không làm tụt quá 1 cấp */
      var e = expCuaHs_(hs.ma), heSo = soCH_(cfg || docCauHinh_(), 'CAP_HE_SO'), khac = e.tong - (e.expTaTu || 0);
      var truocPhat = Math.max(0, khac + ttTongLs_(st.h) + kq.exp + c.phat), capNay = capTuExp_(truocPhat, heSo).cap;
      var san = capTuExp_(heSo * Math.max(0, capNay - 1) * Math.max(0, capNay - 1), heSo).moc, phat = Math.min(c.phat, Math.max(0, truocPhat - san));
      st.h.push({ br: st.a.br, S: st.a.S, E: kq.nga.ngay, ly: kq.nga.ly, exp: kq.exp + c.phat - phat, tru: kq.tru, cap: kq.cap });
      st.a = null; doi = true;
    }
  }
  if (doi) ttGhi_(hs.ma, st, ban && ban.dong);
  return { st: st, kq: st.a ? kq : null, exp: ttTongLs_(st.h) + (st.a && kq ? kq.exp : 0) };
}
function ttTongLs_(h) { return (h || []).reduce(function (s, x) { return s + (Number(x.exp) || 0); }, 0); }

/** EXP tà tu của mọi em có dữ liệu (cho tongHopExp_). → { ma: exp } */
function ttExpTatCa_() {
  var out = {}, ban = ttDocHet_(), ma = Object.keys(ban);
  if (!ma.length) return out;
  var cfg = docCauHinh_(), monCau = ttxMonCau_(), hs = {};
  docBang_(TAB.HS).forEach(function (r) { hs[String(r[0])] = { ma: String(r[0]), hoTen: String(r[1]), lop: String(r[2]), lops: cacLopCuaDong_(r) }; });
  ma.forEach(function (m) { if (hs[m]) try { out[m] = ttCapNhatEm_(hs[m], ban[m], cfg, monCau).exp; } catch (e) { Logger.log('TaTu ' + m + ': ' + e.message); } });
  return out;
}

/** Ghi lại cột ExpTaTu + tổng của 1 em ngay. */
function ttGhiExpEm_(ma, expTaTu) {
  var sh = SpreadsheetApp.getActive().getSheetByName(TAB.EXP); if (!sh) return;
  damBaoTieuDe_(sh, HEADERS.Exp);
  var f = sh.getRange('A:A').createTextFinder(ma).matchEntireCell(true).findNext(); if (!f) return;
  var row = f.getRow(), v = sh.getRange(row, 1, 1, HEADERS.Exp.length).getValues()[0];
  if ((Number(v[13]) || 0) === expTaTu) return;
  var tong = Math.max(0, (Number(v[3]) || 0) + (Number(v[4]) || 0) + (Number(v[11]) || 0) + expTaTu);
  v[5] = tong; v[6] = capTuExp_(tong, soCH_(docCauHinh_(), 'CAP_HE_SO')).cap; v[13] = expTaTu; v[10] = gioNay_();
  sh.getRange(row, 1, 1, HEADERS.Exp.length).setValues([v]);
  PropertiesService.getScriptProperties().setProperty('DATA_VER', String(Date.now()));
}

/** Sau mỗi lượt luyện: em đang tà tu thì cập nhật EXP x2 ngay. */
function ttSauLuot_(hs) {
  if (!SpreadsheetApp.getActive().getSheetByName('TaTu')) return;
  var ban = ttDocHet_()[hs.ma]; if (!ban || !ban.st.a) return;
  ttGhiExpEm_(hs.ma, ttCapNhatEm_(hs, ban).exp);
}

/* ---------- học sinh ---------- */
function ttTrangThai_(hs) {
  var cfg = docCauHinh_(), c = ttCfg_(cfg);
  if (!c.bat) return { bat: false };
  var ban = ttDocHet_()[hs.ma], r = ttCapNhatEm_(hs, ban, cfg), e = expCuaHs_(hs.ma);
  if ((e.expTaTu || 0) !== r.exp) { ttGhiExpEm_(hs.ma, r.exp); e = expCuaHs_(hs.ma); }
  var cuoi = r.st.h.length ? r.st.h[r.st.h.length - 1] : null, hn = homNay_();
  var cho = cuoi && !r.st.a ? Math.max(0, c.cho - ttCach_(cuoi.E, hn)) : 0;
  var du = e.cap >= c.capVao || e.chuoi >= c.chuoiVao || /^TN\d/.test(hs.ma);   /* tài khoản thử nghiệm TNxxx luôn đủ điều kiện để thầy cô xem thử */
  return { bat: true, dang: r.kq, cuoi: cuoi && !r.st.a ? cuoi : null, cho: cho, soLan: r.st.h.length,
    duDk: du && !cho, dk: { capVao: c.capVao, chuoiVao: c.chuoiVao, cap: e.cap, chuoi: e.chuoi },
    luat: { pt: c.pt, ptKiep: c.ptKiep, phat: c.phat, kiepPhat: c.kiepPhat, cho: c.cho, soMoiMon: c.soMoiMon, cauMoiMon: c.cauMoiMon, cauTu: c.cauTu }, expTaTu: r.exp };
}

/** Gắn vào layDuLieu: d.mod.TaTu. */
function modDuLieuTaTu_(hs) { try { return ttTrangThai_(hs); } catch (e) { return { bat: false, loi: e.message }; } }

/** modTaTuXem(token) → trạng thái. */
function modTaTuXem(token) { return ttTrangThai_(auth_(token)); }

/** modTaTuNhap(token, nhanh) → ký khế ước (hiệu lực từ ngày mai). */
function modTaTuNhap(token, nhanh) {
  var hs = auth_(token), cfg = docCauHinh_(), c = ttCfg_(cfg);
  if (!c.bat) throw new Error('Thầy cô chưa mở chế độ Tà tu.');
  nhanh = String(nhanh || '');
  if (TTU_NHANH.indexOf(nhanh) < 0) throw new Error('Nhánh không hợp lệ.');
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var tt = ttTrangThai_(hs), ban = ttDocHet_()[hs.ma], st = ban ? ban.st : { a: null, h: [] };
    if (st.a) throw new Error('Em đang trong khế ước, không đổi nhánh được.');
    if (tt.cho) throw new Error('Vừa tẩu hoả, còn ' + tt.cho + ' ngày nữa mới được nhập ma lại.');
    if (!tt.duDk) throw new Error('Cần cấp ' + c.capVao + ' hoặc chuỗi luyện ' + c.chuoiVao + ' ngày mới được nhập ma.');
    if (st.h.length >= 60) throw new Error('Đã nhập ma quá nhiều lần.');
    st.a = { br: nhanh, S: ttCong_(homNay_(), 1), ky: gioNay_() };
    ttGhi_(hs.ma, st, ban && ban.dong);
    PropertiesService.getScriptProperties().setProperty('DATA_VER', String(Date.now()));
    return ttTrangThai_(hs);
  } finally { lock.releaseLock(); }
}

/** Bảng Ma giới: các em đang tà tu (trong lớp hoặc toàn trung tâm). */
function modTaTuBang(token) {
  auth_(token);
  var ban = ttDocHet_(), hs = {}, out = [], hn = homNay_();
  hsConHoc_().forEach(function (h) { hs[h.ma] = h; });
  Object.keys(ban).forEach(function (m) {
    var a = ban[m].st.a; if (!a || !hs[m] || a.S > hn) return;
    var tru = ttCach_(a.S, hn) + 1;
    out.push({ ma: m, ten: ddSoDuoi_(hs[m].hoTen), lop: hs[m].lop, br: a.br, tru: tru, cap: Math.min(5, 1 + Math.floor((tru - 1) / 5)) });
  });
  out.sort(function (x, y) { return y.tru - x.tru; });
  return out.slice(0, 50);
}

if (typeof module !== 'undefined') module.exports = Object.assign(module.exports || {}, { ttTinh_: ttTinh_, ttMonLuot_: ttMonLuot_ });

/* ===== ModChuongMo.gs ===== */
/* ================= Chương đã học theo lớp (v0.10.1) =================
 * Giáo viên tích các chương lớp đã học → học sinh lớp đó chỉ thấy / chỉ được ra đề từ các chương đó (cả đề tổng hợp).
 * Lớp chưa tích chương nào của 1 môn: môn đó mở hết như cũ.
 * Gợi ý: đọc Sheet "Kế hoạch dạy học" (CauHinh KE_HOACH_DAY_HOC), cột ngày của đúng lớp, bài có ngày ≤ hôm nay → chương SGK.
 * Tab ChuongMo: Lop | JSON {mo: [{ten, mon}], goiY: [{ten, mon, bai}], goiYLuc} | GiaoVien | CapNhat
 */
var CM_MON = { L: 'Vật lý', H: 'Hoá học', S: 'Sinh học' };

function cmKhoaLop_(s) { return boDau_(s).replace(/\bvat\s+/g, '').replace(/[^a-z0-9]/g, ''); }
function cmMonLop_(lop) {
  var k = boDau_(lop), o = [];
  if (/\bly\b/.test(k)) o.push('Vật lý');
  if (/\bhoa\b/.test(k)) o.push('Hoá học');
  if (/\bsinh\b/.test(k)) o.push('Sinh học');
  return o.length ? o : ['Vật lý', 'Hoá học', 'Sinh học'];
}
function cmKhoiLop_(lop) { var m = /([6-9])\s*(?:onl|[a-z])/i.exec(boDau_(lop)); return m ? m[1] : ''; }
/** Khoá so khớp chương: bỏ "Chương III." ở đầu, bỏ dấu và dấu câu. */
function cmChuanCh_(s) {
  return boDau_(s).replace(/^chuong\s+[ivxlc0-9]+\s*[.:\-–]?\s*/, '').replace(/[^a-z0-9]+/g, ' ').trim();
}
function cmSoCh_(s) { var m = /^\s*chuong\s+([ivxlc]+|\d+)\b/.exec(boDau_(s)); return m ? m[1] : ''; }
function cmKhopCh_(a, b) {
  var sa = cmSoCh_(a), sb = cmSoCh_(b);
  if (sa && sb && sa !== sb) return false;   /* "Chương V. Tế bào" ≠ "Chương VI. Từ tế bào đến cơ thể" */
  a = cmChuanCh_(a); b = cmChuanCh_(b);
  if (!a || !b) return false;
  return a === b || (a.length >= 4 && b.indexOf(a) >= 0) || (b.length >= 4 && a.indexOf(b) >= 0);
}

/** So khớp tên bài: cùng số "Bài 12" hoặc cùng chữ (bỏ "Bài 12."). */
function cmSoBai_(s) { var m = /^\s*bai\s*(\d+)/.exec(boDau_(s)); return m ? +m[1] : null; }
function cmKhopBai_(a, b) {
  var x = cmSoBai_(a), y = cmSoBai_(b);
  if (x != null && y != null) return x === y;
  var ka = boDau_(a).replace(/^\s*bai\s*\d+\s*[.:]?/, '').replace(/[^a-z0-9]+/g, ' ').trim(), kb = boDau_(b).replace(/^\s*bai\s*\d+\s*[.:]?/, '').replace(/[^a-z0-9]+/g, ' ').trim();
  return !!ka && !!kb && (ka === kb || (ka.length >= 6 && kb.indexOf(ka) >= 0) || (kb.length >= 6 && ka.indexOf(kb) >= 0));
}
/** Bài SGK của 1 chương (khối). */
function cmBaiSgk_(khoi, chuong) {
  var o = [];
  ((typeof CT_KHTN !== 'undefined' && CT_KHTN[khoi]) || []).forEach(function (x) { if (!o.length && cmKhopCh_(x[1], chuong)) o = (x[2] || []).slice(); });
  return o;
}

/** Đoán bài SGK của 1 câu theo nội dung (chỉ trong chương của câu). Hàm thuần. → tên bài hoặc '' */
var CM_TU_BO = /^(bai|thuc|hanh|mot|so|va|cua|cac|nhung|trong|voi|tren|duoi|khi|la|o|bang|theo|do|su|tu|den|cho|ve|thanh|nao|dung|xac|dinh)$/;
function cmDoanBai_(c) {
  var khoi = String(c.Lop || '').trim(); if (!khoi || !c.Chuong) return '';
  var ds = cmBaiSgk_(khoi, c.Chuong); if (!ds.length) return '';
  var chu = ' ' + boDau_([c.De, c.LuaChon, c.LoiGiai].join(' ')).replace(/[^a-z0-9]+/g, ' ') + ' ';
  var best = '', diem = 0;
  ds.forEach(function (b) {
    var tu = boDau_(b).replace(/^\s*bai\s*\d+\s*[.:]?/, '').replace(/[^a-z0-9]+/g, ' ').trim().split(' ').filter(function (w) { return w.length > 1 && !CM_TU_BO.test(w); });
    if (!tu.length) return;
    /* cụm 2 chữ liền nhau khớp được tính gấp đôi (VD "song am", "phan xa") */
    var d = 0, cap = 0;
    tu.forEach(function (w, i) { if (chu.indexOf(' ' + w + ' ') >= 0) d++; if (i && chu.indexOf(' ' + tu[i - 1] + ' ' + w + ' ') >= 0) cap++; });
    var sc = (d + cap) / tu.length;
    if (d && sc > diem) { diem = sc; best = b; }
  });
  return diem >= 0.5 ? best : '';
}

/** gvCauTheoChuong(token, lop, mon, chuong) → { cau: [kdTomCau_ + baiGoiY] } – để giáo viên gắn bài. */
function gvCauTheoChuong(token, lop, mon, chuong) {
  gvAuth_(token);
  lop = String(lop || ''); mon = String(mon || ''); chuong = String(chuong || '');
  if (!lop || !mon || !chuong) throw new Error('Chọn lớp, môn và chương.');
  var cau = nganHang_().filter(function (c) {
    var l = String(c.Lop || '').trim();
    return (!l || l === lop) && (typeof monCau_ === 'function' ? monCau_(c) : (c.Mon || 'Vật lý')) === mon && cmKhopCh_(c.Chuong, chuong);
  }).map(function (c) {
    var o = kdTomCau_(c);
    o.baiGoiY = String(c.Bai || '').trim() ? '' : cmDoanBai_({ Lop: lop, Chuong: chuong, De: c.De, LuaChon: c.LuaChon, LoiGiai: c.LoiGiai });
    return o;
  });
  return { lop: lop, mon: mon, chuong: chuong, cau: cau };
}

/** gvCauChuaGanBai(token) → { nhom: [{ lop, mon, chuong, cau: [...] }], tong }: mọi câu chưa gắn bài, nhóm theo lớp – môn – chương (màn Gắn bài mở là thấy ngay). */
function gvCauChuaGanBai(token) {
  gvAuth_(token);
  var nhom = {}, thuTu = [], tong = 0;
  nganHang_().forEach(function (c) {
    if (String(c.Bai || '').trim()) return;
    var lop = String(c.Lop || '').trim() || '?', mon = typeof monCau_ === 'function' ? monCau_(c) : (c.Mon || 'Vật lý'), ch = String(c.Chuong || '').trim();
    var k = lop + '|' + mon + '|' + ch;
    if (!nhom[k]) { nhom[k] = { lop: lop, mon: mon, chuong: ch, cau: [] }; thuTu.push(k); }
    if (tong >= 400) return;
    var o = kdTomCau_(c);
    o.baiGoiY = cmDoanBai_({ Lop: lop, Chuong: ch, De: c.De, LuaChon: c.LuaChon, LoiGiai: c.LoiGiai });
    nhom[k].cau.push(o); tong++;
  });
  return { tong: tong, nhom: thuTu.sort().map(function (k) { return nhom[k]; }).filter(function (n) { return n.cau.length; }) };
}

/** gvDeGanBai(token, lop, ds: [{ma, bai, chuong}]) → { so, boQua }: gắn bài (và chương SGK nếu bài thuộc chương khác). Giáo viên nào cũng gắn được mọi câu (cô Hà My, 29/12). */
function gvDeGanBai(token, lop, ds) {
  gvAuth_(token);
  var can = {};
  (ds instanceof Array ? ds : []).slice(0, 500).forEach(function (x) {
    if (x && x.ma) can[String(x.ma)] = { bai: deChuanChu_(x.bai || '').slice(0, 150), chuong: deChuanChu_(x.chuong || '').slice(0, 150) };
  });
  if (!Object.keys(can).length) throw new Error('Chưa có câu nào để lưu.');
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var sh = SpreadsheetApp.getActive().getSheetByName(TAB.CAU), rows = docBang_(TAB.CAU), H = HEADERS.NganHangCau, so = 0;
    var cB = H.indexOf('Bai') + 1, cC = H.indexOf('Chuong') + 1, cL = H.indexOf('Lop') + 1;
    rows.forEach(function (r, i) {
      var x = can[String(r[0])]; if (!x) return;
      sh.getRange(i + 2, cB, 1, 1).setValue(x.bai);
      /* chương luôn khớp theo bài (câu nằm nhầm chương thì tự chuyển) */
      var chB = typeof kdChuongCuaBai_ === 'function' ? kdChuongCuaBai_(/^[6-9]$/.test(String(lop || '')) ? lop : r[cL - 1], x.bai) : '';
      if (chB && String(r[cC - 1]) !== chB) sh.getRange(i + 2, cC, 1, 1).setValue(chB);
      else if (!chB && x.chuong && !cmKhopCh_(r[cC - 1], x.chuong)) sh.getRange(i + 2, cC, 1, 1).setValue(x.chuong);
      if (/^[6-9]$/.test(String(lop || '')) && !String(r[cL - 1] || '').trim()) sh.getRange(i + 2, cL, 1, 1).setValue(String(lop));
      so++;
    });
    PropertiesService.getScriptProperties().setProperty('DATA_VER', String(Date.now()));
    return { so: so, boQua: 0 };
  } finally { lock.releaseLock(); }
}

/* ---------- đọc / ghi ---------- */
function cmDocHet_() {
  var o = {};
  if (!SpreadsheetApp.getActive().getSheetByName('ChuongMo')) return o;
  docBang_('ChuongMo').forEach(function (r, i) {
    var lop = String(r[0] || ''); if (!lop) return;
    var st; try { st = JSON.parse(r[1] || '{}'); } catch (e) { st = {}; }
    o[cmKhoaLop_(lop)] = { dong: i + 2, lop: lop, st: { mo: st.mo || [], goiY: st.goiY || [], goiYLuc: st.goiYLuc || '' } };
  });
  return o;
}
function cmGhi_(lop, st, gv, dong) {
  var ss = SpreadsheetApp.getActive(), sh = ss.getSheetByName('ChuongMo');
  if (!sh) { sh = ss.insertSheet('ChuongMo'); sh.getRange(1, 1, 1, 4).setValues([HEADERS.ChuongMo]); dong = 0; }
  var v = [[lop, JSON.stringify(st), gv || '', gioNay_()]];
  if (dong) sh.getRange(dong, 1, 1, 4).setNumberFormat('@').setValues(v); else themDong_('ChuongMo', v);
}

/** Danh sách chương cho 1 lớp: chương SGK của khối/môn + chương có trong kho (đặt tên khác SGK). */
function cmDsChuong_(lop) {
  var khoi = cmKhoiLop_(lop), mons = cmMonLop_(lop), ds = [], dem = {}, demBai = {};
  nganHang_().forEach(function (c) {
    if (String(c.Bat).toUpperCase() === 'FALSE' || !c.Chuong) return;
    if (khoi && String(c.Lop || '').trim() && String(c.Lop).trim() !== khoi) return;
    var m = typeof monCau_ === 'function' ? monCau_(c) : (c.Mon || 'Vật lý');
    if (mons.indexOf(m) < 0) return;
    var k = m + '|' + c.Chuong; dem[k] = (dem[k] || 0) + 1;
    var kb = demBai[k] = demBai[k] || { '': 0 }, b = String(c.Bai || '').trim(); kb[b] = (kb[b] || 0) + 1;
  });
  var baiCua = function (keys, sgk) {   /* gộp bài SGK + bài ghi trong kho */
    var o = sgk.map(function (b) { return { ten: b, soCau: 0 }; }), chua = 0;
    keys.forEach(function (k) {
      Object.keys(demBai[k] || {}).forEach(function (b) {
        var n = demBai[k][b]; if (!b) { chua += n; return; }
        var x = o.filter(function (y) { return cmKhopBai_(y.ten, b); })[0];
        if (x) x.soCau += n; else o.push({ ten: b, soCau: n });
      });
    });
    return { bai: o, chuaGan: chua };
  };
  ((typeof CT_KHTN !== 'undefined' && CT_KHTN[khoi]) || []).forEach(function (x) {
    var m = CM_MON[x[0]] || 'Vật lý';
    if (mons.indexOf(m) < 0) return;
    var so = 0, keys = [];
    Object.keys(dem).forEach(function (k) { var p = k.split('|'); if (p[0] === m && cmKhopCh_(p.slice(1).join('|'), x[1])) { so += dem[k]; dem[k] = -1e9; keys.push(k); } });
    var bb = baiCua(keys, x[2] || []);
    ds.push({ ten: x[1], mon: m, soCau: Math.max(0, so), sgk: true, bai: bb.bai, chuaGan: bb.chuaGan });
  });
  Object.keys(dem).forEach(function (k) {
    if (dem[k] <= 0) return;
    var p = k.split('|'), bb = baiCua([k], []); ds.push({ ten: p.slice(1).join('|'), mon: p[0], soCau: dem[k], sgk: false, bai: bb.bai, chuaGan: bb.chuaGan });
  });
  return ds;
}

/* ---------- lớp chưa có tiến trình học: mượn của lớp gần nhất ---------- */
/** Chương mở của 1 bản ghi: thầy cô tích tay, không thì gợi ý từ Kế hoạch dạy học. */
function cmMoCua_(b) {
  if (!b) return [];
  return b.st.mo.length ? b.st.mo : (b.st.goiY || []).map(function (x) { return { ten: x.ten, mon: x.mon, bai: x.baiSgk && x.baiSgk.length ? x.baiSgk : null }; });
}
function cmSoLop_(lop) { var m = /([6-9])\s*([a-z]+)\s*(\d+)/.exec(boDau_(lop).replace(/\b(vat ly|ly|hoa|sinh|khtn|vat)\b/g, ' ')); return m ? { khoi: m[1], loai: m[2], so: +m[3] } : null; }
/** Lớp cùng khối, cùng môn, đã có tiến trình, số lớp gần nhất (6ONL2 → 6ONL1). Không có → null. */
function cmLopGan_(lop, ban) {
  var a = cmSoLop_(lop), khoi = cmKhoiLop_(lop), mons = cmMonLop_(lop).join('|'), tot = null, kc = 1e9;
  if (!khoi) return null;
  Object.keys(ban).forEach(function (k) {
    var b = ban[k]; if (k === cmKhoaLop_(lop) || !cmMoCua_(b).length) return;
    if (cmKhoiLop_(b.lop) !== khoi || cmMonLop_(b.lop).join('|') !== mons) return;
    var x = cmSoLop_(b.lop), d = 500;
    if (a && x) d = (a.loai === x.loai ? 0 : 100) + Math.abs(a.so - x.so) * 2 + (x.so > a.so ? 1 : 0);
    if (d < kc) { kc = d; tot = b; }
  });
  return tot;
}
/** Bản ghi dùng cho lớp: của chính lớp nếu đã có tiến trình, không thì của lớp gần nhất. → { b, muon } */
function cmBanDung_(lop, ban) {
  var b = ban[cmKhoaLop_(lop)];
  if (cmMoCua_(b).length) return { b: b, muon: '' };
  var g = cmLopGan_(lop, ban);
  return g ? { b: g, muon: g.lop } : { b: b, muon: '' };
}

/* ---------- lọc ngân hàng cho học sinh ---------- */
/** → null (không lọc) hoặc { mon: [tên chương mở] } theo các lớp của em. */
function cmMoCuaHs_(hs) {
  var ban = cmDocHet_(), out = null;
  (hs.lops || [hs.lop]).forEach(function (l) {
    /* thầy cô chưa lưu tay → tự dùng gợi ý từ Kế hoạch dạy học; lớp chưa có gì → mượn tiến trình của lớp gần nhất */
    var mo = cmMoCua_(cmBanDung_(l, ban).b);
    if (!mo.length) return;
    out = out || {};
    var mons = cmMonLop_(l);
    mons.forEach(function (m) {
      var co = mo.filter(function (x) { return (x.mon || m) === m; });
      if (co.length) out[m] = (out[m] || []).concat(co.map(function (x) { return { ten: x.ten, bai: x.bai || null }; }));
    });
  });
  return out;
}
function cmLoc_(hs, bank) {
  var mo = cmMoCuaHs_(hs);
  if (!mo) return bank;
  return bank.filter(function (c) {
    var m = typeof monCau_ === 'function' ? monCau_(c) : (c.Mon || 'Vật lý'), ds = mo[m];
    if (!ds) return true;
    return ds.some(function (t) {
      if (!cmKhopCh_(c.Chuong, t.ten)) return false;
      if (!t.bai || !t.bai.length || !String(c.Bai || '').trim()) return true;   /* mở cả chương, hoặc câu chưa gắn bài */
      return t.bai.some(function (b) { return cmKhopBai_(b, c.Bai); });
    });
  });
}

/* ---------- giáo viên ---------- */
/** gvChuongLop(token, lop) → { lop, khoi, mons, ds: [{ten, mon, soCau, sgk, mo, goiY}], coMo, goiYLuc, coKeHoach } */
function gvChuongLop(token, lop) {
  var a = gvAuth_(token);
  lop = ddLopCuaGv_(a, lop);
  var b = cmDocHet_()[cmKhoaLop_(lop)], st = b ? b.st : { mo: [], goiY: [] };
  var ds = cmDsChuong_(lop).map(function (x) {
    var m0 = st.mo.filter(function (y) { return (y.mon || x.mon) === x.mon && cmKhopCh_(y.ten, x.ten); })[0];
    x.mo = !!m0;
    var g = st.goiY.filter(function (y) { return y.mon === x.mon && cmKhopCh_(y.ten, x.ten); })[0];
    x.goiY = !!g; x.baiGoiY = g ? g.bai || '' : '';
    (x.bai || []).forEach(function (b) {
      b.mo = !!m0 && (!m0.bai || !m0.bai.length || m0.bai.some(function (t) { return cmKhopBai_(t, b.ten); }));
      b.goiY = !!g && (!g.baiSgk || g.baiSgk.some(function (t) { return cmKhopBai_(t, b.ten); }));
    });
    return x;
  });
  var dung = cmBanDung_(lop, cmDocHet_());
  return { lop: lop, khoi: cmKhoiLop_(lop), mons: cmMonLop_(lop), ds: ds, coMo: st.mo.length > 0, goiYLuc: st.goiYLuc || '', muon: dung.muon,
    thieu: !cmMoCua_(b).length,
    coKeHoach: !!String(docCauHinh_().KE_HOACH_DAY_HOC || '').trim() };
}

/** gvChuongLuu(token, lop, mo: [{ten, mon}]) – mảng rỗng = mở hết. */
function gvChuongLuu(token, lop, mo) {
  var a = gvAuth_(token);
  lop = ddLopCuaGv_(a, lop);
  mo = (mo instanceof Array ? mo : []).slice(0, 200).map(function (x) {
    var o = { ten: String(x && x.ten || '').slice(0, 150), mon: CM_MON[x && x.mon] || String(x && x.mon || '') };
    if (x && x.bai instanceof Array && x.bai.length) o.bai = x.bai.slice(0, 60).map(function (b) { return String(b).slice(0, 150); });
    return o;
  }).filter(function (x) { return x.ten; });
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var b = cmDocHet_()[cmKhoaLop_(lop)], st = b ? b.st : { mo: [], goiY: [], goiYLuc: '' };
    st.mo = mo;
    cmGhi_(b ? b.lop : lop, st, a.ten, b && b.dong);
    PropertiesService.getScriptProperties().setProperty('DATA_VER', String(Date.now()));
  } finally { lock.releaseLock(); }
  return gvChuongLop(token, lop);
}

/* ---------- gợi ý từ Sheet kế hoạch dạy học ---------- */
var CM_CHUNG = /^(chua|huong|dan|kiem|tra|ktra|on|tap|thi|bt|btap|btvn|tiet|tiep|bai|nang cao|va|cua|cac|nhung|mot|so|trong|the|thi|hoc|ki|ky|giua|cuoi|ly thuyet|lt|phan|chuong|\d+)$/;

/** Ngày "13/7" trong năm học có hôm nay → 'yyyy-MM-dd' (tháng 7–12 thuộc năm đầu năm học). */
function cmNgay_(s, homNay) {
  var m = /^\s*(\d{1,2})\s*\/\s*(\d{1,2})(?:\s*\/\s*(\d{2,4}))?\s*$/.exec(String(s || ''));
  if (!m) return '';
  var d = +m[1], th = +m[2]; if (d < 1 || d > 31 || th < 1 || th > 12) return '';
  var y0 = +homNay.slice(0, 4), t0 = +homNay.slice(5, 7), dau = t0 >= 7 ? y0 : y0 - 1;
  var y = m[3] ? (+m[3] < 100 ? 2000 + +m[3] : +m[3]) : (th >= 7 ? dau : dau + 1);
  return y + '-' + ('0' + th).slice(-2) + '-' + ('0' + d).slice(-2);
}

/** Tên bài trong lộ trình → chương SGK (khối, mã môn L/H/S). Hàm thuần. → tên chương hoặc '' */
function cmChuongTuBai_(bai, khoi, ma) { return cmTimBai_(bai, khoi, ma).ch; }
/** → { ch: chương, bai: bài SGK khớp ('' nếu khớp theo tên chương) } */
function cmTimBai_(bai, khoi, ma) {
  var tu = boDau_(bai).replace(/^bai\s*\d+\s*[:.]/, ' ').replace(/\(.*?\)/g, ' ').replace(/[^a-z0-9]+/g, ' ').trim().split(' ')
    .filter(function (w) { return w && !CM_CHUNG.test(w); });
  if (!tu.length) return { ch: '', bai: '' };
  var best = '', bestBai = '', diem = 0;
  ((typeof CT_KHTN !== 'undefined' && CT_KHTN[khoi]) || []).forEach(function (x) {
    if (ma && x[0] !== ma && !(x[0] === 'C' && ma === 'L')) return;
    [x[1]].concat(x[2] || []).forEach(function (t, ti) {
      var w = ' ' + boDau_(t).replace(/^bai\s*\d+\s*[.:]/, ' ').replace(/^chuong\s+[ivxlc0-9]+\s*[.:]?/, ' ').replace(/[^a-z0-9]+/g, ' ') + ' ';
      var trung = tu.filter(function (k) { return w.indexOf(' ' + k + ' ') >= 0; }).length, d = trung / tu.length;
      if (trung >= Math.min(2, tu.length) && d >= diem) { diem = d; best = x[1]; bestBai = ti ? t : ''; }   /* ngang điểm: lấy chương sau */
    });
  });
  return diem >= 0.6 ? { ch: best, bai: bestBai } : { ch: '', bai: '' };
}

/** Đọc 1 tab lộ trình (mảng giá trị hiển thị). Hàm thuần. → { khoaLop: [{ten, mon, bai, ngay}] } */
function cmDocLoTrinh_(rows, khoi, homNay, khoaCan) {
  var out = {};
  var iHd = -1;
  for (var i = 0; i < Math.min(8, rows.length); i++) if ((rows[i] || []).some(function (v) { return boDau_(v).trim() === 'bai'; })) { iHd = i; break; }
  if (iHd < 0) return out;
  var hd = rows[iHd].map(function (v) { return boDau_(v).trim(); });
  hd.forEach(function (h, j) {
    var kl = cmKhoaLop_(rows[iHd][j]);
    if (!kl || !khoaCan[kl]) return;
    var cBai = -1, cMon = -1;
    for (var k = j - 1; k >= 0; k--) { if (cBai < 0 && hd[k] === 'bai') cBai = k; if (cMon < 0 && hd[k] === 'mon') cMon = k; if (cBai >= 0 && cMon >= 0) break; }
    if (cBai < 0) return;
    var tenCot = boDau_(rows[iHd][j]);
    var monKhoi = /\bly\b/.test(tenCot) && !/hoa|sinh/.test(tenCot) ? 'L' : '', monDong = monKhoi || (/hoa/.test(tenCot) ? 'H' : /sinh/.test(tenCot) ? 'S' : 'L');
    for (var r = iHd + 1; r < rows.length; r++) {
      var row = rows[r] || [];
      if (cMon >= 0 && String(row[cMon] || '').trim()) {
        var mm = boDau_(row[cMon]); monDong = /sinh/.test(mm) ? 'S' : /hoa/.test(mm) ? 'H' : /ly/.test(mm) ? 'L' : monDong;
      }
      var ngay = cmNgay_(row[j], homNay), bai = String(row[cBai] || '').trim();
      if (!bai && cBai > 0 && !/^\s*\d*\s*$/.test(String(row[cBai - 1] || ''))) bai = String(row[cBai - 1]).trim();   /* Sheet lệch 1 cột */
      if (!ngay || ngay > homNay || !bai) continue;
      var ma = monKhoi || monDong, tb = cmTimBai_(bai, khoi, ma), ch = tb.ch;
      if (!ch) continue;
      var ds = out[kl] = out[kl] || [], e = ds.filter(function (x) { return x.ten === ch; })[0];
      if (!e) { e = { ten: ch, mon: CM_MON[ma === 'C' ? 'L' : ma] || 'Vật lý', bai: bai, ngay: ngay, baiSgk: [] }; ds.push(e); }
      if (tb.bai && e.baiSgk.indexOf(tb.bai) < 0) e.baiSgk.push(tb.bai); else if (!tb.bai) e.caChuong = true;
    }
  });
  /* chương xa nhất đã dạy của mỗi môn → coi như đã học mọi chương đứng trước (theo thứ tự SGK) */
  var ct = (typeof CT_KHTN !== 'undefined' && CT_KHTN[khoi]) || [];
  Object.keys(out).forEach(function (kl) {
    var xa = {};
    out[kl].forEach(function (x) { ct.forEach(function (c, i) { if (c[1] === x.ten) xa[x.mon] = Math.max(xa[x.mon] == null ? -1 : xa[x.mon], i); }); });
    /* chương đang học dở (xa nhất mỗi môn): mở tới bài xa nhất đã dạy; chương trước đó: cả chương */
    out[kl].forEach(function (x) {
      var i = -1; ct.forEach(function (c, k) { if (c[1] === x.ten) i = k; });
      if (x.caChuong || !x.baiSgk.length || i < 0 || i !== xa[x.mon]) { delete x.baiSgk; delete x.caChuong; return; }
      var bs = ct[i][2] || [], cuoi = -1;
      bs.forEach(function (b, k) { if (x.baiSgk.indexOf(b) >= 0) cuoi = Math.max(cuoi, k); });
      x.baiSgk = bs.slice(0, cuoi + 1); delete x.caChuong;
    });
    ct.forEach(function (c, i) {
      var mon = CM_MON[c[0] === 'C' ? 'L' : c[0]];
      if (xa[mon] != null && i < xa[mon] && !out[kl].some(function (x) { return x.ten === c[1]; })) out[kl].push({ ten: c[1], mon: mon, bai: '', ngay: '' });
    });
  });
  return out;
}

/** Cập nhật gợi ý cho mọi lớp (chạy trong đồng bộ). → số lớp có gợi ý */
function cmCapNhatGoiY_() {
  var id = layIdFile_(docCauHinh_().KE_HOACH_DAY_HOC || '');
  if (!id) return 0;
  var file;
  try { file = SpreadsheetApp.openById(id); } catch (e) { Logger.log('Kế hoạch dạy học: ' + e.message); return 0; }
  var hn = homNay_(), lopRows = docBang_(TAB.LOP), khoaCan = {}, tenLop = {};
  lopRows.forEach(function (r) { var t = chuanChu_(r[0]); if (t) { khoaCan[cmKhoaLop_(t)] = 1; tenLop[cmKhoaLop_(t)] = t; } });
  var gop = {};
  file.getSheets().forEach(function (sh) {
    var ten = boDau_(sh.getName());
    if (/ban sao/.test(ten) || !/lo trinh/.test(ten)) return;
    var mk = /lop\s*([6-9])\b|\b([6-9])\s*(new|-)/.exec(ten), khoi = mk ? (mk[1] || mk[2]) : '';
    if (!khoi) return;
    var kq = cmDocLoTrinh_(sh.getDataRange().getDisplayValues(), khoi, hn, khoaCan);
    Object.keys(kq).forEach(function (kl) {
      var ds = gop[kl] = gop[kl] || [];
      kq[kl].forEach(function (x) { if (!ds.some(function (y) { return y.ten === x.ten; })) ds.push(x); });
    });
  });
  var ban = cmDocHet_(), so = 0;
  Object.keys(gop).forEach(function (kl) {
    var b = ban[kl], st = b ? b.st : { mo: [], goiY: [], goiYLuc: '' };
    var moi = JSON.stringify(gop[kl].map(function (x) { return x.ten; }).sort());
    if (moi === JSON.stringify(st.goiY.map(function (x) { return x.ten; }).sort())) return;
    st.goiY = gop[kl]; st.goiYLuc = gioNay_();
    cmGhi_(b ? b.lop : tenLop[kl], st, 'Kế hoạch dạy học', b && b.dong);
    if (!b) ban = cmDocHet_();
    so++;
  });
  return so;
}

if (typeof module !== 'undefined') module.exports = Object.assign(module.exports || {}, { cmChuongTuBai_: cmChuongTuBai_, cmDocLoTrinh_: cmDocLoTrinh_ });

/** Học sinh: bài mới học gần nhất mỗi môn (theo Kế hoạch dạy học) → khoá chọn sẵn trong bộ chọn bài: '@bai:<chương>|<bài>' hoặc tên chương. */
function modDuLieuChuongMo_(hs, d) {
  var ban = cmDocHet_(), moi = [], dsCh = (d && d.chuong) || [];
  (hs.lops || [hs.lop]).forEach(function (l) {
    var b = ban[cmKhoaLop_(l)], gy = b ? b.st.goiY || [] : [];
    cmMonLop_(l).forEach(function (m) {
      var cuaMon = gy.filter(function (x) { return x.mon === m; });
      if (!cuaMon.length) return;
      var dang = cuaMon.filter(function (x) { return x.baiSgk && x.baiSgk.length; })[0] ||
        cuaMon.slice().sort(function (a, b2) { return String(b2.ngay || '') < String(a.ngay || '') ? -1 : 1; })[0];
      var c = dsCh.filter(function (cc) { return (cc.mon || 'Vật lý') === m && cmKhopCh_(cc.ten, dang.ten); })[0];
      if (!c) return;
      var tenBai = dang.baiSgk && dang.baiSgk.length ? dang.baiSgk[dang.baiSgk.length - 1] : '';
      var bb = tenBai ? (c.bai || []).filter(function (x) { return cmKhopBai_(x.ten, tenBai); })[0] : null;
      var k = bb ? '@bai:' + c.ten + '|' + bb.ten : c.ten;
      if (moi.indexOf(k) < 0) moi.push(k);
    });
  });
  return { moi: moi };
}

/** gvLopThieuChuong(token) → { lop: tên lớp đang mượn ('' nếu không có lớp nào để mượn) } cho các lớp của thầy cô chưa có tiến trình học. */
function gvLopThieuChuong(token) {
  var a = gvAuth_(token), ban = cmDocHet_(), out = {};
  var ds = (a.lop || []).filter(function (l) { return l && l !== '*'; });
  ds.forEach(function (l) { if (!cmMoCua_(ban[cmKhoaLop_(l)]).length) { var g = cmLopGan_(l, ban); out[l] = g ? g.lop : ''; } });
  return out;
}

/* ===== ModNhacViec.gs ===== */
/* ================= Nhắc giáo viên nhập điểm sau mỗi buổi =================
 * Lịch học lấy từ bảng phân công (CauHinh PHAN_CONG_GV, tab DanhSachLop: Thứ, Tên Lớp, Ca Học, Giáo viên).
 * Sau giờ kết thúc ca (CauHinh NHAC_CA_SANG / NHAC_CA_CHIEU / NHAC_CA_TOI) app nhắc:
 *  - zoom : lớp ONL chưa có điểm chat Zoom cho buổi đó
 *  - btvn : Sheet lớp chưa có điểm BTVN của buổi đó (GV bấm "Buổi đó không có BTVN" để tắt nhắc)
 * Kiểm tra: lớp nào trong tháng chưa có điểm KT 15p/50p trên Sheet lớp → hiện cố định đầu trang Lớp.
 * gvNhacViec(token) → { kt: [lop], viec: [{ khoa, lop, loai, ngay, thu, ca, buoi }], vo: [như viec, loai 'vo': Sheet lớp chưa có vở ghi của buổi, thêm sheet = link Sheet lớp] }
 *   (vo để riêng, không trộn vào viec: giao diện cũ coi mọi việc khác zoom là BTVN)
 * gvNhacBo(token, khoa, ghiChu) → { ok }  (tắt 1 lời nhắc, lưu tab NhacViec)
 */
var NV_SO_NGAY = 14;
var NV_THU = { 'CN': 0, 'CHU NHAT': 0, 'THU 2': 1, 'THU 3': 2, 'THU 4': 3, 'THU 5': 4, 'THU 6': 5, 'THU 7': 6, 'T2': 1, 'T3': 2, 'T4': 3, 'T5': 4, 'T6': 5, 'T7': 6 };

/** Đọc lịch học từ bảng phân công. Hàm thuần → [{ lop, thu (0=CN), ca: 'sang'|'chieu'|'toi', gv }] */
function nvDocLich_(values, dsLop) {
  var h = (values[0] || []).map(boDau_), cot = function (re) { for (var i = 0; i < h.length; i++) if (re.test(h[i])) return i; return -1; };
  var cThu = cot(/^thu$/), cLop = cot(/^ten lop/), cCa = cot(/^ca/), cGv = cot(/^giao vien/);
  if (cThu < 0 || cLop < 0) return [];
  var ra = [];
  values.slice(1).forEach(function (r) {
    var lop = pcChuanLop_(String(r[cLop] || ''), dsLop);
    var thu = NV_THU[boDau_(String(r[cThu] || '')).toUpperCase().replace(/\s+/g, ' ').trim()];
    if (!lop || thu == null) return;
    var c = boDau_(String(cCa >= 0 ? r[cCa] : '')), ca = /sang/.test(c) ? 'sang' : /chieu/.test(c) ? 'chieu' : 'toi';
    ra.push({ lop: lop, thu: thu, ca: ca, gv: cGv >= 0 ? pcTenGon_(r[cGv]) : '' });
  });
  return ra;
}

function nvGioXong_(cfg, ca) {
  var k = { sang: ['NHAC_CA_SANG', '11:30'], chieu: ['NHAC_CA_CHIEU', '17:30'], toi: ['NHAC_CA_TOI', '21:30'] }[ca] || ['', '21:30'];
  var v = String(cfg[k[0]] || '').trim();
  return /^\d{1,2}:\d{2}$/.test(v) ? ('0' + v).slice(-5) : k[1];
}

function nvNgayCong_(ngay, n) {
  var d = new Date(Date.UTC(Number(ngay.slice(0, 4)), Number(ngay.slice(5, 7)) - 1, Number(ngay.slice(8, 10)) + n));
  return d.toISOString().slice(0, 10);
}
function nvThuCua_(ngay) { return new Date(Date.UTC(Number(ngay.slice(0, 4)), Number(ngay.slice(5, 7)) - 1, Number(ngay.slice(8, 10)))).getUTCDay(); }

/** Các buổi đã học xong trong NV_SO_NGAY ngày gần nhất. Hàm thuần. homNay 'yyyy-MM-dd', gio 'HH:mm'. */
function nvBuoiDaQua_(lich, homNay, gio, cfg, soNgay) {
  var ra = [];
  for (var i = 0; i < (soNgay || NV_SO_NGAY); i++) {
    var ngay = nvNgayCong_(homNay, -i), thu = nvThuCua_(ngay);
    lich.forEach(function (l) {
      if (l.thu !== thu) return;
      if (i === 0 && gio < nvGioXong_(cfg, l.ca)) return;
      ra.push({ lop: l.lop, ngay: ngay, thu: thu, ca: l.ca });
    });
  }
  return ra;
}

/** Buổi thứ mấy trong tháng: theo ngày ghi ở cột điểm danh nếu khớp, không thì đếm theo lịch. Hàm thuần. */
function nvSoBuoi_(b, lich, ddNgay) {
  var ng = Number(b.ngay.slice(8, 10)), dm = ng + '/' + Number(b.ngay.slice(5, 7));
  for (var n in ddNgay) if (ddNgay[n] === dm || ddNgay[n] === String(ng)) return Number(n);
  var dem = 0, dau = b.ngay.slice(0, 8) + '01', thu = lich.filter(function (l) { return l.lop === b.lop; }).map(function (l) { return l.thu; });
  for (var d = dau; d <= b.ngay; d = nvNgayCong_(d, 1)) if (thu.indexOf(nvThuCua_(d)) >= 0) dem++;
  return dem || 1;
}

function nvChuanNgay_(s) {
  var t = String(s || '').trim(), m = /^(\d{1,2})\s*[\/\-.]\s*(\d{1,2})/.exec(t);
  if (m) return Number(m[1]) + '/' + Number(m[2]);
  return /^\d{1,2}$/.test(t) ? String(Number(t)) : '';
}

/** Tình trạng dữ liệu tháng từ HocTap: { lop: { btvn: {n: true}, vo: {n: số em đã điền}, coMat: {n: số em có mặt}, dd: {n: 'd/m'}, ddRieng: {n: 'd/m'}, kt: bool } }
    ddRieng chỉ lấy ngày cột điểm danh (ngày ghi trên cột vở nhiều lớp bị lệch). */
function nvDuLieuThang_(thang) {
  var ra = {};
  docBang_(TAB.HOCTAP).forEach(function (r) {
    if (String(r[2]) !== thang) return;
    var lop = String(r[1]), o = ra[lop] = ra[lop] || { btvn: {}, vo: {}, coMat: {}, dd: {}, ddRieng: {}, kt: false }, ct;
    try { ct = JSON.parse(r[5] || '{}'); } catch (e) { return; }
    (ct.btvn || []).forEach(function (b) { if (String(b.ptRaw || '').trim() || String(b.nx || '').trim()) o.btvn[b.n] = true; });
    (ct.vo || []).forEach(function (d) { if (String(d.v || '').trim()) o.vo[d.n] = (o.vo[d.n] || 0) + 1; });
    (ct.dd || []).forEach(function (d) { var x = nvChuanNgay_(d.ngay); if (x && !o.ddRieng[d.n]) o.ddRieng[d.n] = x; if (/^xm?$/i.test(String(d.v || '').trim())) o.coMat[d.n] = (o.coMat[d.n] || 0) + 1; });
    (ct.dd || []).concat(ct.vo || []).forEach(function (d) { var x = nvChuanNgay_(d.ngay); if (x && !o.dd[d.n]) o.dd[d.n] = x; });
    ['kt15', 'kt50'].forEach(function (k) { (ct[k] || []).forEach(function (x) { if (typeof x.d === 'number' || typeof x.lai === 'number') o.kt = true; }); });
  });
  return ra;
}

function nvLichGv_(a) {
  var cfg = docCauHinh_(), id = layIdFile_(String(cfg.PHAN_CONG_GV || ''));
  if (!id) return { cfg: cfg, lich: [] };
  var ss = SpreadsheetApp.openById(id), sh = ss.getSheetByName('DanhSachLop') || ss.getSheets()[0];
  var dsLop = docBang_(TAB.LOP).filter(function (r) { return r[0]; }).map(function (r) { return chuanChu_(r[0]); });
  var lich = nvDocLich_(sh.getDataRange().getDisplayValues(), dsLop).filter(function (l) {
    return a.lop.some(function (x) { return ddLopBang_(x, l.lop); });
  });
  if (a.tatCa) {   /* tài khoản tất cả lớp: chỉ nhắc lớp mình đứng lớp (nếu bảng có tên) */
    var cua = lich.filter(function (l) { return boDau_(l.gv) === boDau_(a.ten); });
    if (cua.length) lich = cua;
  }
  return { cfg: cfg, lich: lich };
}

/** Gán mỗi lần nhập chat Zoom cho 1 buổi: lần nhập (theo thời gian) nhận buổi gần nhất ĐÃ diễn ra trước đó (trong 14 ngày) mà chưa có chat.
    Nhập bù 2 buổi cùng ngày → buổi mới nhất trước, rồi buổi trước nữa. Hàm thuần.
    buoi: [{lop, ngay}]; nhap: [{lop, ngay}] (ZoomDaNhap); diem: dòng điểm zoom {lop, thoiGian} (dùng khi lớp chưa có ZoomDaNhap).
    → { 'lop|ngay': true } */
function nvGanZoom_(buoi, nhap, diem) {
  var out = {}, theoLop = {};
  buoi.forEach(function (b) { (theoLop[b.lop] = theoLop[b.lop] || []).push(b.ngay); });
  Object.keys(theoLop).forEach(function (lop) {
    var ds = theoLop[lop].filter(function (v, i, a) { return a.indexOf(v) === i; }).sort();
    var cuaLop = nhap.filter(function (z) { return ddLopBang_(z.lop, lop); });
    /* lần nhập đã ghi rõ ngày buổi (v1.x): gán đúng buổi đó */
    cuaLop.forEach(function (z) { if (z.ngayBuoi) out[lop + '|' + z.ngayBuoi] = true; });
    var su = cuaLop.filter(function (z) { return !z.ngayBuoi; }).map(function (z) { return z.ngay; });
    if (cuaLop.length) { ganTham(su); return; }
    ganTham((diem || []).filter(function (z) { return ddLopBang_(z.lop, lop); }).map(function (z) { return String(z.thoiGian).slice(0, 10); })
      .filter(function (v, i, a) { return a.indexOf(v) === i; }));
    function ganTham(su) {
      su.sort().forEach(function (ng) {
        for (var i = ds.length - 1; i >= 0; i--) {
          var k = lop + '|' + ds[i];
          if (ds[i] <= ng && ng < nvNgayCong_(ds[i], 14) && !out[k]) { out[k] = true; break; }
        }
      });
    }
  });
  return out;
}

/** Lớp không lấy vở ghi / BTVN (CauHinh LOP_BO_BTVN_VO, khớp đuôi tên lớp). Hàm thuần. */
function nvBoVo_(lop, cfg) {
  var gon = function (s) { return boDau_(s).replace(/\s+/g, ''); }, k = gon(lop);
  return String(cfg.LOP_BO_BTVN_VO || '').split(',').map(gon).filter(String).some(function (d) { return k.slice(-d.length) === d; });
}

function gvNhacViec(token) { return nvNhacCuaGv_(gvAuth_(token)); }

/** Nhắc việc của 1 giáo viên a = {ten, lop, tatCa} (dùng cho tab Lớp và thông báo tối). */
function nvNhacCuaGv_(a) {
  var L = nvLichGv_(a), homNay = homNay_(), gio = Utilities.formatDate(new Date(), 'Asia/Ho_Chi_Minh', 'HH:mm');
  var thang = homNay.slice(0, 7), dl = nvDuLieuThang_(thang), dlTruoc = null;
  var daTat = {};
  if (SpreadsheetApp.getActive().getSheetByName('NhacViec')) ddDoc_('NhacViec').forEach(function (r) { if (r[0]) daTat[String(r[0])] = true; });
  var zoom = ddDongDiem_().filter(function (d) { return d.nguon === 'zoom'; });
  var nhapZoom = SpreadsheetApp.getActive().getSheetByName('ZoomDaNhap') ? ddDoc_('ZoomDaNhap').filter(function (r) { return r[0] && r[1]; }).map(function (r) { return { lop: String(r[1]), ngay: String(r[2]).slice(0, 10), ngayBuoi: /^\d{4}-\d{2}-\d{2}$/.test(String(r[4] || '')) ? String(r[4]) : '' }; }) : [];
  var buoiAll = nvBuoiDaQua_(L.lich, homNay, gio, L.cfg);
  var coZoom = nvGanZoom_(buoiAll, nhapZoom, zoom);
  var viec = [], vo = [];
  var tu = thang + '-01', tuCh = String(L.cfg.NHAC_TU_NGAY || '').trim();   /* chỉ nhắc các buổi trong tháng này (và từ ngày cấu hình, nếu có) */
  if (/^\d{4}-\d{2}-\d{2}$/.test(tuCh) && tuCh > tu) tu = tuCh;
  buoiAll.filter(function (b) { return b.ngay >= tu; }).forEach(function (b) {
    var th = b.ngay.slice(0, 7), d = th === thang ? dl : (dlTruoc = dlTruoc || nvDuLieuThang_(th));
    var o = d[b.lop] || { btvn: {}, vo: {}, dd: {}, ddRieng: {}, kt: false }, n = nvSoBuoi_(b, L.lich, o.dd);
    var them = function (loai) {
      var khoa = b.lop + '|' + loai + '|' + b.ngay;
      if (!daTat[khoa]) viec.push({ khoa: khoa, lop: b.lop, loai: loai, ngay: b.ngay, thu: b.thu, ca: b.ca, buoi: n });
    };
    if (/onl/i.test(b.lop)) {
      if (!coZoom[b.lop + '|' + b.ngay]) them('zoom');
    }
    if (!o.btvn[n]) them('btvn');
  });
  /* vở ghi là EXP của học sinh nên phải bù đủ: nhắc mọi buổi từ đầu tháng TRƯỚC tới nay (không chỉ 14 ngày), kể cả buổi mới điền chưa tới nửa số em có mặt */
  var tuVo = nvNgayCong_(thang + '-01', -1).slice(0, 7), mocVo = thangTuCauHinh_(L.cfg.DONG_BO_TU_THANG);
  tuVo = (mocVo && mocVo > tuVo ? mocVo : tuVo) + '-01';
  if (/^\d{4}-\d{2}-\d{2}$/.test(tuCh) && tuCh > tuVo) tuVo = tuCh;
  nvBuoiDaQua_(L.lich, homNay, gio, L.cfg, 62).forEach(function (b) {
    var kVo = b.lop + '|vo|' + b.ngay;
    if (b.ngay < tuVo || daTat[kVo] || nvBoVo_(b.lop, L.cfg)) return;
    var d = b.ngay.slice(0, 7) === thang ? dl : (dlTruoc = dlTruoc || nvDuLieuThang_(b.ngay.slice(0, 7)));
    var o = d[b.lop] || { vo: {}, coMat: {}, ddRieng: {} }, n = nvSoBuoi_(b, L.lich, o.ddRieng), co = o.vo[n] || 0, mat = o.coMat[n] || 0;
    if (co && co * 2 >= mat) return;
    vo.push({ khoa: kVo, lop: b.lop, loai: 'vo', ngay: b.ngay, thu: b.thu, ca: b.ca, buoi: n, co: co, mat: mat });
  });
  if (vo.length) {   /* link Sheet học tập của lớp cho nút "Mở Sheet vở ghi" */
    var sheetLop = docBang_(TAB.LOP).filter(function (r) { return r[0] && r[1]; });
    vo.forEach(function (v) {
      var s = sheetLop.filter(function (r) { return ddLopBang_(r[0], v.lop); })[0], id = s ? layIdFile_(s[1]) : '';
      v.sheet = id ? 'https://docs.google.com/spreadsheets/d/' + id + '/edit' : '';
    });
  }
  viec.sort(function (x, y) { return x.ngay < y.ngay ? 1 : x.ngay > y.ngay ? -1 : 0; });
  var lopCo = {};
  L.lich.forEach(function (l) { lopCo[l.lop] = true; });
  var kt = Object.keys(lopCo).filter(function (lop) { return !(dl[lop] && dl[lop].kt); });
  return { kt: kt, viec: viec, vo: vo, thang: thang, coLich: L.lich.length > 0, linkSo: String(L.cfg.LINK_SO_THEO_DOI || 'https://jobs.vatlysieunham.edu.vn/#so-web') };
}

function gvNhacBo(token, khoa, ghiChu) {
  var a = gvAuth_(token);
  khoa = String(khoa || '');
  var p = khoa.split('|');
  if (p.length !== 3 || !/^\d{4}-\d{2}-\d{2}$/.test(p[2]) || ['zoom', 'btvn', 'vo'].indexOf(p[1]) < 0) throw new Error('Lời nhắc không hợp lệ.');
  ddLopCuaGv_(a, p[0]);
  ddDamBaoTab_(['NhacViec']);
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    if (ddDoc_('NhacViec').some(function (r) { return String(r[0]) === khoa; })) return { ok: true };
    var sh = SpreadsheetApp.getActive().getSheetByName('NhacViec');
    sh.appendRow([khoa, p[0], p[1], p[2], String(ghiChu || '').slice(0, 200), a.ten, gioNay_()]);
    return { ok: true };
  } finally { lock.releaseLock(); }
}

/** Các buổi đã học của 1 lớp trong soNgay ngày gần nhất (mới nhất trước), kèm đã có chat Zoom chưa. Dùng cho ô "Chat của buổi". */
function nvBuoiCuaLop_(a, lop, soNgay) {
  var L;
  try { L = nvLichGv_(a); } catch (e) { return []; }
  var lich = L.lich.filter(function (l) { return ddLopBang_(l.lop, lop); });
  if (!lich.length) return [];
  var homNay = homNay_(), gio = Utilities.formatDate(new Date(), 'Asia/Ho_Chi_Minh', 'HH:mm');
  var buoi = nvBuoiDaQua_(lich, homNay, gio, L.cfg, soNgay || 35);
  var nhap = SpreadsheetApp.getActive().getSheetByName('ZoomDaNhap') ? ddDoc_('ZoomDaNhap').filter(function (r) { return r[0] && ddLopBang_(r[1], lop); }).map(function (r) { return { lop: String(r[1]), ngay: String(r[2]).slice(0, 10), ngayBuoi: /^\d{4}-\d{2}-\d{2}$/.test(String(r[4] || '')) ? String(r[4]) : '' }; }) : [];
  var co = nvGanZoom_(buoi, nhap, ddDongDiem_().filter(function (d) { return d.nguon === 'zoom' && ddLopBang_(d.lop, lop); }));
  return buoi.map(function (b) { return { ngay: b.ngay, thu: b.thu, buoi: nvSoBuoi_(b, lich, {}), coZoom: !!co[b.lop + '|' + b.ngay] }; });
}

/** Chọn sẵn buổi cho file chat: ngày lời nhắc → ngày lưu file (buổi gần nhất ≤ ngày đó, cách ≤ 6 ngày) → buổi gần nhất chưa có chat → buổi gần nhất. Hàm thuần.
    buoi: mới nhất trước. → { ngay, theo } */
function nvChonBuoiZoom_(buoi, ngayNhac, ngayFile) {
  var hop = function (s) { return /^\d{4}-\d{2}-\d{2}$/.test(String(s || '')); };
  if (hop(ngayNhac) && buoi.some(function (b) { return b.ngay === ngayNhac; })) return { ngay: ngayNhac, theo: 'nhac' };
  if (hop(ngayFile)) {
    var f = buoi.filter(function (b) { return b.ngay <= ngayFile && ngayFile < nvNgayCong_(b.ngay, 7); })[0];
    if (f) return { ngay: f.ngay, theo: 'file' };
  }
  var chua = buoi.filter(function (b) { return !b.coZoom; })[0];
  if (chua) return { ngay: chua.ngay, theo: 'chua' };
  return buoi.length ? { ngay: buoi[0].ngay, theo: 'moi' } : { ngay: hop(ngayFile) ? ngayFile : '', theo: hop(ngayFile) ? 'file' : '' };
}

/* ===== ModAvatar.gs ===== */
/**
 * Avatar & Vàng – phần dùng dữ liệu app (kiểm vé, linh vật, đếm vàng kiếm được).
 * Ví, đồ đã mua, bộ đang mặc nằm ở bảng riêng avatar_hs (supabase/functions/api/avatar.mjs): mỗi em 1 dòng, không đè nhau.
 * Vàng còn = AV_TANG (tặng 1 lần) + vàng kiếm được (tính lại từ LuotLuyen, không lưu riêng nên không cộng đôi) − vàng đã tiêu.
 * Vàng tách hẳn EXP. Hàm kết thúc bằng "_" nên trình duyệt không gọi thẳng được.
 */
var AV_TU = '2027-01-01';      /* tính vàng từ ngày ra mắt; tài khoản thử TNxxx tính mọi lượt */
var AV_TANG = 200, AV_MOI_CAU = 1, AV_TRAN_NGAY = 50, AV_LUOT_GIAY = 2;

/** Vàng kiếm được từ các lượt luyện / trò chơi. Hàm thuần. rows: dòng LuotLuyen. → { tong, hom } */
function avKiem_(rows, ma, homNay, tu, them) {
  var ngay = {};
  Object.keys(them || {}).forEach(function (d) { ngay[d] = them[d]; });   /* vàng từ game một người, chung trần mỗi ngày */
  rows.forEach(function (r) {
    if (String(r[1]) !== ma) return;
    var d = String(r[2]).slice(0, 10), so = Number(r[4]) || 0, giay = Number(r[6]) || 0, dung = 0;
    if (d < tu || !so || giay / so < AV_LUOT_GIAY) return;   /* lướt quá nhanh cả đề: không ra vàng */
    try { JSON.parse(r[8] || '[]').forEach(function (c) { if (Number(c[2]) >= 1) dung++; }); } catch (e) { dung = Math.floor(Number(r[5]) || 0); }
    ngay[d] = (ngay[d] || 0) + dung * AV_MOI_CAU;
  });
  var tong = 0;
  Object.keys(ngay).forEach(function (d) { tong += Math.min(AV_TRAN_NGAY, ngay[d]); });
  return { tong: tong, hom: Math.min(AV_TRAN_NGAY, ngay[homNay] || 0) };
}

function avHs_(token, them) {
  var hs = auth_(token), hn = homNay_(), k = avKiem_(docBang_(TAB.LUOT), hs.ma, hn, /^TN\d/.test(hs.ma) ? '' : AV_TU, them);
  return { ma: hs.ma, homNay: hn, kiem: k.tong, hom: k.hom, tang: AV_TANG + (typeof gyThuong_ === 'function' ? gyThuong_(hs.ma) : 0) + (typeof ltVang_ === 'function' ? ltVang_(hs.ma) : 0), tran: AV_TRAN_NGAY };
}
function avMa_(token) { return auth_(token).ma; }
/** Ai được xem bộ đồ của các bạn: học sinh hoặc giáo viên đã đăng nhập (chỉ xem). */
function avXem_(token) { return String(token || '').indexOf('GV:') === 0 ? 'GV:' + gvAuth_(token).ten : auth_(token).ma; }

if (typeof module !== 'undefined') module.exports = Object.assign(module.exports || {}, { avKiem_: avKiem_ });

/* ===== ModCapNhat.gs ===== */
/* ================= Thông báo cập nhật / sự kiện mới =================
   Thầy cô soạn tin (Công cụ khác → 📣 Thông báo cập nhật), gửi ngay hoặc hẹn giờ, cho cả trung tâm hoặc từng lớp.
   - Lưu ở thuộc tính CN_TIN = [{ id, tieuDe, noiDung, lops: [] (rỗng = tất cả), gui: 'yyyy-MM-dd HH:mm', daGui, so, gv, tao }].
   - Tới giờ: mỗi em nhận tin vào hộp 🔔 (loai 'capnhat') + thông báo đẩy nếu đã bật. Chạy khi có người mở app (modDuLieuCapNhat_)
     và mỗi giờ (capNhatMoiGio_), nên hẹn giờ lệch tối đa vài phút.
   - Em mở app thấy bảng "Có gì mới" với các tin capnhat chưa đọc (modCnDaXem khi bấm Đã xem).
   - Linh vật đặc quyền (DQ_DS): tới ngày trao, các em đã đạt tự nhận tin "… đã mở cho em!" (loai 'dq', không hiện bảng vì app đã có hộp chúc mừng). */

var CN_KEY = 'CN_TIN';

/** Tin TỰ ĐỘNG khi up phiên bản: Claude thêm 1 dòng vào đây lúc cô nhắn "up" (xem Project doc claude/app/dung-va-up.md).
    Tới giờ `gui` thì gửi cho tất cả học sinh, mỗi id một lần (thuộc tính CN_TD_<id>), rồi hiện trong danh sách ở màn giáo viên.
    { id: '1.20.0', tieuDe: '…', noiDung: '…', gui: 'yyyy-MM-dd HH:mm' } */
var CN_TU_DONG = [
  { id: '1.20.0', tieuDe: '✨ Nước rút cuối năm: cơ hội mở khoá Chú Thuật Sư!', noiDung: 'Tới hết 31/12, em nào bắt đầu luyện đề từ 14/12 được tối đa 60 EXP/ngày. Vào tab Luyện đề để bứt tốc nhé!', gui: '2026-12-28 17:15' }
  , { id: '1.21.0', tieuDe: '✨ Mới: tải đề cô giao về in ra giấy!', noiDung: 'Vào tab Luyện đề, đề nào cô cho phép sẽ có nút ⬇ Tải đề. Làm xong em nhớ vào app nhập đáp án để được chấm điểm nhé!', gui: '2026-12-30 12:10' }
  , { id: '1.22.0', tieuDe: '✨ Mới: xem lại câu em đã khiếu nại!', noiDung: 'Khi cô trả lời khiếu nại, vào tab Tôi, bấm 👀 Xem lại câu hỏi để xem cả câu, đáp án đúng và lời giải nhé!', gui: '2026-12-31 19:40' }
  , { id: '1.23.0', tieuDe: '✨ Sự kiện mới: trang bị quần áo cho linh vật!', noiDung: 'Vào tab Tôi → 🎨 Chỉnh sửa giao diện, dùng vàng luyện đề để mua mũ, kính, cánh… Lên cấp còn có quà, và chơi thử Biệt đội Mèo nhé!', gui: '2027-01-01 07:00' }
  , { id: '1.27.0', tieuDe: '✨ Thử thách mới: Leo tháp kiến thức!', noiDung: 'Vào tab Luyện đề, bấm 🗼 Leo tháp kiến thức. Cả trung tâm chung một bộ câu mỗi tuần, xem ai leo cao nhất nhé!', gui: '2027-01-02 07:00' }
  , { id: '1.29.0', tieuDe: '✨ Mới: gửi góp ý cho cô!', noiDung: 'Vào tab Tôi → 📮 Góp ý cho cô để báo lỗi, gợi ý trò mới hay khen app. Ý hay có thể được thưởng vàng đó em!', gui: '2027-01-02 07:00' }
  , { id: '1.30.0', tieuDe: '✨ Mới: trò chuyện nhóm lớp, Thủ thành và đua xe!', noiDung: 'Vào tab Lớp để trò chuyện cùng cả lớp, vào tab Luyện đề để chơi Thủ thành. Đua xe, Rương vàng mở khi thầy cô tạo phòng nhé!', gui: '2027-01-02 16:10' }
];

function cnDoc_() { try { return JSON.parse(PropertiesService.getScriptProperties().getProperty(CN_KEY) || '[]') || []; } catch (e) { return []; } }
function cnGhi_(ds) { PropertiesService.getScriptProperties().setProperty(CN_KEY, JSON.stringify(ds.slice(-60))); }
function cnGio_() { return gioNay_().slice(0, 16); }

/** Hàm thuần: mã các em nhận tin (lops rỗng = tất cả). */
function cnNguoiNhan_(hsDs, lops) {
  lops = (lops || []).filter(Boolean);
  return hsDs.filter(function (h) { return !lops.length || lops.some(function (l) { return hsCoLop_(h, l); }); }).map(function (h) { return h.ma; });
}

/** Gửi các tin đã tới giờ; tin linh vật đặc quyền tới ngày trao. Không bao giờ ném lỗi. */
function cnChay_() {
  try {
    var gio = cnGio_(), ds = cnDoc_(), den = ds.filter(function (t) { return !t.daGui && t.gui <= gio; });
    var tdCan = CN_TU_DONG.filter(function (t) { return t.gui <= gio && !PropertiesService.getScriptProperties().getProperty('CN_TD_' + t.id); });
    var dqCan = typeof DQ_DS !== 'undefined' ? DQ_DS.filter(function (q) { return homNay_() >= q.trao && !PropertiesService.getScriptProperties().getProperty('CN_DQ_' + q.id); }) : [];
    if (!den.length && !dqCan.length && !tdCan.length) return 0;
    var lock = LockService.getScriptLock();
    if (!lock.tryLock(3000)) return 0;
    try {
      var p = PropertiesService.getScriptProperties(), so = 0;
      ds = cnDoc_();
      tdCan.forEach(function (t) {
        if (p.getProperty('CN_TD_' + t.id)) return;
        p.setProperty('CN_TD_' + t.id, gioNay_());
        ds.push({ id: 'T' + String(t.id).replace(/\W/g, ''), tieuDe: t.tieuDe, noiDung: t.noiDung || '', lops: [], gui: t.gui, daGui: '', so: 0, gv: 'Tự động (phiên bản ' + t.id + ')', tao: gioNay_() });
      });
      den = ds.filter(function (t) { return !t.daGui && t.gui <= gio; });
      if (den.length || tdCan.length) {
        var hs = hsDangHoc_();
        den.forEach(function (t) {
          var ma = cnNguoiNhan_(hs, t.lops);
          t.daGui = gioNay_().slice(0, 16); t.so = ma.length;
          try { tbThem_(ma, { tieuDe: t.tieuDe, noiDung: t.noiDung, loai: 'capnhat', tag: 'capnhat-' + t.id }); } catch (e) { }
          so += ma.length;
        });
        cnGhi_(ds);
      }
      dqCan.forEach(function (q) {
        if (p.getProperty('CN_DQ_' + q.id)) return;
        p.setProperty('CN_DQ_' + q.id, gioNay_());
        var d = (typeof dqDoc_ === 'function' ? dqDoc_() : {})[q.id] || {};
        Object.keys(d).filter(function (ma) { return !/^TN\d/.test(ma); }).forEach(function (ma) {
          try {
            tbThem_([ma], { tieuDe: (q.ic || '🎉') + ' ' + q.ten + ' đã mở cho em!', noiDung: 'Em đạt ' + (d[ma].exp || q.moc) + ' EXP tháng ' + Number(q.thang.slice(5)) + '. Vào tab Tôi → Đổi linh vật để chọn ' + q.ten + ' nhé!', loai: 'dq', tag: 'dq-' + q.id });
            so++;
          } catch (e) { }
        });
      });
      return so;
    } finally { lock.releaseLock(); }
  } catch (e) { return 0; }
}

/* ---------- Giáo viên ---------- */

function cnKiemLop_(a, lops) {
  lops = (lops || []).map(String).filter(Boolean);
  if (a.tatCa) return lops;
  if (!lops.length) throw new Error('Thầy/cô chỉ gửi được cho lớp mình phụ trách: chọn lớp.');
  return lops.map(function (l) { return ddLopCuaGv_(a, l); });
}

function cnXuat_(t) { return { id: t.id, tieuDe: t.tieuDe, noiDung: t.noiDung, lops: t.lops || [], gui: t.gui, daGui: t.daGui || '', so: t.so || 0, gv: t.gv || '' }; }

/** → { ds: tin mới nhất trước, lops: lớp được chọn, tatCa } */
function gvCnDs(token) {
  var a = gvAuth_(token);
  try { cnChay_(); } catch (e) { }
  var ds = cnDoc_().filter(function (t) { return a.tatCa || (t.lops || []).some(function (l) { return a.lop.indexOf(l) >= 0; }); });
  var lops = a.tatCa ? API.dsLop() : a.lop.slice();
  return { ds: ds.slice().reverse().map(cnXuat_), lops: lops, tatCa: !!a.tatCa, bayGio: cnGio_() };
}

/** tin = { tieuDe, noiDung, lops: [], gui: '' (ngay) | 'yyyy-MM-dd HH:mm' } */
function gvCnThem(token, tin) {
  var a = gvAuth_(token);
  tin = tin || {};
  var tieuDe = String(tin.tieuDe || '').replace(/\s+/g, ' ').trim().slice(0, 80), noiDung = String(tin.noiDung || '').replace(/\s+/g, ' ').trim().slice(0, 220);
  if (!tieuDe) throw new Error('Thiếu tiêu đề.');
  var gui = String(tin.gui || '').replace('T', ' ').slice(0, 16);
  if (gui && !/^\d{4}-\d\d-\d\d \d\d:\d\d$/.test(gui)) throw new Error('Giờ hẹn không đúng.');
  if (!gui || gui < cnGio_()) gui = cnGio_();
  var lops = cnKiemLop_(a, tin.lops);
  var lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    var ds = cnDoc_();
    ds.push({ id: 'C' + Utilities.getUuid().replace(/-/g, '').slice(0, 8), tieuDe: tieuDe, noiDung: noiDung, lops: lops, gui: gui, daGui: '', so: 0, gv: a.ten, tao: gioNay_() });
    cnGhi_(ds);
  } finally { lock.releaseLock(); }
  return gvCnDs(token);
}

/** Huỷ tin chưa gửi (tin đã gửi thì không rút lại được). */
function gvCnHuy(token, id) {
  var a = gvAuth_(token);
  var lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    var ds = cnDoc_(), t = ds.filter(function (x) { return x.id === String(id); })[0];
    if (!t) throw new Error('Không thấy tin này.');
    if (t.daGui) throw new Error('Tin đã gửi, không huỷ được.');
    if (!a.tatCa && t.gv !== a.ten) throw new Error('Chỉ người soạn mới huỷ được.');
    cnGhi_(ds.filter(function (x) { return x !== t; }));
  } finally { lock.releaseLock(); }
  return gvCnDs(token);
}

/* ---------- Học sinh ---------- */

/** d.mod.CapNhat = { moi: [{ id, tieuDe, noiDung, luc }] } – tin cập nhật chưa đọc (hiện bảng "Có gì mới"). */
function modDuLieuCapNhat_(hs) {
  cnChay_();
  if (typeof htLoc_ !== 'function') return { moi: [] };
  var x = htLoc_(modTtDoc_(HT_TAB, HT_HEAD.length), hs.ma, htTuNgay_(), 40);
  return { moi: x.ds.filter(function (r) { return String(r[4]) === 'capnhat' && !r[6]; }).slice(0, 5).reverse()
    .map(function (r) { return { id: String(r[0]), tieuDe: String(r[2]), noiDung: String(r[3]), luc: String(r[5]).slice(0, 16) }; }) };
}

/** Em bấm "Đã xem": đánh dấu đã đọc các tin cập nhật (ids rỗng = tất cả tin cập nhật của em). */
function modCnDaXem(token, ids) {
  var hs = auth_(token);
  var sh = SpreadsheetApp.getActive().getSheetByName(HT_TAB); if (!sh || sh.getLastRow() < 2) return { ok: true };
  var chon = {}; (ids || []).forEach(function (i) { chon[String(i)] = 1; });
  var lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    var gio = gioNay_(), v = sh.getRange(2, 1, sh.getLastRow() - 1, HT_HEAD.length).getValues(), c = HT_HEAD.indexOf('DaDoc') + 1;
    v.forEach(function (r, i) {
      if (String(r[1]) === hs.ma && String(r[4]) === 'capnhat' && !r[6] && (!ids || !ids.length || chon[String(r[0])])) sh.getRange(i + 2, c).setNumberFormat('@').setValue(gio);
    });
    return { ok: true };
  } finally { lock.releaseLock(); }
}

/* ===== ModChat.gs ===== */
/* Trò chuyện nhóm lớp: phần cần dữ liệu app (ai đang hỏi, giờ khoá, trừ / hoàn EXP). Tin nhắn nằm ở bảng chat_tin (api/chat.mjs). */
var CHAT_PHAT_TAB = 'ChatPhat', CHAT_PHAT_HEAD = ['TinId', 'Ma', 'Lop', 'Exp', 'ThoiGian', 'GiaoVien', 'Hoan'], CHAT_TRU_EXP = 100;
if (typeof HEADERS !== 'undefined') HEADERS[CHAT_PHAT_TAB] = CHAT_PHAT_HEAD;

/** Câu báo khoá của học sinh ('' = đang mở): trong giờ học của lớp, và 22h–6h. */
function chatCauKhoa_(trongGio, gio) {
  if (gio >= '22:00' || gio < '06:00') return 'Nhóm lớp nghỉ từ 22 giờ đến 6 giờ sáng. Em ngủ sớm nhé!';
  return trongGio ? 'Đang trong giờ học của lớp nên nhóm chat tạm khoá. Em tập trung học nhé!' : '';
}

function chatAi_(token) {
  if (String(token || '').indexOf('GV:') === 0) {
    var a = gvAuth_(token);
    return { gv: true, ma: 'GV:' + a.ten, ten: a.ten, lops: a.lop, khoa: '' };
  }
  var hs = auth_(token), lops = hs.lops && hs.lops.length ? hs.lops : [hs.lop];
  return { gv: false, ma: hs.ma, ten: hs.hoTen, lops: lops, khoa: chatCauKhoa_(!!gameKhoaNay_(lops).cau, gioNay_().slice(11, 16)) };
}

function chatPhatDoc_() {
  var sh = SpreadsheetApp.getActive().getSheetByName(CHAT_PHAT_TAB);
  if (!sh || sh.getLastRow() < 2) return [];
  return sh.getRange(2, 1, sh.getLastRow() - 1, CHAT_PHAT_HEAD.length).getValues();
}

/** Trừ (hoan = false) hoặc hoàn (hoan = true) EXP cho 1 tin. Không để tổng EXP âm. → số EXP đã đổi. */
function chatPhat_(token, ma, lop, tinId, hoan) {
  var a = gvAuth_(token), ss = SpreadsheetApp.getActive(), sh = ss.getSheetByName(CHAT_PHAT_TAB);
  if (!sh) { sh = ss.insertSheet(CHAT_PHAT_TAB); sh.appendRow(CHAT_PHAT_HEAD); }
  var lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    var ds = chatPhatDoc_(), i = -1;
    ds.forEach(function (r, k) { if (String(r[0]) === String(tinId) && !String(r[6])) i = k; });
    var so;
    if (hoan) {
      if (i < 0) return 0;
      so = Number(ds[i][3]) || 0;
      sh.getRange(i + 2, 7).setValue('1');
      thdCongExp_(ma, so);
    } else {
      if (i >= 0) return Number(ds[i][3]) || 0;
      so = Math.max(0, Math.min(CHAT_TRU_EXP, Number((expCuaHs_(ma) || {}).tong) || 0));
      sh.appendRow([String(tinId), ma, lop, so, gioNay_(), a.ten, '']);
      thdCongExp_(ma, -so);
      try { tbThem_([ma], { tieuDe: '⚠️ Tin nhắn chưa phù hợp', noiDung: 'Em bị trừ ' + so + ' EXP vì tin nhắn trong nhóm lớp ' + lop + '. Mình nói chuyện lịch sự nhé!', loai: 'chat', tag: 'chat' }); } catch (e) { }
    }
    PropertiesService.getScriptProperties().setProperty('DATA_VER', String(Date.now()));
    return so;
  } finally { lock.releaseLock(); }
}

/** Cho đồng bộ tính lại bảng EXP: → { ma: { exp: số âm, thang: số âm } } */
function chatPhatTatCa_(homNay) {
  var out = {}, th = String(homNay).slice(0, 7);
  chatPhatDoc_().forEach(function (r) {
    if (!r[1] || String(r[6])) return;
    var x = out[r[1]] = out[r[1]] || { exp: 0, thang: 0 }, v = Number(r[3]) || 0, t = r[4] instanceof Date ? Utilities.formatDate(r[4], 'Asia/Ho_Chi_Minh', 'yyyy-MM') : String(r[4]).slice(0, 7);
    x.exp -= v; if (t === th) x.thang -= v;
  });
  return out;
}

/* ===== ModDacQuyen.gs ===== */
/* ================= Linh vật đặc quyền (phần thưởng theo tháng) =================
   DQ_DS: mỗi đợt thưởng = 1 linh vật đang ẨN (LV_MOI an:true) mở riêng cho em đạt `moc` EXP trong tháng `thang`.
   - Tự chạy: mỗi lần đồng bộ (Code.gs, sau khi tính bảng Exp) ghi lại em có EXP tháng (cột thangNay) ≥ moc
     vào thuộc tính LV_DQ = { id: { MaHS: { exp, luc } } }. Đã đạt là giữ, EXP cao hơn thì cập nhật.
   - Từ ngày `trao` (giờ VN): em đã đạt được chọn linh vật đó (lvHopLe_ ở ModLinhVat.gs vẫn coi là ẩn với em khác).
   - Không tính tài khoản TNxxx. */
var DQ_DS = [
  { id: 'cts', lv: 'mmxoh594p', ten: 'Chú Thuật Sư', ic: '👹', thang: '2026-12', moc: 700, trao: '2027-01-01' }
];

function dqDoc_() { try { return JSON.parse(PropertiesService.getScriptProperties().getProperty('LV_DQ') || '{}') || {}; } catch (e) { return {}; } }
function dqGhi_(o) { PropertiesService.getScriptProperties().setProperty('LV_DQ', JSON.stringify(o)); }
function dqLuc_() { return Utilities.formatDate(new Date(), 'Asia/Ho_Chi_Minh', 'yyyy-MM-dd HH:mm'); }

/** Gọi sau khi tính bảng Exp. expRows: [ma, hoTen, lop, hocTap, luyen, tong, cap, thangNay, …]. */
function dqCapNhat_(expRows, homNay) {
  var thang = String(homNay).slice(0, 7), dq = null, doi = false;
  DQ_DS.forEach(function (q) {
    if (q.thang !== thang) return;
    dq = dq || dqDoc_();
    var ds = dq[q.id] = dq[q.id] || {};
    (expRows || []).forEach(function (r) {
      var ma = String(r[0] || ''), e = Math.round(Number(r[7]) || 0);
      if (!ma || /^TN\d/.test(ma) || e < q.moc) return;
      if (!ds[ma]) { ds[ma] = { exp: e, luc: dqLuc_() }; doi = true; }
      else if (e > ds[ma].exp) { ds[ma].exp = e; doi = true; }
    });
  });
  if (doi) dqGhi_(dq);
}

/** Em đã đạt đợt q chưa, đã tới ngày trao chưa. */
function dqCua_(ma, homNay) {
  var dq = dqDoc_(); homNay = homNay || homNay_();
  return DQ_DS.map(function (q) {
    var x = (dq[q.id] || {})[ma] || null;
    return { id: q.id, lv: q.lv, ten: q.ten, ic: q.ic, thang: q.thang, moc: q.moc, trao: q.trao, dat: !!x, exp: x ? x.exp : 0, mo: !!x && homNay >= q.trao };
  });
}
function dqDuocDung_(ma, lv) {
  return dqCua_(ma).some(function (q) { return q.lv === lv && q.mo; });
}

/** Gắn vào layDuLieu: d.mod.DacQuyen = { ds: [đợt…], lv: [linh vật đã mở cho em: { id, n, ic, st }] }. */
function modDuLieuDacQuyen_(hs, d) {
  var ds = dqCua_(hs.ma), mo = ds.filter(function (q) { return q.mo; }).map(function (q) { return q.lv; });
  var lv = mo.length ? lvMoiDoc_().filter(function (x) { return mo.indexOf(x.id) >= 0; }).map(function (x) { return { id: x.id, n: x.n, ic: x.ic, st: x.st }; }) : [];
  return { ds: ds, lv: lv };
}

/** Trang quản trị: danh sách tự cập nhật – em đã đạt + em gần đạt (≥ 60% mốc) trong tháng đang chạy. */
function qtDacQuyen_() {
  var dq = dqDoc_(), homNay = homNay_(), thang = homNay.slice(0, 7), hs = {};
  docBang_(TAB.HS).forEach(function (r) { hs[String(r[0])] = { ten: String(r[1] || ''), lop: String(r[2] || '') }; });
  var exp = {};
  docBang_(TAB.EXP).forEach(function (r) { exp[String(r[0])] = Math.round(Number(r[7]) || 0); });
  return DQ_DS.map(function (q) {
    var d = dq[q.id] || {}, dat = Object.keys(d).map(function (ma) {
      return { ma: ma, ten: (hs[ma] || {}).ten || ma, lop: (hs[ma] || {}).lop || '', exp: Math.max(d[ma].exp, q.thang === thang ? (exp[ma] || 0) : 0), luc: d[ma].luc };
    }).sort(function (a, b) { return b.exp - a.exp; });
    var gan = q.thang !== thang ? [] : Object.keys(exp).filter(function (ma) { return !d[ma] && !/^TN\d/.test(ma) && exp[ma] >= q.moc * 0.6 && hs[ma]; })
      .map(function (ma) { return { ma: ma, ten: hs[ma].ten, lop: hs[ma].lop, exp: exp[ma] }; }).sort(function (a, b) { return b.exp - a.exp; });
    return { id: q.id, ten: q.ten, ic: q.ic, lv: q.lv, thang: q.thang, moc: q.moc, trao: q.trao, dangChay: q.thang === thang, daTrao: homNay >= q.trao, dat: dat, gan: gan };
  });
}

/* ===== ModDua.gs ===== */
/**
 * Đua xe cả lớp – phần dùng dữ liệu app (câu hỏi, học sinh, lưu kết quả).
 * Phần chạy trực tiếp ở supabase/functions/api/dua.mjs (bảng riêng dua_*).
 * Các hàm đều kết thúc bằng "_" nên trình duyệt không gọi thẳng được.
 */
var DUA_KIEU = ['TN', 'DS1', 'TLN'];   /* chỉ kiểu câu trả lời nhanh */
var DUA_THUONG = [3, 2, 1];

function duaHopLe_(c) { return String(c.Bat).toUpperCase() !== 'FALSE' && DUA_KIEU.indexOf(c.Loai) >= 0; }

/** Câu thuộc khối + môn của lớp. */
function duaKhoCuaLop_(lop, bank) {
  var khoi = cmKhoiLop_(lop), mons = cmMonLop_(lop);
  return bank.filter(function (c) {
    var l = String(c.Lop || '').trim();
    return duaHopLe_(c) && (!khoi || !l || l === khoi) && mons.indexOf(monCau_(c)) >= 0;
  });
}

/** Tên bài theo SGK: khớp đúng chữ trước, rồi mới khớp theo số bài (kho còn tên bài kiểu cũ). */
function duaTenBai_(khoi, ten) {
  ten = String(ten || '').trim();
  if (!ten) return '';
  var ds = [];
  ((typeof CT_KHTN !== 'undefined' && CT_KHTN[khoi]) || []).forEach(function (x) { ds = ds.concat(x[2] || []); });
  var chu = function (t) { return boDau_(t).replace(/^\s*bai\s*\d+\s*[.:]?/, '').replace(/[^a-z0-9]+/g, ' ').trim(); };
  var k = chu(ten), x = ds.filter(function (y) { return chu(y) === k; })[0] || ds.filter(function (y) { return cmKhopBai_(y, ten); })[0];
  return x || ten;
}

function duaChuong_(token, lop) {
  var a = gvAuth_(token);
  lop = ddLopCuaGv_(a, lop);
  var khoi = cmKhoiLop_(lop), dem = {}, ds = [];
  duaKhoCuaLop_(lop, nganHang_()).forEach(function (c) {
    if (!c.Chuong) return;
    var k = monCau_(c) + '|' + c.Chuong;
    if (!dem[k]) { dem[k] = { mon: monCau_(c), ten: String(c.Chuong), so: 0, demBai: {} }; ds.push(dem[k]); }
    dem[k].so++;
    var b = duaTenBai_(khoi, c.Bai);
    if (b) dem[k].demBai[b] = (dem[k].demBai[b] || 0) + 1;
  });
  /* chương chưa đủ 5 câu thì không chơi được → không hiện */
  ds = ds.filter(function (x) { return x.so >= 5; });
  ds.forEach(function (x) {
    x.bai = Object.keys(x.demBai).map(function (b) { return { ten: b, so: x.demBai[b] }; })
      .sort(function (p, q) { return p.ten.localeCompare(q.ten, 'vi', { numeric: true }); });
    delete x.demBai;
  });
  ds.sort(function (x, y) { return x.mon.localeCompare(y.mon, 'vi') || x.ten.localeCompare(y.ten, 'vi'); });
  var daHoc = duaKhoCuaLop_(lop, nganHangHs_({ lop: lop, lops: [lop] })).length;
  return { lop: lop, daHoc: daHoc, ds: ds };
}

/** Chọn câu cho 1 ván. chuong '' = các chương lớp đã học; 'chương' = cả chương; 'chương¦bài' = đúng 1 bài. */
function duaDe_(token, lop, chuong, soCau) {
  var a = gvAuth_(token);
  lop = ddLopCuaGv_(a, lop);
  chuong = String(chuong || '');
  var p = chuong.split('¦'), ch = p[0], bai = p[1] || '', khoi = cmKhoiLop_(lop);
  var bank = ch
    ? duaKhoCuaLop_(lop, nganHang_()).filter(function (c) { return String(c.Chuong) === ch && (!bai || duaTenBai_(khoi, c.Bai) === bai); })
    : duaKhoCuaLop_(lop, nganHangHs_({ lop: lop, lops: [lop] }));
  if (bank.length < 5) throw new Error('Phần này mới có ' + bank.length + ' câu trả lời nhanh (cần ít nhất 5). Chọn phần khác nhé.');
  var cau = chonCau_(bank, '', soCau || 40, Math.random).map(function (c) {
    return { MaCau: String(c.MaCau), Loai: c.Loai, De: c.De, LuaChon: c.LuaChon || '', DapAn: String(c.DapAn), Anh: c.Anh || '' };
  });
  var hsLop = ddHsLop_(lop), ten = {};
  try { ten = ddTenHienThi_(hsLop, ddTenGoi_()); } catch (e) { }
  var ds = hsLop.map(function (h) { return { ma: h.ma, ten: ten[h.ma] || ddSoDuoi_(h.hoTen) }; });
  return { gv: a.ten, lop: lop, nhan: bai || ch || 'Các chương đã học', cau: cau, ds: ds };
}

/** Thủ thành một người chơi: câu trả lời nhanh trong các chương em đã học. */
function thanhDe_(token) {
  var hs = auth_(token);
  var bank = nganHangHs_(hs).filter(duaHopLe_);
  if (bank.length < 5) throw new Error('Lớp em chưa có đủ câu hỏi nhanh để chơi (cần ít nhất 5).');
  var cau = chonCau_(bank, '', 5000, Math.random).map(function (c) {
    return { MaCau: String(c.MaCau), Loai: c.Loai, De: c.De, LuaChon: c.LuaChon || '', DapAn: String(c.DapAn), Anh: c.Anh || '' };
  });
  return { nhan: 'Thủ thành', cau: cau };
}

/** Học sinh vào phòng: kiểm vé đăng nhập, lấy tên + linh vật. */
function duaHs_(token) {
  var hs = auth_(token), lv = '';
  try { lv = modLinhVatCongKhai_(hs.ma) || ''; } catch (e) { }
  var ten = '';
  try { ten = ddTenHienThi_(ddHsLop_(hs.lop), ddTenGoi_())[hs.ma] || ''; } catch (e) { }
  return { ma: hs.ma, ten: ten || ddSoDuoi_(hs.hoTen), lops: hs.lops && hs.lops.length ? hs.lops : [hs.lop], linhVat: lv };
}

/**
 * Lưu kết quả 1 ván: mỗi em = 1 lượt luyện (EXP trong trần ngày, câu trả lời lướt không tính), top 3 được điểm lớp.
 * ds: [{ ma, hang, giay, tl: [[maCau, traLoi, diem, ms]] }] đã xếp theo hạng.
 */
function duaLuu_(token, phong, ds) {
  var a = gvAuth_(token);
  var lop = ddLopCuaGv_(a, phong.lop);
  var cfg = docCauHinh_(), hn = homNay_(), nguong = (soCH_(cfg, 'GIAY_LUOT_CAU') || 2) * 1000, ra = { em: 0, exp: 0, thuong: [] };
  ds.forEach(function (x) {
    var hs = timHs_(x.ma);
    if (!hs || !x.tl.length) return;
    var maLuot = 'LDX' + phong.id + '-' + x.ma;
    if (luotCuaHs_(x.ma).some(function (l) { return String(l.maLuot) === maLuot; })) return;
    var diem = 0, diemExp = 0, luot = 0, tro = phong.kieu === 'ruong' ? 'Rương vàng' : 'Đua xe';
    x.tl.forEach(function (t) { diem += t[2]; if (t[3] < nguong) luot++; else diemExp += t[2]; });
    var daCo = luotCuaHs_(x.ma).filter(function (l) { return l.thoiGian.slice(0, 10) === hn; }).reduce(function (s, l) { return s + l.exp; }, 0);
    /* đua xe thi nhanh: chỉ xét lướt theo từng câu (ở trên), không áp mốc giây trung bình của luyện đề – kẻo em về đích sớm bị 0 EXP */
    var exp = luot * 2 > x.tl.length ? 0 : tinhExpLuot_(diemExp, x.tl.length, Math.max(x.giay, x.tl.length * soCH_(cfg, 'GIAY_TOI_THIEU_MOI_CAU')), daCo, typeof nuocRutCfg_ === 'function' ? nuocRutCfg_(cfg, x.ma, hn) : cfg).exp;
    themDong_(TAB.LUOT, [[maLuot, x.ma, gioNay_(), tro + ' · ' + phong.chuong, x.tl.length, Math.round(diem * 100) / 100, x.giay, exp,
      JSON.stringify(x.tl.map(function (t) { return [t[0], t[1], t[2]]; }))]]);
    capNhatExpSauLuot_(hs, exp, hn, cfg);
    if (typeof ttSauLuot_ === 'function') try { ttSauLuot_(hs); } catch (e) { Logger.log('ttSauLuot_: ' + e.message); }
    ra.em++; ra.exp += exp;
  });
  if (phong.cong) {
    ds.filter(function (x) { return x.tl.some(function (t) { return t[2] > 0; }); }).slice(0, DUA_THUONG.length).forEach(function (x, i) {
      try { gvCong(token, lop, [x.ma], '', DUA_THUONG[i], (phong.kieu === 'ruong' ? 'Rương vàng' : 'Đua xe') + ' – hạng ' + (i + 1)); ra.thuong.push({ ma: x.ma, diem: DUA_THUONG[i] }); }
      catch (e) { Logger.log('đua xe cộng điểm: ' + e.message); }
    });
  }
  return ra;
}

/* ===== ModGopY.gs ===== */
/* ================= Hòm thư góp ý =================
   Học sinh và giáo viên gửi góp ý (🐞 Báo lỗi · 💡 Ý tưởng · 😊 Khen / khác).
   CHỈ người quản trị xem được hòm thư (CauHinh GOPY_NGUOI_XEM, tên giáo viên cách nhau dấu phẩy; mặc định "Hà My" – cô chốt 2/1/2027).
   Người quản trị gắn nhãn (Đã xem / Sẽ làm / Đã làm / Chưa phù hợp), trả lời 1 câu, thưởng vàng cho học sinh (0–100).
   Học sinh nhận thông báo khi được trả lời; vàng thưởng cộng vào vàng tặng của em (avHs_ → gyThuong_).
   Tab GopY: Ma, ThoiGian, NguoiGui, VaiTro, Ten, Lop, Loai, NoiDung, TrangThai, TraLoi, TraLuc, Thuong */

var GY_TAB = 'GopY';
var GY_HEAD = ['Ma', 'ThoiGian', 'NguoiGui', 'VaiTro', 'Ten', 'Lop', 'Loai', 'NoiDung', 'TrangThai', 'TraLoi', 'TraLuc', 'Thuong'];
var GY_LOAI = { loi: '🐞 Báo lỗi', y: '💡 Ý tưởng', khen: '😊 Khen / khác' };
var GY_NHAN = { xem: 'Đã xem', lam: 'Sẽ làm', xong: 'Đã làm ✅', khong: 'Chưa phù hợp' };
var GY_NGAY_HS = 2, GY_NGAY_GV = 5, GY_DAI = 300, GY_THUONG_MAX = 100;
if (typeof HEADERS !== 'undefined') HEADERS.GopY = GY_HEAD;

function gySheet_(tao) {
  var ss = SpreadsheetApp.getActive(), sh = ss.getSheetByName(GY_TAB);
  if (!sh && tao) { sh = ss.insertSheet(GY_TAB); sh.getRange(1, 1, 1, GY_HEAD.length).setValues([GY_HEAD]); try { sh.setFrozenRows(1); } catch (e) { } }
  return sh;
}
function gyDoc_() {
  var sh = gySheet_(false);
  if (!sh || sh.getLastRow() < 2) return [];
  return sh.getRange(2, 1, sh.getLastRow() - 1, GY_HEAD.length).getValues();
}
function gyXuat_(r) {
  return { ma: String(r[0]), luc: String(r[1]).slice(0, 16), nguoi: String(r[2]), vai: String(r[3]), ten: String(r[4]), lop: String(r[5]), loai: String(r[6]),
    noiDung: String(r[7]), trangThai: String(r[8] || ''), traLoi: String(r[9] || ''), traLuc: String(r[10] || '').slice(0, 16), thuong: Number(r[11]) || 0 };
}
/** Người quản trị hòm thư (hàm thuần trên chuỗi cấu hình). */
function gyLaQuanTri_(ten, cauHinh) {
  var ds = String(cauHinh == null || cauHinh === '' ? 'Hà My' : cauHinh).split(',').map(function (s) { return boDau_(s.trim()); }).filter(String);
  return ds.indexOf(boDau_(String(ten || '').trim())) >= 0;
}
function gyQuanTri_(a) { return gyLaQuanTri_(a.ten, (docCauHinh_() || {}).GOPY_NGUOI_XEM); }
function gyChuan_(o) {
  o = o || {};
  var loai = GY_LOAI[String(o.loai)] ? String(o.loai) : '';
  var nd = String(o.noiDung || '').replace(/\s+/g, ' ').trim().slice(0, GY_DAI);
  if (!loai) throw new Error('Chọn loại góp ý nhé.');
  if (nd.length < 5) throw new Error('Viết rõ hơn một chút nhé (ít nhất 5 chữ cái).');
  return { loai: loai, noiDung: nd };
}
function gyDemHomNay_(ds, nguoi) {
  var hn = homNay_();
  return ds.filter(function (r) { return String(r[2]) === nguoi && String(r[1]).slice(0, 10) === hn; }).length;
}
function gyThem_(nguoi, vai, ten, lop, o, toiDa) {
  var lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    var sh = gySheet_(true), ds = gyDoc_();
    var da = gyDemHomNay_(ds, nguoi);
    if (da >= toiDa) throw new Error('Hôm nay đã gửi đủ ' + toiDa + ' góp ý rồi, mai gửi tiếp nhé.');
    var ma = 'GY' + Utilities.getUuid().replace(/-/g, '').slice(0, 8);
    sh.appendRow([ma, gioNay_(), nguoi, vai, ten, lop, o.loai, o.noiDung, '', '', '', 0]);
    return toiDa - da - 1;
  } finally { lock.releaseLock(); }
}

/* ---------- Học sinh ---------- */
function modGopYGui(token, o) {
  var hs = auth_(token);
  gyThem_(hs.ma, 'hs', hs.hoTen, hs.lop, gyChuan_(o), GY_NGAY_HS);
  return modGopYCuaEm(token);
}
function modGopYCuaEm(token) {
  var hs = auth_(token), ds = gyDoc_();
  var cua = ds.filter(function (r) { return String(r[2]) === hs.ma; }).reverse().slice(0, 20).map(gyXuat_);
  return { ds: cua, conLai: Math.max(0, GY_NGAY_HS - gyDemHomNay_(ds, hs.ma)), loai: GY_LOAI, nhan: GY_NHAN };
}
/** Tổng vàng thưởng góp ý của 1 em (cộng vào vàng tặng ở avHs_). */
function gyThuong_(ma) {
  try { return gyDoc_().reduce(function (s, r) { return s + (String(r[2]) === ma && String(r[3]) === 'hs' ? (Number(r[11]) || 0) : 0); }, 0); } catch (e) { return 0; }
}

/* ---------- Giáo viên ---------- */
function gvGopYGui(token, o) {
  var a = gvAuth_(token);
  var con = gyThem_('GV:' + a.ten, 'gv', a.ten, '', gyChuan_(o), GY_NGAY_GV);
  return { ok: true, conLai: con };
}
/** → { quanTri, moi } cho chấm đỏ menu. */
function gvGopYDem(token) {
  var a = gvAuth_(token);
  if (!gyQuanTri_(a)) return { quanTri: false, moi: 0, conLai: Math.max(0, GY_NGAY_GV - gyDemHomNay_(gyDoc_(), 'GV:' + a.ten)) };
  return { quanTri: true, moi: gyDoc_().filter(function (r) { return !r[8]; }).length };
}
function gvGopYDs(token) {
  var a = gvAuth_(token);
  if (!gyQuanTri_(a)) throw new Error('Chỉ người quản trị xem được hòm thư góp ý.');
  return { ds: gyDoc_().reverse().slice(0, 300).map(gyXuat_), loai: GY_LOAI, nhan: GY_NHAN, thuongMax: GY_THUONG_MAX };
}
/** o = { trangThai, traLoi, thuong } */
function gvGopYTraLoi(token, ma, o) {
  var a = gvAuth_(token);
  if (!gyQuanTri_(a)) throw new Error('Chỉ người quản trị trả lời được góp ý.');
  o = o || {};
  var tt = GY_NHAN[String(o.trangThai)] ? String(o.trangThai) : '';
  if (!tt) throw new Error('Chọn nhãn trả lời.');
  var traLoi = String(o.traLoi || '').replace(/\s+/g, ' ').trim().slice(0, 200);
  var thuong = Math.max(0, Math.min(GY_THUONG_MAX, Math.round(Number(o.thuong) || 0)));
  var lock = LockService.getScriptLock(); lock.waitLock(20000);
  var r, them = 0;
  try {
    var sh = gySheet_(false); if (!sh) throw new Error('Không thấy góp ý này.');
    var ds = gyDoc_(), i = -1;
    ds.forEach(function (x, k) { if (String(x[0]) === String(ma)) i = k; });
    if (i < 0) throw new Error('Không thấy góp ý này.');
    r = ds[i];
    var cu = Number(r[11]) || 0;
    if (String(r[3]) !== 'hs') thuong = 0;
    thuong = Math.max(cu, thuong);
    them = thuong - cu;
    sh.getRange(i + 2, 9, 1, 4).setValues([[tt, traLoi, gioNay_(), thuong]]);
  } finally { lock.releaseLock(); }
  if (String(r[3]) === 'hs') {
    try {
      tbThem_([String(r[2])], { tieuDe: '📮 Cô đã trả lời góp ý của em: ' + GY_NHAN[tt], noiDung: (traLoi || String(r[7]).slice(0, 80)) + (them > 0 ? ' · 🪙 +' + them + ' vàng cảm ơn em!' : ''), loai: 'gopy', tag: 'gopy-' + ma });
    } catch (e) { }
  }
  return gvGopYDs(token);
}

if (typeof module !== 'undefined') module.exports = Object.assign(module.exports || {}, { gyLaQuanTri_: gyLaQuanTri_ });

/* ===== ModHopThu.gs ===== */
/** Hộp thông báo trong app (bấm 🔔 ở đầu trang): mọi tin gửi qua tbThem_ đều được lưu vào tab HopThu cho từng người
    (mã HS hoặc 'GV:<tên>'), kể cả người chưa bật thông báo đẩy. Bỏ qua tin nhắc lặp lại hằng ngày (nhắc chuỗi, nhắc hạn, tin thử).
    Hiện 40 tin gần nhất trong 30 ngày; DaDoc rỗng = chưa đọc. */
var HT_TAB = 'HopThu';
var HT_HEAD = ['Id', 'Nguoi', 'TieuDe', 'NoiDung', 'Loai', 'Luc', 'DaDoc'];
var HT_BO_QUA = { thu: 1, nhac: 1, chuoi: 1, han: 1 };

function htTab_() { return modTtTaoTab_(HT_TAB, HT_HEAD, null); }
function htThem_(ds, tin) {
  try {
    if (!tin || HT_BO_QUA[String(tin.loai || '')]) return 0;
    var nguoi = (ds || []).map(String).filter(function (x, i, a) { return x && a.indexOf(x) === i; });
    if (!nguoi.length) return 0;
    var sh = htTab_(), gio = gioNay_();
    var rows = nguoi.map(function (n) {
      return ['H' + Utilities.getUuid().replace(/-/g, '').slice(0, 12), n, String(tin.tieuDe || '').slice(0, 80), String(tin.noiDung || '').slice(0, 220), String(tin.loai || ''), gio, ''];
    });
    sh.getRange(sh.getLastRow() + 1, 1, rows.length, HT_HEAD.length).setNumberFormat('@').setValues(rows);
    return rows.length;
  } catch (e) { return 0; }
}
/** Hàm thuần: tin của 1 người, mới nhất trước, trong soNgay ngày, tối đa toiDa tin. */
function htLoc_(rows, nguoi, tuNgay, toiDa) {
  var out = rows.filter(function (r) { return String(r[1]) === nguoi && String(r[5]).slice(0, 10) >= tuNgay; })
    .sort(function (a, b) { return String(a[5]) < String(b[5]) ? 1 : -1; });
  return { chuaDoc: out.filter(function (r) { return !r[6]; }).length, ds: out.slice(0, toiDa) };
}
function htTuNgay_() { return nvNgayCong_(homNay_(), -30); }
function htDs_(nguoi) {
  var x = htLoc_(modTtDoc_(HT_TAB, HT_HEAD.length), nguoi, htTuNgay_(), 40);
  return { chuaDoc: x.chuaDoc, ds: x.ds.map(function (r) { return { id: String(r[0]), tieuDe: String(r[2]), noiDung: String(r[3]), loai: String(r[4]), luc: String(r[5]).slice(0, 16), moi: !r[6] }; }) };
}
function htDaDoc_(nguoi) {
  var sh = SpreadsheetApp.getActive().getSheetByName(HT_TAB); if (!sh || sh.getLastRow() < 2) return { ok: true };
  var lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    var gio = gioNay_(), v = sh.getRange(2, 1, sh.getLastRow() - 1, HT_HEAD.length).getValues(), c = HT_HEAD.indexOf('DaDoc') + 1;
    v.forEach(function (r, i) { if (String(r[1]) === nguoi && !r[6]) sh.getRange(i + 2, c).setNumberFormat('@').setValue(gio); });
    return { ok: true };
  } finally { lock.releaseLock(); }
}
function modHtDs(token) { var hs = auth_(token); return htDs_(hs.ma); }
function modHtDaDoc(token) { var hs = auth_(token); return htDaDoc_(hs.ma); }
function gvHtDs(token) { var a = gvAuth_(token); return htDs_('GV:' + a.ten); }
function gvHtDaDoc(token) { var a = gvAuth_(token); return htDaDoc_('GV:' + a.ten); }
/** d.mod.HopThu = { chuaDoc } (số tin mới cho chấm đỏ trên 🔔). */
function modDuLieuHopThu_(hs) {
  return { chuaDoc: htLoc_(modTtDoc_(HT_TAB, HT_HEAD.length), hs.ma, htTuNgay_(), 40).chuaDoc };
}

/* ===== ModKhieuNai.gs ===== */
/* ================= Khiếu nại câu hỏi (học sinh báo câu sai) =================
   Tab KhieuNai: Ma, MaCau, MaHS, Lop, LyDo, GhiChu, ThoiGian, TrangThai, GiaoVien, XuLyLuc, KetQua
   - modKhieuNai: em bấm "⚑ Khiếu nại" ở màn kết quả, chọn lí do (đáp án sai, không đúng lớp…).
   - gvKhieuNaiDs: thầy cô xem các câu bị khiếu nại (gộp theo câu), sửa / bỏ / chuyển lớp ngay tại đó.
   - gvKhieuNaiXuLy: đánh dấu đã xử lí → gửi lời nhắn cho các em đã khiếu nại. */

var KN_HEAD = ['Ma', 'MaCau', 'MaHS', 'Lop', 'LyDo', 'GhiChu', 'ThoiGian', 'TrangThai', 'GiaoVien', 'XuLyLuc', 'KetQua'];
var KN_LY_DO = { dapan: 'Đáp án sai', lop: 'Không đúng lớp / chương em học', de: 'Đề bài sai hoặc thiếu dữ kiện', anh: 'Hình ảnh lỗi / không hiện', khac: 'Lỗi khác' };
var KN_TOI_DA_NGAY = 20;
if (typeof HEADERS !== 'undefined') HEADERS.KhieuNai = KN_HEAD;

function knDamBao_() {
  var ss = SpreadsheetApp.getActive();
  if (ss.getSheetByName('KhieuNai')) return;
  var sh = ss.insertSheet('KhieuNai');
  sh.getRange(1, 1, 1, KN_HEAD.length).setValues([KN_HEAD]);
  try { sh.setFrozenRows(1); } catch (e) { }
}
function knDoc_() { return SpreadsheetApp.getActive().getSheetByName('KhieuNai') ? docBang_('KhieuNai') : []; }

/** Chuẩn lí do: mảng khoá trong KN_LY_DO. Hàm thuần. */
function knChuanLyDo_(ds) {
  var ra = [];
  (Array.isArray(ds) ? ds : [ds]).forEach(function (k) { k = String(k || ''); if (KN_LY_DO[k] && ra.indexOf(k) < 0) ra.push(k); });
  return ra;
}

function modKhieuNai(token, maCau, lyDo, ghiChu) {
  var hs = auth_(token);
  maCau = String(maCau || '').slice(0, 60);
  lyDo = knChuanLyDo_(lyDo);
  ghiChu = String(ghiChu || '').replace(/\s+/g, ' ').trim().slice(0, 300);
  if (!maCau) throw new Error('Thiếu mã câu.');
  if (!lyDo.length) throw new Error('Em chọn ít nhất một lí do nhé.');
  if (lyDo.indexOf('khac') >= 0 && !ghiChu) throw new Error('Chọn "Lỗi khác" thì em ghi rõ lỗi giúp thầy cô nhé.');
  if (!nganHang_().some(function (c) { return String(c.MaCau) === maCau; })) throw new Error('Không thấy câu này.');
  knDamBao_();
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var ds = knDoc_(), nay = homNay_(), soNay = 0, cu = -1;
    ds.forEach(function (r, i) {
      if (String(r[2]) !== hs.ma) return;
      if (String(r[6]).slice(0, 10) === nay) soNay++;
      if (String(r[1]) === maCau && String(r[7]) === 'cho') cu = i;
    });
    var sh = SpreadsheetApp.getActive().getSheetByName('KhieuNai'), gio = gioNay_();
    if (cu >= 0) {
      sh.getRange(cu + 2, 5, 1, 3).setValues([[lyDo.join(','), ghiChu, gio]]);
      return { ok: true, capNhat: true };
    }
    if (soNay >= KN_TOI_DA_NGAY) throw new Error('Hôm nay em đã gửi nhiều khiếu nại rồi, mai gửi tiếp nhé.');
    sh.getRange(sh.getLastRow() + 1, 1, 1, KN_HEAD.length).setValues([['K' + Utilities.getUuid().replace(/-/g, '').slice(0, 10), maCau, hs.ma, String(hs.lop || ''), lyDo.join(','), ghiChu, gio, 'cho', '', '', '']]);
    return { ok: true };
  } finally { lock.releaseLock(); }
}

/** Các câu em đã khiếu nại (đang chờ) – để màn kết quả hiện "Đã gửi". */
function modDuLieuKhieuNai_(hs) {
  var ds = {};
  knDoc_().forEach(function (r) { if (String(r[2]) === hs.ma && String(r[7]) === 'cho') ds[String(r[1])] = 1; });
  return { cho: Object.keys(ds) };
}

/** gvKhieuNaiDs(token, xem: 'cho'|'xong') → { ds: [{ cau, khieuNai: [{ ma, ten, lop, lyDo:[nhãn], ghiChu, luc }], lyDo: {nhãn: số} }], soCho } */
function gvKhieuNaiDs(token, xem) {
  var gv = gvAuth_(token), tatCa = typeof deQuyenTatCa_ === 'function' ? deQuyenTatCa_(gv) : gv.tatCa;
  xem = xem === 'xong' ? 'xong' : 'cho';
  var bank = {}, ten = {}, lopCua = {};
  nganHang_().forEach(function (c) { bank[String(c.MaCau)] = c; });
  hsConHoc_().forEach(function (h) { ten[h.ma] = h.hoTen; lopCua[h.ma] = h.lops || [h.lop]; });
  var cuaGv = function (r) {
    if (tatCa) return true;
    var c = bank[String(r[1])];
    if (c && String(c.Nguon) === gv.ten) return true;
    return (lopCua[String(r[2])] || []).some(function (l) { return gv.lop.indexOf(l) >= 0; });
  };
  var nhom = {}, thuTu = [], soCho = 0, dsKn = knDoc_(), canTl = {}, tl = {};
  /* câu trả lời của em ở lượt gần nhất (trước lúc khiếu nại) có câu đó */
  dsKn.forEach(function (r) { canTl[String(r[2]) + '|' + String(r[1])] = String(r[6] || ''); });
  try {
    docBang_(TAB.LUOT).forEach(function (l) {
      var ma = String(l[1]), luc = String(l[2] || ''), ct = null;
      if (String(l[8] || '').indexOf('[') !== 0) return;
      try { ct = JSON.parse(String(l[8])); } catch (e) { return; }
      (ct || []).forEach(function (k) {
        var key = ma + '|' + String(k[0]), han = canTl[key];
        if (han === undefined || (han && luc > han)) return;
        if (!tl[key] || luc >= tl[key].luc) tl[key] = { luc: luc, traLoi: k[1], diem: Number(k[2]) || 0 };
      });
    });
  } catch (e) { }
  dsKn.forEach(function (r) {
    if (!cuaGv(r)) return;
    var tt = String(r[7]) === 'cho' ? 'cho' : 'xong';
    if (tt === 'cho') soCho++;
    if (tt !== xem) return;
    var ma = String(r[1]);
    if (!nhom[ma]) { nhom[ma] = { cau: bank[ma] ? kdTomCau_(bank[ma]) : { maCau: ma, de: '(câu đã bị xoá khỏi kho)', luaChon: [], loai: '' }, khieuNai: [], lyDo: {} }; thuTu.push(ma); }
    var ld = String(r[4] || '').split(',').filter(String).map(function (k) { return KN_LY_DO[k] || k; });
    ld.forEach(function (l) { nhom[ma].lyDo[l] = (nhom[ma].lyDo[l] || 0) + 1; });
    nhom[ma].khieuNai.push({ ma: String(r[0]), ten: ten[String(r[2])] || String(r[2]), lop: String(r[3] || ''), lyDo: ld, ghiChu: String(r[5] || ''),
      luc: String(r[6]).slice(0, 16), ketQua: String(r[10] || ''), giaoVien: String(r[8] || ''),
      traLoi: (tl[String(r[2]) + '|' + ma] || {}).traLoi, diem: (tl[String(r[2]) + '|' + ma] || {}).diem });
  });
  var ds = thuTu.map(function (k) { return nhom[k]; }).sort(function (a, b) { return b.khieuNai.length - a.khieuNai.length; });
  return { ds: ds.slice(0, 100), soCho: soCho, nhan: KN_LY_DO };
}

/** gvKhieuNaiXuLy(token, maCau, ketQua 'sua'|'dung', loiThem) → { so }: đóng mọi khiếu nại đang chờ của câu, nhắn lại cho các em. */
function gvKhieuNaiXuLy(token, maCau, ketQua, loiThem) {
  var gv = gvAuth_(token);
  maCau = String(maCau || ''); ketQua = ketQua === 'dung' ? 'dung' : 'sua';
  loiThem = String(loiThem || '').replace(/\s+/g, ' ').trim().slice(0, 500);
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  var nhan = [];
  try {
    var sh = SpreadsheetApp.getActive().getSheetByName('KhieuNai');
    if (!sh) throw new Error('Chưa có khiếu nại nào.');
    var ds = knDoc_(), gio = gioNay_(), so = 0, xem = gvKhieuNaiDs(token, 'cho').ds.filter(function (n) { return n.cau.maCau === maCau; })[0];
    if (!xem) throw new Error('Câu này không còn khiếu nại đang chờ.');
    var duoc = {}; xem.khieuNai.forEach(function (k) { duoc[k.ma] = 1; });
    ds.forEach(function (r, i) {
      if (!duoc[String(r[0])]) return;
      sh.getRange(i + 2, 8, 1, 4).setValues([['xong', gv.ten, gio, ketQua]]);
      so++;
      if (nhan.every(function (x) { return x.ma !== String(r[2]); }))
        nhan.push({ ma: String(r[2]), noiDung: (ketQua === 'sua'
          ? 'Cảm ơn con đã báo lỗi câu hỏi "' + String(xem.cau.de || '').slice(0, 60) + (String(xem.cau.de || '').length > 60 ? '…' : '') + '". Cô đã xem và sửa lại câu này rồi nhé.'
          : 'Cô đã xem lại câu hỏi "' + String(xem.cau.de || '').slice(0, 60) + (String(xem.cau.de || '').length > 60 ? '…' : '') + '" con khiếu nại: câu này đúng rồi nhé.')
          + (loiThem ? ' Cô nhắn: ' + loiThem : '') });
    });
  } finally { lock.releaseLock(); }
  if (nhan.length && typeof lnDamBao_ === 'function') {
    lnDamBao_();
    var l2 = LockService.getScriptLock(); l2.waitLock(20000);
    try { lnThem_(nhan, '', gv.ten, 'khieunai:' + maCau); } finally { l2.releaseLock(); }
  }
  return { so: so, nhan: nhan.length };
}

/* ===== ModKiemKhien.gs ===== */
/** Kiếm & Khiên (tiền tố kk): mỗi ngày làm đủ KK_SO_DE đề (mặc định 2) được chọn 1 trong 2:
    - 🗡️ Kiếm: tấn công 1 bạn cùng lớp (đã từng vào app) → bạn đó −KK_EXP (20) EXP, em +đúng số đó (bạn có ít hơn 20 thì lấy hết phần bạn có).
    - 🛡️ Khiên: chặn 1 lần bị tấn công.
    - Mỗi em bị đánh TRÚNG tối đa KK_TOI_DA_BI lần/ngày (mặc định 1; 0 = không giới hạn).
    Kiếm / khiên chỉ dùng trong ngày nhận (hết ngày là mất). Bị tấn công (trúng hay chặn) đều được báo tên người tấn công.
    EXP tính vào EXP luyện đề + EXP tháng (cộng qua kkThuongTatCa_ lúc đồng bộ, cộng ngay bằng thdCongExp_ cho khớp số). */

var KK_TAB = 'KiemKhien';
var KK_HEAD = ['Ma', 'Loai', 'TuMa', 'DenMa', 'Lop', 'Ngay', 'Luc', 'KetQua', 'Exp', 'DaXem'];

function kkCH_() {
  var c = docCauHinh_(), so = function (k, md) { var v = Number(c[k]); return c[k] === '' || c[k] == null || !isFinite(v) ? md : v; };
  return { soDe: so('KK_SO_DE', 2), exp: so('KK_EXP', 20), soCauToiThieu: so('KK_SO_CAU_TOI_THIEU', 5), toiDaBi: so('KK_TOI_DA_BI', 1) };
}
function kkTab_() { return modTtTaoTab_(KK_TAB, KK_HEAD, null); }
function kkDoc_() {
  return modTtDoc_(KK_TAB, KK_HEAD.length).map(function (r, i) {
    var o = { dong: i + 2 };
    KK_HEAD.forEach(function (h, k) { o[h] = r[k] instanceof Date ? Utilities.formatDate(r[k], 'Asia/Ho_Chi_Minh', 'yyyy-MM-dd HH:mm:ss') : String(r[k] == null ? '' : r[k]); });
    return o;
  }).filter(function (o) { return o.Ma; });
}
function kkThem_(o) {
  var sh = SpreadsheetApp.getActive().getSheetByName(KK_TAB);
  sh.getRange(sh.getLastRow() + 1, 1, 1, KK_HEAD.length).setNumberFormat('@').setValues([KK_HEAD.map(function (h) { return o[h] == null ? '' : o[h]; })]);
}

/** Số đề hôm nay của em (lượt hợp lệ, ≥ soCauToiThieu câu). Hàm thuần: luot = dòng LuotLuyen. */
function kkSoDe_(luot, ma, ngay, toiThieu) {
  return luot.filter(function (r) {
    return String(r[1]) === ma && String(r[2]).slice(0, 10) === ngay && (Number(r[4]) || 0) >= toiThieu && luotHopLe_(r[5], r[9]);
  }).length;
}

/** Trạng thái kiếm / khiên của em trong ngày. Hàm thuần. */
function kkTrangThai_(ds, ma, ngay, soDe, can) {
  var dsNhan = ds.filter(function (o) { return o.Loai === 'nhan' && o.TuMa === ma && o.Ngay === ngay; }), nhan = dsNhan[0];
  var soKiem = dsNhan.filter(function (o) { return o.KetQua === 'kiem'; }).length;   /* thường 1; thầy cô có thể cấp thêm */
  var soDanh = ds.filter(function (o) { return o.Loai === 'tc' && o.TuMa === ma && o.Ngay === ngay; }).length, daDanh = soDanh > 0;
  var soChan = ds.filter(function (o) { return o.Loai === 'tc' && o.DenMa === ma && o.Ngay === ngay && o.KetQua === 'chan'; }).length, daChan = soChan > 0;
  var soKhien = dsNhan.filter(function (o) { return o.KetQua === 'khien'; }).length;
  var vat = nhan ? nhan.KetQua : '';
  return {
    soDe: soDe, can: can, moChon: !nhan && soDe >= can, vat: vat,
    kiem: soKiem > soDanh, soKiem: Math.max(0, soKiem - soDanh), daDanh: daDanh,
    khien: soKhien > soChan, daChan: daChan
  };
}

/** Những em đã bị đánh TRÚNG trong ngày đủ toiDa lần (0 = không giới hạn) → { ma: 1 }. Hàm thuần.
    Đòn bị Khiên chặn không tính (em không mất EXP). */
function kkDaBiDu_(ds, ngay, toiDa) {
  var dem = {}, out = {};
  if (!toiDa) return out;
  ds.forEach(function (o) { if (o.Loai === 'tc' && o.Ngay === ngay && o.KetQua === 'trung') dem[o.DenMa] = (dem[o.DenMa] || 0) + 1; });
  Object.keys(dem).forEach(function (m) { if (dem[m] >= toiDa) out[m] = 1; });
  return out;
}

/** Kết quả 1 đòn. Hàm thuần. → { kq: 'chan' | 'trung', exp } */
function kkDon_(ds, den, ngay, tongDen, ch) {
  var t = kkTrangThai_(ds, den, ngay, 0, 1);
  if (t.khien) return { kq: 'chan', exp: 0 };
  return { kq: 'trung', exp: Math.max(0, Math.min(ch.exp, Math.floor(Number(tongDen) || 0))) };
}

function kkTongExp_(ma) {
  var r = docBang_(TAB.EXP).filter(function (x) { return String(x[0]) === ma; })[0];
  return r ? Number(r[5]) || 0 : 0;
}
function kkLaThu_(ma) { return /^TN\d/.test(String(ma)); }

/** Bạn cùng lớp em được tấn công: đang học, đã từng vào app, không phải em. TN chỉ đánh TN, HS chỉ đánh HS. */
function kkDsBan_(hs) {
  var vao = hsDaVao_(), lops = hs.lops || [hs.lop], thu = kkLaThu_(hs.ma);
  return docBang_(TAB.HS).filter(function (r) {
    var ma = String(r[0]);
    if (!ma || ma === hs.ma || /nghỉ|gộp/i.test(String(r[5])) || kkLaThu_(ma) !== thu || !vao[ma]) return false;
    return cacLopCuaDong_(r).some(function (l) { return l && lops.indexOf(l) >= 0; });
  }).map(function (r) { return { ma: String(r[0]), ten: String(r[1]) }; })
    .sort(function (a, b) { return modTtTenNgan_(a.ten).localeCompare(modTtTenNgan_(b.ten), 'vi'); });
}

/* ---------- API học sinh ---------- */

/** Chọn vật phẩm hôm nay: 'kiem' | 'khien'. */
function modKkChon(token, vat) {
  var hs = auth_(token), ch = kkCH_();
  if (vat !== 'kiem' && vat !== 'khien') throw new Error('Vật phẩm không hợp lệ.');
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    kkTab_();
    var hn = homNay_(), t = kkTrangThai_(kkDoc_(), hs.ma, hn, kkSoDe_(docBang_(TAB.LUOT), hs.ma, hn, ch.soCauToiThieu), ch.soDe);
    if (t.vat) throw new Error('Hôm nay em đã nhận ' + (t.vat === 'kiem' ? 'Kiếm' : 'Khiên') + ' rồi.');
    if (!t.moChon) throw new Error('Em cần làm đủ ' + ch.soDe + ' đề hôm nay (đã làm ' + t.soDe + ').');
    kkThem_({ Ma: 'KK' + Utilities.getUuid().replace(/-/g, '').slice(0, 8).toUpperCase(), Loai: 'nhan', TuMa: hs.ma, Lop: hs.lop, Ngay: hn, Luc: gioNay_(), KetQua: vat });
    return { ok: true, vat: vat };
  } finally { lock.releaseLock(); }
}

/** Dùng kiếm tấn công bạn denMa. */
function modKkTanCong(token, denMa) {
  var hs = auth_(token), ch = kkCH_();
  denMa = String(denMa || '').trim().toUpperCase();
  if (!denMa || denMa === hs.ma) throw new Error('Em không thể tự tấn công mình.');
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    kkTab_();
    var hn = homNay_(), ds = kkDoc_(), t = kkTrangThai_(ds, hs.ma, hn, 0, 1);
    if (!t.kiem) throw new Error(t.daDanh ? 'Hôm nay em đã dùng Kiếm rồi.' : 'Em chưa có Kiếm hôm nay.');
    var ban = kkDsBan_(hs).filter(function (b) { return b.ma === denMa; })[0];
    if (!ban) throw new Error('Chỉ tấn công được bạn cùng lớp đã vào app.');
    if (kkDaBiDu_(ds, hn, ch.toiDaBi)[denMa]) throw new Error(modTtTenNgan_(ban.ten) + ' hôm nay đã bị tấn công rồi. Mỗi bạn chỉ bị tấn công ' + ch.toiDaBi + ' lần/ngày, em chọn bạn khác nhé!');
    var don = kkDon_(ds, denMa, hn, kkTongExp_(denMa), ch), toi = modTtTenNgan_(hs.hoTen), tenBan = modTtTenNgan_(ban.ten);
    kkThem_({ Ma: 'KK' + Utilities.getUuid().replace(/-/g, '').slice(0, 8).toUpperCase(), Loai: 'tc', TuMa: hs.ma, DenMa: denMa, Lop: hs.lop, Ngay: hn, Luc: gioNay_(), KetQua: don.kq, Exp: don.exp });
    if (don.exp) { thdCongExp_(denMa, -don.exp); thdCongExp_(hs.ma, don.exp); }
    try {
      tbThem_([denMa], don.kq === 'chan'
        ? { tieuDe: '🛡️ Khiên đã chặn đòn của ' + toi, noiDung: toi + ' vừa tấn công em nhưng Khiên đã đỡ được. Em không mất EXP nào!', loai: 'kk', tag: 'kk' }
        : { tieuDe: '🗡️ ' + toi + ' đã tấn công em!', noiDung: 'Em bị −' + don.exp + ' EXP. Làm đủ ' + ch.soDe + ' đề mỗi ngày để nhận Khiên tự vệ hoặc Kiếm phản công nhé!', loai: 'kk', tag: 'kk' });
    } catch (e) { }
    return { kq: don.kq, exp: don.exp, ten: tenBan };
  } finally { lock.releaseLock(); }
}

/** Em đã xem các lần bị tấn công. */
function modKkDaXem(token) {
  var hs = auth_(token);
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var sh = SpreadsheetApp.getActive().getSheetByName(KK_TAB); if (!sh) return { ok: true };
    var gio = gioNay_(), c = KK_HEAD.indexOf('DaXem') + 1;
    kkDoc_().forEach(function (o) { if (o.Loai === 'tc' && o.DenMa === hs.ma && !o.DaXem) sh.getRange(o.dong, c).setNumberFormat('@').setValue(gio); });
    return { ok: true };
  } finally { lock.releaseLock(); }
}

/** Danh sách bạn tấn công được (mở khi bấm Tấn công). */
function modKkDsBan(token) {
  var hs = auth_(token), du = kkDaBiDu_(kkDoc_(), homNay_(), kkCH_().toiDaBi);
  return kkDsBan_(hs).map(function (b) { return { ma: b.ma, ten: b.ten, daBi: !!du[b.ma] }; });
}

/** Gắn vào d.mod.KiemKhien. */
function modDuLieuKiemKhien_(hs, d) {
  var ch = kkCH_(), hn = homNay_(), ds = kkDoc_();
  var t = kkTrangThai_(ds, hs.ma, hn, kkSoDe_(docBang_(TAB.LUOT), hs.ma, hn, ch.soCauToiThieu), ch.soDe);
  var tenM = {}, ten = function (m) { return tenM[m] || (tenM[m] = thdTen_(m)); };
  var bi = ds.filter(function (o) { return o.Loai === 'tc' && o.DenMa === hs.ma; }).sort(function (a, b) { return a.Luc < b.Luc ? 1 : -1; });
  var danh = ds.filter(function (o) { return o.Loai === 'tc' && o.TuMa === hs.ma; }).sort(function (a, b) { return a.Luc < b.Luc ? 1 : -1; });
  t.exp = ch.exp;
  t.daBi = Object.keys(kkDaBiDu_(ds, hn, ch.toiDaBi)); t.toiDaBi = ch.toiDaBi;
  t.biMoi = bi.filter(function (o) { return !o.DaXem; }).map(function (o) { return { ten: ten(o.TuMa), kq: o.KetQua, exp: Number(o.Exp) || 0, luc: o.Luc.slice(0, 16) }; });
  t.lichSu = bi.slice(0, 6).map(function (o) { return { bi: true, ten: ten(o.TuMa), kq: o.KetQua, exp: Number(o.Exp) || 0, luc: o.Luc.slice(0, 16) }; })
    .concat(danh.slice(0, 6).map(function (o) { return { bi: false, ten: ten(o.DenMa), kq: o.KetQua, exp: Number(o.Exp) || 0, luc: o.Luc.slice(0, 16) }; }))
    .sort(function (a, b) { return a.luc < b.luc ? 1 : -1; }).slice(0, 8);
  return t;
}

/** EXP kiếm khiên cho bảng EXP (đồng bộ): { ma: { exp, thang } } (người bị đánh âm). */
function kkThuongTatCa_(homNay) {
  var out = {}, th = String(homNay).slice(0, 7);
  kkDoc_().forEach(function (o) {
    var v = Number(o.Exp) || 0; if (o.Loai !== 'tc' || !v) return;
    [[o.TuMa, v], [o.DenMa, -v]].forEach(function (p) {
      var x = out[p[0]] = out[p[0]] || { exp: 0, thang: 0 };
      x.exp += p[1]; if (o.Ngay.slice(0, 7) === th) x.thang += p[1];
    });
  });
  return out;
}

/* ===== ModLeoThap.gs ===== */
/** Leo tháp kiến thức (tiền tố lt) – chỉ có giao diện ở bản beta.
    Mỗi tuần 1 bộ câu CHUNG cho cả trung tâm: 4 tầng (lớp 6 → 9), mỗi tầng 12 câu trắc nghiệm, chia đều Lý / Hoá / Sinh.
    Đúng từ 8/12 thì lên tầng trên. Mỗi em 1 lượt mỗi tuần. Không gửi đáp án về máy. 
    Thưởng EXP theo số tầng đã qua trong tuần: 5 / 10 / 15 / 20 (không cộng dồn, không ăn vào trần ngày).
    Xếp hạng: tầng đã qua → tổng câu đúng → thời gian làm. */
var LT_DE_TAB = 'LeoThapDe', LT_DE_HEAD = ['Tuan', 'De', 'TaoLuc'];
var LT_TAB = 'LeoThap', LT_HEAD = ['Khoa', 'Tuan', 'Ma', 'Qua', 'Dung', 'Giay', 'Tang', 'MoLuc', 'Xong', 'KetQua'];
var LT_EXP = [0, 5, 10, 15, 20];
var LT_VANG = [0, 5, 15, 30, 50];   /* tổng vàng theo số tầng đã qua: tầng sau thêm 10, 15, 20 */
var LT_KHOI = ['6', '7', '8', '9'], LT_SO = 12, LT_DAT = 8, LT_MON = ['Vật lý', 'Hoá học', 'Sinh học'];

function ltTuan_(ngay) {
  var d = new Date((ngay || homNay_()) + 'T00:00:00Z');
  d.setUTCDate(d.getUTCDate() - (d.getUTCDay() + 6) % 7);
  return d.toISOString().slice(0, 10);
}
/* câu dính lời giải của câu tự luận (như Q2797) thì không đưa vào tháp */
function ltHopLe_(c) {
  return String(c.Bat).toUpperCase() !== 'FALSE' && c.Loai === 'TN' && !/Đáp án[\s\S]*a\)/.test(String(c.LoiGiai || ''));
}
function ltChonDe_(bank, rnd) {
  var tron = function (a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rnd() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; };
  return LT_KHOI.map(function (k) {
    var kho = bank.filter(function (c) { return ltHopLe_(c) && String(c.Lop || '').trim() === k; });
    var theoMon = LT_MON.map(function (m) { return tron(kho.filter(function (c) { return monCau_(c) === m; })); });
    var ra = [];
    for (var v = 0; ra.length < LT_SO && v < kho.length; v++) theoMon.forEach(function (ds) { if (ds[v] && ra.length < LT_SO) ra.push(String(ds[v].MaCau)); });
    return ra;
  });
}
function ltDoc_(tab, head) {
  return modTtDoc_(tab, head.length).map(function (r, i) {
    var o = { dong: i + 2 };
    head.forEach(function (h, k) { o[h] = String(r[k] == null ? '' : r[k]); });
    return o;
  });
}
function ltGhi_(tab, head, o) {
  var sh = modTtTaoTab_(tab, head, null), dong = o.dong || sh.getLastRow() + 1;
  sh.getRange(dong, 1, 1, head.length).setNumberFormat('@').setValues([head.map(function (h) { return o[h] == null ? '' : String(o[h]); })]);
  o.dong = dong;
}
/** Bộ câu của tuần: tạo 1 lần rồi dùng chung. Gọi trong Lock. */
function ltDeTuan_(tuan) {
  modTtTaoTab_(LT_DE_TAB, LT_DE_HEAD, null);
  var x = ltDoc_(LT_DE_TAB, LT_DE_HEAD).filter(function (o) { return o.Tuan === tuan; })[0];
  if (x) return JSON.parse(x.De);
  var de = ltChonDe_(nganHang_(), Math.random);
  if (de.some(function (t) { return t.length < LT_SO; })) throw new Error('Kho đề chưa đủ câu để mở tháp tuần này.');
  ltGhi_(LT_DE_TAB, LT_DE_HEAD, { Tuan: tuan, De: JSON.stringify(de), TaoLuc: gioNay_() });
  return de;
}
function ltCauTang_(ds) {
  var theo = {};
  nganHang_().forEach(function (c) { theo[String(c.MaCau)] = c; });
  return ds.map(function (m) {
    var c = theo[m];
    if (!c) return { maCau: m, de: '(Câu này đã được gỡ, em chọn đáp án bất kỳ, câu vẫn được tính đúng.)', luaChon: ['Đã hiểu'], anh: [], mon: '' };
    return { maCau: m, de: c.De, luaChon: c.LuaChon ? JSON.parse(c.LuaChon) : [], anh: c.Anh ? String(c.Anh).split(';') : [], mon: monCau_(c) };
  });
}
function ltXepHang_(luot, ma) {
  var ds = luot.filter(function (o) { return o.KetQua && o.KetQua !== '[]' && !/^TN\d/.test(o.Ma); });
  ds.sort(function (a, b) { return (b.Qua - a.Qua) || (b.Dung - a.Dung) || (a.Giay - b.Giay); });
  var dong = function (o, i) {
    var h = timHs_(o.Ma);
    return { hang: i + 1, ten: h ? modTtTenNgan_(h.hoTen) : o.Ma, lop: h ? h.lop : '', qua: Number(o.Qua), dung: Number(o.Dung), giay: Number(o.Giay), toi: o.Ma === ma };
  };
  var ra = ds.slice(0, 10).map(dong);
  ds.forEach(function (o, i) { if (i >= 10 && o.Ma === ma) ra.push(dong(o, i)); });
  return ra;
}
function ltTraVe_(hs, tuan, luot, cauTang) {
  var o = luot.filter(function (x) { return x.Tuan === tuan && x.Ma === hs.ma; })[0];
  return {
    tuan: tuan, soCau: LT_SO, dat: LT_DAT,
    luot: o ? { tang: Number(o.Tang), qua: Number(o.Qua), dung: Number(o.Dung), giay: Number(o.Giay), xong: o.Xong === '1', ketQua: JSON.parse(o.KetQua || '[]') } : null,
    cau: cauTang || null,
    bxh: ltXepHang_(luot.filter(function (x) { return x.Tuan === tuan; }), hs.ma)
  };
}
function ltLuot_() { modTtTaoTab_(LT_TAB, LT_HEAD, null); return ltDoc_(LT_TAB, LT_HEAD); }

function modLt(token) {
  var hs = auth_(token);
  return ltTraVe_(hs, ltTuan_(), ltLuot_(), null);
}
/** Vào tháp hoặc làm tiếp tầng đang dở → trả 12 câu (không kèm đáp án). Đồng hồ tính từ lần mở đầu tiên của tầng. */
function modLtVao(token) {
  var hs = auth_(token);
  chanGioHoc_(hs);
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var tuan = ltTuan_(), de = ltDeTuan_(tuan), luot = ltLuot_();
    var o = luot.filter(function (x) { return x.Tuan === tuan && x.Ma === hs.ma; })[0];
    if (o && o.Xong === '1') throw new Error('Tuần này em đã leo xong rồi, thứ Hai tuần sau có tháp mới.');
    if (!o) { o = { Khoa: tuan + '|' + hs.ma, Tuan: tuan, Ma: hs.ma, Qua: '0', Dung: '0', Giay: '0', Tang: '1', MoLuc: '', Xong: '', KetQua: '[]' }; luot.push(o); }
    if (!o.MoLuc) { o.MoLuc = String(Date.now()); ltGhi_(LT_TAB, LT_HEAD, o); }
    var ra = ltTraVe_(hs, tuan, luot, ltCauTang_(de[Number(o.Tang) - 1]));
    ra.daQua = Number(o.Giay) + Math.max(0, Math.floor((Date.now() - Number(o.MoLuc)) / 1000));   /* tổng thời gian đã dùng, khớp bảng xếp hạng */
    return ra;
  } finally { lock.releaseLock(); }
}
/** traLoi = ['A','C',…] theo đúng thứ tự câu của tầng. */
function modLtNop(token, tuan, tang, traLoi, roi) {
  var hs = auth_(token);
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var luot = ltLuot_();
    var o = luot.filter(function (x) { return x.Tuan === tuan && x.Ma === hs.ma; })[0];
    if (!o || o.Xong === '1' || Number(o.Tang) !== Number(tang) || !o.MoLuc) throw new Error('Tầng này đã nộp rồi, em mở lại tháp nhé.');
    var ds = ltDeTuan_(tuan)[Number(tang) - 1], theo = {}, dung = 0, mon = {};
    nganHang_().forEach(function (c) { theo[String(c.MaCau)] = c; });
    ds.forEach(function (m, i) {
      var c = theo[m], ok = !c || chamCau_(c, (traLoi || [])[i]) === 1, k = c ? monCau_(c) : 'Khác';
      if (!mon[k]) mon[k] = [0, 0];
      mon[k][1]++;
      if (ok) { mon[k][0]++; dung++; }
    });
    var kq = JSON.parse(o.KetQua || '[]');
    kq.push({ tang: Number(tang), dung: dung, mon: mon, ngay: homNay_(), roi: Math.max(0, Math.min(99, Number(roi) || 0)) });
    var len = dung >= LT_DAT;
    o.KetQua = JSON.stringify(kq);
    o.Dung = String(Number(o.Dung) + dung);
    o.Giay = String(Number(o.Giay) + Math.max(1, Math.round((Date.now() - Number(o.MoLuc)) / 1000)));
    if (len) o.Qua = String(Number(tang));
    if (len && Number(tang) < LT_KHOI.length) { o.Tang = String(Number(tang) + 1); o.MoLuc = ''; } else o.Xong = '1';
    ltGhi_(LT_TAB, LT_HEAD, o);
    var r = ltTraVe_(hs, tuan, luot, null);
    var them = len ? LT_EXP[Number(tang)] - LT_EXP[Number(tang) - 1] : 0;
    if (them) try { thdCongExp_(hs.ma, them); } catch (e) { Logger.log('Leo tháp EXP: ' + e.message); }
    r.vua = { tang: Number(tang), dung: dung, len: len, exp: them, vang: len ? LT_VANG[Number(tang)] - LT_VANG[Number(tang) - 1] : 0 };
    return r;
  } finally { lock.releaseLock(); }
}

/** Giáo viên: bảng đầy đủ của 1 tuần (truoc = true → tuần trước). */
function modLtGv(token, truoc) {
  gvAuth_(token);
  var d = new Date(ltTuan_() + 'T00:00:00Z');
  if (truoc) d.setUTCDate(d.getUTCDate() - 7);
  var tuan = d.toISOString().slice(0, 10);
  var ds = ltLuot_().filter(function (o) { return o.Tuan === tuan && !/^TN\d/.test(o.Ma); });
  ds.sort(function (a, b) { return (b.Qua - a.Qua) || (b.Dung - a.Dung) || (a.Giay - b.Giay); });
  return {
    tuan: tuan, soCau: LT_SO,
    ds: ds.map(function (o, i) {
      var h = timHs_(o.Ma);
      return { hang: i + 1, ten: h ? h.hoTen : o.Ma, lop: h ? h.lop : '', qua: Number(o.Qua), dung: Number(o.Dung), giay: Number(o.Giay), xong: o.Xong === '1',
        tang: JSON.parse(o.KetQua || '[]').map(function (t) { return t.dung; }),
        roi: JSON.parse(o.KetQua || '[]').reduce(function (s, t) { return s + (t.roi || 0); }, 0) };
    })
  };
}

/** Vàng Leo tháp của 1 em (tính lại từ các lượt, không lưu riêng; cộng vào vàng tặng ở avHs_, không tính trần ngày). */
function ltVang_(ma) {
  return ltDoc_(LT_TAB, LT_HEAD).reduce(function (s, o) { return o.Ma === ma ? s + (LT_VANG[Number(o.Qua) || 0] || 0) : s; }, 0);
}

/** EXP Leo tháp cho bảng EXP (đồng bộ tính lại từ đầu từ các lượt, mỗi em mỗi tuần 1 dòng nên không cộng trùng). */
function ltThuongTatCa_(homNay) {
  var out = {}, th = String(homNay).slice(0, 7);
  ltDoc_(LT_TAB, LT_HEAD).forEach(function (o) {
    if (!o.Ma) return;
    JSON.parse(o.KetQua || '[]').forEach(function (t) {
      if (!(t.tang <= Number(o.Qua))) return;
      var v = LT_EXP[t.tang] - LT_EXP[t.tang - 1], ngay = t.ngay || (o.Tuan > '2027-01-02' ? o.Tuan : '2027-01-02');
      var x = out[o.Ma] = out[o.Ma] || { exp: 0, thang: 0 };
      x.exp += v; if (ngay.slice(0, 7) === th) x.thang += v;
    });
  });
  return out;
}

/* ===== ModLoiNhan.gs ===== */
/* ================= Lời nhắn của thầy cô gửi riêng từng em =================
   Tab LoiNhan: Ma, MaHS, Lop, NoiDung, GiaoVien, ThoiGian, Nguon, DaXem
   - lnThem_: ghi lời nhắn (vd sau khi cộng điểm quiz: em bỏ nhiều câu vì mạng yếu) + báo về máy em nếu em bật thông báo.
   - modDuLieuLoiNhan_: em thấy lời nhắn chưa đọc ở màn Tôi. modLoiNhanDaXem: em bấm "Con hiểu rồi". */

var LN_HEAD = ['Ma', 'MaHS', 'Lop', 'NoiDung', 'GiaoVien', 'ThoiGian', 'Nguon', 'DaXem'];
if (typeof HEADERS !== 'undefined') HEADERS.LoiNhan = LN_HEAD;

function lnDamBao_() {
  var ss = SpreadsheetApp.getActive();
  if (ss.getSheetByName('LoiNhan')) return;
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    if (ss.getSheetByName('LoiNhan')) return;
    var sh = ss.insertSheet('LoiNhan');
    sh.getRange(1, 1, 1, LN_HEAD.length).setValues([LN_HEAD]);
    try { sh.setFrozenRows(1); } catch (e) { }
  } finally { lock.releaseLock(); }
}

/** ds: [{ ma, noiDung }] → số lời nhắn đã ghi. Gọi trong khoá của hàm ghi (không tự khoá lại). */
function lnThem_(ds, lop, gv, nguon) {
  var gio = gioNay_(), hang = [];
  (ds || []).forEach(function (x) {
    var nd = String(x && x.noiDung || '').replace(/\s+/g, ' ').trim().slice(0, 700);
    if (x && x.ma && nd) hang.push(['N' + Utilities.getUuid().replace(/-/g, '').slice(0, 10), String(x.ma), lop, nd, gv || '', gio, nguon || '', '']);
  });
  if (!hang.length) return 0;
  var sh = SpreadsheetApp.getActive().getSheetByName('LoiNhan');
  sh.getRange(sh.getLastRow() + 1, 1, hang.length, LN_HEAD.length).setValues(hang);
  if (typeof tbThem_ === 'function') hang.forEach(function (r) {
    try { tbThem_([r[1]], { tieuDe: '💬 Lời nhắn của ' + (gv ? 'cô ' + gv : 'thầy cô'), noiDung: r[3].slice(0, 140), loai: 'loinhan', tag: 'loinhan' }); } catch (e) { }
  });
  return hang.length;
}

/** Giáo viên tự gõ tin nhắn ở bảng cộng/trừ điểm. dsMa: mã học sinh, hoặc ['*LOP*'] = cả lớp. → { so } */
function gvGuiTin(token, lop, dsMa, noiDung) {
  var a = gvAuth_(token);
  lop = ddLopCuaGv_(a, lop);
  noiDung = String(noiDung || '').replace(/\s+/g, ' ').trim();
  if (!noiDung) throw new Error('Thầy cô gõ tin nhắn trước nhé.');
  if (noiDung.length > 500) throw new Error('Tin nhắn tối đa 500 kí tự.');
  dsMa = Array.isArray(dsMa) ? dsMa.map(String) : [];
  if (!dsMa.length) throw new Error('Chưa chọn học sinh.');
  var hsLop = ddHsLop_(lop), ma;
  if (dsMa.indexOf(DD_LOP_CA) >= 0) ma = hsLop.map(function (h) { return h.ma; });
  else ma = dsMa.map(function (m) {
    if (!hsLop.some(function (h) { return h.ma === m; })) throw new Error('Mã ' + m + ' không thuộc lớp ' + lop + '.');
    return m;
  });
  lnDamBao_();
  var lock = LockService.getScriptLock(); lock.waitLock(20000);
  try { return { so: lnThem_(ma.map(function (m) { return { ma: m, noiDung: noiDung }; }), lop, a.ten, 'gv') }; } finally { lock.releaseLock(); }
}

function lnDoc_() {
  if (!SpreadsheetApp.getActive().getSheetByName('LoiNhan')) return [];
  return docBang_('LoiNhan');
}

function modDuLieuLoiNhan_(hs) {
  var tu = (function () { var t = new Date(homNay_() + 'T00:00:00Z'); t.setUTCDate(t.getUTCDate() - 30); return t.toISOString().slice(0, 10); })();
  var ds = lnDoc_().filter(function (r) { return String(r[1]) === hs.ma && !String(r[7] || '') && String(r[5]).slice(0, 10) >= tu; })
    .sort(function (a, b) { return String(a[5]) < String(b[5]) ? 1 : -1; }).slice(0, 10)
    .map(function (r) { return { ma: String(r[0]), noiDung: String(r[3]), gv: String(r[4]), ngay: String(r[5]).slice(0, 10), nguon: String(r[6]) }; });
  lnGanCau_(ds);
  return { ds: ds };
}

/** Lời nhắn trả lời khiếu nại (nguồn "khieunai:<mã câu>"): gửi kèm cả câu hỏi để em xem lại. */
function lnGanCau_(ds) {
  var can = ds.filter(function (x) { return x.nguon.indexOf('khieunai:') === 0; });
  if (!can.length || typeof nganHang_ !== 'function') return;
  var theoMa = {}; nganHang_().forEach(function (c) { theoMa[String(c.MaCau)] = c; });
  can.forEach(function (x) {
    var c = theoMa[x.nguon.slice(9)];
    x.nguon = 'khieunai';
    if (!c) return;
    var lc = []; try { lc = JSON.parse(c.LuaChon || '[]'); } catch (e) { }
    if (!(lc instanceof Array)) lc = [];
    x.cau = { loai: String(c.Loai || ''), de: String(c.De || ''), luaChon: lc, dapAn: kdChuTraLoi_(c, c.DapAn), loiGiai: String(c.LoiGiai || ''), anh: String(c.Anh || '') };
  });
}

function modLoiNhanDaXem(token, ma) {
  var hs = auth_(token);
  ma = String(ma || '');
  var sh = SpreadsheetApp.getActive().getSheetByName('LoiNhan');
  if (!sh) return { ok: true };
  var ds = docBang_('LoiNhan');
  for (var i = 0; i < ds.length; i++) {
    if (String(ds[i][1]) === hs.ma && (!ma || String(ds[i][0]) === ma) && !String(ds[i][7] || '')) sh.getRange(i + 2, 8).setValue(gioNay_());
  }
  return { ok: true };
}

/* ===== ModNopVo.gs ===== */
/* ================= Nộp vở ghi / BTVN bằng ảnh chụp =================
   Tab BangBuoi: mỗi buổi cô mở 1 dòng (Lop, Ngay yyyy-mm-dd, Loai vo|btvn, Anh JSON đường dẫn ảnh bảng / phiếu,
     NoiDung chữ AI chép lại từ ảnh bảng, TaoLuc, GV).
   Tab NopVo: mỗi em 1 dòng cho mỗi (lớp, ngày, loại); nộp lại thì thay dòng cũ.
     TrangThai: dat (đạt) | chuaDat (AI trả về, em chụp lại) | cho (chờ cô xem: hết lượt AI / chưa có khoá) | khongDat (cô trả về).
   Ảnh lưu ở kho Supabase riêng tư "anh-vo"; dich-vu.mjs tải ảnh, gọi Gemini rồi gọi nvKiemNop_ / nvGhiNop_ ở đây.
   Lớp bật: CauHinh NOP_VO_LOP (khớp đuôi tên lớp như LOP_BO_BTVN_VO; '*' = mọi lớp).
   EXP: khi đồng bộ, bài đạt / chờ cô được thêm vào vở ghi, BTVN của tháng (nvGopHocTap_) nếu Sheet lớp chưa ghi buổi đó. */

var NV_TAB = 'NopVo', NV_HEAD = ['Id', 'MaHS', 'Lop', 'Ngay', 'Loai', 'Anh', 'TrangThai', 'TiLe', 'LyDo', 'NopLuc', 'DuyetLuc', 'NguoiDuyet', 'Co', 'MaAnh', 'NopDau', 'SachDep'];
var NV_BANG = 'BangBuoi', NV_BANG_HEAD = ['Lop', 'Ngay', 'Loai', 'Anh', 'NoiDung', 'TaoLuc', 'GV'];
var NV_LOAI = { vo: 'Vở ghi', btvn: 'BTVN' };
if (typeof HEADERS !== 'undefined') { HEADERS[NV_TAB] = NV_HEAD; HEADERS[NV_BANG] = NV_BANG_HEAD; }

function nvCfg_() { try { return docCauHinh_(); } catch (e) { return {}; } }
function nvSo_(cfg, k, md) { var v = Number(cfg[k]); return cfg[k] === '' || cfg[k] == null || isNaN(v) ? md : v; }
function nvGon_(s) { return boDau_(s).replace(/\s+/g, ''); }

/** Lớp có bật nộp vở bằng ảnh không. Thuần (cfg truyền vào). */
function nvBat_(lop, cfg) {
  var ds = String((cfg || {}).NOP_VO_LOP || '').split(',').map(function (x) { return nvGon_(x); }).filter(String);
  if (!ds.length || !lop) return false;
  if (ds.indexOf('*') >= 0) return true;
  var k = nvGon_(lop);
  return ds.some(function (d) { return k.slice(-d.length) === d; });
}

function nvNgay_(s) { return /^\d{4}-\d{2}-\d{2}$/.test(String(s || '')) ? String(s) : ''; }
function nvLoai_(s) { s = String(s || ''); if (!NV_LOAI[s]) throw new Error('Loại bài không hợp lệ.'); return s; }
function nvJson_(s, md) { try { var v = JSON.parse(String(s || '')); return v == null ? md : v; } catch (e) { return md; } }
function nvLechNgay_(ngay, n) { var t = new Date(ngay + 'T00:00:00Z'); t.setUTCDate(t.getUTCDate() + n); return t.toISOString().slice(0, 10); }

function nvTab_(ten, dau) {
  var ss = SpreadsheetApp.getActive(), sh = ss.getSheetByName(ten);
  if (!sh) { sh = ss.insertSheet(ten); sh.getRange(1, 1, 1, dau.length).setValues([dau]); }
  return sh;
}
function nvDoc_(ten) {
  var sh = SpreadsheetApp.getActive().getSheetByName(ten);
  if (!sh || sh.getLastRow() < 2) return [];
  return sh.getRange(2, 1, sh.getLastRow() - 1, HEADERS[ten].length).getValues();
}

function nvBuoiTuDong_(r) { return { lop: String(r[0]), ngay: String(r[1]), loai: String(r[2]), anh: nvJson_(r[3], []), noiDung: String(r[4] || ''), taoLuc: String(r[5] || ''), gv: String(r[6] || '') }; }
function nvNopTuDong_(r) {
  return { id: String(r[0]), ma: String(r[1]), lop: String(r[2]), ngay: String(r[3]), loai: String(r[4]), anh: nvJson_(r[5], []),
    tt: String(r[6] || ''), tiLe: r[7] === '' || r[7] == null ? null : Number(r[7]), lyDo: String(r[8] || ''),
    nopLuc: String(r[9] || ''), duyetLuc: String(r[10] || ''), nguoiDuyet: String(r[11] || ''),
    co: nvJson_(r[12], []), maAnh: nvJson_(r[13], []), nopDau: String(r[14] || r[9] || ''), sachDep: String(r[15]) === '1' };
}

/** Các lớp đang bật của 1 em. */
function nvLopEm_(hs, cfg) {
  return (hs.lops && hs.lops.length ? hs.lops : [hs.lop]).filter(function (l) { return nvBat_(l, cfg); });
}

/** Dữ liệu phía học sinh: các buổi đang mở (trong NOP_VO_SO_NGAY ngày) + bài đã nộp. */
function nvCuaEm_(hs) {
  var cfg = nvCfg_(), lops = nvLopEm_(hs, cfg);
  if (!lops.length) return { bat: false };
  var tu = nvLechNgay_(homNay_(), -nvSo_(cfg, 'NOP_VO_SO_NGAY', 10));
  var buoi = nvDoc_(NV_BANG).map(nvBuoiTuDong_).filter(function (b) {
    return b.ngay >= tu && b.ngay <= homNay_() && lops.some(function (l) { return lopBang_(l, b.lop); });
  }).sort(function (a, b) { return a.ngay < b.ngay ? 1 : a.ngay > b.ngay ? -1 : (a.loai < b.loai ? 1 : -1); });
  var nop = {};
  nvDoc_(NV_TAB).forEach(function (r) {
    if (String(r[1]) !== String(hs.ma)) return;
    var x = nvNopTuDong_(r);
    nop[x.lop + '|' + x.ngay + '|' + x.loai] = { tt: x.tt, tiLe: x.tiLe, lyDo: x.lyDo, nopLuc: x.nopLuc, soAnh: x.anh.length, coDuyet: !!x.nguoiDuyet };
  });
  return {
    bat: true, toiDa: nvSo_(cfg, 'NOP_VO_SO_ANH', 6),
    buoi: buoi.slice(0, 12).map(function (b) { var k = b.lop + '|' + b.ngay + '|' + b.loai; return { lop: b.lop, ngay: b.ngay, loai: b.loai, coBang: b.anh.length > 0, nop: nop[k] || null }; })
  };
}
function modDuLieuNopVo_(hs) { return nvCuaEm_(hs); }
function modNopVoDs(token) { return nvCuaEm_(auth_(token)); }

/** dich-vu gọi trước khi lưu ảnh: kiểm em, buổi; trả nội dung bảng để AI so. */
function nvKiemNop_(token, lop, ngay, loai) {
  var hs = auth_(token), cfg = nvCfg_();
  ngay = nvNgay_(ngay); loai = nvLoai_(loai);
  if (!ngay) throw new Error('Ngày không hợp lệ.');
  if (!nvBat_(lop, cfg) || !hsCoLop_(hs, lop)) throw new Error('Lớp này chưa bật nộp vở bằng ảnh.');
  var b = nvDoc_(NV_BANG).map(nvBuoiTuDong_).filter(function (x) { return lopBang_(x.lop, lop) && x.ngay === ngay && x.loai === loai; })[0];
  if (!b) throw new Error('Cô chưa mở buổi này.');
  var cu = nvDoc_(NV_TAB).map(nvNopTuDong_).filter(function (x) { return x.ma === String(hs.ma) && lopBang_(x.lop, lop) && x.ngay === ngay && x.loai === loai; })[0];
  if (cu && cu.tt === 'dat' && cu.nguoiDuyet) throw new Error('Cô đã duyệt bài này rồi, em không sửa được nữa.');
  return {
    ma: String(hs.ma), hoTen: String(hs.hoTen || ''), lop: b.lop, ngay: ngay, loai: loai,
    noiDung: b.noiDung, anhBang: b.anh, toiDa: nvSo_(cfg, 'NOP_VO_SO_ANH', 6),
    nguong: loai === 'vo' ? nvSo_(cfg, 'NOP_VO_NGUONG_VO', 70) : nvSo_(cfg, 'NOP_VO_NGUONG_BTVN', 80),
    moHinh: String(cfg.NOP_VO_MO_HINH || 'gemini-flash-lite-latest'),
    gioCu: nvSo_(cfg, 'NOP_VO_GIO_CU', 48), anhCu: nvAnhCu_(hs.ma, b.lop, ngay)
  };
}

/** Ghi bài nộp (thay dòng cũ cùng lớp – ngày – loại). kq = { tt, tiLe, lyDo }. */
/** Chống gian lận: em khác cùng lớp đã nộp ảnh gần giống hệt (mã ảnh dHash 64 ký tự hex = 256 bit, lệch ≤ 8 bit) trong 21 ngày → tên các em đó. */
function nvTrungAnh_(ma, lop, hashes) {
  hashes = (hashes || []).filter(function (h) { return /^[0-9a-f]{64}$/.test(h); });
  if (!hashes.length) return [];
  var tu = nvLechNgay_(homNay_(), -21), ten = {};
  var lech = function (a, b) { var n = 0; for (var i = 0; i < 64; i += 4) { var x = parseInt(a.substr(i, 4), 16) ^ parseInt(b.substr(i, 4), 16); while (x) { n += x & 1; x >>= 1; } } return n; };
  nvDoc_(NV_TAB).map(nvNopTuDong_).forEach(function (x) {
    if (x.ma === String(ma) || !lopBang_(x.lop, lop) || x.ngay < tu) return;
    if (x.maAnh.some(function (h) { return /^[0-9a-f]{64}$/.test(h) && hashes.some(function (k) { return lech(h, k) <= 8; }); })) {
      var h = timHs_(x.ma); ten[x.ma] = h ? h.hoTen : x.ma;
    }
  });
  return Object.keys(ten).map(function (k) { return ten[k]; });
}
/** Ảnh vở đã đạt gần nhất của em (buổi khác) để máy so nét chữ. */
function nvAnhCu_(ma, lop, ngay) {
  var ds = nvDoc_(NV_TAB).map(nvNopTuDong_).filter(function (x) { return x.ma === String(ma) && lopBang_(x.lop, lop) && x.ngay !== ngay && x.tt === 'dat' && x.anh.length && !/\.pdf$/i.test(x.anh[0]); })
    .sort(function (a, b) { return a.ngay < b.ngay ? 1 : -1; });
  return ds.length ? ds[0].anh[0] : '';
}

function nvGhiNop_(ma, lop, ngay, loai, anh, kq) {
  var tt = { dat: 1, chuaDat: 1, cho: 1 }[kq && kq.tt] ? kq.tt : 'cho';
  var tiLe = kq && typeof kq.tiLe === 'number' && isFinite(kq.tiLe) ? Math.max(0, Math.min(100, Math.round(kq.tiLe))) : '';
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var sh = nvTab_(NV_TAB, NV_HEAD), ds = nvDoc_(NV_TAB), dong = -1;
    for (var i = 0; i < ds.length; i++) if (String(ds[i][1]) === String(ma) && lopBang_(ds[i][2], lop) && String(ds[i][3]) === ngay && String(ds[i][4]) === loai) { dong = i + 2; break; }
    var id = dong > 0 ? String(ds[dong - 2][0]) : 'NV' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
    var hang = [id, String(ma), lop, ngay, loai, JSON.stringify(anh || []), tt, tiLe, String((kq && kq.lyDo) || '').slice(0, 300), gioNay_(), '', '',
      kq && kq.co ? JSON.stringify(kq.co.slice(0, 6)) : (dong > 0 ? String(ds[dong - 2][12] || '') : '[]'),
      kq && kq.maAnh ? JSON.stringify(kq.maAnh.slice(0, 8)) : (dong > 0 ? String(ds[dong - 2][13] || '') : '[]'),
      dong > 0 && (ds[dong - 2][14] || ds[dong - 2][9]) ? String(ds[dong - 2][14] || ds[dong - 2][9]) : gioNay_(),
      kq && typeof kq.sachDep === 'boolean' ? (kq.sachDep && loai === 'vo' ? '1' : '') : (dong > 0 ? String(ds[dong - 2][15] || '') : '')];
    if (dong > 0) sh.getRange(dong, 1, 1, NV_HEAD.length).setNumberFormat('@').setValues([hang]);
    else sh.getRange(sh.getLastRow() + 1, 1, 1, NV_HEAD.length).setNumberFormat('@').setValues([hang]);
    if (typeof tdSauNopBai_ === 'function') tdSauNopBai_(String(ma));   /* cộng / gỡ điểm lớp nộp vở */
    return { id: id, tt: tt, tiLe: tiLe === '' ? null : tiLe, lyDo: hang[8], sachDep: hang[15] === '1', muon: String(hang[14]) > ngay + ' 23:59:59' };
  } finally { lock.releaseLock(); }
}

/* ---------- Giáo viên ---------- */

function nvGvLop_(token, lop) {
  var a = gvAuth_(token), l = ddLopCuaGv_(a, lop);
  if (!nvBat_(l, nvCfg_())) throw new Error('Lớp ' + l + ' chưa bật nộp vở bằng ảnh (CauHinh NOP_VO_LOP).');
  return { gv: a.ten, lop: l };
}

/** dich-vu gọi khi cô tải ảnh bảng: kiểm quyền, trả mô hình AI. */
function nvKiemBang_(token, lop, ngay, loai) {
  var x = nvGvLop_(token, lop);
  if (!nvNgay_(ngay)) throw new Error('Ngày không hợp lệ.');
  nvLoai_(loai);
  return { gv: x.gv, lop: x.lop, moHinh: String(nvCfg_().NOP_VO_MO_HINH || 'gemini-flash-lite-latest') };
}

/** Thêm / cập nhật buổi. anh: null = giữ ảnh cũ; noiDung: null = giữ. */
function nvGhiBang_(gv, lop, ngay, loai, anh, noiDung) {
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var sh = nvTab_(NV_BANG, NV_BANG_HEAD), ds = nvDoc_(NV_BANG), dong = -1;
    for (var i = 0; i < ds.length; i++) if (lopBang_(ds[i][0], lop) && String(ds[i][1]) === ngay && String(ds[i][2]) === loai) { dong = i + 2; break; }
    var cu = dong > 0 ? nvBuoiTuDong_(ds[dong - 2]) : { anh: [], noiDung: '' };
    var moiAnh = anh == null ? cu.anh : cu.anh.concat(anh).slice(-6);
    var hang = [lop, ngay, loai, JSON.stringify(moiAnh), noiDung == null ? cu.noiDung : (cu.noiDung && anh && cu.anh.length ? cu.noiDung + '\n' : '') + String(noiDung).slice(0, 8000), gioNay_(), gv];
    if (dong > 0) sh.getRange(dong, 1, 1, NV_BANG_HEAD.length).setNumberFormat('@').setValues([hang]);
    else sh.getRange(sh.getLastRow() + 1, 1, 1, NV_BANG_HEAD.length).setNumberFormat('@').setValues([hang]);
    return { lop: lop, ngay: ngay, loai: loai, soAnh: moiAnh.length, coChu: !!hang[4] };
  } finally { lock.releaseLock(); }
}

/** Ảnh bảng của 1 buổi (dich-vu đọc lại chữ). */
function nvBangCua_(token, lop, ngay, loai) {
  var x = nvGvLop_(token, lop);
  var b = nvDoc_(NV_BANG).map(nvBuoiTuDong_).filter(function (y) { return lopBang_(y.lop, x.lop) && y.ngay === ngay && y.loai === loai; })[0];
  if (!b) throw new Error('Không thấy buổi này.');
  return { gv: x.gv, lop: x.lop, anh: b.anh, moHinh: String(nvCfg_().NOP_VO_MO_HINH || 'gemini-flash-lite-latest') };
}

/** Cô sửa buổi: o = { xoaAnh: số thứ tự ảnh bảng cần xoá } hoặc { noiDung: chữ bảng đã sửa }. */
function gvNopVoSuaBang(token, lop, ngay, loai, o) {
  var x = nvGvLop_(token, lop); o = o || {};
  var sh = nvTab_(NV_BANG, NV_BANG_HEAD), ds = nvDoc_(NV_BANG);
  for (var i = 0; i < ds.length; i++) if (lopBang_(ds[i][0], x.lop) && String(ds[i][1]) === ngay && String(ds[i][2]) === loai) {
    var b = nvBuoiTuDong_(ds[i]);
    if (typeof o.xoaAnh === 'number') { b.anh.splice(o.xoaAnh, 1); sh.getRange(i + 2, 4).setValue(JSON.stringify(b.anh)); if (!b.anh.length) sh.getRange(i + 2, 5).setValue(''); }
    if (typeof o.noiDung === 'string') sh.getRange(i + 2, 5).setValue(o.noiDung.slice(0, 8000));
    return { ok: true, soAnh: b.anh.length };
  }
  throw new Error('Không thấy buổi này.');
}

/** Cô xoá buổi (bài em đã nộp vẫn giữ). */
function gvNopVoXoaBuoi(token, lop, ngay, loai) {
  var x = nvGvLop_(token, lop);
  var sh = nvTab_(NV_BANG, NV_BANG_HEAD), ds = nvDoc_(NV_BANG);
  for (var i = 0; i < ds.length; i++) if (lopBang_(ds[i][0], x.lop) && String(ds[i][1]) === ngay && String(ds[i][2]) === loai) { sh.deleteRow(i + 2); return { ok: true }; }
  throw new Error('Không thấy buổi này.');
}

/** Mở buổi không cần ảnh bảng (AI chỉ kiểm ảnh rõ, đúng chiều). */
function gvNopVoMoBuoi(token, lop, ngay, loai) {
  var x = nvGvLop_(token, lop);
  ngay = nvNgay_(ngay); loai = nvLoai_(loai);
  if (!ngay) throw new Error('Ngày không hợp lệ.');
  return nvGhiBang_(x.gv, x.lop, ngay, loai, null, null);
}

/** Danh sách học sinh đang học của lớp. */
function nvHsLop_(lop) {
  return docBang_(TAB.HS).filter(function (r) {
    if (!r[0] || /nghỉ|gộp/i.test(String(r[5]))) return false;
    var cac = String(r[7] || r[2]).split(',').map(function (x) { return x.trim(); });
    return cac.some(function (l) { return lopBang_(l, lop); });
  }).map(function (r) { return { ma: String(r[0]), hoTen: String(r[1]) }; })
    .sort(function (a, b) { var x = boDau_(a.hoTen).split(' ').pop(), y = boDau_(b.hoTen).split(' ').pop(); return x < y ? -1 : x > y ? 1 : 0; });
}

/** Các buổi của lớp (mới nhất trước) kèm số em đã nộp. */
function gvNopVoBuoi(token, lop) {
  var x = nvGvLop_(token, lop), hs = nvHsLop_(x.lop), co = {};
  hs.forEach(function (h) { co[h.ma] = 1; });
  var dem = {};
  nvDoc_(NV_TAB).forEach(function (r) {
    if (!lopBang_(r[2], x.lop) || !co[String(r[1])]) return;
    var k = r[3] + '|' + r[4], d = dem[k] || (dem[k] = { dat: 0, cho: 0, chuaDat: 0, khongDat: 0 });
    d[String(r[6])] = (d[String(r[6])] || 0) + 1;
  });
  var buoi = nvDoc_(NV_BANG).map(nvBuoiTuDong_).filter(function (b) { return lopBang_(b.lop, x.lop); })
    .sort(function (a, b) { return a.ngay < b.ngay ? 1 : a.ngay > b.ngay ? -1 : (a.loai < b.loai ? 1 : -1); }).slice(0, 30)
    .map(function (b) { var d = dem[b.ngay + '|' + b.loai] || {}; return { ngay: b.ngay, loai: b.loai, soAnh: b.anh.length, coChu: !!b.noiDung, dat: d.dat || 0, cho: d.cho || 0, chuaDat: d.chuaDat || 0, khongDat: d.khongDat || 0 }; });
  return { lop: x.lop, siSo: hs.length, buoi: buoi };
}

/** Chi tiết 1 buổi: từng em + bài nộp (đường dẫn ảnh; dich-vu đổi thành link có hạn). */
function gvNopVoChiTiet(token, lop, ngay, loai) {
  var x = nvGvLop_(token, lop);
  loai = nvLoai_(loai);
  var b = nvDoc_(NV_BANG).map(nvBuoiTuDong_).filter(function (y) { return lopBang_(y.lop, x.lop) && y.ngay === ngay && y.loai === loai; })[0];
  if (!b) throw new Error('Không thấy buổi này.');
  var nop = {};
  nvDoc_(NV_TAB).forEach(function (r) { if (lopBang_(r[2], x.lop) && String(r[3]) === ngay && String(r[4]) === loai) { var y = nvNopTuDong_(r); nop[y.ma] = y; } });
  return {
    lop: x.lop, ngay: ngay, loai: loai, anhBang: b.anh, noiDung: b.noiDung,
    hs: nvHsLop_(x.lop).map(function (h) {
      var y = nop[h.ma];
      return { ma: h.ma, hoTen: h.hoTen, nop: y ? { id: y.id, tt: y.tt, tiLe: y.tiLe, lyDo: y.lyDo, nopLuc: y.nopLuc, anh: y.anh, nguoiDuyet: y.nguoiDuyet, co: y.co, sachDep: y.sachDep } : null };
    })
  };
}

/** Cô duyệt: tt = 'dat' | 'khongDat'. */
function gvNopVoDuyet(token, id, tt, lyDo) {
  var a = gvAuth_(token);
  if (tt !== 'dat' && tt !== 'khongDat') throw new Error('Trạng thái không hợp lệ.');
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var sh = nvTab_(NV_TAB, NV_HEAD), ds = nvDoc_(NV_TAB);
    for (var i = 0; i < ds.length; i++) if (String(ds[i][0]) === String(id)) {
      ddLopCuaGv_(a, String(ds[i][2]));
      var ly = tt === 'dat' ? '' : String(lyDo || 'Cô chưa nhận bài này, em chụp lại nhé.').slice(0, 300);
      sh.getRange(i + 2, 7, 1, 6).setNumberFormat('@').setValues([[tt, ds[i][7], ly, ds[i][9], gioNay_(), a.ten]]);
      if (typeof tdSauNopBai_ === 'function') tdSauNopBai_(String(ds[i][1]));
      return { id: String(id), tt: tt };
    }
    throw new Error('Không thấy bài nộp.');
  } finally { lock.releaseLock(); }
}

/* ---------- Điểm lớp: đúng hạn +2, không nộp −2 (quy tắc NV_DUNGHAN / NV_KHONGNOP ở ModTuDong) ---------- */

/** Thuần: sự kiện điểm từ buổi + bài nộp. buoi: [{lop, ngay, loai}], nop: [{ma, lop, ngay, loai, tt, nopDau}], hsLop: {lop: [{ma}]}, homNay. */
function nvSuKienTuDuLieu_(buoi, nop, hsLop, homNay, ve) {
  var out = [], theoLop = {};
  buoi.forEach(function (b) { (theoLop[nvGon_(b.lop)] = theoLop[nvGon_(b.lop)] || []).push(b.ngay); });
  var bai = {};
  nop.forEach(function (x) { bai[x.ma + '|' + nvGon_(x.lop) + '|' + x.ngay + '|' + x.loai] = x; });
  buoi.forEach(function (b) {
    var k = nvGon_(b.lop), cacSau = (theoLop[k] || []).filter(function (n) { return n > b.ngay; }).sort(), sau = cacSau[0] || '';
    var nhan = (b.loai === 'vo' ? 'Vở ghi ' : 'BTVN ') + Number(b.ngay.slice(8)) + '/' + Number(b.ngay.slice(5, 7));
    (hsLop[k] || []).forEach(function (h) {
      var x = bai[h.ma + '|' + k + '|' + b.ngay + '|' + b.loai], co = x && (x.tt === 'dat' || x.tt === 'cho');
      var phan = b.loai + b.ngay + '@' + tdKhoaLop_(b.lop);
      if (co && x.nopDau && x.nopDau <= b.ngay + ' 23:59:59')
        out.push({ khoa: 'NV_DUNGHAN|' + h.ma + '|' + b.ngay.slice(0, 7) + '|' + phan, quyTac: 'NV_DUNGHAN', ma: h.ma, lop: b.lop, ngay: b.ngay, ghiChu: nhan + ' nộp đúng hạn' });
      /* em dùng vé pass BTVN cho buổi này: hạn lùi tới buổi sau nữa */
      var dungVe = b.loai === 'btvn' && ve && ve[h.ma + '|' + k + '|' + b.ngay], han = dungVe ? (cacSau[1] || '') : sau;
      if (!(co && x.nopDau && x.nopDau.slice(0, 10) < han) && han && han <= homNay)
        out.push({ khoa: 'NV_KHONGNOP|' + h.ma + '|' + b.ngay.slice(0, 7) + '|' + phan, quyTac: 'NV_KHONGNOP', ma: h.ma, lop: b.lop, ngay: han, ghiChu: nhan + (dungVe ? ' chưa nộp tới buổi sau nữa (đã dùng vé pass)' : ' chưa nộp tới buổi sau') });
    });
  });
  return out;
}
/** Sự kiện điểm nộp vở của các lớp đang bật (chiMa: chỉ 1 em). */
function nvSuKienDiem_(chiMa) {
  var cfg = nvCfg_();
  if (!String(cfg.NOP_VO_LOP || '').trim()) return [];
  var buoi = nvDoc_(NV_BANG).map(nvBuoiTuDong_).filter(function (b) { return nvBat_(b.lop, cfg); });
  if (!buoi.length) return [];
  var hsLop = {};
  buoi.forEach(function (b) { var k = nvGon_(b.lop); if (!hsLop[k]) hsLop[k] = nvHsLop_(b.lop).filter(function (h) { return !chiMa || h.ma === chiMa; }); });
  var nop = nvDoc_(NV_TAB).map(nvNopTuDong_).filter(function (x) { return !chiMa || x.ma === chiMa; });
  return nvSuKienTuDuLieu_(buoi, nop, hsLop, homNay_(), typeof quaDocVePass_ === 'function' ? quaDocVePass_() : {});
}

/** Cô bật / tắt "Vở sạch đẹp" cho 1 bài vở ghi (15 EXP thay 10). */
function gvNopVoSachDep(token, id, bat) {
  var a = gvAuth_(token);
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var sh = nvTab_(NV_TAB, NV_HEAD), ds = nvDoc_(NV_TAB);
    for (var i = 0; i < ds.length; i++) if (String(ds[i][0]) === String(id)) {
      ddLopCuaGv_(a, String(ds[i][2]));
      if (String(ds[i][4]) !== 'vo') throw new Error('Chỉ vở ghi mới chấm sạch đẹp.');
      sh.getRange(i + 2, 16).setNumberFormat('@').setValues([[bat ? '1' : '']]);
      return { id: String(id), sachDep: !!bat };
    }
    throw new Error('Không thấy bài nộp.');
  } finally { lock.releaseLock(); }
}

/* ---------- Gộp vào dữ liệu học tập (EXP) khi đồng bộ ---------- */

/** Bài nộp tính được (đạt / chờ cô) theo khoá ma|lớp gọn. */
function nvBaiTinh_() {
  var o = {};
  nvDoc_(NV_TAB).forEach(function (r) {
    var tt = String(r[6]);
    if (tt !== 'dat' && tt !== 'cho') return;
    var k = String(r[1]) + '|' + nvGon_(r[2]);
    (o[k] = o[k] || []).push({ ngay: String(r[3]), loai: String(r[4]), tiLe: r[7] === '' || r[7] == null ? null : Number(r[7]), muon: String(r[14] || r[9] || '') > String(r[3]) + ' 23:59:59', sachDep: String(r[15]) === '1' });
  });
  return o;
}

/** Thuần: thêm bài nộp qua app vào hs (1 tháng) nếu Sheet chưa ghi ngày đó. Trả bản sao. */
function nvGopHocTap_(hs, thang, bai) {
  if (!bai || !bai.length) return hs;
  var o = {}; Object.keys(hs).forEach(function (k) { o[k] = hs[k]; });
  o.vo = (hs.vo || []).slice(); o.btvn = (hs.btvn || []).slice();
  var ngayVo = {}, ngayBt = {};
  o.vo.forEach(function (d) { var n = tdNgayBuoi_(thang, d.ngay); if (n) ngayVo[n] = 1; });
  o.btvn.forEach(function (b) { var n = tdNgayBuoi_(thang, b.han); if (n) ngayBt[n] = 1; });
  bai.filter(function (b) { return b.ngay.slice(0, 7) === thang; }).sort(function (a, b) { return a.ngay < b.ngay ? -1 : 1; }).forEach(function (b) {
    var ngan = Number(b.ngay.slice(8, 10)) + '/' + Number(b.ngay.slice(5, 7));
    if (b.loai === 'vo' && !ngayVo[b.ngay]) { o.vo.push({ n: 'app', ngay: ngan, v: b.muon ? 'Đầy đủ, Muộn (app)' : b.sachDep ? 'Đầy đủ, Vở sạch chữ đẹp (app)' : 'Đầy đủ (app)' }); ngayVo[b.ngay] = 1; }
    if (b.loai === 'btvn' && !ngayBt[b.ngay]) {
      var pt = typeof b.tiLe === 'number' && isFinite(b.tiLe) ? b.tiLe : 100;
      o.btvn.push({ n: 'app' + b.ngay, pt: pt, ptRaw: pt + '%', han: ngan, nx: 'Nộp qua app' }); ngayBt[b.ngay] = 1;
    }
  });
  return o;
}

/* ===== ModQua.gs ===== */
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
  { lop: 'Lý 8ONL3', thu: 6, gio: '16:00', khoa: '00:00' },
  { lop: 'Hoá Sinh 8ONL1', thu: 4, gio: '20:00', khoa: '12:00' },
  { lop: 'Hoá Sinh 8ONL2', thu: 1, gio: '20:00', khoa: '12:00' },
  { lop: 'Hoá Sinh 8ONL3', thu: 3, gio: '20:00', khoa: '12:00' },
  { lop: 'Lý 9ONL1', khong: true },
  { lop: 'Hoá Sinh 9ONL1', khong: true },
  { lop: 'Hoá Sinh 9ONL4', khong: true },
  { lop: 'Hoá Sinh 9ONL5', khong: true }
];
/* Khoá game một người (Biệt đội Mèo, Thủ thành) trong giờ học: GAME_KHOA_PHUT phút kể từ giờ vào lớp (cô My yêu cầu 2/1/2027) */
var GAME_KHOA_PHUT = 90;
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

/* ===== ModQuiz.gs ===== */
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

/* ===== ModThachDau.gs ===== */
/** Mô-đun thách đấu (tiền tố thd): em A chọn 1 bạn B cùng lớp (bấm ô bạn ở tab Lớp) → A làm 10 câu → B nhận lời làm đúng 10 câu đó
    hoặc từ chối. Ai đúng nhiều hơn thắng (bằng nhau: ai nhanh hơn; bằng cả hai: hoà).
    - Thắng: TD_EXP_THANG (25). Hoà: mỗi bạn một nửa. Bị từ chối / bạn không trả lời sau TD_HAN_NGAY ngày: A nhận TD_EXP_TUCHOI (10).
    - Bị từ chối, A gửi được 1 câu trêu (chọn sẵn, không gõ tự do).
    - EXP thách đấu tính vào EXP luyện đề nhưng KHÔNG ăn vào giới hạn 30 EXP / ngày (cộng qua thdThuongTatCa_ như thưởng thử thách).
    Trạng thái: nhap (A chưa nộp) → cho (chờ B) → xong / tuchoi / het; huy (A bỏ dở quá 1 ngày). */

var THD_TAB = 'ThachDau';
var THD_HEAD = ['Ma', 'TuMa', 'DenMa', 'Lop', 'DsCau', 'TaoLuc', 'TrangThai', 'LuotTu', 'DungTu', 'GiayTu', 'LuotDen', 'DungDen', 'GiayDen',
  'KetQua', 'ThuongTu', 'ThuongDen', 'Treu', 'CapNhat', 'DaXem'];
var THD_TREU = ['Bạn sợ sao B-)', 'Không dám nhận lời à 😏', 'Hẹn bạn trận sau nha 😎', 'Mình luyện đề chờ bạn đó 💪', 'Lần sau phải đấu đó nha 🤝'];

function thdCH_() {
  var c = docCauHinh_(), so = function (k, md) { var v = Number(c[k]); return c[k] === '' || c[k] == null || !isFinite(v) ? md : v; };
  return { thang: so('TD_EXP_THANG', 25), tuChoi: so('TD_EXP_TUCHOI', 10), han: so('TD_HAN_NGAY', 3), toiDa: so('TD_TOI_DA_NGAY', 3), soCau: so('TD_SO_CAU', 10), banMoi: so('TD_EXP_BAN_MOI', 10) };
}
function thdTab_() { return modTtTaoTab_(THD_TAB, THD_HEAD, null); }
function thdDoc_() {
  return modTtDoc_(THD_TAB, THD_HEAD.length).map(function (r, i) {
    var o = { dong: i + 2 };
    THD_HEAD.forEach(function (h, k) { o[h] = r[k] instanceof Date ? Utilities.formatDate(r[k], 'Asia/Ho_Chi_Minh', 'yyyy-MM-dd HH:mm:ss') : r[k]; });
    o.Ma = String(o.Ma); o.TuMa = String(o.TuMa); o.DenMa = String(o.DenMa); o.TrangThai = String(o.TrangThai || '');
    return o;
  }).filter(function (o) { return o.Ma; });
}
function thdGhi_(o, doi) {
  var sh = SpreadsheetApp.getActive().getSheetByName(THD_TAB);
  Object.keys(doi).forEach(function (k) { o[k] = doi[k]; });
  o.CapNhat = gioNay_();
  sh.getRange(o.dong, 1, 1, THD_HEAD.length).setNumberFormat('@').setValues([THD_HEAD.map(function (h) { return o[h] == null ? '' : o[h]; })]);
}

/** Lần vào app gần nhất (ngày): mốc VAO_ (ghi khi mở app) hoặc mốc đã xem điểm DLX_. '' = chưa từng. */
function thdLanVao_(ma) {
  var p = PropertiesService.getScriptProperties(), a = String(p.getProperty('VAO_' + ma) || ''), b = String(p.getProperty('DLX_' + ma) || '').slice(0, 10);
  return a > b ? a : b;
}
function thdGhiVao_(ma) {
  var p = PropertiesService.getScriptProperties(), hn = homNay_();
  if (p.getProperty('VAO_' + ma) !== hn) p.setProperty('VAO_' + ma, hn);
}
function thdSoNgay_(a, b) { return Math.round((new Date(b + 'T00:00:00Z') - new Date(a + 'T00:00:00Z')) / 86400000); }
/** Lời nhắc cho người thách khi bạn kia ít vào app. Hàm thuần. */
function thdCanhBao_(lanVao, homNay) {
  if (!lanVao) return 'Bạn này chưa đăng nhập app lần nào, có thể sẽ không thấy lời thách đấu của em.';
  var n = thdSoNgay_(lanVao.slice(0, 10), homNay);
  return n > 5 ? 'Bạn này đã ' + n + ' ngày không vào app, có thể lâu mới thấy lời thách đấu.' : '';
}
function thdCungLop_(a, b) {
  var la = a.lops || [a.lop], lb = b.lops || [b.lop];
  return la.filter(function (x) { return x && lb.indexOf(x) >= 0; })[0] || '';
}

/** Kết quả 1 trận khi B đã nộp. Hàm thuần. → 'tu' | 'den' | 'hoa' */
function thdAiThang_(dungTu, giayTu, dungDen, giayDen) {
  dungTu = Number(dungTu) || 0; dungDen = Number(dungDen) || 0;
  if (dungTu !== dungDen) return dungTu > dungDen ? 'tu' : 'den';
  giayTu = Number(giayTu) || 0; giayDen = Number(giayDen) || 0;
  if (giayTu !== giayDen) return giayTu < giayDen ? 'tu' : 'den';
  return 'hoa';
}
function thdThuong_(kq, ch) {
  if (kq === 'tu') return [ch.thang, 0];
  if (kq === 'den') return [0, ch.thang];
  var nua = Math.round(ch.thang / 2); return [nua, nua];
}

/** Hết hạn: 'cho' quá TD_HAN_NGAY ngày → het (A được điểm mặc định); 'nhap' quá 1 ngày → huy. Gọi trong lock. */
function thdDonHan_(ds, ch) {
  var hn = homNay_();
  ds.forEach(function (o) {
    var n = thdSoNgay_(String(o.CapNhat || o.TaoLuc).slice(0, 10), hn);
    if (o.TrangThai === 'cho' && n >= ch.han) {
      thdGhi_(o, { TrangThai: 'het', ThuongTu: ch.tuChoi });
      try { tbThem_([o.TuMa], { tieuDe: '⌛ Lời thách đấu đã hết hạn', noiDung: 'Bạn ' + thdTen_(o.DenMa) + ' không nhận lời sau ' + ch.han + ' ngày. Em vẫn được +' + ch.tuChoi + ' EXP.', loai: 'td', tag: 'td' }); } catch (e) { }
    } else if (o.TrangThai === 'nhap' && n >= 1) thdGhi_(o, { TrangThai: 'huy' });
  });
}
/** Cộng ngay EXP thách đấu vào bảng Exp (đồng bộ sau sẽ tính lại từ đầu bằng thdThuongTatCa_, khớp số). Không đụng chuỗi / ngày luyện cuối. */
function thdCongExp_(ma, them) {
  var sh = SpreadsheetApp.getActive().getSheetByName(TAB.EXP); if (!sh || !them) return;
  var f = sh.getRange('A:A').createTextFinder(ma).matchEntireCell(true).findNext(); if (!f) return;
  var row = f.getRow(), v = sh.getRange(row, 1, 1, HEADERS.Exp.length).getValues()[0], heSo = soCH_(docCauHinh_(), 'CAP_HE_SO');
  var luyen = (Number(v[4]) || 0) + them, tong = Math.max(0, (Number(v[3]) || 0) + luyen + (Number(v[11]) || 0) + (Number(v[13]) || 0));
  sh.getRange(row, 5, 1, 4).setValues([[luyen, tong, capTuExp_(tong, heSo).cap, (Number(v[7]) || 0) + them]]);
}
function thdTen_(ma) { var h = timHs_(ma); return h ? modTtTenNgan_(h.hoTen) : ma; }

/* ---------- API học sinh ---------- */

/** A tạo trận với bạn denMa → { ma } rồi làm đề '@td:<ma>'. */
function modTdTao(token, denMa) {
  var hs = auth_(token), ch = thdCH_();
  chanGioHoc_(hs);
  denMa = String(denMa || '').trim().toUpperCase();
  if (!denMa || denMa === hs.ma) throw new Error('Em không thể tự thách đấu mình.');
  var ban = timHs_(denMa);
  if (!ban || /nghỉ|gộp/i.test(ban.trangThai)) throw new Error('Không tìm thấy bạn này.');
  var lop = thdCungLop_(hs, ban);
  if (!lop) throw new Error('Chỉ thách đấu được bạn cùng lớp.');
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    thdTab_();
    var ds = thdDoc_(), hn = homNay_();
    thdDonHan_(ds, ch);
    var dang = ds.filter(function (o) { return (o.TrangThai === 'nhap' || o.TrangThai === 'cho') && ((o.TuMa === hs.ma && o.DenMa === denMa) || (o.TuMa === denMa && o.DenMa === hs.ma)); })[0];
    if (dang) {
      if (dang.TrangThai === 'nhap' && dang.TuMa === hs.ma) return { ma: dang.Ma, cu: true };
      throw new Error(dang.TuMa === hs.ma ? 'Em đang chờ bạn này nhận lời rồi.' : dang.TrangThai === 'nhap' ? 'Bạn này đang làm đề thách đấu em, đợi bạn làm xong rồi nhận lời nhé!' : 'Bạn này đang thách đấu em: vào Luyện đề để nhận lời nhé!');
    }
    var homNay = ds.filter(function (o) { return o.TuMa === hs.ma && String(o.TaoLuc).slice(0, 10) === hn && o.TrangThai !== 'huy'; }).length;
    if (homNay >= ch.toiDa) throw new Error('Hôm nay em đã thách đấu đủ ' + ch.toiDa + ' lần, mai tiếp nhé!');
    var dkMax = Number(docCauHinh_()['LUYEN_DO_KHO_TOI_DA']) || 0, bank = typeof nganHangHs_ === 'function' ? nganHangHs_(hs) : nganHang_();
    if (dkMax) { var de_ = bank.filter(function (c) { return !(Number(c.DoKho) > dkMax); }); if (de_.length >= ch.soCau) bank = de_; }
    datUuTienCau_(hs.ma);
    var cau = chonCau_(bank, '', ch.soCau, Math.random);
    CAU_UU_TIEN_ = null;
    if (cau.length < 3) throw new Error('Kho đề của lớp chưa đủ câu để thách đấu.');
    var ma = 'TD' + Utilities.getUuid().replace(/-/g, '').slice(0, 8).toUpperCase(), sh = SpreadsheetApp.getActive().getSheetByName(THD_TAB), gio = gioNay_();
    var dong = { Ma: ma, TuMa: hs.ma, DenMa: denMa, Lop: lop, DsCau: cau.map(function (c) { return c.MaCau; }).join(','), TaoLuc: gio, TrangThai: 'nhap', CapNhat: gio };
    sh.getRange(sh.getLastRow() + 1, 1, 1, THD_HEAD.length).setNumberFormat('@').setValues([THD_HEAD.map(function (h) { return dong[h] == null ? '' : dong[h]; })]);
    return { ma: ma };
  } finally { lock.releaseLock(); }
}

/** layDe('@td:<ma>'): 10 câu của trận, đúng thứ tự cho cả 2 bạn. */
function thdCauDe_(hs, ma) {
  var o = thdDoc_().filter(function (x) { return x.Ma === ma; })[0];
  if (!o) throw new Error('Không tìm thấy trận thách đấu này.');
  var laTu = o.TuMa === hs.ma, laDen = o.DenMa === hs.ma;
  if (laTu && !(o.TrangThai === 'nhap' && !o.LuotTu)) throw new Error('Em đã làm đề thách đấu này rồi.');
  if (laDen && o.TrangThai !== 'cho') throw new Error(o.TrangThai === 'xong' ? 'Trận này đã xong.' : 'Lời thách đấu không còn.');
  if (!laTu && !laDen) throw new Error('Trận này không phải của em.');
  var theoMa = {};
  nganHang_().forEach(function (c) { theoMa[String(c.MaCau)] = c; });
  var cau = String(o.DsCau).split(',').filter(function (m) { return theoMa[m]; }).map(function (m) { return theoMa[m]; });
  if (!cau.length) throw new Error('Câu hỏi của trận này không còn.');
  return { cau: cau, nhan: '⚔️ Thách đấu với ' + thdTen_(laTu ? o.DenMa : o.TuMa) + ' [' + ma + ']' };
}

/** Sau mỗi lượt nộp (nopBai): ghi điểm vào trận; B nộp xong thì chấm thắng thua. */
function thdSauNop_(hs, de, soDung, giay, maLuot) {
  var m = /\[(TD[0-9A-F]+)\]\s*$/.exec(String(de.chuong || ''));
  if (!m) return null;
  thdTab_();
  var ch = thdCH_(), o = thdDoc_().filter(function (x) { return x.Ma === m[1]; })[0];
  if (!o) return null;
  if (o.TuMa === hs.ma && o.TrangThai === 'nhap') {
    thdGhi_(o, { TrangThai: 'cho', LuotTu: maLuot, DungTu: soDung, GiayTu: giay });
    try { tbThem_([o.DenMa], { tieuDe: '⚔️ ' + modTtTenNgan_(hs.hoTen) + ' thách đấu em!', noiDung: '10 câu, ai đúng nhiều hơn được +' + ch.thang + ' EXP. Vào mục Luyện đề để nhận lời nhé!', loai: 'td', tag: 'td' }); } catch (e) { }
    return { cho: true, ten: thdTen_(o.DenMa) };
  }
  if (o.DenMa === hs.ma && o.TrangThai === 'cho') {
    var kq = thdAiThang_(o.DungTu, o.GiayTu, soDung, giay), th = thdThuong_(kq, ch);
    /* lần đầu 2 bạn đấu với nhau (chưa có trận xong nào giữa 2 bạn): cả 2 được thêm +banMoi EXP */
    var banMoi = ch.banMoi > 0 && !thdDoc_().some(function (x) { return x.Ma !== o.Ma && x.TrangThai === 'xong' && ((x.TuMa === o.TuMa && x.DenMa === o.DenMa) || (x.TuMa === o.DenMa && x.DenMa === o.TuMa)); });
    if (banMoi) th = [(Number(th[0]) || 0) + ch.banMoi, (Number(th[1]) || 0) + ch.banMoi];
    thdGhi_(o, { TrangThai: 'xong', LuotDen: maLuot, DungDen: soDung, GiayDen: giay, KetQua: kq, ThuongTu: th[0], ThuongDen: th[1] });
    if (th[1]) thdCongExp_(hs.ma, th[1]);
    if (th[0]) thdCongExp_(o.TuMa, th[0]);
    var tiSo = thdSo_(o.DungTu) + ' – ' + thdSo_(soDung), tenDen = modTtTenNgan_(hs.hoTen);
    try {
      tbThem_([o.TuMa], { tieuDe: kq === 'tu' ? '🏆 Em thắng ' + tenDen + '!' : kq === 'den' ? '😅 ' + tenDen + ' thắng em rồi' : '🤝 Hoà với ' + tenDen, noiDung: 'Tỉ số ' + tiSo + (th[0] ? '. Em được +' + th[0] + ' EXP' + (banMoi ? ' (có +' + ch.banMoi + ' đấu bạn mới)' : '') + '.' : '. Luyện thêm rồi thách lại nhé!'), loai: 'td', tag: 'td' });
    } catch (e) { }
    return { xong: true, ma: o.Ma, banMoi: banMoi ? ch.banMoi : 0, ketQua: kq === 'den' ? 'thang' : kq === 'tu' ? 'thua' : 'hoa', thuong: th[1], tiSo: thdSo_(soDung) + ' – ' + thdSo_(o.DungTu), ten: thdTen_(o.TuMa) };
  }
  return null;
}
function thdSo_(x) { return String(Math.round((Number(x) || 0) * 100) / 100).replace('.', ','); }

/** B từ chối lời thách. */
function modTdTuChoi(token, ma) {
  var hs = auth_(token), ch = thdCH_();
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var o = thdDoc_().filter(function (x) { return x.Ma === String(ma); })[0];
    if (!o || o.DenMa !== hs.ma || o.TrangThai !== 'cho') throw new Error('Lời thách đấu không còn.');
    thdGhi_(o, { TrangThai: 'tuchoi', ThuongTu: ch.tuChoi });
    thdCongExp_(o.TuMa, ch.tuChoi);
    try { tbThem_([o.TuMa], { tieuDe: '🙅 ' + modTtTenNgan_(hs.hoTen) + ' từ chối thách đấu', noiDung: 'Em vẫn được +' + ch.tuChoi + ' EXP. Vào Luyện đề để gửi lời nhắn cho bạn ấy nhé!', loai: 'td', tag: 'td' }); } catch (e) { }
    return { ok: true };
  } finally { lock.releaseLock(); }
}

/** A gửi 1 câu trêu (chọn trong THD_TREU) sau khi bị từ chối / hết hạn. */
function modTdTreu(token, ma, so) {
  var hs = auth_(token), i = Number(so);
  if (!(i >= 0 && i < THD_TREU.length)) throw new Error('Câu nhắn không hợp lệ.');
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var o = thdDoc_().filter(function (x) { return x.Ma === String(ma); })[0];
    if (!o || o.TuMa !== hs.ma || (o.TrangThai !== 'tuchoi' && o.TrangThai !== 'het')) throw new Error('Không gửi được lời nhắn cho trận này.');
    if (o.Treu) throw new Error('Em đã gửi lời nhắn rồi.');
    thdGhi_(o, { Treu: THD_TREU[i], DaXem: '' });
    try { tbThem_([o.DenMa], { tieuDe: '💬 ' + modTtTenNgan_(hs.hoTen) + ' nhắn em', noiDung: THD_TREU[i], loai: 'td', tag: 'td' }); } catch (e) { }
    return { ok: true };
  } finally { lock.releaseLock(); }
}

/** B đã xem lời nhắn / kết quả mới. */
function modTdDaXem(token) {
  var hs = auth_(token);
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    thdDoc_().forEach(function (o) { if (o.DenMa === hs.ma && o.Treu && !o.DaXem) thdGhi_(o, { DaXem: gioNay_() }); });
    return { ok: true };
  } finally { lock.releaseLock(); }
}

/** Gắn vào d.mod.ThachDau. Đồng thời ghi mốc "vào app hôm nay". */
function modDuLieuThachDau_(hs, d) {
  try { thdGhiVao_(hs.ma); } catch (e) { }
  var ch = thdCH_(), ds = thdDoc_();
  if (ds.some(function (o) { return o.TrangThai === 'cho' || o.TrangThai === 'nhap'; })) {
    var lock = LockService.getScriptLock();
    if (lock.tryLock(5000)) { try { thdDonHan_(ds, ch); } finally { lock.releaseLock(); } }
  }
  var cua = ds.filter(function (o) { return o.TuMa === hs.ma || o.DenMa === hs.ma; }), tenM = {}, nh = typeof thdNhanDoc_ === 'function' ? thdNhanDoc_() : {}, nhanMoi = [];
  var ten = function (m) { return tenM[m] || (tenM[m] = thdTen_(m)); };
  var ra = function (o) {
    var laTu = o.TuMa === hs.ma, ban = laTu ? o.DenMa : o.TuMa;
    var x = { ma: o.Ma, ban: ten(ban), laTu: laTu, tt: o.TrangThai, ngay: String(o.CapNhat || o.TaoLuc).slice(0, 16), soCau: String(o.DsCau).split(',').length };
    if (o.TrangThai === 'xong') {
      x.toi = Number(laTu ? o.DungTu : o.DungDen) || 0; x.banDung = Number(laTu ? o.DungDen : o.DungTu) || 0;
      x.kq = o.KetQua === 'hoa' ? 'hoa' : (o.KetQua === 'tu') === laTu ? 'thang' : 'thua';
      x.thuong = Number(laTu ? o.ThuongTu : o.ThuongDen) || 0;
      var t = nh[o.Ma] || {}, di = t[laTu ? 'tu' : 'den'], den = t[laTu ? 'den' : 'tu'];
      x.daNhan = !!di; if (di) x.nhanDi = di.nd;
      if (den) { x.nhanDen = den.nd; if (!den.xem) nhanMoi.push({ ban: x.ban, nd: den.nd }); }
    }
    if (o.TrangThai === 'cho' && laTu) x.toi = Number(o.DungTu) || 0;
    if ((o.TrangThai === 'tuchoi' || o.TrangThai === 'het') && laTu) { x.thuong = Number(o.ThuongTu) || 0; x.daTreu = !!o.Treu; }
    if (o.Treu && !laTu) { x.treu = String(o.Treu); x.treuMoi = !o.DaXem; }
    return x;
  };
  var moi = cua.filter(function (o) { return o.TrangThai !== 'huy'; }).sort(function (a, b) { return String(b.CapNhat) < String(a.CapNhat) ? -1 : 1; });
  return {
    nhan: moi.filter(function (o) { return o.DenMa === hs.ma && o.TrangThai === 'cho'; }).map(ra),
    nhap: moi.filter(function (o) { return o.TuMa === hs.ma && o.TrangThai === 'nhap'; }).map(ra),
    cho: moi.filter(function (o) { return o.TuMa === hs.ma && o.TrangThai === 'cho'; }).map(ra),
    xong: moi.filter(function (o) { return ['xong', 'tuchoi', 'het'].indexOf(o.TrangThai) >= 0; }).slice(0, 8).map(ra),
    treu: moi.filter(function (o) { return o.DenMa === hs.ma && o.Treu && !o.DaXem; }).map(ra),
    mau: THD_TREU, mauNhan: typeof THD_NHAN !== 'undefined' ? THD_NHAN : null, nhanMoi: nhanMoi, expThang: ch.thang, expTuChoi: ch.tuChoi, han: ch.han
  };
}

/** Hồ sơ bạn (modThuThachHoSo) thêm: lần vào app + trạng thái thách đấu với bạn đó. */
function thdHoSoThem_(hs, ban) {
  var lv = thdLanVao_(ban.ma);
  var o = thdDoc_().filter(function (x) { return (x.TrangThai === 'nhap' || x.TrangThai === 'cho') && ((x.TuMa === hs.ma && x.DenMa === ban.ma) || (x.TuMa === ban.ma && x.DenMa === hs.ma)); })[0];
  return {
    canhBaoTd: thdCanhBao_(lv, homNay_()), cungLop: !!thdCungLop_(hs, ban),
    tdDang: o ? (o.TuMa === hs.ma ? (o.TrangThai === 'nhap' ? 'nhap' : 'cho') : (o.TrangThai === 'cho' ? 'nhan' : 'banlam')) : '', tdMa: o ? o.Ma : '', tdExp: thdCH_().thang
  };
}

/** Thưởng thách đấu cho bảng EXP (đồng bộ): { ma: { exp, thang } }. */
function thdThuongTatCa_(homNay) {
  var out = {}, th = String(homNay).slice(0, 7);
  thdDoc_().forEach(function (o) {
    [[o.TuMa, o.ThuongTu], [o.DenMa, o.ThuongDen]].forEach(function (p) {
      var v = Number(p[1]) || 0; if (!v || !p[0]) return;
      var x = out[p[0]] = out[p[0]] || { exp: 0, thang: 0 };
      x.exp += v; if (String(o.CapNhat).slice(0, 7) === th) x.thang += v;
    });
  });
  return out;
}

/* ---------- Nhắn sau trận (chỉ câu có sẵn, mỗi bạn 1 lần/trận) — ScriptProperty TD_NHAN = { maTran: { tu: {nd, luc, xem}, den: {...} } } ---------- */
var THD_NHAN = {
  thang: ['Lêu lêu thua rồi kìa 🤓', 'Hẹn tái đấu nha 🔥', 'Luyện thêm rồi thách mình tiếp nhé 💪', 'Good game 🤝'],
  thua: ['Kay quá 😠', 'Lần sau mình gỡ lại 😤', 'Tái đấu không? 🔥', 'Mình sẽ luyện thêm, chờ đó! 💪'],
  hoa: ['Hoà rồi, tái đấu phân thắng bại nha 🔥', 'GG! Ngang tài ngang sức 🤝', 'Trận sau mình không nhường đâu 😎']
};
function thdNhanDoc_() { try { return JSON.parse(PropertiesService.getScriptProperties().getProperty('TD_NHAN') || '{}') || {}; } catch (e) { return {}; } }
function thdNhanGhi_(m) {
  var ks = Object.keys(m);
  if (ks.length > 400) ks.sort(function (a, b) { return String((m[a].tu || m[a].den || {}).luc) < String((m[b].tu || m[b].den || {}).luc) ? -1 : 1; }).slice(0, ks.length - 400).forEach(function (k) { delete m[k]; });
  PropertiesService.getScriptProperties().setProperty('TD_NHAN', JSON.stringify(m));
}
function thdKqCua_(o, laTu) { return o.KetQua === 'hoa' ? 'hoa' : (o.KetQua === 'tu') === laTu ? 'thang' : 'thua'; }
function modTdNhan(token, ma, so) {
  var hs = auth_(token), i = Number(so);
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var o = thdDoc_().filter(function (x) { return x.Ma === String(ma); })[0];
    if (!o || o.TrangThai !== 'xong' || (o.TuMa !== hs.ma && o.DenMa !== hs.ma)) throw new Error('Không gửi được lời nhắn cho trận này.');
    var laTu = o.TuMa === hs.ma, mau = THD_NHAN[thdKqCua_(o, laTu)];
    if (!(i >= 0 && i < mau.length)) throw new Error('Câu nhắn không hợp lệ.');
    var m = thdNhanDoc_(), t = m[o.Ma] = m[o.Ma] || {}, ben = laTu ? 'tu' : 'den';
    if (t[ben]) throw new Error('Em đã nhắn bạn ấy rồi.');
    t[ben] = { nd: mau[i], luc: gioNay_(), xem: '' };
    thdNhanGhi_(m);
    try { tbThem_([laTu ? o.DenMa : o.TuMa], { tieuDe: '💬 ' + modTtTenNgan_(hs.hoTen) + ' nhắn em sau trận', noiDung: mau[i], loai: 'td', tag: 'td' }); } catch (e) { }
    return { ok: true };
  } finally { lock.releaseLock(); }
}
function modTdNhanXem(token) {
  var hs = auth_(token);
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var m = thdNhanDoc_(), doi = false;
    thdDoc_().forEach(function (o) {
      var t = m[o.Ma]; if (!t) return;
      var ben = o.TuMa === hs.ma ? 'den' : o.DenMa === hs.ma ? 'tu' : '';   /* lời nhắn bạn kia gửi cho em */
      if (ben && t[ben] && !t[ben].xem) { t[ben].xem = gioNay_(); doi = true; }
    });
    if (doi) thdNhanGhi_(m);
    return { ok: true };
  } finally { lock.releaseLock(); }
}

/* ===== ModThongBao.gs ===== */
/** Mô-đun thông báo đẩy (Web Push).
    - ThongBaoDK: mỗi máy đã bật 🔔 (Nguoi = mã HS hoặc 'GV:<tên>').
    - ThongBaoCho: hàng chờ. Máy chủ (Edge Function / GitHub Actions) lấy các tin đến hạn bằng tbLayCanGui_(),
      mã hoá + gửi (day.mjs), rồi báo lại bằng tbBaoKetQua_().
    - Giờ yên lặng (mặc định 22h–6h): tin phát sinh lúc đó dồn lại gửi lúc TB_GIO_SANG (mặc định 7h).
    - Nhắc tối (mặc định 20h, chạy trong capNhatMoiGio_): chuỗi ngày sắp đứt, đề cô giao sắp hết hạn, việc chưa làm của giáo viên. */

var TB_DK = 'ThongBaoDK', TB_CHO = 'ThongBaoCho';
var TB_HEAD = {
  ThongBaoDK: ['Nguoi', 'Endpoint', 'P256dh', 'Auth', 'ThietBi', 'TaoLuc', 'LanCuoi'],
  ThongBaoCho: ['Id', 'Nguoi', 'TieuDe', 'NoiDung', 'Url', 'Loai', 'Tag', 'TaoLuc', 'GuiSau', 'TrangThai']
};

function tbTab_(ten) {
  var ss = SpreadsheetApp.getActive(), sh = ss.getSheetByName(ten);
  if (!sh) {
    sh = ss.insertSheet(ten);
    sh.getRange(1, 1, 1, TB_HEAD[ten].length).setValues([TB_HEAD[ten]]);
    try { sh.setFrozenRows(1); } catch (e) { }
  }
  return sh;
}
function tbDoc_(ten) {
  var sh = SpreadsheetApp.getActive().getSheetByName(ten);
  if (!sh || sh.getLastRow() < 2) return [];
  return sh.getRange(2, 1, sh.getLastRow() - 1, TB_HEAD[ten].length).getValues();
}
function tbCH_() {
  var c = docCauHinh_(), so = function (k, md) { var v = Number(c[k]); return c[k] === '' || c[k] == null || !isFinite(v) ? md : v; };
  return { bat: String(c.TB_BAT == null ? 'TRUE' : c.TB_BAT).toUpperCase() !== 'FALSE', nhac: so('TB_GIO_NHAC', 20), yenTu: so('TB_YEN_TU', 22), yenDen: so('TB_YEN_DEN', 6), sang: so('TB_GIO_SANG', 7) };
}

/** Giờ gửi: trong giờ yên lặng thì dời tới TB_GIO_SANG. Hàm thuần: gio = 'yyyy-MM-dd HH:mm:ss'. */
function tbGioGui_(gio, ch) {
  var h = Number(gio.slice(11, 13)), ngay = gio.slice(0, 10);
  var yen = ch.yenTu > ch.yenDen ? (h >= ch.yenTu || h < ch.yenDen) : (h >= ch.yenTu && h < ch.yenDen);
  if (!yen) return gio;
  var p = function (n) { return (n < 10 ? '0' : '') + n; };
  if (h >= ch.yenTu && ch.yenTu > ch.yenDen) ngay = nvNgayCong_(ngay, 1);
  return ngay + ' ' + p(ch.sang) + ':00:00';
}

/** Đưa tin vào hàng chờ cho những người ĐÃ bật thông báo. ds: mã HS / 'GV:<tên>'. tin: {tieuDe, noiDung, url, loai, tag}. → số người. */
function tbThem_(ds, tin) {
  if (typeof htThem_ === 'function') htThem_(ds, tin);   /* hộp thông báo trong app (ModHopThu.gs), kể cả người chưa bật đẩy */
  try {
    var ch = tbCH_();
    if (!ch.bat) return 0;
    var co = {};
    tbDoc_(TB_DK).forEach(function (r) { if (r[0] && r[1]) co[String(r[0])] = 1; });
    var nguoi = (ds || []).map(String).filter(function (x, i, a) { return x && co[x] && a.indexOf(x) === i; });
    if (!nguoi.length) return 0;
    var gio = gioNay_(), sau = tbGioGui_(gio, ch), sh = tbTab_(TB_CHO);
    var rows = nguoi.map(function (n) {
      return ['T' + Utilities.getUuid().replace(/-/g, '').slice(0, 12), n, String(tin.tieuDe || '').slice(0, 80), String(tin.noiDung || '').slice(0, 220),
        String(tin.url || './'), String(tin.loai || ''), String(tin.tag || ''), gio, sau, 'cho'];
    });
    sh.getRange(sh.getLastRow() + 1, 1, rows.length, TB_HEAD.ThongBaoCho.length).setNumberFormat('@').setValues(rows);
    var p = PropertiesService.getScriptProperties(), cu = p.getProperty('TB_CO');
    if (!cu || sau < cu) p.setProperty('TB_CO', sau);   /* mốc tin sớm nhất đang chờ: máy chủ chỉ mở hàng chờ khi đã tới mốc */
    return nguoi.length;
  } catch (e) { return 0; }
}

/** Máy chủ gọi: các tin đến hạn kèm địa chỉ máy nhận. → [{id, endpoint, p256dh, auth, tin:{tieuDe, noiDung, url, tag}}] */
function tbLayCanGui_() {
  var p = PropertiesService.getScriptProperties(), moc = p.getProperty('TB_CO'), gio = gioNay_();
  if (!moc || moc > gio) return [];
  var dk = {};
  tbDoc_(TB_DK).forEach(function (r) { if (r[0] && r[1]) (dk[String(r[0])] = dk[String(r[0])] || []).push(r); });
  var out = [], conSom = '';
  tbDoc_(TB_CHO).forEach(function (r) {
    if (String(r[9]) !== 'cho') return;
    if (String(r[8]) > gio) { if (!conSom || String(r[8]) < conSom) conSom = String(r[8]); return; }
    (dk[String(r[1])] || []).forEach(function (d) {
      out.push({ id: String(r[0]), endpoint: String(d[1]), p256dh: String(d[2]), auth: String(d[3]),
        tin: { tieuDe: String(r[2]), noiDung: String(r[3]), url: String(r[4]) || './', tag: String(r[6] || r[5] || '') } });
    });
  });
  if (conSom) p.setProperty('TB_CO', conSom); else p.deleteProperty('TB_CO');
  /* đánh dấu đã lấy ngay (tránh 2 máy chủ cùng gửi 1 tin) */
  var ids = {};
  out.forEach(function (x) { ids[x.id] = 1; });
  var sh = SpreadsheetApp.getActive().getSheetByName(TB_CHO);
  if (sh && out.length) {
    var v = sh.getRange(2, 1, sh.getLastRow() - 1, TB_HEAD.ThongBaoCho.length).getValues();
    v.forEach(function (r, i) { if (ids[String(r[0])] && String(r[9]) === 'cho') sh.getRange(i + 2, 10).setValue('gui'); });
  }
  return out;
}

/** Máy chủ báo lại: kq = [{endpoint, ok, hetHan}]. Xoá máy đã huỷ đăng ký (410/404); dọn tin cũ quá 7 ngày. */
function tbBaoKetQua_(kq) {
  var het = {};
  (kq || []).forEach(function (x) { if (x && x.hetHan) het[String(x.endpoint)] = 1; });
  var sh = SpreadsheetApp.getActive().getSheetByName(TB_DK);
  if (sh && Object.keys(het).length) {
    var v = tbDoc_(TB_DK);
    for (var i = v.length - 1; i >= 0; i--) if (het[String(v[i][1])]) sh.deleteRow(i + 2);
  }
  var shC = SpreadsheetApp.getActive().getSheetByName(TB_CHO);
  if (shC) {
    var c = tbDoc_(TB_CHO), han = nvNgayCong_(homNay_(), -7);
    for (var j = c.length - 1; j >= 0; j--) if (String(c[j][9]) !== 'cho' && String(c[j][7]).slice(0, 10) < han) shC.deleteRow(j + 2);
  }
  return { xoaMay: Object.keys(het).length };
}

/* ---------- Đăng ký / huỷ trên từng máy ---------- */

function tbLuuDk_(nguoi, sub, thietBi) {
  sub = sub || {};
  var ep = String(sub.endpoint || ''), k = sub.keys || {};
  if (!/^https:\/\/[^\s]{10,900}$/.test(ep) || !k.p256dh || !k.auth) throw new Error('Đăng ký thông báo không hợp lệ.');
  var sh = tbTab_(TB_DK), v = tbDoc_(TB_DK), gio = gioNay_();
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    for (var i = v.length - 1; i >= 0; i--) if (String(v[i][1]) === ep) sh.deleteRow(i + 2);   /* 1 máy chỉ thuộc 1 người: người đăng nhập sau cùng */
    sh.getRange(sh.getLastRow() + 1, 1, 1, TB_HEAD.ThongBaoDK.length).setNumberFormat('@')
      .setValues([[nguoi, ep, String(k.p256dh).slice(0, 200), String(k.auth).slice(0, 100), String(thietBi || '').slice(0, 120), gio, gio]]);
  } finally { lock.releaseLock(); }
  return { ok: true };
}
function tbXoaDk_(nguoi, endpoint) {
  var sh = SpreadsheetApp.getActive().getSheetByName(TB_DK);
  if (!sh) return { ok: true };
  var v = tbDoc_(TB_DK), ep = String(endpoint || '');
  for (var i = v.length - 1; i >= 0; i--) if (String(v[i][1]) === ep && String(v[i][0]) === nguoi) sh.deleteRow(i + 2);
  return { ok: true };
}
function tbCoDk_(nguoi, endpoint) {
  return tbDoc_(TB_DK).some(function (r) { return String(r[0]) === nguoi && String(r[1]) === String(endpoint || ''); });
}

/** Học sinh bật / tắt 🔔 trên máy đang dùng. */
function modTbDangKy(token, sub, thietBi) { var hs = auth_(token); return tbLuuDk_(hs.ma, sub, thietBi); }
function modTbHuy(token, endpoint) { var hs = auth_(token); return tbXoaDk_(hs.ma, endpoint); }
function modTbKiem(token, endpoint) { var hs = auth_(token); return { co: tbCoDk_(hs.ma, endpoint) }; }
/** Giáo viên bật / tắt 🔔. */
function gvTbDangKy(token, sub, thietBi) { var a = gvAuth_(token); return tbLuuDk_('GV:' + a.ten, sub, thietBi); }
function gvTbHuy(token, endpoint) { var a = gvAuth_(token); return tbXoaDk_('GV:' + a.ten, endpoint); }
/** Gửi thử tới chính mình (nút trong tab Hướng dẫn). */
function modTbThu(token) { var hs = auth_(token); return { so: tbThem_([hs.ma], { tieuDe: '🔔 Thông báo đã bật', noiDung: 'Em sẽ nhận tin khi cô giao đề, khi được cộng điểm và lời nhắc giữ chuỗi.', loai: 'thu', tag: 'thu' }) }; }
function gvTbThu(token) { var a = gvAuth_(token); return { so: tbThem_(['GV:' + a.ten], { tieuDe: '🔔 Thông báo đã bật', noiDung: 'Thầy cô sẽ nhận lời nhắc việc buổi tối và tin học sinh nộp đề.', loai: 'thu', tag: 'thu' }) }; }

/* ---------- Sự kiện ---------- */

function tbNgayChu_(n) {
  var t = ['CN', 'Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7'], d = new Date(n + 'T00:00:00Z');
  return isNaN(d) ? n : t[d.getUTCDay()] + ' ' + n.slice(8, 10) + '/' + n.slice(5, 7);
}

/** Thầy cô cộng / trừ điểm (tay hoặc chat Zoom). ds: [{ma, diem}]; lyDo: chữ ngắn; ngay: ngày buổi học. */
function tbDiemLop_(ds, lyDo, ngay, zoom) {
  var theo = {};
  (ds || []).forEach(function (x) { if (x && x.ma && x.diem) theo[x.ma] = (theo[x.ma] || 0) + Number(x.diem); });
  Object.keys(theo).forEach(function (ma) {
    var d = theo[ma], buoi = ngay ? ' (buổi ' + tbNgayChu_(ngay) + ')' : '';
    tbThem_([ma], d > 0
      ? { tieuDe: '⭐ Em được cộng ' + d + ' điểm', noiDung: (zoom ? 'Cộng điểm trên chat Zoom' : 'Lý do: ' + lyDo) + buoi + '. Giỏi lắm!', loai: 'diem', tag: 'diem' }
      : { tieuDe: '📝 Em bị trừ ' + Math.abs(d) + ' điểm', noiDung: (zoom ? 'Trên chat Zoom' : 'Lý do: ' + lyDo) + buoi + '. Buổi sau cố gắng hơn nhé!', loai: 'diem', tag: 'diem' });
  });
}

/** Cô vừa giao đề: báo các em trong lớp. */
function tbDeMoi_(lops, tenDe, soCau, han, phut) {
  var ma = [];
  docBang_(TAB.HS).forEach(function (r) {
    if (/nghỉ|gộp/i.test(String(r[5]))) return;
    var cac = (String(r[2]) + ',' + String(r[7] || '')).split(/\s*,\s*/);
    if (lops.some(function (l) { return cac.some(function (c) { return c && ddLopBang_(c, l); }); })) ma.push(String(r[0]));
  });
  return tbThem_(ma, { tieuDe: '📌 Cô vừa giao đề mới', noiDung: tenDe + ' · ' + soCau + ' câu' + (phut ? ' · ' + phut + ' phút' : '') + (han ? ' · hạn ' + han.slice(8, 10) + '/' + han.slice(5, 7) : '') + '. Vào mục Luyện để làm nhé!', loai: 'de', tag: 'de' });
}

/** Học sinh nộp đề cô giao: báo thầy cô đã giao. */
function tbNopDe_(g, hs, soDung, soCau, roi) {
  if (!g || !g.giaoVien) return 0;
  var tu = roi && roi.tuNop;
  return tbThem_(['GV:' + g.giaoVien], tu
    ? { tieuDe: '🚪 ' + hs.hoTen + ' bị tự nộp bài', noiDung: g.ten + ': rời bài ' + roi.lan + ' lần (quá số cho phép), ' + soDung + '/' + soCau + ' câu đúng.', loai: 'nop', tag: 'nop' }
    : { tieuDe: '📤 ' + hs.hoTen + ' đã nộp bài', noiDung: g.ten + ': ' + soDung + '/' + soCau + ' câu đúng' + (roi && roi.lan ? ' · rời bài ' + roi.lan + ' lần' : '') + '.', loai: 'nop', tag: 'nop' });
}

/** Lớp đạt / sắp đạt thử thách tháng (mỗi mốc báo 1 lần). */
function tbThuThach_(lop, thang, ten, tienDo, mucTieu, gop) {
  if (!mucTieu) return;
  var p = PropertiesService.getScriptProperties(), moc = tienDo >= mucTieu ? 'dat' : tienDo >= 0.8 * mucTieu ? 'gan' : '';
  if (!moc) return;
  var k = 'TB_TT_' + thang + '_' + ddKhoaLop_(lop), cu = p.getProperty(k) || '';
  if (cu === 'dat' || cu === moc) return;
  p.setProperty(k, moc);
  var ma = ddHsLop_(lop).map(function (h) { return h.ma; });
  if (moc === 'gan') tbThem_(ma, { tieuDe: '🏆 Lớp sắp đạt thử thách tháng!', noiDung: 'Lớp ' + lop + ' đã được ' + Math.round(tienDo / mucTieu * 100) + '% mục tiêu. Cùng luyện thêm vài đề nữa nhé!', loai: 'tt', tag: 'tt' });
  else {
    var co = {}; (gop || []).forEach(function (m) { co[m] = 1; });
    tbThem_(ma.filter(function (m) { return co[m]; }), { tieuDe: '🎉 Lớp đã đạt thử thách tháng!', noiDung: ten + ': em có góp câu đúng nên được thưởng EXP. Cảm ơn em!', loai: 'tt', tag: 'tt' });
    tbThem_(ma.filter(function (m) { return !co[m]; }), { tieuDe: '🎉 Lớp đã đạt thử thách tháng!', noiDung: ten + ': lần sau em cùng luyện đề để được thưởng nhé!', loai: 'tt', tag: 'tt' });
  }
}

/* ---------- Nhắc tối (capNhatMoiGio_ gọi mỗi giờ) ---------- */

function tbTheoGio_(gio) {
  var ch = tbCH_();
  if (!ch.bat || gio !== ch.nhac) return;
  var p = PropertiesService.getScriptProperties(), hn = homNay_();
  if (p.getProperty('TB_NHAC_NGAY') === hn) return;
  p.setProperty('TB_NHAC_NGAY', hn);
  var co = {};
  tbDoc_(TB_DK).forEach(function (r) { if (r[0]) co[String(r[0])] = 1; });
  if (!Object.keys(co).length) return;
  try { tbNhacChuoi_(co, hn); } catch (e) { }
  try { tbNhacHanDe_(co, hn); } catch (e) { }
  try { tbNhacGv_(co); } catch (e) { }
}

/** Em có chuỗi ≥ 2 ngày, hôm qua có luyện mà hôm nay chưa: nhắc giữ chuỗi. */
function tbNhacChuoi_(co, hn) {
  var hq = nvNgayCong_(hn, -1);
  docBang_(TAB.EXP).forEach(function (r) {
    var ma = String(r[0]), n = Number(r[8]) || 0, cuoi = String(r[9] || '').slice(0, 10);
    if (!co[ma] || n < 2 || cuoi !== hq) return;
    tbThem_([ma], { tieuDe: '🔥 Chuỗi ' + n + ' ngày sắp đứt!', noiDung: 'Hôm nay em chưa luyện đề. Làm 1 đề ngắn trước khi ngủ để giữ chuỗi nhé!', loai: 'chuoi', tag: 'chuoi' });
  });
}

/** Đề cô giao hết hạn ngày mai mà em chưa làm lần nào. */
function tbNhacHanDe_(co, hn) {
  var mai = nvNgayCong_(hn, 1), luot = docBang_(TAB.LUOT);
  kdDocGiao_().filter(function (g) { return g.bat && g.han === mai; }).forEach(function (g) {
    var daLam = {};
    kdLuotCuaGiao_(luot, g.ma).forEach(function (l) { daLam[String(l[1])] = 1; });
    docBang_(TAB.HS).forEach(function (r) {
      var ma = String(r[0]);
      if (!co[ma] || daLam[ma] || /nghỉ|gộp/i.test(String(r[5]))) return;
      if (!kdHsTrongGiao_({ ma: ma, lop: String(r[2]), lops: String(r[7] || r[2]).split(/\s*,\s*/) }, g)) return;
      tbThem_([ma], { tieuDe: '⏰ Mai hết hạn đề cô giao', noiDung: g.ten + ': em chưa làm. Vào mục Luyện để làm trước hạn nhé!', loai: 'han', tag: 'han' });
    });
  });
}

/** Giáo viên: tóm tắt việc chưa làm (giống ô nhắc việc ở tab Lớp). */
function tbNhacGv_(co) {
  ddDoc_('GiaoVien').forEach(function (r) {
    var ten = String(r[0]);
    if (!ten || !co['GV:' + ten] || !ddGvHoatDong_(r)) return;
    var a; try { var l = ddLopGv_(r[1]); a = { ten: ten, lop: l.lop, tatCa: l.tatCa }; } catch (e) { return; }
    var nv; try { nv = nvNhacCuaGv_(a); } catch (e) { return; }
    var zoom = nv.viec.filter(function (v) { return v.loai === 'zoom'; }).length, btvn = nv.viec.filter(function (v) { return v.loai === 'btvn'; }).length;
    var phan = [];
    if (zoom) phan.push(zoom + ' buổi chưa nhập chat Zoom');
    if (btvn) phan.push(btvn + ' buổi chưa tích BTVN');
    if (nv.kt.length) phan.push(nv.kt.length + ' lớp chưa có bài kiểm tra tháng này');
    if (!phan.length) return;
    tbThem_(['GV:' + ten], { tieuDe: '📝 Việc còn lại hôm nay', noiDung: phan.join(' · ') + '. Mở tab Lớp để xem chi tiết.', loai: 'nhac', tag: 'nhac' });
  });
}

/** Sau mỗi lượt nộp: báo thầy cô (nếu là đề cô giao) và xét mốc thử thách tháng của lớp em. */
function tbSauNop_(hs, de, soDung, roi) {
  var m = /\[(GD\d+)\]\s*$/.exec(String(de.chuong || ''));
  if (m) {
    var g = kdDocGiao_().filter(function (x) { return x.ma === m[1]; })[0];
    if (g) tbNopDe_(g, hs, soDung, de.cau.length, roi);
  }
  if (soDung > 0 && !/^TN\d/.test(hs.ma)) tbTtLop_(hs.lop);
}

/** Tiến độ thử thách tháng của 1 lớp → báo khi qua mốc 80% / 100%. */
function tbTtLop_(lop) {
  var thang = homNay_().slice(0, 7), t = modTtChonThuThach_(thang, lop);
  if (!t) return;
  var siSo = docBang_(TAB.HS).filter(function (r) { return String(r[2]) === lop && !/nghỉ|gộp/i.test(String(r[5])); }).length || 1;
  var muc = t.lop === '*' ? Math.max(10, Math.round(t.mucTieu * siSo)) : t.mucTieu;
  var td = modTtTienDo_(thang, lop);
  tbThuThach_(lop, thang, t.ten, td.tong, muc, Object.keys(td.m).filter(function (k) { return td.m[k] > 0; }));
}

/* ===== ModTongQuan.gs ===== */
/* ===== Tổng quan giáo viên + Hồ sơ học sinh (chỉ đọc) =====
   gvTongQuan(token)  → tất cả lớp của thầy cô: thẻ từng lớp, danh sách cần chú ý, tuần này, việc cần làm.
   gvHoSoHs(token, ma) → hồ sơ 1 em: học tập tháng này (Sheet + nộp ảnh), luyện đề, thách đấu, Tà tu, cảnh báo. */

var TQ_NGAY_BO_LUYEN = 3;   /* quá số ngày này chưa luyện → cần chú ý */
var TQ_ROI_NHIEU = 3;       /* rời bài từ số lần này trong 7 ngày → cần chú ý */

function tqCong_(ngay, n) { var t = new Date(ngay + 'T00:00:00Z'); t.setUTCDate(t.getUTCDate() + n); return t.toISOString().slice(0, 10); }
function tqCach_(a, b) { return Math.round((new Date(b + 'T00:00:00Z') - new Date(a + 'T00:00:00Z')) / 86400000); }

/** Lần cuối vào app của mọi em: VAO_ (ngày mở app), DLX_ (giờ xem điểm), DN_ (lần đăng nhập đầu). */
function tqVaoCuoi_() {
  var o = {};
  try {
    var p = PropertiesService.getScriptProperties().getProperties() || {};
    Object.keys(p).forEach(function (k) {
      var m = /^(VAO|DLX|DN)_(.+)$/.exec(k); if (!m) return;
      var v = String(p[k] || '').slice(0, 10); if (!/^\d{4}-\d\d-\d\d$/.test(v)) return;
      if (!o[m[2]] || v > o[m[2]]) o[m[2]] = v;
    });
  } catch (e) { }
  return o;
}

/** Lượt luyện theo em: { ma: [{luc, ngay, de, soCau, soDung, exp, roi}] } (mới trước). */
function tqLuot_() {
  var o = {};
  docBang_(TAB.LUOT).forEach(function (r) {
    var ma = String(r[1] || ''); if (!ma) return;
    var luc = String(r[2] || '');
    (o[ma] = o[ma] || []).push({ ma: String(r[0] || ''), luc: luc, ngay: luc.slice(0, 10), de: String(r[3] || ''), soCau: Number(r[4]) || 0,
      soDung: Number(r[5]) || 0, giay: Number(r[6]) || 0, exp: Number(r[7]) || 0, roi: Number(r[9]) || 0 });
  });
  Object.keys(o).forEach(function (k) { o[k].sort(function (a, b) { return a.luc < b.luc ? 1 : -1; }); });
  return o;
}

/** Cảnh báo tháng này từ tab TongQuan (vắng, BTVN, vở thiếu…): { ma|lop: 'chuỗi' }. */
function tqCanhBao_() {
  var o = {}, thang = homNay_().slice(0, 7);
  try {
    docBang_(TAB.TQ).forEach(function (r) {
      if (String(r[3] || '') !== thang || !r[1]) return;
      var cb = String(r[15] || '').trim(); if (!cb) return;
      o[String(r[1]) + '|' + boDau_(String(r[0]))] = cb;
    });
  } catch (e) { }
  return o;
}

function tqLopCuaGv_(a) {
  return a.lop.filter(function (l) { return l && l !== '*'; });
}

function tqHsTrongLop_(lops) {
  return hsConHoc_().filter(function (h) {
    return !/^TN\d/.test(h.ma) && lops.some(function (l) { return hsCoLop_(h, l); });
  });
}

function gvTongQuan(token) {
  var a = gvAuth_(token), lops = tqLopCuaGv_(a), hn = homNay_(), dt = dauTuan_(hn), tuanTruoc7 = tqCong_(hn, -6);
  var hs = tqHsTrongLop_(lops), vao = tqVaoCuoi_(), luot = tqLuot_(), cb = tqCanhBao_(), exp = {};
  docBang_(TAB.EXP).forEach(function (r) { if (r[0]) exp[String(r[0])] = r; });
  var lopThe = {}, chuY = [], top = [];
  lops.forEach(function (l) { lopThe[l] = { lop: l, siSo: 0, daVao: 0, luyenTuan: 0, expTong: 0, chuY: 0, voCho: 0 }; });
  hs.forEach(function (h) {
    var e = exp[h.ma] || [], ls = luot[h.ma] || [], tuan = ls.filter(function (x) { return x.ngay >= dt; });
    var roi7 = ls.filter(function (x) { return x.ngay >= tuanTruoc7; }).reduce(function (s, x) { return s + x.roi; }, 0);
    var expTuan = tuan.reduce(function (s, x) { return s + x.exp; }, 0);
    var cuoi = String(e[9] || (ls[0] && ls[0].ngay) || '').slice(0, 10), daVao = !!vao[h.ma] || ls.length > 0;
    var lyDo = [];
    var lopEm = lops.filter(function (l) { return hsCoLop_(h, l); });
    if (daVao) {
      if (!cuoi) lyDo.push('Chưa luyện đề lần nào');
      else if (tqCach_(cuoi, hn) > TQ_NGAY_BO_LUYEN) lyDo.push(tqCach_(cuoi, hn) + ' ngày chưa luyện đề');
    }
    if (roi7 >= TQ_ROI_NHIEU) lyDo.push('Rời bài ' + roi7 + ' lần trong 7 ngày');
    lopEm.forEach(function (l) { var c = cb[h.ma + '|' + boDau_(l)]; if (c) c.split(/\s*[;|]\s*/).forEach(function (x) { if (x && !/luyện đề/i.test(x)) lyDo.push(x + (lopEm.length > 1 ? ' (' + l + ')' : '')); }); });
    lopEm.forEach(function (l) {
      var t = lopThe[l]; t.siSo++; if (daVao) t.daVao++; if (tuan.length) t.luyenTuan++; t.expTong += Number(e[5]) || 0; if (lyDo.length) t.chuY++;
    });
    if (lyDo.length) chuY.push({ ma: h.ma, hoTen: h.hoTen, lop: lopEm.join(', '), ly: lyDo, vaoCuoi: vao[h.ma] || '' });
    if (expTuan > 0) top.push({ ma: h.ma, hoTen: h.hoTen, lop: lopEm[0] || h.lop, exp: expTuan, luot: tuan.length });
  });
  /* chưa vào app: chỉ đếm theo lớp, không đưa vào danh sách cần chú ý */
  chuY.sort(function (x, y) { return y.ly.length - x.ly.length || x.hoTen.localeCompare(y.hoTen, 'vi'); });
  top.sort(function (x, y) { return y.exp - x.exp; });
  var maCua = {}; hs.forEach(function (h) { maCua[h.ma] = 1; });
  /* tuần này */
  var luotTuan = 0; hs.forEach(function (h) { (luot[h.ma] || []).forEach(function (x) { if (x.ngay >= dt) luotTuan++; }); });
  var tdTuan = 0;
  try { docBang_('ThachDau').forEach(function (r) { if (String(r[5] || '').slice(0, 10) >= dt && (maCua[String(r[1])] || maCua[String(r[2])])) tdTuan++; }); } catch (e) { }
  /* việc cần làm */
  var knCho = 0, voCho = 0;
  try { docBang_('KhieuNai').forEach(function (r) { if (String(r[7] || '') !== 'xong' && lops.some(function (l) { return lopBang_(String(r[3] || ''), l); })) knCho++; }); } catch (e) { }
  try { docBang_('NopVo').forEach(function (r) { if (String(r[6] || '') === 'cho' && lops.some(function (l) { return lopBang_(String(r[2] || ''), l); })) { voCho++; var t = lopThe[lops.filter(function (l) { return lopBang_(String(r[2] || ''), l); })[0]]; if (t) t.voCho++; } }); } catch (e) { }
  var the = lops.map(function (l) { var t = lopThe[l]; t.expTB = t.siSo ? Math.round(t.expTong / t.siSo) : 0; delete t.expTong; return t; });
  return { ten: a.ten, homNay: hn, dauTuan: dt, lop: the, chuY: chuY.slice(0, 80), soChuY: chuY.length, top: top.slice(0, 5),
    tuan: { luot: luotTuan, thachDau: tdTuan, hsLuyen: top.length, siSo: hs.length },
    viec: { khieuNai: knCho, voCho: voCho } };
}

function gvHoSoHs(token, ma) {
  var a = gvAuth_(token), lops = tqLopCuaGv_(a);
  ma = String(ma || '');
  var h = hsConHoc_().filter(function (x) { return x.ma === ma; })[0];
  if (!h) throw new Error('Không thấy học sinh này.');
  if (!a.tatCa && !lops.some(function (l) { return hsCoLop_(h, l); })) throw new Error('Em này không thuộc lớp thầy/cô phụ trách.');
  var e = [], hn = homNay_(), thang = hn.slice(0, 7);
  docBang_(TAB.EXP).forEach(function (r) { if (String(r[0]) === ma) e = r; });
  var ls = tqLuot_()[ma] || [];
  /* học tập tháng này (từ Sheet lớp) */
  var hoc = [];
  docBang_(TAB.HOCTAP).forEach(function (r) {
    if (String(r[0]) !== ma || String(r[2]) !== thang) return;
    var tt = {}, ct = {};
    try { tt = JSON.parse(r[4] || '{}'); } catch (x) { }
    try { ct = JSON.parse(r[5] || '{}'); } catch (x) { }
    hoc.push({ lop: String(r[1]), tt: { soBuoi: tt.soBuoi, coMat: tt.coMat, muon: tt.muon, vang: tt.vang, coPhep: tt.coPhep, btvnTB: tt.btvnTB, vo: tt.vo, kt15TB: tt.kt15TB, kt50TB: tt.kt50TB, tdTongKet: tt.tdTongKet, exp: tt.exp },
      dd: ct.dd || [], vo: ct.vo || [], btvn: (ct.btvn || []).map(function (b) { return { n: b.n, pt: b.pt, nx: b.nx || '' }; }),
      kt15: (ct.kt15 || []).map(function (k) { return { n: k.n, d: k.d, nx: k.nx || '' }; }), kt50: (ct.kt50 || []).map(function (k) { return { n: k.n, d: k.d, nx: k.nx || '' }; }) });
  });
  /* nộp vở / BTVN bằng ảnh */
  var nop = [];
  try { docBang_('NopVo').forEach(function (r) { if (String(r[1]) === ma) nop.push({ lop: String(r[2]), ngay: String(r[3]), loai: String(r[4]), tt: String(r[6]), tiLe: r[7], luc: String(r[9] || '') }); }); } catch (x) { }
  nop.sort(function (x, y) { return x.ngay < y.ngay ? 1 : -1; });
  /* thách đấu */
  var ten = {}; hsConHoc_().forEach(function (x) { ten[x.ma] = x.hoTen; });
  var td = [];
  try {
    docBang_('ThachDau').forEach(function (r) {
      var tu = String(r[1]), den = String(r[2]); if (tu !== ma && den !== ma) return;
      var laTu = tu === ma, kq = String(r[13] || ''), tt = String(r[6] || '');
      td.push({ luc: String(r[5] || ''), ban: ten[laTu ? den : tu] || (laTu ? den : tu), laTu: laTu, tt: tt,
        kq: tt !== 'xong' ? '' : kq === 'hoa' ? 'hoa' : (kq === 'tu') === laTu ? 'thang' : 'thua',
        toi: Number(laTu ? r[8] : r[11]) || 0, ban2: Number(laTu ? r[11] : r[8]) || 0 });
    });
  } catch (x) { }
  td.sort(function (x, y) { return x.luc < y.luc ? 1 : -1; });
  var tdTong = { thang: 0, thua: 0, hoa: 0 }; td.forEach(function (x) { if (tdTong[x.kq] != null) tdTong[x.kq]++; });
  /* Tà tu */
  var taTu = null;
  try {
    var co = docBang_('TaTu').some(function (r) { return String(r[0]) === ma; });
    if (co) {
      var t = ttTrangThai_(timHs_(ma));
      if (t && t.bat) taTu = { dang: !!t.dang, soLan: t.soLan, cap: t.dang ? t.dang.cap : 0, ngay: t.dang ? t.dang.tru : 0,
        tuan: t.dang ? { dem: t.dang.tuan.dem, canMon: t.dang.tuan.canMon, da: t.dang.tuan.da, can: t.dang.tuan.can, monCo: t.dang.tuan.monCo } : null,
        kiep: t.dang ? t.dang.kiep : null, cuoi: t.cuoi ? { ngay: t.cuoi.E, ly: t.cuoi.ly } : null };
    }
  } catch (x) { }
  var cb = tqCanhBao_(), canhBao = [];
  (h.lops || [h.lop]).forEach(function (l) { var c = cb[ma + '|' + boDau_(l)]; if (c) canhBao.push((h.lops && h.lops.length > 1 ? l + ': ' : '') + c); });
  var roi7 = ls.filter(function (x) { return x.ngay >= tqCong_(hn, -6); }).reduce(function (s, x) { return s + x.roi; }, 0);
  return { ma: ma, hoTen: h.hoTen, lops: h.lops || [h.lop], vaoCuoi: tqVaoCuoi_()[ma] || '',
    exp: { tong: Number(e[5]) || 0, cap: Number(e[6]) || 0, thang: Number(e[7]) || 0, chuoi: Number(e[8]) || 0, luyenCuoi: String(e[9] || ''), hocTap: Number(e[3]) || 0, luyen: Number(e[4]) || 0, diemLop: Number(e[11]) || 0, taTu: Number(e[13]) || 0 },
    hoc: hoc, nop: nop.slice(0, 12),
    luyen: { tong: ls.length, tuan: ls.filter(function (x) { return x.ngay >= dauTuan_(hn); }).length, roi7: roi7,
      ds: ls.slice(0, 15).map(function (x) { return { luc: x.luc, de: x.de, soCau: x.soCau, soDung: x.soDung, exp: x.exp, roi: x.roi, giay: x.giay }; }) },
    thachDau: { tong: tdTong, ds: td.slice(0, 10) }, taTu: taTu, canhBao: canhBao };
}

/** gvCauCuaHs(token, ma) → tiến độ từng bài và từng câu em đã làm (luyện đề + đề cô giao).
 *  Mỗi câu lấy kết quả lần làm MỚI NHẤT; đúng = trọn điểm. Tổng = câu trong phần em được luyện + câu em đã làm. */
function gvCauCuaHs(token, ma) {
  var a = gvAuth_(token), lops = tqLopCuaGv_(a);
  ma = String(ma || '');
  var h = hsConHoc_().filter(function (x) { return x.ma === ma; })[0];
  if (!h) throw new Error('Không thấy học sinh này.');
  if (!a.tatCa && !lops.some(function (l) { return hsCoLop_(h, l); })) throw new Error('Em này không thuộc lớp thầy/cô phụ trách.');
  var lam = {};
  docBang_(TAB.LUOT).filter(function (r) { return String(r[1]) === ma; })
    .sort(function (x, y) { return String(x[2]) < String(y[2]) ? -1 : 1; })
    .forEach(function (r) {
      var ct; try { ct = JSON.parse(r[8] || '[]'); } catch (e) { return; }
      if (!(ct instanceof Array)) return;
      ct.forEach(function (x) {
        if (!(x instanceof Array) || !x[0]) return;
        var m = String(x[0]), o = lam[m] || (lam[m] = { lan: 0, saiLan: 0 }), d = Number(x[2]) || 0;
        o.lan++; if (d < 1) o.saiLan++;
        o.traLoi = String(x[1] == null ? '' : x[1]); o.diem = d; o.luc = String(r[2]);
      });
    });
  var trong = {}, bank = typeof nganHangHs_ === 'function' ? nganHangHs_(timHs_(ma) || h) : nganHang_();
  bank.forEach(function (c) { if (String(c.Bat).toUpperCase() !== 'FALSE') trong[String(c.MaCau)] = 1; });
  var chu = function (c, v) {
    v = String(v == null ? '' : v);
    if (!v) return '(bỏ trống)';
    if (c.Loai === 'TN') {
      var lc = []; try { lc = JSON.parse(c.LuaChon || '[]'); } catch (e) { }
      var i = 'ABCD'.indexOf(v.toUpperCase());
      return i >= 0 && lc[i] != null ? v.toUpperCase() + '. ' + lc[i] : v;
    }
    if (v.charAt(0) === '[') { try { return JSON.parse(v).join(' · '); } catch (e) { } }
    return v;
  };
  var bai = {}, cau = [];
  nganHang_().forEach(function (c) {
    var m = String(c.MaCau), o = lam[m];
    if (!trong[m] && !o) return;
    var khoa = [c.Lop, c.Mon, c.Chuong, c.Bai].join('|');
    var b = bai[khoa] || (bai[khoa] = { lop: String(c.Lop || ''), mon: String(c.Mon || ''), chuong: String(c.Chuong || ''), bai: String(c.Bai || ''), tong: 0, da: 0, dung: 0, sai: 0 });
    b.tong++;
    if (!o) return;
    var ok = o.diem >= 1;
    b.da++; if (ok) b.dung++; else b.sai++;
    cau.push({ maCau: m, mon: b.mon, chuong: b.chuong, bai: b.bai, de: String(c.De || ''), anh: String(c.Anh || ''), dung: ok, diem: o.diem,
      traLoi: chu(c, o.traLoi), dapAn: chu(c, c.DapAn), lan: o.lan, saiLan: o.saiLan, luc: o.luc });
  });
  var so = function (s) { var m = /\d+/.exec(s); return m ? Number(m[0]) : 999; };
  var ds = Object.keys(bai).map(function (k) { return bai[k]; });
  ds.sort(function (x, y) { return x.mon.localeCompare(y.mon, 'vi') || so(x.bai) - so(y.bai) || x.chuong.localeCompare(y.chuong, 'vi'); });
  cau.sort(function (x, y) { return x.mon.localeCompare(y.mon, 'vi') || so(x.bai) - so(y.bai) || (x.luc < y.luc ? 1 : -1); });
  var tong = { tong: 0, da: 0, dung: 0, sai: 0 };
  ds.forEach(function (b) { tong.tong += b.tong; tong.da += b.da; tong.dung += b.dung; tong.sai += b.sai; });
  var giao = typeof kdDeGiaoChiTiet_ === 'function' ? kdDeGiaoChiTiet_(h, docBang_(TAB.LUOT).filter(function (r) { return String(r[1]) === ma; })) : [];
  return { ma: ma, tong: tong, bai: ds, cau: cau, deGiao: giao };
}

/* ===== ModTruyen.gs ===== */
/* ================= Tiến độ truyện linh vật «Ngọn đèn thứ chín mươi» =================
   Tab TruyenLV: Ma, DuLieu (JSON), Luc. Mỗi học sinh 1 dòng.
   DuLieu: { t: { mã linh vật: { n, d, b, c, u, chay } }, h: { buổi họp: 1 }, k: ngày nghe hồi kết, kh: { d, ln } khách, cm: số ngày có luyện, cmd: ngày đếm gần nhất }
   Gộp chứ không ghi đè (đổi máy vẫn còn): số chương, đèn, buổi họp chỉ tăng; câu trả lời theo lần chọn sau.
   - modDuLieuTruyen_: gửi tiến độ về máy. modTruyenLuu: máy gửi lên, trả bản đã gộp. */

var TR_TAB = 'TruyenLV', TR_HEAD = ['Ma', 'DuLieu', 'Luc'];
var TR_LN = ['dragon', 'phoenix', 'cat', 'wolf', 'hero', 'sage', 'tree', 'star', 'dragon_d', 'satan', 'matu', 'fox', 'blackhole', 'jiang'];
if (typeof HEADERS !== 'undefined') HEADERS[TR_TAB] = TR_HEAD;

function trNgay_(s) { return /^\d{4}-\d{2}-\d{2}$/.test(String(s || '')) ? String(s) : ''; }
function trChuan_(x) {
  x = x && typeof x === 'object' ? x : {};
  var r = { t: {}, h: {}, k: trNgay_(x.k), kh: null, cm: Math.max(0, Math.min(9999, Math.floor(Number(x.cm) || 0))), cmd: trNgay_(x.cmd) };
  if (x.kh && trNgay_(x.kh.d) && TR_LN.indexOf(x.kh.ln) >= 0) r.kh = { d: trNgay_(x.kh.d), ln: x.kh.ln };
  var t = x.t && typeof x.t === 'object' ? x.t : {};
  TR_LN.forEach(function (l) {
    var s = t[l]; if (!s || typeof s !== 'object') return;
    var o = {}, n = Math.max(0, Math.min(10, Math.floor(Number(s.n) || 0)));
    if (n) o.n = n; if (trNgay_(s.d)) o.d = trNgay_(s.d); if (trNgay_(s.b)) o.b = trNgay_(s.b); if (s.chay) o.chay = 1;
    Object.keys(s.c || {}).forEach(function (k) {
      if (!/^\d{1,2}$/.test(k)) return; var v = Math.floor(Number(s.c[k]) || 0); if (!v || v > 9) return;
      (o.c = o.c || {})[k] = v; var u = Math.floor(Number((s.u || {})[k]) || 0); if (u > 0) (o.u = o.u || {})[k] = u;
    });
    r.t[l] = o;
  });
  Object.keys(x.h || {}).forEach(function (k) { if (/^[0-3]$/.test(k) && x.h[k]) r.h[k] = 1; });
  return r;
}
function trGop_(a, b) {
  a = trChuan_(a); b = trChuan_(b);
  var nho = function (p, q) { return p && q ? (p < q ? p : q) : p || q; };
  var r = { t: {}, h: {}, k: nho(a.k, b.k), cm: Math.max(a.cm, b.cm), cmd: a.cmd > b.cmd ? a.cmd : b.cmd };
  r.kh = !a.kh ? b.kh : !b.kh ? a.kh : (b.kh.d > a.kh.d ? b.kh : a.kh);
  TR_LN.forEach(function (l) {
    var x = a.t[l], y = b.t[l]; if (!x && !y) return; x = x || {}; y = y || {};
    var o = {}, n = Math.max(x.n || 0, y.n || 0), d = (x.d || '') > (y.d || '') ? x.d : y.d, bb = nho(x.b, y.b);
    if (n) o.n = n; if (d) o.d = d; if (bb) o.b = bb; if (x.chay || y.chay) o.chay = 1;
    var xc = x.c || {}, yc = y.c || {};
    Object.keys(xc).concat(Object.keys(yc)).forEach(function (k) {
      var tx = (x.u || {})[k] || 0, ty = (y.u || {})[k] || 0, lay = !xc[k] || (yc[k] && ty > tx);
      (o.c = o.c || {})[k] = lay ? yc[k] : xc[k]; var tt = lay ? ty : tx; if (tt) (o.u = o.u || {})[k] = tt;
    });
    r.t[l] = o;
  });
  Object.keys(a.h).concat(Object.keys(b.h)).forEach(function (k) { r.h[k] = 1; });
  return r;
}

function trDoc_(ma) {
  var sh = SpreadsheetApp.getActive().getSheetByName(TR_TAB); if (!sh || sh.getLastRow() < 2) return null;
  var v = sh.getRange(2, 1, sh.getLastRow() - 1, 2).getValues();
  for (var i = 0; i < v.length; i++) if (String(v[i][0]) === String(ma)) {
    var o = null; try { o = JSON.parse(String(v[i][1] || '{}')); } catch (e) { o = {}; }
    return { dong: i + 2, du: o };
  }
  return null;
}

function modDuLieuTruyen_(hs) {
  var x = trDoc_(hs.ma);
  return { tienDo: x ? trChuan_(x.du) : null };
}

function modTruyenLuu(token, g) {
  var hs = auth_(token);
  var j = JSON.stringify(g || {});
  if (j.length > 20000) throw new Error('Dữ liệu truyện quá lớn');
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var ss = SpreadsheetApp.getActive(), sh = ss.getSheetByName(TR_TAB);
    if (!sh) { sh = ss.insertSheet(TR_TAB); sh.getRange(1, 1, 1, TR_HEAD.length).setValues([TR_HEAD]); }
    var x = trDoc_(hs.ma), moi = trGop_(x ? x.du : {}, g), hang = [String(hs.ma), JSON.stringify(moi), gioNay_()];
    if (x) sh.getRange(x.dong, 1, 1, 3).setValues([hang]);
    else sh.getRange(sh.getLastRow() + 1, 1, 1, 3).setValues([hang]);
    return moi;
  } finally { lock.releaseLock(); }
}

/* ===== ModVaoMoi.gs ===== */
/* ================= Học sinh vào app lần đầu → báo giáo viên, gửi lời chào =================
   Tab VaoMoi: Ma, MaHS, HoTen, Lop, ThoiGian, DaChao (tên GV, phẩy), DaAn (tên GV, phẩy)
   - modDuLieuVaoMoi_: chạy mỗi lần em tải dữ liệu; lần đầu thật sự (chưa có dấu vết nào) thì ghi 1 dòng + báo đẩy cho GV dạy lớp em.
   - gvVaoMoi: GV xem các em mới vào (14 ngày) ở lớp mình, chưa chào / chưa ẩn.
   - gvVaoMoiChao: gửi lời chào (thành lời nhắn ở màn Tôi của em). gvVaoMoiAn: ẩn khỏi danh sách của GV đó. */

var VM_HEAD = ['Ma', 'MaHS', 'HoTen', 'Lop', 'ThoiGian', 'DaChao', 'DaAn'];
var VM_NGAY = 14;
if (typeof HEADERS !== 'undefined') HEADERS.VaoMoi = VM_HEAD;

function vmDamBao_() {
  var ss = SpreadsheetApp.getActive();
  if (ss.getSheetByName('VaoMoi')) return;
  var sh = ss.insertSheet('VaoMoi');
  sh.getRange(1, 1, 1, VM_HEAD.length).setValues([VM_HEAD]);
}
function vmDoc_() { return SpreadsheetApp.getActive().getSheetByName('VaoMoi') ? docBang_('VaoMoi') : []; }

/** Em đã từng dùng app trước đây? (mốc vào app, đã xem điểm, lượt luyện, linh vật, cổ vũ) */
function vmDaTungVao_(ma) {
  var p = PropertiesService.getScriptProperties();
  if (p.getProperty('VAO_' + ma) || p.getProperty('DLX_' + ma) || p.getProperty('DN_' + ma)) return true;
  try { if (docBang_(TAB.LUOT).some(function (r) { return String(r[1]) === ma; })) return true; } catch (e) { }
  var co = false;
  ['LinhVat', 'CoVu'].forEach(function (t) {
    if (co) return;
    try { var sh = SpreadsheetApp.getActive().getSheetByName(t); if (sh && sh.getLastRow() > 1) co = sh.getRange(2, 1, sh.getLastRow() - 1, 1).getValues().some(function (r) { return String(r[0]) === ma; }); } catch (e) { }
  });
  return co;
}

/** Tên gọi: 2 chữ cuối của họ tên. Hàm thuần. */
function vmTenGoi_(hoTen) { var w = String(hoTen || '').trim().split(/\s+/); return w.slice(-2).join(' '); }

function modDuLieuVaoMoi_(hs) {
  var p = PropertiesService.getScriptProperties();
  if (p.getProperty('MOI_' + hs.ma)) return {};
  var moi = !vmDaTungVao_(hs.ma);
  p.setProperty('MOI_' + hs.ma, moi ? 'moi' : 'cu');
  if (!moi) return {};
  var lops = (hs.lops && hs.lops.length ? hs.lops : [hs.lop]).filter(String);
  try {
    vmDamBao_();
    var sh = SpreadsheetApp.getActive().getSheetByName('VaoMoi');
    sh.getRange(sh.getLastRow() + 1, 1, 1, VM_HEAD.length).setNumberFormat('@')
      .setValues([['V' + Utilities.getUuid().replace(/-/g, '').slice(0, 10), hs.ma, hs.hoTen, lops.join(', '), gioNay_(), '', '']]);
  } catch (e) { }
  if (typeof tbThem_ === 'function') {
    try {
      var gvs = ddDoc_('GiaoVien').filter(function (r) {
        if (!r[0] || !ddGvHoatDong_(r)) return false;
        var l = String(r[1] || '').split(',').map(function (s) { return s.trim(); });
        return lops.some(function (x) { return l.some(function (y) { return ddLopBang_(x, y); }); });
      }).map(function (r) { return 'GV:' + String(r[0]); });
      if (gvs.length) tbThem_(gvs, { tieuDe: '🎉 ' + lops[0] + ': ' + vmTenGoi_(hs.hoTen) + ' vào app lần đầu',
        noiDung: vmTenGoi_(hs.hoTen) + ' vừa đăng nhập lần đầu, thầy cô hãy chào em ấy 1 câu nhé!', loai: 'vaomoi', tag: 'vaomoi-' + hs.ma });
    } catch (e) { }
  }
  return {};
}

/** Các em mới vào app ở lớp của GV (14 ngày gần đây), chưa được GV này chào hay ẩn. */
function gvVaoMoi(token) {
  var gv = gvAuth_(token), tu = new Date(Date.now() - VM_NGAY * 86400000), ds = [];
  var tuS = Utilities.formatDate(tu, 'Asia/Ho_Chi_Minh', 'yyyy-MM-dd');
  vmDoc_().forEach(function (r) {
    if (String(r[4]).slice(0, 10) < tuS) return;
    var chao = String(r[5] || '').split(','), an = String(r[6] || '').split(',');
    if (chao.indexOf(gv.ten) >= 0 || an.indexOf(gv.ten) >= 0) return;
    var lops = String(r[3] || '').split(',').map(function (s) { return s.trim(); }).filter(String);
    var lopGv = lops.filter(function (x) { return gv.lop.some(function (y) { return ddLopBang_(x, y); }); });
    if (!lopGv.length) return;
    ds.push({ id: String(r[0]), ma: String(r[1]), hoTen: String(r[2]), ten: vmTenGoi_(r[2]), lop: lopGv[0], luc: String(r[4]).slice(0, 16) });
  });
  return { ds: ds.reverse() };
}

function vmDanh_(id, cot, ten) {
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var v = vmDoc_(), i = -1;
    v.forEach(function (r, j) { if (String(r[0]) === String(id)) i = j; });
    if (i < 0) throw new Error('Không thấy lượt vào app này.');
    var cu = String(v[i][cot] || '').split(',').filter(String);
    if (cu.indexOf(ten) < 0) cu.push(ten);
    SpreadsheetApp.getActive().getSheetByName('VaoMoi').getRange(i + 2, cot + 1).setValues([[cu.join(',')]]);
    return v[i];
  } finally { lock.releaseLock(); }
}

function gvVaoMoiChao(token, id, noiDung) {
  var gv = gvAuth_(token);
  noiDung = String(noiDung || '').replace(/\s+/g, ' ').trim().slice(0, 300);
  if (!noiDung) throw new Error('Thầy cô gõ lời chào trước nhé.');
  var r = vmDoc_().filter(function (x) { return String(x[0]) === String(id); })[0];
  if (!r) throw new Error('Không thấy lượt vào app này.');
  var lops = String(r[3] || '').split(',').map(function (s) { return s.trim(); });
  if (!gv.tatCa && !lops.some(function (x) { return gv.lop.some(function (y) { return ddLopBang_(x, y); }); })) throw new Error('Em này không thuộc lớp của thầy cô.');
  if (typeof lnDamBao_ === 'function') lnDamBao_();
  var lock = LockService.getScriptLock(); lock.waitLock(20000);
  try { lnThem_([{ ma: String(r[1]), noiDung: noiDung }], lops[0] || '', gv.ten, 'chao'); } finally { lock.releaseLock(); }
  vmDanh_(id, 5, gv.ten);
  return { ok: true };
}

function gvVaoMoiAn(token, id) {
  var gv = gvAuth_(token);
  vmDanh_(id, 6, gv.ten);
  return { ok: true };
}

/* ---------- Quản trị: thống kê học sinh vào app, báo mỗi tuần ---------- */
/** Thứ Hai của tuần chứa ngày 'yyyy-MM-dd'. Hàm thuần. */
function vmThuHai_(ngay) {
  var d = new Date(String(ngay).slice(0, 10) + 'T00:00:00Z'), t = (d.getUTCDay() + 6) % 7;
  d.setUTCDate(d.getUTCDate() - t);
  return d.toISOString().slice(0, 10);
}
function vmCongNgay_(ngay, n) { var d = new Date(ngay + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); }

/** → { tong, daVao, chuaVao, lop:[{lop, si, daVao, moiTuan}], tuan:[{tu, den, so}], moi:[{ten, lop, luc}] (tuần này), batDau } */
function qtThongKeVaoApp_() {
  var hs = hsConHoc_(), vao = hsDaVao_(), p = PropertiesService.getScriptProperties().getProperties() || {};
  Object.keys(p).forEach(function (k) { var m = /^MOI_(.+)$/.exec(k); if (m && p[k] === 'moi') vao[m[1]] = 1; });
  var nay = homNay_(), dauTuan = vmThuHai_(nay), rows = vmDoc_(), lop = {}, tuan = {}, moi = [];
  rows.forEach(function (r) {
    var ng = String(r[4]).slice(0, 10), th = vmThuHai_(ng);
    tuan[th] = (tuan[th] || 0) + 1;
    if (th === dauTuan) moi.push({ ten: String(r[2]), lop: String(r[3]), luc: String(r[4]).slice(0, 16) });
  });
  var moiTuan = {};
  rows.forEach(function (r) { if (vmThuHai_(String(r[4]).slice(0, 10)) === dauTuan) moiTuan[String(r[1])] = 1; });
  hs.forEach(function (h) {
    (h.lops && h.lops.length ? h.lops : [h.lop]).forEach(function (l) {
      if (!l) return;
      var o = lop[l] || (lop[l] = { lop: l, si: 0, daVao: 0, moiTuan: 0 });
      o.si++; if (vao[h.ma]) o.daVao++; if (moiTuan[h.ma]) o.moiTuan++;
    });
  });
  var dsTuan = [];
  for (var i = 7; i >= 0; i--) { var tu = vmCongNgay_(dauTuan, -7 * i); dsTuan.push({ tu: tu, den: vmCongNgay_(tu, 6), so: tuan[tu] || 0 }); }
  var daVao = hs.filter(function (h) { return vao[h.ma]; }).length;
  return { tong: hs.length, daVao: daVao, chuaVao: hs.length - daVao, lop: Object.keys(lop).sort().map(function (k) { return lop[k]; }),
    tuan: dsTuan, moi: moi.reverse(), batDau: rows.length ? String(rows[0][4]).slice(0, 10) : nay };
}

/** Chạy mỗi giờ: thứ Hai từ 7 giờ, gửi 1 lần/tuần cho giáo viên quản trị (lớp '*') số em vào app lần đầu tuần trước. */
function vmBaoTuan_(gio) {
  var nay = homNay_(), d = new Date(nay + 'T00:00:00Z');
  if (d.getUTCDay() !== 1 || gio < 7) return;
  var p = PropertiesService.getScriptProperties(), k = 'VM_BAO_' + nay;
  if (p.getProperty(k)) return;
  p.setProperty(k, '1');
  var truoc = vmCongNgay_(nay, -7), so = 0, theoLop = {};
  vmDoc_().forEach(function (r) {
    if (vmThuHai_(String(r[4]).slice(0, 10)) !== truoc) return;
    so++; var l = String(r[3]).split(',')[0].trim(); theoLop[l] = (theoLop[l] || 0) + 1;
  });
  var tk = qtThongKeVaoApp_(), gvs = ddDoc_('GiaoVien').filter(function (r) { return r[0] && ddGvHoatDong_(r) && /\*/.test(String(r[1])); }).map(function (r) { return 'GV:' + String(r[0]); });
  if (!gvs.length || typeof tbThem_ !== 'function') return;
  var top = Object.keys(theoLop).sort(function (a, b) { return theoLop[b] - theoLop[a]; }).slice(0, 3).map(function (l) { return l + ' ' + theoLop[l]; }).join(', ');
  tbThem_(gvs, { tieuDe: '📈 Tuần qua: ' + so + ' học sinh vào app lần đầu', noiDung: (top ? top + '. ' : '') + 'Tổng đã vào ' + tk.daVao + '/' + tk.tong + ' em.', loai: 'vaomoi-tuan', tag: 'vaomoi-tuan' });
}
