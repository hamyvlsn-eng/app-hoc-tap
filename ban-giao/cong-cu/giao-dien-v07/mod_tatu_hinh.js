/* Tà tu – phần vẽ 6 nhánh và lời thoại, trích từ gói 'dong-goi-tau-hoa' (90 Days Rich Habits v19.11.140).
   Bọc trong hàm riêng vì app đã có các hàm vẽ cùng tên (_c, _p, _G…). Dựng lại bằng /home/claude/tatu-build/dung.py */
var TTU = (function () {
/* Trích nguyên văn từ hc/index.html (v18.11.111) để vẽ hình tà tu cùng phong cách. KHÔNG sửa ở đây; pha mã dùng thẳng hàm trong index.html. */
const _n = (c,o) => c + (o && /opacity/.test(o) ? ' n' : '');
const _e = (x,y,rx,ry,c,o) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" class="${_n(c,o)}"${o||''}/>`;
const _c = (x,y,r,c,o) => `<circle cx="${x}" cy="${y}" r="${r}" class="${_n(c,o)}"${o||''}/>`;
const _p = (d,c,o) => `<path d="${d}" class="${_n(c,o)}"${o||''}/>`;
const _l2 = (d,c,w) => `<path d="${d}" class="ol" style="stroke-width:${w+2.8}"/><path d="${d}" class="s${c}" style="stroke-width:${w}"/>`;
const _eyes = (x,y,g,r) => [-1,1].map(s => _c(x+s*g,y,r,'k n') + _c(x+s*g+r*.3,y-r*.35,r*.38,'w n')).join('');
const _geyes = (x,y,g,r) => [-1,1].map(s => `<ellipse cx="${x+s*g}" cy="${y}" rx="${r*.75}" ry="${r}" class="k n"/><ellipse cx="${x+s*g}" cy="${y}" rx="${r*.42}" ry="${r*.68}" class="ey n"/>`).join('');
const _smile = (x,y,w) => _p(`M${x-w},${y} Q${x},${y+w*.9} ${x+w},${y}`,'ln');
const _spark = (x,y,r,c) => _p(`M${x},${y-r} Q${x},${y} ${x+r},${y} Q${x},${y} ${x},${y+r} Q${x},${y} ${x-r},${y} Q${x},${y} ${x},${y-r}Z`,(c||'g') + ' n');
const _crown = (x,y,s) => `<g transform="translate(${x},${y}) scale(${s})">${_p('M-10,0 L-12,-10 L-5,-5 L0,-13 L5,-5 L12,-10 L10,0Z','g')}${_c(0,-13,1.8,'w n')}${_c(-12,-10,1.4,'w n')}${_c(12,-10,1.4,'w n')}</g>`;
const _leaf = (x,y,rot,s,c) => `<path transform="translate(${x},${y}) rotate(${rot}) scale(${s})" d="M0,0 Q6,-11 20,-8 Q15,6 0,0Z" class="${c}"/>`;
const _flame = (x,y,s,c,o) => `<path transform="translate(${x},${y}) scale(${s})" d="M0,0 C-9,-2 -9,-13 -3,-19 C-3,-13 2,-13 1,-24 C9,-17 10,-5 0,0Z" class="${_n(c,o)}"${o||''}/>`;
const _cloud = (x,y,s,o) => `<path transform="translate(${x},${y}) scale(${s})" d="M-14,4 Q-18,-2 -11,-4 Q-10,-11 -2,-8 Q4,-14 10,-7 Q18,-7 16,1 Q18,5 12,5Z" class="w n" opacity="${o}"/>`;
function _stars(n, seed){ let o = ''; for (let j = 0; j < n; j++){ const x = 10 + ((j*37 + seed*13) % 80), y = 10 + ((j*53 + seed*7) % 80); o += _c(x,y,(j % 3 ? .8 : 1.3),'w n',` opacity="${j % 2 ? .6 : .95}"`); } return o; }
const _G = (x,y,s,r,t) => `<g transform="translate(${x},${y}) rotate(${r||0}) scale(${s})">${t}</g>`;
function _spiky(cx,cy,R,r,n,rot){ let d = ''; for (let i = 0; i < n*2; i++){ const an = i*Math.PI/n + rot, rr = i % 2 ? r : R; d += (i ? 'L' : 'M') + (cx+Math.cos(an)*rr).toFixed(1) + ',' + (cy+Math.sin(an)*rr).toFixed(1); } return d + 'Z'; }
const _wsk = (o,pts) => _p(pts,o.wk ? 'wk' : 'wl');
function _chead(o){
  o = o || {}; let s = '';
  [-1,1].forEach(d => { s += `<g transform="scale(${d},1)">` + (o.ear === 'rd'
    ? _p('M-17,-5 Q-23,-17 -14,-19 Q-8,-18 -5,-12Z','a') + _p('M-15,-8 Q-17,-14 -13,-15.5 Q-10,-15 -9,-12Z','c')
    : _p('M-18,-3 Q-19,-19 -14,-25 Q-6,-21 -3,-13Z','a') + _p('M-15,-8 Q-15,-17 -13,-20 Q-9,-17 -7,-13Z',o.inner || 'mn')) + '</g>'; });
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
  [-1,1].forEach(d => {
    const x = d*7;
    if (o.eye === 'round') s += _e(x,ey,4.2,4.8,'k') + _e(x,ey+.3,3.1,3.8,'ey n') + _e(x,ey+.3,1.3,2.7,'k n') + _c(x+1.3,ey-1.6,1.15,'w n');
    else if (o.eye === 'happy') s += _p(`M${d*3.4},${ey+1} Q${d*7.4},${ey-4.6} ${d*11.4},${ey+1}`,'ln',' style="stroke-width:2.1"');
    else {
      const g = o.eye === 'glow';
      if (g) s += _c(x,ey,6.6,'ey n',' opacity=".28"');
      s += _p(`M${d*3},${ey+.2} Q${d*7},${ey-5.2} ${d*12},${ey-1.8} Q${d*8},${ey+3} ${d*3},${ey+.2}Z`,'k') + _p(`M${d*4.2},${ey} Q${d*7},${ey-3.4} ${d*10},${ey-1.5} Q${d*7.4},${ey+1.8} ${d*4.2},${ey}Z`,'ey n') + _e(x+d*.4,ey-.8,.95,2.1,'k n');
    }
  });
  if (o.brow) s += _p('M-13,-5.5 L-4.5,-3 M13,-5.5 L4.5,-3','ln',' style="stroke-width:2"');
  if (o.hb) s += _p('M-18.4,-7 Q0,-12.5 18.4,-7 L18.4,-2.4 Q0,-8 -18.4,-2.4Z','cp') + _p('M-6.5,-10 L6.5,-10 L6.5,-3.4 L-6.5,-3.4Z','hm') + _p('M-3,-6.7 L3,-6.7 M0,-9 L0,-4.5','ln');
  s += _wsk(o,'M-10,6 L-24,3.5 M-10,8 L-24,9 M10,6 L24,3.5 M10,8 L24,9');
  return s;
}
function _cpaw(x,c){ return _p(`M${x-4.6},72 L${x-4.6},86 Q${x-4.6},90 ${x},90 Q${x+4.6},90 ${x+4.6},86 L${x+4.6},72Z`,c) + _p(`M${x-1.6},87.6 L${x-1.6},90 M${x+1.6},87.6 L${x+1.6},90`,'ln'); }
function _cbody(o){
  o = o || {}; const bs = o.bs || 1; let s = '';
  s += o.tail || '';
  s += _e(35,78,10,11,'a') + _e(65,78,10,11,'a') + _e(50,70,16.5,19,'a') + _e(50,74,8.6,13,o.belly || 'c');
  s += _cpaw(43,o.leg || 'a') + _cpaw(57,o.leg || 'a');
  if (o.more) s += o.more;
  return `<g transform="translate(50,88) scale(${bs}) translate(-50,-88)">${s}</g>`;
}
const _bfire = (x,y,s,o) => _flame(x,y,s,'mn',o) + _flame(x,y,s*.62,'a') + _flame(x,y,s*.3,'g');
const _bolt = (x,y,s) => `<path transform="translate(${x},${y}) scale(${s})" d="M0,0 L-6,12 L0,12 L-5,26 L9,8 L2,8 L6,0Z" class="g"/>`;
/* bộ dựng rồng (trích index.html) */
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
  return h;
}
const _dh = (h,x,y,rot,sc) => `<g transform="translate(${x},${y}) rotate(${rot}) scale(${sc})">${h}</g>`;
const _wave = (y,o) => `<g clip-path="url(#evc)"><path d="M0,${y} Q8,${y-6} 16,${y} T32,${y} T48,${y} T64,${y} T80,${y} T96,${y} T112,${y} L112,110 L0,110Z" class="w n" opacity="${o}"/></g>`;

function _dFeatherWing(x,y,rot,sc,cls1,cls2){
  let f = '';
  [[0,34],[-12,40],[-24,40],[-36,34],[-48,26]].forEach(a => { f += `<g transform="rotate(${a[0]})">${_p(`M0,0 Q5,-${a[1]*.5} 0,-${a[1]} Q-5,-${a[1]*.5} 0,0Z`, cls1)}${_p(`M0,-4 L0,-${a[1]-5}`,'ln',' opacity=".35"')}</g>`; });
  return `<g transform="translate(${x},${y}) rotate(${rot}) scale(${sc})">${f}${_p('M-5,4 Q0,-8 12,-6 Q8,2 -5,4Z', cls2)}</g>`;
}


/* Trích nguyên văn từ app 90 Days Rich Habits v19.11.140 (index.html dòng 5666–6316). Tà tu / Nhập ma / Tẩu hỏa. Phụ thuộc hàm của app chủ: xem client/PHU-THUOC.md */
/* ===== TÀ TU · HỒ LY TINH (mẫu 5 hình, 18/11/2026) =====
   Dùng các hàm vẽ trích từ index.html (evo-lib.js): _e _c _p _l2 _flame _spark _G _chead _cbody.
   Khi vào mã: dán artFox vào cạnh ART, thêm khóa 'fox' cho LINES_TA, CSS .ev.l-fox.kN như fox-art.css. */

/* đuôi cáo xù, gốc (0,0) chĩa lên; c1 = màu lông, c2 = màu chóp */
const _ftail = (x,y,ang,s,c1,c2) => `<g class="pt-ft"><g transform="translate(${x},${y}) rotate(${ang}) scale(${s})">`
  + _p('M-3.5,0 C-12,-8 -14,-24 -8,-36 C-5,-42 -1,-46 2,-47 C5,-42 10,-34 10,-24 C10,-12 6,-4 3.5,0Z', c1 || 'a')
  + _p('M-7.6,-35 C-5,-42 -1,-46 2,-47 C5,-42 8.4,-37 9.4,-31 C3,-28 -3,-30 -7.6,-35Z', c2 || 'c')
  + _p('M-2,-12 Q1,-20 0,-28 M4,-10 Q6,-18 5,-24', 'wk') + '</g></g>';
/* quạt n đuôi sau lưng, từ góc a0 tới a1 */
const _ffan = (angs,s,c1,c2) => angs.map(a => _ftail(50 + a * .06, 84, a, s, c1, c2)).join('');
/* trăng: tròn (full) hoặc khuyết */
const _moon = (x,y,r,full) => full
  ? _c(x,y,r + 3,'g n',' opacity=".18"') + _c(x,y,r,'g') + _c(x - r*.3,y - r*.2,r*.18,'c n',' opacity=".35"') + _c(x + r*.3,y + r*.3,r*.12,'c n',' opacity=".3"')
  : `<path d="M${x},${y-r} A${r},${r} 0 1 0 ${x},${y+r} A${r*1.25},${r*1.25} 0 0 1 ${x},${y-r}Z" class="g"/>`;
/* má trắng của cáo (vẽ trong mặt _chead qua o.patch) */
const _fcheek = _p('M-18,1 Q-12,13 0,13.5 Q-5,8 -6,3 Q-12,4 -18,1Z','c n') + _p('M18,1 Q12,13 0,13.5 Q5,8 6,3 Q12,4 18,1Z','c n');
/* hồ hỏa */
const _fire = (x,y,s) => _flame(x,y,s,'mn') + _flame(x,y-1,s*.55,'w n',' opacity=".8"');

function artFox(k){
  const sh = _e(50,89,26,4.6,'sh');
  /* Tà cấp 1 · Tiểu hồ ly: cáo con một đuôi, mắt tròn nhưng đã tinh quái */
  if (k === 1){
    return _moon(84,18,9,0) + _spark(16,22,3,'g') + _spark(88,44,2.2,'g') + sh
      + _ftail(60,88,62,.8)
      + _cbody({bs:.74,belly:'c'})
      + _G(50,58,1.22,0,_chead({eye:'round',ruff:1,inner:'c',patch:_fcheek,wk:1}));
  }
  /* Tà cấp 2 · Tam vĩ hồ: ba đuôi dưới trăng tròn */
  if (k === 2){
    return _moon(22,20,10,1) + _spark(84,16,3,'g') + _spark(90,40,2.4,'g') + sh
      + _ffan([-62,62],.96) + _ftail(50,66,0,1.3)
      + _cbody({belly:'c'})
      + _G(50,47,1,0,_chead({eye:'slit',ruff:1,inner:'c',patch:_fcheek,wk:1}));
  }
  /* Tà cấp 3 · Ngũ vĩ hồ: năm đuôi, ấn đỏ, hồ hỏa tím */
  if (k === 3){
    return _moon(84,16,9,1) + sh
      + _ffan([-80,-48,48,80],.98) + _ftail(50,66,0,1.3)
      + _cbody({belly:'c'})
      + _G(50,47,1,0,_chead({eye:'glow',ruff:1,inner:'c',patch:_fcheek,ey:-1,wk:1}))
      + _p('M48,36.5 L50,33 L52,36.5 L50,40Z','mn')
      + _fire(12,50,.55) + _fire(89,46,.5);
  }
  /* Tà cấp 4 · Thất vĩ yêu hồ: bảy đuôi, hồ hỏa quấn thân */
  if (k === 4){
    return _moon(84,12,7,1) + sh
      + _ffan([-86,-62,-38,38,62,86],1,'a','g') + _ftail(50,66,0,1.3,'a','g')
      + _cbody({belly:'c',more:_p('M38,62 Q50,70 62,62','sc2',' style="stroke-width:2.4"')})
      + _G(50,47,1.03,0,_chead({eye:'glow',ruff:1,inner:'mn',patch:_fcheek + _p('M-13,-4 L-6,-2 M13,-4 L6,-2','sc2',' style="stroke-width:1.8"'),ey:-1,wk:1}))
      + _p('M48,35 L50,30.5 L52,35 L50,39.5Z','mn')
      + _fire(10,40,.7) + _fire(91,40,.6) + _fire(22,82,.5) + _fire(80,84,.5) + _fire(50,99,.45);
  }
  /* Tà cấp 5 · Cửu vĩ hóa người: tóc trắng, tai cáo, áo cổ phong, chín đuôi */
  if (k === 5){
    let s = _moon(50,10,8,1) + sh + _ffan([-76,-57,-38,-19,0,19,38,57,76],1.02,'a','g');
    s += _p('M31,42 Q26,70 33,84 L67,84 Q74,70 69,42Z','c');
    s += _e(30,76,8,10,'b') + _e(70,76,8,10,'b');
    s += _p('M33,92 Q33,70 41,61 L59,61 Q67,70 67,92Z','b');
    s += _p('M42,61 L50,75 L52.5,72.5 L46.5,61Z','w') + _p('M58,61 L50,75 L47.5,72.5 L53.5,61Z','w');
    s += _p('M35.5,77 L64.5,77 L64.6,82.4 L35.4,82.4Z','g') + _p('M48,79.7 L52,79.7','ln');
    s += _e(41.5,82,3,2.6,'sk') + _e(58.5,82,3,2.6,'sk');
    s += _p('M47.5,55 L52.5,55 L52.5,61.5 L47.5,61.5Z','sk');
    [-1,1].forEach(d => { s += `<g transform="translate(50,0) scale(${d},1) translate(-50,0)">`
      + _p('M38.5,34 L33,15.5 L46,28Z','c') + _p('M38.5,31 L35.6,20 L43,28Z','mn') + '</g>'; });
    s += _e(50,44,13,12.4,'sk');
    s += _p('M37,45 Q35.5,29.5 50,28.6 Q64.5,29.5 63,45 Q59,37.5 55,40.2 Q52,34.5 48.4,39.4 Q43.4,35.8 37,45Z','c');
    s += _p('M37.2,44 Q34.6,56 38,66 L41.4,65 Q39,55 40.4,44Z','c') + _p('M62.8,44 Q65.4,56 62,66 L58.6,65 Q61,55 59.6,44Z','c');
    [-1,1].forEach(d => { const x = 50 + d*5.6, y = 46.4;
      s += _p(`M${x-d*2.8},${y+.4} Q${x},${y-3.6} ${x+d*3.2},${y-1.2} Q${x+d*.6},${y+2.6} ${x-d*2.8},${y+.4}Z`,'k')
        + _p(`M${x-d*1.9},${y+.1} Q${x},${y-2.3} ${x+d*2.2},${y-.9} Q${x+d*.4},${y+1.5} ${x-d*1.9},${y+.1}Z`,'ey n')
        + _e(x+d*.3,y-.5,.55,1.4,'k n'); });
    s += _e(43,50.6,2.2,1.1,'fl n',' opacity=".75"') + _e(57,50.6,2.2,1.1,'fl n',' opacity=".75"');
    s += _p('M47.8,51.6 Q50,53.4 52.2,51.2','ln',' style="stroke-width:1.2"');
    s += _p('M48.6,36.2 L50,33.2 L51.4,36.2 L50,39.2Z','mn');
    s += _fire(10,46,.62) + _fire(91,44,.6) + _fire(16,88,.5) + _fire(85,90,.5);
    return s;
  }
  return '';
}

const FOX_ST = ['', 'Tiểu hồ ly', 'Linh hồ', 'Yêu hồ', 'Thiên hồ', 'Cửu vĩ yêu cơ'];


/* ===== TÀ TU · 5 NHÁNH CÒN LẠI (18/11/2026) =====
   Cần evo-lib.js (hàm vẽ của app) và fox-art.js (artFox, _moon, _fire…).
   Nhánh: dragon_d (Hắc long), satan, matu (Ma tôn), blackhole (Hố đen), jiang (Cương thi) */

const _mirX = t => t + `<g transform="translate(100,0) scale(-1,1)">${t}</g>`;

/* ---------- mặt chibi dùng chung (gốc ở tâm mặt) ---------- */
function _tface(o){
  o = o || {}; let s = '';
  const ey = o.ey == null ? 2 : o.ey;
  [-1,1].forEach(d => { const x = d*5.6;
    s += '<g class="pt-eye">';
    if (o.eye === 'round') s += _e(x,ey,2.4,2.9,'k') + _c(x+.8,ey-1,.9,'w n');
    else if (o.eye === 'shut') s += _p(`M${x-2.6},${ey} Q${x},${ey+2} ${x+2.6},${ey}`,'ln',' style="stroke-width:1.4"');
    else if (o.eye === 'swirl') s += _c(x,ey,2.6,'w') + _p(`M${x},${ey} m-1.6,0 a1.6,1.6 0 1 1 1.6,1.6 a.9,.9 0 1 1 -.9,-.9`,'ln',' style="stroke-width:.8"');
    else if (o.eye === 'hole') s += _e(x,ey,2.6,3,'k') + _c(x,ey+.2,1.1,'ey n');
    else {
      s += _p(`M${x-d*2.8},${ey+.4} Q${x},${ey-3.6} ${x+d*3.2},${ey-1.2} Q${x+d*.6},${ey+2.6} ${x-d*2.8},${ey+.4}Z`,'k')
        + _p(`M${x-d*1.9},${ey+.1} Q${x},${ey-2.3} ${x+d*2.2},${ey-.9} Q${x+d*.4},${ey+1.5} ${x-d*1.9},${ey+.1}Z`,'ey n')
        + _e(x+d*.3,ey-.5,.55,1.4,'k n');
      if (o.glow) s += _c(x,ey-.4,4.2,'ey n',' opacity=".25"');
    }
    s += '</g>';
    if (o.brow) s += _p(`M${d*2.4},${ey-3.4} L${d*8.2},${ey-5.2}`,'ln',' style="stroke-width:1.5"');
  });
  if (o.glasses) s += _c(-5.6,ey,3.6,'ln n',' style="fill:none;stroke:#0e1814;stroke-width:1.1"') + _c(5.6,ey,3.6,'ln n',' style="fill:none;stroke:#0e1814;stroke-width:1.1"') + _p(`M-2,${ey} L2,${ey}`,'ln',' style="stroke-width:1.1"');
  const m = o.mouth || 'smile';
  if (m === 'smile') s += _p('M-2.4,7.4 Q0,9.6 2.4,7.4','ln',' style="stroke-width:1.2"');
  else if (m === 'smirk') s += _p('M-2.6,8 Q.6,9 3,6.6','ln',' style="stroke-width:1.2"');
  else if (m === 'grin') s += _p('M-4,6.6 Q0,11 4,6.6Z','k') + _p('M-2.6,7.2 L-1.8,8.6 L-1,7.4 M1,7.4 L1.8,8.6 L2.6,7.2','w n');
  else if (m === 'o') s += _e(0,8,1.6,2,'k');
  else if (m === 'worry') s += _p('M-2.4,8.6 Q0,6.8 2.4,8.6','ln',' style="stroke-width:1.2"');
  else if (m === 'flat') s += _p('M-2.2,8 L2.2,8','ln',' style="stroke-width:1.2"');
  if (o.blush) s += _e(-8,5.6,2,1,'fl n',' opacity=".7"') + _e(8,5.6,2,1,'fl n',' opacity=".7"');
  return s;
}
/* người chibi đứng (thân áo + tay áo + đầu). o.skin, o.robe, o.hair(path ở toạ độ 0–100), o.face(options), o.inner(cổ áo) */
function _hum(o){
  o = o || {}; let s = '';
  const sk = o.skin || 'sk', rb = o.robe || 'b';
  if (o.back) s += o.back;
  s += _e(30,76,8,10,rb) + _e(70,76,8,10,rb);
  s += _p('M33,92 Q33,70 41,61 L59,61 Q67,70 67,92Z',rb);
  if (o.inner) s += _p('M43,61 L50,72 L57,61Z',o.inner);
  if (o.belt) s += _p('M35.6,77 L64.4,77 L64.5,81 L35.5,81Z',o.belt);
  if (o.hands !== false) s += _c(31,85,3.2,sk) + _c(69,85,3.2,sk);
  s += _p('M47.5,55 L52.5,55 L52.5,61.5 L47.5,61.5Z',sk);
  if (o.hairBack) s += o.hairBack;
  let hd = _e(50,44,13,12.4,sk);
  if (o.hair) hd += o.hair;
  hd += _G(50,44,1,0,_tface(o.face));
  if (o.top) hd += o.top;
  return s + `<g class="pt-th">${hd}</g>`;
}
const _shd = t => `<g class="ta-shd">${t}</g>`;

/* =================== 1. HẮC LONG (vẽ lại 18/11: dùng bộ dựng rồng của Thần long) =================== */
const _gate = (y,o) => `<g opacity="${o}">${_p(`M26,${y} L74,${y} L72,${y+4} L28,${y+4}Z`,'mn')}${_p(`M22,${y-4} Q50,${y-9} 78,${y-4} L76,${y} Q50,${y-4} 24,${y}Z`,'k')}${_p(`M33,${y+4} L33,${y+30} L37,${y+30} L37,${y+4}Z M63,${y+4} L63,${y+30} L67,${y+30} L67,${y+4}Z`,'mn')}</g>`;
const _bub = (x,y,r) => _c(x,y,r,'sc n',' style="fill:none;stroke:var(--c);stroke-width:.8;opacity:.6"');
const _rain = (seed) => { let s = ''; for (let j = 0; j < 7; j++){ const x = 10 + (j*29 + seed*11) % 80, y = 8 + (j*17 + seed*5) % 30; s += _p(`M${x},${y} l-3,8`,'sc',' style="stroke-width:1;opacity:.35"'); } return s; };
const _dcloud = (x,y,s) => `<g transform="translate(${x},${y}) scale(${s})">${_p('M-14,4 Q-18,-2 -11,-4 Q-10,-11 -2,-8 Q4,-14 10,-7 Q18,-7 16,1 Q18,5 12,5Z','b')}</g>`;
function artDragonD(k){
  const o = _e(50,92,26,4,'sh n');
  if (k === 1){
    let s = _gate(16,.9) + `<g clip-path="url(#tac)">${_p('M0,104 L0,70 Q16,62 22,74 L26,104Z','b')}${_p('M100,104 L100,64 Q84,58 78,70 L74,104Z','b')}</g>`;
    s += _p('M40,22 Q44,34 42,46 M58,22 Q55,34 57,44','sc',' style="stroke-width:1.6;stroke-dasharray:2 3;opacity:.7"');
    s += _G(50,58,1.05,118, _p('M-14,0 L-28,-11 Q-23,0 -28,11Z','a') + _e(0,0,17,9.4,'a') + _e(-2,-2,6,3.6,'c n') + _e(6,3,4,2.4,'c n')
      + _p('M-2,-8 Q2,-15 8,-8Z','a') + _p('M0,8 Q3,13 8,8Z','a') + _c(10,-2.4,2.4,'k') + _c(10.6,-3,.9,'w n') + _p('M15,2 Q20,6 18,10','sg2') + _p('M3,-6 Q5,0 3,6 M-4,-7 Q-2,0 -4,7','wk'));
    s += _c(36,40,1.4,'w n',' opacity=".8"') + _c(64,36,1.1,'w n',' opacity=".8"') + _c(58,46,.9,'w n',' opacity=".7"');
    s += _p('M30,98 Q50,88 70,98','sm',' style="stroke-width:1.4;opacity:.5"');
    return s;
  }
  if (k === 2){
    const T = _dt([[24,46],[36,56],[50,48],[64,58],[78,52],[90,62]], 12, 2.4);
    let g = _dspines(T,.06,.9,2,3,'b') + _dbody(T,'a') + _dlegs(T,[.22,.46],.65,0,3);
    g += _dh(_dhead({hn:1,mane:1,mc:'b',beard:0,ear:1}),22,45,-6,.6);
    g += _bub(30,30,1.6) + _bub(36,24,1.1) + _bub(72,30,1.4) + _bub(80,38,.9) + _c(14,78,1,'ey n',' opacity=".7"') + _c(86,80,1.2,'ey n',' opacity=".6"') + _c(60,86,.9,'ey n',' opacity=".6"');
    return `<g clip-path="url(#tac)">${_c(50,52,44,'b n',' opacity=".55"')}</g>` + o + g;
  }
  if (k === 3){
    const P = []; for (let a = 0; a < 11; a++){ const t = -2.4 + a*.56; P.push([50 + 26*Math.cos(t) * (1 - a*.025), 58 + 24*Math.sin(t) * (1 - a*.025)]); }
    const T = _dt(P, 14, 3);
    let g = _dspines(T,.08,.95,3,3,'g') + _dbody(T,'a') + _dlegs(T,[.16,.36,.6],.85,0,3);
    g += _c(50,58,9,'g n',' opacity=".18"');
    g += _dh(_dhead({hn:2,mane:1,mc:'b',wh:1,ear:1}) + `<g transform="translate(-40,0) rotate(-35) scale(1.25)">${_c(0,0,7,'g n',' opacity=".35"')}${_bolt(-2,-12,1)}</g>`,P[0][0]-2,P[0][1]-1,-24,.6);
    return _dcloud(18,16,.9) + _dcloud(82,14,.8) + o + g;
  }
  if (k === 4){
    const T = _dt([[36,36],[50,29],[68,29],[80,40],[76,54],[58,60],[38,58],[24,66],[26,80],[44,87],[66,85],[84,76],[92,62]], 15, 3);
    let g = _dspines(T,.07,.87,2,3.4,'mn') + _dbody(T,'a') + _dlegs(T,[.2,.36,.62,.78],1,0,5);
    g += _dh(_dhead({hn:3,mane:3,mc:'mn',mc2:'b',wh:1,beard:1,ear:1}),34,35,-10,.78) + _dtail(T,1.05,'mn');
    return _dcloud(16,12,1) + _dcloud(84,10,.9) + _bolt(10,16,.7) + _bolt(88,14,.6) + o + `<g transform="translate(50,58) scale(.84) translate(-50,-56)">${g}</g>` + _bolt(74,64,.45);
  }
  if (k === 5){
    let s = _p(_spiky(50,52,30,22,18,0),'g n',' opacity=".45"') + _c(50,52,22,'g n',' opacity=".35"') + _c(50,52,19,'g') + _c(53,51,17.4,'k') + _p('M36,44 Q34,52 37,60','sc',' style="stroke:#fff;stroke-width:1.2;opacity:.8"');
    const P = []; for (let a = 0; a < 12; a++){ const t = -2.2 + a*.6; P.push([50 + 34*Math.cos(t) * (1 - a*.02), 54 + 32*Math.sin(t) * (1 - a*.02)]); }
    const T = _dt(P, 15, 3);
    s += o + _dspines(T,.06,.95,2,3.6,'mn') + _dbody(T,'a') + _dlegs(T,[.18,.4,.64,.82],1,0,5) + _dtail(T,1,'mn');
    s += _dh(_dhead({hn:3,mane:2,mc:'mn',mc2:'g',wh:1,beard:1,ear:1}),P[0][0]+10,P[0][1]+8,-34,.62);
    s += _flame(14,98,.6,'mn') + _flame(86,98,.6,'mn');
    return s;
  }
  return '';
}

/* =================== 2. SATAN =================== */
const _fwing = c => `<g class="pt-sw"><g transform="translate(56,64)">${_p('M0,0 Q14,-24 36,-28 Q31,-19 38,-15 Q29,-10 34,-4 Q25,-2 29,5 Q16,5 0,6Z',c)}${_p('M8,-8 Q20,-16 32,-20 M8,-2 Q20,-6 30,-8','wk')}</g></g>`;
const _tbwing = c => `<g class="pt-sw"><g transform="translate(56,62)">${_p('M0,0 L10,-24 L38,-30 Q32,-20 36,-11 Q28,-13 27,-3 Q20,-7 17,4 Q10,0 0,6Z',c)}${_p('M10,-24 L36,-11 M10,-24 L27,-3 M10,-24 L17,4','ln',' style="stroke-width:1"')}</g></g>`;
const _halo = (y,broken) => broken
  ? _p(`M40,${y} A10,3 0 0 1 48,${y-2.9}`,'sg2',' style="stroke-width:2.2"') + _p(`M53,${y-2.8} A10,3 0 0 1 60,${y}`,'sg2',' style="stroke-width:2.2"') + _p(`M58,${y+2} A10,3 0 0 1 44,${y+2.8}`,'sg2',' style="stroke-width:2.2;opacity:.6"')
  : _e(50,y,10,3,'sg2 n',' style="fill:none;stroke-width:2.2"');
const _horns = s => _mirX(_p(`M55,35 Q${58+s*4},${30-s*8} ${62+s*6},${28-s*9} Q${60+s*3},${32-s*4} ${60},${37}Z`,'k'));
const _trident = (x) => _p(`M${x},92 L${x},36`,'swd',' style="stroke-width:2.6"') + _p(`M${x-7},42 Q${x-7},34 ${x-6},28 L${x-4},34 L${x-1.6},34 L${x},22 L${x+1.6},34 L${x+4},34 L${x+6},28 Q${x+7},34 ${x+7},42Z`,'g') + _flame(x,24,.5,'mn');
const SAT_HAIR = _p('M37,44 Q36,31 50,30 Q64,31 63,44 Q58,36 50,38 Q42,36 37,44Z','hr');
function artSatan(k){
  const sh = _e(50,89,26,4.6,'sh');
  if (k === 1) return sh + _hum({robe:'w',inner:'g',belt:'g',back:_mirX(_fwing('c')),hair:_p('M37,44 Q36,30 50,29 Q64,30 63,44 Q59,37 55,39 Q52,34 48,38 Q43,35 37,44Z','g'),face:{eye:'round',mouth:'smile',blush:1},top:_halo(26)})
    + _spark(18,22,3,'g') + _spark(84,26,2.6,'g');
  if (k === 2) return sh + _hum({robe:'w',inner:'b',belt:'b',back:`<g>${_fwing('c')}</g><g transform="translate(100,0) scale(-1,1)">${_fwing('k')}</g>`,hair:_p('M37,44 Q36,30 50,29 Q64,30 63,44 Q59,37 55,39 Q52,34 48,38 Q43,35 37,44Z','b'),face:{mouth:'flat'},top:_halo(26,1)})
    + _c(24,40,1.4,'k n',' opacity=".6"') + _c(20,48,1,'k n',' opacity=".5"');
  if (k === 3) return sh + _hum({robe:'b',inner:'k',belt:'mn',back:_mirX(_fwing('hm2')),hair:SAT_HAIR,face:{glow:1,brow:1,mouth:'smirk'},top:_horns(0)});
  if (k === 4) return sh + _hum({robe:'b',inner:'k',belt:'g',back:_mirX(_tbwing('a')),hair:SAT_HAIR,face:{glow:1,brow:1,mouth:'grin'},top:_horns(1)})
    + _trident(78) + _flame(20,94,.5,'mn') + _flame(84,96,.45,'mn');
  if (k === 5){
    const throne = _p('M24,92 L24,26 Q50,10 76,26 L76,92Z','k') + _p('M30,92 L30,32 Q50,20 70,32 L70,92Z','mn') + _p('M24,26 L18,14 L30,22 M76,26 L82,14 L70,22','sg2') + _p('M20,74 L80,74 L80,80 L20,80Z','b');
    let f = ''; [[14,96,1.1],[30,98,.8],[70,98,.8],[86,96,1.1],[50,100,.7]].forEach(a => { f += _bfire(a[0],a[1],a[2]); });
    return throne + _hum({robe:'b',inner:'k',belt:'g',back:_mirX(_tbwing('a')),hair:SAT_HAIR,face:{glow:1,brow:1,mouth:'smirk'},top:_horns(1.6) + _crown(50,31,.5)}) + _trident(80) + f;
  }
  return '';
}

/* =================== 3. MA TÔN =================== */
const TAO_HAIR = _p('M37,44 Q36,31 50,30 Q64,31 63,44 Q58,37 50,38 Q42,37 37,44Z','hr') + _c(50,29,4.6,'hr') + _p('M43,28 L57,30','swd',' style="stroke-width:1.4"');
const TAO_HAIR_W = _p('M37,44 Q36,30 50,29 Q64,30 63,44 Q59,37 50,38 Q41,37 37,44Z','w') + _p('M37,44 Q33,58 36,70 L40,68 Q38,56 40,46Z M63,44 Q67,58 64,70 L60,68 Q62,56 60,46Z','w');
const _book = (x,y,c) => _p(`M${x-9},${y} L${x},${y+2} L${x+9},${y} L${x+9},${y+9} L${x},${y+11} L${x-9},${y+9}Z`,c) + _p(`M${x},${y+2} L${x},${y+11}`,'ln',' style="stroke-width:1"');
const _qi = (x,y,s,c) => `<g class="pt-qi"><g transform="translate(${x},${y}) scale(${s})">${_p('M0,0 Q8,-6 4,-14 Q-2,-20 -8,-12 Q-10,-6 -4,-6','s' + (c || 'm'),' style="stroke-width:2.4;fill:none"')}</g></g>`;
const _sdEyes = (x,y) => _e(x-4,y,1.8,1.1,'red n') + _e(x+4,y,1.8,1.1,'red n') + _p(`M${x-4},${y+5} Q${x},${y+8} ${x+4},${y+5}`,'red-l');
function artMatu(k){
  const sh = _e(50,89,26,4.6,'sh');
  const man = (face, robe, extra) => _hum({robe:robe || 'a',inner:'c',belt:'b',hair:TAO_HAIR,face:face}) + (extra || '');
  if (k === 1) return sh + man({eye:'round',mouth:'worry'}, 'a', _book(50,74,'mn') + _c(50,79,7,'mn n',' opacity=".3"') + _p('M63,36 Q65,40 63,42 Q61,40 63,36Z','sw'))
    + _qi(66,70,.5);
  if (k === 2) return `<g transform="translate(34,10) scale(.8)">${_shd(man({}, 'a'))}${_sdEyes(50,46)}</g>` + sh + man({eye:'round',mouth:'o'}, 'a', _book(50,74,'mn'));
  if (k === 3) return `<g transform="translate(50,90) scale(1.25) translate(-50,-90)">${_shd(man({}, 'a'))}${_sdEyes(50,46)}</g>` + sh + `<g transform="translate(50,92) scale(.82) translate(-50,-92)">${man({mouth:'worry',brow:1}, 'a')}</g>`
    + _qi(20,40,.7) + _qi(82,46,.6);
  if (k === 4) return `<g transform="translate(50,92) scale(1.4) translate(-50,-92)">${_shd(man({}, 'a'))}</g>` + _e(50,30,9,4,'k n') + _sdEyes(50,22)
    + sh + `<g transform="translate(50,92) scale(.76) translate(-50,-92)">${_hum({robe:'a',inner:'c',belt:'b',hair:TAO_HAIR,face:{glow:1,mouth:'flat'}})}<g opacity=".55">${_shd(_p('M33,92 Q33,70 41,61 L59,61 Q67,70 67,92Z','a'))}</g></g>`
    + _qi(16,56,.8) + _qi(86,60,.8);
  if (k === 5){
    let s = _c(50,52,40,'m n',' opacity=".12"') + _qi(18,38,1) + _qi(84,40,1) + _qi(14,74,.8) + _qi(88,78,.8) + _qi(50,18,.7);
    s += sh + _hum({robe:'k',inner:'mn',belt:'m',hair:TAO_HAIR_W,face:{glow:1,brow:1,mouth:'smirk'},top:_p('M48.4,36 L50,32.6 L51.6,36 L50,39.4Z','mn')});
    s += `<g opacity=".5">${_qi(30,84,.6)}${_qi(70,84,.6)}</g>`;
    return s;
  }
  return '';
}

/* =================== 4. HỐ ĐEN =================== */
const _sface = (x,y,s,o) => _G(x,y,s,0,_tface(o));
function artBlackhole(k){
  const sp = `<g clip-path="url(#tac)">${_stars(18,k*3)}</g>`;
  if (k === 1) return sp + `<g class="rays">${Array.from({length:8}, (_,j) => `<path transform="rotate(${j*45} 50 52)" d="M47,24 L50,10 L53,24Z" class="g"/>`).join('')}</g>`
    + _c(50,52,24,'g n',' opacity=".25"') + _c(50,52,20,'a') + _c(44,46,6,'c n',' opacity=".5"') + _sface(50,52,1.2,{eye:'round',mouth:'smile',blush:1});
  if (k === 2) return sp + _c(50,54,36,'a n',' opacity=".25"') + _c(50,54,31,'a') + _c(40,44,9,'c n',' opacity=".35"') + _c(64,66,6,'b n',' opacity=".4"')
    + _sface(50,54,1.6,{eye:'shut',mouth:'o'}) + _c(88,24,4,'hm') + _c(12,80,3,'hm2');
  if (k === 3){ let s = sp + _p(_spiky(50,52,46,26,14,0),'mn') + _p(_spiky(50,52,36,22,12,.2),'a') + _p(_spiky(50,52,24,15,10,.1),'g') + _c(50,52,13,'c');
    s += _c(50,52,44,'sg n',' style="fill:none;stroke-width:1.6;stroke-dasharray:3 5"');
    return s + _sface(50,52,1,{eye:'swirl',mouth:'o'}); }
  if (k === 4) return sp + _p('M50,52 L28,4 L36,2Z M50,52 L72,100 L64,102Z','g n',' opacity=".55"')
    + _e(50,52,30,12,'sc n',' style="fill:none;stroke-width:1.2;opacity:.6"') + _e(50,52,22,30,'sc n',' style="fill:none;stroke-width:1.2;opacity:.6"')
    + _c(50,52,14,'g n',' opacity=".3"') + _c(50,52,10,'c') + _sface(50,52,.7,{mouth:'flat'});
  if (k === 5){
    let s = sp + _p('M90,20 Q70,34 62,46','sc',' style="stroke-width:3;stroke-dasharray:1 3"') + _c(92,18,4,'g');
    s += _e(50,54,44,12,'mn n',' opacity=".35"') + _e(50,54,40,9,'sa2 n',' style="fill:none;stroke-width:5"') ;
    s += _c(50,52,22,'g n',' opacity=".18"') + _c(50,52,19,'c n',' style="fill:none;stroke:var(--c);stroke-width:2"') + _c(50,52,17,'k');
    s += _p('M10,54 Q50,72 90,54','sa2',' style="stroke-width:5"') + _p('M10,54 Q50,68 90,54','sg2',' style="stroke-width:1.6"');
    s += _G(50,50,1,0,[-1,1].map(d => _e(d*5.6,0,2.6,1.4,'mn n') + _c(d*5.6,0,4,'mn n',' opacity=".3"')).join('') + _p('M-3,7 Q0,9 3,7','mn-l'));
    return s;
  }
  return '';
}

/* =================== 5. CƯƠNG THI (thay Hắc pháp sư, 18/11) =================== */
/* màu: --a áo quan, --b mũ + viền, --c da xác, --g bùa vàng, --m điểm nhấn */
const _jhat = () => _p('M38,34 Q38,21 50,20 Q62,21 62,34Z','b') + _p('M38.6,30.4 L61.4,30.4','sg2') + _e(50,34.6,16,3.4,'b') + _c(50,18.4,2.6,'mn');
const _jtal = (torn) => '<g class="pt-tal">' + (torn
  ? _p('M47,32 L53,32 L53,39 L51.5,37.5 L50,40 L48.5,37.6 L47,39Z','g') + _p('M50,33.4 L50,37','red-l')
  : _p('M47,32 L53,32 L53,50 L47,50Z','g') + _p('M50,33.6 L50,48 M48.2,37 L51.8,37 M48.4,41.6 Q50,40 51.6,42.4 M48.6,45.6 L51.4,45.6','red-l')) + '</g>';
const _jfang = _p('M47.4,51.6 L48.2,54.4 L49,51.6Z M51,51.6 L51.8,54.4 L52.6,51.6Z','w');
const _jarm = (c) => _mirX(_p('M42,62 Q30,57.5 20,59.5 L20,69 Q30,67.5 40,72Z',c || 'a') + _p('M20,59.5 L16.6,60 L16.6,69.4 L20,69Z','b')
  + _p('M16.8,61 Q11,61.4 10.6,65.6 L11.6,71 L13,67.2 L13.6,72.4 L15,68 L15.8,72 L16.8,68.4Z','c'));
function _jiang(o){
  o = o || {}; let s = '';
  if (o.back) s += o.back;
  if (!o.out) s += _e(30,76,8,10,'a') + _e(70,76,8,10,'a') + _c(31,85,3.2,'c') + _c(69,85,3.2,'c');
  s += _e(43.5,92.4,5,2.6,'k') + _e(56.5,92.4,5,2.6,'k');
  s += _p('M33,91 Q33,70 41,61 L59,61 Q67,70 67,91Z','a') + _p('M33.4,86 L66.6,86 L66.8,91 L33.2,91Z','b');
  s += _p('M43,61 L50,68 L57,61Z','b') + _p('M44.6,70 L55.4,70 L55.4,79 L44.6,79Z','g') + _c(50,74.5,2.6,'mn n');
  if (o.out) s += _jarm();
  s += _p('M47.5,55 L52.5,55 L52.5,61.5 L47.5,61.5Z','c') + _e(50,44,13,12.4,'c');
  s += _e(41,49,2.2,1.1,'sh n') + _e(59,49,2.2,1.1,'sh n');
  s += _G(50,44,1,0,_tface(o.face));
  if (o.fang) s += _jfang;
  s += _jhat();
  if (o.tal !== 0) s += _jtal(o.tal === 2);
  if (o.top) s += o.top;
  return s;
};
const _coffin = _p('M33,24 L67,24 L72,40 L66,95 L34,95 L28,40Z','wd') + _p('M36,28 L64,28 L68,40 L62.6,91 L37.4,91 L32,40Z','bt n',' opacity=".55"') + _p('M44,46 L56,46 M50,40 L50,60','sg2',' style="opacity:.6"');
const _hop = _p('M36,96 Q50,90 64,96','sc',' style="stroke-width:1.4;opacity:.6"') + _p('M40,99.5 Q50,95 60,99.5','sc',' style="stroke-width:1.2;opacity:.4"');
const _yin = (x,y,s) => _qi(x,y,s,'c');
function artJiang(k){
  const sh = _e(50,93,22,4,'sh');
  if (k === 1) return _coffin + sh + _jiang({face:{eye:'shut',mouth:'flat'}}) + _c(78,22,1.4,'g n',' opacity=".7"') + _c(20,30,1,'g n',' opacity=".6"');
  if (k === 2) return sh + _hop + _p(_spiky(50,66,34,27,22,.1),'sw',' opacity=".9"') + _jiang({out:1,fang:1,tal:2,face:{eye:'hole',mouth:'flat',brow:1}})
    + _p('M24,60 l-2,-3 l3,0 l-1,-3 M76,60 l2,-3 l-3,0 l1,-3 M40,24 l-2,-4 M60,24 l2,-4','sw',' style="fill:none;stroke:#e6edf3;stroke-width:1.3;stroke-linecap:round"')
    + _yin(16,82,.6) + _yin(86,84,.6);
  if (k === 3) return _c(80,22,10,'red n',' opacity=".25"') + _c(80,22,7.4,'red n',' opacity=".85"') + sh
    + _jiang({out:1,fang:1,tal:2,face:{eye:'glow',glow:1,mouth:'grin',brow:1}}) + _e(44.4,45.8,1.9,1.3,'red n') + _e(55.6,45.8,1.9,1.3,'red n') + _c(44.4,45.8,3.6,'red n',' opacity=".3"') + _c(55.6,45.8,3.6,'red n',' opacity=".3"')
    + _p('M48.2,54.4 Q48.2,57.6 48.9,58.4 Q49.6,57.6 48.6,54.4Z M51.8,54.4 Q51.6,58.4 52.4,59.4 Q53.2,58.2 52.2,54.4Z','red')
    + _c(22,74,1.4,'red n') + _c(78,76,1.2,'red n') + _c(30,88,1,'red n',' opacity=".8"') + _c(70,90,1.1,'red n',' opacity=".8"')
    + _p('M10,48 Q16,44 20,48 M80,52 Q86,48 90,52','red-l',' style="opacity:.7"');
  if (k === 4) return _e(50,96,16,2.6,'sh n',' opacity=".15"') + _yin(14,40,.9) + _yin(88,36,.9) + _yin(20,86,.7) + _yin(82,88,.7)
    + `<g transform="translate(0,-9)">${_p('M33,88 Q24,96 18,94 Q28,90 34,80Z M67,88 Q76,96 82,94 Q72,90 66,80Z','a')}${_jiang({out:1,fang:1,tal:0,face:{eye:'glow',glow:1,mouth:'grin',brow:1},top:_mirX(_p('M38.6,30 Q33,24 33.6,15.6 Q37.4,22 41.4,25.6Z','c'))})}</g>`
    + `<g transform="translate(76,14) rotate(24)">${_p('M-3,0 L3,0 L3,10 L-3,10Z','g',' opacity=".8"')}</g>`;
  if (k === 5){
    let s = _c(50,50,40,'mn n',' opacity=".14"') + _c(82,20,11,'g n',' opacity=".35"') + _c(82,20,8,'g');
    s += _p('M10,96 L30,90 L26,98 M44,92 L50,98 L56,92 M90,96 L72,90 L76,98','ln',' style="stroke:#3a1010;stroke-width:1.4"');
    s += sh + _jiang({out:1,fang:1,tal:0,face:{eye:'glow',glow:1,mouth:'smirk',brow:1},top:_flame(50,15,.38,'mn')});
    s += _fire(12,56,.6) + _fire(88,56,.6) + _fire(18,90,.5) + _fire(82,90,.5);
    return s;
  }
  return '';
}

/* =================== khung chung =================== */
const TA_BR = {
  dragon_d:{n:'Hắc long',ic:'🐉',art:artDragonD,st:['','Cá chép tạch môn','Hắc giao','Thôn lôi giao','Hắc lôi long','Thôn nhật ma long'],tag:'Rơi xuống vực sâu, rồi nuốt cả mặt trời.'},
  satan:{n:'Satan',ic:'😈',art:artSatan,st:['','Lucifer','Fallen Angel','Mephisto','Abaddon','Satan'],tag:'Mỗi việc làm xong là một điều khoản giao kèo.'},
  matu:{n:'Ma tôn',ic:'👤',art:artMatu,st:['','Đạo sĩ cấm thư','Tâm ma','Ma ảnh','Vực ngoại thiên ma','Ma tôn'],tag:'Cái bóng của ngươi biết nói, và nó nói nhiều hơn ngươi.'},
  fox:{n:'Hồ ly tinh',ic:'🦊',art:k => artFox(k),st:FOX_ST,tag:'Tiểu hồ ly, mỗi đêm trăng thêm đuôi, đến chín đuôi thì hóa người.'},
  blackhole:{n:'Hố đen',ic:'🕳️',art:artBlackhole,st:['','Jack','Sao khổng lồ đỏ','Supernova','Pulsar','Hố đen nuốt sao'],tag:'Vòng đời thật của một ngôi sao, đến tận hư vô.'},
  jiang:{n:'Cương thi',ic:'🧟',art:artJiang,st:['','Tà thi','Mao cương','Phệ huyết thi','Phi thiên dạ xoa','Hạn bạt'],tag:'Tà thi tỉnh dậy, mọc lông, khát huyết, bay đêm, đến Hạn bạt thì đất trời khô hạn.'},
};

const TA_SAY = {"dragon_d": {"v": [["Đừng nhắc chuyện Long Môn. Bổn vương chỉ… trượt chân. Một lần.", "Ngươi nhìn gì? Cá chép rơi vực vẫn là cá chép có chí. Làm việc của ngươi đi.", "Ngày trụ thứ {day}. Bổn vương nhớ từng ngày, như nhớ từng tầng thác đã nhảy hụt.", "Còn {left} việc. Ngươi định trượt như bổn vương à? Một con là đủ rồi.", "Kẻ khế ước, dưới vực tối lắm. Ít nhất hãy để bảng việc của ngươi sáng một chút.", "Bọn cá chép khác đã hóa rồng. Bổn vương thì chọn con đường riêng. Ngươi cũng vậy, đúng không?", "Tick xong một việc rồi à. Được. Bổn vương không vỗ tay đâu, vây không vỗ được.", "Trời đóng cửa Long Môn với bổn vương. Bổn vương sẽ đục một cửa khác, xuyên qua vực.", "Ngươi lười một ngày, bổn vương lại nghe tiếng cười trên thác. Đừng để ta nghe.", "Rơi xuống không đáng xấu hổ. Nằm yên dưới đáy mới đáng."], ["Vảy mọc rồi. Đen. Trời không cho bổn vương màu vàng thì bổn vương tự chọn màu đêm.", "Ngày trụ thứ {day}. Mỗi ngày ngươi trụ là một tấc bổn vương bò lên khỏi vực.", "Còn {left} việc. Giao long không chờ ai. Nhưng hôm nay bổn vương chờ ngươi, đừng để ta hối hận.", "Ngươi biết dưới vực có gì không? Toàn những kẻ từng hứa \"mai làm\".", "Làm xong hết rồi à? Hừ. Khế ước này có lẽ không lỗ như bổn vương tưởng.", "Bổn vương không cần ngươi khen. Bổn vương cần ngươi đủ 2/3 trước nửa đêm.", "Mắt bổn vương nhìn thấy trong bóng tối. Thấy cả cái điện thoại ngươi đang lướt.", "Hận trời bao nhiêu, bổn vương luyện bấy nhiêu. Ngươi hận cái gì thì đem ra mà luyện.", "Thêm một ngày trụ, thêm một chiếc vảy cứng. Đừng làm rụng vảy của bổn vương.", "Còn {kiep} ngày nữa là thiên kiếp. Lần trước trời đẩy bổn vương xuống. Lần này để trời xem."], ["Sấm sét của trời, bổn vương nuốt rồi. Hơi tê lưỡi, nhưng ngon.", "Ngày trụ thứ {day}. Trời đánh sét để răn đe. Bổn vương coi đó là bữa ăn.", "Còn {left} việc. Ngươi chậm như mây chiều. Bổn vương thì nhanh như sét. Đuổi theo đi.", "Kẻ khế ước, ngươi có biết cảm giác nuốt cả một tia sét không? Giống như làm xong việc khó nhất trong ngày.", "Xong hết rồi à? Tốt. Hôm nay bổn vương cho phép ngươi ngẩng đầu nhìn trời.", "Ngươi định bỏ cuộc? Bổn vương đã nuốt sấm, nuốt thêm một kẻ lười cũng chẳng khó.", "Trên Long Môn bọn rồng vàng vẫn đang tắm nắng. Dưới này, chúng ta luyện.", "Long uy chưa đủ, nhưng hắc diễm đã có. Ngươi thì có gì, ngoài {done} việc?", "Bổn vương không bao giờ nói hai lần. Nhưng ngươi hay quên, nên nói lại: còn {left} việc.", "Sấm càng to, bổn vương càng lớn. Việc càng khó, ngươi càng nên làm."], ["Rồng đen đã thành. Từ nay mây giông đi theo bổn vương, không phải ngược lại.", "Ngày trụ thứ {day}. Ma giới bắt đầu cúi đầu khi bổn vương bay qua. Ngươi cũng được thơm lây.", "Còn {left} việc. Bổn vương không giục. Bổn vương chỉ hạ mây xuống thấp hơn một chút.", "Kẻ khế ước, ngươi đã đi xa hơn cả lũ cá chép từng cười bổn vương. Đừng dừng lại.", "Long uy không đến từ sừng hay vảy. Nó đến từ việc không bao giờ để ngày trôi qua tay trắng.", "Xong cả rồi? Bổn vương gật đầu. Ngươi nên biết một cái gật đầu của rồng đáng giá thế nào.", "Ngươi nghĩ đến chuyện nghỉ? Dưới vực không có ngày nghỉ. Trên mây cũng vậy.", "Trời từng đóng cửa với bổn vương. Giờ trời phải hỏi thăm bổn vương trước khi mưa.", "Bổn vương mệt rồi à? Không. Rồng không mệt. Rồng chỉ khinh những kẻ hay than mệt.", "Một tà cấp nữa thôi. Bổn vương đã ngửi thấy mùi mặt trời."], ["Mặt trời nằm trong móng bổn vương. Ngày hay đêm, từ nay do bổn vương quyết.", "Ngày trụ thứ {day}. Long Môn năm xưa giờ nhỏ như cái cổng làng.", "Còn {left} việc. Bổn vương đã nuốt cả mặt trời, chẳng lẽ ngươi không nuốt nổi {left} việc?", "Kẻ khế ước, ngươi là kẻ duy nhất đứng cạnh bổn vương lâu đến thế. Đừng làm bổn vương phải tìm kẻ khác.", "Nhật thực là khi bổn vương mở miệng. Tẩu hỏa là khi ngươi mở cớ.", "Xong hết rồi. Hắc diễm hôm nay cháy cho ngươi, coi như phần thưởng của khế ước.", "Trời không còn đủ tư cách răn đe bổn vương. Chỉ có 2/3 thói quen của ngươi còn đủ.", "Bọn rồng vàng gửi thư cầu hòa. Bổn vương dùng nó lót ổ.", "Muốn rời khế ước? Cửa ra là tẩu hỏa, cửa đó dẫn xuống vực. Bổn vương biết đường, đã từng đi.", "Ngươi trụ được {day} ngày. Bổn vương thừa nhận: kẻ khế ước này không tầm thường."]], "sit": {"ta_low": [["", "Mới {done}/{total}. Còn {need2_3} việc trước nửa đêm, nếu không trưa mai bổn vương thu 1000 XP làm cống phẩm."], ["", "Trời tối rồi. Bổn vương ưa bóng tối, nhưng không ưa kẻ khế ước để việc dở dang trong bóng tối."], ["", "Vực sâu đang gọi tên ngươi. Thêm {need2_3} việc để bịt miệng nó."]], "ta_nosub": [["", "Chạy bộ, đọc sách, cam kết. Ngươi chưa dâng thứ nào. Một thứ thôi, khế ước không đòi nhiều."], ["", "Bổn vương không đứng chờ trên bờ vực mãi. Nộp một bài rồi hẵng ngủ."]], "ta_cap": [["", "Vảy mới, uy mới. Bổn vương lại lớn thêm một bậc, nhờ ngươi không phụ khế ước."], ["c5", "Mặt trời đã vào bụng bổn vương. Từ nay ngươi đi dưới bóng của rồng."]], "ta_warn": [["", "Mây đen đã tụ trên vực sâu. Ngày mai lôi kiếp giáng xuống, kẻ khế ước: {test}. Đừng làm bổn vương mất mặt."], ["", "Trời lại muốn thử bổn vương qua ngươi. Ngày mai: {test}."]], "ta_kiep": [["", "Hôm nay sấm sẽ gầm: {test}. Hạn đến nửa đêm. Bổn vương sẽ đứng trên mây mà xem."]], "ta_win": [["", "Sét đánh xuống, bổn vương nuốt luôn. +150 XP cho kẻ khế ước biết điều."], ["", "Trời lại thua. Bổn vương quen rồi."]], "ta_hit": [["", "Ngươi để sét đánh trúng. −1000 XP. Vảy bổn vương cũng xém một mảng, nhớ đấy."]], "ta_fall": [["habit", "Dưới 2/3. Ngươi trượt như bổn vương năm xưa trượt Long Môn. Khác là bổn vương đã bò lên, còn ngươi thì về chính đạo. −1000 XP."], ["sub", "Cả ngày không dâng một bài. Khế ước hết hiệu lực. Mời ngươi rời khỏi vực của bổn vương, nhẹ nhàng thôi."], ["", "Đi đi. Khi nào dám trở lại thì trở lại. Bổn vương nhớ mặt từng kẻ đã rời đi."]], "ta_board": [["", "Tên ngươi đã có trên bảng Ma giới, nằm dưới bóng cánh rồng. Đứng cho vững."]], "ta_record": [["", "{day} ngày. Kỷ lục Ma giới. Bổn vương cho phép ngươi khắc tên lên vách vực."]], "ta_bday": [["", "Hôm nay ngươi thêm một tuổi. Rồng sống nghìn năm, nên một tuổi chẳng là gì. Làm đủ việc rồi hẵng ăn bánh."]], "angry": [["", "Chạm vào vảy rồng là nghịch lân. Ngươi muốn bị thiêu à?"]], "first": [["", "Ngươi đến rồi. Vực sâu đã chờ. Bắt đầu đi."]], "away": [["", "Ma giới không có chữ vắng. Ngươi còn ở đây là còn may."]]}, "greet": {"morning": "Mặt trời lên rồi. Hôm nay bổn vương tha cho nó, ngươi thì không.", "noon": "12 giờ, giờ bổn vương xét sổ hôm qua. Ngươi vẫn còn khế ước, tốt.", "afternoon": "Chiều rồi. Kẻ khế ước còn {left} việc, mây giông còn kiên nhẫn được vài giờ.", "evening": "Đêm xuống, giờ của rồng đen. Báo cáo.", "night": "Khuya rồi. Làm xong thì ngủ, lướt điện thoại thì bổn vương cho sét đánh màn hình."}, "badge": ["«{badge}». Một mảnh vảy cho bộ giáp của ngươi. Còn mỏng lắm.", "«{badge}». Bổn vương từng có cả kho báu. Cái này cũng tạm được."]}, "satan": {"v": [["Ta là ngôi sao mai, kẻ mang ánh sáng. Ngươi chắc chưa muốn đổi ý chứ? Muộn rồi, hì.", "Ngày trụ thứ {day}. Trên trời không ai đếm ngày giúp ngươi. Ta thì đếm, rất kỹ.", "Còn {left} việc. Ta chỉ nhắc nhẹ thôi, vì ta còn là thiên thần mà.", "Ánh sáng của ta đẹp chứ? Nó sẽ còn đẹp nếu ngươi giữ đúng điều khoản.", "Một giao kèo nhỏ thôi: ngươi làm đủ, ta cho ngươi gấp ba. Công bằng quá còn gì.", "Làm xong hết rồi à? Ta rất hài lòng. Ghi chú lại: kẻ ký giao kèo có tiềm năng.", "Ngươi hỏi ta có hối hận vì rời thiên đường không? Hỏi lại ngươi: có hối hận vì bấm ký không?", "Thiên đường có luật, địa ngục có hợp đồng. Hợp đồng thì rõ ràng hơn nhiều.", "Đôi cánh này vẫn trắng. Giữ cho nó trắng thêm ít ngày nữa, nếu ngươi chăm.", "Ta tin ngươi. Đó là điều khoản số một. Điều khoản số hai: niềm tin có hạn sử dụng."], ["Hào quang vỡ rồi. Không sao, ta ghét đội thứ gì nặng trên đầu.", "Ngày trụ thứ {day}. Một nửa cánh đã đen. Nửa còn lại đang chờ xem ngươi lười đến đâu.", "Còn {left} việc. Theo điều khoản 2/3, ngươi đang ở vùng xám. Ta thích màu xám.", "Sa ngã nghe thì đáng sợ. Thật ra chỉ là quyết định rằng ta không cần ai cho phép nữa.", "Ngươi tick xong rồi à? Tốt. Phụ lục hợp đồng ghi nhận: hôm nay ngươi không làm ta thất vọng.", "Ta từng hát thánh ca. Giờ ta đọc to danh sách việc ngươi chưa làm. Cũng du dương đấy.", "Cánh đen hay trắng thì vẫn bay được. Còn chuỗi đứt thì không nối lại được.", "Ngươi định viện cớ? Điều khoản số bảy: lý do không được tính là việc.", "Thiên đường gửi thư hỏi thăm ta. Ta gửi lại bản sao hợp đồng của ngươi.", "Còn {kiep} ngày nữa là thiên kiếp. Ta đã thấy bên kia ra tay. Lần này họ gặp đối thủ."], ["Sừng mọc rồi. Từ nay ta không cần mỉm cười khi đòi nợ nữa.", "Ngày trụ thứ {day}. Hợp đồng vẫn còn hiệu lực. Ta kiểm tra mỗi trưa lúc 12 giờ, đúng giờ như kẻ đòi nợ.", "Còn {left} việc. Mỗi việc chưa làm là một vi phạm. Ta đang lập biên bản.", "Ngươi muốn thương lượng lại điều khoản? Hay đấy. Câu trả lời là không.", "Xong hết rồi? Ta ghét phải thừa nhận, nhưng ngươi là khách hàng mẫu mực.", "Ác ma không lười. Lười là đặc quyền của những kẻ không ký gì cả.", "Ngươi nghĩ ta độc ác? Không, ta chỉ đọc kỹ những gì ngươi đã ký.", "Mắt ta đỏ không phải vì giận. Vì thức đêm chờ ngươi tick việc cuối cùng.", "Lửa địa ngục không đốt người chăm chỉ. Nó chỉ sưởi ấm họ. Còn người lười thì…", "Ta đã đọc hàng triệu hợp đồng. Hợp đồng của ngươi thú vị nhất, vì ngươi vẫn chưa vi phạm."], ["Đinh ba đã trong tay. Mỗi mũi một điều khoản: chăm, đủ, không cớ.", "Ngày trụ thứ {day}. Quân đoàn địa ngục bắt đầu chào ngươi. Đừng để ta phải bảo họ thôi chào.", "Còn {left} việc. Ta có thể chờ. Nhưng đinh ba của ta thì không kiên nhẫn bằng.", "Chiến tranh với sự lười biếng là cuộc chiến duy nhất ta luôn thắng. Ngươi đứng phe nào?", "Xong cả rồi! Ta thích tiếng đinh ba gõ xuống sàn để ăn mừng. Cộp. Một lần thôi.", "Kẻ ký giao kèo, ngươi biết điều gì đáng sợ nhất ở địa ngục không? Không phải lửa. Là ngày hạn chót.", "Ta không cần cánh trắng để bay cao. Ta chỉ cần ngươi không đứt chuỗi.", "Lửa quanh chân ta là lửa của những lời hứa đã giữ. Ngươi góp kha khá đấy.", "Định bỏ? Điều khoản phạt: 1000 XP, và ánh mắt khinh bỉ của ta, miễn phí.", "Một bậc nữa là ngai vàng. Đi cùng ta, hoặc đứng nhìn ta đi."], ["Ngai lửa ấm lắm. Ngồi đây đọc hợp đồng của ngươi là thú vui buổi tối của ta.", "Ngày trụ thứ {day}. Ngươi giữ giao kèo lâu hơn phần lớn những kẻ từng ký với ta. Ta ghi nhận.", "Còn {left} việc. Ta không giục. Ta là Satan, ta có cả vĩnh hằng. Ngươi thì chỉ có đến nửa đêm.", "Thiên đường có thiên sứ. Địa ngục có ta. Bảng thói quen của ngươi có cả hai đang nhìn.", "Xong hết rồi? Điều khoản được thi hành trọn vẹn. Ta thích cái cảm giác này hơn cả lửa.", "Ta đã từng là ánh sáng. Giờ ta là cái giá của ánh sáng. Ngươi đang trả rất đều.", "Muốn rời giao kèo? Chỉ có một điều khoản thoát: tẩu hỏa. Và ta luôn giữ một bản sao.", "Kẻ ký giao kèo, ngươi không còn là khách hàng. Ngươi là đối tác. Đừng làm ta hạ cấp ngươi.", "Mỗi ngày ngươi làm đủ là một linh hồn lười biếng ta không thu được. Ta tiếc, nhưng ta tôn trọng.", "Đinh ba dựng cạnh ngai, lửa reo dưới chân. Ngồi xuống đi, tối nay ta đãi một bản hợp đồng mới."]], "sit": {"ta_low": [["", "Mới {done}/{total}. Điều khoản 2/3 còn thiếu {need2_3} việc. Trưa mai ta thi hành phạt 1000 XP, không khoan nhượng."], ["", "Ồ, chưa hết ngày mà ngươi đã định nghỉ? Ta thật xúc động trước sự vi phạm có hệ thống này."], ["", "Nửa đêm là deadline. Ta không gia hạn cho ai, kể cả chính ta."]], "ta_nosub": [["", "Chạy bộ, đọc sách, cam kết: ba điều khoản phụ, ngươi chưa thi hành điều nào. Chỉ cần một."], ["", "Ta nhắc một lần theo đúng thủ tục. Lần sau là biên bản tẩu hỏa."]], "ta_cap": [["", "Phụ lục mới được ký: ta lên một bậc, ngươi gánh thêm một phần uy danh."], ["c5", "Ngai lửa đã sẵn. Từ hôm nay, mọi giao kèo của ngươi do Satan đích thân giám sát."]], "ta_warn": [["", "Điều khoản bổ sung có hiệu lực từ 0 giờ: {test}. Ký rồi thì không rút lại được, đúng không?"], ["", "Thiên đường gửi tối hậu thư: ngày mai {test}. Ta đặt cược vào ngươi, đừng làm ta lỗ."]], "ta_kiep": [["", "Hôm nay thiên kiếp: {test}. Hạn nửa đêm. Ta ngồi hàng ghế đầu."]], "ta_win": [["", "Thiên đường thua kiện. +150 XP, phí luật sư ta miễn cho ngươi."], ["", "Sét đánh trượt. Ta bảo rồi, hợp đồng của ta chặt hơn luật trời."]], "ta_hit": [["", "Ngươi trượt kiếp. −1000 XP. Hợp đồng vẫn còn, nhưng ta ghi một vết đen."]], "ta_fall": [["habit", "Dưới 2/3. Vi phạm điều khoản cốt lõi. Hợp đồng chấm dứt, phạt 1000 XP. Chúc ngươi bình an ở chính đạo."], ["sub", "Cả ngày không thi hành điều khoản phụ nào. Ta xé hợp đồng. Lửa vẫn ấm, nhưng không còn dành cho ngươi."], ["", "Ta không giận. Ta chỉ lưu hồ sơ. Khi nào ngươi muốn ký lại, ta luôn có bút."]], "ta_board": [["", "Tên ngươi đã vào bảng Ma giới. Ở địa ngục, đó là danh sách khách VIP."]], "ta_record": [["", "Kỷ lục Ma giới: {day} ngày. Ta cho đóng khung hợp đồng của ngươi, treo cạnh ngai."]], "ta_bday": [["", "Sinh nhật vui vẻ, kẻ ký giao kèo. Quà của ta: điều khoản hôm nay vẫn giữ nguyên."]], "angry": [["", "Chạm vào đinh ba là phải ký thêm phụ lục. Muốn không?"]], "first": [["", "Ngươi đến rồi. Ta đã đọc lại hợp đồng của ngươi một lần nữa, vẫn còn hiệu lực."]], "away": [["", "Không có điều khoản nghỉ phép. Ngươi suýt vi phạm đấy."]]}, "greet": {"morning": "Buổi sáng là lúc thiên đường còn ngủ. Làm việc đi, ta canh.", "noon": "12 giờ, giờ ta mở sổ đối chiếu hôm qua. Ngươi vẫn sạch hồ sơ.", "afternoon": "Chiều rồi. Lửa địa ngục ấm nhất vào giờ này, đừng để nó ấm vì ngươi.", "evening": "Tối rồi, kẻ ký giao kèo. Báo cáo tiến độ hợp đồng.", "night": "Khuya thế còn thức? Nếu là để làm cho đủ thì ta tôn trọng. Nếu là để lướt điện thoại, ta cũng ghi vào sổ."}, "badge": ["«{badge}». Một con dấu mới trên hợp đồng của ngươi. Ta thích những hợp đồng nhiều dấu.", "«{badge}». Ghi vào phụ lục. Đừng tưởng huy hiệu miễn được điều khoản nào."]}, "matu": {"v": [["Người: Bần đạo kẹt bình cảnh ba năm, chỉ lật thử một trang cấm thư thôi… / Bóng: *Một trang là đủ rồi.*", "Người: Ngày trụ thứ {day}. Đạo hữu, ta với ngươi cùng giữ đạo tâm nhé.", "Người: Còn {left} việc. Làm cho đủ, bần đạo mới yên lòng.", "Người: Lạ thật, hình như cái bóng của bần đạo… vừa cử động trước bần đạo.", "Bóng: *Nghỉ một hôm thì sao?* / Người: Im! Đạo hữu đừng nghe nó.", "Người: Xong cả rồi! Ma khí trong người lắng xuống một chút.", "Người: Đạo hữu sa ngã, ta và ngươi đều vì nóng vội mà đến đây. Giờ thì đi cho trọn.", "Người: Cấm thư viết: \"muốn nhanh thì phải trả giá\". Bần đạo đọc thiếu dòng dưới.", "Bóng: *Hì hì.* / Người: …Đạo hữu có nghe tiếng cười không?", "Người: Mỗi việc làm xong là một câu chú trấn tâm. Đọc thêm vài câu nữa đi."], ["Bóng: *Chào đạo hữu. Từ nay bổn tọa ngồi đây.* / Người: Ngươi không có ghế.", "Người: Ngày trụ thứ {day}. / Bóng: *Còn bao nhiêu ngày nữa thì ngươi gục, bổn tọa đang đếm ngược.*", "Người: Còn {left} việc. / Bóng: *Để mai.* / Người: Không có mai trong tà tu, đồ ngốc.", "Bóng: *Ngươi chăm thế để làm gì?* / Người: Để ngươi khỏi lớn.", "Người: Xong hết rồi! / Bóng: *Chán. Hôm nay bổn tọa không được ăn gì.*", "Bóng: *Đạo hữu, nằm xuống đi, điện thoại kia kìa.* / Người: Đạo hữu, tick việc đi, đừng nghe nó.", "Người: Tâm ma không đáng sợ. Đáng sợ là khi ta bắt đầu thấy nó nói có lý.", "Bóng: *Bổn tọa là ngươi, chỉ là phần ngươi không dám thừa nhận.*", "Người: Huyết thệ đã lập. Dưới 2/3 là tẩu hỏa. / Bóng: *Nghe hấp dẫn thật.*", "Bóng: *Còn {kiep} ngày tới thiên kiếp. Bổn tọa sẽ đứng sau lưng ngươi lúc sét đánh.* / Người: Đứng xa ra."], ["Bóng: *Thấy chưa, bổn tọa cao hơn ngươi rồi.* / Người: Vì ngươi ăn cắp ánh đèn của ta.", "Bóng: *Ngày trụ thứ {day}. Mỗi ngày ngươi trụ, bổn tọa lại dày thêm.* / Người: Thế thì ta trụ để ngươi đầy bụng mà ngủ.", "Người: Còn {left} việc. / Bóng: *Bổn tọa cá ngươi bỏ hai.* / Người: Cá gì? / Bóng: *Ba trăm XP.*", "Bóng: *Ma khí thơm thật. Ngửi thấy không, đạo hữu?* / Người: Đó là mùi cơm khét, đi tắt bếp rồi làm việc.", "Người: Xong hết rồi. / Bóng: *Đáng ghét. Ngươi càng chăm, bổn tọa càng phải mạnh hơn mới nuốt được.*", "Bóng: *Ngươi tưởng mình giữ được đạo tâm? Nhìn tay ngươi xem, đen một nửa rồi.*", "Người: Đạo hữu sa ngã, nếu ta im lặng lâu quá, hãy tự tick việc. Đừng chờ ta.", "Bóng: *Bình cảnh vỡ rồi, nhưng là vỡ xuống dưới. Ha.*", "Người: Nó nói nhiều hơn ta rồi. / Bóng: *Vì bổn tọa có nhiều điều đúng hơn.*", "Bóng: *Chăm làm gì, mai bổn tọa cũng lớn.* / Người: Thì mai ta cũng làm."], ["Bóng: *Bổn tọa đã nuốt nửa người ngươi. Nửa kia còn đang tick việc, dai thật.*", "Bóng: *Ngày trụ thứ {day}. Đạo hữu, ngươi là bữa ăn bền bỉ nhất bổn tọa từng gặp.*", "Bóng: *Còn {left} việc. Bổn tọa không giục. Bổn tọa đang tiêu hóa.* / Người: (thì thầm) làm đi…", "Người: (rất nhỏ) Đạo hữu… đừng để ta bị nuốt hết.", "Bóng: *Xong hết rồi? Thôi được, hôm nay bổn tọa nhịn đói.*", "Bóng: *Định nghỉ à? Hay lắm. Ngươi nghỉ, bổn tọa ăn.*", "Bóng: *Ma khí quấn quanh ngươi như khăn choàng. Ấm không? Ấm đến lúc tẩu hỏa thì thôi.*", "Người: (thì thầm) Còn… {left}… việc.", "Bóng: *Ma tôn cần một thân xác chăm chỉ. Ngươi đang ứng tuyển rất tốt.*", "Bóng: *Một tà cấp nữa thôi. Rồi không còn ai cãi bổn tọa nữa.*"], ["Không còn người, không còn bóng. Chỉ còn ma tôn, và đạo hữu.", "Ngày trụ thứ {day}. Ma tôn nhớ mang máng có một đạo sĩ từng sợ cái bóng của mình. Buồn cười thật.", "Còn {left} việc. Ma tôn không giục ai. Ma tôn chỉ nhìn, và nhớ.", "Đạo hữu sa ngã, ngươi đã đi đến tận cùng. Phần lớn người chưa qua nổi ngày thứ mười.", "Xong hết rồi. Ma khí hôm nay lặng như mặt hồ. Hiếm thấy.", "Đạo tâm hay ma tâm, cuối cùng đều cần một thứ: làm cho đủ, mỗi ngày.", "Muốn quay về chính đạo? Cửa duy nhất là tẩu hỏa. Ma tôn sẽ không ngăn, chỉ ghi tên.", "Tâm ma từng xúi ngươi nghỉ. Giờ tâm ma là ta, và ta bảo ngươi: làm tiếp.", "Ngươi trụ {day} ngày. Ma giới gọi ngươi là đạo hữu của ma tôn. Không phải ai cũng có danh ấy.", "Huyết thệ còn đó. Ngươi còn đó. Vậy thì còn {left} việc cũng phải xong."]], "sit": {"ta_low": [["", "Người: Mới {done}/{total}, thiếu {need2_3} việc! / Bóng: *Ba trăm XP, bổn tọa đã dọn sẵn bát đũa.*"], ["", "Bóng: *Trời tối rồi. Lười đi, lười đi.* / Người: Đạo hữu, làm thêm {need2_3} việc, nhanh!"]], "ta_nosub": [["", "Người: Chạy bộ, đọc sách, cam kết, chỉ cần một! / Bóng: *Hoặc chẳng cần gì, rồi cùng bổn tọa tẩu hỏa.*"], ["c5", "Một bài thôi, đạo hữu. Ma tôn không muốn mất một đạo hữu vì mười phút đọc sách."]], "ta_cap": [["", "Bóng: *Bổn tọa lớn thêm rồi.* / Người: …Và ta vẫn còn đây."], ["c5", "Hai giọng đã thành một. Từ nay chỉ có ma tôn."]], "ta_warn": [["", "Người: Mai lôi kiếp tới, đạo hữu chuẩn bị đi: {test}. / Bóng: *Hoặc cứ trượt. Bổn tọa thích nghe tiếng sét.*"]], "ta_kiep": [["", "Người: Hôm nay độ kiếp: {test}. Hạn nửa đêm. / Bóng: *Bổn tọa đứng sau lưng ngươi đây.*"]], "ta_win": [["", "Người: Qua rồi! +150 XP! / Bóng: *Hừ. Sét cũng không làm gì được ngươi.*"]], "ta_hit": [["", "Bóng: *Đùng! −1000 XP. Ngon.* / Người: Còn chuỗi, còn đường. Đứng dậy."]], "ta_fall": [["habit", "Bóng: *Dưới 2/3. Bổn tọa thắng.* / Người: Đạo hữu… về chính đạo đi, giữ lấy phần còn lại. −1000 XP."], ["sub", "Người: Cả ngày không một bài. / Bóng: *Ba cánh cửa đóng, cửa tẩu hỏa mở. Mời.*"], ["c5", "Ma tôn tiễn khách. Khi nào đạo tâm đủ vững, quay lại tìm ta."]], "ta_board": [["", "Bóng: *Tên ngươi lên bảng Ma giới rồi.* / Người: Đứng thẳng lên, đạo hữu."]], "ta_record": [["", "Kỷ lục Ma giới: {day} ngày. Cả người lẫn bóng đều cúi đầu."]], "ta_bday": [["", "Người: Sinh nhật vui vẻ, đạo hữu! / Bóng: *Thêm một tuổi, thêm một năm bổn tọa được ở cạnh. Vẫn phải làm đủ 2/3.*"]], "angry": [["", "Bóng: *Chạm nữa đi, bổn tọa đang đói.* / Người: Đừng chạm, nó cắn đấy."]], "first": [["", "Người: Đạo hữu đến rồi. / Bóng: *Bổn tọa cũng đến rồi.*"]], "away": [["", "Bóng: *Tưởng ngươi trốn bổn tọa.* / Người: Đạo hữu về là tốt rồi."]]}, "greet": {"morning": "Người: Sáng rồi, bóng ngắn nhất lúc trưa. Tranh thủ làm. / Bóng: *Chiều bổn tọa dài lại thôi.*", "noon": "12 giờ, ma tôn đối chiếu sổ hôm qua. Đạo hữu vẫn ở đây.", "afternoon": "Bóng: *Chiều rồi, bổn tọa dài ra rồi đấy.* / Người: Làm việc trước khi nó dài hơn.", "evening": "Bóng: *Đêm là của bổn tọa.* / Người: Còn {left} việc là của đạo hữu.", "night": "Người: Khuya rồi, đạo hữu. / Bóng: *Thức tiếp đi, lướt điện thoại vui lắm.* / Người: Đừng nghe nó, ngủ đi."}, "badge": ["Người: «{badge}», đạo hữu xứng đáng. / Bóng: *Bổn tọa sẽ đeo thử.*", "Bóng: *«{badge}». Thêm một món để bổn tọa nuốt.* / Người: Không cho."]}, "fox": {"v": [["Bổn cô nương còn nhỏ thôi, nhưng chảnh thì đã đủ lớn rồi. Làm việc đi, tiểu nhân loại.", "Một đuôi thôi mà ngươi đã nhìn mãi. Đợi đến chín đuôi xem, ngươi quên cả tên mình.", "Ngày trụ thứ {day}. Cáo con cũng biết đếm đấy, và đếm cả những việc ngươi bỏ.", "Còn {left} việc. Bổn cô nương ngồi chờ, đuôi vẫy vẫy, nhưng kiên nhẫn thì không dài bằng đuôi.", "Đừng gọi ta là \"bé\". Gọi là bổn cô nương. Ừ, nói cho ngọt vào.", "Ồ, tick được một việc. Giỏi đấy, cưng. Thưởng cho ngươi một cái nháy mắt.", "Hồ ly con học nhanh lắm: học cách mê hoặc, học cách giận dỗi, và học cách nhớ ai lười.", "Mỗi đêm trăng tròn, bổn cô nương thêm đuôi. Mỗi đêm ngươi lười, ta thêm một câu mỉa.", "Ngươi tưởng cáo con thì dễ bắt nạt? Thử bỏ việc xem, ta cắn đấy.", "Đừng vuốt lông ta. Muốn được vuốt thì làm cho xong việc đã."], ["Ba đuôi rồi nhé. Từ đêm nay ai gọi ta là cáo con thì phải tự phạt một việc.", "Ba đuôi thôi đã đủ làm tiểu nhân loại ngẩn ngơ rồi. Thử tưởng tượng chín đuôi xem.", "Trăng tròn đẹp quá. Nhưng không đẹp bằng ta, và ngươi còn {left} việc, nên đừng ngắm ai cả.", "Ngươi nhìn ta lâu thế? Ngại chết đi được. Nhìn bảng thói quen kia kìa.", "Làm tốt lắm, cưng. Phần thưởng là bổn cô nương liếc ngươi thêm một cái. Đắt lắm đấy.", "Hồ ly không giục ai bao giờ. Hồ ly chỉ thở dài thật to, như thế này: haizz.", "Xong rồi à? Hừm. Lần này bổn cô nương không tìm được lỗi để chê. Bực mình ghê.", "Đuôi ta dựng lên là có chuyện. Đuôi ta đang dựng đấy, tiểu nhân loại.", "Ngươi tưởng ta mê ngươi à? Ta mê cái lúc ngươi tick đủ việc thôi.", "Còn {kiep} ngày nữa tới thiên kiếp. Bổn cô nương sẽ ngồi gác chân ăn bánh xem."], ["Năm đuôi, năm đêm trăng, năm lần ngươi suýt bỏ cuộc. Bổn cô nương đếm cả, nhớ cả, kể cả.", "Ngọn lửa tím này không đốt da thịt. Nó chỉ đốt lời hứa suông. Ngươi có nhiều không, cưng?", "Ngày trụ thứ {day}. Không tệ. Với một tiểu nhân loại thì… ừ, không tệ. Đừng có mà vênh.", "Bổn cô nương mê hoặc được cả một ngôi làng. Riêng ngươi thì phải mê hoặc bằng bảng thói quen. Mệt ghê.", "Còn {left} việc. Ta không giục đâu. Ta chỉ ngồi đây, chống cằm, nhìn ngươi, rất là lâu.", "Chính đạo có ngày lười cơ à? Dễ thương thế. Ở đây ngày lười là ngày ta được ăn 1000 XP của ngươi.", "Ngươi làm xong hết rồi à? Đáng ghét. Ta đã chuẩn bị sẵn ba câu mỉa mai, giờ biết để đâu?", "Hai đuôi nữa đang mọc. Mọc nhanh hay chậm là tùy ngươi chăm hay lười. Đừng làm ta xấu đi.", "Hồ ly không bao giờ nói dối. Chỉ là sự thật của ta có nhiều đuôi thôi.", "{ta} kiên nhẫn lắm. Kiên nhẫn đúng đến 12 giờ trưa mai, không hơn một phút."], ["Bảy đuôi. Đếm đi, tiểu nhân loại, bổn cô nương cho phép. Đếm chậm thôi, để ngắm.", "Hồ hỏa ấm lắm. Làm xong việc thì cho ngươi ngồi gần thêm một bước. Một bước thôi.", "Ngày trụ thứ {day}. Ma giới bắt đầu bàn tán về ngươi. Đừng để họ bàn tán chữ \"tẩu hỏa\".", "Còn {left} việc. Ta biến được cả ngọn núi thành ảo ảnh, chẳng lẽ không biến nổi ngươi thành người chăm chỉ?", "Có người cần lời nhắc. Ngươi thì có hẳn một hồ ly bảy đuôi ngồi trên vai. Phúc ba đời đấy.", "Định bỏ cuộc à? Ta nghe thấy rồi. Tai cáo thính lắm, và ta thù dai lắm.", "Xong cả rồi? Ừ thì… giỏi. Hôm nay hồ hỏa cháy đẹp hơn một chút. Không phải vì ngươi đâu nhé.", "Trăng thì tròn rồi khuyết. Chuỗi của ngươi thì không được phép khuyết, nghe chưa?", "Hai đuôi nữa thôi là ta thành truyền thuyết. Còn ngươi thì thành… người hầu của truyền thuyết. Vinh dự quá còn gì.", "Đừng nhìn vào mắt ta quá lâu. Nhìn lâu là quên mất mình còn {left} việc đấy, cưng."], ["Chín đuôi, một dung nhan, vô số lời ngọt. Chỉ con số {day} ngày của ngươi là ta không bịa.", "Bổn cô nương từng làm khuynh đảo cả một triều đình. Một bảng thói quen thì đáng gì.", "Ngươi đứng cạnh ta {day} ngày rồi. Người thường đã chạy mất từ lâu. Ngươi không bình thường. Ta thích thế.", "Còn {left} việc. Ta rót trà rồi đấy. Trà nguội mà việc chưa xong thì đừng mong ta rót chén thứ hai.", "Ta không còn là cáo con, cũng chẳng còn là cáo. Ta là cái giá của việc không bao giờ bỏ cuộc. Ngươi trả nổi không?", "Chính đạo có trăm điều răn. Ma giới chỉ có một: hôm nay làm cho đủ, rồi hẵng làm nũng.", "Xong hết rồi? Bổn cô nương cười với ngươi một cái. Trân trọng đi, nụ cười này cả Ma giới xếp hàng chờ.", "Hồ hỏa chín màu, mỗi màu là một ngày ngươi suýt gục mà không gục. Đẹp không? Đẹp như ta vậy.", "Ma giới gọi ngươi là \"người của hồ ly\". Ngươi nên tự hào. Hoặc nên sợ. Hoặc cả hai thì càng tốt.", "Ta không giữ ngươi đâu, cưng. Cửa ra luôn mở, tên nó là tẩu hỏa. Chỉ là chưa ai ra rồi mà không ngoái lại."]], "sit": {"ta_low": [["", "Mới {done}/{total} mà trời tối rồi. Thêm {need2_3} việc nữa, không thì trưa mai ta xơi 1000 XP của ngươi. Ngon lắm."], ["", "Ồ, sắp hết ngày mà ngươi định nghỉ? Bổn cô nương thật cảm động trước sự lười biếng có hệ thống này."], ["", "Ta ngửi thấy mùi tẩu hỏa. Thơm ghê. Còn {need2_3} việc để dập nó, tùy ngươi."]], "ta_nosub": [["", "Chạy bộ, đọc sách, cam kết. Ba cánh cửa mà ngươi chưa gõ cánh nào. Một cánh thôi, khó lắm à?"], ["", "Ta nhắc một lần thôi nhé. Nhắc lần hai thì đã là sáng mai, và ta đã đi tiễn ngươi rồi."], ["", "Mười phút đọc sách thôi mà, cưng. Mười phút đổi lấy 1000 XP. Ta còn mặc cả giỏi hơn ngươi."]], "ta_cap": [["", "Đêm qua trăng tròn, sáng nay ta có thêm hai đuôi. Khen đi. Khen to lên."], ["c5", "Chín đuôi rồi. Thôi không giả làm cáo nữa. Giờ ngươi biết mình đã ký khế ước với ai chưa?"]], "ta_warn": [["", "Đêm mai trăng tròn, trời muốn thử xem tiểu nhân loại có xứng đứng cạnh bổn cô nương không: {test}."], ["", "Kiếp ngày mai: {test}. Ta đặt cược rồi. Đặt cửa nào thì… bí mật, hì."]], "ta_kiep": [["", "Mây đen tụ rồi. Hôm nay: {test}. Hạn đến nửa đêm, nũng nịu cũng không xin thêm được."], ["", "Sấm đang gõ cửa. Ngươi mở bằng {test}, hay để ta mở hộ bằng tia sét?"]], "ta_win": [["", "Sét đánh trượt. Hơi tiếc, nhưng thôi, +150 XP. Ta rộng lượng thế đấy."], ["", "Qua kiếp rồi. Đừng cười tươi quá, kiếp sau trời khó hơn, ta biết mà."]], "ta_hit": [["", "Đùng. Mất 1000 XP. Lông ngươi hơi khét rồi kìa. Chuỗi vẫn còn, ta nhân từ quá đi."], ["", "Trời thử, ngươi trượt. Không sao, ngươi vẫn ở đây với ta, chỉ là nghèo đi một chút."]], "ta_fall": [["habit", "Dưới 2/3. Ta nói rồi mà, có ai nghe đâu. 1000 XP, cảm ơn cưng nhé. Về chính đạo mà ngủ cho ngon."], ["sub", "Cả ngày không một bài. Ngươi đóng cả ba cánh cửa, còn ta thì mở cửa tiễn khách. Đi thong thả."], ["", "Khế ước hết hiệu lực. Ta sẽ kể chuyện ngươi cho cái đuôi thứ mười nghe. Khi nào đủ can đảm thì quay lại tìm ta."]], "ta_board": [["", "Tên ngươi vừa hiện trên bảng Ma giới. Đứng thẳng lên, đừng làm ta mất mặt."]], "ta_record": [["", "Kỷ lục Ma giới: {day} ngày. Ta thừa nhận, đúng một lần này thôi, ngươi giỏi. Đừng bắt ta nói lại."]], "ta_bday": [["", "Sinh nhật vui vẻ, cưng. Quà của ta là: hôm nay vẫn phải làm đủ 2/3. Ta chu đáo chưa?"]], "angry": [["", "Chạm vào đuôi hồ ly là phải trả giá. Hôm nay giá là một việc làm xong. Trả đi rồi chạm tiếp."]], "first": [["", "Ngươi đến rồi à. Ta đã đếm từng giờ. Không phải vì nhớ đâu, đừng có mà tưởng bở."]], "away": [["", "Ở Ma giới không có chuyện \"vắng lâu\". Chỉ có \"tẩu hỏa\", và ngươi suýt đấy."]]}, "greet": {"morning": "Mặt trời lên rồi, hồ ly đi ngủ. Nhưng ta sẽ hé một mắt canh ngươi làm việc.", "noon": "12 giờ trưa, giờ ta chốt sổ hôm qua. Ngươi vẫn còn đây, ta hơi bất ngờ đấy.", "afternoon": "Chiều rồi. Nắng này hợp chạy bộ hơn là ngồi nghĩ cớ, cưng ạ.", "evening": "Trăng lên rồi. Giờ của ta. Kể ta nghe, hôm nay ngươi đã làm gì cho ta vui?", "night": "Khuya thế còn thức? Nếu vì việc chưa xong thì làm nhanh lên. Còn nếu vì lướt điện thoại thì ngươi biết ta nghĩ gì rồi đấy."}, "badge": ["Một huy hiệu nữa: «{badge}». Để ta đeo hộ cho, trông hợp với ta hơn.", "«{badge}». Không tệ. Ta không khen thêm đâu, khen nhiều ngươi lại lười."]}, "blackhole": {"v": [["Ta đốt hiđrô thành heli mỗi giây. Ngươi đốt được mấy việc hôm nay, hạt bụi?", "Ngày trụ thứ {day}. Với Jack này, một ngày chỉ là một vòng quay nhỏ. Với ngươi, đó là cả một cơ hội.", "Còn {left} việc. Ánh sáng của ta mất 8 phút để tới Trái Đất. Ngươi còn chậm hơn ánh sáng nhiều.", "Phản ứng nhiệt hạch không có ngày nghỉ. Ngươi cũng vậy, từ khi ký khế ước.", "Xong hết rồi à? Độ sáng biểu kiến của ngươi tăng một chút. Rất ít thôi.", "Hạt bụi, ngươi có biết mỗi nguyên tử trong người ngươi từng nằm trong lòng một ngôi sao không? Đừng làm chúng xấu hổ.", "Ta là Jack, ngôi sao sáng nhất góc trời này. Ta sáng vì ta không ngừng cháy, đơn giản vậy thôi.", "Áp suất bên trong cân bằng với hấp dẫn bên ngoài. Kỷ luật của ngươi cũng phải cân bằng với lười biếng như thế.", "Jack còn trẻ, mới vài tỉ năm. Ngươi thì mới {day} ngày, đã thấy mệt?", "Định luật bảo toàn năng lượng: năng lượng không tự sinh ra. Việc cũng không tự làm."], ["Jack ngày xưa thon gọn lắm. Hết nhiên liệu ở lõi, ta phình ra gấp trăm lần. Giống ngươi khi hứa nhiều mà làm ít.", "Ngày trụ thứ {day}. Ta vừa nuốt mất một hành tinh nhỏ. Không cố ý. Như ngươi bỏ quên một việc vậy.", "Còn {left} việc. Nhiệt độ bề mặt ta giảm, màu đỏ dần. Đừng để bảng việc của ngươi đỏ theo.", "Khối lượng không đổi, thể tích tăng, mật độ giảm. Ngươi có đang loãng dần không, hạt bụi?", "Xong hết rồi à? Lạ. Ta tưởng ngươi cũng đang phình ra như ta.", "Ta to lớn nhưng chậm chạp. Ngươi nhỏ bé, đừng chậm chạp nữa.", "Ánh đỏ này đẹp, nhưng là dấu hiệu sắp hết thời. Ngươi thì chưa đến lượt.", "Hấp dẫn đang thắng. Lõi ta co lại từng ngày. Thứ gì không chống lại hấp dẫn thì sẽ sụp. Ghi nhớ.", "Ngươi định nghỉ? Một ngôi sao nghỉ đốt là một ngôi sao chết.", "Còn {kiep} ngày tới thiên kiếp. Với ta, đó là chớp mắt. Với ngươi, đó là đủ thời gian để chuẩn bị."], ["ẦM. Ta vừa tỏa ra năng lượng bằng cả đời Mặt Trời, trong vài giây. Ngươi tỏa ra được gì?", "Ngày trụ thứ {day}. Sóng xung kích của ta đang lan với vận tốc hàng nghìn kilômét mỗi giây. Ngươi thì?", "Còn {left} việc. Ta có thể thổi bay cả một tinh vân. Thổi bay {left} việc của ngươi thì không, tự làm đi.", "Vàng, bạc trên Trái Đất sinh ra từ những vụ nổ như ta. Còn chuỗi ngày của ngươi sinh ra từ đâu? Từ ngươi.", "Xong hết rồi à? Được. Hôm nay ta tạm không thổi bay ngươi.", "Một vụ nổ sáng hơn cả thiên hà. Ngươi chỉ cần sáng hơn ngày hôm qua thôi, khó lắm à?", "Hạt bụi, lười biếng của ngươi chỉ là một đốm tro trong sóng xung kích của ta.", "Ta nổ một lần rồi thôi. Ngươi thì phải bùng cháy mỗi ngày. Bất công nhỉ.", "Cái đẹp nhất của Supernova là phần còn lại sau đó. Phần còn lại của ngươi hôm nay là gì?", "Năng lượng không mất đi, chỉ chuyển hóa. Cơn lười của ngươi có thể chuyển thành một buổi chạy bộ."], ["Ta quay vài trăm vòng mỗi giây, chính xác hơn mọi đồng hồ của loài người. Ngươi thì trễ hẹn với chính mình.", "Ngày trụ thứ {day}. Một thìa vật chất của ta nặng hàng tỉ tấn. Một ngày của ngươi nặng bao nhiêu?", "Còn {left} việc. Chùm tia của ta quét qua Trái Đất đều đặn từng nhịp. Ngươi cũng nên đều đặn như thế.", "Ta là ngôi sao co lại chỉ còn cỡ một thành phố. Nén tất cả vào một điểm, đó là kỷ luật.", "Xong hết rồi. Nhịp của ngươi hôm nay khớp với nhịp của ta. Hiếm thấy.", "Từ trường của ta mạnh gấp hàng tỉ lần Trái Đất. Vẫn không kéo nổi ngươi ra khỏi giường. Đáng nể thật.", "Người ta từng tưởng tín hiệu của ta là người ngoài hành tinh. Ngươi thì đừng tưởng bỏ việc mà không ai hay.", "Mỗi vòng quay ta mất một chút năng lượng, nhưng chưa bao giờ ngừng. Học đi.", "Hạt bụi, sai một nhịp là lệch cả chu kì. Lỡ một ngày là mất 1000 XP.", "Một bước nữa thôi, ta sẽ vượt cả ánh sáng… à không, sẽ giữ được cả ánh sáng."], ["Ngay cả ánh sáng cũng không thoát khỏi ta. Lời bào chữa của ngươi thì càng không.", "Ngày trụ thứ {day}. Gần chân trời sự kiện, thời gian chậm lại. Nhưng hạn nửa đêm của ngươi thì không.", "Còn {left} việc. Ta không giục. Ta chỉ kéo, từ từ, không thể cưỡng lại.", "Hạt bụi, ngươi đã quay quanh ta {day} ngày mà chưa rơi vào. Quỹ đạo khá ổn định đấy.", "Xong hết rồi. Đĩa bồi tụ hôm nay sáng đẹp. Ta coi như ngươi đã góp một chút ánh sáng.", "Vật chất rơi vào ta bị kéo dài như sợi mì. Ngày lười của ngươi cũng bị kéo dài như thế, nếu ngươi để nó bắt đầu.", "Muốn rời khế ước? Bên trong chân trời sự kiện không có đường ra. Chỉ có tẩu hỏa, và ta sẽ không nhớ ngươi.", "Ta không có màu, không có ánh sáng, chỉ có khối lượng. Như kỷ luật: không ai thấy, nhưng ai cũng cảm nhận.", "Bức xạ Hawking làm ta bốc hơi sau hàng nghìn tỉ tỉ năm. Ngươi thì chỉ có đến 12 giờ trưa mai.", "Mọi thứ trong vũ trụ rồi cũng về với hư vô. Trước khi về, làm cho đủ 2/3 đã."]], "sit": {"ta_low": [["", "{done}/{total}. Còn {need2_3} việc. Xác suất ngươi tẩu hỏa đang tăng theo hàm mũ."], ["", "Ồ, sắp hết ngày mà ngươi định nghỉ? Đó là quá trình tăng entropi đẹp nhất ta từng quan sát."], ["", "Thiếu {need2_3} việc. Lực hấp dẫn của 1000 XP đang kéo ngươi về phía ta."]], "ta_nosub": [["", "Chạy bộ, đọc sách, cam kết: ba quỹ đạo thoát. Ngươi chưa bay vào quỹ đạo nào."], ["", "Vận tốc thoát của ngươi hôm nay bằng không. Một bài thôi, đủ để thoát."]], "ta_cap": [["", "Ta vừa chuyển sang giai đoạn tiến hóa mới. Ngươi chứng kiến điều mà loài người phải nhìn qua kính thiên văn."], ["c5", "Ta đã thành hố đen. Từ nay không gian quanh ngươi cong theo ý ta."]], "ta_warn": [["", "Dự báo: một Supernova sẽ nổ gần ngươi trong 24 giờ. Điều kiện sống sót: {test}. Xác suất, theo ta, không cao."], ["", "Một cơn bão Mặt Trời sắp quét qua. Lá chắn duy nhất: {test}."]], "ta_kiep": [["", "Hôm nay bức xạ gay gắt: {test}. Hạn nửa đêm, theo giờ Trái Đất."]], "ta_win": [["", "Ngươi sống sót. +150 XP. Một kết quả thống kê bất thường, ta sẽ ghi lại."]], "ta_hit": [["", "−1000 XP. Ngươi bị bức xạ quét trúng. Quỹ đạo vẫn giữ, tạm thời."]], "ta_fall": [["habit", "Dưới 2/3. Ngươi đã vượt chân trời sự kiện theo chiều ngược lại. −1000 XP. Về hành tinh của ngươi đi."], ["sub", "Không một bài nào. Vận tốc bằng không, quỹ đạo sụp. Hạt bụi trở về làm bụi."], ["", "Ta không tiễn. Hố đen không bao giờ tiễn ai. Chỉ ghi nhận khối lượng đã mất."]], "ta_board": [["", "Tọa độ của ngươi đã có trên bản đồ Ma giới. Đừng để nó dịch về phía đỏ."]], "ta_record": [["", "{day} ngày. Kỷ lục Ma giới. Ta ghi nhận ngươi như một hằng số vũ trụ mới."]], "ta_bday": [["", "Ngươi vừa hoàn thành thêm một vòng quanh Mặt Trời. Chúc mừng. Hôm nay vẫn phải đủ 2/3."]], "angry": [["", "Chạm nữa là ngươi rơi qua chân trời sự kiện đấy."]], "first": [["", "Ngươi trở lại quỹ đạo. Bắt đầu chu kì mới."]], "away": [["", "Tín hiệu của ngươi yếu đi. Suýt mất liên lạc."]]}, "greet": {"morning": "Trái Đất vừa quay mặt về phía Mặt Trời. Ngươi cũng quay mặt về phía công việc đi.", "noon": "12 giờ. Ta đối chiếu dữ liệu quan sát hôm qua. Ngươi vẫn trong quỹ đạo.", "afternoon": "Chiều rồi. Ánh nắng tán xạ thành màu cam, đẹp để chạy bộ.", "evening": "Đêm xuống, sao hiện ra. Ta thì không, ta chỉ ở đó. Báo cáo đi.", "night": "Khuya rồi. Ánh sáng màn hình điện thoại không giúp ngươi thoát khỏi lực hút của giường đâu. Ngủ hoặc làm, chọn một."}, "badge": ["«{badge}». Một ngôi sao nhỏ trong bộ sưu tập của ngươi. Ta có cả thiên hà.", "«{badge}». Ghi nhận. Khối lượng danh tiếng của ngươi tăng thêm một chút."]}, "jiang": {"v": [["Bổn thi… tỉnh. Quan tài… chật. Đạo trưởng… có việc gì?", "Ngày trụ thứ {day}. Bổn thi… đếm bằng ngón tay. Ngón tay… cứng.", "Còn {left} việc. Bùa trên trán viết thế. Bổn thi… không cãi bùa.", "Đạo trưởng tick một việc. Bùa sáng lên. Bổn thi… thấy dễ chịu.", "Xong hết rồi. Bổn thi… nằm lại vào quan tài. Không, khoan. Còn mai.", "Đạo trưởng lười một hôm, bùa nhạt một nét. Bùa nhạt… bổn thi đi lung tung.", "Bổn thi không biết cười. Nhưng nếu biết, hôm nay sẽ cười.", "Trời sáng. Bổn thi sợ nắng. Đạo trưởng không sợ, nên đi làm việc đi.", "Chuông trấn hồn kêu \"keng\". Nghĩa là: làm việc.", "Bổn thi chỉ biết một điều: đạo trưởng viết bùa, bổn thi nghe lời. Đạo trưởng đừng bỏ bút."], ["Lông mọc rồi. Bùa rách một nửa. Đạo trưởng, nửa còn lại là do ngươi giữ.", "Ngày trụ thứ {day}. Âm khí dày lên. Bổn thi bắt đầu tự nghĩ được vài chuyện.", "Còn {left} việc. Bổn thi ngửi thấy dương khí của sự lười. Mùi rất rõ.", "Nanh dài ra. Đừng lo, bổn thi chỉ cắn những ngày bỏ dở.", "Xong hết rồi. Hôm nay bổn thi nằm ngoan trong quan tài. Đóng nắp nhẹ thôi.", "Bùa rách nên bổn thi nói nhiều hơn. Đạo trưởng, ngươi làm ít đi thì bổn thi còn nói nhiều nữa.", "Ngày xưa đạo trưởng dắt bổn thi. Giờ thì ai dắt ai, còn chưa rõ.", "Gạo nếp trị được cương thi. Không trị được kẻ lười. Cái đó phải tự trị.", "Còn {kiep} ngày tới thiên kiếp. Bổn thi đã tập nhảy né sét. Đạo trưởng tập gì?", "Một lá bùa rách vẫn giữ được bổn thi, nếu đạo trưởng vẫn làm đủ 2/3."], ["Bổn thi khát. Không phải nước. Là huyết khí của những ngày chăm chỉ.", "Ngày trụ thứ {day}. Trăng đỏ. Bổn thi tỉnh táo nhất từ khi ra khỏi quan tài.", "Còn {left} việc. Mỗi việc đạo trưởng làm là một ngụm huyết khí. Bổn thi đang đói.", "Đạo trưởng lười, huyết khí nhạt, như nước lã. Bổn thi không uống nước lã.", "Xong hết rồi. Ngon. Hôm nay bổn thi no, không đi săn.", "Bùa còn nửa lá. Nửa lá đó là thứ duy nhất giữ bổn thi đứng sau lưng đạo trưởng, chứ không phải trước mặt.", "Mắt đỏ nhìn thấy trong đêm. Thấy cả đạo trưởng cầm điện thoại lúc lẽ ra phải ngủ.", "Ngày bỏ dở có mùi tanh. Bổn thi ngửi từ xa.", "Bổn thi không ngủ, không ăn cơm, không than. Ba thứ đạo trưởng nên học ít nhất một.", "Huyết khí dồi dào thì bổn thi mọc cánh. Đạo trưởng làm đủ, rồi xem."], ["Bùa bay rồi. Bổn thi cũng bay. Từ nay không cần nhảy nữa.", "Ngày trụ thứ {day}. Đạo trưởng, ngươi vẫn tưởng mình đang điều khiển bổn thi à?", "Còn {left} việc. Bổn thi không còn bùa để nghe lời. Nhưng vẫn nghe số.", "Dạ xoa bay qua thành, chó không dám sủa. Bảng việc của đạo trưởng thì vẫn đang sủa.", "Xong hết rồi. Được. Bổn thi cho đạo trưởng giữ danh \"người dắt thi\". Thêm một ngày.", "Không có bùa, bổn thi vẫn ở lại. Vì đạo trưởng chưa đứt chuỗi lần nào. Đừng làm lần đầu.", "Âm khí cuộn như gió. Đạo trưởng mặc thêm áo, rồi làm nốt việc.", "Muốn ngủ? Bổn thi không ngủ mấy trăm năm. Đạo trưởng chỉ cần đủ việc rồi ngủ đúng giờ.", "Bổn thi đã quên tên mình. Nhưng nhớ rõ đạo trưởng còn {left} việc.", "Một tà cấp nữa thôi. Lúc đó, mưa sẽ không rơi nữa."], ["Bổn thi đi qua, ruộng khô, sông cạn. Chỉ có bảng việc của đạo trưởng là còn xanh.", "Ngày trụ thứ {day}. Ngàn năm mới có một Hạn bạt. Và một đạo trưởng trụ được đến đây.", "Còn {left} việc. Bổn thi không cần bùa, không cần chuông. Chỉ cần đạo trưởng làm cho đủ.", "Đạo trưởng, ngày đầu ngươi viết bùa giữ bổn thi. Giờ là bổn thi giữ ngươi.", "Xong hết rồi. Hôm nay bổn thi cho phép trời mưa một chút. Coi như thưởng.", "Nắng thiêu ngàn dặm cũng không bằng một ngày đạo trưởng bỏ phí.", "Muốn rời khế ước? Cửa duy nhất là tẩu hỏa. Bổn thi sẽ nằm lại vào quan tài, chờ người dắt mới.", "Từ tà thi đến Hạn bạt, bổn thi chỉ làm một việc: bước tiếp, mỗi ngày một bước.", "Đạo trưởng trụ {day} ngày. Ma giới gọi ngươi là \"người dắt Hạn bạt\". Danh ấy nặng lắm.", "Đất có thể khô. Chuỗi của đạo trưởng thì không được khô."]], "sit": {"ta_low": [["", "{done}/{total}. Thiếu {need2_3} việc. Bùa sắp nhạt. Nhạt hết là trưa mai mất 1000 XP."], ["", "Trời tối. Âm khí lên. Bổn thi sắp đi lung tung. Đạo trưởng vẽ thêm {need2_3} nét bùa đi."], ["", "Chuông kêu dồn dập. Không phải vì có ma. Vì thiếu {need2_3} việc."]], "ta_nosub": [["", "Chạy bộ, đọc sách, cam kết. Chưa có thứ nào. Một thứ thôi, đạo trưởng."], ["c5", "Một bài thôi. Hạn bạt không muốn mất người dắt vì mười phút đọc sách."]], "ta_cap": [["", "Bổn thi lớn thêm một bậc. Đạo trưởng giữ bùa giỏi."], ["c5", "Đất nứt, sông cạn. Hạn bạt đã thành. Đạo trưởng, ngươi dắt được thi tổ."]], "ta_warn": [["", "Chuông trấn hồn báo: ngày mai lôi kiếp. Đạo trưởng chuẩn bị: {test}."], ["", "Sét thích đánh cương thi. Ngày mai: {test}. Đạo trưởng đứng gần bổn thi một chút."]], "ta_kiep": [["", "Hôm nay độ kiếp: {test}. Hạn nửa đêm. Bổn thi đứng yên. Đứng yên là giỏi nhất."]], "ta_win": [["", "Sét đánh trượt! +150 XP. Bổn thi nhảy ba bước ăn mừng."]], "ta_hit": [["", "Trúng sét. −1000 XP. Lông bổn thi xém hết. Không sao, còn chuỗi là còn đường."]], "ta_fall": [["habit", "Dưới 2/3. Bùa nhạt hết. Bổn thi về quan tài, đạo trưởng về chính đạo. −1000 XP."], ["sub", "Cả ngày không một bài. Chuông im. Bổn thi nằm xuống."], ["", "Đóng nắp quan tài. Khi nào đạo trưởng quay lại, gõ ba tiếng."]], "ta_board": [["", "Tên đạo trưởng lên bảng Ma giới. Bổn thi đứng thẳng, vốn không cong được."]], "ta_record": [["", "{day} ngày. Kỷ lục Ma giới. Bổn thi khắc lên nắp quan tài."]], "ta_bday": [["", "Sinh nhật đạo trưởng. Bổn thi không biết tuổi mình. Chúc đạo trưởng sống lâu, vẫn phải làm đủ 2/3."]], "angry": [["", "Đừng gỡ bùa. Gỡ bùa là bổn thi nhảy theo đạo trưởng cả ngày."]], "first": [["", "Nắp quan tài mở. Đạo trưởng đến rồi. Bắt đầu."]], "away": [["", "Đạo trưởng đi đâu? Bổn thi đứng chờ, chân không co được."]]}, "greet": {"morning": "Trời sáng. Bổn thi trốn nắng. Đạo trưởng ra nắng, làm việc.", "noon": "12 giờ, bổn thi kiểm bùa hôm qua. Bùa còn đỏ. Tốt.", "afternoon": "Chiều rồi. Âm khí bắt đầu lên. Còn {left} việc, làm trước khi tối.", "evening": "Đêm. Giờ của cương thi. Đạo trưởng báo cáo.", "night": "Khuya rồi. Cương thi không ngủ, đạo trưởng thì phải ngủ. Làm xong rồi ngủ."}, "badge": ["«{badge}». Dán lên quan tài. Bổn thi xem mỗi đêm.", "«{badge}». Một lá bùa đẹp. Bổn thi không ăn được, nhưng thích."]}};
const TA_TITLE = {dragon_d: ['Hắc giao','Long vương vực sâu','Long đế bóng tối'], satan: ['Ác ma ký sự','Quân chủ địa ngục','Chúa tể địa ngục'], matu: ['Tâm ma thành hình','Ma quân','Ma tôn'],
  fox: ['Mị hồ','Hồ vương','Cửu vĩ thiên hồ'], blackhole: ['Sao neutron','Kỳ dị điểm','Chân trời sự kiện'], jiang: ['Huyết thi vương','Dạ xoa vương','Thi tổ Hạn bạt']};
function evoTaB(br, k, cls){
  k = Math.max(1, Math.min(5, k | 0)); const B = TA_BR[br] || TA_BR.fox;
  const aura = `<circle cx="50" cy="52" r="46" class="ta-bg n"/><circle cx="50" cy="52" r="46" class="ta-rg" opacity="${(.35 + k * .12).toFixed(2)}"/>`;
  const art = (br === 'blackhole' || br === 'matu') ? `<g clip-path="url(#tac)">${B.art(k)}</g>` : B.art(k);
  return `<svg class="ttu-ev l-${br} k${k} ${cls || ''}${/big/.test(cls || '') ? ' tafx' : ''}" viewBox="-4 -6 108 108" aria-hidden="true"><defs><clipPath id="tac"><circle cx="50" cy="52" r="45"/></clipPath></defs>${aura}<g class="bd"><g class="pt-all">${art}</g></g></svg>`;
}
return { BR: TA_BR, SAY: TA_SAY, TITLE: TA_TITLE, ve: evoTaB };
})();
