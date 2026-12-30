/* ===== Học sinh: chọn nhiều chương / bài (menu thả xuống kiểu Lý ▾ Hoá ▾ Sinh ▾ + hộp kiểm)
   dùng cho "Luyện nhiều phần một lúc" (có cộng EXP như luyện thường) và "In đề ra giấy tự ôn" (không chấm, không cộng điểm).
   Máy chủ: layDe('@nhieu:[...]'), modInDe (ModKhoDe.gs). In bằng mdInBoDe (mod_de.js). */
var CP_MON = [['Vật lý', 'Lý', '⚡'], ['Hoá học', 'Hoá', '🧪'], ['Sinh học', 'Sinh', '🌱']];

/** Vẽ bộ chọn vào el. Trả về hàm lấy danh sách khoá đã chọn ([] = mọi chương). */
function cpVe_(el, d) {
  var mons = CP_MON.map(function (m) {
    return { m: m, ds: (d.chuong || []).filter(function (c) { return (c.mon || 'Vật lý') === m[0] && c.soCau > 0; }) };
  }).filter(function (x) { return x.ds.length; });
  var chon = {}, monI = -1, chI = 0, coKhoa = {};
  mons.forEach(function (x) { coKhoa['@mon:' + x.m[0]] = 1; x.ds.forEach(function (c) { coKhoa[c.ten] = 1; (c.bai || []).forEach(function (b) { coKhoa['@bai:' + c.ten + '|' + b.ten] = 1; }); }); });
  var truoc = null;
  try { truoc = JSON.parse(localStorage.getItem('cp_chon:' + ((d.hs && d.hs.ma) || '')) || 'null'); } catch (e) { }
  var sanTu = truoc && truoc.length ? 'truoc' : 'moi';
  (sanTu === 'truoc' ? truoc : (((d.mod || {}).ChuongMo || {}).moi || [])).forEach(function (k) { if (coKhoa[k]) chon[k] = 1; });
  if (!Object.keys(chon).length) sanTu = '';
  mons.forEach(function (x, i) {
    if (monI >= 0) return;
    x.ds.forEach(function (c, j) { if (monI < 0 && (chon[c.ten] || (c.bai || []).some(function (b) { return chon['@bai:' + c.ten + '|' + b.ten]; }))) { monI = i; chI = j; } });
    if (monI < 0 && chon['@mon:' + x.m[0]]) monI = i;
  });
  var dem = function () { return Object.keys(chon).length; };
  function ve() {
    var h = '<div class="cp-tabs">' + mons.map(function (x, i) {
      var n = x.ds.reduce(function (s, c) { return s + (chon[c.ten] ? 1 : 0) + (c.bai || []).filter(function (b) { return chon['@bai:' + c.ten + '|' + b.ten]; }).length; }, 0) + (chon['@mon:' + x.m[0]] ? 1 : 0);
      return '<button type="button" class="cp-tab' + (i === monI ? ' on' : '') + '" data-mon="' + i + '">' + x.m[2] + ' ' + x.m[1] + (n ? ' <i>' + n + '</i>' : '') + ' <span class="cp-mui">▾</span></button>';
    }).join('') + '</div>';
    if (monI >= 0) {
      var x = mons[monI], c = x.ds[chI] || x.ds[0], km = '@mon:' + x.m[0], caMon = !!chon[km];
      h += '<div class="cp-pane"><div class="cp-trai">' +
        '<label class="cp-ch cp-tat"><input type="checkbox" data-k="' + esc(km) + '"' + (caMon ? ' checked' : '') + '><span>Tất cả ' + x.m[1] + '</span></label>' +
        x.ds.map(function (cc, i) {
          var on = caMon || !!chon[cc.ten];
          return '<div class="cp-ch' + (i === chI ? ' dang' : '') + '" data-ch="' + i + '"><input type="checkbox" data-k="' + esc(cc.ten) + '"' + (on ? ' checked' : '') + (caMon ? ' disabled' : '') + '><span>' + esc(cc.ten) + '</span><b class="cp-sl">' + cc.soCau + '</b></div>';
        }).join('') + '</div><div class="cp-phai">';
      var bai = (c.bai || []).filter(function (b) { return b.soCau > 0; }), caCh = caMon || !!chon[c.ten];
      h += '<div class="cp-tieu">' + esc(c.ten) + '</div>' + (bai.length ? bai.map(function (b) {
        var k = '@bai:' + c.ten + '|' + b.ten;
        return '<label class="cp-bai"><input type="checkbox" data-k="' + esc(k) + '"' + (caCh || chon[k] ? ' checked' : '') + (caCh ? ' disabled' : '') + '><span>' + esc(b.ten) + '</span><small>' + b.soCau + ' câu</small></label>';
      }).join('') : '<div class="muted small">Chương này chưa chia bài, tích ô chương bên trái để chọn cả chương.</div>') + '</div></div>';
    }
    var n = dem();
    h += '<div class="cp-tom">' + (n ? '✅ Đã chọn <b>' + n + '</b> phần' + (sanTu === 'truoc' ? ' (như lần trước)' : sanTu === 'moi' ? ' (bài mới học gần nhất)' : '') + ' <button type="button" class="cp-xoa">Bỏ chọn</button>' : '<span class="muted">Chưa chọn gì = lấy câu ở mọi chương em đã học. Bấm Lý ▾ / Hoá ▾ / Sinh ▾ để chọn.</span>') + '</div>';
    el.innerHTML = h;
  }
  el.addEventListener('click', function (e) {
    var t = e.target;
    var tab = t.closest('.cp-tab');
    if (tab) { var i = Number(tab.dataset.mon); monI = monI === i ? -1 : i; chI = 0; ve(); return; }
    if (t.closest('.cp-xoa')) { chon = {}; sanTu = ''; ve(); return; }
    if (t.tagName === 'INPUT') return;
    var ch = t.closest('.cp-ch[data-ch]');
    if (ch) { chI = Number(ch.dataset.ch); ve(); }
  });
  el.addEventListener('change', function (e) {
    var t = e.target; if (t.tagName !== 'INPUT' || !t.dataset.k) return;
    var k = t.dataset.k; sanTu = '';
    if (t.checked) {
      chon[k] = 1;
      var x = mons[monI];
      if (k.indexOf('@mon:') === 0) x.ds.forEach(function (c) { delete chon[c.ten]; (c.bai || []).forEach(function (b) { delete chon['@bai:' + c.ten + '|' + b.ten]; }); });
      else if (k.indexOf('@bai:') !== 0) { var c = x.ds.filter(function (cc) { return cc.ten === k; })[0]; if (c) (c.bai || []).forEach(function (b) { delete chon['@bai:' + c.ten + '|' + b.ten]; }); chI = x.ds.indexOf(c); }
    } else delete chon[k];
    ve();
  });
  ve();
  return function () {
    var ds = Object.keys(chon);
    try { localStorage.setItem('cp_chon:' + ((d.hs && d.hs.ma) || ''), JSON.stringify(ds)); } catch (e) { }
    return ds;
  };
}
function cpKhoa_(ds) { return !ds.length ? '' : ds.length === 1 ? ds[0] : '@nhieu:' + JSON.stringify(ds); }

(function () {
  var goc = veLuyen;
  veLuyen = function () {
    goc.apply(this, arguments);
    var d = S.data, sec = null;
    Array.prototype.forEach.call(document.querySelectorAll('#app .card.degiao'), function (the, i) {
      var g = ((d && d.deGiao) || [])[i];
      if (!g || !g.tai || !g.conLuot || the.querySelector('.inde-tai')) return;
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'btn ghost inde-tai'; b.textContent = '⬇ Tải đề';
      the.appendChild(b);
      b.onclick = function (e) {
        e.stopPropagation();
        var w = window.open('', '_blank');
        if (!w) { toast('Trình duyệt chặn cửa sổ tải đề.'); return; }
        b.disabled = true;
        call('modTaiDe', [S.token, g.ma]).then(function (r) {
          b.disabled = false;
          mdInBoDe({ ten: r.ten, lop: r.lop, mon: '', cau: r.cau, khongDapAn: 'Làm xong em vào app nhập đáp án để được chấm điểm.' }, w);
          toast('Chọn "Lưu dưới dạng PDF" để tải đề về máy.');
        }).catch(function (er) { b.disabled = false; w.close(); toast('⚠️ ' + (er.message || er)); });
      };
    });
    Array.prototype.forEach.call(document.querySelectorAll('#app .sec h3'), function (h) { if (!sec && h.textContent === 'Chọn đề') sec = h.parentNode; });
    if (!sec || !d) return;
    var mk = function (ic, mau, ten, phu, go) {
      var x = document.createElement('div'); x.className = 'card chcard cp-the';
      x.innerHTML = '<span class="chic" style="background:var(--' + mau + '-soft)">' + ic + '</span><div class="sp"><b>' + ten + '</b><div class="muted small">' + phu + '</div></div><span class="go">' + go + '</span>';
      return x;
    };
    var nhieu = mk('🧩', 'primary', 'Luyện nhiều phần một lúc', 'Tích chọn nhiều chương / bài · đề 10 câu · có cộng EXP', 'Chọn ›');
    var inDe = mk('🖨', 'gold', 'In đề ra giấy tự ôn', 'Tích chọn phần và số câu · không chấm, không cộng điểm', 'In ›');
    inDe.classList.add('inde-the');
    sec.parentNode.insertBefore(nhieu, sec.nextSibling);
    sec.parentNode.insertBefore(inDe, sec);
    /* giao diện mới gộp in đề vào thẻ Luyện đề (mod_zzgdm); không gộp thì thẻ nằm dưới cùng (cô My 30/12); đợi các thẻ khác (trò chơi…) thêm xong rồi mới đặt */
    setTimeout(function () { var app = document.getElementById('app'); if (app.dataset.v === 'luyen' && !inDe.closest('#gdmDeKho')) app.appendChild(inDe); }, 30);
    nhieu.onclick = function () { hop_(d, false); };
    inDe.onclick = function () { hop_(d, true); };
  };
  function hop_(d, laIn) {
    var ov = knHop_('<div class="kn-ic">' + (laIn ? '🖨' : '🧩') + '</div><h3>' + (laIn ? 'In đề tự ôn' : 'Luyện nhiều phần') + '</h3>' +
      '<div class="cp"></div>' +
      (laIn ? '<label class="inde-l">Số câu<select id="indeN"><option>10</option><option selected>20</option><option>30</option><option>40</option></select></label>' +
        '<p class="kn-canh">Đề in ra để em tự làm trên giấy, <b>không chấm và không cộng điểm</b>. Muốn được cộng EXP thì em làm đề trên app nhé.</p>'
        : '<p class="muted small">Đề 10 câu lấy ngẫu nhiên từ các phần em chọn, chấm và cộng EXP như luyện thường.</p>') +
      '<div class="kn-nut"><button type="button" class="btn ghost" data-k="0">Đóng</button><button type="button" class="btn" data-k="1">' + (laIn ? '🖨 In đề' : 'Làm đề ›') + '</button></div>');
    ov.querySelector('.kn-hop').classList.add('cp-hop');
    var lay = cpVe_(ov.querySelector('.cp'), d);
    ov.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('.kn-nut [data-k]') : null;
      if (e.target === ov || (b && b.dataset.k === '0')) { ov.remove(); return; }
      if (!b || b.disabled) return;
      var ds = lay(), khoa = cpKhoa_(ds);
      if (!laIn) {
        ov.remove();
        $('app').innerHTML = '<div class="spin">Đang lấy đề…</div>';
        call('layDe', [S.token, khoa]).then(function (de) { S.de = { de: de, i: 0, tl: {}, kq: null }; veDe(); })
          .catch(function (er) { toast('⚠️ ' + (er.message || er)); veLuyen(); });
        return;
      }
      b.disabled = true; b.textContent = 'Đang lấy đề…';
      call('modInDe', [S.token, khoa, ov.querySelector('#indeN').value]).then(function (r) {
        ov.remove();
        mdInBoDe({ ten: 'Đề tự ôn – ' + (r.ten || 'Tổng hợp'), lop: r.lop, mon: '', cau: r.cau, khongDapAn: 'Đề tự ôn in từ Góc học tập VLSN · không chấm, không cộng điểm' });
        toast('Đã mở đề để in.' + (r.conLai >= 0 ? ' Hôm nay em còn in được ' + r.conLai + ' đề.' : ''));
      }).catch(function (er) { b.disabled = false; b.textContent = '🖨 In đề'; toast('⚠️ ' + (er.message || er)); });
    });
  }
})();
