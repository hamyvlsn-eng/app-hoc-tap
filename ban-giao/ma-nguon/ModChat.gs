/* Trò chuyện nhóm lớp: phần cần dữ liệu app (ai đang hỏi, giờ khoá, trừ / hoàn EXP). Tin nhắn nằm ở bảng chat_tin (api/chat.mjs). */
var CHAT_PHAT_TAB = 'ChatPhat', CHAT_PHAT_HEAD = ['TinId', 'Ma', 'Lop', 'Exp', 'ThoiGian', 'GiaoVien', 'Hoan'], CHAT_TRU_EXP = 100;
if (typeof HEADERS !== 'undefined') HEADERS[CHAT_PHAT_TAB] = CHAT_PHAT_HEAD;

/** Câu báo khoá của học sinh ('' = đang mở): trong giờ học của lớp, và 22h–6h. */
function chatCauKhoa_(trongGio, gio) {
  if (gio >= '22:00' || gio < '06:00') return 'Nhóm lớp nghỉ từ 22 giờ đến 6 giờ sáng. Em ngủ sớm nhé!';
  return trongGio ? 'Đang trong giờ học của lớp nên nhóm chat tạm khoá. Em tập trung học nhé!' : '';
}

function chatAi_(token) {
  if (String(token || '').indexOf('GV:') === 0) {
    var a = gvAuth_(token);
    return { gv: true, ma: 'GV:' + a.ten, ten: a.ten, lops: a.lop, khoa: '' };
  }
  var hs = auth_(token), lops = hs.lops && hs.lops.length ? hs.lops : [hs.lop];
  return { gv: false, ma: hs.ma, ten: hs.hoTen, lops: lops, khoa: chatCauKhoa_(!!gameKhoaNay_(lops).cau, gioNay_().slice(11, 16)) };
}

function chatPhatDoc_() {
  var sh = SpreadsheetApp.getActive().getSheetByName(CHAT_PHAT_TAB);
  if (!sh || sh.getLastRow() < 2) return [];
  return sh.getRange(2, 1, sh.getLastRow() - 1, CHAT_PHAT_HEAD.length).getValues();
}

/** Trừ (hoan = false) hoặc hoàn (hoan = true) EXP cho 1 tin. Không để tổng EXP âm. → số EXP đã đổi. */
function chatPhat_(token, ma, lop, tinId, hoan) {
  var a = gvAuth_(token), ss = SpreadsheetApp.getActive(), sh = ss.getSheetByName(CHAT_PHAT_TAB);
  if (!sh) { sh = ss.insertSheet(CHAT_PHAT_TAB); sh.appendRow(CHAT_PHAT_HEAD); }
  var lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    var ds = chatPhatDoc_(), i = -1;
    ds.forEach(function (r, k) { if (String(r[0]) === String(tinId) && !String(r[6])) i = k; });
    var so;
    if (hoan) {
      if (i < 0) return 0;
      so = Number(ds[i][3]) || 0;
      sh.getRange(i + 2, 7).setValue('1');
      thdCongExp_(ma, so);
    } else {
      if (i >= 0) return Number(ds[i][3]) || 0;
      so = Math.max(0, Math.min(CHAT_TRU_EXP, Number((expCuaHs_(ma) || {}).tong) || 0));
      sh.appendRow([String(tinId), ma, lop, so, gioNay_(), a.ten, '']);
      thdCongExp_(ma, -so);
      try { tbThem_([ma], { tieuDe: '⚠️ Tin nhắn chưa phù hợp', noiDung: 'Em bị trừ ' + so + ' EXP vì tin nhắn trong nhóm lớp ' + lop + '. Mình nói chuyện lịch sự nhé!', loai: 'chat', tag: 'chat' }); } catch (e) { }
    }
    PropertiesService.getScriptProperties().setProperty('DATA_VER', String(Date.now()));
    return so;
  } finally { lock.releaseLock(); }
}

/** Cho đồng bộ tính lại bảng EXP: → { ma: { exp: số âm, thang: số âm } } */
function chatPhatTatCa_(homNay) {
  var out = {}, th = String(homNay).slice(0, 7);
  chatPhatDoc_().forEach(function (r) {
    if (!r[1] || String(r[6])) return;
    var x = out[r[1]] = out[r[1]] || { exp: 0, thang: 0 }, v = Number(r[3]) || 0, t = r[4] instanceof Date ? Utilities.formatDate(r[4], 'Asia/Ho_Chi_Minh', 'yyyy-MM') : String(r[4]).slice(0, 7);
    x.exp -= v; if (t === th) x.thang -= v;
  });
  return out;
}
