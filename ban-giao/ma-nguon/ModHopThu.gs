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
