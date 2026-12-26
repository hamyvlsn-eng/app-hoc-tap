/* ===== Mô-đun C: Bản đồ nhiệt + giữ chuỗi (ô slot-toi-giua) ===== */
var CH = { dangGiu: false, daThu: '', chon: '' };

function chNgay_(s, n) {
  var p = String(s).split('-');
  return new Date(Date.UTC(+p[0], +p[1] - 1, +p[2] + n)).toISOString().slice(0, 10);
}
function chThu_(s) {
  var p = String(s).split('-');
  return (new Date(Date.UTC(+p[0], +p[1] - 1, +p[2])).getUTCDay() + 6) % 7;
}
function chHienNgay_(s) {
  var p = String(s).split('-'), ten = ['Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy', 'Chủ nhật'];
  return ten[chThu_(s)] + ', ' + p[2] + '/' + p[1];
}
function chMuc_(o) {
  if (!o || !o.de) return 0;
  if (o.dung <= 0) return 1;
  if (o.dung < 6) return 2;
  if (o.dung < 16) return 3;
  return 4;
}
function chHomNay_(m) {
  if (m && m.homNay) return m.homNay;
  var t = new Date();
  var p = function (n) { return (n < 10 ? '0' : '') + n; };
  return t.getFullYear() + '-' + p(t.getMonth() + 1) + '-' + p(t.getDate());
}

function chThongTin_(ng, m, hn) {
  if (ng > hn) return '';
  var o = m && m.ngay && m.ngay[ng], db = m && m.dongBang && m.dongBang.indexOf(ng) >= 0;
  var h = '<b>' + chHienNgay_(ng) + '</b>: ';
  if (o && o.de) h += o.de + ' đề, <b>' + o.dung + '</b> câu đúng';
  else if (db) h += '❄️ thẻ đóng băng đã giữ chuỗi cho em';
  else h += 'chưa luyện đề';
  return h;
}

function chVe_() {
  var el = $('slot-toi-giua');
  if (!el || !S.data) return;
  var m = S.data.mod && S.data.mod.Chuoi;
  if (m && m.loi) m = null;
  var hn = chHomNay_(m), bd = chNgay_(hn, -chThu_(hn) - 77);
  var chuoi = m ? m.chuoi : (S.data.exp ? S.data.exp.chuoi : 0) || 0;
  var the = m ? m.theConTuan : null;
  var h = '<div class="card ch-card"><div class="ch-head"><div class="ch-t">🔥 Chuỗi <b>' + chuoi + '</b> ngày liên tiếp</div>';
  if (the != null) h += '<span class="ch-the' + (the > 0 ? '' : ' het') + '">❄️ ' + (the > 0 ? 'Còn ' + the + ' thẻ tuần này' : 'Hết thẻ tuần này') + '</span>';
  h += '</div><div class="ch-wrap"><div class="ch-thu"><span>T2</span><span></span><span>T4</span><span></span><span>T6</span><span></span><span>CN</span></div><div class="ch-grid" id="ch-grid">';
  var r, k, ng, o, c;
  for (r = 0; r < 7; r++) {
    for (k = 0; k < 12; k++) {
      ng = chNgay_(bd, k * 7 + r);
      if (ng > hn) { h += '<span class="ch-c tuong"></span>'; continue; }
      o = m && m.ngay && m.ngay[ng];
      var db = m && m.dongBang && m.dongBang.indexOf(ng) >= 0;
      c = 'ch-c l' + chMuc_(o) + (db ? ' dongbang' : '') + (ng === hn ? ' nay' : '') + (ng === CH.chon ? ' chon' : '');
      h += '<button type="button" class="' + c + '" data-ng="' + ng + '" aria-label="' + esc(chHienNgay_(ng)) + '">' + (db ? '❄️' : '') + '</button>';
    }
  }
  h += '</div></div><div class="ch-leg">Ít <i></i><i class="l1"></i><i class="l2"></i><i class="l3"></i><i class="l4"></i> Nhiều<span class="ch-nhe"> · ❄️ ngày giữ chuỗi</span></div>';
  h += '<div class="ch-info" id="ch-info">' + (CH.chon ? chThongTin_(CH.chon, m, hn) : (m ? 'Bấm vào một ô để xem số đề và số câu đúng.' : 'Chưa có dữ liệu bản đồ nhiệt.')) + '</div></div>';
  el.innerHTML = h;
  var g = $('ch-grid');
  if (g) g.onclick = function (e) {
    var b = e.target;
    while (b && b !== g && !(b.dataset && b.dataset.ng)) b = b.parentNode;
    if (!b || b === g) return;
    CH.chon = b.dataset.ng;
    Array.prototype.forEach.call(g.querySelectorAll('.chon'), function (x) { x.classList.remove('chon'); });
    b.classList.add('chon');
    $('ch-info').innerHTML = chThongTin_(CH.chon, m, hn);
  };
}

function chCuuChuoi_(d) {
  var m = d && d.mod && d.mod.Chuoi;
  if (!m || m.loi || !m.canCuu || !m.canCuu.length || CH.dangGiu) return;
  var khoa = m.canCuu.join(',');
  if (CH.daThu === khoa) return;
  CH.daThu = khoa; CH.dangGiu = true;
  call('modChuoiGiu', [S.token]).then(function (kq) {
    CH.dangGiu = false;
    if (S.data && S.data.mod) S.data.mod.Chuoi = kq;
    if (kq.daDung && kq.daDung.length) toast('❄️ Thẻ đóng băng đã giữ chuỗi cho em');
    if (S.tab === 'toi') chVe_();
  }).catch(function () { CH.dangGiu = false; });
}

onHook('sau_ve', function (man) { if (man === 'toi') chVe_(); });
onHook('du_lieu', function (d) { chCuuChuoi_(d); });
