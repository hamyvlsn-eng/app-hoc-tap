/**
 * Mô-đun D – Thử thách tháng của lớp + Hồ sơ bạn + Cổ vũ.
 * Tab mới: ThuThach (thầy đặt), CoVu (app ghi). Chỉ ĐỌC Sheet lớp; không tự cộng EXP thưởng.
 * Cần Code.gs (TAB, docBang_, docCauHinh_) và Api.gs (auth_, timHs_, homNay_, gioNay_, luotCuaHs_, expCuaHs_, hocTapCuaHs_, tinhHuyHieu_).
 */
var TT_TAB = 'ThuThach';
var CV_TAB = 'CoVu';
var TT_HEAD = ['Thang', 'Lop', 'TenThuThach', 'MucTieuCauDung', 'PhanThuongEXP', 'MoTa'];
var CV_HEAD = ['TuMa', 'DenMa', 'Ngay', 'ThoiGian', 'DaXem'];
var CV_TOI_DA_NGAY = 3;
var TT_DEM_GIAY = 300;

/** Tên rút gọn: 2 từ cuối (không để lộ họ tên đầy đủ). */
function modTtTenNgan_(ten) {
  var w = String(ten || '').trim().split(/\s+/).filter(Boolean);
  return w.slice(-2).join(' ') || '?';
}

function modTtThangStr_(v) {
  if (v instanceof Date) return Utilities.formatDate(v, 'Asia/Ho_Chi_Minh', 'yyyy-MM');
  return String(v == null ? '' : v).trim().slice(0, 7);
}

/** Đọc tab theo số cột của chính mô-đun (docBang_ chỉ biết các tab có trong HEADERS). */
function modTtDoc_(ten, soCot) {
  var sh = SpreadsheetApp.getActive().getSheetByName(ten);
  if (!sh || sh.getLastRow() < 2) return [];
  return sh.getRange(2, 1, sh.getLastRow() - 1, soCot).getValues();
}

/** Tạo tab nếu chưa có. Gọi trong Lock hoặc từ trình soạn thảo. Cột ngày để dạng chữ. */
function modTtTaoTab_(ten, tieuDe, dongMau) {
  var ss = SpreadsheetApp.getActive(), sh = ss.getSheetByName(ten);
  if (sh) return sh;
  sh = ss.insertSheet(ten);
  sh.getRange(1, 1, 1, tieuDe.length).setValues([tieuDe]).setFontWeight('bold');
  sh.setFrozenRows(1);
  sh.getRange('A:E').setNumberFormat('@');
  if (dongMau) sh.getRange(2, 1, 1, dongMau.length).setNumberFormat('@').setValues([dongMau]);
  return sh;
}

/** Chạy tay 1 lần từ trình soạn thảo (hoặc tự chạy khi cần): tạo 2 tab mới. */
function modThuThachCaiDat() {
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    modTtTaoTab_(TT_TAB, TT_HEAD, [homNay_().slice(0, 7), '*', 'Thử thách tháng: cả lớp cùng luyện đề', 60, 50,
      'Mỗi lớp một mục tiêu riêng (trung bình 60 câu đúng mỗi bạn). Cả lớp cùng luyện đề: đủ số câu đúng là cả lớp được thưởng!']);
    modTtTaoTab_(CV_TAB, CV_HEAD, null);
  } finally { lock.releaseLock(); }
  return 'Đã có tab ' + TT_TAB + ' và ' + CV_TAB;
}

/** Thử thách của tháng áp dụng cho lớp: dòng riêng của lớp được ưu tiên hơn dòng "*". */
function modTtChonThuThach_(thang, lop) {
  var rows = modTtDoc_(TT_TAB, TT_HEAD.length), chung = null, rieng = null;
  rows.forEach(function (r) {
    if (modTtThangStr_(r[0]) !== thang || !String(r[2]).trim()) return;
    var l = String(r[1]).trim();
    if (l === '*' || l === '') { if (!chung) chung = r; } else if (l === lop) { if (!rieng) rieng = r; }
  });
  var r = rieng || chung;
  if (!r) return null;
  return { thang: thang, lop: String(r[1]).trim() || '*', ten: String(r[2]).replace(/\s*\(sửa dòng này\)\s*/i, '').trim() || 'Thử thách tháng', mucTieu: Number(r[3]) || 0, thuongExp: Number(r[4]) || 0, moTa: String(r[5] || '') };
}

/** Tổng câu đúng luyện đề trong tháng: { tong, m: {ma: soDung} }. Đệm 5 phút theo (tháng, lớp). */
/** Môn của lượt có hợp với lớp không: lớp "Lý …" tính câu Vật lý, lớp "Hoá Sinh …" tính câu Hoá + Sinh, lớp ghép "Lý Hoá Sinh" / khác tính mọi môn. Hàm thuần. */
function ttMonHopLop_(lop, mon) {
  var l = boDau_(lop || ''), m = boDau_(mon || '');
  var coLy = /(^|\s)ly(\s|$)/.test(l), coHS = /(^|\s)(hoa|sinh)(\s|$)/.test(l);
  if (!m || (coLy && coHS) || (!coLy && !coHS)) return true;
  if (coLy) return /vat ly/.test(m);
  return /hoa|sinh/.test(m);
}
/** Các lớp của em (lớp chính + CacLop) theo mã. */
function ttLopCuaHs_() {
  var o = {};
  docBang_(TAB.HS).forEach(function (r) { if (r[0]) o[String(r[0])] = { lops: cacLopCuaDong_(r), conHoc: !/nghỉ|gộp/i.test(String(r[5])) }; });
  return o;
}
/** Câu đúng của 1 lượt chia theo môn (theo câu trong ChiTiet; không đọc được thì theo tên chương). */
function ttDungTheoMon_(r, monCau) {
  var out = {}, kq = null;
  try { kq = JSON.parse(String(r[8] || '')); } catch (e) { }
  if (kq instanceof Array && kq.length) {
    kq.forEach(function (k) { var mo = monCau[String(k[0])] || ttMonLuot_([], {}, r[3]) || 'Vật lý'; out[mo] = (out[mo] || 0) + (Number(k[2]) || 0); });
  } else { var mo = ttMonLuot_([], {}, r[3]) || 'Vật lý'; out[mo] = Number(r[5]) || 0; }
  return out;
}
function ttMonCau_() {
  var o = {};
  try { nganHang_().forEach(function (c) { o[String(c.MaCau)] = monCau_(c); }); } catch (e) { }
  return o;
}

function modTtTienDo_(thang, lop) {
  var cache = CacheService.getScriptCache(), key = 'tt:' + thang + ':' + lop + ':m', c = cache.get(key);
  if (c) return JSON.parse(c);
  var chung = lop === '*', lopCua = chung ? {} : ttLopCuaHs_(), monCau = chung ? {} : ttMonCau_();
  var m = {}, tong = 0;
  docBang_(TAB.LUOT).forEach(function (r) {
    if (String(r[2]).slice(0, 7) !== thang) return;
    var ma = String(r[1]), dung = 0;
    if (chung) dung = Number(r[5]) || 0;
    else {
      if (!lopCua[ma] || lopCua[ma].lops.indexOf(lop) < 0) return;
      var tm = ttDungTheoMon_(r, monCau);
      Object.keys(tm).forEach(function (mo) { if (ttMonHopLop_(lop, mo)) dung += tm[mo]; });
    }
    m[ma] = (m[ma] || 0) + dung; tong += dung;
  });
  var kq = { tong: Math.round(tong * 100) / 100, m: m };
  try { cache.put(key, JSON.stringify(kq), TT_DEM_GIAY); } catch (e) { }
  return kq;
}

/** Cổ vũ chưa xem của 1 em (không ghi). */
function modTtCoVuChuaXem_(ma) {
  var rows = modTtDoc_(CV_TAB, CV_HEAD.length).filter(function (r) { return String(r[1]) === ma && String(r[4]) !== 'x'; });
  if (!rows.length) return [];
  var ten = {};
  docBang_(TAB.HS).forEach(function (r) { ten[String(r[0])] = String(r[1]); });
  return rows.slice(-10).map(function (r) { return { tu: String(r[0]), ten: modTtTenNgan_(ten[String(r[0])]), thoiGian: String(r[3]) }; });
}

/** Gắn vào layDuLieu → d.mod.ThuThach. Nhanh, không ghi Sheet (nếu chưa có tab thì chỉ báo chua). */
function modDuLieuThuThach_(hs, d) {
  var hn = homNay_(), thang = hn.slice(0, 7), ss = SpreadsheetApp.getActive();
  var out = { thang: thang, thuThach: null, coVu: [], coVuConLai: CV_TOI_DA_NGAY };
  if (!ss.getSheetByName(TT_TAB)) {
    try { modThuThachCaiDat(); } catch (e) { out.chua = true; return out; }
  }
  var t = modTtChonThuThach_(thang, hs.lop);
  if (t) {
    /* dòng "*" = thử thách chung cho MỌI lớp nhưng mỗi lớp tính riêng: cột MucTieuCauDung là số câu đúng trung bình mỗi em,
       mục tiêu của lớp = số đó × sĩ số lớp. Dòng ghi tên lớp cụ thể: MucTieuCauDung là mục tiêu của cả lớp. */
    if (t.lop === '*') {
      var siSo = docBang_(TAB.HS).filter(function (r) { return cacLopCuaDong_(r).indexOf(hs.lop) >= 0 && !/nghỉ|gộp/i.test(String(r[5])); }).length || 1;
      t.moiEm = t.mucTieu; t.siSo = siSo;
      t.mucTieu = Math.max(10, Math.round(t.mucTieu * siSo));
      t.lop = hs.lop;
    }
    var td = modTtTienDo_(thang, t.lop);
    t.tienDo = td.tong;
    t.emDong = Math.round((td.m[hs.ma] || 0) * 100) / 100;
    t.soEm = Object.keys(td.m).length;
    t.xong = t.mucTieu > 0 && td.tong >= t.mucTieu;
    out.thuThach = t;
  }
  var homNay = modTtDoc_(CV_TAB, CV_HEAD.length).filter(function (r) { return String(r[0]) === hs.ma && String(r[2]) === hn; });
  out.coVuConLai = Math.max(0, CV_TOI_DA_NGAY - homNay.length);
  out.coVu = modTtCoVuChuaXem_(hs.ma);
  return out;
}

/** Hồ sơ công khai của 1 bạn: không trả điểm chi tiết, PIN, số điện thoại. */
function modThuThachHoSo(token, ma) {
  var hs = auth_(token);
  ma = String(ma || '').trim().toUpperCase();
  var ban = ma && timHs_(ma);
  if (!ban || /nghỉ|gộp/i.test(ban.trangThai)) throw new Error('Không tìm thấy bạn này.');
  if (ban.ma !== hs.ma && typeof hsDaVao_ === 'function' && !hsDaVao_()[ban.ma]) throw new Error('Bạn này chưa đăng nhập app.');
  var exp = expCuaHs_(ma), tongDung = luotCuaHs_(ma).reduce(function (s, l) { return s + l.soDung; }, 0);
  var hh = tinhHuyHieu_(hocTapCuaHs_(ma), { chuoi: exp.chuoi, cap: exp.cap }, tongDung);
  var hn = homNay_();
  var homNay = modTtDoc_(CV_TAB, CV_HEAD.length).filter(function (r) { return String(r[0]) === hs.ma && String(r[2]) === hn; });
  var kq = {
    ma: ban.ma, ten: modTtTenNgan_(ban.hoTen), lop: ban.lop, cap: exp.cap, exp: exp.tong, chuoi: exp.chuoi,
    soHuyHieu: hh.filter(function (h) { return h.dat; }).length, tongHuyHieu: hh.length,
    laToi: ban.ma === hs.ma, hh: typeof hhDeoCua_ === 'function' ? hhDeoCua_(ban.ma) : '',
    coVuConLai: Math.max(0, CV_TOI_DA_NGAY - homNay.length),
    daCoVuHomNay: homNay.some(function (r) { return String(r[1]) === ban.ma; })
  };
  if (typeof modLinhVatCongKhai_ === 'function') {
    try { kq.linhVat = modLinhVatCongKhai_(ban.ma); } catch (e) { }
  }
  if (!kq.laToi && typeof thdHoSoThem_ === 'function') {
    try { var t = thdHoSoThem_(hs, ban); Object.keys(t).forEach(function (k) { kq[k] = t[k]; }); } catch (e) { }
  }
  return kq;
}

/** Cổ vũ 1 bạn. Tối đa 3 lần/ngày, không tự cổ vũ mình, không cổ vũ 1 bạn 2 lần trong ngày. */
function modThuThachCoVu(token, denMa) {
  var hs = auth_(token);
  denMa = String(denMa || '').trim().toUpperCase();
  if (denMa === hs.ma) throw new Error('Em không thể tự cổ vũ mình.');
  var ban = denMa && timHs_(denMa);
  if (!ban || /nghỉ|gộp/i.test(ban.trangThai)) throw new Error('Không tìm thấy bạn này.');
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    modTtTaoTab_(CV_TAB, CV_HEAD, null);
    var hn = homNay_();
    var homNay = modTtDoc_(CV_TAB, CV_HEAD.length).filter(function (r) { return String(r[0]) === hs.ma && String(r[2]) === hn; });
    if (homNay.length >= CV_TOI_DA_NGAY) throw new Error('Hôm nay em đã cổ vũ đủ ' + CV_TOI_DA_NGAY + ' lần, mai tiếp nhé!');
    if (homNay.some(function (r) { return String(r[1]) === denMa; })) throw new Error('Hôm nay em đã cổ vũ bạn này rồi.');
    var sh = SpreadsheetApp.getActive().getSheetByName(CV_TAB);
    sh.getRange(sh.getLastRow() + 1, 1, 1, CV_HEAD.length).setNumberFormat('@').setValues([[hs.ma, denMa, hn, gioNay_(), '']]);
    return { ok: true, conLai: CV_TOI_DA_NGAY - homNay.length - 1, ten: modTtTenNgan_(ban.hoTen) };
  } finally { lock.releaseLock(); }
}

/** Người nhận đánh dấu đã xem hết cổ vũ của mình. */
function modThuThachDaXem(token) {
  var hs = auth_(token);
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var sh = SpreadsheetApp.getActive().getSheetByName(CV_TAB);
    if (!sh || sh.getLastRow() < 2) return { ok: true, soDong: 0 };
    var n = sh.getLastRow() - 1, v = sh.getRange(2, 1, n, CV_HEAD.length).getValues(), dem = 0;
    var cot = v.map(function (r) {
      if (String(r[1]) === hs.ma && String(r[4]) !== 'x') { dem++; return ['x']; }
      return [r[4]];
    });
    if (dem) sh.getRange(2, 5, n, 1).setNumberFormat('@').setValues(cot);
    return { ok: true, soDong: dem };
  } finally { lock.releaseLock(); }
}

/* ---------- Thưởng thử thách: lớp đạt mục tiêu → chỉ em có góp câu đúng mới được cộng EXP ---------- */
/** Hàm thuần. rows: dòng ThuThach; hs: [{ma, lop, conHoc}]; luot: [{ma, thang, dung}].
    → { ma: { exp, thang } } (thang = phần EXP thuộc tháng homNay) */
function ttTinhThuong_(rows, hs, luot, homNay) {
  var out = {}, thangNay = String(homNay).slice(0, 7), lopCua = {}, siSo = {}, dung = {};
  /* h.lops: mọi lớp của em (lớp chính + CacLop); l.mon: { môn: câu đúng } (không có thì tính cho mọi lớp) */
  hs.forEach(function (h) { var ls = h.lops || [h.lop]; lopCua[h.ma] = ls; if (h.conHoc) ls.forEach(function (x) { siSo[x] = (siSo[x] || 0) + 1; }); });
  var dungLop = function (thang, ma, lop) {
    return luot.reduce(function (s, l) {
      if (l.ma !== ma || l.thang !== thang) return s;
      if (!l.mon) return s + (Number(l.dung) || 0);
      return s + Object.keys(l.mon).reduce(function (t, mo) { return t + (ttMonHopLop_(lop, mo) ? Number(l.mon[mo]) || 0 : 0); }, 0);
    }, 0);
  };
  var thangs = {};
  rows.forEach(function (r) { var t = modTtThangStr_(r[0]); if (t && String(r[2]).trim()) thangs[t] = 1; });
  Object.keys(thangs).forEach(function (thang) {
    var chung = null, rieng = {};
    rows.forEach(function (r) {
      if (modTtThangStr_(r[0]) !== thang || !String(r[2]).trim()) return;
      var l = String(r[1]).trim();
      if (l === '*' || l === '') { if (!chung) chung = r; } else if (!rieng[l]) rieng[l] = r;
    });
    Object.keys(siSo).forEach(function (lop) {
      var r = rieng[lop] || chung; if (!r) return;
      var thuong = Number(r[4]) || 0, muc = Number(r[3]) || 0;
      if (!(thuong > 0) || !(muc > 0)) return;
      if (!rieng[lop]) muc = Math.max(10, Math.round(muc * siSo[lop]));
      var em = Object.keys(lopCua).filter(function (ma) { return lopCua[ma].indexOf(lop) >= 0; });
      em.forEach(function (ma) { dung[thang + '|' + ma + '|' + lop] = dungLop(thang, ma, lop); });
      var tong = em.reduce(function (s, ma) { return s + dung[thang + '|' + ma + '|' + lop]; }, 0);
      if (tong < muc) return;
      em.forEach(function (ma) {
        if (dung[thang + '|' + ma + '|' + lop] < 1) return;   /* không góp câu đúng nào cho lớp này → không thưởng */
        var o = out[ma] = out[ma] || { exp: 0, thang: 0 };
        o.exp += thuong; if (thang === thangNay) o.thang += thuong;
      });
    });
  });
  return out;
}

function ttThuongTatCa_(homNay) {
  var rows = modTtDoc_(TT_TAB, TT_HEAD.length);
  if (!rows.length) return {};
  var hs = docBang_(TAB.HS).filter(function (r) { return r[0] && !/^TN\d/.test(String(r[0])); })
    .map(function (r) { return { ma: String(r[0]), lop: String(r[2]), lops: cacLopCuaDong_(r), conHoc: !/nghỉ|gộp/i.test(String(r[5])) }; });
  var monCau = ttMonCau_();
  var luot = docBang_(TAB.LUOT).filter(function (r) { return r[1] && r[0] !== 'MaLuot'; })
    .map(function (r) { return { ma: String(r[1]), thang: String(r[2]).slice(0, 7), dung: Number(r[5]) || 0, mon: ttDungTheoMon_(r, monCau) }; });
  return ttTinhThuong_(rows, hs, luot, homNay || homNay_());
}

/** Giáo viên (màn EXP): thử thách tháng của 1 lớp như học sinh thấy + mức hoàn thành của từng em.
    Mỗi em: số câu đúng tháng này, % so với phần của mỗi em (mục tiêu lớp ÷ sĩ số). */
function gvThuThachLop(token, lop) {
  var a = gvAuth_(token);
  lop = ddLopCuaGv_(a, String(lop || ''));
  var thang = homNay_().slice(0, 7), t = modTtChonThuThach_(thang, lop);
  if (!t) return { coThuThach: false, lop: lop };
  var em = docBang_(TAB.HS).filter(function (r) { return cacLopCuaDong_(r).indexOf(lop) >= 0 && !/nghỉ|gộp/i.test(String(r[5])); });
  var siSo = em.length || 1, moiEm;
  if (t.lop === '*') { moiEm = t.mucTieu; t.mucTieu = Math.max(10, Math.round(t.mucTieu * siSo)); }
  else moiEm = t.mucTieu / siSo;
  var td = modTtTienDo_(thang, lop);
  var ds = em.map(function (r) {
    var d = Math.round((td.m[String(r[0])] || 0) * 100) / 100;
    return { ma: String(r[0]), ten: String(r[1]), dung: d, pt: moiEm > 0 ? Math.round(d / moiEm * 100) : 0 };
  }).sort(function (x, y) { return y.dung - x.dung || x.ten.localeCompare(y.ten); });
  return { coThuThach: true, lop: lop, ten: t.ten, thang: thang, moTa: t.moTa, thuongExp: t.thuongExp, mucTieu: t.mucTieu,
    moiEm: Math.round(moiEm * 10) / 10, siSo: siSo, tienDo: td.tong, xong: t.mucTieu > 0 && td.tong >= t.mucTieu, em: ds };
}
