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
