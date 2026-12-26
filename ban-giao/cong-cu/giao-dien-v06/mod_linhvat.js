/* ================= Mô-đun A: Linh vật =================
   Hình, tiến hoá và hiệu ứng chép nguyên từ app Habit (khối DONG-BO-HABIT, sinh bằng dongbo_linhvat.py).
   Phần dưới khối là mã riêng của App Học Tập (ES5): chọn linh vật, mốc tiến hoá theo cấp, lời thoại. */
/* <DONG-BO-HABIT> Tự sinh bởi dongbo_linhvat.py từ APP HABIT/index.html. KHÔNG sửa tay; sửa ở Habit rồi chạy lại. */
window.LVH = (function () {
const LINES = {
  dragon:{g:'thu',n:'Thần long',ic:'🐉',st:['Trứng rồng','Tiểu xà','Giao long','Ly long','Cù long','Giác long','Ứng long','Thanh long','Hoàng long','Thần Long']},
  phoenix:{g:'thu',n:'Thần điểu',ic:'🔥',st:['Tàn tro','Trứng lửa','Chim non','Hỏa tước','Hỏa điểu','Thanh loan','Xích phượng','Hỏa phượng','Kim phượng','Bất tử điểu']},
  cat:{g:'thu',n:'Thần miêu',ic:'🐱',st:['Mèo con','Mèo mướp','Mèo đêm','Linh miêu','Song vĩ miêu','Lôi miêu','Vân miêu','Kim miêu','Miêu vương','Thần miêu']},
  wolf:{g:'thu',n:'Thần lang',ic:'🐺',st:['Sói con','Sói non','Sói săn','Sói đầu đàn','Sói trăng','Băng lang','Lôi lang','Thiên lang','Lang vương','Thần lang']},
  hero:{g:'nguoi',n:'Chiến thần',ic:'⚔️',st:['Mã Siêu','Triệu Vân','Lữ Bố','Quan Vũ','Nhạc Phi','Hàn Tín','Hạng Vũ','Na Tra','Nhị Lang Thần','Tề Thiên Đại Thánh']},
  sage:{g:'nguoi',n:'Tu tiên',ic:'☯️',st:['Luyện Khí','Trúc Cơ','Kim Đan','Nguyên Anh','Hóa Thần','Luyện Hư','Hợp Thể','Đại Thừa','Độ Kiếp','Chân Tiên']},
  tree:{g:'tn',n:'Thần mộc',ic:'🌳',st:['Hạt giống','Mầm non','Chồi biếc','Cây non','Cây xanh','Cây hoa','Cây trái','Đại thụ','Cổ thụ','Thần mộc']},
  star:{g:'tn',n:'Tinh tú',ic:'✨',st:['Bụi vũ trụ','Tinh vân','Tiền sao','Sao sơ sinh','Ngôi sao','Sao đôi','Chòm sao','Cụm sao','Thiên hà','Tinh tú']}
};
const _n = (c,o) => c + (o && /opacity/.test(o) ? ' n' : '');
const _e = (x,y,rx,ry,c,o) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" class="${_n(c,o)}"${o||''}/>`;
const _c = (x,y,r,c,o) => `<circle cx="${x}" cy="${y}" r="${r}" class="${_n(c,o)}"${o||''}/>`;
const _p = (d,c,o) => `<path d="${d}" class="${_n(c,o)}"${o||''}/>`;
const _l2 = (d,c,w) => `<path d="${d}" class="ol" style="stroke-width:${w+2.8}"/><path d="${d}" class="s${c}" style="stroke-width:${w}"/>`;
const _eyes = (x,y,g,r) => '<g class="pt-eye">' + [-1,1].map(s => _c(x+s*g,y,r,'k n') + _c(x+s*g+r*.3,y-r*.35,r*.38,'w n')).join('') + '</g>';
const _geyes = (x,y,g,r) => '<g class="pt-eye">' + [-1,1].map(s => `<ellipse cx="${x+s*g}" cy="${y}" rx="${r*.75}" ry="${r}" class="k n"/><ellipse cx="${x+s*g}" cy="${y}" rx="${r*.42}" ry="${r*.68}" class="ey n"/>`).join('') + '</g>';
const _smile = (x,y,w) => _p(`M${x-w},${y} Q${x},${y+w*.9} ${x+w},${y}`,'ln');
const _spark = (x,y,r,c) => _p(`M${x},${y-r} Q${x},${y} ${x+r},${y} Q${x},${y} ${x},${y+r} Q${x},${y} ${x-r},${y} Q${x},${y} ${x},${y-r}Z`,(c||'g') + ' n pt-sp');
const _crown = (x,y,s) => `<g transform="translate(${x},${y}) scale(${s})">${_p('M-10,0 L-12,-10 L-5,-5 L0,-13 L5,-5 L12,-10 L10,0Z','g')}${_c(0,-13,1.8,'w n')}${_c(-12,-10,1.4,'w n')}${_c(12,-10,1.4,'w n')}</g>`;
const _leaf = (x,y,rot,s,c) => `<path transform="translate(${x},${y}) rotate(${rot}) scale(${s})" d="M0,0 Q6,-11 20,-8 Q15,6 0,0Z" class="${c}"/>`;
const _flame = (x,y,s,c,o) => `<g class="pt-fl"><path transform="translate(${x},${y}) scale(${s})" d="M0,0 C-9,-2 -9,-13 -3,-19 C-3,-13 2,-13 1,-24 C9,-17 10,-5 0,0Z" class="${_n(c,o)}"${o||''}/></g>`;
const _cloud = (x,y,s,o) => `<g class="pt-cl"><path transform="translate(${x},${y}) scale(${s})" d="M-14,4 Q-18,-2 -11,-4 Q-10,-11 -2,-8 Q4,-14 10,-7 Q18,-7 16,1 Q18,5 12,5Z" class="w n" opacity="${o}"/></g>`;

function artTree(k){
  /* tán lá: viền chung + 3 lớp màu, không đường kẻ bên trong */
  const can = (L) => L.map(b => _c(b[0],b[1],b[2]+1.7,'k n')).join('') + L.map(b => _c(b[0],b[1],b[2],'b n')).join('')
    + L.map(b => _c(b[0]-b[2]*.16,b[1]-b[2]*.2,b[2]*.78,'a n')).join('') + L.slice(0,3).map(b => _c(b[0]-b[2]*.3,b[1]-b[2]*.38,b[2]*.42,'c n',' opacity=".3"')).join('');
  const ground = (w) => _e(50,90,w,4.4,'sh n') + _p(`M${50-w},90 Q50,${82-w*.08} ${50+w},90Z`,'wd') + _p(`M${50-w*.6},86.6 l1.6,-4 l1,4 M${50+w*.5},86 l1.4,-3.6 l1.2,3.6 M${50-w*.15},84.6 l1.2,-3 l1,3`,'sa2',' style="stroke-width:1.4"');
  const leaf = (x,y,r,s,c) => `<g class="pt-lf">` + `<path transform="translate(${x},${y}) rotate(${r}) scale(${s})" d="M0,0 Q5,-8 16,-7 Q12,3 0,0Z" class="${c}"/>` + `<path transform="translate(${x},${y}) rotate(${r}) scale(${s})" d="M1,-.6 Q8,-4 14,-6" class="ln" style="stroke-width:.8;opacity:.4"/>` + '</g>';
  const stem = (d,w) => _l2(d,'b',w);
  let o = '';
  if (k === 0) return ground(24) + _e(50,80,8,10,'wd') + _p('M50,70 Q53,76 51,88','ln',' style="stroke-width:.9;opacity:.4"') + _e(47.4,76,2.2,3.6,'c n',' opacity=".35"');
  if (k === 1) return ground(24) + _e(50,81,7.4,9,'wd') + _p('M47,74 L50,78 L48,81','ln',' style="stroke-width:1"') + stem('M50,74 Q49,64 52,58',2.4) + leaf(52,58,-40,.55,'a') + leaf(52,59,-150,.5,'c') + _p('M49,88 Q46,92 43,92 M51,89 Q54,93 57,92','ln',' style="stroke-width:1;opacity:.5"');
  if (k === 2) return ground(26) + stem('M50,86 Q48,66 51,48',2.8) + leaf(51,50,-40,.8,'a') + leaf(51,51,-145,.75,'c') + leaf(50,64,-20,.7,'c') + leaf(50,66,-165,.66,'a');
  if (k === 3) return ground(28) + stem('M50,87 Q46,62 51,30',3.2) + stem('M49,62 Q40,56 36,50',2) + stem('M50,50 Q58,46 62,40',2)
    + leaf(51,32,-60,.9,'a') + leaf(51,33,-130,.85,'c') + leaf(36,50,-150,.8,'a') + leaf(36,51,-210,.6,'c') + leaf(62,40,-30,.8,'c') + leaf(62,41,40,.6,'a') + leaf(49,72,-20,.6,'a') + leaf(49,74,-170,.55,'c');
  if (k === 9){ /* Thần Mộc: Cây Thế Giới trên đảo bay */
    let w = _c(50,46,46,'g n',' opacity=".1"') + _c(50,40,30,'g n',' opacity=".1"');
    [[14,14],[86,12],[8,40],[92,44],[28,6],[72,4]].forEach((p,j) => { w += _c(p[0],p[1],j % 2 ? .9 : 1.3,'w n',' opacity=".8"'); });
    /* đảo bay + thác nước */
    w += _p('M14,80 Q50,74 86,80 Q84,88 72,92 Q62,104 50,106 Q38,104 28,92 Q16,88 14,80Z','as') + _p('M14,80 Q50,74 86,80 Q50,84 14,80Z','b') + _p('M30,94 L36,90 M60,98 L66,92 M44,100 L50,96','ln',' style="stroke-width:1;opacity:.4"');
    w += _p('M17,81 L16,102 L22,102 L23,82Z','qi',' style="fill:#bfe6f5;stroke:none;opacity:.9"') + _p('M18,86 L18,98 M21,84 L20.6,96','qi',' style="stroke:#fff;stroke-width:.8;opacity:.8"') + _p('M19,100 Q21,104 23,100','qi',' style="stroke:#bfe6f5;stroke-width:2"');
    /* rễ ôm đảo */
    w += _l2('M44,80 Q30,83 27,93','wd',3) + _l2('M56,80 Q70,83 73,93','wd',3) + _l2('M50,82 Q49,92 50,100','wd',2.4) + _l2('M42,79 Q30,78.6 20,80.6','wd',1.8) + _l2('M58,79 Q70,78.6 80,80.6','wd',1.8) + _p('M24,79 l1,-3 l1,3 M70,78.6 l1,-3 l1,3 M34,78 l1,-2.6 l1,2.6','sa2',' style="stroke-width:1.2"');
    /* thân xoắn và cành lớn */
    w += _p('M42,80 Q46,66 44,56 Q38,50 26,46 L28,42 Q40,46 46,50 Q46,42 48,34 L52,34 Q54,42 54,50 Q62,44 74,42 L75,46 Q62,50 56,56 Q54,66 58,80Z','wd');
    w += _p('M47,78 Q49,66 47,58 M53,76 Q52,66 54,60 M49,52 Q50,44 50,38','ln',' style="stroke-width:1;opacity:.4"');
    /* tán lớn như vòm trời */
    const CW = [[50,22,15],[34,24,13],[66,24,13],[20,32,11],[80,32,11],[12,42,8],[88,42,8],[28,38,11],[72,38,11],[42,34,12],[58,34,12],[50,12,10],[38,12,8],[62,12,8]];
    w += CW.map(b => _c(b[0],b[1],b[2]+4.2,'g n',' opacity=".22"')).join('') + can(CW);
    /* lá vàng và quả sáng */
    [[30,20],[46,14],[64,18],[76,30],[22,36],[56,30],[40,28],[86,40],[14,40],[68,36]].forEach((p,j) => { w += _c(p[0],p[1],j % 3 ? 1.1 : 1.9,'g n',' opacity=".9"'); });
    w += _c(50,26,3.4,'g') + _c(49,25,1.1,'w n',' opacity=".8"') + _spark(50,26,7,'g');
    return `<g transform="translate(50,52) scale(.9) translate(-50,-54)">${w}</g>`;
  }
  /* từ cấp 5: thân gỗ có cành; q = kiểu hình gốc (đã bỏ cấp Vươn cao) */
  const q = k >= 4 && k <= 7 ? k + 1 : k, kk = k;
  const S = [0,0,0,0,.62,.74,.82,.88,.92,.97][q];
  const W = q >= 8 ? 9 : 6;
  const trunk = `M${-W},0 Q${-W+1},-14 -4,-24 Q-12,-32 -20,-36 L-17,-39 Q-9,-34 -3,-29 Q-2,-38 -1,-46 L1,-46 Q2,-38 3,-30 Q10,-36 17,-40 L19,-37 Q11,-31 4,-24 Q${W-1},-14 ${W},0` + (q >= 8 ? ' Q16,2 22,3 L-22,3 Q-16,2 -9,0Z' : 'Z');
  const bark = _p('M-2,-6 Q-3,-14 -2,-20 M2,-4 Q3,-12 1,-18 M-1,-26 Q0,-30 0,-34','ln',' style="stroke-width:.9;opacity:.35"');
  const roots = q >= 8 ? _p('M-12,2 Q-20,4 -28,7 M12,2 Q20,4 28,7 M-4,2 Q-8,6 -12,8','ln',' style="stroke-width:1.2;opacity:.45"') : '';
  const C = {
    4:[[0,-50,15],[-11,-42,10],[11,-42,10]],
    5:[[0,-54,16],[-15,-44,12],[15,-44,12],[-7,-38,11],[8,-38,11]],
    6:[[0,-58,16],[-17,-48,13],[17,-48,13],[-26,-38,9],[26,-38,9],[-8,-40,12],[9,-40,12]],
    7:[[0,-58,16],[-17,-48,13],[17,-48,13],[-26,-38,9],[26,-38,9],[-8,-40,12],[9,-40,12]],
    8:[[0,-62,16],[-18,-54,13],[18,-54,13],[-30,-43,11],[30,-43,11],[-14,-42,11],[14,-42,11],[0,-46,12]],
    9:[[0,-64,16],[-19,-57,14],[19,-57,14],[-33,-45,12],[33,-45,12],[-16,-42,12],[16,-42,12],[0,-48,13],[-10,-72,9],[10,-72,9]]
  }[q];
  let g = `<path d="${trunk}" class="wd"/>` + bark + roots + can(C);
  if (q === 6) [[-14,-52],[10,-60],[20,-44],[-24,-40],[2,-44],[-6,-62],[24,-52]].forEach(f => { g += [0,72,144,216,288].map(a => `<circle cx="${f[0]}" cy="${f[1]-1.6}" r="1.3" class="w n" transform="rotate(${a} ${f[0]} ${f[1]})"/>`).join('') + _c(f[0],f[1],.8,'g n'); });
  if (q === 7) [[-14,-50],[12,-58],[22,-42],[-24,-38],[4,-42],[-4,-62]].forEach(f => { g += _c(f[0],f[1],2.4,'mn') + _p(`M${f[0]},${f[1]-2.4} l.6,-1.6`,'ln',' style="stroke-width:.8"'); });
  if (q === 9) [[-22,-60],[6,-74],[28,-48],[-34,-36],[14,-36],[-6,-48],[22,-64]].forEach(f => { g += _c(f[0],f[1],1.2,'g n',' opacity=".85"'); });
  const grove = kk >= 8 ? [[18,74,.5],[82,74,.5],[8,80,.66],[92,80,.66],[26,80,.56],[74,80,.56],[14,86,.6],[86,86,.6],[33,88,.44],[67,88,.44],[22,90,.4],[78,90,.4]].map(p => `<g transform="translate(${p[0]},${p[1]}) scale(${p[2]})">${_p('M-3,8 L-2,-6 L2,-6 L3,8Z','wd')}${can([[0,-14,9],[-7,-8,7],[7,-8,7]])}</g>`).join('') : '';
  o += ground(q >= 8 ? 36 : 30) + grove + (q === 9 ? _c(50,46,40,'g n',' opacity=".08"') : '') + `<g transform="translate(50,88) scale(${S})">${g}</g>`;
  return o;
}


/* ---------- bộ dựng rồng dùng chung ---------- */
function _dt(P, wmax, wmin){
  const pts = [], N = 9;
  for (let a = 0; a < P.length-1; a++){ const p0 = P[Math.max(a-1,0)], p1 = P[a], p2 = P[a+1], p3 = P[Math.min(a+2,P.length-1)];
    for (let b = 0; b < N; b++){ const t = b/N, t2 = t*t, t3 = t2*t; pts.push([0,1].map(d => .5*((2*p1[d]) + (-p0[d]+p2[d])*t + (2*p0[d]-5*p1[d]+4*p2[d]-p3[d])*t2 + (-p0[d]+3*p1[d]-3*p2[d]+p3[d])*t3))); } }
  pts.push(P[P.length-1]);
  const n = pts.length;
  const tan = pts.map((p,q) => { const a = pts[Math.max(q-1,0)], b = pts[Math.min(q+1,n-1)], dx = b[0]-a[0], dy = b[1]-a[1], l = Math.hypot(dx,dy) || 1; return [dx/l, dy/l]; });
  const wid = q => { const t = q/(n-1); return wmin + (wmax-wmin) * Math.pow(1-t, .85) * (t < .06 ? .85 + t*2.5 : 1); };
  const upN = q => { const nx = -tan[q][1], ny = tan[q][0]; return ny > 0 ? [-nx,-ny] : [nx,ny]; };
  const poly = pp => pp.map((p,q) => (q ? 'L' : 'M') + p[0].toFixed(1) + ',' + p[1].toFixed(1)).join('');
  return {pts,n,tan,wid,upN,poly};
}
function _dbody(T, cls, belly){
  const {pts,n,wid,upN,poly,tan} = T, L = [], R = [];
  pts.forEach((p,q) => { const w = wid(q)/2, nx = -tan[q][1], ny = tan[q][0]; L.push([p[0]+nx*w,p[1]+ny*w]); R.push([p[0]-nx*w,p[1]-ny*w]); });
  let g = `<path d="${poly(L)}${poly(R.slice().reverse()).replace('M','L')}Z" class="${cls || 'a'}"/>`;
  if (belly === false) return g;
  const f = (q,k2) => { const u = upN(q), w = wid(q)/2; return [pts[q][0]-u[0]*w*k2, pts[q][1]-u[1]*w*k2]; };
  const b1 = pts.map((p,q) => f(q,.15)), b2 = pts.map((p,q) => f(q,.92));
  g += `<path d="${poly(b1)}${poly(b2.slice().reverse()).replace('M','L')}Z" class="c n" opacity=".92"/>`;
  for (let q = 3; q < n-2; q += 3){ const a = f(q,.15), b = f(q,.92); g += `<path d="M${a[0].toFixed(1)},${a[1].toFixed(1)} L${b[0].toFixed(1)},${b[1].toFixed(1)}" class="ln" style="stroke-width:.9;opacity:.45"/>`; }
  for (let q = 2; q < n-2; q += 2){ const u = upN(q), w = wid(q)/2; g += _c(pts[q][0]+u[0]*w*.45, pts[q][1]+u[1]*w*.45, Math.max(.8,w*.17),'b n',' opacity=".55"'); }
  return g;
}
function _dspines(T, from, to, step, sz, cls){
  const {pts,n,tan,wid,upN} = T; let g = '';
  for (let q = Math.round(from*(n-1)); q < Math.round(to*(n-1)); q += step){ const u = upN(q), p = pts[q], w = wid(q)/2, z = sz + w*.5*(1 - q/n), b = [p[0]+u[0]*w*.9, p[1]+u[1]*w*.9], tp = [b[0]+u[0]*z - tan[q][0]*z*.9, b[1]+u[1]*z - tan[q][1]*z*.9];
    g += _p(`M${b[0]-tan[q][0]*2.4},${b[1]-tan[q][1]*2.4} L${tp[0].toFixed(1)},${tp[1].toFixed(1)} L${b[0]+tan[q][0]*2.4},${b[1]+tan[q][1]*2.4}Z`, cls || 'mn'); }
  return g;
}
function _dlegs(T, ts, ls, glow, cl){
  const {pts,n,tan,wid,upN} = T; let g = '';
  ts.forEach((t,q2) => { const q = Math.round(t*(n-1)), p = pts[q], u = upN(q), d = [-u[0],-u[1]], w = wid(q)/2;
    const b = [p[0]+d[0]*w*.6, p[1]+d[1]*w*.6], kn = [b[0]+d[0]*7*ls - tan[q][0]*4, b[1]+d[1]*7*ls - tan[q][1]*4], e = [kn[0]+d[0]*5*ls + tan[q][0]*5, kn[1]+d[1]*5*ls + tan[q][1]*5];
    g += _l2(`M${b[0].toFixed(1)},${b[1].toFixed(1)} Q${kn[0].toFixed(1)},${kn[1].toFixed(1)} ${e[0].toFixed(1)},${e[1].toFixed(1)}`,'a',3.8*ls);
    (cl === 5 ? [-1,-.5,0,.5,1] : [-.7,0,.7]).forEach(an => { const ca = Math.atan2(d[1],d[0]) + an, tp = [e[0]+Math.cos(ca)*5*ls, e[1]+Math.sin(ca)*5*ls]; g += _l2(`M${e[0].toFixed(1)},${e[1].toFixed(1)} L${tp[0].toFixed(1)},${tp[1].toFixed(1)}`,'g',1.6); });
    if (glow && q2 === 0) g += _c(e[0]-4,e[1]+6,6,'g n',' opacity=".3"') + _c(e[0]-4,e[1]+6,3.8,'g') + _c(e[0]-5,e[1]+4.8,1.1,'w n'); });
  return g;
}
function _dtail(T, sz, cls){
  const {pts,n,tan} = T, e = pts[n-1], ang = Math.atan2(tan[n-1][1],tan[n-1][0])*180/Math.PI + 90; let g = '';
  [-34,0,34].forEach(r => { g += `<g transform="translate(${e[0]},${e[1]}) rotate(${ang+r}) scale(${sz})">${_flame(0,0,1,r ? (cls || 'mn') : 'g')}</g>`; });
  return g;
}
function _dhead(o){
  o = Object.assign({hn:0,mane:0,mc:'mn',wh:0,beard:0,crown:0,ear:1}, o);
  let h = '';
  if (o.mane >= 1) h += _p('M6,-8 C16,-20 30,-18 42,-30 C36,-14 26,-6 12,2Z', o.mc);
  if (o.mane >= 2) h += _p('M6,-2 C18,-8 32,-2 46,-10 C38,0 28,8 12,8Z', o.mc2 || o.mc);
  if (o.mane >= 3) h += _p('M8,4 C20,2 34,10 46,6 C38,16 26,18 12,14Z', o.mc);
  if (o.hn === 1) h += _p('M2,-9 Q6,-14 8,-19 Q9,-13 8,-8Z','g');
  if (o.hn === 2) h += _p('M2,-9 Q10,-20 16,-34 Q12,-18 8,-8Z','g') + _p('M9,-20 Q4,-26 -2,-28 Q4,-22 6,-17Z','g') + _p('M11,-24 Q17,-26 22,-24 Q17,-22 13,-20Z','g');
  if (o.hn === 3) h += _p('M2,-9 Q12,-24 20,-42 Q16,-24 9,-8Z','g') + _p('M11,-22 Q4,-30 -6,-32 Q2,-24 7,-17Z','g') + _p('M15,-32 Q22,-36 30,-34 Q23,-31 17,-27Z','g') + _p('M18,-38 Q24,-46 30,-46 Q26,-41 21,-34Z','g') + _p('M7,-16 Q-1,-18 -8,-14 Q-1,-12 5,-10Z','g');
  if (o.hn === 4) h += _l2('M2,-9 Q8,-24 20,-22 Q30,-19 26,-10 Q22,-8 21,-13','g',3.4) + _l2('M5,-8 Q9,-16 15,-16','g',2.4);
  if (o.ear) h += _p('M0,-3 L13,-5 L8,2 L17,6 L3,7Z','c');
  h += _p('M8,-9 Q-4,-15 -16,-10 L-33,-8 Q-37,-12 -34,-16 Q-28,-14 -26,-9 Q-40,-7 -39,-1 Q-38,3 -31,3 L-15,6 Q-8,13 4,11 Q14,7 12,-3Z','a');
  h += _p('M-31,4 Q-34,9 -26,10 L-8,13 Q0,15 6,11 Q-6,9 -14,6Z','c');
  h += _p('M-30,3 l2,4.4 l2,-4.2Z M-23,4 l1.8,4 l1.8,-3.6Z','w n');
  h += _p('M-18,-8 L-5,-6 L-8,-1.4 Q-14,-1 -18,-8Z','ey n') + _c(-10,-5,1.5,'k n') + _p('M-20,-10 L-3,-7.4','ln',' style="stroke-width:1.9"') + _c(-35,-6,1,'k n');
  if (o.wh) h += _l2('M-35,0 Q-52,-6 -58,8 Q-60,17 -52,19','g',1.5) + _l2('M-33,3 Q-46,13 -41,25','g',1.5);
  if (o.beard) h += _p('M-20,11 L-24,23 L-15,13 L-14,25 L-7,13Z', o.mc);
  if (o.crown) h += _crown(-6,-12,.55);
  return `<g class="pt-dh">${h}</g>`;
}
const _dh = (h,x,y,rot,sc) => `<g transform="translate(${x},${y}) rotate(${rot}) scale(${sc})">${h}</g>`;
const _wave = (y,o) => `<g clip-path="url(#evc)"><path d="M0,${y} Q8,${y-6} 16,${y} T32,${y} T48,${y} T64,${y} T80,${y} T96,${y} T112,${y} L112,110 L0,110Z" class="w n" opacity="${o}"/></g>`;

function _dFeatherWing(x,y,rot,sc,cls1,cls2){
  let f = '';
  [[0,34],[-12,40],[-24,40],[-36,34],[-48,26]].forEach(a => { f += `<g transform="rotate(${a[0]})">${_p(`M0,0 Q5,-${a[1]*.5} 0,-${a[1]} Q-5,-${a[1]*.5} 0,0Z`, cls1)}${_p(`M0,-4 L0,-${a[1]-5}`,'ln',' opacity=".35"')}</g>`; });
  return `<g transform="translate(${x},${y}) rotate(${rot}) scale(${sc})">${f}${_p('M-5,4 Q0,-8 12,-6 Q8,2 -5,4Z', cls2)}</g>`;
}

function artDragon(k){
  let o = _e(50,92,26,4,'sh n');
  if (k === 0) return o + _e(50,66,19,24,'a') + _e(43,56,5,8,'w n',' opacity=".3"') + [[44,62],[56,62],[50,72],[38,72],[62,72],[44,82],[56,82],[50,52]].map(p => _p(`M${p[0]-5},${p[1]-3} Q${p[0]},${p[1]+5} ${p[0]+5},${p[1]-3}`,'sc2')).join('') + _spark(76,40,4);
  if (k === 1){ /* Rắn: cuộn tròn, ngóc đầu */
    const T = _dt([[50,40],[58,52],[70,62],[64,76],[46,80],[32,72],[38,62],[52,64],[56,70]], 11, 2.2);
    let g = _dbody(T,'a');
    g += _p('M34,36 Q50,22 66,36 Q60,48 50,51 Q40,48 34,36Z','a') + _p('M50,30 L50,46','ln',' style="stroke-width:1.2;opacity:.4"') + _p('M42,34 L47,38 M58,34 L53,38','ln',' style="stroke-width:2"') + _p('M38,31 L46,38 L40,41Z M62,31 L54,38 L60,41Z','ey n');
    g += _l2('M50,52 L50,60 L46,65 M50,60 L54,65','mn',1.6) + _p('M48,57 Q50,60 52,57','ln');
    g += _c(50,67,1.2,'g n') ;
    return o + g + _spark(80,32,3.4) ;
  }
  if (k === 2){ /* Giao long: thủy long bơi giữa sóng */
    const T = _dt([[26,50],[38,60],[52,50],[66,60],[80,50],[92,56]], 12, 2.6);
    let g = _wave(78,.2) + _dspines(T,.06,.9,2,3.4,'c') + _dbody(T,'a') + _dlegs(T,[.2,.42],.7,0,3) ;
    g += _dh(_dhead({hn:0,mane:0,wh:0,beard:1,mc:'c',ear:1}),22,49,-4,.55);
    [[34,66],[56,68],[74,66]].forEach(p => { g += _p(`M${p[0]-4},${p[1]} q4,-5 8,0`,'w n',' opacity=".55"'); });
    return o + g + _wave(86,.35) + _spark(14,26,3);
  }
  if (k === 3){ /* Ly long: không sừng, thân mập như tượng đình, đuôi cuộn xoắn ốc */
    const T = _dt([[34,56],[46,63],[58,68],[70,68],[80,62],[84,52],[80,44],[72,42],[68,48],[72,52]], 21, 3);
    let g = _dspines(T,.12,.62,3,3,'b') + _dbody(T,'a',true) + _dlegs(T,[.06,.16,.34,.44],1.15,0,3);
    /* hoa văn xoắn mây trên thân như tượng đình */
    [[50,62],[62,66],[73,62]].forEach(p => { g += _p(`M${p[0]-3},${p[1]} Q${p[0]-3},${p[1]-4} ${p[0]},${p[1]-4} Q${p[0]+3},${p[1]-4} ${p[0]+3},${p[1]-1} Q${p[0]+3},${p[1]+1} ${p[0]+1},${p[1]+1}`,'sc2',' style="stroke-width:1.4"'); });
    /* chòm lông xoăn cuối đuôi */
    g += _p('M72,52 Q80,54 82,62 Q76,58 72,58Z','mn') + _p('M72,52 Q78,48 86,50 Q80,54 74,55Z','mn') + _c(72,53,2.2,'mn');
    /* bờm xoăn sau gáy */
    [[38,38,3.6],[44,35,3.4],[49,39,3.2],[52,45,3]].forEach(c => { g += _c(c[0],c[1],c[2],'mn') + _p(`M${c[0]-1.4},${c[1]} Q${c[0]},${c[1]-1.8} ${c[0]+1.4},${c[1]}`,'ln',' style="stroke-width:.9"'); });
    g += _dh(_dhead({hn:0,mane:0,mc:'mn',beard:1,ear:1}),29,49,-10,.72);
    return o + `<g transform="translate(50,60) scale(.95) translate(-56,-58)">${g}</g>` + _cloud(16,90,1,.5) + _spark(14,26,3.4) + _spark(86,24,3);
  }
  if (k === 4){ /* Cù long: thân cuộn vòng, sừng cong xoắn */
    const P = []; for (let a = 0; a < 11; a++){ const t = -2.4 + a*.56; P.push([50 + 27*Math.cos(t) * (1 - a*.025), 56 + 27*Math.sin(t) * (1 - a*.025)]); }
    const T = _dt(P, 14, 3);
    let g = _dspines(T,.08,.95,3,3,'g') + _dbody(T,'a') + _dlegs(T,[.14,.34,.6],.9,0,3);
    g += _c(50,56,5,'g n',' opacity=".35"') + _c(50,56,3,'g') + _c(49,55,1,'w n');
    g += _dh(_dhead({hn:4,mane:1,mc:'mn',wh:1,ear:1}),P[0][0]-2,P[0][1]-1,-24,.55);
    g += _dtail(T,.7,'mn');
    return o + g;
  }
  if (k === 5){ /* Giác long: chân dung đầu rồng sừng khổng lồ nhô lên từ mây */
    const T = _dt([[56,56],[68,62],[74,74],[70,92]], 20, 14);
    let g = _dbody(T,'a') + _dspines(T,.05,.7,2,5,'mn');
    g += _dh(_dhead({hn:3,mane:3,mc:'mn',mc2:'g',wh:1,beard:1,ear:1}),52,52,-6,.9);
    g += _p('M40,26 l2,-8 l3,6 l3,-8 l2,8Z','g');
    return o + g + _cloud(30,92,1.6,.5) + _cloud(76,95,1.4,.45) + _cloud(50,98,1.2,.4);
  }
  if (k === 6){ /* Ứng long: có cánh vũ bay, thân gọn */
    const T = _dt([[34,44],[50,40],[62,50],[60,64],[46,70],[36,78],[42,86]], 15, 3);
    let g = _dFeatherWing(60,48,80,1.05,'wg','b') + _dFeatherWing(58,46,42,1.25,'wg','b');
    g += _dspines(T,.05,.8,3,3,'mn') + _dbody(T,'a') + _dlegs(T,[.22,.4,.62,.76],.9,0,3);
    g += _dh(_dhead({hn:1,mane:1,mc:'mn',wh:0,ear:1}),32,43,-12,.64) + _dtail(T,.6,'mn');
    return o + g + _cloud(24,92,1,.5);
  }
  if (k === 7){ /* Thanh long: rồng xanh đông phương, cuộn chữ S ngang, cưỡi mây */
    const T = _dt([[36,36],[50,29],[68,29],[80,40],[76,54],[58,60],[38,58],[24,66],[26,80],[44,87],[66,85],[84,76],[92,62]], 15, 3);
    let g = _dspines(T,.07,.87,2,3.4,'mn') + _dbody(T,'a') + _dlegs(T,[.2,.36,.62,.78],1,0,3);
    g += _dh(_dhead({hn:2,mane:3,mc:'mn',wh:1,beard:1,ear:1}),34,35,-10,.78) + _dtail(T,1.05,'mn');
    return o + g.replace(/^/,`<g transform="translate(50,56) scale(.92) translate(-50,-56)">`) + '</g>' + _cloud(22,93,1.1,.5) + _cloud(80,93,.9,.4);
  }
  if (k === 8){ /* Hoàng long: rồng vàng vút thẳng lên cầm ngọc, vầng nhật phía sau */
    const T = _dt([[48,22],[62,30],[54,44],[38,54],[44,66],[62,72],[62,82],[50,82],[40,76]], 17, 3.5);
    let g = _c(52,40,30,'g n',' opacity=".18"') + _c(52,40,22,'g n',' opacity=".2"');
    g += _dspines(T,.05,.85,2,3.8,'mn') + _dbody(T,'a') + _dlegs(T,[.26,.4,.62,.76],1,1,5);
    g += _dh(_dhead({hn:3,mane:3,mc:'mn',mc2:'g',wh:1,beard:1,ear:1}),48,21,-30,.7) + _dtail(T,.8,'mn');
    return o + g + _cloud(22,92,1.1,.5) + _cloud(82,93,.9,.4);
  }
  /* k === 9, Thần Long: có cánh, ngọc, vương miện, hào quang */
  const T = _dt([[36,36],[50,29],[68,29],[80,40],[76,54],[58,60],[38,58],[24,66],[26,80],[44,87],[66,85],[84,76],[92,62]], 16, 3.2);
  let g = '';
  const bp = T.pts[Math.round(T.n*.42)];
  g += `<g transform="translate(${bp[0]},${bp[1]-4}) rotate(-8) scale(1.05)">${_p('M0,0 C-4,-22 6,-40 28,-46 C23,-36 27,-32 34,-34 C28,-24 34,-20 40,-20 C32,-12 34,-6 38,-4 C22,-2 8,2 0,0Z','g')}${_p('M0,0 C8,-16 20,-30 28,-46 M0,0 C12,-12 26,-22 34,-34 M0,0 C14,-8 28,-14 40,-20','ln',' opacity=".5"')}</g>`;
  g += `<g transform="translate(${bp[0]},${bp[1]-4}) rotate(-38) scale(.85)">${_p('M0,0 C-4,-22 6,-40 28,-46 C23,-36 27,-32 34,-34 C28,-24 34,-20 40,-20 C32,-12 34,-6 38,-4 C22,-2 8,2 0,0Z','g')}</g>`;
  g += _dspines(T,.07,.87,2,3.6,'g') + _dbody(T,'a') + _dlegs(T,[.2,.36,.62,.78],1.1,1,5);
  g += _dh(_dhead({hn:3,mane:3,mc:'mn',mc2:'g',wh:1,beard:1,crown:1,ear:1}),34,35,-10,.85) + _dtail(T,1.2,'g');
  o += _cloud(24,92,1.1,.32) + _cloud(80,93,.9,.26) + _cloud(86,22,.8,.2);
  o += `<g transform="translate(50,56) scale(.9) translate(-50,-56)">${g}</g>`;
  return o + _spark(10,24,5) + _spark(92,52,4);
}

/* ---------- bộ dựng chim lửa ---------- */
function _bhead(o){
  o = Object.assign({cr:0,wt:0}, o); let h = '';
  for (let q = 0; q < o.cr; q++){ const dx = 2 + q*3.5, ty = -15 - q*1.5 - o.cr, ex = dx + 8 + q*3; h += _l2(`M${dx-2},-6 Q${dx+4},${ty+8} ${ex},${ty}`,'g',1.5) + _c(ex,ty,o.cr > 2 ? 2.4 : 2.1, q % 2 ? 'a' : 'mn'); }
  h += _c(0,0,8.5,'a') + _e(-2,3.5,5.6,4,'c n',' opacity=".7"');
  h += _p('M-7.5,-2 L-17,1.5 L-7.5,4.4Z','bk') + _p('M-7,3.4 L-14,5.2 L-6.5,6.8Z','bk');
  h += _c(-3,-2.5,2.1,'k n') + _c(-3.7,-3.2,.7,'w n') + _p('M-6.5,-5.6 L0,-4.4','ln',' style="stroke-width:1.2"');
  if (o.wt) h += _p('M-6,6 Q-6,11 -2,10Z','mn');
  return `<g class="pt-hd">${h}</g>`;
}
function _bwing(n, spread, len, c1, c2, tip){
  let f = '';
  for (let r = 0; r < 2; r++){ const L = len*(r ? .62 : 1), m = r ? n-1 : n;
    for (let q = 0; q < m; q++){ const a = -spread/2 + (m > 1 ? q*spread/(m-1) : 0) + (r ? spread/(2*(n-1)) : 0), w = len*.17*(r ? .9 : 1);
      f += `<g transform="rotate(${a.toFixed(1)})">${_p(`M0,0 Q${w.toFixed(1)},${(-L*.5).toFixed(1)} 0,${-L.toFixed(1)} Q${(-w).toFixed(1)},${(-L*.5).toFixed(1)} 0,0Z`, (q+r) % 2 ? c1 : c2)}${tip ? _c(0,-L*.9,w*.45,tip + ' n') : ''}</g>`; } }
  return `<g class="pt-bw">${f}</g>`;
}
function _bfeather(P, w0, w1, cls, ec){
  const T = _dt(P, w0, w1); let g = _dbody(T, cls, false) + `<path d="${T.poly(T.pts)}" class="ln" style="stroke-width:.8;opacity:.45"/>`;
  const e = T.pts[T.n-1];
  return '<g class="pt-tf">' + g + _e(e[0],e[1],w1*1.5+2.4,w1*1.8+3,ec || 'g') + _e(e[0],e[1],w1*.8+1.3,w1+1.8,'a n') + _c(e[0],e[1],.9,'k n') + '</g>';
}
const _bfire = (x,y,s,o) => _flame(x,y,s,'mn',o) + _flame(x,y,s*.62,'a') + _flame(x,y,s*.3,'g');

const _snow = (x,y,r) => `<path d="M${x-r},${y} L${x+r},${y} M${x-r/2},${y-r*.87} L${x+r/2},${y+r*.87} M${x+r/2},${y-r*.87} L${x-r/2},${y+r*.87}" class="wl" style="stroke-width:1.3;stroke-linecap:round"/>`;
function artPhoenix(k){
  let o = _e(50,92,26,4,'sh n'), g = '';
  if (k === 0){ /* Tàn tro: đống tro còn một đốm lửa */
    return o + _p('M24,90 Q28,76 42,78 Q50,66 60,78 Q74,76 78,90Z','as') + _c(40,85,2,'k n',' opacity=".25"') + _c(62,84,1.6,'k n',' opacity=".25"')
      + _flame(48,80,1.3,'mn') + _flame(48,80,.8,'g') + _c(48,70,7,'g n',' opacity=".25"') + _spark(78,32,3.5);
  }
  if (k === 1){ /* Trứng lửa: quả trứng vàng nằm trên than hồng, vân lửa, vết nứt */
    g += _c(50,62,26,'g n',' opacity=".2"') + _p('M18,90 Q22,80 34,82 Q50,74 66,82 Q78,80 82,90Z','as');
    g += _flame(28,87,.9,'mn') + _flame(72,87,.9,'mn') + _flame(38,85,.55,'g') + _flame(63,85,.55,'g');
    g += _e(50,63,15,19,'a') + _flame(50,80,.75,'b') + _flame(50,80,.42,'g') + _p('M40,47 Q45,43 50,47 Q55,43 60,47','b',' style="fill:none;stroke:var(--b);stroke-width:1.6"');
    g += _p('M37,64 L42,60 L46,65 L51,59 L55,64 L61,60','ln',' style="stroke-width:1.4;fill:none"') + _e(44,53,2.6,5,'w n',' opacity=".6"');
    return o + g + _spark(18,34,3) + _spark(82,28,3.4) + _spark(76,52,2.2);
  }
  if (k === 2){ /* Chim non: chim lửa tròn, cánh ngắn, chỏm lửa trên đầu */
    g += _c(50,62,30,'g n',' opacity=".15"');
    g += _p('M45,82 L43,91 M43,91 l-4,1.6 M43,91 l2.6,2.4 M56,82 L58,91 M58,91 l-4,1.6 M58,91 l2.6,2.4','ft');
    g += _bfeather([[58,72],[70,70],[80,60]],4.4,1.4,'b') + _bfeather([[58,75],[72,78],[84,72]],4,1.2,'mn');
    g += _c(51,68,15,'a') + _e(48,73,9,7,'c n',' opacity=".7"');
    g += `<g transform="translate(58,66) rotate(112)">${_bwing(4,40,16,'b','mn')}</g>`;
    g += _flame(46,42,.8,'mn') + _flame(46,42,.48,'g') + _dh(_bhead({cr:0}),44,50,0,1.05);
    return o + g + _spark(16,30,3) + _spark(84,26,2.6) + _spark(86,60,2.2);
  }
  if (k === 3) k = 1; /* Hỏa tước dùng dáng chim én cũ, tô màu lửa */
if (k === 1){ /* Hỏa tước: chim én lửa sải cánh lướt trong luồng gió */
    g += _p('M4,34 Q20,26 36,30 Q44,33 42,39 Q39,43 35,40','qi',' style="stroke-width:2.4"') + _p('M60,92 Q76,86 92,90 Q98,93 95,97','qi',' style="stroke-width:2.4"') + _p('M70,30 Q82,26 94,30','qi',' style="stroke-width:2"') + _p('M2,62 Q12,58 22,60','qi',' style="stroke-width:2"');
    /* cánh sau vút lên */
    g += _p('M50,52 Q62,28 94,8 Q90,16 91,20 Q82,22 83,27 Q74,29 75,34 Q66,37 66,42 Q60,46 58,56Z','b') + _p('M60,46 Q70,30 88,16 M64,48 Q74,36 84,26','ln',' style="stroke-width:.9;opacity:.4"');
    /* đuôi chẻ dài như én */
    g += _p('M58,60 Q78,62 99,52 Q80,68 60,66Z','b') + _p('M58,62 Q74,76 92,90 Q70,82 56,68Z','a') + _p('M64,63 Q80,63 94,56 M62,66 Q74,76 86,85','ln',' style="stroke-width:.8;opacity:.4"');
    /* thân */
    g += _e(50,58,15,7.6,'a',' transform="rotate(-24 50 58)"') + _e(51,61,9,3.6,'c n',' opacity=".75" transform="rotate(-24 51 61)"');
    /* cánh trước quét xuống */
    g += _p('M50,58 Q42,74 10,84 Q16,78 14,74 Q24,72 22,67 Q31,65 30,61 Q38,59 40,55Z','a') + _p('M44,62 Q32,72 18,78 M42,58 Q32,64 24,69','ln',' style="stroke-width:.9;opacity:.4"') + _p('M48,58 Q40,72 22,80','c n',' style="fill:none;stroke:var(--c);stroke-width:1.2;opacity:.6"');
    /* đầu và mào gió */
    g += _p('M40,38 Q50,28 62,30 Q52,33 45,42Z','c') + _p('M41,42 Q52,36 60,38 Q52,40 45,45Z','b');
    g += _dh(_bhead({cr:0}),36,44,-24,.96);
    return o + g + _spark(86,46,3) + _spark(16,18,2.6);
  }
  if (k === 4){ /* Hỏa điểu: hạc lửa cao dong dỏng đứng giữa nước, dải đuôi mềm */
    g += _e(50,93,26,4.5,'orb') + _e(50,93,16,2.8,'orb');
    g += _bfeather([[66,64],[80,60],[92,68],[88,82]],5,1.8,'b') + _bfeather([[66,66],[78,72],[92,80],[96,92]],4,1.4,'a');
    g += _p('M50,72 L47,92 M47,92 l-5,1 M47,92 l3,2 M58,72 L61,92 M61,92 l-5,1 M61,92 l3,2','ft');
    g += _e(58,64,17,9,'a',' transform="rotate(-8 58 64)"') + _e(56,67,10,4.6,'c n',' opacity=".6"') + `<g transform="translate(64,60) rotate(100)">${_bwing(6,34,26,'b','a','g')}</g>`;
    const T = _dt([[44,60],[34,50],[40,38],[34,26],[30,20]],7,3.6); g += _dbody(T,'a',false);
    g += _p('M18,18 L6,22 L19,25Z','bk') + _dh(_bhead({cr:0}),28,19,-4,.8) + _l2('M30,13 Q36,4 46,6 Q40,10 36,16','g',1.4);
    return o + g + _spark(84,28,3.5);
  }
  if (k === 5){ /* Thanh loan: chim loan xanh bay, cánh ánh ngọc */
    g += `<g transform="translate(60,54) rotate(26)">${_bwing(8,64,46,'c','b','w')}</g>` + `<g transform="translate(52,56) rotate(-8)">${_bwing(7,54,36,'b','a','c')}</g>`;
    g += _bfeather([[72,62],[82,66],[90,72]],4.4,1.2,'c') + _bfeather([[72,64],[84,72],[90,82]],4,1.1,'b');
    g += _e(58,62,18,9,'c',' transform="rotate(-14 58 62)"') + _e(56,65,10,4.6,'b n',' opacity=".5"');
    const T = _dt([[46,56],[36,50],[32,40],[38,30],[32,24]],8,3.8); g += _dbody(T,'c',false);
    g += _p('M24,20 L12,23 L24,27Z','bk') + _dh(_bhead({cr:0}),30,22,-8,.78);
    g += _spark(16,50,4,'g') + _spark(82,24,3.6,'g') + _spark(28,82,3,'c') + _spark(86,80,3.4,'c');
    return o + g;
  }
  if (k === 6){ /* Xích phượng: chim lửa cánh đỏ sà xuống, mỏ quặp, vuốt sắc */
    g += `<g transform="translate(58,52) rotate(34)">${_bwing(7,66,50,'b','a','g')}</g>` + `<g transform="translate(52,56) rotate(-6)">${_bwing(7,60,42,'mn','b','g')}</g>`;
    g += _bfeather([[70,58],[80,50],[90,46]],6,2,'b') + _bfeather([[70,62],[82,60],[92,58]],6,2,'mn') + _bfeather([[68,66],[80,70],[90,74]],5,1.8,'b');
    g += _e(54,60,17,10,'a',' transform="rotate(28 54 60)"') + _e(52,64,10,5,'c n',' opacity=".6" transform="rotate(28 52 64)"');
    g += _l2('M44,68 L32,80','a',3.6) + _l2('M52,70 L42,84','a',3.6) + [[32,80,-.6],[32,80,.1],[32,80,.8],[42,84,-.4],[42,84,.3],[42,84,1]].map(c => _l2(`M${c[0]},${c[1]} L${(c[0]+Math.cos(2.3+c[2])*6).toFixed(1)},${(c[1]+Math.sin(2.3+c[2])*6).toFixed(1)}`,'g',1.6)).join('');
    const h = _c(0,0,9.5,'a') + _p('M-9,-3 Q-23,-2 -20,11 Q-15,5 -8,6Z','bk') + _p('M-7,-5 L2,-3 L0,0 Q-4,0 -7,-5Z','ey n') + _p('M-9,-7 L3,-3.6','ln',' style="stroke-width:2"') + _p('M-3,-9 L2,-16 L4,-8Z','b');
    g += _dh(h,34,50,8,1);
    return o + g + _spark(84,26,4);
  }
  if (k === 7){ /* Phượng hoàng: cổ cong thanh thoát, mào 3 chùm, đuôi dài nhiều màu */
    const cols = ['a','b','g','c','mn'];
    [[[56,72],[70,74],[84,66],[92,50]],[[56,74],[72,82],[90,80],[98,66]],[[54,76],[68,90],[86,94],[98,88]],[[52,76],[62,92],[76,100],[90,100]],[[56,70],[72,66],[82,54],[84,40]]].forEach((P,q) => { g += _bfeather(P,6.4,2,cols[q],cols[(q+2)%5]); });
    g += _p('M46,80 L44,92 M44,92 l-5,2 M44,92 l3,3 M56,80 L58,92 M58,92 l-5,2 M58,92 l3,3','ft');
    g += _e(50,68,14,11,'a',' transform="rotate(8 50 68)"') + _e(46,72,8,6,'c n',' opacity=".6"') + `<g transform="translate(58,64) rotate(84)">${_bwing(6,44,36,'b','g','c')}</g>`;
    const T = _dt([[42,62],[32,56],[30,44],[38,36],[36,30]], 10, 5.5); g += _dbody(T,'a',false);
    g += _dh(_bhead({cr:3,wt:1}),35,27,4,.95);
    return o + `<g transform="translate(50,56) scale(.93) translate(-52,-58)">${g}</g>` + _spark(12,30,4);
  }
  if (k === 8){ /* Niết bàn: chính diện dang cánh giữa biển lửa */
    const wing = `<g transform="translate(46,58) rotate(-66)">${_bwing(8,52,46,'b','mn','g')}</g><g transform="translate(46,62) rotate(-26)">${_bwing(7,44,34,'a','b','g')}</g>`;
    g += _c(50,56,36,'g n',' opacity=".16"') + [...Array(16).keys()].map(q => `<path transform="rotate(${q*22.5} 50 56)" d="M48.4,16 L50,6 L51.6,16Z" class="g n" opacity=".8"/>`).join('') + wing + `<g transform="translate(100,0) scale(-1,1)">${wing}</g>`;
    g += [[-26,34],[-13,38],[0,40],[13,38],[26,34]].map((a,q) => `<g transform="translate(50,78) rotate(${a[0]*1.4}) translate(-50,-78)">${_bfeather([[50,78],[50,84],[50,90],[50,95]],4.6,1.4,q%2?'b':'a')}</g>`).join('');
    g += _e(50,64,12,17,'a') + _e(50,68,7,10,'c n',' opacity=".6"');
    g += _c(50,43,9.5,'a') + _p('M46,48 L50,56 L54,48Z','bk') + _eyes(50,41,4.2,2.6) + _l2('M45,35 Q40,24 36,22','g',1.6) + _c(36,22,2.4,'mn') + _l2('M50,34 Q50,24 52,18','g',1.6) + _c(52,18,2.6,'a') + _l2('M55,35 Q60,24 64,22','g',1.6) + _c(64,22,2.4,'mn');
    return o + g + '' + _spark(12,30,4) + _spark(90,34,3.5);
  }
  /* k === 9, Bất Tử Điểu: phượng lửa vút lên, cánh giương cao, đuôi lửa cuộn */
  g += _c(50,46,34,'g n',' opacity=".16"') + _c(50,46,24,'g n',' opacity=".14"') + `<circle cx="50" cy="46" r="34" class="rg" opacity=".8"/>`;
  const fl = (P,w0,w1,c,fs) => { const T = _dt(P,w0,w1), e = T.pts[T.n-1], e2 = T.pts[T.n-3], an = Math.atan2(e[1]-e2[1], e[0]-e2[0])*180/Math.PI + 90; return _dbody(T,c,false) + `<g transform="translate(${e[0].toFixed(1)},${e[1].toFixed(1)}) rotate(${an.toFixed(0)})">${_flame(0,4,fs,'g')}${_flame(0,4,fs*.55,'w n',' opacity=".8"')}</g>`; };
  g += fl([[56,68],[66,78],[80,82],[90,74],[90,64]],6,1.6,'b',.7) + fl([[54,70],[60,84],[72,92],[86,92]],5.4,1.4,'a',.7) + fl([[52,72],[50,86],[56,96],[66,98]],4.6,1.2,'mn',.6);
  g += `<g transform="translate(56,58) rotate(22)">${_bwing(9,70,54,'b','mn')}</g>`;
  g += _e(54,64,13,11,'a',' transform="rotate(10 54 64)"') + _e(51,68,7,6,'c n',' opacity=".65"');
  g += `<g transform="translate(58,60) rotate(-4)">${_bwing(7,56,36,'a','g')}</g>`;
  const N = _dt([[48,60],[40,52],[38,42],[42,34]],10,5.4); g += _dbody(N,'a',false);
  g += _dh(_bhead({cr:3,wt:1}),42,30,-6,1.02);
  o += _bfire(24,96,.9) + _bfire(34,99,.6);
  return o + g + _spark(14,26,4.4) + _spark(88,20,4) + _spark(90,56,3);
}


/* ---------- Chiến thần: từ tân binh lên chiến thần, tướng sĩ phương Đông (19/11) ---------- */
function _war(o){
  let g = o.back || '';
  if (o.cape) g += `<g class="pt-cp">${_p('M-13,-40 Q-31,-16 -25,-1 L25,-1 Q31,-16 13,-40Z', o.cape)}</g>`;
  [-1,1].forEach(s => { g += _p(`M${s*2},-14 L${s*10.5},-14 L${s*11},-3 L${s*2},-3Z`, o.leg || 'b'); });
  g += _e(-6.6,-2,6.8,3.2,o.boot || 'bt') + _e(6.6,-2,6.8,3.2,o.boot || 'bt');
  g += _p('M-13,-39 Q-16,-22 -12,-11 L12,-11 Q16,-22 13,-39 Q0,-44 -13,-39Z', o.body || 'a') + (o.armor || '');
  g += _p('M-12.6,-18 L12.6,-18 L12.6,-14 L-12.6,-14Z', o.belt || 'bt') + (o.buckle ? _c(0,-16,2.5,o.buckle) : '') + (o.skirt || '');
  g += o.hairB || '';
  g += _c(0,-53,13.5, o.skin || 'sk');
  if (o.face !== '') g += o.face || (_eyes(0,-52,5,2.1) + (o.brow ? _p('M-8.6,-57.6 L-2.6,-55.6 M8.6,-57.6 L2.6,-55.6','ln',' style="stroke-width:1.8"') : '') + (o.mouth || _smile(0,-46.6,2.6)));
  g += (o.beard || '') + (o.helm || '');
  g += _l2('M12,-36 Q21,-32 19,-25', o.arm || 'a', 5) + (o.wpR ? `<g class="pt-wp">${o.wpR}</g>` : '') + _c(19,-23.5,3.8, o.hand || 'sk') + (o.wpF || '');
  g += _l2('M-12,-36 Q-21,-32 -19,-25', o.arm || 'a', 5) + (o.wpL || '') + _c(-19,-23.5,3.8, o.hand || 'sk') + (o.shield || '');
  return g + (o.top || '');
}
const _mir = t => t + `<g transform="scale(-1,1)">${t}</g>`;
function artHero(k){
  /* Chiến thần = thập đại danh tướng, từ phàm nhân lên thần tướng (19/11) */
  let o = _e(50,91,24,4.4,'sh n'), g = '';
  const BR = _p('M-8.6,-57.6 L-2.6,-55.2 M8.6,-57.6 L2.6,-55.2','ln',' style="stroke-width:2"');
  const EY = y => `<g class="pt-eye">${_eyes(0,y || -51.6,5,2.1)}</g>`;
  const fierce = m => EY() + BR + (m || _p('M-3,-46 L3,-46','ln'));
  const T = (t,s,y) => `<g transform="translate(50,${y || 92}) scale(${s || .88})">${t}</g>`;
  const PL = t => `<g class="pt-pl">${t}</g>`, TS = t => `<g class="pt-ts">${t}</g>`, BD = t => `<g class="pt-bd">${t}</g>`;
  const tas = (x,y) => TS(_p(`M${x-2},${y} Q${x-6.6},${y+7} ${x-4},${y+14} Q${x-2},${y+8} ${x},${y+3}Z`,'cp'));
  const spear = (top,cl) => _l2(`M19,-4 L19,${top}`,cl || 'wd',2.4) + _p(`M19,${top-14} L16,${top} L19,${top+4} L22,${top}Z`,'sw') + tas(19,top+4);
  const flag = (ch,cl) => _l2('M-8,-34 L-14,-104','wd',1.8) + `<g class="pt-fg">${_p('M-14,-104 L-42,-104 L-42,-76 L-14,-76Z',cl || 'cp')}${_p('M-16.4,-101.6 L-39.6,-101.6 L-39.6,-78.4 L-16.4,-78.4Z','sg2',' style="fill:none;stroke-width:1.2"')}<text x="-28" y="-84" font-size="17" text-anchor="middle" style="fill:var(--g);font-weight:700;font-family:serif">${ch}</text></g>` + _c(-14,-105,2,'g');
  const scl = (cl,op) => { const a = []; for (let r = 0; r < 4; r++) for (let c = 0; c < 5; c++){ const x = -10 + c*5 + (r % 2 ? 2.5 : 0), y = -36 + r*4.6; if (x < 11) a.push(_p(`M${x-2.5},${y} Q${x},${y+3.6} ${x+2.5},${y}`,cl || 'sg2',` style="stroke-width:1${op ? ';opacity:' + op : ''}"`)); } return a.join(''); };
  const pad = cl => _mir(_e(-15.6,-39,8,6,cl || 'g') + _c(-17,-40,1.2,'k n'));
  const helmB = (cl,band) => _p('M-15,-58 Q-15.6,-72 0,-75 Q15.6,-72 15,-58Z',cl) + _p('M-15.6,-60.6 L15.6,-60.6 L15.6,-57.4 L-15.6,-57.4Z',band || 'g') + _mir(_p('M-15,-58 L-17.6,-48 L-12.6,-48 L-12,-57Z',cl));
  const must = _p('M-7,-47.2 Q-3.4,-49.4 0,-47.6 Q3.4,-49.4 7,-47.2 Q7.4,-44 4.6,-44.6 Q2.4,-46.4 0,-46 Q-2.4,-46.4 -4.6,-44.6 Q-7.4,-44 -7,-47.2Z','hr');
  if (k === 0){ /* Mã Siêu: tướng trẻ, mũ sư tử, giáp trắng, dải gấm, giáo dài */
    g = _war({cape:'b',body:'a',arm:'a',leg:'b',boot:'b',belt:'g',buckle:'g',
      face:EY(-52) + _p('M-8.4,-57.4 L-3,-55.8 M8.4,-57.4 L3,-55.8','ln',' style="stroke-width:1.6"') + _smile(0,-46.6,2.4),
      hairB:_p(_spiky(0,-58,20,15.6,14,0),'g'),
      armor:scl() + _p('M-12.6,-38 L12.6,-21 L12.6,-17 L-12.6,-34Z','cp') + [-6,0,6].map(x => _c(x,-29.4 + x*.6,1,'g n')).join('') + pad('c'),
      helm:helmB('a') + _c(0,-67,5.4,'g') + _c(-2,-68,.9,'k n') + _c(2,-68,.9,'k n') + _p('M-1.4,-65.4 L1.4,-65.4 L0,-63.8Z','k') + _p('M-3,-63 Q0,-61.4 3,-63','ln',' style="stroke-width:.8"') + PL(_p('M0,-74 Q-4,-84 0,-90 Q4,-84 0,-74Z','cp')),
      wpR:spear(-82)});
    o += T(g);
  } else if (k === 1){ /* Triệu Vân: giáp bạc, áo choàng trắng, thương bạc */
    g = _war({cape:'c',body:'a',arm:'a',leg:'b',boot:'b',belt:'b',buckle:'g',
      face:EY(-52) + _p('M-8.4,-57.6 L-3,-55.6 M8.4,-57.6 L3,-55.6','ln',' style="stroke-width:1.8"') + _p('M-2.6,-46.4 Q0,-45 2.6,-46.4','ln'),
      armor:scl() + _c(0,-29,5.6,'g') + _c(0,-29,4.2,'hm') + _p('M-2,-31 Q-.6,-32.4 1,-31.8','w n',' style="opacity:.8"') + pad('hm'),
      helm:helmB('hm','b') + _p('M-4,-69 Q0,-72.6 4,-69','sg2') + _p('M-1.6,-74 L0,-82 L1.6,-74Z','g') + PL(_p('M0,-81 Q-7,-78 -5.6,-70 Q-2,-75 0,-75 Q2,-75 5.6,-70 Q7,-78 0,-81Z','c')),
      wpR:_l2('M19,-4 L19,-84','hm',2.4) + _p('M19,-100 L15.6,-84 L19,-80 L22.4,-84Z','sw') + tas(19,-80)});
    o += _spark(84,22,3,'c') + T(g);
  } else if (k === 2){ /* Lữ Bố: mũ trĩ linh đôi, giáp tím vàng, phương thiên họa kích */
    const plume = _p('M-5,-72 Q-18,-92 -40,-104 Q-22,-88 -9,-70Z','c') + _p('M-8,-73 Q-20,-89 -37,-101','ln',' style="stroke-width:.8;opacity:.6"');
    g = _war({cape:'cp',body:'a',arm:'a',leg:'b',boot:'b',belt:'g',buckle:'g',face:fierce(''),
      armor:scl('g',.7) + _p('M-6,-38 L0,-30 L6,-38','sg2') + _mir(_e(-15.8,-39,8.6,6.4,'g') + _p('M-21,-38 Q-16,-41 -11,-38','b',' style="stroke-width:1;fill:none"')),
      helm:helmB('g','b') + _c(0,-66,2.6,'cp') + _p('M-7,-72 L0,-78 L7,-72','sb',' style="stroke-width:1.4;fill:none"') + PL(_mir(plume)),
      wpR:_l2('M19,-4 L19,-86','b',2.6) + _p('M19,-100 L16,-86 L19,-82 L22,-86Z','sw') + _p('M20,-86 Q32,-90 33,-78 Q28,-82 20,-80Z','sw') + _p('M18,-86 Q6,-90 5,-78 Q10,-82 18,-80Z','sw') + tas(19,-80)});
    o += T(g,.86,93);
  } else if (k === 3){ /* Quan Vũ: mặt đỏ, râu dài, khăn xanh, Thanh Long đao */
    g = _war({cape:'b',body:'a',arm:'a',leg:'b',boot:'bt',belt:'g',buckle:'g',skin:'mn',
      face:`<g class="pt-eye">${_p('M-9,-53 Q-5.6,-55 -2.4,-52.4 M9,-53 Q5.6,-55 2.4,-52.4','ln',' style="stroke-width:1.9"')}</g>` + _p('M-10,-58.6 L-2.4,-56.4 M10,-58.6 L2.4,-56.4','ln',' style="stroke-width:2.4"'),
      armor:scl('g',.6) + pad('g'),
      beard:must + `<g class="pt-bd">${_p('M-8.6,-46 Q-11,-36 -6,-24 Q-3,-16 0,-8 Q3,-16 6,-24 Q11,-36 8.6,-46 Q0,-41 -8.6,-46Z','hr')}</g>` + _p('M-3,-38 Q0,-30 -1,-22 M3,-38 Q2,-30 2,-24','ln',' style="stroke:#55485c;stroke-width:.8"'),
      helm:_p('M-14.8,-55 Q-15.6,-71 0,-73 Q15.6,-71 14.8,-55 L12.4,-59.4 Q0,-64 -12.4,-59.4Z','a') + _p('M-12.4,-59.4 Q0,-64 12.4,-59.4','sg2') + _c(0,-63.6,2.2,'g') + PL(_p('M12,-62 Q22,-60 24,-48 Q19,-54 13,-58Z','a')),
      wpR:_l2('M19,-4 L19,-74','b',2.8) + _p('M17,-73 L17,-92 Q28,-100 30,-112 Q38,-92 23,-73Z','sw') + _p('M19.6,-78 Q26,-88 28,-100','wl n') + _p('M17,-80 Q12,-82 14,-88 Q18,-86 19,-82Z','g') + _p('M14.4,-75 L23.6,-75 L23.6,-72 L14.4,-72Z','g') + tas(19,-72)});
    o += T(g,.86,93);
  } else if (k === 4){ /* Nhạc Phi: giáp vàng, áo choàng đỏ, cờ chữ Nhạc, giáo */
    g = _war({cape:'cp',body:'a',arm:'a',leg:'b',boot:'b',belt:'b',buckle:'g',face:fierce(''),
      back:flag('岳','b'),
      armor:scl('sb',.55) + _c(0,-29,5.6,'b') + _c(0,-29,4.2,'g') + pad('g'),
      beard:must,
      helm:helmB('g','b') + _p('M-4,-69 Q0,-72.6 4,-69','sb',' style="stroke-width:1.2;fill:none"') + _p('M-1.6,-74 L0,-82 L1.6,-74Z','g') + PL(_p('M0,-81 Q-8,-78 -6,-68 Q-2,-75 0,-75 Q2,-75 6,-68 Q8,-78 0,-81Z','cp')),
      wpR:spear(-84,'b')});
    o += T(g,.86,93);
  } else if (k === 5){ /* Hàn Tín: nguyên soái, áo bào, mũ quan, lệnh kỳ chữ Soái, kiếm */
    g = _war({cape:'b',body:'a',arm:'a',leg:'a',boot:'bt',belt:'g',buckle:'g',
      face:EY() + _p('M-8.4,-57.6 L-3,-55.8 M8.4,-57.6 L3,-55.8','ln',' style="stroke-width:1.7"') + _p('M-2.6,-46.4 L2.6,-46.4','ln'),
      armor:_p('M-4,-40 L0,-26 L4,-40','sg2') + _p('M-13,-39 Q0,-35 13,-39','sg2') + _mir(_p('M-11,-34 Q-8,-30 -10,-24','sg2',' style="stroke-width:1.2"')),
      skirt:_p('M-12.6,-14 L12.6,-14 L15,-3 L-15,-3Z','a') + _p('M0,-14 L0,-3','sg2',' style="stroke-width:1.2"'),
      beard:_p('M-5,-47.4 Q0,-49 5,-47.4 Q3,-46 0,-46.6 Q-3,-46 -5,-47.4Z','hr') + BD(_p('M-1.6,-44.6 L1.6,-44.6 L.6,-36 L-.6,-36Z','hr')),
      helm:_p('M-13,-61 Q-13,-72 0,-73 Q13,-72 13,-61Z','b') + _p('M-15,-62 L15,-62 L15,-58.6 L-15,-58.6Z','g') + _c(0,-66,2.2,'g') + _mir(_p('M-13,-63 L-24,-66 L-23,-62.4 L-13,-61Z','b')),
      wpR:_l2('M19,-20 L19,-80','wd',1.6) + `<g class="pt-fg r">${_p('M19,-80 L40,-80 L40,-60 L19,-60Z','cp')}${_p('M21,-78 L38,-78 L38,-62 L21,-62Z','sg2',' style="fill:none;stroke-width:1"')}<text x="29.5" y="-64.6" font-size="14" text-anchor="middle" style="fill:var(--g);font-weight:700;font-family:serif">帥</text></g>`,
      wpL:_l2('M-17,-22 L-26,2','hm',2) + _p('M-20,-26 L-15,-20','g',' style="stroke:var(--g);stroke-width:3"')});
    o += _p('M14,92 L30,84 L44,90 L58,84 L74,90 L86,85','qi',' style="stroke:var(--b);stroke-width:1.2;opacity:.6"') + T(g,.88,92);
  } else if (k === 6){ /* Hạng Vũ: bá vương, giáp đen, mũ lông đỏ, thương nặng, cờ chữ Sở */
    g = _war({cape:'cp',body:'a',arm:'a',leg:'b',boot:'b',belt:'g',buckle:'g',face:fierce(_p('M-3.4,-45.6 L3.4,-45.6','ln',' style="stroke-width:1.6"')),
      back:flag('楚','b'),
      armor:scl('g',.7) + _p('M-8,-38 L0,-27 L8,-38','sg2') + _mir(_e(-16.4,-39.4,9.4,7,'b') + _p('M-24,-40 Q-16.4,-45 -9,-40','sg2',' style="stroke-width:1.2"') + _c(-17,-40,1.3,'g n')),
      beard:must + _p('M-6,-43 Q0,-36 6,-43 Q3,-41 0,-41.6 Q-3,-41 -6,-43Z','hr'),
      helm:helmB('b','g') + _p('M-6,-72 Q0,-78 6,-72','sg2',' style="stroke-width:1.2"') + _p('M-2,-75 L0,-82 L2,-75Z','g') + PL(_p('M0,-80 Q-12,-88 -8,-104 Q-3,-94 0,-100 Q3,-94 8,-104 Q12,-88 0,-80Z','cp')),
      wpR:_l2('M19,-2 L19,-86','b',3.4) + _p('M19,-104 L14.6,-86 L19,-80 L23.4,-86Z','sw') + _p('M15,-82 L23,-82 L23,-79 L15,-79Z','g') + tas(19,-79)});
    o += _c(50,52,40,'cp n',' opacity=".07"') + T(g,.86,93);
  } else if (k === 7){ /* Na Tra: tóc búi, Hỗn Thiên Lăng, Càn Khôn quyển, Hỏa tiêm thương, Phong hỏa luân */
    const wheel = x => `<g class="pt-wh">${_c(x,1,6.4,'g')}${_c(x,1,3.6,'a')}${_c(x,1,1.4,'g')}${[0,1,2,3,4,5].map(j => _p(`M${x},${-5.4} L${x},${-7.6}`,'sb',` transform="rotate(${j*60} ${x} 1)" style="stroke-width:1.6"`)).join('')}</g>` + _flame(x-6,5,.55,'mn') + _flame(x+6,5,.55,'mn');
    g = _war({body:'a',arm:'a',leg:'b',boot:'a',belt:'g',buckle:'g',
      back:`<g class="pt-rb">${_p('M-12,-40 Q-38,-48 -38,-76 Q-28,-58 -11,-46Z','a')}${_p('M12,-36 Q38,-30 44,-56 Q36,-42 14,-30Z','a')}</g>`,
      face:`<g class="pt-eye">${_eyes(0,-52,5,2.4)}</g>` + _smile(0,-46.4,2.6) + _c(0,-59.4,1.1,'cp'),
      armor:_p('M-12,-39 Q0,-30 12,-39 L12,-34 Q0,-26 -12,-34Z','g') + _p('M-12.4,-26 L12.4,-26','sb',' style="stroke-width:1.2"'),
      helm:_p('M-13.6,-55 Q-14,-67.4 0,-67.4 Q14,-67.4 13.6,-55 Q8,-61.4 0,-60.4 Q-8,-61.4 -13.6,-55Z','hr') + _c(-9,-68,5,'hr') + _c(9,-68,5,'hr') + PL(_p('M-12,-69 Q-20,-66 -22,-58 Q-17,-63 -12,-65Z','cp') + _p('M12,-69 Q20,-66 22,-58 Q17,-63 12,-65Z','cp')),
      wpR:_l2('M19,-4 L19,-80','b',2.2) + _p('M19,-94 L16.4,-80 L19,-77 L21.6,-80Z','sw') + _flame(19,-90,.62,'mn'),
      wpL:`<circle cx="-24" cy="-25" r="7" class="sg2" style="fill:none;stroke-width:3.2"/>` + _spark(-31,-31,2.6,'g')});
    o = _e(50,94,22,3.6,'sh n') + T(g + wheel(-7) + wheel(7),.84,84) + _spark(14,24,3,'g') + _spark(86,30,2.6,'g');
  } else if (k === 8){ /* Nhị Lang Thần: mắt thứ ba, mũ tam sơn, đao ba mũi, chó thần */
    const dog = _l2('M-24,-12 Q-17,-16 -18,-24','b',2.4) + _e(-31,-9,8.6,5.4,'hr') + [-37,-33,-28,-24.6].map(x => _p(`M${x},-6 L${x},0`,'hr',' style="stroke:var(--hr,#2b2230);stroke-width:2.4;stroke-linecap:round"')).join('') + _c(-39,-16,5,'hr') + _p('M-43,-15 L-47.6,-13.4 L-43,-12Z','hr') + _p('M-38,-20 L-35,-26 L-34,-19Z','hr') + _c(-40.6,-17,1,'g n');
    g = _war({cape:'b',body:'a',arm:'a',leg:'b',boot:'b',belt:'g',buckle:'g',
      face:fierce('') + _e(0,-59.6,1.5,2.8,'k') + _e(0,-59.6,.7,1.8,'g n'),
      armor:scl() + _c(0,-29,5.6,'g') + _c(0,-29,4.2,'hm') + pad('g'),
      helm:_p('M-15,-62 Q-15.6,-74 0,-76 Q15.6,-74 15,-62Z','a') + _p('M-15.6,-64 L15.6,-64 L15.6,-61.2 L-15.6,-61.2Z','g') + _p('M-12,-74 L-10,-86 L-5,-77 L0,-90 L5,-77 L10,-86 L12,-74Z','g') + _c(0,-80,1.6,'cp') + _mir(_p('M-15,-62 L-17,-52 L-13,-52 L-12.6,-61Z','a')),
      wpR:_l2('M19,-4 L19,-84','b',2.4) + _p('M17.2,-84 L19,-106 L20.8,-84Z','sw') + _p('M15,-84 Q12.4,-92 13.6,-99 Q16,-91 17.6,-86Z','sw') + _p('M23,-84 Q25.6,-92 24.4,-99 Q22,-91 20.4,-86Z','sw') + _p('M13.4,-84.6 L24.6,-84.6 L24.6,-81.6 L13.4,-81.6Z','g') + tas(19,-81.6),
      top:dog});
    o += _cloud(22,93,1.5,.8) + _cloud(78,94,1.4,.75) + T(g,.86,92);
  } else { /* Tề Thiên Đại Thánh: mặt khỉ, kim cô, mũ lông phượng, giáp vàng, gậy như ý, cân đẩu vân */
    g = _war({cape:'b',body:'a',arm:'a',leg:'b',boot:'g',belt:'b',buckle:'g',skin:'tn',hand:'tn',
      hairB:_mir(_c(-14.4,-53,4.2,'tn') + _c(-14.4,-53,2.4,'mn')),
      face:_p('M0,-43.6 Q-11.6,-43.6 -11.4,-53 Q-11,-60.4 -5,-59.4 Q-1.4,-58.6 0,-56.4 Q1.4,-58.6 5,-59.4 Q11,-60.4 11.4,-53 Q11.6,-43.6 0,-43.6Z','mn') + `<g class="pt-eye">${_geyes(0,-53,4.4,2.2)}</g>` + _p('M-1.6,-49.6 L1.6,-49.6','ln') + _smile(0,-46.6,3),
      armor:scl('sb',.5) + _c(0,-29,5.6,'b') + _c(0,-29,4.2,'g') + _mir(_e(-15.8,-39.4,8.6,6.4,'g') + _p('M-13,-44 L-20,-52 L-19,-42Z','g')),
      helm:_p('M-13.4,-60.4 Q0,-66.4 13.4,-60.4 L13.4,-57.4 Q0,-63.4 -13.4,-57.4Z','g') + _p('M-9.6,-63 Q0,-73 9.6,-63 L7.6,-68.4 Q0,-75 -7.6,-68.4Z','g') + _c(0,-68,1.6,'cp') + PL(_mir(_p('M-4,-70 Q-14,-98 -34,-112 Q-18,-94 -7.6,-68Z','cp'))),
      wpR:_p('M17.6,-96 L20.4,-96 L20.4,8 L17.6,8Z','cp') + _p('M17,-100 L21,-100 L21,-88 L17,-88Z','g') + _p('M17,0 L21,0 L21,12 L17,12Z','g')});
    o = _e(50,95,24,3.6,'sh n') + _cloud(36,94,2.2,.95) + _cloud(64,92,2.4,.95) + _cloud(50,96,1.8,.9) + T(g,.84,86) + _spark(12,30,4.6) + _spark(90,56,3.6) + _spark(86,16,3);
  }
  return o;
}

/* ---------- Tu tiên: mỗi cảnh giới một biểu tượng ---------- */
function _monk(o){
  o = o || {}; const r1 = o.r1 || 'a', r2 = o.r2 || 'b'; let g = '';
  if (o.hairL) g += _p('M-11,-52 Q-17,-36 -14,-22 L14,-22 Q17,-36 11,-52Z','hr');
  g += _p('M-24,-8 Q-22,-19 0,-19 Q22,-19 24,-8 Q12,-2 0,-4 Q-12,-2 -24,-8Z', r2) + _p('M-12,-18 Q-14,-36 -7,-41 L7,-41 Q14,-36 12,-18Z', r1);
  g += _p('M-5,-41 L0,-31 L5,-41','sc2') + _p('M-12,-23 L12,-23 L12,-19.5 L-12,-19.5Z', o.belt || 'g');
  if (o.up) g += _p('M-9,-39 Q-27,-46 -15,-68 Q-10,-64 -12,-48Z', r1) + _p('M9,-39 Q27,-46 15,-68 Q10,-64 12,-48Z', r1) + _c(-14.5,-68,3,'sk') + _c(14.5,-68,3,'sk');
  else g += _p('M-9,-39 Q-21,-30 -16,-18 Q-8,-13 -2,-18 Q-8,-23 -6,-33Z', r1) + _p('M9,-39 Q21,-30 16,-18 Q8,-13 2,-18 Q8,-23 6,-33Z', r1) + _c(-3,-17.5,2.6,'sk') + _c(3,-17.5,2.6,'sk');
  g += _c(0,-52,10.5,'sk') + _p('M-10.5,-53 Q-11,-65 0,-64.5 Q11,-65 10.5,-53 Q6,-59 0,-58 Q-6,-59 -10.5,-53Z','hr') + _c(0,-66,3.6,'hr') + _p('M-5.5,-66 L5.5,-66','sg2');
  g += o.glow ? _geyes(0,-51,4.2,2) : _p('M-6.5,-51 Q-4.2,-49.4 -2,-51 M2,-51 Q4.2,-49.4 6.5,-51','ln');
  g += _p('M-7,-54.5 L-2,-53.6 M7,-54.5 L2,-53.6','ln',' style="stroke-width:1.2"') + _p('M-1.6,-46 L1.6,-46','ln',' style="stroke-width:1"');
  if (o.third) g += _p('M0,-60 l-2,3.4 l2,3.4 l2,-3.4Z','g') + _c(0,-57,5,'g n',' opacity=".3"');
  if (o.crown) g += _p('M-7,-63 L-8.5,-72 L-3.5,-67 L0,-75 L3.5,-67 L8.5,-72 L7,-63Z','g');
  return `<g class="pt-mk">${g}</g>`;
}
const _lotus = (x,y,s,c1,c2) => `<g transform="translate(${x},${y}) scale(${s})">${[-52,-26,26,52].map(a => `<path transform="rotate(${a})" d="M0,0 Q-9,-8 0,-22 Q9,-8 0,0Z" class="${c2}"/>`).join('')}${_p('M0,0 Q-10,-9 0,-26 Q10,-9 0,0Z',c1)}${_p('M-16,0 Q0,6 16,0 Q10,-3 0,-2 Q-10,-3 -16,0Z',c2)}</g>`;
const _bolt = (x,y,s) => `<path transform="translate(${x},${y}) scale(${s})" d="M0,0 L-6,12 L0,12 L-5,26 L9,8 L2,8 L6,0Z" class="g"/>`;
function artSage(k){
  let o = '';
  const M = (x,y,s,op) => _G(x,y,s,0,_monk(op));
  if (k === 0){
    o += _e(50,90,26,4.4,'sh n') + _p('M24,90 Q26,79 50,79 Q74,79 76,90Z','as') + _p('M32,81 L36,86 M62,80 L66,86','ln',' opacity=".35"');
    o += `<circle cx="50" cy="52" r="34" class="qi" style="stroke-dasharray:3 5"/><circle cx="50" cy="52" r="26" class="qi" style="stroke-dasharray:2 6"/>` + _p('M16,54 Q20,38 34,36 M84,50 Q80,66 66,70 M30,24 Q44,16 58,22','qi',' style="stroke-width:2.4"');
    [[22,40],[78,62],[60,20],[30,70],[72,34]].forEach(p => { o += _c(p[0],p[1],2.2,'c') + _c(p[0]-.7,p[1]-.7,.7,'w n'); });
    return o + M(50,88,.92,{r1:'tn',r2:'wd'});
  }
  if (k === 1){
    o += _e(50,91,34,5,'sh n') + _e(50,86,34,8,'b') + _e(50,82,34,8,'a') + _e(50,81,26,5.5,'c',' opacity=".55"') + [0,1,2,3,4,5,6,7].map(j => { const an = j*Math.PI/4; return _p(`M${50+Math.cos(an)*26},${81+Math.sin(an)*5.5} l0,3`,'ln',' style="stroke-width:1.4"'); }).join('');
    [[10,0],[88,5]].forEach(b => { o += _p(`M${b[0]},86 L${b[0]},${20+b[1]}`,'st',' style="stroke-width:5"') + _p(`M${b[0]},86 L${b[0]},${20+b[1]}`,'sg2',' style="stroke:var(--a);stroke-width:3"') + [30,48,66].map(y => _p(`M${b[0]-3},${y+b[1]} L${b[0]+3},${y+b[1]}`,'ln',' style="stroke-width:1.2"')).join('') + _leaf(b[0],24+b[1],-30,.6,'a') + _leaf(b[0],32+b[1],-150,.5,'c'); });
    o += `<path d="M36,80 L40,14 L60,14 L64,80Z" class="g n" opacity=".16"/>`;
    return o + M(50,80,.84,{r1:'a',r2:'b'}) + _spark(24,30,4) + _spark(78,24,3.4);
  }
  if (k === 2){
    o += _e(50,91,24,4,'sh n') + _lotus(50,86,1.35,'fl','c') + _c(50,50,34,'g n',' opacity=".14"') + `<circle cx="50" cy="50" r="30" class="rg" opacity=".8"/>`;
    o += _c(50,52,22,'b') + _c(50,52,20,'g') + _c(46,48,17,'c n',' opacity=".35"');
    o += _p('M50,32 A20,20 0 0 1 50,72 A10,10 0 0 1 50,52 A10,10 0 0 0 50,32Z','a') + _c(50,42,3,'w n') + _c(50,62,3,'b n');
    o += _p('M50,32 A20,20 0 0 0 50,72','ln',' style="stroke-width:.9;opacity:.5"') + _c(41,43,3.6,'w n',' opacity=".55"') + _spark(18,26,5) + _spark(84,34,4) + _spark(80,74,3.4) + _spark(20,68,3);
    return o;
  }
  if (k === 3){ /* Nguyên Anh: anh nhi vàng trong vầng sáng */
    o += _e(50,91,22,3.6,'sh n') + _c(50,52,38,'g n',' opacity=".14"') + _c(50,52,28,'g n',' opacity=".2"') + `<circle cx="50" cy="52" r="33" class="rg"/>` + _lotus(50,88,1.35,'fl','c');
    const baby = _e(50,31,7.6,5.6,'g') + _p('M44,28 Q50,32 56,28 L56,30.4 Q50,35 44,30.4Z','cp') + _c(50,33.4,1.4,'bk') + _c(45.6,33,2.4,'sk') + _c(54.4,33,2.4,'sk')
      + _c(50,19.6,7.4,'sk') + _p('M43,19 Q43,12.4 50,12.2 Q57,12.4 57,19 Q54,15.6 50,16 Q46,15.6 43,19Z','hr') + _c(50,11.6,2.4,'hr') + _p('M50,10.4 Q45,6 43.6,8.6 Q46.4,9.8 50,10.4Z M50,10.4 Q55,6 56.4,8.6 Q53.6,9.8 50,10.4Z','cp')
      + _p('M46,20 Q47.4,18.8 48.8,20 M51.2,20 Q52.6,18.8 54,20','ln',' style="stroke-width:1"') + _p('M48.4,23 Q50,24.6 51.6,23','ln',' style="stroke-width:1"') + _e(45,22.4,1.4,.9,'mn n',' style="fill:#ff8f9f" opacity=".7"') + _e(55,22.4,1.4,.9,'mn n',' style="fill:#ff8f9f" opacity=".7"') + _p('M50,14.6 l-.8,1.3 l.8,1.3 l.8,-1.3Z','g n');
    o += `<g transform="translate(50,58) scale(2.35) translate(-50,-24)">${baby}</g>`;
    return o + _spark(14,26,4.6) + _spark(86,22,4) + _spark(86,72,3.2) + _spark(14,70,3);
  }
  if (k === 4){
    o += _e(50,91,28,4,'sh n') + `<g opacity=".3">${_G(50,90,1.14,0,_monk({r1:'c',r2:'a',glow:1}))}</g>`;
    o += _c(50,52,36,'g n',' opacity=".1"') + `<circle cx="50" cy="52" r="33" class="hl" opacity=".7"/>`;
    return o + M(50,88,.96,{third:1,glow:1,hairL:1}) + _spark(14,36,4.4) + _spark(88,30,4) + _spark(84,72,3);
  }
  if (k === 5){
    o += _c(50,52,40,'b') + _c(50,52,32,'cd') + _c(50,52,22,'b n',' opacity=".55"');
    [0,120,240].forEach(a => { o += `<path transform="rotate(${a} 50 52)" d="M50,52 C60,48 72,34 62,20 C54,10 36,12 30,22" class="lt" opacity=".85"/>`; });
    o += `<circle cx="50" cy="52" r="40" class="rg" opacity=".8"/>` + _spark(22,30,3.4,'c') + _spark(80,26,3,'c') + _spark(76,74,3.4,'c') + _spark(24,72,3,'c');
    [[34,30],[70,40],[28,60],[66,66],[44,20],[58,80]].forEach(p => { o += _c(p[0],p[1],1,'w n'); });
    o += _p('M30,50 L38,56 L34,60 M70,46 L62,54','lt',' style="stroke-width:1.2;opacity:.6"');
    return o + M(50,82,.6,{r1:'a',r2:'b',glow:1,third:1,hairL:1});
  }
  if (k === 6){
    o += _c(50,52,38,'g n',' opacity=".14"') + `<circle cx="50" cy="52" r="35" class="qi" style="stroke-width:1.4"/>`;
    o += `<g clip-path="url(#evc)">` + _p('M14,52 A36,36 0 0 1 86,52Z','c') + _p('M14,52 A36,36 0 0 0 86,52Z','wd') + _p('M14,66 L30,48 L42,60 L58,40 L74,60 L86,52 L86,90 L14,90Z','as') + _p('M58,40 L52,50 L58,48 L62,52Z','w n') + `</g>`;
    o += _c(30,32,6,'g') + _cloud(66,34,.9,.9) + _cloud(24,60,.8,.55) + _p('M14,52 L86,52','ln',' style="stroke-width:1"') + `<circle cx="50" cy="52" r="36" class="ol" style="stroke-width:2.6;fill:none"/>`;
    return o + M(50,82,.66,{r1:'a',r2:'b',glow:1,hairL:1,up:1}) + _spark(86,18,4) + _spark(14,86,3);
  }
  if (k === 7){
    o += _cloud(26,88,1.3,.55) + _cloud(76,90,1.2,.5) + _e(50,92,28,3.4,'sh n');
    o += _l2('M46,78 Q40,92 30,98','a',3) + _l2('M52,78 Q50,92 44,98','a',3);
    o += _p('M12,52 Q26,10 52,14 Q36,26 34,42Z','a') + _p('M16,50 Q28,16 46,16','ln',' style="stroke-width:1"') + _p('M12,52 L18,50 L16,56 L22,52 L20,58 L26,52 L24,58 L30,50 L30,56 L36,50 L34,44Z','cd');
    o += _p('M18,70 Q40,86 66,76 Q80,70 78,56 Q70,44 52,50 Q30,56 18,70Z','a') + _p('M56,52 Q70,40 72,24 Q74,14 82,14 Q90,14 88,22 Q84,18 82,22 Q80,34 76,48 Q72,58 66,60Z','a');
    o += _p('M84,16 Q94,18 98,22 Q92,24 88,22Z','bk') + _c(82,17,3.2,'cp') + _c(83,16,.9,'k n') + _p('M76,36 Q80,40 76,46','sc2');
    o += _p('M28,64 Q40,82 62,78','sc2',' style="opacity:.45"') + _p('M22,74 Q14,78 8,88','sc2',' style="stroke-width:2"');
    o += _G(52,62,.46,0,_monk({r1:'a',r2:'b',glow:1,hairL:1})) + _p('M62,36 L58,66','swd',' style="stroke-width:1.6"') + _c(62,35,3,'g') + `<circle cx="50" cy="48" r="46" class="rg" opacity=".5"/>`;
    return o + _spark(14,20,4) + _spark(90,60,3.4);
  }
  if (k === 8){
    o += _p('M4,14 Q2,2 16,4 Q20,-4 34,2 Q44,-4 52,3 Q62,-3 72,3 Q84,-2 88,8 Q98,10 94,20 L6,20Z','cd') + _p('M18,20 L10,38 L17,38 L8,58 L26,32 L18,32 L24,20Z','lt',' style="stroke-width:2.4"') + _p('M82,20 L90,36 L84,36 L92,54 L74,32 L82,32 L78,20Z','lt',' style="stroke-width:2.4"');
    o += _bolt(50,18,1.15) + _e(50,91,26,4,'sh n') + _c(50,50,30,'g n',' opacity=".13"');
    o += _p('M50,22 L40,28 L60,28Z','g') + _p('M42,28 L58,28 L56,34 L44,34Z','g') + _p('M44,34 L56,34 L58,41 L42,41Z','g') + _p('M41,41 L59,41 L61,44 L39,44Z','b') + _p('M50,22 L50,14','sg2');
    o += _p('M40,28 L36,30 M60,28 L64,30 M42,34 L38,36 M58,34 L62,36','sg2',' style="stroke-width:1.2"') + _c(50,18,12,'g n',' opacity=".25"');
    return o + M(50,88,.8,{up:1,glow:1,hairL:1}) + _spark(10,60,3.4) + _spark(92,52,3.4) + _spark(20,84,3);
  }
  /* k = 9 : Chân Tiên */
  o += _c(50,44,40,'g n',' opacity=".14"') + _c(50,40,26,'g n',' opacity=".16"') + `<circle cx="50" cy="40" r="30" class="rg" opacity=".9"/>` + `<circle cx="50" cy="42" r="19" class="hl"/>`;
  o += _p('M24,40 Q4,30 6,52 Q14,44 22,48 Q10,56 16,70 Q24,56 32,56Z','c') + _p('M76,40 Q96,30 94,52 Q86,44 78,48 Q90,56 84,70 Q76,56 68,56Z','c');
  o += _p('M28,66 Q10,70 12,90 Q22,78 36,74Z','g n',' opacity=".55"') + _p('M72,66 Q90,70 88,90 Q78,78 64,74Z','g n',' opacity=".55"');
  o += _cloud(22,92,1.25,.7) + _cloud(78,94,1.2,.65) + _cloud(50,98,1.5,.55) + _e(50,93,22,3,'sh n');
  o += _lotus(50,92,1.25,'fl','g');
  o += _G(50,88,1,0,_monk({r1:'a',r2:'c',glow:1,hairL:1,crown:1,third:1}));
  o += _c(75,60,5.6,'cp') + _p('M75,54.6 Q78,50 82,52','st',' style="stroke:#3da36b;stroke-width:1.6"');
  return o + _spark(12,30,5) + _spark(90,24,4.4) + _spark(88,80,3.4) + _spark(14,76,3);
}

function artStar(k){
  const star = (x,y,R,c,n) => { n = n || 5; let d = ''; for (let j = 0; j < n*2; j++){ const r = j % 2 ? R*.5 : R, a = Math.PI*j/n - Math.PI/2; d += (j ? 'L' : 'M') + (x+r*Math.cos(a)).toFixed(1) + ',' + (y+r*Math.sin(a)).toFixed(1); } return `<path d="${d}Z" class="${c} pt-st" stroke-linejoin="round" style="stroke:var(--${c === 'g' ? 'g' : c});stroke-width:${(R*.22).toFixed(1)}"/>`; };
  const face = (x,y,s) => `<g transform="translate(${x},${y}) scale(${s})">${_eyes(0,0,5,2.4)}${_smile(0,5,2.4)}</g>`;
  const dust = [[30,62,1.6],[42,48,2.4],[58,58,1.8],[66,44,1.4],[48,70,1.2],[36,40,1.2],[62,72,2],[52,36,1.6],[72,60,1.1],[26,50,1]];
  if (k === 0) return dust.map((d,j) => _c(d[0],d[1],d[2],j % 3 ? 'c' : 'g',` opacity="${.5+(j%4)*.15}"`)).join('');
  if (k === 1) return dust.slice(0,5).map(d => _c(d[0],d[1],d[2]*.8,'c',' opacity=".6"')).join('') + _c(50,54,12,'c',' opacity=".2"') + _spark(50,54,16,'g') + _c(50,54,3,'w');
  const neb = _e(40,56,24,16,'b',' opacity=".55"') + _e(60,48,22,17,'a',' opacity=".55"') + _e(52,64,20,12,'c',' opacity=".35"') + _e(46,44,14,10,'c',' opacity=".3"');
  if (k === 2) return neb + dust.slice(0,6).map(d => _c(d[0],d[1],d[2]*.7,'w',' opacity=".8"')).join('') + _spark(54,52,7,'g');
  if (k === 3) return neb + _c(50,54,17,'g',' opacity=".25"') + _c(50,54,12,'g') + _c(46,50,4,'w',' opacity=".5"') + face(50,54,.7);
  if (k === 4) return _c(50,54,30,'g',' opacity=".14"') + star(50,54,26,'g') + face(50,56,.95) + _spark(22,28,3.5,'c') + _spark(80,74,3,'c');
  if (k === 5) return _e(50,56,38,13,'orb',' transform="rotate(-18 50 56)"') + star(38,50,21,'g') + face(38,52,.78) + star(70,62,13,'a') + face(70,63,.5) + _spark(78,28,3.5,'c');
  if (k === 6){ const pts = [[18,70],[32,40],[50,54],[70,30],[84,58],[66,78]];
    return _p('M' + pts.map(p => p.join(',')).join(' L'),'cl') + pts.map((p,j) => j === 2 ? '' : _spark(p[0],p[1],5.5,j % 2 ? 'c' : 'a') + _c(p[0],p[1],1.6,'w')).join('') + star(50,54,19,'g') + face(50,55.5,.72); }
  if (k === 7){ let rays = ''; for (let j = 0; j < 12; j++) rays += `<path transform="rotate(${j*30} 50 54)" d="M47,25 L50,${j % 2 ? 15 : 9} L53,25Z" class="${j % 2 ? 'a' : 'g'}"/>`;
    return _c(50,54,38,'g',' opacity=".12"') + rays + _c(50,54,25,'g') + _c(50,54,25,'a',' opacity=".25"') + _c(42,45,7,'w',' opacity=".35"') + face(50,55,1.05); }
  if (k === 8){ return _e(50,56,42,13,'orb',' transform="rotate(-14 50 56)"') + _e(50,56,30,8,'orb',' transform="rotate(18 50 56)"') + _c(50,56,24,'g',' opacity=".18"') + _c(50,56,17,'g') + _c(45,51,5,'w',' opacity=".4"') + face(50,57,.82)
      + _c(11,65,5.5,'a') + _c(9.5,63.5,1.8,'w',' opacity=".5"') + _c(88,45,4,'c') + _c(76,71,3,'b') + _e(76,71,5.5,1.4,'orb',' style="stroke-width:1"') + _spark(22,24,3.5,'c') + _spark(84,22,3,'c'); }
  let sp = ''; for (let j = 0; j < 2; j++) sp += `<g transform="rotate(${j*180} 50 54)">${_p('M50,54 C50,40 70,36 80,46 C90,56 84,72 70,76','ga')}${_p('M50,54 C56,46 68,46 73,53 C78,61 72,69 64,70','gb')}</g>`;
  return _e(50,54,44,25,'c',' opacity=".1" transform="rotate(-20 50 54)"') + `<g transform="rotate(-20 50 54) translate(0,19.4) scale(1,.64)">${_c(50,54,40,'b',' opacity=".35"')}${_c(50,54,28,'a',' opacity=".35"')}${sp}</g>` + _c(50,54,17,'g',' opacity=".28"') + _c(50,54,11.5,'g') + face(50,55,.62) + _crown(50,42.5,.55)
    + dust.map((d,j) => _c(8+(j*37)%84,10+(j*53)%80,d[2]*.6,'w',' opacity=".85"')).join('') + _spark(14,22,4.5,'c') + _spark(88,86,4,'c');
}

/* ---------- sao lấp lánh dùng chung ---------- */
function _stars(n, seed){ let o = ''; for (let j = 0; j < n; j++){ const x = 10 + ((j*37 + seed*13) % 80), y = 10 + ((j*53 + seed*7) % 80); o += _c(x,y,(j % 3 ? .8 : 1.3),'w n',` opacity="${j % 2 ? .6 : .95}"`); } return o; }
/* ---------- Sói: một con sói lớn dần qua 10 cấp ---------- */
function _whead(o){
  o = o || {}; let h = '';
  h += _mir('<g class="pt-ear">' + _p('M-15,-6 L-13,-29 L-2,-15Z', o.fur || 'a') + _p('M-12,-10 L-11.6,-23 L-5,-15Z', o.inner || 'mn') + '</g>');
  h += _mir(_p('M-15,-6 L-23,0 L-17,2 L-21,8 L-13,7Z', o.fur || 'a'));
  h += _p('M-16,-6 Q-18,-17 -8,-19 L8,-19 Q18,-17 16,-6 Q14,8 6,14 L0,16 L-6,14 Q-14,8 -16,-6Z', o.fur || 'a');
  h += _p('M-4,-19 L0,-5 L4,-19Z', o.mark || 'b');
  h += _p('M-7.6,-1 Q-9,10 0,15.6 Q9,10 7.6,-1 Q0,-4 -7.6,-1Z', o.muz || 'c');
  h += '<g class="pt-eye">';
  if (o.pup) h += [-1,1].map(s => _e(s*6.4,-6,3.4,4,'k') + _e(s*6.4,-5.6,2.4,3,'ey n') + _c(s*6.4+1,-7.4,1.1,'w n')).join('');
  else if (o.shut) h += _p('M-10,-6 Q-6.4,-3.6 -3,-6 M3,-6 Q6.4,-3.6 10,-6','ln',' style="stroke-width:1.6"');
  else h += [-1,1].map(s => _p(`M${s*11},-8 L${s*3},-5 L${s*5},-2 L${s*10},-4Z`,'k') + _p(`M${s*9.6},-7 L${s*4.4},-5 L${s*5.6},-3.2 L${s*9},-4.6Z`,'ey n')).join('') + (o.glow ? _c(-6.6,-5,4,'ey n',' opacity=".3"') + _c(6.6,-5,4,'ey n',' opacity=".3"') : '');
  h += '</g>' + _e(0,6,3.2,2.3,'k') + _p('M0,8.4 L0,11 M0,11 Q-3,13 -5,11 M0,11 Q3,13 5,11','ln',' style="stroke-width:1.2"');
  if (o.fang) h += _p('M-3.4,11.6 L-2.6,14 L-1.8,11.8Z M3.4,11.6 L2.6,14 L1.8,11.8Z','w');
  return `<g class="pt-hd">${h + (o.hat || '')}</g>`;
}
function _wolf(o){
  o = o || {}; let g = o.back || '';
  g += `<g class="pt-tl">${o.tail || _l2('M10,-6 Q30,-4 28,-22 Q27,-32 20,-30', o.fur || 'a', 7.6)}</g>`;
  g += _e(0,-18,15,16, o.fur || 'a');
  g += _p(_spiky(0,-30,15,10,9,Math.PI/2), o.ruff || o.fur || 'a');
  g += _p('M-8,-34 Q0,-20 8,-34 Q6,-14 0,-8 Q-6,-14 -8,-34Z', o.muz || 'c');
  g += _p('M-11,-20 L-6,-20 L-6,-2 Q-6,0 -8.6,0 L-12,0 Q-14,0 -13,-2Z', o.fur || 'a') + _p('M11,-20 L6,-20 L6,-2 Q6,0 8.6,0 L12,0 Q14,0 13,-2Z', o.fur || 'a');
  g += _p('M-10.6,-1 L-10.6,0.6 M-8.4,-1 L-8.4,0.6 M10.6,-1 L10.6,0.6 M8.4,-1 L8.4,0.6','ln',' style="stroke-width:1"');
  g += o.body || '';
  g += `<g transform="translate(0,-48)">${_whead(o)}</g>`;
  return g + (o.top || '');
}
function artWolf(k){
  let o = _e(50,91,24,4,'sh n'), fx = '';
  const G = (t,sc,x,y) => `<g transform="translate(${x||50},${y||91}) scale(${sc||1})">${t}</g>`;
  if (k === 0){ /* Sói con: cục lông tròn, mắt to */
    const g = _wolf({pup:1,tail:_l2('M8,-6 Q22,-4 20,-16','a',6)});
    return o + G(g,.84) + _spark(18,30,3) + _spark(82,36,2.6) + _c(80,80,2,'c',' opacity=".6"');
  }
  if (k === 1){ /* Sói xám: dáng thon, đứng trên đồi cỏ */
    const g = _wolf({});
    fx = _p('M10,92 Q50,80 90,92Z','b',' opacity=".5"') + _p('M18,86 l2,-5 l1.4,5 M78,86 l1.6,-5 l1.6,5','sa2',' style="stroke:var(--c);stroke-width:1.2"');
    return fx + o + G(g,.95) + _spark(84,26,2.6,'c');
  }
  if (k === 2){ /* Sói săn: rình mồi giữa rừng thông, nanh lộ, mắt sáng */
    const g = _wolf({fang:1,glow:1});
    const pine = (x,s) => `<g transform="translate(${x},92) scale(${s})">${_p('M-1.6,0 L-1.6,-8 L1.6,-8 L1.6,0Z','wd')}${_p('M0,-40 L-10,-20 L-5,-20 L-13,-8 L13,-8 L5,-20 L10,-20Z','b')}</g>`;
    fx = pine(12,1) + pine(88,.9) + pine(24,.6) + _leaf(76,30,30,.6,'c') + [[30,90],[36,87],[64,88],[70,91]].map(p => _c(p[0],p[1],1.3,'b n',' opacity=".6"')).join('');
    return fx + o + G(g,.96) + _p('M70,58 L80,56 M70,63 L82,63','qi',' style="stroke-width:1.2"');
  }
  if (k === 3){ /* Sói đầu đàn: đứng trên tảng đá, sẹo mắt, hai sói nhỏ phía sau */
    const g = _wolf({fang:1,top:_p('M3,-61 L10,-47','ln',' style="stroke:#c8323a;stroke-width:1.6"')});
    fx = G(_wolf({shut:1}),.42,18,90) + G(_wolf({shut:1}),.42,82,90) + _p('M22,93 Q24,80 38,77 Q50,73 62,77 Q76,80 78,93Z','b');
    return fx + G(g,.9,50,80) + _spark(84,24,3,'g') + _spark(14,26,2.6,'g');
  }
  if (k === 4){ /* Sói trăng: tru dưới trăng tròn */
    const moon = _c(50,34,24,'c') + _c(42,28,4,'g n',' opacity=".35"') + _c(58,40,3,'g n',' opacity=".35"') + _c(56,24,2.2,'g n',' opacity=".35"');
    const g = _wolf({shut:1,glow:1});
    fx = `<g clip-path="url(#evc)">${_c(50,52,44,'b n',' opacity=".45"')}</g>` + moon + _p('M6,92 Q24,80 40,86 Q60,78 94,92Z','b')
      + _p('M60,30 Q66,26 70,30 M64,22 Q72,16 78,22','qi',' style="stroke:var(--c);stroke-width:1.2"') + _stars(6,3);
    return fx + o + G(g,.92);
  }
if (k === 5){ /* Băng lang: bờm tinh thể băng, hơi lạnh */
    const ice = [[-14,-40,-.5],[-8,-46,-.2],[0,-50,0],[8,-46,.2],[14,-40,.5]].map(c => `<g transform="translate(${c[0]},${c[1]}) rotate(${c[2]*57})">${_p('M0,-12 L4,0 L0,4 L-4,0Z','c')}${_p('M0,-12 L0,4','w n',' style="fill:none;stroke:#fff;stroke-width:.8;opacity:.7"')}</g>`).join('');
    const g = _wolf({glow:1,ruff:'c',back:ice,tail:_l2('M10,-6 Q30,-4 28,-22','a',7) + `<g transform="translate(28,-24)">${_p('M0,-10 L4,0 L0,4 L-4,0Z','c')}</g>`});
    fx = _snow(16,28,4) + _snow(84,22,3.6) + _snow(88,64,3) + _snow(12,66,3.4) + _p('M8,92 L14,80 L20,92Z M80,92 L88,76 L96,92Z','c');
    return fx + o + G(g,.98);
  }
  if (k === 6){ /* Lôi lang: vằn sét, mắt điện */
    const g = _wolf({glow:1,fang:1,mark:'g',
      body:_p('M-12,-24 L-8,-20 L-11,-18 L-7,-13','lt',' style="stroke-width:1.6"') + _p('M12,-24 L8,-20 L11,-18 L7,-13','lt',' style="stroke-width:1.6"'),
      top:_p('M-14,-62 L-10,-58 L-13,-56 L-9,-51','lt',' style="stroke-width:1.4"') + _p('M14,-62 L10,-58 L13,-56 L9,-51','lt',' style="stroke-width:1.4"')});
    fx = _p('M8,18 L18,18 L10,34 L18,34 L4,56 L10,38 L4,38Z','g') + _p('M90,30 L82,30 L88,44 L80,44 L92,62 L88,48 L94,48Z','g') + _p('M24,10 Q30,6 36,10 M66,8 Q72,4 78,8','qi',' style="stroke:var(--c)"');
    return fx + o + G(g,.98);
  }
  if (k === 7){ /* Long lang: sừng rồng, vảy, cánh, lửa */
    const wing = _mir(_p('M-12,-34 L-38,-56 L-34,-42 L-42,-40 L-30,-30 L-36,-24 L-14,-22Z','b') + _p('M-14,-32 L-34,-50 M-16,-28 L-36,-38','ln',' style="stroke-width:1;opacity:.5"'));
    const g = _wolf({glow:1,fang:1,back:wing,
      body:[[-6,-32],[0,-30],[6,-32],[-3,-25],[3,-25]].map(p => _p(`M${p[0]-2.6},${p[1]-1} Q${p[0]},${p[1]+3} ${p[0]+2.6},${p[1]-1}`,'ln',' style="stroke-width:.9;opacity:.6"')).join(''),
      hat:_mir(_p('M-8,-16 Q-14,-30 -8,-38 Q-9,-28 -4,-18Z','g')),
      tail:_l2('M10,-6 Q30,-4 30,-22 Q30,-30 24,-30','a',7) + _flame(24,-30,.9,'mn') + _flame(24,-30,.5,'g')});
    return _c(50,46,36,'mn n',' opacity=".1"') + o + G(g,.96) + _spark(86,22,3.4) + _spark(14,26,3);
  }
  if (k === 8){ /* Sói vương: vương miện, áo choàng, bờm lớn */
    const g = _wolf({glow:1,ruff:'c',
      back:_p('M-14,-36 Q-30,-18 -26,0 L26,0 Q30,-18 14,-36Z','cp2') + _p('M-26,0 L26,0','sg2',' style="stroke-width:2.4"'),
      body:_p('M-13,-36 Q0,-28 13,-36 L12,-32 Q0,-24 -12,-32Z','w') + [-9,-4.5,0,4.5,9].map(x => _c(x,-31 + Math.abs(x)*.12,.9,'k n')).join(''),
      hat:_crown(0,-21,1.1)});
    return _c(50,46,36,'g n',' opacity=".12"') + o + G(g,1.02) + _spark(14,26,4) + _spark(86,22,3.4) + _spark(88,70,3);
  }
  /* k = 9: Thiên Lang: sói thiên hà, lông chứa sao, bờm tinh vân */
  const neb = _p(_spiky(0,-30,22,14,11,Math.PI/2),'a',' opacity=".55"') + _p(_spiky(0,-30,18,12,11,Math.PI/2+.2),'c',' opacity=".35"');
  const stars = [[-8,-20],[6,-14],[-4,-6],[10,-26],[-12,-30],[2,-36],[22,-18],[-6,-58],[7,-62]].map((p,j) => _c(p[0],p[1],j % 3 ? .9 : 1.5,'w n',' opacity=".9"')).join('');
  const g = _wolf({glow:1,fur:'b',ruff:'b',mark:'a',muz:'a',inner:'c',back:neb,
    tail:_l2('M10,-6 Q34,-2 32,-26 Q31,-38 22,-36','b',8) + _spark(30,-28,4,'c'), top:stars});
  let sky = `<g clip-path="url(#evc)">${_c(50,52,44,'b n',' opacity=".4"')}${_e(50,52,44,14,'a n',' opacity=".2" transform="rotate(-24 50 52)"')}</g>`;
  sky += `<path d="M14,30 L26,22 L38,26 M62,14 L74,20 L86,16" class="lt" style="stroke:var(--c);stroke-width:1;opacity:.7"/>` + [[14,30],[26,22],[38,26],[62,14],[74,20],[86,16]].map(p => _c(p[0],p[1],1.4,'w n')).join('');
  return sky + o + G(g,1.02) + _spark(12,56,4,'c') + _spark(90,62,3.6,'g') + _crown(50,10,.8);
}

/* ---------- bộ dựng mèo ---------- */
const _G = (x,y,s,r,t) => `<g transform="translate(${x},${y}) rotate(${r||0}) scale(${s})">${t}</g>`;
function _spiky(cx,cy,R,r,n,rot){ let d = ''; for (let i = 0; i < n*2; i++){ const an = i*Math.PI/n + rot, rr = i % 2 ? r : R; d += (i ? 'L' : 'M') + (cx+Math.cos(an)*rr).toFixed(1) + ',' + (cy+Math.sin(an)*rr).toFixed(1); } return d + 'Z'; }
const _wsk = (o,pts) => _p(pts,o.wk ? 'wk' : 'wl');
/* đầu mèo nhìn thẳng, gốc (0,0) */
function _chead(o){
  o = o || {}; let s = '';
  [-1,1].forEach(d => { s += `<g transform="scale(${d},1)"><g class="pt-ear ${d < 0 ? 'l' : 'r'}">` + (o.ear === 'rd'
    ? _p('M-17,-5 Q-23,-17 -14,-19 Q-8,-18 -5,-12Z','a') + _p('M-15,-8 Q-17,-14 -13,-15.5 Q-10,-15 -9,-12Z','c')
    : _p('M-18,-3 Q-19,-19 -14,-25 Q-6,-21 -3,-13Z','a') + _p('M-15,-8 Q-15,-17 -13,-20 Q-9,-17 -7,-13Z',o.inner || 'mn')) + '</g></g>'; });
  if (o.ruff) [-1,1].forEach(d => { s += `<g transform="scale(${d},1)">` + _p('M-15,-2 L-24,3 L-17,5 L-22,11 L-13,10 L-9,14Z','a') + '</g>'; });
  s += _e(0,0,18,14.5,'a');
  if (o.patch) s += o.patch;
  if (o.st) s += _p('M0,-14 L0,-8 M-4.6,-13.5 L-3.4,-8.5 M4.6,-13.5 L3.4,-8.5','sc2',' style="stroke-width:2"') + _p('M-17.5,2 L-12,3.6 M-17,7 L-11.5,7 M17.5,2 L12,3.6 M17,7 L11.5,7','sc2',' style="stroke-width:1.8"');
  if (o.mask) s += _p('M-18,1.5 Q0,-1 18,1.5 Q18,14.5 0,15 Q-18,14.5 -18,1.5Z','b') + _p('M-10,4 Q0,2 10,4','qi');
  else {
    s += _e(0,5.6,o.big ? 8 : 6.4,o.big ? 5.6 : 4.5,'c');
    if (o.roar) s += _p('M-7.5,5 Q0,21 7.5,5 Q0,8.5 -7.5,5Z','k') + _e(0,12.5,4,2.8,'mn n') + [-1,1].map(d => _p(`M${d*5.8},5.8 L${d*4.2},10.6 L${d*2.7},6.6Z`,'w')).join('');
    else s += _p('M0,4.6 L0,6.8 M0,6.8 Q-2.6,9 -5.2,6.6 M0,6.8 Q2.6,9 5.2,6.6','ln');
    s += o.big ? _p('M-3.4,1.8 L3.4,1.8 L0,5.3Z','mn') : _p('M-2.3,2.2 L2.3,2.2 L0,4.7Z','mn');
  }
  const ey = o.ey == null ? -1 : o.ey;
  s += '<g class="pt-eye">';
  [-1,1].forEach(d => {
    const x = d*7;
    if (o.eye === 'round') s += _e(x,ey,4.2,4.8,'k') + _e(x,ey+.3,3.1,3.8,'ey n') + `<g class="pt-pu">${_e(x,ey+.3,1.3,2.7,'k n') + _c(x+1.3,ey-1.6,1.15,'w n')}</g>`;
    else if (o.eye === 'happy') s += _p(`M${d*3.4},${ey+1} Q${d*7.4},${ey-4.6} ${d*11.4},${ey+1}`,'ln',' style="stroke-width:2.1"');
    else {
      const g = o.eye === 'glow';
      if (g) s += _c(x,ey,6.6,'ey n',' opacity=".28"');
      s += _p(`M${d*3},${ey+.2} Q${d*7},${ey-5.2} ${d*12},${ey-1.8} Q${d*8},${ey+3} ${d*3},${ey+.2}Z`,'k') + _p(`M${d*4.2},${ey} Q${d*7},${ey-3.4} ${d*10},${ey-1.5} Q${d*7.4},${ey+1.8} ${d*4.2},${ey}Z`,'ey n') + `<g class="pt-pu">${_e(x+d*.4,ey-.8,.95,2.1,'k n')}</g>`;
    }
  });
  s += '</g>';
  if (o.brow) s += _p('M-13,-5.5 L-4.5,-3 M13,-5.5 L4.5,-3','ln',' style="stroke-width:2"');
  if (o.hb) s += _p('M-18.4,-7 Q0,-12.5 18.4,-7 L18.4,-2.4 Q0,-8 -18.4,-2.4Z','cp') + _p('M-6.5,-10 L6.5,-10 L6.5,-3.4 L-6.5,-3.4Z','hm') + _p('M-3,-6.7 L3,-6.7 M0,-9 L0,-4.5','ln');
  s += `<g class="pt-wk">${_wsk(o,'M-10,6 L-24,3.5 M-10,8 L-24,9 M10,6 L24,3.5 M10,8 L24,9')}</g>`;
  return `<g class="pt-hd">${s}</g>`;
}
/* đầu mèo nhìn nghiêng (hướng trái), gốc ở sọ */
function _chs(o){
  o = o || {}; let s = '';
  s += _p('M6,-8 L15,-22 L17,-5Z','b') + _p('M-3,-8 L3,-26 L12,-7Z','a') + _p('M1,-10 L3.5,-21 L8.5,-9Z',o.inner || 'mn');
  s += _e(0,0,13.5,11,'a') + _e(-10.5,4,7.8,5.6,'c');
  s += _p('M-18.6,1.5 L-14.4,1.5 L-16.5,4.3Z','mn') + _p('M-16.5,4.3 L-16.2,7 Q-13,9.8 -9.2,7.4','ln');
  s += _p('M-10.5,-1 Q-5.8,-7 0,-2.2 Q-5,2.2 -10.5,-1Z','k') + _p('M-9,-1.2 Q-5.8,-4.8 -2,-2.4 Q-5.8,.4 -9,-1.2Z','ey n') + _e(-5.4,-2.5,.95,2.1,'k n');
  if (o.brow) s += _p('M-11,-5.5 L-1,-4','ln',' style="stroke-width:1.8"');
  s += _wsk(o,'M-12,5 L-26,2.6 M-12,6.6 L-26,7.8');
  return s;
}
/* thân mèo ngồi nhìn thẳng */
function _cpaw(x,c){ return _p(`M${x-4.6},72 L${x-4.6},86 Q${x-4.6},90 ${x},90 Q${x+4.6},90 ${x+4.6},86 L${x+4.6},72Z`,c) + _p(`M${x-1.6},87.6 L${x-1.6},90 M${x+1.6},87.6 L${x+1.6},90`,'ln'); }
function _cbody(o){
  o = o || {}; const bs = o.bs || 1; let s = '';
  s += o.tail ? '<g class="pt-tl">' + o.tail + '</g>' : '';
  s += _e(35,78,10,11,'a') + _e(65,78,10,11,'a') + _e(50,70,16.5,19,'a') + _e(50,74,8.6,13,o.belly || 'c');
  s += _cpaw(43,o.leg || 'a') + `<g class="pt-paw">${_cpaw(57,o.leg || 'a')}</g>`;
  if (o.more) s += o.more;
  return `<g transform="translate(50,88) scale(${bs}) translate(-50,-88)">${s}</g>`;
}
const _tcurl = c => _l2('M64,84 Q92,87 87,62 Q85,52 77,56','a',c || 7);
const _tup = c => _l2('M64,84 Q86,89 83,60 Q82,45 89,37','a',c || 7);

function artCat(k){
  const sh = _e(50,89,26,4.6,'sh');
  if (k === 2){ /* Mèo đêm: mèo đen dưới trăng khuyết, mắt sáng */
    return _c(50,50,42,'b n',' opacity=".2"') + `<path d="M86,10 A14,14 0 1 0 86,38 A17,17 0 0 1 86,10Z" class="g"/>` + _spark(16,20,3.4,'g') + _spark(30,9,2.4,'g') + _spark(90,60,2.6,'g') + _spark(10,62,2.2,'g') + sh
      + _cbody({tail:_tup(7)}) + _G(50,47,1,0,_chead({eye:'glow',inner:'c',wk:1}))
      + _p('M38,61.5 Q50,69 62,61.5 L62,64.5 Q50,72 38,64.5Z','mn') + _c(50,70.4,2.6,'g');
  }
  if (k === 3){ /* Linh miêu: túm lông tai, râu má, đốm, đuôi cụt */
    const spots = [[40,68],[46,75],[58,70],[54,79],[42,81],[60,83],[50,66],[36,76],[64,76]].map(p => _c(p[0],p[1],1.5,'b n')).join('');
    return _spark(84,24,3,'g') + _spark(14,34,2.6,'g') + sh + _cbody({tail:_l2('M62,86 Q76,88 75,79','a',7) + _c(75,78,3.4,'k'),belly:'c',more:spots})
      + _G(50,47,1.04,0,_chead({eye:'slit',ruff:1,brow:1,inner:'c',wk:1,patch:_mir(_p('M-14.4,-24 Q-15.4,-31 -12.4,-37 Q-11.6,-30 -12.2,-23Z','k')) + _p('M-2,-12 L-3,-7 M2,-12 L3,-7','sc2',' style="stroke-width:1.6"')}));
  }
  if (k === 6){ /* Vân miêu: mèo ngồi trên mây, đuôi mây, khăn mây */
    const cl = _p('M8,93 Q2,85 14,83 Q16,75 28,79 Q36,71 46,78 Q56,71 66,78 Q76,73 84,81 Q98,83 92,93Z','c') + _p('M16,89 Q30,85 44,89 M56,89 Q70,85 84,89','qi',' style="stroke:var(--b);stroke-width:1.4"');
    return _cloud(18,26,1.3,.9) + _cloud(84,18,1.1,.85) + _cbody({tail:_l2('M64,84 Q90,86 86,64 Q84,54 76,58','b',6.5) + _cloud(80,56,.7,1),belly:'c',leg:'a',more:_p('M36,61 Q50,70 64,61 Q74,64 82,56 Q78,70 64,68 Q50,76 36,66Z','b')})
      + cl + _G(50,47,1,0,_chead({eye:'happy',inner:'b',wk:1,patch:_p('M-6,-12 Q0,-16 6,-12','sc2',' style="stroke:var(--b);stroke-width:1.6"')})) + _spark(10,50,3,'g') + _spark(92,46,3,'g');
  }
  if (k === 7){ /* Kim miêu: mèo vàng ôm nén vàng, ngọc trên trán, tiền xu */
    const coin = (x,y,r) => _c(x,y,r,'b') + _c(x,y,r*.72,'g') + _p(`M${x-r*.28},${y-r*.28} L${x+r*.28},${y-r*.28} L${x+r*.28},${y+r*.28} L${x-r*.28},${y+r*.28}Z`,'b n');
    const ingot = _p('M37,81 Q35,72 42,73 Q50,65 58,73 Q65,72 63,81 Q50,86 37,81Z','g') + _p('M44,74 Q50,69 56,74','ln',' style="stroke-width:1"');
    return _c(50,50,40,'g n',' opacity=".2"') + coin(13,80,6) + coin(88,82,5) + coin(22,92,4) + sh + _cbody({tail:_tup(7),belly:'c',leg:'a'}) + ingot
      + _G(50,47,1.02,0,_chead({eye:'slit',inner:'c',wk:1,patch:_p('M0,-15 L3,-11 L0,-7 L-3,-11Z','mn')})) + _p('M37,61 Q50,69 63,61 L63,65 Q50,73 37,65Z','b')
      + _spark(16,30,4,'w') + _spark(84,24,3.4,'w') + _spark(70,10,2.6,'g');
  }
  if (k === 5) k = 6; else if (k === 4) k = 5; /* Lôi miêu, Song vĩ miêu dùng hình cũ */
if (k === 0){
    return sh + _cbody({bs:.72,tail:_l2('M62,86 Q82,88 80,74 Q79,68 73,70','a',8)})
      + _c(77,80,8,'cp') + _p('M70.5,77 Q77,73 83,78 M70,82 Q78,76 84,82 M72,86 Q80,80 84,84','ln',' style="stroke-width:1"') + _p('M69,84 Q60,88 56,86','ln')
      + _G(50,57,1.3,0,_chead({eye:'round',wk:1}));
  }
  if (k === 1){
    const tp = 'M64,84 Q86,89 83,60 Q82,45 89,37';
    return sh + _cbody({tail:_tup(7) + _p(tp,'sc2',' style="stroke-width:6.6;stroke-dasharray:3 4.6"'),
        more:_p('M37,61 Q41,62 43,66 M63,61 Q59,62 57,66 M35,71 Q39,72 41,76 M65,71 Q61,72 59,76','sc2',' style="stroke-width:2.6"') + _p('M40,80 L44,80 M56,80 L60,80','sc2',' style="stroke-width:1.8"')})
      + _G(50,47,1,0,_chead({eye:'slit',st:1,wk:1}));
  }
  if (k === 5){
    const tails = [[1,'M62,84 Q94,90 91,56 Q90,40 80,34'],[-1,'M38,84 Q6,90 9,56 Q10,40 20,34']];
    let t = ''; tails.forEach(a => { t += `<g class="pt-tl${a[0] < 0 ? ' r' : ''}">` + _l2(a[1],'a',6) + '</g>'; });
    let f = ''; [[80,35],[20,35]].forEach(p => { f += _flame(p[0],p[1],1.15,'mn') + _flame(p[0],p[1]-1,.62,'w n',' opacity=".85"'); });
    let beads = ''; for (let i = 0; i < 7; i++){ const u = i/6; beads += _c(38+24*u,61+7*Math.sin(Math.PI*u),2.3,'g'); }
    return sh + t + _cbody({belly:'c'}) + f + _flame(10,16,.6,'mn n',' opacity=".8"') + _flame(92,18,.55,'mn n',' opacity=".8"') + _flame(50,6,.5,'mn n',' opacity=".7"')
      + _G(50,47,1,0,_chead({eye:'glow',inner:'c',wk:1})) + beads + _p('M-3.4,-11 Q0,-7 3.4,-11','sg2').replace('<path','<path transform="translate(50,47)"');
  }
  if (k === 6){
    /* Lôi miêu: mèo sấm sét */
    const bolt = 'M60,88 L82,82 L73,71 L93,64 L82,50 L99,32 L78,46 L86,57 L66,66 L74,76 L58,80Z';
    const storm = _p('M6,26 Q0,14 14,14 Q16,2 30,8 Q40,-2 52,6 Q64,-2 74,8 Q88,4 90,16 Q102,20 94,30 Q98,38 86,38 L14,38 Q2,38 6,26Z','cd');
    return storm + _p('M20,38 L12,52 L19,52 L10,70 L28,46 L21,46 L26,38Z','g',' style="stroke-width:1.6"') + _p('M82,38 L90,52 L83,52 L92,68 L74,46 L81,46 L76,38Z','g',' style="stroke-width:1.6"')
      + _cloud(24,94,1.5,.9) + _cloud(78,95,1.4,.85) + _e(50,91,26,3.6,'sh n')
      + _p(bolt,'g') + _cbody({belly:'c',leg:'a',more:_p('M39,64 L44,69 L40,72 L46,78 M61,64 L56,69 L60,72 L54,78','sc2',' style="stroke-width:2.4"') + _p('M38,81 L46,81 M54,81 L62,81','sc2',' style="stroke-width:1.8"')})
      + _p('M36,61 Q50,69 64,61 L64,66 Q50,75 36,66Z','b') + _p('M47,69 L53,69 L50,77Z','g') + _c(50,69.5,2.6,'g')
      + _G(50,47,1,0,_chead({ruff:1,eye:'glow',brow:1,patch:_p('M-1,-15 L4,-10 L0.5,-9 L5,-3 L-4,-8.6 L0,-9.8Z','g') + _p('M-14,3 L-10,6 L-13,7 L-9,11','sc2',' style="stroke-width:1.4"') + _p('M14,3 L10,6 L13,7 L9,11','sc2',' style="stroke-width:1.4"'),wk:1}))
      + _p('M14,60 L22,56 L18,50 L27,46','lt') + _p('M88,52 L80,48 L84,42 L76,38','lt') + _spark(8,48,3.2,'g') + _spark(94,70,3.2,'g');
  }
  if (k === 8){
    /* Hoàng đế miêu: áo choàng đỏ, vương miện, quyền trượng */
    const cape = _p('M30,56 Q8,70 6,92 L94,92 Q92,70 70,56Z','b') + _p('M6,92 L94,92','sg2',' style="stroke-width:3"') + [14,26,38,50,62,74,86].map(x => _c(x,91,1.6,'g n')).join('');
    const staff = _p('M86,36 L86,90','st',' style="stroke-width:3.2"') + _p('M86,36 L86,90','sg2',' style="stroke-width:2"') + _c(86,32,6,'g') + _c(86,32,3,'cp') + _c(84.6,30.6,1,'w n') + _p('M80,36 L92,36 L89,40 L83,40Z','g');
    const col = _p('M33,60 Q50,70 67,60 L69,67 Q50,79 31,67Z','c') + [[38,66],[45,70],[53,70],[60,66]].map(p => _c(p[0],p[1],1.3,'k n')).join('') + _p('M42,74 Q50,86 58,74','sg2',' style="stroke-width:1.6"') + _c(50,82,3.6,'g') + _c(50,82,1.6,'cp');
    const mcrown = `<g transform="translate(50,22) scale(1.9)">${_p('M-10,0 L-12,-9 L-5,-4 L0,-12 L5,-4 L12,-9 L10,0Z','g')}${_p('M-10,0 L10,0 L10,2.6 L-10,2.6Z','cp2')}${_c(0,-12,1.6,'cp')}${_c(-12,-9,1.2,'w n')}${_c(12,-9,1.2,'w n')}${_c(0,1.3,.9,'g n')}</g>`;
    return _c(50,40,34,'g n',' opacity=".14"') + cape + _e(50,91,24,3.4,'sh n') + _cbody({belly:'c',leg:'a'}) + col + staff + _G(50,48,1.02,0,_chead({eye:'slit',brow:1,ruff:1,wk:1})) + mcrown
      + _spark(14,28,4,'g') + _spark(26,14,3,'g') + _spark(92,20,3.4,'g') + _spark(10,60,3,'g');
  }
  /* k = 9 : Thần Miêu (Bastet) */
  const wing = [0,1,2,3,4].map(j => _p(`M${64+j*1.5},${48+j*5} Q${86+j*4},${22+j*6} ${98},${30+j*9} Q${88+j*2},${36+j*7} ${70},${58+j*3}Z`,j % 2 ? 'g' : 'c')).join('');
  return `<g class="pt-wg" opacity=".95">${wing}</g>` + _c(47,31,19,'g n',' opacity=".3"') + _c(47,31,19,'rg n',' style="fill:none"') + sh
    + _l2('M72,85 Q100,86 82,91 Q58,94 32,91','a',4.6)
    + _p('M44,40 Q40,52 38,62 Q35,76 40,88 L72,88 Q77,70 66,56 Q60,48 58,40Z','a') + _e(62,74,13,14.5,'a') + _e(54,88,9,3.2,'a')
    + _p('M38,64 L47,64 L47,86 Q47,90 42,90 L33,90 Q30,90 32.5,87 L38,84Z','a') + _p('M35,88 L35,90 M39,88 L39,90','ln')
    + _G(46,31,1.1,0,_chs({inner:'g'}).replace(/class="ey n"/,'class="ey n"'))
    + _p('M36.5,22 Q47,14.5 58,22 L58,25.5 Q47,19 36.5,25.5Z','g') + _p('M40,18 Q43,12 46,17Z','mn')
    + _p('M36,50 Q48,70 65,53 L67,60 Q48,82 31,61Z','g') + _p('M38,56 Q48,72 63,58','ln',' style="stroke-width:1"') + [0,1,2,3,4].map(i => _c(35+i*7.2,60+ (i%2?3:6) +(i===2?4:0),1.5,'mn n')).join('')
    + _e(24,50,4.4,6,'lt') + _p('M24,56 L24,76 M16.5,63 L31.5,63','lt',' style="stroke-width:2.6"') + _spark(14,34,3.4,'c') + _spark(86,12,3,'c');
}

const ART = {wolf:artWolf,cat:artCat,tree:artTree,dragon:artDragon,phoenix:artPhoenix,hero:artHero,sage:artSage,star:artStar};
function evo(line, skin, k, cls){
  line = LINES[line] ? line : 'tree'; k = Math.max(0, Math.min(9, k|0));
  let aura = `<circle cx="50" cy="52" r="46" class="au" opacity="${(.07 + k*.018).toFixed(2)}"/>` + (k >= 6 ? `<circle cx="50" cy="52" r="46" class="rg" opacity="${k >= 8 ? .7 : .35}"/>` : '');
  if (k >= 8 && line !== 'tree'){ const F = k === 9 ? [[10,1.5],[24,2.3],[38,2.9],[50,3.3],[62,2.9],[76,2.3],[90,1.5]] : [[18,1.6],[34,2.3],[50,2.7],[66,2.3],[82,1.6]];
    aura += `<g class="fla">${F.map(f => _flame(f[0],95,f[1],'g n',' opacity=".5"')).join('')}${F.map(f => _flame(f[0],95,f[1]*.62,'a n',' opacity=".55"')).join('')}</g>`; }
  if (k === 9 && line !== 'tree') aura += `<g class="rays">${Array.from({length:12}, (_,j) => `<path transform="rotate(${j*30} 50 52)" d="M48.6,6 L50,-2 L51.4,6Z" class="g n"/>`).join('')}</g>`;
  return `<svg class="ev l-${line} k${k} s-${skin || 'base'} ${cls || ''}" viewBox="-4 -6 108 108" aria-hidden="true">${aura}<defs><clipPath id="evc"><circle cx="50" cy="52" r="44"/></clipPath></defs><g class="bd"><g class="pt-all">${ART[line](k)}</g></g></svg>`;
}

const FX = {spark:[2,3,4,5,6,7,8,10,11,12], star:[1,1,2,2,2,3,3,3,3,3], halo:[0,.2,.3,.4,.5,.6,.75,.85,.95,1], ring:[0,0,0,1,1,2,2,3,3,3], dash:[0,0,0,0,0,1,1,2,2,2], ember:[0,0,3,5,7,9,11,13,15,16]};
const FX_COL = {wolf:'#cfe0ff', tree:'#cfe6a6', phoenix:'#ff9a6a', hero:'#7fb8ff', sage:'#d7e6ff', star:'#c9b8ff', cat:'#ffd8a0'};
const FX_P = {tree:['fall','#8fd36a'], wolf:['fall','#eef6ff'], star:['streak','#e0d0ff'], sage:['fall','#ffb8d8'], cat:['rise','#ffb0c8'], hero:['fall','#ffd34d'], dragon:['rise','#ffe27a']};
const FX_DR = ['#ffe27a','#b8d870','#7fe8ff','#c8e8a8','#7fffc8','#ff9a6a','#ffe066','#7fc8ff','#ffd34d','#6fe8ff'];
const FX_SP = [[10,20],[86,14],[91,58],[16,88],[82,90],[5,55],[48,3],[50,94],[74,72],[24,38],[33,40],[54,53]];
const FX_BAY = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]], FX_ST = [0,1,2,3,2,1];
const FX_GOLD = [null,null,[255,200,58],[255,224,128],[255,244,200]], FX_FIRE = [[122,15,28],[184,29,36],[232,55,43],[255,154,58]];
const fxHex = h => [parseInt(h.slice(1,3),16), parseInt(h.slice(3,5),16), parseInt(h.slice(5,7),16)];
const fxMix = (a,b,t) => a.map((v,i) => Math.round(v + (b[i]-v)*t));
const evfx = (line, k, inner) => `<span class="evfx lv${k}" style="--fx:${line === 'dragon' ? FX_DR[k] : (FX_COL[line] || '#7fe8ff')}"><canvas class="fxc fxb" width="96" height="96" data-l="${line}" data-k="${k}"></canvas>${inner}<canvas class="fxc fxf" width="96" height="96" data-l="${line}" data-k="${k}"></canvas></span>`;
const FX_CACHE = new Map();
function fxDraw(cv, f){
  const k = Math.max(0, Math.min(9, +cv.dataset.k || 0)), l = cv.dataset.l, W = 96, CX = 48, CY = 50;
  const ctx = cv.getContext('2d'); if (!ctx) return;
  const ck = l + '|' + k + '|' + f + '|' + (cv.classList.contains('fxb') ? 'b' : 'f'), hit = FX_CACHE.get(ck);
  if (hit){ ctx.putImageData(hit, 0, 0); return; }
  const img = ctx.createImageData(W, W), d = img.data;
  const put = (x,y,c) => { if (x < 0 || y < 0 || x >= W || y >= W) return; const i = (y*W+x)*4; d[i] = c[0]; d[i+1] = c[1]; d[i+2] = c[2]; d[i+3] = 255; };
  const b = fxHex(l === 'dragon' ? FX_DR[k] : (FX_COL[l] || '#7fe8ff'));
  const A = [fxMix(b,[0,0,0],.55), fxMix(b,[0,0,0],.28), b, fxMix(b,[255,255,255],.5)];
  const ph = (f % 12) / 12, hal = FX.halo[k], nr = FX.ring[k];
  if (cv.classList.contains('fxb')){
    if (hal > 0) for (let y = 0; y < W; y++) for (let x = 0; x < W; x++){
      const dd = Math.hypot(x-CX, y-CY); if (dd > 47 || dd < 26) continue;
      let I = Math.exp(-(((dd-43)/4.6)**2)) * .8 * hal;
      for (let r = 0; r < nr; r++){ const rr = 30 + ((r/Math.max(1,nr) + ph) % 1) * 16; I += Math.exp(-(((dd-rr)/1.4)**2)) * (1 - (rr-30)/20) * .5 * hal; }
      if (I > (FX_BAY[y%4][x%4] + .5)/16 + .12) put(x, y, I > .85 ? A[2] : I > .55 ? A[1] : A[0]);
    }
    [[46,28,1,A[3]],[42,22,-1,FX_GOLD[3]]].slice(0, FX.dash[k]).forEach(([rad,n,dir,col]) => {
      const steps = Math.floor(2*Math.PI*rad*1.3);
      for (let i = 0; i < steps; i++){ const an = i/steps*2*Math.PI; if ((an/(2*Math.PI)*n + dir*(f%12)*(n/12)/2) % 2 < 1) put(Math.round(CX+Math.cos(an)*rad), Math.round(CY+Math.sin(an)*rad), col); }
    });
  } else {
    for (let j = 0; j < FX.spark[k]; j++){
      const [x,y] = FX_SP[j], lv = Math.min(FX_ST[((f%12) + j*2) % 6], j >= 9 ? 2 : FX.star[k]); if (!lv) continue;
      put(x,y,[246,253,255]);
      if (lv >= 2) [[1,0],[-1,0],[0,1],[0,-1]].forEach(([dx,dy]) => put(x+dx,y+dy,FX_GOLD[4]));
      if (lv >= 3) [2,3].forEach(q => [[q,0],[-q,0],[0,q],[0,-q]].forEach(([dx,dy]) => put(x+dx,y+dy,q===2?FX_GOLD[3]:FX_GOLD[2])));
    }
    const ne = l === 'tree' ? 0 : FX.ember[k];
    for (let j = 0; j < ne; j++){
      const u = (f/24 + j/Math.max(1,ne)) % 1, ang = Math.PI*(.1 + .8*((j*.618) % 1));
      const x = Math.round(CX + Math.cos(ang)*(36 + 7*((j*7)%3)/2)*(j%2?1:-1)*.96 + Math.sin(u*9+j)*1.5), y = Math.round(92 - u*66 + (j%3)*2);
      const c = u < .35 ? FX_GOLD[3] : u < .65 ? FX_FIRE[3] : u < .85 ? FX_FIRE[2] : FX_FIRE[1];
      put(x,y,c); if (u < .5) put(x,y-1,c);
    }
  }
  if (!cv.classList.contains('fxb')){
    const PT = FX_P[l];
    if (PT){ const n = 2 + Math.floor(k*.9), pc = fxHex(PT[1]), pl = fxMix(pc,[255,255,255],.45);
      for (let j = 0; j < n; j++){
        const u = ((f/48) + j/n + (j*.37 % 1)*.13) % 1, sx = 8 + ((j*29 + 11) % 80);
        if (PT[0] === 'fall'){ const x = Math.round(sx + Math.sin(u*6.28 + j)*3), y = Math.round(4 + u*86); put(x,y,pc); put(x+1,y,pl); if (j % 2) put(x,y+1,pc); }
        else if (PT[0] === 'rise'){ const x = Math.round(sx + Math.sin(u*9 + j)*2), y = Math.round(92 - u*80), r = 1 + (j % 2); if (r > 1){ put(x-1,y,pc); put(x+1,y,pc); put(x,y-1,pc); put(x,y+1,pc); put(x-1,y-1,pl); } else put(x,y,pl); }
        else if (PT[0] === 'streak'){ if (u > .35) continue; const t = u/.35, x0 = Math.round(10 + ((j*41) % 60) + t*40), y0 = Math.round(6 + ((j*23) % 30) + t*30); for (let q = 0; q < 6; q++) put(x0-q, y0-Math.round(q*.75), q < 2 ? [255,255,255] : q < 4 ? pl : pc); }
        else if (PT[0] === 'zap'){ if ((f + j*5) % 12 > 3) continue; const an = (j*2.39 + Math.floor(f/12)) % 6.283, R = 44; let x = CX + Math.cos(an)*R, y = CY + Math.sin(an)*R; for (let q = 0; q < 6; q++){ x -= Math.cos(an)*2 + ((q % 2) ? 1.6 : -1.6)*Math.sin(an); y -= Math.sin(an)*2 - ((q % 2) ? 1.6 : -1.6)*Math.cos(an); put(Math.round(x), Math.round(y), q % 2 ? pc : [255,255,255]); } }
      } }
  }
  if (FX_CACHE.size > 2400) FX_CACHE.clear();
  FX_CACHE.set(ck, img); ctx.putImageData(img, 0, 0);
}
const FX_REDUCE = window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches;
setInterval(() => {
  if (document.hidden) return;
  const cs = document.querySelectorAll('canvas.fxc'); if (!cs.length) return;
  const f = FX_REDUCE ? 0 : Math.floor(performance.now()/70) % 48;
  const vh = innerHeight;
  cs.forEach(c => { if (c._f === f) return; const r = c.getBoundingClientRect(); if (r.bottom < -40 || r.top > vh + 40 || !r.width) return; c._f = f; fxDraw(c, f); });
}, 35);
return { LINES: LINES, evo: evo, evfx: evfx };
})();
/* </DONG-BO-HABIT> */

/* ---- Mốc tiến hoá: cấp tối thiểu (S.data.cap.cap) để đạt mức k = 0..9 của Habit ----
   Habit: 10 mức theo XP thói quen. Học Tập: cấp = sàn(căn(EXP/100)), nên lấy 1 cấp = 1 mức:
   cấp 0 -> mức 1, cấp 1 -> mức 2, ..., cấp 9 trở lên -> mức 10 (cấp 9 cần 8100 EXP). */
var LV_MOC = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
var LV_DS = ['dragon', 'phoenix', 'cat', 'wolf', 'hero', 'sage', 'tree', 'star'];
/* Bạn đồng hành theo chuỗi ngày luyện (giống PETS của Habit) */
var LV_PETS = [[1, '✨', 'Đom đóm'], [3, '🐣', 'Chim non'], [7, '🐥', 'Chim con'], [14, '🐦', 'Chim xanh'], [30, '🦉', 'Cú thông thái'], [60, '🦚', 'Công rực rỡ']];
var LV_TET = ['2026-02-17', '2027-02-06', '2028-01-26', '2029-02-13'];
/* Linh vật tự xưng (gọi học sinh là "em") */
var LV_XUNG = { dragon: 'Rồng', cat: 'Mèo', bot: 'Robot', tree: 'Cây', phoenix: 'Phượng', hero: 'Chiến binh', sage: 'Tiểu tiên', rocket: 'Tên lửa', wolf: 'Sói', castle: 'Lâu đài', star: 'Sao', sci: 'Bác học' };

/* ---- Lời thoại MẪU (chờ thầy duyệt; xem LOI-THOAI-MAU.md). {ta} = linh vật tự xưng. ----
   chao[buổi] = [ [chưa luyện hôm nay], [đã luyện hôm nay] ]; sit[tình huống] = [...] */
var LV_LOI = {
  chao: {
    sang: [['Chào buổi sáng! {ta} sẵn sàng làm một đề với em rồi ☀️', 'Sáng nay đầu óc còn mới tinh, hợp với vài câu Vật lí đấy.'],
      ['Mới sáng đã xong một đề! {ta} phục em thật.']],
    chieu: [['Chiều rồi, làm 10 câu cho nhẹ đầu không em?'], ['Hôm nay em luyện rồi, {ta} đang tiêu hoá EXP 😋']],
    toi: [['Tối rồi, một đề ngắn trước khi nghỉ nhé 🌙'], ['Hôm nay đủ năng lượng rồi. Ngủ ngon nha em 💤']],
    khuya: [['Khuya rồi! Mai luyện tiếp, giờ đi ngủ thôi 😴'], ['Khuya rồi! Mai luyện tiếp, giờ đi ngủ thôi 😴']]
  },
  sit: {
    diemCao: ['{dung}/{cau} câu! Gia tốc của em hôm nay lớn ghê 🚀', 'Đúng {dung} câu! {ta} nhảy cẫng lên rồi đây.'],
    diemThap: ['Câu sai là chỗ {ta} với em cùng soi. Xem lời giải thử nhé 🔍', 'Lực cản hơi lớn hôm nay. Đề sau em sẽ trượt êm hơn!'],
    vang: ['Em về rồi! {ngay} ngày không gặp, {ta} nhớ em lắm.', '{ta} đứng yên {ngay} ngày rồi. Truyền chút động năng nào!'],
    lenCap: ['Lên cấp {cap}! {ta} vừa lớn thêm cùng em ✨', 'Cấp {cap} rồi! Năng lượng tăng vọt, {ta} sáng rực luôn.'],
    nhaGiao: ['Chúc mừng 20/11! Hôm nay nhớ chúc thầy cô một câu nha 💐'],
    truocTet: ['Sắp Tết rồi! Luyện nhẹ một đề cho tay khỏi nguội nhé 🧧'],
    tet: ['Chúc mừng năm mới! {ta} chúc em năm nay điểm cao vút 🧧'],
    thi: ['Hôm nay thi rồi! Bình tĩnh, đọc kĩ đề, {ta} tin em 🍀'],
    ganThi: ['Còn {con} ngày nữa là thi. Mỗi ngày một đề là đủ ấm tay.']
  }
};

function lvMa() { var d = S.data, m = d && d.mod && d.mod.LinhVat; var l = m && m.linhVat; return l && window.LVH && LVH.LINES[l] ? l : ''; }
function lvMuc(cap) { var k = 0; for (var i = 0; i < LV_MOC.length; i++) if ((cap || 0) >= LV_MOC[i]) k = i; return k; }
function lvPet(chuoi) { var p = null; LV_PETS.forEach(function (x) { if (chuoi >= x[0]) p = x; }); return p; }
function lvTod() { var h = new Date().getHours(); return h >= 5 && h < 8 ? 'dawn' : h >= 8 && h < 17 ? 'day' : h >= 17 && h < 19 ? 'dusk' : 'night'; }
function lvNgaySo(s) { var p = String(s || '').split('-'); return p.length === 3 ? Date.UTC(+p[0], +p[1] - 1, +p[2]) / 864e5 : NaN; }
function lvMood(d) {
  var nv = d.nhiemVu || [], xong = nv.filter(function (n) { return n.xong; }).length;
  if (!nv.length) return 'calm';
  if (!xong) return new Date().getHours() >= 6 ? 'sleep' : 'calm';
  if (xong >= nv.length) return 'dance';
  return xong / nv.length >= 2 / 3 - 1e-9 ? 'happy' : 'calm';
}
/* Ngày đặc biệt (theo specialDay của Habit, thêm ngày thi lấy từ CauHinh NGAY_THI) */
function lvNgay(d) {
  var hn = d.homNay || '', md = hn.slice(5), t = lvNgaySo(hn), lv = (d.mod && d.mod.LinhVat) || {};
  var thi = lvNgaySo(lv.ngayThi), con = thi - t;
  if (con === 0) return { ic: '🍀', hat: '🎓', khoa: 'thi' };
  if (con > 0 && con <= 7) return { ic: '📚', hat: '', khoa: 'ganThi', con: con };
  for (var i = 0; i < LV_TET.length; i++) {
    var dd = t - lvNgaySo(LV_TET[i]);
    if (dd >= -2 && dd <= 4) return { ic: '🧧', hat: '🏮', khoa: dd < 0 ? 'truocTet' : 'tet' };
  }
  if (md === '01-01') return { ic: '🎆', hat: '🎉', msg: 'Chúc mừng năm mới! 🎆' };
  if (md === '03-08' || md === '10-20') return { ic: '💐', hat: '🌸', msg: 'Chúc một ngày thật xinh và vui! 💐' };
  if (md === '11-20') return { ic: '💐', hat: '🎓', khoa: 'nhaGiao' };
  if (md === '12-24' || md === '12-25') return { ic: '🎄', hat: '🎅', msg: 'Giáng sinh vui vẻ! 🎄' };
  return null;
}
function lvBuoi() { var h = new Date().getHours(); return h >= 5 && h < 11 ? 'sang' : h >= 11 && h < 18 ? 'chieu' : h >= 18 && h < 22 ? 'toi' : 'khuya'; }
function lvChon_(a) { return a[Math.floor(Math.random() * a.length)]; }
function lvDien(s, o) { return String(s).replace(/\{(\w+)\}/g, function (m, k) { return o[k] != null ? o[k] : m; }); }

/* Chọn câu nói theo tình huống. dung = true: dùng hết sự kiện vừa xảy ra (nộp bài, lên cấp). */
function lvCau(d, ln, dung) {
  var o = { ta: LV_XUNG[ln] || 'Tớ', cap: d.cap.cap }, sk = S.lvSuKien, sit = LV_LOI.sit, key = '';
  if (sk && Date.now() - sk.t > 30 * 60e3) sk = S.lvSuKien = null;
  if (sk && sk.loai === 'cap') { key = 'lenCap'; o.cap = sk.cap; }
  else if (sk && sk.loai === 'kq' && sk.cau) {
    o.dung = sk.dung; o.cau = sk.cau;
    if (sk.dung / sk.cau >= 0.8) key = 'diemCao'; else if (sk.dung / sk.cau < 0.5) key = 'diemThap';
  }
  if (key) { if (dung) S.lvSuKien = null; return lvDien(lvChon_(sit[key]), o); }
  var sp = lvNgay(d);
  if (sp) { if (sp.msg) return sp.msg; o.con = sp.con; return lvDien(lvChon_(sit[sp.khoa]), o); }
  var daLuyen = (d.nhiemVu && d.nhiemVu[0] && d.nhiemVu[0].xong) || d.expHomNay > 0;
  var vang = lvNgaySo(d.homNay) - lvNgaySo(d.exp && d.exp.ngayLuyenCuoi);
  if (!daLuyen && vang >= 3) { o.ngay = vang; return lvDien(lvChon_(sit.vang), o); }
  return lvDien(lvChon_(LV_LOI.chao[lvBuoi()][daLuyen ? 1 : 0]), o);
}

/* Khung linh vật có cảnh: trời theo giờ, tâm trạng, ngày đặc biệt, bạn đồng hành (như sceneDeco + mascotHtml của Habit) */
function lvKhung(d, ln, id, lop) {
  var k = lvMuc(d.cap.cap), sp = lvNgay(d), md = lvMood(d), pet = lvPet((d.exp && d.exp.chuoi) || 0);
  var h = '<span class="sky"></span>';
  if (md === 'sleep') h += '<span class="zz">z<i>z</i><b>z</b></span>';
  if (md === 'dance') h += '<span class="notes">♪<i>♫</i><b>♪</b></span>';
  if (sp) h += (sp.hat ? '<span class="sphat">' + sp.hat + '</span>' : '') + '<span class="fw f1">' + sp.ic + '</span><span class="fw f2">✨</span>';
  if (pet) h += '<span class="pet' + (pet[1] === '✨' ? ' fly' : '') + '" title="Bạn đồng hành: ' + pet[2] + ' (chuỗi ' + d.exp.chuoi + ' ngày)">' + pet[1] + '</span>';
  return '<div class="evbig ' + lop + ' tod-' + lvTod() + ' mood-' + md + '" id="' + id + '" title="Chạm để trò chuyện">' +
    LVH.evfx(ln, k, LVH.evo(ln, 'base', k)) + h + '</div>';
}

/* Bấm cho nhảy + nói (như cheer của Habit) */
function lvCham(el) {
  var d = S.data, ln = lvMa(); if (!d || !ln) return;
  el.classList.remove('jump'); void el.offsetWidth; el.classList.add('jump');
  var b = el.querySelector('.bub'); if (!b) { b = document.createElement('div'); b.className = 'bub'; el.appendChild(b); }
  b.textContent = lvCau(d, ln, false);
  b.classList.remove('show'); void b.offsetWidth; b.classList.add('show');
  clearTimeout(b._t); b._t = setTimeout(function () { b.classList.remove('show'); }, 2600);
}
/* Giữ lâu để nghiêng nhân vật (như Habit) */
function lvGanCham(el) {
  if (!el) return;
  var tilted = false, tm = 0;
  el.onclick = function () { if (tilted) { tilted = false; return; } lvCham(el); };
  el.onpointerdown = function (e) {
    clearTimeout(tm); tm = setTimeout(function () { tilted = true; el.classList.add('tilt'); }, 380);
    function mv(ev) {
      if (!el.classList.contains('tilt')) return;
      var r = el.getBoundingClientRect(), x = (ev.clientX - r.left) / r.width - 0.5, y = (ev.clientY - r.top) / r.height - 0.5;
      el.style.transform = 'perspective(400px) rotateY(' + (x * 40).toFixed(1) + 'deg) rotateX(' + (-y * 40).toFixed(1) + 'deg) scale(1.08)';
    }
    function up() { clearTimeout(tm); el.classList.remove('tilt'); el.style.transform = ''; removeEventListener('pointermove', mv); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); }
    addEventListener('pointermove', mv); addEventListener('pointerup', up); addEventListener('pointercancel', up);
  };
}

/* Màn Tôi: thẻ linh vật hoặc bảng chọn */
function lvVeToi(o) {
  var d = S.data, ln = lvMa(), k = lvMuc(d.cap.cap);
  if (!ln || LVH.doi) {
    o.innerHTML = '<div class="card lv-card"><h3 class="lv-h">' + (ln ? '🔄 Đổi linh vật' : '🥚 Chọn linh vật đồng hành') + '</h3>' +
      '<div class="muted small">Linh vật lớn lên theo cấp của em. Đổi lại được bất cứ lúc nào.</div><div class="lv-chon">' +
      LV_DS.map(function (l) {
        var L = LVH.LINES[l];
        return '<button data-lvchon="' + l + '"><span class="lv-anh">' + LVH.evo(l, 'base', k) + '</span><b>' + L.ic + ' ' + esc(L.n) + '</b></button>';
      }).join('') + '</div></div>';
    Array.prototype.forEach.call(o.querySelectorAll('[data-lvchon]'), function (b) { b.onclick = function () { lvHoiChon(b.dataset.lvchon); }; });
    if (ln) { var bh = document.createElement('button'); bh.className = 'btn ghost'; bh.style.marginTop = '10px'; bh.textContent = 'Giữ linh vật cũ'; bh.onclick = function () { LVH.doi = false; ve(); }; o.firstChild.appendChild(bh); }
    return;
  }
  var L = LVH.LINES[ln], sau = -1;
  for (var i = k + 1; i < LV_MOC.length; i++) { sau = i; break; }
  o.innerHTML = '<div class="card lv-card"><div class="lv-hang">' + lvKhung(d, ln, 'lvBig', 'lv-big') +
    '<div class="lv-tt"><div class="muted small">Linh vật của em</div><div class="lv-ten">' + L.ic + ' ' + esc(L.st[k]) + '</div>' +
    '<div class="muted small">' + esc(L.n) + ' · mức ' + (k + 1) + '/' + LV_MOC.length + '</div>' +
    '<div class="lv-sau">' + (sau > 0 ? 'Lên <b>cấp ' + LV_MOC[sau] + '</b> để tiến hoá thành <b>' + esc(L.st[sau]) + '</b>' : 'Đã tiến hoá tối đa! 🌟') + '</div><button class="lv-doi" id="lvDoi">🔄 Đổi linh vật</button></div></div>' +
    '<div class="lv-thang">' + L.st.map(function (t, j) {
      return '<div class="' + (j <= k ? 'got' : 'lock') + (j === k ? ' cur' : '') + '"><span>' + LVH.evo(ln, 'base', j) + '</span>' + esc(t) + '<small>Cấp ' + LV_MOC[j] + '</small></div>';
    }).join('') + '</div></div>';
  lvGanCham($('lvBig'));
  $('lvDoi').onclick = function () { LVH.doi = true; ve(); };
}
function lvHoiChon(l) {
  var L = LVH.LINES[l], k = lvMuc(S.data.cap.cap);
  hienOver('<div class="lv-hoi"><div class="lv-xem">' + LVH.evfx(l, k, LVH.evo(l, 'base', k)) + '</div><h2>' + L.ic + ' ' + esc(L.n) + '</h2>' +
    '<div class="muted">Tiến hoá: ' + L.st.map(esc).join(' → ') + '</div><p>Sau này em vẫn đổi lại được.</p>' +
    '<button class="btn" data-dong="ok">Chọn ' + esc(L.n) + '</button> <button class="btn ghost" data-dong="huy">Xem lại</button></div>', function (v) {
    if (v !== 'ok') return;
    var xong = function (r) {
      S.data.mod = S.data.mod || {}; S.data.mod.LinhVat = S.data.mod.LinhVat || {}; S.data.mod.LinhVat.linhVat = r.linhVat;
      luu('data', S.data); LVH.doi = false; toast(L.ic + ' Đã chọn ' + L.n + '!'); ve();
    };
    if (window.DEMO_CALL) return xong({ linhVat: l });
    call('modLinhVatChon', [S.token, l]).then(xong).catch(function (e) { toast(e.message || e); });
  });
}

/* Màn Học tập: 1 câu nói */
function lvVeHoc(o) {
  var d = S.data, ln = lvMa();
  if (!ln) {
    o.innerHTML = '<button class="lv-chao lv-moi" id="lvMoi"><span class="lv-trung">🥚</span><span>Chọn linh vật đồng hành cùng em ›</span></button>';
    $('lvMoi').onclick = function () { S.tab = 'toi'; ve(); };
    return;
  }
  o.innerHTML = '<div class="lv-chao">' + lvKhung(d, ln, 'lvNho', 'lv-nho') + '<div class="lv-loi">' + esc(lvCau(d, ln, true)) + '</div></div>';
  var el = $('lvNho'); lvGanCham(el);
  var key = 'lvChao_' + d.homNay + '_' + lvBuoi();
  try { if (!sessionStorage.getItem(key)) { sessionStorage.setItem(key, '1'); setTimeout(function () { el.classList.add('jump'); }, 500); } } catch (e) { }
}

/* Cho mô-đun khác (hồ sơ bạn): vẽ linh vật theo mã + cấp, '' nếu mã lạ */
window.lvHtml = function (ma, cap) {
  if (!window.LVH || !LVH.LINES[ma]) return '';
  var k = lvMuc(cap || 0);
  return '<span class="lv-hs" title="' + esc(LVH.LINES[ma].n + ' · ' + LVH.LINES[ma].st[k]) + '">' + LVH.evfx(ma, k, LVH.evo(ma, 'base', k)) + '</span>';
};

onHook('nop_bai', function (kq) { S.lvSuKien = { loai: 'kq', dung: kq.soDung, cau: kq.soCau, t: Date.now() }; });
onHook('len_cap', function (cap) { S.lvSuKien = { loai: 'cap', cap: cap, t: Date.now() }; });
onHook('sau_ve', function (man) {
  if (!S.data || !window.LVH) return;
  var o = man === 'toi' ? $('slot-toi-top') : man === 'hoc' ? $('slot-hoc-top') : null;
  if (!o) return;
  if (man === 'toi') lvVeToi(o); else lvVeHoc(o);
});
