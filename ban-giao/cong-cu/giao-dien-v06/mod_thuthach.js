/* ===== Mô-đun D: Thử thách tháng + Hồ sơ bạn + Cổ vũ (tiền tố tt-) ===== */
var TT = { dangBao: false };

function ttDuLieu() {
  return (S.data && S.data.mod && S.data.mod.ThuThach && !S.data.mod.ThuThach.loi) ? S.data.mod.ThuThach : null;
}

function ttThanhTienDo(t) {
  var pt = t.mucTieu > 0 ? Math.min(100, Math.round(t.tienDo / t.mucTieu * 100)) : 0;
  var em = t.mucTieu > 0 ? Math.min(pt, Math.round(t.emDong / t.mucTieu * 100)) : 0;
  var tl = t.tienDo > 0 ? Math.round(t.emDong / t.tienDo * 100) : 0;
  return '<div class="tt-bar" role="progressbar" aria-valuenow="' + pt + '" aria-valuemin="0" aria-valuemax="100">' +
    '<div class="tt-fill" style="width:' + pt + '%"></div><div class="tt-em" style="width:' + em + '%"></div></div>' +
    '<div class="tt-so"><span><b>' + so(t.tienDo) + '</b> / ' + so(t.mucTieu) + ' câu đúng (' + pt + '%)</span>' +
    '<span class="tt-emso">Em góp <b>' + so(t.emDong) + '</b> câu' + (t.tienDo > 0 ? ' · ' + tl + '%' : '') + '</span></div>';
}

function ttVeThuThach() {
  var slot = $('slot-luyen-top'), m = ttDuLieu();
  if (!slot) return;
  if (!m || !m.thuThach) { slot.innerHTML = ''; return; }
  var t = m.thuThach;
  slot.innerHTML = '<div class="card tt-card' + (t.xong ? ' tt-xong' : '') + '">' +
    '<div class="tt-dau"><span class="tt-cup">' + (t.xong ? '🎉' : '🏆') + '</span><div class="tt-ten"><b>' + esc(t.ten) + '</b>' +
    '<div class="muted small">Thử thách ' + esc(tenThang(t.thang)) + ' · lớp ' + esc(t.lop || 'em') + (t.moiEm ? ' · mục tiêu ' + so(t.moiEm) + ' câu đúng/bạn × ' + t.siSo + ' bạn' : '') + '</div></div></div>' +
    (t.mucTieu > 0 ? ttThanhTienDo(t) : '') +
    (t.moTa ? '<div class="muted small tt-mt">' + esc(t.moTa) + '</div>' : '') +
    (t.xong ? '<div class="tt-chuc">Cả lớp đã hoàn thành thử thách! ' + (t.thuongExp ? (t.emDong >= 1 ? 'Em được thưởng +' + so(t.thuongExp) + ' EXP 💚' : 'Em chưa góp câu đúng nào nên chưa được thưởng: làm 1 đề là nhận +' + so(t.thuongExp) + ' EXP.') : 'Cảm ơn các em 💚') + '</div>' :
      (t.thuongExp ? '<div class="muted small tt-mt">Hoàn thành: bạn nào <b>có góp câu đúng</b> được thưởng +' + so(t.thuongExp) + ' EXP' + (t.emDong >= 1 ? ' (em đã góp ✓)' : ' (em chưa góp: luyện 1 đề để được tính)') + '</div>' : '')) +
    '</div>';
}

function ttHoSoHtml(h, d) {
  var lv = '';
  if (window.lvHtml && d && d.mod && d.mod.LinhVat && h.linhVat) {
    try { lv = '<div class="tt-lv">' + window.lvHtml(h.linhVat, h.cap) + '</div>'; } catch (e) { lv = ''; }
  }
  var daDu = !h.laToi && h.coVuConLai <= 0, daRoi = !h.laToi && h.daCoVuHomNay;
  var nut = '';
  if (!h.laToi) {
    nut = '<button class="btn tt-cv" data-dong="covu"' + (daDu || daRoi ? ' disabled' : '') + '>👏 Cổ vũ bạn</button>' +
      '<div class="muted small tt-mt">' + (daRoi ? 'Hôm nay em đã cổ vũ bạn này rồi' : (daDu ? 'Hôm nay em đã hết lượt cổ vũ' : 'Hôm nay em còn ' + h.coVuConLai + ' lượt cổ vũ')) + '</div>';
  }
  return '<div class="tt-ho card"><div class="tt-av">' + esc(chuDau(h.ten)) + '</div>' +
    '<h3 class="tt-hten">' + esc(h.ten) + (h.laToi ? ' (em)' : '') + '</h3><div class="muted small">' + esc(h.lop) + '</div>' + lv +
    '<div class="tt-chips"><div><b>' + h.cap + '</b><span>Cấp</span></div><div><b>' + so(h.exp) + '</b><span>EXP</span></div>' +
    '<div><b>' + (h.chuoi || 0) + '</b><span>Chuỗi ngày</span></div><div><b>' + h.soHuyHieu + '/' + h.tongHuyHieu + '</b><span>Huy hiệu</span></div></div>' +
    nut + '<button class="btn ghost tt-dong" data-dong="dong">Đóng</button></div>';
}

function ttMoHoSo(ma) {
  call('modThuThachHoSo', [S.token, ma]).then(function (h) {
    hienOver(ttHoSoHtml(h, S.data), function (v) {
      if (v !== 'covu') return;
      call('modThuThachCoVu', [S.token, h.ma]).then(function (r) {
        toast('👏 Đã cổ vũ ' + r.ten + '! Em còn ' + r.conLai + ' lượt hôm nay');
      }).catch(function (e) { toast(String((e && e.message) || e)); });
    });
  }).catch(function (e) { toast(String((e && e.message) || e)); });
}

function ttThongBaoCoVu(d) {
  var m = d && d.mod && d.mod.ThuThach;
  if (TT.dangBao || !m || m.loi || !m.coVu || !m.coVu.length) return;
  TT.dangBao = true;
  var ds = m.coVu, ten = [], i;
  for (i = 0; i < ds.length; i++) if (ten.indexOf(ds[i].ten) < 0) ten.push(ds[i].ten);
  var h = '<div class="card tt-tb"><div class="tt-tay">👏</div><h3>' +
    (ten.length === 1 ? esc(ten[0]) + ' đã cổ vũ em!' : ten.length + ' bạn đã cổ vũ em!') + '</h3>' +
    '<div class="tt-ds">' + ten.map(function (t) { return '<div>👏 <b>' + esc(t) + '</b> đã cổ vũ em</div>'; }).join('') + '</div>' +
    '<div class="muted small tt-mt">Cố lên nhé, em đang được cả lớp ủng hộ!</div>' +
    '<button class="btn" data-dong="ok" style="margin-top:14px;min-width:180px">Cảm ơn các bạn</button></div>';
  hienOver(h, function () {
    TT.dangBao = false;
    m.coVu = [];
    call('modThuThachDaXem', [S.token]).catch(function () { });
  });
}

onHook('sau_ve', function (man) {
  if (man === 'luyen') ttVeThuThach();
  if (man === 'hang' && $('slot-hang-top')) $('slot-hang-top').innerHTML = '<div class="muted small tt-goiy">Bấm vào tên một bạn để xem hồ sơ và cổ vũ 👏</div>';
});

onHook('du_lieu', function (d) {
  ttThongBaoCoVu(d);
  if (S.tab === 'luyen') ttVeThuThach();
});

onHook('xep_hang', function () {
  Array.prototype.forEach.call(document.querySelectorAll('#xhBody [data-hs]'), function (el) {
    var ma = el.getAttribute('data-hs');
    if (!ma) return;
    el.classList.add('tt-bam');
    el.setAttribute('role', 'button');
    el.setAttribute('tabindex', '0');
    el.onclick = function () { ttMoHoSo(ma); };
    el.onkeydown = function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); ttMoHoSo(ma); } };
  });
});
