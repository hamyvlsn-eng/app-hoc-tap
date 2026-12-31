/* ===== Mô-đun D v0.7: kiểu câu mới (DS1, GHEP, DIEN, SAPXEP) + Kho đề của giáo viên (tiền tố de-, hàm md*) ===== */
var MD = { cho: [], tai: null };

function mdMau(i) { return 'de-c' + (i % 8); }

function mdChuoi(v) { return String(v == null ? '' : v); }

function mdTachK(tl) {
  var m = /^([0-9a-z]{6,20}):(.*)$/.exec(mdChuoi(tl));
  return m ? { k: m[1], nd: m[2] } : null;
}

function mdJson(s) { try { return JSON.parse(s); } catch (e) { return null; } }

function mdMangPhu(a) { return Object.prototype.toString.call(a) === '[object Array]'; }

/* ---------- Đúng / Sai 1 ý ---------- */
CAU_KIEU.DS1 = {
  ten: 'Đúng hay Sai?',
  ve: function (el, cau, tl, ghi) {
    var v = String(tl || '').toUpperCase().replace('D', 'Đ');
    el.innerHTML = '<div class="de-ds1"><button type="button" data-v="Đ" class="de-d' + (v === 'Đ' ? ' on' : '') + '"><b>Đ</b>Đúng</button>' +
      '<button type="button" data-v="S" class="de-s' + (v === 'S' ? ' on' : '') + '"><b>S</b>Sai</button></div>';
    Array.prototype.forEach.call(el.querySelectorAll('button'), function (b) {
      b.onclick = function () {
        Array.prototype.forEach.call(el.querySelectorAll('button'), function (x) { x.classList.toggle('on', x === b); });
        ghi(b.dataset.v);
      };
    });
  },
  hien: function (cau, gt) {
    var v = String(gt || '').toUpperCase().replace('D', 'Đ');
    return v === 'Đ' ? 'Đúng' : v === 'S' ? 'Sai' : '—';
  }
};

/* ---------- Ghép nối ---------- */
CAU_KIEU.GHEP = {
  ten: 'Ghép nối',
  ve: function (el, cau, tl, ghi) {
    var lc = cau.luaChon || {}, trai = lc.trai || [], phai = lc.phai || [], gt = {}, sel = null, k = cau.k || '';
    var x = mdTachK(tl);
    if (x && x.k === k) x.nd.split(',').forEach(function (c) {
      var m = /^(\d+)-(\d+)$/.exec(c);
      if (m && Number(m[1]) < trai.length && Number(m[2]) < phai.length) gt[m[1]] = Number(m[2]);
    });
    function viTriTrai(b) { var r = -1; Object.keys(gt).forEach(function (a) { if (gt[a] === b) r = Number(a); }); return r; }
    function ghiLai() {
      var ds = Object.keys(gt).map(Number).sort(function (a, b) { return a - b; }).map(function (a) { return a + '-' + gt[a]; });
      ghi(ds.length ? k + ':' + ds.join(',') : '');
    }
    function ve() {
      var h = '<div class="de-gh"><div class="de-ghhd">Bấm một ô bên trái, rồi bấm ô bên phải để nối. Bấm ô đã nối để gỡ.</div><div class="de-ghc"><div class="de-ghcol">';
      trai.forEach(function (t, i) {
        var n = gt[i] != null;
        h += '<button type="button" data-t="' + i + '" class="de-gi ' + (n ? mdMau(i) + ' nối' : '') + (sel && sel.s === 't' && sel.i === i ? ' sel' : '') + '">' +
          (n ? '<i class="de-sh">' + (i + 1) + '</i>' : '') + '<span>' + esc(t) + '</span></button>';
      });
      h += '</div><div class="de-ghcol">';
      phai.forEach(function (t, j) {
        var a = viTriTrai(j), n = a >= 0;
        h += '<button type="button" data-p="' + j + '" class="de-gi ' + (n ? mdMau(a) + ' nối' : '') + (sel && sel.s === 'p' && sel.i === j ? ' sel' : '') + '">' +
          (n ? '<i class="de-sh">' + (a + 1) + '</i>' : '') + '<span>' + esc(t) + '</span></button>';
      });
      h += '</div></div></div>';
      el.innerHTML = h;
      Array.prototype.forEach.call(el.querySelectorAll('[data-t]'), function (b) { b.onclick = function () { bam('t', Number(b.dataset.t)); }; });
      Array.prototype.forEach.call(el.querySelectorAll('[data-p]'), function (b) { b.onclick = function () { bam('p', Number(b.dataset.p)); }; });
    }
    function bam(s, i) {
      var daNoi = s === 't' ? gt[i] != null : viTriTrai(i) >= 0;
      if (!sel && daNoi) {
        if (s === 't') delete gt[i]; else delete gt[viTriTrai(i)];
        ghiLai(); ve(); return;
      }
      if (!sel || sel.s === s) { sel = (sel && sel.s === s && sel.i === i) ? null : { s: s, i: i }; ve(); return; }
      var a = s === 't' ? i : sel.i, b = s === 'p' ? i : sel.i;
      delete gt[a];
      var cu = viTriTrai(b); if (cu >= 0) delete gt[cu];
      gt[a] = b; sel = null;
      ghiLai(); ve();
      Array.prototype.forEach.call(el.querySelectorAll('[data-t="' + a + '"],[data-p="' + b + '"]'), function (o) { o.classList.add('hu-ghep'); });
    }
    ve();
  },
  hien: function (cau, gt) {
    var lc = cau.luaChon || {}, trai = lc.trai || [], phai = lc.phai || [], x = mdTachK(gt), h = '';
    if (x) {
      var dung = cau._dapAn || null, cap = {};
      x.nd.split(',').forEach(function (c) { var m = /^(\d+)-(\d+)$/.exec(c); if (m) cap[m[1]] = Number(m[2]); });
      trai.forEach(function (t, i) {
        var p = cap[i] != null ? phai[cap[i]] : null, ok = dung ? (p != null && p === dung[i]) : null;
        h += '<span class="de-hk' + (ok === true ? ' ok' : ok === false ? ' no' : '') + '">' + esc(t) + ' → ' + (p == null ? '—' : esc(p)) + (ok === true ? ' ✓' : ok === false ? ' ✗' : '') + '</span>';
      });
      return h;
    }
    var d = mdJson(gt);
    if (mdMangPhu(d)) {
      cau._dapAn = d;
      trai.forEach(function (t, i) { h += '<span class="de-hk">' + esc(t) + ' → ' + esc(d[i]) + '</span>'; });
      return h;
    }
    return esc(gt);
  }
};

/* ---------- Điền từ ---------- */
/* Điền chỗ trống: từ bay từ hàng từ lên chỗ trống (và bay về khi bỏ) */
function mdBay(tu, den, chu) {
  if (!tu || !den || !den.animate || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)) return;
  var r = den.getBoundingClientRect(), c = document.createElement('div');
  c.className = 'de-bay'; c.textContent = chu;
  c.style.cssText = 'position:fixed;left:' + tu.left + 'px;top:' + tu.top + 'px;width:' + tu.width + 'px;height:' + tu.height + 'px;z-index:9999;pointer-events:none';
  document.body.appendChild(c);
  den.style.visibility = 'hidden';
  var a = c.animate([{ transform: 'translate(0,0)' }, { transform: 'translate(' + (r.left - tu.left + (r.width - tu.width) / 2) + 'px,' + (r.top - tu.top + (r.height - tu.height) / 2) + 'px)' }],
    { duration: 300, easing: 'cubic-bezier(.2,.9,.3,1)' });
  a.onfinish = a.oncancel = function () { c.remove(); den.style.visibility = ''; };
}
CAU_KIEU.DIEN = {
  ten: 'Điền vào chỗ trống',
  ve: function (el, cau, tl, ghi) {
    var tu = (cau.luaChon && cau.luaChon.tu) || [], phan = mdChuoi(cau.de).split(/_{3,}/), soCho = phan.length - 1, fill = [], act = -1, i;
    var card = el.parentNode, q = card && card.querySelector ? card.querySelector('.qde') : null;
    if (q) q.style.display = 'none';
    for (i = 0; i < soCho; i++) fill.push(-1);
    var cu = mdChuoi(tl).split('|'), dung = {};
    for (i = 0; i < soCho && mdChuoi(tl); i++) {
      var w = (cu[i] || '').trim(), j;
      if (!w) continue;
      for (j = 0; j < tu.length; j++) if (tu[j] === w && !dung[j]) { fill[i] = j; dung[j] = 1; break; }
    }
    function ghiLai() {
      var ws = fill.map(function (f) { return f >= 0 ? tu[f] : ''; });
      ghi(ws.some(function (z) { return z; }) ? ws.join('|') : '');
    }
    function dung_(j) { return fill.indexOf(j) >= 0; }
    function trongDau() { for (var b = 0; b < soCho; b++) if (fill[b] < 0) return b; return -1; }
    function ve() {
      var h = '<div class="de-dien"><div class="de-dc">';
      phan.forEach(function (p, b) {
        h += deHtml(p);
        if (b < soCho) h += '<button type="button" data-b="' + b + '" class="de-bl' + (fill[b] >= 0 ? ' co' : '') + (act === b ? ' sel' : '') + '">' + (fill[b] >= 0 ? esc(tu[fill[b]]) : '&nbsp;' + (b + 1) + '&nbsp;') + '</button>';
      });
      h += '</div><div class="de-ghhd">Bấm một từ để điền vào chỗ trống đầu tiên (hoặc bấm chọn chỗ trống trước). Bấm chỗ đã điền để bỏ từ.</div><div class="de-tu">';
      tu.forEach(function (t, j) {
        h += '<button type="button" data-w="' + j + '" class="de-w' + (dung_(j) ? ' dung' : '') + '"' + (dung_(j) ? ' disabled' : '') + '>' + esc(t) + '</button>';
      });
      h += '</div></div>';
      el.innerHTML = h;
      Array.prototype.forEach.call(el.querySelectorAll('[data-b]'), function (b) {
        b.onclick = function () {
          var n = Number(b.dataset.b);
          var bo = fill[n], tuR = bo >= 0 ? b.getBoundingClientRect() : null;
          if (fill[n] >= 0) { fill[n] = -1; act = -1; ghiLai(); } else act = act === n ? -1 : n;
          ve();
          if (tuR) mdBay(tuR, el.querySelector('[data-w="' + bo + '"]'), tu[bo]);
        };
      });
      Array.prototype.forEach.call(el.querySelectorAll('[data-w]'), function (b) {
        b.onclick = function () {
          var j2 = Number(b.dataset.w), vt = (act >= 0 && fill[act] < 0) ? act : trongDau();
          if (vt < 0) { toast('Hết chỗ trống. Bấm chỗ đã điền để bỏ từ trước.'); return; }
          var tuR = b.getBoundingClientRect();
          fill[vt] = j2; act = -1;
          var nx = trongDau(); if (nx >= 0) act = nx;
          ghiLai(); ve();
          mdBay(tuR, el.querySelector('[data-b="' + vt + '"]'), tu[j2]);
        };
      });
    }
    ve();
  },
  hien: function (cau, gt) {
    var ws = mdChuoi(gt).split('|'), phan = mdChuoi(cau.de).split(/_{3,}/), h = '';
    phan.forEach(function (p, b) { h += esc(p) + (b < phan.length - 1 ? '<u class="de-hu">' + esc((ws[b] || '').trim() || '…') + '</u>' : ''); });
    return h;
  }
};

/* ---------- Sắp xếp ---------- */
/* Sắp xếp: các thanh trượt tới chỗ mới (ghi vị trí cũ trước khi vẽ lại rồi trượt từ đó về) */
function mdViTri(ds) { var o = {}; Array.prototype.forEach.call(ds, function (li) { o[li.dataset.d] = li.getBoundingClientRect().top; }); return o; }
function mdTruot(ds, cu, boQua) {
  if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  Array.prototype.forEach.call(ds, function (li) {
    if (li === boQua || cu[li.dataset.d] === undefined) return;
    var dy = cu[li.dataset.d] - li.getBoundingClientRect().top;
    if (!dy) return;
    li.style.transition = 'none'; li.style.transform = 'translateY(' + dy + 'px)';
    void li.offsetWidth;
    li.style.transition = 'transform .28s cubic-bezier(.2,.9,.3,1)'; li.style.transform = '';
  });
}
CAU_KIEU.SAPXEP = {
  ten: 'Sắp xếp thứ tự',
  ve: function (el, cau, tl, ghi) {
    var buoc = cau.luaChon || [], n = buoc.length, ord = [], k = cau.k || '', i;
    var x = mdTachK(tl);
    if (x && x.k === k) {
      var ds = x.nd.split(',').map(Number), ok = ds.length === n, seen = {};
      ds.forEach(function (d) { if (!(d >= 0 && d < n) || seen[d]) ok = false; seen[d] = 1; });
      if (ok) ord = ds;
    }
    if (!ord.length) for (i = 0; i < n; i++) ord.push(i);
    function ghiLai() { ghi(k + ':' + ord.join(',')); }
    function ve() {
      var h = '<div class="de-sx"><div class="de-ghhd">Sắp xếp từ trên xuống dưới. Bấm ▲ ▼ hoặc giữ ☰ rồi kéo.</div><ol class="de-sl">';
      ord.forEach(function (d, p) {
        h += '<li class="de-si" data-d="' + d + '"><i class="de-sn">' + (p + 1) + '</i><span class="de-st">' + esc(buoc[d]) + '</span>' +
          '<button type="button" class="de-mv" data-up="' + p + '" aria-label="Lên"' + (p ? '' : ' disabled') + '>▲</button>' +
          '<button type="button" class="de-mv" data-dn="' + p + '" aria-label="Xuống"' + (p < n - 1 ? '' : ' disabled') + '>▼</button>' +
          '<span class="de-kz" role="presentation">☰</span></li>';
      });
      h += '</ol></div>';
      var cu = mdViTri(el.querySelectorAll('.de-si'));
      el.innerHTML = h;
      mdTruot(el.querySelectorAll('.de-si'), cu);
      Array.prototype.forEach.call(el.querySelectorAll('[data-up]'), function (b) { b.onclick = function () { doi(Number(b.dataset.up), -1); }; });
      Array.prototype.forEach.call(el.querySelectorAll('[data-dn]'), function (b) { b.onclick = function () { doi(Number(b.dataset.dn), 1); }; });
      Array.prototype.forEach.call(el.querySelectorAll('.de-kz'), function (z) { z.onpointerdown = function (ev) { keo(ev, z.parentNode); }; });
    }
    function doi(p, h) {
      var t = ord[p]; ord[p] = ord[p + h]; ord[p + h] = t;
      ghiLai(); ve();
    }
    function keo(ev, li) {
      if (ev.button > 0) return;
      ev.preventDefault();
      var ol = li.parentNode;
      li.classList.add('keo');
      try { ev.target.setPointerCapture(ev.pointerId); } catch (e) { }
      function di(e2) {
        var y = e2.clientY, r, dem = 0, moi = true;
        while (moi && dem++ < 12) {
          var ds2 = Array.prototype.slice.call(ol.children), vt = ds2.indexOf(li), truoc = ds2[vt - 1], sau = ds2[vt + 1];
          moi = false;
          var cu2 = mdViTri(ds2);
          if (truoc) { r = truoc.getBoundingClientRect(); if (y < r.top + r.height / 2) { ol.insertBefore(li, truoc); moi = true; } }
          if (!moi && sau) { r = sau.getBoundingClientRect(); if (y > r.top + r.height / 2) { ol.insertBefore(sau, li); moi = true; } }
          if (moi) mdTruot(ol.children, cu2, li);
        }
      }
      function xong() {
        document.removeEventListener('pointermove', di); document.removeEventListener('pointerup', xong); document.removeEventListener('pointercancel', xong);
        ord = Array.prototype.map.call(ol.children, function (c) { return Number(c.dataset.d); });
        ghiLai(); ve();
      }
      document.addEventListener('pointermove', di);
      document.addEventListener('pointerup', xong);
      document.addEventListener('pointercancel', xong);
    }
    ve();
  },
  hien: function (cau, gt) {
    var buoc = cau.luaChon || [], x = mdTachK(gt), h = '', d;
    if (x) {
      var ds = x.nd.split(',').map(Number), dung = cau._dapAn || null;
      ds.forEach(function (di, p) {
        var t = buoc[di], ok = dung ? t === dung[p] : null;
        h += '<span class="de-hk' + (ok === true ? ' ok' : ok === false ? ' no' : '') + '">' + (p + 1) + '. ' + esc(t == null ? '—' : t) + (ok === true ? ' ✓' : ok === false ? ' ✗' : '') + '</span>';
      });
      return h;
    }
    d = mdJson(gt);
    if (mdMangPhu(d)) {
      cau._dapAn = d;
      d.forEach(function (t, p) { h += '<span class="de-hk">' + (p + 1) + '. ' + esc(t) + '</span>'; });
      return h;
    }
    return esc(gt);
  }
};

/* ===== Kho đề (trang giáo viên) ===== */
var MD_MAU_VD = [
  '[TN] Đơn vị của lực là?', 'A. kg', '*B. N', 'C. J', 'D. W', '',
  '[DS1] Vận tốc là đại lượng vectơ. => Đ', '',
  '[DS] Cho vật rơi tự do.', 'a) Vật chuyển động thẳng đều => S', 'b) Gia tốc của vật bằng g => Đ', 'c) Vận tốc không đổi => S', 'd) Quãng đường tăng theo thời gian => Đ', '',
  '[TLN] Một vật rơi tự do 2 s, g = 10 m/s². Quãng đường vật rơi là bao nhiêu mét? Đơn vị: m. Làm tròn tới hàng đơn vị. => 20', '',
  '[GHEP] Nối đại lượng với đơn vị', 'Lực = N', 'Công = J', 'Công suất = W', '',
  '[DIEN] Đơn vị của lực là ___, của công là ___. => N | J ; nhiễu: W, kg', '',
  '[SAPXEP] Sắp xếp các bước đo gia tốc rơi tự do', '1. Lắp dụng cụ', '2. Thả vật', '3. Đọc thời gian', '4. Tính g'
].join('\n');

var MD_LENH_AI = [
  'Bạn là trợ lý soạn đề Khoa học tự nhiên (Vật lí, Hoá học, Sinh học) cấp 2. Hãy chuyển ĐỀ GỐC tôi dán ở cuối tin nhắn này sang đúng MẪU CHỮ dưới đây để nhập vào App Học Tập.',
  'Chỉ trả về văn bản thuần theo mẫu: không giải thích, không lời chào, không bảng, không in đậm, không Markdown, không LaTeX. Viết công thức bằng chữ thường (ví dụ v = s/t, 10 m/s², 2.10^5 Pa).',
  '',
  'MỤC TIÊU: câu DỄ, NGẮN, mỗi câu chỉ kiểm tra một ý, để học sinh luyện lấy thói quen. Câu khó hoặc dài thì rút gọn thành các câu dễ; câu cần hình vẽ, đồ thị mà không có link ảnh thì VẪN xuất ra và ghi [HÌNH] ở cuối nội dung câu hỏi (trước dấu => nếu có), người chấm sẽ chèn ảnh trên web. Mọi lời nhắn riêng thì viết TRƯỚC phần mẫu chữ, không ghi vào phần mẫu chữ (dòng lạ ở cuối sẽ làm hỏng câu cuối).',
  '',
  'CHIA PHẦN THEO CHƯƠNG: Hãy chia các câu ra theo từng phần, đúng theo chương (và bài nếu xác định được) của giáo trình Khoa học tự nhiên lớp 6, 7, 8, 9 (SGK Kết nối tri thức). Trước mỗi nhóm câu ghi MỘT dòng tiêu đề bắt đầu bằng ## và tên chương đúng như SGK, ví dụ: ## Chương III. Tốc độ . Nếu biết bài thì ghi thêm dòng ### và tên bài, ví dụ: ### Bài 8. Tốc độ chuyển động . Dòng tiêu đề đứng riêng, có dòng trống phía trên.',
  '',
  'ĐÁP ÁN VÀ PHẦN TỰ LUẬN (đọc kĩ)',
  '- Đề gốc thường để đáp án ở bảng cuối đề hoặc đánh dấu bằng gạch chân, chữ đỏ, tô màu: tìm đúng đáp án của từng câu theo từng phần (Phần I, II, III đánh số lại từ Câu 1).',
  '- Câu mà đề gốc KHÔNG có đáp án: vẫn xuất câu đó ra, KHÔNG tự đoán. [TN] thì không đặt dấu * ở phương án nào; [DS1], [TLN] và từng ý của [DS] thì ghi => ? . Người chấm sẽ bấm chọn trên web. Riêng [DIEN], [GHEP], [SAPXEP] không có đáp án thì bỏ qua và liệt kê ở lời nhắn riêng.',
  '- Đáp án trong đề gốc có vẻ sai thì vẫn giữ theo đề gốc và ghi số câu đó ở lời nhắn riêng.',
  '- BỎ toàn bộ phần TỰ LUẬN: cả câu hỏi, lời giải và hình của nó. Câu tự luận đánh số trùng với câu trắc nghiệm, tuyệt đối không lấy lời giải hay hình của tự luận gắn vào câu trắc nghiệm.',
  '- Số bài trong đề gốc có thể lệch với số bài trên web: chỉ ghi dòng ### khi chắc đúng tên và số bài theo SGK Kết nối tri thức, không chắc thì chỉ ghi dòng ## tên chương.',
  '',
  'QUY TẮC CHUNG',
  '- Mỗi câu bắt đầu bằng MỘT dòng có thẻ trong ngoặc vuông ở đầu dòng: [TN], [DS1], [DS], [TLN], [GHEP], [DIEN], [SAPXEP]. Các câu cách nhau một dòng trống.',
  '- Không đánh số câu (không ghi Câu 1, Câu 2). Dùng thuật ngữ và kí hiệu theo SGK Khoa học tự nhiên (chu kì, kí hiệu...).',
  '- Dấu => chỉ dùng để ngăn đề với đáp án ở các câu [DS1], [DS], [TLN], [DIEN]. Không dùng => ở chỗ khác.',
  '- Sau câu có thể thêm dòng: Lời giải: giải thích một đến hai câu ngắn.   Có hình trên mạng thì thêm dòng: Ảnh: đường-link-bắt-đầu-bằng-http.',
  '',
  '1) Trắc nghiệm 4 phương án: [TN]',
  '[TN] Đơn vị của lực là?',
  'A. kg',
  '*B. N',
  'C. J',
  'D. W',
  '(Đúng 4 phương án A B C D, mỗi phương án một dòng. Đặt dấu * ngay trước chữ cái của phương án đúng; chỉ một dấu *.)',
  '',
  '2) Đúng hay Sai MỘT ý: [DS1]  (kiểu hay dùng nhất để luyện thói quen)',
  '[DS1] Vận tốc là đại lượng vectơ. => Đ',
  '(Sau => chỉ ghi Đ hoặc S.)',
  '',
  '3) Đúng/Sai bốn ý: [DS]',
  '[DS] Cho vật rơi tự do.',
  'a) Vật chuyển động thẳng đều => S',
  'b) Gia tốc của vật bằng g => Đ',
  'c) Vận tốc không đổi => S',
  'd) Quãng đường tăng theo thời gian => Đ',
  '(Đúng 4 ý a) b) c) d), mỗi ý một dòng, cuối dòng là => Đ hoặc => S.)',
  '',
  '4) Trả lời ngắn (đáp số): [TLN]',
  '[TLN] Một vật rơi tự do 2 s, g = 10 m/s². Quãng đường vật rơi là bao nhiêu mét? Đơn vị: m. Làm tròn tới hàng đơn vị. => 20',
  '(Đáp số sau => chỉ là SỐ, không kèm đơn vị; nhiều đáp án đúng thì cách nhau dấu |, vd => 3 | 3,0; dùng dấu chấm hoặc dấu phẩy thập phân. Cuối đề luôn ghi: Đơn vị: ... . Làm tròn tới hàng đơn vị / hàng phần mười / hàng phần trăm. Dùng chữ hàng phần mười, không dùng phần chục.)',
  '',
  '5) Ghép nối: [GHEP]',
  '[GHEP] Nối đại lượng với đơn vị',
  'Lực = N',
  'Công = J',
  'Công suất = W',
  '(Từ 2 đến 8 dòng, mỗi dòng là một cặp ĐÚNG dạng: vế trái = vế phải. Các vế không được trùng nhau. Ứng dụng sẽ tự trộn vế phải.)',
  '',
  '6) Điền từ vào chỗ trống: [DIEN]',
  '[DIEN] Đơn vị của lực là ___, của công là ___. => N | J ; nhiễu: W, kg',
  '(Mỗi chỗ trống viết đúng ba gạch dưới ___. Sau => ghi các từ đúng theo thứ tự các chỗ trống, ngăn bằng dấu |. Muốn thêm từ gây nhiễu thì thêm sau dấu ; theo dạng nhiễu: từ1, từ2. Tối đa 6 chỗ trống. Từ điền nên ngắn.)',
  '',
  '7) Sắp xếp thứ tự: [SAPXEP]',
  '[SAPXEP] Sắp xếp các bước đo gia tốc rơi tự do',
  '1. Lắp dụng cụ',
  '2. Thả vật',
  '3. Đọc thời gian',
  '4. Tính g',
  '(Từ 2 đến 8 bước, viết theo thứ tự ĐÚNG, mỗi bước một dòng. Ứng dụng sẽ tự trộn.)',
  '',
  'Nếu một câu gốc không chuyển được sang kiểu nào ở trên thì chuyển sang [TN] hoặc [DS1] gần nhất. Giữ nguyên ý nghĩa khoa học.',
  '',
  'ĐỀ GỐC (dán ở dưới):',
  ''
].join('\n');

function mdChepChu(chu, xong) {
  function du() {
    var t = document.createElement('textarea');
    t.value = chu; t.style.position = 'fixed'; t.style.opacity = '0';
    document.body.appendChild(t); t.select();
    var ok = false;
    try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
    document.body.removeChild(t);
    xong(ok);
  }
  if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(chu).then(function () { xong(true); }, du);
  else du();
}

function mdNgayVN(s) { return s ? s.slice(8, 10) + '/' + s.slice(5, 7) : ''; }
function mdToken() { return doc('gvToken') || ''; }

function mdLoi(e) { return String((e && e.message) || e); }

function mdTrang(c) {
  var l = c.Loai, lc = mdJson(c.LuaChon), dapAn = c.DapAn, h = '';
  if (l === 'TN' && mdMangPhu(lc)) {
    h = lc.map(function (o, i) { return '<div class="de-pv-op' + ('ABCD'[i] === dapAn ? ' ok' : '') + '"><b>' + 'ABCD'[i] + '</b>' + esc(o) + ('ABCD'[i] === dapAn ? ' ✓' : '') + '</div>'; }).join('');
  } else if (l === 'DS' && mdMangPhu(lc)) {
    h = lc.map(function (o, i) { return '<div class="de-pv-op"><b>' + 'abcd'[i] + '</b>' + esc(o) + ' <span class="chip">' + (dapAn.charAt(i) === 'Đ' ? 'Đúng' : dapAn.charAt(i) === 'S' ? 'Sai' : '?') + '</span></div>'; }).join('');
  } else if (l === 'TLN') {
    h = '<div class="de-pv-op ok">Đáp số: <b>' + esc(String(dapAn).split(/[|;]/).join(' hoặc ')) + '</b></div>';
  }
  return h;
}

function mdXemThu(c) {
  var l = c.Loai, ten = { TN: 'Chọn 1 đáp án', DS: 'Đúng/Sai 4 ý', TLN: 'Điền đáp số', DS1: 'Đúng hay Sai?', GHEP: 'Ghép nối', DIEN: 'Điền vào chỗ trống', SAPXEP: 'Sắp xếp thứ tự' }[l] || l;
  var d = document.createElement('div');
  d.className = 'card de-pv';
  var h = '<div class="row"><span class="tag" style="background:var(--sky-soft);color:var(--sky)">' + esc(ten) + '</span><span class="muted small sp">dòng ' + c.dong + '</span></div>';
  if (l !== 'DIEN') h += '<div class="qde" style="margin-top:8px">' + deHtml(c.De) + '</div>';
  h += (c.Anh ? '<div class="md-anhxem">' + String(c.Anh).split(';').filter(String).map(function (u) { return '<span class="md-anh1"><img src="' + esc(u) + '" alt="" loading="lazy"></span>'; }).join('') + '</div>' : '') + '<div class="de-pv-bd"></div>';
  d.innerHTML = h;
  var bd = d.querySelector('.de-pv-bd'), lc = mdJson(c.LuaChon), dap = '';
  if (CAU_KIEU[l]) {
    var o = { maCau: 'xem', loai: l, de: c.De, anh: [], k: 'xemthu1234' };
    if (l === 'GHEP') { o.luaChon = { trai: lc.trai.slice(), phai: lc.phai.slice().reverse() }; }
    else if (l === 'SAPXEP') o.luaChon = lc.slice().reverse();
    else if (l === 'DIEN') o.luaChon = { tu: lc.tu.slice().reverse() };
    else o.luaChon = [];
    bd.innerHTML = '<div class="de-pv-kt"></div>';
    var kt = bd.firstChild;
    CAU_KIEU[l].ve(kt, o, '', function () { });
    if (l === 'DIEN') {
      dap = '<div class="de-pv-op ok">Đáp án: ' + CAU_KIEU.DIEN.hien({ de: c.De }, c.DapAn) + '</div>';
    } else if (l === 'DS1') dap = '<div class="de-pv-op ok">Đáp án: <b>' + (c.DapAn === 'Đ' ? 'Đúng' : c.DapAn === 'S' ? 'Sai' : '?') + '</b></div>';
    else if (l === 'GHEP') dap = '<div class="de-pv-op ok">Đáp án: ' + lc.trai.map(function (t, i) { return '<span class="de-hk">' + esc(t) + ' → ' + esc(lc.phai[i]) + '</span>'; }).join('') + '</div>';
    else if (l === 'SAPXEP') dap = '<div class="de-pv-op ok">Đáp án: ' + lc.map(function (t, i) { return '<span class="de-hk">' + (i + 1) + '. ' + esc(t) + '</span>'; }).join('') + '</div>';
    bd.insertAdjacentHTML('beforeend', dap);
  } else bd.innerHTML = mdTrang(c);
  if (c.LoiGiai) bd.insertAdjacentHTML('beforeend', '<div class="muted small" style="margin-top:6px">💡 ' + deHtml(c.LoiGiai) + '</div>');
  return d;
}

function mdDuDap(c) {
  var d = String(c.DapAn || '');
  if (c.Loai === 'TN') return /^[A-D]$/.test(d);
  if (c.Loai === 'DS') return /^[ĐS]{4}$/.test(d);
  if (c.Loai === 'DS1') return d === 'Đ' || d === 'S';
  if (c.Loai === 'TLN') return /^-?\d+([.,]\d+)?([|;]-?\d+([.,]\d+)?)*$/.test(d);
  return true;
}
/* Câu chưa có đáp án: dòng báo + nút cho người chấm bấm chọn */
function mdChonDapAn(c, doi) {
  var hop = document.createElement('div');
  hop.className = 'de-thieu';
  var nut = function (i, v, ten) { return '<button type="button" class="btn ghost de-nho" data-i="' + i + '" data-v="' + v + '">' + ten + '</button>'; };
  var dsai = function (i) { return nut(i, 'Đ', 'Đúng') + nut(i, 'S', 'Sai'); };
  var h = '<div class="de-thieu-bao"></div>';
  if (c.Loai === 'TN') h += ['A', 'B', 'C', 'D'].map(function (x) { return nut(0, x, x); }).join('');
  else if (c.Loai === 'DS1') h += dsai(0);
  else if (c.Loai === 'DS') h += [0, 1, 2, 3].map(function (i) { return '<div class="de-thieu-y"><b>' + 'abcd'.charAt(i) + ')</b>' + dsai(i) + '</div>'; }).join('');
  else h += '<input class="inp de-thieu-so" inputmode="decimal" placeholder="Gõ đáp số">';
  hop.innerHTML = h;
  var ve = function () {
    var du = mdDuDap(c);
    hop.classList.toggle('du', du);
    hop.querySelector('.de-thieu-bao').textContent = du ? '✅ Đã chọn đáp án' : '⚠️ Câu này chưa có đáp án – bấm chọn:';
    Array.prototype.forEach.call(hop.querySelectorAll('button'), function (b) {
      var v = c.Loai === 'DS' ? String(c.DapAn).charAt(Number(b.dataset.i)) : c.DapAn;
      b.classList.toggle('on', v === b.dataset.v);
    });
  };
  Array.prototype.forEach.call(hop.querySelectorAll('button'), function (b) {
    b.onclick = function () {
      if (c.Loai === 'DS') { var a = String(c.DapAn || '????').split(''); a[Number(b.dataset.i)] = b.dataset.v; c.DapAn = a.join(''); }
      else c.DapAn = b.dataset.v;
      ve(); doi();
    };
  });
  var so = hop.querySelector('input');
  if (so) so.oninput = function () { c.DapAn = so.value.replace(/\s/g, ''); ve(); doi(); };
  ve();
  return hop;
}

/* Câu ghi [HÌNH] mà chưa có ảnh: dòng báo + nút chèn ảnh cho người chấm */
function mdCanHinh(c) { return /\[HÌNH\]/i.test(String(c.De || '') + ' ' + String(c.LuaChon || '')) && !c.Anh; }
function mdChenHinh(c, the) {
  var hop = document.createElement('div');
  hop.className = 'de-thieu';
  hop.innerHTML = '<div class="de-thieu-bao">⚠️ Câu này chưa có hình</div><button type="button" class="btn ghost de-nho">📷 Chèn ảnh</button><input type="file" accept="image/*" hidden>';
  var nut = hop.querySelector('button'), tep = hop.querySelector('input');
  nut.onclick = function () { tep.click(); };
  tep.onchange = function () {
    var f = tep.files && tep.files[0];
    tep.value = '';
    if (!f) return;
    nut.disabled = true;
    mdTaiAnh(f).then(function (url) {
      c.Anh = url;
      c.De = String(c.De || '').replace(/\s*\[HÌNH\]/gi, '').trim() || 'Quan sát hình.';
      var xem = the.querySelector('.md-anhxem');
      if (!xem) { xem = document.createElement('div'); xem.className = 'md-anhxem'; the.querySelector('.de-pv-bd').insertAdjacentElement('beforebegin', xem); }
      xem.innerHTML = '<span class="md-anh1"><img src="' + esc(url) + '" alt=""></span>';
      var q = the.querySelector('.qde'); if (q) q.innerHTML = deHtml(c.De);
      hop.classList.add('du');
      hop.querySelector('.de-thieu-bao').textContent = '✅ Đã chèn ảnh';
      nut.textContent = '📷 Đổi ảnh';
      nut.disabled = false;
    }).catch(function (er) { nut.disabled = false; toast('⚠️ ' + mdLoi(er)); });
  };
  return hop;
}

/* Tìm bài trong mục lục theo TÊN (số bài trong file có thể lệch với web) */
function mdTenBai(b) { return String(b || '').toLowerCase().replace(/^\s*bài\s*\d+\s*[.:\-–]?\s*/, '').replace(/[\s.:]+$/, '').replace(/\s+/g, ' '); }
function mdTimBai(cay, ten, v) {
  var t = mdTenBai(ten), ra = [];
  if (!t) return null;
  ['6', '7', '8', '9'].forEach(function (l) {
    if (v.lop && l !== v.lop) return;
    Object.keys(cay[l] || {}).forEach(function (m) {
      if (v.mon && m !== v.mon) return;
      (cay[l][m] || []).forEach(function (c) { c.bai.forEach(function (b) { if (mdTenBai(b) === t) ra.push({ bai: b, chuong: c.chuong }); }); });
    });
  });
  return ra.length && ra.every(function (x) { return x.bai === ra[0].bai && x.chuong === ra[0].chuong; }) ? ra[0] : null;
}

var MD_KHO = ['', '1 · Dễ', '2 · Vừa', '3 · Khá', '4 · Khó', '5 · Rất khó'];
function mdChonKho(cls, dat, chon, nhanTrong) {
  return '<select class="inp de-kho1 ' + cls + '"' + dat + '>' + (nhanTrong != null ? '<option value="">' + esc(nhanTrong) + '</option>' : '') +
    [1, 2, 3, 4, 5].map(function (k) { return '<option value="' + k + '"' + (Number(chon) === k ? ' selected' : '') + '>' + MD_KHO[k] + '</option>'; }).join('') + '</select>';
}

function mdVeThem(el, KD) {
  var st = { cau: [], chuong: [], ds: [] };
  el.innerHTML = '<div class="de-kho">' +
    '<div class="card"><h3 style="margin:0 0 6px">➕ Thêm câu vào kho</h3>' +
    '<div class="kd-file"><label class="btn" for="kdTep">📄 Gửi file Word (.docx)</label><input type="file" id="kdTep" accept=".docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document" hidden>' +
    '<span class="muted small" id="kdTepTt">Hệ thống tự tách câu, phương án, đáp án (gạch chân / chữ đỏ / tô màu / bảng đáp án cuối đề) rồi điền vào ô dưới để thầy cô xem lại.</span></div>' +
    '<div class="muted small">Hoặc dán đề theo mẫu chữ. Chưa có mẫu? Bấm <b>Chép lệnh cho AI</b>, dán lệnh cùng đề gốc vào ChatGPT hoặc Claude, rồi dán kết quả vào ô dưới.</div>' +
    '<div class="de-nut"><button type="button" class="btn" id="deLenh">📋 Chép lệnh cho AI</button><button type="button" class="btn ghost" id="deMau">Dán đề mẫu</button></div>' +
    '<textarea id="deChu" class="inp de-ta" rows="10" placeholder="[TN] Đơn vị của lực là?&#10;A. kg&#10;*B. N&#10;C. J&#10;D. W" spellcheck="false"></textarea>' +
    '<div class="md-anh"><button type="button" class="btn ghost de-nho" data-anhcho="deChu">📷 Chèn ảnh vào câu</button><span class="muted small">Đặt con trỏ ở cuối câu cần ảnh rồi bấm, hoặc dán ảnh (Ctrl+V) thẳng vào ô. App thêm dòng "Ảnh: …" cho câu đó.</span></div>' +
    '<div class="kd-loc">' + mdChonCT('kdT') + '</div>' +
    '<div class="de-hang"><input id="deChuong" type="hidden"><datalist id="deDsCh"></datalist><datalist id="deDsChAll"></datalist><datalist id="deDsBaiAll"></datalist><div class="de-chtext" id="deChText">📚 Chương: chọn lớp, môn, chương (hoặc bài) ở trên</div>' +
    '<label class="de-lb">Độ khó<select id="deKho" class="inp"><option value="1" selected>1 · Dễ (luyện thói quen)</option><option value="2">2 · Vừa</option><option value="3">3 · Khá</option><option value="4">4 · Khó</option><option value="5">5 · Rất khó</option></select></label></div>' +
    '<div class="de-ghichu">✍️ Đề lẫn nhiều bài: bấm Đọc, rồi chọn bài / độ khó riêng ở từng câu bên dưới – chương tự điền theo bài.</div>' +
    '<label class="de-lb" style="margin-top:10px">Gom thành bộ đề (tuỳ chọn)<input id="kdTenBo" class="inp" placeholder="VD: Kiểm tra 15 phút – KLR & áp suất" maxlength="120"></label>' +
    '<button type="button" class="btn" id="deDoc" style="margin-top:12px">🔍 Đọc</button></div>' +
    '<div id="deKq"></div>' +
    '<div class="card"><div class="row"><b class="sp">Câu đã up gần đây</b><button type="button" class="btn ghost de-nho" id="deTai">↻</button></div><div id="deGan" class="muted small" style="margin-top:8px">Đang tải…</div></div></div>';
  mdVeThieu(el, KD);
  var ta = $('deChu');
  var dsChCo = [];
  function lapDsAll() {   /* gợi ý chương cho từng câu: đủ mục lục SGK, lớp/môn đang chọn lên trước, rồi chương đã có trong kho */
    var cay = (KD && KD.cay) || {}, v = mdGiaTriCT('kdT'), truoc = [], sau = [], co = {};
    var them = function (ds, ch, nhan) { if (!ch || co[ch]) return; co[ch] = 1; ds.push('<option value="' + esc(ch) + '">' + esc(nhan) + '</option>'); };
    ['6', '7', '8', '9'].forEach(function (l) {
      Object.keys(cay[l] || {}).forEach(function (m) {
        (cay[l][m] || []).forEach(function (c) { them(l === v.lop && (!v.mon || m === v.mon) ? truoc : sau, c.chuong, 'Lớp ' + l + ' · ' + m); });
      });
    });
    dsChCo.forEach(function (c) { them(sau, c.ten, c.soCau + ' câu trong kho'); });
    var dl = $('deDsChAll'); if (dl) dl.innerHTML = truoc.concat(sau).join('');
    var db = $('deDsBaiAll');   /* gợi ý bài: các bài của lớp/môn đang chọn */
    if (db) db.innerHTML = v.lop && v.mon ? ((cay[v.lop] || {})[v.mon] || []).map(function (c) {
      return c.bai.map(function (b) { return '<option value="' + esc(b) + '">' + esc(c.chuong) + '</option>'; }).join(''); }).join('') : '';
  }
  mdNoiCT('kdT', KD, function (v) {
    $('deChuong').value = v.chuong || '';
    $('deChText').textContent = v.chuong ? '📚 Chương: ' + v.chuong + (v.bai ? ' · ' + v.bai : '') : '📚 Chương: chọn lớp, môn, chương (hoặc bài) ở trên';
    if ($('deChuong').oninput) $('deChuong').oninput();
    lapDsAll();
  });
  /* chương của 1 bài: ưu tiên lớp/môn đang chọn, khớp đúng tên hoặc cùng số "Bài N" */
  function chuongCuaBai(b) {
    var cay = (KD && KD.cay) || {}, v = mdGiaTriCT('kdT'), so = (/^\s*bài\s*(\d+)/i.exec(b) || [])[1], ra = '';
    var thu = function (l, m) { ((cay[l] || {})[m] || []).forEach(function (c) { if (!ra && c.bai.some(function (x) { return x === b || (so && (/^\s*bài\s*(\d+)/i.exec(x) || [])[1] === so); })) ra = c.chuong; }); };
    if (v.lop && v.mon) thu(v.lop, v.mon);
    if (!ra && v.lop) Object.keys(cay[v.lop] || {}).forEach(function (m) { thu(v.lop, m); });
    if (!ra) ['6', '7', '8', '9'].forEach(function (l) { Object.keys(cay[l] || {}).forEach(function (m) { if (!ra && b && !so) thu(l, m); }); });
    return ra;
  }
  lapDsAll();
  $('kdTep').onchange = function () {
    var f = this.files && this.files[0];
    this.value = '';
    if (!f) return;
    if (!/\.docx$/i.test(f.name)) { toast('Chỉ nhận file Word .docx (file .doc cũ hãy mở bằng Word rồi Lưu thành .docx).'); return; }
    $('kdTepTt').textContent = '⏳ Đang đọc ' + f.name + '…';
    mdDocDocx(f).then(function (r) {
      ta.value = r.chu || '';
      var b = r.baoCao || {}, h = '✅ ' + f.name + ': ' + (b.tong || 0) + ' câu (TN ' + (b.TN || 0) + ', Đúng/Sai ' + ((b.DS || 0) + (b.DS1 || 0)) + ', Trả lời ngắn ' + (b.TLN || 0) + (b.DIEN ? ', Điền chỗ trống ' + b.DIEN : '') + ')';
      if (b.boQuaTuLuan) h += ' · bỏ ' + b.boQuaTuLuan + ' câu tự luận';
      $('kdTepTt').innerHTML = esc(h) + (b.thieuDapAn && b.thieuDapAn.length ? '<br>⚠️ Chưa thấy đáp án: ' + esc(b.thieuDapAn.join(', ')) + ' – bấm chọn ở từng câu bên dưới.' : '') +
        (b.anhTai ? '<br>🖼 Đã tải ' + b.anhTai + ' ảnh trong file lên và gắn vào đúng câu.' : '') +
        (b.anhLoi ? '<br>⚠️ ' + b.anhLoi + ' ảnh không lấy được (công thức MathType / hình vẽ bằng Shape) – câu đó vẫn ghi [HÌNH], chèn ảnh tay nếu cần.' : '') +
        (!b.anhTai && b.coHinh && b.coHinh.length ? '<br>🖼 Câu có hình (ghi [HÌNH], thêm dòng "Ảnh: link" nếu cần): ' + esc(b.coHinh.join(', ')) : '');
      if (!$('kdTenBo').value) $('kdTenBo').value = f.name.replace(/\.docx$/i, '').replace(/[_]+/g, ' ').slice(0, 120);
      if (r.chu) $('deDoc').click();
    }).catch(function (e) { $('kdTepTt').textContent = '⚠️ ' + mdLoi(e); });
  };
  $('deLenh').onclick = function () {
    mdChepChu(MD_LENH_AI, function (ok) { toast(ok ? '📋 Đã chép lệnh. Dán vào ChatGPT hoặc Claude kèm đề gốc.' : 'Không chép được. Hãy thử trình duyệt khác.'); });
  };
  $('deMau').onclick = function () { ta.value = MD_MAU_VD; };
  $('deDoc').onclick = function () {
    var chu = ta.value;
    if (!chu.replace(/\s/g, '')) { toast('Hãy dán đề vào ô trước.'); return; }
    $('deKq').innerHTML = '<div class="spin">Đang đọc…</div>';
    call('gvDeDoc', [mdToken(), chu, true]).then(function (r) {
      st.cau = r.cau || [];
      var h = '';
      if (r.loi && r.loi.length) {
        h += '<div class="card de-loi"><b>⚠️ ' + r.loi.length + ' chỗ cần sửa</b><ul>' + r.loi.map(function (l) { return '<li><b>Dòng ' + l.dong + ':</b> ' + esc(l.lyDo) + '</li>'; }).join('') + '</ul>' +
          '<div class="muted small">Câu có lỗi sẽ không được lưu. Sửa trong ô rồi bấm Đọc lại.</div></div>';
      }
      h += '<div class="card"><div class="row"><b class="sp">' + (st.cau.length ? '✅ ' + st.cau.length + ' câu hợp lệ. Xem thử như học sinh sẽ thấy:' : 'Chưa có câu hợp lệ.') + '</b></div></div><div id="deXem"></div>';
      if (st.cau.length) h += '<button type="button" class="btn" id="deLuu">💾 Lưu ' + st.cau.length + ' câu vào kho</button>';
      $('deKq').innerHTML = h;
      if (st.cau.length) $('deXem').insertAdjacentHTML('beforebegin', '<div class="card de-theoch"><b>📚 Đổi độ khó theo chương</b>' +
        '<div class="muted small">Thầy cô nhập tay từng câu nếu là đề lẫn. Câu để "theo ô chung" sẽ dùng chương / độ khó ở ô phía trên. Chọn độ khó ở đây là đổi cho mọi câu cùng chương.</div><div id="deTheoCh"></div></div>');
      st.cau.forEach(function (c) {
        if (!c.baiRieng || c.chuongRieng) return;
        var khop = mdTimBai((KD && KD.cay) || {}, c.baiRieng, mdGiaTriCT('kdT'));
        if (khop) { c.baiRieng = khop.bai; c.chuongRieng = khop.chuong; }
      });
      var trung = r.trung || [], soTrung = 0;
      st.cau.forEach(function (c, i) {
        var the = mdXemThu(c), tr = trung[i];
        if (tr) {
          var nhanT = { trung: '⚠️ Trùng với câu đã có', gan: '⚠️ Gần giống câu đã có', dang: 'ℹ️ Cùng dạng (khác số liệu) với câu đã có' }[tr.loai];
          var coHinh = c.Anh || mdCanHinh(c);
          if (tr.loai === 'trung' && !coHinh) { c.boQua = true; soTrung++; }
          if (tr.loai === 'trung' && coHinh) nhanT = '⚠️ Chữ giống câu đã có, xem lại hình';
          the.insertAdjacentHTML('afterbegin', '<div class="de-trung de-trung-' + tr.loai + '"><div><b>' + nhanT + ' ' + esc(tr.ma) + '</b> <span class="muted small">(' + tr.giong + '% giống)</span></div>' +
            '<div class="muted small de-trung-de">' + esc(tr.de) + '</div>' +
            '<label class="de-trung-bo"><input type="checkbox" data-boqua="' + i + '"' + (c.boQua ? ' checked' : '') + '> Không lưu câu này</label></div>');
        }
        the.insertAdjacentHTML('afterbegin', '<div class="de-rieng"><b>Câu ' + (i + 1) + '</b>' +
          '<input class="inp de-bai1" data-i="' + i + '" list="deDsBaiAll" placeholder="Bài: theo ô chung (bấm để chọn bài)" maxlength="150" value="' + esc(c.baiRieng || '') + '">' +
          mdChonKho('', ' data-i="' + i + '"', 0, 'Độ khó: theo ô chung') +
          '<div class="de-chtext de-ch1t" data-i="' + i + '">' + (c.chuongRieng ? '📚 ' + esc(c.chuongRieng) : '📚 Chương theo ô chung') + '</div></div>');
        if (c.thieu) {
          var chonDA = mdChonDapAn(c, function () {
            var bd = the.querySelector('.de-pv-bd');
            if (c.Loai === 'DS1') { var b1 = bd.querySelector('.de-pv-op.ok b'); if (b1) b1.textContent = c.DapAn === 'Đ' ? 'Đúng' : 'Sai'; }
            else bd.innerHTML = mdTrang(c);
          });
          the.appendChild(chonDA);
        }
        var thieuHinh = mdCanHinh(c);
        if (thieuHinh) the.appendChild(mdChenHinh(c, the));
        if ((c.thieu || thieuHinh) && !tr) the.insertAdjacentHTML('beforeend', '<label class="de-trung-bo"><input type="checkbox" data-boqua="' + i + '"> Không lưu câu này</label>');
        $('deXem').appendChild(the);
      });
      var veTheoCh = function () {
        var chung = $('deChuong').value.replace(/\s+/g, ' ').trim() || '(chương ở ô chung)', nhom = {}, thuTu = [];
        st.cau.forEach(function (c, i) {
          var ch = (c.chuongRieng || '').trim() || chung;
          if (!nhom[ch]) { nhom[ch] = []; thuTu.push(ch); }
          nhom[ch].push(i);
        });
        $('deTheoCh').innerHTML = thuTu.map(function (ch, k) {
          var ds = nhom[ch], dk = ds.map(function (i) { return st.cau[i].doKhoRieng || ''; }), giong = dk.every(function (x) { return x === dk[0]; });
          return '<div class="de-chhang"><div class="sp"><b>' + esc(ch) + '</b> <span class="muted small">· ' + ds.length + ' câu (câu ' + ds.map(function (i) { return i + 1; }).join(', ') + ')</span></div>' +
            mdChonKho('', ' data-ch="' + k + '"', giong ? dk[0] : 0, giong ? 'Theo ô chung' : 'Đang khác nhau') + '</div>';
        }).join('');
        Array.prototype.forEach.call($('deTheoCh').querySelectorAll('select[data-ch]'), function (sel) {
          sel.onchange = function () {
            var v = sel.value ? Number(sel.value) : 0;
            nhom[thuTu[Number(sel.dataset.ch)]].forEach(function (i) {
              st.cau[i].doKhoRieng = v || '';
              var o = $('deXem').querySelector('select[data-i="' + i + '"]'); if (o) o.value = v ? String(v) : '';
            });
            veTheoCh();
          };
        });
      };
      Array.prototype.forEach.call($('deXem').querySelectorAll('.de-bai1'), function (x) {
        x.onchange = function () {
          var c = st.cau[Number(x.dataset.i)], b = x.value.replace(/\s+/g, ' ').trim(), ch = b ? chuongCuaBai(b) : '';
          c.baiRieng = b; c.chuongRieng = ch || (b ? c.chuongRieng : '');
          var t = $('deXem').querySelector('.de-ch1t[data-i="' + x.dataset.i + '"]');
          if (t) t.textContent = c.chuongRieng ? '📚 ' + c.chuongRieng : (b ? '⚠️ Không tìm thấy chương của bài này – dùng chương ở ô chung' : '📚 Chương theo ô chung');
          veTheoCh();
        };
      });
      Array.prototype.forEach.call($('deXem').querySelectorAll('select[data-i]'), function (x) {
        x.onchange = function () { st.cau[Number(x.dataset.i)].doKhoRieng = x.value ? Number(x.value) : ''; veTheoCh(); };
      });
      if (st.cau.length) { veTheoCh(); $('deChuong').oninput = veTheoCh; }
      var demLuu = function () { var n = st.cau.filter(function (c) { return !c.boQua; }).length; if ($('deLuu')) $('deLuu').textContent = '💾 Lưu ' + n + ' câu vào kho'; };
      Array.prototype.forEach.call($('deXem').querySelectorAll('input[data-boqua]'), function (x) {
        x.onchange = function () { st.cau[Number(x.dataset.boqua)].boQua = x.checked; demLuu(); };
      });
      demLuu();
      if (soTrung) toast('⚠️ ' + soTrung + ' câu trùng với câu đã có trong kho: đã tự bỏ chọn lưu. Bỏ tích "Không lưu" nếu vẫn muốn lưu.');
      if ($('deLuu')) $('deLuu').onclick = function () {
        var ch = $('deChuong').value.replace(/\s+/g, ' ').trim();
        var duRieng = st.cau.every(function (c) { return c.chuongRieng; });
        if (!ch && duRieng) ch = st.cau[0].chuongRieng;
        if (!ch) { var bao = 'Chưa lưu: hãy chọn lớp, môn, chương ở trên (hoặc chọn bài cho từng câu).';
          toast('⚠️ ' + bao);
          var bl = $('deLuuBao');
          if (!bl) { $('deLuu').insertAdjacentHTML('afterend', '<div id="deLuuBao" class="card de-loi"></div>'); bl = $('deLuuBao'); }
          bl.textContent = '⚠️ ' + bao;
          return; }
        var luu = st.cau.filter(function (c) { return !c.boQua; });
        if (!luu.length) { toast('Mọi câu đều đang chọn "Không lưu".'); return; }
        var thieu = st.cau.map(function (c, i) { return !c.boQua && !mdDuDap(c) ? i + 1 : 0; }).filter(Boolean);
        if (thieu.length) {
          toast('⚠️ Còn câu chưa có đáp án: ' + thieu.join(', '));
          var o = $('deXem').children[thieu[0] - 1]; if (o) o.scrollIntoView({ block: 'center' });
          return;
        }
        var hinh = st.cau.map(function (c, i) { return !c.boQua && mdCanHinh(c) ? i + 1 : 0; }).filter(Boolean);
        if (hinh.length) {
          toast('⚠️ Còn câu chưa có hình: ' + hinh.join(', '));
          var oh = $('deXem').children[hinh[0] - 1]; if (oh) oh.scrollIntoView({ block: 'center' });
          return;
        }
        var b = $('deLuu'); b.disabled = true; b.textContent = 'Đang lưu…';
        var v = mdGiaTriCT('kdT');
        call('gvDeLuu', [mdToken(), luu, ch, Number($('deKho').value), { lop: v.lop, mon: v.mon, bai: v.bai, boDe: $('kdTenBo').value.trim() }]).then(function (k) {
          toast('✅ Đã lưu ' + k.them + ' câu vào kho' + (k.bo ? ' (bỏ ' + k.bo + ' câu lỗi)' : '') + (k.boDe ? ' · bộ đề ' + k.boDe : ''));
          ta.value = ''; $('deKq').innerHTML = ''; st.cau = []; $('kdTenBo').value = '';
          tai();
        }).catch(function (e) { b.disabled = false; b.textContent = '💾 Lưu vào kho'; toast('⚠️ ' + mdLoi(e)); });
      };
    }).catch(function (e) { $('deKq').innerHTML = '<div class="card de-loi">⚠️ ' + esc(mdLoi(e)) + '</div>'; });
  };
  function tai() {
    call('gvDeGanDay', [mdToken()]).then(function (r) {
      st.ds = r.ds || [];
      var dl = $('deDsCh');
      dsChCo = r.chuong || []; lapDsAll();
      if (dl) dl.innerHTML = (r.chuong || []).map(function (c) { return '<option value="' + esc(c.ten) + '">' + c.soCau + ' câu</option>'; }).join('');
      var g = $('deGan');
      if (!g) return;
      g.innerHTML = st.ds.length ? st.ds.map(function (c) {
        return '<div class="de-gd' + (c.bat ? '' : ' tat') + '"><span class="tag">' + esc(c.loai) + '</span><div class="sp"><div class="de-gdt">' + esc(c.de) + '</div><div class="muted small">' + esc(c.chuong) + ' · khó ' + c.doKho + ' · ' + esc(c.maCau) + '</div></div>' +
          '<button type="button" class="btn ghost de-nho" data-suacau="' + esc(c.maCau) + '">✏️ Sửa</button><button type="button" class="btn ghost de-nho" data-ma="' + esc(c.maCau) + '" data-bat="' + (c.bat ? '0' : '1') + '">' + (c.bat ? 'Tắt' : 'Bật lại') + '</button></div>';
      }).join('') : 'Chưa có câu nào.';
      Array.prototype.forEach.call(g.querySelectorAll('[data-ma]'), function (b) {
        b.onclick = function () {
          b.disabled = true;
          call('gvDeTat', [mdToken(), b.dataset.ma, b.dataset.bat === '1']).then(function () { tai(); }).catch(function (e) { b.disabled = false; toast('⚠️ ' + mdLoi(e)); });
        };
      });
    }).catch(function (e) { var g = $('deGan'); if (g) g.textContent = '⚠️ ' + mdLoi(e); });
  }
  $('deTai').onclick = tai;
  mdSauSua = tai;
  tai();
}


/* ===== v0.9 Kho đề KHTN 6–9: chương trình, tìm câu, bộ đề, file Word ===== */
var KD_LOAI = { TN: 'Trắc nghiệm', DS: 'Đúng/Sai 4 ý', DS1: 'Đúng/Sai 1 ý', TLN: 'Trả lời ngắn', GHEP: 'Ghép nối', DIEN: 'Điền chỗ trống', SAPXEP: 'Sắp xếp' };

/** 4 ô chọn Lớp → Môn → Chương → Bài (id tiền tố p). */
function mdChonCT(p, tatCa) {
  var o = function (id, ten) { return '<label class="de-lb">' + ten + '<select id="' + p + id + '" class="inp"></select></label>'; };
  return o('Lop', 'Lớp') + o('Mon', 'Môn') + o('Chuong', 'Chương') + o('Bai', 'Bài');
}
function mdGiaTriCT(p) {
  var g = function (id) { var e = $(p + id); return e ? e.value : ''; };
  return { lop: g('Lop'), mon: g('Mon'), chuong: g('Chuong'), bai: g('Bai') };
}
function mdNoiCT(p, KD, doi) {
  var cay = (KD && KD.cay) || {}, dem = (KD && KD.dem) || {};
  function dat(id, ds, rong) {
    var e = $(p + id), cu = e.value;
    e.innerHTML = '<option value="">' + rong + '</option>' + ds.map(function (x) {
      var v = typeof x === 'string' ? x : x.v, t = typeof x === 'string' ? x : x.t;
      return '<option value="' + esc(v) + '">' + esc(t) + '</option>';
    }).join('');
    if (ds.some(function (x) { return (typeof x === 'string' ? x : x.v) === cu; })) e.value = cu;
  }
  function soCau(k) { return dem[k] ? ' (' + dem[k] + ')' : ''; }
  function ve(tu) {
    var v = mdGiaTriCT(p);
    if (tu <= 0) dat('Mon', v.lop ? ['Vật lý', 'Hoá học', 'Sinh học'] : [], v.lop ? '— Môn —' : '— chọn lớp trước —');
    v = mdGiaTriCT(p);
    var chs = v.lop && v.mon ? (cay[v.lop] || {})[v.mon] || [] : [];
    if (tu <= 1) dat('Chuong', chs.map(function (c) { return { v: c.chuong, t: c.chuong + soCau([v.lop, v.mon, c.chuong].join('|')) }; }), chs.length ? '— Chương —' : '—');
    v = mdGiaTriCT(p);
    var ch = chs.filter(function (c) { return c.chuong === v.chuong; })[0];
    if (tu <= 2) dat('Bai', ch ? ch.bai.map(function (b) { return { v: b, t: b + soCau([v.lop, v.mon, v.chuong, b].join('|')) }; }) : [], ch ? '— Bài (tuỳ chọn) —' : '—');
    if (doi) doi(mdGiaTriCT(p));
  }
  dat('Lop', ['6', '7', '8', '9'].map(function (l) { return { v: l, t: 'Lớp ' + l }; }), '— Lớp —');
  $(p + 'Lop').onchange = function () { ve(0); };
  $(p + 'Mon').onchange = function () { ve(1); };
  $(p + 'Chuong').onchange = function () { ve(2); };
  $(p + 'Bai').onchange = function () { ve(3); };
  ve(0);
}

/* Đọc .docx ngay trên trình duyệt: chỉ lấy word/document.xml + numbering.xml (không gửi ảnh lên). */
function mdUnzipXml(buf, can) {
  var dv = new DataView(buf), u8 = new Uint8Array(buf), e = -1;
  for (var i = u8.length - 22; i >= Math.max(0, u8.length - 70000); i--) if (dv.getUint32(i, true) === 0x06054b50) { e = i; break; }
  if (e < 0) return Promise.reject(new Error('Không mở được file.'));
  var n = dv.getUint16(e + 10, true), off = dv.getUint32(e + 16, true), viec = [], ra = {};
  for (var k = 0; k < n; k++) {
    if (dv.getUint32(off, true) !== 0x02014b50) break;
    var cm = dv.getUint16(off + 10, true), csz = dv.getUint32(off + 20, true), nl = dv.getUint16(off + 28, true), xl = dv.getUint16(off + 30, true), kl = dv.getUint16(off + 32, true), lo = dv.getUint32(off + 42, true);
    var ten = new TextDecoder().decode(u8.subarray(off + 46, off + 46 + nl));
    off += 46 + nl + xl + kl;
    if (can.indexOf(ten) < 0) continue;
    var st = lo + 30 + dv.getUint16(lo + 26, true) + dv.getUint16(lo + 28, true), dl = u8.subarray(st, st + csz);
    viec.push((function (ten, cm, dl) {
      var chu = /\.(xml|rels)$/i.test(ten);
      if (cm === 0) { ra[ten] = chu ? new TextDecoder().decode(dl) : dl.slice(); return Promise.resolve(); }
      if (cm !== 8 || typeof DecompressionStream === 'undefined') return Promise.reject(new Error('nokhoa'));
      var ds = new Blob([dl]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
      return chu ? new Response(ds).text().then(function (t) { ra[ten] = t; }) : new Response(ds).arrayBuffer().then(function (t) { ra[ten] = new Uint8Array(t); });
    })(ten, cm, dl));
  }
  return Promise.all(viec).then(function () { return ra; });
}
function mdDocDocx(f) {
  if (f.size > 25 * 1024 * 1024) return Promise.reject(new Error('File quá lớn (tối đa 25 MB).'));
  return f.arrayBuffer().then(function (buf) {
    return mdUnzipXml(buf, ['word/document.xml', 'word/numbering.xml', 'word/_rels/document.xml.rels']).then(function (x) {
      if (!x['word/document.xml']) throw new Error('File không phải Word .docx.');
      return call('gvDeDocxXml', [mdToken(), x['word/document.xml'], x['word/numbering.xml'] || '', f.name, true]).then(function (r) { return mdAnhDocx_(buf, x['word/_rels/document.xml.rels'] || '', r); });
    }, function (e) {
      if (e && e.message !== 'nokhoa') throw e;
      /* trình duyệt cũ: gửi cả file (≤ 10 MB) để máy chủ giải nén */
      if (f.size > 10 * 1024 * 1024) throw new Error('Trình duyệt này cũ, chỉ gửi được file ≤ 10 MB. Hãy dùng Chrome mới.');
      var b = new Uint8Array(buf), s = '';
      for (var i = 0; i < b.length; i += 32768) s += String.fromCharCode.apply(null, b.subarray(i, i + 32768));
      return call('gvDeDocx', [mdToken(), btoa(s), f.name]);
    });
  });
}

/* Ảnh nhúng trong Word: máy chủ để "Ảnh: @docx:rIdX" ở từng câu → lấy ảnh trong file, thu nhỏ, tải lên kho ảnh, thay bằng link. */
function mdAnhDocx_(buf, rels, r) {
  var chu = String(r.chu || ''), ids = [];
  chu.replace(/@docx:([A-Za-z0-9_]+)/g, function (m, id) { if (ids.indexOf(id) < 0) ids.push(id); return m; });
  if (!ids.length) return r;
  var dich = {};
  String(rels).replace(/<Relationship\b[^>]*>/g, function (t) {
    var i = /\bId="([^"]+)"/.exec(t), g = /\bTarget="([^"]+)"/.exec(t);
    if (i && g) dich[i[1]] = 'word/' + g[1].replace(/^[.]?[/]/, '').replace(/^word[/]/, '');
    return t;
  });
  var loai = { png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', gif: 'image/gif', bmp: 'image/bmp', webp: 'image/webp' };
  var can = ids.map(function (id) { return dich[id]; }).filter(function (p) { return p && loai[(p.split('.').pop() || '').toLowerCase()]; });
  var bc = r.baoCao = r.baoCao || {}, link = {}, xong = 0, loi = 0;
  var tt = document.getElementById('kdTepTt');
  return mdUnzipXml(buf, can).catch(function () { return {}; }).then(function (anh) {
    var hang = ids.slice();
    function mot() {
      var id = hang.shift();
      if (!id) return Promise.resolve();
      var p = dich[id], b = p && anh[p], ext = p ? (p.split('.').pop() || '').toLowerCase() : '';
      if (!b || !loai[ext]) { loi++; return mot(); }
      if (tt) tt.textContent = '⏳ Đang tải ảnh trong file lên… ' + (xong + loi + 1) + '/' + ids.length;
      var tep = new File([b], p.split('/').pop(), { type: loai[ext] });
      return mdThuNho(tep).then(function (a) { return call('gvTaiAnhDe', [mdToken(), a.b64, a.loai]); })
        .then(function (k) { link[id] = k.url; xong++; }, function () { loi++; }).then(mot);
    }
    return Promise.all([mot(), mot(), mot()]);
  }).then(function () {
    r.chu = chu.replace(/@docx:([A-Za-z0-9_]+)/g, function (m, id) { return link[id] || ''; }).replace(/^Ảnh:\s*$/gm, '').replace(/\n{3,}/g, '\n\n');
    bc.anhTai = xong; bc.anhLoi = loi;
    return r;
  });
}

/** Chữ mẫu của 1 câu (để chép / in bộ đề). */
function mdCauSangChu(c, i, coDap) {
  var h = (i + 1) + '. ' + c.de;
  if (c.loai === 'TN') h += '\n' + c.luaChon.map(function (o, k) { return '   ' + 'ABCD'[k] + '. ' + o; }).join('\n');
  else if (c.loai === 'DS') h += '\n' + c.luaChon.map(function (o, k) { return '   ' + 'abcd'[k] + ') ' + o; }).join('\n');
  if (coDap) h += '\n   → Đáp án: ' + (c.loai === 'DS1' ? (c.dapAn === 'Đ' ? 'Đúng' : 'Sai') : c.dapAn) + (c.loiGiai ? '\n   Lời giải: ' + c.loiGiai : '');
  return h;
}
function mdTheCau(c, chon) {
  var lc = c.loai === 'TN' || c.loai === 'DS' ? c.luaChon.map(function (o, k) {
    var nh = c.loai === 'TN' ? 'ABCD'[k] : 'abcd'[k], dung = c.loai === 'TN' ? c.dapAn === nh : c.dapAn.charAt(k) === 'Đ';
    return '<div class="kd-op' + (dung ? ' ok' : '') + '"><b>' + nh + '</b> ' + deHtml(o) + (c.loai === 'DS' ? ' <span class="chip">' + (dung ? 'Đ' : 'S') + '</span>' : (dung ? ' ✓' : '')) + '</div>';
  }).join('') : (c.loai === 'TLN' || c.loai === 'DS1' ? '<div class="kd-op ok">Đáp án: <b>' + esc(c.loai === 'DS1' ? (c.dapAn === 'Đ' ? 'Đúng' : 'Sai') : c.dapAn) + '</b></div>' : '');
  return '<label class="kd-cau' + (chon ? ' on' : '') + (c.bat ? '' : ' tat') + '"><input type="checkbox" data-ma="' + esc(c.maCau) + '"' + (chon ? ' checked' : '') + '>' +
    '<div class="sp"><div class="kd-meta"><span class="tag">' + esc(KD_LOAI[c.loai] || c.loai) + '</span> <b>' + esc(c.maCau) + '</b> · ' +
    esc([c.lop ? 'Lớp ' + c.lop : '', c.mon, c.bai || c.chuong, c.doKho ? 'Độ khó ' + c.doKho : ''].filter(String).join(' · ')) +
    (c.lam ? ' <span class="kd-tile" title="Tỉ lệ làm đúng ở lần đầu mỗi em gặp câu">📊 ' + c.tiLe + '% đúng · ' + c.lam + ' em</span>' : '') +
    '<span class="kd-cnut"><button type="button" class="kd-suanut" data-suacau="' + esc(c.maCau) + '">✏️ Sửa</button>' + mdNutBo(c) + mdNutPL(c) + '</span></div>' +
    '<div class="qde">' + deHtml(c.de) + '</div>' +
    (c.anh ? '<div class="md-anhxem">' + String(c.anh).split(';').filter(String).map(function (u) { return '<span class="md-anh1"><img src="' + esc(u) + '" alt="" loading="lazy"></span>'; }).join('') + '</div>' : '') + lc +
    (c.loiGiai ? '<div class="muted small">💡 ' + deHtml(c.loiGiai) + '</div>' : '') + '</div></label>';
}

function mdVeTim(el, KD) {
  var st = { chon: [], theoMa: {}, trang: 0 };
  el.innerHTML = '<div class="card"><h3 style="margin:0 0 6px">🔎 Tìm & chọn câu</h3>' +
    '<div class="kd-loc">' + mdChonCT('kdS') + '<label class="de-lb">Kiểu câu<select id="kdSLoai" class="inp"><option value="">— Tất cả —</option>' +
    Object.keys(KD_LOAI).map(function (k) { return '<option value="' + k + '">' + KD_LOAI[k] + '</option>'; }).join('') + '</select></label></div>' +
    '<div class="kd-tim"><input id="kdSTu" class="inp" placeholder="Từ khoá (gõ có dấu hay không dấu đều được), VD: ap suat chat long" maxlength="100"><button type="button" class="btn" id="kdSNut">Tìm</button><button type="button" class="btn ghost kd-nnnut" id="kdNN">🎲 Tạo đề ngẫu nhiên</button></div></div>' +
    '<div id="kdSKq"></div>' +
    '<div class="kd-khay" id="kdKhay" hidden><b id="kdKhaySo"></b><input id="kdKhayTen" class="inp" placeholder="Tên bộ đề" maxlength="120"><button type="button" class="btn" id="kdKhayLuu">💾 Tạo bộ đề</button><button type="button" class="btn ghost de-nho" id="kdKhayBo">Bỏ chọn</button></div>';
  mdNoiCT('kdS', KD, function () { st.trang = 0; tim(); });
  $('kdSLoai').onchange = function () { st.trang = 0; tim(); };
  $('kdSNut').onclick = function () { st.trang = 0; tim(); };
  $('kdNN').onclick = function () { mdNgauNhien(mdGiaTriCT('kdS'), $('kdSLoai').value, KD); };
  $('kdSTu').onkeydown = function (e) { if (e.key === 'Enter') { st.trang = 0; tim(); } };
  function khay() {
    $('kdKhay').hidden = !st.chon.length;
    $('kdKhaySo').textContent = 'Đã chọn ' + st.chon.length + ' câu';
  }
  function tim() {
    var v = mdGiaTriCT('kdS'), loc = { lop: v.lop, mon: v.mon, chuong: v.chuong, bai: v.bai, loai: $('kdSLoai').value, tuKhoa: $('kdSTu').value, trang: st.trang };
    $('kdSKq').innerHTML = '<div class="spin">Đang tìm…</div>';
    call('gvKhoTim', [mdToken(), loc]).then(function (r) {
      (r.ds || []).forEach(function (c) { st.theoMa[c.maCau] = c; });
      var soTr = Math.ceil(r.tong / 50), h = '<div class="card"><div class="row"><b class="sp">' + r.tong + ' câu</b>' +
        (r.ds.length ? '<button type="button" class="btn ghost de-nho" id="kdChonHet">Chọn cả trang</button>' : '') + '</div></div>';
      h += (r.ds || []).map(function (c) { return mdTheCau(c, st.chon.indexOf(c.maCau) >= 0); }).join('');
      if (soTr > 1) h += '<div class="row kd-trang"><button type="button" class="btn ghost de-nho" id="kdTrTruoc"' + (st.trang ? '' : ' disabled') + '>‹ Trước</button><span class="sp muted small" style="text-align:center">Trang ' + (st.trang + 1) + '/' + soTr + '</span><button type="button" class="btn ghost de-nho" id="kdTrSau"' + (st.trang + 1 < soTr ? '' : ' disabled') + '>Sau ›</button></div>';
      if (!r.tong) h += '<div class="card muted">Không có câu phù hợp. Thử bỏ bớt bộ lọc hoặc từ khoá.</div>';
      $('kdSKq').innerHTML = h;
      Array.prototype.forEach.call($('kdSKq').querySelectorAll('input[data-ma]'), function (b) {
        b.onchange = function () {
          var m = b.dataset.ma, i = st.chon.indexOf(m);
          if (b.checked && i < 0) st.chon.push(m); else if (!b.checked && i >= 0) st.chon.splice(i, 1);
          b.parentNode.classList.toggle('on', b.checked);
          khay();
        };
      });
      if ($('kdChonHet')) $('kdChonHet').onclick = function () {
        Array.prototype.forEach.call($('kdSKq').querySelectorAll('input[data-ma]'), function (b) { if (!b.checked) { b.checked = true; b.onchange(); } });
      };
      if ($('kdTrTruoc')) $('kdTrTruoc').onclick = function () { st.trang--; tim(); };
      if ($('kdTrSau')) $('kdTrSau').onclick = function () { st.trang++; tim(); };
    }).catch(function (e) { $('kdSKq').innerHTML = '<div class="card de-loi">⚠️ ' + esc(mdLoi(e)) + '</div>'; });
  }
  $('kdKhayBo').onclick = function () { st.chon = []; khay(); tim(); };
  $('kdKhayLuu').onclick = function () {
    var ten = $('kdKhayTen').value.trim(), v = mdGiaTriCT('kdS');
    if (!ten) { toast('Hãy đặt tên bộ đề.'); $('kdKhayTen').focus(); return; }
    var b = this; b.disabled = true;
    call('gvBoDeLuu', [mdToken(), ten, v.lop, v.mon, st.chon]).then(function (r) {
      toast('✅ Đã tạo bộ đề ' + r.ma + ' (' + r.so + ' câu). Xem ở mục Bộ đề.');
      st.chon = []; $('kdKhayTen').value = ''; b.disabled = false; khay(); tim();
    }).catch(function (e) { b.disabled = false; toast('⚠️ ' + mdLoi(e)); });
  };
  khay();
  mdSauSua = tim;
  tim();
}

function mdVeBoDe(el) {
  el.innerHTML = '<div class="card"><div class="row"><h3 class="sp" style="margin:0">📤 Đề đã giao</h3></div><div id="kdGDs" class="muted small" style="margin-top:8px">Đang tải…</div></div><div id="kdGKq2"></div>' +
    '<div id="kdBXem"></div><div class="card"><div class="row"><h3 class="sp" style="margin:0">📑 Bộ đề</h3><button type="button" class="btn ghost de-nho" id="kdBTai">↻</button></div><div id="kdBDs" class="muted small" style="margin-top:8px">Đang tải…</div></div>';
  var lopGv = [];
  function taiGiao() {
    call('gvGiaoDeDs', [mdToken()]).then(function (r) {
      lopGv = r.lop || [];
      $('kdGDs').innerHTML = r.ds.length ? r.ds.map(function (g) {
        var pt = g.soEm ? Math.round(g.daLam / g.soEm * 100) : 0;
        return '<div class="de-gd"><span class="tag">' + esc(g.ma) + '</span><div class="sp"><div class="de-gdt"><b>' + esc(g.ten) + '</b></div><div class="muted small">' +
          esc([g.giaoVien, g.lop.join(', '), g.han ? (g.hetHan ? 'đã hết hạn ' : 'hạn ') + mdNgayVN(g.han) : 'không hạn', g.soLan ? g.soLan + ' lần làm' : 'làm không giới hạn', g.phut ? '⏱ ' + g.phut + ' phút' : '', g.roiToiDa ? '🚪 tự nộp khi rời quá ' + g.roiToiDa + ' lần' : '', g.tai ? '⬇ cho tải đề' : ''].filter(String).join(' · ')) + '</div>' +
          '<div class="de-gdtd"><i style="width:' + pt + '%"></i></div><div class="small"><b>' + g.daLam + '/' + g.soEm + '</b> em đã làm' + (g.tb != null ? ' · điểm TB <b>' + g.tb + '</b>/10' : '') + '</div></div>' +
          '<button type="button" class="btn ghost de-nho" data-gkq="' + esc(g.ma) + '">Kết quả</button></div>';
      }).join('') : 'Chưa giao đề nào. Mở 1 bộ đề bên dưới rồi bấm "📤 Giao cho lớp".';
      Array.prototype.forEach.call($('kdGDs').querySelectorAll('[data-gkq]'), function (b) { b.onclick = function () { ketQua(b.dataset.gkq); }; });
    }).catch(function (e) { $('kdGDs').textContent = '⚠️ ' + mdLoi(e); });
  }
  function ketQua(ma) {
    $('kdGKq2').innerHTML = '<div class="spin">Đang tải…</div>';
    call('gvGiaoDeKq', [mdToken(), ma]).then(function (k) {
      var lam = k.em.filter(function (e) { return e.soLanLam; }).length;
      $('kdGKq2').innerHTML = '<div class="card"><div class="row"><b class="sp">' + esc(k.ma + ' · ' + k.ten) + '</b><button type="button" class="btn ghost de-nho" id="kdGDong">✕</button></div>' +
        '<div class="muted small">' + lam + '/' + k.em.length + ' em đã làm · ' + (k.layDiem === 'dau' ? 'điểm lần làm đầu tiên' : k.layDiem === 'tb' ? 'điểm trung bình các lần' : 'điểm cao nhất') + ' của mỗi em, thang 10' + (KD_LOAIBAI[k.loai] ? ' · ' + KD_LOAIBAI[k.loai] : '') + '</div>' +
        '<table class="de-gkq"><tr><th>Học sinh</th><th>Lớp</th><th>Điểm</th><th>Đã làm</th><th>Đúng</th><th>Sai</th><th>Lần</th><th>Rời bài</th><th>Lần cuối</th></tr>' + k.em.map(function (e, i) {
          var bl = e.bai;
          var roi = e.roiLan ? '<span class="de-roi' + (e.tuNop ? ' nop' : '') + '" title="Tổng ' + e.roiGiay + ' giây ở ngoài bài' + (e.tuNop ? ', bị tự nộp' : '') + '">' + e.roiLan + ' lần · ' + e.roiGiay + 's' + (e.tuNop ? ' · tự nộp' : '') + '</span>' : '';
          return '<tr' + (e.soLanLam ? '' : ' class="chua"') + '><td>' + (bl ? '<button type="button" class="de-xem" data-em="' + i + '">▸ ' + esc(e.ten) + '</button>' : esc(e.ten)) + '</td><td>' + esc(e.lop) + '</td><td><b>' + (e.diemCao == null ? '—' : e.diemCao) + '</b></td><td>' + (bl ? bl.daTraLoi + '/' + bl.soCau : '') + '</td><td>' + (bl ? bl.dung : '') + '</td><td>' + (bl ? bl.sai : '') + '</td><td>' + (e.soLanLam || '') + '</td><td>' + roi + '</td><td class="muted">' + esc(e.lanCuoi ? e.lanCuoi.slice(8, 10) + '/' + e.lanCuoi.slice(5, 7) + ' ' + e.lanCuoi.slice(11, 16) : 'chưa làm') + '</td></tr>';
        }).join('') + '</table>' +
        '<div class="muted small">Bấm tên học sinh để xem từng câu (' + (k.layDiem === 'dau' ? 'lần làm đầu tiên' : k.layDiem === 'tb' ? 'lần điểm cao nhất, còn điểm là trung bình các lần' : 'lần điểm cao nhất') + '). Số câu xếp theo bộ đề, có thể khác thứ tự em thấy nếu đề trộn câu.</div>' +
        '<div class="muted small">Rời bài = số lần em chuyển tab, thu nhỏ, sang app khác hoặc tắt màn hình khi đang làm (trình duyệt báo). Có thể đếm nhầm khi có cuộc gọi đến; app không biết em tra trên máy khác.</div>' +
        '<div class="kd-nut"><button type="button" class="btn ghost de-nho" id="kdGXl">⬇ Tải Excel kết quả</button><button type="button" class="btn ghost de-nho" id="kdGChep">📋 Chép bảng điểm</button><button type="button" class="btn ghost de-nho" id="kdGThu">🚫 Thu hồi đề</button></div></div>';
      $('kdGDong').onclick = function () { $('kdGKq2').innerHTML = ''; };
      Array.prototype.forEach.call($('kdGKq2').querySelectorAll('[data-em]'), function (x) {
        x.onclick = function () {
          var tr = x.closest('tr'), sau = tr.nextElementSibling, e = k.em[Number(x.dataset.em)];
          if (sau && sau.classList.contains('de-ctr')) { sau.remove(); return; }
          var moi = document.createElement('tr'); moi.className = 'de-ctr';
          moi.innerHTML = '<td colspan="9">' + (k.cau || []).map(function (c, j) {
            var v = e.bai.ct[c.maCau]; if (!v) return '';
            var bo = !v[0], ic = bo ? '⬜' : v[1] >= 1 ? '✅' : v[1] > 0 ? '◐' : '❌';
            return '<div class="de-ctc"><div>' + ic + ' <b>Câu ' + (j + 1) + '.</b> ' + deHtml(c.de) + '</div><small>' + (bo ? 'Chưa làm' : 'Em chọn: <b>' + esc(v[0]) + '</b>') + (v[1] >= 1 ? '' : ' · Đáp án đúng: <b>' + esc(c.dapAn) + '</b>') + '</small></div>';
          }).join('') + '</td>';
          tr.parentNode.insertBefore(moi, sau);
        };
      });
      $('kdGXl').onclick = function () { xlTaiDe_(k); };
      if (LA_BETA) { kdGhiSheet_($('kdGKq2').firstChild, k); kdCotSheet_($('kdGKq2').firstChild, k); }
      $('kdGChep').onclick = function () {
        mdChepChu(['Học sinh\tLớp\tĐiểm\tĐã làm\tĐúng\tSai\tSố lần\tRời bài (lần)\tRời bài (giây)'].concat(k.em.map(function (e) { var b = e.bai; return [e.ten, e.lop, e.diemCao == null ? '' : e.diemCao, b ? b.daTraLoi + ' trên ' + b.soCau : '', b ? b.dung : '', b ? b.sai : '', e.soLanLam, e.roiLan || 0, e.roiGiay || 0].join('\t'); })).join('\n'),
          function (ok) { toast(ok ? '📋 Đã chép, dán vào Excel / Sheet được.' : 'Không chép được.'); });
      };
      $('kdGThu').onclick = function () {
        var b = this;
        if (b.dataset.chac !== '1') { b.dataset.chac = '1'; b.textContent = 'Bấm lần nữa để thu hồi'; return; }
        call('gvGiaoDeThu', [mdToken(), ma]).then(function () { toast('Đã thu hồi ' + ma + '. Học sinh không thấy đề nữa, điểm đã làm vẫn giữ.'); $('kdGKq2').innerHTML = ''; taiGiao(); })
          .catch(function (e) { toast('⚠️ ' + mdLoi(e)); });
      };
    }).catch(function (e) { $('kdGKq2').innerHTML = '<div class="card de-loi">⚠️ ' + esc(mdLoi(e)) + '</div>'; });
  }
  function moGiao(bd) {
    var han = new Date(Date.now() + 7 * 864e5), hanS = han.getFullYear() + '-' + ('0' + (han.getMonth() + 1)).slice(-2) + '-' + ('0' + han.getDate()).slice(-2);
    var o = $('kdBGiao');
    if (!lopGv.length) { o.innerHTML = '<div class="muted small">Tài khoản chưa được giao lớp nào.</div>'; return; }
    o.innerHTML = '<div class="de-giao"><b>📤 Giao "' + esc(bd.ten) + '" (' + bd.cau.length + ' câu)</b>' +
      '<div class="de-giao-lop">' + lopGv.map(function (l, i) { return '<label><input type="checkbox" data-glop="' + i + '"> ' + esc(l) + '</label>'; }).join('') + '</div>' +
      (LA_BETA ? '<div class="de-hang"><label class="de-lb"><span>📚 Loại bài</span><select class="inp" id="kdGLoai"><option value="btvn">Bài tập về nhà</option><option value="kt15">Kiểm tra 15 phút</option><option value="kt50">Kiểm tra 50 phút</option><option value="">Luyện thêm</option></select></label>' +
      '<label class="de-lb"><span>🏅 Lấy điểm</span><select class="inp" id="kdGLay"><option value="dau">Lần làm đầu tiên</option><option value="cao">Lần điểm cao nhất</option><option value="tb">Trung bình các lần</option></select></label></div>' : '') +
      '<div class="de-hang"><label class="de-lb"><span>Hạn nộp</span><input type="date" class="inp" id="kdGHan" value="' + hanS + '"></label>' +
      '<label class="de-lb"><span>Số lần làm</span><select class="inp" id="kdGLan"><option value="1">1 lần</option><option value="2">2 lần</option><option value="3" selected>3 lần</option><option value="0">Không giới hạn</option></select></label>' +
      '<label class="de-lb"><span>⏱ Thời gian làm bài</span><select class="inp" id="kdGPhut"><option value="0">Không tính giờ</option>' +
      [5, 10, 15, 20, 30, 45, 60, 90].map(function (p) { return '<option value="' + p + '"' + (p === 15 ? ' selected' : '') + '>' + p + ' phút</option>'; }).join('') + '</select></label>' +
      '<label class="de-lb"><span>🚪 Rời bài (chuyển tab, thu nhỏ…)</span><select class="inp" id="kdGRoi"><option value="0">Chỉ ghi lại, không tự nộp</option>' +
      [1, 2, 3, 5].map(function (p) { return '<option value="' + p + '"' + (p === 3 ? ' selected' : '') + '>Tự nộp khi rời quá ' + p + ' lần</option>'; }).join('') + '</select></label></div>' +
      '<label class="de-trung-bo"><input type="checkbox" id="kdGTron" checked> Trộn thứ tự câu cho mỗi em</label>' +
      '<label class="de-trung-bo"><input type="checkbox" id="kdGTai"> ⬇ Cho học sinh tải đề xuống (không kèm đáp án)</label>' +
      '<div class="muted small">Bật tải đề thì thứ tự câu không trộn, để bản giấy khớp với bài trên app. Học sinh xem được câu hỏi trước khi bấm giờ, nên bài kiểm tra tính giờ cô đừng bật.</div>' +
      '<div class="muted small">Học sinh thấy đề ở mục "Luyện đề" → "📌 Đề cô giao". ' + (LA_BETA ? '' : 'Điểm tính theo lần làm cao nhất. ') + 'Có tính giờ thì màn làm bài hiện đồng hồ đếm ngược, hết giờ app tự nộp bài. Mỗi lần học sinh rời bài (chuyển tab, thu nhỏ, sang app khác, tắt màn hình) app ghi lại và nhắc em; rời quá số lần cô đặt thì tự nộp.</div>' +
      '<div class="kd-nut"><button type="button" class="btn" id="kdGOk">📤 Giao đề</button><button type="button" class="btn ghost" id="kdGHuy">Huỷ</button></div></div>';
    $('kdGHuy').onclick = function () { o.innerHTML = ''; };
    $('kdGOk').onclick = function () {
      var lops = Array.prototype.filter.call(o.querySelectorAll('[data-glop]'), function (c) { return c.checked; }).map(function (c) { return lopGv[Number(c.dataset.glop)]; });
      if (!lops.length) { toast('Chọn ít nhất 1 lớp.'); return; }
      var b = this; b.disabled = true; b.textContent = 'Đang giao…';
      call('gvGiaoDe', [mdToken(), bd.ma, lops, $('kdGHan').value, Number($('kdGLan').value), $('kdGTron').checked, Number($('kdGPhut').value), Number($('kdGRoi').value), $('kdGTai').checked].concat(LA_BETA ? [$('kdGLoai').value, $('kdGLay').value] : [])).then(function (k) {
        toast('✅ Đã giao ' + bd.ten + ' cho ' + k.lop.join(', ') + ' (' + k.ma + ').');
        o.innerHTML = ''; taiGiao(); window.scrollTo(0, 0);
      }).catch(function (e) { b.disabled = false; b.textContent = '📤 Giao đề'; toast('⚠️ ' + mdLoi(e)); });
    };
  }
  taiGiao();
  /* độ khó tự động */
  el.insertAdjacentHTML('beforeend', '<div class="card"><h3 style="margin:0 0 6px">🎯 Độ khó tự động</h3><div class="muted small">App tự đặt độ khó cho câu theo tỉ lệ học sinh làm đúng: ' +
    '<b>trên 80%</b> → 1 Dễ · <b>60–80%</b> → 2 Vừa · <b>40–60%</b> → 3 Khá · <b>20–40%</b> → 4 Khó · <b>dưới 20%</b> → 5 Rất khó. ' +
    'Chỉ tính lần đầu mỗi em gặp câu (làm lại không tính), câu đủ số em làm mới áp dụng; tự cập nhật mỗi giờ khi đồng bộ.</div><div id="kdDK" class="small" style="margin-top:8px">Đang tải…</div>' +
    '<div class="kd-nut"><button type="button" class="btn ghost de-nho" id="kdDKNut">↻ Cập nhật ngay</button></div></div>');
  var veDK = function (r) {
    var ten = { 1: 'Dễ', 2: 'Vừa', 3: 'Khá', 4: 'Khó', 5: 'Rất khó' };
    $('kdDK').innerHTML = r.tat ? 'Đang tắt (cấu hình DO_KHO_TU_DONG_TOI_THIEU = 0).' :
      '<b>' + r.du + '</b> câu đủ từ ' + r.toiThieu + ' em làm: ' + [1, 2, 3, 4, 5].map(function (k) { return ten[k] + ' ' + r.dem[k]; }).join(' · ') +
      (r.chua ? '<div class="muted">' + r.chua + ' câu khác chưa đủ số em làm, giữ độ khó thầy cô đặt.</div>' : '') +
      (r.kq ? '<div>✅ Vừa đổi độ khó ' + r.kq.doi + ' câu.</div>' : '');
  };
  call('gvDoKhoTuDong', [mdToken(), false]).then(veDK).catch(function (e) { $('kdDK').textContent = '⚠️ ' + mdLoi(e); });
  $('kdDKNut').onclick = function () {
    var b = this; b.disabled = true;
    call('gvDoKhoTuDong', [mdToken(), true]).then(function (r) { b.disabled = false; veDK(r); }).catch(function (e) { b.disabled = false; toast('⚠️ ' + mdLoi(e)); });
  };
  function tai() {
    call('gvBoDeDs', [mdToken()]).then(function (ds) {
      $('kdBDs').innerHTML = ds.length ? ds.map(function (b) {
        return '<div class="de-gd"><span class="tag">' + esc(b.ma) + '</span><div class="sp"><div class="de-gdt"><b>' + esc(b.ten) + '</b></div><div class="muted small">' +
          esc([b.lop ? 'Lớp ' + b.lop : '', b.mon, b.soCau + ' câu', b.giaoVien, String(b.taoLuc).slice(0, 10)].filter(String).join(' · ')) + '</div></div>' +
          '<button type="button" class="btn ghost de-nho" data-xem="' + esc(b.ma) + '">Xem</button></div>';
      }).join('') : 'Chưa có bộ đề. Tạo ở mục "Tìm & chọn câu" hoặc khi thêm câu / gửi file Word.';
      Array.prototype.forEach.call($('kdBDs').querySelectorAll('[data-xem]'), function (b) { b.onclick = function () { xem(b.dataset.xem, true); }; });
    }).catch(function (e) { $('kdBDs').textContent = '⚠️ ' + mdLoi(e); });
  }
  /* đề đang xem nằm TRÊN danh sách bộ đề (cô My 30/12): bấm Xem là thấy ngay ở đầu */
  function toiDe() { var o = $('kdBXem'); if (!o) return; o.style.scrollMarginTop = '90px'; o.scrollIntoView({ block: 'start' }); }
  function xem(ma, keo) {
    mdSauSua = function () { xem(ma); };
    $('kdBXem').innerHTML = '<div class="spin">Đang mở…</div>';
    if (keo) toiDe();
    call('gvBoDeXem', [mdToken(), ma]).then(function (bd) {
      $('kdBXem').innerHTML = '<div class="card"><div class="row kd-bten" id="kdBTen"><b class="sp">' + esc(bd.ma + ' · ' + bd.ten) + ' (' + bd.cau.length + ' câu)</b><button type="button" class="btn ghost de-nho" id="kdBDoiTen">✏️ Đổi tên</button><button type="button" class="btn ghost de-nho" id="kdBDong">✕ Đóng</button></div>' +
        '<div class="kd-nut"><button type="button" class="btn ghost de-nho" id="kdBChep">📋 Chép đề</button><button type="button" class="btn ghost de-nho" id="kdBChepDa">📋 Chép đề + đáp án</button>' +
        '<button type="button" class="btn ghost de-nho" id="kdBIn">🖨 In</button><button type="button" class="btn ghost de-nho" id="kdBXoa">🗑 Xoá bộ đề</button></div>' +
        '<button type="button" class="btn" id="kdBGiaoNut" style="margin-top:10px">📤 Giao cho lớp</button><div id="kdBGiao"></div></div>' +
        '<div class="card de-theoch"><b>📚 Độ khó theo chương</b><div class="muted small">Thầy cô nhập tay từng câu nếu là đề lẫn. Chọn ở dòng chương là đổi cả chương; chọn ở từng câu là đổi riêng câu đó. Đổi xong lưu ngay.</div><div id="kdBCh"></div></div>' +
        bd.cau.map(function (c, i) { return '<div class="de-rieng"><b>Câu ' + (i + 1) + '</b><span class="sp muted small">' + esc(c.chuong || '(chưa có chương)') + '</span>' +
          mdChonKho('', ' data-sua="' + esc(c.maCau) + '"', c.doKho, c.doKho ? null : 'Chưa đặt') + '</div>' + mdTheCau(c, false); }).join('');
      Array.prototype.forEach.call($('kdBXem').querySelectorAll('input[data-ma]'), function (x) { x.remove(); });
      $('kdBDong').onclick = function () {
        $('kdBXem').innerHTML = '';
        var n = $('kdBDs').querySelector('[data-xem="' + ma + '"]'); if (n) n.scrollIntoView({ block: 'center' });
      };
      if (keo) toiDe();
      var luuKho = function (dsMa, v, xong) {
        call('gvDeSuaKho', [mdToken(), dsMa, v]).then(function (r) {
          dsMa.forEach(function (m) { bd.cau.forEach(function (c) { if (c.maCau === m) c.doKho = v; }); });
          toast('✅ Đã đặt độ khó ' + v + ' cho ' + r.so + ' câu' + (r.boQua ? ' (bỏ qua ' + r.boQua + ' câu của giáo viên khác)' : ''));
          if (xong) xong();
        }).catch(function (e) { toast('⚠️ ' + mdLoi(e)); xem(ma); });
      };
      var veCh = function () {
        var nhom = {}, thuTu = [];
        bd.cau.forEach(function (c) { var ch = c.chuong || '(chưa có chương)'; if (!nhom[ch]) { nhom[ch] = []; thuTu.push(ch); } nhom[ch].push(c); });
        $('kdBCh').innerHTML = thuTu.map(function (ch, k) {
          var dk = nhom[ch].map(function (c) { return c.doKho || 0; }), giong = dk.every(function (x) { return x === dk[0]; });
          return '<div class="de-chhang"><div class="sp"><b>' + esc(ch) + '</b> <span class="muted small">· ' + nhom[ch].length + ' câu</span></div>' +
            mdChonKho('', ' data-chb="' + k + '"', giong ? dk[0] : 0, giong && dk[0] ? null : (giong ? 'Chưa đặt' : 'Đang khác nhau')) + '</div>';
        }).join('');
        Array.prototype.forEach.call($('kdBCh').querySelectorAll('select[data-chb]'), function (sel) {
          sel.onchange = function () {
            if (!sel.value) return;
            var v = Number(sel.value), ds = nhom[thuTu[Number(sel.dataset.chb)]].map(function (c) { return c.maCau; });
            sel.disabled = true;
            luuKho(ds, v, function () {
              ds.forEach(function (m) { var o = $('kdBXem').querySelector('select[data-sua="' + m + '"]'); if (o) o.value = String(v); });
              veCh();
            });
          };
        });
      };
      veCh();
      Array.prototype.forEach.call($('kdBXem').querySelectorAll('select[data-sua]'), function (sel) {
        sel.onchange = function () { if (sel.value) luuKho([sel.dataset.sua], Number(sel.value), veCh); };
      });
      $('kdBGiaoNut').onclick = function () { moGiao(bd); };
      var chu = function (da) { return bd.ten + '\n\n' + bd.cau.map(function (c, i) { return mdCauSangChu(c, i, da); }).join('\n\n'); };
      $('kdBChep').onclick = function () { mdChepChu(chu(false), function (ok) { toast(ok ? '📋 Đã chép đề.' : 'Không chép được.'); }); };
      $('kdBChepDa').onclick = function () { mdChepChu(chu(true), function (ok) { toast(ok ? '📋 Đã chép đề + đáp án.' : 'Không chép được.'); }); };
      $('kdBIn').onclick = function () { mdInBoDe(bd); };
      $('kdBDoiTen').onclick = function () {
        var hang = $('kdBTen');
        hang.innerHTML = '<input class="inp sp" id="kdBTenO" maxlength="120" value="' + esc(bd.ten) + '"><button type="button" class="btn de-nho" id="kdBTenLuu">💾 Lưu</button><button type="button" class="btn ghost de-nho" id="kdBTenHuy">Huỷ</button>';
        var o = $('kdBTenO'); o.focus(); o.select();
        var luu = function () {
          var t = o.value.trim(); if (!t) { toast('Hãy đặt tên bộ đề.'); return; }
          if (t === bd.ten) { xem(ma); return; }
          $('kdBTenLuu').disabled = true;
          call('gvBoDeDoiTen', [mdToken(), ma, t]).then(function (r) { toast('✅ Đã đổi tên bộ đề.'); xem(ma); tai(); }, function (e) { $('kdBTenLuu').disabled = false; toast('⚠️ ' + mdLoi(e)); });
        };
        $('kdBTenLuu').onclick = luu;
        $('kdBTenHuy').onclick = function () { xem(ma); };
        o.onkeydown = function (e) { if (e.key === 'Enter') luu(); else if (e.key === 'Escape') xem(ma); };
      };
      $('kdBXoa').onclick = function () {
        var b = this;
        if (b.dataset.chac !== '1') { b.dataset.chac = '1'; b.textContent = 'Bấm lần nữa để xoá'; return; }
        call('gvBoDeXoa', [mdToken(), ma]).then(function () { toast('Đã xoá bộ đề ' + ma + ' (các câu vẫn còn trong kho).'); $('kdBXem').innerHTML = ''; tai(); })
          .catch(function (e) { toast('⚠️ ' + mdLoi(e)); });
      };
    }).catch(function (e) { $('kdBXem').innerHTML = '<div class="card de-loi">⚠️ ' + esc(mdLoi(e)) + '</div>'; });
  }
  $('kdBTai').onclick = tai;
  tai();
}

function mdVeKho(el) {
  el.innerHTML = '<div class="de-kho"><div class="kd-tab" role="tablist">' +
    '<button type="button" class="on" data-t="tim">🔎 Tìm & chọn câu</button><button type="button" data-t="them">➕ Thêm câu / file Word</button><button type="button" data-t="bo">📑 Bộ đề</button><button type="button" data-t="gan" class="kd-tab-can">🏷️ Gắn bài<span class="kd-tab-so" id="kdGanSo" hidden></span></button><button type="button" data-t="kn">⚑ Khiếu nại<span class="kd-tab-so" id="kdKnSo" hidden></span></button></div>' +
    '<div id="kdTrang"><div class="spin">Đang tải chương trình…</div></div></div>';
  var KD = null, dang = 'tim';
  function mo(t) {
    dang = t;
    Array.prototype.forEach.call(el.querySelectorAll('.kd-tab button'), function (b) { b.classList.toggle('on', b.dataset.t === t); });
    var tr = $('kdTrang');
    if (t === 'tim') mdVeTim(tr, KD); else if (t === 'them') mdVeThem(tr, KD); else if (t === 'gan') mdVeGanBai(tr, KD); else if (t === 'kn') mdVeKhieuNai(tr); else mdVeBoDe(tr);
  }
  Array.prototype.forEach.call(el.querySelectorAll('.kd-tab button'), function (b) {
    b.onclick = function () { if (!KD) return; if (b.dataset.t !== 'bo' && b.dataset.t !== 'kn') taiCay(b.dataset.t); else mo(b.dataset.t); };
  });
  function taiCay(t) {
    call('gvKhoCay', [mdToken()]).then(function (r) { KD = r; demChuaGan(); mo(t); })
      .catch(function (e) { $('kdTrang').innerHTML = '<div class="card de-loi">⚠️ ' + esc(mdLoi(e)) + '</div>'; });
  }
  /* số câu chưa gắn bài = câu của chương − câu đã có bài */
  function demChuaGan() {
    var d = (KD && KD.dem) || {}, n = 0;
    Object.keys(d).forEach(function (k) { n += k.split('|').length === 3 ? Number(d[k]) || 0 : k.split('|').length === 4 ? -(Number(d[k]) || 0) : 0; });
    var o = $('kdGanSo'); if (!o) return;
    o.hidden = !(n > 0); o.textContent = n > 99 ? '99+' : String(n); o.title = n + ' câu chưa gắn bài';
  }
  taiCay('tim');
  mdDemKN();
}

/* ---------- Khiếu nại của học sinh ---------- */
function mdDemKN() {
  call('gvKhieuNaiDs', [mdToken(), 'cho']).then(function (r) {
    var o = $('kdKnSo'); if (!o) return;
    o.hidden = !(r.soCho > 0); o.textContent = r.soCho > 99 ? '99+' : String(r.soCho); o.title = r.soCho + ' khiếu nại đang chờ';
  }).catch(function () { });
}
/* Câu trả lời của em (lượt gần nhất trước khi khiếu nại) + đáp án đúng để thầy cô so */
function mdKnTraLoi(c, k) {
  if (k.traLoi === undefined || k.traLoi === null) return '<div class="kd-kntl muted small">Không tìm thấy bài làm của em có câu này.</div>';
  var t = k.traLoi, s;
  if (t === '' ) s = '(em bỏ trống)';
  else if (typeof t === 'object') s = JSON.stringify(t);
  else if (c.loai === 'DS1') s = /^đ|^d/i.test(String(t)) ? 'Đúng' : 'Sai';
  else if (c.loai === 'DS') s = String(t).split('').map(function (x, i) { return 'abcd'.charAt(i) + ')' + x; }).join(' ');
  else if (c.loai === 'TN' && c.luaChon && /^[A-D]$/i.test(String(t))) { var i = 'ABCD'.indexOf(String(t).toUpperCase()); s = String(t).toUpperCase() + '. ' + String(c.luaChon[i] || '').slice(0, 80); }
  else s = String(t);
  var d = Number(k.diem) || 0, nhan = d >= 1 ? '<span class="kd-kntl-d">✔ đúng</span>' : d > 0 ? '<span class="kd-kntl-n">◐ ' + (typeof soYDung_ === 'function' ? soYDung_(d) : 'đúng ' + Math.round(d * 100) + '%') + '</span>' : '<span class="kd-kntl-s">✘ sai</span>';
  return '<div class="kd-kntl">Em trả lời: <b>' + esc(s) + '</b> ' + nhan + '</div>';
}
function mdVeKhieuNai(el) {
  var xem = 'cho';
  el.innerHTML = '<div class="card"><h3 style="margin:0 0 4px">⚑ Học sinh khiếu nại câu hỏi</h3>' +
    '<p class="muted small" style="margin:0 0 8px">Sửa câu (✏️), bỏ câu (🚫) hoặc chuyển lớp/môn (🔀) ngay trên thẻ, rồi bấm <b>Đã sửa xong</b> hoặc <b>Câu đúng</b>: các em đã khiếu nại sẽ nhận lời nhắn ở mục Tôi.</p>' +
    '<div class="kd-knloc"><button type="button" class="on" data-x="cho">Đang chờ</button><button type="button" data-x="xong">Đã xử lí</button></div></div><div id="kdKnDs"><div class="spin">Đang tải…</div></div>';
  Array.prototype.forEach.call(el.querySelectorAll('.kd-knloc button'), function (b) {
    b.onclick = function () { xem = b.dataset.x; Array.prototype.forEach.call(el.querySelectorAll('.kd-knloc button'), function (x) { x.classList.toggle('on', x === b); }); tai(); };
  });
  function the(n) {
    var c = mdTheCau(n.cau, false).replace(/<input type="checkbox"[^>]*>/, '').replace(/^<label class="kd-cau/, '<div class="kd-cau kd-cau-kn').replace(/<\/label>$/, '</div>');
    var ld = Object.keys(n.lyDo).map(function (k) { return '<span class="kd-knld">' + esc(k) + (n.lyDo[k] > 1 ? ' ×' + n.lyDo[k] : '') + '</span>'; }).join('');
    var ai = n.khieuNai.map(function (k) {
      return '<li><b>' + esc(k.ten) + '</b>' + (k.lop ? ' <span class="muted">(' + esc(k.lop) + ')</span>' : '') + ' · <span class="muted small">' + esc(k.luc) + '</span>' +
        mdKnTraLoi(n.cau, k) +
        (k.ghiChu ? '<div class="kd-knghi">“' + esc(k.ghiChu) + '”</div>' : '') +
        (xem === 'xong' ? '<div class="muted small">' + (k.ketQua === 'dung' ? '👍 Câu đúng' : '✅ Đã sửa') + (k.giaoVien ? ' · ' + esc(k.giaoVien) : '') + '</div>' : '') + '</li>';
    }).join('');
    return '<div class="card kd-kn" data-kn="' + esc(n.cau.maCau) + '"><div class="kd-knhead"><b>' + n.khieuNai.length + ' em khiếu nại</b> ' + ld + '</div>' + c +
      '<ul class="kd-knai">' + ai + '</ul>' +
      (xem === 'cho' ? '<textarea class="inp kd-knloi" rows="2" maxlength="500" placeholder="Lời nhắn của thầy cô gửi các em (vd: giải thích vì sao đáp án là B…) – không bắt buộc"></textarea><div class="kd-knnut"><button type="button" class="btn" data-xl="sua">✅ Đã sửa xong</button><button type="button" class="btn ghost" data-xl="dung">👍 Câu đúng, không sửa</button></div>' : '') + '</div>';
  }
  function tai() {
    var o = $('kdKnDs'); o.innerHTML = '<div class="spin">Đang tải…</div>';
    mdSauSua = tai;
    call('gvKhieuNaiDs', [mdToken(), xem]).then(function (r) {
      var so = $('kdKnSo'); if (so) { so.hidden = !(r.soCho > 0); so.textContent = r.soCho > 99 ? '99+' : String(r.soCho); }
      if (!r.ds.length) { o.innerHTML = '<div class="card muted">' + (xem === 'cho' ? '🎉 Không có khiếu nại nào đang chờ.' : 'Chưa có khiếu nại nào đã xử lí.') + '</div>'; return; }
      o.innerHTML = r.ds.map(the).join('');
      if (typeof deTypeset === 'function') deTypeset(o);
      Array.prototype.forEach.call(o.querySelectorAll('[data-xl]'), function (b) {
        b.onclick = function () {
          var hop = b.closest('[data-kn]'), ma = hop.dataset.kn;
          b.disabled = true;
          call('gvKhieuNaiXuLy', [mdToken(), ma, b.dataset.xl, (hop.querySelector('.kd-knloi') || {}).value || '']).then(function (k) {
            toast('✅ Đã xử lí, gửi lời nhắn cho ' + k.nhan + ' em');
            hop.classList.add('xong'); var tl = hop.querySelector('.kd-knloi'); if (tl) { if (tl.value.trim()) tl.insertAdjacentHTML('afterend', '<div class="kd-knghi">💬 Cô nhắn: ' + esc(tl.value.trim()) + '</div>'); tl.remove(); } hop.querySelector('.kd-knnut').innerHTML = '<span class="muted">' + (b.dataset.xl === 'dung' ? '👍 Đã báo câu đúng' : '✅ Đã báo đã sửa') + '</span>';
            mdDemKN();
          }, function (e) { b.disabled = false; toast('⚠️ ' + mdLoi(e)); });
        };
      });
    }).catch(function (e) { o.innerHTML = '<div class="card de-loi">⚠️ ' + esc(mdLoi(e)) + '</div>'; });
  }
  tai();
}

/* ---------- Gắn bài cho câu hỏi (để học sinh ôn từng bài, giáo viên mở tới bài) ---------- */
function mdVeGanBai(el, KD) {
  el.innerHTML = '<div class="card"><h3 style="margin:0 0 6px">🏷️ Gắn bài cho câu hỏi</h3>' +
    '<div class="de-luuy"><span class="de-luuy-ic">🙏</span><div><b>Nhờ thầy cô cùng chia câu theo bài</b>' +
    '<div>Kho đề đang được xây dựng nên nhiều câu <b>chưa được chia theo từng bài</b>. Thầy cô dành chút thời gian gắn bài cho các câu giúp nhé.</div>' +
    '<div class="muted small">Câu có bài thì học sinh mới ôn được theo từng bài (mục "📖 … bài" ở màn Luyện đề).</div></div></div>' +
    '<ol class="de-buoc">' +
    '<li><b>Chọn Lớp → Môn → Chương</b> ở ô bên dưới. Các câu của chương đó hiện ra.</li>' +
    '<li>Mỗi câu có ô <b>Bài</b>. Câu chưa gắn bài thì app đã chọn sẵn <b>bài gợi ý</b> theo nội dung câu (có nhãn <b>🔮 gợi ý</b> bên cạnh).</li>' +
    '<li><b>Đọc câu, kiểm tra bài gợi ý.</b> Đúng thì để nguyên (khi Lưu, bài gợi ý được ghi luôn); sai thì bấm ô Bài, chọn bài khác. Không chắc thuộc bài nào thì chọn "— chưa gắn bài —".</li>' +
    '<li>Câu thật ra thuộc <b>chương khác</b>: cứ chọn bài của chương đó, app tự chuyển câu sang chương mới.</li>' +
    '<li>Kéo xuống cuối, xem dòng "… câu sẽ được lưu" rồi bấm <b>💾 Lưu</b>. Chỉ câu có thay đổi (kể cả câu nhận bài gợi ý) mới được ghi.</li>' +
    '</ol>' +
    '<div class="de-hang" style="margin-top:10px">' + mdChonCT('kdG') + '</div></div><div id="kdGKq"></div>';
  var bai = $('kdGBai'); if (bai) bai.parentNode.style.display = 'none';
  mdNoiCT('kdG', KD, function (v) { if (v.lop && v.mon && v.chuong) tai(v); else taiChua(); });
  /* chưa chọn chương: hiện luôn mọi câu chưa gắn bài, nhóm theo lớp – môn – chương */
  function taiChua() {
    $('kdGKq').innerHTML = '<div class="spin">Đang tìm câu chưa gắn bài…</div>';
    call('gvCauChuaGanBai', [mdToken()]).then(function (r) {
      if (!r.nhom.length) { $('kdGKq').innerHTML = '<div class="card">🎉 Mọi câu đã được gắn bài. Muốn xem / sửa câu của 1 chương thì chọn Lớp → Môn → Chương ở trên.</div>'; return; }
      $('kdGKq').innerHTML = '<div class="card"><b>' + r.tong + ' câu chưa gắn bài</b> · ' + r.nhom.length + ' nhóm. Mỗi nhóm có nút 💾 Lưu riêng.</div>' +
        r.nhom.map(function (n, i) { return '<div class="de-gbnhom"><h4 class="de-gbnt">Lớp ' + esc(n.lop) + ' · ' + esc(n.mon) + ' · ' + esc(n.chuong || '(chưa có chương)') + '</h4><div id="kdGN' + i + '"></div></div>'; }).join('');
      r.nhom.forEach(function (n, i) { ve({ lop: n.lop, mon: n.mon, chuong: n.chuong }, { cau: n.cau }, $('kdGN' + i), taiChua); });
    }).catch(function (e) { $('kdGKq').innerHTML = '<div class="card de-loi">⚠️ ' + esc(mdLoi(e)) + '</div>'; });
  }
  function tai(v) {
    $('kdGKq').innerHTML = '<div class="spin">Đang tải câu…</div>';
    call('gvCauTheoChuong', [mdToken(), v.lop, v.mon, v.chuong]).then(function (r) { ve(v, r, $('kdGKq'), function () { tai(v); }); })
      .catch(function (e) { $('kdGKq').innerHTML = '<div class="card de-loi">⚠️ ' + esc(mdLoi(e)) + '</div>'; });
  }
  function ve(v, r, box, sauLuu) {
    var chs = ((KD.cay || {})[v.lop] || {})[v.mon] || [];
    chs = chs.filter(function (c) { return c.chuong === v.chuong; }).concat(chs.filter(function (c) { return c.chuong !== v.chuong; }));
    var chon = function (c, i) {
      var gt = c.bai || c.baiGoiY || '';
      return '<select class="inp de-gb" data-i="' + i + '"><option value="">— chưa gắn bài —</option>' + chs.map(function (ch) {
        return '<optgroup label="' + esc(ch.chuong) + '">' + ch.bai.map(function (b) {
          return '<option value="' + esc(b) + '" data-ch="' + esc(ch.chuong) + '"' + (b === gt ? ' selected' : '') + '>' + esc(b) + '</option>'; }).join('') + '</optgroup>';
      }).join('') + (gt && !chs.some(function (ch) { return ch.bai.indexOf(gt) >= 0; }) ? '<option value="' + esc(gt) + '" selected>' + esc(gt) + '</option>' : '') + '</select>';
    };
    /* câu đã gắn bài (tay) xuống cuối, câu chưa gắn lên trước */
    r.cau = r.cau.map(function (c, i) { return [c, i]; }).sort(function (x, y) { return (x[0].bai ? 1 : 0) - (y[0].bai ? 1 : 0) || x[1] - y[1]; }).map(function (x) { return x[0]; });
    var chua = r.cau.filter(function (c) { return !c.bai; }).length, goiY = r.cau.filter(function (c) { return c.baiGoiY; }).length;
    var h = '<div class="card"><b>' + r.cau.length + ' câu</b> · ' + (r.cau.length - chua) + ' đã gắn bài · ' + chua + ' chưa gắn' + (goiY ? ' (' + goiY + ' câu có gợi ý)' : '') + '</div>';
    if (!r.cau.length) h += '<div class="card muted">Chương này chưa có câu nào.</div>';
    h += r.cau.map(function (c, i) {
      return (c.bai && (i === 0 || !r.cau[i - 1].bai) ? '<div class="de-gbtach">✅ Đã gắn bài (' + (r.cau.length - chua) + ')</div>' : '') + '<div class="card de-gbh' + (c.bat ? '' : ' tat') + '"><div class="de-gbd"><span class="chip">' + esc(c.maCau) + '</span> ' + esc(String(c.de).slice(0, 160)) + (String(c.de).length > 160 ? '…' : '') + '</div>' +
        '<div class="de-gbc">' + chon(c, i) + (c.baiGoiY ? '<span class="de-gbg">🔮 gợi ý</span>' : '') +
        '<span class="kd-cnut"><button type="button" class="kd-suanut" data-suacau="' + esc(c.maCau) + '">✏️ Sửa</button>' + mdNutBo(c) + mdNutPL(c) + '</span></div></div>';
    }).join('');
    if (r.cau.length) h += '<div class="de-gbf"><span class="muted small kdGDem"></span><button class="btn kdGLuu">💾 Lưu</button></div>';
    box.innerHTML = h;
    var thayDoi = function () {
      var o = [];
      Array.prototype.forEach.call(box.querySelectorAll('.de-gb'), function (sel) {
        var c = r.cau[+sel.dataset.i], opt = sel.options[sel.selectedIndex], ch = opt && opt.dataset.ch || '';
        if (sel.value !== (c.bai || '') || (ch && ch !== v.chuong)) o.push({ ma: c.maCau, bai: sel.value, chuong: ch && ch !== v.chuong ? ch : '' });
      });
      return o;
    };
    var dem = function () { var n = thayDoi().length; var de_ = box.querySelector('.kdGDem'); if (de_) de_.textContent = n ? n + ' câu sẽ được lưu' : 'Chưa có thay đổi'; };
    Array.prototype.forEach.call(box.querySelectorAll('.de-gb'), function (sel) { sel.onchange = function () { var g = sel.parentNode.querySelector('.de-gbg'); if (g) g.remove(); dem(); }; });
    dem();
    if (box.querySelector('.kdGLuu')) box.querySelector('.kdGLuu').onclick = function () {
      var ds = thayDoi(); if (!ds.length) { toast('Chưa có thay đổi.'); return; }
      var b = this; b.disabled = true; b.textContent = 'Đang lưu…';
      call('gvDeGanBai', [mdToken(), v.lop, ds]).then(function (k) {
        toast('✅ Đã gắn bài cho ' + k.so + ' câu' + (k.boQua ? ' (bỏ qua ' + k.boQua + ' câu của giáo viên khác)' : '')); sauLuu();
      }).catch(function (e) { b.disabled = false; b.textContent = '💾 Lưu'; toast('⚠️ ' + mdLoi(e)); });
    };
  }
}

function mdDangKy() {
  window.GV = window.GV || {};
  GV.man = GV.man || [];
  for (var i = 0; i < GV.man.length; i++) if (GV.man[i].id === 'de') return;
  GV.man.push({ id: 'de', icon: '📚', ten: 'Kho đề', ve: mdVeKho });
}
mdDangKy();
onHook('khoi_dong', mdDangKy);


/* ---------- Sửa 1 câu đã có trong kho (số liệu, đáp án, lời giải, độ khó, chương, bài) ---------- */
var mdSauSua = null, mdKDSua = null;
var MD_MON_SUA = ['Vật lý', 'Hoá học', 'Sinh học'];
function mdCauSangMau(c) {
  var mot = function (x) { return String(x == null ? '' : x).replace(/\s*\n\s*/g, ' ').trim(); };
  var l = c.loai, lc = c.luaChon, s = '';
  if (l === 'TN') s = '[TN] ' + mot(c.de) + '\n' + lc.map(function (o, i) { return (c.dapAn === 'ABCD'[i] ? '*' : '') + 'ABCD'[i] + '. ' + mot(o); }).join('\n');
  else if (l === 'DS') s = '[DS] ' + mot(c.de) + '\n' + lc.map(function (o, i) { return 'abcd'[i] + ') ' + mot(o) + ' => ' + (c.dapAn.charAt(i) || 'S'); }).join('\n');
  else if (l === 'DS1' || l === 'TLN') s = '[' + l + '] ' + mot(c.de) + ' => ' + mot(c.dapAn);
  else return c.chu || '';
  if (mot(c.loiGiai)) s += '\nLời giải: ' + mot(c.loiGiai);
  if (mot(c.anh)) s += '\nẢnh: ' + mot(c.anh).replace(/;/g, ' ');
  return s;
}
function mdSuaCau(maCau) {
  var ov = document.createElement('div');
  ov.className = 'kd-sua-ov';
  ov.innerHTML = '<div class="kd-sua"><div class="row"><h3 class="sp" style="margin:0">✏️ Sửa câu ' + esc(maCau) + '</h3><button type="button" class="btn ghost de-nho" data-dong>✕</button></div><div class="kd-sua-bd"><div class="spin">Đang mở câu…</div></div></div>';
  document.body.appendChild(ov);
  var dong = function () { ov.remove(); };
  ov.addEventListener('click', function (e) { if (e.target === ov || e.target.hasAttribute('data-dong')) dong(); });
  var bd = ov.querySelector('.kd-sua-bd');
  var p1 = call('gvDeLayCau', [mdToken(), maCau]);
  var p2 = mdKDSua ? Promise.resolve(mdKDSua) : call('gvKhoCay', [mdToken()]).then(function (k) { mdKDSua = k; return k; }, function () { return null; });
  Promise.all([p1, p2]).then(function (kq) { ve(kq[0], kq[1] || {}); }).catch(function (e) { bd.innerHTML = '<div class="card de-loi">⚠️ ' + esc(mdLoi(e)) + '</div>'; });

  function ve(r, KD) {
    var c = r.cau || {}; c.chu = r.chu;
    var cau = { loai: c.loai, de: c.de || '', luaChon: (c.luaChon || []).slice(), dapAn: c.dapAn || '', loiGiai: c.loiGiai || '', anh: c.anh || '', chu: r.chu };
    var cauTruc = ['TN', 'DS', 'DS1', 'TLN'].indexOf(c.loai) >= 0, cheDoChu = !cauTruc;
    var opt = function (ds, chon, rong) { return (rong != null ? '<option value="">' + esc(rong) + '</option>' : '') + ds.map(function (x) { var v = mdMangPhu(x) ? x[0] : x, t = mdMangPhu(x) ? x[1] : x; return '<option value="' + esc(v) + '"' + (String(v) === String(chon) ? ' selected' : '') + '>' + esc(t) + '</option>'; }).join(''); };
    var h = (r.sua ? '' : '<div class="card de-loi">Câu này do ' + esc(r.nguon) + ' up. Thầy cô chỉ xem được, không sửa được.</div>') +
      '<div class="kd-sua-tt">' +
      '<label class="de-lb">Lớp<select class="inp" id="ksLop">' + opt([['6', 'Lớp 6'], ['7', 'Lớp 7'], ['8', 'Lớp 8'], ['9', 'Lớp 9']], r.lop, '—') + '</select></label>' +
      '<label class="de-lb">Môn<select class="inp" id="ksMon">' + opt(MD_MON_SUA, r.mon, '—') + '</select></label>' +
      '<label class="de-lb">Độ khó' + mdChonKho('', ' id="ksKho"', r.doKho) + '</label>' +
      '<label class="de-lb ks-rong">Chương<select class="inp" id="ksCh"></select></label>' +
      '<label class="de-lb ks-rong"><span>Bài <span class="muted small">(chọn bài thì chương tự khớp)</span></span><select class="inp" id="ksBai"></select></label></div>' +
      '<div class="row" style="margin-top:10px"><b class="sp">Nội dung câu</b>' + (cauTruc ? '<button type="button" class="btn ghost de-nho" id="ksDoi"></button>' : '') + '</div>' +
      '<div id="ksND"></div><div id="ksXem"></div>' +
      '<div class="kd-sua-nut"><button type="button" class="btn ghost" data-dong>Huỷ</button><button type="button" class="btn ghost" id="ksThu">👁 Xem thử</button>' + (r.sua ? '<button type="button" class="btn" id="ksLuu">💾 Lưu thay đổi</button>' : '') + '</div>' +
      '<div class="muted small" style="margin-top:6px">Sửa xong lưu ngay cho mọi giáo viên. Bài học sinh đã nộp trước đó giữ nguyên điểm.</div>';
    bd.innerHTML = h;
    /* Chương, Bài là ô chọn: đổi Lớp / Môn thì danh sách chương đổi theo; đổi Chương thì danh sách bài đổi theo.
       Chọn bài của chương khác (khi chưa chọn chương) thì chương tự nhảy theo bài. */
    var chCu = r.chuong, baiCu = r.bai;
    function cayLoc() {
      var lop = $('ksLop').value, mon = $('ksMon').value, cay = (KD && KD.cay) || {}, chs = [], co = {};
      ['6', '7', '8', '9'].forEach(function (l) { if (lop && l !== lop) return; Object.keys(cay[l] || {}).forEach(function (m) { if (mon && m !== mon) return;
        (cay[l][m] || []).forEach(function (x) { if (!co[x.chuong]) { co[x.chuong] = { chuong: x.chuong, bai: [] }; chs.push(co[x.chuong]); } (x.bai || []).forEach(function (b) { if (co[x.chuong].bai.indexOf(b) < 0) co[x.chuong].bai.push(b); }); }); }); });
      return chs;
    }
    function veCh(giu) {
      var chs = cayLoc(), v = giu, sel = $('ksCh');
      if (!chs.some(function (c) { return c.chuong === v; })) v = '';
      var h = '<option value="">— chọn chương —</option>' + chs.map(function (c) { return '<option value="' + esc(c.chuong) + '"' + (c.chuong === v ? ' selected' : '') + '>' + esc(c.chuong) + '</option>'; }).join('');
      if (giu && !v && giu === chCu && !$('ksLop').dataset.doi) h += '<option value="' + esc(giu) + '" selected>' + esc(giu) + ' (tên cũ)</option>';
      sel.innerHTML = h;
      veBai(sel.value === chCu ? baiCu : '');
    }
    function veBai(giu) {
      var chs = cayLoc(), ch = $('ksCh').value, nhom = ch ? chs.filter(function (c) { return c.chuong === ch; }) : chs;
      var h = '<option value="">— chưa gắn bài —</option>', co = false;
      nhom.forEach(function (c) {
        h += (ch ? '' : '<optgroup label="' + esc(c.chuong) + '">') + c.bai.map(function (b) { var on = b === giu; if (on) co = true; return '<option value="' + esc(b) + '" data-ch="' + esc(c.chuong) + '"' + (on ? ' selected' : '') + '>' + esc(b) + '</option>'; }).join('') + (ch ? '' : '</optgroup>');
      });
      if (giu && !co) h += '<option value="' + esc(giu) + '" selected>' + esc(giu) + '</option>';
      $('ksBai').innerHTML = h;
    }
    $('ksLop').addEventListener('change', function () { this.dataset.doi = '1'; veCh($('ksCh').value); });
    $('ksMon').addEventListener('change', function () { $('ksLop').dataset.doi = '1'; veCh($('ksCh').value); });
    $('ksCh').addEventListener('change', function () { veBai(''); });
    $('ksBai').addEventListener('change', function () {
      var o = this.options[this.selectedIndex], ch = o && o.dataset.ch;
      if (ch && ch !== $('ksCh').value) { var b = this.value; $('ksCh').value = ch; veBai(b); }
    });
    veCh(chCu);

    function veND() {
      var nd = $('ksND');
      if ($('ksDoi')) $('ksDoi').textContent = cheDoChu ? '🧩 Sửa theo ô' : '✍️ Sửa dạng chữ mẫu';
      if (cheDoChu) {
        nd.innerHTML = '<textarea class="inp de-ta" id="ksChu" rows="9" spellcheck="false"></textarea><div class="md-anh"><button type="button" class="btn ghost de-nho" data-anhcho="ksChu">📷 Chèn ảnh</button><span class="muted small">hoặc dán ảnh (Ctrl+V) vào ô</span></div><div class="muted small">Viết theo mẫu như khi thêm câu: [TN] … , *B. là đáp án đúng; [DS] a) … => Đ; [TLN] … => đáp số; dòng "Lời giải: …", dòng "Ảnh: link".</div>';
        $('ksChu').value = mdCauSangMau(cau);
        return;
      }
      var l = cau.loai, x = '<label class="de-lb">Đề bài<textarea class="inp" id="ksDe" rows="3">' + esc(cau.de) + '</textarea></label>';
      if (l === 'TN') x += '<div class="muted small">Bấm vòng tròn để chọn đáp án đúng.</div>' + [0, 1, 2, 3].map(function (i) {
        return '<div class="ks-op"><label class="ks-ra"><input type="radio" name="ksDap" value="' + 'ABCD'[i] + '"' + (cau.dapAn === 'ABCD'[i] ? ' checked' : '') + '><b>' + 'ABCD'[i] + '</b></label><input class="inp" data-op="' + i + '" value="' + esc(cau.luaChon[i] || '') + '"></div>'; }).join('');
      else if (l === 'DS') x += [0, 1, 2, 3].map(function (i) {
        return '<div class="ks-op"><b class="ks-ra">' + 'abcd'[i] + ')</b><input class="inp" data-op="' + i + '" value="' + esc(cau.luaChon[i] || '') + '"><select class="inp ks-ds" data-ds="' + i + '"><option value="Đ"' + (cau.dapAn.charAt(i) === 'Đ' ? ' selected' : '') + '>Đúng</option><option value="S"' + (cau.dapAn.charAt(i) !== 'Đ' ? ' selected' : '') + '>Sai</option></select></div>'; }).join('');
      else if (l === 'DS1') x += '<label class="de-lb">Đáp án<select class="inp" id="ksDap1"><option value="Đ"' + (cau.dapAn === 'Đ' ? ' selected' : '') + '>Đúng</option><option value="S"' + (cau.dapAn !== 'Đ' ? ' selected' : '') + '>Sai</option></select></label>';
      else if (l === 'TLN') x += '<label class="de-lb">Đáp số <small class="muted">(nhiều đáp án đúng thì cách nhau dấu | , vd 3 | 3,0)</small><input class="inp" id="ksDap1" value="' + esc(cau.dapAn) + '"></label>';
      x += '<label class="de-lb"><span>Lời giải <span class="muted small">(không bắt buộc)</span></span><textarea class="inp" id="ksLG" rows="2">' + esc(cau.loiGiai) + '</textarea></label>' +
        '<div class="de-lb"><span>Hình ảnh <span class="muted small">(không bắt buộc)</span></span>' +
        '<div class="md-anh"><button type="button" class="btn ghost de-nho" data-anhcho="ksAnh">📷 Thêm ảnh</button><span class="muted small">hoặc dán ảnh (Ctrl+V) / dán link</span></div>' +
        '<div class="md-anhxem" data-anhxem="ksAnh"></div><input class="inp" id="ksAnh" placeholder="Link ảnh, cách nhau bằng dấu cách" value="' + esc(String(cau.anh).replace(/;/g, ' ')) + '"></div>';
      nd.innerHTML = x;
      mdVeAnh('ksAnh');
    }
    function docO() {   /* đọc các ô vào biến cau */
      if (cheDoChu) { cau.chu = $('ksChu').value; return; }
      cau.de = $('ksDe').value; cau.loiGiai = $('ksLG').value; cau.anh = $('ksAnh').value;
      Array.prototype.forEach.call(bd.querySelectorAll('[data-op]'), function (o) { cau.luaChon[Number(o.dataset.op)] = o.value; });
      if (cau.loai === 'TN') { var ra = bd.querySelector('input[name=ksDap]:checked'); cau.dapAn = ra ? ra.value : ''; }
      else if (cau.loai === 'DS') cau.dapAn = Array.prototype.map.call(bd.querySelectorAll('[data-ds]'), function (o) { return o.value; }).join('');
      else cau.dapAn = $('ksDap1').value;
    }
    function chuGui() { docO(); return cheDoChu ? cau.chu : mdCauSangMau(cau); }
    if ($('ksDoi')) $('ksDoi').onclick = function () {
      docO();
      if (!cheDoChu) { cheDoChu = true; veND(); return; }
      call('gvDeDoc', [mdToken(), cau.chu]).then(function (k) {
        var x = k.cau && k.cau[0];
        if (k.loi.length || k.cau.length !== 1 || ['TN', 'DS', 'DS1', 'TLN'].indexOf(x.Loai) < 0) { toast('⚠️ Chữ mẫu đang có lỗi hoặc không phải câu TN/Đ-S/TLN, sửa xong mới chuyển được.'); return; }
        cau = { loai: x.Loai, de: x.De, luaChon: mdJson(x.LuaChon) || [], dapAn: x.DapAn, loiGiai: x.LoiGiai, anh: x.Anh, chu: cau.chu };
        cheDoChu = false; veND();
      }).catch(function (e) { toast('⚠️ ' + mdLoi(e)); });
    };
    veND();
    $('ksThu').onclick = function () {
      $('ksXem').innerHTML = '<div class="spin">Đang đọc…</div>';
      call('gvDeDoc', [mdToken(), chuGui()]).then(function (k) {
        if (k.loi.length) { $('ksXem').innerHTML = '<div class="card de-loi"><b>⚠️ Cần sửa</b><ul>' + k.loi.map(function (l) { return '<li>' + (cheDoChu ? '<b>Dòng ' + l.dong + ':</b> ' : '') + esc(l.lyDo) + '</li>'; }).join('') + '</ul></div>'; return; }
        $('ksXem').innerHTML = ''; k.cau.forEach(function (x) { $('ksXem').appendChild(mdXemThu(x)); });
      }).catch(function (e) { $('ksXem').innerHTML = '<div class="card de-loi">⚠️ ' + esc(mdLoi(e)) + '</div>'; });
    };
    if ($('ksLuu')) $('ksLuu').onclick = function () {
      var b = this, tt = { lop: $('ksLop').value, mon: $('ksMon').value, doKho: Number($('ksKho').value), chuong: $('ksCh').value, bai: $('ksBai').value };
      b.disabled = true; b.textContent = 'Đang lưu…';
      call('gvDeSuaCau', [mdToken(), maCau, chuGui(), tt]).then(function () {
        toast('✅ Đã lưu câu ' + maCau + '.');
        dong();
        if (typeof mdSauSua === 'function') mdSauSua();
      }).catch(function (e) { b.disabled = false; b.textContent = '💾 Lưu thay đổi'; $('ksXem').innerHTML = '<div class="card de-loi">⚠️ ' + esc(mdLoi(e)) + '</div>'; });
    };
  }
}
/* Nút "Không thuộc lớp/môn này?" → màn chọn lại lớp, môn, chương, bài */
function mdNutPL(c) {
  return '<button type="button" class="kd-suanut kd-plnut" data-plcau="' + esc(c.maCau) + '" data-pl="' + esc(JSON.stringify({ lop: c.lop || '', mon: c.mon || '', chuong: c.chuong || '', bai: c.bai || '' })) + '">🔀 Không thuộc lớp/môn này?</button>';
}
function mdDoiPL(maCau, cu, nut) {
  var ov = document.createElement('div');
  ov.className = 'kd-sua-ov';
  ov.innerHTML = '<div class="kd-sua kd-pl"><div class="row"><h3 class="sp" style="margin:0">🔀 Chọn lại lớp / môn cho câu ' + esc(maCau) + '</h3><button type="button" class="btn ghost de-nho" data-dong>✕</button></div>' +
    '<div class="muted small" style="margin:6px 0 10px">Đang ở: ' + esc([cu.lop ? 'Lớp ' + cu.lop : '(chưa có lớp)', cu.mon || '(chưa có môn)', cu.bai || cu.chuong || ''].filter(String).join(' · ')) + '</div>' +
    '<div class="de-hang">' + mdChonCT('kdX') + '</div>' +
    '<div class="muted small" style="margin-top:6px">Chọn bài thì chương tự khớp theo bài. Nội dung câu giữ nguyên.</div>' +
    '<div class="kd-sua-nut"><button type="button" class="btn ghost" data-dong>Huỷ</button><button type="button" class="btn" id="kdXLuu">💾 Lưu</button></div></div>';
  document.body.appendChild(ov);
  var dong = function () { ov.remove(); };
  ov.addEventListener('click', function (e) { if (e.target === ov || e.target.hasAttribute('data-dong')) dong(); });
  var kd = mdKDSua ? Promise.resolve(mdKDSua) : call('gvKhoCay', [mdToken()]).then(function (k) { mdKDSua = k; return k; });
  kd.then(function (KD) { mdNoiCT('kdX', KD, function () { }); }).catch(function (e) { toast('⚠️ ' + mdLoi(e)); });
  $('kdXLuu').onclick = function () {
    var v = mdGiaTriCT('kdX');
    if (!v.lop || !v.mon) { toast('Chọn lớp và môn.'); return; }
    if (!v.chuong) { toast('Chọn chương (hoặc bài).'); return; }
    var b = this; b.disabled = true; b.textContent = 'Đang lưu…';
    call('gvDeDoiPhanLoai', [mdToken(), maCau, v]).then(function (r) {
      dong();
      toast('✅ Đã chuyển câu ' + maCau + ' sang Lớp ' + r.cau.lop + ' · ' + r.cau.mon);
      var the = nut && nut.closest('.kd-cau, .de-gbh');
      if (the && the.classList.contains('de-gbh')) { the.classList.add('da-chuyen'); var t = the.querySelector('.de-gbc'); if (t) t.innerHTML = '<span class="muted small">Đã chuyển sang Lớp ' + esc(r.cau.lop) + ' · ' + esc(r.cau.mon) + ' · ' + esc(r.cau.bai || r.cau.chuong) + '</span>'; }
      else if (typeof mdSauSua === 'function') mdSauSua();
    }).catch(function (e) { b.disabled = false; b.textContent = '💾 Lưu'; toast('⚠️ ' + mdLoi(e)); });
  };
}
document.addEventListener('click', function (e) {
  var b = e.target && e.target.closest ? e.target.closest('[data-plcau]') : null;
  if (!b) return;
  e.preventDefault(); e.stopPropagation();
  var cu = {}; try { cu = JSON.parse(b.getAttribute('data-pl') || '{}'); } catch (er) { }
  mdDoiPL(b.getAttribute('data-plcau'), cu, b);
}, true);

/* Nút Bỏ / Bật lại ở mỗi câu: bỏ = tắt câu khỏi kho (học sinh không gặp nữa, vẫn giữ trong kho để bật lại) */
function mdNutBo(c) {
  return '<button type="button" class="kd-suanut kd-bonut" data-tatcau="' + esc(c.maCau) + '" data-bat="' + (c.bat === false ? '1' : '0') + '">' + (c.bat === false ? '↩ Bật lại' : '🚫 Bỏ') + '</button>';
}
document.addEventListener('click', function (e) {
  var b = e.target && e.target.closest ? e.target.closest('[data-tatcau]') : null;
  if (!b) return;
  e.preventDefault(); e.stopPropagation();
  var ma = b.getAttribute('data-tatcau'), bat = b.getAttribute('data-bat') === '1';
  if (!bat && !confirm('Bỏ câu ' + ma + '? Học sinh sẽ không gặp câu này khi luyện nữa (vẫn giữ trong kho, bật lại được).')) return;
  b.disabled = true;
  call('gvDeTat', [mdToken(), ma, bat]).then(function (r) {
    b.disabled = false;
    var the = b.closest('.kd-cau, .de-gbh, .card');
    if (the) the.classList.toggle('tat', !r.bat);
    b.setAttribute('data-bat', r.bat ? '0' : '1');
    b.textContent = r.bat ? '🚫 Bỏ' : '↩ Bật lại';
    toast(r.bat ? '✅ Đã bật lại câu ' + ma : '🚫 Đã bỏ câu ' + ma);
  }).catch(function (er) { b.disabled = false; toast('⚠️ ' + mdLoi(er)); });
}, true);
document.addEventListener('click', function (e) {
  var b = e.target && e.target.closest ? e.target.closest('[data-suacau]') : null;
  if (!b) return;
  e.preventDefault(); e.stopPropagation();
  mdSuaCau(b.getAttribute('data-suacau'));
}, true);


/* ---------- Ảnh cho câu hỏi: chọn / dán ảnh → thu nhỏ → lưu vào kho ảnh → link ---------- */
function mdThuNho(file) {
  return new Promise(function (ok, loi) {
    if (String(file.type).indexOf('image/') !== 0) { loi(new Error('File không phải ảnh.')); return; }
    var fr = new FileReader();
    fr.onerror = function () { loi(new Error('Không đọc được ảnh.')); };
    fr.onload = function () {
      if (file.type === 'image/gif') { ok({ b64: String(fr.result).split(',')[1], loai: 'image/gif' }); return; }
      var im = new Image();
      im.onerror = function () { loi(new Error('Không mở được ảnh.')); };
      im.onload = function () {
        var max = 1400, k = Math.min(1, max / Math.max(im.width, im.height)), cv = document.createElement('canvas');
        cv.width = Math.round(im.width * k); cv.height = Math.round(im.height * k);
        var g = cv.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, cv.width, cv.height); g.drawImage(im, 0, 0, cv.width, cv.height);
        ok({ b64: cv.toDataURL('image/jpeg', 0.86).split(',')[1], loai: 'image/jpeg' });
      };
      im.src = fr.result;
    };
    fr.readAsDataURL(file);
  });
}
function mdTaiAnh(file) {
  toast('⏳ Đang tải ảnh…');
  return mdThuNho(file).then(function (a) { return call('gvTaiAnhDe', [mdToken(), a.b64, a.loai]); }).then(function (r) { toast('✅ Đã thêm ảnh.'); return r.url; });
}
function mdVeAnh(id) {
  var o = document.querySelector('[data-anhxem="' + id + '"]'), i = document.getElementById(id);
  if (!o || !i) return;
  var ds = i.value.split(/[;\s]+/).filter(function (u) { return /^https?:/i.test(u); });
  o.innerHTML = ds.map(function (u, k) { return '<span class="md-anh1"><img src="' + esc(u) + '" alt=""><button type="button" data-anhxoa="' + id + '" data-k="' + k + '" title="Bỏ ảnh">✕</button></span>'; }).join('');
}
function mdGanAnh(id, url) {
  var el = document.getElementById(id);
  if (!el) return;
  if (el.tagName === 'TEXTAREA') {
    var p = el.selectionEnd != null ? el.selectionEnd : el.value.length, truoc = el.value.slice(0, p), sau = el.value.slice(p);
    var dong = (truoc && !/\n$/.test(truoc) ? '\n' : '') + 'Ảnh: ' + url + (sau && !/^\n/.test(sau) ? '\n' : '');
    el.value = truoc + dong + sau;
    el.selectionStart = el.selectionEnd = (truoc + dong).length; el.focus();
  } else {
    el.value = (el.value.trim() ? el.value.trim() + ' ' : '') + url;
    mdVeAnh(id);
  }
}
var mdAnhDich = '';
document.addEventListener('click', function (e) {
  var b = e.target && e.target.closest ? e.target.closest('[data-anhcho]') : null;
  if (b) {
    mdAnhDich = b.getAttribute('data-anhcho');
    var t = document.getElementById('mdAnhTep');
    if (!t) { t = document.createElement('input'); t.type = 'file'; t.accept = 'image/*'; t.id = 'mdAnhTep'; t.hidden = true; document.body.appendChild(t);
      t.onchange = function () { var f = t.files && t.files[0], d = mdAnhDich; t.value = ''; if (f) mdTaiAnh(f).then(function (u) { mdGanAnh(d, u); }).catch(function (er) { toast('⚠️ ' + mdLoi(er)); }); }; }
    t.click(); return;
  }
  var x = e.target && e.target.closest ? e.target.closest('[data-anhxoa]') : null;
  if (x) {
    var id = x.getAttribute('data-anhxoa'), el = document.getElementById(id), k = Number(x.getAttribute('data-k'));
    if (!el) return;
    el.value = el.value.split(/[;\s]+/).filter(function (u) { return /^https?:/i.test(u); }).filter(function (u, j) { return j !== k; }).join(' ');
    mdVeAnh(id);
  }
});
document.addEventListener('input', function (e) { if (e.target && e.target.id === 'ksAnh') mdVeAnh('ksAnh'); });
document.addEventListener('paste', function (e) {
  var dich = e.target && (e.target.id === 'deChu' || e.target.id === 'ksChu' ? e.target.id : e.target.closest && e.target.closest('.kd-sua-bd') ? 'ksAnh' : '');
  if (!dich && e.target && /^ks/.test(e.target.id || '') && document.getElementById('ksAnh')) dich = 'ksAnh';
  if (!dich) return;
  var it = (e.clipboardData && e.clipboardData.items) || [], f = null;
  for (var i = 0; i < it.length; i++) if (it[i].kind === 'file' && it[i].type.indexOf('image/') === 0) { f = it[i].getAsFile(); break; }
  if (!f) return;
  e.preventDefault();
  mdTaiAnh(f).then(function (u) { mdGanAnh(dich, u); }).catch(function (er) { toast('⚠️ ' + mdLoi(er)); });
});

/* ---------- Tạo đề ngẫu nhiên theo mức ---------- */
var MD_MUC = [
  ['khoidong', '🌱 Khởi động', '80% Dễ · 20% Thử thách'],
  ['vungvang', '🚶 Vững vàng', '60% Dễ + Vừa · 40% Khá'],
  ['tangtoc', '🔥 Tăng tốc', '30% Dễ + Vừa · 50% Khá · 20% Khó'],
  ['chinhphuc', '🏆 Chinh phục', '20% Vừa · 40% Khá · 40% Khó']];
var MD_TEN_DK = { 1: 'Dễ', 2: 'Vừa', 3: 'Khá', 4: 'Khó', 5: 'Rất khó' };
function mdNgauNhien(v, loai, KD) {
  var st = { mon: v.mon || '', so: 10, muc: 'khoidong', ds: [], lan: null, hoc: {} };
  try { (JSON.parse(localStorage.getItem('kd_dahoc_' + v.lop) || '[]') || []).forEach(function (b) { st.hoc[b] = 1; }); } catch (e) { }
  var cayLop = (KD && KD.cay && KD.cay[v.lop]) || {};
  var nhoHoc = function () { try { localStorage.setItem('kd_dahoc_' + v.lop, JSON.stringify(Object.keys(st.hoc))); } catch (e) { } };
  var soHoc = function () { return Object.keys(st.hoc).length; };
  /* chương được tích trọn (mọi bài đều tích) – để giữ cả câu chỉ ghi chương */
  var daHocGui = function () {
    if (!soHoc()) return null;
    var ch = [];
    Object.keys(cayLop).forEach(function (m) { (cayLop[m] || []).forEach(function (c) { if (c.bai.length && c.bai.every(function (b) { return st.hoc[b]; }) && ch.indexOf(c.chuong) < 0) ch.push(c.chuong); }); });
    return { bai: Object.keys(st.hoc), chuong: ch };
  };
  var ov = document.createElement('div');
  ov.className = 'kd-sua-ov';
  ov.innerHTML = '<div class="kd-sua kd-nn"><div class="row"><h3 class="sp" style="margin:0">🎲 Tạo đề ngẫu nhiên</h3><button type="button" class="btn ghost de-nho" data-dong>✕</button></div><div id="kdNNTrong"></div></div>';
  document.body.appendChild(ov);
  ov.addEventListener('click', function (e) { if (e.target === ov || (e.target.hasAttribute && e.target.hasAttribute('data-dong'))) ov.remove(); });
  var o = ov.querySelector('#kdNNTrong');
  var tenMon = function (m) { return m === 'HOA_SINH' ? 'Hoá + Sinh' : m; };
  var phamVi = function () {
    var gop = st.mon === 'HOA_SINH' || st.mon !== v.mon;
    return ['Lớp ' + v.lop, tenMon(st.mon) || 'mọi môn', gop ? '' : (v.bai || v.chuong || ''), loai ? KD_LOAI[loai] || loai : '', soHoc() ? soHoc() + ' bài đã học' : ''].filter(String).join(' · ');
  };
  function chon() {
    if (!v.lop) { o.innerHTML = '<p class="de-loi">Chọn <b>Lớp</b> ở bộ lọc trước nhé.</p>'; return; }
    var mons = [['', '— Mọi môn —'], ['Vật lý', 'Vật lý'], ['Hoá học', 'Hoá học'], ['Sinh học', 'Sinh học'], ['HOA_SINH', 'Hoá + Sinh (hỗn hợp)']];
    o.innerHTML = '<div class="muted small" style="margin:4px 0 10px">Lấy câu trong: <b id="kdNNPv"></b>. Chọn Hoá + Sinh hoặc mọi môn thì lấy cả lớp, không theo chương/bài.</div>' +
      '<div class="kd-nnhang"><label class="de-lb">Môn<select id="kdNNMon" class="inp">' + mons.map(function (m) { return '<option value="' + esc(m[0]) + '"' + (m[0] === st.mon ? ' selected' : '') + '>' + esc(m[1]) + '</option>'; }).join('') + '</select></label>' +
      '</div><div class="de-lb" style="margin-top:10px">Lớp đã học</div>' +
      '<button type="button" class="kd-nnthu" id="kdNNThu"><span id="kdNNTom"></span><span class="kd-nnmui">▾</span></button>' +
      '<div class="kd-nnhop" id="kdNNHop" hidden><div class="muted small" style="margin:2px 0 6px">Tích chương đã học hết; chưa học hết chương thì bấm ▸ để tích từng bài. Không tích gì = lấy mọi bài.</div><div class="kd-nnhoc" id="kdNNHoc"></div></div>' +
      '<div class="de-lb" style="margin-top:10px">Số câu</div><div class="kd-nnso">' + [10, 15, 20, 30].map(function (n) { return '<button type="button" data-so="' + n + '" class="' + (st.so === n ? 'on' : '') + '">' + n + '</button>'; }).join('') +
      '<input id="kdNNSo" class="inp" type="number" min="1" max="100" placeholder="Số khác" value="' + ([10, 15, 20, 30].indexOf(st.so) < 0 ? st.so : '') + '"></div>' +
      '<div class="de-lb" style="margin-top:10px">Độ khó</div><div class="kd-nnmuc">' + MD_MUC.map(function (m) {
        return '<button type="button" data-muc="' + m[0] + '" class="' + (st.muc === m[0] ? 'on' : '') + '"><b>' + m[1] + '</b><span>' + m[2] + '</span></button>';
      }).join('') + '</div>' +
      '<div class="kd-sua-nut"><button type="button" class="btn" id="kdNNLay">🎲 Lấy ngẫu nhiên</button></div>';
    var pv = function () { o.querySelector('#kdNNPv').textContent = phamVi(); };
    var veHoc = function () {
      var moSan = {}, cu = o.querySelector('#kdNNHoc');
      if (cu) Array.prototype.forEach.call(cu.querySelectorAll('details[open] [data-ch]'), function (x) { moSan[x.dataset.ch] = 1; });
      var mons2 = st.mon === 'HOA_SINH' ? ['Hoá học', 'Sinh học'] : st.mon ? [st.mon] : Object.keys(cayLop), co = {}, h = '';
      mons2.forEach(function (m) {
        var chs = (cayLop[m] || []).filter(function (c) { if (co[c.chuong] || !c.bai.length) return false; co[c.chuong] = 1; return true; });
        if (!chs.length) return;
        if (mons2.length > 1) h += '<div class="kd-nnmon">' + esc(m) + '</div>';
        chs.forEach(function (c) {
          var n = c.bai.filter(function (b) { return st.hoc[b]; }).length;
          h += '<details class="kd-nnch"' + ((n && n < c.bai.length) || moSan[c.chuong] ? ' open' : '') + '><summary><label onclick="event.stopPropagation()"><input type="checkbox" data-ch="' + esc(c.chuong) + '"' + (n === c.bai.length ? ' checked' : '') + '> ' + esc(c.chuong) + '</label>' +
            '<span class="kd-nnn">' + (n ? n + '/' + c.bai.length + ' bài · ' : '') + 'chọn bài</span></summary><div class="kd-nnbai">' +
            c.bai.map(function (b) { return '<label><input type="checkbox" data-b="' + esc(b) + '"' + (st.hoc[b] ? ' checked' : '') + '> ' + esc(b) + '</label>'; }).join('') + '</div></details>';
        });
      });
      var o2 = o.querySelector('#kdNNHoc');
      o2.innerHTML = (h || '<div class="muted small">Chưa có chương trình cho lớp này.</div>') + (soHoc() ? '<button type="button" class="kd-nnxoa" id="kdNNXoa">Bỏ tích hết</button>' : '');
      Array.prototype.forEach.call(o2.querySelectorAll('[data-ch]'), function (x) {
        var d = x.closest('details'), bs = d.querySelectorAll('[data-b]'), n = d.querySelectorAll('[data-b]:checked').length;
        x.indeterminate = n > 0 && n < bs.length;
        x.onchange = function () { Array.prototype.forEach.call(bs, function (b) { if (x.checked) st.hoc[b.dataset.b] = 1; else delete st.hoc[b.dataset.b]; }); nhoHoc(); pv(); veHoc(); };
      });
      Array.prototype.forEach.call(o2.querySelectorAll('[data-b]'), function (x) {
        x.onchange = function () { if (x.checked) st.hoc[x.dataset.b] = 1; else delete st.hoc[x.dataset.b]; nhoHoc(); pv(); veHoc(); };
      });
      var xoa = o2.querySelector('#kdNNXoa'); if (xoa) xoa.onclick = function () { st.hoc = {}; nhoHoc(); pv(); veHoc(); };
      var dsCh = [];
      Object.keys(cayLop).forEach(function (m) { (cayLop[m] || []).forEach(function (c) {
        var n = c.bai.filter(function (b) { return st.hoc[b]; }).length;
        if (n && dsCh.indexOf(c.chuong) < 0) dsCh.push(c.chuong.replace(/^Chương\s+([IVXLC]+)\..*$/, 'Chương $1') + (n < c.bai.length ? ' (' + n + '/' + c.bai.length + ' bài)' : ''));
      }); });
      o.querySelector('#kdNNTom').innerHTML = soHoc() ? '📚 <b>' + soHoc() + ' bài</b> · ' + esc(dsCh.slice(0, 4).join(', ') + (dsCh.length > 4 ? '…' : '')) : '📚 Mọi bài <span class="muted">(bấm để chọn chương / bài đã học)</span>';
    };
    pv(); veHoc();
    o.querySelector('#kdNNThu').onclick = function () { var h = o.querySelector('#kdNNHop'); h.hidden = !h.hidden; this.classList.toggle('mo', !h.hidden); };
    o.querySelector('#kdNNMon').onchange = function () { st.mon = this.value; pv(); veHoc(); };
    Array.prototype.forEach.call(o.querySelectorAll('[data-so]'), function (b) {
      b.onclick = function () { st.so = Number(b.dataset.so); o.querySelector('#kdNNSo').value = ''; Array.prototype.forEach.call(o.querySelectorAll('[data-so]'), function (x) { x.classList.toggle('on', x === b); }); };
    });
    o.querySelector('#kdNNSo').oninput = function () { var n = Math.floor(Number(this.value)); if (n > 0) { st.so = Math.min(100, n); Array.prototype.forEach.call(o.querySelectorAll('[data-so]'), function (x) { x.classList.remove('on'); }); } };
    Array.prototype.forEach.call(o.querySelectorAll('[data-muc]'), function (b) {
      b.onclick = function () { st.muc = b.dataset.muc; Array.prototype.forEach.call(o.querySelectorAll('[data-muc]'), function (x) { x.classList.toggle('on', x === b); }); };
    });
    o.querySelector('#kdNNLay').onclick = lay;
  }
  function locGui() { var gop = st.mon === 'HOA_SINH' || st.mon !== v.mon; return { lop: v.lop, mon: st.mon, chuong: gop ? '' : v.chuong, bai: gop ? '' : v.bai, loai: loai || '', daHoc: daHocGui() }; }
  function lay() {
    o.innerHTML = '<div class="spin">Đang bốc câu…</div>';
    call('gvDeNgauNhien', [mdToken(), locGui(), st.so, st.muc]).then(function (r) { st.lan = r; st.ds = r.ds; xem(); })
      .catch(function (e) { o.innerHTML = '<p class="de-loi">⚠️ ' + esc(mdLoi(e)) + '</p><div class="kd-sua-nut"><button type="button" class="btn ghost" id="kdNNLai">‹ Chọn lại</button></div>'; o.querySelector('#kdNNLai').onclick = chon; });
  }
  function xem() {
    var r = st.lan, dem = {};
    st.ds.forEach(function (c) { var k = MD_TEN_DK[Number(c.doKho) || 1]; dem[k] = (dem[k] || 0) + 1; });
    var mucTen = MD_MUC.filter(function (m) { return m[0] === st.muc; })[0][1];
    o.innerHTML = '<div class="kd-nnhead"><b>' + esc(mucTen) + '</b> · ' + st.ds.length + ' câu · ' + esc(phamVi()) + '</div>' +
      '<div class="kd-nnchia">' + Object.keys(MD_TEN_DK).map(function (k) { var t = MD_TEN_DK[k]; return dem[t] ? '<span class="kd-nndk dk' + k + '">' + t + ': ' + dem[t] + '</span>' : ''; }).join('') + '</div>' +
      (r.bao && r.bao.length ? '<div class="kd-nnbao">⚠️ ' + r.bao.map(esc).join('<br>⚠️ ') + '</div>' : '') +
      '<div class="kd-nnds">' + st.ds.map(function (c, i) {
        return '<div class="kd-nnc" data-i="' + i + '"><div class="kd-nnso1">' + (i + 1) + '</div><div class="sp">' +
          mdTheCau(c, false).replace(/<input type="checkbox"[^>]*>/, '').replace(/^<label class="kd-cau/, '<div class="kd-cau kd-cau-kn').replace(/<\/label>$/, '</div>') +
          '</div><button type="button" class="btn ghost de-nho" data-doi="' + i + '" title="Đổi sang câu khác cùng độ khó">🔄 Đổi</button></div>';
      }).join('') + '</div>' +
      '<div class="kd-nnluu"><input id="kdNNTen" class="inp" maxlength="120" placeholder="Tên bộ đề" value="' + esc(mucTen.replace(/^\S+\s/, '') + ' – Lớp ' + v.lop + ' – ' + (tenMon(st.mon) || 'KHTN')) + '">' +
      '<button type="button" class="btn ghost" id="kdNNLai">‹ Chọn lại</button><button type="button" class="btn ghost" id="kdNNBoc">🎲 Bốc lại cả lượt</button><button type="button" class="btn" id="kdNNTao">💾 Tạo bộ đề</button></div>';
    if (typeof deTypeset === 'function') deTypeset(o);
    o.querySelector('#kdNNLai').onclick = chon;
    o.querySelector('#kdNNBoc').onclick = lay;
    Array.prototype.forEach.call(o.querySelectorAll('[data-doi]'), function (b) {
      b.onclick = function () {
        var i = Number(b.dataset.doi), c = st.ds[i]; b.disabled = true; b.textContent = '…';
        call('gvDeNgauNhien', [mdToken(), locGui(), 1, st.muc, { tru: st.ds.map(function (x) { return x.maCau; }), doKho: Number(c.doKho) || 1 }])
          .then(function (k) { st.ds[i] = k.cau; xem(); }, function (e) { b.disabled = false; b.textContent = '🔄 Đổi'; toast('⚠️ ' + mdLoi(e)); });
      };
    });
    o.querySelector('#kdNNTao').onclick = function () {
      var ten = o.querySelector('#kdNNTen').value.trim(), b = this;
      if (!ten) { toast('Hãy đặt tên bộ đề.'); return; }
      b.disabled = true;
      var mon = st.mon === 'HOA_SINH' ? 'Hoá học + Sinh học' : st.mon;
      call('gvBoDeLuu', [mdToken(), ten, v.lop, mon, st.ds.map(function (c) { return c.maCau; })]).then(function (r) {
        toast('✅ Đã tạo bộ đề ' + r.ma + ' (' + r.so + ' câu). Xem ở mục Bộ đề.'); ov.remove();
      }, function (e) { b.disabled = false; toast('⚠️ ' + mdLoi(e)); });
    };
  }
  chon();
}

/* ---------- In bộ đề: logo đầu trang, logo chìm, ô tên – lớp – thời gian ---------- */
function mdInBoDe(bd, cua) {
  var w = cua || window.open('', '_blank');
  if (!w) { toast('Trình duyệt chặn cửa sổ in.'); return; }
  var url = function (u) { try { return new URL(u, document.baseURI).href; } catch (e) { return u; } };
  var dap = function (c) { return c.loai === 'DS1' ? (c.dapAn === 'Đ' ? 'Đúng' : 'Sai') : c.loai === 'DS' ? String(c.dapAn).split('').map(function (x, k) { return 'abcd'[k] + ')' + x; }).join(' ') : c.dapAn; };
  var cauHtml = function (c, i) {
    var h = '<div class="cau"><div class="de"><b>Câu ' + (i + 1) + '.</b> ' + deHtml(c.de) + '</div>';
    if (c.anh) h += '<div class="anh">' + String(c.anh).split(';').filter(String).map(function (u) { return '<img src="' + esc(url(u)) + '" alt="">'; }).join('') + '</div>';
    if (c.loai === 'TN' && c.luaChon && c.luaChon.length) {
      var dai = Math.max.apply(null, c.luaChon.map(function (o) { return String(o).length; })), cot = dai <= 18 ? 4 : dai <= 40 ? 2 : 1;
      h += '<div class="lc c' + cot + '">' + c.luaChon.map(function (o, k) { return '<div><b>' + 'ABCD'[k] + '.</b> ' + deHtml(o) + '</div>'; }).join('') + '</div>';
    } else if (c.loai === 'DS' && c.luaChon) {
      h += '<table class="ds"><tr><th></th><th>Đúng</th><th>Sai</th></tr>' + c.luaChon.map(function (o, k) { return '<tr><td><b>' + 'abcd'[k] + ')</b> ' + deHtml(o) + '</td><td class="o"></td><td class="o"></td></tr>'; }).join('') + '</table>';
    } else if (c.loai === 'DS1') {
      h += '<div class="ds1"><span><i class="hop"></i>Đúng</span><span><i class="hop"></i>Sai</span></div>';
    } else if (c.loai === 'TLN') {
      h += '<div class="tl">Trả lời: <span class="cham"></span></div>';
    } else if (c.loai === 'GHEP' && c.luaChon && c.luaChon.trai) {
      h += '<table class="ds"><tr><th>Cột 1</th><th>Cột 2</th></tr>' + c.luaChon.trai.map(function (o, k) { return '<tr><td><b>' + (k + 1) + '.</b> ' + deHtml(o) + '</td><td>' + (c.luaChon.phai[k] == null ? '' : '<b>' + 'abcdefghij'[k] + ')</b> ' + deHtml(c.luaChon.phai[k])) + '</td></tr>'; }).join('') + '</table><div class="tl">Ghép: <span class="cham"></span></div>';
    } else if (c.loai === 'SAPXEP' && Array.isArray(c.luaChon)) {
      h += '<div class="lc c1">' + c.luaChon.map(function (o, k) { return '<div><b>' + 'abcdefghij'[k] + ')</b> ' + deHtml(o) + '</div>'; }).join('') + '</div><div class="tl">Thứ tự đúng: <span class="cham"></span></div>';
    }
    return h + '</div>';
  };
  var dem = '<table class="trang"><thead><tr><td><div class="dem-tren"></div></td></tr></thead><tfoot><tr><td><div class="dem-duoi"></div></td></tr></tfoot><tbody><tr><td>';
  var mon = bd.mon ? esc(bd.mon) : 'KHTN', lop = bd.lop ? 'Lớp ' + esc(bd.lop) : '';
  var dau = '<header><img class="logo" src="' + url('anh/vlsn-logo-ngang.png') + '" alt="Vật Lý Siêu Nhẩm"><div class="ttin"><div class="ten">' + esc(bd.ten) + '</div><div class="phu">' +
    [mon, lop, bd.cau.length + ' câu'].filter(String).join(' · ') + '</div></div></header>' +
    '<div class="dien"><div class="o1">Họ và tên: <span class="cham"></span></div><div class="o2">Lớp: <span class="cham"></span></div>' +
    '<div class="o3">Thời gian làm bài: <span class="cham ngan"></span> phút</div></div>';
  w.document.write('<!DOCTYPE html><html lang="vi"><head><meta charset="utf-8"><title>' + esc(bd.ten) + '</title><style>' +
    '@page{size:A4;margin:0}table.trang{width:100%;border-collapse:collapse}table.trang>thead td,table.trang>tfoot td{padding:0}.dem-tren{height:13mm}.dem-duoi{height:14mm}@media print{body{margin:0 auto!important;padding:0 14mm!important;max-width:none!important}}*{box-sizing:border-box}html{-webkit-print-color-adjust:exact;print-color-adjust:exact}' +
    'body{font:13.5pt/1.45 "Times New Roman",serif;color:#111;max-width:780px;margin:18px auto;padding:0 10px}' +
    '.chim{position:fixed;left:50%;top:52%;width:62%;max-width:480px;transform:translate(-50%,-50%);opacity:.07;z-index:-1;pointer-events:none}' +
    'header{display:flex;align-items:center;gap:18px;border-bottom:2.5px solid #2a8540;padding-bottom:8px}header .logo{height:58px;width:auto}' +
    '.ttin{flex:1;text-align:right}.ttin .ten{font-size:17pt;font-weight:700;color:#1d5e2d;line-height:1.2}.ttin .phu{font-size:11pt;color:#555;margin-top:2px}' +
    '.dien{display:grid;grid-template-columns:1.6fr 1fr 1.25fr;gap:14px;margin:12px 0 16px;font-size:12.5pt}.dien>div{display:flex;align-items:flex-end;white-space:nowrap}' +
    '.cham{flex:1;border-bottom:1.5px dotted #333;min-width:40px;height:1.1em;margin:0 4px}.cham.ngan{flex:0 0 46px}' +
    '.cau{margin:0 0 11px;break-inside:avoid;page-break-inside:avoid}.de{margin-bottom:3px}.de b{color:#1d5e2d}' +
    '.lc{display:grid;gap:2px 16px;padding-left:22px}.lc.c4{grid-template-columns:repeat(4,1fr)}.lc.c2{grid-template-columns:repeat(2,1fr)}.lc.c1{grid-template-columns:1fr}' +
    '.anh{padding-left:22px;margin:4px 0}.anh img{max-width:300px;max-height:200px;margin-right:10px}' +
    'table.ds{border-collapse:collapse;margin-left:22px;width:calc(100% - 22px)}table.ds th,table.ds td{border:1px solid #999;padding:2px 8px}table.ds th{font-size:11pt;font-weight:600;background:#f1f6f2}table.ds td.o{width:52px}' +
    '.ds1{padding-left:22px;display:flex;gap:28px}.ds1 span{display:inline-flex;align-items:center;gap:7px}.tl{padding-left:22px;display:flex;align-items:flex-end}.hop{display:inline-block;width:14px;height:14px;border:1.5px solid #333;flex:none}' +
    '.tl .cham{max-width:260px}h2{color:#1d5e2d;text-align:center;margin:0 0 10px}.dapan{display:grid;grid-template-columns:repeat(5,1fr);gap:4px 12px;font-size:12.5pt}' +
    'footer{margin-top:18px;text-align:center;font-size:10pt;color:#777}.ghichu{text-align:center;font-size:10pt;color:#777;font-style:italic;margin-top:4px}' +
    '</style></head><body><img class="chim" src="' + url('anh/vlsn-logo-tron.png') + '" alt="">' + dem + dau +
    bd.cau.map(cauHtml).join('') + '<footer>— Hết —</footer>' +
    '</td></tr></tbody></table>' + (bd.khongDapAn ? '<div class="ghichu">' + esc(bd.khongDapAn) + '</div></bo' + 'dy></ht' + 'ml>' : '<div style="page-break-before:always"></div>' + dem + '<header><img class="logo" src="' + url('anh/vlsn-logo-ngang.png') + '" alt=""><div class="ttin"><div class="ten">Đáp án – ' + esc(bd.ten) + '</div></div></header><div style="height:12px"></div>' +
    '<div class="dapan">' + bd.cau.map(function (c, i) { return '<div><b>' + (i + 1) + '.</b> ' + esc(dap(c)) + '</div>'; }).join('') + '</div></td></tr></tbody></table></bo' + 'dy></ht' + 'ml>'));
  w.document.close();
  /* đợi ảnh (logo) tải xong rồi mới in */
  var imgs = Array.prototype.slice.call(w.document.images), con = imgs.length, daIn = false;
  var inNgay = function () { if (daIn) return; daIn = true; w.focus(); w.print(); };
  if (!con) inNgay();
  imgs.forEach(function (im) { if (im.complete) { if (!--con) inNgay(); } else im.onload = im.onerror = function () { if (!--con) inNgay(); }; });
  setTimeout(inNgay, 3000);
}

/* ---------- Chương còn thiếu câu (mục tiêu 100 câu / chương / môn / lớp) ---------- */
var MD_MUC_TIEU = 100;
function mdVeThieu(el, KD) {
  var cay = (KD && KD.cay) || {}, dem = (KD && KD.dem) || {}, ds = [], tong = 0, du = 0;
  ['6', '7', '8', '9'].forEach(function (l) {
    var mons = Object.keys(cay[l] || {}), chung = {};
    /* chương chung cả 3 môn (Mở đầu): đếm gộp, hiện 1 lần */
    mons.forEach(function (m) { (cay[l][m] || []).forEach(function (c) { chung[c.chuong] = (chung[c.chuong] || 0) + 1; }); });
    var daCo = {};
    mons.forEach(function (m) {
      (cay[l][m] || []).forEach(function (c) {
        var gop = chung[c.chuong] > 1;
        if (gop && daCo[c.chuong]) return;
        daCo[c.chuong] = 1;
        var n = gop ? mons.reduce(function (t, m2) { return t + (Number(dem[[l, m2, c.chuong].join('|')]) || 0); }, 0) : Number(dem[[l, m, c.chuong].join('|')]) || 0;
        tong++;
        if (n >= MD_MUC_TIEU) { du++; return; }
        ds.push({ lop: l, mon: m, monHien: gop ? 'KHTN' : m, chuong: c.chuong, n: n });
      });
    });
  });
  var hop = document.createElement('div');
  hop.className = 'card kd-thieu';
  if (!tong) return;
  var theoLop = {};
  ds.forEach(function (x) { (theoLop[x.lop] = theoLop[x.lop] || []).push(x); });
  hop.innerHTML = '<details' + (ds.length ? '' : '') + '><summary><b>📊 Chương còn thiếu câu</b> <span class="muted small">mục tiêu ' + MD_MUC_TIEU + ' câu / chương · ' + du + '/' + tong + ' chương đã đủ</span>' +
    (ds.length ? '<span class="kd-thieuso">' + ds.length + ' chương thiếu</span>' : '<span class="kd-thieuso du">Đủ hết 🎉</span>') + '</summary>' +
    '<div class="kd-thieuds">' + Object.keys(theoLop).map(function (l) {
      var cs = theoLop[l], thieu = cs.reduce(function (t, x) { return t + MD_MUC_TIEU - x.n; }, 0);
      return '<div class="kd-thieulop"><div class="kd-thieuh">Lớp ' + l + ' <span class="muted small">· ' + cs.length + ' chương thiếu, cần thêm ' + thieu + ' câu</span></div>' + cs.map(function (x) {
        var pt = Math.round(x.n * 100 / MD_MUC_TIEU);
        return '<button type="button" class="kd-thieuc" data-lop="' + esc(x.lop) + '" data-mon="' + esc(x.mon) + '" data-ch="' + esc(x.chuong) + '" title="Bấm để chọn chương này ở ô thêm câu">' +
          '<span class="kd-thieumon m' + (x.monHien === 'Vật lý' ? 'l' : x.monHien === 'Hoá học' ? 'h' : x.monHien === 'Sinh học' ? 's' : 'c') + '">' + esc(x.monHien) + '</span>' +
          '<span class="kd-thieuten">' + esc(x.chuong) + '</span>' +
          '<span class="kd-thieubar"><i style="width:' + pt + '%"></i></span><span class="kd-thieun"><b>' + x.n + '</b>/' + MD_MUC_TIEU + ' · thiếu ' + (MD_MUC_TIEU - x.n) + '</span></button>';
      }).join('') + '</div>';
    }).join('') + '</div></details>';
  var dau = el.querySelector('.de-kho') || el;
  dau.insertBefore(hop, dau.firstChild);
  Array.prototype.forEach.call(hop.querySelectorAll('[data-ch]'), function (b) {
    b.onclick = function () {
      var lop = $('kdTLop'), mon = $('kdTMon'), ch = $('kdTChuong');
      if (!lop) return;
      lop.value = b.dataset.lop; lop.onchange();
      mon.value = b.dataset.mon; mon.onchange();
      ch.value = b.dataset.ch; ch.onchange();
      lop.closest('.card').scrollIntoView({ behavior: 'smooth', block: 'start' });
      toast('Đã chọn ' + 'Lớp ' + b.dataset.lop + ' · ' + b.dataset.ch + ' ở ô thêm câu');
    };
  });
}

/* Giao đề: loại bài và cột điểm để dán vào Sheet lớp (beta, 31/12). Thầy cô dán cột họ tên của Sheet, app trả điểm đúng thứ tự đó. */
var KD_LOAIBAI = { btvn: 'Bài tập về nhà', kt15: 'Kiểm tra 15 phút', kt50: 'Kiểm tra 50 phút' };
function kdGonTen_(t) { return String(t || '').normalize('NFC').toLowerCase().replace(/\s+/g, ' ').trim(); }
/** BTVN ra phần trăm; kiểm tra ra thang 10, số lẻ viết dạng =85/10 để Sheet không đổi thành ngày. Hàm thuần. */
function kdOSheet_(diem, loai) {
  if (diem == null) return '';
  if (loai !== 'kt15' && loai !== 'kt50') return Math.round(diem * 10) + '%';
  return diem % 1 ? '=' + Math.round(diem * 10) + '/10' : String(diem);
}
function kdCotDiem_(dsTen, em, loai) {
  var theo = {}, trung = {}, thieu = [], dung = {};
  em.forEach(function (e) { var t = kdGonTen_(e.ten); if (theo[t]) trung[t] = 1; theo[t] = e; });
  var cot = dsTen.map(function (ten) {
    var t = kdGonTen_(ten), e = theo[t];
    if (!e || trung[t]) { if (t) thieu.push(ten.trim()); return ''; }
    dung[t] = 1;
    return kdOSheet_(e.diemCao, loai);
  });
  return { cot: cot, khongKhop: thieu, sot: em.filter(function (e) { return e.diemCao != null && !dung[kdGonTen_(e.ten)]; }).map(function (e) { return e.ten; }) };
}
function kdCotSheet_(the, k) {
  the.insertAdjacentHTML('beforeend', '<div style="margin-top:10px"><b>🧾 Cột điểm để dán vào Sheet lớp</b>' +
    '<div class="muted small">Chép cột họ tên trong Sheet (từ em đầu đến em cuối), dán vào ô dưới, rồi bấm nút. Dán kết quả vào ô đầu của cột điểm. Nhiều lớp thì làm từng lớp.</div>' +
    '<textarea class="inp" id="kdCotTen" rows="4" placeholder="Dán cột họ tên ở đây"></textarea>' +
    '<button type="button" class="btn ghost de-nho" id="kdCotChep">📋 Chép cột điểm</button><div class="small" id="kdCotBao"></div></div>');
  $('kdCotChep').onclick = function () {
    var ds = $('kdCotTen').value.replace(/\r/g, '').replace(/\n+$/, '').split('\n');
    if (!ds.join('').trim()) { toast('Dán cột họ tên trước đã.'); return; }
    var r = kdCotDiem_(ds, k.em, k.loai);
    mdChepChu(r.cot.join('\n'), function (ok) { toast(ok ? '📋 Đã chép ' + r.cot.filter(String).length + ' điểm.' : 'Không chép được.'); });
    $('kdCotBao').innerHTML = (r.khongKhop.length ? '<div>⚠️ Để trống vì không khớp tên: ' + esc(r.khongKhop.join(', ')) + '</div>' : '') +
      (r.sot.length ? '<div>⚠️ Có điểm nhưng không thấy trong cột đã dán: ' + esc(r.sot.join(', ')) + '</div>' : '') + '<div class="muted">Ô trống = em chưa làm. Ô Sheet đã có điểm thì cô xem lại trước khi dán đè.</div>';
  };
}
function kdGhiSheet_(the, k) {
  var thang = String(k.taoLuc || '').slice(0, 7);
  the.insertAdjacentHTML('beforeend', '<div style="margin-top:10px"><b>📤 Ghi thẳng vào Sheet lớp</b><div class="de-hang">' +
    '<label class="de-lb"><span>Loại bài</span><select class="inp" id="kdGSLoai">' + Object.keys(KD_LOAIBAI).map(function (x) { return '<option value="' + x + '"' + (x === k.loai ? ' selected' : '') + '>' + KD_LOAIBAI[x] + '</option>'; }).join('') + '</select></label>' +
    '<label class="de-lb"><span>Lấy điểm</span><select class="inp" id="kdGSLay"><option value="dau">Lần làm đầu tiên</option><option value="cao"' + (k.layDiem === 'cao' || !k.layDiem ? ' selected' : '') + '>Lần điểm cao nhất</option><option value="tb"' + (k.layDiem === 'tb' ? ' selected' : '') + '>Trung bình các lần</option></select></label>' +
    '<label class="de-lb"><span>Tháng</span><input type="month" class="inp" id="kdGSThang" value="' + thang + '"></label>' +
    '<label class="de-lb"><span>Cột số</span><input type="number" min="1" class="inp" id="kdGSSo" placeholder="Tự tính theo tuần"></label></div>' +
    '<button type="button" class="btn ghost de-nho" id="kdGSXem">👀 Xem trước</button> <button type="button" class="btn de-nho" id="kdGSGhi" hidden>📤 Ghi vào Sheet</button><div class="small" id="kdGSBao"></div></div>');
  function chay(thu) {
    var so = Number($('kdGSSo').value) || 0;
    $('kdGSBao').textContent = thu ? 'Đang xem…' : 'Đang ghi…';
    $('kdGSGhi').disabled = true;
    call('gvGiaoDeGhiSheet', [mdToken(), k.ma, $('kdGSLoai').value, $('kdGSThang').value, so, thu, $('kdGSLay').value]).then(function (r) {
      var coGhi = false;
      $('kdGSBao').innerHTML = r.lop.map(function (l) {
        if (l.loi) return '<div>⚠️ <b>' + esc(l.lop) + '</b>: ' + esc(l.loi) + '</div>';
        if (l.ghi.length) coGhi = true;
        return '<div style="margin-top:6px"><b>' + esc(l.lop) + ' · ' + esc(r.tab) + ' · cột ' + l.n + (l.cach ? ' · ' + esc(l.cach) : '') + (l.ghiChu ? ' (' + esc(l.ghiChu) + ')' : '') + '</b><div>' + (thu ? 'Sẽ ghi ' : '✅ Đã ghi ') + l.ghi.length + ' em' + (l.ghi.length ? ': ' + esc(l.ghi.join('; ')) : '') + '</div>' +
          (l.coSan.length ? '<div>Ô đã có điểm, giữ nguyên: ' + esc(l.coSan.join('; ')) + '</div>' : '') +
          (l.khongKhop.length ? '<div>⚠️ Không khớp tên: ' + esc(l.khongKhop.join(', ')) + '</div>' : '') + '</div>';
      }).join('') || 'Chưa em nào làm bài.';
      $('kdGSGhi').hidden = !(thu && coGhi); $('kdGSGhi').disabled = false;
    }, function (e) { $('kdGSBao').textContent = '⚠️ ' + (e && e.message || e); $('kdGSGhi').hidden = true; });
  }
  $('kdGSXem').onclick = function () { chay(true); };
  $('kdGSGhi').onclick = function () { chay(false); };
  ['kdGSLoai', 'kdGSLay', 'kdGSThang', 'kdGSSo'].forEach(function (id) { $(id).onchange = function () { $('kdGSGhi').hidden = true; }; });
}
