/* ================= Nhắc giáo viên nhập điểm sau mỗi buổi =================
 * Lịch học lấy từ bảng phân công (CauHinh PHAN_CONG_GV, tab DanhSachLop: Thứ, Tên Lớp, Ca Học, Giáo viên).
 * Sau giờ kết thúc ca (CauHinh NHAC_CA_SANG / NHAC_CA_CHIEU / NHAC_CA_TOI) app nhắc:
 *  - zoom : lớp ONL chưa có điểm chat Zoom cho buổi đó
 *  - btvn : Sheet lớp chưa có điểm BTVN của buổi đó (GV bấm "Buổi đó không có BTVN" để tắt nhắc)
 * Kiểm tra: lớp nào trong tháng chưa có điểm KT 15p/50p trên Sheet lớp → hiện cố định đầu trang Lớp.
 * gvNhacViec(token) → { kt: [lop], viec: [{ khoa, lop, loai, ngay, thu, ca, buoi }], vo: [như viec, loai 'vo': Sheet lớp chưa có vở ghi của buổi, thêm sheet = link Sheet lớp] }
 *   (vo để riêng, không trộn vào viec: giao diện cũ coi mọi việc khác zoom là BTVN)
 * gvNhacBo(token, khoa, ghiChu) → { ok }  (tắt 1 lời nhắc, lưu tab NhacViec)
 */
var NV_SO_NGAY = 14;
var NV_THU = { 'CN': 0, 'CHU NHAT': 0, 'THU 2': 1, 'THU 3': 2, 'THU 4': 3, 'THU 5': 4, 'THU 6': 5, 'THU 7': 6, 'T2': 1, 'T3': 2, 'T4': 3, 'T5': 4, 'T6': 5, 'T7': 6 };

/** Đọc lịch học từ bảng phân công. Hàm thuần → [{ lop, thu (0=CN), ca: 'sang'|'chieu'|'toi', gv }] */
function nvDocLich_(values, dsLop) {
  var h = (values[0] || []).map(boDau_), cot = function (re) { for (var i = 0; i < h.length; i++) if (re.test(h[i])) return i; return -1; };
  var cThu = cot(/^thu$/), cLop = cot(/^ten lop/), cCa = cot(/^ca/), cGv = cot(/^giao vien/);
  if (cThu < 0 || cLop < 0) return [];
  var ra = [];
  values.slice(1).forEach(function (r) {
    var lop = pcChuanLop_(String(r[cLop] || ''), dsLop);
    var thu = NV_THU[boDau_(String(r[cThu] || '')).toUpperCase().replace(/\s+/g, ' ').trim()];
    if (!lop || thu == null) return;
    var c = boDau_(String(cCa >= 0 ? r[cCa] : '')), ca = /sang/.test(c) ? 'sang' : /chieu/.test(c) ? 'chieu' : 'toi';
    ra.push({ lop: lop, thu: thu, ca: ca, gv: cGv >= 0 ? pcTenGon_(r[cGv]) : '' });
  });
  return ra;
}

function nvGioXong_(cfg, ca) {
  var k = { sang: ['NHAC_CA_SANG', '11:30'], chieu: ['NHAC_CA_CHIEU', '17:30'], toi: ['NHAC_CA_TOI', '21:30'] }[ca] || ['', '21:30'];
  var v = String(cfg[k[0]] || '').trim();
  return /^\d{1,2}:\d{2}$/.test(v) ? ('0' + v).slice(-5) : k[1];
}

function nvNgayCong_(ngay, n) {
  var d = new Date(Date.UTC(Number(ngay.slice(0, 4)), Number(ngay.slice(5, 7)) - 1, Number(ngay.slice(8, 10)) + n));
  return d.toISOString().slice(0, 10);
}
function nvThuCua_(ngay) { return new Date(Date.UTC(Number(ngay.slice(0, 4)), Number(ngay.slice(5, 7)) - 1, Number(ngay.slice(8, 10)))).getUTCDay(); }

/** Các buổi đã học xong trong NV_SO_NGAY ngày gần nhất. Hàm thuần. homNay 'yyyy-MM-dd', gio 'HH:mm'. */
function nvBuoiDaQua_(lich, homNay, gio, cfg, soNgay) {
  var ra = [];
  for (var i = 0; i < (soNgay || NV_SO_NGAY); i++) {
    var ngay = nvNgayCong_(homNay, -i), thu = nvThuCua_(ngay);
    lich.forEach(function (l) {
      if (l.thu !== thu) return;
      if (i === 0 && gio < nvGioXong_(cfg, l.ca)) return;
      ra.push({ lop: l.lop, ngay: ngay, thu: thu, ca: l.ca });
    });
  }
  return ra;
}

/** Buổi thứ mấy trong tháng: theo ngày ghi ở cột điểm danh nếu khớp, không thì đếm theo lịch. Hàm thuần. */
function nvSoBuoi_(b, lich, ddNgay) {
  var ng = Number(b.ngay.slice(8, 10)), dm = ng + '/' + Number(b.ngay.slice(5, 7));
  for (var n in ddNgay) if (ddNgay[n] === dm || ddNgay[n] === String(ng)) return Number(n);
  var dem = 0, dau = b.ngay.slice(0, 8) + '01', thu = lich.filter(function (l) { return l.lop === b.lop; }).map(function (l) { return l.thu; });
  for (var d = dau; d <= b.ngay; d = nvNgayCong_(d, 1)) if (thu.indexOf(nvThuCua_(d)) >= 0) dem++;
  return dem || 1;
}

function nvChuanNgay_(s) {
  var t = String(s || '').trim(), m = /^(\d{1,2})\s*[\/\-.]\s*(\d{1,2})/.exec(t);
  if (m) return Number(m[1]) + '/' + Number(m[2]);
  return /^\d{1,2}$/.test(t) ? String(Number(t)) : '';
}

/** Tình trạng dữ liệu tháng từ HocTap: { lop: { btvn: {n: true}, vo: {n: số em đã điền}, coMat: {n: số em có mặt}, dd: {n: 'd/m'}, ddRieng: {n: 'd/m'}, kt: bool } }
    ddRieng chỉ lấy ngày cột điểm danh (ngày ghi trên cột vở nhiều lớp bị lệch). */
function nvDuLieuThang_(thang) {
  var ra = {};
  docBang_(TAB.HOCTAP).forEach(function (r) {
    if (String(r[2]) !== thang) return;
    var lop = String(r[1]), o = ra[lop] = ra[lop] || { btvn: {}, vo: {}, coMat: {}, dd: {}, ddRieng: {}, kt: false }, ct;
    try { ct = JSON.parse(r[5] || '{}'); } catch (e) { return; }
    (ct.btvn || []).forEach(function (b) { if (String(b.ptRaw || '').trim() || String(b.nx || '').trim()) o.btvn[b.n] = true; });
    (ct.vo || []).forEach(function (d) { if (String(d.v || '').trim()) o.vo[d.n] = (o.vo[d.n] || 0) + 1; });
    (ct.dd || []).forEach(function (d) { var x = nvChuanNgay_(d.ngay); if (x && !o.ddRieng[d.n]) o.ddRieng[d.n] = x; if (/^xm?$/i.test(String(d.v || '').trim())) o.coMat[d.n] = (o.coMat[d.n] || 0) + 1; });
    (ct.dd || []).concat(ct.vo || []).forEach(function (d) { var x = nvChuanNgay_(d.ngay); if (x && !o.dd[d.n]) o.dd[d.n] = x; });
    ['kt15', 'kt50'].forEach(function (k) { (ct[k] || []).forEach(function (x) { if (typeof x.d === 'number' || typeof x.lai === 'number') o.kt = true; }); });
  });
  return ra;
}

function nvLichGv_(a) {
  var cfg = docCauHinh_(), id = layIdFile_(String(cfg.PHAN_CONG_GV || ''));
  if (!id) return { cfg: cfg, lich: [] };
  var ss = SpreadsheetApp.openById(id), sh = ss.getSheetByName('DanhSachLop') || ss.getSheets()[0];
  var dsLop = docBang_(TAB.LOP).filter(function (r) { return r[0]; }).map(function (r) { return chuanChu_(r[0]); });
  var lich = nvDocLich_(sh.getDataRange().getDisplayValues(), dsLop).filter(function (l) {
    return a.lop.some(function (x) { return ddLopBang_(x, l.lop); });
  });
  if (a.tatCa) {   /* tài khoản tất cả lớp: chỉ nhắc lớp mình đứng lớp (nếu bảng có tên) */
    var cua = lich.filter(function (l) { return boDau_(l.gv) === boDau_(a.ten); });
    if (cua.length) lich = cua;
  }
  return { cfg: cfg, lich: lich };
}

/** Gán mỗi lần nhập chat Zoom cho 1 buổi: lần nhập (theo thời gian) nhận buổi gần nhất ĐÃ diễn ra trước đó (trong 14 ngày) mà chưa có chat.
    Nhập bù 2 buổi cùng ngày → buổi mới nhất trước, rồi buổi trước nữa. Hàm thuần.
    buoi: [{lop, ngay}]; nhap: [{lop, ngay}] (ZoomDaNhap); diem: dòng điểm zoom {lop, thoiGian} (dùng khi lớp chưa có ZoomDaNhap).
    → { 'lop|ngay': true } */
function nvGanZoom_(buoi, nhap, diem) {
  var out = {}, theoLop = {};
  buoi.forEach(function (b) { (theoLop[b.lop] = theoLop[b.lop] || []).push(b.ngay); });
  Object.keys(theoLop).forEach(function (lop) {
    var ds = theoLop[lop].filter(function (v, i, a) { return a.indexOf(v) === i; }).sort();
    var cuaLop = nhap.filter(function (z) { return ddLopBang_(z.lop, lop); });
    /* lần nhập đã ghi rõ ngày buổi (v1.x): gán đúng buổi đó */
    cuaLop.forEach(function (z) { if (z.ngayBuoi) out[lop + '|' + z.ngayBuoi] = true; });
    var su = cuaLop.filter(function (z) { return !z.ngayBuoi; }).map(function (z) { return z.ngay; });
    if (cuaLop.length) { ganTham(su); return; }
    ganTham((diem || []).filter(function (z) { return ddLopBang_(z.lop, lop); }).map(function (z) { return String(z.thoiGian).slice(0, 10); })
      .filter(function (v, i, a) { return a.indexOf(v) === i; }));
    function ganTham(su) {
      su.sort().forEach(function (ng) {
        for (var i = ds.length - 1; i >= 0; i--) {
          var k = lop + '|' + ds[i];
          if (ds[i] <= ng && ng < nvNgayCong_(ds[i], 14) && !out[k]) { out[k] = true; break; }
        }
      });
    }
  });
  return out;
}

/** Lớp không lấy vở ghi / BTVN (CauHinh LOP_BO_BTVN_VO, khớp đuôi tên lớp). Hàm thuần. */
function nvBoVo_(lop, cfg) {
  var gon = function (s) { return boDau_(s).replace(/\s+/g, ''); }, k = gon(lop);
  return String(cfg.LOP_BO_BTVN_VO || '').split(',').map(gon).filter(String).some(function (d) { return k.slice(-d.length) === d; });
}

function gvNhacViec(token) { return nvNhacCuaGv_(gvAuth_(token)); }

/** Nhắc việc của 1 giáo viên a = {ten, lop, tatCa} (dùng cho tab Lớp và thông báo tối). */
function nvNhacCuaGv_(a) {
  var L = nvLichGv_(a), homNay = homNay_(), gio = Utilities.formatDate(new Date(), 'Asia/Ho_Chi_Minh', 'HH:mm');
  var thang = homNay.slice(0, 7), dl = nvDuLieuThang_(thang), dlTruoc = null;
  var daTat = {};
  if (SpreadsheetApp.getActive().getSheetByName('NhacViec')) ddDoc_('NhacViec').forEach(function (r) { if (r[0]) daTat[String(r[0])] = true; });
  var zoom = ddDongDiem_().filter(function (d) { return d.nguon === 'zoom'; });
  var nhapZoom = SpreadsheetApp.getActive().getSheetByName('ZoomDaNhap') ? ddDoc_('ZoomDaNhap').filter(function (r) { return r[0] && r[1]; }).map(function (r) { return { lop: String(r[1]), ngay: String(r[2]).slice(0, 10), ngayBuoi: /^\d{4}-\d{2}-\d{2}$/.test(String(r[4] || '')) ? String(r[4]) : '' }; }) : [];
  var buoiAll = nvBuoiDaQua_(L.lich, homNay, gio, L.cfg);
  var coZoom = nvGanZoom_(buoiAll, nhapZoom, zoom);
  var viec = [], vo = [];
  var tu = thang + '-01', tuCh = String(L.cfg.NHAC_TU_NGAY || '').trim();   /* chỉ nhắc các buổi trong tháng này (và từ ngày cấu hình, nếu có) */
  if (/^\d{4}-\d{2}-\d{2}$/.test(tuCh) && tuCh > tu) tu = tuCh;
  buoiAll.filter(function (b) { return b.ngay >= tu; }).forEach(function (b) {
    var th = b.ngay.slice(0, 7), d = th === thang ? dl : (dlTruoc = dlTruoc || nvDuLieuThang_(th));
    var o = d[b.lop] || { btvn: {}, vo: {}, dd: {}, ddRieng: {}, kt: false }, n = nvSoBuoi_(b, L.lich, o.dd);
    var them = function (loai) {
      var khoa = b.lop + '|' + loai + '|' + b.ngay;
      if (!daTat[khoa]) viec.push({ khoa: khoa, lop: b.lop, loai: loai, ngay: b.ngay, thu: b.thu, ca: b.ca, buoi: n });
    };
    if (/onl/i.test(b.lop)) {
      if (!coZoom[b.lop + '|' + b.ngay]) them('zoom');
    }
    if (!o.btvn[n]) them('btvn');
  });
  /* vở ghi là EXP của học sinh nên phải bù đủ: nhắc mọi buổi từ đầu tháng TRƯỚC tới nay (không chỉ 14 ngày), kể cả buổi mới điền chưa tới nửa số em có mặt */
  var tuVo = nvNgayCong_(thang + '-01', -1).slice(0, 7), mocVo = thangTuCauHinh_(L.cfg.DONG_BO_TU_THANG);
  tuVo = (mocVo && mocVo > tuVo ? mocVo : tuVo) + '-01';
  if (/^\d{4}-\d{2}-\d{2}$/.test(tuCh) && tuCh > tuVo) tuVo = tuCh;
  nvBuoiDaQua_(L.lich, homNay, gio, L.cfg, 62).forEach(function (b) {
    var kVo = b.lop + '|vo|' + b.ngay;
    if (b.ngay < tuVo || daTat[kVo] || nvBoVo_(b.lop, L.cfg)) return;
    var d = b.ngay.slice(0, 7) === thang ? dl : (dlTruoc = dlTruoc || nvDuLieuThang_(b.ngay.slice(0, 7)));
    var o = d[b.lop] || { vo: {}, coMat: {}, ddRieng: {} }, n = nvSoBuoi_(b, L.lich, o.ddRieng), co = o.vo[n] || 0, mat = o.coMat[n] || 0;
    if (co && co * 2 >= mat) return;
    vo.push({ khoa: kVo, lop: b.lop, loai: 'vo', ngay: b.ngay, thu: b.thu, ca: b.ca, buoi: n, co: co, mat: mat });
  });
  if (vo.length) {   /* link Sheet học tập của lớp cho nút "Mở Sheet vở ghi" */
    var sheetLop = docBang_(TAB.LOP).filter(function (r) { return r[0] && r[1]; });
    vo.forEach(function (v) {
      var s = sheetLop.filter(function (r) { return ddLopBang_(r[0], v.lop); })[0], id = s ? layIdFile_(s[1]) : '';
      v.sheet = id ? 'https://docs.google.com/spreadsheets/d/' + id + '/edit' : '';
    });
  }
  viec.sort(function (x, y) { return x.ngay < y.ngay ? 1 : x.ngay > y.ngay ? -1 : 0; });
  var lopCo = {};
  L.lich.forEach(function (l) { lopCo[l.lop] = true; });
  var kt = Object.keys(lopCo).filter(function (lop) { return !(dl[lop] && dl[lop].kt); });
  return { kt: kt, viec: viec, vo: vo, thang: thang, coLich: L.lich.length > 0, linkSo: String(L.cfg.LINK_SO_THEO_DOI || 'https://jobs.vatlysieunham.edu.vn/#so-web') };
}

function gvNhacBo(token, khoa, ghiChu) {
  var a = gvAuth_(token);
  khoa = String(khoa || '');
  var p = khoa.split('|');
  if (p.length !== 3 || !/^\d{4}-\d{2}-\d{2}$/.test(p[2]) || ['zoom', 'btvn', 'vo'].indexOf(p[1]) < 0) throw new Error('Lời nhắc không hợp lệ.');
  ddLopCuaGv_(a, p[0]);
  ddDamBaoTab_(['NhacViec']);
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    if (ddDoc_('NhacViec').some(function (r) { return String(r[0]) === khoa; })) return { ok: true };
    var sh = SpreadsheetApp.getActive().getSheetByName('NhacViec');
    sh.appendRow([khoa, p[0], p[1], p[2], String(ghiChu || '').slice(0, 200), a.ten, gioNay_()]);
    return { ok: true };
  } finally { lock.releaseLock(); }
}

/** Các buổi đã học của 1 lớp trong soNgay ngày gần nhất (mới nhất trước), kèm đã có chat Zoom chưa. Dùng cho ô "Chat của buổi". */
function nvBuoiCuaLop_(a, lop, soNgay) {
  var L;
  try { L = nvLichGv_(a); } catch (e) { return []; }
  var lich = L.lich.filter(function (l) { return ddLopBang_(l.lop, lop); });
  if (!lich.length) return [];
  var homNay = homNay_(), gio = Utilities.formatDate(new Date(), 'Asia/Ho_Chi_Minh', 'HH:mm');
  var buoi = nvBuoiDaQua_(lich, homNay, gio, L.cfg, soNgay || 35);
  var nhap = SpreadsheetApp.getActive().getSheetByName('ZoomDaNhap') ? ddDoc_('ZoomDaNhap').filter(function (r) { return r[0] && ddLopBang_(r[1], lop); }).map(function (r) { return { lop: String(r[1]), ngay: String(r[2]).slice(0, 10), ngayBuoi: /^\d{4}-\d{2}-\d{2}$/.test(String(r[4] || '')) ? String(r[4]) : '' }; }) : [];
  var co = nvGanZoom_(buoi, nhap, ddDongDiem_().filter(function (d) { return d.nguon === 'zoom' && ddLopBang_(d.lop, lop); }));
  return buoi.map(function (b) { return { ngay: b.ngay, thu: b.thu, buoi: nvSoBuoi_(b, lich, {}), coZoom: !!co[b.lop + '|' + b.ngay] }; });
}

/** Chọn sẵn buổi cho file chat: ngày lời nhắc → ngày lưu file (buổi gần nhất ≤ ngày đó, cách ≤ 6 ngày) → buổi gần nhất chưa có chat → buổi gần nhất. Hàm thuần.
    buoi: mới nhất trước. → { ngay, theo } */
function nvChonBuoiZoom_(buoi, ngayNhac, ngayFile) {
  var hop = function (s) { return /^\d{4}-\d{2}-\d{2}$/.test(String(s || '')); };
  if (hop(ngayNhac) && buoi.some(function (b) { return b.ngay === ngayNhac; })) return { ngay: ngayNhac, theo: 'nhac' };
  if (hop(ngayFile)) {
    var f = buoi.filter(function (b) { return b.ngay <= ngayFile && ngayFile < nvNgayCong_(b.ngay, 7); })[0];
    if (f) return { ngay: f.ngay, theo: 'file' };
  }
  var chua = buoi.filter(function (b) { return !b.coZoom; })[0];
  if (chua) return { ngay: chua.ngay, theo: 'chua' };
  return buoi.length ? { ngay: buoi[0].ngay, theo: 'moi' } : { ngay: hop(ngayFile) ? ngayFile : '', theo: hop(ngayFile) ? 'file' : '' };
}
