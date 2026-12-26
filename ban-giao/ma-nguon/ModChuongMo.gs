/* ================= Chương đã học theo lớp (v0.10.1) =================
 * Giáo viên tích các chương lớp đã học → học sinh lớp đó chỉ thấy / chỉ được ra đề từ các chương đó (cả đề tổng hợp).
 * Lớp chưa tích chương nào của 1 môn: môn đó mở hết như cũ.
 * Gợi ý: đọc Sheet "Kế hoạch dạy học" (CauHinh KE_HOACH_DAY_HOC), cột ngày của đúng lớp, bài có ngày ≤ hôm nay → chương SGK.
 * Tab ChuongMo: Lop | JSON {mo: [{ten, mon}], goiY: [{ten, mon, bai}], goiYLuc} | GiaoVien | CapNhat
 */
var CM_MON = { L: 'Vật lý', H: 'Hoá học', S: 'Sinh học' };

function cmKhoaLop_(s) { return boDau_(s).replace(/\bvat\s+/g, '').replace(/[^a-z0-9]/g, ''); }
function cmMonLop_(lop) {
  var k = boDau_(lop), o = [];
  if (/\bly\b/.test(k)) o.push('Vật lý');
  if (/\bhoa\b/.test(k)) o.push('Hoá học');
  if (/\bsinh\b/.test(k)) o.push('Sinh học');
  return o.length ? o : ['Vật lý', 'Hoá học', 'Sinh học'];
}
function cmKhoiLop_(lop) { var m = /([6-9])\s*(?:onl|[a-z])/i.exec(boDau_(lop)); return m ? m[1] : ''; }
/** Khoá so khớp chương: bỏ "Chương III." ở đầu, bỏ dấu và dấu câu. */
function cmChuanCh_(s) {
  return boDau_(s).replace(/^chuong\s+[ivxlc0-9]+\s*[.:\-–]?\s*/, '').replace(/[^a-z0-9]+/g, ' ').trim();
}
function cmSoCh_(s) { var m = /^\s*chuong\s+([ivxlc]+|\d+)\b/.exec(boDau_(s)); return m ? m[1] : ''; }
function cmKhopCh_(a, b) {
  var sa = cmSoCh_(a), sb = cmSoCh_(b);
  if (sa && sb && sa !== sb) return false;   /* "Chương V. Tế bào" ≠ "Chương VI. Từ tế bào đến cơ thể" */
  a = cmChuanCh_(a); b = cmChuanCh_(b);
  if (!a || !b) return false;
  return a === b || (a.length >= 4 && b.indexOf(a) >= 0) || (b.length >= 4 && a.indexOf(b) >= 0);
}

/** So khớp tên bài: cùng số "Bài 12" hoặc cùng chữ (bỏ "Bài 12."). */
function cmSoBai_(s) { var m = /^\s*bai\s*(\d+)/.exec(boDau_(s)); return m ? +m[1] : null; }
function cmKhopBai_(a, b) {
  var x = cmSoBai_(a), y = cmSoBai_(b);
  if (x != null && y != null) return x === y;
  var ka = boDau_(a).replace(/^\s*bai\s*\d+\s*[.:]?/, '').replace(/[^a-z0-9]+/g, ' ').trim(), kb = boDau_(b).replace(/^\s*bai\s*\d+\s*[.:]?/, '').replace(/[^a-z0-9]+/g, ' ').trim();
  return !!ka && !!kb && (ka === kb || (ka.length >= 6 && kb.indexOf(ka) >= 0) || (kb.length >= 6 && ka.indexOf(kb) >= 0));
}
/** Bài SGK của 1 chương (khối). */
function cmBaiSgk_(khoi, chuong) {
  var o = [];
  ((typeof CT_KHTN !== 'undefined' && CT_KHTN[khoi]) || []).forEach(function (x) { if (!o.length && cmKhopCh_(x[1], chuong)) o = (x[2] || []).slice(); });
  return o;
}

/** Đoán bài SGK của 1 câu theo nội dung (chỉ trong chương của câu). Hàm thuần. → tên bài hoặc '' */
var CM_TU_BO = /^(bai|thuc|hanh|mot|so|va|cua|cac|nhung|trong|voi|tren|duoi|khi|la|o|bang|theo|do|su|tu|den|cho|ve|thanh|nao|dung|xac|dinh)$/;
function cmDoanBai_(c) {
  var khoi = String(c.Lop || '').trim(); if (!khoi || !c.Chuong) return '';
  var ds = cmBaiSgk_(khoi, c.Chuong); if (!ds.length) return '';
  var chu = ' ' + boDau_([c.De, c.LuaChon, c.LoiGiai].join(' ')).replace(/[^a-z0-9]+/g, ' ') + ' ';
  var best = '', diem = 0;
  ds.forEach(function (b) {
    var tu = boDau_(b).replace(/^\s*bai\s*\d+\s*[.:]?/, '').replace(/[^a-z0-9]+/g, ' ').trim().split(' ').filter(function (w) { return w.length > 1 && !CM_TU_BO.test(w); });
    if (!tu.length) return;
    /* cụm 2 chữ liền nhau khớp được tính gấp đôi (VD "song am", "phan xa") */
    var d = 0, cap = 0;
    tu.forEach(function (w, i) { if (chu.indexOf(' ' + w + ' ') >= 0) d++; if (i && chu.indexOf(' ' + tu[i - 1] + ' ' + w + ' ') >= 0) cap++; });
    var sc = (d + cap) / tu.length;
    if (d && sc > diem) { diem = sc; best = b; }
  });
  return diem >= 0.5 ? best : '';
}

/** gvCauTheoChuong(token, lop, mon, chuong) → { cau: [kdTomCau_ + baiGoiY] } – để giáo viên gắn bài. */
function gvCauTheoChuong(token, lop, mon, chuong) {
  gvAuth_(token);
  lop = String(lop || ''); mon = String(mon || ''); chuong = String(chuong || '');
  if (!lop || !mon || !chuong) throw new Error('Chọn lớp, môn và chương.');
  var cau = nganHang_().filter(function (c) {
    var l = String(c.Lop || '').trim();
    return (!l || l === lop) && (typeof monCau_ === 'function' ? monCau_(c) : (c.Mon || 'Vật lý')) === mon && cmKhopCh_(c.Chuong, chuong);
  }).map(function (c) {
    var o = kdTomCau_(c);
    o.baiGoiY = String(c.Bai || '').trim() ? '' : cmDoanBai_({ Lop: lop, Chuong: chuong, De: c.De, LuaChon: c.LuaChon, LoiGiai: c.LoiGiai });
    return o;
  });
  return { lop: lop, mon: mon, chuong: chuong, cau: cau };
}

/** gvCauChuaGanBai(token) → { nhom: [{ lop, mon, chuong, cau: [...] }], tong }: mọi câu chưa gắn bài, nhóm theo lớp – môn – chương (màn Gắn bài mở là thấy ngay). */
function gvCauChuaGanBai(token) {
  gvAuth_(token);
  var nhom = {}, thuTu = [], tong = 0;
  nganHang_().forEach(function (c) {
    if (String(c.Bai || '').trim()) return;
    var lop = String(c.Lop || '').trim() || '?', mon = typeof monCau_ === 'function' ? monCau_(c) : (c.Mon || 'Vật lý'), ch = String(c.Chuong || '').trim();
    var k = lop + '|' + mon + '|' + ch;
    if (!nhom[k]) { nhom[k] = { lop: lop, mon: mon, chuong: ch, cau: [] }; thuTu.push(k); }
    if (tong >= 400) return;
    var o = kdTomCau_(c);
    o.baiGoiY = cmDoanBai_({ Lop: lop, Chuong: ch, De: c.De, LuaChon: c.LuaChon, LoiGiai: c.LoiGiai });
    nhom[k].cau.push(o); tong++;
  });
  return { tong: tong, nhom: thuTu.sort().map(function (k) { return nhom[k]; }).filter(function (n) { return n.cau.length; }) };
}

/** gvDeGanBai(token, lop, ds: [{ma, bai, chuong}]) → { so, boQua }: gắn bài (và chương SGK nếu bài thuộc chương khác). */
function gvDeGanBai(token, lop, ds) {
  var gv = gvAuth_(token), tatCa = deQuyenTatCa_(gv), can = {};
  (ds instanceof Array ? ds : []).slice(0, 500).forEach(function (x) {
    if (x && x.ma) can[String(x.ma)] = { bai: deChuanChu_(x.bai || '').slice(0, 150), chuong: deChuanChu_(x.chuong || '').slice(0, 150) };
  });
  if (!Object.keys(can).length) throw new Error('Chưa có câu nào để lưu.');
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var sh = SpreadsheetApp.getActive().getSheetByName(TAB.CAU), rows = docBang_(TAB.CAU), H = HEADERS.NganHangCau, so = 0, boQua = 0;
    var cB = H.indexOf('Bai') + 1, cC = H.indexOf('Chuong') + 1, cL = H.indexOf('Lop') + 1;
    rows.forEach(function (r, i) {
      var x = can[String(r[0])]; if (!x) return;
      if (!tatCa && String(r[10]) !== gv.ten) { boQua++; return; }
      sh.getRange(i + 2, cB, 1, 1).setValue(x.bai);
      /* chương luôn khớp theo bài (câu nằm nhầm chương thì tự chuyển) */
      var chB = typeof kdChuongCuaBai_ === 'function' ? kdChuongCuaBai_(/^[6-9]$/.test(String(lop || '')) ? lop : r[cL - 1], x.bai) : '';
      if (chB && String(r[cC - 1]) !== chB) sh.getRange(i + 2, cC, 1, 1).setValue(chB);
      else if (!chB && x.chuong && !cmKhopCh_(r[cC - 1], x.chuong)) sh.getRange(i + 2, cC, 1, 1).setValue(x.chuong);
      if (/^[6-9]$/.test(String(lop || '')) && !String(r[cL - 1] || '').trim()) sh.getRange(i + 2, cL, 1, 1).setValue(String(lop));
      so++;
    });
    if (!so && boQua) throw new Error('Các câu này do giáo viên khác up, thầy cô không sửa được.');
    PropertiesService.getScriptProperties().setProperty('DATA_VER', String(Date.now()));
    return { so: so, boQua: boQua };
  } finally { lock.releaseLock(); }
}

/* ---------- đọc / ghi ---------- */
function cmDocHet_() {
  var o = {};
  if (!SpreadsheetApp.getActive().getSheetByName('ChuongMo')) return o;
  docBang_('ChuongMo').forEach(function (r, i) {
    var lop = String(r[0] || ''); if (!lop) return;
    var st; try { st = JSON.parse(r[1] || '{}'); } catch (e) { st = {}; }
    o[cmKhoaLop_(lop)] = { dong: i + 2, lop: lop, st: { mo: st.mo || [], goiY: st.goiY || [], goiYLuc: st.goiYLuc || '' } };
  });
  return o;
}
function cmGhi_(lop, st, gv, dong) {
  var ss = SpreadsheetApp.getActive(), sh = ss.getSheetByName('ChuongMo');
  if (!sh) { sh = ss.insertSheet('ChuongMo'); sh.getRange(1, 1, 1, 4).setValues([HEADERS.ChuongMo]); dong = 0; }
  var v = [[lop, JSON.stringify(st), gv || '', gioNay_()]];
  if (dong) sh.getRange(dong, 1, 1, 4).setNumberFormat('@').setValues(v); else themDong_('ChuongMo', v);
}

/** Danh sách chương cho 1 lớp: chương SGK của khối/môn + chương có trong kho (đặt tên khác SGK). */
function cmDsChuong_(lop) {
  var khoi = cmKhoiLop_(lop), mons = cmMonLop_(lop), ds = [], dem = {}, demBai = {};
  nganHang_().forEach(function (c) {
    if (String(c.Bat).toUpperCase() === 'FALSE' || !c.Chuong) return;
    if (khoi && String(c.Lop || '').trim() && String(c.Lop).trim() !== khoi) return;
    var m = typeof monCau_ === 'function' ? monCau_(c) : (c.Mon || 'Vật lý');
    if (mons.indexOf(m) < 0) return;
    var k = m + '|' + c.Chuong; dem[k] = (dem[k] || 0) + 1;
    var kb = demBai[k] = demBai[k] || { '': 0 }, b = String(c.Bai || '').trim(); kb[b] = (kb[b] || 0) + 1;
  });
  var baiCua = function (keys, sgk) {   /* gộp bài SGK + bài ghi trong kho */
    var o = sgk.map(function (b) { return { ten: b, soCau: 0 }; }), chua = 0;
    keys.forEach(function (k) {
      Object.keys(demBai[k] || {}).forEach(function (b) {
        var n = demBai[k][b]; if (!b) { chua += n; return; }
        var x = o.filter(function (y) { return cmKhopBai_(y.ten, b); })[0];
        if (x) x.soCau += n; else o.push({ ten: b, soCau: n });
      });
    });
    return { bai: o, chuaGan: chua };
  };
  ((typeof CT_KHTN !== 'undefined' && CT_KHTN[khoi]) || []).forEach(function (x) {
    var m = CM_MON[x[0]] || 'Vật lý';
    if (mons.indexOf(m) < 0) return;
    var so = 0, keys = [];
    Object.keys(dem).forEach(function (k) { var p = k.split('|'); if (p[0] === m && cmKhopCh_(p.slice(1).join('|'), x[1])) { so += dem[k]; dem[k] = -1e9; keys.push(k); } });
    var bb = baiCua(keys, x[2] || []);
    ds.push({ ten: x[1], mon: m, soCau: Math.max(0, so), sgk: true, bai: bb.bai, chuaGan: bb.chuaGan });
  });
  Object.keys(dem).forEach(function (k) {
    if (dem[k] <= 0) return;
    var p = k.split('|'), bb = baiCua([k], []); ds.push({ ten: p.slice(1).join('|'), mon: p[0], soCau: dem[k], sgk: false, bai: bb.bai, chuaGan: bb.chuaGan });
  });
  return ds;
}

/* ---------- lớp chưa có tiến trình học: mượn của lớp gần nhất ---------- */
/** Chương mở của 1 bản ghi: thầy cô tích tay, không thì gợi ý từ Kế hoạch dạy học. */
function cmMoCua_(b) {
  if (!b) return [];
  return b.st.mo.length ? b.st.mo : (b.st.goiY || []).map(function (x) { return { ten: x.ten, mon: x.mon, bai: x.baiSgk && x.baiSgk.length ? x.baiSgk : null }; });
}
function cmSoLop_(lop) { var m = /([6-9])\s*([a-z]+)\s*(\d+)/.exec(boDau_(lop).replace(/\b(vat ly|ly|hoa|sinh|khtn|vat)\b/g, ' ')); return m ? { khoi: m[1], loai: m[2], so: +m[3] } : null; }
/** Lớp cùng khối, cùng môn, đã có tiến trình, số lớp gần nhất (6ONL2 → 6ONL1). Không có → null. */
function cmLopGan_(lop, ban) {
  var a = cmSoLop_(lop), khoi = cmKhoiLop_(lop), mons = cmMonLop_(lop).join('|'), tot = null, kc = 1e9;
  if (!khoi) return null;
  Object.keys(ban).forEach(function (k) {
    var b = ban[k]; if (k === cmKhoaLop_(lop) || !cmMoCua_(b).length) return;
    if (cmKhoiLop_(b.lop) !== khoi || cmMonLop_(b.lop).join('|') !== mons) return;
    var x = cmSoLop_(b.lop), d = 500;
    if (a && x) d = (a.loai === x.loai ? 0 : 100) + Math.abs(a.so - x.so) * 2 + (x.so > a.so ? 1 : 0);
    if (d < kc) { kc = d; tot = b; }
  });
  return tot;
}
/** Bản ghi dùng cho lớp: của chính lớp nếu đã có tiến trình, không thì của lớp gần nhất. → { b, muon } */
function cmBanDung_(lop, ban) {
  var b = ban[cmKhoaLop_(lop)];
  if (cmMoCua_(b).length) return { b: b, muon: '' };
  var g = cmLopGan_(lop, ban);
  return g ? { b: g, muon: g.lop } : { b: b, muon: '' };
}

/* ---------- lọc ngân hàng cho học sinh ---------- */
/** → null (không lọc) hoặc { mon: [tên chương mở] } theo các lớp của em. */
function cmMoCuaHs_(hs) {
  var ban = cmDocHet_(), out = null;
  (hs.lops || [hs.lop]).forEach(function (l) {
    /* thầy cô chưa lưu tay → tự dùng gợi ý từ Kế hoạch dạy học; lớp chưa có gì → mượn tiến trình của lớp gần nhất */
    var mo = cmMoCua_(cmBanDung_(l, ban).b);
    if (!mo.length) return;
    out = out || {};
    var mons = cmMonLop_(l);
    mons.forEach(function (m) {
      var co = mo.filter(function (x) { return (x.mon || m) === m; });
      if (co.length) out[m] = (out[m] || []).concat(co.map(function (x) { return { ten: x.ten, bai: x.bai || null }; }));
    });
  });
  return out;
}
function cmLoc_(hs, bank) {
  var mo = cmMoCuaHs_(hs);
  if (!mo) return bank;
  return bank.filter(function (c) {
    var m = typeof monCau_ === 'function' ? monCau_(c) : (c.Mon || 'Vật lý'), ds = mo[m];
    if (!ds) return true;
    return ds.some(function (t) {
      if (!cmKhopCh_(c.Chuong, t.ten)) return false;
      if (!t.bai || !t.bai.length || !String(c.Bai || '').trim()) return true;   /* mở cả chương, hoặc câu chưa gắn bài */
      return t.bai.some(function (b) { return cmKhopBai_(b, c.Bai); });
    });
  });
}

/* ---------- giáo viên ---------- */
/** gvChuongLop(token, lop) → { lop, khoi, mons, ds: [{ten, mon, soCau, sgk, mo, goiY}], coMo, goiYLuc, coKeHoach } */
function gvChuongLop(token, lop) {
  var a = gvAuth_(token);
  lop = ddLopCuaGv_(a, lop);
  var b = cmDocHet_()[cmKhoaLop_(lop)], st = b ? b.st : { mo: [], goiY: [] };
  var ds = cmDsChuong_(lop).map(function (x) {
    var m0 = st.mo.filter(function (y) { return (y.mon || x.mon) === x.mon && cmKhopCh_(y.ten, x.ten); })[0];
    x.mo = !!m0;
    var g = st.goiY.filter(function (y) { return y.mon === x.mon && cmKhopCh_(y.ten, x.ten); })[0];
    x.goiY = !!g; x.baiGoiY = g ? g.bai || '' : '';
    (x.bai || []).forEach(function (b) {
      b.mo = !!m0 && (!m0.bai || !m0.bai.length || m0.bai.some(function (t) { return cmKhopBai_(t, b.ten); }));
      b.goiY = !!g && (!g.baiSgk || g.baiSgk.some(function (t) { return cmKhopBai_(t, b.ten); }));
    });
    return x;
  });
  var dung = cmBanDung_(lop, cmDocHet_());
  return { lop: lop, khoi: cmKhoiLop_(lop), mons: cmMonLop_(lop), ds: ds, coMo: st.mo.length > 0, goiYLuc: st.goiYLuc || '', muon: dung.muon,
    thieu: !cmMoCua_(b).length,
    coKeHoach: !!String(docCauHinh_().KE_HOACH_DAY_HOC || '').trim() };
}

/** gvChuongLuu(token, lop, mo: [{ten, mon}]) – mảng rỗng = mở hết. */
function gvChuongLuu(token, lop, mo) {
  var a = gvAuth_(token);
  lop = ddLopCuaGv_(a, lop);
  mo = (mo instanceof Array ? mo : []).slice(0, 200).map(function (x) {
    var o = { ten: String(x && x.ten || '').slice(0, 150), mon: CM_MON[x && x.mon] || String(x && x.mon || '') };
    if (x && x.bai instanceof Array && x.bai.length) o.bai = x.bai.slice(0, 60).map(function (b) { return String(b).slice(0, 150); });
    return o;
  }).filter(function (x) { return x.ten; });
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var b = cmDocHet_()[cmKhoaLop_(lop)], st = b ? b.st : { mo: [], goiY: [], goiYLuc: '' };
    st.mo = mo;
    cmGhi_(b ? b.lop : lop, st, a.ten, b && b.dong);
    PropertiesService.getScriptProperties().setProperty('DATA_VER', String(Date.now()));
  } finally { lock.releaseLock(); }
  return gvChuongLop(token, lop);
}

/* ---------- gợi ý từ Sheet kế hoạch dạy học ---------- */
var CM_CHUNG = /^(chua|huong|dan|kiem|tra|ktra|on|tap|thi|bt|btap|btvn|tiet|tiep|bai|nang cao|va|cua|cac|nhung|mot|so|trong|the|thi|hoc|ki|ky|giua|cuoi|ly thuyet|lt|phan|chuong|\d+)$/;

/** Ngày "13/7" trong năm học có hôm nay → 'yyyy-MM-dd' (tháng 7–12 thuộc năm đầu năm học). */
function cmNgay_(s, homNay) {
  var m = /^\s*(\d{1,2})\s*\/\s*(\d{1,2})(?:\s*\/\s*(\d{2,4}))?\s*$/.exec(String(s || ''));
  if (!m) return '';
  var d = +m[1], th = +m[2]; if (d < 1 || d > 31 || th < 1 || th > 12) return '';
  var y0 = +homNay.slice(0, 4), t0 = +homNay.slice(5, 7), dau = t0 >= 7 ? y0 : y0 - 1;
  var y = m[3] ? (+m[3] < 100 ? 2000 + +m[3] : +m[3]) : (th >= 7 ? dau : dau + 1);
  return y + '-' + ('0' + th).slice(-2) + '-' + ('0' + d).slice(-2);
}

/** Tên bài trong lộ trình → chương SGK (khối, mã môn L/H/S). Hàm thuần. → tên chương hoặc '' */
function cmChuongTuBai_(bai, khoi, ma) { return cmTimBai_(bai, khoi, ma).ch; }
/** → { ch: chương, bai: bài SGK khớp ('' nếu khớp theo tên chương) } */
function cmTimBai_(bai, khoi, ma) {
  var tu = boDau_(bai).replace(/^bai\s*\d+\s*[:.]/, ' ').replace(/\(.*?\)/g, ' ').replace(/[^a-z0-9]+/g, ' ').trim().split(' ')
    .filter(function (w) { return w && !CM_CHUNG.test(w); });
  if (!tu.length) return { ch: '', bai: '' };
  var best = '', bestBai = '', diem = 0;
  ((typeof CT_KHTN !== 'undefined' && CT_KHTN[khoi]) || []).forEach(function (x) {
    if (ma && x[0] !== ma && !(x[0] === 'C' && ma === 'L')) return;
    [x[1]].concat(x[2] || []).forEach(function (t, ti) {
      var w = ' ' + boDau_(t).replace(/^bai\s*\d+\s*[.:]/, ' ').replace(/^chuong\s+[ivxlc0-9]+\s*[.:]?/, ' ').replace(/[^a-z0-9]+/g, ' ') + ' ';
      var trung = tu.filter(function (k) { return w.indexOf(' ' + k + ' ') >= 0; }).length, d = trung / tu.length;
      if (trung >= Math.min(2, tu.length) && d >= diem) { diem = d; best = x[1]; bestBai = ti ? t : ''; }   /* ngang điểm: lấy chương sau */
    });
  });
  return diem >= 0.6 ? { ch: best, bai: bestBai } : { ch: '', bai: '' };
}

/** Đọc 1 tab lộ trình (mảng giá trị hiển thị). Hàm thuần. → { khoaLop: [{ten, mon, bai, ngay}] } */
function cmDocLoTrinh_(rows, khoi, homNay, khoaCan) {
  var out = {};
  var iHd = -1;
  for (var i = 0; i < Math.min(8, rows.length); i++) if ((rows[i] || []).some(function (v) { return boDau_(v).trim() === 'bai'; })) { iHd = i; break; }
  if (iHd < 0) return out;
  var hd = rows[iHd].map(function (v) { return boDau_(v).trim(); });
  hd.forEach(function (h, j) {
    var kl = cmKhoaLop_(rows[iHd][j]);
    if (!kl || !khoaCan[kl]) return;
    var cBai = -1, cMon = -1;
    for (var k = j - 1; k >= 0; k--) { if (cBai < 0 && hd[k] === 'bai') cBai = k; if (cMon < 0 && hd[k] === 'mon') cMon = k; if (cBai >= 0 && cMon >= 0) break; }
    if (cBai < 0) return;
    var tenCot = boDau_(rows[iHd][j]);
    var monKhoi = /\bly\b/.test(tenCot) && !/hoa|sinh/.test(tenCot) ? 'L' : '', monDong = monKhoi || (/hoa/.test(tenCot) ? 'H' : /sinh/.test(tenCot) ? 'S' : 'L');
    for (var r = iHd + 1; r < rows.length; r++) {
      var row = rows[r] || [];
      if (cMon >= 0 && String(row[cMon] || '').trim()) {
        var mm = boDau_(row[cMon]); monDong = /sinh/.test(mm) ? 'S' : /hoa/.test(mm) ? 'H' : /ly/.test(mm) ? 'L' : monDong;
      }
      var ngay = cmNgay_(row[j], homNay), bai = String(row[cBai] || '').trim();
      if (!bai && cBai > 0 && !/^\s*\d*\s*$/.test(String(row[cBai - 1] || ''))) bai = String(row[cBai - 1]).trim();   /* Sheet lệch 1 cột */
      if (!ngay || ngay > homNay || !bai) continue;
      var ma = monKhoi || monDong, tb = cmTimBai_(bai, khoi, ma), ch = tb.ch;
      if (!ch) continue;
      var ds = out[kl] = out[kl] || [], e = ds.filter(function (x) { return x.ten === ch; })[0];
      if (!e) { e = { ten: ch, mon: CM_MON[ma === 'C' ? 'L' : ma] || 'Vật lý', bai: bai, ngay: ngay, baiSgk: [] }; ds.push(e); }
      if (tb.bai && e.baiSgk.indexOf(tb.bai) < 0) e.baiSgk.push(tb.bai); else if (!tb.bai) e.caChuong = true;
    }
  });
  /* chương xa nhất đã dạy của mỗi môn → coi như đã học mọi chương đứng trước (theo thứ tự SGK) */
  var ct = (typeof CT_KHTN !== 'undefined' && CT_KHTN[khoi]) || [];
  Object.keys(out).forEach(function (kl) {
    var xa = {};
    out[kl].forEach(function (x) { ct.forEach(function (c, i) { if (c[1] === x.ten) xa[x.mon] = Math.max(xa[x.mon] == null ? -1 : xa[x.mon], i); }); });
    /* chương đang học dở (xa nhất mỗi môn): mở tới bài xa nhất đã dạy; chương trước đó: cả chương */
    out[kl].forEach(function (x) {
      var i = -1; ct.forEach(function (c, k) { if (c[1] === x.ten) i = k; });
      if (x.caChuong || !x.baiSgk.length || i < 0 || i !== xa[x.mon]) { delete x.baiSgk; delete x.caChuong; return; }
      var bs = ct[i][2] || [], cuoi = -1;
      bs.forEach(function (b, k) { if (x.baiSgk.indexOf(b) >= 0) cuoi = Math.max(cuoi, k); });
      x.baiSgk = bs.slice(0, cuoi + 1); delete x.caChuong;
    });
    ct.forEach(function (c, i) {
      var mon = CM_MON[c[0] === 'C' ? 'L' : c[0]];
      if (xa[mon] != null && i < xa[mon] && !out[kl].some(function (x) { return x.ten === c[1]; })) out[kl].push({ ten: c[1], mon: mon, bai: '', ngay: '' });
    });
  });
  return out;
}

/** Cập nhật gợi ý cho mọi lớp (chạy trong đồng bộ). → số lớp có gợi ý */
function cmCapNhatGoiY_() {
  var id = layIdFile_(docCauHinh_().KE_HOACH_DAY_HOC || '');
  if (!id) return 0;
  var file;
  try { file = SpreadsheetApp.openById(id); } catch (e) { Logger.log('Kế hoạch dạy học: ' + e.message); return 0; }
  var hn = homNay_(), lopRows = docBang_(TAB.LOP), khoaCan = {}, tenLop = {};
  lopRows.forEach(function (r) { var t = chuanChu_(r[0]); if (t) { khoaCan[cmKhoaLop_(t)] = 1; tenLop[cmKhoaLop_(t)] = t; } });
  var gop = {};
  file.getSheets().forEach(function (sh) {
    var ten = boDau_(sh.getName());
    if (/ban sao/.test(ten) || !/lo trinh/.test(ten)) return;
    var mk = /lop\s*([6-9])\b|\b([6-9])\s*(new|-)/.exec(ten), khoi = mk ? (mk[1] || mk[2]) : '';
    if (!khoi) return;
    var kq = cmDocLoTrinh_(sh.getDataRange().getDisplayValues(), khoi, hn, khoaCan);
    Object.keys(kq).forEach(function (kl) {
      var ds = gop[kl] = gop[kl] || [];
      kq[kl].forEach(function (x) { if (!ds.some(function (y) { return y.ten === x.ten; })) ds.push(x); });
    });
  });
  var ban = cmDocHet_(), so = 0;
  Object.keys(gop).forEach(function (kl) {
    var b = ban[kl], st = b ? b.st : { mo: [], goiY: [], goiYLuc: '' };
    var moi = JSON.stringify(gop[kl].map(function (x) { return x.ten; }).sort());
    if (moi === JSON.stringify(st.goiY.map(function (x) { return x.ten; }).sort())) return;
    st.goiY = gop[kl]; st.goiYLuc = gioNay_();
    cmGhi_(b ? b.lop : tenLop[kl], st, 'Kế hoạch dạy học', b && b.dong);
    if (!b) ban = cmDocHet_();
    so++;
  });
  return so;
}

if (typeof module !== 'undefined') module.exports = Object.assign(module.exports || {}, { cmChuongTuBai_: cmChuongTuBai_, cmDocLoTrinh_: cmDocLoTrinh_ });

/** Học sinh: bài mới học gần nhất mỗi môn (theo Kế hoạch dạy học) → khoá chọn sẵn trong bộ chọn bài: '@bai:<chương>|<bài>' hoặc tên chương. */
function modDuLieuChuongMo_(hs, d) {
  var ban = cmDocHet_(), moi = [], dsCh = (d && d.chuong) || [];
  (hs.lops || [hs.lop]).forEach(function (l) {
    var b = ban[cmKhoaLop_(l)], gy = b ? b.st.goiY || [] : [];
    cmMonLop_(l).forEach(function (m) {
      var cuaMon = gy.filter(function (x) { return x.mon === m; });
      if (!cuaMon.length) return;
      var dang = cuaMon.filter(function (x) { return x.baiSgk && x.baiSgk.length; })[0] ||
        cuaMon.slice().sort(function (a, b2) { return String(b2.ngay || '') < String(a.ngay || '') ? -1 : 1; })[0];
      var c = dsCh.filter(function (cc) { return (cc.mon || 'Vật lý') === m && cmKhopCh_(cc.ten, dang.ten); })[0];
      if (!c) return;
      var tenBai = dang.baiSgk && dang.baiSgk.length ? dang.baiSgk[dang.baiSgk.length - 1] : '';
      var bb = tenBai ? (c.bai || []).filter(function (x) { return cmKhopBai_(x.ten, tenBai); })[0] : null;
      var k = bb ? '@bai:' + c.ten + '|' + bb.ten : c.ten;
      if (moi.indexOf(k) < 0) moi.push(k);
    });
  });
  return { moi: moi };
}

/** gvLopThieuChuong(token) → { lop: tên lớp đang mượn ('' nếu không có lớp nào để mượn) } cho các lớp của thầy cô chưa có tiến trình học. */
function gvLopThieuChuong(token) {
  var a = gvAuth_(token), ban = cmDocHet_(), out = {};
  var ds = (a.lop || []).filter(function (l) { return l && l !== '*'; });
  ds.forEach(function (l) { if (!cmMoCua_(ban[cmKhoaLop_(l)]).length) { var g = cmLopGan_(l, ban); out[l] = g ? g.lop : ''; } });
  return out;
}
