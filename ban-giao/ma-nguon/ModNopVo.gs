/* ================= Nộp vở ghi / BTVN bằng ảnh chụp =================
   Tab BangBuoi: mỗi buổi cô mở 1 dòng (Lop, Ngay yyyy-mm-dd, Loai vo|btvn, Anh JSON đường dẫn ảnh bảng / phiếu,
     NoiDung chữ AI chép lại từ ảnh bảng, TaoLuc, GV).
   Tab NopVo: mỗi em 1 dòng cho mỗi (lớp, ngày, loại); nộp lại thì thay dòng cũ.
     TrangThai: dat (đạt) | chuaDat (AI trả về, em chụp lại) | cho (chờ cô xem: hết lượt AI / chưa có khoá) | khongDat (cô trả về).
   Ảnh lưu ở kho Supabase riêng tư "anh-vo"; dich-vu.mjs tải ảnh, gọi Gemini rồi gọi nvKiemNop_ / nvGhiNop_ ở đây.
   Lớp bật: CauHinh NOP_VO_LOP (khớp đuôi tên lớp như LOP_BO_BTVN_VO; '*' = mọi lớp).
   EXP: khi đồng bộ, bài đạt / chờ cô được thêm vào vở ghi, BTVN của tháng (nvGopHocTap_) nếu Sheet lớp chưa ghi buổi đó. */

var NV_TAB = 'NopVo', NV_HEAD = ['Id', 'MaHS', 'Lop', 'Ngay', 'Loai', 'Anh', 'TrangThai', 'TiLe', 'LyDo', 'NopLuc', 'DuyetLuc', 'NguoiDuyet', 'Co', 'MaAnh', 'NopDau', 'SachDep'];
var NV_BANG = 'BangBuoi', NV_BANG_HEAD = ['Lop', 'Ngay', 'Loai', 'Anh', 'NoiDung', 'TaoLuc', 'GV'];
var NV_LOAI = { vo: 'Vở ghi', btvn: 'BTVN' };
if (typeof HEADERS !== 'undefined') { HEADERS[NV_TAB] = NV_HEAD; HEADERS[NV_BANG] = NV_BANG_HEAD; }

function nvCfg_() { try { return docCauHinh_(); } catch (e) { return {}; } }
function nvSo_(cfg, k, md) { var v = Number(cfg[k]); return cfg[k] === '' || cfg[k] == null || isNaN(v) ? md : v; }
function nvGon_(s) { return boDau_(s).replace(/\s+/g, ''); }

/** Lớp có bật nộp vở bằng ảnh không. Thuần (cfg truyền vào). */
function nvBat_(lop, cfg) {
  var ds = String((cfg || {}).NOP_VO_LOP || '').split(',').map(function (x) { return nvGon_(x); }).filter(String);
  if (!ds.length || !lop) return false;
  if (ds.indexOf('*') >= 0) return true;
  var k = nvGon_(lop);
  return ds.some(function (d) { return k.slice(-d.length) === d; });
}

function nvNgay_(s) { return /^\d{4}-\d{2}-\d{2}$/.test(String(s || '')) ? String(s) : ''; }
function nvLoai_(s) { s = String(s || ''); if (!NV_LOAI[s]) throw new Error('Loại bài không hợp lệ.'); return s; }
function nvJson_(s, md) { try { var v = JSON.parse(String(s || '')); return v == null ? md : v; } catch (e) { return md; } }
function nvLechNgay_(ngay, n) { var t = new Date(ngay + 'T00:00:00Z'); t.setUTCDate(t.getUTCDate() + n); return t.toISOString().slice(0, 10); }

function nvTab_(ten, dau) {
  var ss = SpreadsheetApp.getActive(), sh = ss.getSheetByName(ten);
  if (!sh) { sh = ss.insertSheet(ten); sh.getRange(1, 1, 1, dau.length).setValues([dau]); }
  return sh;
}
function nvDoc_(ten) {
  var sh = SpreadsheetApp.getActive().getSheetByName(ten);
  if (!sh || sh.getLastRow() < 2) return [];
  return sh.getRange(2, 1, sh.getLastRow() - 1, HEADERS[ten].length).getValues();
}

function nvBuoiTuDong_(r) { return { lop: String(r[0]), ngay: String(r[1]), loai: String(r[2]), anh: nvJson_(r[3], []), noiDung: String(r[4] || ''), taoLuc: String(r[5] || ''), gv: String(r[6] || '') }; }
function nvNopTuDong_(r) {
  return { id: String(r[0]), ma: String(r[1]), lop: String(r[2]), ngay: String(r[3]), loai: String(r[4]), anh: nvJson_(r[5], []),
    tt: String(r[6] || ''), tiLe: r[7] === '' || r[7] == null ? null : Number(r[7]), lyDo: String(r[8] || ''),
    nopLuc: String(r[9] || ''), duyetLuc: String(r[10] || ''), nguoiDuyet: String(r[11] || ''),
    co: nvJson_(r[12], []), maAnh: nvJson_(r[13], []), nopDau: String(r[14] || r[9] || ''), sachDep: String(r[15]) === '1' };
}

/** Các lớp đang bật của 1 em. */
function nvLopEm_(hs, cfg) {
  return (hs.lops && hs.lops.length ? hs.lops : [hs.lop]).filter(function (l) { return nvBat_(l, cfg); });
}

/** Dữ liệu phía học sinh: các buổi đang mở (trong NOP_VO_SO_NGAY ngày) + bài đã nộp. */
function nvCuaEm_(hs) {
  var cfg = nvCfg_(), lops = nvLopEm_(hs, cfg);
  if (!lops.length) return { bat: false };
  var tu = nvLechNgay_(homNay_(), -nvSo_(cfg, 'NOP_VO_SO_NGAY', 10));
  var buoi = nvDoc_(NV_BANG).map(nvBuoiTuDong_).filter(function (b) {
    return b.ngay >= tu && b.ngay <= homNay_() && lops.some(function (l) { return lopBang_(l, b.lop); });
  }).sort(function (a, b) { return a.ngay < b.ngay ? 1 : a.ngay > b.ngay ? -1 : (a.loai < b.loai ? 1 : -1); });
  var nop = {};
  nvDoc_(NV_TAB).forEach(function (r) {
    if (String(r[1]) !== String(hs.ma)) return;
    var x = nvNopTuDong_(r);
    nop[x.lop + '|' + x.ngay + '|' + x.loai] = { tt: x.tt, tiLe: x.tiLe, lyDo: x.lyDo, nopLuc: x.nopLuc, soAnh: x.anh.length, coDuyet: !!x.nguoiDuyet };
  });
  return {
    bat: true, toiDa: nvSo_(cfg, 'NOP_VO_SO_ANH', 6),
    buoi: buoi.slice(0, 12).map(function (b) { var k = b.lop + '|' + b.ngay + '|' + b.loai; return { lop: b.lop, ngay: b.ngay, loai: b.loai, coBang: b.anh.length > 0, nop: nop[k] || null }; })
  };
}
function modDuLieuNopVo_(hs) { return nvCuaEm_(hs); }
function modNopVoDs(token) { return nvCuaEm_(auth_(token)); }

/** dich-vu gọi trước khi lưu ảnh: kiểm em, buổi; trả nội dung bảng để AI so. */
function nvKiemNop_(token, lop, ngay, loai) {
  var hs = auth_(token), cfg = nvCfg_();
  ngay = nvNgay_(ngay); loai = nvLoai_(loai);
  if (!ngay) throw new Error('Ngày không hợp lệ.');
  if (!nvBat_(lop, cfg) || !hsCoLop_(hs, lop)) throw new Error('Lớp này chưa bật nộp vở bằng ảnh.');
  var b = nvDoc_(NV_BANG).map(nvBuoiTuDong_).filter(function (x) { return lopBang_(x.lop, lop) && x.ngay === ngay && x.loai === loai; })[0];
  if (!b) throw new Error('Cô chưa mở buổi này.');
  var cu = nvDoc_(NV_TAB).map(nvNopTuDong_).filter(function (x) { return x.ma === String(hs.ma) && lopBang_(x.lop, lop) && x.ngay === ngay && x.loai === loai; })[0];
  if (cu && cu.tt === 'dat' && cu.nguoiDuyet) throw new Error('Cô đã duyệt bài này rồi, em không sửa được nữa.');
  return {
    ma: String(hs.ma), hoTen: String(hs.hoTen || ''), lop: b.lop, ngay: ngay, loai: loai,
    noiDung: b.noiDung, anhBang: b.anh, toiDa: nvSo_(cfg, 'NOP_VO_SO_ANH', 6),
    nguong: loai === 'vo' ? nvSo_(cfg, 'NOP_VO_NGUONG_VO', 70) : nvSo_(cfg, 'NOP_VO_NGUONG_BTVN', 80),
    moHinh: String(cfg.NOP_VO_MO_HINH || 'gemini-flash-lite-latest'),
    gioCu: nvSo_(cfg, 'NOP_VO_GIO_CU', 48), anhCu: nvAnhCu_(hs.ma, b.lop, ngay)
  };
}

/** Ghi bài nộp (thay dòng cũ cùng lớp – ngày – loại). kq = { tt, tiLe, lyDo }. */
/** Chống gian lận: em khác cùng lớp đã nộp ảnh gần giống hệt (mã ảnh dHash 64 ký tự hex = 256 bit, lệch ≤ 8 bit) trong 21 ngày → tên các em đó. */
function nvTrungAnh_(ma, lop, hashes) {
  hashes = (hashes || []).filter(function (h) { return /^[0-9a-f]{64}$/.test(h); });
  if (!hashes.length) return [];
  var tu = nvLechNgay_(homNay_(), -21), ten = {};
  var lech = function (a, b) { var n = 0; for (var i = 0; i < 64; i += 4) { var x = parseInt(a.substr(i, 4), 16) ^ parseInt(b.substr(i, 4), 16); while (x) { n += x & 1; x >>= 1; } } return n; };
  nvDoc_(NV_TAB).map(nvNopTuDong_).forEach(function (x) {
    if (x.ma === String(ma) || !lopBang_(x.lop, lop) || x.ngay < tu) return;
    if (x.maAnh.some(function (h) { return /^[0-9a-f]{64}$/.test(h) && hashes.some(function (k) { return lech(h, k) <= 8; }); })) {
      var h = timHs_(x.ma); ten[x.ma] = h ? h.hoTen : x.ma;
    }
  });
  return Object.keys(ten).map(function (k) { return ten[k]; });
}
/** Ảnh vở đã đạt gần nhất của em (buổi khác) để máy so nét chữ. */
function nvAnhCu_(ma, lop, ngay) {
  var ds = nvDoc_(NV_TAB).map(nvNopTuDong_).filter(function (x) { return x.ma === String(ma) && lopBang_(x.lop, lop) && x.ngay !== ngay && x.tt === 'dat' && x.anh.length && !/\.pdf$/i.test(x.anh[0]); })
    .sort(function (a, b) { return a.ngay < b.ngay ? 1 : -1; });
  return ds.length ? ds[0].anh[0] : '';
}

function nvGhiNop_(ma, lop, ngay, loai, anh, kq) {
  var tt = { dat: 1, chuaDat: 1, cho: 1 }[kq && kq.tt] ? kq.tt : 'cho';
  var tiLe = kq && typeof kq.tiLe === 'number' && isFinite(kq.tiLe) ? Math.max(0, Math.min(100, Math.round(kq.tiLe))) : '';
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var sh = nvTab_(NV_TAB, NV_HEAD), ds = nvDoc_(NV_TAB), dong = -1;
    for (var i = 0; i < ds.length; i++) if (String(ds[i][1]) === String(ma) && lopBang_(ds[i][2], lop) && String(ds[i][3]) === ngay && String(ds[i][4]) === loai) { dong = i + 2; break; }
    var id = dong > 0 ? String(ds[dong - 2][0]) : 'NV' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
    var hang = [id, String(ma), lop, ngay, loai, JSON.stringify(anh || []), tt, tiLe, String((kq && kq.lyDo) || '').slice(0, 300), gioNay_(), '', '',
      kq && kq.co ? JSON.stringify(kq.co.slice(0, 6)) : (dong > 0 ? String(ds[dong - 2][12] || '') : '[]'),
      kq && kq.maAnh ? JSON.stringify(kq.maAnh.slice(0, 8)) : (dong > 0 ? String(ds[dong - 2][13] || '') : '[]'),
      dong > 0 && (ds[dong - 2][14] || ds[dong - 2][9]) ? String(ds[dong - 2][14] || ds[dong - 2][9]) : gioNay_(),
      kq && typeof kq.sachDep === 'boolean' ? (kq.sachDep && loai === 'vo' ? '1' : '') : (dong > 0 ? String(ds[dong - 2][15] || '') : '')];
    if (dong > 0) sh.getRange(dong, 1, 1, NV_HEAD.length).setNumberFormat('@').setValues([hang]);
    else sh.getRange(sh.getLastRow() + 1, 1, 1, NV_HEAD.length).setNumberFormat('@').setValues([hang]);
    if (typeof tdSauNopBai_ === 'function') tdSauNopBai_(String(ma));   /* cộng / gỡ điểm lớp nộp vở */
    return { id: id, tt: tt, tiLe: tiLe === '' ? null : tiLe, lyDo: hang[8], sachDep: hang[15] === '1', muon: String(hang[14]) > ngay + ' 23:59:59' };
  } finally { lock.releaseLock(); }
}

/* ---------- Giáo viên ---------- */

function nvGvLop_(token, lop) {
  var a = gvAuth_(token), l = ddLopCuaGv_(a, lop);
  if (!nvBat_(l, nvCfg_())) throw new Error('Lớp ' + l + ' chưa bật nộp vở bằng ảnh (CauHinh NOP_VO_LOP).');
  return { gv: a.ten, lop: l };
}

/** dich-vu gọi khi cô tải ảnh bảng: kiểm quyền, trả mô hình AI. */
function nvKiemBang_(token, lop, ngay, loai) {
  var x = nvGvLop_(token, lop);
  if (!nvNgay_(ngay)) throw new Error('Ngày không hợp lệ.');
  nvLoai_(loai);
  return { gv: x.gv, lop: x.lop, moHinh: String(nvCfg_().NOP_VO_MO_HINH || 'gemini-flash-lite-latest') };
}

/** Thêm / cập nhật buổi. anh: null = giữ ảnh cũ; noiDung: null = giữ. */
function nvGhiBang_(gv, lop, ngay, loai, anh, noiDung) {
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var sh = nvTab_(NV_BANG, NV_BANG_HEAD), ds = nvDoc_(NV_BANG), dong = -1;
    for (var i = 0; i < ds.length; i++) if (lopBang_(ds[i][0], lop) && String(ds[i][1]) === ngay && String(ds[i][2]) === loai) { dong = i + 2; break; }
    var cu = dong > 0 ? nvBuoiTuDong_(ds[dong - 2]) : { anh: [], noiDung: '' };
    var moiAnh = anh == null ? cu.anh : cu.anh.concat(anh).slice(-6);
    var hang = [lop, ngay, loai, JSON.stringify(moiAnh), noiDung == null ? cu.noiDung : (cu.noiDung && anh && cu.anh.length ? cu.noiDung + '\n' : '') + String(noiDung).slice(0, 8000), gioNay_(), gv];
    if (dong > 0) sh.getRange(dong, 1, 1, NV_BANG_HEAD.length).setNumberFormat('@').setValues([hang]);
    else sh.getRange(sh.getLastRow() + 1, 1, 1, NV_BANG_HEAD.length).setNumberFormat('@').setValues([hang]);
    return { lop: lop, ngay: ngay, loai: loai, soAnh: moiAnh.length, coChu: !!hang[4] };
  } finally { lock.releaseLock(); }
}

/** Ảnh bảng của 1 buổi (dich-vu đọc lại chữ). */
function nvBangCua_(token, lop, ngay, loai) {
  var x = nvGvLop_(token, lop);
  var b = nvDoc_(NV_BANG).map(nvBuoiTuDong_).filter(function (y) { return lopBang_(y.lop, x.lop) && y.ngay === ngay && y.loai === loai; })[0];
  if (!b) throw new Error('Không thấy buổi này.');
  return { gv: x.gv, lop: x.lop, anh: b.anh, moHinh: String(nvCfg_().NOP_VO_MO_HINH || 'gemini-flash-lite-latest') };
}

/** Cô sửa buổi: o = { xoaAnh: số thứ tự ảnh bảng cần xoá } hoặc { noiDung: chữ bảng đã sửa }. */
function gvNopVoSuaBang(token, lop, ngay, loai, o) {
  var x = nvGvLop_(token, lop); o = o || {};
  var sh = nvTab_(NV_BANG, NV_BANG_HEAD), ds = nvDoc_(NV_BANG);
  for (var i = 0; i < ds.length; i++) if (lopBang_(ds[i][0], x.lop) && String(ds[i][1]) === ngay && String(ds[i][2]) === loai) {
    var b = nvBuoiTuDong_(ds[i]);
    if (typeof o.xoaAnh === 'number') { b.anh.splice(o.xoaAnh, 1); sh.getRange(i + 2, 4).setValue(JSON.stringify(b.anh)); if (!b.anh.length) sh.getRange(i + 2, 5).setValue(''); }
    if (typeof o.noiDung === 'string') sh.getRange(i + 2, 5).setValue(o.noiDung.slice(0, 8000));
    return { ok: true, soAnh: b.anh.length };
  }
  throw new Error('Không thấy buổi này.');
}

/** Cô xoá buổi (bài em đã nộp vẫn giữ). */
function gvNopVoXoaBuoi(token, lop, ngay, loai) {
  var x = nvGvLop_(token, lop);
  var sh = nvTab_(NV_BANG, NV_BANG_HEAD), ds = nvDoc_(NV_BANG);
  for (var i = 0; i < ds.length; i++) if (lopBang_(ds[i][0], x.lop) && String(ds[i][1]) === ngay && String(ds[i][2]) === loai) { sh.deleteRow(i + 2); return { ok: true }; }
  throw new Error('Không thấy buổi này.');
}

/** Mở buổi không cần ảnh bảng (AI chỉ kiểm ảnh rõ, đúng chiều). */
function gvNopVoMoBuoi(token, lop, ngay, loai) {
  var x = nvGvLop_(token, lop);
  ngay = nvNgay_(ngay); loai = nvLoai_(loai);
  if (!ngay) throw new Error('Ngày không hợp lệ.');
  return nvGhiBang_(x.gv, x.lop, ngay, loai, null, null);
}

/** Danh sách học sinh đang học của lớp. */
function nvHsLop_(lop) {
  return docBang_(TAB.HS).filter(function (r) {
    if (!r[0] || /nghỉ|gộp/i.test(String(r[5]))) return false;
    var cac = String(r[7] || r[2]).split(',').map(function (x) { return x.trim(); });
    return cac.some(function (l) { return lopBang_(l, lop); });
  }).map(function (r) { return { ma: String(r[0]), hoTen: String(r[1]) }; })
    .sort(function (a, b) { var x = boDau_(a.hoTen).split(' ').pop(), y = boDau_(b.hoTen).split(' ').pop(); return x < y ? -1 : x > y ? 1 : 0; });
}

/** Các buổi của lớp (mới nhất trước) kèm số em đã nộp. */
function gvNopVoBuoi(token, lop) {
  var x = nvGvLop_(token, lop), hs = nvHsLop_(x.lop), co = {};
  hs.forEach(function (h) { co[h.ma] = 1; });
  var dem = {};
  nvDoc_(NV_TAB).forEach(function (r) {
    if (!lopBang_(r[2], x.lop) || !co[String(r[1])]) return;
    var k = r[3] + '|' + r[4], d = dem[k] || (dem[k] = { dat: 0, cho: 0, chuaDat: 0, khongDat: 0 });
    d[String(r[6])] = (d[String(r[6])] || 0) + 1;
  });
  var buoi = nvDoc_(NV_BANG).map(nvBuoiTuDong_).filter(function (b) { return lopBang_(b.lop, x.lop); })
    .sort(function (a, b) { return a.ngay < b.ngay ? 1 : a.ngay > b.ngay ? -1 : (a.loai < b.loai ? 1 : -1); }).slice(0, 30)
    .map(function (b) { var d = dem[b.ngay + '|' + b.loai] || {}; return { ngay: b.ngay, loai: b.loai, soAnh: b.anh.length, coChu: !!b.noiDung, dat: d.dat || 0, cho: d.cho || 0, chuaDat: d.chuaDat || 0, khongDat: d.khongDat || 0 }; });
  return { lop: x.lop, siSo: hs.length, buoi: buoi };
}

/** Chi tiết 1 buổi: từng em + bài nộp (đường dẫn ảnh; dich-vu đổi thành link có hạn). */
function gvNopVoChiTiet(token, lop, ngay, loai) {
  var x = nvGvLop_(token, lop);
  loai = nvLoai_(loai);
  var b = nvDoc_(NV_BANG).map(nvBuoiTuDong_).filter(function (y) { return lopBang_(y.lop, x.lop) && y.ngay === ngay && y.loai === loai; })[0];
  if (!b) throw new Error('Không thấy buổi này.');
  var nop = {};
  nvDoc_(NV_TAB).forEach(function (r) { if (lopBang_(r[2], x.lop) && String(r[3]) === ngay && String(r[4]) === loai) { var y = nvNopTuDong_(r); nop[y.ma] = y; } });
  return {
    lop: x.lop, ngay: ngay, loai: loai, anhBang: b.anh, noiDung: b.noiDung,
    hs: nvHsLop_(x.lop).map(function (h) {
      var y = nop[h.ma];
      return { ma: h.ma, hoTen: h.hoTen, nop: y ? { id: y.id, tt: y.tt, tiLe: y.tiLe, lyDo: y.lyDo, nopLuc: y.nopLuc, anh: y.anh, nguoiDuyet: y.nguoiDuyet, co: y.co, sachDep: y.sachDep } : null };
    })
  };
}

/** Cô duyệt: tt = 'dat' | 'khongDat'. */
function gvNopVoDuyet(token, id, tt, lyDo) {
  var a = gvAuth_(token);
  if (tt !== 'dat' && tt !== 'khongDat') throw new Error('Trạng thái không hợp lệ.');
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var sh = nvTab_(NV_TAB, NV_HEAD), ds = nvDoc_(NV_TAB);
    for (var i = 0; i < ds.length; i++) if (String(ds[i][0]) === String(id)) {
      ddLopCuaGv_(a, String(ds[i][2]));
      var ly = tt === 'dat' ? '' : String(lyDo || 'Cô chưa nhận bài này, em chụp lại nhé.').slice(0, 300);
      sh.getRange(i + 2, 7, 1, 6).setNumberFormat('@').setValues([[tt, ds[i][7], ly, ds[i][9], gioNay_(), a.ten]]);
      if (typeof tdSauNopBai_ === 'function') tdSauNopBai_(String(ds[i][1]));
      return { id: String(id), tt: tt };
    }
    throw new Error('Không thấy bài nộp.');
  } finally { lock.releaseLock(); }
}

/* ---------- Điểm lớp: đúng hạn +2, không nộp −2 (quy tắc NV_DUNGHAN / NV_KHONGNOP ở ModTuDong) ---------- */

/** Thuần: sự kiện điểm từ buổi + bài nộp. buoi: [{lop, ngay, loai}], nop: [{ma, lop, ngay, loai, tt, nopDau}], hsLop: {lop: [{ma}]}, homNay. */
function nvSuKienTuDuLieu_(buoi, nop, hsLop, homNay, ve) {
  var out = [], theoLop = {};
  buoi.forEach(function (b) { (theoLop[nvGon_(b.lop)] = theoLop[nvGon_(b.lop)] || []).push(b.ngay); });
  var bai = {};
  nop.forEach(function (x) { bai[x.ma + '|' + nvGon_(x.lop) + '|' + x.ngay + '|' + x.loai] = x; });
  buoi.forEach(function (b) {
    var k = nvGon_(b.lop), cacSau = (theoLop[k] || []).filter(function (n) { return n > b.ngay; }).sort(), sau = cacSau[0] || '';
    var nhan = (b.loai === 'vo' ? 'Vở ghi ' : 'BTVN ') + Number(b.ngay.slice(8)) + '/' + Number(b.ngay.slice(5, 7));
    (hsLop[k] || []).forEach(function (h) {
      var x = bai[h.ma + '|' + k + '|' + b.ngay + '|' + b.loai], co = x && (x.tt === 'dat' || x.tt === 'cho');
      var phan = b.loai + b.ngay + '@' + tdKhoaLop_(b.lop);
      if (co && x.nopDau && x.nopDau <= b.ngay + ' 23:59:59')
        out.push({ khoa: 'NV_DUNGHAN|' + h.ma + '|' + b.ngay.slice(0, 7) + '|' + phan, quyTac: 'NV_DUNGHAN', ma: h.ma, lop: b.lop, ngay: b.ngay, ghiChu: nhan + ' nộp đúng hạn' });
      /* em dùng vé pass BTVN cho buổi này: hạn lùi tới buổi sau nữa */
      var dungVe = b.loai === 'btvn' && ve && ve[h.ma + '|' + k + '|' + b.ngay], han = dungVe ? (cacSau[1] || '') : sau;
      if (!(co && x.nopDau && x.nopDau.slice(0, 10) < han) && han && han <= homNay)
        out.push({ khoa: 'NV_KHONGNOP|' + h.ma + '|' + b.ngay.slice(0, 7) + '|' + phan, quyTac: 'NV_KHONGNOP', ma: h.ma, lop: b.lop, ngay: han, ghiChu: nhan + (dungVe ? ' chưa nộp tới buổi sau nữa (đã dùng vé pass)' : ' chưa nộp tới buổi sau') });
    });
  });
  return out;
}
/** Sự kiện điểm nộp vở của các lớp đang bật (chiMa: chỉ 1 em). */
function nvSuKienDiem_(chiMa) {
  var cfg = nvCfg_();
  if (!String(cfg.NOP_VO_LOP || '').trim()) return [];
  var buoi = nvDoc_(NV_BANG).map(nvBuoiTuDong_).filter(function (b) { return nvBat_(b.lop, cfg); });
  if (!buoi.length) return [];
  var hsLop = {};
  buoi.forEach(function (b) { var k = nvGon_(b.lop); if (!hsLop[k]) hsLop[k] = nvHsLop_(b.lop).filter(function (h) { return !chiMa || h.ma === chiMa; }); });
  var nop = nvDoc_(NV_TAB).map(nvNopTuDong_).filter(function (x) { return !chiMa || x.ma === chiMa; });
  return nvSuKienTuDuLieu_(buoi, nop, hsLop, homNay_(), typeof quaDocVePass_ === 'function' ? quaDocVePass_() : {});
}

/** Cô bật / tắt "Vở sạch đẹp" cho 1 bài vở ghi (15 EXP thay 10). */
function gvNopVoSachDep(token, id, bat) {
  var a = gvAuth_(token);
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var sh = nvTab_(NV_TAB, NV_HEAD), ds = nvDoc_(NV_TAB);
    for (var i = 0; i < ds.length; i++) if (String(ds[i][0]) === String(id)) {
      ddLopCuaGv_(a, String(ds[i][2]));
      if (String(ds[i][4]) !== 'vo') throw new Error('Chỉ vở ghi mới chấm sạch đẹp.');
      sh.getRange(i + 2, 16).setNumberFormat('@').setValues([[bat ? '1' : '']]);
      return { id: String(id), sachDep: !!bat };
    }
    throw new Error('Không thấy bài nộp.');
  } finally { lock.releaseLock(); }
}

/* ---------- Gộp vào dữ liệu học tập (EXP) khi đồng bộ ---------- */

/** Bài nộp tính được (đạt / chờ cô) theo khoá ma|lớp gọn. */
function nvBaiTinh_() {
  var o = {};
  nvDoc_(NV_TAB).forEach(function (r) {
    var tt = String(r[6]);
    if (tt !== 'dat' && tt !== 'cho') return;
    var k = String(r[1]) + '|' + nvGon_(r[2]);
    (o[k] = o[k] || []).push({ ngay: String(r[3]), loai: String(r[4]), tiLe: r[7] === '' || r[7] == null ? null : Number(r[7]), muon: String(r[14] || r[9] || '') > String(r[3]) + ' 23:59:59', sachDep: String(r[15]) === '1' });
  });
  return o;
}

/** Thuần: thêm bài nộp qua app vào hs (1 tháng) nếu Sheet chưa ghi ngày đó. Trả bản sao. */
function nvGopHocTap_(hs, thang, bai) {
  if (!bai || !bai.length) return hs;
  var o = {}; Object.keys(hs).forEach(function (k) { o[k] = hs[k]; });
  o.vo = (hs.vo || []).slice(); o.btvn = (hs.btvn || []).slice();
  var ngayVo = {}, ngayBt = {};
  o.vo.forEach(function (d) { var n = tdNgayBuoi_(thang, d.ngay); if (n) ngayVo[n] = 1; });
  o.btvn.forEach(function (b) { var n = tdNgayBuoi_(thang, b.han); if (n) ngayBt[n] = 1; });
  bai.filter(function (b) { return b.ngay.slice(0, 7) === thang; }).sort(function (a, b) { return a.ngay < b.ngay ? -1 : 1; }).forEach(function (b) {
    var ngan = Number(b.ngay.slice(8, 10)) + '/' + Number(b.ngay.slice(5, 7));
    if (b.loai === 'vo' && !ngayVo[b.ngay]) { o.vo.push({ n: 'app', ngay: ngan, v: b.muon ? 'Đầy đủ, Muộn (app)' : b.sachDep ? 'Đầy đủ, Vở sạch chữ đẹp (app)' : 'Đầy đủ (app)' }); ngayVo[b.ngay] = 1; }
    if (b.loai === 'btvn' && !ngayBt[b.ngay]) {
      var pt = typeof b.tiLe === 'number' && isFinite(b.tiLe) ? b.tiLe : 100;
      o.btvn.push({ n: 'app' + b.ngay, pt: pt, ptRaw: pt + '%', han: ngan, nx: 'Nộp qua app' }); ngayBt[b.ngay] = 1;
    }
  });
  return o;
}
