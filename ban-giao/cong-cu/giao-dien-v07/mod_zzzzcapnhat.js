/* ===== Thông báo cập nhật / sự kiện mới (ModCapNhat.gs) =====
   Học sinh: mở app thấy bảng "Có gì mới" với tin cập nhật chưa đọc; tin cũng nằm trong hộp 🔔.
   Giáo viên: Công cụ khác → 📣 Thông báo cập nhật: soạn tin, chọn lớp, gửi ngay hoặc hẹn giờ, huỷ tin chưa gửi. */
var CN_MO = LA_BETA;

var CN = (function () {
  var daHien = {};
  var gioDep = function (s) { s = String(s || ''); return s ? s.slice(11, 16) + ' ' + s.slice(8, 10) + '/' + s.slice(5, 7) : ''; };

  /* ---------- học sinh ---------- */
  function hienMoi() {
    var m = S.data && S.data.mod && S.data.mod.CapNhat, ds = (m && !m.loi && m.moi || []).filter(function (t) { return !daHien[t.id]; });
    if (!ds.length || typeof hienOver !== 'function') return;
    ds.forEach(function (t) { daHien[t.id] = 1; });
    hienOver('<div class="cn-hop"><div class="big">📣</div><h2>Có gì mới?</h2>' + ds.map(function (t) {
      return '<div class="cn-tin"><h3>' + esc(t.tieuDe) + '</h3>' + (t.noiDung ? '<p>' + esc(t.noiDung) + '</p>' : '') + '</div>';
    }).join('') + '<button class="btn" data-dong="ok" style="margin-top:14px;min-width:200px">Em đã xem</button></div>', function () {
      var ids = ds.map(function (t) { return t.id; });
      if (m && m.moi) m.moi = m.moi.filter(function (t) { return ids.indexOf(t.id) < 0; });
      if (!window.DEMO_CALL) call('modCnDaXem', [S.token, ids]).catch(function () { });
    });
  }

  /* ---------- giáo viên ---------- */
  function veGv(el) {
    var tk = (window.GVS && GVS.tk) || doc('gvToken') || '';
    el.innerHTML = '<div class="gv-top"><div class="gv-ten"><small>👩‍🏫 ' + esc(window.GVS ? GVS.ten : '') + '</small><h2>📣 Thông báo cập nhật</h2></div></div><div class="cn-gv muted">Đang tải…</div>';
    var ve = function (r) {
      var o = el.querySelector('.cn-gv'); if (!o) return;
      o.classList.remove('muted');
      var lop = r.lops.map(function (l) { return '<label class="cn-lop"><input type="checkbox" value="' + esc(l) + '"> ' + esc(l) + '</label>'; }).join('');
      o.innerHTML = '<div class="card"><h3>Soạn tin mới</h3>' +
        '<div class="muted small">Học sinh thấy tin trong bảng "Có gì mới" khi mở app, trong hộp 🔔, và trên điện thoại nếu đã bật thông báo (22h–6h dồn tới 7h sáng).</div>' +
        '<label class="cn-nhan2">Tiêu đề</label><input class="cn-td" maxlength="80" placeholder="Ví dụ: ✨ Sự kiện mới: trang bị quần áo cho linh vật!">' +
        '<label class="cn-nhan2">Nội dung</label><textarea class="cn-nd" maxlength="220" rows="3" placeholder="Ví dụ: Vào tab Tôi → 🎨 Chỉnh sửa giao diện để mua mũ, kính… bằng vàng luyện đề."></textarea>' +
        '<label class="cn-nhan2">Gửi cho</label><div class="cn-lops">' + (r.tatCa ? '<label class="cn-lop"><input type="checkbox" class="cn-tatca" checked> Tất cả học sinh</label>' : '') + lop + '</div>' +
        '<label class="cn-nhan2">Thời gian</label><div class="cn-gio"><label><input type="radio" name="cn-khi" value="ngay" checked> Gửi ngay</label><label><input type="radio" name="cn-khi" value="hen"> Hẹn giờ</label><input type="datetime-local" class="cn-hen" disabled></div>' +
        '<button type="button" class="btn cn-gui">Gửi</button></div>' +
        '<div class="card"><h3>Đã gửi & đang hẹn</h3>' + (r.ds.length ? r.ds.map(function (t) {
          return '<div class="cn-dong"><div><b>' + esc(t.tieuDe) + '</b>' + (t.noiDung ? '<div class="small">' + esc(t.noiDung) + '</div>' : '') +
            '<div class="muted small">' + (t.lops.length ? esc(t.lops.join(', ')) : 'Tất cả học sinh') + ' · ' +
            (t.daGui ? '✅ đã gửi ' + gioDep(t.daGui) + ' · ' + t.so + ' em' : '⏰ hẹn ' + gioDep(t.gui)) + (t.gv ? ' · ' + esc(t.gv) : '') + '</div></div>' +
            (t.daGui ? '' : '<button type="button" class="btn ghost cn-huy" data-id="' + esc(t.id) + '">Huỷ</button>') + '</div>';
        }).join('') : '<div class="muted">Chưa có tin nào.</div>') + '</div>';
      var tatCa = o.querySelector('.cn-tatca'), hop = o.querySelectorAll('.cn-lop input:not(.cn-tatca)');
      if (tatCa) {
        tatCa.onchange = function () { if (tatCa.checked) Array.prototype.forEach.call(hop, function (x) { x.checked = false; }); };
        Array.prototype.forEach.call(hop, function (x) { x.onchange = function () { if (x.checked) tatCa.checked = false; }; });
      }
      var hen = o.querySelector('.cn-hen');
      Array.prototype.forEach.call(o.querySelectorAll('input[name="cn-khi"]'), function (x) { x.onchange = function () { hen.disabled = x.value !== 'hen' || !x.checked; }; });
      o.querySelector('.cn-gui').onclick = function () {
        var b = this, td = o.querySelector('.cn-td').value.trim(), nd = o.querySelector('.cn-nd').value.trim();
        var lops = Array.prototype.filter.call(hop, function (x) { return x.checked; }).map(function (x) { return x.value; });
        var laHen = o.querySelector('input[name="cn-khi"][value="hen"]').checked;
        if (!td) return toast('Cô nhập tiêu đề nhé.');
        if (!(tatCa && tatCa.checked) && !lops.length) return toast('Cô chọn lớp nhận tin nhé.');
        if (laHen && !hen.value) return toast('Cô chọn giờ hẹn nhé.');
        var ai = tatCa && tatCa.checked ? 'tất cả học sinh' : lops.join(', ');
        if (!confirm((laHen ? 'Hẹn gửi lúc ' + gioDep(hen.value.replace('T', ' ')) : 'Gửi ngay') + ' cho ' + ai + '?\n\n' + td)) return;
        b.disabled = true;
        call('gvCnThem', [tk, { tieuDe: td, noiDung: nd, lops: lops, gui: laHen ? hen.value.replace('T', ' ') : '' }])
          .then(function (kq) { toast(laHen ? '⏰ Đã hẹn giờ gửi' : '📣 Đã gửi'); ve(kq); })
          .catch(function (e) { b.disabled = false; toast(e.message || e); });
      };
      Array.prototype.forEach.call(o.querySelectorAll('.cn-huy'), function (b) {
        b.onclick = function () {
          if (!confirm('Huỷ tin hẹn giờ này?')) return;
          b.disabled = true;
          call('gvCnHuy', [tk, b.dataset.id]).then(ve).catch(function (e) { b.disabled = false; toast(e.message || e); });
        };
      });
    };
    call('gvCnDs', [tk]).then(ve).catch(function (e) { var o = el.querySelector('.cn-gv'); if (o) o.textContent = e.message || String(e); });
  }

  return { hienMoi: hienMoi, veGv: veGv };
})();

if (CN_MO) {
  onHook('sau_ve', function () { try { CN.hienMoi(); } catch (e) { } });
  if (window.GV && GV.man) {
    GV.man.push({ id: 'capnhat', icon: '📣', ten: 'Thông báo cập nhật', ve: CN.veGv });
    if (typeof GVM_ICON_CU !== 'undefined') {
      GVM_ICON_CU.capnhat = '<path d="M3 10v4h3l6 4V6L6 10H3zM16 8a5 5 0 0 1 0 8M19 5a9 9 0 0 1 0 14"/>';
      GVM_MOTA.capnhat = 'Gửi tin cập nhật, sự kiện mới cho học sinh, có hẹn giờ';
    }
  }
}
