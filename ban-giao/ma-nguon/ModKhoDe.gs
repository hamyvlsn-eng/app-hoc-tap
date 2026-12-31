/* ================= Mô-đun K (v0.9): Kho đề theo chương trình KHTN 6–9 =================
   - Mục lục SGK Khoa học tự nhiên 6, 7, 8, 9 bộ Kết nối tri thức, tách Vật lý / Hoá học / Sinh học
     (chương "Mở đầu" thuộc cả 3 môn). Dùng cho dropdown Lớp → Môn → Chương → Bài.
   - NganHangCau thêm cột Lop, Mon, Bai (cột Chuong giữ tên chương).
   - Tab BoDe: MaBoDe, Ten, Lop, Mon, DsMaCau, GiaoVien, TaoLuc, Nguon, Bat.
   - Tìm câu theo từ khoá (không dấu, mọi từ phải có), chọn câu → bộ đề.
   - Đọc file Word .docx → chữ theo mẫu [TN]/[DS]/[TLN] (xem docxXmlSangMau_) → giáo viên xem lại → lưu. */

var KD_MON = ['Vật lý', 'Hoá học', 'Sinh học'];

/* m: 'C' = chung cả 3 môn, 'L' = Vật lý, 'H' = Hoá học, 'S' = Sinh học */
var CT_KHTN = {
  6: [
    ['C', 'Chương I. Mở đầu về Khoa học tự nhiên', ['Bài 1. Giới thiệu về Khoa học tự nhiên', 'Bài 2. An toàn trong phòng thực hành', 'Bài 3. Sử dụng kính lúp',
      'Bài 4. Sử dụng kính hiển vi quang học', 'Bài 5. Đo chiều dài', 'Bài 6. Đo khối lượng', 'Bài 7. Đo thời gian', 'Bài 8. Đo nhiệt độ']],
    ['H', 'Chương II. Chất quanh ta', ['Bài 9. Sự đa dạng của chất', 'Bài 10. Các thể của chất và sự chuyển thể', 'Bài 11. Oxygen. Không khí']],
    ['H', 'Chương III. Một số vật liệu, nguyên liệu, nhiên liệu, lương thực – thực phẩm thông dụng', ['Bài 12. Một số vật liệu', 'Bài 13. Một số nguyên liệu',
      'Bài 14. Một số nhiên liệu', 'Bài 15. Một số lương thực, thực phẩm']],
    ['H', 'Chương IV. Hỗn hợp. Tách chất ra khỏi hỗn hợp', ['Bài 16. Hỗn hợp các chất', 'Bài 17. Tách chất khỏi hỗn hợp']],
    ['S', 'Chương V. Tế bào', ['Bài 18. Tế bào – Đơn vị cơ bản của sự sống', 'Bài 19. Cấu tạo và chức năng các thành phần của tế bào', 'Bài 20. Sự lớn lên và sinh sản của tế bào',
      'Bài 21. Thực hành: Quan sát và phân biệt một số loại tế bào']],
    ['S', 'Chương VI. Từ tế bào đến cơ thể', ['Bài 22. Cơ thể sinh vật', 'Bài 23. Tổ chức cơ thể đa bào', 'Bài 24. Thực hành: Quan sát và mô tả cơ thể đơn bào, cơ thể đa bào']],
    ['S', 'Chương VII. Đa dạng thế giới sống', ['Bài 25. Hệ thống phân loại sinh vật', 'Bài 26. Khoá lưỡng phân', 'Bài 27. Vi khuẩn', 'Bài 28. Thực hành: Làm sữa chua và quan sát vi khuẩn',
      'Bài 29. Virus', 'Bài 30. Nguyên sinh vật', 'Bài 31. Thực hành: Quan sát nguyên sinh vật', 'Bài 32. Nấm', 'Bài 33. Thực hành: Quan sát các loại nấm', 'Bài 34. Thực vật',
      'Bài 35. Thực hành: Quan sát và phân biệt một số nhóm thực vật', 'Bài 36. Động vật', 'Bài 37. Thực hành: Quan sát và nhận biết một số nhóm động vật ngoài thiên nhiên',
      'Bài 38. Đa dạng sinh học', 'Bài 39. Tìm hiểu sinh vật ngoài thiên nhiên']],
    ['L', 'Chương VIII. Lực trong đời sống', ['Bài 40. Lực là gì?', 'Bài 41. Biểu diễn lực', 'Bài 42. Biến dạng của lò xo', 'Bài 43. Trọng lượng, lực hấp dẫn', 'Bài 44. Lực ma sát',
      'Bài 45. Lực cản của nước']],
    ['L', 'Chương IX. Năng lượng', ['Bài 46. Năng lượng và sự truyền năng lượng', 'Bài 47. Một số dạng năng lượng', 'Bài 48. Sự chuyển hoá năng lượng', 'Bài 49. Năng lượng hao phí',
      'Bài 50. Năng lượng tái tạo', 'Bài 51. Tiết kiệm năng lượng']],
    ['L', 'Chương X. Trái Đất và bầu trời', ['Bài 52. Chuyển động nhìn thấy của Mặt Trời. Thiên thể', 'Bài 53. Mặt Trăng', 'Bài 54. Hệ Mặt Trời', 'Bài 55. Ngân Hà']]
  ],
  7: [
    ['C', 'Mở đầu', ['Bài 1. Phương pháp và kĩ năng học tập môn Khoa học tự nhiên']],
    ['H', 'Chương I. Nguyên tử. Sơ lược về bảng tuần hoàn các nguyên tố hoá học', ['Bài 2. Nguyên tử', 'Bài 3. Nguyên tố hoá học', 'Bài 4. Sơ lược về bảng tuần hoàn các nguyên tố hoá học']],
    ['H', 'Chương II. Phân tử. Liên kết hoá học', ['Bài 5. Phân tử – Đơn chất – Hợp chất', 'Bài 6. Giới thiệu về liên kết hoá học', 'Bài 7. Hoá trị và công thức hoá học']],
    ['L', 'Chương III. Tốc độ', ['Bài 8. Tốc độ chuyển động', 'Bài 9. Đo tốc độ', 'Bài 10. Đồ thị quãng đường – thời gian', 'Bài 11. Thảo luận về ảnh hưởng của tốc độ trong an toàn giao thông']],
    ['L', 'Chương IV. Âm thanh', ['Bài 12. Sóng âm', 'Bài 13. Độ to và độ cao của âm', 'Bài 14. Phản xạ âm, chống ô nhiễm tiếng ồn']],
    ['L', 'Chương V. Ánh sáng', ['Bài 15. Năng lượng ánh sáng. Tia sáng, vùng tối', 'Bài 16. Sự phản xạ ánh sáng', 'Bài 17. Ảnh của vật qua gương phẳng']],
    ['L', 'Chương VI. Từ', ['Bài 18. Nam châm', 'Bài 19. Từ trường', 'Bài 20. Chế tạo nam châm điện đơn giản']],
    ['S', 'Chương VII. Trao đổi chất và chuyển hoá năng lượng ở sinh vật', ['Bài 21. Khái quát về trao đổi chất và chuyển hoá năng lượng', 'Bài 22. Quang hợp ở thực vật',
      'Bài 23. Một số yếu tố ảnh hưởng đến quang hợp', 'Bài 24. Thực hành: Chứng minh quang hợp ở cây xanh', 'Bài 25. Hô hấp tế bào', 'Bài 26. Một số yếu tố ảnh hưởng đến hô hấp tế bào',
      'Bài 27. Thực hành: Hô hấp tế bào ở thực vật', 'Bài 28. Trao đổi khí ở sinh vật', 'Bài 29. Vai trò của nước và các chất dinh dưỡng đối với cơ thể sinh vật',
      'Bài 30. Trao đổi nước và chất dinh dưỡng ở thực vật', 'Bài 31. Trao đổi nước và chất dinh dưỡng ở động vật', 'Bài 32. Thực hành: Chứng minh thân vận chuyển nước và lá thoát hơi nước']],
    ['S', 'Chương VIII. Cảm ứng ở sinh vật', ['Bài 33. Cảm ứng ở sinh vật và tập tính ở động vật', 'Bài 34. Vận dụng hiện tượng cảm ứng ở sinh vật vào thực tiễn', 'Bài 35. Thực hành: Cảm ứng ở sinh vật']],
    ['S', 'Chương IX. Sinh trưởng và phát triển ở sinh vật', ['Bài 36. Khái quát về sinh trưởng và phát triển ở sinh vật', 'Bài 37. Ứng dụng sinh trưởng và phát triển ở sinh vật vào thực tiễn',
      'Bài 38. Thực hành: Quan sát, mô tả sự sinh trưởng và phát triển ở một số sinh vật']],
    ['S', 'Chương X. Sinh sản ở sinh vật', ['Bài 39. Sinh sản vô tính ở sinh vật', 'Bài 40. Sinh sản hữu tính ở sinh vật', 'Bài 41. Một số yếu tố ảnh hưởng và điều hoà, điều khiển sinh sản ở sinh vật',
      'Bài 42. Cơ thể sinh vật là một thể thống nhất']]
  ],
  8: [
    ['C', 'Mở đầu', ['Bài 1. Sử dụng một số hoá chất, thiết bị cơ bản trong phòng thí nghiệm']],
    ['H', 'Chương I. Phản ứng hoá học', ['Bài 2. Phản ứng hoá học', 'Bài 3. Mol và tỉ khối chất khí', 'Bài 4. Dung dịch và nồng độ', 'Bài 5. Định luật bảo toàn khối lượng và phương trình hoá học',
      'Bài 6. Tính theo phương trình hoá học', 'Bài 7. Tốc độ phản ứng và chất xúc tác']],
    ['H', 'Chương II. Một số hợp chất thông dụng', ['Bài 8. Acid', 'Bài 9. Base. Thang pH', 'Bài 10. Oxide', 'Bài 11. Muối', 'Bài 12. Phân bón hoá học']],
    ['L', 'Chương III. Khối lượng riêng và áp suất', ['Bài 13. Khối lượng riêng', 'Bài 14. Thực hành xác định khối lượng riêng', 'Bài 15. Áp suất trên một bề mặt',
      'Bài 16. Áp suất chất lỏng. Áp suất khí quyển', 'Bài 17. Lực đẩy Archimedes']],
    ['L', 'Chương IV. Tác dụng làm quay của lực', ['Bài 18. Tác dụng làm quay của lực. Moment lực', 'Bài 19. Đòn bẩy và ứng dụng']],
    ['L', 'Chương V. Điện', ['Bài 20. Hiện tượng nhiễm điện do cọ xát', 'Bài 21. Dòng điện, nguồn điện', 'Bài 22. Mạch điện đơn giản', 'Bài 23. Tác dụng của dòng điện',
      'Bài 24. Cường độ dòng điện và hiệu điện thế', 'Bài 25. Thực hành đo cường độ dòng điện và hiệu điện thế']],
    ['L', 'Chương VI. Nhiệt', ['Bài 26. Năng lượng nhiệt và nội năng', 'Bài 27. Thực hành đo năng lượng nhiệt bằng joulemeter', 'Bài 28. Sự truyền nhiệt', 'Bài 29. Sự nở vì nhiệt']],
    ['S', 'Chương VII. Sinh học cơ thể người', ['Bài 30. Khái quát về cơ thể người', 'Bài 31. Hệ vận động ở người', 'Bài 32. Dinh dưỡng và tiêu hoá ở người',
      'Bài 33. Máu và hệ tuần hoàn của cơ thể người', 'Bài 34. Hệ hô hấp ở người', 'Bài 35. Hệ bài tiết ở người', 'Bài 36. Điều hoà môi trường trong của cơ thể người',
      'Bài 37. Hệ thần kinh và các giác quan ở người', 'Bài 38. Hệ nội tiết ở người', 'Bài 39. Da và điều hoà thân nhiệt ở người', 'Bài 40. Sinh sản ở người']],
    ['S', 'Chương VIII. Sinh vật và môi trường', ['Bài 41. Môi trường và các nhân tố sinh thái', 'Bài 42. Quần thể sinh vật', 'Bài 43. Quần xã sinh vật', 'Bài 44. Hệ sinh thái',
      'Bài 45. Sinh quyển', 'Bài 46. Cân bằng tự nhiên', 'Bài 47. Bảo vệ môi trường']]
  ],
  9: [
    ['C', 'Mở đầu', ['Bài 1. Nhận biết một số dụng cụ, hoá chất. Thuyết trình một vấn đề khoa học']],
    ['L', 'Chương I. Năng lượng cơ học', ['Bài 2. Động năng. Thế năng', 'Bài 3. Cơ năng', 'Bài 4. Công và công suất']],
    ['L', 'Chương II. Ánh sáng', ['Bài 5. Khúc xạ ánh sáng', 'Bài 6. Phản xạ toàn phần', 'Bài 7. Lăng kính', 'Bài 8. Thấu kính', 'Bài 9. Thực hành đo tiêu cự của thấu kính hội tụ',
      'Bài 10. Kính lúp. Bài tập thấu kính']],
    ['L', 'Chương III. Điện', ['Bài 11. Điện trở. Định luật Ohm', 'Bài 12. Đoạn mạch nối tiếp, song song', 'Bài 13. Năng lượng của dòng điện và công suất điện']],
    ['L', 'Chương IV. Điện từ', ['Bài 14. Cảm ứng điện từ. Nguyên tắc tạo ra dòng điện xoay chiều', 'Bài 15. Tác dụng của dòng điện xoay chiều']],
    ['L', 'Chương V. Năng lượng với cuộc sống', ['Bài 16. Vòng năng lượng trên Trái Đất. Năng lượng hoá thạch', 'Bài 17. Một số dạng năng lượng tái tạo']],
    ['H', 'Chương VI. Kim loại. Sự khác nhau cơ bản giữa phi kim và kim loại', ['Bài 18. Tính chất chung của kim loại', 'Bài 19. Dãy hoạt động hoá học',
      'Bài 20. Tách kim loại và việc sử dụng hợp kim', 'Bài 21. Sự khác nhau cơ bản giữa phi kim và kim loại']],
    ['H', 'Chương VII. Giới thiệu chất hữu cơ. Hydrocarbon và nguồn nhiên liệu', ['Bài 22. Giới thiệu về hợp chất hữu cơ', 'Bài 23. Alkane', 'Bài 24. Alkene', 'Bài 25. Nguồn nhiên liệu']],
    ['H', 'Chương VIII. Ethylic alcohol và acetic acid', ['Bài 26. Ethylic alcohol', 'Bài 27. Acetic acid']],
    ['H', 'Chương IX. Lipid. Carbohydrate. Protein. Polymer', ['Bài 28. Lipid', 'Bài 29. Carbohydrate. Glucose và saccharose', 'Bài 30. Tinh bột và cellulose', 'Bài 31. Protein',
      'Bài 32. Polymer']],
    ['H', 'Chương X. Khai thác tài nguyên từ vỏ Trái Đất', ['Bài 33. Sơ lược về hoá học vỏ Trái Đất và khai thác tài nguyên từ vỏ Trái Đất', 'Bài 34. Khai thác đá vôi. Công nghiệp silicate',
      'Bài 35. Khai thác nhiên liệu hoá thạch. Nguồn carbon. Chu trình carbon và sự ấm lên toàn cầu']],
    ['S', 'Chương XI. Di truyền học Mendel. Cơ sở phân tử của hiện tượng di truyền', ['Bài 36. Khái quát về di truyền học', 'Bài 37. Các quy luật di truyền của Mendel',
      'Bài 38. Nucleic acid và gene', 'Bài 39. Tái bản DNA và phiên mã tạo RNA', 'Bài 40. Dịch mã và mối quan hệ từ gene đến tính trạng', 'Bài 41. Đột biến gene']],
    ['S', 'Chương XII. Di truyền nhiễm sắc thể', ['Bài 42. Nhiễm sắc thể và bộ nhiễm sắc thể', 'Bài 43. Nguyên phân và giảm phân', 'Bài 44. Nhiễm sắc thể giới tính và cơ chế xác định giới tính',
      'Bài 45. Di truyền liên kết', 'Bài 46. Đột biến nhiễm sắc thể']],
    ['S', 'Chương XIII. Di truyền học với con người và đời sống', ['Bài 47. Di truyền học với con người', 'Bài 48. Ứng dụng công nghệ di truyền vào đời sống']],
    ['S', 'Chương XIV. Tiến hoá', ['Bài 49. Khái niệm tiến hoá và các hình thức chọn lọc', 'Bài 50. Cơ chế tiến hoá', 'Bài 51. Sự phát sinh và phát triển của sự sống trên Trái Đất']]
  ]
};

/** Cây chương trình cho giao diện: { '6': { 'Vật lý': [{chuong, bai:[]}], ... }, ... } */
function kdCay_() {
  var ma = { L: 'Vật lý', H: 'Hoá học', S: 'Sinh học' }, out = {};
  Object.keys(CT_KHTN).forEach(function (lop) {
    var o = out[lop] = {};
    KD_MON.forEach(function (m) { o[m] = []; });
    CT_KHTN[lop].forEach(function (c) {
      (c[0] === 'C' ? KD_MON : [ma[c[0]]]).forEach(function (m) { o[m].push({ chuong: c[1], bai: c[2].slice() }); });
    });
  });
  return out;
}

/** Chương SGK chứa bài (theo lớp; không rõ lớp thì tìm ở mọi lớp, chỉ nhận khi duy nhất). '' nếu không thấy. Hàm thuần. */
function kdChuongCuaBai_(lop, bai) {
  var k = boDau_(bai), ra = [];
  if (!k) return '';
  (/^[6-9]$/.test(String(lop || '')) ? [String(lop)] : Object.keys(CT_KHTN)).forEach(function (l) {
    (CT_KHTN[l] || []).forEach(function (c) { c[2].forEach(function (b) { if (boDau_(b) === k && ra.indexOf(c[1]) < 0) ra.push(c[1]); }); });
  });
  return ra.length === 1 ? ra[0] : '';
}

/* ---------- Bảng ---------- */

var KD_BODE_HEAD = ['MaBoDe', 'Ten', 'Lop', 'Mon', 'DsMaCau', 'GiaoVien', 'TaoLuc', 'Nguon', 'Bat'];

function kdDamBaoTab_() {
  var ss = SpreadsheetApp.getActive(), sh = ss.getSheetByName('BoDe');
  if (!sh) {
    sh = ss.insertSheet('BoDe');
    sh.getRange(1, 1, 1, KD_BODE_HEAD.length).setValues([KD_BODE_HEAD]);
    try { sh.setFrozenRows(1); } catch (e) { }
  }
  var c = ss.getSheetByName(TAB.CAU);
  if (c && typeof damBaoTieuDe_ === 'function') damBaoTieuDe_(c, HEADERS.NganHangCau);
  return sh;
}

function kdDocBoDe_() {
  var sh = SpreadsheetApp.getActive().getSheetByName('BoDe');
  if (!sh || sh.getLastRow() < 2) return [];
  return sh.getRange(2, 1, sh.getLastRow() - 1, KD_BODE_HEAD.length).getValues().filter(function (r) { return r[0]; });
}

/* ---------- Học sinh: chỉ luyện câu đúng khối ---------- */

/** Khối của em từ tên lớp: "Lý 8ONL1" → ['8']. */
function khoiCuaHs_(hs) {
  var out = [];
  (hs.lops && hs.lops.length ? hs.lops : [hs.lop]).forEach(function (l) {
    var m = /(?:^|\D)([6-9])\s*(?:ONL|[A-Z]\b|[A-Z]\d|\s|$)/i.exec(String(l || ''));
    if (m && out.indexOf(m[1]) < 0) out.push(m[1]);
  });
  return out;
}

/** Ngân hàng câu cho 1 em: câu không ghi lớp, hoặc đúng khối của em. */
function nganHangHs_(hs) {
  var k = khoiCuaHs_(hs), bank = nganHang_();
  if (k.length) bank = bank.filter(function (c) { var l = String(c.Lop || '').trim(); return !l || k.indexOf(l) >= 0; });
  /* v0.10.1: chỉ chương lớp đã học (giáo viên tích) */
  if (typeof cmLoc_ === 'function') try { bank = cmLoc_(hs, bank); } catch (e) { Logger.log('cmLoc_: ' + e.message); }
  return bank;
}

/* ---------- Giáo viên: tìm câu ---------- */

/** Cây chương trình + số câu từng chương/bài. */
function gvKhoCay(token) {
  gvAuth_(token);
  var dem = {};
  nganHang_().forEach(function (c) {
    if (String(c.Bat).toUpperCase() === 'FALSE') return;
    var k1 = [c.Lop, c.Mon, c.Chuong].join('|'), k2 = k1 + '|' + c.Bai;
    dem[k1] = (dem[k1] || 0) + 1;
    if (c.Bai) dem[k2] = (dem[k2] || 0) + 1;
  });
  return { cay: kdCay_(), dem: dem };
}

/** Tách từ khoá không dấu. */
function kdTu_(s) { return boDau_(s).replace(/[^a-z0-9%.,\/+\-]+/g, ' ').trim().split(' ').filter(String); }

/**
 * Lọc + tìm câu. loc: { lop, mon, chuong, bai, loai, tuKhoa, trang }. Hàm thuần nhận bank để test.
 * → { ds: [...], tong }
 */
function kdLocCau_(bank, loc) {
  loc = loc || {};
  var tu = kdTu_(loc.tuKhoa || ''), out = [];
  bank.forEach(function (c) {
    if (!c.MaCau) return;
    if (loc.lop && String(c.Lop) !== String(loc.lop)) return;
    if (loc.mon && String(c.Mon) !== loc.mon) return;
    if (loc.chuong && String(c.Chuong) !== loc.chuong) return;
    if (loc.bai && String(c.Bai) !== loc.bai) return;
    if (loc.loai && String(c.Loai).toUpperCase() !== String(loc.loai).toUpperCase()) return;
    if (tu.length) {
      var chu = ' ' + kdTu_([c.MaCau, c.De, c.LuaChon, c.LoiGiai, c.Chuong, c.Bai, c.Nguon].join(' ')).join(' ') + ' ';
      if (!tu.every(function (w) { return chu.indexOf(w) >= 0; })) return;
    }
    out.push(c);
  });
  return out;
}

function kdTomCau_(c) {
  var lc = [];
  try { lc = JSON.parse(c.LuaChon || '[]'); } catch (e) { }
  return { maCau: String(c.MaCau), lop: String(c.Lop || ''), mon: String(c.Mon || ''), chuong: String(c.Chuong || ''), bai: String(c.Bai || ''),
    loai: String(c.Loai || ''), de: String(c.De || ''), luaChon: lc instanceof Array ? lc : [], dapAn: String(c.DapAn || ''), loiGiai: String(c.LoiGiai || ''),
    anh: String(c.Anh || ''), nguon: String(c.Nguon || ''), bat: String(c.Bat).toUpperCase() !== 'FALSE', doKho: Number(c.DoKho) || 0 };
}

function gvKhoTim(token, loc) {
  gvAuth_(token);
  var ds = kdLocCau_(nganHang_(), loc || {}), trang = Math.max(0, Math.floor(Number((loc || {}).trang) || 0)), co = 50;
  return { tong: ds.length, trang: trang, ds: kdGanTiLe_(ds.slice(trang * co, trang * co + co).map(kdTomCau_)) };
}

/* ---------- Bộ đề ---------- */

function kdTaoBoDe_(ten, lop, mon, dsMa, gvTen, nguon) {
  var sh = kdDamBaoTab_(), v = kdDocBoDe_(), max = 0;
  v.forEach(function (r) { var m = /^BD(\d+)$/.exec(String(r[0])); if (m && Number(m[1]) > max) max = Number(m[1]); });
  var ma = 'BD' + ('000' + (max + 1)).slice(-3);
  sh.getRange(sh.getLastRow() + 1, 1, 1, KD_BODE_HEAD.length).setNumberFormat('@')
    .setValues([[ma, ten, String(lop || ''), String(mon || ''), dsMa.join(','), gvTen, gioNay_(), String(nguon || '').slice(0, 200), 'TRUE']]);
  return ma;
}

function gvBoDeLuu(token, ten, lop, mon, dsMa) {
  var gv = gvAuth_(token);
  ten = deChuanChu_(ten);
  if (!ten) throw new Error('Hãy đặt tên bộ đề.');
  if (ten.length > 120) throw new Error('Tên bộ đề quá dài.');
  dsMa = (dsMa instanceof Array ? dsMa : []).map(String).filter(function (m, i, a) { return /^[A-Z]{1,3}\d+$/i.test(m) && a.indexOf(m) === i; });
  if (!dsMa.length) throw new Error('Chưa chọn câu nào.');
  if (dsMa.length > 200) throw new Error('Mỗi bộ đề tối đa 200 câu.');
  var co = {};
  nganHang_().forEach(function (c) { co[String(c.MaCau)] = 1; });
  var thieu = dsMa.filter(function (m) { return !co[m]; });
  if (thieu.length) throw new Error('Không thấy câu: ' + thieu.slice(0, 5).join(', '));
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    return { ma: kdTaoBoDe_(ten, lop, mon, dsMa, gv.ten, 'Chọn từ kho'), so: dsMa.length };
  } finally { lock.releaseLock(); }
}

function gvBoDeDs(token) {
  gvAuth_(token);
  return kdDocBoDe_().filter(function (r) { return String(r[8]).toUpperCase() !== 'FALSE'; }).map(function (r) {
    return { ma: String(r[0]), ten: String(r[1]), lop: String(r[2]), mon: String(r[3]), soCau: String(r[4]).split(',').filter(String).length,
      giaoVien: String(r[5]), taoLuc: String(r[6]), nguon: String(r[7]) };
  }).reverse();
}

function gvBoDeXem(token, ma) {
  gvAuth_(token);
  var r = kdDocBoDe_().filter(function (x) { return String(x[0]) === String(ma); })[0];
  if (!r) throw new Error('Không thấy bộ đề ' + ma + '.');
  var theoMa = {};
  nganHang_().forEach(function (c) { theoMa[String(c.MaCau)] = c; });
  return { ma: String(r[0]), ten: String(r[1]), lop: String(r[2]), mon: String(r[3]),
    cau: kdGanTiLe_(String(r[4]).split(',').filter(function (m) { return theoMa[m]; }).map(function (m) { return kdTomCau_(theoMa[m]); })) };
}

function gvBoDeXoa(token, ma) {
  var gv = gvAuth_(token), tatCa = deQuyenTatCa_(gv);
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var v = kdDocBoDe_(), i = -1;
    v.forEach(function (r, j) { if (String(r[0]) === String(ma)) i = j; });
    if (i < 0) throw new Error('Không thấy bộ đề ' + ma + '.');
    if (!tatCa && String(v[i][5]) !== gv.ten) throw new Error('Bộ đề này do giáo viên khác tạo.');
    SpreadsheetApp.getActive().getSheetByName('BoDe').getRange(i + 2, 9).setValues([['FALSE']]);
    return { ok: true };
  } finally { lock.releaseLock(); }
}

function gvBoDeDoiTen(token, ma, ten) {
  var gv = gvAuth_(token), tatCa = deQuyenTatCa_(gv);
  ten = deChuanChu_(ten);
  if (!ten) throw new Error('Hãy đặt tên bộ đề.');
  if (ten.length > 120) throw new Error('Tên bộ đề quá dài.');
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var v = kdDocBoDe_(), i = -1;
    v.forEach(function (r, j) { if (String(r[0]) === String(ma)) i = j; });
    if (i < 0) throw new Error('Không thấy bộ đề ' + ma + '.');
    if (!tatCa && String(v[i][5]) !== gv.ten) throw new Error('Bộ đề này do giáo viên khác tạo.');
    SpreadsheetApp.getActive().getSheetByName('BoDe').getRange(i + 2, 2).setValues([[ten]]);
    return { ok: true, ten: ten };
  } finally { lock.releaseLock(); }
}

/* ---------- File Word (.docx) ---------- */

/** gvDeDocx(token, base64, tenFile) → { chu, baoCao } : chữ theo mẫu để đưa vào ô "Dán câu hỏi". */
function gvDeDocx(token, b64, tenFile) {
  gvAuth_(token);
  b64 = String(b64 || '').replace(/^data:[^,]*,/, '');
  if (!b64) throw new Error('Chưa có file.');
  if (b64.length > 14000000) throw new Error('File quá lớn (tối đa khoảng 10 MB).');
  var files;
  try { files = Utilities.unzip(Utilities.newBlob(Utilities.base64Decode(b64), 'application/zip', 'de.zip')); }
  catch (e) { throw new Error('Không mở được file. Hãy lưu lại dưới dạng Word .docx (không phải .doc cũ hay PDF).'); }
  var doc = '', num = '';
  files.forEach(function (f) {
    var n = f.getName();
    if (n === 'word/document.xml') doc = f.getDataAsString('UTF-8');
    else if (n === 'word/numbering.xml') num = f.getDataAsString('UTF-8');
  });
  if (!doc) throw new Error('File không phải Word .docx.');
  var kq = docxXmlSangMau_(doc, num);
  kq.chu = kq.chu.replace(/\nẢnh: @docx:[^\n]*/g, '');
  kq.baoCao.tenFile = String(tenFile || '');
  return kq;
}

/** Trình duyệt đã tự giải nén .docx (đỡ phải gửi cả ảnh trong file): chỉ gửi document.xml + numbering.xml. */
function gvDeDocxXml(token, docXml, numXml, tenFile, coAnh) {
  gvAuth_(token);
  docXml = String(docXml || '');
  if (!/<w:body/.test(docXml)) throw new Error('File không phải Word .docx.');
  if (docXml.length > 20000000) throw new Error('File quá lớn.');
  var kq = docxXmlSangMau_(docXml, String(numXml || ''));
  if (!coAnh) kq.chu = kq.chu.replace(/\nẢnh: @docx:[^\n]*/g, '');   /* giao diện cũ chưa tải được ảnh trong file */
  kq.baoCao.tenFile = String(tenFile || '');
  return kq;
}

/* ---------- XML tối giản (hàm thuần) ---------- */

function kdGiaiThucThe_(s) {
  return String(s).replace(/&(#x[0-9a-f]+|#\d+|lt|gt|amp|quot|apos);/gi, function (m, e) {
    var k = e.toLowerCase();
    if (k[0] === '#') return String.fromCodePoint(k[1] === 'x' ? parseInt(k.slice(2), 16) : parseInt(k.slice(1), 10));
    return { lt: '<', gt: '>', amp: '&', quot: '"', apos: "'" }[k];
  });
}

/** → nút gốc { n:'#', c:[...] }; nút thẻ { n, a (chuỗi thuộc tính), c }, nút chữ { t }. */
function kdXml_(s) {
  var goc = { n: '#', a: '', c: [] }, ngan = [goc], re = /<!--[\s\S]*?-->|<\?[\s\S]*?\?>|<!\[CDATA\[([\s\S]*?)\]\]>|<(\/?)([A-Za-z_][\w:.\-]*)([^>]*?)(\/?)>|([^<]+)/g, m;
  while ((m = re.exec(s))) {
    var top = ngan[ngan.length - 1];
    if (m[6] != null) { top.c.push({ t: kdGiaiThucThe_(m[6]) }); continue; }
    if (m[1] != null) { top.c.push({ t: m[1] }); continue; }
    if (!m[3]) continue;
    if (m[2]) { for (var i = ngan.length - 1; i > 0; i--) if (ngan[i].n === m[3]) { ngan.length = i; break; } continue; }
    var nut = { n: m[3], a: m[4] || '', c: [] };
    top.c.push(nut);
    if (!m[5] && !/\/\s*$/.test(m[4] || '')) ngan.push(nut);
  }
  return goc;
}

function kdThuocTinh_(nut, ten) {
  var m = new RegExp('(?:^|\\s)' + ten.replace(/[:.]/g, '\\$&') + '="([^"]*)"').exec(nut && nut.a || '');
  return m ? kdGiaiThucThe_(m[1]) : null;
}

function kdCon_(nut, ten) { for (var i = 0; i < (nut.c || []).length; i++) if (nut.c[i].n === ten) return nut.c[i]; return null; }
function kdCacCon_(nut, ten) { return (nut.c || []).filter(function (x) { return x.n === ten; }); }

/** Chữ của công thức OMML (m:oMath) theo dạng một dòng: a/b, x^2, x_1, √(…). */
function kdOmml_(nut) {
  function con(n, ten) { var x = kdCon_(n, ten); return x ? kd(x) : ''; }
  function boc(s) { return /^[\w.,]+$/.test(s) ? s : '(' + s + ')'; }
  function kd(n) {
    if (n.t != null) return '';
    switch (n.n) {
      case 'm:t': return (n.c || []).map(function (x) { return x.t || ''; }).join('');
      case 'm:f': return boc(con(n, 'm:num')) + '/' + boc(con(n, 'm:den'));
      case 'm:sSup': return con(n, 'm:e') + '^' + boc(con(n, 'm:sup'));
      case 'm:sSub': return con(n, 'm:e') + '_' + boc(con(n, 'm:sub'));
      case 'm:sSubSup': return con(n, 'm:e') + '_' + boc(con(n, 'm:sub')) + '^' + boc(con(n, 'm:sup'));
      case 'm:rad': var deg = con(n, 'm:deg'); return (deg ? deg : '') + '√' + boc(con(n, 'm:e'));
      case 'm:d':
        var pr = kdCon_(n, 'm:dPr'), b = pr && kdCon_(pr, 'm:begChr'), e = pr && kdCon_(pr, 'm:endChr');
        var bc = b ? kdThuocTinh_(b, 'm:val') : '(', ec = e ? kdThuocTinh_(e, 'm:val') : ')';
        return (bc == null ? '(' : bc) + kdCacCon_(n, 'm:e').map(kd).join(', ') + (ec == null ? ')' : ec);
      case 'm:rPr': case 'm:fPr': case 'm:radPr': case 'm:sSupPr': case 'm:sSubPr': case 'm:dPr': case 'w:rPr': case 'm:ctrlPr': return '';
      default: return (n.c || []).map(kd).join('');
    }
  }
  return kd(nut);
}

/* ---------- docx → dòng ---------- */

function kdDangRun_(rPr) {
  var f = { u: false, red: false, hl: false, b: false };
  if (!rPr) return f;
  var u = kdCon_(rPr, 'w:u'), c = kdCon_(rPr, 'w:color'), h = kdCon_(rPr, 'w:highlight'), b = kdCon_(rPr, 'w:b'), shd = kdCon_(rPr, 'w:shd');
  if (u) { var uv = kdThuocTinh_(u, 'w:val'); f.u = uv !== 'none' && uv !== '0'; }
  if (c) {
    var cv = String(kdThuocTinh_(c, 'w:val') || '').replace('#', '');
    if (/^[0-9a-f]{6}$/i.test(cv)) { var R = parseInt(cv.slice(0, 2), 16), G = parseInt(cv.slice(2, 4), 16), B = parseInt(cv.slice(4, 6), 16); f.red = R >= 0xB0 && G < 0x70 && B < 0x70; }
    else f.red = /^red$/i.test(cv);
  }
  if (h) { var hv = kdThuocTinh_(h, 'w:val'); f.hl = !!hv && hv !== 'none'; }
  if (shd) { var fill = String(kdThuocTinh_(shd, 'w:fill') || ''); if (/^(ffff00|ffff0[0-9a-f]|ffc000|00ff00|ffe599|fff2cc)$/i.test(fill)) f.hl = true; }
  if (b) { var bv = kdThuocTinh_(b, 'w:val'); f.b = bv !== '0' && bv !== 'false'; }
  return f;
}

/** Bộ đếm danh sách tự động (numbering.xml). */
function kdDanhSo_(numXml) {
  var abs = {}, map = {}, dem = {};
  if (numXml) {
    var g = kdXml_(numXml), root = kdCon_(g, 'w:numbering') || g;
    kdCacCon_(root, 'w:abstractNum').forEach(function (a) {
      var id = kdThuocTinh_(a, 'w:abstractNumId'), lv = {};
      kdCacCon_(a, 'w:lvl').forEach(function (l) {
        var st = kdCon_(l, 'w:start'), fm = kdCon_(l, 'w:numFmt'), tx = kdCon_(l, 'w:lvlText');
        lv[kdThuocTinh_(l, 'w:ilvl')] = { start: st ? Number(kdThuocTinh_(st, 'w:val')) || 1 : 1, fmt: fm ? kdThuocTinh_(fm, 'w:val') : 'decimal', text: tx ? kdThuocTinh_(tx, 'w:val') : '' };
      });
      abs[id] = lv;
    });
    kdCacCon_(root, 'w:num').forEach(function (n) { var a = kdCon_(n, 'w:abstractNumId'); if (a) map[kdThuocTinh_(n, 'w:numId')] = kdThuocTinh_(a, 'w:val'); });
  }
  function la(n) { var s = ''; while (n > 0) { n--; s = String.fromCharCode(65 + n % 26) + s; n = Math.floor(n / 26); } return s; }
  function lm(n) { var v = [[1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']], s = ''; v.forEach(function (p) { while (n >= p[0]) { s += p[1]; n -= p[0]; } }); return s; }
  function dang(n, f) { return f === 'upperLetter' ? la(n) : f === 'lowerLetter' ? la(n).toLowerCase() : f === 'upperRoman' ? lm(n) : f === 'lowerRoman' ? lm(n).toLowerCase() : String(n); }
  return function (numId, ilvl) {
    var a = map[numId], lv = a != null && abs[a];
    if (!lv || !lv[ilvl] || lv[ilvl].fmt === 'bullet' || lv[ilvl].fmt === 'none') return '';
    var d = dem[a] = dem[a] || {}, i = Number(ilvl);
    d[i] = d[i] == null ? lv[ilvl].start : d[i] + 1;
    Object.keys(d).forEach(function (k) { if (Number(k) > i) delete d[k]; });
    return String(lv[ilvl].text || '').replace(/%(\d)/g, function (m, k) {
      var l = Number(k) - 1, L = lv[String(l)];
      return dang(d[l] == null ? (L ? L.start : 1) : d[l], L ? L.fmt : 'decimal');
    }) + ' ';
  };
}

/** Một đoạn (w:p) → { t, runs: [{s, e, f}], img } */
function kdDoan_(p, danhSo) {
  var t = '', runs = [], img = false;
  var pPr = kdCon_(p, 'w:pPr'), numPr = pPr && kdCon_(pPr, 'w:numPr');
  if (numPr && danhSo) {
    var il = kdCon_(numPr, 'w:ilvl'), ni = kdCon_(numPr, 'w:numId');
    t = danhSo(ni ? kdThuocTinh_(ni, 'w:val') : '', il ? kdThuocTinh_(il, 'w:val') : '0');
  }
  function them(s, f) { if (!s) return; runs.push({ s: t.length, e: t.length + s.length, f: f }); t += s; }
  function di(n) {
    if (n.t != null) return;
    if (n.n === 'w:r') {
      var f = kdDangRun_(kdCon_(n, 'w:rPr'));
      (n.c || []).forEach(function (x) {
        if (x.n === 'w:t') them((x.c || []).map(function (y) { return y.t || ''; }).join(''), f);
        else if (x.n === 'w:tab') them('\t', f);
        else if (x.n === 'w:br' || x.n === 'w:cr') them(' ', f);
        else if (x.n === 'w:drawing' || x.n === 'w:pict' || x.n === 'w:object') {
          img = true;
          var rid = x.n === 'w:drawing' ? (function tim(y) { if (y.n === 'a:blip') return kdThuocTinh_(y, 'r:embed'); var o = null; (y.c || []).forEach(function (z) { if (!o && z.n) o = tim(z); }); return o; })(x) : null;
          them(rid ? ' [HÌNH#' + rid + '] ' : ' [HÌNH] ', f);
        }
      });
    } else if (n.n === 'm:oMath' || n.n === 'm:oMathPara') {
      var mf = { u: false, red: false, hl: false, b: false };
      (function tim(x) { if (x.n === 'w:rPr') { var g = kdDangRun_(x); mf.u = mf.u || g.u; mf.red = mf.red || g.red; mf.hl = mf.hl || g.hl; } (x.c || []).forEach(function (y) { if (y.n) tim(y); }); })(n);
      them(kdOmml_(n), mf);
    } else if (n.n === 'w:pPr' || n.n === 'w:rPr') return;
    else (n.c || []).forEach(di);
  }
  (p.c || []).forEach(di);
  return { t: t, runs: runs, img: img };
}

/** document.xml → dãy khối: { k:'p', ...đoạn } | { k:'tbl', rows: [[ [đoạn...] ]] } */
function kdKhoi_(docXml, numXml) {
  var g = kdXml_(docXml), danhSo = kdDanhSo_(numXml), out = [];
  function body(n) {
    if (n.n === 'w:body') return n;
    for (var i = 0; i < (n.c || []).length; i++) { if (!n.c[i].n) continue; var b = body(n.c[i]); if (b) return b; }
    return null;
  }
  function duyet(ds, dich) {
    ds.forEach(function (n) {
      if (!n.n) return;
      if (n.n === 'w:p') { var d = kdDoan_(n, danhSo); d.k = 'p'; dich.push(d); }
      else if (n.n === 'w:tbl') {
        var rows = kdCacCon_(n, 'w:tr').map(function (tr) {
          return kdCacCon_(tr, 'w:tc').map(function (tc) { var o = []; duyet(tc.c || [], o); return o.filter(function (x) { return x.k === 'p'; }); });
        });
        dich.push({ k: 'tbl', rows: rows });
      } else if (n.n === 'w:sdt' || n.n === 'w:sdtContent' || n.n === 'w:customXml' || n.n === 'w:ins' || n.n === 'w:smartTag') duyet(n.c || [], dich);
    });
  }
  var b = body(g);
  duyet(b ? b.c : g.c, out);
  return out;
}

/* ---------- dòng → câu hỏi ---------- */

function kdDanhDau_(doan, s, e) {
  var u = 0, red = 0, hl = 0, b = 0, tong = 0;
  doan.runs.forEach(function (r) {
    var a = Math.max(r.s, s), z = Math.min(r.e, e);
    if (z <= a) return;
    var txt = doan.t.slice(a, z).replace(/\s/g, ''), n = txt.length;
    if (!n) return;
    tong += n;
    if (r.f.u) u += n;
    if (r.f.red) red += n;
    if (r.f.hl) hl += n;
    if (r.f.b) b += n;
  });
  return { dau: tong > 0 && (u + red + hl) * 2 >= tong, dam: tong > 0 && b * 2 >= tong };
}

var KD_RE_CAU = /^\s*(?:câu|cau|câu hỏi|question)\s*(\d{1,3})\s*(?:\([^)]{0,30}\))?\s*[:.)\-–]?\s*/i;
var KD_RE_PHAN = /^\s*ph[ầa]n\s+(iv|iii|ii|i|[1-4])\b/i;
var KD_RE_KHOA = /^\s*(?:[ivx]+\s*[.\-–]\s*)?(?:bảng\s+đáp án|đáp án|hướng dẫn (?:giải|chấm)|lời giải|gợi ý (?:giải|đáp án))(?:\s+(?:trắc nghiệm|đúng[\s\-–\/]*sai|trả lời ngắn|tham khảo|chi tiết|phần\s+(?:iv|i{1,3}|[1-4])|đề(?:\s+số)?\s+\d+|và\s+(?:hướng dẫn(?: giải)?|lời giải)))*\s*[:.]?\s*$/i;
var KD_RE_PHAN_LM = /^\s*(iv|iii|ii|i)\s*[.\-–]\s*(?=.*(?:trắc nghiệm|đúng[\s\-–\/]*sai|trả lời ngắn|tự luận))/i;
var KD_RE_TU_LUAN = /^\s*(?:(?:[ivx]{1,4}|[a-d]|\d)\s*[.\-–)]\s*|phần\s+(?:iv|i{1,3}|[a-d1-4])\s*[.:\-–]?\s*)?(?:(?:phần|hướng dẫn(?: chấm| giải)?|đáp án|lời giải|câu hỏi)\s+){0,2}tự luận(?![A-Za-zÀ-ỹ])/i;
var KD_RE_CHO = /(?:…|\.{2,})+\s*\(\s*([1-6])\s*\)\s*(?:…|\.{2,})+/g;
var KD_RE_CAP = /^(?:câu\s*)?(\d{1,3})\s*[.\-–:)]?\s*([A-D])\s*[.;,]?$/i;

/** Bảng cuối đề có phải bảng đáp án không (kể cả khi file không có dòng tiêu đề). Hàm thuần. */
function kdLaBangKhoa_(rows) {
  var o = [];
  rows.forEach(function (r) { r.forEach(function (c) { if (String(c).trim()) o.push(String(c).trim()); }); });
  if (o.length >= 2 && o.every(function (c) { return KD_RE_CAP.test(c); })) return true;
  if (rows.length && rows.every(kdHangCapNgang_)) return true;
  return rows.some(function (r, i) {
    var sau = rows[i + 1];
    if (!sau) return false;
    if (/^cau/.test(boDau_(r[0] || '')) && /^(dap an|da$|d\.an|chon)/.test(boDau_(sau[0] || '').trim())) return true;
    return kdHangSoChu_(r, sau);
  });
}
/** Hàng kiểu "1 | A | 3 | C | …": số câu và chữ cái xen kẽ. Hàm thuần. */
function kdHangCapNgang_(r) {
  return r.length >= 4 && r.length % 2 === 0 && r.every(function (x, i) { return (i % 2 ? /^\s*[A-D]\s*$/i : /^\s*\d{1,3}\s*$/).test(x); });
}
/** Hàng trên toàn số câu, hàng dưới toàn A–D (ô đầu có thể là nhãn). Hàm thuần. */
function kdHangSoChu_(tren, duoi) {
  var bo = /^\s*\d{1,3}\s*$/.test(tren[0] || '') ? 0 : 1, a = tren.slice(bo), b = duoi.slice(bo);
  return a.length >= 2 && a.length === b.length && a.every(function (x) { return /^\s*\d{1,3}\s*$/.test(x); }) && b.every(function (x) { return /^\s*[A-D]\s*$/i.test(x); });
}
var KD_RE_GIAI = /^\s*(?:lời giải|loi giai|hướng dẫn( giải)?|giải|gợi ý)\s*(?:chi tiết)?\s*[:.]\s*/i;

function kdLoaiPhan_(chu, so) {
  var b = boDau_(chu);
  if (/dung sai|dung\/sai|dung hoac sai/.test(b)) return 'DS';
  if (/tra loi ngan|dien dap so|dien ket qua/.test(b)) return 'TLN';
  if (/tu luan/.test(b)) return 'TL';
  if (/nhieu phuong an|nhieu lua chon|trac nghiem|lua chon/.test(b)) return 'TN';
  return ['TN', 'DS', 'TLN', 'TL'][so - 1] || 'TN';
}

function kdSoLaMa_(s) { s = String(s).toLowerCase(); return { i: 1, ii: 2, iii: 3, iv: 4 }[s] || Number(s) || 1; }

/** Chuỗi Đ/S từ chữ: "Đúng", "S", "đ" → 'Đ' | 'S' | '' */
function kdDS_(s) {
  var b = boDau_(String(s || '')).replace(/[^a-z]/g, '');
  if (b === 'd' || b === 'dung' || b === 't' || b === 'true') return 'Đ';
  if (b === 's' || b === 'sai' || b === 'f' || b === 'false') return 'S';
  return '';
}

/**
 * docx (document.xml + numbering.xml) → { chu: mẫu [TN]/[DS]/[TLN], baoCao }. Hàm thuần.
 * Nhận: "Câu N" mở câu; "PHẦN I/II/III" (trắc nghiệm / đúng sai / trả lời ngắn / tự luận – bỏ qua tự luận);
 * phương án A–D (mỗi dòng hoặc chung dòng, hoặc trong bảng); ý a)–d);
 * đáp án: gạch chân / chữ đỏ / tô nền ở phương án (hoặc in đậm nếu chỉ 1 phương án đậm), dấu * ,
 * dòng "Đáp án: B" trong câu, hoặc mục ĐÁP ÁN / HƯỚNG DẪN GIẢI cuối file (dạng "1.B 2.C", "Câu 1: Chọn B", bảng Câu/Đáp án);
 * lời giải sau "Lời giải:" / "Hướng dẫn:" hoặc trong mục hướng dẫn giải; công thức Word (OMML) đổi sang chữ một dòng.
 * Câu có hình / công thức MathType (ảnh) được đánh dấu [HÌNH] và liệt kê trong báo cáo.
 */
function docxXmlSangMau_(docXml, numXml) {
  var khoi = kdKhoi_(docXml, numXml), dong = [];
  khoi.forEach(function (k) {
    if (k.k === 'p') { dong.push(k); return; }
    /* bảng: nếu ô bắt đầu bằng A./a) thì coi mỗi ô là một dòng; nếu không thì mỗi hàng là một dòng (ghép " | ") */
    var laPhuongAn = k.rows.some(function (r) { return r.some(function (c) { return c.length && /^\s*\*?([A-Da-d])\s*[.)]/.test(c[0].t); }); });
    if (laPhuongAn) k.rows.forEach(function (r) { r.forEach(function (c) { c.forEach(function (d) { d.k = 'p'; dong.push(d); }); }); });
    else dong.push({ k: 'tbl', rows: k.rows.map(function (r) { return r.map(function (c) { return c.map(function (d) { return d.t; }).join(' ').replace(/\s+/g, ' ').trim(); }); }), doan: k.rows });
  });

  /* File đã viết sẵn theo mẫu thẻ của app ([TN] … *A. …, [DS] …, [TLN] … => …): giữ nguyên chữ, chỉ tách ảnh theo từng câu. */
  var THE_MAU = /^\s*\[(TN|DS1?|TLN|GHEP|DIEN|SAPXEP)\]/i;
  var dongChu = dong.map(function (d) { return d.k === 'p' ? String(d.t || '') : d.rows.map(function (r) { return r.join(' | '); }).join('\n'); });
  if (dongChu.filter(function (t) { return THE_MAU.test(t); }).length >= 1 && !dongChu.some(function (t) { return /^\s*câu\s*\d+\s*[.:)]/i.test(t); })) {
    var khoiThe = [], hien = null, bcT = { tong: 0, TN: 0, DS: 0, TLN: 0, boQuaTuLuan: 0, coHinh: [], thieuDapAn: [], mauThe: true };
    dongChu.forEach(function (t) {
      t = t.replace(/[ \t]+$/, '');
      var m = THE_MAU.exec(t), tieuDe = /^\s*#{0,4}\s*(chương\s+[ivxlc\d]+|bài\s+\d+)\s*[.:\-–]/i.exec(t);
      if (!m && tieuDe) { khoiThe.push([(/^bài/i.test(tieuDe[1]) ? '### ' : '## ') + t.replace(/^\s*#+\s*/, '').trim()]); hien = null; return; }
      if (m) { hien = []; khoiThe.push(hien); var l = m[1].toUpperCase(); bcT[l] = (bcT[l] || 0) + 1; bcT.tong++; }
      if (hien && t.replace(/\[HÌNH#[^\]]+\]/g, '').trim() || (hien && /\[HÌNH#/.test(t))) hien.push(t.trim());
    });
    return { chu: khoiThe.map(function (k) { return kdTachAnh_(k.join('\n')); }).join('\n\n'), baoCao: bcT };
  }

  var phan = null, soPhan = 0, cau = [], q = null, cheDoKhoa = false, chTieu = '', baiTieu = '', boKhoaTL = false, phanKhoa = 0, khoa = {}, kq = null, boQuaTL = 0;
  function k_(p, n) { var o = khoa[p] = khoa[p] || {}; return o[n] = o[n] || { tn: '', ds: {}, tln: '', giai: [] }; }
  function laySoPhan() { return soPhan || 1; }
  function moCau(n, conLai, d) {
    q = { ch: chTieu, bai: baiTieu, phan: phan, soPhan: laySoPhan(), n: n, de: [], ops: [], ys: [], giai: [], img: false, dapIn: '', trongGiai: false };
    cau.push(q);
    if (conLai) themDe(conLai, d, d.t.length - conLai.length);
  }
  function themDe(s, d) { s = s.replace(/\s+/g, ' ').trim(); if (s) q.de.push(s); if (d && d.img) q.img = true; }

  /* tách phương án A–D trong 1 dòng của câu */
  function tachPA(d) {
    var re = /(^|[\s\t])(\*?)([A-D])\s*[.)]/g, m, ds = [], can = 'ABCD'.charAt(q.ops.length);
    while ((m = re.exec(d.t))) {
      if (m[3] !== can) continue;
      if (!ds.length && !q.ops.length && d.t.slice(0, m.index + m[1].length).trim()) return false;
      ds.push({ chu: m[3], sao: !!m[2], s: m.index + m[1].length, nd: m.index + m[0].length });
      can = 'ABCD'.charAt(q.ops.length + ds.length);
      if (!can) break;
    }
    if (!ds.length) return false;
    if (q.ops.length && ds[0].s > 0 && d.t.slice(0, ds[0].s).trim()) {
      var dau = q.ops[q.ops.length - 1]; dau.t += ' ' + d.t.slice(0, ds[0].s).trim();
    }
    ds.forEach(function (x, i) {
      var e = i + 1 < ds.length ? ds[i + 1].s : d.t.length, mk = kdDanhDau_(d, x.s, e), nhan = kdDanhDau_(d, x.s, x.nd);
      q.ops.push({ t: d.t.slice(x.nd, e).replace(/\s+/g, ' ').trim(), sao: x.sao, dau: mk.dau || nhan.dau, dam: kdDanhDau_(d, x.nd, e).dam });
    });
    if (d.img) q.img = true;
    return true;
  }
  function tachY(d) {
    var m = /^\s*([a-d])\s*[).]\s*/i.exec(d.t);
    if (!m || m[1].toLowerCase() !== 'abcd'.charAt(q.ys.length)) return false;
    var nd = d.t.slice(m[0].length), ds = '', m2 = /\s*[(\[–\-:]\s*(đúng|sai|đ|s)\s*[)\]]?\s*$/i.exec(nd);
    if (m2) { ds = kdDS_(m2[1]); nd = nd.slice(0, m2.index); }
    q.ys.push({ t: nd.replace(/\s+/g, ' ').trim(), ds: ds, dau: kdDanhDau_(d, m[0].length, d.t.length).dau });
    if (d.img) q.img = true;
    return true;
  }
  /* đáp án gọn trong 1 dòng của mục đáp án: "1.B 2.C", "1-B; 2-C", "Câu 1: B" */
  function docKhoaGon(t) {
    var re = /(?:câu\s*)?(\d{1,3})\s*[.\-–:)]\s*([A-D])(?![A-Za-zÀ-ỹ])/gi, m, co = false;
    while ((m = re.exec(t))) { k_(phanKhoa || 1, Number(m[1])).tn = m[2].toUpperCase(); co = true; }
    return co;
  }
  function docKhoaCau(kk, t) {
    var m = /(?:chọn|đáp án|đa|đáp số|kết quả)\s*[:.]?\s*([A-D])(?![A-Za-zÀ-ỹ])/i.exec(t);
    if (m) kk.tn = m[1].toUpperCase();
    var re = /(?:^|[\s;,(])([a-d])\s*[).:\-–]?\s*(đúng|sai|đ|s)(?![A-Za-zÀ-ỹ])/gi, m2;
    while ((m2 = re.exec(t))) kk.ds[m2[1].toLowerCase()] = kdDS_(m2[2]);
    var m3 = /(?:đáp số|đáp án|kết quả|ĐS)\s*[:=]\s*(-?\d+(?:[.,]\d+)?)/i.exec(t);
    if (m3) kk.tln = m3[1];
  }
  /* dòng trong mục đáp án chỉ ghi đáp án (không có lời giải) thì không đưa vào Lời giải */
  function themGiaiKhoa(kk, t) {
    t = String(t || '').replace(KD_RE_GIAI, '').trim();
    var con = t.replace(/(?:^|[\s;,(])[a-d]\s*[).:\-–]?\s*(?:đúng|sai|đ|s)(?![A-Za-zÀ-ỹ])/gi, ' ')
      .replace(/(?:chọn|đáp án|đáp số|kết quả|ĐS)\s*[:.=]?\s*(?:[A-D](?![A-Za-zÀ-ỹ])|-?\d+(?:[.,]\d+)?)/gi, ' ').replace(/[^A-Za-zÀ-ỹ0-9]/g, '');
    if (con.length >= 4) kk.giai.push(t);
  }
  function docBangKhoa(rows) {
    var dung = {};   /* hàng đã đọc theo cặp "số câu / chữ cái" hoặc "1.B" */
    rows.forEach(function (r, i) {
      var o = r.filter(function (c) { return String(c).trim(); });
      if (kdHangCapNgang_(r)) {
        for (var z = 0; z < r.length; z += 2) k_(phanKhoa || 1, Number(r[z])).tn = r[z + 1].trim().toUpperCase();
        dung[i] = 1;
        return;
      }
      if (o.length && o.every(function (c) { return KD_RE_CAP.test(String(c).trim()); })) {
        o.forEach(function (c) { var m = KD_RE_CAP.exec(String(c).trim()); k_(phanKhoa || 1, Number(m[1])).tn = m[2].toUpperCase(); });
        dung[i] = 1;
      } else if (rows[i + 1] && kdHangSoChu_(r, rows[i + 1])) {
        r.forEach(function (c, j) { if (/^\s*\d{1,3}\s*$/.test(c) && /^\s*[A-D]\s*$/i.test(rows[i + 1][j] || '')) k_(phanKhoa || 1, Number(c)).tn = rows[i + 1][j].trim().toUpperCase(); });
        dung[i] = dung[i + 1] = 1;
      }
    });
    rows = rows.filter(function (r, i) { return !dung[i]; });
    /* hàng "Câu | 1 | 2 | 3" + hàng "Đáp án | B | C | A" (có thể lặp nhiều cặp) */
    for (var i = 0; i < rows.length; i++) {
      var r = rows[i], c0 = boDau_(r[0] || '');
      if (/^cau/.test(c0) && r.length >= 2 && r.slice(1).every(function (x) { return /^\s*\(\s*\d\s*\)\s*$/.test(x); })) {
        while (rows[i + 1] && /^\s*\d{1,3}\s*$/.test(rows[i + 1][0] || '')) {
          i++;
          k_(phanKhoa || 1, Number(rows[i][0])).dien = rows[i].slice(1).map(function (x) { return String(x).trim(); }).filter(String);
        }
        continue;
      }
      if (/^cau/.test(c0) && rows[i + 1] && /^(dap an|da|chon)/.test(boDau_(rows[i + 1][0] || ''))) {
        for (var j = 1; j < r.length; j++) {
          var n = Number(String(r[j]).replace(/\D/g, '')), v = String(rows[i + 1][j] || '').trim();
          if (!n || !v) continue;
          var kk = k_(phanKhoa || 1, n);
          if (/^[A-D]$/i.test(v)) kk.tn = v.toUpperCase();
          else if (/^[ĐSđs]{4}$/.test(v.replace(/[\s,\-]/g, ''))) v.replace(/[\s,\-]/g, '').split('').forEach(function (x, z) { kk.ds['abcd'[z]] = kdDS_(x); });
          else if (/^-?\d+([.,]\d+)?$/.test(v)) kk.tln = v;
          else docKhoaCau(kk, v);
        }
        i++;
        continue;
      }
      /* hàng "1 | a) Đ b) S…" hoặc "1 | a | Đ" hoặc "1 | B" hoặc "1 | 2,5" */
      var n2 = Number(String(r[0] || '').replace(/^câu\s*/i, '').replace(/\D/g, ''));
      if (n2 && r.length >= 2) {
        var kk2 = k_(phanKhoa || 1, n2), rest = r.slice(1).join(' ').trim();
        if (r.length >= 3 && /^[a-d]\)?$/i.test(String(r[1]).trim()) && kdDS_(r[2])) kk2.ds[String(r[1]).trim().charAt(0).toLowerCase()] = kdDS_(r[2]);
        else if (/^[A-D]$/i.test(rest)) kk2.tn = rest.toUpperCase();
        else if (r.length >= 3 && /^-?\d+([.,]\d+)?$/.test(String(r[1]).trim())) { kk2.tln = String(r[1]).trim(); themGiaiKhoa(kk2, r.slice(2).join(' ').trim()); }
        else if (/^-?\d+([.,]\d+)?$/.test(rest)) kk2.tln = rest;
        else docKhoaCau(kk2, rest);
      } else if (/^[a-d]\)?$/i.test(String(r[0] || '').trim()) && kq && r.length >= 2 && kdDS_(r[r.length - 1])) {
        kq.ds[String(r[0]).trim().charAt(0).toLowerCase()] = kdDS_(r[r.length - 1]);
      } else r.forEach(function (c) { docKhoaGon(c); });
    }
  }

  dong.forEach(function (d) {
    if (d.k === 'tbl') {
      if (!cheDoKhoa && q) {
        var rows = d.rows, dau = (rows[0] || []).filter(function (c, i, a) { return c && a.indexOf(c) === i; });
        var coTieuDe = dau.length === 1 && KD_RE_KHOA.test(dau[0]);
        if (coTieuDe) rows = rows.slice(1);
        if (coTieuDe || kdLaBangKhoa_(rows)) { cheDoKhoa = true; phanKhoa = soPhan ? 1 : 0; q = null; kq = null; docBangKhoa(rows); return; }
      }
      if (cheDoKhoa) { if (!boKhoaTL) docBangKhoa(d.rows); return; }
      if (q && !q.trongGiai) { d.rows.forEach(function (r) { themDe(r.join(' | ')); }); }
      else if (q && q.trongGiai) d.rows.forEach(function (r) { q.giai.push(r.join(' | ')); });
      return;
    }
    var t = d.t.replace(/ /g, ' ');
    d.t = t;
    var tt = t.trim();
    if (!tt && !d.img) return;
    /* tiêu đề tự luận: bỏ câu tự luận, và bỏ luôn lời giải / hình của nó ở cuối đề (tránh ghép sang câu trắc nghiệm trùng số) */
    if (tt.length < 100 && KD_RE_TU_LUAN.test(tt)) { if (cheDoKhoa) { boKhoaTL = true; kq = null; } else { phan = 'TL'; q = null; } return; }
    var mp = KD_RE_PHAN.exec(tt) || (!cheDoKhoa && KD_RE_PHAN_LM.exec(tt));
    if (mp && tt.length < 160 && !KD_RE_CAU.test(tt)) {
      var so = kdSoLaMa_(mp[1]);
      if (cheDoKhoa) { phanKhoa = so; kq = null; boKhoaTL = false; return; }
      soPhan = so; phan = kdLoaiPhan_(tt, so); q = null; return;
    }
    if (KD_RE_KHOA.test(tt) && tt.length <= 60) {
      var mk = /phần\s+(iv|iii|ii|i|[1-4])/i.exec(tt);
      if (!cheDoKhoa) { cheDoKhoa = true; phanKhoa = mk ? kdSoLaMa_(mk[1]) : soPhan ? 1 : 0; q = null; kq = null; return; }
      if (mk) { phanKhoa = kdSoLaMa_(mk[1]); kq = null; return; }
    }
    /* tiêu đề "Bài N. …" / "Chương …" trong đề: giữ lại cho các câu bên dưới */
    if (!cheDoKhoa && !d.img && tt.length <= 100 && !/[?]$/.test(tt) && !KD_RE_CAU.test(tt)) {
      var tb = (cau.length ? /^(bài\s+\d+\s*[.:\-–]\s*\S.*)$/i : /(?:^|\s)(bài\s+\d+\s*[.:\-–]\s*\S.*)$/i).exec(tt), tc = /^(chương\s+[ivxlc\d]+\s*[.:\-–]\s*\S.*)$/i.exec(tt);
      if (tb) { baiTieu = tb[1].trim(); q = null; return; }
      if (tc) { chTieu = tc[1].trim(); baiTieu = ''; q = null; return; }
    }
    var mc = KD_RE_CAU.exec(t);
    if (cheDoKhoa) {
      var lm = tt.length < 100 && !mc && KD_RE_PHAN_LM.exec(tt);
      if (lm) { phanKhoa = kdSoLaMa_(lm[1]); kq = null; boKhoaTL = false; return; }
      if (boKhoaTL) return;
      if (mc) {
        kq = k_(phanKhoa || 1, Number(mc[1]));
        /* số câu đã có lời giải lại xuất hiện lần nữa (không có tiêu đề): là phần sau, không ghép đè */
        if (kq.giai.length) { boKhoaTL = true; kq = null; return; }
        var r0 = t.slice(mc[0].length).trim(), gon = r0.replace(/[\s,\-]/g, '');
        docKhoaCau(kq, r0);
        var mb = /^([A-D])(?![A-Za-zÀ-ỹ])/.exec(r0);
        if (mb && !kq.tn) kq.tn = mb[1];
        if (/^[ĐSđs]{4}$/.test(gon)) gon.split('').forEach(function (x, z) { kq.ds['abcd'[z]] = kdDS_(x); });
        if (/^-?\d+([.,]\d+)?$/.test(r0)) kq.tln = r0;
        if (r0 && !/^[A-D][.;,]?$/.test(r0) && !/^[ĐSđs]{4}$/.test(gon) && !/^-?\d+([.,]\d+)?$/.test(r0)) themGiaiKhoa(kq, r0.replace(/^[A-D](?![A-Za-zÀ-ỹ])\s*[.;,:]?\s*/, ''));
        return;
      }
      if (!kq && docKhoaGon(tt)) return;
      if (kq) { docKhoaCau(kq, tt); themGiaiKhoa(kq, tt); }
      return;
    }
    if (mc) {
      if (phan === 'TL') { boQuaTL++; q = null; return; }
      var rest = t.slice(mc[0].length), off = mc[0].length;
      if (phan === 'TN' || !phan) {
        /* câu và phương án chung một dòng: "Câu 1: … A. … B. …" */
        var re0 = /(^|\s)\*?A\s*[.)]\s/.exec(rest);
        if (re0 && re0.index > 0 && /\sB\s*[.)]\s/.test(rest.slice(re0.index + 1))) {
          var s0 = re0.index + re0[1].length, o = off + s0;
          moCau(Number(mc[1]), rest.slice(0, s0), d);
          tachPA({ t: d.t.slice(o), runs: d.runs.map(function (r) { return { s: r.s - o, e: r.e - o, f: r.f }; }), img: d.img });
          return;
        }
      }
      moCau(Number(mc[1]), rest, d);
      return;
    }
    if (!q) return;
    var mg = KD_RE_GIAI.exec(tt), md = /^\s*(?:đáp án|đáp số|ĐA|đ\/a)\s*[:.]\s*(.+)$/i.exec(tt) || /^\s*(?:chọn)\s*(?:đáp án\s*)?([A-D])\s*[.]?\s*$/i.exec(tt);
    if (md && !q.trongGiai) { if (/[A-Za-zÀ-ỹ0-9]/.test(md[1])) q.dapIn = md[1].trim(); return; }   /* "Đáp án:______" là chỗ cho học sinh ghi */
    if (mg) { q.trongGiai = true; var gg = tt.slice(mg[0].length).trim(); if (gg) q.giai.push(gg); return; }
    if (q.trongGiai) { q.giai.push(tt); return; }
    var loai = q.phan;
    if ((loai === 'TN' || !loai) && tachPA(d)) return;
    if ((loai === 'DS' || (!loai && !q.ops.length)) && tachY(d)) return;
    if (q.ops.length) { q.ops[q.ops.length - 1].t += ' ' + tt; if (d.img) q.img = true; return; }
    if (q.ys.length) { q.ys[q.ys.length - 1].t += ' ' + tt; if (d.img) q.img = true; return; }
    themDe(tt, d);
  });

  /* ráp thành chữ mẫu */
  var out = [], bc = { tong: 0, TN: 0, DS: 0, TLN: 0, boQuaTuLuan: boQuaTL, coHinh: [], thieuDapAn: [] };
  var chDa = '', baiDa = '';
  cau.forEach(function (c) {
    var loai = c.phan === 'TN' || c.phan === 'DS' || c.phan === 'TLN' ? c.phan : (c.ops.length >= 2 ? 'TN' : c.ys.length >= 2 ? 'DS' : 'TLN');
    if (c.phan === 'TL') return;
    var dau = [];
    if (c.ch && c.ch !== chDa) { dau.push('## ' + c.ch); chDa = c.ch; baiDa = ''; }
    if (c.bai && c.bai !== baiDa) { dau.push('### ' + c.bai); baiDa = c.bai; }
    if (dau.length) out.push(dau.join('\n'));
    var nhan = (soPhan ? 'Phần ' + ['I', 'II', 'III', 'IV'][c.soPhan - 1] + ' – ' : '') + 'Câu ' + c.n;
    var kk = (khoa[c.soPhan] || {})[c.n];
    var de = c.de.join(' ').replace(/\s+/g, ' ').trim(), giai = c.giai.concat(kk && kk.giai ? kk.giai.filter(String) : []).join(' ').replace(/\s+/g, ' ').trim();
    if (c.img) { de += ' [HÌNH]'; bc.coHinh.push(nhan); }
    var s = '', thieu = false;
    if (loai === 'TN') {
      var dung = '';
      var sao = c.ops.filter(function (o) { return o.sao; }), dau = c.ops.filter(function (o) { return o.dau; }), dam = c.ops.filter(function (o) { return o.dam; });
      if (sao.length === 1) dung = 'ABCD'.charAt(c.ops.indexOf(sao[0]));
      else if (/^[A-D]$/i.test(c.dapIn)) dung = c.dapIn.toUpperCase();
      else if (kk && kk.tn) dung = kk.tn;
      else if (dau.length === 1) dung = 'ABCD'.charAt(c.ops.indexOf(dau[0]));
      else if (dam.length === 1 && c.ops.length > 1) dung = 'ABCD'.charAt(c.ops.indexOf(dam[0]));
      if (!dung) thieu = true;
      s = '[TN] ' + de + '\n' + c.ops.map(function (o, i) { return (dung === 'ABCD'.charAt(i) ? '*' : '') + 'ABCD'.charAt(i) + '. ' + o.t; }).join('\n');
    } else if (loai === 'DS' && c.ys.length && c.ys.length !== 4) {
      /* không đủ 4 ý: tách mỗi ý thành một câu Đúng/Sai đơn [DS1] */
      var coDau1 = c.ys.some(function (y) { return y.dau; });
      c.ys.forEach(function (y, i) {
        var ch = 'abcd'.charAt(i), v = y.ds || (kk && kk.ds[ch]) || (coDau1 ? (y.dau ? 'Đ' : 'S') : '');
        if (!v) { thieu = true; v = '?'; }
        out.push(kdTachAnh_('[DS1] ' + (de ? de + ' ' : '') + y.t + ' => ' + v + (giai ? '\nLời giải: ' + giai : '')));
        bc.DS1 = (bc.DS1 || 0) + 1; bc.tong++;
      });
      if (thieu) bc.thieuDapAn.push(nhan);
      return;
    } else if (loai === 'DS') {
      var coDau = c.ys.some(function (y) { return y.dau; });
      s = '[DS] ' + de + '\n' + c.ys.map(function (y, i) {
        var ch = 'abcd'.charAt(i), v = y.ds || (kk && kk.ds[ch]) || (coDau ? (y.dau ? 'Đ' : 'S') : '');
        if (!v) { thieu = true; v = '?'; }
        return ch + ') ' + y.t + ' => ' + v;
      }).join('\n');
    } else if (kk && kk.dien && (de.match(KD_RE_CHO) || []).length === kk.dien.length) {
      loai = 'DIEN';
      s = '[DIEN] ' + de.replace(KD_RE_CHO, '___') + ' => ' + kk.dien.join(' | ');
    } else {
      var ds = c.dapIn || (kk && kk.tln) || '';
      var mso = /-?\d+(?:[.,]\d+)?/.exec(ds || '');
      if (!mso) { thieu = true; ds = '?'; } else ds = mso[0];
      s = '[TLN] ' + de + ' => ' + ds;
    }
    if (giai) s += '\nLời giải: ' + giai;
    s = kdTachAnh_(s);
    if (thieu) bc.thieuDapAn.push(nhan);
    bc[loai] = (bc[loai] || 0) + 1; bc.tong++;
    out.push(s);
  });
  return { chu: out.join('\n\n'), baoCao: bc };
}

/** Ảnh nhúng trong Word: bỏ dấu [HÌNH#rIdX] khỏi chữ, thêm dòng "Ảnh: @docx:rIdX" (trình duyệt tải ảnh lên rồi thay bằng link). Hàm thuần. */
function kdTachAnh_(s) {
  var ids = [];
  s = String(s).replace(/[ \t]*\[HÌNH#([A-Za-z0-9_]+)\][ \t]*/g, function (m, id) { if (ids.indexOf(id) < 0) ids.push(id); return ' '; })
    .replace(/[ \t]+\n/g, '\n').replace(/\n[ \t]*(?=\n|$)/g, '').replace(/[ \t]{2,}/g, ' ').replace(/^[ \t]+|[ \t]+$/gm, '');
  if (!ids.length) return s;
  s = s.replace(/\s*\[HÌNH\](?=\s*(=>|\n|$))/, '');
  return s + '\nẢnh: ' + ids.map(function (i) { return '@docx:' + i; }).join(' ');
}

if (typeof module !== 'undefined') {
  module.exports = Object.assign(module.exports || {}, { docxXmlSangMau_: docxXmlSangMau_, kdCay_: kdCay_, kdLocCau_: kdLocCau_ });
}

/* ---------- Giao bộ đề cho lớp (v1.x) ----------
   Tab GiaoDe: MaGiao, MaBoDe, TenDe, Lop (các lớp, cách dấu phẩy), HanNop (YYYY-MM-DD, trống = không hạn), SoLan (0 = không giới hạn),
   TronCau (TRUE/FALSE), GiaoVien, TaoLuc, Bat.
   Học sinh làm đề giao qua layDe(token, '@giao:GDxxx'); lượt ghi vào LuotLuyen với tên đề "… [GDxxx]". */
var KD_GIAO_HEAD = ['MaGiao', 'MaBoDe', 'TenDe', 'Lop', 'HanNop', 'SoLan', 'TronCau', 'GiaoVien', 'TaoLuc', 'Bat', 'PhutLam', 'RoiToiDa', 'Tai', 'Loai', 'LayDiem'];

function kdTabGiao_() {
  var ss = SpreadsheetApp.getActive(), sh = ss.getSheetByName('GiaoDe');
  if (!sh) { sh = ss.insertSheet('GiaoDe'); try { sh.setFrozenRows(1); } catch (e) { } }
  sh.getRange(1, 1, 1, KD_GIAO_HEAD.length).setValues([KD_GIAO_HEAD]);
  return sh;
}

/** Các lần giao: [{ma, maBoDe, ten, lop:[], han, soLan, tron, giaoVien, taoLuc, bat, dong}] */
var KD_GIAO_AN_DIEM = 7, KD_GIAO_AN_NGAY = 14;
function kdDocGiao_() {
  var sh = SpreadsheetApp.getActive().getSheetByName('GiaoDe');
  if (!sh || sh.getLastRow() < 2) return [];
  return sh.getRange(2, 1, sh.getLastRow() - 1, KD_GIAO_HEAD.length).getValues().map(function (r, i) {
    var han = r[4] instanceof Date ? Utilities.formatDate(r[4], 'Asia/Ho_Chi_Minh', 'yyyy-MM-dd') : String(r[4] || '').slice(0, 10);
    return { ma: String(r[0]), maBoDe: String(r[1]), ten: String(r[2]), lop: String(r[3]).split(',').map(function (x) { return x.trim(); }).filter(String),
      han: han, soLan: Number(r[5]) || 0, tron: String(r[6]).toUpperCase() !== 'FALSE', giaoVien: String(r[7]), taoLuc: String(r[8]),
      bat: String(r[9]).toUpperCase() !== 'FALSE', phut: Math.max(0, Math.round(Number(r[10]) || 0)), roi: Math.max(0, Math.round(Number(r[11]) || 0)), tai: String(r[12]).toUpperCase() === 'TRUE', loai: String(r[13] || ''), layDiem: /^(dau|tb)$/.test(String(r[14] || '')) ? String(r[14]) : 'cao', dong: i + 2 };
  }).filter(function (g) { return g.ma; });
}

/** Các lượt của 1 lần giao trong danh sách lượt (tên đề kết thúc bằng "[GDxxx]"). Hàm thuần. */
function kdLuotCuaGiao_(luot, maGiao) {
  var duoi = '[' + maGiao + ']';
  return luot.filter(function (l) { var d = String(l.de || ''); return d.slice(-duoi.length) === duoi; });
}

/** Điểm thang 10 ghi sổ của 1 em: lần làm đầu tiên, lần cao nhất hoặc trung bình các lần (cô chọn khi giao). luotGiao xếp theo thứ tự làm. Hàm thuần. */
function kdDiemLay_(g, luotGiao) {
  var ds = luotGiao.map(function (l) { return l.soCau ? l.soDung / l.soCau * 10 : 0; });
  if (!ds.length) return null;
  return Math.round((g.layDiem === 'dau' ? ds[0] : g.layDiem === 'tb' ? ds.reduce(function (a, b) { return a + b; }, 0) / ds.length : Math.max.apply(null, ds)) * 10) / 10;
}

/** Em có thuộc lần giao này không. */
function kdHsTrongGiao_(hs, g) {
  var lops = hs.lops && hs.lops.length ? hs.lops : [hs.lop];
  return g.lop.some(function (l) { return lops.some(function (x) { return ddLopBang_(x, l); }); });
}

/** Trạng thái 1 lần giao với 1 em. Hàm thuần. → {soLanLam, diemCao, soCau, conLuot, hetHan} */
function kdTrangThaiGiao_(g, luotGiao, homNay) {
  var cao = null, soCau = 0;
  luotGiao.forEach(function (l) { var d = l.soCau ? l.soDung / l.soCau * 10 : 0; if (cao === null || d > cao) { cao = d; soCau = l.soCau; } });
  var hetHan = !!g.han && homNay > g.han, hetLuot = g.soLan > 0 && luotGiao.length >= g.soLan;
  return { soLanLam: luotGiao.length, diemCao: cao === null ? null : Math.round(cao * 10) / 10, soCau: soCau, conLuot: !hetHan && !hetLuot, hetHan: hetHan };
}

/** Đề cô giao cho 1 em (layDuLieu). Ẩn đề đã hết hạn quá 7 ngày. */
function deGiaoCuaHs_(hs, luot) {
  var hn = homNay_(), boDe = {};
  var ds = kdDocGiao_().filter(function (g) { return g.bat && kdHsTrongGiao_(hs, g) && (!g.han || hn <= nvNgayCong_(g.han, 7)); });
  if (!ds.length) return [];
  kdDocBoDe_().forEach(function (r) { boDe[String(r[0])] = String(r[4]).split(',').filter(String).length; });
  return ds.map(function (g) {
    var tt = kdTrangThaiGiao_(g, kdLuotCuaGiao_(luot, g.ma), hn);
    return { ma: g.ma, ten: g.ten, soCau: boDe[g.maBoDe] || 0, han: g.han, soLan: g.soLan, phut: g.phut, roiToiDa: g.roi, tai: g.tai, giaoVien: g.giaoVien,
      soLanLam: tt.soLanLam, diemCao: tt.diemCao, conLuot: tt.conLuot, hetHan: tt.hetHan, taoLuc: g.taoLuc };
  }).filter(function (x) {
    /* ẩn đề đã hết hạn, đề em đã làm đạt từ 7/10, và đề giao quá 2 tuần */
    if (x.hetHan) return false;
    if (x.soLanLam && Number(x.diemCao) >= KD_GIAO_AN_DIEM) return false;
    var t = String(x.taoLuc || '').slice(0, 10);
    return !/^\d{4}-\d{2}-\d{2}$/.test(t) || hn <= nvNgayCong_(t, KD_GIAO_AN_NGAY);
  }).reverse();
}

/** Câu của đề giao cho em (layDe '@giao:…'). → { cau, nhan } */
function kdCauDeGiao_(hs, maGiao) {
  var g = kdDocGiao_().filter(function (x) { return x.ma === maGiao; })[0];
  if (!g || !g.bat) throw new Error('Đề này cô đã thu hồi hoặc không còn.');
  if (!kdHsTrongGiao_(hs, g)) throw new Error('Đề này không giao cho lớp của em.');
  var tt = kdTrangThaiGiao_(g, kdLuotCuaGiao_(luotCuaHs_(hs.ma), g.ma), homNay_());
  if (tt.hetHan) throw new Error('Đề đã hết hạn nộp.');
  if (!tt.conLuot) throw new Error('Em đã làm đủ ' + g.soLan + ' lần cho đề này.');
  var r = kdDocBoDe_().filter(function (x) { return String(x[0]) === g.maBoDe; })[0];
  if (!r || String(r[8]).toUpperCase() === 'FALSE') throw new Error('Bộ đề không còn.');
  var theoMa = {};
  nganHang_().forEach(function (c) { if (!/^(false|0|tắt)$/i.test(String(c.Bat == null ? '' : c.Bat))) theoMa[String(c.MaCau)] = c; });
  var cau = String(r[4]).split(',').filter(function (m) { return theoMa[m]; }).map(function (m) { return theoMa[m]; });
  if (!cau.length) throw new Error('Bộ đề chưa có câu nào dùng được.');
  if (g.tron) for (var i = cau.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = cau[i]; cau[i] = cau[j]; cau[j] = t; }
  return { cau: cau, nhan: 'Đề cô giao: ' + g.ten + ' [' + g.ma + ']', phut: g.phut, roi: g.roi };
}

/** gvGiaoDe(token, maBoDe, dsLop, han, soLan, tron, phut) → { ma }. phut: thời gian làm bài (0 = không tính giờ). */
function gvGiaoDe(token, maBoDe, dsLop, han, soLan, tron, phut, roiToiDa, choTai, loai, layDiem) {
  var a = gvAuth_(token);
  var bo = kdDocBoDe_().filter(function (r) { return String(r[0]) === String(maBoDe) && String(r[8]).toUpperCase() !== 'FALSE'; })[0];
  if (!bo) throw new Error('Không thấy bộ đề ' + maBoDe + '.');
  var lops = (Array.isArray(dsLop) ? dsLop : []).map(function (l) { return ddLopCuaGv_(a, String(l)); }).filter(function (l, i, x) { return x.indexOf(l) === i; });
  if (!lops.length) throw new Error('Chọn ít nhất 1 lớp.');
  han = String(han || '');
  if (han && (!/^\d{4}-\d{2}-\d{2}$/.test(han) || han < homNay_())) throw new Error('Hạn nộp không hợp lệ.');
  soLan = Math.max(0, Math.min(20, Math.round(Number(soLan) || 0)));
  phut = Math.max(0, Math.min(180, Math.round(Number(phut) || 0)));
  roiToiDa = Math.max(0, Math.min(20, Math.round(Number(roiToiDa) || 0)));
  loai = /^(btvn|kt15|kt50)$/.test(String(loai)) ? String(loai) : '';
  layDiem = /^(dau|tb)$/.test(String(layDiem)) ? String(layDiem) : 'cao';
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var sh = kdTabGiao_(), max = 0;
    kdDocGiao_().forEach(function (g) { var m = /^GD(\d+)$/.exec(g.ma); if (m && Number(m[1]) > max) max = Number(m[1]); });
    var ma = 'GD' + ('000' + (max + 1)).slice(-3);
    sh.getRange(sh.getLastRow() + 1, 1, 1, KD_GIAO_HEAD.length).setNumberFormat('@')
      .setValues([[ma, String(bo[0]), String(bo[1]), lops.join(', '), han, String(soLan), tron === false || choTai === true ? 'FALSE' : 'TRUE', a.ten, gioNay_(), 'TRUE', String(phut), String(roiToiDa), choTai === true ? 'TRUE' : 'FALSE', loai, layDiem]]);
    if (typeof tbDeMoi_ === 'function') try { tbDeMoi_(lops, String(bo[1]), String(bo[4]).split(',').filter(String).length, han, phut); } catch (e) { }
    return { ma: ma, lop: lops };
  } finally { lock.releaseLock(); }
}

/** Các lần giao cho lớp của thầy cô, kèm tiến độ. */
/** Xem (không sửa) mọi đề đã giao: tài khoản phụ trách tất cả lớp, hoặc có tên trong cấu hình GV_XEM_MOI_DE. */
function kdXemMoiDe_(a) {
  if (deQuyenTatCa_(a)) return true;
  var v = docCauHinh_().GV_XEM_MOI_DE;
  if (v === undefined || v === null) v = 'Hà My';
  return String(v).split(',').some(function (t) { return t.trim() === a.ten; });
}

function gvGiaoDeDs(token) {
  var a = gvAuth_(token), hn = homNay_();
  var xemMoi = kdXemMoiDe_(a);
  var ds = kdDocGiao_().filter(function (g) { return g.bat && (xemMoi || g.lop.some(function (l) { return a.lop.some(function (x) { return ddLopBang_(x, l); }); })); });
  var hs = hsConHoc_(), luot = docBang_(TAB.LUOT);
  return { lop: a.lop, ds: ds.map(function (g) {
    var em = hs.filter(function (h) { return kdHsTrongGiao_(h, g); }), daLam = 0, tong = 0, n = 0;
    em.forEach(function (h) {
      var l = kdLuotCuaGiao_(luot.filter(function (r) { return String(r[1]) === h.ma; }).map(function (r) { return { de: r[3], soCau: Number(r[4]), soDung: Number(r[5]) }; }), g.ma);
      var tt = kdTrangThaiGiao_(g, l, hn);
      if (tt.soLanLam) { daLam++; tong += kdDiemLay_(g, l); n++; }
    });
    return { ma: g.ma, maBoDe: g.maBoDe, ten: g.ten, lop: g.lop, han: g.han, soLan: g.soLan, tron: g.tron, phut: g.phut, roiToiDa: g.roi, tai: g.tai, loai: g.loai, layDiem: g.layDiem, giaoVien: g.giaoVien, taoLuc: g.taoLuc,
      soEm: em.length, daLam: daLam, tb: n ? Math.round(tong / n * 10) / 10 : null, hetHan: !!g.han && hn > g.han };
  }).reverse() };
}

/** Câu trả lời của học sinh viết ra cho giáo viên đọc. */
function kdChuTraLoi_(c, v) {
  if (v && typeof v === 'object') v = JSON.stringify(v);
  v = String(v == null ? '' : v);
  if (!v) return '';
  if (c.Loai === 'TN') {
    var lc = []; try { lc = JSON.parse(c.LuaChon || '[]'); } catch (e) { }
    var i = 'ABCD'.indexOf(v.toUpperCase());
    return i >= 0 && lc[i] != null ? v.toUpperCase() + '. ' + lc[i] : v;
  }
  if (v.charAt(0) === '[') { try { return JSON.parse(v).join(' · '); } catch (e) { } }
  return v;
}

/** Danh sách mã câu của 1 bộ đề và bảng tra câu. */
function kdCauCuaBo_(maBoDe, boRows, theoMa) {
  var r = boRows.filter(function (x) { return String(x[0]) === maBoDe; })[0];
  return r ? String(r[4]).split(',').filter(function (m) { return theoMa[m]; }) : [];
}

/** Bài làm của 1 em trong 1 đề giao: lấy lần điểm cao nhất (bằng nhau thì lần sau). rows = các dòng LuotLuyen của em. */
function kdBaiLam_(rows, maGiao, dsMa, theoMa, layDau) {
  var chon = null, cao = -1;
  rows.forEach(function (r) {
    if (!kdLuotCuaGiao_([{ de: r[3] }], maGiao).length) return;
    var d = Number(r[4]) ? Number(r[5]) / Number(r[4]) : 0;
    if (layDau ? !chon : d >= cao) { cao = d; chon = r; }
  });
  if (!chon) return null;
  var ct = []; try { ct = JSON.parse(chon[8] || '[]'); } catch (e) { }
  var tl = {}; (ct instanceof Array ? ct : []).forEach(function (x) { if (x instanceof Array && x[0]) tl[String(x[0])] = x; });
  var o = { luc: String(chon[2] || ''), soCau: 0, daTraLoi: 0, dung: 0, sai: 0, trong: 0, ct: {} };
  dsMa.forEach(function (m) {
    var x = tl[m]; if (!x) return;
    var chu = kdChuTraLoi_(theoMa[m], x[1]), d = Number(x[2]) || 0;
    o.soCau++;
    if (chu) { o.daTraLoi++; if (d >= 1) o.dung++; else o.sai++; } else o.trong++;
    o.ct[m] = [chu, d];
  });
  return o;
}

/** Các đề đã giao cho 1 em kèm từng câu đúng / sai (dùng cho "In dữ liệu học tập"). */
function kdDeGiaoChiTiet_(hs, rows) {
  var theoMa = {}; nganHang_().forEach(function (c) { theoMa[String(c.MaCau)] = c; });
  var boRows = kdDocBoDe_();
  return kdDocGiao_().filter(function (g) { return g.bat && kdHsTrongGiao_(hs, g); }).map(function (g) {
    var dsMa = kdCauCuaBo_(g.maBoDe, boRows, theoMa), b = kdBaiLam_(rows, g.ma, dsMa, theoMa, g.layDiem === 'dau');
    var lan = rows.filter(function (r) { return kdLuotCuaGiao_([{ de: r[3] }], g.ma).length; }).length;
    var o = { ma: g.ma, ten: g.ten, han: g.han, lan: lan, soCau: b ? b.soCau : dsMa.length };
    if (!b) return o;
    o.luc = b.luc; o.daTraLoi = b.daTraLoi; o.dung = b.dung; o.sai = b.sai; o.trong = b.trong;
    o.cau = [];
    dsMa.forEach(function (m, i) {
      var x = b.ct[m]; if (!x) return;
      var c = theoMa[m];
      o.cau.push({ so: i + 1, de: String(c.De || ''), traLoi: x[0], dapAn: kdChuTraLoi_(c, c.DapAn), diem: x[1] });
    });
    return o;
  }).reverse();
}

/** Kết quả từng em của 1 lần giao. */
function gvGiaoDeKq(token, maGiao, layDiem) {
  var a = gvAuth_(token), hn = homNay_();
  var g = kdDocGiao_().filter(function (x) { return x.ma === maGiao; })[0];
  if (!g) throw new Error('Không thấy lần giao ' + maGiao + '.');
  if (!kdXemMoiDe_(a) && !g.lop.some(function (l) { return a.lop.some(function (x) { return ddLopBang_(x, l); }); })) throw new Error('Thầy/cô không phụ trách lớp này.');
  if (/^(dau|cao|tb)$/.test(String(layDiem))) g.layDiem = layDiem;   /* xem/ghi theo cách lấy điểm khác lúc giao */
  return kdKetQua_(g);
}

/** Đề BTVN đã hết hạn (trong 7 ngày qua) chưa tự ghi vào Sheet lớp. Đề không có hạn thì không tự ghi. */
function kdCanGhiSheet_() {
  var hn = homNay_(), tu = new Date(Date.parse(hn + 'T00:00:00Z') - 7 * 86400000).toISOString().slice(0, 10), p = PropertiesService.getScriptProperties();
  return kdDocGiao_().filter(function (g) { return g.bat && g.loai === 'btvn' && g.han && g.han < hn && g.han >= tu && !p.getProperty('GHI_SHEET_' + g.ma); }).map(kdKetQua_);
}
function kdDaGhiSheet_(ma) { PropertiesService.getScriptProperties().setProperty('GHI_SHEET_' + ma, homNay_()); }

/** Kết quả 1 lần giao (không kiểm quyền – nơi gọi phải kiểm). */
function kdKetQua_(g) {
  var hn = homNay_();
  var luot = docBang_(TAB.LUOT);
  var theoMa = {}; nganHang_().forEach(function (c) { theoMa[String(c.MaCau)] = c; });
  var dsMa = kdCauCuaBo_(g.maBoDe, kdDocBoDe_(), theoMa);
  var em = hsConHoc_().filter(function (h) { return kdHsTrongGiao_(h, g); }).map(function (h) {
    var bl = kdBaiLam_(luot.filter(function (r) { return String(r[1]) === h.ma; }), g.ma, dsMa, theoMa, g.layDiem === 'dau');
    var l = kdLuotCuaGiao_(luot.filter(function (r) { return String(r[1]) === h.ma; }).map(function (r) {
      var rb = null; try { rb = r[9] ? JSON.parse(r[9]) : null; } catch (e) { }
      return { de: r[3], soCau: Number(r[4]), soDung: Number(r[5]), thoiGian: String(r[2]), giay: Number(r[6]), roi: rb };
    }), g.ma);
    var tt = kdTrangThaiGiao_(g, l, hn), cuoi = l[l.length - 1];
    var roiLan = 0, roiGiay = 0, tuNop = false;
    l.forEach(function (x) { if (x.roi) { roiLan += Number(x.roi.lan) || 0; roiGiay += Number(x.roi.giay) || 0; if (x.roi.tuNop) tuNop = true; } });
    var lopEm = (h.lops && h.lops.length ? h.lops : [h.lop]).filter(function (x) { return g.lop.some(function (y) { return ddLopBang_(x, y); }); })[0] || h.lop;
    return { ma: h.ma, ten: h.hoTen, lop: lopEm, soLanLam: tt.soLanLam, diemCao: kdDiemLay_(g, l), lanCuoi: cuoi ? cuoi.thoiGian.slice(0, 16) : '', giay: cuoi ? cuoi.giay : 0, roiLan: roiLan, roiGiay: roiGiay, tuNop: tuNop, bai: bl };
  });
  em.sort(function (x, y) { return x.lop < y.lop ? -1 : x.lop > y.lop ? 1 : (x.diemCao === null) - (y.diemCao === null) || (y.diemCao || 0) - (x.diemCao || 0); });
  var cau = dsMa.map(function (m) { var c = theoMa[m]; return { maCau: m, de: String(c.De || ''), bai: String(c.Bai || c.Chuong || ''), dapAn: kdChuTraLoi_(c, c.DapAn) }; });
  return { ma: g.ma, ten: g.ten, lop: g.lop, han: g.han, soLan: g.soLan, loai: g.loai, layDiem: g.layDiem, taoLuc: g.taoLuc, em: em, cau: cau };
}

/** Thu hồi (ẩn với học sinh); lượt đã làm vẫn giữ. */
function gvGiaoDeThu(token, maGiao) {
  var a = gvAuth_(token), tatCa = deQuyenTatCa_(a);
  var g = kdDocGiao_().filter(function (x) { return x.ma === maGiao; })[0];
  if (!g) throw new Error('Không thấy lần giao ' + maGiao + '.');
  if (!tatCa && g.giaoVien !== a.ten) throw new Error('Đề này do giáo viên khác giao.');
  SpreadsheetApp.getActive().getSheetByName('GiaoDe').getRange(g.dong, 10).setValues([['FALSE']]);
  return { ok: true };
}

/** Kiểm tra phiên giáo viên (dùng trước khi tải ảnh lên kho ảnh). */
function gvXacThuc(token) { var a = gvAuth_(token); return { ten: a.ten }; }

/* ---------- Độ khó tự động theo tỉ lệ học sinh làm đúng (v1.x) ----------
   > 80% đúng → 1 Dễ · 60–80% → 2 Vừa · 40–60% → 3 Khá · 20–40% → 4 Khó · < 20% → 5 Rất khó.
   Mỗi lượt luyện / đề giao trong LuotLuyen (cột ChiTiet = [[maCau, traLoi, diem], …]); câu có điểm lẻ (Đ/S, ghép…) tính theo điểm. */
function kdDoKhoTheoTiLe_(tl) { return tl > 0.8 ? 1 : tl >= 0.6 ? 2 : tl >= 0.4 ? 3 : tl >= 0.2 ? 4 : 5; }

/** Thống kê từng câu từ các dòng LuotLuyen. Hàm thuần. → { maCau: { lam, dung, tiLe, doKho } }
    Chỉ tính LẦN ĐẦU mỗi em gặp câu đó (cô chốt 29/12): làm lại đã biết đáp án nên không còn khách quan. lam = số em đã làm. */
function kdThongKeCau_(luotRows) {
  var o = {}, daLam = Object.create(null);
  (luotRows || []).forEach(function (r) {
    var ct; try { ct = JSON.parse(r[8] || '[]'); } catch (e) { return; }
    if (!(ct instanceof Array)) return;
    ct.forEach(function (x) {
      if (!(x instanceof Array) || !x[0]) return;
      var m = String(x[0]), d = Math.max(0, Math.min(1, Number(x[2]) || 0)), khoa = String(r[1]) + '|' + m;
      if (daLam[khoa]) return;
      daLam[khoa] = 1;
      var t = o[m] || (o[m] = { lam: 0, dung: 0 });
      t.lam++; t.dung += d;
    });
  });
  Object.keys(o).forEach(function (m) { var t = o[m]; t.tiLe = t.lam ? t.dung / t.lam : 0; t.doKho = kdDoKhoTheoTiLe_(t.tiLe); t.dung = Math.round(t.dung * 100) / 100; });
  return o;
}

/** Ghi độ khó cho câu đủ số lượt. → { doi, xet } */
function kdDatDoKhoTuDong_(toiThieu) {
  if (toiThieu == null) { var v = Number(docCauHinh_()['DO_KHO_TU_DONG_TOI_THIEU']); toiThieu = isFinite(v) && String(docCauHinh_()['DO_KHO_TU_DONG_TOI_THIEU']) !== '' ? v : 10; }
  if (!(toiThieu > 0)) return { doi: 0, xet: 0, tat: true };
  var tk = kdThongKeCau_(docBang_(TAB.LUOT)), sh = SpreadsheetApp.getActive().getSheetByName(TAB.CAU);
  if (!sh) return { doi: 0, xet: 0 };
  var rows = docBang_(TAB.CAU), cK = HEADERS.NganHangCau.indexOf('DoKho') + 1, doi = 0, xet = 0;
  rows.forEach(function (r, i) {
    var t = tk[String(r[0])];
    if (!t || t.lam < toiThieu) return;
    xet++;
    if (String(r[cK - 1]) === String(t.doKho)) return;
    sh.getRange(i + 2, cK, 1, 1).setNumberFormat('@').setValue(String(t.doKho));
    doi++;
  });
  if (doi) PropertiesService.getScriptProperties().setProperty('DATA_VER', String(Date.now()));
  return { doi: doi, xet: xet };
}

/** Giáo viên: xem thống kê + cập nhật ngay. */
function gvDoKhoTuDong(token, apDung) {
  var a = gvAuth_(token), cfg = docCauHinh_(), v = Number(cfg['DO_KHO_TU_DONG_TOI_THIEU']);
  var toiThieu = String(cfg['DO_KHO_TU_DONG_TOI_THIEU'] == null ? '' : cfg['DO_KHO_TU_DONG_TOI_THIEU']) !== '' && isFinite(v) ? v : 10;
  var kq = null;
  if (apDung) {
    var lock = LockService.getScriptLock(); lock.waitLock(20000);
    try { kq = kdDatDoKhoTuDong_(toiThieu > 0 ? toiThieu : 10); } finally { lock.releaseLock(); }
  }
  var tk = kdThongKeCau_(docBang_(TAB.LUOT)), dem = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 }, du = 0, chua = 0;
  Object.keys(tk).forEach(function (m) { if (tk[m].lam >= (toiThieu || 10)) { du++; dem[tk[m].doKho]++; } else chua++; });
  return { toiThieu: toiThieu, tat: !(toiThieu > 0), du: du, chua: chua, dem: dem, kq: kq };
}

/** Tỉ lệ làm đúng gửi kèm câu cho màn kho (gvKhoTim / gvBoDeXem). */
function kdGanTiLe_(ds) {
  var tk = kdThongKeCau_(docBang_(TAB.LUOT));
  ds.forEach(function (c) { var t = tk[c.maCau]; if (t) { c.lam = t.lam; c.tiLe = Math.round(t.tiLe * 100); } });
  return ds;
}

/* ---------- Tạo đề ngẫu nhiên theo mức (1 Dễ · 2 Vừa · 3 Khá · 4 Khó · 5 Rất khó) ---------- */
var KD_MUC = {
  khoidong: { ten: '🌱 Khởi động', phan: [[[1], 0.8, 'Dễ'], [[3, 4, 5], 0.2, 'Thử thách']] },
  vungvang: { ten: '🚶 Vững vàng', phan: [[[1, 2], 0.6, 'Dễ + Vừa'], [[3], 0.4, 'Khá']] },
  tangtoc: { ten: '🔥 Tăng tốc', phan: [[[1, 2], 0.3, 'Dễ + Vừa'], [[3], 0.5, 'Khá'], [[4, 5], 0.2, 'Khó + Rất khó']] },
  chinhphuc: { ten: '🏆 Chinh phục', phan: [[[2], 0.2, 'Vừa'], [[3], 0.4, 'Khá'], [[4, 5], 0.4, 'Khó + Rất khó']] }
};
var KD_MON_GOP = { HOA_SINH: ['Hoá học', 'Sinh học'] };

/** Câu thuộc phần lớp đã học? daHoc = { bai: {tên không dấu:1}, chuong: {chương học trọn:1} }.
    Câu có bài: bài phải được tích. Câu chỉ có chương: chương phải được tích trọn. Hàm thuần. */
function kdDaHoc_(c, daHoc) {
  var b = boDau_(String(c.Bai || ''));
  if (b) return !!daHoc.bai[b];
  var ch = boDau_(String(c.Chuong || ''));
  return !!(ch && daHoc.chuong[ch]);
}

/** Số thứ tự bài trong SGK KHTN của câu (bài ghi "Bài 13. …" → 13; chỉ có chương → bài cuối của chương). 0 nếu không rõ. Hàm thuần. */
function kdSoBai_(lop, c) {
  var m = /^\s*bài\s*(\d+)/i.exec(String(c.Bai || ''));
  if (m) return Number(m[1]);
  var ch = boDau_(String(c.Chuong || '')), ct = CT_KHTN[String(lop)] || [], so = 0;
  if (!ch) return 0;
  ct.forEach(function (x) {
    if (boDau_(x[1]) !== ch) return;
    x[2].forEach(function (b) { var k = /^\s*bài\s*(\d+)/i.exec(b); if (k) so = Math.max(so, Number(k[1])); });
  });
  return so;
}

/** Chia n câu theo tỉ lệ (phần dư lớn nhất). Hàm thuần. */
function kdChiaSo_(n, tiLe) {
  var g = tiLe.map(function (t) { return n * t; }), ra = g.map(Math.floor), con = n - ra.reduce(function (a, b) { return a + b; }, 0);
  g.map(function (x, i) { return [x - Math.floor(x), i]; }).sort(function (a, b) { return b[0] - a[0] || a[1] - b[1]; })
    .slice(0, con).forEach(function (x) { ra[x[1]]++; });
  return ra;
}
function kdTron_(a, rnd) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor((rnd || Math.random)() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
function kdDk_(c) { var d = Math.round(Number(c.DoKho) || 1); return d < 1 ? 1 : d > 5 ? 5 : d; }

/** Lấy ngẫu nhiên theo mức. Hàm thuần (rnd tuỳ chọn để test). → { ds: [câu gốc], bao: [chuỗi], chia: [{nhan, can, co}] } */
function kdLayNgauNhien_(pool, soCau, muc, rnd) {
  var cfg = KD_MUC[muc] || KD_MUC.khoidong, dung = {}, ds = [], bao = [], chia = [];
  var theoDk = { 1: [], 2: [], 3: [], 4: [], 5: [] };
  kdTron_(pool, rnd).forEach(function (c) { theoDk[kdDk_(c)].push(c); });
  var so = kdChiaSo_(soCau, cfg.phan.map(function (p) { return p[1]; }));
  cfg.phan.forEach(function (p, i) {
    var gop = [];
    p[0].forEach(function (d) { gop = gop.concat(theoDk[d]); });
    theoDk['g' + i] = kdTron_(gop, rnd);
    var ra = [];
    theoDk['g' + i].forEach(function (c) { if (ra.length < so[i] && !dung[c.MaCau]) { ra.push(c); dung[c.MaCau] = 1; } });
    var thieu = so[i] - ra.length, bu = 0, nguon = [];
    if (thieu > 0) {
      var min = Math.min.apply(null, p[0]), max = Math.max.apply(null, p[0]), thu = [];
      for (var d = min - 1; d >= 1; d--) thu.push(d);
      for (d = max + 1; d <= 5; d++) thu.push(d);
      thu.forEach(function (d) {
        theoDk[d].forEach(function (c) { if (bu < thieu && !dung[c.MaCau]) { ds.push(c); dung[c.MaCau] = 1; bu++; if (nguon.indexOf(KD_TEN_DK[d]) < 0) nguon.push(KD_TEN_DK[d]); } });
      });
      bao.push('Cần ' + so[i] + ' câu ' + p[2] + ', kho chỉ có ' + ra.length + (bu ? ' → đã bù ' + bu + ' câu ' + nguon.join(', ') : '') + '.');
    }
    chia.push({ nhan: p[2], can: so[i], co: ra.length });
    ds = ds.concat(ra);
  });
  if (ds.length < soCau) bao.push('Kho chỉ đủ ' + ds.length + '/' + soCau + ' câu theo bộ lọc này.');
  ds.sort(function (a, b) { return kdDk_(a) - kdDk_(b); });
  return { ds: ds, bao: bao, chia: chia };
}
var KD_TEN_DK = { 1: 'Dễ', 2: 'Vừa', 3: 'Khá', 4: 'Khó', 5: 'Rất khó' };

/** gvDeNgauNhien(token, loc {lop, mon | 'HOA_SINH', chuong, bai, loai, denBai, daHoc: {bai:[], chuong:[]} các bài/chương lớp đã học}, soCau, muc, doi?) 
    doi = { tru: [mã đang có], doKho }: lấy 1 câu thay (cùng độ khó nếu còn). */
function gvDeNgauNhien(token, loc, soCau, muc, doi) {
  gvAuth_(token);
  loc = loc || {};
  var gop = KD_MON_GOP[loc.mon], l2 = { lop: loc.lop, loai: loc.loai };
  if (!gop) { l2.mon = loc.mon; l2.chuong = loc.chuong; l2.bai = loc.bai; }
  if (!l2.lop) throw new Error('Chọn lớp trước nhé.');
  var denBai = Math.floor(Number(loc.denBai) || 0);
  var daHoc = null;
  if (loc.daHoc && (loc.daHoc.bai || []).length + (loc.daHoc.chuong || []).length) {
    daHoc = { bai: {}, chuong: {} };
    (loc.daHoc.bai || []).forEach(function (x) { daHoc.bai[boDau_(String(x))] = 1; });
    (loc.daHoc.chuong || []).forEach(function (x) { daHoc.chuong[boDau_(String(x))] = 1; });
  }
  var pool = kdLocCau_(nganHang_(), l2).filter(function (c) {
    if (/^(false|0|không)$/i.test(String(c.Bat))) return false;
    if (gop && gop.indexOf(String(c.Mon)) < 0) return false;
    if (denBai) { var sb = kdSoBai_(l2.lop, c); if (sb && sb > denBai) return false; }
    if (daHoc && !kdDaHoc_(c, daHoc)) return false;
    return true;
  });
  if (doi) {
    var tru = {}; (doi.tru || []).forEach(function (m) { tru[String(m)] = 1; });
    var con = kdTron_(pool.filter(function (c) { return !tru[String(c.MaCau)]; }));
    var dk = Number(doi.doKho) || 1, c1 = con.filter(function (c) { return kdDk_(c) === dk; })[0] || con.sort(function (a, b) { return Math.abs(kdDk_(a) - dk) - Math.abs(kdDk_(b) - dk); })[0];
    if (!c1) throw new Error('Hết câu khác để đổi.');
    return { cau: kdGanTiLe_([kdTomCau_(c1)])[0] };
  }
  soCau = Math.max(1, Math.min(100, Math.floor(Number(soCau) || 10)));
  if (!pool.length) throw new Error('Không có câu nào khớp bộ lọc.');
  var r = kdLayNgauNhien_(pool, soCau, muc);
  return { ds: kdGanTiLe_(r.ds.map(kdTomCau_)), bao: r.bao, chia: r.chia, tong: pool.length, muc: (KD_MUC[muc] || KD_MUC.khoidong).ten };
}

/* ---------- Học sinh in đề ra giấy tự ôn (không chấm, không cộng EXP, không kèm đáp án) ---------- */
var IN_DE_TOI_DA_NGAY = 5;
function modInDe(token, chuong, soCau) {
  var hs = auth_(token);
  chuong = String(chuong || '');
  if (/^@(giao|td):/.test(chuong)) throw new Error('Đề cô giao và thách đấu không in được.');
  var props = PropertiesService.getScriptProperties(), k = 'IN_DE_' + hs.ma, hn = homNay_();
  var cu = String(props.getProperty(k) || '').split('|'), dem = cu[0] === hn ? Number(cu[1]) || 0 : 0;
  if (dem >= IN_DE_TOI_DA_NGAY) throw new Error('Hôm nay em đã in ' + IN_DE_TOI_DA_NGAY + ' đề rồi, mai in tiếp nhé.');
  var bank = typeof nganHangHs_ === 'function' ? nganHangHs_(hs) : nganHang_();
  var n = Math.max(5, Math.min(40, Math.floor(Number(soCau) || 20)));
  var cau = chonCau_(bank, chuong, n, Math.random);
  if (!cau.length) throw new Error('Chưa có câu hỏi cho phần này.');
  props.setProperty(k, hn + '|' + (dem + 1));
  var ten = nhanPhan_(chuong) || 'Tổng hợp mọi chương';
  return {
    ten: ten, lop: hs.lop, conLai: IN_DE_TOI_DA_NGAY - dem - 1,
    cau: cau.map(function (c) {
      var lc = []; try { lc = JSON.parse(c.LuaChon || '[]'); } catch (e) { }
      return { loai: String(c.Loai || ''), de: String(c.De || ''), luaChon: lc instanceof Array ? lc : [], anh: String(c.Anh || '') };
    })
  };
}

/** Học sinh tải đề cô giao (chỉ khi cô bật "Cho tải đề"): không kèm đáp án, không tính là một lần làm. */
function modTaiDe(token, maGiao) {
  var hs = auth_(token);
  maGiao = String(maGiao || '');
  var g = kdDocGiao_().filter(function (x) { return x.ma === maGiao; })[0];
  if (!g || !g.tai) throw new Error('Đề này cô không cho tải xuống.');
  var de = kdCauDeGiao_(hs, maGiao);
  return {
    ten: g.ten, lop: hs.lop, phut: g.phut,
    cau: de.cau.map(function (c) {
      var lc = []; try { lc = JSON.parse(c.LuaChon || '[]'); } catch (e) { }
      var loai = String(c.Loai || '');
      if (loai === 'GHEP' && lc && lc.phai) lc = { trai: lc.trai, phai: kdTron_(lc.phai.slice()) };
      else if (loai === 'SAPXEP' && lc instanceof Array) lc = kdTron_(lc.slice());
      return { loai: loai, de: String(c.De || ''), luaChon: lc || [], anh: String(c.Anh || '') };
    })
  };
}
