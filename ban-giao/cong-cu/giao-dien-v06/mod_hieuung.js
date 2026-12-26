/* ===== Mô-đun B: hiệu ứng (pháo hoa, âm thanh) và huy hiệu ẩn ===== */
var FX = { on: true, ac: null, cv: null, raf: 0, hang: [], ban: false };

function fxGiam() {
  try { return !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) { return false; }
}

/* ---------- Âm thanh (WebAudio, chép từ app Habit) ---------- */
function fxAc() {
  if (!FX.ac) { try { FX.ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return null; } }
  if (FX.ac.state === 'suspended') FX.ac.resume();
  return FX.ac;
}
function fxTone(a, t0, f0, f1, dur, type, vol) {
  var o = a.createOscillator(), g = a.createGain(); o.type = type || 'sine';
  o.frequency.setValueAtTime(f0, t0);
  if (f1 && f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t0 + dur);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(vol || 0.2, t0 + Math.min(0.04, dur / 4));
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g); g.connect(a.destination); o.start(t0); o.stop(t0 + dur + 0.02);
}
function fxNoise(a, t0, dur, f0, f1, q, vol) {
  var n = Math.max(1, (a.sampleRate * dur) | 0), b = a.createBuffer(1, n, a.sampleRate), d = b.getChannelData(0), i;
  for (i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
  var s = a.createBufferSource(); s.buffer = b;
  var f = a.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = q || 1;
  f.frequency.setValueAtTime(f0, t0); if (f1) f.frequency.exponentialRampToValueAtTime(f1, t0 + dur);
  var g = a.createGain(); g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(vol || 0.3, t0 + Math.min(0.05, dur / 3));
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  s.connect(f); f.connect(g); g.connect(a.destination); s.start(t0); s.stop(t0 + dur + 0.02);
}
var FX_SFX = {
  fanfare: function (a) { var t = a.currentTime; [523, 659, 784, 1047].forEach(function (f, i) { fxTone(a, t + i * 0.12, f, f, i === 3 ? 0.6 : 0.14, 'triangle', 0.16); }); },
  levelup: function (a) { var t = a.currentTime; [523, 659, 784, 1047, 1319, 1568].forEach(function (f, i) { fxTone(a, t + i * 0.09, f, f, i === 5 ? 0.8 : 0.16, 'triangle', 0.15); }); fxNoise(a, t + 0.5, 0.5, 4000, 6000, 1, 0.08); },
  twinkle: function (a) { var t = a.currentTime; [1568, 2093, 2637, 3136].forEach(function (f, i) { fxTone(a, t + i * 0.09, f, f, 0.35, 'sine', 0.1); }); },
  bell: function (a) { var t = a.currentTime; [660, 990, 1320].forEach(function (f, i) { fxTone(a, t + i * 0.02, f, f, 1.6 - i * 0.3, 'sine', 0.14 - i * 0.03); }); },
  pop: function (a) { var t = a.currentTime; [0, 0.12, 0.2].forEach(function (d) { fxTone(a, t + d, 900 + Math.random() * 500, 220, 0.1, 'sine', 0.2); }); }
};
function fxSfx(n) {
  if (!FX.on || !FX_SFX[n]) return;
  var a = fxAc(); if (a) { try { FX_SFX[n](a); } catch (e) { } }
}

/* ---------- Pháo hoa: giấy rơi + chùm tia ---------- */
var FX_MAU = ['#B8F061', '#4FC98A', '#FF9F72', '#F5C444', '#FF6F91', '#7CC4FF', '#EEF4EC'];
function fxCanvas() {
  if (FX.cv && FX.cv.parentNode) return FX.cv;
  var c = document.createElement('canvas'); c.className = 'fx-cv'; document.body.appendChild(c); FX.cv = c; return c;
}
function fxPhao(lon) {
  if (fxGiam()) return;
  var c = fxCanvas(), x = c.getContext('2d'), r = window.devicePixelRatio || 1, W = window.innerWidth, H = window.innerHeight;
  c.width = W * r; c.height = H * r; x.setTransform(r, 0, 0, r, 0, 0);
  if (FX.raf) cancelAnimationFrame(FX.raf);
  var P = [], k, j, n = lon ? 200 : 110, t0 = performance.now(), dai = lon ? 3600 : 2400;
  for (k = 0; k < n; k++) {
    var trai = k % 2 === 0;
    P.push({ t: 'g', x: trai ? -10 : W + 10, y: H * 0.65, vx: (trai ? 1 : -1) * (4 + Math.random() * 7), vy: -(8 + Math.random() * 9),
      s: 5 + Math.random() * 6, c: FX_MAU[k % FX_MAU.length], a: Math.random() * 6, va: (Math.random() - 0.5) * 0.4, sh: Math.random() < 0.5, bd: 0 });
  }
  var BOOM = [];
  if (lon) for (k = 0; k < 6; k++) BOOM.push({ at: 300 + k * 450, x: W * (0.15 + Math.random() * 0.7), y: H * (0.15 + Math.random() * 0.3), xong: false });
  function no(b) {
    var mau = FX_MAU[(Math.random() * FX_MAU.length) | 0], m = 46;
    for (j = 0; j < m; j++) {
      var ang = (j / m) * 6.2832, v = 2 + Math.random() * 4;
      P.push({ t: 's', x: b.x, y: b.y, vx: Math.cos(ang) * v, vy: Math.sin(ang) * v, s: 3, c: mau, bd: t0 + b.at });
    }
  }
  function f(t) {
    var el = t - t0, i;
    x.clearRect(0, 0, W, H);
    for (i = 0; i < BOOM.length; i++) if (!BOOM[i].xong && el >= BOOM[i].at) { BOOM[i].xong = true; no(BOOM[i]); }
    for (i = 0; i < P.length; i++) {
      var p = P[i];
      if (p.t === 'g') { p.vy += 0.32; p.vx *= 0.99; } else { p.vy += 0.06; p.vx *= 0.97; p.vy *= 0.97; }
      p.x += p.vx; p.y += p.vy;
      x.save();
      var tuoi = p.t === 's' ? (t - p.bd) / 1100 : el / dai;
      x.globalAlpha = Math.max(0, 1 - tuoi); x.fillStyle = p.c;
      if (p.t === 'g') {
        p.a += p.va; x.translate(p.x, p.y); x.rotate(p.a);
        if (p.sh) x.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); else { x.beginPath(); x.arc(0, 0, p.s / 2.4, 0, 7); x.fill(); }
      } else { x.beginPath(); x.arc(p.x, p.y, p.s, 0, 7); x.fill(); }
      x.restore();
    }
    if (el < dai + 1100) FX.raf = requestAnimationFrame(f); else { x.clearRect(0, 0, W, H); FX.raf = 0; }
  }
  FX.raf = requestAnimationFrame(f);
}

/* ---------- Nút bật tắt tiếng ở slot-brand ---------- */
function fxNutTieng() {
  var s = $('slot-brand'); if (!s) return;
  var b = s.querySelector('.fx-snd');
  if (!b) {
    b = document.createElement('button'); b.className = 'themebtn fx-snd'; b.type = 'button';
    b.onclick = function () {
      FX.on = !FX.on; luu('fx_snd', FX.on ? 1 : 0); fxNutTieng();
      if (FX.on) fxSfx('pop');
    };
    s.appendChild(b);
  }
  b.innerHTML = FX.on ? '🔊' : '🔇';
  b.classList.toggle('nut-tat', !FX.on);
  b.title = FX.on ? 'Tắt âm thanh' : 'Bật âm thanh';
  b.setAttribute('aria-label', b.title);
}

/* ---------- Huy hiệu ẩn: danh mục (hình, thoại, điều kiện cho thầy duyệt) ---------- */
var FX_AN = {
  CU_DEM: { e: '🦉', ten: 'Cú đêm', thoai: ['Khuya rồi mà em vẫn luyện đề, giỏi lắm!', 'Nhưng nhớ ngủ đủ giấc nhé, thầy lo cho mắt em.'] },
  GA_GAY: { e: '🐓', ten: 'Gà gáy sớm', thoai: ['Mới 5 giờ sáng mà em đã làm đề rồi!', 'Đầu óc buổi sớm sáng lắm đó.'] },
  BA_LIEN_10: { e: '🎯', ten: 'Ba liền mười', thoai: ['Ba đề liền đúng tuyệt đối, không sai nổi một câu!', 'Em đang ở trạng thái siêu nhẩm rồi.'] },
  NGAY_2011: { e: '🌸', ten: 'Ngày tri ân', thoai: ['Hôm nay 20/11 mà em vẫn mở đề ra làm.', 'Món quà đẹp nhất với thầy cô chính là sự chăm chỉ của em.'] },
  TRO_LAI: { e: '🔥', ten: 'Trở lại rồi đây', thoai: ['Nghỉ cả tuần rồi, em vẫn quay lại!', 'Quan trọng là bắt đầu lại, thầy mừng lắm.'] },
  NGHIN_CAU: { e: '🏔️', ten: 'Nghìn câu đúng', thoai: ['1000 câu đúng! Một ngọn núi em đã leo qua.', 'Kiến thức này giờ là của em.'] },
  CAY_NAM_DE: { e: '💪', ten: 'Năm đề một ngày', thoai: ['Một ngày làm năm đề, sức bền đáng nể!', 'Nghỉ ngơi một chút cho tay đỡ mỏi nhé.'] },
  DUNG_DAY: { e: '🌱', ten: 'Ngã đâu đứng đó', thoai: ['Đề trước làm chưa tốt, đề sau em đã bật dậy ngay.', 'Sai là để biết chỗ cần sửa, em làm đúng rồi.'] },
  BACH_PHAT: { e: '🏹', ten: 'Bách phát bách trúng', thoai: ['Năm đề liền đúng tuyệt đối!', 'Bắn đâu trúng đó, thầy phục em thật.'] },
  TAP_TRUNG: { e: '🧘', ten: 'Tập trung tuyệt đối', thoai: ['Làm đề cô giao mà không rời bài lần nào, lại đúng gần hết!', 'Trung thực và tập trung, đó mới là giỏi thật.'] },
  CANH_TAY_VANG: { e: '🙋', ten: 'Cánh tay vàng', thoai: ['Một tháng được thầy cô cộng điểm 10 lần trên lớp!', 'Cứ hăng hái phát biểu như vậy nhé.'] },
  NAM_MOI: { e: '🎆', ten: 'Khởi đầu năm mới', thoai: ['Ngày đầu năm mà em đã mở đề ra luyện.', 'Một năm mới thật nhiều câu đúng nhé!'] },
  NOP_SOM: { e: '⏰', ten: 'Nộp sớm', thoai: ['Đề cô giao mà em làm xong trước hạn tận 2 ngày!', 'Không để nước đến chân mới nhảy, tuyệt lắm.'] },
  TRUYEN_LUA: { e: '📣', ten: 'Người truyền lửa', thoai: ['Em đã cổ vũ các bạn 10 lần rồi đó!', 'Cả lớp cùng tiến là nhờ những bạn như em.'] }
};
var FX_EM = { CHUYEN_CAN: '🎒', VO_DEP: '✍️', BTVN_DU: '📚', DIEM_10: '💯', CHUOI_7: '🔥', CAU_100: '🎯', CAP_5: '⭐' };

function fxMaHs() { return (S.data && S.data.hs && S.data.hs.ma) || (S.data && S.data.ma) || 'x'; }

function fxHangVao(it) {
  FX.hang.push(it);
  fxChay();
}
function fxChay() {
  if (FX.ban || !FX.hang.length) return;
  if (typeof OVQ !== 'undefined' && OVQ.length) { setTimeout(fxChay, 500); return; }
  FX.ban = true;
  var it = FX.hang.shift();
  var dem = 0, tong = FX.dem ? Number(FX.dem._tong) || 0 : 0;
  if (it.ma && tong) { dem = Math.max(Number(FX.dem[it.ma]) || 0, 1); dem = Math.min(100, dem * 100 / tong); dem = dem < 1 ? '<1' : dem < 10 ? (Math.round(dem * 10) / 10) : Math.round(dem); }
  var h = '<div><div class="fx-hh">' + it.e + '</div><div class="muted fx-nhan">' + esc(it.nhan) + '</div><h2>' + esc(it.ten) + '</h2>' +
    it.thoai.map(function (t) { return '<p class="fx-thoai">' + esc(t) + '</p>'; }).join('') +
    (dem ? '<p class="fx-dem">👥 ' + (dem === '<1' || dem <= 30 ? 'Chỉ ' : '') + dem + '% học sinh trong trung tâm có huy hiệu này</p>' : '') +
    '<button class="btn" data-dong="ok" style="margin-top:18px;min-width:200px">Tuyệt vời</button></div>';
  hienOver(h, function () { FX.ban = false; fxChay(); });
  fxPhao(true); fxSfx(it.an ? 'twinkle' : 'bell');
  if (it.an) setTimeout(function () { fxSfx('fanfare'); }, 450);
}

/* So danh sách đã đạt với lần trước (nhớ trong localStorage), báo cái mới */
function fxSoSanh(khoa, hienTai, lanDau, ra) {
  var cu = doc(khoa), moi = [], i;
  if (!(cu instanceof Array)) {
    luu(khoa, hienTai);
    if (lanDau === 'lang') return;
    cu = [];
  }
  for (i = 0; i < hienTai.length; i++) if (cu.indexOf(hienTai[i]) < 0) moi.push(hienTai[i]);
  if (!moi.length) return;
  luu(khoa, cu.concat(moi));
  moi.forEach(ra);
}

onHook('khoi_dong', function () {
  FX.on = doc('fx_snd') !== 0;
  fxNutTieng();
});

onHook('du_lieu', function (d) {
  var ma = fxMaHs();
  if (d && d.hs && d.hs.ma) ma = d.hs.ma;
  FX.dem = (d.mod && d.mod.HuyHieuAn && d.mod.HuyHieuAn.dem) || null;
  var thuong = (d.huyHieu || []).filter(function (b) { return b.dat; });
  var ten = {}, ma2 = thuong.map(function (b) { ten[b.ma] = b; return b.ma; });
  /* lần đầu mở app trên máy này: huy hiệu đã có từ trước (thường lẫn bí mật) ghi lặng lẽ, không bật bảng chúc mừng */
  fxSoSanh('fx_hh_' + ma, ma2, 'lang', function (m) {
    var b = ten[m];
    fxHangVao({ ma: m, e: FX_EM[m] || '🏅', ten: b.ten, nhan: 'HUY HIỆU MỚI', thoai: [b.moTa || 'Em vừa mở được huy hiệu mới!'], an: false });
  });
  var an = (d.mod && d.mod.HuyHieuAn && d.mod.HuyHieuAn.ds) || [];
  fxSoSanh('fx_an_' + ma, an.map(function (x) { return x.ma; }), 'lang', function (m) {
    var c = FX_AN[m]; if (!c) return;
    fxHangVao({ ma: m, e: c.e, ten: c.ten, nhan: '🤫 HUY HIỆU BÍ MẬT', thoai: c.thoai, an: true });
  });
});

onHook('nop_bai', function (kq) {
  if (!kq || !kq.soCau) return;
  var tl = kq.soDung / kq.soCau;
  if (kq.soDung >= kq.soCau) { fxPhao(true); fxSfx('levelup'); }
  else if (tl >= 0.8) { fxPhao(false); fxSfx('fanfare'); }
});

onHook('len_cap', function () {
  fxPhao(false); fxSfx('levelup');
});

onHook('sau_ve', function (man) {
  fxNutTieng();
  if (man !== 'toi') return;
  var s = $('slot-toi-cuoi'); if (!s) return;
  var m = S.data && S.data.mod && S.data.mod.HuyHieuAn;
  var tong = Object.keys(FX_AN).length, ds = (m && m.ds) || [], dat = {}, k, h = '';
  ds.forEach(function (x) { dat[x.ma] = x; });
  h = '<div class="sec"><h3>Huy hiệu bí mật</h3><span>' + ds.length + '/' + (m && m.tong ? m.tong : tong) + '</span></div><div class="badges fx-an">';
  for (k in FX_AN) {
    if (dat[k]) h += '<button type="button" class="badge fx-b" data-fx="' + k + '"><span class="ic">' + FX_AN[k].e + '</span><b>' + esc(FX_AN[k].ten) + '</b></button>';
    else h += '<div class="badge off fx-b" title="Chưa mở được"><span class="ic">❓</span><b>???</b></div>';
  }
  h += '</div><div class="muted small fx-goi">Làm đề đều đặn, em sẽ tự mở được các huy hiệu này.</div>';
  s.innerHTML = h;
  Array.prototype.forEach.call(s.querySelectorAll('[data-fx]'), function (b) {
    b.onclick = function () {
      var c = FX_AN[b.dataset.fx];
      fxHangVao({ ma: m, e: c.e, ten: c.ten, nhan: '🤫 HUY HIỆU BÍ MẬT', thoai: c.thoai, an: true });
    };
  });
});
