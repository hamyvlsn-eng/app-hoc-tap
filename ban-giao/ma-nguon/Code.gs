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
