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
