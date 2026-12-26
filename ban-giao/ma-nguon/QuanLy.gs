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
