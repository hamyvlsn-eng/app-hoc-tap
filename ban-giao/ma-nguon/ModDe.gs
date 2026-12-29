/**
 * App Học Tập – Mô-đun Đề (v0.7.0): kiểu câu mới + kho đề do giáo viên dán chữ.
 * Kiểu câu mới (cột Loai của NganHangCau): DS1, GHEP, DIEN, SAPXEP.
 * Dán cùng project với Code.gs, Api.gs, ModDiem.gs (gvAuth_).
 *
 * Cách trộn (an toàn): khi gửi câu GHEP / SAPXEP cho học sinh, máy chủ trộn vế phải / các bước
 * theo hoán vị sinh từ (bí mật máy chủ + MaCau + khoá trộn k). Chỉ gửi k (chuỗi ngẫu nhiên), không gửi hoán vị.
 * Học sinh nộp "k:nội dung" (chỉ số theo thứ tự đang thấy). Lúc chấm máy chủ tự dựng lại hoán vị từ k,
 * nên không phải ghi gì vào cache đề, và học sinh không suy ra được đáp án từ dữ liệu gửi về.
 */

var KIEU_MOI_DE_ = ['DS1', 'GHEP', 'DIEN', 'SAPXEP'];
var DE_TOI_DA_CAU_ = 200;
var DE_TOI_DA_CHU_ = 60000;

/* ================= Hàm thuần ================= */

function deChuanChu_(s) {
  return String(s == null ? '' : s).normalize('NFC').replace(/ /g, ' ').replace(/\s+/g, ' ').trim();
}

function deChuanDS_(s) {
  var t = deChuanChu_(s).toUpperCase().replace(/[.。]+$/, '');
  if (t === 'Đ' || t === 'D' || t === 'ĐÚNG' || t === 'DÚNG' || t === 'DUNG') return 'Đ';
  if (t === 'S' || t === 'SAI') return 'S';
  return '';
}

/** Hoán vị n phần tử theo hạt giống chuỗi (xác định). p[j] = chỉ số gốc của phần tử hiện ở vị trí j. */
function deHoanVi_(n, hat, khongDongNhat) {
  var h = deBam_(hat), s = parseInt(h.slice(0, 8), 16) >>> 0;
  function rnd() { s = (s + 0x6D2B79F5) >>> 0; var t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
  var p = [], i;
  for (i = 0; i < n; i++) p.push(i);
  for (i = n - 1; i > 0; i--) { var j = Math.floor(rnd() * (i + 1)), t2 = p[i]; p[i] = p[j]; p[j] = t2; }
  if (khongDongNhat && n > 1) {
    var dn = true;
    for (i = 0; i < n; i++) if (p[i] !== i) dn = false;
    if (dn) p.push(p.shift());
  }
  return p;
}

function deBam_(s) {
  if (typeof bam_ === 'function') return bam_(s);
  var h = 0, i;
  for (i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return ('00000000' + h.toString(16)).slice(-8) + '00000000';
}

function deBiMat_() { return typeof biMat_ === 'function' ? biMat_() : 'dev'; }

function deHatGiong_(maCau, k) { return deBiMat_() + '|' + maCau + '|' + k; }

function deKhoaMoi_() {
  var s = '';
  while (s.length < 10) s += Math.floor(Math.random() * 36).toString(36);
  return s;
}

/** Tách "k:nội dung". Sai dạng thì k = ''. */
function deTachTraLoi_(tl) {
  var m = /^([0-9a-z]{6,20}):(.*)$/.exec(String(tl == null ? '' : tl).trim());
  return m ? { k: m[1], nd: m[2] } : { k: '', nd: '' };
}

function deLuaChon_(cau) {
  try { return JSON.parse(cau.LuaChon || 'null'); } catch (e) { return null; }
}

/* ================= Chấm từng kiểu (0..1) ================= */

var CHAM_KIEU_ = {
  DS1: function (cau, tl) {
    var a = deChuanDS_(cau.DapAn), b = deChuanDS_(tl);
    return a && a === b ? 1 : 0;
  },
  DIEN: function (cau, tl) {
    var da = String(cau.DapAn == null ? '' : cau.DapAn).split('|'), t = String(tl == null ? '' : tl).split('|'), n = 0, i;
    function chuan(x) { return deChuanChu_(x).toLowerCase(); }
    for (i = 0; i < da.length; i++) if (chuan(da[i]) !== '' && chuan(da[i]) === chuan(t[i])) n++;
    return da.length ? n / da.length : 0;
  },
  GHEP: function (cau, tl) {
    var lc = deLuaChon_(cau), x = deTachTraLoi_(tl);
    if (!lc || !lc.trai || !x.k) return 0;
    var n = lc.trai.length, p = deHoanVi_(lc.phai.length, deHatGiong_(cau.MaCau, x.k), false), da = {}, dem = 0;
    x.nd.split(',').forEach(function (c) {
      var m = /^(\d+)-(\d+)$/.exec(c.trim());
      if (!m) return;
      var a = Number(m[1]), b = Number(m[2]);
      if (a >= n || b >= p.length || da[a]) return;
      da[a] = 1;
      if (p[b] === a) dem++;
    });
    return n ? dem / n : 0;
  },
  SAPXEP: function (cau, tl) {
    var lc = deLuaChon_(cau), x = deTachTraLoi_(tl);
    if (!lc || !lc.length || !x.k) return 0;
    var n = lc.length, p = deHoanVi_(n, deHatGiong_(cau.MaCau, x.k), true), ds = x.nd.split(','), dem = 0, k;
    for (k = 0; k < n && k < ds.length; k++) {
      var d = Number(ds[k]);
      if (/^\d+$/.test(ds[k].trim()) && d < n && p[d] === k) dem++;
    }
    return dem / n;
  }
};

/* ================= Gửi câu cho học sinh (trộn) ================= */

/** layDe gọi: c = dòng ngân hàng, o = câu sắp gửi. Trả o đã chỉnh. */
function modDeGuiCau_(c, o) {
  if (KIEU_MOI_DE_.indexOf(c.Loai) < 0) return o;
  var lc = o.luaChon, k, p, i;
  if (c.Loai === 'GHEP' && lc && lc.phai) {
    k = deKhoaMoi_();
    p = deHoanVi_(lc.phai.length, deHatGiong_(c.MaCau, k), false);
    o.luaChon = { trai: lc.trai, phai: p.map(function (j) { return lc.phai[j]; }) };
    o.k = k;
  } else if (c.Loai === 'SAPXEP' && lc && lc.length) {
    k = deKhoaMoi_();
    p = deHoanVi_(lc.length, deHatGiong_(c.MaCau, k), true);
    o.luaChon = p.map(function (j) { return lc[j]; });
    o.k = k;
  } else if (c.Loai === 'DIEN' && lc && lc.tu) {
    var tu = lc.tu.slice();
    for (i = tu.length - 1; i > 0; i--) { var j2 = Math.floor(Math.random() * (i + 1)), t = tu[i]; tu[i] = tu[j2]; tu[j2] = t; }
    o.luaChon = { tu: tu };
  } else if (c.Loai === 'DS1') {
    o.luaChon = [];
  }
  return o;
}

/* ================= Đọc mẫu chữ ================= */

var DE_DAU_ = /^\s*\[\s*(TN|DS1|DS|TLN|GHEP|DIEN|SAPXEP)\s*\]\s*(.*)$/i;

function deChanDong_(s) {
  return deChuanChu_(String(s || '').replace(/^﻿/, ''));
}

/**
 * Đọc mẫu chữ → { cau: [{Loai, De, LuaChon, DapAn, LoiGiai, Anh, dong}], loi: [{dong, lyDo}] }.
 * LuaChon là chuỗi JSON (đúng dạng lưu NganHangCau); DapAn theo bảng trong HOP-DONG
 * Khác bảng hợp đồng: GHEP và SAPXEP lưu DapAn là JSON chữ (GHEP: vế phải theo thứ tự vế trái; SAPXEP: các bước đúng thứ tự)
 * để màn kết quả hiện được đáp án dù vế phải / các bước đã bị trộn. Máy chủ chấm theo LuaChon, không theo DapAn.
 * DIEN: các từ đúng nối bằng "|".
 */
/* choTrong: câu chưa đánh dấu đáp án vẫn được trả về (thieu: true) để người chấm bấm chọn. Lúc lưu vẫn bắt buộc đủ đáp án. */
function docMauDe_(chu, choTrong) {
  var loi = [], cau = [];
  chu = String(chu == null ? '' : chu).replace(/\r/g, '');
  if (chu.length > DE_TOI_DA_CHU_) return { cau: [], loi: [{ dong: 1, lyDo: 'Văn bản quá dài (tối đa ' + DE_TOI_DA_CHU_ + ' kí tự). Hãy chia nhỏ.' }] };
  var dong = chu.split('\n'), khoi = null, khois = [], i, chHien = '', baiHien = '';
  for (i = 0; i < dong.length; i++) {
    var t = deChanDong_(dong[i]), m = DE_DAU_.exec(dong[i].replace(/^﻿/, ''));
    /* dòng tiêu đề chia phần: "## Chương III. Tốc độ" / "### Bài 8. Tốc độ chuyển động" → gắn chương / bài cho các câu bên dưới */
    var td = !m && /^\s*(#{1,4}\s*|PHẦN\s*[^:]*:\s*)?(chương\s+[ivxlc\d]+\s*[.:\-–]|bài\s+\d+\s*[.:\-–])/i.test(dong[i]) && (/^\s*#/.test(dong[i]) || !khoi || !khoi.ds.length && !khoi.dau || /^\s*$/.test(dong[i - 1] || '')) ? deChanDong_(dong[i].replace(/^\s*#{1,4}\s*|^\s*PHẦN\s*[^:]*:\s*/i, '').replace(/\s*#+\s*$/, '')) : '';
    /* "## Mở đầu": dòng ## / ### luôn là tiêu đề chương / bài, kể cả khi không có chữ "Chương", "Bài" */
    var th = !m && !td && /^\s*(#{2,4})\s+(.+)$/.exec(dong[i]);
    if (th) td = deChanDong_(th[2].replace(/\s*#+\s*$/, ''));
    if (th && th[1] === '##' && !/^bài/i.test(td)) { chHien = td.slice(0, 150); baiHien = ''; khoi = null; continue; }
    if (td) {
      if (/^chương/i.test(td)) { chHien = td.slice(0, 150); baiHien = ''; } else baiHien = td.slice(0, 150);
      khoi = null; continue;
    }
    if (m) { khoi = { loai: m[1].toUpperCase(), dong: i + 1, dau: deChanDong_(m[2]), ds: [], ch: chHien, bai: baiHien }; khois.push(khoi); }
    else if (t) {
      if (!khoi) { loi.push({ dong: i + 1, lyDo: 'Dòng nằm ngoài câu: thiếu dòng mở đầu như [TN], [DS1], [GHEP]…' }); }
      else khoi.ds.push({ dong: i + 1, t: t });
    }
  }
  khois.forEach(function (k) {
    if (cau.length >= DE_TOI_DA_CAU_) { return; }
    k.choTrong = choTrong === true;
    var r = deDocKhoi_(k);
    if (!r.loi) { if (k.ch) r.cau.chuongRieng = k.ch; if (k.bai) r.cau.baiRieng = k.bai; }
    if (r.loi) loi.push(r.loi); else cau.push(r.cau);
  });
  if (khois.length > DE_TOI_DA_CAU_) loi.push({ dong: khois[DE_TOI_DA_CAU_].dong, lyDo: 'Mỗi lần đọc tối đa ' + DE_TOI_DA_CAU_ + ' câu, các câu sau bị bỏ.' });
  loi.sort(function (a, b) { return a.dong - b.dong; });
  return { cau: cau, loi: loi };
}

function deDocKhoi_(k) {
  var loiGiai = [], anh = [], noiDung = [], loi = null, i;
  function bao(dong, ly) { if (!loi) loi = { dong: dong, lyDo: ly }; }
  k.ds.forEach(function (d) {
    var m1 = /^(lời giải|loi giai|lời giải chi tiết)\s*[:：]\s*(.*)$/i.exec(d.t), m2 = /^(ảnh|anh|hình|hinh)\s*[:：]\s*(.*)$/i.exec(d.t);
    if (m1) loiGiai.push(m1[2]);
    else if (m2) {
      m2[2].split(/[;\s]+/).forEach(function (u) {
        if (!u) return;
        if (!/^https?:\/\/\S+$/i.test(u)) bao(d.dong, 'Link ảnh phải bắt đầu bằng http:// hoặc https://.');
        else anh.push(u);
      });
    } else noiDung.push(d);
  });
  var out = { Loai: k.loai, De: '', LuaChon: '[]', DapAn: '', LoiGiai: loiGiai.join(' '), Anh: anh.join(';'), dong: k.dong };
  var tl = k.loai;

  /* ghép đề + các dòng đầu (cho DS1, TLN, DIEN: đề có thể xuống dòng) */
  function gopDe(dsDong) { return deChuanChu_([k.dau].concat(dsDong.map(function (d) { return d.t; })).join(' ')); }
  function tachMuiTen(s) {
    var j = s.lastIndexOf('=>');
    return j < 0 ? null : { truoc: deChuanChu_(s.slice(0, j)), sau: deChuanChu_(s.slice(j + 2)) };
  }

  if (tl === 'TN') {
    var dapA = '', ops = [], de = [k.dau], ketThucDe = false;
    noiDung.forEach(function (d) {
      var mo = /^(\*?)\s*([A-D])\s*[.):]\s*(.*)$/i.exec(d.t), md = /^(đáp án|dap an|đ\/a)\s*[:：]\s*([A-D])\s*$/i.exec(d.t);
      if (md) { if (dapA) bao(d.dong, 'Có hơn một đáp án đúng.'); dapA = md[2].toUpperCase(); ketThucDe = true; }
      else if (mo) {
        ketThucDe = true;
        var ch = mo[2].toUpperCase();
        if (ch !== 'ABCD'[ops.length]) bao(d.dong, 'Các phương án phải theo thứ tự A, B, C, D (gặp ' + ch + ').');
        if (!mo[3].trim()) bao(d.dong, 'Phương án ' + ch + ' đang trống.');
        ops.push(deChuanChu_(mo[3]));
        if (mo[1]) { if (dapA) bao(d.dong, 'Có hơn một đáp án đúng (dấu *).'); dapA = ch; }
      } else if (!ketThucDe) de.push(d.t);
      else bao(d.dong, 'Dòng không hiểu sau các phương án: "' + d.t.slice(0, 40) + '".');
    });
    out.De = deChuanChu_(de.join(' '));
    if (!out.De) bao(k.dong, 'Thiếu nội dung câu hỏi.');
    if (ops.length !== 4) bao(k.dong, 'Câu TN cần đúng 4 phương án A, B, C, D (đang có ' + ops.length + ').');
    if (!dapA && k.choTrong) out.thieu = true;
    else if (!dapA) bao(k.dong, 'Chưa đánh dấu đáp án đúng: đặt * trước phương án đúng (ví dụ *B. N).');
    out.LuaChon = JSON.stringify(ops); out.DapAn = dapA;
  } else if (tl === 'DS1') {
    var x1 = tachMuiTen(gopDe(noiDung));
    if (!x1) bao(k.dong, 'Câu [DS1] cần "=> Đ" hoặc "=> S" ở cuối.');
    else {
      var d1 = deChuanDS_(x1.sau);
      if (!d1 && k.choTrong && x1.sau === '?') out.thieu = true;
      else if (!d1) bao(k.dong, 'Sau => phải là Đ hoặc S (đang là "' + x1.sau.slice(0, 20) + '").');
      if (!x1.truoc) bao(k.dong, 'Thiếu nội dung nhận định.');
      out.De = x1.truoc; out.DapAn = d1;
    }
  } else if (tl === 'DS') {
    var ys = [], dapDS = '', de2 = [k.dau], batDau = false;
    noiDung.forEach(function (d) {
      var my = /^([a-d])\s*[.)]\s*(.*)$/i.exec(d.t);
      if (my) {
        batDau = true;
        var ch2 = my[1].toLowerCase();
        if (ch2 !== 'abcd'[ys.length]) bao(d.dong, 'Các ý phải theo thứ tự a, b, c, d (gặp ' + ch2 + ').');
        var xy = tachMuiTen(my[2]);
        if (!xy) { bao(d.dong, 'Ý ' + ch2 + ' thiếu "=> Đ" hoặc "=> S".'); ys.push(deChuanChu_(my[2])); dapDS += '?'; }
        else {
          var dd = deChuanDS_(xy.sau);
          if (!dd && k.choTrong && xy.sau === '?') out.thieu = true;
          else if (!dd) bao(d.dong, 'Ý ' + ch2 + ': sau => phải là Đ hoặc S.');
          if (!xy.truoc) bao(d.dong, 'Ý ' + ch2 + ' đang trống.');
          ys.push(xy.truoc); dapDS += dd || '?';
        }
      } else if (!batDau) de2.push(d.t);
      else bao(d.dong, 'Dòng không hiểu sau các ý: "' + d.t.slice(0, 40) + '".');
    });
    out.De = deChuanChu_(de2.join(' '));
    if (!out.De) bao(k.dong, 'Thiếu nội dung câu hỏi.');
    if (ys.length !== 4) bao(k.dong, 'Câu [DS] cần đúng 4 ý a), b), c), d) (đang có ' + ys.length + ').');
    out.LuaChon = JSON.stringify(ys); out.DapAn = dapDS;
  } else if (tl === 'TLN') {
    var x3 = tachMuiTen(gopDe(noiDung));
    if (!x3) bao(k.dong, 'Câu [TLN] cần "=> đáp số" ở cuối.');
    else {
      if (!x3.truoc) bao(k.dong, 'Thiếu nội dung câu hỏi.');
      if (k.choTrong && x3.sau === '?') out.thieu = true;
      else if (typeof soTLN_ === 'function') String(x3.sau).split(/[|;]/).forEach(function (p) { if (soTLN_(p) === null) bao(k.dong, 'Mỗi đáp số phải là một số, nhiều đáp án đúng thì cách nhau dấu | (đang là "' + x3.sau.slice(0, 20) + '").'); });
      out.De = x3.truoc; out.DapAn = x3.sau.replace(/\s/g, '');
    }
  } else if (tl === 'GHEP') {
    var tr = [], ph = [];
    out.De = deChuanChu_(k.dau);
    if (!out.De) bao(k.dong, 'Thiếu nội dung câu hỏi (viết sau [GHEP]).');
    noiDung.forEach(function (d) {
      var s = d.t.replace(/^(\d+\s*[.)]|[-•*])\s*/, ''), j = s.indexOf(' = ');
      if (j < 0) j = s.indexOf('=');
      if (j <= 0 || j >= s.length - 1) { bao(d.dong, 'Dòng ghép phải có dạng "vế trái = vế phải".'); return; }
      var a = deChuanChu_(s.slice(0, j)), b = deChuanChu_(s.slice(j + (s.slice(j, j + 3) === ' = ' ? 3 : 1)));
      if (!a || !b) { bao(d.dong, 'Dòng ghép có vế trống.'); return; }
      tr.push(a); ph.push(b);
    });
    if (tr.length < 2 || tr.length > 8) bao(k.dong, 'Câu [GHEP] cần từ 2 đến 8 cặp (đang có ' + tr.length + ').');
    var seen = {};
    ph.concat(tr).forEach(function (v) { var key = v.toLowerCase(); if (seen[key]) bao(k.dong, 'Hai ô giống nhau "' + v.slice(0, 20) + '": học sinh không phân biệt được.'); seen[key] = 1; });
    out.LuaChon = JSON.stringify({ trai: tr, phai: ph });
    out.DapAn = JSON.stringify(ph);
  } else if (tl === 'DIEN') {
    var full = gopDe(noiDung), x4 = tachMuiTen(full);
    if (!x4) bao(k.dong, 'Câu [DIEN] cần "=> từ1 | từ2 ; nhiễu: từ3, từ4" ở cuối.');
    else {
      var de4 = x4.truoc.replace(/_{3,}/g, '___'), soCho = (de4.match(/___/g) || []).length;
      var phan = x4.sau.split(';'), dung = phan[0].split('|').map(deChuanChu_), nhieu = [];
      for (i = 1; i < phan.length; i++) {
        var mn = /^(nhiễu|nhieu|gợi ý thêm|nhiễu)\s*[:：]\s*(.*)$/i.exec(deChuanChu_(phan[i]));
        if (mn) nhieu = nhieu.concat(mn[2].split(/[,|]/).map(deChuanChu_).filter(function (z) { return z; }));
        else if (deChuanChu_(phan[i])) bao(k.dong, 'Phần sau dấu ; phải bắt đầu bằng "nhiễu:".');
      }
      if (!soCho) bao(k.dong, 'Đề câu [DIEN] cần có ___ (3 gạch dưới) cho mỗi chỗ trống.');
      if (soCho > 6) bao(k.dong, 'Tối đa 6 chỗ trống.');
      if (dung.some(function (z) { return !z; })) bao(k.dong, 'Có từ đáp án bị trống.');
      if (soCho && dung.length !== soCho) bao(k.dong, 'Đề có ' + soCho + ' chỗ trống nhưng đáp án có ' + dung.length + ' từ (ngăn cách bằng dấu |).');
      out.De = de4; out.DapAn = dung.join('|');
      out.LuaChon = JSON.stringify({ tu: dung.concat(nhieu) });
    }
  } else if (tl === 'SAPXEP') {
    var bw = [];
    out.De = deChuanChu_(k.dau);
    if (!out.De) bao(k.dong, 'Thiếu nội dung câu hỏi (viết sau [SAPXEP]).');
    noiDung.forEach(function (d) {
      var s = deChuanChu_(d.t.replace(/^(\d+\s*[.):]|[-•*])\s*/, ''));
      if (!s) bao(d.dong, 'Bước trống.'); else bw.push(s);
    });
    if (bw.length < 2 || bw.length > 8) bao(k.dong, 'Câu [SAPXEP] cần từ 2 đến 8 bước (đang có ' + bw.length + ').');
    var seen2 = {};
    bw.forEach(function (v) { var key = v.toLowerCase(); if (seen2[key]) bao(k.dong, 'Hai bước giống nhau "' + v.slice(0, 20) + '".'); seen2[key] = 1; });
    out.LuaChon = JSON.stringify(bw);
    out.DapAn = JSON.stringify(bw);
  }
  if (out.De.length > 1500) bao(k.dong, 'Đề quá dài (tối đa 1500 kí tự).');
  return loi ? { loi: loi } : { cau: out };
}

/** Kiểm lại 1 câu do giao diện gửi lên: dựng khối chữ rồi đọc lại bằng docMauDe_ (không tin dữ liệu từ giao diện). */
function deDungLaiChu_(c) {
  var l = String(c.Loai || '').toUpperCase(), lc, s;
  try { lc = JSON.parse(c.LuaChon || 'null'); } catch (e) { return ''; }
  var de = String(c.De || '').replace(/\n/g, ' ');
  if (l === 'TN') { if (!(lc instanceof Array)) return ''; s = '[TN] ' + de + '\n' + lc.map(function (o, i) { return (String(c.DapAn) === 'ABCD'[i] ? '*' : '') + 'ABCD'[i] + '. ' + String(o).replace(/\n/g, ' '); }).join('\n'); }
  else if (l === 'DS') { if (!(lc instanceof Array)) return ''; s = '[DS] ' + de + '\n' + lc.map(function (o, i) { return 'abcd'[i] + ') ' + String(o).replace(/\n/g, ' ') + ' => ' + String(c.DapAn || '').charAt(i); }).join('\n'); }
  else if (l === 'DS1') s = '[DS1] ' + de + ' => ' + c.DapAn;
  else if (l === 'TLN') s = '[TLN] ' + de + ' => ' + c.DapAn;
  else if (l === 'GHEP') { if (!lc || !(lc.trai instanceof Array) || !(lc.phai instanceof Array) || lc.trai.length !== lc.phai.length) return ''; s = '[GHEP] ' + de + '\n' + lc.trai.map(function (a, i) { return String(a).replace(/\n/g, ' ') + ' = ' + String(lc.phai[i]).replace(/\n/g, ' '); }).join('\n'); }
  else if (l === 'DIEN') { if (!lc || !(lc.tu instanceof Array)) return ''; var dd = String(c.DapAn || '').split('|'); s = '[DIEN] ' + de + ' => ' + dd.join(' | ') + ' ; nhiễu: ' + lc.tu.slice(dd.length).join(', '); }
  else if (l === 'SAPXEP') { if (!(lc instanceof Array)) return ''; s = '[SAPXEP] ' + de + '\n' + lc.map(function (o, i) { return (i + 1) + '. ' + String(o).replace(/\n/g, ' '); }).join('\n'); }
  else return '';
  if (c.LoiGiai) s += '\nLời giải: ' + String(c.LoiGiai).replace(/\n/g, ' ');
  if (c.Anh) s += '\nẢnh: ' + String(c.Anh).replace(/;/g, ' ');
  return s;
}

/* ================= Giáo viên: kho đề ================= */

function deQuyenTatCa_(gv) { return gv.tatCa === true || (gv.lop || []).indexOf('*') >= 0; }

/** gvDeDoc(token, chu) → { cau, loi } (chỉ đọc, không ghi gì). */
function gvDeDoc(token, chu, choTrong) {
  gvAuth_(token);
  var r = docMauDe_(chu, choTrong === true);
  try { r.trung = deTimTrung_(r.cau, nganHang_()); } catch (e) { r.trung = []; }
  return r;
}

/* ---------- Câu trùng với câu đã có (v1.x) ---------- */
/** Các từ của 1 câu để so: đề + lựa chọn, bỏ dấu, giữ số. Hàm thuần. */
function deTuSo_(de, luaChon) {
  var lc = luaChon;
  if (typeof lc === 'string') { try { lc = JSON.parse(lc || '[]'); } catch (e) { lc = []; } }
  var phang = [];
  (function di(x) { if (x instanceof Array) x.forEach(di); else if (x && typeof x === 'object') Object.keys(x).forEach(function (k) { di(x[k]); }); else if (x != null) phang.push(String(x)); })(lc);
  return boDau_(String(de || '') + ' ' + phang.join(' ')).replace(/(\d),(\d)/g, '$1.$2').replace(/[^a-z0-9.]+/g, ' ').trim().split(' ').filter(function (w) { return w && w !== '.'; });
}
/** Cặp từ liền nhau của 1 câu (câu 1 từ thì lấy chính từ đó) → { d: {cặp: số lần}, n: tổng }. */
function deCap_(t) {
  var o = {}, n = 0;
  if (t.length === 1) { o[t[0]] = 1; n = 1; }
  for (var i = 0; i + 1 < t.length; i++) { var k = t[i] + ' ' + t[i + 1]; o[k] = (o[k] || 0) + 1; n++; }
  return { d: o, n: n };
}
/** Với mỗi câu mới: câu giống nhất trong kho (và trong chính lô đang nhập).
    loai: 'trung' (≥ 90% giống cả số liệu) | 'gan' (≥ 75%) | 'dang' (giống lời ≥ 85% nhưng khác số liệu: cùng dạng, không phải trùng). Hàm thuần.
    Dùng bảng tra "cặp từ → câu nào có" để chỉ cộng phần chung, không so từng đôi: kho vài nghìn câu vẫn kịp giới hạn CPU của máy chủ. */
function deTimTrung_(cauMoi, bank) {
  var ds = [], bangT = Object.create(null), bangC = Object.create(null);
  function them(bang, cap, i) { for (var k in cap.d) (bang[k] || (bang[k] = [])).push(i, cap.d[k]); }
  function nap(ma, de, t, chu) {
    var i = ds.length, ct = deCap_(t), cc = deCap_(chu);
    ds.push({ ma: ma, de: de, len: t.length, nt: ct.n, nc: cc.n });
    them(bangT, ct, i); them(bangC, cc, i);
  }
  function chung(bang, cap) {
    var o = {};
    for (var k in cap.d) {
      var p = bang[k]; if (!p) continue;
      var a = cap.d[k];
      for (var j = 0; j < p.length; j += 2) o[p[j]] = (o[p[j]] || 0) + Math.min(a, p[j + 1]);
    }
    return o;
  }
  var chuThoi = function (w) { return !/\d/.test(w); };
  (bank || []).forEach(function (c) { var t = deTuSo_(c.De, c.LuaChon); nap(String(c.MaCau), String(c.De || ''), t, t.filter(chuThoi)); });
  return (cauMoi || []).map(function (c, i) {
    var t = deTuSo_(c.De, c.LuaChon), chu = t.filter(chuThoi), tot = null, ct = deCap_(t), cc = deCap_(chu);
    var A = chung(bangT, ct), B = chung(bangC, cc);
    /* câu không chung cặp từ nào thì độ giống = 0; duyệt theo đúng thứ tự trong kho */
    var ung = Object.keys(B).filter(function (j) { return !(j in A); }).concat(Object.keys(A)).map(Number).sort(function (a, b) { return a - b; });
    ung.forEach(function (j) {
      var x = ds[j];
      if (Math.abs(x.len - t.length) > Math.max(x.len, t.length) * 0.5) return;
      var g = x.nt + ct.n ? 2 * (A[j] || 0) / (ct.n + x.nt) : 0, gc = x.nc + cc.n ? 2 * (B[j] || 0) / (cc.n + x.nc) : 0;
      var loai = g >= 0.9 ? 'trung' : g >= 0.75 ? 'gan' : gc >= 0.85 && t.length >= 6 ? 'dang' : '';
      var diem = loai === 'trung' ? 3 + g : loai === 'gan' ? 2 + g : loai === 'dang' ? 1 + gc : 0;
      if (loai && (!tot || diem > tot.diem)) tot = { loai: loai, ma: x.ma, giong: Math.round((loai === 'dang' ? gc : g) * 100), de: x.de.slice(0, 140), diem: diem };
    });
    nap('câu ' + (i + 1) + ' trong lô này', String(c.De || ''), t, chu);
    if (tot) delete tot.diem;
    return tot;
  });
}

/** gvDeLuu(token, cau, chuong, doKho, pl) → { them, bo, ma, boDe }. cau: mảng do gvDeDoc trả về (được đọc lại và kiểm lại).
 *  pl (tuỳ chọn, v0.9): { lop: '6'..'9', mon: 'Vật lý'|'Hoá học'|'Sinh học', bai, boDe: 'tên bộ đề' (có thì gom luôn thành bộ đề) } */
function gvDeLuu(token, cau, chuong, doKho, pl) {
  var gv = gvAuth_(token);
  pl = pl && typeof pl === 'object' ? pl : {};
  var plLop = /^[6-9]$/.test(String(pl.lop || '')) ? String(pl.lop) : '';
  var plMon = (typeof KD_MON !== 'undefined' && KD_MON.indexOf(pl.mon) >= 0) ? pl.mon : '';
  var plBai = deChuanChu_(pl.bai || '').slice(0, 150), tenBo = deChuanChu_(pl.boDe || '').slice(0, 120);
  chuong = deChuanChu_(chuong);
  if (!chuong) throw new Error('Hãy chọn hoặc gõ tên chương.');
  if (chuong.length > 150) throw new Error('Tên chương quá dài.');
  doKho = Math.round(Number(doKho));
  if (!(doKho >= 1 && doKho <= 5)) doKho = 1;
  if (!(cau instanceof Array) || !cau.length) throw new Error('Không có câu nào để lưu.');
  if (cau.length > DE_TOI_DA_CAU_) throw new Error('Mỗi lần lưu tối đa ' + DE_TOI_DA_CAU_ + ' câu.');
  var hop = [], bo = 0;
  cau.forEach(function (c) {
    var chu = c && typeof c === 'object' ? deDungLaiChu_(c) : '';
    var r = chu ? docMauDe_(chu) : { cau: [], loi: [1] };
    if (r.loi.length || r.cau.length !== 1) { bo++; return; }
    var dk = Math.round(Number(c.doKhoRieng)), ch = deChuanChu_(c.chuongRieng || '').slice(0, 150);
    r.cau[0]._doKho = dk >= 1 && dk <= 5 ? dk : doKho;   // đề lẫn: độ khó / chương riêng từng câu
    r.cau[0]._chuong = ch || chuong;
    r.cau[0]._bai = deChuanChu_(c.baiRieng || '').slice(0, 150);
    hop.push(r.cau[0]);
  });
  if (!hop.length) throw new Error('Không có câu hợp lệ để lưu.');
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var shC = SpreadsheetApp.getActive().getSheetByName(TAB.CAU);
    if (shC && typeof damBaoTieuDe_ === 'function') damBaoTieuDe_(shC, HEADERS.NganHangCau);
    var max = 0;
    docBang_(TAB.CAU).forEach(function (r) { var m = /^Q(\d+)$/.exec(String(r[0])); if (m && Number(m[1]) > max) max = Number(m[1]); });
    var rows = hop.map(function (c) {
      max++;
      return ['Q' + ('0000' + max).slice(-4), c._chuong, '', String(c._doKho), c.Loai, c.De, c.LuaChon, c.DapAn, c.LoiGiai, c.Anh, gv.ten, 'TRUE', plLop, plMon, c._bai || (c._chuong === chuong ? plBai : '')];
    });
    themDong_(TAB.CAU, rows);
    var ma = rows.map(function (r) { return r[0]; }), boDe = '';
    if (tenBo && typeof kdTaoBoDe_ === 'function') boDe = kdTaoBoDe_(tenBo, plLop, plMon, ma, gv.ten, pl.nguon || 'Nhập chữ / file Word');
    PropertiesService.getScriptProperties().setProperty('DATA_VER', String(Date.now()));
    return { them: rows.length, bo: bo, ma: ma, boDe: boDe };
  } finally {
    lock.releaseLock();
  }
}

/** gvDeGanDay(token) → { ds: câu đã up gần đây (mới nhất trước, tối đa 30), chuong: [{ten, soCau}] gợi ý chương }. */
function gvDeGanDay(token) {
  var gv = gvAuth_(token), tatCa = deQuyenTatCa_(gv), ds = [], dem = {};
  nganHang_().forEach(function (c) { var t = String(c.Chuong || ''); if (t) dem[t] = (dem[t] || 0) + 1; });
  docBang_(TAB.CAU).forEach(function (r) {
    if (!/^Q\d+$/.test(String(r[0])) || !r[10]) return;
    if (!tatCa && String(r[10]) !== gv.ten) return;
    ds.push({ maCau: String(r[0]), chuong: String(r[1]), doKho: Number(r[3]) || 1, loai: String(r[4]), de: String(r[5]).slice(0, 140),
      nguon: String(r[10]), bat: String(r[11]).toUpperCase() !== 'FALSE' });
  });
  return { ds: ds.slice(-30).reverse(), chuong: Object.keys(dem).sort().map(function (t) { return { ten: t, soCau: dem[t] }; }) };
}

/** gvDeSuaKho(token, dsMa, doKho, chuong) → { so, boQua }: đổi độ khó (1–5) cho nhiều câu đã có trong kho;
 *  chuong (tuỳ chọn) thì đổi luôn tên chương. GV thường chỉ sửa câu mình up; GV quyền "tất cả lớp" sửa được mọi câu. */
function gvDeSuaKho(token, dsMa, doKho, chuong) {
  var gv = gvAuth_(token), tatCa = deQuyenTatCa_(gv);
  doKho = Math.round(Number(doKho));
  if (!(doKho >= 1 && doKho <= 5)) throw new Error('Độ khó phải từ 1 đến 5.');
  chuong = chuong == null ? '' : deChuanChu_(chuong).slice(0, 150);
  dsMa = (dsMa instanceof Array ? dsMa : [dsMa]).map(String).filter(function (m, i, a) { return m && a.indexOf(m) === i; });
  if (!dsMa.length) throw new Error('Chưa chọn câu nào.');
  if (dsMa.length > 500) throw new Error('Mỗi lần sửa tối đa 500 câu.');
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var sh = SpreadsheetApp.getActive().getSheetByName(TAB.CAU), rows = docBang_(TAB.CAU), can = {}, so = 0, boQua = 0;
    dsMa.forEach(function (m) { can[m] = 1; });
    var cK = HEADERS.NganHangCau.indexOf('DoKho') + 1, cC = HEADERS.NganHangCau.indexOf('Chuong') + 1;
    rows.forEach(function (r, i) {
      if (!can[String(r[0])]) return;
      if (!tatCa && String(r[10]) !== gv.ten) { boQua++; return; }
      sh.getRange(i + 2, cK, 1, 1).setNumberFormat('@').setValue(String(doKho));
      if (chuong) sh.getRange(i + 2, cC, 1, 1).setValue(chuong);
      so++;
    });
    if (!so && boQua) throw new Error('Các câu này do giáo viên khác up, thầy cô không sửa được.');
    PropertiesService.getScriptProperties().setProperty('DATA_VER', String(Date.now()));
    return { so: so, boQua: boQua };
  } finally {
    lock.releaseLock();
  }
}

/** gvDeSuaBai(token, dsMa, bai) → { so, boQua }: gắn tên bài cho câu đã có (bai rỗng = bỏ gắn). */
function gvDeSuaBai(token, dsMa, bai) {
  var gv = gvAuth_(token), tatCa = deQuyenTatCa_(gv);
  bai = deChuanChu_(bai || '').slice(0, 150);
  dsMa = (dsMa instanceof Array ? dsMa : [dsMa]).map(String).filter(String).slice(0, 500);
  if (!dsMa.length) throw new Error('Chưa chọn câu nào.');
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var sh = SpreadsheetApp.getActive().getSheetByName(TAB.CAU), rows = docBang_(TAB.CAU), can = {}, so = 0, boQua = 0;
    dsMa.forEach(function (m) { can[m] = 1; });
    var cB = HEADERS.NganHangCau.indexOf('Bai') + 1;
    rows.forEach(function (r, i) {
      if (!can[String(r[0])]) return;
      if (!tatCa && String(r[10]) !== gv.ten) { boQua++; return; }
      sh.getRange(i + 2, cB, 1, 1).setValue(bai); so++;
    });
    if (!so && boQua) throw new Error('Các câu này do giáo viên khác up, thầy cô không sửa được.');
    PropertiesService.getScriptProperties().setProperty('DATA_VER', String(Date.now()));
    return { so: so, boQua: boQua };
  } finally { lock.releaseLock(); }
}

/** gvDeLayCau(token, maCau) → { maCau, chu (mẫu chữ để sửa), doKho, chuong, bai, lop, mon, nguon, bat, sua (có quyền sửa) }. */
function gvDeLayCau(token, maCau) {
  var gv = gvAuth_(token), tatCa = deQuyenTatCa_(gv);
  maCau = String(maCau || '');
  var c = null;
  docBang_(TAB.CAU).forEach(function (r) { if (String(r[0]) === maCau) c = r; });
  if (!c) throw new Error('Không thấy câu ' + maCau + '.');
  var H = HEADERS.NganHangCau, o = {};
  H.forEach(function (h, i) { o[h] = c[i]; });
  return { maCau: maCau, chu: deDungLaiChu_(o), doKho: Number(o.DoKho) || 1, chuong: String(o.Chuong || ''), bai: String(o.Bai || ''),
    lop: String(o.Lop || ''), mon: String(o.Mon || ''), nguon: String(o.Nguon || ''), bat: String(o.Bat).toUpperCase() !== 'FALSE',
    sua: tatCa || String(o.Nguon) === gv.ten, cau: typeof kdTomCau_ === 'function' ? kdTomCau_(o) : null };
}

/** gvDeSuaCau(token, maCau, chu, tt) → { ok, cau }: sửa 1 câu đã có trong kho (giữ nguyên mã câu, người up, bật/tắt).
 *  chu: mẫu chữ của đúng 1 câu (đọc lại bằng docMauDe_). tt: { doKho 1–5, chuong, bai, lop '6'..'9'|'', mon }.
 *  GV thường chỉ sửa câu mình up; GV quyền "tất cả lớp" sửa được mọi câu. Bài đã làm trước đó không bị chấm lại. */
function gvDeSuaCau(token, maCau, chu, tt) {
  var gv = gvAuth_(token), tatCa = deQuyenTatCa_(gv);
  maCau = String(maCau || ''); tt = tt && typeof tt === 'object' ? tt : {};
  var r = docMauDe_(chu);
  if (r.loi.length) throw new Error('Dòng ' + r.loi[0].dong + ': ' + r.loi[0].lyDo);
  if (r.cau.length !== 1) throw new Error('Ô nội dung phải có đúng 1 câu (đang có ' + r.cau.length + ').');
  var c = r.cau[0], H = HEADERS.NganHangCau;
  var chuong = deChuanChu_(tt.chuong || '').slice(0, 150);
  if (!chuong) throw new Error('Hãy chọn hoặc gõ tên chương.');
  var dk = Math.round(Number(tt.doKho));
  if (!(dk >= 1 && dk <= 5)) throw new Error('Độ khó phải từ 1 đến 5.');
  var lop = /^[6-9]$/.test(String(tt.lop || '')) ? String(tt.lop) : '';
  var mon = (typeof KD_MON !== 'undefined' && KD_MON.indexOf(tt.mon) >= 0) ? tt.mon : '';
  var bai = deChuanChu_(tt.bai || '').slice(0, 150);
  var chB = bai && typeof kdChuongCuaBai_ === 'function' ? kdChuongCuaBai_(lop, bai) : '';
  if (chB) chuong = chB;
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var rows = docBang_(TAB.CAU), idx = -1;
    rows.forEach(function (x, i) { if (String(x[0]) === maCau) idx = i; });
    if (idx < 0) throw new Error('Không thấy câu ' + maCau + '.');
    if (!tatCa && String(rows[idx][10]) !== gv.ten) throw new Error('Câu này do giáo viên khác up, thầy cô không sửa được.');
    var moi = rows[idx].slice(0, H.length);
    while (moi.length < H.length) moi.push('');
    var dat = { Chuong: chuong, DoKho: String(dk), Loai: c.Loai, De: c.De, LuaChon: c.LuaChon, DapAn: c.DapAn, LoiGiai: c.LoiGiai, Anh: c.Anh, Lop: lop, Mon: mon, Bai: bai };
    Object.keys(dat).forEach(function (k) { var j = H.indexOf(k); if (j >= 0) moi[j] = dat[k]; });
    var sh = SpreadsheetApp.getActive().getSheetByName(TAB.CAU);
    sh.getRange(idx + 2, 1, 1, H.length).setNumberFormat('@').setValues([moi]);
    PropertiesService.getScriptProperties().setProperty('DATA_VER', String(Date.now()));
    var o = {}; H.forEach(function (h, i) { o[h] = moi[i]; });
    return { ok: true, cau: typeof kdTomCau_ === 'function' ? kdTomCau_(o) : null };
  } finally { lock.releaseLock(); }
}

/** gvDeDoiPhanLoai(token, maCau, tt) → { ok, cau }: câu "không thuộc lớp/môn này" → chọn lại lớp, môn, chương, bài (giữ nội dung).
 *  tt: { lop '6'..'9', mon, chuong, bai }. Có bài thì chương lấy theo bài. Quyền như sửa câu. */
function gvDeDoiPhanLoai(token, maCau, tt) {
  var gv = gvAuth_(token), tatCa = deQuyenTatCa_(gv);
  maCau = String(maCau || ''); tt = tt && typeof tt === 'object' ? tt : {};
  var lop = /^[6-9]$/.test(String(tt.lop || '')) ? String(tt.lop) : '';
  if (!lop) throw new Error('Hãy chọn lớp.');
  var mon = (typeof KD_MON !== 'undefined' && KD_MON.indexOf(tt.mon) >= 0) ? tt.mon : '';
  if (!mon) throw new Error('Hãy chọn môn.');
  var bai = deChuanChu_(tt.bai || '').slice(0, 150), chuong = deChuanChu_(tt.chuong || '').slice(0, 150);
  var chB = bai && typeof kdChuongCuaBai_ === 'function' ? kdChuongCuaBai_(lop, bai) : '';
  if (chB) chuong = chB;
  if (!chuong) throw new Error('Hãy chọn chương.');
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var rows = docBang_(TAB.CAU), idx = -1, H = HEADERS.NganHangCau;
    rows.forEach(function (x, i) { if (String(x[0]) === maCau) idx = i; });
    if (idx < 0) throw new Error('Không thấy câu ' + maCau + '.');
    if (!tatCa && String(rows[idx][10]) !== gv.ten) throw new Error('Câu này do giáo viên khác up, thầy cô không sửa được.');
    var moi = rows[idx].slice(0, H.length);
    while (moi.length < H.length) moi.push('');
    var dat = { Lop: lop, Mon: mon, Chuong: chuong, Bai: bai };
    Object.keys(dat).forEach(function (k) { var j = H.indexOf(k); if (j >= 0) moi[j] = dat[k]; });
    SpreadsheetApp.getActive().getSheetByName(TAB.CAU).getRange(idx + 2, 1, 1, H.length).setNumberFormat('@').setValues([moi]);
    PropertiesService.getScriptProperties().setProperty('DATA_VER', String(Date.now()));
    var o = {}; H.forEach(function (h, i) { o[h] = moi[i]; });
    return { ok: true, cau: typeof kdTomCau_ === 'function' ? kdTomCau_(o) : null };
  } finally { lock.releaseLock(); }
}

/** gvDeTat(token, maCau, bat) → { ok, bat }. bat === true thì bật lại; mặc định tắt (Bat FALSE). */
function gvDeTat(token, maCau, bat) {
  var gv = gvAuth_(token), tatCa = deQuyenTatCa_(gv);
  maCau = String(maCau || '');
  if (!/^Q\d+$/.test(maCau)) throw new Error('Chỉ tắt/bật được câu do giáo viên up (mã Q…).');
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var rows = docBang_(TAB.CAU), idx = -1;
    rows.forEach(function (r, i) { if (String(r[0]) === maCau) idx = i; });
    if (idx < 0) throw new Error('Không thấy câu ' + maCau + '.');
    if (!tatCa && String(rows[idx][10]) !== gv.ten) throw new Error('Câu này do giáo viên khác up.');
    var sh = SpreadsheetApp.getActive().getSheetByName(TAB.CAU), v = bat === true ? 'TRUE' : 'FALSE';
    sh.getRange(idx + 2, HEADERS.NganHangCau.indexOf('Bat') + 1, 1, 1).setNumberFormat('@').setValue(v);
    PropertiesService.getScriptProperties().setProperty('DATA_VER', String(Date.now()));
    return { ok: true, bat: v === 'TRUE' };
  } finally {
    lock.releaseLock();
  }
}

if (typeof module !== 'undefined') {
  module.exports = Object.assign(module.exports || {}, { docMauDe_: docMauDe_, CHAM_KIEU_: CHAM_KIEU_, modDeGuiCau_: modDeGuiCau_, deHoanVi_: deHoanVi_ });
}
