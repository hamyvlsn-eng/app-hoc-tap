/* ===== Giáo viên: trong Hồ sơ 1 em thêm tab "🎯 Câu đã làm" và nút in dữ liệu học tập.
   Máy chủ: gvCauCuaHs (ModTongQuan.gs). CSS: mod_zzzgvtq.css */
function tqCauDong_(c) {
  return '<div class="tq-cau ' + (c.dung ? 'dung' : 'sai') + '"><div>' + (c.dung ? '✅ ' : '❌ ') + deHtml(c.de) + '</div><small>' +
    (c.dung ? 'Đáp án: ' + esc(c.dapAn) : 'Em chọn: <b>' + esc(c.traLoi) + '</b><br>Đáp án đúng: <b>' + esc(c.dapAn) + '</b>') +
    ' · làm ' + c.lan + ' lần' + (c.saiLan ? ', sai ' + c.saiLan : '') + '</small></div>';
}
function tqGiao_(d) {
  return (d.deGiao || []).map(function (g) {
    var ngay = function (s) { return s ? s.slice(8, 10) + '/' + s.slice(5, 7) : ''; };
    var dau = '<h3>' + esc(g.ten) + (g.han ? ' (hạn ' + ngay(g.han) + ')' : '') + '</h3>';
    if (!g.lan) return dau + '<p><b>Chưa làm</b> (' + g.soCau + ' câu)</p>';
    return dau + '<p>Đã làm <b>' + g.daTraLoi + '/' + g.soCau + '</b> câu · đúng <b>' + g.dung + '</b> · sai <b>' + g.sai + '</b> · bỏ trống <b>' + g.trong + '</b> · làm ' + g.lan + ' lần (lấy lần điểm cao nhất, ngày ' + ngay(g.luc) + ')</p>' +
      g.cau.map(function (c) {
        var bo = !c.traLoi, ic = bo ? '⬜' : c.diem >= 1 ? '✅' : c.diem > 0 ? '◐' : '❌';
        return '<div class="tq-cau ' + (c.diem >= 1 ? 'dung' : 'sai') + '"><div>' + ic + ' <b>Câu ' + c.so + '.</b> ' + deHtml(c.de) + '</div><small>' + (bo ? 'Chưa làm' : 'Em chọn: <b>' + esc(c.traLoi) + '</b>') + (c.diem >= 1 ? '' : '<br>Đáp án đúng: <b>' + esc(c.dapAn) + '</b>') + '</small></div>';
      }).join('');
  }).join('');
}
function tqTenBai_(b) { return (b.mon ? b.mon + ' ' + b.lop + ' · ' : '') + (b.bai || b.chuong || 'Chưa gắn bài'); }
function tqIn_(hs, d, w) {
  var bang = '<table><tr><th>Bài</th><th>Đã làm</th><th>Đúng</th><th>Sai</th></tr>' + d.bai.map(function (b) {
    return '<tr><td>' + esc(tqTenBai_(b)) + '</td><td>' + b.da + '/' + b.tong + (b.da >= b.tong ? ' ✔' : '') + '</td><td>' + b.dung + '</td><td>' + b.sai + '</td></tr>';
  }).join('') + '</table>';
  var khoi = function (ten, ds) {
    var truoc = '';
    return '<h2>' + ten + ' (' + ds.length + ')</h2>' + (ds.map(function (c) {
      var k = c.mon + ' · ' + (c.bai || c.chuong), h = '';
      if (k !== truoc) { truoc = k; h = '<h3>' + esc(k) + '</h3>'; }
      return h + tqCauDong_(c);
    }).join('') || '<p>Không có.</p>');
  };
  var t = d.tong;
  w.document.write('<!DOCTYPE html><html lang="vi"><head><meta charset="utf-8"><title>' + esc('Dữ liệu học tập - ' + hs.hoTen) + '</title><style>' +
    'body{font:12pt/1.4 "Times New Roman",serif;color:#111;max-width:780px;margin:16px auto;padding:0 12px}h1{font-size:17pt;color:#1d5e2d;margin:0}h2{font-size:14pt;color:#1d5e2d;margin:18px 0 6px}h3{font-size:12pt;margin:10px 0 4px}' +
    'table{border-collapse:collapse;width:100%}th,td{border:1px solid #999;padding:2px 8px;text-align:left}.tq-cau{margin:0 0 7px;break-inside:avoid}.tq-cau small{display:block;padding-left:22px;color:#444}@page{size:A4;margin:14mm}' +
    '</style></head><body><h1>Dữ liệu học tập: ' + esc(hs.hoTen) + '</h1><p>' + esc((hs.lops || []).join(' · ')) + ' · in ngày ' + new Date().toLocaleDateString('vi-VN') + '<br>' +
    'Đã làm <b>' + t.da + '/' + t.tong + '</b> câu · đúng <b>' + t.dung + '</b> · sai <b>' + t.sai + '</b> (tính theo lần làm mới nhất; gồm luyện đề và đề cô giao)</p>' +
    ((d.deGiao || []).length ? '<h2>Đề cô giao</h2>' + tqGiao_(d) : '') +
    '<h2>Tiến độ từng bài</h2>' + bang +
    khoi('Câu đang sai', d.cau.filter(function (c) { return !c.dung; })) +
    khoi('Câu đã đúng', d.cau.filter(function (c) { return c.dung; })) + '</bo' + 'dy></ht' + 'ml>');
  w.document.close();
  setTimeout(function () { w.focus(); w.print(); }, 500);
}
function tqVeCau_(el, hs, d) {
  var t = d.tong;
  var h = '<div class="tq-so nho"><div><b>' + t.da + '/' + t.tong + '</b><span>câu đã làm</span></div><div><b class="tot">' + t.dung + '</b><span>đúng</span></div><div><b class="do">' + t.sai + '</b><span>sai</span></div></div>' +
    '<button type="button" class="btn tq-in">🖨 In dữ liệu học tập</button><p class="muted small">Bấm vào từng bài để xem câu đúng, câu sai.</p>';
  if ((d.deGiao || []).length) h += '<details class="card tq-bai"><summary>📌 Đề cô giao (' + d.deGiao.length + ')</summary>' + tqGiao_(d) + '</details>';
  h += d.bai.map(function (b, i) {
    var dau = '<span>' + esc(tqTenBai_(b)) + '</span><b class="' + (b.da >= b.tong ? 'tot' : '') + '">' + b.da + '/' + b.tong + (b.sai ? ' · <em class="do">sai ' + b.sai + '</em>' : '') + '</b>';
    return b.da ? '<details class="card tq-bai" data-i="' + i + '"><summary class="tq-dong2">' + dau + '</summary><div></div></details>'
      : '<div class="card tq-bai"><div class="tq-dong2 muted">' + dau + '</div></div>';
  }).join('');
  el.innerHTML = h;
  Array.prototype.forEach.call(el.querySelectorAll('details.tq-bai'), function (x) {
    x.addEventListener('toggle', function () {
      var o = x.querySelector('div'); if (x.dataset.i == null || !x.open || o.innerHTML) return;
      var b = d.bai[Number(x.dataset.i)];
      o.innerHTML = d.cau.filter(function (c) { return c.mon === b.mon && c.chuong === b.chuong && c.bai === b.bai; })
        .sort(function (p, q) { return (p.dung ? 1 : 0) - (q.dung ? 1 : 0); }).map(tqCauDong_).join('');
    });
  });
  el.querySelector('.tq-in').onclick = function () {
    var w = window.open('', '_blank');
    if (!w) { toast('Trình duyệt chặn cửa sổ in.'); return; }
    tqIn_(hs, d, w);
  };
}
