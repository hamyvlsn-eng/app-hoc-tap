/* ===== Hiệu ứng mượt kiểu app: đổi tab thì nội dung trượt nhẹ vào; điểm của em vừa được cộng thì nảy lên ===== */
var HU = { tab: '', diem: {} };
function huDoiTab_() {
  var app = document.getElementById('app'); if (!app) return;
  var k = (app.dataset.v || '') + '|' + ((window.GVS && GVS.tk && GVS.tab) || '');
  if (k === HU.tab) return;
  HU.tab = k;
  app.classList.remove('hu-vao'); void app.offsetWidth; app.classList.add('hu-vao');
  clearTimeout(HU.t); HU.t = setTimeout(function () { app.classList.remove('hu-vao'); }, 700);
}
function huDiem_() {
  Array.prototype.forEach.call(document.querySelectorAll('.gv-o[data-ma] .gv-bd'), function (b) {
    var ma = b.parentNode.dataset.ma, v = parseFloat(b.textContent);
    if (isNaN(v)) return;
    if (HU.diem[ma] !== undefined && v > HU.diem[ma]) { b.classList.remove('hu-pop'); void b.offsetWidth; b.classList.add('hu-pop'); }
    HU.diem[ma] = v;
  });
}
/* làm đề: sang câu sau thì câu mới trượt từ phải vào, lùi câu trước thì trượt từ trái */
function huDoiCau_() {
  var app = document.getElementById('app'), st = window.S && S.de;
  if (!app || app.dataset.v !== 'de' || !st || !st.de || st.kq) { HU.cau = null; return; }
  var k = String(st.de.maLuot || '') + '#' + st.i;
  if (HU.cau && HU.cau !== k && HU.cau.split('#')[0] === k.split('#')[0]) {
    var lui = Number(HU.cau.split('#')[1]) > st.i, c = lui ? 'hu-cau-truoc' : 'hu-cau-sau';
    /* bấm dồn dập (dưới 0,6 giây) thì đổi câu ngay, không chạy hiệu ứng lại từ đầu nên không nháy */
    var nay = Date.now(), don = nay - (HU.luc || 0) < 600; HU.luc = nay;
    app.classList.remove('hu-cau-sau', 'hu-cau-truoc', 'hu-vao');
    if (!don) { void app.offsetWidth; app.classList.add(c); }
    clearTimeout(HU.tc); HU.tc = setTimeout(function () { app.classList.remove(c); }, 500);
  }
  HU.cau = k;
}
onHook('sau_ve', function () { huDoiTab_(); huDoiCau_(); });
(function () {
  var app = document.getElementById('app'); if (!app || !window.MutationObserver) return;
  var hen = 0;
  new MutationObserver(function () { if (hen) return; hen = requestAnimationFrame(function () { hen = 0; huDoiTab_(); huDiem_(); }); }).observe(app, { childList: true, subtree: true });
})();

/* Tab Luyện đề: thêm thẻ, gộp thẻ và chia 2 cột xong NGAY trong lúc vẽ, để không lộ bố cục thô rồi mới nhảy.
   (Các thẻ "Luyện nhiều phần" / "In đề" được chèn sau HOOK sau_ve nên phải làm ở đây, ngoài cùng.) */
(function () {
  if (typeof veLuyen !== 'function') return;
  var goc = veLuyen;
  veLuyen = function () {
    var r = goc.apply(this, arguments);
    try {
      if (typeof GDM_BAT !== 'undefined' && GDM_BAT) gdmLuyen_();
      if (typeof hcXep === 'function') { clearTimeout(HC.hen); hcXep(true); }
    } catch (e) { if (window.console) console.error('veLuyen', e); }
    return r;
  };
})();

/* Bấm dồn vào tab đang mở: không vẽ lại cả trang (vẽ lại liên tục làm giật màn), chỉ cuộn lên đầu.
   Bấm lại sau vài giây thì vẫn vẽ lại như cũ để lấy số mới. */
var HU_BAM = { k: '', luc: 0 };
document.addEventListener('click', function (e) {
  var b = e.target && e.target.closest && e.target.closest('#nav button[data-tab], #nav button[data-gv]');
  if (!b) return;
  var app = document.getElementById('app'), t = b.dataset.tab, g = b.dataset.gv;
  if (g === 'them' || g === 'thoat') return;
  var k = t ? 'hs:' + t : 'gv:' + g, bay = Date.now();
  var dangO = app && (t ? app.dataset.v === t : /^gv/.test(app.dataset.v || '') && window.GVS && GVS.tab === g);
  var don = HU_BAM.k === k && bay - HU_BAM.luc < 2500;
  HU_BAM.k = k; HU_BAM.luc = bay;
  if (!dangO || !don) return;
  e.stopPropagation(); e.preventDefault();
  if (window.scrollY > 0) window.scrollTo({ top: 0, behavior: 'smooth' });
}, true);
