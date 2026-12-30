/* ===== Giáo viên: tải bảng đúng / sai của đề cô giao ra file Excel (.xlsx), không cần thư viện ngoài.
   Mỗi câu 1 hàng, mỗi học sinh 1 cột, ô ghi ✓ / ✗ / – . ===== */
function xlCot_(n) { var s = ''; n++; while (n > 0) { var m = (n - 1) % 26; s = String.fromCharCode(65 + m) + s; n = (n - m - 1) / 26; } return s; }
function xlChu_(v) { return String(v).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
function xlCrc_(b) { var c = -1; for (var i = 0; i < b.length; i++) { c ^= b[i]; for (var k = 0; k < 8; k++) c = (c >>> 1) ^ (0xEDB88320 & -(c & 1)); } return (c ^ -1) >>> 0; }
function xlZip_(tep) {
  var enc = new TextEncoder(), phan = [], muc = [], vt = 0;
  var so = function (a) { var o = []; a.forEach(function (x) { for (var i = 0; i < x[1]; i++) o.push((x[0] >>> (8 * i)) & 255); }); return new Uint8Array(o); };
  tep.forEach(function (t) {
    var ten = enc.encode(t[0]), du = enc.encode(t[1]), crc = xlCrc_(du);
    var dau = so([[0x04034b50, 4], [20, 2], [0x0800, 2], [0, 2], [0, 2], [33, 2], [crc, 4], [du.length, 4], [du.length, 4], [ten.length, 2], [0, 2]]);
    muc.push(so([[0x02014b50, 4], [20, 2], [20, 2], [0x0800, 2], [0, 2], [0, 2], [33, 2], [crc, 4], [du.length, 4], [du.length, 4], [ten.length, 2], [0, 2], [0, 2], [0, 2], [0, 2], [0, 4], [vt, 4]]), ten);
    phan.push(dau, ten, du); vt += dau.length + ten.length + du.length;
  });
  var dai = muc.reduce(function (s, x) { return s + x.length; }, 0);
  return phan.concat(muc, [so([[0x06054b50, 4], [0, 2], [0, 2], [tep.length, 2], [tep.length, 2], [dai, 4], [vt, 4], [0, 2]])]);
}
/** hang: mảng các hàng, mỗi ô là chữ hoặc số. Kiểu ô: hàng tiêu đề đậm, ✓ xanh, ✗ đỏ. */
function xlTaoXlsx_(hang, soDau, soCot) {
  var kieu = function (v, r, c) { return r < soDau ? 1 : c === 1 ? 0 : v === '✓' ? 2 : v === '✗' ? 3 : v === '–' || v === '◐' ? 4 : 0; };
  var rows = hang.map(function (h, r) {
    return '<row r="' + (r + 1) + '">' + h.map(function (v, c) {
      var o = ' r="' + xlCot_(c) + (r + 1) + '" s="' + kieu(v, r, c) + '"';
      return typeof v === 'number' ? '<c' + o + '><v>' + v + '</v></c>' : '<c' + o + ' t="inlineStr"><is><t xml:space="preserve">' + xlChu_(v) + '</t></is></c>';
    }).join('') + '</row>';
  }).join('');
  var n = hang[0].length, x = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>', ns = 'http:/' + '/schemas.openxmlformats.org';
  var to = function (mau) { return '<fill><patternFill patternType="solid"><fgColor rgb="' + mau + '"/><bgColor indexed="64"/></patternFill></fill>'; };
  var font = function (dam, mau) { return '<font>' + (dam ? '<b/>' : '') + '<sz val="11"/>' + (mau ? '<color rgb="' + mau + '"/>' : '') + '<name val="Calibri"/></font>'; };
  var xf = function (f, nen, ngang) { return '<xf numFmtId="0" fontId="' + f + '" fillId="' + nen + '" borderId="0" xfId="0" applyFont="1" applyFill="1" applyAlignment="1"><alignment vertical="top" wrapText="1"' + (ngang ? ' horizontal="center"' : '') + '/></xf>'; };
  return xlZip_([
    ['[Content_Types].xml', x + '<Types xmlns="' + ns + '/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>'],
    ['_rels/.rels', x + '<Relationships xmlns="' + ns + '/package/2006/relationships"><Relationship Id="rId1" Type="' + ns + '/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>'],
    ['xl/workbook.xml', x + '<workbook xmlns="' + ns + '/spreadsheetml/2006/main" xmlns:r="' + ns + '/officeDocument/2006/relationships"><sheets><sheet name="Đúng sai" sheetId="1" r:id="rId1"/></sheets></workbook>'],
    ['xl/_rels/workbook.xml.rels', x + '<Relationships xmlns="' + ns + '/package/2006/relationships"><Relationship Id="rId1" Type="' + ns + '/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="' + ns + '/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>'],
    ['xl/styles.xml', x + '<styleSheet xmlns="' + ns + '/spreadsheetml/2006/main"><fonts count="4">' + font() + font(1) + font(1, 'FF1E7B34') + font(1, 'FFC62828') + '</fonts><fills count="6"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill>' + to('FFE7DDF2') + to('FFE6F4EA') + to('FFFCE8E6') + to('FFF3F3F3') + '</fills><borders count="1"><border/></borders><cellStyleXfs count="1"><xf/></cellStyleXfs><cellXfs count="5">' + xf(0, 0) + xf(1, 2) + xf(2, 3, 1) + xf(3, 4, 1) + xf(0, 5, 1) + '</cellXfs></styleSheet>'],
    ['xl/worksheets/sheet1.xml', x + '<worksheet xmlns="' + ns + '/spreadsheetml/2006/main"><sheetViews><sheetView workbookViewId="0"><pane xSplit="' + soCot + '" ySplit="' + soDau + '" topLeftCell="' + xlCot_(soCot) + ' + (soDau + 1) + '" activePane="bottomRight" state="frozen"/></sheetView></sheetViews><cols><col min="1" max="1" width="6" customWidth="1"/><col min="2" max="2" width="60" customWidth="1"/><col min="3" max="3" width="24" customWidth="1"/><col min="4" max="4" width="12" customWidth="1"/>' + (n > 4 ? '<col min="5" max="' + n + '" width="16" customWidth="1"/>' : '') + '</cols><sheetData>' + rows + '</sheetData></worksheet>']
  ]);
}
/** k = kết quả gvGiaoDeKq → các hàng của bảng, giống tab "Time Data" của Wayground: mỗi câu 1 hàng, mỗi học sinh 1 cột. */
function xlBangDe_(k) {
  var cau = k.cau || [], em = k.em;
  var hang = [['#', 'Câu hỏi', 'Bài', 'Tỉ lệ đúng'].concat(em.map(function (e) { return e.ten; }))];
  cau.forEach(function (c, i) {
    var d = 0, lam = 0;
    var o = em.map(function (e) {
      var b = e.bai, v = b && b.ct[c.maCau];
      if (b) lam++;
      if (!v || !v[0]) return '–';
      if (v[1] >= 1) { d++; return '✓'; }
      return v[1] > 0 ? '◐' : '✗';
    });
    hang.push([i + 1, c.de, c.bai || '', lam ? Math.round(d / lam * 100) + '%' : ''].concat(o));
  });
  var tong = function (ten, lay) { hang.push(['', ten, '', ''].concat(em.map(lay))); };
  var dem = function (e, loai) {
    return cau.filter(function (c) { var v = e.bai && e.bai.ct[c.maCau]; return (!v || !v[0] ? 'trong' : v[1] >= 1 ? 'dung' : 'sai') === loai; }).length;
  };
  tong('Số câu đúng', function (e) { return dem(e, 'dung'); });
  tong('Số câu sai', function (e) { return dem(e, 'sai'); });
  tong('Không làm', function (e) { return dem(e, 'trong'); });
  tong('Điểm (thang 10)', function (e) { return e.diemCao == null ? 'Chưa làm' : e.diemCao; });
  tong('Lớp', function (e) { return e.lop; });
  return hang;
}
function xlTaiDe_(k) {
  var a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob(xlTaoXlsx_(xlBangDe_(k), 1, 2), { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }));
  a.download = (k.ma + ' ' + k.ten).replace(/[\\/:*?"<>|]+/g, ' ').trim().slice(0, 80) + '.xlsx';
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(function () { URL.revokeObjectURL(a.href); }, 60000);
}
