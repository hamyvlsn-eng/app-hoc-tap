// Kiểm thử v0.10: Tà tu – Nhập ma (luật học sinh: luyện đề xoay vòng 2 Lý/2 Hoá/2 Sinh mỗi tuần + buổi học, thiên kiếp, tẩu hoả).
// node test_mod_tatu.js <Code.js ghép> <test.json> <bank.json>
const fs = require('fs'), path = require('path');
const src = fs.readFileSync(path.join(__dirname, 'test_api.js'), 'utf8');
const khung = src.slice(0, src.indexOf('const run = s =>'));
const M = new Function('require', 'process', 'console', '__dirname', khung + '\nreturn { run: s => vm.runInContext(s, ctx), db, classBook };')(require, process, console, __dirname);
const { run } = M;
let ok = 0, fail = 0;
const eq = (a, b, m) => { if (JSON.stringify(a) === JSON.stringify(b)) ok++; else { fail++; console.log('SAI:', m, JSON.stringify(a), '!=', JSON.stringify(b)); } };
const TINH = run('ttTinh_'), C = run('ttCfg_')({});
const L = (ngay, mon, pt, exp) => ({ ngay, mon, pt: pt == null ? 80 : pt, exp: exp == null ? 10 : exp });
const BA = ['Vật lý', 'Hoá học', 'Sinh học'];
const a = { br: 'fox', S: '2026-12-07' };   // thứ Hai

eq(run('ttDauTuan_')('2026-12-10'), '2026-12-07', 'đầu tuần là thứ Hai');
eq([run('ttMonLuot_')([['Q1'], ['Q2'], ['Q3']], { Q1: 'Hoá học', Q2: 'Hoá học', Q3: 'Vật lý' }, ''), run('ttMonLuot_')([], {}, 'Chương II. Tế bào')], ['Hoá học', 'Sinh học'], 'môn của lượt');

/* tuần đủ 2 Lý – 2 Hoá – 2 Sinh, xoay vòng */
const tot = [L('2026-12-07', 'Hoá học'), L('2026-12-08', 'Sinh học'), L('2026-12-09', 'Vật lý'), L('2026-12-10', 'Hoá học'), L('2026-12-11', 'Sinh học'), L('2026-12-12', 'Vật lý')];
let r = TINH(a, tot, [], BA, '2026-12-14', 13, C);
eq([r.nga, r.tru, r.cap], [null, 8, 2], 'đủ đề tuần: không tẩu hoả, 8 ngày trụ, tà cấp 2');
eq(r.su[0], { ngay: '2026-12-07', loai: 'x2', exp: 60, ghi: 'EXP luyện đề x2' }, 'thưởng EXP luyện x2');
/* chưa tới 12h thứ Hai: chưa chốt tuần */
eq(TINH(a, tot.slice(0, 3), [], BA, '2026-12-14', 9, C).nga, null, 'trước 12h thứ Hai chưa chốt tuần');
r = TINH(a, tot.slice(0, 3), [], BA, '2026-12-14', 12, C);
eq(r.nga && r.nga.ngay, '2026-12-14', 'thiếu đề tuần: tẩu hoả lúc chốt');
eq(r.su[r.su.length - 1].exp, -200, 'phạt tẩu hoả');
/* cùng môn 2 ngày liền: ngày sau không tính */
const lien = [L('2026-12-07', 'Hoá học'), L('2026-12-08', 'Hoá học'), L('2026-12-09', 'Sinh học'), L('2026-12-10', 'Vật lý'), L('2026-12-11', 'Hoá học'), L('2026-12-12', 'Sinh học'), L('2026-12-13', 'Vật lý')];
r = TINH(a, lien, [], BA, '2026-12-13', 20, C);
eq([r.tuan.da, r.tuan.can, r.tuan.dem], [6, 6, { 'Hoá học': 2, 'Sinh học': 2, 'Vật lý': 2 }], 'cùng môn liền 2 ngày: ngày sau không tính');
/* lượt dưới 50% không tính */
eq(TINH(a, [L('2026-12-07', 'Vật lý', 40)], [], BA, '2026-12-07', 20, C).tuan.da, 0, 'lượt < 50% không tính');
/* kho chỉ có Lý: không xoay vòng, đủ 6 đề Lý là đạt */
const ly = ['07', '08', '09', '10', '11', '12'].map(d => L('2026-12-' + d, 'Vật lý'));
eq(TINH(a, ly, [], ['Vật lý'], '2026-12-14', 13, C).nga, null, 'kho chỉ có Lý: 6 đề Lý là đạt');
/* buổi học vắng → tẩu hoả */
r = TINH(a, tot, [{ ngay: '2026-12-09', ok: false, ly: 'vắng' }], BA, '2026-12-14', 13, C);
eq(r.nga, { ngay: '2026-12-09', ly: 'Buổi học 09/12: vắng' }, 'vắng buổi học: tẩu hoả');
eq(TINH(a, tot, [{ ngay: '2026-12-09', ok: true, ly: '' }], BA, '2026-12-14', 13, C).nga, null, 'đi học đủ: ổn');
/* tuần đầu vào giữa tuần: cần ít hơn */
const a2 = { br: 'satan', S: '2026-12-11' };   // thứ Sáu → còn 3 ngày → cần 2 đề
eq(TINH(a2, [L('2026-12-11', 'Vật lý'), L('2026-12-12', 'Hoá học')], [], BA, '2026-12-14', 13, C).nga, null, 'tuần đầu vào thứ Sáu: 2 đề là đủ');
/* thiên kiếp ngày trụ 10 */
const hai = [];
for (let i = 0; i < 14; i++) { const d = new Date(Date.UTC(2026, 11, 7 + i)).toISOString().slice(0, 10); hai.push(L(d, BA[i % 3], i === 9 ? 90 : 80)); }
r = TINH(a, hai, [], BA, '2026-12-18', 13, C);
eq(r.su.filter(x => /kiep/.test(x.loai)), [{ ngay: '2026-12-16', loai: 'kiep_qua', exp: 50, ghi: 'Vượt thiên kiếp lần 1' }], 'vượt thiên kiếp 1 (+50)');
const truot = hai.map((x, i) => i === 9 ? L(x.ngay, x.mon, 60) : x);
r = TINH(a, truot, [], BA, '2026-12-18', 13, C);
eq([r.su.filter(x => /kiep/.test(x.loai)).map(x => x.exp), r.cap, r.nga], [[-100], 2, null], 'trượt kiếp: −100, tụt 1 tà cấp (12 ngày trụ: cấp 3 → 2)');
eq(TINH({ br: 'fox', S: '2026-12-09' }, [], [], BA, '2026-12-08', 20, C).choBatDau, true, 'khế ước chờ tới ngày mai');
/* tích hợp: ký khế ước thật (mock Sheet) */
{
  const { db } = M; const crypto = require('crypto');
  run('caiDat()');
  db.getSheetByName('Lop').rows.push(['Lớp TEST', 'https://docs.google.com/spreadsheets/d/ID_TEST_LOP_ABCDEFGHIJ/edit', true, '', '']);
  db.getSheetByName('CauHinh').rows.forEach(r => { if (r[0] === 'TU_DANH_DAU_NGHI') r[1] = 'FALSE'; });
  run('dongBo_()');
  const hs = db.getSheetByName('HocSinh').rows, i1 = hs.findIndex(r => r[0] === 'HS0001');
  hs[i1][4] = crypto.createHash('sha256').update('HS0001:1234').digest('hex');
  const ch = db.getSheetByName('CauHinh').rows; ch.push(['TATU_CAP_VAO', 0]);
  const tok = run('kyToken_')('HS0001', hs[i1][4]);
  try {
    const r = run('modTaTuNhap')(tok, 'fox');
    eq([r.dang.br, r.dang.choBatDau], ['fox', true], 'ký khế ước thật');
    let loi = ''; try { run('modTaTuNhap')(tok, 'satan'); } catch (e) { loi = e.message; }
    eq(loi, 'Em đang trong khế ước, không đổi nhánh được.', 'không đổi nhánh');
    eq(run('modDuLieuTaTu_')(run('timHs_')('HS0001')).dang.br, 'fox', 'layDuLieu có Tà tu');
  } catch (e) { fail++; console.log('SAI: tích hợp', e.stack.split('\n').slice(0, 4).join(' | ')); }
}
/* ô ghi ngày chưa tới không tính; KT chỉ cộng phần trên 7 */
{
  const B = run('boNgayToi_');
  const h = { dd: [{ n: 1, ngay: '3', v: 'x' }, { n: 2, ngay: '10', v: 'x' }], vo: [{ n: 1, ngay: '2', v: 'Đầy đủ' }, { n: 2, ngay: '9', v: 'Đầy đủ' }, { n: 3, ngay: '16', v: 'Đầy đủ' }], btvn: [{ n: 1, pt: 90, han: '15' }], kt15: [], kt50: [], quiz: [] };
  const b = B(h, '2026-12', '2026-12-08');
  eq([b.dd.length, b.vo.length, b.btvn.length, h.vo.length], [1, 1, 0, 3], 'bỏ ô ngày sau hôm nay (không sửa bản gốc)');
  const E = run('tinhExpThang_');
  eq(E({ dd: [], vo: [], btvn: [], quiz: [], kt15: [{ d: 6.5 }], kt50: [{ d: 10 }, { d: 9 }] }, {}).kt50, 50, 'KT 50p: 10 → 3×10, 9 → 2×10, dưới 7 không cộng');
}
/* luyện đề theo môn */
{
  const CC = run('chonCau_'), bk = [{ MaCau: 'a', Chuong: 'Tế bào', Mon: 'Sinh học' }, { MaCau: 'b', Chuong: 'Âm thanh', Mon: 'Vật lý' }, { MaCau: 'c', Chuong: 'Nguyên tử', Mon: '' }];
  eq(CC(bk, '@mon:Sinh học', 10, () => 0.5).map(c => c.MaCau), ['a'], 'đề tổng hợp môn Sinh');
  eq(CC(bk, '@mon:Hoá học', 10, () => 0.5).map(c => c.MaCau), ['c'], 'câu chưa ghi môn: đoán theo tên chương (Nguyên tử → Hoá)');
}
/* Chương đã học: gợi ý từ lộ trình (dòng thật trong Sheet kế hoạch, lớp 7) */
{
  const CB = run('cmChuongTuBai_');
  eq([CB('Tốc độ chuyển động ', '7', 'L'), CB('Sóng Âm (1)', '7', 'L'), CB('CHỮA BT PHẢN XẠ', '7', 'L'), CB('CHỮA BÀI TẬP', '7', 'L'), CB('Bài 22: Quang hợp ở thực vật (Tiết 1)', '7', 'S'), CB('Bài 5: Phân tử - Đơn chất - Hợp chất ', '7', 'H')].map(x => x.split('.')[0]),
    ['Chương III', 'Chương IV', 'Chương V', '', 'Chương VII', 'Chương II'], 'tên bài → chương SGK');
  const rows = [
    ['VẬT LÝ SIÊU NHẨM - LỘ TRÌNH'],
    ['CHUYÊN  ĐỀ', 'MÔN', 'STT', 'BÀI', 'SỐ TIẾT', 'HOÁ SINH 7ONL2', '', 'HOÁ SINH 7ONL1', '', '', '', '', 'CHUYÊN  ĐỀ', 'MÔN', 'STT', 'BÀI', 'SỐ TIẾT', 'LINK QUIZ', 'LINK WAYGROUND', 'VẬT LÝ 7ONL 2', '', 'VẬT LÝ 7ONL1'],
    ['HOÁ SINH', 'Hóa', '1', 'Bài 2: Nguyên tử ', '1', '9/8', '', '', '', '', '', '', 'Lý', '1', 'Tốc độ chuyển động ', '', '1', '', '', '1/8', '', ''],
    ['', 'SINH', '6', 'Bài 22: Quang hợp ở thực vật (Tiết 1)', '1', 'bỏ', '', '13/7', '', '', '', '', '', '8', 'Sóng Âm (1)', '', '1', '', '', '24/1', '', ''],
    ['', '', '24', 'CHỮA BÀI TẬP', '1', '', '', '', '', '', '', '', '', '24', 'CHỮA BT PHẢN XẠ', '', '1', '', '', '', '', '8/10'],
    ['', '', '25', 'Bài 33: Cảm ứng ở sinh vật ', '1', '', '', '20/12', '', '', '', '', '', '25', 'NAM CHÂM ', '', '1', '', '', '', '', '23/12']
  ];
  const kq = run('cmDocLoTrinh_')(rows, '7', '2026-12-08', { hoasinh7onl2: 1, hoasinh7onl1: 1, ly7onl2: 1, ly7onl1: 1 });
  const ten = k => (kq[k] || []).map(x => x.ten.split('.')[0]).sort();
  eq([ten('ly7onl2'), ten('ly7onl1'), ten('hoasinh7onl2'), ten('hoasinh7onl1')],
    [['Chương III', 'Mở đầu'], ['Chương III', 'Chương IV', 'Chương V', 'Mở đầu'], ['Chương I'], ['Chương VII']],
    'lộ trình: bài có ngày ≤ hôm nay, kèm các chương đứng trước');
}
/* Đoán bài cho câu chưa gắn bài (câu thật trong kho) */
{
  const DB = run('cmDoanBai_'), so = b => { const m = /Bài (\d+)/.exec(b || ''); return m ? +m[1] : 0; };
  const cau = [
    ['7', 'Chương III. Tốc độ', 'Một học sinh đi bộ quãng đường 5,4 km trong 30 min. Tốc độ của học sinh đó là', ''],
    ['7', 'Chương III. Tốc độ', 'Muốn xác định tốc độ của một vật, ta cần đo', 'quãng đường và thời gian'],
    ['7', 'Chương III. Tốc độ', 'Một ô tô chạy với tốc độ 90 km/h. Theo quy tắc 3 giây, khoảng cách an toàn với xe phía trước là bao nhiêu?', ''],
    ['7', 'Chương IV. Âm thanh', 'Sóng âm là', 'sự lan truyền dao động của nguồn âm trong môi trường'],
    ['7', 'Chương IV. Âm thanh', 'Âm phát ra càng cao (càng bổng) khi tần số dao động càng lớn.', ''],
    ['7', 'Chương IV. Âm thanh', 'Vật nào sau đây phản xạ âm tốt?', 'Miếng xốp, Tấm kính'],
    ['8', 'Khối lượng riêng và áp suất', 'Biết 10 lít cát có khối lượng 15 kg. Khối lượng riêng của cát là', ''],
    ['8', 'Khối lượng riêng và áp suất', 'Trong cùng một chất lỏng, hai điểm ở cùng độ sâu có áp suất bằng nhau.', ''],
    ['8', 'Khối lượng riêng và áp suất', 'Một vật có thể tích 2 dm³ nhúng chìm hoàn toàn trong nước. Lực đẩy Archimedes tác dụng lên vật là bao nhiêu?', ''],
    ['8', 'Khối lượng riêng và áp suất', 'Vật nào sau đây là một ví dụ về đòn bẩy?', '']
  ].map(([Lop, Chuong, De, LuaChon]) => DB({ Lop, Chuong, De, LuaChon, LoiGiai: '' }));
  console.log('   đoán bài:', JSON.stringify(cau));
  eq(cau.map(so).map(x => x > 0), [true, true, true, true, true, true, true, true, true, false], 'đoán được bài cho câu rõ, bỏ trống câu ngoài chương (đòn bẩy)');
}
/* ---------- Nhắc giáo viên sau buổi học ---------- */
{
  const lich = run('nvDocLich_')([['Thứ', 'Tên Lớp', 'Ca Học', 'Email', 'Giáo viên'], ['Thứ 2', 'HS 7ONL 1', 'Tối', '', 'Cô Hà My'], ['Chủ Nhật', 'VL 9B', 'Chiều', '', 'Cô Hà My'], ['Thứ 9', 'VL 9B', 'Tối', '', 'x']],
    ['Hoá Sinh 7ONL1', 'Lý 9B']);
  eq(lich, [{ lop: 'Hoá Sinh 7ONL1', thu: 1, ca: 'toi', gv: 'Hà My' }, { lop: 'Lý 9B', thu: 0, ca: 'chieu', gv: 'Hà My' }], 'nhắc: đọc lịch phân công');
  const cfg = {};
  /* 2026-12-07 là thứ 2, 2026-12-06 là chủ nhật */
  let b = run('nvBuoiDaQua_')(lich, '2026-12-07', '20:00', cfg).filter(x => x.ngay >= '2026-12-06');
  eq(b.map(x => x.lop + '@' + x.ngay), ['Lý 9B@2026-12-06'], 'nhắc: tối thứ 2 chưa hết ca thì chưa nhắc');
  b = run('nvBuoiDaQua_')(lich, '2026-12-07', '21:45', cfg).filter(x => x.ngay >= '2026-12-06');
  eq(b.map(x => x.lop + '@' + x.ngay), ['Hoá Sinh 7ONL1@2026-12-07', 'Lý 9B@2026-12-06'], 'nhắc: hết ca thì nhắc');
  eq(run('nvSoBuoi_')({ lop: 'Hoá Sinh 7ONL1', ngay: '2026-12-14' }, lich, {}), 2, 'nhắc: buổi thứ 2 của tháng theo lịch');
  eq(run('nvSoBuoi_')({ lop: 'Hoá Sinh 7ONL1', ngay: '2026-12-14' }, lich, { 3: '14/12' }), 3, 'nhắc: theo ngày ghi ở cột điểm danh');
  eq(run('nvSoBuoi_')({ lop: 'Hoá Sinh 7ONL1', ngay: '2026-12-14' }, lich, { 1: '7', 4: '14' }), 4, 'nhắc: ngày chỉ ghi số ngày');
  {
    const L6 = 'Lý Hoá Sinh 6ONL1', b = [{ lop: L6, ngay: '2026-12-01' }, { lop: L6, ngay: '2026-12-08' }];
    const g = (nhap, diem) => JSON.parse(JSON.stringify(run('nvGanZoom_')(b, nhap, diem || [])));
    eq(g([{ lop: L6, ngay: '2026-12-10' }, { lop: L6, ngay: '2026-12-10' }]), { [L6 + '|2026-12-08']: true, [L6 + '|2026-12-01']: true }, 'zoom: nhập bù 2 buổi cùng ngày');
    eq(g([{ lop: L6, ngay: '2026-12-10' }]), { [L6 + '|2026-12-08']: true }, 'zoom: 1 lần nhập = buổi gần nhất');
    eq(g([{ lop: L6, ngay: '2026-12-02' }]), { [L6 + '|2026-12-01']: true }, 'zoom: nhập ngay sau buổi');
    eq(g([], [{ lop: L6, thoiGian: '2026-12-09 10:00' }, { lop: L6, thoiGian: '2026-12-09 10:00' }]), { [L6 + '|2026-12-08']: true }, 'zoom: chưa có ZoomDaNhap thì dùng ngày điểm');
  }
  {
    const L6 = 'Lý Hoá Sinh 6ONL1', b = [{ lop: L6, ngay: '2026-12-01' }, { lop: L6, ngay: '2026-12-08' }];
    eq(JSON.parse(JSON.stringify(run('nvGanZoom_')(b, [{ lop: L6, ngay: '2026-12-12', ngayBuoi: '2026-12-01' }], []))), { [L6 + '|2026-12-01']: true }, 'zoom: có ngày buổi thì gán đúng buổi');
    const bu = [{ ngay: '2026-12-08', coZoom: false }, { ngay: '2026-12-01', coZoom: true }], C = (n, f) => JSON.parse(JSON.stringify(run('nvChonBuoiZoom_')(bu, n, f)));
    eq(C('2026-12-01', '2026-12-09'), { ngay: '2026-12-01', theo: 'nhac' }, 'chọn buổi: theo lời nhắc');
    eq(C('', '2026-12-01'), { ngay: '2026-12-01', theo: 'file' }, 'chọn buổi: theo ngày file');
    eq(C('', '2026-12-10'), { ngay: '2026-12-08', theo: 'file' }, 'chọn buổi: file lưu sau buổi 2 ngày');
    eq(C('', ''), { ngay: '2026-12-08', theo: 'chua' }, 'chọn buổi: buổi chưa nhập');
  }
  {
    /* vở ghi: so theo số buổi (ngày trên cột vở lệch), chỉ đúng lớp, bỏ lớp LOP_BO_BTVN_VO, tôn trọng việc đã tắt */
    const L7 = 'Hoá Sinh 7ONL1', N = (bo, tat, nay, mat) => JSON.parse(run(`(function () {
      var cu = [docBang_, nvLichGv_, homNay_, ddDongDiem_, ddDoc_, SpreadsheetApp.getActive, nvBuoiDaQua_];
      var L = [{ lop: '${L7}', thu: 1, ca: 'toi' }];
      docBang_ = function (t) { return t === TAB.LOP ? [['${L7}', 'https://docs.google.com/spreadsheets/d/1AbCdEfGhIjKlMnOpQrStUvWxYz0123456789abcdefg/edit#gid=0', true, '']] : [
        ['A', '${L7}', '2026-12', '', '{}', JSON.stringify({ dd: [], vo: [{ n: 1, ngay: '2', v: 'Đầy đủ' }, { n: 2, ngay: '9', v: ' ' }] })],
        ['B', '${L7}', '2026-12', '', '{}', JSON.stringify({ dd: [{ n: 1, ngay: '7', v: 'x' }, { n: 2, ngay: '14', v: 'x' }], vo: [] })],
        ['D', '${L7}', '2026-12', '', '{}', JSON.stringify({ dd: [{ n: 1, ngay: '7', v: '${mat ? 'xm' : 'v'}' }], vo: [] })], ['E', '${L7}', '2026-12', '', '{}', JSON.stringify({ dd: [{ n: 1, ngay: '7', v: '${mat ? 'x' : 'v'}' }], vo: [] })],
        ['C', 'Lý 9B', '2026-12', '', '{}', JSON.stringify({ dd: [], vo: [{ n: 2, ngay: '14', v: 'Đầy đủ' }] })]]; };
      nvLichGv_ = function () { return { cfg: { LOP_BO_BTVN_VO: '${bo}', DONG_BO_TU_THANG: '12/2026' }, lich: L }; };
      homNay_ = function () { return '${nay || '2026-12-15'}'; }; ddDongDiem_ = function () { return []; };
      ddDoc_ = function (t) { return t === 'NhacViec' ? [['${tat}']] : []; };
      SpreadsheetApp.getActive = function () { return { getSheetByName: function (t) { return t === 'NhacViec' ? {} : null; } }; };
      try { var r = nvNhacCuaGv_({ ten: 'x', lop: [] }); return JSON.stringify([r.vo.map(function (v) { return v.khoa + '#' + v.buoi + '#' + v.sheet.slice(39, 45); }), r.viec.some(function (v) { return v.loai === 'vo'; })]); }
      finally { docBang_ = cu[0]; nvLichGv_ = cu[1]; homNay_ = cu[2]; ddDongDiem_ = cu[3]; ddDoc_ = cu[4]; SpreadsheetApp.getActive = cu[5]; } })()`));
    eq(N('9ONL1', ''), [[L7 + '|vo|2026-12-14#2#1AbCdE'], false], 'nhắc vở ghi: buổi 1 đã có, buổi 2 chưa');
    eq([N('7ONL1', ''), N('', L7 + '|vo|2026-12-14')], [[[], false], [[], false]], 'nhắc vở ghi: lớp bỏ vở / đã tắt thì không nhắc');
    eq(N('', '', '', true)[0].length, 2, 'nhắc vở ghi: buổi mới điền 1/3 em vẫn nhắc');
    const T1 = N('', '', '2027-01-05')[0];
    eq([T1.length, T1[0].slice(0, 25), T1.some(k => k < L7 + '|vo|2026-12'), T1.some(k => k.includes('2026-12-14'))], [4, L7 + '|vo|2027-01', false, true], 'nhắc vở ghi: sang tháng 1 vẫn nhắc buổi tháng 12, không lùi quá mốc đồng bộ');
  }
  eq([run('nvChuanNgay_')('9'), run('nvChuanNgay_')('09/12'), run('nvChuanNgay_')('x')], ['9', '9/12', ''], 'nhắc: chuẩn ngày');
}

/* luật mới từ tuần 21/12/2026: mỗi môn đủ 40 câu (câu của lượt đạt), không xoay môn */
{
  const Lc = (ngay, mon, so, pt) => ({ ngay, mon, pt: pt == null ? 80 : pt, exp: 10, soCau: so });
  const a2 = { br: 'fox', S: '2026-12-21' };
  const du = [Lc('2026-12-21', 'Vật lý', 20), Lc('2026-12-21', 'Vật lý', 20), Lc('2026-12-22', 'Hoá học', 40), Lc('2026-12-23', 'Sinh học', 25), Lc('2026-12-23', 'Sinh học', 15)];
  let q = TINH(a2, du, [], BA, '2026-12-28', 13, C);
  eq([q.nga, q.tuan.cau], [null, true], 'đủ 40 câu mỗi môn (cùng môn trong ngày vẫn tính): không tẩu hoả');
  q = TINH(a2, du.concat([Lc('2026-12-24', 'Hoá học', 30, 50)]).slice(1), [], BA, '2026-12-28', 13, C);
  eq(q.nga && q.nga.ly, 'Tuần 21/12 chỉ có 100/120 câu đạt (thiếu Vật lý)', 'thiếu câu Lý: tẩu hoả, lượt < 70% không tính');
  q = TINH(a2, du.slice(0, 2), [], BA, '2026-12-22', 10, C);
  eq([q.tuan.da, q.tuan.can, q.tuan.canMon, q.tuan.goiY, q.tuan.xongHomNay], [40, 120, 40, 'Hoá học', false], 'tiến độ tuần theo câu, gợi ý môn thiếu nhiều nhất');
  /* đề gộp nhiều môn: câu của từng môn tính đúng cho môn đó (không dồn hết vào môn nhiều câu nhất) */
  const Lg = (ngay, ms, pt) => ({ ngay, mon: 'Vật lý', monSo: ms, pt: pt == null ? 80 : pt, exp: 10, soCau: Object.values(ms).reduce((a, b) => a + b, 0) });
  const gop = []; for (let i = 0; i < 10; i++) gop.push(Lg('2026-12-2' + (1 + i % 5), { 'Vật lý': 4, 'Hoá học': 4, 'Sinh học': 2 }));
  q = TINH(a2, gop, [], BA, '2026-12-25', 13, C);
  eq([q.tuan.dem['Vật lý'], q.tuan.dem['Hoá học'], q.tuan.dem['Sinh học']], [40, 40, 20], 'đề gộp: chia câu theo từng môn');
  q = TINH(a2, gop.concat([Lg('2026-12-25', { 'Sinh học': 20 })]), [], BA, '2026-12-28', 13, C);
  eq(q.nga, null, 'đề gộp + đề riêng Sinh: đủ 40/40/40, không tẩu hoả');
}
console.log('mod_tatu: ' + ok + ' dung, ' + fail + ' sai');
process.exit(fail ? 1 : 0);
