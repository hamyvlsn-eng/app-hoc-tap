/* ---------- Giáo viên xem bảng Leo tháp: Công cụ khác → Trò chơi → Leo tháp ---------- */
function ltGvVe_(el, truoc) {
  el.innerHTML = '<div class="gv-top"><div class="gv-ten"><small>🎮 Trò chơi</small><h2>🗼 Leo tháp</h2></div></div><div class="lt-gvnut"><button type="button" class="btn" data-lt="ve">‹ Trò chơi</button><button type="button" class="btn" data-lt="nay">Tuần này</button><button type="button" class="btn" data-lt="truoc">Tuần trước</button></div><div id="ltGvDs" class="card">Đang tải…</div>';
  el.querySelector('[data-lt="ve"]').onclick = function () { tcVe_(el); };
  el.querySelector('[data-lt="nay"]').onclick = function () { ltGvVe_(el, false); };
  el.querySelector('[data-lt="truoc"]').onclick = function () { ltGvVe_(el, true); };
  var o = el.querySelector('#ltGvDs');
  call('modLtGv', [GVS.tk, !!truoc]).then(function (d) {
    var dau = '<p><b>Tuần từ ' + d.tuan.slice(8) + '/' + d.tuan.slice(5, 7) + '</b> · ' + d.ds.length + ' bạn đã vào leo</p>';
    o.innerHTML = dau + (d.ds.length ? '<div class="lt-cuon"><table class="lt-gvbang"><tr><th>#</th><th>Học sinh</th><th>Tầng</th><th>Đúng</th><th>L6</th><th>L7</th><th>L8</th><th>L9</th><th>Thời gian</th><th>Rời bài</th></tr>' + d.ds.map(function (x) {
      return '<tr><td>' + x.hang + '</td><td>' + esc(x.ten) + '<div class="muted small">' + esc(x.lop) + (x.xong ? '' : ' · đang leo') + '</div></td><td>' + x.qua + '</td><td>' + x.dung + '</td>' +
        [0, 1, 2, 3].map(function (i) { return '<td>' + (x.tang[i] === undefined ? '–' : x.tang[i] + '/' + d.soCau) + '</td>'; }).join('') + '<td>' + ltPhut_(x.giay) + '</td><td>' + (x.roi || 0) + '</td></tr>';
    }).join('') + '</table></div>' : '<p class="muted small">Chưa có bạn nào leo.</p>');
  }).catch(function (e) { o.textContent = '⚠️ ' + ((e && e.message) || e); });
}
TC_TRO.push({ id: 'leothap', icon: '🗼', ten: 'Leo tháp', mota: 'Xem bảng xếp hạng tuần', ve: function (el) { ltGvVe_(el, false); } });
