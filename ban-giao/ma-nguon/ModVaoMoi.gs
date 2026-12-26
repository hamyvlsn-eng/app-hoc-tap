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
