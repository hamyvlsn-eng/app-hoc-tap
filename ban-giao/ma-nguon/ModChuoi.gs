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
