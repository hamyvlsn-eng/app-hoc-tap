/* ===== Tổng quan giáo viên + Hồ sơ học sinh (chỉ đọc) =====
   gvTongQuan(token)  → tất cả lớp của thầy cô: thẻ từng lớp, danh sách cần chú ý, tuần này, việc cần làm.
   gvHoSoHs(token, ma) → hồ sơ 1 em: học tập tháng này (Sheet + nộp ảnh), luyện đề, thách đấu, Tà tu, cảnh báo. */

var TQ_NGAY_BO_LUYEN = 3;   /* quá số ngày này chưa luyện → cần chú ý */
var TQ_ROI_NHIEU = 3;       /* rời bài từ số lần này trong 7 ngày → cần chú ý */

function tqCong_(ngay, n) { var t = new Date(ngay + 'T00:00:00Z'); t.setUTCDate(t.getUTCDate() + n); return t.toISOString().slice(0, 10); }
function tqCach_(a, b) { return Math.round((new Date(b + 'T00:00:00Z') - new Date(a + 'T00:00:00Z')) / 86400000); }

/** Lần cuối vào app của mọi em: VAO_ (ngày mở app), DLX_ (giờ xem điểm), DN_ (lần đăng nhập đầu). */
function tqVaoCuoi_() {
  var o = {};
  try {
    var p = PropertiesService.getScriptProperties().getProperties() || {};
    Object.keys(p).forEach(function (k) {
      var m = /^(VAO|DLX|DN)_(.+)$/.exec(k); if (!m) return;
      var v = String(p[k] || '').slice(0, 10); if (!/^\d{4}-\d\d-\d\d$/.test(v)) return;
      if (!o[m[2]] || v > o[m[2]]) o[m[2]] = v;
    });
  } catch (e) { }
  return o;
}

/** Lượt luyện theo em: { ma: [{luc, ngay, de, soCau, soDung, exp, roi}] } (mới trước). */
function tqLuot_() {
  var o = {};
  docBang_(TAB.LUOT).forEach(function (r) {
    var ma = String(r[1] || ''); if (!ma) return;
    var luc = String(r[2] || '');
    (o[ma] = o[ma] || []).push({ ma: String(r[0] || ''), luc: luc, ngay: luc.slice(0, 10), de: String(r[3] || ''), soCau: Number(r[4]) || 0,
      soDung: Number(r[5]) || 0, giay: Number(r[6]) || 0, exp: Number(r[7]) || 0, roi: Number(r[9]) || 0 });
  });
  Object.keys(o).forEach(function (k) { o[k].sort(function (a, b) { return a.luc < b.luc ? 1 : -1; }); });
  return o;
}

/** Cảnh báo tháng này từ tab TongQuan (vắng, BTVN, vở thiếu…): { ma|lop: 'chuỗi' }. */
function tqCanhBao_() {
  var o = {}, thang = homNay_().slice(0, 7);
  try {
    docBang_(TAB.TQ).forEach(function (r) {
      if (String(r[3] || '') !== thang || !r[1]) return;
      var cb = String(r[15] || '').trim(); if (!cb) return;
      o[String(r[1]) + '|' + boDau_(String(r[0]))] = cb;
    });
  } catch (e) { }
  return o;
}

function tqLopCuaGv_(a) {
  return a.lop.filter(function (l) { return l && l !== '*'; });
}

function tqHsTrongLop_(lops) {
  return hsConHoc_().filter(function (h) {
    return !/^TN\d/.test(h.ma) && lops.some(function (l) { return hsCoLop_(h, l); });
  });
}

function gvTongQuan(token) {
  var a = gvAuth_(token), lops = tqLopCuaGv_(a), hn = homNay_(), dt = dauTuan_(hn), tuanTruoc7 = tqCong_(hn, -6);
  var hs = tqHsTrongLop_(lops), vao = tqVaoCuoi_(), luot = tqLuot_(), cb = tqCanhBao_(), exp = {};
  docBang_(TAB.EXP).forEach(function (r) { if (r[0]) exp[String(r[0])] = r; });
  var lopThe = {}, chuY = [], top = [];
  lops.forEach(function (l) { lopThe[l] = { lop: l, siSo: 0, daVao: 0, luyenTuan: 0, expTong: 0, chuY: 0, voCho: 0 }; });
  hs.forEach(function (h) {
    var e = exp[h.ma] || [], ls = luot[h.ma] || [], tuan = ls.filter(function (x) { return x.ngay >= dt; });
    var roi7 = ls.filter(function (x) { return x.ngay >= tuanTruoc7; }).reduce(function (s, x) { return s + x.roi; }, 0);
    var expTuan = tuan.reduce(function (s, x) { return s + x.exp; }, 0);
    var cuoi = String(e[9] || (ls[0] && ls[0].ngay) || '').slice(0, 10), daVao = !!vao[h.ma] || ls.length > 0;
    var lyDo = [];
    var lopEm = lops.filter(function (l) { return hsCoLop_(h, l); });
    if (daVao) {
      if (!cuoi) lyDo.push('Chưa luyện đề lần nào');
      else if (tqCach_(cuoi, hn) > TQ_NGAY_BO_LUYEN) lyDo.push(tqCach_(cuoi, hn) + ' ngày chưa luyện đề');
    }
    if (roi7 >= TQ_ROI_NHIEU) lyDo.push('Rời bài ' + roi7 + ' lần trong 7 ngày');
    lopEm.forEach(function (l) { var c = cb[h.ma + '|' + boDau_(l)]; if (c) c.split(/\s*[;|]\s*/).forEach(function (x) { if (x && !/luyện đề/i.test(x)) lyDo.push(x + (lopEm.length > 1 ? ' (' + l + ')' : '')); }); });
    lopEm.forEach(function (l) {
      var t = lopThe[l]; t.siSo++; if (daVao) t.daVao++; if (tuan.length) t.luyenTuan++; t.expTong += Number(e[5]) || 0; if (lyDo.length) t.chuY++;
    });
    if (lyDo.length) chuY.push({ ma: h.ma, hoTen: h.hoTen, lop: lopEm.join(', '), ly: lyDo, vaoCuoi: vao[h.ma] || '' });
    if (expTuan > 0) top.push({ ma: h.ma, hoTen: h.hoTen, lop: lopEm[0] || h.lop, exp: expTuan, luot: tuan.length });
  });
  /* chưa vào app: chỉ đếm theo lớp, không đưa vào danh sách cần chú ý */
  chuY.sort(function (x, y) { return y.ly.length - x.ly.length || x.hoTen.localeCompare(y.hoTen, 'vi'); });
  top.sort(function (x, y) { return y.exp - x.exp; });
  var maCua = {}; hs.forEach(function (h) { maCua[h.ma] = 1; });
  /* tuần này */
  var luotTuan = 0; hs.forEach(function (h) { (luot[h.ma] || []).forEach(function (x) { if (x.ngay >= dt) luotTuan++; }); });
  var tdTuan = 0;
  try { docBang_('ThachDau').forEach(function (r) { if (String(r[5] || '').slice(0, 10) >= dt && (maCua[String(r[1])] || maCua[String(r[2])])) tdTuan++; }); } catch (e) { }
  /* việc cần làm */
  var knCho = 0, voCho = 0;
  try { docBang_('KhieuNai').forEach(function (r) { if (String(r[7] || '') !== 'xong' && lops.some(function (l) { return lopBang_(String(r[3] || ''), l); })) knCho++; }); } catch (e) { }
  try { docBang_('NopVo').forEach(function (r) { if (String(r[6] || '') === 'cho' && lops.some(function (l) { return lopBang_(String(r[2] || ''), l); })) { voCho++; var t = lopThe[lops.filter(function (l) { return lopBang_(String(r[2] || ''), l); })[0]]; if (t) t.voCho++; } }); } catch (e) { }
  var the = lops.map(function (l) { var t = lopThe[l]; t.expTB = t.siSo ? Math.round(t.expTong / t.siSo) : 0; delete t.expTong; return t; });
  return { ten: a.ten, homNay: hn, dauTuan: dt, lop: the, chuY: chuY.slice(0, 80), soChuY: chuY.length, top: top.slice(0, 5),
    tuan: { luot: luotTuan, thachDau: tdTuan, hsLuyen: top.length, siSo: hs.length },
    viec: { khieuNai: knCho, voCho: voCho } };
}

function gvHoSoHs(token, ma) {
  var a = gvAuth_(token), lops = tqLopCuaGv_(a);
  ma = String(ma || '');
  var h = hsConHoc_().filter(function (x) { return x.ma === ma; })[0];
  if (!h) throw new Error('Không thấy học sinh này.');
  if (!a.tatCa && !lops.some(function (l) { return hsCoLop_(h, l); })) throw new Error('Em này không thuộc lớp thầy/cô phụ trách.');
  var e = [], hn = homNay_(), thang = hn.slice(0, 7);
  docBang_(TAB.EXP).forEach(function (r) { if (String(r[0]) === ma) e = r; });
  var ls = tqLuot_()[ma] || [];
  /* học tập tháng này (từ Sheet lớp) */
  var hoc = [];
  docBang_(TAB.HOCTAP).forEach(function (r) {
    if (String(r[0]) !== ma || String(r[2]) !== thang) return;
    var tt = {}, ct = {};
    try { tt = JSON.parse(r[4] || '{}'); } catch (x) { }
    try { ct = JSON.parse(r[5] || '{}'); } catch (x) { }
    hoc.push({ lop: String(r[1]), tt: { soBuoi: tt.soBuoi, coMat: tt.coMat, muon: tt.muon, vang: tt.vang, coPhep: tt.coPhep, btvnTB: tt.btvnTB, vo: tt.vo, kt15TB: tt.kt15TB, kt50TB: tt.kt50TB, tdTongKet: tt.tdTongKet, exp: tt.exp },
      dd: ct.dd || [], vo: ct.vo || [], btvn: (ct.btvn || []).map(function (b) { return { n: b.n, pt: b.pt, nx: b.nx || '' }; }),
      kt15: (ct.kt15 || []).map(function (k) { return { n: k.n, d: k.d, nx: k.nx || '' }; }), kt50: (ct.kt50 || []).map(function (k) { return { n: k.n, d: k.d, nx: k.nx || '' }; }) });
  });
  /* nộp vở / BTVN bằng ảnh */
  var nop = [];
  try { docBang_('NopVo').forEach(function (r) { if (String(r[1]) === ma) nop.push({ lop: String(r[2]), ngay: String(r[3]), loai: String(r[4]), tt: String(r[6]), tiLe: r[7], luc: String(r[9] || '') }); }); } catch (x) { }
  nop.sort(function (x, y) { return x.ngay < y.ngay ? 1 : -1; });
  /* thách đấu */
  var ten = {}; hsConHoc_().forEach(function (x) { ten[x.ma] = x.hoTen; });
  var td = [];
  try {
    docBang_('ThachDau').forEach(function (r) {
      var tu = String(r[1]), den = String(r[2]); if (tu !== ma && den !== ma) return;
      var laTu = tu === ma, kq = String(r[13] || ''), tt = String(r[6] || '');
      td.push({ luc: String(r[5] || ''), ban: ten[laTu ? den : tu] || (laTu ? den : tu), laTu: laTu, tt: tt,
        kq: tt !== 'xong' ? '' : kq === 'hoa' ? 'hoa' : (kq === 'tu') === laTu ? 'thang' : 'thua',
        toi: Number(laTu ? r[8] : r[11]) || 0, ban2: Number(laTu ? r[11] : r[8]) || 0 });
    });
  } catch (x) { }
  td.sort(function (x, y) { return x.luc < y.luc ? 1 : -1; });
  var tdTong = { thang: 0, thua: 0, hoa: 0 }; td.forEach(function (x) { if (tdTong[x.kq] != null) tdTong[x.kq]++; });
  /* Tà tu */
  var taTu = null;
  try {
    var co = docBang_('TaTu').some(function (r) { return String(r[0]) === ma; });
    if (co) {
      var t = ttTrangThai_(timHs_(ma));
      if (t && t.bat) taTu = { dang: !!t.dang, soLan: t.soLan, cap: t.dang ? t.dang.cap : 0, ngay: t.dang ? t.dang.tru : 0,
        tuan: t.dang ? { dem: t.dang.tuan.dem, canMon: t.dang.tuan.canMon, da: t.dang.tuan.da, can: t.dang.tuan.can, monCo: t.dang.tuan.monCo } : null,
        kiep: t.dang ? t.dang.kiep : null, cuoi: t.cuoi ? { ngay: t.cuoi.E, ly: t.cuoi.ly } : null };
    }
  } catch (x) { }
  var cb = tqCanhBao_(), canhBao = [];
  (h.lops || [h.lop]).forEach(function (l) { var c = cb[ma + '|' + boDau_(l)]; if (c) canhBao.push((h.lops && h.lops.length > 1 ? l + ': ' : '') + c); });
  var roi7 = ls.filter(function (x) { return x.ngay >= tqCong_(hn, -6); }).reduce(function (s, x) { return s + x.roi; }, 0);
  return { ma: ma, hoTen: h.hoTen, lops: h.lops || [h.lop], vaoCuoi: tqVaoCuoi_()[ma] || '',
    exp: { tong: Number(e[5]) || 0, cap: Number(e[6]) || 0, thang: Number(e[7]) || 0, chuoi: Number(e[8]) || 0, luyenCuoi: String(e[9] || ''), hocTap: Number(e[3]) || 0, luyen: Number(e[4]) || 0, diemLop: Number(e[11]) || 0, taTu: Number(e[13]) || 0 },
    hoc: hoc, nop: nop.slice(0, 12),
    luyen: { tong: ls.length, tuan: ls.filter(function (x) { return x.ngay >= dauTuan_(hn); }).length, roi7: roi7,
      ds: ls.slice(0, 15).map(function (x) { return { luc: x.luc, de: x.de, soCau: x.soCau, soDung: x.soDung, exp: x.exp, roi: x.roi, giay: x.giay }; }) },
    thachDau: { tong: tdTong, ds: td.slice(0, 10) }, taTu: taTu, canhBao: canhBao };
}

/** gvCauCuaHs(token, ma) → tiến độ từng bài và từng câu em đã làm (luyện đề + đề cô giao).
 *  Mỗi câu lấy kết quả lần làm MỚI NHẤT; đúng = trọn điểm. Tổng = câu trong phần em được luyện + câu em đã làm. */
function gvCauCuaHs(token, ma) {
  var a = gvAuth_(token), lops = tqLopCuaGv_(a);
  ma = String(ma || '');
  var h = hsConHoc_().filter(function (x) { return x.ma === ma; })[0];
  if (!h) throw new Error('Không thấy học sinh này.');
  if (!a.tatCa && !lops.some(function (l) { return hsCoLop_(h, l); })) throw new Error('Em này không thuộc lớp thầy/cô phụ trách.');
  var lam = {};
  docBang_(TAB.LUOT).filter(function (r) { return String(r[1]) === ma; })
    .sort(function (x, y) { return String(x[2]) < String(y[2]) ? -1 : 1; })
    .forEach(function (r) {
      var ct; try { ct = JSON.parse(r[8] || '[]'); } catch (e) { return; }
      if (!(ct instanceof Array)) return;
      ct.forEach(function (x) {
        if (!(x instanceof Array) || !x[0]) return;
        var m = String(x[0]), o = lam[m] || (lam[m] = { lan: 0, saiLan: 0 }), d = Number(x[2]) || 0;
        o.lan++; if (d < 1) o.saiLan++;
        o.traLoi = String(x[1] == null ? '' : x[1]); o.diem = d; o.luc = String(r[2]);
      });
    });
  var trong = {}, bank = typeof nganHangHs_ === 'function' ? nganHangHs_(timHs_(ma) || h) : nganHang_();
  bank.forEach(function (c) { if (String(c.Bat).toUpperCase() !== 'FALSE') trong[String(c.MaCau)] = 1; });
  var chu = function (c, v) {
    v = String(v == null ? '' : v);
    if (!v) return '(bỏ trống)';
    if (c.Loai === 'TN') {
      var lc = []; try { lc = JSON.parse(c.LuaChon || '[]'); } catch (e) { }
      var i = 'ABCD'.indexOf(v.toUpperCase());
      return i >= 0 && lc[i] != null ? v.toUpperCase() + '. ' + lc[i] : v;
    }
    if (v.charAt(0) === '[') { try { return JSON.parse(v).join(' · '); } catch (e) { } }
    return v;
  };
  var bai = {}, cau = [];
  nganHang_().forEach(function (c) {
    var m = String(c.MaCau), o = lam[m];
    if (!trong[m] && !o) return;
    var khoa = [c.Lop, c.Mon, c.Chuong, c.Bai].join('|');
    var b = bai[khoa] || (bai[khoa] = { lop: String(c.Lop || ''), mon: String(c.Mon || ''), chuong: String(c.Chuong || ''), bai: String(c.Bai || ''), tong: 0, da: 0, dung: 0, sai: 0 });
    b.tong++;
    if (!o) return;
    var ok = o.diem >= 1;
    b.da++; if (ok) b.dung++; else b.sai++;
    cau.push({ maCau: m, mon: b.mon, chuong: b.chuong, bai: b.bai, de: String(c.De || ''), anh: String(c.Anh || ''), dung: ok, diem: o.diem,
      traLoi: chu(c, o.traLoi), dapAn: chu(c, c.DapAn), lan: o.lan, saiLan: o.saiLan, luc: o.luc });
  });
  var so = function (s) { var m = /\d+/.exec(s); return m ? Number(m[0]) : 999; };
  var ds = Object.keys(bai).map(function (k) { return bai[k]; });
  ds.sort(function (x, y) { return x.mon.localeCompare(y.mon, 'vi') || so(x.bai) - so(y.bai) || x.chuong.localeCompare(y.chuong, 'vi'); });
  cau.sort(function (x, y) { return x.mon.localeCompare(y.mon, 'vi') || so(x.bai) - so(y.bai) || (x.luc < y.luc ? 1 : -1); });
  var tong = { tong: 0, da: 0, dung: 0, sai: 0 };
  ds.forEach(function (b) { tong.tong += b.tong; tong.da += b.da; tong.dung += b.dung; tong.sai += b.sai; });
  var giao = typeof kdDeGiaoChiTiet_ === 'function' ? kdDeGiaoChiTiet_(h, docBang_(TAB.LUOT).filter(function (r) { return String(r[1]) === ma; })) : [];
  return { ma: ma, tong: tong, bai: ds, cau: cau, deGiao: giao };
}
