/* Hướng dẫn lần đầu (học sinh + giáo viên), dạng từng bước.
   - Tab chưa mở lần nào có dấu "!" màu cam.
   - Mở tab lần đầu: app làm nổi từng phần trên màn, kèm ô giải thích ngay cạnh; bấm "Tiếp tục ›" để sang bước sau, "Bỏ qua" để tắt.
   - Đầu mỗi màn có nút nhỏ "📖 Hướng dẫn" để xem lại bất cứ lúc nào.
   - Nhớ trên máy (localStorage), mỗi vai một bộ. Mở link có ?hd=lai để xem lại từ đầu.
   Mỗi bước: { s: 'bộ chọn phần cần chỉ (lấy phần đầu tiên đang hiện)', t: tiêu đề, d: lời giải thích }. Không có s (hoặc không thấy) thì hiện giữa màn. */
var HD_ND = {
  hs: {
    toi: { ten: 'Trang của em', b: [
      { s: '#dl-the', t: 'Điểm lớp tuần này', d: 'Điểm thầy cô cộng trong giờ học tuần này và hạng của em trong lớp. Bấm vào để xem cả lớp.' },
      { s: '.lvcard', t: 'Cấp & EXP', d: 'Vòng tròn là <b>cấp</b> của em. EXP có được từ đi học, làm bài, luyện đề… EXP càng nhiều, cấp càng cao.' },
      { s: '.lv-card', t: 'Linh vật', d: 'Linh vật lớn lên theo cấp của em. Dòng dưới cho biết cần lên cấp mấy để tiến hoá.' },
      { s: '#lvDoi', t: 'Đổi linh vật', d: 'Thích con khác thì bấm đây để chọn lại.' },
      { s: '.ch-card', t: 'Chuỗi ngày', d: 'Mỗi ngày luyện đề là thêm một ô xanh. Luyện liên tiếp để giữ chuỗi.' },
      { s: '#nvThe', t: 'Nhiệm vụ hôm nay', d: 'Vài việc nhỏ mỗi ngày. Bấm vào thẻ để đi luyện đề ngay.' },
      { s: '.sec-hh + .badges', t: 'Huy hiệu', d: 'Huy hiệu sáng màu là em đã đạt. Huy hiệu bí mật sẽ tự mở khi em học đều.' },
      { s: '#tbBtn', nut: 'tb', t: 'Bật thông báo 🔔', d: 'Bấm nút này rồi chọn <b>Cho phép</b> để điện thoại báo khi cô giao đề, khi em được cộng điểm, và nhắc giữ chuỗi lúc 20h. Trên iPhone: thêm app vào <b>Màn hình chính</b> trước (Safari → Chia sẻ ⬆︎ → Thêm vào MH chính).' },
      { s: '#nav', t: 'Các mục khác', d: 'Thanh dưới: <b>Lớp</b> (điểm cả lớp), <b>Học tập</b> (kết quả trên lớp), <b>Luyện đề</b>. Mục có dấu <b>!</b> là em chưa xem.' }
    ] },
    lop: { ten: 'Lớp', b: [
      { s: '.dl-seg', t: 'Tuần / Tháng / Tổng', d: 'Chọn xem điểm lớp của tuần này, tháng này hay từ đầu.' },
      { s: '#dl-luoi', t: 'Điểm từng bạn', d: 'Thầy cô cộng / trừ điểm trong giờ học (phát biểu, trả lời chat Zoom, nói chuyện riêng…). Số ở góc là điểm của bạn đó. Ô <b>Lớp</b> là tổng cả lớp.' },
      { s: '#dl-luoi [data-ma]', t: 'Cổ vũ & thách đấu bạn', d: 'Bấm vào một bạn để xem hồ sơ, <b>👏 cổ vũ</b> hoặc <b>⚔️ thách đấu</b> làm đề: ai đúng nhiều hơn được +25 EXP.' },
      { s: '#dl-tt', t: 'Toàn trung tâm', d: 'So điểm với các lớp khác trong trung tâm.' }
    ] },
    hoc: { ten: 'Học tập', b: [
      { s: '.card.thang', t: 'Kết quả tháng', d: 'Chuyên cần, bài tập về nhà, vở ghi của em trong tháng, lấy từ sổ của thầy cô.' },
      { s: '#app .warn', t: 'Nhắc nhở', d: 'Khung vàng báo buổi vắng, vở chưa nộp, BTVN dưới 50%… để em bổ sung.' },
      { s: '', t: 'Chi tiết từng phần', d: 'Kéo xuống để xem điểm danh, BTVN, vở ghi, bài kiểm tra kèm <b>nhận xét của thầy cô</b>, và biểu đồ điểm theo tháng.' }
    ] },
    luyen: { ten: 'Luyện đề', b: [
      { s: '.luyenhero', t: 'EXP hôm nay', d: 'Mỗi câu đúng <b>+2 EXP</b>, tối đa 30 EXP mỗi ngày. Đủ rồi vẫn luyện thêm được.' },
      { s: '.degiao', t: 'Đề cô giao', d: 'Đề thầy cô giao cho lớp: có hạn nộp, số lần làm, có thể tính giờ. Đang làm mà <b>chuyển tab, thu nhỏ, sang app khác</b> là bị ghi lại.' },
      { s: '#tdKhung .td-card', t: 'Thách đấu ⚔️', d: 'Bạn thách đấu em sẽ hiện ở đây: <b>Nhận lời</b> để làm đúng 10 câu bạn ấy đã làm, ai đúng nhiều hơn được <b>+25 EXP</b>. Muốn thách bạn nào: vào tab <b>Lớp</b>, bấm vào bạn đó.' },
      { s: '.card.chcard:not(.degiao)', t: 'Tự luyện', d: 'Mỗi đề 10 câu ngẫu nhiên. "Tổng hợp" lấy câu ở mọi chương.' },
      { s: '.monbox', t: 'Theo môn, chương, bài', d: 'Mở từng môn để chọn chương. Bấm <b>📖 … bài</b> để ôn đúng một bài.' },
      { s: '', t: 'Sau khi nộp bài', d: 'Em xem đáp án đúng và lời giải từng câu để rút kinh nghiệm.' }
    ] }
  },
  gv: {
    lop: { ten: 'Lớp', b: [
      { s: '#gvSelL, .gv-lopten', t: 'Chọn lớp', d: 'Chọn lớp ở góc trên. Mỗi màn chỉ hiện các lớp thầy cô đang dạy; cộng điểm, chat Zoom, lịch sử… đều theo lớp đang chọn.' },
      { s: '#gvNhac', t: 'Nhắc việc', d: 'Đầu trang nhắc buổi chưa nhập chat Zoom / BTVN và lớp chưa có bài kiểm tra trong tháng. Bấm nút bên cạnh để làm ngay hoặc báo "buổi này không có".' },
      { s: '#gvKy', t: 'Tuần / Tháng / Tổng', d: 'Đổi khoảng thời gian tính điểm hiện trên các ô học sinh.' },
      { s: '#gvLuoi .gv-o:not(.gv-lop)', t: 'Cộng / trừ cho một em', d: 'Bấm vào ô của em rồi chọn loại điểm (phát biểu, làm bài tốt, nói chuyện…). Số ở góc ô là điểm của em.' },
      { s: '.gv-o.gv-lop', t: 'Cả lớp', d: 'Bấm ô <b>Cả lớp</b> để cộng / trừ cho tất cả các em cùng lúc.' },
      { s: '#gvNhieu', t: 'Chọn nhiều', d: 'Bật lên, bấm chọn vài em, rồi cộng một lần cho cả nhóm.' },
      { s: '#gvGoTen', t: 'Gõ tên', d: 'Gõ tên rồi Enter để chọn nhanh, gõ nhiều tên cách nhau dấu phẩy.' },
      { s: '[data-gv=zoom]', t: 'Không kịp cộng tay trên lớp?', d: 'Buổi học đông, cô không kịp bấm cộng điểm ngay? Cô cứ <b>ghi chú trong khung chat của buổi họp Zoom</b>, ví dụ <b>+2 Gia Bảo: trả lời hay</b> hoặc <b>-1 Minh Anh nói chuyện</b>. Sau buổi, đưa file chat vào mục <b>💬 Zoom</b>: hệ thống ghi nhận và tự cộng điểm.' },
      { s: '#gvTuDong', t: 'Điểm tự động', d: 'App tự cộng điểm theo điểm danh, BTVN, vở… mỗi giờ. Bấm để cập nhật ngay.' },
      { s: '#gvChuong', t: 'Chương đã học', d: 'Chọn các chương lớp đã học: học sinh chỉ luyện đề trong các chương này.' },
      { s: '#nav', t: 'Các mục khác', d: 'Thanh mục: <b>Cộng điểm</b> (từ chat Zoom hoặc kết quả quiz), <b>Lịch sử</b>, <b>Kho đề</b>, <b>EXP</b>. Mục có dấu <b>!</b> là chưa xem.' },
      { s: '#tbBtn', nut: 'tb', t: 'Bật thông báo 🔔', d: 'Bấm nút này rồi chọn <b>Cho phép</b>: app nhắc lúc 20h những buổi chưa nhập chat Zoom / chưa tích BTVN, và báo khi học sinh nộp đề cô giao. Trên iPhone: thêm app vào <b>Màn hình chính</b> trước.' },
      { s: '.gv-thoat-tren', t: 'Thoát', d: 'Nút <b>Thoát</b> ở góc trên, cạnh nút âm thanh và sáng / tối.' }
    ] },
    zoom: { ten: 'Cộng điểm', b: [
      { s: '.gv-cd', t: 'Chat Zoom hay Quiz', d: '<b>💬 Chat Zoom</b>: cộng điểm theo tin trả lời trong chat. <b>🎯 Quiz</b>: chọn ảnh chụp / PDF / Excel bảng kết quả quiz, app đọc tên và điểm, cộng cho các em đạt từ 60% hoặc 75% (cô chọn).' },
      { s: '#gvSelZ, #gvSelQ, .gv-lopten', t: 'Chọn lớp', d: 'Chọn đúng lớp của buổi học.' },
      { s: '.gv-file', t: 'Chọn file chat', d: 'Bấm để chọn file chat Zoom (.txt) đã lưu trong máy. App tự nhận ra buổi học theo ngày lưu file.' },
      { s: '#gvTxt', t: 'Hoặc dán chữ', d: 'Không có file thì chép nội dung chat rồi dán vào ô này.' },
      { s: '#gvDoc', t: 'Đọc file', d: 'Bấm để app đọc chat, nhận ra tin <b>trả lời</b>, tin nói chuyện và spam của từng em.' },
      { s: '', t: 'Sau khi đọc', d: 'Kiểm tra ô <b>Chat của buổi</b>; ghép tên Zoom với học sinh (lần sau app tự nhớ); bấm "Xem tin nhắn" ở từng em để tích thêm / bỏ tích (app <b>nhớ</b> lựa chọn của cô, dấu 🧠); xem mục <b>😶 Không tập trung trong giờ</b>; cuối cùng bấm <b>Cộng điểm</b>. Mỗi file chỉ cộng được 1 lần.' }
    ] },
    ls: { ten: 'Lịch sử', b: [
      { s: '#gvSelH, .gv-lopten', t: 'Chọn lớp', d: 'Xem lịch sử cộng / trừ của lớp đang chọn.' },
      { s: '#gvLs .gv-ls', t: 'Từng lần cộng / trừ', d: 'Mới nhất ở trên. Ghi rõ ai cộng, lúc nào, cộng tay, 💬 Zoom hay 🤖 tự động.' },
      { s: '#gvLs .gv-do', t: 'Xoá nhầm', d: 'Cộng nhầm thì bấm <b>Xoá</b>, điểm các em trả về như trước.' }
    ] },
    'man:de': { ten: 'Kho đề', b: [
      { s: '[data-t=tim]', t: 'Tìm & chọn câu', d: 'Lọc theo lớp, môn, chương, bài; tích câu rồi gom thành <b>bộ đề</b>. Mỗi câu có nút ✏️ Sửa và tỉ lệ học sinh làm đúng.' },
      { s: '[data-t=them]', t: 'Thêm câu / file Word', d: 'Gửi file Word hoặc dán đề theo mẫu → <b>Đọc</b> → xem thử → <b>Lưu</b>. App báo câu <b>trùng</b> với câu đã có; bấm 📷 để chèn ảnh.' },
      { s: '[data-t=bo]', t: 'Bộ đề & giao đề', d: 'Mở bộ đề, bấm <b>📤 Giao cho lớp</b>: chọn lớp, hạn nộp, số lần làm, thời gian, số lần rời bài cho phép. Xem điểm từng em ở "Đề đã giao".' },
      { s: '[data-t=gan]', t: 'Gắn bài', d: 'Chia câu theo từng bài SGK để học sinh ôn đúng bài. Số màu cam là số câu chưa gắn bài.' },
      { s: '', t: 'Độ khó tự động', d: 'Câu có từ 10 lượt học sinh làm: app tự đặt độ khó theo tỉ lệ làm đúng (trên 80% là Dễ … dưới 20% là Rất khó).' }
    ] },
    'man:exp': { ten: 'EXP', b: [
      { s: '#mxLop', t: 'Chọn lớp', d: 'Xem EXP của từng em trong lớp.' },
      { s: '#mxSap', t: 'Sắp xếp', d: 'Sắp theo tổng EXP, tháng này, học tập, luyện đề, điểm lớp, chuỗi ngày hoặc tên.' },
      { s: '#mxTim', t: 'Tìm tên', d: 'Gõ để lọc nhanh một em.' },
      { s: '#mxChep', t: 'Chép bảng', d: 'Chép cả bảng để dán sang Excel / Google Sheet.' }
    ] }
  }
};

function hdVai() {
  var n = document.getElementById('nav');
  if (!n || n.classList.contains('hide')) return '';
  if (n.querySelector('[data-gv]')) return 'gv';
  if (n.querySelector('[data-tab]')) return 'hs';
  return '';
}
/* nhớ "đã xem hướng dẫn" theo TỪNG TÀI KHOẢN (trước đây theo máy: em khác đăng nhập cùng máy không thấy hướng dẫn) */
function hdTk_(vai) {
  var t = '';
  try { t = vai === 'gv' ? String((window.GVS && GVS.ten) || '') : String((window.S && S.token) || '').split('.')[0]; } catch (e) { }
  return t ? boDauHd_(t) : '';
}
function boDauHd_(s) { return String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^A-Za-z0-9]/g, '').toLowerCase().slice(0, 40); }
function hdKhoa(vai, tab, loai) { var tk = hdTk_(vai); return 'hd:' + vai + ':' + (tk ? tk + ':' : '') + tab + ':' + loai; }
/* Lần đầu mở một tab sẽ có hướng dẫn: bảng chúc mừng (huy hiệu, lên cấp…) đợi hướng dẫn xong mới hiện, không hiện trước rồi hiện lại. */
var HD_MO_LUC = Date.now();
function hdSapChay_() {
  if (window.HD && HD.chay) return true;
  if (Date.now() - HD_MO_LUC > 20000) return false;
  var vai = hdVai(), tab = vai ? hdTabHienTai(vai) : '';
  if (!vai) return Date.now() - HD_MO_LUC < 4000;
  return !!(HD_ND[vai] && HD_ND[vai][tab] && !hdCo(hdKhoa(vai, tab, 'hieu')));
}
function hdChoOver_() {
  if (typeof OVQ === 'undefined' || !OVQ.length) return;
  var ov = document.getElementById('over');
  if (ov && ov.children.length) return;
  if (hdSapChay_()) { setTimeout(hdChoOver_, 600); return; }
  moOverDau_();
}
function hdCo(k) { try { return localStorage.getItem(k) === '1'; } catch (e) { return true; } }
function hdDat(k) { try { localStorage.setItem(k, '1'); } catch (e) { } }
function hdTabNut(b) { return b.dataset.gv || b.dataset.tab || ''; }
function hdTabHienTai(vai) {
  if (vai === 'gv') return (window.GVS && GVS.tab) || '';
  return (window.S && S.tab) || '';
}

/* ?hd=lai (hoặc #hd-lai): xoá trạng thái đã xem để trải nghiệm lại từ đầu */
function hdLamLai() {
  var co = /[?&]hd=lai\b/.test(location.search) || location.hash === '#hd-lai';
  if (!co) return;
  try {
    var xoa = [];
    for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); if (k && k.indexOf('hd:') === 0) xoa.push(k); }
    xoa.forEach(function (k) { localStorage.removeItem(k); });
  } catch (e) { }
  try { history.replaceState(null, '', location.pathname + location.search.replace(/[?&]hd=lai\b/, '').replace(/^&/, '?')); } catch (e) { }
}
hdLamLai();

/* dấu "!" trên tab chưa mở */
function hdVeDau() {
  var vai = hdVai(); if (!vai) return;
  Array.prototype.forEach.call(document.querySelectorAll('#nav button'), function (b) {
    var t = hdTabNut(b), co = HD_ND[vai][t] && !hdCo(hdKhoa(vai, t, 'mo'));
    var d = b.querySelector('.hd-dau');
    if (co && !d) { d = document.createElement('i'); d.className = 'hd-dau'; d.textContent = '!'; d.setAttribute('aria-label', 'Mục mới'); b.appendChild(d); }
    else if (!co && d) d.remove();
  });
}

/* ---------- Đi từng bước ---------- */
var HD = { chay: false, ds: [], i: 0, vai: '', tab: '' };
function hdThay(s) {
  if (!s) return null;
  var ds = document.querySelectorAll(s);
  for (var i = 0; i < ds.length; i++) { var r = ds[i].getBoundingClientRect(); if (r.width > 0 && r.height > 0) return ds[i]; }
  return null;
}
/* đợi màn tải xong dữ liệu (hết vòng "Đang tải…") rồi mới bắt đầu, để không bỏ sót bước */
function hdChoTai(vai, tab, xong) {
  var bd = Date.now();
  (function cho() {
    if (HD.chay || hdTabHienTai(vai) !== tab) return;
    var app = document.getElementById('app'), dang = app && app.querySelector('.spin');
    var thieu = tab === 'lop' && vai === 'gv' && !document.querySelector('#gvLuoi .gv-o');
    if ((dang || thieu) && Date.now() - bd < 10000) { setTimeout(cho, 250); return; }
    setTimeout(function () { if (!HD.chay && hdTabHienTai(vai) === tab) xong(); }, 500);
  })();
}
function hdBatDau(vai, tab) {
  var nd = HD_ND[vai] && HD_ND[vai][tab];
  if (!nd || HD.chay) return;
  /* chỉ giữ bước có phần cần chỉ đang hiện (bước không có s luôn giữ) */
  var ds = nd.b.filter(function (b) { return !b.s || hdThay(b.s); });
  if (!ds.length) return;
  clearInterval(HD.nhip);
  HD = { chay: true, ds: ds, i: 0, vai: vai, tab: tab, ten: nd.ten };
  /* hướng dẫn chạy trước: bảng chúc mừng huy hiệu / lên cấp / điểm mới đang mở thì cất lại (vẫn giữ trong hàng chờ), xong hướng dẫn mới hiện */
  var ovC = document.getElementById('over'), hopTb = document.getElementById('tbHop');
  if (ovC && ovC.children.length && typeof OVQ !== 'undefined' && OVQ.length) ovC.innerHTML = '';
  if (hopTb) hopTb.remove();
  var o = document.createElement('div'); o.id = 'hdLop'; o.className = 'hd-lop';
  o.innerHTML = '<div class="hd-lo"></div><div class="hd-o" role="dialog" aria-live="polite"></div>';
  document.body.appendChild(o);
  /* chỉ sang bước khi bấm nút "Tiếp tục"; chạm chỗ khác không làm gì (và không bấm nhầm vào app phía dưới) */
  o.addEventListener('click', function (e) { if (!(e.target.closest && e.target.closest('button'))) { e.preventDefault(); e.stopPropagation(); } });
  window.addEventListener('resize', hdDat0);
  window.addEventListener('scroll', hdDat0, true);
  if (window.visualViewport) { visualViewport.addEventListener('resize', hdDat0); visualViewport.addEventListener('scroll', hdDat0); }
  clearInterval(HD.nhip); HD.nhip = setInterval(hdDat0, 250);
  hdBuoc(0);
}
function hdKetThuc() {
  if (!HD.chay) return;
  hdDat(hdKhoa(HD.vai, HD.tab, 'hieu'));
  HD.chay = false;
  window.removeEventListener('resize', hdDat0);
  window.removeEventListener('scroll', hdDat0, true);
  if (window.visualViewport) { visualViewport.removeEventListener('resize', hdDat0); visualViewport.removeEventListener('scroll', hdDat0); }
  clearInterval(HD.nhip);
  var o = document.getElementById('hdLop'); if (o) o.remove();
  var ov = document.getElementById('over');
  if (typeof OVQ !== 'undefined' && OVQ.length && ov && !ov.children.length) moOverDau_();   /* bảng đã dồn lại trong lúc hướng dẫn */
}
function hdBuoc(i) {
  if (i >= HD.ds.length) { hdKetThuc(); return; }
  if (i < 0) i = 0;
  HD.i = i;
  var b = HD.ds[i], el = hdThay(b.s), hop = document.querySelector('#hdLop .hd-o'), cuoi = i === HD.ds.length - 1;
  hop.innerHTML = '<div class="hd-dem">📖 ' + esc(HD.ten) + ' · ' + (i + 1) + '/' + HD.ds.length + '</div>' +
    '<b class="hd-t">' + esc(b.t) + '</b><div class="hd-d">' + b.d + '</div>' +
    (b.nut === 'tb' && typeof tbBam_ === 'function' ? '<button type="button" class="btn hd-tb" data-hd="tb">🔔 Bật thông báo ngay</button>' : '') +
    '<div class="hd-nut">' + (i ? '<button type="button" class="btn ghost" data-hd="lui">‹ Trước</button>' : '<button type="button" class="hd-bo" data-hd="bo">Bỏ qua</button>') +
    '<button type="button" class="btn" data-hd="tiep">' + (cuoi ? (HD.vai === 'hs' ? 'Em hiểu rồi ✓' : 'Xong ✓') : 'Tiếp tục ›') + '</button></div>' +
    '<div class="hd-cham">' + HD.ds.map(function (x, k) { return '<i' + (k === i ? ' class="on"' : '') + '></i>'; }).join('') + '</div>';
  hop.querySelector('[data-hd=tiep]').onclick = function () { hdBuoc(HD.i + 1); };
  var l = hop.querySelector('[data-hd=lui]'); if (l) l.onclick = function () { hdBuoc(HD.i - 1); };
  var bo = hop.querySelector('[data-hd=bo]'); if (bo) bo.onclick = hdKetThuc;
  var tb = hop.querySelector('[data-hd=tb]');
  if (tb) {
    tb.onclick = function () {
      tb.disabled = true; tb.textContent = 'Đang bật…';
      tbBam_();
      setTimeout(function () { var c = document.getElementById('tbBtn'); tb.disabled = false; tb.textContent = c && c.classList.contains('bat') ? '✅ Đã bật thông báo' : '🔔 Bật thông báo ngay'; }, 2500);
    };
  }
  HD.el = el;
  if (el && el.id !== 'nav') hdCuon_(el);
  setTimeout(hdDat0, 30);
  hop.querySelector('[data-hd=tiep]').focus({ preventScroll: true });
}
/* cuộn cho phần đang chỉ nằm trọn trong vùng nhìn thấy, tránh thanh mục dính ở đầu (iPad ngang / máy tính) hoặc ở đáy (điện thoại) */
function hdCuon_(el) {
  var nav = document.getElementById('nav'), H = window.innerHeight, tren = 12, duoi = 12;
  if (nav && getComputedStyle(nav).display !== 'none') {
    var n = nav.getBoundingClientRect();
    if (n.height && n.top < H / 2) tren = Math.max(tren, n.bottom + 10); else if (n.height) duoi = Math.max(duoi, H - n.top + 10);
  }
  if (el.id === 'tbBtn' || (el.closest && el.closest('.brand'))) { window.scrollTo(0, 0); return; }
  var r = el.getBoundingClientRect(), cho = H - tren - duoi - 190, dich = 0;
  if (r.top < tren) dich = r.top - tren;
  else if (r.bottom > tren + Math.max(cho, 120)) dich = r.height > cho ? r.top - tren : r.bottom - (tren + cho);
  if (dich) window.scrollBy(0, dich);
}
/* đặt khung sáng + ô giải thích cạnh phần đang chỉ */
function hdDat0() {
  var lo = document.querySelector('#hdLop .hd-lo'), hop = document.querySelector('#hdLop .hd-o');
  if (!lo || !hop) return;
  var el = HD.el, W = window.innerWidth, H = window.innerHeight, w = Math.min(340, W - 24);
  if (el && !document.body.contains(el) && HD.ds && HD.ds[HD.i] && HD.ds[HD.i].s) el = HD.el = hdThay(HD.ds[HD.i].s);   /* màn vừa vẽ lại */
  hop.style.width = w + 'px';
  if (!el || !document.body.contains(el)) {
    lo.style.cssText = 'left:50%;top:50%;width:0;height:0';
    hop.style.left = Math.round((W - w) / 2) + 'px'; hop.style.top = Math.round(H * 0.3) + 'px';
    hop.dataset.mui = ''; return;
  }
  var r = el.getBoundingClientRect(), p = 6;
  var top = Math.max(4, r.top - p), bot = Math.min(H - 4, r.bottom + p);
  lo.style.cssText = 'left:' + (r.left - p) + 'px;top:' + top + 'px;width:' + (r.width + 2 * p) + 'px;height:' + Math.max(0, bot - top) + 'px';
  var h = hop.offsetHeight, x = Math.min(Math.max(12, r.left + r.width / 2 - w / 2), W - w - 12), y, mui;
  if (bot + 12 + h < H) { y = bot + 12; mui = 'tren'; }
  else if (top - 12 - h > 0) { y = top - 12 - h; mui = 'duoi'; }
  else { y = Math.max(12, H - h - 12); mui = ''; }
  hop.style.left = Math.round(x) + 'px'; hop.style.top = Math.round(y) + 'px';
  hop.dataset.mui = mui;
  hop.style.setProperty('--mui-x', Math.round(Math.min(Math.max(18, r.left + r.width / 2 - x), w - 18)) + 'px');
}

/* nút "📖 Hướng dẫn" đầu màn + tự chạy lần đầu */
function hdVeNut() {
  var vai = hdVai(), app = document.getElementById('app');
  if (!vai || !app) return;
  var tab = hdTabHienTai(vai), nd = HD_ND[vai][tab];
  if (!nd || app.dataset.v === 'de' || (vai === 'hs' && window.S && S.de)) return;
  if (!hdCo(hdKhoa(vai, tab, 'mo'))) { hdDat(hdKhoa(vai, tab, 'mo')); setTimeout(hdVeDau, 0); }
  var cac = app.querySelectorAll('.hd-mo'), cu = cac[0];
  for (var q = 1; q < cac.length; q++) cac[q].remove();
  if (!cu || cu.dataset.tab !== tab) {
    if (cu) cu.remove();
    var n = document.createElement('button');
    n.type = 'button'; n.className = 'hd-mo'; n.dataset.tab = tab;
    n.innerHTML = '📖 Hướng dẫn: ' + esc(nd.ten);
    n.onclick = function () { hdChoTai(vai, tab, function () { hdBatDau(vai, tab); }); };
    app.insertBefore(n, app.firstChild);
  }
  if (!hdCo(hdKhoa(vai, tab, 'hieu')) && !HD.chay) {
    clearTimeout(HD.hen);
    HD.hen = setTimeout(function () { hdChoTai(vai, tab, function () { hdBatDau(vai, tab); }); }, 300);
  }
}

function hdKhoiDong() {
  var nav = document.getElementById('nav'), app = document.getElementById('app');
  if (!nav || !app || window.HD_GAN) return;
  window.HD_GAN = true;
  var hen = 0, chay = function () { hen = 0; hdVeDau(); hdVeNut(); };
  var mo = new MutationObserver(function () { if (!hen) hen = setTimeout(chay, 60); });
  mo.observe(nav, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
  mo.observe(app, { childList: true });
  /* chèn nút Hướng dẫn ngay khi vẽ trang, không đợi 60ms kẻo nội dung bị đẩy xuống lúc đang trượt */
  if (typeof onHook === 'function') onHook('sau_ve', function () { hdVeNut(); });
  document.addEventListener('keydown', function (e) { if (!HD.chay) return; if (e.key === 'Escape') hdKetThuc(); else if (e.key === 'ArrowRight') hdBuoc(HD.i + 1); else if (e.key === 'ArrowLeft') hdBuoc(HD.i - 1); });
  chay();
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', hdKhoiDong); else hdKhoiDong();
