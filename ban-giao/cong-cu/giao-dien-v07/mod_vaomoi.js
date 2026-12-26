/* ===== Giáo viên: học sinh vừa vào app lần đầu → ô "Gửi lời chào" đầu màn Lớp =====
   Máy chủ: ModVaoMoi.gs (gvVaoMoi, gvVaoMoiChao, gvVaoMoiAn). */
var VM_MAU = 'Chào [tên]! [Cô] rất vui khi thấy con vào App Học Tập của Vật Lý Siêu Nhẩm. Con chăm luyện đề để tích EXP, nuôi linh vật lớn nhanh nhé 💛';
function vmXung_() { var v = ''; try { v = localStorage.getItem('vm_xung') || ''; } catch (e) { } return v === 'Thầy' ? 'Thầy' : 'Cô'; }
function vmLoi_(x) { return VM_MAU.replace('[tên]', x.ten).replace('[Cô]', vmXung_()); }
var VM_CACHE = null;
function gvNapChao_() {
  var o = $('gvChao'); if (!o) return;
  if (VM_CACHE && Date.now() - VM_CACHE.luc < 60000) { gvVeChao_(VM_CACHE.ds); return; }
  call('gvVaoMoi', [doc('gvToken')]).then(function (r) { VM_CACHE = { ds: r.ds || [], luc: Date.now() }; if ($('gvChao')) gvVeChao_(VM_CACHE.ds); }).catch(function () { });
}
function gvVeChao_(ds) {
  var o = $('gvChao'); if (!o) return;
  if (!ds.length) { o.innerHTML = ''; return; }
  var mo = o.dataset.mo === '1', hien = mo ? ds : ds.slice(0, 3);
  o.innerHTML = '<div class="vm-hop">' + hien.map(function (x) {
    return '<div class="vm-the" data-id="' + esc(x.id) + '"><div class="vm-dong"><span class="vm-ic">🎉</span><div class="sp"><b>' + esc(x.lop) + ': ' + esc(x.ten) + '</b> vừa đăng nhập lần đầu, thầy cô hãy chào em ấy 1 câu nhé!' +
      '<div class="muted small">' + esc(x.hoTen) + ' · ' + esc(x.luc.slice(11, 16) + ' ' + x.luc.slice(8, 10) + '/' + x.luc.slice(5, 7)) + '</div></div>' +
      '<button type="button" class="vm-an" data-an title="Ẩn">✕</button></div>' +
      '<div class="vm-gui"><div class="vm-loi">“' + esc(vmLoi_(x)) + '”</div><button type="button" class="btn" data-chao>👋 Gửi lời chào</button></div></div>';
  }).join('') + '<div class="vm-xung muted small">Xưng là: <button type="button" data-xung="Cô" class="' + (vmXung_() === 'Cô' ? 'on' : '') + '">Cô</button><button type="button" data-xung="Thầy" class="' + (vmXung_() === 'Thầy' ? 'on' : '') + '">Thầy</button></div>' + (ds.length > 3 ? '<button type="button" class="vm-them" id="vmThem">' + (mo ? 'Thu gọn ▴' : 'Xem thêm ' + (ds.length - 3) + ' em ▾') + '</button>' : '') + '</div>';
  var bo = function (id) { VM_CACHE.ds = VM_CACHE.ds.filter(function (x) { return x.id !== id; }); gvVeChao_(VM_CACHE.ds); };
  Array.prototype.forEach.call(o.querySelectorAll('.vm-the'), function (t) {
    var id = t.dataset.id, nut = t.querySelector('[data-chao]'), x = ds.filter(function (y) { return y.id === id; })[0];
    var gui = function () {
      nut.disabled = true; nut.textContent = 'Đang gửi…';
      call('gvVaoMoiChao', [doc('gvToken'), id, vmLoi_(x)]).then(function () { toast('👋 Đã gửi lời chào, em sẽ thấy ở mục Tôi.'); bo(id); },
        function (e) { nut.disabled = false; nut.textContent = '👋 Gửi lời chào'; toast('⚠️ ' + (e.message || e)); });
    };
    nut.onclick = gui;
    t.querySelector('[data-an]').onclick = function () { call('gvVaoMoiAn', [doc('gvToken'), id]).catch(function () { }); bo(id); };
  });
  Array.prototype.forEach.call(o.querySelectorAll('[data-xung]'), function (b) { b.onclick = function () { try { localStorage.setItem('vm_xung', b.dataset.xung); } catch (e) { } gvVeChao_(ds); }; });
  if ($('vmThem')) $('vmThem').onclick = function () { o.dataset.mo = mo ? '' : '1'; gvVeChao_(ds); };
}
