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
