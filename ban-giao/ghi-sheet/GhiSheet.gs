/* Ghi điểm từ App Học Tập vào Google Sheet lớp. Dán vào một dự án Apps Script riêng (script.google.com),
   đặt Script property KHOA, rồi Triển khai dạng "Ứng dụng web" (chạy bằng tôi, ai cũng truy cập được).
   Chỉ điền ô CÒN TRỐNG ở cột BTVN / kiểm tra 15p / 50p của tab tháng; không xoá, không đè. */

function doPost(e) {
  var kq;
  try {
    var b = JSON.parse(e.postData.contents);
    var khoa = PropertiesService.getScriptProperties().getProperty('KHOA');
    if (!khoa || khoa.length < 16 || b.khoa !== khoa) throw new Error('Sai khoá ghi Sheet.');
    var lock = LockService.getScriptLock();
    lock.waitLock(20000);
    try { kq = ghiDiem_(b); } finally { lock.releaseLock(); }
  } catch (err) { kq = { loi: err.message }; }
  return ContentService.createTextOutput(JSON.stringify(kq)).setMimeType(ContentService.MimeType.JSON);
}

function gon_(v) { return String(v == null ? '' : v).normalize('NFC').replace(/\s+/g, ' ').trim().toLowerCase(); }
function td_(v) { return gon_(v).toUpperCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/Đ/g, 'D'); }

/** Số thứ tự thứ Hai đầu tuần (để so 2 ngày có cùng tuần không). */
function tuan_(nam, thang, ngay) { var t = Date.UTC(nam, thang - 1, ngay) / 86400000; return t - (t + 3) % 7; }

/** Cột số mấy cho đề giao ngày "yyyy-mm-dd": buổi có ngày học (hàng ngày của mục Điểm danh) cùng tuần; không có thì tuần thứ mấy trong tháng. */
function cotTheoTuan_(v, ngay) {
  var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(ngay || ''));
  if (!m) throw new Error('Không rõ ngày giao đề, hãy nhập số cột.');
  for (var i = 1; i < Math.min(v.length, 10); i++) {
    var r = v[i].map(td_);
    if (r.indexOf('TEN') < 0 || r.indexOf('HO') < 0) continue;
    var g = v[i - 1], s = v[i + 1] || [], trongDD = false, dich = tuan_(+m[1], +m[2], +m[3]);
    for (var c = 0; c < v[i].length; c++) {
      var gt = td_(g[c]);
      if (gt) trongDD = gt.indexOf('DIEM DANH') >= 0;
      var d = /^\s*(\d{1,2})\/(\d{1,2})/.exec(String(s[c] || ''));
      if (trongDD && d && /^\d+$/.test(r[c]) && tuan_(+m[1], +d[2], +d[1]) === dich) return { n: Number(r[c]), cach: 'buổi ' + d[1] + '/' + d[2] };
    }
    break;
  }
  return { n: Math.ceil(+m[3] / 7), cach: 'tuần thứ ' + Math.ceil(+m[3] / 7) + ' của tháng, Sheet chưa ghi ngày học tuần này' };
}

/** Tìm cột điểm "số n" của nhóm (btvn | kt15 | kt50) và các dòng học sinh. v = mảng 2 chiều chữ hiển thị. */
function timCot_(v, loai, n) {
  var hRow = -1, i, c;
  for (i = 0; i < Math.min(v.length, 10); i++) {
    var r = v[i].map(td_);
    if (r.indexOf('TEN') >= 0 && r.indexOf('HO') >= 0) { hRow = i; break; }
  }
  if (hRow < 1) throw new Error('Không thấy dòng tiêu đề Họ/Tên.');
  var g = v[hRow - 1], h = v[hRow], s = v[hRow + 1] || [], nhom = '', cot = -1, ho = -1, ten = -1;
  for (c = 0; c < h.length; c++) {
    var t = td_(h[c]);
    if (t === 'HO') ho = c; else if (t === 'TEN') ten = c;
    var gt = td_(g[c]);
    if (gt) {
      nhom = gt.indexOf('DIEM DANH') >= 0 || gt.indexOf('VO GHI') >= 0 || gt.indexOf('THAI DO') >= 0 || gt.indexOf('QUIZ') >= 0 || gt.indexOf('QIUIZ') >= 0 ? ''
        : gt.indexOf('BAI TAP') >= 0 ? 'btvn' : gt.indexOf('15P') >= 0 ? 'kt15' : gt.indexOf('50P') >= 0 ? 'kt50' : '';
    }
    if (cot < 0 && nhom === loai && /^\d+$/.test(t) && Number(t) === n) cot = c;
  }
  if (cot < 0) throw new Error('Không thấy cột số ' + n + ' của mục này.');
  var hs = [];
  for (i = hRow + 2; i < v.length; i++) if (gon_(v[i][ten])) hs.push({ dong: i + 1, ten: gon_(v[i][ho] + ' ' + v[i][ten]) });
  return { cot: cot + 1, hs: hs, ghiChu: loai === 'btvn' && /^\d/.test(String(s[cot] || '').trim()) ? 'hạn ' + String(s[cot]).trim() : '' };
}

/** b = {file, tab, loai, n (0 = tự tính theo ngay), ngay, diem:[{ten, diem (thang 10)}], thu}. thu = chỉ xem trước. */
function ghiDiem_(b) {
  if (!/^T\d{1,2}_\d{4}$/.test(b.tab) || !/^(btvn|kt15|kt50)$/.test(b.loai)) throw new Error('Yêu cầu không hợp lệ.');
  var sh = SpreadsheetApp.openById(b.file).getSheetByName(b.tab);
  if (!sh) throw new Error('Sheet không có tab ' + b.tab + '.');
  var vung = sh.getDataRange(), v = vung.getDisplayValues(), f = vung.getFormulas(), dd = vung.getNumberFormats();
  var chon = Number(b.n) ? { n: Number(b.n), cach: '' } : cotTheoTuan_(v, b.ngay);
  if (b.canNgay && chon.cach.indexOf('buổi') !== 0) throw new Error('Sheet chưa ghi ngày học của tuần giao đề, chưa tự ghi.');
  var tim = timCot_(v, b.loai, chon.n);
  var dem = {}, dong = {};
  tim.hs.forEach(function (x) { dem[x.ten] = (dem[x.ten] || 0) + 1; dong[x.ten] = x.dong; });
  var kq = { ghi: [], coSan: [], khongKhop: [], ghiChu: tim.ghiChu, n: chon.n, cach: chon.cach };
  b.diem.forEach(function (d) {
    var t = gon_(d.ten), r = dong[t];
    if (dem[t] !== 1) { kq.khongKhop.push(d.ten); return; }
    var i = r - 1, j = tim.cot - 1;
    if (String(v[i][j]).trim() || f[i][j]) { kq.coSan.push(d.ten + ' (' + v[i][j] + ')'); return; }
    var so = b.loai === 'btvn' ? Math.round(d.diem * 10) : Math.round(d.diem * 10) / 10;
    var phanTram = b.loai === 'btvn' && String(dd[i][j]).indexOf('%') >= 0;
    if (!b.thu) sh.getRange(r, tim.cot).setValue(phanTram ? so / 100 : so);
    kq.ghi.push(d.ten + ': ' + String(so).replace('.', ',') + (b.loai === 'btvn' ? '%' : ''));
  });
  return kq;
}
