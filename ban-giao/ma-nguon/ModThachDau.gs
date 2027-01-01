/** Mô-đun thách đấu (tiền tố thd): em A chọn 1 bạn B cùng lớp (bấm ô bạn ở tab Lớp) → A làm 10 câu → B nhận lời làm đúng 10 câu đó
    hoặc từ chối. Ai đúng nhiều hơn thắng (bằng nhau: ai nhanh hơn; bằng cả hai: hoà).
    - Thắng: TD_EXP_THANG (25). Hoà: mỗi bạn một nửa. Bị từ chối / bạn không trả lời sau TD_HAN_NGAY ngày: A nhận TD_EXP_TUCHOI (10).
    - Bị từ chối, A gửi được 1 câu trêu (chọn sẵn, không gõ tự do).
    - EXP thách đấu tính vào EXP luyện đề nhưng KHÔNG ăn vào giới hạn 30 EXP / ngày (cộng qua thdThuongTatCa_ như thưởng thử thách).
    Trạng thái: nhap (A chưa nộp) → cho (chờ B) → xong / tuchoi / het; huy (A bỏ dở quá 1 ngày). */

var THD_TAB = 'ThachDau';
var THD_HEAD = ['Ma', 'TuMa', 'DenMa', 'Lop', 'DsCau', 'TaoLuc', 'TrangThai', 'LuotTu', 'DungTu', 'GiayTu', 'LuotDen', 'DungDen', 'GiayDen',
  'KetQua', 'ThuongTu', 'ThuongDen', 'Treu', 'CapNhat', 'DaXem'];
var THD_TREU = ['Bạn sợ sao B-)', 'Không dám nhận lời à 😏', 'Hẹn bạn trận sau nha 😎', 'Mình luyện đề chờ bạn đó 💪', 'Lần sau phải đấu đó nha 🤝'];

function thdCH_() {
  var c = docCauHinh_(), so = function (k, md) { var v = Number(c[k]); return c[k] === '' || c[k] == null || !isFinite(v) ? md : v; };
  return { thang: so('TD_EXP_THANG', 25), tuChoi: so('TD_EXP_TUCHOI', 10), han: so('TD_HAN_NGAY', 3), toiDa: so('TD_TOI_DA_NGAY', 3), soCau: so('TD_SO_CAU', 10), banMoi: so('TD_EXP_BAN_MOI', 10) };
}
function thdTab_() { return modTtTaoTab_(THD_TAB, THD_HEAD, null); }
function thdDoc_() {
  return modTtDoc_(THD_TAB, THD_HEAD.length).map(function (r, i) {
    var o = { dong: i + 2 };
    THD_HEAD.forEach(function (h, k) { o[h] = r[k] instanceof Date ? Utilities.formatDate(r[k], 'Asia/Ho_Chi_Minh', 'yyyy-MM-dd HH:mm:ss') : r[k]; });
    o.Ma = String(o.Ma); o.TuMa = String(o.TuMa); o.DenMa = String(o.DenMa); o.TrangThai = String(o.TrangThai || '');
    return o;
  }).filter(function (o) { return o.Ma; });
}
function thdGhi_(o, doi) {
  var sh = SpreadsheetApp.getActive().getSheetByName(THD_TAB);
  Object.keys(doi).forEach(function (k) { o[k] = doi[k]; });
  o.CapNhat = gioNay_();
  sh.getRange(o.dong, 1, 1, THD_HEAD.length).setNumberFormat('@').setValues([THD_HEAD.map(function (h) { return o[h] == null ? '' : o[h]; })]);
}

/** Lần vào app gần nhất (ngày): mốc VAO_ (ghi khi mở app) hoặc mốc đã xem điểm DLX_. '' = chưa từng. */
function thdLanVao_(ma) {
  var p = PropertiesService.getScriptProperties(), a = String(p.getProperty('VAO_' + ma) || ''), b = String(p.getProperty('DLX_' + ma) || '').slice(0, 10);
  return a > b ? a : b;
}
function thdGhiVao_(ma) {
  var p = PropertiesService.getScriptProperties(), hn = homNay_();
  if (p.getProperty('VAO_' + ma) !== hn) p.setProperty('VAO_' + ma, hn);
}
function thdSoNgay_(a, b) { return Math.round((new Date(b + 'T00:00:00Z') - new Date(a + 'T00:00:00Z')) / 86400000); }
/** Lời nhắc cho người thách khi bạn kia ít vào app. Hàm thuần. */
function thdCanhBao_(lanVao, homNay) {
  if (!lanVao) return 'Bạn này chưa đăng nhập app lần nào, có thể sẽ không thấy lời thách đấu của em.';
  var n = thdSoNgay_(lanVao.slice(0, 10), homNay);
  return n > 5 ? 'Bạn này đã ' + n + ' ngày không vào app, có thể lâu mới thấy lời thách đấu.' : '';
}
function thdCungLop_(a, b) {
  var la = a.lops || [a.lop], lb = b.lops || [b.lop];
  return la.filter(function (x) { return x && lb.indexOf(x) >= 0; })[0] || '';
}

/** Kết quả 1 trận khi B đã nộp. Hàm thuần. → 'tu' | 'den' | 'hoa' */
function thdAiThang_(dungTu, giayTu, dungDen, giayDen) {
  dungTu = Number(dungTu) || 0; dungDen = Number(dungDen) || 0;
  if (dungTu !== dungDen) return dungTu > dungDen ? 'tu' : 'den';
  giayTu = Number(giayTu) || 0; giayDen = Number(giayDen) || 0;
  if (giayTu !== giayDen) return giayTu < giayDen ? 'tu' : 'den';
  return 'hoa';
}
function thdThuong_(kq, ch) {
  if (kq === 'tu') return [ch.thang, 0];
  if (kq === 'den') return [0, ch.thang];
  var nua = Math.round(ch.thang / 2); return [nua, nua];
}

/** Hết hạn: 'cho' quá TD_HAN_NGAY ngày → het (A được điểm mặc định); 'nhap' quá 1 ngày → huy. Gọi trong lock. */
function thdDonHan_(ds, ch) {
  var hn = homNay_();
  ds.forEach(function (o) {
    var n = thdSoNgay_(String(o.CapNhat || o.TaoLuc).slice(0, 10), hn);
    if (o.TrangThai === 'cho' && n >= ch.han) {
      thdGhi_(o, { TrangThai: 'het', ThuongTu: ch.tuChoi });
      try { tbThem_([o.TuMa], { tieuDe: '⌛ Lời thách đấu đã hết hạn', noiDung: 'Bạn ' + thdTen_(o.DenMa) + ' không nhận lời sau ' + ch.han + ' ngày. Em vẫn được +' + ch.tuChoi + ' EXP.', loai: 'td', tag: 'td' }); } catch (e) { }
    } else if (o.TrangThai === 'nhap' && n >= 1) thdGhi_(o, { TrangThai: 'huy' });
  });
}
/** Cộng ngay EXP thách đấu vào bảng Exp (đồng bộ sau sẽ tính lại từ đầu bằng thdThuongTatCa_, khớp số). Không đụng chuỗi / ngày luyện cuối. */
function thdCongExp_(ma, them) {
  var sh = SpreadsheetApp.getActive().getSheetByName(TAB.EXP); if (!sh || !them) return;
  var f = sh.getRange('A:A').createTextFinder(ma).matchEntireCell(true).findNext(); if (!f) return;
  var row = f.getRow(), v = sh.getRange(row, 1, 1, HEADERS.Exp.length).getValues()[0], heSo = soCH_(docCauHinh_(), 'CAP_HE_SO');
  var luyen = (Number(v[4]) || 0) + them, tong = Math.max(0, (Number(v[3]) || 0) + luyen + (Number(v[11]) || 0) + (Number(v[13]) || 0));
  sh.getRange(row, 5, 1, 4).setValues([[luyen, tong, capTuExp_(tong, heSo).cap, (Number(v[7]) || 0) + them]]);
}
function thdTen_(ma) { var h = timHs_(ma); return h ? modTtTenNgan_(h.hoTen) : ma; }

/* ---------- API học sinh ---------- */

/** A tạo trận với bạn denMa → { ma } rồi làm đề '@td:<ma>'. */
function modTdTao(token, denMa) {
  var hs = auth_(token), ch = thdCH_();
  chanGioHoc_(hs);
  denMa = String(denMa || '').trim().toUpperCase();
  if (!denMa || denMa === hs.ma) throw new Error('Em không thể tự thách đấu mình.');
  var ban = timHs_(denMa);
  if (!ban || /nghỉ|gộp/i.test(ban.trangThai)) throw new Error('Không tìm thấy bạn này.');
  var lop = thdCungLop_(hs, ban);
  if (!lop) throw new Error('Chỉ thách đấu được bạn cùng lớp.');
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    thdTab_();
    var ds = thdDoc_(), hn = homNay_();
    thdDonHan_(ds, ch);
    var dang = ds.filter(function (o) { return (o.TrangThai === 'nhap' || o.TrangThai === 'cho') && ((o.TuMa === hs.ma && o.DenMa === denMa) || (o.TuMa === denMa && o.DenMa === hs.ma)); })[0];
    if (dang) {
      if (dang.TrangThai === 'nhap' && dang.TuMa === hs.ma) return { ma: dang.Ma, cu: true };
      throw new Error(dang.TuMa === hs.ma ? 'Em đang chờ bạn này nhận lời rồi.' : dang.TrangThai === 'nhap' ? 'Bạn này đang làm đề thách đấu em, đợi bạn làm xong rồi nhận lời nhé!' : 'Bạn này đang thách đấu em: vào Luyện đề để nhận lời nhé!');
    }
    var homNay = ds.filter(function (o) { return o.TuMa === hs.ma && String(o.TaoLuc).slice(0, 10) === hn && o.TrangThai !== 'huy'; }).length;
    if (homNay >= ch.toiDa) throw new Error('Hôm nay em đã thách đấu đủ ' + ch.toiDa + ' lần, mai tiếp nhé!');
    var dkMax = Number(docCauHinh_()['LUYEN_DO_KHO_TOI_DA']) || 0, bank = typeof nganHangHs_ === 'function' ? nganHangHs_(hs) : nganHang_();
    if (dkMax) { var de_ = bank.filter(function (c) { return !(Number(c.DoKho) > dkMax); }); if (de_.length >= ch.soCau) bank = de_; }
    datUuTienCau_(hs.ma);
    var cau = chonCau_(bank, '', ch.soCau, Math.random);
    CAU_UU_TIEN_ = null;
    if (cau.length < 3) throw new Error('Kho đề của lớp chưa đủ câu để thách đấu.');
    var ma = 'TD' + Utilities.getUuid().replace(/-/g, '').slice(0, 8).toUpperCase(), sh = SpreadsheetApp.getActive().getSheetByName(THD_TAB), gio = gioNay_();
    var dong = { Ma: ma, TuMa: hs.ma, DenMa: denMa, Lop: lop, DsCau: cau.map(function (c) { return c.MaCau; }).join(','), TaoLuc: gio, TrangThai: 'nhap', CapNhat: gio };
    sh.getRange(sh.getLastRow() + 1, 1, 1, THD_HEAD.length).setNumberFormat('@').setValues([THD_HEAD.map(function (h) { return dong[h] == null ? '' : dong[h]; })]);
    return { ma: ma };
  } finally { lock.releaseLock(); }
}

/** layDe('@td:<ma>'): 10 câu của trận, đúng thứ tự cho cả 2 bạn. */
function thdCauDe_(hs, ma) {
  var o = thdDoc_().filter(function (x) { return x.Ma === ma; })[0];
  if (!o) throw new Error('Không tìm thấy trận thách đấu này.');
  var laTu = o.TuMa === hs.ma, laDen = o.DenMa === hs.ma;
  if (laTu && !(o.TrangThai === 'nhap' && !o.LuotTu)) throw new Error('Em đã làm đề thách đấu này rồi.');
  if (laDen && o.TrangThai !== 'cho') throw new Error(o.TrangThai === 'xong' ? 'Trận này đã xong.' : 'Lời thách đấu không còn.');
  if (!laTu && !laDen) throw new Error('Trận này không phải của em.');
  var theoMa = {};
  nganHang_().forEach(function (c) { theoMa[String(c.MaCau)] = c; });
  var cau = String(o.DsCau).split(',').filter(function (m) { return theoMa[m]; }).map(function (m) { return theoMa[m]; });
  if (!cau.length) throw new Error('Câu hỏi của trận này không còn.');
  return { cau: cau, nhan: '⚔️ Thách đấu với ' + thdTen_(laTu ? o.DenMa : o.TuMa) + ' [' + ma + ']' };
}

/** Sau mỗi lượt nộp (nopBai): ghi điểm vào trận; B nộp xong thì chấm thắng thua. */
function thdSauNop_(hs, de, soDung, giay, maLuot) {
  var m = /\[(TD[0-9A-F]+)\]\s*$/.exec(String(de.chuong || ''));
  if (!m) return null;
  thdTab_();
  var ch = thdCH_(), o = thdDoc_().filter(function (x) { return x.Ma === m[1]; })[0];
  if (!o) return null;
  if (o.TuMa === hs.ma && o.TrangThai === 'nhap') {
    thdGhi_(o, { TrangThai: 'cho', LuotTu: maLuot, DungTu: soDung, GiayTu: giay });
    try { tbThem_([o.DenMa], { tieuDe: '⚔️ ' + modTtTenNgan_(hs.hoTen) + ' thách đấu em!', noiDung: '10 câu, ai đúng nhiều hơn được +' + ch.thang + ' EXP. Vào mục Luyện đề để nhận lời nhé!', loai: 'td', tag: 'td' }); } catch (e) { }
    return { cho: true, ten: thdTen_(o.DenMa) };
  }
  if (o.DenMa === hs.ma && o.TrangThai === 'cho') {
    var kq = thdAiThang_(o.DungTu, o.GiayTu, soDung, giay), th = thdThuong_(kq, ch);
    /* lần đầu 2 bạn đấu với nhau (chưa có trận xong nào giữa 2 bạn): cả 2 được thêm +banMoi EXP */
    var banMoi = ch.banMoi > 0 && !thdDoc_().some(function (x) { return x.Ma !== o.Ma && x.TrangThai === 'xong' && ((x.TuMa === o.TuMa && x.DenMa === o.DenMa) || (x.TuMa === o.DenMa && x.DenMa === o.TuMa)); });
    if (banMoi) th = [(Number(th[0]) || 0) + ch.banMoi, (Number(th[1]) || 0) + ch.banMoi];
    thdGhi_(o, { TrangThai: 'xong', LuotDen: maLuot, DungDen: soDung, GiayDen: giay, KetQua: kq, ThuongTu: th[0], ThuongDen: th[1] });
    if (th[1]) thdCongExp_(hs.ma, th[1]);
    if (th[0]) thdCongExp_(o.TuMa, th[0]);
    var tiSo = thdSo_(o.DungTu) + ' – ' + thdSo_(soDung), tenDen = modTtTenNgan_(hs.hoTen);
    try {
      tbThem_([o.TuMa], { tieuDe: kq === 'tu' ? '🏆 Em thắng ' + tenDen + '!' : kq === 'den' ? '😅 ' + tenDen + ' thắng em rồi' : '🤝 Hoà với ' + tenDen, noiDung: 'Tỉ số ' + tiSo + (th[0] ? '. Em được +' + th[0] + ' EXP' + (banMoi ? ' (có +' + ch.banMoi + ' đấu bạn mới)' : '') + '.' : '. Luyện thêm rồi thách lại nhé!'), loai: 'td', tag: 'td' });
    } catch (e) { }
    return { xong: true, ma: o.Ma, banMoi: banMoi ? ch.banMoi : 0, ketQua: kq === 'den' ? 'thang' : kq === 'tu' ? 'thua' : 'hoa', thuong: th[1], tiSo: thdSo_(soDung) + ' – ' + thdSo_(o.DungTu), ten: thdTen_(o.TuMa) };
  }
  return null;
}
function thdSo_(x) { return String(Math.round((Number(x) || 0) * 100) / 100).replace('.', ','); }

/** B từ chối lời thách. */
function modTdTuChoi(token, ma) {
  var hs = auth_(token), ch = thdCH_();
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var o = thdDoc_().filter(function (x) { return x.Ma === String(ma); })[0];
    if (!o || o.DenMa !== hs.ma || o.TrangThai !== 'cho') throw new Error('Lời thách đấu không còn.');
    thdGhi_(o, { TrangThai: 'tuchoi', ThuongTu: ch.tuChoi });
    thdCongExp_(o.TuMa, ch.tuChoi);
    try { tbThem_([o.TuMa], { tieuDe: '🙅 ' + modTtTenNgan_(hs.hoTen) + ' từ chối thách đấu', noiDung: 'Em vẫn được +' + ch.tuChoi + ' EXP. Vào Luyện đề để gửi lời nhắn cho bạn ấy nhé!', loai: 'td', tag: 'td' }); } catch (e) { }
    return { ok: true };
  } finally { lock.releaseLock(); }
}

/** A gửi 1 câu trêu (chọn trong THD_TREU) sau khi bị từ chối / hết hạn. */
function modTdTreu(token, ma, so) {
  var hs = auth_(token), i = Number(so);
  if (!(i >= 0 && i < THD_TREU.length)) throw new Error('Câu nhắn không hợp lệ.');
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var o = thdDoc_().filter(function (x) { return x.Ma === String(ma); })[0];
    if (!o || o.TuMa !== hs.ma || (o.TrangThai !== 'tuchoi' && o.TrangThai !== 'het')) throw new Error('Không gửi được lời nhắn cho trận này.');
    if (o.Treu) throw new Error('Em đã gửi lời nhắn rồi.');
    thdGhi_(o, { Treu: THD_TREU[i], DaXem: '' });
    try { tbThem_([o.DenMa], { tieuDe: '💬 ' + modTtTenNgan_(hs.hoTen) + ' nhắn em', noiDung: THD_TREU[i], loai: 'td', tag: 'td' }); } catch (e) { }
    return { ok: true };
  } finally { lock.releaseLock(); }
}

/** B đã xem lời nhắn / kết quả mới. */
function modTdDaXem(token) {
  var hs = auth_(token);
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    thdDoc_().forEach(function (o) { if (o.DenMa === hs.ma && o.Treu && !o.DaXem) thdGhi_(o, { DaXem: gioNay_() }); });
    return { ok: true };
  } finally { lock.releaseLock(); }
}

/** Gắn vào d.mod.ThachDau. Đồng thời ghi mốc "vào app hôm nay". */
function modDuLieuThachDau_(hs, d) {
  try { thdGhiVao_(hs.ma); } catch (e) { }
  var ch = thdCH_(), ds = thdDoc_();
  if (ds.some(function (o) { return o.TrangThai === 'cho' || o.TrangThai === 'nhap'; })) {
    var lock = LockService.getScriptLock();
    if (lock.tryLock(5000)) { try { thdDonHan_(ds, ch); } finally { lock.releaseLock(); } }
  }
  var cua = ds.filter(function (o) { return o.TuMa === hs.ma || o.DenMa === hs.ma; }), tenM = {}, nh = typeof thdNhanDoc_ === 'function' ? thdNhanDoc_() : {}, nhanMoi = [];
  var ten = function (m) { return tenM[m] || (tenM[m] = thdTen_(m)); };
  var ra = function (o) {
    var laTu = o.TuMa === hs.ma, ban = laTu ? o.DenMa : o.TuMa;
    var x = { ma: o.Ma, ban: ten(ban), laTu: laTu, tt: o.TrangThai, ngay: String(o.CapNhat || o.TaoLuc).slice(0, 16), soCau: String(o.DsCau).split(',').length };
    if (o.TrangThai === 'xong') {
      x.toi = Number(laTu ? o.DungTu : o.DungDen) || 0; x.banDung = Number(laTu ? o.DungDen : o.DungTu) || 0;
      x.kq = o.KetQua === 'hoa' ? 'hoa' : (o.KetQua === 'tu') === laTu ? 'thang' : 'thua';
      x.thuong = Number(laTu ? o.ThuongTu : o.ThuongDen) || 0;
      var t = nh[o.Ma] || {}, di = t[laTu ? 'tu' : 'den'], den = t[laTu ? 'den' : 'tu'];
      x.daNhan = !!di; if (di) x.nhanDi = di.nd;
      if (den) { x.nhanDen = den.nd; if (!den.xem) nhanMoi.push({ ban: x.ban, nd: den.nd }); }
    }
    if (o.TrangThai === 'cho' && laTu) x.toi = Number(o.DungTu) || 0;
    if ((o.TrangThai === 'tuchoi' || o.TrangThai === 'het') && laTu) { x.thuong = Number(o.ThuongTu) || 0; x.daTreu = !!o.Treu; }
    if (o.Treu && !laTu) { x.treu = String(o.Treu); x.treuMoi = !o.DaXem; }
    return x;
  };
  var moi = cua.filter(function (o) { return o.TrangThai !== 'huy'; }).sort(function (a, b) { return String(b.CapNhat) < String(a.CapNhat) ? -1 : 1; });
  return {
    nhan: moi.filter(function (o) { return o.DenMa === hs.ma && o.TrangThai === 'cho'; }).map(ra),
    nhap: moi.filter(function (o) { return o.TuMa === hs.ma && o.TrangThai === 'nhap'; }).map(ra),
    cho: moi.filter(function (o) { return o.TuMa === hs.ma && o.TrangThai === 'cho'; }).map(ra),
    xong: moi.filter(function (o) { return ['xong', 'tuchoi', 'het'].indexOf(o.TrangThai) >= 0; }).slice(0, 8).map(ra),
    treu: moi.filter(function (o) { return o.DenMa === hs.ma && o.Treu && !o.DaXem; }).map(ra),
    mau: THD_TREU, mauNhan: typeof THD_NHAN !== 'undefined' ? THD_NHAN : null, nhanMoi: nhanMoi, expThang: ch.thang, expTuChoi: ch.tuChoi, han: ch.han
  };
}

/** Hồ sơ bạn (modThuThachHoSo) thêm: lần vào app + trạng thái thách đấu với bạn đó. */
function thdHoSoThem_(hs, ban) {
  var lv = thdLanVao_(ban.ma);
  var o = thdDoc_().filter(function (x) { return (x.TrangThai === 'nhap' || x.TrangThai === 'cho') && ((x.TuMa === hs.ma && x.DenMa === ban.ma) || (x.TuMa === ban.ma && x.DenMa === hs.ma)); })[0];
  return {
    canhBaoTd: thdCanhBao_(lv, homNay_()), cungLop: !!thdCungLop_(hs, ban),
    tdDang: o ? (o.TuMa === hs.ma ? (o.TrangThai === 'nhap' ? 'nhap' : 'cho') : (o.TrangThai === 'cho' ? 'nhan' : 'banlam')) : '', tdMa: o ? o.Ma : '', tdExp: thdCH_().thang
  };
}

/** Thưởng thách đấu cho bảng EXP (đồng bộ): { ma: { exp, thang } }. */
function thdThuongTatCa_(homNay) {
  var out = {}, th = String(homNay).slice(0, 7);
  thdDoc_().forEach(function (o) {
    [[o.TuMa, o.ThuongTu], [o.DenMa, o.ThuongDen]].forEach(function (p) {
      var v = Number(p[1]) || 0; if (!v || !p[0]) return;
      var x = out[p[0]] = out[p[0]] || { exp: 0, thang: 0 };
      x.exp += v; if (String(o.CapNhat).slice(0, 7) === th) x.thang += v;
    });
  });
  return out;
}

/* ---------- Nhắn sau trận (chỉ câu có sẵn, mỗi bạn 1 lần/trận) — ScriptProperty TD_NHAN = { maTran: { tu: {nd, luc, xem}, den: {...} } } ---------- */
var THD_NHAN = {
  thang: ['Lêu lêu thua rồi kìa 🤓', 'Hẹn tái đấu nha 🔥', 'Luyện thêm rồi thách mình tiếp nhé 💪', 'Good game 🤝'],
  thua: ['Kay quá 😠', 'Lần sau mình gỡ lại 😤', 'Tái đấu không? 🔥', 'Mình sẽ luyện thêm, chờ đó! 💪'],
  hoa: ['Hoà rồi, tái đấu phân thắng bại nha 🔥', 'GG! Ngang tài ngang sức 🤝', 'Trận sau mình không nhường đâu 😎']
};
function thdNhanDoc_() { try { return JSON.parse(PropertiesService.getScriptProperties().getProperty('TD_NHAN') || '{}') || {}; } catch (e) { return {}; } }
function thdNhanGhi_(m) {
  var ks = Object.keys(m);
  if (ks.length > 400) ks.sort(function (a, b) { return String((m[a].tu || m[a].den || {}).luc) < String((m[b].tu || m[b].den || {}).luc) ? -1 : 1; }).slice(0, ks.length - 400).forEach(function (k) { delete m[k]; });
  PropertiesService.getScriptProperties().setProperty('TD_NHAN', JSON.stringify(m));
}
function thdKqCua_(o, laTu) { return o.KetQua === 'hoa' ? 'hoa' : (o.KetQua === 'tu') === laTu ? 'thang' : 'thua'; }
function modTdNhan(token, ma, so) {
  var hs = auth_(token), i = Number(so);
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var o = thdDoc_().filter(function (x) { return x.Ma === String(ma); })[0];
    if (!o || o.TrangThai !== 'xong' || (o.TuMa !== hs.ma && o.DenMa !== hs.ma)) throw new Error('Không gửi được lời nhắn cho trận này.');
    var laTu = o.TuMa === hs.ma, mau = THD_NHAN[thdKqCua_(o, laTu)];
    if (!(i >= 0 && i < mau.length)) throw new Error('Câu nhắn không hợp lệ.');
    var m = thdNhanDoc_(), t = m[o.Ma] = m[o.Ma] || {}, ben = laTu ? 'tu' : 'den';
    if (t[ben]) throw new Error('Em đã nhắn bạn ấy rồi.');
    t[ben] = { nd: mau[i], luc: gioNay_(), xem: '' };
    thdNhanGhi_(m);
    try { tbThem_([laTu ? o.DenMa : o.TuMa], { tieuDe: '💬 ' + modTtTenNgan_(hs.hoTen) + ' nhắn em sau trận', noiDung: mau[i], loai: 'td', tag: 'td' }); } catch (e) { }
    return { ok: true };
  } finally { lock.releaseLock(); }
}
function modTdNhanXem(token) {
  var hs = auth_(token);
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var m = thdNhanDoc_(), doi = false;
    thdDoc_().forEach(function (o) {
      var t = m[o.Ma]; if (!t) return;
      var ben = o.TuMa === hs.ma ? 'den' : o.DenMa === hs.ma ? 'tu' : '';   /* lời nhắn bạn kia gửi cho em */
      if (ben && t[ben] && !t[ben].xem) { t[ben].xem = gioNay_(); doi = true; }
    });
    if (doi) thdNhanGhi_(m);
    return { ok: true };
  } finally { lock.releaseLock(); }
}
