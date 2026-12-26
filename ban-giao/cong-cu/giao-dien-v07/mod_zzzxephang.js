/* ---------- Xếp hạng kiểu mới (chỉ bản beta): thẻ "Hạng của em" xanh, bục 3 bạn thấp gọn, mỗi bạn một dòng thẻ riêng ----------
   Giữ nguyên cấu trúc .podium .pd .pav và .card > .rank để mod_hhdeo.js gắn huy hiệu và bấm tên xem hồ sơ vẫn chạy. CSS: mod_zzzxephang.css */
var XHM_BAT = true;
if (XHM_BAT) document.documentElement.classList.add('xhm');
var XHM_CACH = '<div class="xhm-cach">' +
  '<h4>🏫 Trên lớp (tính theo tháng, từ Sheet lớp)</h4>' +
  '<p><b>Có mặt</b><span>+20 EXP / buổi · đi muộn +10</span></p>' +
  '<p><b>Đi đủ mọi buổi trong tháng</b><span>thưởng +50 (từ 4 buổi, không vắng không phép)</span></p>' +
  '<p><b>Phát biểu, chat Zoom với cô</b><span>+1 điểm lớp mỗi câu, tối đa 5 điểm / buổi (1 điểm = 5 EXP → tối đa 25 EXP)</span></p>' +
  '<p><b>Cô cộng điểm lớp</b><span>1 điểm = 5 EXP (bị trừ điểm thì trừ EXP)</span></p>' +
  '<p><b>Quiz trên lớp</b><span>điểm × 2 (10 điểm → +20)</span></p>' +
  '<h4>📒 Vở ghi & bài tập về nhà</h4>' +
  '<p><b>Vở ghi đầy đủ</b><span>+10 / buổi · sạch, chữ đẹp +15 · nộp muộn chỉ +3</span></p>' +
  '<p><b>Bài tập về nhà</b><span>% làm được × 0,3 (100% → +30 / bài)</span></p>' +
  '<p><b>Bài nào cũng từ 80%</b><span>thưởng tháng +50 (từ 2 bài trở lên)</span></p>' +
  '<p><b>Nộp vở / BTVN qua app đúng hạn</b><small>(lớp nộp bằng ảnh)</small><span>+2 điểm lớp (trước 23h59 ngày học) · không nộp tới buổi sau −2</span></p>' +
  '<h4>📝 Kiểm tra</h4>' +
  '<p><b>Kiểm tra 15 phút</b><span>phần điểm trên 7 × 5 (10 điểm → +15)</span></p>' +
  '<p><b>Kiểm tra 50 phút</b><span>phần điểm trên 7 × 10 (10 điểm → +30)</span></p>' +
  '<h4>🎯 Luyện đề trong app</h4>' +
  '<p><b>Mỗi câu đúng</b><span>+2 EXP · tối đa 30 EXP / ngày (làm tiếp vẫn được, không cộng thêm)</span></p>' +
  '<p><b>Đang Tà tu</b><span>EXP luyện đề nhân đôi</span></p>' +
  '<p><b>Thách đấu bạn</b><span>thắng +25 · hoà mỗi bạn một nửa · trận đầu với bạn mới cả 2 +10</span></p>' +
  '<p class="xhm-tru"><b>Không được EXP</b><span>trả lời dưới 2 giây · rời bài giữa chừng (lần đầu nhắc, sau đó bị trừ)</span></p>' +
  '<p class="xhm-chu">Bảng <b>Tuần</b> chỉ tính EXP luyện đề. Bảng <b>Tháng</b> và <b>Tổng</b> tính tất cả các mục trên.</p></div>';
function xhmTen_(t) { return String(t || '').trim().split(/\s+/).slice(-2).join(' '); }
function xhmVe_(d) {
  if (!XHM_BAT) return;
  var slot = $('slot-hang-top'); if (!slot || !d || !d.r) return;
  var b = d.r[d.pham] || {}, top = b.top || [], h = b.hangToi, dv = { tuan: 'EXP luyện đề tuần', thang: 'EXP tháng', tong: 'Tổng EXP' }[d.loai] || 'EXP';
  var pv = d.pham === 'lop' ? 'trong lớp' : 'toàn trung tâm', tren = null, i;
  for (i = 0; i < top.length; i++) if (h && top[i].hang === h - 1) tren = top[i];
  var dong2 = !h ? 'Làm đề để có tên trên bảng nhé!' : h === 1 ? 'Em đang dẫn đầu, giữ vững nhé! 🏆'
    : tren ? 'Thêm <b>' + Math.max(1, tren.diem - b.diemToi + 1) + ' EXP</b> để vượt ' + esc(xhmTen_(tren.hoTen)) : 'Cố lên, sắp chạm top rồi!';
  var cu = slot.querySelector('.xhm-hero'); if (cu) cu.remove();
  slot.insertAdjacentHTML('afterbegin', '<section class="xhm-hero"><div class="xhm-h1"><div class="xhm-hang"><small>Hạng</small><b>' + (h || '–') + '</b></div>' +
    '<div class="sp"><small>Vị trí của em ' + pv + '</small><b>' + (h ? b.diemToi : 0) + ' <span>' + dv + '</span></b></div></div>' +
    '<div class="xhm-h2">' + dong2 + '</div></section>');
  var g = $('xhGiai');
  if (g && g.dataset.xhm !== d.loai) {
    var goc = g.dataset.xhmGoc && g.dataset.xhm === d.loai ? g.dataset.xhmGoc : g.innerHTML;
    if (g.querySelector('.xhm-giai')) goc = g.querySelector('.xhm-giai .xhm-goc').innerHTML;
    g.dataset.xhm = d.loai;
    g.innerHTML = '<details class="xhm-giai"><summary>ⓘ Bảng này tính thế nào? Cách được cộng EXP</summary><div class="xhm-goc">' + goc + '</div>' + XHM_CACH + '</details>';
  }
  var bx = $('xhBody'); if (!bx) return;
  var cuoi = bx.querySelector('.card.rank.me');
  if (cuoi && top.some(function (t) { return t.laToi; })) cuoi.style.display = 'none';
  Array.prototype.forEach.call(bx.querySelectorAll('.card:not(.podium):not(.xh-an) > .rank'), function (el, k) { el.style.setProperty('--k', k); });
}
onHook('xep_hang', xhmVe_);
