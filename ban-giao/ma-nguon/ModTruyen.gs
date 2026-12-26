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
