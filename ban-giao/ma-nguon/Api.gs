/**
 * App Học Tập – Phần 2: API cho app học sinh (đăng nhập, dữ liệu, luyện đề, xếp hạng).
 * Dán cùng project với Code.gs.
 */

/* ================= Hàm thuần: luyện đề ================= */

function soTLN_(s) {
  var t = String(s == null ? '' : s).trim().replace(/\s/g, '').replace(',', '.').replace(/[−–]/g, '-');
  if (/^-?\d+(\.\d+)?$/.test(t)) return Number(t);
  /* em gõ kèm chữ / đơn vị ("có 3 lớp", "12 cm"): đúng một con số thì lấy số đó */
  var so = String(s == null ? '' : s).replace(/[−–]/g, '-').match(/-?\d+(?:[.,]\d+)?/g);
  return so && so.length === 1 ? Number(so[0].replace(',', '.')) : null;
}

/** Đáp án câu trả lời ngắn có thể có nhiều giá trị đúng: "3 | 3,0" hoặc "3; 3,0". Hàm thuần. */
function dsDapTLN_(s) { return String(s == null ? '' : s).split(/[|;]/).map(function (x) { return x.trim(); }).filter(String); }

/** Chấm 1 câu. cau: {Loai, DapAn}; tl: 'B' | 'ĐSĐS' | '1,8'. Trả 0..1 (ĐS: số ý đúng / 4). */
function chamCau_(cau, tl) {
  tl = String(tl == null ? '' : tl).trim();
  if (!tl) return 0;
  if (cau.Loai === 'TN') return tl.toUpperCase() === String(cau.DapAn).toUpperCase() ? 1 : 0;
  if (cau.Loai === 'DS') {
    var da = String(cau.DapAn).toUpperCase().replace(/D/g, 'Đ'), t = tl.toUpperCase().replace(/D/g, 'Đ'), n = 0;
    for (var i = 0; i < da.length; i++) if (t[i] === da[i]) n++;
    if (da.length === 4) return [0, 0.1, 0.25, 0.5, 1][n];   /* như thi THPT: đúng 1/2/3/4 ý = 10% / 25% / 50% / 100% */
    return da.length ? n / da.length : 0;
  }
  if (cau.Loai === 'TLN') {
    var b = soTLN_(tl);
    return dsDapTLN_(cau.DapAn).some(function (x) {   /* nhiều đáp án đúng: cách nhau dấu | hoặc ; */
      var a = soTLN_(x);
      if (a !== null && b !== null) return Math.abs(a - b) < 1e-9;
      return chuanChu_(x).toLowerCase() === chuanChu_(tl).toLowerCase();
    }) ? 1 : 0;
  }
  /* Kiểu câu mới (mô-đun Đề): CHAM_KIEU_[Loai](cau, traLoi) trả 0..1 */
  if (typeof CHAM_KIEU_ !== 'undefined' && CHAM_KIEU_[cau.Loai]) return CHAM_KIEU_[cau.Loai](cau, tl);
  return 0;
}

/** EXP 1 lượt: điểm × EXP_CAU_DUNG, không vượt phần còn lại trong ngày; làm quá nhanh thì 0. */
/** EXP bị trừ vì rời bài n lần: lần 1 chỉ nhắc (không trừ), lần 2 trừ P, lần 3 trừ 2P, lần 4 trừ 3P… (P = CauHinh PHAT_ROI_BAI, mặc định 5). Hàm thuần. */
function phatRoiBai_(lan, cfg) {
  var p = Number(cfg && cfg.PHAT_ROI_BAI); if (!(p >= 0) || (cfg && cfg.PHAT_ROI_BAI === undefined)) p = 5;
  lan = Math.max(0, Math.floor(Number(lan) || 0));
  return p * lan * (lan - 1) / 2;
}

/* Nước rút cuối năm 2026 (cô chốt 28/12): em bắt đầu luyện đề từ 14/12 trở đi được trần EXP luyện đề 60/ngày
   từ 28/12 đến hết 31/12; em vào sớm hơn (đội đầu) giữ trần thường. Hết ngày 31/12 tự tắt. */
var NUOC_RUT = { tu: '2026-12-28', den: '2026-12-31', batDauTu: '2026-12-14', tran: 60 };
function nuocRutCfg_(cfg, ma, hn, luot) {
  hn = hn || homNay_();
  if (!ma || hn < NUOC_RUT.tu || hn > NUOC_RUT.den || /^TN\d/.test(ma)) return cfg;
  var dau = ''; (luot || luotCuaHs_(ma)).forEach(function (l) { var d = String(l.thoiGian || '').slice(0, 10); if (d && (!dau || d < dau)) dau = d; });
  if (dau && dau < NUOC_RUT.batDauTu) return cfg;
  var o = {}; Object.keys(cfg || {}).forEach(function (k) { o[k] = cfg[k]; });
  o.EXP_LUYEN_TOI_DA_NGAY = Math.max(NUOC_RUT.tran, soCH_(cfg, 'EXP_LUYEN_TOI_DA_NGAY'));
  return o;
}
function tinhExpLuot_(diem, soCau, giay, daCoHomNay, cfg) {
  if (giay < soCau * soCH_(cfg, 'GIAY_TOI_THIEU_MOI_CAU')) return { exp: 0, lyDo: 'Làm quá nhanh nên không tính EXP' };
  var conLai = Math.max(0, soCH_(cfg, 'EXP_LUYEN_TOI_DA_NGAY') - daCoHomNay);
  var exp = Math.min(conLai, Math.round(diem * soCH_(cfg, 'EXP_CAU_DUNG')));
  return { exp: exp, lyDo: conLai === 0 ? 'Đã đủ EXP luyện đề hôm nay' : '' };
}

/** Chọn n câu ngẫu nhiên đang bật, theo chương (rỗng = mọi chương). rnd: hàm 0..1. */
/** Môn của 1 câu: cột Mon, không có thì đoán theo tên chương. */
function monCau_(c) {
  var m = String(c.Mon || '');
  if (m) return m;
  return typeof ttMonLuot_ === 'function' ? ttMonLuot_([], {}, c.Chuong) || 'Vật lý' : 'Vật lý';
}

/** Tên hiển thị của phần luyện: '' / '@mon:' / '@bai:' / '@nhieu:[...]' / tên chương. */
function nhanPhan_(chuong) {
  chuong = String(chuong || '');
  if (chuong.indexOf('@nhieu:') === 0) {
    var ks = []; try { ks = JSON.parse(chuong.slice(7)); } catch (e) { }
    ks = ks instanceof Array ? ks : [];
    if (ks.length === 1) return nhanPhan_(ks[0]);
    var t = ks.map(function (k) { return nhanPhan_(k).replace(/^(Chương|Bài)\s+[0-9IVXLC]+\.\s*/i, ''); }).join(', ');
    return 'Ôn ' + ks.length + ' phần: ' + (t.length > 70 ? t.slice(0, 68) + '…' : t);
  }
  if (chuong.indexOf('@mon:') === 0) return 'Tổng hợp ' + chuong.slice(5);
  if (chuong.indexOf('@bai:') === 0) return chuong.slice(5).split('|').slice(1).join('|');
  return chuong;
}

/** chuong: '' = mọi chương; '@mon:Vật lý' = tổng hợp cả môn; '@bai:<chương>|<bài>' = 1 bài; còn lại = đúng tên chương. */
function chonCau_(bank, chuong, n, rnd) {
  chuong = String(chuong || '');
  if (chuong.indexOf('@nhieu:') === 0) {
    var ks = []; try { ks = JSON.parse(chuong.slice(7)); } catch (e) { }
    ks = (ks instanceof Array ? ks : []).map(String).filter(function (k) { return k.indexOf('@nhieu:') !== 0; }).slice(0, 80);
    if (!ks.length) return chonCau_(bank, '', n, rnd);
    var daCo = {}, gom = [];
    ks.forEach(function (k) { chonCau_(bank, k, 100000, rnd).forEach(function (c) { if (!daCo[c.MaCau]) { daCo[c.MaCau] = 1; gom.push(c); } }); });
    for (var q = gom.length - 1; q > 0; q--) { var w = Math.floor(rnd() * (q + 1)), x = gom[q]; gom[q] = gom[w]; gom[w] = x; }
    return chiaDeuMon_(uuTienCau_(gom, rnd), n, rnd);
  }
  var mon = chuong.indexOf('@mon:') === 0 ? chuong.slice(5) : '', bai = '';
  if (chuong.indexOf('@bai:') === 0) { var p = chuong.slice(5).split('|'); chuong = p[0]; bai = p.slice(1).join('|'); }
  var ds = bank.filter(function (c) {
    return String(c.Bat).toUpperCase() !== 'FALSE' && (!chuong || (mon ? monCau_(c) === mon : c.Chuong === chuong)) && (!bai || String(c.Bai || '') === bai);
  });
  for (var i = ds.length - 1; i > 0; i--) { var j = Math.floor(rnd() * (i + 1)), t = ds[i]; ds[i] = ds[j]; ds[j] = t; }
  ds = uuTienCau_(ds, rnd);
  return chuong ? ds.slice(0, n) : chiaDeuMon_(ds, n, rnd);   /* '' = mọi chương: chia đều các môn */
}

/** Đề gộp nhiều môn: lấy lần lượt mỗi môn 1 câu (giữ thứ tự ưu tiên trong từng môn) để các môn gần bằng nhau, môn thiếu câu thì môn khác bù. */
function chiaDeuMon_(ds, n, rnd) {
  var nhom = {}, mons = [];
  ds.forEach(function (c) { var m = monCau_(c); if (!nhom[m]) { nhom[m] = []; mons.push(m); } nhom[m].push(c); });
  if (mons.length < 2) return ds.slice(0, n);
  for (var i = mons.length - 1; i > 0; i--) { var j = Math.floor(rnd() * (i + 1)), t = mons[i]; mons[i] = mons[j]; mons[j] = t; }
  var out = [], vi = {};
  while (out.length < n) {
    var them = false;
    mons.forEach(function (m) { if (out.length >= n) return; var k = vi[m] || 0; if (k < nhom[m].length) { out.push(nhom[m][k]); vi[m] = k + 1; them = true; } });
    if (!them) break;
  }
  for (var a = out.length - 1; a > 0; a--) { var b = Math.floor(rnd() * (a + 1)), x = out[a]; out[a] = out[b]; out[b] = x; }
  return out;
}

/* Ưu tiên câu ít người làm / em chưa làm: CAU_UU_TIEN_ = { maCau: trọng số } (đặt bởi datUuTienCau_ trước khi chọn đề).
   Không đặt thì giữ ngẫu nhiên như cũ. Cô chốt 29/12: câu em CHƯA làm (w > 1) luôn đứng trước câu em làm rồi (w = 1);
   trong mỗi nhóm xáo có trọng số: khoá = rnd^(1/w), lớn trước. */
var CAU_UU_TIEN_ = null;
function uuTienCau_(ds, rnd) {
  if (!CAU_UU_TIEN_) return ds;
  return ds.map(function (c) { var w = CAU_UU_TIEN_[String(c.MaCau)] || 1; return { c: c, k: (w > 1 ? 1 : 0) + Math.pow(Math.max(1e-9, rnd()), 1 / w) }; })
    .sort(function (a, b) { return b.k - a.k; }).map(function (x) { return x.c; });
}
/** Trọng số: em chưa làm & chưa ai làm = 6; em chưa làm & cả trung tâm < 10 lượt = 4; em chưa làm = 2; em làm rồi = 1. */
function datUuTienCau_(maHs) {
  CAU_UU_TIEN_ = null;
  try {
    var cache = CacheService.getScriptCache(), dem = null, rows = docBang_(TAB.LUOT);
    try { dem = JSON.parse(cache.get('cau_lam') || 'null'); } catch (e) { }
    if (!dem) {
      dem = {};
      var tk = kdThongKeCau_(rows); Object.keys(tk).forEach(function (m) { dem[m] = tk[m].lam; });
      try { cache.put('cau_lam', JSON.stringify(dem), 600); } catch (e) { }
    }
    var emLam = {};
    rows.forEach(function (r) { if (String(r[1]) !== String(maHs)) return; var ct; try { ct = JSON.parse(r[8] || '[]'); } catch (e) { return; } (ct || []).forEach(function (x) { if (x && x[0]) emLam[String(x[0])] = 1; }); });
    var w = {};
    nganHang_().forEach(function (c) {
      var m = String(c.MaCau), lam = dem[m] || 0;
      w[m] = emLam[m] ? 1 : lam === 0 ? 6 : lam < 10 ? 4 : 2;
    });
    CAU_UU_TIEN_ = w;
  } catch (e) { CAU_UU_TIEN_ = null; }
}

/** Đếm câu trả lời lướt: tgCau = { maCau: mili-giây em xem câu đó } (trình duyệt gửi). Không có thì không xét. Hàm thuần. */
function demCauLuot_(ketQua, tgCau, nguong) {
  var diemExp = 0, so = 0;
  ketQua.forEach(function (k) {
    var t = tgCau && typeof tgCau === 'object' ? Number(tgCau[k.maCau]) : NaN;
    var luot = isFinite(t) && t >= 0 && t < nguong * 1000 && String(k.traLoi || '').replace(/-/g, '') !== '';
    if (luot) so++; else diemExp += k.diem;
  });
  return { diemExp: diemExp, so: so };
}

/** Huy hiệu tính từ dữ liệu (GĐ1). */
function tinhHuyHieu_(hocTap, exp, tongCauDung) {
  var thang = hocTap.map(function (h) { return h.tomTat || {}; });
  function co(f) { return thang.some(f); }
  /* Chuyên cần / Vở đẹp / Không nợ bài: gộp mọi lớp của em trong cùng tháng (em học 2 lớp có gấp đôi số buổi) */
  var gop = {};
  hocTap.forEach(function (h) {
    var t = h.tomTat || {}, k = String(h.thang || ''), g = gop[k] || (gop[k] = { buoi: 0, vang: 0, voBuoi: 0, sachDep: 0, bt: [] });
    g.buoi += Number(t.soBuoi) || 0; g.vang += Number(t.vang) || 0;
    g.voBuoi += Number(t.voSoBuoi) || 0; g.sachDep += t.vo ? Number(t.vo.sachDep) || 0 : 0;
    ((h.chiTiet || {}).btvn || []).forEach(function (b) { if (typeof b.pt === 'number') g.bt.push(b.pt); });
  });
  function coThang(f) { return Object.keys(gop).some(function (k) { return f(gop[k]); }); }
  return [
    { ma: 'CHUYEN_CAN', ten: 'Chuyên cần', moTa: 'Một tháng đi đủ mọi buổi (ít nhất 4 buổi), không vắng', dat: coThang(function (g) { return g.buoi >= 4 && g.vang === 0; }) },
    { ma: 'VO_DEP', ten: 'Vở đẹp', moTa: 'Một tháng có từ 4 buổi vở sạch chữ đẹp, chiếm từ 3/4 số buổi chấm vở', dat: coThang(function (g) { return g.sachDep >= 4 && g.sachDep >= 0.75 * g.voBuoi; }) },
    { ma: 'BTVN_DU', ten: 'Không nợ bài', moTa: 'Một tháng có từ 2 bài BTVN, bài nào cũng từ 80%', dat: coThang(function (g) { return g.bt.length >= 2 && g.bt.every(function (x) { return x >= 80; }); }) },
    { ma: 'DIEM_10', ten: 'Điểm 10', moTa: 'Đạt 10 điểm trung bình kiểm tra trong một tháng', dat: co(function (t) { return t.kt15TB === 10 || t.kt50TB === 10; }) },
    { ma: 'CHUOI_7', ten: 'Bền bỉ', moTa: 'Luyện đề 7 ngày liên tiếp', dat: (exp.chuoi || 0) >= 7 },
    { ma: 'CAU_100', ten: 'Trăm câu', moTa: 'Làm đúng 100 câu luyện đề', dat: tongCauDung >= 100 },
    { ma: 'CAP_5', ten: 'Cấp 5', moTa: 'Đạt cấp 5', dat: (exp.cap || 0) >= 5 }
  ];
}

/** Ngày thứ Hai đầu tuần của ngày yyyy-MM-dd. */
function dauTuan_(ngay) {
  var t = new Date(ngay + 'T00:00:00Z'), w = (t.getUTCDay() + 6) % 7;
  t.setUTCDate(t.getUTCDate() - w);
  return t.toISOString().slice(0, 10);
}

/* ================= Cổng gọi ================= */

/** Dùng chung cho doPost và google.script.run. */
function goi(fn, args) {
  fn = String(fn);
  if (/^(mod|gv)[A-Z][A-Za-z0-9]*$/.test(fn) && typeof globalThis[fn] === 'function') return globalThis[fn].apply(null, args || []);
  if (!/^[A-Za-z0-9]+$/.test(fn) || !Object.prototype.hasOwnProperty.call(API, fn)) throw new Error('Không có chức năng ' + fn);
  return API[fn].apply(null, args || []);
}

/** Mô-đun phụ: mỗi mô-đun có thể khai báo modDuLieu<Ten>_(hs, d) để gắn thêm dữ liệu vào d.mod.<Ten>. */
var MOD_DS = ['VaoMoi', 'ChuongMo', 'LinhVat', 'HuyHieuAn', 'Chuoi', 'ThuThach', 'Diem', 'TaTu', 'ThachDau', 'LoiNhan', 'KhieuNai', 'DacQuyen', 'KiemKhien', 'HopThu', 'Truyen', 'NopVo', 'CapNhat'];
/** Những em ĐÃ TỪNG vào app (đăng nhập / mở app / đã xem điểm / có lượt luyện / chọn linh vật / cổ vũ).
    Bảng lớp và bảng toàn trung tâm phía học sinh chỉ hiện tên + điểm các em này; em chưa vào ghi "Chưa đăng nhập", xếp cuối. */
function hsDaVao_() {
  var o = {};
  try {
    var p = PropertiesService.getScriptProperties().getProperties() || {};
    Object.keys(p).forEach(function (k) { var m = /^(VAO|DLX|DN)_(.+)$/.exec(k); if (m) o[m[2]] = 1; });
  } catch (e) { }
  try { docBang_(TAB.LUOT).forEach(function (r) { if (r[1]) o[String(r[1])] = 1; }); } catch (e) { }
  ['LinhVat', 'CoVu'].forEach(function (t) {
    try { var sh = SpreadsheetApp.getActive().getSheetByName(t); if (sh && sh.getLastRow() > 1) sh.getRange(2, 1, sh.getLastRow() - 1, 1).getValues().forEach(function (r) { if (r[0]) o[String(r[0])] = 1; }); } catch (e) { }
  });
  return o;
}

function modDuLieu_(hs, d) {
  var out = {};
  MOD_DS.forEach(function (ten) {
    var f = globalThis['modDuLieu' + ten + '_'];
    if (typeof f !== 'function') return;
    try { out[ten] = f(hs, d); } catch (e) { out[ten] = { loi: e.message }; }
  });
  return out;
}

/* ================= Tiện ích ================= */

function homNay_() { return Utilities.formatDate(new Date(), 'Asia/Ho_Chi_Minh', 'yyyy-MM-dd'); }
function gioNay_() { return Utilities.formatDate(new Date(), 'Asia/Ho_Chi_Minh', 'yyyy-MM-dd HH:mm:ss'); }

function bam_(s) {
  return Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, s, Utilities.Charset.UTF_8)
    .map(function (b) { return ('0' + (b & 255).toString(16)).slice(-2); }).join('');
}

function biMat_() {
  var p = PropertiesService.getScriptProperties(), k = p.getProperty('TOKEN_SECRET');
  if (!k) { k = Utilities.getUuid() + Utilities.getUuid(); p.setProperty('TOKEN_SECRET', k); }
  return k;
}

function kyToken_(ma, pinBam) {
  var sig = Utilities.computeHmacSha256Signature(ma + '|' + pinBam, biMat_());
  return ma + '.' + Utilities.base64EncodeWebSafe(sig).replace(/=+$/, '');
}

function boDau_(s) {
  return String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[đĐ]/g, 'd').toLowerCase().replace(/\s+/g, ' ').trim();
}

/** Học sinh còn học và đã có PIN: [{ma, hoTen, lop}] (đệm 5 phút). */
function hsDangHoc_() {
  var cache = CacheService.getScriptCache(), key = 'hsdh' + phienBanDuLieu_(), c = cache.get(key);
  if (c) return JSON.parse(c);
  var ds = docBang_(TAB.HS).filter(function (r) { return r[0] && r[4] && !/nghỉ|gộp/i.test(String(r[5])); })
    .map(function (r) { return { ma: String(r[0]), hoTen: String(r[1]).trim(), lop: String(r[2]).trim(), lops: cacLopCuaDong_(r) }; });
  try { cache.put(key, JSON.stringify(ds), 300); } catch (e) { }
  return ds;
}

/** Mọi em còn học (kể cả chưa có PIN) – cho lưới lớp, giáo viên, Zoom: [{ma, hoTen, lop, lops}] (đệm 5 phút). */
/* khoá sắp tên kiểu Việt: tên trước, rồi họ đệm */
function tenSapXep_(t) { var p = String(t || '').trim().split(/\s+/); return (p.pop() || '') + ' ' + p.join(' '); }

function hsConHoc_() {
  var cache = CacheService.getScriptCache(), key = 'hsch' + phienBanDuLieu_(), c = cache.get(key);
  if (c) return JSON.parse(c);
  var ds = docBang_(TAB.HS).filter(function (r) { return r[0] && !/nghỉ|gộp/i.test(String(r[5])); })
    .map(function (r) { return { ma: String(r[0]), hoTen: String(r[1]).trim(), lop: String(r[2]).trim(), lops: cacLopCuaDong_(r) }; });
  try { cache.put(key, JSON.stringify(ds), 300); } catch (e) { }
  return ds;
}

function timHs_(ma) {
  var r = docBang_(TAB.HS).filter(function (x) { return String(x[0]) === ma; })[0];
  return r ? { ma: String(r[0]), hoTen: String(r[1]), lop: String(r[2]), pinBam: String(r[4]), trangThai: String(r[5]), lops: cacLopCuaDong_(r) } : null;
}

/** Các lớp của 1 dòng HocSinh: cột CacLop (phẩy ngăn), luôn có lớp chính đứng đầu. */
function cacLopCuaDong_(r) {
  var chinh = String(r[2] || '').trim(), ds = chinh ? [chinh] : [];
  String(r[7] || '').split(',').forEach(function (l) {
    l = l.trim();
    if (l && !ds.some(function (x) { return lopBang_(x, l); })) ds.push(l);
  });
  return ds;
}

function lopBang_(a, b) { return boDau_(a) === boDau_(b); }

/** Em có học lớp này không (lớp chính hoặc lớp học thêm môn). */
function hsCoLop_(h, lop) {
  return (h.lops && h.lops.length ? h.lops : [h.lop]).some(function (l) { return lopBang_(l, lop); });
}

function auth_(token) {
  var ma = String(token || '').split('.')[0];
  var hs = ma && timHs_(ma);
  if (!hs || !hs.pinBam || /nghỉ|gộp/i.test(hs.trangThai) || kyToken_(ma, hs.pinBam) !== token) throw new Error('Phiên đăng nhập hết hạn, mời đăng nhập lại.');
  return hs;
}

function phienBanDuLieu_() {
  return PropertiesService.getScriptProperties().getProperty('DATA_VER') || '0';
}

/** HocTap của 1 em, có đệm theo phiên bản dữ liệu (đổi sau mỗi lần đồng bộ). */
function hocTapCuaHs_(ma) {
  var cache = CacheService.getScriptCache(), ver = phienBanDuLieu_(), c = cache.get('ht' + ver + ':' + ma);
  if (c) return JSON.parse(c);
  var all = {}, put = {};
  docBang_(TAB.HOCTAP).forEach(function (r) {
    if (!r[0]) return;
    (all[r[0]] = all[r[0]] || []).push({ lop: r[1], thang: r[2], tomTat: JSON.parse(r[4] || '{}'), chiTiet: JSON.parse(r[5] || '{}') });
  });
  Object.keys(all).forEach(function (m) {
    var v = JSON.stringify(all[m]);
    if (v.length < 90000) put['ht' + ver + ':' + m] = v;
  });
  try { cache.putAll(put, 21600); } catch (e) { }
  return all[ma] || [];
}

function expCuaHs_(ma) {
  var r = docBang_(TAB.EXP).filter(function (x) { return String(x[0]) === ma; })[0];
  return r ? { expHocTap: Number(r[3]) || 0, expLuyen: Number(r[4]) || 0, tong: Number(r[5]) || 0, cap: Number(r[6]) || 0,
    thangNay: Number(r[7]) || 0, chuoi: Number(r[8]) || 0, ngayLuyenCuoi: String(r[9] || ''), expDiemLop: Number(r[11]) || 0, expTaTu: Number(r[13]) || 0 } :
    { expHocTap: 0, expLuyen: 0, tong: 0, cap: 0, thangNay: 0, chuoi: 0, ngayLuyenCuoi: '', expDiemLop: 0, expTaTu: 0 };
}

/* ---------- Vé đề: đề đang làm được ký và gửi kèm về máy học sinh ----------
 * Bộ nhớ đệm trên máy chủ có thể mất khi máy chủ khởi động lại (làm đề lâu thì không nộp được).
 * Vé chứa mã HS, danh sách mã câu, giờ bắt đầu, tên đề + chữ ký HMAC; nộp bài thì dựng lại đề từ vé. */
var DE_HAN_GIAY = 7200;
function kyVeDe_(maLuot, o) {
  var du = encodeURIComponent(JSON.stringify(o));
  var sig = Utilities.base64EncodeWebSafe(Utilities.computeHmacSha256Signature('de|' + maLuot + '|' + du, biMat_())).replace(/=+$/, '');
  return du + '.' + sig;
}
function deTuVe_(maLuot, ve, hs) {
  if (!ve || typeof ve !== 'string' || ve.indexOf('.') < 0) return null;
  var cat = ve.lastIndexOf('.'), du = ve.slice(0, cat), sig = ve.slice(cat + 1);
  var dung = Utilities.base64EncodeWebSafe(Utilities.computeHmacSha256Signature('de|' + maLuot + '|' + du, biMat_())).replace(/=+$/, '');
  if (dung !== sig) return null;
  var o;
  try { o = JSON.parse(decodeURIComponent(du)); } catch (e) { return null; }
  if (!o || o.m !== hs.ma || !(Date.now() - Number(o.b) < DE_HAN_GIAY * 1000)) return null;
  var theoMa = {};
  nganHang_().forEach(function (c) { theoMa[c.MaCau] = c; });
  var cau = (o.c || []).map(function (m) { return theoMa[m]; }).filter(Boolean);
  if (!cau.length) return null;
  return { ma: o.m, chuong: o.n || '', cau: cau, bd: Number(o.b) };
}

function luotCuaHs_(ma) {
  return docBang_(TAB.LUOT).filter(function (r) { return String(r[1]) === ma; }).map(function (r) {
    var roi = null; try { roi = r[9] ? JSON.parse(String(r[9])) : null; } catch (e) { }
    return { maLuot: r[0], thoiGian: String(r[2]), de: r[3], soCau: Number(r[4]), soDung: Number(r[5]), giay: Number(r[6]), exp: Number(r[7]), tuNopRoi: !!(roi && roi.tuNop), roiLan: roi ? Number(roi.lan) || 0 : 0 };
  });
}

/** Đề đã nộp mà app gửi nộp lại (bấm 2 lần, mạng chậm rớt phản hồi): trả lại đúng kết quả đã lưu, không ghi thêm lượt, không cộng thêm EXP. Chưa nộp → null. */
function ketQuaDaNop_(hs, de, maLuot) {
  var r = docBang_(TAB.LUOT).filter(function (x) { return String(x[0]) === String(maLuot) && String(x[1]) === hs.ma; })[0];
  if (!r) return null;
  var ct = []; try { ct = JSON.parse(r[8] || '[]'); } catch (e) { }
  var theoMa = {}; ct.forEach(function (x) { theoMa[String(x[0])] = x; });
  var moi = expCuaHs_(hs.ma), exp = Number(r[7]) || 0;
  return { soCau: Number(r[4]), soDung: Number(r[5]), exp: exp, lyDo: 'Máy đã nhận bài này rồi, đây là kết quả của em (không cộng EXP lần nữa)', giay: Number(r[6]),
    ketQua: de.cau.map(function (c) { var x = theoMa[String(c.MaCau)] || []; return { maCau: c.MaCau, diem: Number(x[2]) || 0, dapAn: c.DapAn, loiGiai: c.LoiGiai || '', traLoi: x[1] || '' }; }),
    phatRoi: 0, expGoc: exp, roiLan: 0, tongExp: moi.tong, cap: moi.cap, lenCap: false, thachDau: null };
}

function nganHang_() {
  var cache = CacheService.getScriptCache(), key = 'bank' + phienBanDuLieu_(), c = cache.get(key);
  if (c) return JSON.parse(c);
  var soPhan = Number(cache.get(key + '_n')) || 0;
  if (soPhan) {
    var ks = [];
    for (var j = 0; j < soPhan; j++) ks.push(key + '_' + j);
    var got = cache.getAll(ks), ghep = '', du = true;
    ks.forEach(function (k) { if (got[k] == null) du = false; else ghep += got[k]; });
    if (du) { try { return JSON.parse(ghep); } catch (e) { } }
  }
  var h = HEADERS.NganHangCau;
  var bank = docBang_(TAB.CAU).filter(function (r) { return r[0]; }).map(function (r) {
    var o = {};
    h.forEach(function (k, i) { o[k] = r[i]; });
    return o;
  });
  var v = JSON.stringify(bank);
  try {
    if (v.length < 90000) cache.put(key, v, 21600);
    else if (v.length < 2400000) {
      var phan = {}, n = Math.ceil(v.length / 90000);
      for (var i = 0; i < n; i++) phan[key + '_' + i] = v.slice(i * 90000, (i + 1) * 90000);
      phan[key + '_n'] = String(n);
      cache.putAll(phan, 21600);
    }
  } catch (e) { }
  return bank;
}

/** Cập nhật dòng Exp của 1 em ngay sau khi nộp bài (đồng bộ tối sẽ tính lại từ đầu). */
function capNhatExpSauLuot_(hs, them, hn, cfg) {
  var sh = SpreadsheetApp.getActive().getSheetByName(TAB.EXP);
  var f = sh.getRange('A:A').createTextFinder(hs.ma).matchEntireCell(true).findNext();
  var ngays = luotCuaHs_(hs.ma).filter(function (l) { return !l.tuNopRoi; }).map(function (l) { return l.thoiGian.slice(0, 10); });
  var chuoi = chuoiNgay_(ngays, hn), heSo = soCH_(cfg, 'CAP_HE_SO');
  if (f) {
    var row = f.getRow(), v = sh.getRange(row, 1, 1, HEADERS.Exp.length).getValues()[0];
    var luyen = (Number(v[4]) || 0) + them, tong = Math.max(0, (Number(v[3]) || 0) + luyen + (Number(v[11]) || 0) + (Number(v[13]) || 0));
    sh.getRange(row, 5, 1, 7).setValues([[luyen, tong, capTuExp_(tong, heSo).cap, (Number(v[7]) || 0) + them, chuoi, hn, gioNay_()]]);
  } else {
    sh.appendRow([hs.ma, hs.hoTen, hs.lop, 0, them, them, capTuExp_(them, heSo).cap, them, chuoi, hn, gioNay_(), 0, 0, 0]);
  }
}

/* ================= API ================= */

var API = {
  /** Danh sách lớp để chọn khi đăng nhập (chỉ tên lớp). */
  dsLop: function () {
    var m = {};
    hsDangHoc_().forEach(function (h) { (h.lops || [h.lop]).forEach(function (l) { if (l) m[l] = 1; }); });
    return Object.keys(m).sort();
  },

  /** Gợi ý tối đa 5 tên trong lớp khớp chữ đã gõ (ít nhất 2 từ, không cần dấu) để không lộ sĩ số lớp. */
  goiYTen: function (lop, chu) {
    var q = boDau_(chu);
    if (q.split(' ').length < 2) return [];
    var ds = hsDangHoc_().filter(function (h) { return hsCoLop_(h, String(lop || '')); });
    var dem = {};
    ds.forEach(function (h) { var k = boDau_(h.hoTen); dem[k] = (dem[k] || 0) + 1; });
    return ds.filter(function (h) {
      var t = boDau_(h.hoTen);
      return t.indexOf(q) === 0 || t.indexOf(' ' + q) >= 0;
    }).slice(0, 5).map(function (h) {
      return { ma: h.ma, ten: h.hoTen + (dem[boDau_(h.hoTen)] > 1 ? ' (' + h.ma + ')' : '') };
    });
  },

  dangNhap: function (ma, pin) {
    ma = String(ma || '').trim().toUpperCase();
    var cache = CacheService.getScriptCache(), kSai = 'sai:' + ma, sai = Number(cache.get(kSai) || 0);
    if (sai >= 5) throw new Error('Nhập sai quá nhiều lần, thử lại sau 30 phút.');
    var hs = timHs_(ma);
    if (!hs || !hs.pinBam || /nghỉ|gộp/i.test(hs.trangThai) || bam_(ma + ':' + String(pin || '').trim()) !== hs.pinBam) {
      cache.put(kSai, String(sai + 1), 1800);
      throw new Error('Sai mã học sinh hoặc mã PIN.');
    }
    cache.remove(kSai);
    try { var pDn = PropertiesService.getScriptProperties(); if (!pDn.getProperty('DN_' + ma)) pDn.setProperty('DN_' + ma, gioNay_()); } catch (e) { }
    return { token: kyToken_(ma, hs.pinBam), ma: ma, hoTen: hs.hoTen };
  },

  layDuLieu: function (token) {
    var hs = auth_(token), cfg = docCauHinh_();
    var ht = hocTapCuaHs_(hs.ma), exp = expCuaHs_(hs.ma), luot = luotCuaHs_(hs.ma), hn = homNay_();
    var homNay = luot.filter(function (l) { return l.thoiGian.slice(0, 10) === hn; });
    var expHomNay = homNay.reduce(function (s, l) { return s + l.exp; }, 0);
    var tongDung = luot.reduce(function (s, l) { return s + l.soDung; }, 0);
    var capInfo = capTuExp_(exp.tong, soCH_(cfg, 'CAP_HE_SO'));
    var chuong = {}, monCh = {}, baiCh = {};
    (typeof nganHangHs_ === 'function' ? nganHangHs_(hs) : nganHang_()).forEach(function (c) {
      if (String(c.Bat).toUpperCase() !== 'FALSE' && c.Chuong) {
        chuong[c.Chuong] = (chuong[c.Chuong] || 0) + 1;
        var m = monCh[c.Chuong] = monCh[c.Chuong] || {}, mc = monCau_(c); m[mc] = (m[mc] || 0) + 1;
        if (c.Bai) { var bb = baiCh[c.Chuong] = baiCh[c.Chuong] || {}; bb[c.Bai] = (bb[c.Bai] || 0) + 1; }
      }
    });
    var monChinh = function (k) { var m = monCh[k] || {}, best = 'Vật lý', n = 0; Object.keys(m).forEach(function (x) { if (m[x] > n) { n = m[x]; best = x; } }); return best; };
    var toiDa = soCH_(nuocRutCfg_(cfg, hs.ma, hn, luot), 'EXP_LUYEN_TOI_DA_NGAY');
    var d = {
      ver: APP_VER, homNay: hn, hs: { ma: hs.ma, hoTen: hs.hoTen, lop: hs.lop, lops: hs.lops || [hs.lop] },
      exp: exp, cap: capInfo,
      hocTap: ht.sort(function (a, b) { return a.thang < b.thang ? 1 : -1; }),
      chuong: Object.keys(chuong).sort().map(function (k) {
        var bb = baiCh[k] || {};
        return { ten: k, soCau: chuong[k], mon: monChinh(k),
          bai: Object.keys(bb).sort(function (x, y) { return (parseInt(x.replace(/\D+/, ''), 10) || 0) - (parseInt(y.replace(/\D+/, ''), 10) || 0) || (x < y ? -1 : 1); })
            .map(function (b) { return { ten: b, soCau: bb[b] }; }) };
      }),
      nhiemVu: [
        { ten: 'Làm 1 đề hôm nay', xong: homNay.length > 0 },
        { ten: 'Đúng từ 8/10 câu trong 1 đề', xong: homNay.some(function (l) { return l.soDung >= 8; }) },
        { ten: 'Nhận đủ ' + toiDa + ' EXP luyện đề', xong: expHomNay >= toiDa }
      ],
      expHomNay: expHomNay, expToiDaNgay: toiDa,
      huyHieu: tinhHuyHieu_(ht, { chuoi: exp.chuoi, cap: capInfo.cap }, tongDung),
      lichSuLuyen: luot.slice(-20).reverse()
    };
    try { d.deGiao = typeof deGiaoCuaHs_ === 'function' ? deGiaoCuaHs_(hs, luot) : []; } catch (e) { d.deGiao = []; }
    d.mod = modDuLieu_(hs, d);
    /* giờ khoá sắp tới hôm nay (mốc thời gian tuyệt đối) để app nhắc trước 10 phút */
    try { var gk = gameKhoaNay_(hs.lops && hs.lops.length ? hs.lops : [hs.lop]); d.gioHocLuc = gk.sau >= 0 ? Date.now() + gk.sau * 1000 : 0; } catch (e) { d.gioHocLuc = 0; }
    return d;
  },

  layDe: function (token, chuong) {
    var hs = auth_(token);
    /* giờ học: khoá tự luyện và thách đấu; đề cô giao (@giao:) vẫn làm được (cô My yêu cầu 2/1/2027) */
    if (String(chuong || '').indexOf('@giao:') !== 0) chanGioHoc_(hs);
    var dkMax = Number(docCauHinh_()['LUYEN_DO_KHO_TOI_DA']) || 0, bank = typeof nganHangHs_ === 'function' ? nganHangHs_(hs) : nganHang_();
    if (dkMax) { var de_ = bank.filter(function (c) { return !(Number(c.DoKho) > dkMax); }); if (de_.length >= 10) bank = de_; }
    var giao = String(chuong || '').indexOf('@giao:') === 0 && typeof kdCauDeGiao_ === 'function' ? kdCauDeGiao_(hs, String(chuong).slice(6)) : null;
    if (!giao && String(chuong || '').indexOf('@td:') === 0 && typeof thdCauDe_ === 'function') giao = thdCauDe_(hs, String(chuong).slice(4));
    if (!giao) datUuTienCau_(hs.ma);
    var cau = giao ? giao.cau : chonCau_(bank, chuong || '', 10, Math.random);
    CAU_UU_TIEN_ = null;
    if (!cau.length) throw new Error('Chưa có câu hỏi cho chương này.');
    var maLuot = 'L' + Utilities.getUuid().replace(/-/g, '').slice(0, 10);
    var nhanDe = giao ? giao.nhan : nhanPhan_(chuong);
    var bd = Date.now();
    CacheService.getScriptCache().put('de:' + maLuot, JSON.stringify({ ma: hs.ma, chuong: nhanDe, cau: cau, bd: bd }), 7200);
    return {
      maLuot: maLuot, chuong: nhanDe || 'Tổng hợp', phut: giao && giao.phut ? giao.phut : 0, giao: !!(giao && !/\[TD[0-9A-F]+\]$/.test(giao.nhan)), roiToiDa: giao && giao.roi ? giao.roi : 0, ve: kyVeDe_(maLuot, { m: hs.ma, c: cau.map(function (c) { return c.MaCau; }), b: bd, n: nhanDe }),
      cau: cau.map(function (c) {
        var o = { maCau: c.MaCau, loai: c.Loai, de: c.De, luaChon: c.LuaChon ? JSON.parse(c.LuaChon) : [], anh: c.Anh ? String(c.Anh).split(';') : [] };
        return typeof modDeGuiCau_ === 'function' ? modDeGuiCau_(c, o) : o;
      })
    };
  },

  /** roi (mọi đề: giao, thách đấu, tự luyện): { lan, giay, tuNop } — số lần học sinh rời bài (chuyển tab, thu nhỏ, tắt màn hình) do trình duyệt báo. */
  nopBai: function (token, maLuot, traLoi, ve, roi, tgCau) {
    var hs = auth_(token), cache = CacheService.getScriptCache(), raw = cache.get('de:' + maLuot);
    var de = raw ? JSON.parse(raw) : deTuVe_(maLuot, ve, hs);
    if (!de) throw new Error('Đề đã nộp hoặc đã hết hạn.');
    if (de.ma !== hs.ma) throw new Error('Đề không thuộc tài khoản này.');
    var cu = ketQuaDaNop_(hs, de, maLuot);
    if (cu) { cache.remove('de:' + maLuot); return cu; }
    cache.remove('de:' + maLuot);
    traLoi = traLoi || {};
    var cfg = docCauHinh_(), giay = Math.round((Date.now() - de.bd) / 1000);
    var ketQua = de.cau.map(function (c) {
      return { maCau: c.MaCau, diem: chamCau_(c, traLoi[c.MaCau]), dapAn: c.DapAn, loiGiai: c.LoiGiai || '', traLoi: traLoi[c.MaCau] || '' };
    });
    var diem = ketQua.reduce(function (s, k) { return s + k.diem; }, 0);
    var soDung = Math.round(diem * 100) / 100;
    var lock = LockService.getScriptLock();
    lock.waitLock(20000);
    try {
      var vuaNop = ketQuaDaNop_(hs, de, maLuot);   /* 2 lần nộp chạy cùng lúc */
      if (vuaNop) return vuaNop;
      var hn = homNay_();
      var daCo = luotCuaHs_(hs.ma).filter(function (l) { return l.thoiGian.slice(0, 10) === hn; })
        .reduce(function (s, l) { return s + l.exp; }, 0);
      /* câu trả lời lướt (dưới GIAY_LUOT_CAU giây, mặc định 2): vẫn chấm đúng/sai nhưng không cộng EXP; quá nửa đề lướt → 0 EXP */
      var luot = typeof demCauLuot_ === 'function' ? demCauLuot_(ketQua, tgCau, soCH_(cfg, 'GIAY_LUOT_CAU') || 2) : { diemExp: diem, so: 0 };
      var e = tinhExpLuot_(luot.diemExp, de.cau.length, giay, daCo, nuocRutCfg_(cfg, hs.ma, hn)), phatRoi = 0, expGoc = e.exp;
      if (/\[TD[0-9A-F]+\]\s*$/.test(String(de.chuong || ''))) e = { exp: 0, lyDo: 'Thách đấu chỉ cộng EXP khi thắng (+' + soCH_(cfg, 'TD_EXP_THANG') + ')' };
      else if (luot.so * 2 > de.cau.length) e = { exp: 0, lyDo: 'Em lướt quá nhanh ' + luot.so + '/' + de.cau.length + ' câu nên lượt này không tính EXP' };
      else if (luot.so && e.exp && !e.lyDo) e.lyDo = luot.so + ' câu em trả lời quá nhanh (dưới ' + (soCH_(cfg, 'GIAY_LUOT_CAU') || 2) + ' giây) không được cộng EXP';
      expGoc = e.exp;
      if (roi && typeof roi === 'object' && Number(roi.lan) > 0) {
        phatRoi = phatRoiBai_(Math.min(999, Number(roi.lan)), cfg);
        e = { exp: Math.max(0, e.exp - phatRoi), lyDo: e.lyDo };   /* trừ nhiều hơn EXP bài này thì về 0, không âm */
      }
      var capCu = expCuaHs_(hs.ma).cap;
      var roiS = '';
      if (roi && typeof roi === 'object' && (Number(roi.lan) > 0 || roi.tuNop)) {
        roiS = JSON.stringify({ lan: Math.max(0, Math.min(999, Math.round(Number(roi.lan) || 0))), giay: Math.max(0, Math.min(86400, Math.round(Number(roi.giay) || 0))), tuNop: !!roi.tuNop });
        var shL = SpreadsheetApp.getActive().getSheetByName(TAB.LUOT);
        if (shL && typeof damBaoTieuDe_ === 'function') damBaoTieuDe_(shL, HEADERS.LuotLuyen);
      }
      themDong_(TAB.LUOT, [[maLuot, hs.ma, gioNay_(), de.chuong || 'Tổng hợp', de.cau.length, soDung, giay, e.exp,
        JSON.stringify(ketQua.map(function (k) { return [k.maCau, k.traLoi, k.diem]; }))].concat(roiS ? [roiS] : [])]);
      capNhatExpSauLuot_(hs, e.exp, hn, cfg);
      if (typeof tbSauNop_ === 'function') try { tbSauNop_(hs, de, soDung, roiS ? JSON.parse(roiS) : null); } catch (e2) { }
      var td = null;
      /* thách đấu: rời bài từ lần 2, mỗi lần trừ 1 câu đúng khi tính thắng thua (không cho ra ngoài tra đáp án) */
      var dungTD = Math.max(0, soDung - (roi && Number(roi.lan) > 1 ? Math.min(999, Number(roi.lan)) - 1 : 0));
      if (typeof thdSauNop_ === 'function') try { td = thdSauNop_(hs, de, dungTD, giay, maLuot); } catch (e3) { Logger.log('thdSauNop_: ' + e3.message); }
      if (typeof ttSauLuot_ === 'function') try { ttSauLuot_(hs); } catch (e) { Logger.log('ttSauLuot_: ' + e.message); }
      var moi = expCuaHs_(hs.ma);
      return { soCau: de.cau.length, soDung: soDung, exp: e.exp, lyDo: e.lyDo, giay: giay, ketQua: ketQua, phatRoi: phatRoi, expGoc: expGoc, roiLan: roi ? Number(roi.lan) || 0 : 0,
        tongExp: moi.tong, cap: moi.cap, lenCap: moi.cap > capCu, thachDau: td };
    } finally {
      lock.releaseLock();
    }
  },

  xepHang: function (token, loai, lop) {
    var hs = auth_(token), cache = CacheService.getScriptCache();
    loai = ['tuan', 'thang', 'tong'].indexOf(loai) >= 0 ? loai : 'tuan';
    var key = 'xh' + phienBanDuLieu_() + ':' + loai, c = cache.get(key), ds;
    if (c) ds = JSON.parse(c);
    else {
      var nghi = {};
      docBang_(TAB.HS).forEach(function (r) { if (/nghỉ|gộp/i.test(String(r[5]))) nghi[r[0]] = 1; });
      var exp = docBang_(TAB.EXP).filter(function (r) { return r[0] && !nghi[r[0]]; });
      if (loai === 'tuan') {
        var dt = dauTuan_(homNay_()), m = {};
        docBang_(TAB.LUOT).forEach(function (r) { if (String(r[2]).slice(0, 10) >= dt) m[r[1]] = (m[r[1]] || 0) + (Number(r[7]) || 0); });
        ds = exp.map(function (r) { return [String(r[0]), r[1], r[2], m[r[0]] || 0, Number(r[6]) || 0]; });
      } else {
        var col = loai === 'thang' ? 7 : 5;
        ds = exp.map(function (r) { return [String(r[0]), r[1], r[2], Number(r[col]) || 0, Number(r[6]) || 0]; });
      }
      ds = ds.filter(function (r) { return r[3] > 0; }).sort(function (a, b) { return b[3] - a[3]; });
      try { cache.put(key, JSON.stringify(ds), 60); } catch (e) { }   /* 60 giây: số EXP vừa nộp bài ở trang Tôi khớp bảng nhanh hơn (trước là 5 phút) */
    }
    var deoHH = typeof hhDeoDoc_ === 'function' ? hhDeoDoc_() : {};
    function bang(list) {
      var toi = -1;
      list.forEach(function (r, i) { if (r[0] === hs.ma) toi = i; });
      return {
        top: list.slice(0, 20).map(function (r, i) {
          var lv = '';
          try { if (typeof modLinhVatCongKhai_ === 'function') lv = modLinhVatCongKhai_(r[0]) || ''; } catch (e) { }
          return { hang: i + 1, ma: r[0], hoTen: r[1], lop: r[2], diem: r[3], cap: r[4], linhVat: lv, laToi: r[0] === hs.ma, hh: deoHH[r[0]] || '' };
        }),
        hangToi: toi + 1, diemToi: toi >= 0 ? list[toi][3] : 0, tong: list.length
      };
    }
    /* "Lớp em" = các bạn trong MỘT lớp em đang chọn (em học nhiều lớp thì chọn từng lớp; mặc định lớp chính).
       Trước v0.9.1 gộp mọi lớp em học → em học cả Lý và Hoá Sinh thấy gần gấp đôi sĩ số. */
    var cacLop = hs.lops && hs.lops.length ? hs.lops : [hs.lop];
    var chon = cacLop.filter(function (l) { return lop && lopBang_(l, lop); })[0] || hs.lop || cacLop[0];
    var cung = {};
    hsConHoc_().forEach(function (h) { if (hsCoLop_(h, chon)) cung[h.ma] = 1; });
    cung[hs.ma] = 1;
    var vao = hsDaVao_(); vao[hs.ma] = 1;
    ds = ds.filter(function (r) { return vao[r[0]] && (!/^TN\d/.test(r[0]) || r[0] === hs.ma); });   /* tài khoản thử nghiệm TNxxx không lên bảng */
    var bl = bang(ds.filter(function (r) { return cung[r[0]]; }));
    bl.siSo = Object.keys(cung).filter(function (m) { return vao[m]; }).length;
    bl.chuaVao = Object.keys(cung).length - bl.siSo;
    /* bạn trong lớp chưa từng vào app: vẫn hiện tên + quả trứng ở cuối bảng, không xếp hạng, không hiện điểm */
    var hsCH = hsConHoc_(), xep = function (a, b) { return a.lop === b.lop ? tenSapXep_(a.hoTen).localeCompare(tenSapXep_(b.hoTen), 'vi') : a.lop.localeCompare(b.lop, 'vi'); };
    bl.an = hsCH.filter(function (h) { return cung[h.ma] && !vao[h.ma] && !/^TN\d/.test(h.ma); }).map(function (h) { return { hoTen: h.hoTen, lop: chon }; }).sort(xep);
    var tc = bang(ds);
    tc.an = [];   /* bảng Toàn trung tâm không liệt kê các bạn chưa đăng nhập */
    return { loai: loai, lopChon: chon, cacLop: cacLop, lop: bl, tatCa: tc };
  }
};

if (typeof module !== 'undefined') {
  module.exports = Object.assign(module.exports || {}, { chamCau_: chamCau_, tinhExpLuot_: tinhExpLuot_, chonCau_: chonCau_,
    tinhHuyHieu_: tinhHuyHieu_, dauTuan_: dauTuan_, soTLN_: soTLN_, API: API, goi: goi, modDuLieu_: modDuLieu_, boDau_: boDau_ });
}
