// Kiểm thử v0.9: kho đề KHTN 6–9 (chương trình, phân loại, tìm từ khoá, bộ đề, đọc file Word .docx).
// node test_kho_de.js <Code.js ghép> <test.json> <bank.json>
const fs = require('fs'), path = require('path');
const src = fs.readFileSync(path.join(__dirname, 'test_mod_de.js'), 'utf8');
const khung = src.slice(0, src.indexOf('/* ---------- 1. Đọc mẫu chữ'));
const M = new Function('require', 'process', 'console', '__dirname', khung + '\nreturn { run, db, goi, J, eq, throws, bank, kq: () => [ok, fail] };')(require, process, console, __dirname);
const { run, db, goi, J, bank } = M;
let ok = 0, fail = 0;
const eq = (a, b, m) => { if (JSON.stringify(a) === JSON.stringify(b)) ok++; else { fail++; console.log('SAI:', m, JSON.stringify(a), '!=', JSON.stringify(b)); } };
const throws = (f, re, m) => { try { f(); fail++; console.log('SAI (không báo lỗi):', m); } catch (e) { if (re.test(e.message)) ok++; else { fail++; console.log('SAI lỗi:', m, e.message); } } };
const T = n => db.getSheetByName(n);

/* ---------- 1. Chương trình ---------- */
const cay = J(run('kdCay_()'));

eq(run('kdChuongCuaBai_')('8', 'Bài 18. Tác dụng làm quay của lực. Moment lực'), 'Chương IV. Tác dụng làm quay của lực', 'chuong cua bai lop 8');
eq(run('kdChuongCuaBai_')('7', 'bai 13. do to va do cao cua am'), 'Chương IV. Âm thanh', 'chuong cua bai khong dau');
eq(run('kdChuongCuaBai_')('8', 'Bài 99. Không có'), '', 'bai khong co');
eq(run('kdChuongCuaBai_')('', 'Bài 1. Giới thiệu về Khoa học tự nhiên'), 'Chương I. Mở đầu về Khoa học tự nhiên', 'khong ro lop: bai duy nhat');
eq(Object.keys(cay), ['6', '7', '8', '9'], '4 khối');
eq(Object.keys(cay['8']), ['Vật lý', 'Hoá học', 'Sinh học'], '3 môn');
eq(cay['6']['Vật lý'].map(c => c.chuong.split('.')[0]), ['Chương I', 'Chương VIII', 'Chương IX', 'Chương X'], 'Lý 6: mở đầu + VIII–X');
eq(cay['6']['Sinh học'][0].chuong, cay['6']['Hoá học'][0].chuong, 'chương mở đầu có ở cả 3 môn');
eq(cay['8']['Vật lý'].find(c => /Khối lượng riêng/.test(c.chuong)).bai[4], 'Bài 17. Lực đẩy Archimedes', 'bài 17 lớp 8');
eq(cay['9']['Hoá học'].length, 6, 'Hoá 9: mở đầu + 5 chương');
eq(cay['7']['Sinh học'].reduce((s, c) => s + c.bai.length, 0), 23, 'Sinh 7: 1 + 22 bài');
let tongBai = 0; ['6', '7', '8', '9'].forEach(l => run('CT_KHTN')[l].forEach(c => tongBai += c[2].length));
eq(tongBai, 55 + 42 + 47 + 51, 'tổng số bài 6–9');

/* ---------- 2. Đọc file Word ---------- */
const xml = fs.readFileSync(path.join(__dirname, 'du-lieu', 'document.xml'), 'utf8');
const d = J(run('docxXmlSangMau_')(xml, ''));
eq([d.baoCao.tong, d.baoCao.TN, d.baoCao.DS, d.baoCao.TLN, d.baoCao.boQuaTuLuan], [7, 4, 1, 2, 1], 'đếm câu theo phần, bỏ tự luận');
eq(d.baoCao.thieuDapAn, [], 'đủ đáp án');
const doc = J(run('docMauDe_')(d.chu));
eq(doc.loi, [], 'chữ sinh ra đọc lại được không lỗi');
eq(doc.cau.map(c => c.DapAn), ['B', 'C', 'B', 'A', 'ĐSĐS', '2000', '20'], 'đáp án: gạch chân, chữ đỏ, bảng phương án + bảng đáp án, khoá Đ/S, đáp số');
eq(JSON.parse(doc.cau[1].LuaChon), ['NaOH.', 'NaCl.', 'HCl.', 'CaO.'], 'câu + phương án chung một dòng');
eq(JSON.parse(doc.cau[3].LuaChon).slice(0, 2), ['m/V', 'x^2'], 'công thức Word → chữ');
eq(doc.cau[5].LoiGiai, 'D = m/V = 2/0,001 = 2000 kg/m³.', 'lời giải từ mục đáp án');
eq(doc.cau[4].LoiGiai, '', 'dòng chỉ có đáp án không thành lời giải');

/* XML viết tay: đáp án dấu *, "Đáp án: C" trong câu, đánh số tự động, tô nền, chữ đậm duy nhất, hình */
const W = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"';
const p = (...runs) => '<w:p>' + runs.map(r => typeof r === 'string' && r[0] !== '<' ? `<w:r><w:t xml:space="preserve">${r}</w:t></w:r>` : r).join('') + '</w:p>';
const run_ = (t, pr) => `<w:r><w:rPr>${pr}</w:rPr><w:t xml:space="preserve">${t}</w:t></w:r>`;
const numP = (t) => `<w:p><w:pPr><w:numPr><w:ilvl w:val="0"/><w:numId w:val="1"/></w:numPr></w:pPr><w:r><w:t>${t}</w:t></w:r></w:p>`;
const NUM = `<w:numbering ${W}><w:abstractNum w:abstractNumId="0"><w:lvl w:ilvl="0"><w:start w:val="1"/><w:numFmt w:val="upperLetter"/><w:lvlText w:val="%1."/></w:lvl></w:abstractNum><w:num w:numId="1"><w:abstractNumId w:val="0"/></w:num></w:numbering>`;
const x2 = `<w:document ${W}><w:body>` + [
  p('Câu 1. Vật nào dẫn điện tốt &amp; rẻ?'), p('A. Gỗ'), p('*B. Đồng'), p('C. Nhựa'), p('D. Sứ'),
  p('Câu 2. Chọn phát biểu đúng.'), numP('Ý một'), numP('Ý hai'), numP('Ý ba'), numP('Ý bốn'), p('Đáp án: C'),
  p('Câu 3. Hình bên là gì? ', '<w:r><w:drawing/></w:r>'), p('A. Lá  ', run_('B. Rễ', '<w:highlight w:val="yellow"/>'), '  C. Thân  D. Hoa'),
  p('Câu 4. Chất nào là base?'), p(run_('A. ', '<w:b/>'), 'HCl ', run_('B. ', '<w:b/>'), 'NaOH'), p(run_('C. ', '<w:b/>'), 'NaCl ', run_('D. KOH', '<w:b/>')),
  p('Câu 5: Gia tốc trọng trường bằng bao nhiêu m/s²?'), p('Lời giải: g ≈ 9,8 m/s².'),
  p('Câu 6. Phát biểu sau đúng hay sai?'), p('a) Nước sôi ở 100 °C (Đ)'), p('b) Nước đá nặng hơn nước lỏng cùng thể tích (S)')
].join('') + '</w:body></w:document>';
const d2 = J(run('docxXmlSangMau_')(x2, NUM));
const c2 = J(run('docMauDe_')(d2.chu.replace('=> ?', '=> 9,8')));
eq(c2.loi, [], 'xml tay: đọc lại không lỗi (sau khi điền đáp số câu thiếu)');
eq(c2.cau.map(c => c.Loai + ':' + c.DapAn), ['TN:B', 'TN:C', 'TN:B', 'TN:D', 'TLN:9,8', 'DS1:Đ', 'DS1:S'], 'dấu *, Đáp án:, tô nền, chữ đậm duy nhất, Đ/S trong ngoặc');
eq(JSON.parse(c2.cau[1].LuaChon), ['Ý một', 'Ý hai', 'Ý ba', 'Ý bốn'], 'đánh số A. B. tự động của Word');
eq(c2.cau[0].De, 'Vật nào dẫn điện tốt & rẻ?', 'giải mã &amp;');
eq(d2.baoCao.coHinh, ['Câu 3'], 'báo câu có hình');
eq(d2.baoCao.thieuDapAn, ['Câu 5'], 'báo câu thiếu đáp án');
eq(/\[HÌNH\]/.test(c2.cau[2].De), true, 'đề đánh dấu [HÌNH]');
const x3 = `<w:document ${W}><w:body>` + [p('Câu 1. Hỏi?'), p('A. a B. b C. c D. d'), p('Câu 2. Hỏi 2?'), p('A. a B. b C. c D. d'), p('BẢNG ĐÁP ÁN'), p('1.D 2.A')].join('') + '</w:body></w:document>';
eq(J(run('docMauDe_')(run('docxXmlSangMau_')(x3, '').chu)).cau.map(c => c.DapAn), ['D', 'A'], 'bảng đáp án dạng 1.D 2.A');
const x4 = `<w:document ${W}><w:body>` + [p('Câu 1. Hỏi?'), p('A. a'), p('B. b'), p('C. c'), p('D. d'), p('HƯỚNG DẪN GIẢI'), p('Câu 1. Chọn C'), p('Vì c là đúng nhất theo SGK.')].join('') + '</w:body></w:document>';
const c4 = J(run('docMauDe_')(run('docxXmlSangMau_')(x4, '').chu)).cau[0];
eq([c4.DapAn, c4.LoiGiai], ['C', 'Vì c là đúng nhất theo SGK.'], 'hướng dẫn giải: Chọn C + lời giải');

/* ---------- 3. Lưu có phân loại, tìm, bộ đề ---------- */
run('caiDat()');
const n0 = T('NganHangCau').rows.length;
throws(() => goi('gvDeDocx', ['GVOK', 'khong-phai-zip', 'a.docx']), /Không mở được|Word/, 'file hỏng');
const kq0 = J(run('gvDeDocxXml')('GVOK', xml, '', 'de.docx'));
eq([kq0.baoCao.tong, kq0.baoCao.tenFile], [7, 'de.docx'], 'gvDeDocxXml');
throws(() => goi('gvDeDocxXml', ['GVOK', '<a/>', '']), /Word/, 'xml không phải Word');
const ch8 = cay['8']['Vật lý'].find(c => /Khối lượng riêng/.test(c.chuong));
const lu = J(goi('gvDeLuu', ['GVOK', doc.cau, ch8.chuong, 2, { lop: '8', mon: 'Vật lý', bai: ch8.bai[0], boDe: 'Ôn KLR – đề 1' }]));
eq([lu.them, lu.boDe], [7, 'BD001'], 'lưu 7 câu + tạo bộ đề BD001');
const hang = T('NganHangCau').rows.slice(-1)[0];
eq([hang[12], hang[13], hang[14]], ['8', 'Vật lý', 'Bài 13. Khối lượng riêng'], 'ghi Lop/Mon/Bai');
eq(T('NganHangCau').rows[0].slice(12), ['Lop', 'Mon', 'Bai'], 'tiêu đề cột mới');
const lu2 = J(goi('gvDeLuu', ['GVOK', doc.cau.slice(0, 2), 'Chương II. Một số hợp chất thông dụng', 1, { lop: '10', mon: 'Toán' }]));
eq(T('NganHangCau').rows.slice(-1)[0].slice(12), ['', '', ''], 'lớp/môn lạ bị bỏ');
eq(lu2.boDe, '', 'không đặt tên thì không tạo bộ đề');
run("PropertiesService.getScriptProperties().setProperty('DATA_VER','kd1')");

const tim = (loc) => J(goi('gvKhoTim', ['GVOK', loc]));
eq(tim({ lop: '8', mon: 'Vật lý' }).tong, 7, 'lọc lớp + môn');
eq(tim({ tuKhoa: 'acid' }).ds.map(c => c.loai), ['TN', 'TN'], 'từ khoá acid (2 lần lưu)');
eq(tim({ tuKhoa: 'KG', lop: '8' }).tong, 2, 'từ khoá không phân biệt hoa thường');
eq(tim({ tuKhoa: 'khoi luong rieng hoa tan' }).tong, 1, 'từ khoá không dấu, mọi từ phải có');
eq(tim({ tuKhoa: 'Archimedes', loai: 'DS' }).ds[0].dapAn, 'ĐSĐS', 'lọc kiểu DS');
eq(tim({ bai: 'Bài 13. Khối lượng riêng', tuKhoa: 'HCl' }).ds[0].luaChon[2], 'HCl.', 'lọc bài + tìm trong phương án');
eq(tim({ tuKhoa: 'zzzkhongco' }).tong, 0, 'không thấy');
throws(() => goi('gvKhoTim', ['sai', {}]), /hết hạn/, 'token sai');
const kc = J(goi('gvKhoCay', ['GVOK']));
eq(kc.dem['8|Vật lý|' + ch8.chuong], 7, 'đếm câu theo chương');
eq(kc.dem['8|Vật lý|' + ch8.chuong + '|' + ch8.bai[0]], 7, 'đếm câu theo bài');

const ma = tim({ lop: '8' }).ds.map(c => c.maCau);
throws(() => goi('gvBoDeLuu', ['GVOK', '', '8', 'Vật lý', ma]), /tên/, 'chưa đặt tên');
throws(() => goi('gvBoDeLuu', ['GVOK', 'X', '8', 'Vật lý', []]), /Chưa chọn/, 'chưa chọn câu');
throws(() => goi('gvBoDeLuu', ['GVOK', 'X', '8', 'Vật lý', ['Q9999']]), /Không thấy câu/, 'mã lạ');
const bd = J(goi('gvBoDeLuu', ['GV2', 'Kiểm tra 15 phút', '8', 'Vật lý', [ma[3], ma[0], ma[0]]]));
eq([bd.ma, bd.so], ['BD002', 2], 'tạo bộ đề, bỏ trùng');
const ds = J(goi('gvBoDeDs', ['GVOK']));
eq(ds.map(b => b.ma + ':' + b.soCau), ['BD002:2', 'BD001:7'], 'danh sách mới nhất trước');
const xem = J(goi('gvBoDeXem', ['GVOK', 'BD002']));
eq(xem.cau.map(c => c.maCau), [ma[3], ma[0]], 'xem giữ thứ tự chọn');
throws(() => goi('gvBoDeXoa', ['GV2', 'BD001']), /giáo viên khác/, 'không xoá bộ đề người khác');
eq(J(goi('gvBoDeXoa', ['GV2', 'BD002'])).ok, true, 'xoá bộ đề của mình');
eq(J(goi('gvBoDeDs', ['GVOK'])).map(b => b.ma), ['BD001'], 'đã ẩn bộ đề xoá');

/* ---------- 4. Học sinh chỉ luyện câu đúng khối ---------- */
eq(J(run('khoiCuaHs_')({ lops: ['Lý 8ONL1', 'Hoá 8A'] })), ['8'], 'khối từ tên lớp');
eq(J(run('khoiCuaHs_')({ lop: 'Lớp TEST' })), [], 'lớp không có số khối');
const bankHs = J(run('nganHangHs_')({ lops: ['Lý 7A'] }));
eq(bankHs.some(c => c.Lop === '8'), false, 'em lớp 7 không thấy câu lớp 8');
eq(bankHs.length, n0 - 1 + 2, 'vẫn thấy câu chưa ghi lớp');
eq(J(run('nganHangHs_')({ lops: ['Lý 8ONL2'] })).filter(c => c.Lop === '8').length, 7, 'em lớp 8 thấy câu lớp 8');
eq(J(run('kdLocCau_')([{ MaCau: 'A1', De: 'Định luật Ohm', Lop: '9' }, { MaCau: 'A2', De: 'ohm ke', Lop: '9' }], { tuKhoa: 'định luật ohm' })).length, 1, 'kdLocCau_ thuần');

/* ngẫu nhiên theo mức */
eq(run('kdSoBai_')('8', { Bai: 'Bài 13. Khối lượng riêng' }), 13, 'so bai tu ten bai');
eq(run('kdSoBai_')('8', { Chuong: 'Chương III. Khối lượng riêng và áp suất' }) > 13, true, 'chi co chuong -> bai cuoi chuong');
eq(run('kdSoBai_')('8', {}), 0, 'khong ro bai');
(function () {
  var dh = { bai: { 'bai 13. khoi luong rieng': 1 }, chuong: { 'chuong ii. chat quanh ta': 1 } };
  var f = run('kdDaHoc_');
  eq([f({ Bai: 'Bài 13. Khối lượng riêng' }, dh), f({ Bai: 'Bài 14. Thực hành' }, dh), f({ Chuong: 'Chương II. Chất quanh ta' }, dh), f({ Chuong: 'Chương III. X' }, dh), f({}, dh)],
    [true, false, true, false, false], 'loc theo bai/chuong da hoc');
})();
eq(J(run('kdChiaSo_')(10, [0.8, 0.2])), [8, 2], 'chia 10 = 8+2');
eq(J(run('kdChiaSo_')(15, [0.3, 0.5, 0.2])), [5, 7, 3], 'chia 15 = 4.5/7.5/3 -> 5/7/3');
(function () {
  var pool = [];
  for (var i = 0; i < 30; i++) pool.push({ MaCau: 'E' + i, DoKho: '1' });
  for (i = 0; i < 5; i++) pool.push({ MaCau: 'V' + i, DoKho: '2' });
  pool.push({ MaCau: 'K1', DoKho: '3' }, { MaCau: 'H1', DoKho: '4' });
  var r = run('kdLayNgauNhien_')(pool, 10, 'khoidong');
  eq([r.ds.length, r.ds.filter(c => c.DoKho === '1').length, r.ds.filter(c => +c.DoKho >= 3).length], [10, 8, 2], 'khoi dong 8 de + 2 thu thach');
  var r2 = run('kdLayNgauNhien_')(pool, 10, 'vungvang');
  eq([r2.ds.length, r2.ds.filter(c => c.DoKho === '3').length, new Set(r2.ds.map(c => c.MaCau)).size], [10, 1, 10], 'vung vang thieu Kha -> bu, khong trung');
  eq(/Cần 4 câu Khá, kho chỉ có 1 → đã bù 3 câu/.test(r2.bao.join(' ')), true, 'bao thieu kha');
  var r3 = run('kdLayNgauNhien_')(pool.slice(0, 3), 10, 'khoidong');
  eq(r3.ds.length, 3, 'kho it hon so cau');
})();

/* ---------- Ảnh nhúng trong Word → dòng "Ảnh: @docx:rId" của đúng câu ---------- */
const P = t => '<w:p><w:r><w:t xml:space="preserve">' + t + '</w:t></w:r></w:p>';
const HINH = id => '<w:p><w:r><w:drawing><wp:inline><a:graphic><a:graphicData><pic:pic><pic:blipFill><a:blip r:embed="' + id + '"/></pic:blipFill></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r></w:p>';
const xa = '<w:document><w:body>' + P('Câu 1. Hình bên là gì?') + HINH('rId9') + P('*A. Lực') + P('B. Khối lượng') + P('C. Áp suất') + P('D. Tốc độ') +
  P('Câu 2. Đơn vị của lực là gì?') + P('*A. N') + P('B. kg') + P('C. m') + P('D. s') + '</w:body></w:document>';
const da = J(run('docxXmlSangMau_')(xa, ''));
const ca = da.chu.split('\n\n');
eq(/Ảnh: @docx:rId9$/.test(ca[0]) && !/HÌNH/.test(ca[0]), true, 'ảnh nhúng → dòng Ảnh của câu 1, bỏ [HÌNH]');
eq(/Ảnh/.test(ca[1]), false, 'câu 2 không có ảnh');
eq(J(run('docMauDe_')(da.chu.replace('@docx:rId9', 'https://x.y/a.jpg'))).cau[0].Anh, 'https://x.y/a.jpg', 'đọc lại ra link ảnh');

console.log('kho_de:', ok, 'dung,', fail, 'sai');
process.exit(fail ? 1 : 0);
