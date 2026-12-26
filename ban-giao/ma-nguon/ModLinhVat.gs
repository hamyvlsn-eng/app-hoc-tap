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
