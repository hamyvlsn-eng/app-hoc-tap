/* ---------- Trò chuyện nhóm lớp (tiền tố ct-), cô My yêu cầu 2/1/2027. Chỉ bản beta.
   Học sinh: màn Lớp → thanh bên phải "Vào trò chuyện nhóm". Giáo viên: Công cụ khác → Trò chuyện lớp.
   Máy chủ: supabase/functions/api/chat.mjs + ma-nguon/ModChat.gs ---------- */
var CHAT_MO = true;   /* lên chính thức 1.30.0 */

var CHAT = (function () {
  var P = null;

  function gioChu(ms) {
    var d = new Date(ms), nay = new Date(), h = ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2);
    return d.toDateString() === nay.toDateString() ? h : h + ' ' + d.getDate() + '/' + (d.getMonth() + 1);
  }
  function loi(e) { toast((e && e.message) || String(e)); }
  function soChu(n) { return n > 9 ? '9+' : '+' + n; }
  function ai(gv) { return gv ? 'GV_' + String(GVS.tk || '').split('.')[0] : String(S.data && S.data.hs && S.data.hs.ma || ''); }
  function daDoc(gv) { return doc('ct_doc_' + ai(gv)) || {}; }
  function ghiDoc(r) {
    if (r.khoa || !r.tin.length) return;
    var o = daDoc(P.gv), id = Math.max.apply(null, r.tin.map(function (t) { return t.id; }));
    if (id > (o[r.lop] || 0)) { o[r.lop] = id; luu('ct_doc_' + ai(P.gv), o); }
  }
  function dong() {
    if (!P) return;
    clearInterval(P.hen); P.nen.remove(); var sau = P.sau; P = null;
    if (sau) sau();
    demLuc = 0; mepHs();
  }
  /* lần đầu học sinh vào nhóm: đọc quy định rồi mới vào */
  function hoiLuat(tiep) {
    var n = document.createElement('div');
    n.className = 'ct-nen ct-giua';
    n.innerHTML = '<div class="ct-luat" role="dialog" aria-modal="true"><div class="ct-luat-ic">🤝</div><h3>Khu vực cộng đồng</h3>' +
      '<p>Các em không nhắn tin không phù hợp, không dùng nội dung, ngôn ngữ không phù hợp với lớp nhé.</p>' +
      '<p class="ct-bao">Bạn nào vi phạm sẽ bị trừ 100 EXP.</p><button type="button">Em đã hiểu</button></div>';
    n.onclick = function (e) { if (e.target === n) n.remove(); };
    n.querySelector('button').onclick = function () { luu('ct_luat_' + ai(false), 1); n.remove(); tiep(); };
    document.body.appendChild(n);
  }
  function mo(tuy) {
    if (!tuy.gv && !doc('ct_luat_' + ai(false))) { hoiLuat(function () { mo(tuy); }); return; }
    dong();
    var n = document.createElement('div');
    n.className = 'ct-nen';
    n.innerHTML = '<div class="ct-bang" role="dialog" aria-modal="true"><div class="ct-dau"><b>💬 Trò chuyện nhóm</b><button type="button" class="ct-x" aria-label="Đóng">✕</button></div>' +
      '<div class="ct-lop"></div><div class="ct-ds"><div class="ct-trong">Đang tải…</div></div>' +
      '<div class="ct-go"><button type="button" class="ct-anh" aria-label="Gửi ảnh">📷</button><input type="file" accept="image/*" class="ct-tep" hidden>' +
      '<textarea rows="2" maxlength="500" placeholder="Hỏi bài hoặc trả lời bạn…"></textarea><button type="button" class="ct-gui">Gửi</button></div></div>';
    document.body.appendChild(n);
    P = { nen: n, gv: !!tuy.gv, tk: tuy.tk, lop: tuy.lop || '', sau: tuy.sau, chu: '', anhChu: '', ban: false, du: null };
    n.onclick = function (e) { if (e.target === n) dong(); };
    n.querySelector('.ct-x').onclick = dong;
    var tep = n.querySelector('.ct-tep'), o = n.querySelector('textarea');
    n.querySelector('.ct-anh').onclick = function () { tep.click(); };
    tep.onchange = function () { var f = tep.files && tep.files[0]; tep.value = ''; if (f) guiAnh(f); };
    n.querySelector('.ct-gui').onclick = function () { gui(o.value, ''); };
    n.querySelector('.ct-ds').onclick = bam;
    tai();
    P.hen = setInterval(function () { if (!document.hidden) tai(); }, 5000);
  }
  function fn(ten) { return (P.gv ? 'gvChat' : 'modChat') + ten; }
  function tai() {
    if (!P || P.ban) return;
    var p = P, lop = p.lop;
    p.ban = true;
    call(fn('Xem'), [p.tk, lop]).then(function (r) { p.ban = false; if (P === p && lop === p.lop) ve(r); }, function (e) {
      p.ban = false;
      if (P === p && !p.du) p.nen.querySelector('.ct-ds').innerHTML = '<div class="ct-trong">' + esc((e && e.message) || 'Không tải được, đang thử lại…') + '</div>';
    });
  }
  function ve(r) {
    var p = P, ds = p.nen.querySelector('.ct-ds'), thanh = p.nen.querySelector('.ct-lop');
    p.du = r; p.lop = r.lop;
    ghiDoc(r);
    p.nen.querySelector('.ct-dau b').textContent = '💬 Nhóm ' + r.lop;
    var lopChu = r.cacLop.length > 1 ? r.cacLop.map(function (l) { return '<button type="button" data-l="' + esc(l) + '" class="' + (l === r.lop ? 'on' : '') + '">' + esc(l) + '</button>'; }).join('') : '';
    if (thanh.dataset.chu !== lopChu) {
      thanh.dataset.chu = lopChu; thanh.innerHTML = lopChu; thanh.style.display = lopChu ? '' : 'none';
      Array.prototype.forEach.call(thanh.children, function (b) { b.onclick = function () { p.lop = b.dataset.l; p.du = null; p.chu = ''; p.ban = false; ds.innerHTML = '<div class="ct-trong">Đang tải…</div>'; tai(); }; });
    }
    p.nen.querySelector('.ct-go').style.display = r.khoa ? 'none' : '';
    var h = r.khoa ? '<div class="ct-trong">🔒 ' + esc(r.khoa) + '</div>' : !r.tin.length ? '<div class="ct-trong">Nhóm chưa có tin nào. Em hỏi bài đầu tiên nhé!</div>' : r.tin.map(motTin).join('');
    var so = h.replace(/ src="[^"]*"/g, '');
    if (so === p.chu) return;
    var oDay = !p.chu || ds.scrollHeight - ds.scrollTop - ds.clientHeight < 80;
    p.chu = so; ds.innerHTML = h;
    if (oDay) {
      ds.scrollTop = ds.scrollHeight;
      Array.prototype.forEach.call(ds.querySelectorAll('img'), function (i) { i.onload = function () { ds.scrollTop = ds.scrollHeight; }; });
    }
  }
  function motTin(t) {
    var viec = '';
    if (P.gv) {
      if (t.bao.length) viec += '<span class="ct-bao">🚩 ' + esc(t.bao.join(', ')) + ' báo cáo</span><button type="button" data-v="bo">Bỏ qua</button>';
      if (!t.gv) viec += t.tru ? '<span class="ct-bao">Đã trừ ' + t.tru + ' EXP</span><button type="button" data-v="hoan">Hoàn EXP</button>' : '<button type="button" data-v="tru">Ẩn + trừ 100 EXP</button>';
      if (!t.tru) viec += t.an ? '<button type="button" data-v="hien">Hiện lại</button>' : '<button type="button" data-v="an">Ẩn</button>';
    } else if (!t.gv && !t.minh) {
      viec = t.daBao ? '<span>Đã báo cô</span>' : '<button type="button" data-v="bao">🚩 Báo cáo</button>';
    }
    return '<div class="ct-tin' + (t.minh ? ' minh' : '') + (t.gv ? ' gv' : '') + (t.an ? ' an' : '') + '" data-id="' + t.id + '">' +
      '<div class="ct-ten">' + (t.gv ? '👩‍🏫 ' : '') + esc(t.ten) + ' · ' + gioChu(t.luc) + (t.an ? ' · đã ẩn' : '') + '</div>' +
      '<div class="ct-bong">' + esc(t.noi) + (t.anh ? '<a href="' + esc(t.anh) + '" target="_blank" rel="noopener"><img src="' + esc(t.anh) + '" alt="Ảnh bạn gửi"></a>' : '') + '</div>' +
      (viec ? '<div class="ct-viec">' + viec + '</div>' : '') + '</div>';
  }
  function bam(e) {
    var b = e.target.closest && e.target.closest('button[data-v]'); if (!b || !P) return;
    var p = P, v = b.dataset.v, id = Number(b.closest('.ct-tin').dataset.id), t = p.du.tin.filter(function (x) { return x.id === id; })[0];
    var hoi = v === 'bao' ? 'Báo cô tin này có từ ngữ chưa phù hợp?' : v === 'tru' ? 'Ẩn tin và trừ 100 EXP của ' + t.ten + '?' : v === 'hoan' ? 'Hoàn lại EXP cho ' + t.ten + '?' : '';
    if (hoi && !confirm(hoi)) return;
    var ten = { bao: 'Bao', bo: 'Bo', an: 'An', hien: 'An', tru: 'Tru', hoan: 'Tru' }[v];
    var them = v === 'an' ? [true] : v === 'hien' ? [false] : v === 'tru' ? [false] : v === 'hoan' ? [true] : [];
    b.disabled = true;
    call(fn(ten), [p.tk, id].concat(them)).then(function (r) {
      if (P !== p) return;
      if (v === 'bao') { toast('Đã báo cô. Cảm ơn em.'); tai(); return; }
      if (v === 'tru') toast('Đã trừ ' + r.so + ' EXP.');
      if (v === 'hoan') toast('Đã hoàn ' + r.so + ' EXP. Tin vẫn ẩn, cần thì bấm Hiện lại.');
      if (r.lop === p.lop) { p.chu = ''; ve(r); }
    }, function (x) { b.disabled = false; loi(x); });
  }
  function gui(chu, anh) {
    var p = P; if (!p) return;
    var o = p.nen.querySelector('textarea'), nut = p.nen.querySelector('.ct-gui');
    chu = String(chu || '').trim();
    if (!chu && !anh) return;
    nut.disabled = true;
    call(fn('Gui'), [p.tk, p.lop, chu, anh]).then(function (r) {
      nut.disabled = false; if (P !== p) return;
      if (o.value.trim() === chu) o.value = '';
      if (r.lop === p.lop) { p.chu = ''; ve(r); }
    }, function (e) { nut.disabled = false; loi(e); });
  }
  function guiAnh(f) {
    var url = URL.createObjectURL(f), img = new Image();
    img.onload = function () {
      var k = Math.min(1, 1280 / Math.max(img.width, img.height)), c = document.createElement('canvas');
      c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      if (confirm('Gửi ảnh này vào nhóm lớp?')) gui(P ? P.nen.querySelector('textarea').value : '', c.toDataURL('image/jpeg', 0.8));
    };
    img.onerror = function () { URL.revokeObjectURL(url); toast('Không đọc được ảnh này.'); };
    img.src = url;
  }

  var demLuc = 0, demSo = 0, demAi = '';
  function veSo() {
    var b = document.getElementById('ctMep'); if (!b) return;
    var s = b.querySelector('.ct-so');
    s.textContent = demSo ? soChu(demSo) : ''; s.style.display = demSo ? '' : 'none';
  }
  function hoiMoi() {
    if (P || document.hidden || !document.getElementById('ctMep')) return;
    if (demAi === ai(false) && Date.now() - demLuc < 20000) return;
    var ma = demAi = ai(false); demLuc = Date.now();
    call('modChatMoi', [S.token, daDoc(false)]).then(function (r) { if (ma === ai(false) && !P) { demSo = r.so; veSo(); } }, function () { });
  }
  function mepHs() {
    var cu = document.getElementById('ctMep');
    if (typeof S === 'undefined' || S.tab !== 'lop' || !S.token || !S.data) { if (cu) cu.remove(); return; }
    if (cu) { hoiMoi(); return; }
    var b = document.createElement('button');
    b.type = 'button'; b.id = 'ctMep'; b.className = 'ct-mep'; b.innerHTML = '<span>💬 Vào trò chuyện nhóm</span><b class="ct-so"></b>';
    b.onclick = function () { mo({ tk: S.token, lop: DL.lop }); };
    document.body.appendChild(b);
    if (demAi !== ai(false)) demSo = 0;
    veSo(); hoiMoi();
  }

  function veGv(el) {
    var tk = GVS.tk;
    el.innerHTML = '<div class="ct-gvds"><div class="muted">Đang tải…</div></div>';
    var o = el.firstChild;
    call('gvChatLop', [tk, daDoc(true)]).then(function (r) {
      o.innerHTML = r.lop.map(function (x) { return '<button type="button" data-l="' + esc(x.lop) + '"><span>💬 ' + esc(x.lop) + (x.moi ? ' <i class="ct-so">' + soChu(x.moi) + '</i>' : '') + '</span>' + (x.cho ? '<span class="ct-bao">🚩 ' + x.cho + ' tin bị báo cáo</span>' : '<span>›</span>') + '</button>'; }).join('') || '<div class="muted">Thầy cô chưa phụ trách lớp nào.</div>';
      Array.prototype.forEach.call(o.querySelectorAll('[data-l]'), function (b) { b.onclick = function () { mo({ gv: true, tk: tk, lop: b.dataset.l, sau: function () { if (o.isConnected) veGv(el); } }); }; });
    }, function (e) { o.textContent = (e && e.message) || String(e); });
  }

  return { mo: mo, dong: dong, mepHs: mepHs, hoiMoi: hoiMoi, veGv: veGv };
})();

if (CHAT_MO) {
  onHook('sau_ve', function () { CHAT.mepHs(); });
  setInterval(function () { var b = document.getElementById('ctMep'); if (b && (S.tab !== 'lop' || !S.token)) b.remove(); else CHAT.hoiMoi(); }, 700);
  if (window.GV && GV.man) {
    GV.man.push({ id: 'chat', icon: '💬', ten: 'Trò chuyện lớp', ve: CHAT.veGv });
    if (typeof GVM_ICON_CU !== 'undefined') {
      GVM_ICON_CU.chat = '<path d="M4 5h16v11H9l-5 4z"/><path d="M8 9h8M8 12h5"/>';
      GVM_MOTA.chat = 'Nhóm chat từng lớp, xử lí tin bị báo cáo';
    }
  }
}
