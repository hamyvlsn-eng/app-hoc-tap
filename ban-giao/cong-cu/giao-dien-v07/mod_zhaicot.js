/* Màn rộng (iPad ngang, máy tính): chia 2 cột bằng lưới thay cho column-count.
   column-count trên Safari iPad hay cắt một thẻ sang đầu cột bên kia (lộ một mẩu ở góc trên bên phải).
   Ở đây các phần tử giữ nguyên thứ tự; phần trải ngang (column-span:all) ngắt đoạn; mỗi đoạn được chia
   cột trái = phần đầu, cột phải = phần sau, sao cho hai cột cao gần bằng nhau. Màn Tôi: Huy hiệu luôn mở cột phải. */
var HC = { dang: false, hen: 0, mo: null, ro: null, co: null };

function hcBat_() {
  var app = document.getElementById('app');
  return !!app && window.innerWidth >= 900 && /^(toi|hoc|luyen)$/.test(app.getAttribute('data-v') || '');
}

function hcRong_(el) {
  if (el.nodeType !== 1) return false;
  if (el.classList.contains('hc-rong') || el.classList.contains('hd-mo') || el.id === 'tdKhung') return true;
  var cs = getComputedStyle(el);
  if (/^inline/.test(cs.display) || el.tagName === 'BUTTON') return true;
  if (cs.display === 'none' || cs.position === 'absolute' || cs.position === 'fixed') return true;
  if (cs.columnSpan === 'all' || cs.webkitColumnSpan === 'all') return true;
  if (el.children.length === 1 && !el.textContent.replace(el.children[0].textContent, '').trim()) {
    var c = getComputedStyle(el.children[0]);
    if (c.columnSpan === 'all' || c.webkitColumnSpan === 'all') return true;
  }
  return false;
}

/* đưa mọi thứ về lại #app theo đúng thứ tự cũ */
function hcGo_(app) {
  Array.prototype.slice.call(app.children).forEach(function (n) {
    if (!n.classList.contains('hc-luoi')) return;
    Array.prototype.slice.call(n.children).forEach(function (cot) {
      while (cot.firstChild) app.insertBefore(cot.firstChild, n);
    });
    app.removeChild(n);
  });
}

function hcDoan_(app, doan) {
  var don = [], i, u = null;
  doan.forEach(function (el) {
    if (!u || !(u.ds[u.ds.length - 1].classList && u.ds[u.ds.length - 1].classList.contains('sec'))) { u = { ds: [], h: 0, phai: false }; don.push(u); }
    u.ds.push(el);
  });
  if (don.length < 2) return;
  var luoi = document.createElement('div'), trai = document.createElement('div'), phai = document.createElement('div');
  luoi.className = 'hc-luoi'; trai.className = 'hc-cot hc-trai'; phai.className = 'hc-cot hc-phai';
  luoi.appendChild(trai); luoi.appendChild(phai);
  app.insertBefore(luoi, don[0].ds[0]);
  /* đặt tạm hết vào cột trái để đo chiều cao đúng bề rộng cột */
  don.forEach(function (x) { x.ds.forEach(function (el) { trai.appendChild(el); }); });
  var tong = 0;
  don.forEach(function (x) {
    x.ds.forEach(function (el) { var r = el.getBoundingClientRect(), cs = getComputedStyle(el); x.h += r.height + (parseFloat(cs.marginTop) || 0) + (parseFloat(cs.marginBottom) || 0); });
    x.phai = x.ds[0].classList.contains('sec-hh');
    tong += x.h;
  });
  var cat = -1;
  for (i = 0; i < don.length; i++) if (don[i].phai) { cat = i; break; }
  if (cat < 1) {
    var tich = 0, tot = 1, lech = Infinity;
    for (i = 1; i < don.length; i++) {
      tich += don[i - 1].h;
      var l = Math.max(tich, tong - tich);
      if (l < lech) { lech = l; tot = i; }
    }
    cat = tot;
  }
  don.forEach(function (x, k) { if (k >= cat) x.ds.forEach(function (el) { phai.appendChild(el); }); });
}

function hcXep(vuaVe) {
  var app = document.getElementById('app');
  if (!app || HC.dang) return;
  var bay = Date.now();
  HC.lan = (HC.lan || []).filter(function (t) { return bay - t < 2000; });
  if (vuaVe !== true && HC.lan.length >= 8) return;   /* chặn lặp chỉ áp cho lần chia lại tự động */
  if (vuaVe !== true) HC.lan.push(bay);
  HC.dang = true;
  if (HC.mo) HC.mo.disconnect();
  try {
    var y = window.scrollY;
    hcGo_(app);
    var bat = hcBat_();
    app.classList.toggle('hc', bat);
    if (bat) {
      var doan = [], cac = [];
      Array.prototype.slice.call(app.children).forEach(function (el) {
        if (hcRong_(el)) { if (doan.length) cac.push(doan); doan = []; }
        else doan.push(el);
      });
      if (doan.length) cac.push(doan);
      cac.forEach(function (d) { hcDoan_(app, d); });
      /* thẻ đổi chiều cao sau khi tải xong dữ liệu (bản đồ nhiệt, danh sách…) thì chia lại; bỏ qua lần đo đầu */
      if (window.ResizeObserver) {
        if (!HC.ro) HC.ro = new ResizeObserver(function (ds) {
          var doi = false;
          ds.forEach(function (e) {
            var cu = HC.co.get(e.target), h = Math.round(e.contentRect.height), w = Math.round(e.contentRect.width);
            if (cu && cu.w === w && Math.abs(cu.h - h) > 24) doi = true;
            HC.co.set(e.target, { w: w, h: h });
          });
          if (doi && !HC.dang) hcHen_();
        });
        HC.ro.disconnect(); HC.co = new WeakMap();
        Array.prototype.forEach.call(app.querySelectorAll('.hc-cot > *'), function (el) { HC.ro.observe(el); });
      }
    }
    if (Math.abs(window.scrollY - y) > 2) window.scrollTo(0, y);
  } catch (e) { if (window.console) console.error('hcXep', e); }
  if (HC.mo) HC.mo.observe(app, { childList: true });
  HC.dang = false;
}

function hcHen_() { clearTimeout(HC.hen); HC.hen = setTimeout(hcXep, 60); }

onHook('sau_ve', function () {
  var app = document.getElementById('app');
  if (app && !HC.mo && window.MutationObserver) HC.mo = new MutationObserver(function () { if (!HC.dang) hcHen_(); });
  hcXep(true);
});
window.addEventListener('resize', hcHen_);
window.addEventListener('orientationchange', function () { setTimeout(hcXep, 300); });
