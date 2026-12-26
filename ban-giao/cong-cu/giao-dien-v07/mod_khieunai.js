/* ===== Học sinh: hỏi lại trước khi nộp bài + nút Khiếu nại ở từng câu trong màn kết quả =====
   Máy chủ: ModKhieuNai.gs (modKhieuNai, d.mod.KhieuNai.cho). */
function knHop_(html) {
  var ov = document.createElement('div');
  ov.className = 'kn-ov';
  ov.innerHTML = '<div class="kn-hop" role="dialog" aria-modal="true">' + html + '</div>';
  document.body.appendChild(ov);
  return ov;
}

/** Hộp hỏi "Em chắc chắn muốn nộp bài?" (thay confirm: không làm rời trang trên iPad). */
function xacNhanNop_(con, tong, xong) {
  var ov = knHop_('<div class="kn-ic">📝</div><h3>Em chắc chắn muốn nộp bài?</h3>' +
    (con ? '<p class="kn-canh">Em còn <b>' + con + '/' + tong + '</b> câu chưa làm.</p>' : '<p class="muted">Em đã làm đủ ' + tong + ' câu.</p>') +
    '<p class="muted small">Nộp rồi thì không sửa được nữa.</p>' +
    '<div class="kn-nut"><button type="button" class="btn ghost" data-k="0">‹ Làm tiếp</button><button type="button" class="btn" data-k="1">Nộp bài</button></div>');
  var xongRoi = false;
  var dong = function (v) { if (xongRoi) return; xongRoi = true; ov.remove(); xong(v); };
  ov.addEventListener('click', function (e) {
    var b = e.target.closest ? e.target.closest('[data-k]') : null;
    if (b) dong(b.dataset.k === '1'); else if (e.target === ov) dong(false);
  });
  var lt = ov.querySelector('[data-k="0"]'); if (lt) lt.focus();
}

var KN_LD = [['dapan', 'Đáp án sai'], ['lop', 'Không đúng lớp / chương em học'], ['de', 'Đề bài sai hoặc thiếu dữ kiện'], ['anh', 'Hình ảnh lỗi / không hiện'], ['khac', 'Lỗi khác']];
function knDaGui_() { var m = S.data && S.data.mod && S.data.mod.KhieuNai; return m && m.cho ? m.cho : []; }

function knMo_(maCau, nut) {
  var ov = knHop_('<h3>⚑ Khiếu nại câu hỏi</h3><p class="muted small">Em thấy câu này có vấn đề gì? Chọn một hoặc nhiều lí do.</p>' +
    '<div class="kn-ld">' + KN_LD.map(function (x) { return '<label><input type="checkbox" value="' + x[0] + '"> ' + esc(x[1]) + '</label>'; }).join('') + '</div>' +
    '<textarea class="inp kn-ghi" maxlength="300" rows="3" placeholder="Em ghi thêm (không bắt buộc), vd: đáp án đúng phải là C vì…"></textarea>' +
    '<div class="kn-nut"><button type="button" class="btn ghost" data-k="0">Huỷ</button><button type="button" class="btn" data-k="1">Gửi khiếu nại</button></div>');
  ov.addEventListener('click', function (e) {
    var b = e.target.closest ? e.target.closest('[data-k]') : null;
    if (e.target === ov || (b && b.dataset.k === '0')) { ov.remove(); return; }
    if (!b) return;
    var ld = Array.prototype.map.call(ov.querySelectorAll('.kn-ld input:checked'), function (x) { return x.value; }), ghi = ov.querySelector('.kn-ghi').value.trim();
    if (!ld.length) { toast('Em chọn ít nhất một lí do nhé.'); return; }
    if (ld.indexOf('khac') >= 0 && !ghi) { toast('Chọn "Lỗi khác" thì em ghi rõ lỗi giúp thầy cô nhé.'); return; }
    b.disabled = true; b.textContent = 'Đang gửi…';
    call('modKhieuNai', [S.token, maCau, ld, ghi]).then(function () {
      ov.remove();
      toast('✅ Đã gửi khiếu nại, thầy cô sẽ xem lại câu này');
      var m = S.data && S.data.mod; if (m) { m.KhieuNai = m.KhieuNai || { cho: [] }; if (m.KhieuNai.cho.indexOf(maCau) < 0) m.KhieuNai.cho.push(maCau); }
      if (nut) { nut.textContent = '✓ Đã khiếu nại câu này'; nut.classList.add('da'); }
    }, function (er) { b.disabled = false; b.textContent = 'Gửi khiếu nại'; toast('⚠️ ' + (er.message || er)); });
  });
}

/* gắn nút vào từng câu của màn kết quả */
(function () {
  if (typeof veKetQua !== 'function') return;
  /* BỌC veKetQua: các tệp mod_*.js nạp theo thứ tự tên, lớp bọc sau gọi lớp trước. Bọc ở: mod_khieunai.js (nút khiếu nại); mod_thachdau.js (kết quả thách đấu) */
  var cu = veKetQua;
  veKetQua = function () {
    cu.apply(this, arguments);
    try {
      var kq0 = S.de && S.de.kq, hero = document.querySelector('#app .kqhero .sp');
      if (kq0 && kq0.phatRoi && hero) {
        var p = document.createElement('div'); p.className = 'kq-phat';
        p.textContent = '🚪 Rời bài ' + kq0.roiLan + ' lần: bị trừ ' + kq0.phatRoi + ' EXP' + (kq0.phatRoi >= kq0.expGoc ? ' (bài được ' + kq0.expGoc + ' EXP nên còn 0 EXP)' : ' (bài được ' + kq0.expGoc + ' EXP, còn ' + kq0.exp + ' EXP)');
        hero.appendChild(p);
      }
    } catch (e) { }
    try {
      var de = S.de && S.de.de, the = document.querySelectorAll('#app .kqc'), da = knDaGui_();
      if (!de || !de.cau) return;
      Array.prototype.forEach.call(the, function (el, i) {
        var c = de.cau[i]; if (!c || !c.maCau) return;
        var b = document.createElement('button');
        b.type = 'button'; b.className = 'kn-link kn-kq' + (da.indexOf(c.maCau) >= 0 ? ' da' : '');
        b.textContent = da.indexOf(c.maCau) >= 0 ? '✓ Đã gửi khiếu nại' : 'Khiếu nại câu này';
        b.onclick = function () { knMo_(c.maCau, b); };
        el.appendChild(b);
      });
    } catch (e) { }
  };
})();
