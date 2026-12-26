/* ===== Cộng điểm từ kết quả quiz trên lớp (quiz.com, Playground, Kahoot…) =====
   Thầy cô chọn ảnh chụp / PDF / Excel / CSV bảng kết quả (hoặc dán chữ). App đọc ngay trên máy:
   ảnh → nhận dạng chữ (Tesseract), PDF → lấy chữ (pdf.js; PDF dạng ảnh thì nhận dạng chữ từng trang), Excel/CSV → SheetJS.
   Ra danh sách { ten, diem, toiDa } → máy chủ ghép tên với học sinh (gvQuizDoc) → cô soát, chọn ngưỡng 60% / 75% / số khác
   và số điểm cộng → gvQuizGhi. Thư viện chỉ tải khi cần. */
var QZ = { r: null, lop: '', nguon: '', ngayFile: '', nguong: 75, cong: 1, theo: 'cao', toiDaChung: 0, xong: false, ten: '' };
var QZ_CDN = 'https:' + String.fromCharCode(47, 47) + 'cdn.jsdelivr.net/npm/';
var QZ_TAI = {};

function qzTaiJs_(url, ten) {
  if (window[ten]) return Promise.resolve(window[ten]);
  if (QZ_TAI[url]) return QZ_TAI[url];
  QZ_TAI[url] = new Promise(function (ok, loi) {
    var s = document.createElement('script');
    s.src = url; s.async = true;
    s.onload = function () { window[ten] ? ok(window[ten]) : loi(new Error('Không tải được thư viện đọc file.')); };
    s.onerror = function () { delete QZ_TAI[url]; loi(new Error('Không tải được thư viện đọc file. Kiểm tra mạng rồi thử lại.')); };
    document.head.appendChild(s);
  });
  return QZ_TAI[url];
}

function qzBao_(t) { var o = $('qzTien'); if (o) { o.textContent = t || ''; o.classList.toggle('hide', !t); } }

/* ---------- Đọc chữ thành danh sách tên + điểm ---------- */
function qzSo_(s) {
  s = String(s).trim();
  if (/^\d{1,3}([ ., ]\d{3})+$/.test(s)) return Number(s.replace(/[ ., ]/g, ''));
  return Number(s.replace(',', '.'));
}
var QZ_BO = /^(bảng xếp hạng|xếp hạng|leaderboard|ranking|rank|player|players|người chơi|name|tên|họ tên|score|scores|điểm|points|kết quả|results?|top \d+|podium|câu hỏi|question)\b/i;
var QZ_BO_MOI_CHO = /\b(questions?|players?|accuracy|average|leaderboard|quiz\.com|wayground|quizizz|kahoot|câu hỏi|người chơi|độ chính xác)\b/i;

/* tìm lần khớp đầu (hoặc cuối) mà số đứng riêng: trước nó không phải chữ / số (bỏ Q12, 3A…) */
function qzTimRieng_(re, s, cuoi) {
  var m, kq = null;
  re.lastIndex = 0;
  while ((m = re.exec(s))) {
    var tr = m.index ? s.charAt(m.index - 1) : ' ';
    if (!/[\p{L}\d]/u.test(tr)) { kq = m; if (!cuoi) break; }
    if (m[0] === '') re.lastIndex++;
  }
  return kq;
}

/** Một dòng chữ → { ten, diem, toiDa } hoặc null. */
function qzDocDong_(dong) {
  var s = String(dong || '').replace(/[|•·]+/g, ' ').replace(/\s+/g, ' ').trim();
  if (!s || s.length < 3) return null;
  s = s.replace(/^(#|no\.?|stt)?\s*\d{1,3}\s*[.):\-]?\s+(?=\D)/i, '').replace(/^[🥇🥈🥉🏆⭐👑\s]+/u, '');
  var m, diem = NaN, toiDa = 0, vt = -1;
  if ((m = qzTimRieng_(/(\d+(?:[.,]\d+)?)\s*%/g, s))) { diem = qzSo_(m[1]); toiDa = 100; vt = m.index; }
  else if ((m = qzTimRieng_(/(\d+(?:[.,]\d+)?)\s*\/\s*(\d+(?:[.,]\d+)?)(?![\d\/])/g, s))) { diem = qzSo_(m[1]); toiDa = qzSo_(m[2]); vt = m.index; }
  else if ((m = qzTimRieng_(/\d{1,3}(?:[ .,\u00a0]\d{3})+(?![\d%])|\d+(?:[.,]\d+)?(?![\d%]|\s*s\b)/g, s, true))) { diem = qzSo_(m[0]); vt = m.index; }
  if (!isFinite(diem) || vt < 0 || (toiDa && diem > toiDa)) return null;
  var ten = s.slice(0, vt);
  var dauSo = qzTimRieng_(/\d/g, ten);
  if (dauSo && dauSo.index > 1) ten = ten.slice(0, dauSo.index);
  ten = ten.replace(/[^\p{L}\p{M}\d\s'.\-_()]/gu, ' ').replace(/\s+/g, ' ').replace(/^[\s.\-_']+|[\s.\-_']+$/g, '').trim();
  var mot = /^\p{L}$/u.test(ten) && s.indexOf(ten) === 0;
  if (!mot && !/\p{L}\p{M}*\p{L}/u.test(ten)) return null;
  if (QZ_BO.test(ten) || QZ_BO_MOI_CHO.test(ten) || ten.length > 40 || ten.split(' ').length > 6) return null;
  return { ten: ten, diem: diem, toiDa: toiDa };
}

/* tỉ lệ để so hai dòng trùng tên (bảng in nhiều trang hay lặp lại người chơi) */
function qzTiLe_(x) { return x.toiDa > 0 ? x.diem / x.toiDa : x.diem; }

function qzGhepSo_(chu) {
  var ra = [];
  String(chu || '').split(/\r?\n/).map(function (l) { return l.trim(); }).filter(String).forEach(function (l) {
    var chiSo = /^[\d\s.,%\/]+$/.test(l), truoc = ra[ra.length - 1];
    if (chiSo && truoc && /\p{L}/u.test(truoc.t) && !truoc.coSo) { truoc.t += '  ' + l; truoc.coSo = true; return; }
    ra.push({ t: l, coSo: /\d/.test(l.replace(/^\s*#?\d{1,3}[.):]?\s+/, '')) });
  });
  return ra.map(function (x) { return x.t; }).join('\n');
}

/* Em bị văng ra giữa chừng rồi vào lại → mỗi lần là một lượt mới: cộng dồn các lượt làm dở;
   lượt làm hết bài thì lấy lượt tốt nhất; cuối cùng lấy cái cao hơn. da: { khoá: [lượt…] } theo thứ tự gặp. */
function qzGopLuot_(da, ra) {
  ra = ra || [];
  Object.keys(da).forEach(function (k) {
    var ds = da[k], xong = ds.filter(function (x) { return !x.doDang; }), dang = ds.filter(function (x) { return x.doDang; });
    var tot = null;
    xong.forEach(function (x) { if (!tot || qzTiLe_(x) > qzTiLe_(tot)) tot = x; });
    var gop = null;
    if (dang.length) {
      var cung = dang.every(function (x) { return x.toiDa === dang[0].toiDa; }) && dang[0].toiDa > 0;
      if (cung) {
        var tong = 0, lam = 0, coLam = dang.every(function (x) { return x.soCau > 0; });
        dang.forEach(function (x) { tong += x.diem; lam += x.lam || 0; });
        gop = { ten: dang[0].ten, diem: Math.min(dang[0].toiDa, Math.round(tong * 10) / 10), toiDa: dang[0].toiDa, gop: dang.length,
          soCau: coLam ? dang[0].soCau : 0, lam: coLam ? Math.min(dang[0].soCau, lam) : 0 };
      } else dang.forEach(function (x) { if (!gop || qzTiLe_(x) > qzTiLe_(gop)) gop = x; });
    }
    var chon = tot && (!gop || qzTiLe_(tot) >= qzTiLe_(gop)) ? tot : gop;
    ra.push({ ten: chon.ten, diem: chon.diem, toiDa: chon.toiDa, gop: chon === gop && gop.gop > 1 ? gop.gop : 0, soLuot: ds.length, soCau: chon.soCau || 0, lam: chon.soCau ? chon.lam || 0 : 0 });
  });
  return ra;
}

/* Bảng in của quiz.com: dòng tiêu đề có "N questions", dưới mỗi người chơi là dòng thời gian từng câu (1.22s 9.13s…).
   Đếm số mẩu thời gian = số câu đã làm → biết lượt nào làm dở (bị văng ra rồi vào lại thành người chơi mới). */
function qzDocChu_(chu) {
  var dong = qzGhepSo_(chu).split(/\r?\n/), soCau = 0, m;
  dong.forEach(function (l) { if (!soCau && (m = /(\d+)\s+(questions|câu hỏi)\b/i.exec(l))) soCau = Number(m[1]); });
  var laGio = function (l) { return /^\s*(\d+(?:[.,]\d+)?\s*s\s*)+$/i.test(l || ''); };
  var da = {}, thuTu = [];
  dong.forEach(function (l, i) {
    var x = qzDocDong_(l);
    if (!x) return;
    if (soCau) {
      var sau = dong[i + 1], lam = laGio(sau) ? sau.trim().split(/\s+/).length : 0;
      x.doDang = lam < soCau; x.lam = Math.min(lam, soCau); x.soCau = soCau;
    }
    var k = x.ten.toLowerCase();
    if (!da[k]) { da[k] = []; thuTu.push(k); }
    da[k].push(x);
  });
  /* không biết số câu (ảnh chụp bảng xếp hạng): trùng tên thường là chụp chồng hai ảnh → lấy dòng tốt nhất */
  if (!soCau) Object.keys(da).forEach(function (k) { da[k].forEach(function (x) { x.doDang = false; }); });
  var gon = {}; thuTu.forEach(function (k) { gon[k] = da[k]; });
  return qzGopLuot_(gon);
}

/** Bảng (Excel/CSV): tìm cột tên và cột điểm theo tiêu đề (quiz.com, Wayground/Quizizz, Kahoot, Blooket…); không thấy thì đọc như chữ. */
function qzDocBang_(hang, chiTieuDe) {
  hang = (hang || []).filter(function (r) { return r && r.some(function (c) { return String(c == null ? '' : c).trim(); }); });
  if (!hang.length) return [];
  var dau = -1, c = {};
  for (var i = 0; i < Math.min(hang.length, 12) && dau < 0; i++) {
    var t = hang[i].map(function (x) { return boDauVi_(String(x == null ? '' : x)); });
    if (t.some(function (x) { return /^(question text|cau hoi|noi dung cau hoi)$/.test(x); }) && t.some(function (x) { return /correct answer|dap an/.test(x); }))
      throw new Error('File này là bộ câu hỏi (đề), chưa phải kết quả. Cô vào phần Báo cáo / Reports của buổi chơi rồi tải file kết quả (Excel) hoặc chụp bảng xếp hạng.');
    c = {};
    t.forEach(function (x, j) {
      if (c.ho == null && /^(first name|ten rieng)$/.test(x)) c.ho = j;
      else if (c.ten2 == null && /^(last name|ho)$/.test(x)) c.ten2 = j;
      else if (c.ten == null && /(^| )(ten|ho ten|ho va ten|name|player|player name|nickname|nguoi choi|hoc sinh|student|participant)( |$)/.test(x)) c.ten = j;
      else if (c.pt == null && /(accuracy|do chinh xac|ti le|ty le|% ?dung|% ?correct|percent)/.test(x)) c.pt = j;
      else if (c.dung == null && /^(correct|so cau dung|dung|correct answers|# ?correct)$/.test(x)) c.dung = j;
      else if (c.sai == null && /^(incorrect|sai|so cau sai|wrong|# ?incorrect)$/.test(x)) c.sai = j;
      else if (c.bo == null && /^(unattempted|bo trong|chua lam|skipped)$/.test(x)) c.bo = j;
      else if (c.lam == null && /(questions attempted|^attempted$|so cau da lam|da lam)/.test(x)) c.lam = j;
      else if (c.tong == null && /(so cau|tong cau|^questions$|^total questions$)/.test(x)) c.tong = j;
      else if (c.diem == null && /^(diem|score|points|point|total score|tong diem)$/.test(x)) c.diem = j;
    });
    if (c.ten == null && c.ho != null) c.ten = c.ho, c.ho = null, c.ghep = true;
    if (c.ten != null && (c.diem != null || c.pt != null || c.dung != null)) dau = i;
  }
  if (dau < 0) return chiTieuDe ? [] : qzDocChu_(hang.map(function (r) { return r.join(' \t '); }).join('\n'));
  var o = function (r, j) { return j == null ? '' : String(r[j] == null ? '' : r[j]).trim(); };
  var ra = [], da = {};
  hang.slice(dau + 1).forEach(function (r) {
    var ten = (c.ghep ? [o(r, c.ten), o(r, c.ten2)].join(' ') : o(r, c.ten)).replace(/\s+/g, ' ').trim();
    if (!ten) return;
    var x = null, v = o(r, c.pt), m;
    if (v) {
      if ((m = /(\d+(?:[.,]\d+)?)\s*\/\s*(\d+(?:[.,]\d+)?)/.exec(v))) x = { diem: qzSo_(m[1]), toiDa: qzSo_(m[2]) };
      else { var n = qzSo_(v.replace('%', '')); if (isFinite(n)) x = { diem: !/%/.test(v) && n > 0 && n <= 1 ? Math.round(n * 1000) / 10 : n, toiDa: 100 }; }
    }
    if (!x && o(r, c.dung) !== '') {
      var d = qzSo_(o(r, c.dung)), tong = c.tong != null ? qzSo_(o(r, c.tong)) : (c.sai != null ? d + (qzSo_(o(r, c.sai)) || 0) + (c.bo != null ? qzSo_(o(r, c.bo)) || 0 : 0) : 0);
      if ((m = /(\d+)\s*\/\s*(\d+)/.exec(o(r, c.dung)))) x = { diem: qzSo_(m[1]), toiDa: qzSo_(m[2]) };
      else if (isFinite(d)) x = { diem: d, toiDa: tong > 0 ? tong : 0 };
    }
    if (!x && o(r, c.diem) !== '') x = { diem: qzSo_(o(r, c.diem).replace(/[ .,\u00a0](?=\d{3}\b)/g, '')), toiDa: 0 };
    if (!x || !isFinite(x.diem)) return;
    x.toiDa = isFinite(x.toiDa) ? x.toiDa : 0;
    /* Wayground/Quizizz đánh dấu * cho lượt chơi lại của cùng một tên */
    x.ten = ten.replace(/\s*\*+\s*$/, '').trim().slice(0, 80) || ten.slice(0, 80);
    x.doDang = c.bo != null && (qzSo_(o(r, c.bo)) || 0) > 0;
    if (c.bo != null) {
      var boQ = qzSo_(o(r, c.bo)) || 0, lamQ = c.lam != null ? qzSo_(o(r, c.lam)) || 0 : (c.dung != null ? (qzSo_(o(r, c.dung)) || 0) + (c.sai != null ? qzSo_(o(r, c.sai)) || 0 : 0) : NaN);
      if (isFinite(lamQ) && lamQ + boQ > 0) { x.lam = lamQ; x.soCau = lamQ + boQ; }
    }
    var k = x.ten.toLowerCase();
    (da[k] = da[k] || []).push(x);
  });
  return qzGopLuot_(da, ra);
}

function boDauVi_(s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/\s+/g, ' ').trim(); }

/* ---------- Đọc từng loại file ---------- */
/* bảng xếp hạng (quiz.com, Kahoot…) là các hàng tên – điểm: đọc theo cột (chế độ 4); đọc ra quá ít dòng thì đọc thưa (chế độ 11) rồi ghép tên với số ngay sau */
function qzOcr_(nguon, tieuDe) {
  return qzTaiJs_(QZ_CDN + 'tesseract.js@5/dist/tesseract.min.js', 'Tesseract').then(function (T) {
    qzBao_(tieuDe + ': đang chuẩn bị (lần đầu cần tải dữ liệu tiếng Việt, hơi lâu)…');
    if (!QZ.w) QZ.w = T.createWorker(['vie', 'eng'], 1, { logger: function (m) { if (m && m.status === 'recognizing text') qzBao_(QZ.dangDoc + ': đang đọc chữ ' + Math.round((m.progress || 0) * 100) + '%'); } });
    return QZ.w;
  }).then(function (w) {
    QZ.dangDoc = tieuDe;
    var doc = function (psm) { return w.setParameters({ tessedit_pageseg_mode: psm, preserve_interword_spaces: '1' }).then(function () { return w.recognize(nguon); }).then(function (kq) { return (kq && kq.data && kq.data.text) || ''; }); };
    return doc('4').then(function (t) {
      if (qzDocChu_(t).length >= 2) return t;
      return doc('11').then(function (t2) { return qzDocChu_(t2).length > qzDocChu_(t).length ? t2 : t; });
    });
  }, function (e) { QZ.w = null; throw e; });
}

/* đổi ảnh màu (nền tím, thẻ trắng…) thành đen trắng theo ngưỡng Otsu cho máy đọc chữ dễ hơn */
function qzDenTrang_(g, w, h) {
  var d = g.getImageData(0, 0, w, h), p = d.data, his = new Array(256).fill(0), i, n = w * h;
  for (i = 0; i < p.length; i += 4) { var v = (p[i] * 299 + p[i + 1] * 587 + p[i + 2] * 114) / 1000 | 0; p[i] = v; his[v]++; }
  var tong = 0, tB = 0, wB = 0, tot = 0, nguong = 128;
  for (i = 0; i < 256; i++) tong += i * his[i];
  for (i = 0; i < 256; i++) {
    wB += his[i]; if (!wB) continue;
    var wF = n - wB; if (!wF) break;
    tB += i * his[i];
    var mB = tB / wB, mF = (tong - tB) / wF, giua = wB * wF * (mB - mF) * (mB - mF);
    if (giua > tot) { tot = giua; nguong = i; }
  }
  for (i = 0; i < p.length; i += 4) { var o = p[i] > nguong ? 255 : 0; p[i] = p[i + 1] = p[i + 2] = o; }
  g.putImageData(d, 0, 0);
}

/* ảnh nhỏ (chụp màn hình điện thoại) phóng to cho dễ đọc; ảnh quá lớn thu nhỏ cho nhanh */
function qzChuanAnh_(file) {
  return new Promise(function (ok) {
    var url = URL.createObjectURL(file), im = new Image();
    im.onload = function () {
      var w = im.naturalWidth, h = im.naturalHeight, k = w < 1400 ? Math.min(2.5, 1400 / w) : (w > 3000 ? 3000 / w : 1);
      var c = document.createElement('canvas'); c.width = Math.round(w * k); c.height = Math.round(h * k);
      var g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(im, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      try { qzDenTrang_(g, c.width, c.height); } catch (e) { }
      ok(c);
    };
    im.onerror = function () { URL.revokeObjectURL(url); ok(file); };
    im.src = url;
  });
}

function qzDocPdf_(file) {
  return qzTaiJs_(QZ_CDN + 'pdfjs-dist@3.11.174/build/pdf.min.js', 'pdfjsLib').then(function (lib) {
    lib.GlobalWorkerOptions.workerSrc = QZ_CDN + 'pdfjs-dist@3.11.174/build/pdf.worker.min.js';
    return file.arrayBuffer().then(function (buf) { return lib.getDocument({ data: buf }).promise; });
  }).then(function (pdf) {
    var n = Math.min(pdf.numPages, 15), chu = [], p = Promise.resolve();
    for (var i = 1; i <= n; i++) (function (i) {
      p = p.then(function () {
        qzBao_(file.name + ': trang ' + i + '/' + n);
        return pdf.getPage(i).then(function (tr) {
          return tr.getTextContent().then(function (tc) {
            var dong = {};
            tc.items.forEach(function (it) {
              var y = Math.round(it.transform[5] / 3);
              (dong[y] = dong[y] || []).push({ x: it.transform[4], w: it.width || 0, c: Math.abs(it.transform[0]) || 10, s: it.str });
            });
            /* PDF tiếng Việt hay tách dấu thành mẩu riêng: chỉ chèn dấu cách khi hai mẩu cách nhau thật */
            var t = Object.keys(dong).map(Number).sort(function (a, b) { return b - a; }).map(function (y) {
              var ds = dong[y].sort(function (a, b) { return a.x - b.x; }), ra = '', sau = null;
              ds.forEach(function (o) {
                if (sau && o.x - sau > o.c * 0.18 && !/\s$/.test(ra)) ra += ' ';
                ra += o.s; sau = Math.max(sau || 0, o.x + o.w);
              });
              return ra.normalize('NFC');
            }).join('\n');
            if (t.replace(/\s/g, '').length > 20) { chu.push(t); return; }
            var vp = tr.getViewport({ scale: 2.5 }), c = document.createElement('canvas');
            c.width = vp.width; c.height = vp.height;
            return tr.render({ canvasContext: c.getContext('2d'), viewport: vp }).promise.then(function () { try { qzDenTrang_(c.getContext('2d'), c.width, c.height); } catch (e) { } return qzOcr_(c, file.name + ' trang ' + i); }).then(function (t2) { chu.push(t2); });
          });
        });
      });
    })(i);
    return p.then(function () { return qzDocChu_(chu.join('\n')); });
  });
}

function qzDocExcel_(file) {
  return qzTaiJs_(QZ_CDN + 'xlsx@0.18.5/dist/xlsx.full.min.js', 'XLSX').then(function (X) {
    return file.arrayBuffer().then(function (buf) {
      var wb = X.read(buf, { type: 'array' }), bang = wb.SheetNames.map(function (t) { return X.utils.sheet_to_json(wb.Sheets[t], { header: 1, raw: false, defval: '' }); });
      /* báo cáo Wayground/Quizizz có nhiều trang (Overview, Participant Data…): lấy trang có cột tên + điểm trước */
      var ra = [], loi = null;
      bang.forEach(function (h) { if (ra.length) return; try { ra = qzDocBang_(h, true); } catch (e) { loi = loi || e; } });
      if (!ra.length && loi) throw loi;
      bang.forEach(function (h) { if (!ra.length) ra = qzDocBang_(h); });
      return ra;
    });
  });
}

function qzDocFile_(file) {
  var ten = String(file.name || '').toLowerCase();
  if (/\.(xlsx|xls|ods)$/.test(ten)) return qzDocExcel_(file);
  if (/\.csv$/.test(ten) || /\.txt$/.test(ten)) return file.text().then(function (t) {
    var tach = /\t/.test(t) ? '\t' : (/;/.test(t.split('\n')[0] || '') ? ';' : ',');
    return /\.csv$/.test(ten) ? qzDocBang_(t.split(/\r?\n/).map(function (l) { return l.split(tach).map(function (c) { return c.replace(/^"|"$/g, ''); }); })) : qzDocChu_(t);
  });
  if (/\.pdf$/.test(ten) || file.type === 'application/pdf') return qzDocPdf_(file);
  if (String(file.type).indexOf('image') === 0 || /\.(png|jpe?g|webp|heic|heif|gif|bmp)$/.test(ten)) return qzChuanAnh_(file).then(function (c) { return qzOcr_(c, file.name); }).then(qzDocChu_);
  return Promise.reject(new Error('Chưa đọc được loại file ' + file.name + '. Dùng ảnh, PDF, Excel hoặc CSV.'));
}

/* ---------- Màn Quiz ---------- */
function gvVeQuiz_() {
  var h = gvTop_('Cộng điểm', 'gvSelQ') + gvCdChon_('quiz') +
    '<div class="card"><p class="muted small" style="margin:0 0 10px">Chọn <b>ảnh chụp</b>, <b>PDF</b> hoặc file <b>Excel / CSV</b> bảng kết quả quiz (quiz.com, Playground, Kahoot…), chọn được nhiều ảnh một lúc. ' +
    'App đọc tên và điểm ngay trên máy, cô soát lại rồi cộng điểm lớp cho các em đạt ngưỡng.</p>' +
    '<label class="gv-nut gv-file qz-file">📷 Chọn ảnh / PDF / Excel<input type="file" id="qzFile" accept="image/*,.pdf,.xlsx,.xls,.csv,.txt" multiple class="hide"></label>' +
    '<div id="qzTien" class="muted small qz-tien hide"></div>' +
    '<textarea id="qzTxt" class="inp gv-ta qz-ta" placeholder="Hoặc dán bảng kết quả vào đây, mỗi dòng một bạn: tên rồi điểm (vd: Gia Bảo 8/10, Minh Anh 7450, An 85%)…"></textarea>' +
    '<input id="qzTen" class="inp" maxlength="60" placeholder="Tên quiz (không bắt buộc), vd: Ôn tập ánh sáng" value="' + esc(QZ.ten || '') + '">' +
    '<button class="btn" id="qzDoc" style="margin-top:10px">Đọc kết quả</button></div><div id="qzKq"></div>';
  $('app').innerHTML = h;
  gvGanLop_('gvSelQ', function () { QZ.r = null; gvVeQuiz_(); });
  if (QZ.r && QZ.lop === GVS.lop) { $('qzTxt').value = QZ.nguon || ''; qzVeBang_(); }
  $('qzTen').oninput = function () { QZ.ten = this.value; };
  $('qzFile').onchange = function () {
    var fs = Array.prototype.slice.call(this.files || []); if (!fs.length) return;
    var moiNhat = 0; fs.forEach(function (f) { if (f.lastModified > moiNhat) moiNhat = f.lastModified; });
    QZ.ngayFile = moiNhat ? gvNgayIso_(new Date(moiNhat)) : '';
    var tat = [], p = Promise.resolve(), b = $('qzDoc');
    b.disabled = true;
    fs.forEach(function (f) { p = p.then(function () { qzBao_('Đang đọc ' + f.name + '…'); return qzDocFile_(f).then(function (ds) { tat = tat.concat(ds); }); }); });
    p.then(function () {
      b.disabled = false; qzBao_('');
      if (!tat.length) { toast('Chưa đọc được tên và điểm nào. Thử ảnh rõ hơn hoặc dán chữ.'); return; }
      QZ.gop = {}; tat.forEach(function (x) { if (x.gop || x.soLuot > 1 || x.soCau) QZ.gop[x.ten.toLowerCase()] = { gop: x.gop || 0, soLuot: x.soLuot || 1, soCau: x.soCau || 0, lam: x.lam || 0 }; });
      $('qzTxt').value = tat.map(function (x) { return x.ten + '  ' + (x.toiDa === 100 ? x.diem + '%' : x.diem + (x.toiDa ? '/' + x.toiDa : '')); }).join('\n');
      $('qzTxt').dataset.tuFile = '1';
      toast('Đã đọc ' + tat.length + ' dòng, cô soát lại ô chữ rồi bấm Đọc kết quả');
      qzGuiDoc_();
    }, function (e) { b.disabled = false; qzBao_(''); gvLoi_(e); });
    this.value = '';
  };
  $('qzTxt').oninput = function () { if (this.dataset.tuFile) delete this.dataset.tuFile; else { QZ.ngayFile = ''; QZ.gop = {}; } };
  $('qzDoc').onclick = qzGuiDoc_;
}

function qzGuiDoc_() {
  var nd = $('qzTxt').value, ds = qzDocChu_(nd);
  if (!ds.length) { toast('Chưa thấy dòng nào có tên và điểm.'); return; }
  if (!GVS.lop) { toast('Chưa có lớp.'); return; }
  var b = $('qzDoc'); b.disabled = true; b.textContent = 'Đang ghép tên…';
  gvGoi_('gvQuizDoc', [GVS.lop, ds, { ngayFile: QZ.ngayFile || '' }]).then(function (r) {
    QZ.r = r; QZ.lop = GVS.lop; QZ.nguon = nd; QZ.xong = !!r.daNhap;
    QZ.theo = r.dong.every(function (x) { return x.toiDa > 0; }) ? 'rieng' : (QZ.theo === 'rieng' ? 'cao' : QZ.theo);
    b.disabled = false; b.textContent = 'Đọc kết quả';
    qzVeBang_();
    var k = $('qzKq'); if (k) k.scrollIntoView({ block: 'start', behavior: 'smooth' });
  }, function (e) { b.disabled = false; b.textContent = 'Đọc kết quả'; gvLoi_(e); });
}

function qzPt_(diem, toiDa, mau) {
  var m = toiDa > 0 ? toiDa : mau;
  return m > 0 ? Math.min(100, Math.round(diem / m * 1000) / 10) : 0;
}

function qzVeBang_() {
  var r = QZ.r, kq = $('qzKq'); if (!kq || !r) return;
  var hs = (r.dsHs || []).map(function (x) { return { ma: x.ma, ten: x.ten, hoTen: x.ten, goi: x.tenGoi || '' }; });
  var tenCua = function (ma) { for (var i = 0; i < hs.length; i++) if (hs[i].ma === ma) return hs[i].ten; return ''; };
  var coRieng = r.dong.some(function (x) { return x.toiDa > 0; }), tatRieng = r.dong.every(function (x) { return x.toiDa > 0; });
  var maxDiem = Math.max(1, Math.min(10, r.diemToiDa || 5));
  var h = gvDsGoiY_('qzDs', hs.map(function (x) { return { ten: x.ten, hoTen: x.goi && x.goi !== x.ten ? x.goi : '' }; }));
  if (QZ.xong) h += '<div class="warn">⚠️ Bảng kết quả này đã được cộng điểm rồi, không cộng lại được.</div>';
  else {
    var rr = JSON.parse(JSON.stringify(r)); (rr.buoi || []).forEach(function (b) { b.coZoom = false; });
    h += gvOBuoiZoom_(rr).replace('Chat của buổi', 'Quiz của buổi').replace(/App chọn sẵn [^<]*\./, 'App chọn sẵn ' + (r.theo === 'file' ? 'theo ngày chụp / lưu file' : 'buổi gần nhất') + '.');
  }
  h += '<div class="card qz-chinh">' +
    '<div class="qz-hang"><b>Ngưỡng đạt</b><div class="qz-chips">' + [60, 75].map(function (n) {
      return '<button type="button" class="gv-nut' + (QZ.nguong === n ? ' on' : '') + '" data-qzng="' + n + '">' + n + '%</button>';
    }).join('') + '<label class="qz-khac">khác <input type="number" id="qzNg" class="inp" min="1" max="100" step="1" value="' + (QZ.nguong === 60 || QZ.nguong === 75 ? '' : QZ.nguong) + '" placeholder="%"></label></div></div>' +
    '<div class="qz-hang"><b>Mỗi em đạt được cộng</b><div class="qz-chips"><button type="button" class="gv-nut" data-qzc="-1">−</button><b id="qzCong" class="qz-cong">+' + QZ.cong + '</b><button type="button" class="gv-nut" data-qzc="1">+</button><span class="muted small">điểm lớp</span></div></div>' +
    (tatRieng ? '<p class="muted small" style="margin:6px 0 0">Tính % theo số câu đúng / tổng số câu của từng bạn.</p>' :
      '<div class="qz-hang"><b>Tính % theo</b><div class="qz-chips">' +
      '<button type="button" class="gv-nut' + (QZ.theo !== 'so' ? ' on' : '') + '" data-qzt="cao">bạn điểm cao nhất</button>' +
      '<button type="button" class="gv-nut' + (QZ.theo === 'so' ? ' on' : '') + '" data-qzt="so">điểm tối đa của đề</button>' +
      '<input type="number" id="qzTd" class="inp qz-td' + (QZ.theo === 'so' ? '' : ' hide') + '" min="1" step="any" placeholder="vd 10 hoặc 10000" value="' + (QZ.toiDaChung || '') + '"></div>' +
      (coRieng ? '<p class="muted small" style="margin:6px 0 0">Dòng có dạng 8/10 hoặc 85% vẫn tính theo chính dòng đó.</p>' : '') + '</div>') +
    '</div>';
  h += '<p class="muted small">Ghép tên trong quiz với học sinh (app tự nhớ cho lần sau, dùng chung với chat Zoom). Sửa được cả điểm nếu app đọc nhầm. Bỏ trống ô học sinh = không cộng.</p><div class="gv-zl qz-ds">';
  r.dong.forEach(function (x, i) {
    var cg = x.cachGhep === 'nho' ? '<em class="gv-cg">đã nhớ</em>' : (x.cachGhep === 'ten' ? '<em class="gv-cg">khớp tên</em>' : '<em class="gv-cg chua">chưa ghép</em>');
    var gl = (QZ.gop || {})[String(x.ten).toLowerCase()], ghiGop = gl && (gl.gop || gl.soLuot > 1) ? '<em class="gv-cg qz-gop">' + (gl.gop ? 'cộng ' + gl.gop + ' lượt làm dở' : gl.soLuot + ' lượt, lấy lượt tốt nhất') + '</em>' : '';
    /* em bỏ quá 40% số câu (thường do mạng yếu, bị văng) → gợi ý gửi lời nhắn riêng hiện ở màn Tôi của em */
    var chua = gl && gl.soCau ? gl.soCau - gl.lam : 0, canNhan = chua > 0 && chua > gl.soCau * 0.4;
    var oNhan = canNhan ? '<label class="qz-nhan"><input type="checkbox" class="qz-nhan-c"' + (QZ.xong ? ' disabled' : ' checked') + ' data-chua="' + chua + '" data-so="' + gl.soCau + '"> 📩 Nhắn em: ' + chua + '/' + gl.soCau + ' câu chưa làm, tìm chỗ mạng khỏe hơn</label>' : '';
    h += '<div class="gv-zr qz-r" data-i="' + i + '"><div class="gv-zt"><b>' + esc(x.ten) + '</b>' + cg + ghiGop + '</div>' +
      '<div class="qz-o"><div class="gv-zten"><input class="inp gv-zs" list="qzDs" placeholder="Gõ tên học sinh…" autocomplete="off" value="' + esc(tenCua(x.ma)) + '" data-ma="' + esc(x.ma || '') + '" data-da-nho="' + esc(x.ma || '') + '"><em class="gv-zk"></em></div>' +
      '<label class="qz-diem"><input class="inp qz-d" type="number" min="0" step="any" value="' + x.diem + '">' + (x.toiDa === 100 ? '<span>%</span>' : x.toiDa ? '<span>/ ' + x.toiDa + '</span>' : '') + '</label>' +
      '<span class="qz-pt"></span><span class="qz-kq"></span></div>' + oNhan + '</div>';
  });
  h += '</div><div class="gv-zf"><span id="qzN" class="muted"></span><button class="btn" id="qzG"' + (QZ.xong ? ' disabled' : '') + '>➕ Cộng điểm</button></div>';
  kq.innerHTML = h;
  var hang = kq.querySelectorAll('.qz-r');
  Array.prototype.forEach.call(kq.querySelectorAll('.gv-zs'), function (inp) {
    var k = inp.parentNode.querySelector('.gv-zk');
    var khop = function () {
      var v = inp.value.trim();
      if (!v) { inp.dataset.ma = ''; k.textContent = '— bỏ qua'; k.className = 'gv-zk'; return; }
      var e = gvTimEm_(v, hs);
      if (e && e.ma) { inp.dataset.ma = e.ma; k.textContent = '✓ ' + (e.ten === v ? '' : e.ten); k.className = 'gv-zk ok'; }
      else { inp.dataset.ma = ''; k.textContent = e && e.trung ? '⚠️ trùng ' + e.trung.length + ' em' : '⚠️ không thấy'; k.className = 'gv-zk loi'; }
    };
    inp.oninput = function () { khop(); tinh(); };
    inp.onchange = function () { var e = gvTimEm_(inp.value, hs); if (e && e.ma) inp.value = e.ten; khop(); gvNhoTen_(inp); tinh(); };
    if (QZ.xong) inp.disabled = true;
    khop();
  });
  Array.prototype.forEach.call(kq.querySelectorAll('.qz-d'), function (x) { x.oninput = tinh; if (QZ.xong) x.disabled = true; });
  Array.prototype.forEach.call(kq.querySelectorAll('[data-qzng]'), function (b) {
    b.onclick = function () { QZ.nguong = Number(b.dataset.qzng); $('qzNg').value = ''; Array.prototype.forEach.call(kq.querySelectorAll('[data-qzng]'), function (o) { o.classList.toggle('on', o === b); }); tinh(); };
  });
  $('qzNg').oninput = function () {
    var v = Math.round(Number(this.value)); if (!(v >= 1 && v <= 100)) return;
    QZ.nguong = v; Array.prototype.forEach.call(kq.querySelectorAll('[data-qzng]'), function (o) { o.classList.toggle('on', Number(o.dataset.qzng) === v); }); tinh();
  };
  Array.prototype.forEach.call(kq.querySelectorAll('[data-qzc]'), function (b) {
    b.onclick = function () { QZ.cong = Math.max(1, Math.min(maxDiem, QZ.cong + Number(b.dataset.qzc))); $('qzCong').textContent = '+' + QZ.cong; tinh(); };
  });
  Array.prototype.forEach.call(kq.querySelectorAll('[data-qzt]'), function (b) {
    b.onclick = function () {
      QZ.theo = b.dataset.qzt;
      Array.prototype.forEach.call(kq.querySelectorAll('[data-qzt]'), function (o) { o.classList.toggle('on', o === b); });
      $('qzTd').classList.toggle('hide', QZ.theo !== 'so'); if (QZ.theo === 'so') $('qzTd').focus(); tinh();
    };
  });
  if ($('qzTd')) $('qzTd').oninput = function () { QZ.toiDaChung = Number(this.value) || 0; tinh(); };
  function lay() {
    var diem = [], cao = 0;
    Array.prototype.forEach.call(hang, function (e) { var d = Number(e.querySelector('.qz-d').value) || 0; diem.push(d); });
    r.dong.forEach(function (x, i) { if (!(x.toiDa > 0) && diem[i] > cao) cao = diem[i]; });
    var mau = QZ.theo === 'so' ? (QZ.toiDaChung || 0) : cao;
    var o = [];
    Array.prototype.forEach.call(hang, function (e, i) {
      var x = r.dong[i], pt = qzPt_(diem[i], x.toiDa, mau), dat = pt >= QZ.nguong && (x.toiDa > 0 || mau > 0);
      var ma = e.querySelector('.gv-zs').dataset.ma;
      e.querySelector('.qz-pt').textContent = (x.toiDa > 0 || mau > 0) ? pt + '%' : '–';
      var kqo = e.querySelector('.qz-kq');
      kqo.textContent = dat ? (ma ? '+' + QZ.cong : 'đạt · chưa ghép') : 'chưa đạt';
      kqo.className = 'qz-kq ' + (dat ? (ma ? 'ok' : 'loi') : '');
      e.classList.toggle('qz-dat', dat);
      if (dat && ma) o.push({ ten: x.ten, ma: ma, diem: QZ.cong, pt: pt });
    });
    return o;
  }
  function layNhan() {
    var o = [], tenQ = ($('qzTen') && $('qzTen').value.trim()) || QZ.ten || '';
    Array.prototype.forEach.call(hang, function (e) {
      var c = e.querySelector('.qz-nhan-c'), ma = e.querySelector('.gv-zs').dataset.ma;
      if (!c || !c.checked || !ma) return;
      var pt = e.querySelector('.qz-pt').textContent.replace('%', '') || '0';
      o.push({ ma: ma, noiDung: 'Bài quiz' + (tenQ ? ' "' + tenQ + '"' : '') + ' vừa rồi con làm đạt ' + pt + '%, ' + c.dataset.chua + '/' + c.dataset.so +
        ' câu còn lại chưa làm, con để ý tìm vị trí mạng khỏe hơn để tham gia quiz cùng với lớp nhé.' });
    });
    return o;
  }
  Array.prototype.forEach.call(kq.querySelectorAll('.qz-nhan-c'), function (c) { c.onchange = function () { tinh(); }; });
  function tinh() {
    var l = lay(), trung = {}, coTrung = false, sn = layNhan().length;
    l.forEach(function (x) { if (trung[x.ma]) coTrung = true; trung[x.ma] = 1; });
    $('qzN').textContent = (QZ.theo === 'so' && !QZ.toiDaChung && !r.dong.every(function (x) { return x.toiDa > 0; })) ? 'Nhập điểm tối đa của đề' :
      (coTrung ? '⚠️ Có em bị ghép hai lần' : 'Sẽ cộng +' + QZ.cong + ' cho ' + l.length + ' em đạt từ ' + QZ.nguong + '%' + (sn ? ' · nhắn ' + sn + ' em bỏ nhiều câu' : ''));
    return l;
  }
  tinh();
  $('qzG').onclick = function () {
    var l = tinh(), nh = layNhan(); if (!l.length && !nh.length) { toast('Chưa có em nào đạt ngưỡng (hoặc chưa ghép tên).'); return; }
    var nb = gvLayBuoiZoom_(r);
    if (nb.loi) { toast(nb.loi); return; }
    if (!confirm((l.length ? 'Cộng +' + QZ.cong + ' điểm lớp cho ' + l.length + ' em đạt từ ' + QZ.nguong + '%' : 'Không em nào đạt ngưỡng') +
      (nh.length ? ', gửi lời nhắn cho ' + nh.length + ' em bỏ nhiều câu' : '') + ' (buổi ' + gvNgayNgan_(nb.ngay) + ')?')) return;
    var b = $('qzG'); b.disabled = true; b.textContent = 'Đang ghi…';
    gvGoi_('gvQuizGhi', [GVS.lop, r.maBam, l, nb.ngay, { ten: ($('qzTen') && $('qzTen').value) || QZ.ten || '', nguong: QZ.nguong, nhan: nh }]).then(function (kqG) {
      QZ.xong = true; QZ.ten = ''; toast('✅ Đã cộng điểm quiz cho ' + l.length + ' em' + (kqG && kqG.soNhan ? ', nhắn ' + kqG.soNhan + ' em' : '')); GVS.du = null; GVS.ls = null; qzVeBang_();
    }, function (e) { b.disabled = false; b.textContent = '➕ Cộng điểm'; gvLoi_(e); });
  };
}
