/* LINH VẬT MỚI – APP HABIT · mảnh vá nối cuối trang (sau toàn bộ mã cũ). Sinh từ linh-vat-moi/nguon bằng cong-cu/dong-goi.py; sửa ở nguon/. */
(function(){
'use strict';
let TO=1;
let CD=1;
let CANH=0,AVT=0;
let MUC='#10222e';
let NET=7;
let DEM=0;
const s1=v=>TO?Math.round(v*2)/2:Math.round(v);
const xy=(x,y)=>s1(x)+','+s1(y);
const PI=Math.PI;
let MT=null,TL=1;
const ap=(x,y)=>MT?[MT[0]*x+MT[2]*y+MT[4],MT[1]*x+MT[3]*y+MT[5]]:[x,y];
function bd(ox,oy,x,y,k,r,lat,fn){const c0=MT,t0=TL,q=(r||0)*PI/180,co=Math.cos(q)*k,si=Math.sin(q)*k,lx=lat?-1:1;
const m=[co*lx,si*lx,-si,co,0,0];m[4]=x-m[0]*ox-m[2]*oy;m[5]=y-m[1]*ox-m[3]*oy;
MT=c0?[c0[0]*m[0]+c0[2]*m[1],c0[1]*m[0]+c0[3]*m[1],c0[0]*m[2]+c0[2]*m[3],c0[1]*m[2]+c0[3]*m[3],c0[0]*m[4]+c0[2]*m[5]+c0[4],c0[1]*m[4]+c0[3]*m[5]+c0[5]]:m;
TL=t0*k;try{return fn();}finally{MT=c0;TL=t0;}}
const diem=s=>typeof s!=='string'?s:s.trim().split(/\s+/).map(t=>{
const g=t.slice(-1)==='*',v=(g?t.slice(0,-1):t).split(',').map(Number),a=ap(v[0],v[1]);if(v[2]!=null)a[2]=v[2]*TL;a.g=g;return a;});
const q=d=>{if(!MT)return d;let i=0,x=0;return d.replace(/-?\d*\.?\d+/g,v=>{if(i++%2===0){x=+v;return'\u0001';}const a=ap(x,+v);return'\u0002'+xy(a[0],a[1])+'\u0003';}).replace(/\u0001[\s,]*\u0002([^\u0003]*)\u0003/g,'$1');};
function doan(P,kin,K){
const n=P.length,q=i=>kin?P[(i+n)%n]:P[i<0?0:i>n-1?n-1:i],R=[];K=K||.36;
const tg=i=>{const p=q(i),a=q(i-1),b=q(i+1),x0=p[0]-a[0],y0=p[1]-a[1],x1=b[0]-p[0],y1=b[1]-p[1],d0=Math.hypot(x0,y0),d1=Math.hypot(x1,y1);
if(!d0)return[x1/d1,y1/d1];if(!d1)return[x0/d0,y0/d0];
const x=x0/d0*d1+x1/d1*d0,y=y0/d0*d1+y1/d1*d0,d=Math.hypot(x,y)||1;return[x/d,y/d];};
for(let i=0;i<(kin?n:n-1);i++){
const a=q(i),b=q(i+1),h=Math.hypot(b[0]-a[0],b[1]-a[1])*K;let c1,c2;
if(a.g&&b.g){c1=[a[0]+(b[0]-a[0])/3,a[1]+(b[1]-a[1])/3];c2=[b[0]-(b[0]-a[0])/3,b[1]-(b[1]-a[1])/3];}
else{const ta=tg(i),tb=tg(i+1);
if(!a.g)c1=[a[0]+ta[0]*h,a[1]+ta[1]*h];
if(!b.g)c2=[b[0]-tb[0]*h,b[1]-tb[1]*h];
if(a.g)c1=[a[0]+(c2[0]-a[0])*.5,a[1]+(c2[1]-a[1])*.5];
if(b.g)c2=[b[0]+(c1[0]-b[0])*.5,b[1]+(c1[1]-b[1])*.5];}
R.push([a,c1,c2,b]);
}
return R;}
const cong=(s,kin,dx,dy)=>{dx=dx||0;dy=dy||0;const R=doan(diem(s),kin),p=v=>xy(v[0]+dx,v[1]+dy);return'M'+p(R[0][0])+R.map(r=>r[0].g&&r[3].g?'L'+p(r[3]):'C'+p(r[1])+' '+p(r[2])+' '+p(r[3])).join('')+(kin?'Z':'');};
const C=(s,dx,dy)=>cong(s,1,dx,dy);
const O=s=>cong(s,0);
const muot=(P,noi)=>{if(!TO)return(noi?'L':'M')+P.map(p=>xy(p[0],p[1])).join(' ');let o=(noi?'L':'M')+xy(P[0][0],P[0][1]);const n=P.length;
if(n===2)return o+'L'+xy(P[1][0],P[1][1]);
for(let i=1;i<n-1;i++){const m=i===n-2?P[n-1]:[(P[i][0]+P[i+1][0])/2,(P[i][1]+P[i+1][1])/2];o+='Q'+xy(P[i][0],P[i][1])+' '+xy(m[0],m[1]);}
return o;};
const day=(nx,ny,w)=>w*(.82+.55*Math.max(0,nx*.5+ny*.86));
const _bz=(r,t)=>{const v=1-t,A=v*v*v,B=3*v*v*t,D=3*v*t*t,E=t*t*t,F=3*v*v,G=6*v*t,I=3*t*t,[a,b,c,d]=r;
return[A*a[0]+B*b[0]+D*c[0]+E*d[0],A*a[1]+B*b[1]+D*c[1]+E*d[1],F*(b[0]-a[0])+G*(c[0]-b[0])+I*(d[0]-c[0]),F*(b[1]-a[1])+G*(c[1]-b[1])+I*(d[1]-c[1])];};
function no(s,w){
const P=diem(s),R=doan(P,1);let A=0;R.forEach(r=>{A+=r[0][0]*r[3][1]-r[3][0]*r[0][1];});const sg=A>0?1:-1;
const N=(r,t)=>{const p=_bz(r,t<.001?.002:t>.999?.998:t),d=Math.hypot(p[2],p[3])||1,nx=p[3]/d*sg,ny=-p[2]/d*sg,q=_bz(r,t);return[q[0],q[1],nx,ny];};
const M=[[]];
R.forEach((r,i)=>{const L=Math.hypot(r[3][0]-r[0][0],r[3][1]-r[0][1]),m=L<16?2:L<44?3:5;
for(let j=(r[0].g||!i)?0:1;j<=m;j++){const p=N(r,j/m),k=day(p[2],p[3],w);M[M.length-1].push([p[0]+p[2]*k,p[1]+p[3]*k]);}
if(r[3].g){const a=N(r,1),b=N(R[(i+1)%R.length],0),x=a[2]+b[2],y=a[3]+b[3],d=Math.hypot(x,y),loi=(a[2]*b[3]-a[3]*b[2])*sg>0;
if(loi&&d>.02){const k=Math.min(2.6,2/d)*day(x/d,y/d,w);M[M.length-1].nh=[r[3][0]+x/d*k,r[3][1]+y/d*k];}
M.push([]);}});
if(!M[M.length-1].length)M.pop();
if(!P[0].g&&M.length>1){const c=M.pop(),z=M[0].nh;M[0]=c.concat(M[0].slice(1));M[0].nh=z;}
let o='';M.forEach((m,i)=>{if(m.length<2)return;o+=muot(m,i>0);if(m.nh)o+='L'+xy(m.nh[0],m.nh[1]);});return o+'Z';}
const H=s=>{s=diem(s);let A=0;s.forEach((a,i)=>{const b=s[(i+1)%s.length];A+=a[0]*b[1]-b[0]*a[1];});if(A<0)s=s.slice().reverse();return{s,get d(){return C(s);},get v(){return no(s,NET);}};};
function ong(s,m){
const P=diem(s),n=P.length,S=[],q=i=>P[i<0?0:i>n-1?n-1:i],cs=[0];
doan(P,0,.37).forEach((r,i)=>{const w0=q(i-1)[2],w1=r[0][2],w2=r[3][2],w3=q(i+2)[2],d=Math.hypot(r[3][0]-r[0][0],r[3][1]-r[0][1]),m=TO?Math.max(3,Math.min(8,Math.round(d/9))):Math.max(2,Math.min(5,Math.round(d/16)));
for(let j=i?1:0;j<=m;j++){const t=j/m,p=_bz(r,t),w=.5*(2*w1+(w2-w0)*t+(2*w0-5*w1+4*w2-w3)*t*t+(3*w1-w0-3*w2+w3)*t*t*t);S.push([p[0],p[1],Math.max(0,w)]);}cs.push(S.length-1);});
let L=0;S.forEach((p,i)=>{if(i)L+=Math.hypot(p[0]-S[i-1][0],p[1]-S[i-1][1]);p[3]=L;});
S.forEach((p,i)=>{const a=S[Math.max(0,i-1)],b=S[Math.min(S.length-1,i+1)],x=b[0]-a[0],y=b[1]-a[1],d=Math.hypot(x,y)||1;p[3]/=L;p[4]=-y/d;p[5]=x/d;});
const Z=S[S.length-1],z0=S[0];
const at=(t,o,them)=>{t=Math.max(0,Math.min(1,t));let i=1;while(i<S.length-1&&S[i][3]<t)i++;
const a=S[i-1],b=S[i],r=(t-a[3])/((b[3]-a[3])||1),g=j=>a[j]+(b[j]-a[j])*r,w=g(2)*(o||0)+(them||0);
return[g(0)+g(4)*w,g(1)+g(5)*w,Math.atan2(-g(4),g(5))*180/PI,g(2)];};
const chay=(t0,t1,fn)=>{const R=[fn(t0)];S.forEach(p=>{if(p[3]>t0+.006&&p[3]<t1-.006)R.push(fn(p[3]));});R.push(fn(t1));return R;};
const T={S,L,at,tai:i=>S[cs[Math.max(0,Math.min(n-1,Math.round(i)))]][3],
dai:(o0,o1,t0,t1)=>{t0=t0||0;t1=t1==null?1:t1;return muot(chay(t0,t1,t=>at(t,o0)))+muot(chay(t0,t1,t=>at(t,o1)).reverse(),1)+'Z';},
vach:(o,r,t0,t1)=>{t0=t0||0;t1=t1==null?1:t1;const k=t=>{const x=(t-t0)/(t1-t0);return r*Math.pow(Math.max(0,Math.sin(PI*Math.pow(x,.8))),.8);};return muot(chay(t0,t1,t=>at(t,o-k(t))))+muot(chay(t0,t1,t=>at(t,o+k(t))).reverse(),1)+'Z';},
net:(o,t0,t1)=>muot(chay(t0||0,t1==null?1:t1,t=>at(t,o))),
vien:(w,t0,t1)=>{const kh=t0!=null;t0=t0||0;t1=t1==null?1:t1;const nh=Z[2]<1&&t1===1,nd=z0[2]<1&&!t0;
const k=t=>(nh?Math.min(1,(1-t)*L/(w*4)+.22):1)*(nd?Math.min(1,t*L/(w*4)+.22):1);
const ben=sd=>chay(t0,t1,t=>{let i=1;while(i<S.length-1&&S[i][3]<t)i++;const p=S[i];return at(t,sd,sd*day(p[4]*sd,p[5]*sd,w)*k(t));});
let a=ben(-1),b=ben(1);const e=at(t1),e0=at(t0),dx=Math.cos(e[2]*PI/180),dy=Math.sin(e[2]*PI/180),fx=Math.cos(e0[2]*PI/180),fy=Math.sin(e0[2]*PI/180);
if(kh)return muot(a)+muot(b.reverse(),1)+'Z';
const x1=nh?w*2:w,x0=nd?w*2:w;
return muot(a)+(nh?'L'+xy(e[0]+dx*x1,e[1]+dy*x1):muot([a[a.length-1],[a[a.length-1][0]+dx*x1,a[a.length-1][1]+dy*x1],[b[b.length-1][0]+dx*x1,b[b.length-1][1]+dy*x1],b[b.length-1]],1))+muot(b.slice().reverse(),1)
+(nd?'L'+xy(e0[0]-fx*x0,e0[1]-fy*x0):muot([b[0],[b[0][0]-fx*x0,b[0][1]-fy*x0],[a[0][0]-fx*x0,a[0][1]-fy*x0],a[0]],1))+'Z';}};
Object.defineProperty(T,'d',{get:()=>T.dai(-1,1)});Object.defineProperty(T,'v',{get:()=>T.vien(NET)});
return T;
}
function vay(T,t0,t1,hang,dt,cao){let o='';const r=Math.abs(hang[1]-hang[0])||.4;
for(let i=0,t=t0;t<t1;i++,t+=dt)hang.forEach((h,j)=>{if((i+j)%2)return;const a=T.at(t,h-r),b=T.at(t,h+r),m=T.at(t+dt*(cao||2),h);o+='M'+xy(a[0],a[1])+'Q'+xy(m[0],m[1])+' '+xy(b[0],b[1]);});
return o;}
function bung(T,t0,t1,dt,o0,o1,cg){let o='';for(let t=t0;t<t1;t+=dt){const a=T.at(t,o0),b=T.at(t,o1),m=T.at(t+dt*(cg||.5),(o0+o1)/2);o+='M'+xy(a[0],a[1])+'Q'+xy(m[0],m[1])+' '+xy(b[0],b[1]);}return o;}
function gai(T,ben,t0,t1,n,cao,nga){let o='';if(!TO)n=Math.ceil(n*.55);const dt=(t1-t0)/n;
for(let i=0;i<n;i++){const t=t0+i*dt,h=typeof cao==='function'?cao(i/(n-1||1)):cao;const a=T.at(t,ben*.72),b=T.at(t+dt*1.12,ben*.72),p=T.at(t+dt*(nga||1.5),ben,ben*h),m=T.at(t+dt*.35,ben,ben*h*.72),k=T.at(t+dt*1.0,ben,ben*h*.22);
o+='M'+xy(a[0],a[1])+'Q'+xy(m[0],m[1])+' '+xy(p[0],p[1])+'Q'+xy(k[0],k[1])+' '+xy(b[0],b[1])+'Z';}
return o;}
const _a=a=>a?' '+a:'';
const f=(d,c,a)=>`<path d="${d}" fill="${c}"${_a(a)}/>`;
const n=(d,c,w,a)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${s1(w * Math.min(1, TL + .1))}" stroke-linecap="round" stroke-linejoin="round"${_a(a)}/>`;
const tr=(x,y,r,c,a)=>{if(!TO&&r*TL<2.6)return'';const p=ap(x,y);return`<circle cx="${s1(p[0])}" cy="${s1(p[1])}" r="${s1(r * TL)}" fill="${c}"${_a(a)}/>`;};
const el=(x,y,a,b,c,r,t)=>{const p=ap(x,y),g=(r||0)*PI/180,u=ap(x+Math.cos(g),y+Math.sin(g)),k=Math.atan2(u[1]-p[1],u[0]-p[0])*180/PI;return`<ellipse cx="${s1(p[0])}" cy="${s1(p[1])}" rx="${s1(a * TL)}" ry="${s1(b * TL)}" fill="${c}"${Math.abs(k) > .5 && a !== b ? ` transform="rotate(${s1(k)} ${s1(p[0])} ${s1(p[1])})"` : ''}${_a(t)}/>`;};
const g=(s,a)=>`<g${_a(a)}>${s}</g>`;
const dat=(s,x,y,k,r,lat)=>`<g transform="translate(${s1(x)} ${s1(y)})${r ? ` rotate(${s1(r)})` : ''}${k && (k !== 1 || lat) ? ` scale(${lat ? -k : k} ${k})` : lat ? ' scale(-1 1)' : ''}">${s}</g>`;
const guong=(s,x)=>`<g transform="matrix(-1 0 0 1 ${2 * (x == null ? 200 : x)} 0)">${s}</g>`;
const dg=(c,x,y,s,st)=>{if(!CD)return s;const p=ap(x,y);return`<g class="lv-${c}" style="transform-origin:${s1(p[0])}px ${s1(p[1])}px${st ? ';' + st : ''}">${s}</g>`;};
const KF={};let KFN=0,KFM='';
const HAM={'!':'.12,.8,.3,1','~':'.3,1.6,.5,1','<':'.6,0,.9,.5','=':'0,0,1,1'};
const manhTay=(a,v)=>!CANH||a==='o'||(a==='r'&&Math.abs(v)>90)?v:a==='x'||a==='y'?v*1.35:a==='r'||a==='s'?v*1.25:1+(v-1)*1.3;
const dao=kb=>kb&&kb.replace(/([xrs])(-?)([\d.]+)/g,(m,a,d,v)=>a+(d?'':'-')+v);
function cc(x,y,s,kb,an){if(!kb)return s;if(!CD)return an?'':s;
if(MT&&MT[0]*MT[3]<MT[1]*MT[2])kb=dao(kb);
const kh=kb+(an?'#':'')+(CANH?'c':''),p=ap(x,y);
if(!KF[kh]){const L=kb.trim().split(/\s+/).map(t=>{const m=/^([\d.]+)(.*?)([!~<=]?)$/.exec(t),v={};m[2].replace(/([a-z])(-?[\d.]+)/g,(z,a,b)=>{v[a]=manhTay(a,+b);});return[+m[1],v,m[3]];}),co=a=>L.some(l=>[...a].some(z=>z in l[1]));
const d=[co('xy'),co('r'),co('s'),co('kwh'),an||co('o')],z=(v,a,m)=>v[a]==null?m:v[a];
const css=v=>{const k=z(v,'k',1),t=(d[0]?`translate(${z(v, 'x', 0)}px,${z(v, 'y', 0)}px)`:'')+(d[1]?`rotate(${z(v, 'r', 0)}deg)`:'')+(d[2]?`skewX(${z(v, 's', 0)}deg)`:'')+(d[3]?`scale(${+(k * z(v, 'w', 1)).toFixed(3)},${+(k * z(v, 'h', 1)).toFixed(3)})`:'');return(t?`transform:${t};`:'')+(d[4]?`opacity:${z(v, 'o', an ? 0 : 1)};`:'');};
KF[kh]='lvc'+(++KFN);
KFM+=`@keyframes ${KF[kh]}{`+L.map((l,i)=>{const e=L[i+1]&&HAM[L[i+1][2]];return`${+(l[0] * 1.25).toFixed(2)}%${i === L.length - 1 ? ',100%' : ''}{${css(l[1])}${e ? `animation-timing-function:cubic-bezier(${e})` : ''}}`;}).join('')+'}\n';}
return`<g class="lv-cc" style="transform-origin:${s1(p[0])}px ${s1(p[1])}px;--a:${KF[kh]}"${an ? ' opacity="0"' : ''}>${s}</g>`;}
const toe=(x,y,r,c,kb)=>CD?cc(x,y,f(q(`M${x},${y - r}Q${x + r * .12},${y - r * .12} ${x + r},${y}Q${x + r * .12},${y + r * .12} ${x},${y + r}Q${x - r * .12},${y + r * .12} ${x - r},${y}Q${x - r * .12},${y - r * .12} ${x},${y - r}Z`),c),kb,1):'';
const ct=s=>TO?s:'';
const vien=(ds,c)=>{ds=[].concat(ds);c=c||MUC;const tho=ds.filter(x=>typeof x==='string').join(''),hh=ds.filter(x=>typeof x!=='string');
if(!TO)return`<path d="${tho + hh.map(x => x.d).join('')}" fill="${c}" stroke="${c}" stroke-width="${NET * 1.7}" stroke-linejoin="round"/>`;
return(hh.length?`<path d="${hh.map(x => x.v).join('')}" fill="${c}"/>`:'')+(tho?`<path d="${tho}" fill="${c}" stroke="${c}" stroke-width="${NET * 1.9}" stroke-linejoin="round" transform="translate(.6 1.4)"/>`:'');};
const hop=P=>{let a=1e9,b=1e9,c=-1e9,d=-1e9;P.forEach(p=>{a=Math.min(a,p[0]);b=Math.min(b,p[1]);c=Math.max(c,p[0]);d=Math.max(d,p[1]);});return[a,b,c-a,d-b];};
function khoi(s,c,toi,sang,a,b,them){s=diem(s.s||s);const D=C(s),id='~k'+(DEM++);a=(a||12)*TL;b=(b||5)*TL;
if(!TO&&!toi&&!them)return f(D,c);
if(!TO&&!them){const[x0,y0,w,h]=hop(s);if(Math.max(w,h)<26)return f(D,c);const kx=Math.max(.72,1-a/(w||1)),ky=Math.max(.72,1-a*1.1/(h||1));return f(D,toi)+f(C(s.map(p=>{const z=[x0+(p[0]-x0)*kx,y0+(p[1]-y0)*ky];z.g=p.g;return z;})),c);}
return`<clipPath id="${id}"><path d="${D}"/></clipPath><g clip-path="url(#${id})">`+f(D,c)+(them&&them[0]?them[0]:'')
+(toi?f(D+C(s,-a,-a*1.1),toi,'fill-rule="evenodd"'):'')
+(sang&&TO?f(D+C(s,b,b*1.1),sang,'fill-rule="evenodd"'):'')+(them&&them[1]?them[1]:'')+'</g>';}
const cat=(d,s)=>{if(AVT&&(d===vongDia(166)||d===vongDia(168)||d===vongDia(170)))return'';const id='~k'+(DEM++);return`<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${s}</g>`;};
const _st=s=>s.split(' ').map(t=>{const p=t.split(':'),q=p[1].split('/');return`<stop offset="${p[0]}" stop-color="${q[0]}"${q[1] != null ? ` stop-opacity="${q[1]}"` : ''}/>`;}).join('');
const lg=(id,x1,y1,x2,y2,s)=>`<linearGradient id="~${id}" gradientUnits="userSpaceOnUse" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${_st(s)}</linearGradient>`;
const rg=(id,x,y,r,s,fx,fy)=>`<radialGradient id="~${id}" gradientUnits="userSpaceOnUse" cx="${x}" cy="${y}" r="${r}"${fx != null ? ` fx="${fx}" fy="${fy}"` : ''}>${_st(s)}</radialGradient>`;
const u=id=>`url(#~${id})`;
const lap=(x,y,r,c,a)=>dg('lap',x,y,f(q(`M${x},${y - r}Q${s1(x + r * .12)},${s1(y - r * .12)} ${x + r},${y}Q${s1(x + r * .12)},${s1(y + r * .12)} ${x},${y + r}Q${s1(x - r * .12)},${s1(y + r * .12)} ${x - r},${y}Q${s1(x - r * .12)},${s1(y - r * .12)} ${x},${y - r}Z`),c,a),`animation-delay:-${s1((x * 7 + y * 3) % 23 / 10)}s`);
const lon=(s,c,toi,sang,ben)=>{const T=ong(s);ben=ben||1;return{get d(){return T.d;},get v(){return T.v;},T,ve:f(T.d,c)+(toi?f(T.vach(.62*ben,.4,.02,.98),toi):'')+(sang?ct(f(T.vach(-.45*ben,.26,.08,.8),sang)):'')};};
const chum=(L,c,toi,sang,ben)=>L.map(s=>{const r=lon(s,c,toi,sang,ben);return vien(r)+r.ve;}).join('');
const bui=(L,c,toi,sang,ben)=>{const R=L.map(s=>lon(s,c,toi,sang,ben));if(!TO)return vien(R)+f(R.map(r=>r.d).join(''),c)+(toi?f(R.map(r=>r.T.vach(.62*(ben||1),.4,.02,.98)).join(''),toi):'');return vien(R)+R.map((r,i)=>(i?f(r.T.vien(NET*.42),MUC):'')+r.ve).join('');};
const soi=(s,c,w)=>{const T=ong(s);return(TO?f(T.vien(w||4),MUC):n(T.net(0),MUC,13))+(TO?f(T.d,c):n(T.net(0),c,6));};
const V=s=>ong(s).d;
const dia=(c,v,x,y,r)=>AVT?'':ct(tr(x||200,y||212,r||170,c,v?`stroke="${v}" stroke-width="7"`:''));
const vongDia=(r,x,y)=>{r=r||170;x=x||200;y=y||212;return`M${x - r},${y}C${x - r},${s1(y - r * .5523)} ${s1(x - r * .5523)},${y - r} ${x},${y - r}C${s1(x + r * .5523)},${y - r} ${x + r},${s1(y - r * .5523)} ${x + r},${y}C${x + r},${s1(y + r * .5523)} ${s1(x + r * .5523)},${y + r} ${x},${y + r}C${s1(x - r * .5523)},${y + r} ${x - r},${s1(y + r * .5523)} ${x - r},${y}Z`;};
const DAY=362,vongCat=r=>{if(!CANH)return vongDia(r);let o='';for(let i=0;i<40;i++){const t=i*PI/20;o+=(i?'L':'M')+xy(200+r*Math.cos(t),Math.min(DAY,212+r*Math.sin(t)));}return o+'Z';};
const trongDia=(s,y0,r,y1)=>{r=r||170;const a=Math.asin((y0-212)/r),b=y1?Math.asin((y1-212)/r):a,p=i=>{const t=PI-a-(PI-a-b)*i/8;return[200+(r+1)*Math.cos(t),Math.min(CANH?DAY:999,212+(r+1)*Math.sin(t))];};const P=[];for(let i=0;i<=8;i+=CANH?.5:1)P.push(p(i));return cat(vongCat(r),s)+n(muot(P),MUC,NET+2);};
const quaDia=(s,y0,r)=>cat(`M-80,-80L480,-80L480,${y0}L-80,${y0}Z`+vongCat(r||170),s);
const tron=(x,y,r,r2)=>{const P=[];for(let i=0;i<8;i++){const t=i*PI/4;P.push(s1(x+r*Math.cos(t))+','+s1(y+(r2||r)*Math.sin(t)));}return P.join(' ');};
const matTron=(x,y,a,b,c1,c2,r)=>dg('mat',x,y,el(x,y,a,b,MUC,r)+el(x,y+b*.06,a*.84,b*.84,c1,r)+el(x,y+b*.4,a*.62,b*.42,c2,r)+el(x,y+b*.04,a*.4,b*.5,MUC,r)+el(x-a*.3,y-b*.38,a*.32,b*.28,'#fff',r)+ct(tr(x+a*.34,y+b*.4,a*.15,'#fff')));
const may=(x,y,k,lat,c,toi,nv)=>bd(65,50,x,y,k,0,lat,()=>{const m=H('4,50* -30,44* 6,34 24,34 28,16 50,4 74,10 84,26 100,22 118,30 124,42 160,48* 120,56 60,56');
return vien(m)+khoi(m,c,toi,0,9)+ct(n(q('M40,38Q34,20 52,17Q70,17 69,32Q66,42 56,39Q51,35 56,30M92,46Q88,34 100,33Q110,34 108,42'),nv||MUC,4));});
function song(L,y1,c,toi,bot){const P=[],D=[];const N=L.length;let nx='';
L.forEach((w,i)=>{const[x,y,h]=w,a=Math.abs(h),s=h<0?-1:1;
const T=[[-.62,.04],[-.16,-.12],[-.06,-.52],[-.52,-.6,1],[-.14,-1.02],[.36,-.78],[.78,-.16]].map(p=>[x+s*a*p[0],y+a*p[1],p[2]]),Q=s>0?T:T.slice().reverse();
Q.forEach(q=>{const p=ap(q[0],q[1]);p.g=!!q[2];P.push(p);});
const k=(u,v)=>(x+s*a*u)+','+(y+a*v);
D.push(ong(`${k(-.5, -.61)},0 ${k(-.14, -.9)},${a * .13} ${k(.32, -.68)},${a * .1} ${k(.74, -.1)},0`));
nx+=`M${xy(x + s * a * .12, y - a * .56)}Q${xy(x + s * a * .02, y - a * .1)} ${xy(x + s * a * .36, y + a * .16)}M${xy(x + s * a * .34, y - a * .42)}Q${xy(x + s * a * .3, y - a * .1)} ${xy(x + s * a * .56, y + a * .1)}`;});
const e=ap(L[N-1][0]+Math.abs(L[N-1][2])*.8,y1),s0=ap(L[0][0]-Math.abs(L[0][2])*.7,y1);e.g=s0.g=false;const m={s:P.concat([e,s0])};const h=H(m.s);
return{h,ve:vien(h)+khoi(h,c,toi,0,10)+D.map(t=>f(t.d,bot)).join('')+ct(n(q(nx),bot,4,'opacity=".55"'))};}
const lua=(x,y,h,c1,c2,c3,lat,r)=>bd(0,0,x,y,h/100,r,lat,()=>{const a=H('0,0 -26,-10 -34,-34 -20,-58 -22,-78* -4,-66 2,-84 -2,-104* 22,-80 26,-56 34,-62* 36,-32 26,-10'),b=H('0,-3 -17,-12 -20,-30 -8,-46 -4,-62* 12,-46 20,-30 18,-12'),d=H('0,-5 -9,-13 -8,-24 1,-38* 10,-24 9,-12');
return dg('lua',0,0,vien(a)+f(a.d,c1)+f(b.d,c2)+ct(f(d.d,c3)));});
const nghich=p=>{if(!MT)return p;const[a,b,c,d,e,h]=MT,D=a*d-b*c,x=p[0]-e,y=p[1]-h;return[(d*x-c*y)/D,(a*y-b*x)/D];};
function longVu(x,y,g,d,w,m,cg){const r=g*PI/180,ux=Math.cos(r),uy=Math.sin(r),k=cg||0,P=(u,v)=>{const z=v+k*u*u;return s1(x+ux*d*u-uy*w*z)+','+s1(y+uy*d*u+ux*w*z);};
const h=H([P(0,-.45),P(.35,-.98),P(.78,-.84),P(1.02,.12)+'*',P(.74,.86),P(.32,.86),P(0,.45)].join(' '));
const td=C([P(0,0),P(.4,.16),P(.8,.1),P(1.02,.12)+'*',P(.74,.86),P(.32,.86),P(0,.45)].join(' ')),toi=f(td,m[1]);
return{h,m,td,get d(){return h.d;},get v(){return h.v;},gon:f(h.d,m[0])+toi,ve:(TO?f(no(h.s,NET*.42),MUC):'')+f(h.d,m[0])+toi+ct(f(V(`${P(.14, -.5)},0 ${P(.4, -.62)},${w * .16} ${P(.86, -.4)},0`),m[2]))};}
const hangLong=L=>vien(L)+(TO?L.map(l=>l.ve).join(''):f(L.map(l=>l.d).join(''),L[0].m[0])+f(L.map(l=>l.td).join(''),L[0].m[1]));
const manh=(k,fn)=>{const n0=NET;NET=n0*(TO?k:Math.max(k,.7));try{return fn();}finally{NET=n0;}};
function canhLon(c,x,y,k,r,lat,o){o=o||{};const e0=o.d||1;return bd(0,0,x,y,k,r,lat,()=>{
const L=ong('0,0,15 4,-60,16 44,-116,12 104,-156,8 172,-172,0'),hang=(N,t0,t1,g0,g1,d0,d1,w,m)=>{const R=[];for(let i=0;i<N;i++){const e=i/(N-1),p=nghich(L.at(t0+(t1-t0)*e,0));R.push(longVu(p[0],p[1],g0+(g1-g0)*e,(d0+(d1-d0)*e+26*Math.sin(PI*e))*e0,w,m,.3));}return hangLong(R);};
return hang(TO?o.n||9:6,.98,.12,-34,88,150,128,TO?23:32,c.w[0])+hang(TO?7:5,.9,.1,-26,92,96,88,TO?20:27,c.w[1])+(TO?hang(6,.8,.08,-16,96,50,52,15,c.w[2]):'')+vien(L)+f(L.d,c.a)+f(L.vach(.5,.5,0,1),c.d)+ct(f(L.vach(-.5,.26,.05,.95),c.l));});}
function canhGon(x,y,k,r,lat,m,p,tay,o){o=o||{};const e0=o.d||1;return bd(0,0,x,y,k,r,lat,()=>{
const L=ong('0,0,14 4,-60,15 44,-116,11 104,-156,7 172,-172,0'),hang=(N,t0,t1,g0,g1,d0,d1,w,c)=>{const R=[];for(let i=0;i<N;i++){const e=i/(N-1),q0=nghich(L.at(t0+(t1-t0)*e,0));R.push(longVu(q0[0],q0[1],g0+(g1-g0)*e,(d0+(d1-d0)*e+26*Math.sin(PI*e))*e0,w,[c[0],c[1],c[0]],.3));}return vien(R)+(TO?R.map(l=>l.gon).join(''):f(R.map(l=>l.d).join(''),c[0]));};
if(!TO)return hang(5,.98,.2,-34,80,150,126,36,m)+vien(L)+f(L.d,tay[0]);
return hang(o.n||7,.98,.14,-34,88,150,122,27,m)+manh(.6,()=>hang(6,.9,.1,-24,94,82,72,23,p))+vien(L)+f(L.d,tay[0])+f(L.vach(.5,.5,0,1),tay[1])+ct(f(L.vach(-.5,.26,.05,.95),tay[2]));});}
const lat2=(fn,x)=>fn(0)+bd(x==null?200:x,0,x==null?200:x,0,1,0,1,()=>fn(1));
const canhHoa=(x,y,k,r,c,toi)=>bd(0,0,x,y,k,r,0,()=>f(C('0,14* -11,2 -7,-11 2,-14 10,-6 9,5'),c)+ct(f(C('0,14* 1,2 3,-8 10,-6 9,5'),toi)));
const bongHoa=(x,y,k,r,c,toi,nh)=>bd(0,0,x,y,k,r,0,()=>{let s='';for(let i=0;i<5;i++)s+=bd(0,0,0,0,1,i*72,0,()=>f(C('0,0* -11,-8 -13,-20 -5,-26 0,-22* 5,-26 13,-20 11,-8'),c)+ct(f(C('0,-2* 2,-12 4,-20 13,-20 11,-8'),toi,'opacity=".55"')));
return s+tr(0,0,5.5,nh);});
const mayNen=(x,y,k,lat,c)=>ct(bd(65,50,x,y,k,0,lat,()=>f(C('0,50* 4,36 22,32 28,16 50,4 74,10 84,24 102,20 120,30 130,50*'),c)));
const ngoc=(x,y,r,c,id)=>{const p=ap(x,y),R=r*TL;return rg(id,s1(p[0]-R*.3),s1(p[1]-R*.35),s1(R*1.5),c,s1(p[0]-R*.35),s1(p[1]-R*.4))+tr(x,y,r+(TO?6:9),MUC)+tr(x,y,r,u(id))+ct(f(V(((MT&&MT[0]<0)?[[.7,-.1],[.45,-.6],[-.1,-.78]]:[[-.7,-.1],[-.45,-.6],[.1,-.78]]).map((v,i)=>s1(x+v[0]*r)+','+s1(y+v[1]*r)+','+(i===1?r*.13:0)).join(' ')),'#fff','opacity=".95"'));};
const mon=(s,c,d,l,a,b,them)=>{const h=H(s);return{h,ve:()=>khoi(h,c,d,l,a||8,b||5,them)};};
const chi=(s,c,d,l,ben,them)=>{const T=ong(s);ben=ben||1;return{h:T,T,ve:()=>f(T.d,c)+(TO||hop(T.S)[2]+hop(T.S)[3]>34?f(T.vach(.55*ben,.46,0,1),d):'')+ct(l?f(T.vach(-.55*ben,.2,.06,.94),l):'')+(them||'')};};
const nhom=(L,k)=>{L=L.filter(Boolean);const co=p=>{const b=hop(p.h.s||p.h.S);return Math.max(b[2],b[3])+(p.h.S?p.h.S[0][2]:0);};if(!TO)L=L.filter(p=>co(p)>=13);const n0=NET;let s=vien(L.map(p=>p.h));NET=n0*(k||.52);s+=L.map(p=>(TO||co(p)>36?vien(p.h):'')+p.ve()).join('');NET=n0;return s;};
const ngon=(s,w,c,ben)=>{const P=s.trim().split(/\s+/).map(v=>v.split(',').map(Number)),n=P.length,d=(a,b,k)=>{const x=b[0]-a[0],y=b[1]-a[1],l=Math.hypot(x,y)||1;return[a[0]-x/l*k,a[1]-y/l*k];};
const a=d(P[0],P[1],w*.8),b=d(P[n-1],P[n-2],w*.8),T=ong([[a[0],a[1],w*.45],...P.map((p,i)=>[p[0],p[1],i===n-1?w*.92:w]),[b[0],b[1],w*.42]].map(p=>p.map(s1).join(',')).join(' '));
return{h:T,T,ve:()=>f(T.d,c.f)+(TO||hop(T.S)[2]+hop(T.S)[3]>30?f(T.vach(.74*(ben||1),.3,0,.96),c.fd):'')};};
const tayNam=(c,x,y,k,r,lat,giau)=>bd(0,0,x,y,k,r||0,lat,()=>[giau&&ngon('16,-10 6,-22 -6,-30',6,c),mon('0,-24 14,-24 25,-12 28,6 24,24 8,30 -4,22',c.f,c.fd,c.fl,7,4),
ngon('-13,18 9,20',6,c),ngon('-16,7 10,8',6.6,c),ngon('-17,-5 10,-5',7,c),ngon('-15,-17 9,-18',7,c),!giau&&ngon('21,-6 16,-20 4,-28 -6,-28',6.4,c)]);
const tayDuoi=(c,x,y,k,r,lat,day,xoe)=>bd(0,0,x,y,k,r||0,lat,()=>{const d=day||1,e=xoe==null?1:xoe;
return[ngon(`22,${s1(13 * d)} 40,${s1(15 * d + 3 * e)} 50,${s1(15 * d + 5 * e)}`,5.4,c),mon(`-8,${s1(-10 * d)} 10,${s1(-16 * d)} 28,${s1(-17 * d)} 33,0 28,${s1(17 * d)} 10,${s1(16 * d)} -8,${s1(10 * d)}`,c.f,c.fd,c.fl,6,4),
ngon(`25,${s1(5 * d)} 46,${s1(6 * d + e)} 60,${s1(5 * d + 2 * e)}`,5.9,c),ngon(`25,${s1(-3.5 * d)} 48,${s1(-4 * d - e)} 64,${s1(-6 * d - e)}`,6.1,c),ngon(`23,${s1(-12 * d)} 44,${s1(-15 * d - 2 * e)} 58,${s1(-18 * d - 4 * e)}`,5.9,c),
ngon(`4,${s1(10 * d)} 16,${s1(20 * d)} 30,${s1(23 * d + 1)}`,5.8,c)];});
const tayNghieng=(c,x,y,k,r,lat)=>bd(0,0,x,y,k,r||0,lat,()=>[ngon('24,-9 50,-13 61,-13',5.4,c),ngon('24,-4 54,-6 67,-5',5.6,c),
mon('-8,-10 12,-14 30,-12 36,-2 32,10 12,13 -8,11',c.f,c.fd,c.fl,6,4),ngon('26,4 48,3 63,5',6.2,c),ngon('4,9 18,15 34,14',5.6,c)]);
const nhomTay=(L,mau,k)=>{L=L.filter(Boolean);if(!TO)return nhom(L,.4);const m0=MUC,n0=NET;let s=vien(L.map(p=>p.h));MUC=mau;NET=n0*(k||.34);s+=L.map(p=>vien(p.h)+p.ve()).join('');MUC=m0;NET=n0;return s;};
const HMAT='-39,-22 -39,4 -34,24 -19,41 0,50 19,41 34,24 39,4 39,-22 28,-44 0,-50 -28,-44';
function matNguoi(c,o){o=o||{};let s='';
s+=khoi(H(HMAT),c.f,c.fd,c.fl||'#fff6ec',7,4,[0,ct((o.bong===0?'':f(C('-44,-50 0,-60 44,-50 44,-16 30,-26 8,-20 0,-30 -10,-20 -32,-26 -44,-14'),c.fd,'opacity=".75"'))+el(-24,20,8.5,5,c.ho||'#ff9d8a',0,'opacity=".55"')+el(24,20,8.5,5,c.ho||'#ff9d8a',0,'opacity=".55"'))]);
const mt=lat=>bd(0,0,0,0,1,0,lat,()=>{const dx=(o.nx||0)*(lat?-1:1),my=o.may===0?'':f(V(o.mayS||'-7,-13,1.6 -19,-19,3.4 -34,-15,0'),c.may||MUC);
if(o.mat==='nham')return my+n(q('M-30,3Q-19,14 -8,5'),MUC,4.6)+ct(n(q('M-30,3L-36,-1M-25,8L-29,12'),MUC,3.4));
if(o.mat==='sac'){const D=C('-6,7* -14,-2 -25,-5 -36,-7* -30,6 -18,11');return my+f(C('-4,9* -12,-6 -26,-10 -42,-14* -36,2 -28,5 -34,-3* -24,-3 -12,2'),MUC)+cat(D,f(D,'#fffdf6')+tr(-20+dx,2,8,c.ma)+tr(-20+dx,3,3.6,MUC))+n(q('M-6,8Q-18,13 -30,7'),MUC,2.4)+tr(-22+dx,0,2.3,'#fff');}
if(o.mat==='lim'){const D=C('-6,8* -14,0 -27,-3 -38,-6* -33,8 -19,13');return my+cc(-24,5,f(C('-7,1* -15,-12 -30,-17 -47,-20* -37,-6 -26,-5 -14,-1'),c.r)+cat(D,f(D,'#fffdf6')+el(-21+dx,4,8.4,10,c.ma)+el(-21+dx,4,3.4,6,MUC))+f(C('-4,9* -12,-3 -27,-7 -47,-15* -39,2 -31,4 -37,-3* -26,-1 -13,3'),MUC)+n(q('M-7,9Q-19,16 -32,8'),MUC,2.4)+tr(-24+dx,3,2.3,'#fff'),lat?o.nhay:0);}
const D=C('-7,8* -11,-6 -21,-10 -32,-5* -32,8 -21,14');return my+f(C('-5,9* -10,-10 -22,-15 -38,-8* -34,-2 -33,8 -34,-1* -22,-9 -10,2'),MUC)+cat(D,f(D,'#fff')+el(-20+dx,3,9,11,c.ma)+el(-20+dx,8,6,5,c.ml||'#fff',0,'opacity=".6"')+el(-20+dx,3,4.2,6,MUC))+tr(-23+dx,-2,3,'#fff');});
s+=o.mat==='nham'?mt(0)+mt(1):dg('mat',0,4,mt(0)+mt(1));
s+=ct(n(q('M2,12Q-4,20 3,22'),c.fd2||c.fd,3))+(o.mieng||n(q('M-9,32Q0,38 10,31'),c.mo||MUC,3.6)+ct(n(q('M-4,41Q0,42 5,41'),c.fd,2.6)));
return s;}
const canhSen=(x,y,w,h,r,c,d,l)=>{const s=bd(0,0,x,y,1,r,0,()=>{const P=`0,0 ${-w * .7},${-h * .12} ${-w},${-h * .45} ${-w * .62},${-h * .78} 0,${-h}* ${w * .62},${-h * .78} ${w},${-h * .45} ${w * .7},${-h * .12}`,h0=H(P),m=C(`0,-4 ${w * .5},${-h * .2} ${w * .78},${-h * .5} ${w * .5},${-h * .78} 0,${-h}* ${w * .12},${-h * .5}`),sg=V(`${-w * .5},${-h * .2},0 ${-w * .62},${-h * .5},${w * .1} ${-w * .28},${-h * .82},0`);
return{h:h0,m:f(h0.d,c)+f(m,d)+ct(f(sg,l))};});return{h:s.h,ve:()=>s.m};};
const diaToi=(c1,c2,v,x,y)=>CANH?'':TO?rg('dt',x||200,y||200,190,`0:${c1} 1:${c2}`)+tr(200,212,170,u('dt'),`stroke="${v}" stroke-width="7"`):tr(200,212,172,c2,`stroke="${v}" stroke-width="12"`)+cat(vongDia(166),tr(x||200,y||200,104,c1));
const HINH={};HINH.dragon=[];
const RM={
0:{a:'#2bb5a6',d:'#157a80',e:'#0f6570',l:'#8df0d2',g:'#ffd34d',gd:'#d98f1f',k:'#0b2b33',m:'#ff7a45',md:'#d23c2f',ml:'#ffc46a',nc:'#2c86c9',nd:'#1a5a9c',ns:'#d8f6ff'},
1:{a:'#5ed69a',d:'#23997a',e:'#157463',l:'#c4fbc6',b:'#fff2bd',bd:'#eec27a',k:'#0d3330',m:'#ff7a45',md:'#d23c2f',ml:'#ffc46a'},
2:{a:'#3aa3e8',d:'#1d64b4',e:'#154a8c',l:'#9be4ff',b:'#f4fcff',bd:'#a9d3ea',h:'#fff',m:'#ff8a5c',md:'#d64a3c',ml:'#ffd0a0',k:'#0b2342',n1:'#17a2a0',n2:'#0d6c7c',n3:'#0a4d60',bot:'#eafffb'},
3:{a:'#a5d27c',d:'#5b9d5c',e:'#3f7a4a',l:'#e6fbb4',b:'#fff6d8',bd:'#ecc98d',m:'#ff8a3c',md:'#cf4a24',ml:'#ffd07a',k:'#1c2f1c',g:'#ffd34d',gd:'#d9901c'},
4:{a:'#2cc27f',d:'#128058',e:'#0b5f45',l:'#9ff5b9',b:'#fff3b8',bd:'#e5b95c',h:'#fff0c0',hd:'#d99b46',hl:'#fff',m:'#ffb52e',md:'#e0701c',ml:'#ffe68a',v:'#ffd23e',k:'#0a2a22',c:'#d8352c',cd:'#9c1b22',cl:'#ff7a5c',g:'#ffd34d',gd:'#d08a18'},
6:{a:'#f2a531',d:'#c0661c',e:'#8f4315',l:'#ffdc7a',b:'#fff4cf',bd:'#e3b56a',h:'#fff3c9',hd:'#d99b46',hl:'#fff',m:'#e23b3b',md:'#98203a',ml:'#ff8d64',v:'#ffe04a',k:'#2a1420',w1:'#2563d0',w2:'#173f94',w3:'#6fa8ff',x1:'#5aa6ff',x2:'#2b6fd6',x3:'#bfe0ff',y1:'#ffd257',y2:'#d98f22',y3:'#fff0ae'},
7:{a:'#2f8fe6',d:'#1c59b8',e:'#154392',l:'#93d8ff',b:'#fff3cf',bd:'#e2b878',h:'#ffd766',hd:'#cf8f2a',hl:'#fff6d0',m:'#22c3b0',md:'#127c86',ml:'#a6f7dd',v:'#ffd23e',k:'#0b2148',hoa:'#ff8fb1',hd2:'#e25c88'},
8:{a:'#ffc02e',d:'#dd8317',e:'#a9570f',l:'#fff0a0',b:'#fff6d6',bd:'#f0c377',h:'#fff3cf',hd:'#e0a955',hl:'#fff',m:'#e0312f',md:'#941a35',ml:'#ff8d5c',v:'#ff9d1e',k:'#3a1410'},
9:{a:'#22b3bd',d:'#12699f',e:'#143f7d',l:'#a5fff0',b:'#ffeeb3',bd:'#e5ab4e',h:'#ffd75e',hd:'#d18a24',hl:'#fffbe0',m:'#ff5b45',md:'#b01f4c',ml:'#ffc75a',v:'#ffe14d',k:'#0c1636'},
5:{a:'#d9713a',d:'#a3452c',e:'#6f2a22',l:'#ffab6a',b:'#ffe6b5',bd:'#e0a45e',h:'#ffdf8a',hd:'#d18f35',hl:'#fff6d2',m:'#1fa08e',md:'#0f6b69',ml:'#7be0c2',v:'#ffd23e',k:'#2a1213'}
};
const gacRong=(L,c,xa)=>{const S=L.map(v=>ong(v)),m=xa?[c.hd,c.k,c.h]:[c.h,c.hd,c.hl||'#fffdf0'];return vien(S)+S.map(t=>f(t.d,m[0])+ct(xa?f(t.vach(-.45,.3,.06,.9),m[2]):f(t.vach(.5,.5,.1,1),m[1])+f(t.vach(-.5,.24,.08,.85),m[2]))).join('');};
function dauRong(c,o){
o=o||{};
const tren=H('62,222 50,206 52,188 68,174 90,171 110,175 128,166 146,145 170,130 202,126 232,138 250,166 246,204 226,234 200,246 182,234* 168,216 148,212 128,224 111,215 94,213 78,228');
const ham=H('190,228* 172,241 144,247 120,245 98,235* 85,247 95,264 124,275 160,271 196,254 224,226');
const may=H(o.hien?'128,157* 138,140 160,128 188,123 214,112 246,78* 236,122 210,141 180,141 154,147':'122,170* 130,146 154,128 186,122 210,106 242,68* 232,118 208,142 178,146 152,155');
const mat='134,177* 144,154 170,143 198,152* 190,173 164,184';
const ma=H('200,238* 224,232 246,240 288,272* 244,266'),ma2=H('226,214* 250,206 272,212 320,236* 268,240');
const tai=H('222,152* 246,134 276,134 326,110* 300,156 262,172 232,172');
const H0=!!(CD&&o.ham);let s=vien([ma,ma2,tai])+khoi(ma2,c.m,c.md,c.ml,0,6)+khoi(ma,c.m,c.md,c.ml,0,6);
s+=khoi(tai,c.a,c.d,c.l,6,5)+f(C('238,156* 262,147 304,128* 280,153 254,164'),c.e);
s+=H0?cc(200,232,vien(ham),o.ham)+vien([tren,may]):vien([tren,ham,may]);
{const hong=f(C('84,206 180,212 194,234 166,250 116,252 90,238'),'#5a0f1f'),luoi=f(C('184,236* 162,222 138,222 120,232 108,230 118,244 142,250 166,248'),'#ff6b6b')+ct(n(q('M174,236Q148,228 126,238'),'#c93b4d',3)),rt='M80,220Q82,240 91,251Q98,234 100,214ZM126,221Q128,235 133,243Q140,231 142,213Z',rd='M106,247Q106,234 109,226Q116,236 119,248ZM152,248Q153,238 157,231Q163,238 165,244Z',hm=()=>khoi(ham,c.a,c.d,0,6)+f(C('190,232* 168,247 140,254 116,252 98,240* 104,257 128,261 160,257'),c.b);
s+=H0?hong+cc(200,232,hong+luoi+f(q(rd),'#fffdf2')+hm(),o.ham)+f(q(rt),'#fffdf2'):hong+luoi+f(q(rt+rd),'#fffdf2')+hm();}
s+=khoi(tren,c.a,c.d,c.l,11,6);
s+=cc(96,184,bui(['98,180,5 110,158,9 130,142,8 150,106,0','90,182,8 72,158,15 74,130,13 94,104,9 88,58,0'],c.m,c.md,c.ml),o.mao);
s+=f(C('54,206 60,188 78,177 100,181 104,195 88,205 72,219'),c.l)+el(76,196,9.5,6.5,c.e,-30);
const M=C(mat);
s+=cc(165,170,dg('mat',165,166,f(no(mat,5),MUC)+cat(M,f(M,'#fffbe8')+tr(163,164,18,'#d97c14')+tr(163,167,14,c.v)+el(161,164,5.5,15,MUC)+f(q('M128,140L202,140L202,154Q160,146 130,170Z'),'rgba(60,20,10,.3)'))+tr(170,157,5.2,'#fff')+tr(154,173,2.6,'#fff')),o.nheo);
s+=khoi(may,c.m,c.md,c.ml,7,5);
s+=ct(f(V('204,228,2 224,216,4 226,196,4 208,184,1'),c.d)+n(q('M116,188Q124,192 132,188M110,198Q120,204 130,200'),c.d,3.5));
return s;
}
function thanRong(T,c,t0,t1,bb,dv){
let s=f(T.dai(-1,1,t0,t1),c.a)+f(T.dai(-1*bb,-.42*bb,t0,t1),c.d)+ct(f(T.dai(.02*bb,.2*bb,t0,t1),c.l,'opacity=".55"'));
s+=ct(n(vay(T,t0+dv*.5,t1-dv,[-.72,-.46,-.2,.06].map(x=>x*bb),dv,1.5),c.e,2.6,'opacity=".5"'));
return s+f(T.dai(.3*bb,1*bb,t0,t1),c.b)+f(T.dai(.74*bb,1*bb,t0,t1),c.bd)+ct(n(bung(T,t0,t1,dv,.32*bb,.98*bb,.5),c.bd,4));
}
function banChan(c,x,y,k,r,lat){return bd(0,0,x,y,k,r||0,lat,()=>manh(TL<.75?.78:1,()=>{
const N=['20,-4,11 44,-6,12.5 62,8,10.5','-10,6,12 -32,20,14 -42,46,11.5','14,6,12 35,24,14 38,50,11.5','2,10,13 1,40,15 -3,66,12'].map(s=>ong(s)),U=['56,2,9.5 78,12,9 82,42,0','-40,40,10.5 -56,62,10 -50,98,0','38,44,10.5 52,68,10 44,102,0','-2,60,11 -10,88,10.5 6,122,0'].map(s=>ong(s));
const m=H('-22,-22 0,-28 22,-22 28,0 18,20 0,26 -18,20 -28,0');
return vien(U)+U.map(t=>f(t.d,c.h||'#fff3d0')+f(t.vach(.5,.45,0,1),c.hd||'#d9a860')).join('')+vien(N.concat([m]))+N.map(t=>ct(f(t.vien(NET*.5),c.k))+f(t.d,c.a)+f(t.vach(.6,.4,0,1),c.d)+ct(f(t.vach(-.5,.24,.24,.9),c.l))).join('')+f(m.d,c.a)+ct(f(C('-14,-16 2,-22 12,-14 4,-4 -10,-2'),c.l));}));}
const vienDan=(T,a,b)=>{const B=v=>Array.from({length:9},(_,i)=>{const x=a+(b-a)*i/8,g=T.at(x)[2]*PI/180;return T.at(x,v,v*day(-Math.sin(g)*v,Math.cos(g)*v,NET)*i/8);});return f(muot(B(-1))+muot(B(1).reverse(),1)+'Z',MUC);};
function chanRong(c,s,x,y,k,r,lat,chum){const T=ong(s),L=chum?bd(0,0,chum[0],chum[1],chum[3]||1,chum[2],0,()=>bui(['0,6,7 18,12,9 34,4,6 50,8,0','0,-6,7 20,-8,9 34,-22,6 52,-24,0'],c.m,c.md,c.ml)):'';
if(chum&&chum[4]){
const n0=chum[4];return L+vienDan(T,n0-.2,n0)+f(T.vien(NET,n0,1),MUC)+(TO?f(T.vien(3.4,0,n0+.04),c.e):f(T.vien(4,0,n0),MUC))+f(T.d,c.a)+f(T.vach(.6,.4,.1,1),c.d)+ct(f(T.vach(-.52,.2,.16,.92),c.l)+n(vay(T,.1,n0+.2,[-.62,-.2,.2,.62],.085,1.5),c.e,2.6,'opacity=".5"'))+banChan(c,x,y,k,r,lat);}
return L+vien(T)+f(T.d,c.a)+f(T.vach(.55,.45,0,1),c.d)+ct(f(T.vach(-.5,.26,.1,.9),c.l))+banChan(c,x,y,k,r,lat);}
const voTrung=(c,d)=>{
const m=H('106,152* 100,128 110,92 134,58 168,36 202,34 238,54 266,88 282,126 284,150* 262,136* 246,158* 222,138* 200,164* 176,140* 154,160* 132,138*');
return vien(m)+khoi(m,c.a,0,c.l,16,9,[f(C('216,30 262,80 268,120 262,170 300,170 300,60'),c.d)+ct(n(q('M150,84Q164,104 180,84Q196,104 212,82Q226,100 240,80Q250,96 266,86M122,122Q138,142 156,120Q174,142 192,118Q212,140 230,116Q246,136 268,116'),c.e,5,'opacity=".75"'))])+ct(el(150,74,9,15,'#fff',32,'opacity=".8"'));};
HINH.dragon[0]=k=>{
const c=RM[0];MUC=c.k;let s=dia('#d5f3ea','#8fd6c6')+cat(vongDia(166),el(92,304,44,22,'#1a5a9c')+el(314,304,44,22,'#1a5a9c'));
s+=bd(200,392,200,380,.81,0,0,()=>{let s='';
const lo=H('97,214* 99,166 116,126 150,100 200,90 250,100 284,126 301,166 304,214* 200,250');
s+=vien(lo)+rg('a',200,200,100,'0:#ffbf52 .5:#e8622f/.8 1:#0d2f3a/0')+f(lo.d,'#0d2f3a')+cat(lo.d,tr(200,206,104,u('a')));
s+=cc(158,178,matTron(158,178,27,31,'#c26a10','#ffd84d'),'0 9 10x-5y-4 13x-5y-4 14.5x6y-3 19x6y-3 21 40')+cc(242,178,matTron(242,178,27,31,'#c26a10','#ffd84d'),'0 9 10x-5y-4 13x-5y-4 14.5x6y-3 19x6y-3 21 40');
s+=cc(286,140,dg('nap',286,140,bd(200,150,210,112,1,9,0,()=>lua(204,44,66,c.md,c.m,c.ml,0,-4)+voTrung(c))),'0 7r2 9.5r20y-8! 12r16y-6 14r-3! 15.5r3 17 30r6 33 40');
const v=H('94,206* 120,190* 146,216* 172,194* 200,222* 228,194* 254,216* 280,190* 306,206* 310,240 298,284 268,322 226,342 200,344 172,342 130,322 102,284 90,240');
s+=vien(v)+khoi(v,c.a,0,c.l,20,9,[f(C('250,190 284,240 272,290 226,330 170,352 260,380 330,320 330,190'),c.d)+ct(n(q('M86,246Q112,278 138,248Q164,280 190,250Q216,282 242,248Q266,278 292,246M102,294Q126,320 152,292Q178,324 204,294Q230,322 256,292Q276,312 300,286'),c.e,5.5,'opacity=".7"'))]);
s+=ct([[116,250,5],[138,226,4],[170,268,6],[128,302,4],[214,318,5],[224,262,4]].map(p=>tr(p[0],p[1],p[2],c.g)).join('')+el(116,226,6,12,'#fff',20,'opacity=".7"'));
return s;});
s+=trongDia(song([[78,318,-56],[150,326,52],[262,330,-52],[330,318,56]],400,c.nd,'#12457c',c.ns).ve+song([[44,344,40],[112,352,46],[196,358,46],[280,354,-46],[352,342,-42]],400,c.nc,c.nd,'#fff').ve,300);
return s+lap(66,128,15,c.g)+lap(338,150,12,c.g)+lap(322,92,8,c.g);
};
HINH.dragon[1]=k=>{
const c=RM[1],v=RM[0];MUC=c.k;let s=dia('#eefbd8','#b9e08f');
s+=bd(200,390,197,390,.905,0,0,()=>{let s='';
const duoi=ong('262,346,6 300,348,24 346,322,23 354,278,15 326,250,9 340,214,0'),ld=ong('326,252,4 322,232,9 336,214,7 340,186,0');
s+=vien([duoi,ld])+f(ld.d,c.m)+f(ld.vach(-.3,.35,.1,.85),c.ml)+f(duoi.d,c.a)+f(duoi.vach(.55,.45,0,.95),c.d);
const v1=H('200,284 270,290 322,308 336,336 308,364 250,380 190,382 126,372 82,350 74,320 106,294 150,285'),v2=H('204,234 258,240 292,260 296,288 264,310 208,318 152,312 118,292 114,264 146,242');
const hoa=(L,m)=>ct(L.map(p=>el(p[0],p[1],p[2],p[2]*.55,m,p[3]||0)).join(''));
s+=vien(v1)+khoi(v1,c.a,c.d,c.l,18,8,[0,hoa([[112,330,15,20],[158,350,17,8],[212,356,17],[264,350,15,-10],[304,332,11,-26]],c.e)]);
s+=vien(v2)+khoi(v2,c.d,c.e,0,0,6);
const co=ong('196,186,33 208,226,35 202,280,38 202,304,38');
s+=vien(co)+f(co.d,c.a)+f(co.dai(-.2,1),c.b)+f(co.dai(-1,-.62),c.d)+ct(n(bung(co,.2,1,.16,-.18,.97,.3),c.bd,5));
const v2t=H('112,262 150,280 206,286 262,278 296,264 294,292 262,312 208,320 152,314 116,294');
s+=vien(v2t)+khoi(v2t,c.a,c.d,c.l,13,8,[0,hoa([[142,290,13,14],[190,300,15,4],[240,298,14,-6]],c.e)]);
const d=H('186,96 238,102 278,128 288,166 264,196 214,212 160,212 110,198 90,170 96,130 136,102');
return s+cc(200,214,dg('dau',200,214,vien(d)+khoi(d,c.a,c.d,c.l,14,7,[0,f(C('92,186 130,177 176,185 230,179 288,176 270,232 100,232'),c.b)+f(C('300,150 278,186 240,206 190,216 300,230'),c.bd)])
+matTron(134,154,24,28,'#7a3d12','#ffb52e')+matTron(222,152,26,30,'#7a3d12','#ffb52e')
+ct(el(104,184,13,8,'#ff9d8a',0,'opacity=".85"')+el(258,184,14,8,'#ff9d8a',0,'opacity=".85"')+el(168,173,3.4,4.6,c.e)+el(186,173,3.4,4.6,c.e))
+n(q('M152,187Q166,201 180,189Q194,201 210,185'),MUC,6)+dg('luoi',176,196,f(V('179,190,0 178,199,3.8 174,213,3.4 180,226,3'),'#e23b4e')+n(q('M180,224Q174,234 164,234M180,224Q184,236 194,238'),'#e23b4e',5))
+bd(200,150,190,106,.74,-9,0,()=>lua(204,44,74,v.md,v.m,v.ml,0,-4)+voTrung(v))),'0 8r-7x-4 12r-7x-4 15.5r8x5! 20r8x5 24r-3 32');});
return s+lap(58,128,13,'#ffc93d')+lap(342,150,10,'#ffc93d');
};
function dauGiao(c){
const tren=H('70,216 54,202 56,184 74,172 98,172 118,168 134,148 156,124 188,110 222,114 250,134 264,166 258,204 240,232 218,238 196,218* 170,226 142,222 116,228 92,228');
const ham=H('200,220* 182,244 150,254 118,252 92,232* 84,246 96,264 126,275 166,270 206,254 234,226');
const tai=H('232,150* 262,116 316,92* 306,122 338,134* 308,152 322,180* 280,178 246,186');
let s=vien(tai)+khoi(tai,c.m,c.md,c.ml,9,6)+ct(n(q('M246,160Q274,136 304,108M250,166Q284,150 322,138M252,174Q280,168 308,174'),c.md,5));
s+=vien([tren,ham])+f(C('88,218 190,206 204,226 178,250 118,256 90,240'),'#5a0f2a')+f(C('186,238* 160,228 134,230 112,244 126,256 162,254'),'#ff7f86');
s+=f(q('M100,224Q102,240 110,248Q117,236 118,224Z'),'#fff');
s+=khoi(ham,c.a,c.d,0,7)+f(C('174,247* 148,256 118,255 92,240* 102,262 130,268 158,262'),c.b);
s+=khoi(tren,c.a,c.d,c.l,13,8,[0,ct([[226,186,7],[240,164,5],[212,206,5]].map(p=>tr(p[0],p[1],p[2],c.d)).join(''))]);
s+=ct(f(C('195,219* 210,212 224,222 219,240 208,244 199,234'),c.a));
s+=bui(['104,176,5 116,154,8 134,138,6 150,112,0','94,178,7 80,152,12 88,126,9 80,92,0'],c.m,c.md,c.ml);
s+=el(78,194,7,5,c.e,-30)+ct(el(196,206,15,9,'#ff9aa0',-8,'opacity=".75"'));
s+=matTron(176,164,25,30,'#1b4f9c','#58d6ff')+n(q('M146,146Q158,124 190,128'),MUC,8);
return s;
}
HINH.dragon[2]=k=>{
const c=RM[2];MUC=c.k;let s=dia('#ffe9cf','#ffc890');
s+=ct(tr(276,128,46,'#ffd27a')+tr(276,128,34,'#ffe6a6'));
s+=trongDia(song([[60,304,48],[150,300,44],[236,304,-44],[312,330,-40]],400,c.n2,c.n3,c.bot).ve,306);
let th='';
const du=ong('292,352,16 316,312,15 330,272,12 334,232,8'),va=H('332,242* 304,224 296,186 304,150* 322,188 334,196 350,172 380,150* 378,190 362,228');
th+=vien([va,du])+khoi(va,c.m,c.md,c.ml,9,6)+ct(n(q('M330,236Q314,206 308,168M338,234Q348,206 370,172'),c.md,5))+f(du.d,c.a)+f(du.vach(.6,.4,0,1),c.d);
const T=ong('150,196,30 176,150,34 226,126,38 272,150,40 284,212,40 256,276,38 214,340,34'),gv=gai(T,-1,.16,.92,7,t=>34-12*Math.abs(t-.4),1.35);
s+=quaDia(th+vien([gv,T])+f(gv,c.m)+ct(f(gai(T,-1,.165,.9,7,15,1.1),c.ml))+f(T.d,c.a)+f(T.dai(.1,1),c.d)+f(T.dai(.42,1),c.b)+f(T.dai(.78,1),c.bd)+n(bung(T,.06,.95,.075,.44,.97,.45),c.bd,TO?4.5:7)+ct(f(T.vach(-.62,.16,.12,.9),c.l)+n(vay(T,.2,.92,[-.36,-.1,.16],.07,1.5),c.d,3.4)),300);
s+=cc(190,200,dg('dau',178,180,bd(228,200,172,178,.84,4,0,()=>dauGiao(c))),'0 8y9r3 11.5y-16r-9! 18y-13r-6 25y5r2 34');
s+=trongDia(song([[36,346,46],[112,352,54],[206,358,48],[292,352,-50],[366,344,-46]],400,c.n1,c.n2,'#fff').ve,318);
s+=ct([[60,268,8],[84,246,5],[300,262,6],[322,216,4],[196,262,6],[172,284,8]].map(p=>tr(p[0],p[1],p[2]+3,c.k)+tr(p[0],p[1],p[2],c.bot)).join(''));
return s;
};
const vuotNga=(L,c)=>{const V0=L.map(p=>bd(0,0,p[0],p[1],1,p[2]||0,0,()=>H('-9,-14* 9,-14* 10,6 1,25* -9,7')));return vien(V0)+V0.map(h=>f(h.d,'#fff3d0')).join('');};
HINH.dragon[3]=k=>{
const c=RM[3];MUC=c.k;return dia('#fdf0d2','#f0cf8e')+bd(200,396,200,382,.88,0,0,()=>{let s='';
const vay3=(L,w)=>ct(n(q(L.map(p=>`M${p[0] - w},${p[1] - w * .5}Q${p[0]},${p[1] + w} ${p[0] + w},${p[1] - w * .5}`).join('')),c.e,3.4,'opacity=".7"'));
const D=ong('262,350,20 316,362,23 358,336,20 368,288,16 350,250,12 322,246,8'),gd=gai(D,1,.2,.96,8,x=>17-7*x,1.4);
s+=bui(['326,248,6 300,246,12 292,216,10 304,190,0','324,244,6 318,222,12 330,196,10 324,166,0','330,244,6 346,220,10 360,206,7 366,180,0'],c.m,c.md,c.ml)+vien([gd,D])+f(gd,c.m)+thanRong(D,c,0,1,-1,.075);
const th=H('150,216 196,190 246,204 288,250 304,310 282,352 222,356 188,338 172,292'),du=H('226,284 262,262 300,280 316,320 298,356 250,364 222,340'),sl=ong('214,196,8 262,214,10 294,256,10 306,306,8'),gl=gai(sl,-1,.04,.98,7,22,1.35);
s+=vien([gl,th])+f(gl,c.m)+ct(f(gai(sl,-1,.05,.97,7,14,1.1),c.ml))+khoi(th,c.a,c.d,c.l,16,7,[0,f(C('140,220 178,214 200,250 206,310 192,356 140,350'),c.b)+n(q('M150,250Q176,262 202,250M150,274Q180,286 206,274M154,298Q184,310 208,298M160,322Q184,334 208,322'),c.bd,TO?5:7)+vay3([[238,226],[262,246],[232,250],[254,268]],11)]);
const bs=H('208,346 236,336 268,342 278,360 262,372 216,374 198,362');
s+=vuotNga([[218,370,10],[240,372,0],[262,369,-10]],c)+vien([du,bs])+khoi(du,c.a,c.d,c.l,14,7,[0,vay3([[252,290],[276,298],[262,314],[288,320],[246,330],[274,338]],11)])+khoi(bs,c.a,c.d,c.l,7,5)+ct(n(q('M229,360L228,372M251,360L252,371'),c.k,4));
const qc=H(tron(84,348,50));
s+=vien(qc)+khoi(qc,c.g,c.gd,'#fff3b0',13,7,[0,n(q('M84,296Q52,346 84,398M84,296Q116,346 84,398M32,348Q84,316 136,348M32,348Q84,382 136,348'),c.md,TO?5:8)]);
const c1=ong('166,250,22 128,266,19 104,290,17'),b1=H('76,288 96,276 122,282 130,298 118,312 86,314 70,304');
s+=vuotNga([[82,311,14],[101,315,2],[120,310,-12]],c)+vien([c1,b1])+f(c1.d,c.a)+f(c1.vach(.6,.4,0,1),c.d)+khoi(b1,c.a,c.d,c.l,7,5)+ct(n(q('M92,301L91,313M110,301L111,312'),c.k,4));
const c2=ong('200,232,14 190,292,23 184,344,20'),b2=H('152,350 178,340 206,346 214,362 202,376 160,378 144,366');
s+=vuotNga([[160,374,12],[180,377,0],[201,373,-12]],c)+vien([c2,b2])+f(c2.d,c.a)+f(c2.vach(.6,.4,0,1),c.d)+f(c2.vach(-.6,.24,.1,.95),c.l)+vay3([[184,292],[194,312],[180,326]],10)+khoi(b2,c.a,c.d,c.l,7,5)+ct(n(q('M170,364L169,377M191,364L192,376'),c.k,4));
s+=cc(180,210,dg('dau',180,210,bd(180,140,176,134,1.06,-5,0,()=>{let s='';
s+=lat2(()=>bui(['116,196,12 88,218,18 62,214,11 38,232,0','104,164,14 66,180,21 36,166,12 8,180,0','104,128,13 66,128,20 42,108,12 12,112,0','142,214,10 124,238,16 104,246,10 88,268,0'],c.m,c.md,c.ml),178);
s+=bui(['162,218,9 150,250,15 138,270,9 134,296,0','194,218,9 206,250,15 218,270,9 222,296,0','178,220,10 176,254,17 182,282,10 176,310,0'],c.m,c.md,c.ml);
s+=lat2(()=>{const t=H('116,106* 92,82 58,72 34,46* 36,92 62,122 104,134*');return vien(t)+khoi(t,c.a,c.d,c.l,7,5)+ct(f(C('110,112* 86,96 60,84 46,68* 50,96 72,116 104,126*'),'#f2a07a'));},178);
s+=bui(['158,76,8 140,52,14 136,28,10 116,4,0','198,76,8 216,52,14 220,28,10 240,4,0','178,78,10 168,46,17 184,18,12 176,-16,0'],c.m,c.md,c.ml);
const h1=H('178,60 220,66 248,92 254,130 244,164 236,196 212,222 178,230 144,222 120,196 112,164 102,130 108,92 136,66');
s+=vien(h1)+khoi(h1,c.a,c.d,c.l,14,7,[0,vay3([[178,86],[160,98],[196,98],[178,110],[118,158],[238,158]],10)]);
s+=f(C('130,186* 178,204 226,186* 216,212 178,222 140,212'),'#5a0f1f')+f(C('154,212 178,202 202,212 178,222'),'#ff7f7a')+f(q('M150,214Q152,204 156,200Q162,206 163,217ZM206,214Q204,204 200,200Q194,206 193,217Z'),'#fff');
s+=matTron(140,124,23,26,'#7a3a10','#ffb52e')+matTron(216,124,23,26,'#7a3a10','#ffb52e');
s+=f(q('M128,186Q131,204 139,212Q146,200 147,188ZM228,186Q225,204 217,212Q210,200 209,188Z'),'#fff',`stroke="${c.k}" stroke-width="3"`);
const mo=H('178,150 190,138 208,138 220,150 236,164 240,184 226,196 208,190 194,198 178,192 162,198 148,190 130,196 116,184 120,164 136,150 148,138 166,138');
s+=vien(mo)+khoi(mo,c.l,'#a9cf7c','#fbffdf',9,5,[ct(n(q('M178,190L178,176M128,178Q136,186 146,182M228,178Q220,186 210,182'),c.e,4))])+el(156,158,9,6.5,c.k,24)+el(200,158,9,6.5,c.k,-24)+ct(n(q('M168,136Q178,130 188,136M170,124Q178,119 186,124'),c.d,4));
s+=lat2(()=>{const h=H('90,84* 114,70 140,80 158,102* 134,96 110,100');return vien(h)+khoi(h,c.m,c.md,c.ml,4,3);},178);
s+=lat2(()=>soi('132,176,1.5 118,170,4.5 92,166,5.5 66,196,5 40,190,4.5 14,214,0','#fff3d0',5),178);
return s;})),'0 6r8 9r-9! 12r9 15r-9! 18r7 22 40');
return s;})+lap(350,128,11,c.gd)+lap(40,262,9,c.gd);
};
HINH.dragon[4]=k=>{
const c=RM[4];MUC=c.k;return dia('#ffe9d6','#f5c08f')+bd(200,392,211,377,.93,0,0,()=>{let s='';
const R=66,y0=116,b=94,W=[23,24,25,25,25,25,25,25,25,25,25,25,25,24,24,24,23,23];
let sp='112,112,22 ',i=0;for(let a=.25;a<=4.51;a+=.25){const t=a*PI;sp+=`${204 - R * Math.cos(t)},${y0 + b * a / 2 + 14 * Math.sin(t)},${W[i++]} `;}
const T=ong(sp+'236,354,22 266,372,20 300,382,17 334,372,14 358,346,10 360,314,7 348,296,4'),ta=a=>T.tai(1+(a-.25)/.25);
const mu=a=>{const t=ta(a),p=T.at(t);return a<1?'':(h=>vien(h)+(a%2?f(h.d,c.d):khoi(h,c.a,0,c.l,13,6)))((MT0=>H(Array.from({length:10},(_,i)=>[p[0]+p[3]*Math.cos(i*PI/5),p[1]+p[3]*Math.sin(i*PI/5)])))());};
const kh=(t0,t1,r,truoc)=>{if(!truoc)return f(T.vien(NET,t0,t1),c.k)+f(T.dai(-1,1,t0,t1),c.a)+f(T.dai(-1,1,t0+(t1-t0)*.14,t1-(t1-t0)*.14),c.e);
const g0=gai(T,-1,t0+.012,t1-.02,r,x=>7+13*Math.sin(PI*Math.min(1,x+.1)),1.4),tz=t1<1?t1-(t1-t0)*.1:t1;
const m=(t2,P,w)=>f(C(P.map(v=>nghich(T.at(t2+v[0],v[1])).slice(0,2).map(s1).join(',')+(v[2]?'*':'')).join(' ')),w),L=[.14,.26,.38,.49,.59].map(x=>t0+(t1-t0)*x);
const bg=(v,w)=>m(0,[[t0,.98,1],...L.map((x,i)=>[x,i%4?v:(v+.98)/2]),[t0+(t1-t0)*.7,1,1],...L.slice().reverse().map(x=>[x,1])],w);
return vien([g0])+f(g0,c.m)+f(T.vien(NET,t0,t1),c.k)+f(T.dai(-1,1,t0,t1),c.a)+f(T.vach(.4,.5,t0,tz),c.d)+(t1<1?bg(.46,c.b):f(T.vach(.72,.28,t0,tz),c.b))+ct((t1<1?bg(.8,c.bd):f(T.vach(.9,.1,t0,tz),c.bd))+n(bung(T,t0+.024,t1<1?t0+(t1-t0)*.52:t1-.045,.0165,.52,.93,.4),c.bd,4)+f(T.vach(-.66,.17,t0,tz),c.l)+n(vay(T,t0+.02,t1-.03,[-.4,-.16,.08],.0145,1.5),c.d,3.2))+(t1<1?m(t1,[[-.36,1,1],[-.29,.45],[-.22,-.2],[-.15,-1,1],[0,-1,1],[-.1,1,1]].map(v=>[v[0]*(t1-t0),v[1],v[2]]),c.d)+(t0?'':ct(n(vay(T,t1*.72,t1-.008,[-.55,-.2,.15,.5],.0145,1.5),c.e,3.2))):'');};
const du=bui([`348,302,5 326,288,9 324,262,9 340,232,0`,`350,298,5 350,272,9 368,254,8 370,222,0`,'354,302,5 374,290,9 396,290,7 414,268,0'],c.m,c.md,c.ml);
s+=kh(ta(1),ta(2),6)+kh(ta(3),ta(4),6);
const cot=H('164,28* 244,28* 244,350* 164,350*'),dt=H('140,6* 268,6* 260,36* 148,36*'),de=H('150,340* 258,340* 284,364 278,390* 130,390* 124,364');
s+=vien([cot,dt,de])+khoi(cot,c.c,0,0,0,0,[f(q('M220,20L250,20L250,356L220,356Z'),c.cd)+f(q('M171,20L180,20L180,356L171,356Z'),c.cl)]);
s+=ct([[196,58],[214,190],[192,288]].map(p=>{const[x,y]=p;return n(q(`M${x - 14},${y + 8}Q${x - 18},${y - 10} ${x},${y - 10}Q${x + 14},${y - 8} ${x + 10},${y + 4}Q${x + 4},${y + 10} ${x - 2},${y + 2}M${x + 12},${y + 6}Q${x + 24},${y + 8} ${x + 26},${y - 2}M${x - 14},${y + 8}Q${x - 24},${y + 10} ${x - 26},${y + 2}`),c.g,4.5);}).join(''));
s+=khoi(dt,c.g,c.gd,'#fff3b0',7,5)+khoi(de,c.g,c.gd,'#fff3b0',9,5,[0,ct(n(q('M150,390Q150,358 172,346Q194,360 192,390Q192,358 214,346Q236,360 234,390Q238,360 256,350'),c.gd,5))]);
s+=chanRong(c,'176,316,20 138,300,17 104,318,11',98,324,.56,20,0,[136,294,-120,.7]);
s+=mu(4)+mu(3)+kh(ta(4),1,13,1);
s+=mu(2)+kh(ta(2),ta(3),7,1)+du;
s+=chanRong(c,'240,152,17 290,136,15 292,98,11',286,86,.54,122);
s+=mu(1)+kh(0,ta(1),7,1);
s+=cc(140,132,dg('dau',128,126,bd(228,200,128,128,.7,6,0,()=>{const sg=['208,134,13 236,104,12 268,84,9 304,64,0','238,102,9 244,78,7 236,52,0'],sg2=['180,130,11 188,100,10 206,74,7 208,44,0'];
return gacRong(sg2,c,1)+bui(['250,216,12 296,232,20 326,262,12 362,262,0','244,186,14 300,196,24 340,220,14 380,212,0','236,154,14 290,146,24 334,160,14 372,134,0','216,132,12 262,110,20 304,112,12 336,84,0'],c.m,c.md,c.ml)+gacRong(sg,c)+dauRong(c)
+bui(['110,262,5 96,290,10 78,302,7 54,322,0','134,268,6 126,300,12 106,322,8 96,352,0','156,266,5 164,296,11 150,322,7 156,350,0'],c.m,c.md,c.ml)+soi('88,204,1 70,212,4 44,224,4.5 34,254,4 46,286,3.5 34,320,0',c.h,4.5);})),'0 8r7 12.5r-11x-5! 19r-9x-5 26r3 34');
return s;});
};
HINH.dragon[5]=k=>{
const c=RM[5];MUC=c.k;let s='';
const co=ong('228,200,34 268,244,42 288,312,50 262,420,62');
s+=dia('#c6e8d6','#7fc0a4');
if(TO){s+=tr(200,212,149,'none','stroke="#8fcab0" stroke-width="3"')+tr(200,212,116,'none','stroke="#8fcab0" stroke-width="3"');
let a='',b='';for(let i=0;i<48;i++){const q=i*PI/24,r=PI/24*.5;a+=`M${xy(200 + 149 * Math.cos(q - r), 212 + 149 * Math.sin(q - r))}L${xy(200 + 163 * Math.cos(q), 212 + 163 * Math.sin(q))}L${xy(200 + 149 * Math.cos(q + r), 212 + 149 * Math.sin(q + r))}Z`;}
for(let i=0;i<30;i++){const q=i*PI/15;b+=tr(s1(200+133*Math.cos(q)),s1(212+133*Math.sin(q)),8,'none','stroke="#8fcab0" stroke-width="3"');}
s+=f(a,'#8fcab0')+b;}
const sx=(L,x,y)=>L.map(q=>q.split(' ').map(p=>{const a=p.split(',').map(Number);return[a[0]+x,a[1]+y,a[2]].join(',');}).join(' '));
const sg=['214,140,16 246,104,17 270,72,14 288,38,10 330,-2,0','262,86,11 244,56,10 216,38,7 196,8,0','280,58,10 312,56,8 338,40,6 372,34,0'];
const sau=sx(sg,-44,10).map(q=>ong(q));
s+=vien(sau)+sau.map(t=>f(t.d,c.hd)).join('');
s+=bui(['272,300,14 326,328,24 356,362,14 398,366,0','270,256,14 326,280,26 362,316,14 402,310,0','262,214,14 320,232,26 362,262,14 404,246,0','246,182,14 306,186,26 352,206,14 396,186,0','232,152,14 292,142,24 340,152,14 384,124,0'],c.m,c.md,c.ml);
s+=trongDia(vien(co)+thanRong(co,c,0,1,1,.075),322);
const st=sg.map(q=>ong(q));
s+=cc(236,250,(()=>{let s='';
s+=vien(st)+st.map(t=>f(t.d,c.h)).join('')+st.map(t=>f(t.vach(.5,.5,.1,.98),c.hd)).join('')+ct(st.map(t=>f(t.vach(-.5,.22,.1,.85),c.hl)).join(''));
s+=dauRong(c,{ham:'0 9r-3 11.5r12! 13r9 14.5r13 19r10 23r0 33',mao:'0 10r6 12r-10h1.12! 19r-6h1.08 26'});
s+=bui(['168,262,5 184,290,10 178,322,8 196,356,0','110,262,5 94,288,11 78,304,8 44,322,0','132,268,6 120,302,14 98,326,9 82,366,0','152,268,5 156,306,13 138,342,9 142,382,0'],c.m,c.md,c.ml);
s+=soi('90,203,1 70,212,4 40,222,4.5 20,254,4 32,300,3.5 6,352,0',c.h,4.5)+soi('92,206,1 72,224,3.4 60,250,3.6 62,276,3 38,300,0',c.h,4);
return s;})(),'0 8r5x6 11.5r-7x-8! 19r-5x-6 25r2 33');
return s;
};
HINH.dragon[6]=k=>{
const c=RM[6];MUC=c.k;return dia('#e4e8fd','#a9b6f0')+bd(200,392,190,388,.9,0,0,()=>{let s='';
const W={a:c.a,d:c.d,l:c.l,w:[[c.w1,c.w2,c.w3],[c.x1,c.x2,c.x3],[c.y1,c.y2,c.y3]]};
s+=cc(186,196,dg('canhT',186,196,manh(.75,()=>canhLon(W,200,206,.56,-50,1,{d:1.06}))),'0 6r-9 9.4r17! 13.4r-10 17.4r17! 21.4r-6 27')+cc(238,192,dg('canhP',238,192,manh(.75,()=>canhLon(W,242,200,.6,-6,0,{d:1.02}))),'0 6r9 9.4r-17! 13.4r10 17.4r-17! 21.4r6 27');
const T=ong('184,104,17 222,126,23 238,172,31 224,220,34 198,262,32 200,308,29 244,334,26 294,322,21 326,288,16 334,250,11 352,222,6');
const g0=gai(T,-1,.1,.95,15,x=>20-10*x,1.45);s+=vien([g0,T])+f(g0,c.m)+ct(f(gai(T,-1,.104,.94,15,x=>10-5*x,1.12),c.ml))+thanRong(T,c,0,1,1,.031);
s+=bui(['350,228,5 334,210,9 342,190,8 330,168,0','352,226,5 358,202,10 374,186,8 374,158,0','354,230,5 374,220,9 388,224,6 402,208,0'],c.m,c.md,c.ml);
s+=cc(44,86,bd(0,0,44,86,.72,8,0,()=>{const l=H('10,-84* -36,2* -8,-2* -30,72* 34,-18* 6,-16* 34,-84*');return vien(l)+khoi(l,'#ffd84d','#f0a024','#fffbd0',8,6);}),'0 6 8k1.18o.4 9k1.1o1 10o.5 11k1.2o1 14 17k1.16o.5 18o1 27');
s+=chanRong(c,'214,200,3 206,208,15 184,226,22 150,240,16 126,258,11',118,264,.54,30,0,[168,254,118,.7,.36]);
s+=cc(200,116,dg('dau',186,110,bd(228,200,180,108,.64,0,0,()=>{const sg=['210,138,13 240,104,13 280,84,9 326,56,0','246,100,9 250,72,8 236,40,0'],sg2=['178,132,12 184,96,11 204,66,8 206,28,0'];
return gacRong(sg2,c,1)+bui(['246,228,12 272,250,20 290,276,11 312,284,0','246,196,13 286,208,22 312,226,12 342,222,0','236,160,13 282,158,20 308,168,11 338,152,0'],c.m,c.md,c.ml)+gacRong(sg,c)+dauRong(c)
+bui(['112,264,6 96,290,11 76,300,7 50,314,0','146,268,7 144,300,13 122,320,8 116,348,0'],c.m,c.md,c.ml)+soi('78,208,3 56,212,5 26,232,4.5 24,264,4 -4,296,0',c.h,4.5);})),'0 6r5 10r-8! 16r5 20r-8! 27');
s+=may(92,376,.95,0,'#ffffff','#b9c3f2','#7f8fd8')+may(286,384,1.1,1,'#ffffff','#b9c3f2','#7f8fd8');
return s;});
};
HINH.dragon[7]=k=>{
const c=RM[7];MUC=c.k;let s=dia('#ffe9ee','#ffbccb')+mayNen(130,156,.8,0,'#ffd3dd')+mayNen(286,330,.9,1,'#ffd3dd')+mayNen(330,120,.55,1,'#ffd3dd');
return s+bd(200,200,200,202,1,0,1,()=>{let s='';
const T=ong('146,122,16 196,112,22 264,106,25 326,138,26 334,204,26 268,234,25 180,228,25 100,250,24 84,314,21 144,352,18 222,342,15 288,336,11 336,350,7 366,326,3');
s+=bui(['358,334,5 346,302,10 352,272,7 340,248,0','356,338,5 374,312,10 370,284,7 386,262,0','352,342,5 374,344,10 388,328,6 398,334,0'],c.m,c.md,c.ml);
s+=ct(tr(260,294,46,'#ffd9a0','opacity=".6"')+tr(260,294,37,'#fff1bd'))+cc(260,294,ngoc(260,294,24,'0:#ffffff .3:#fff3c4 .7:#ffbf4d 1:#f2802c','ng'),'0 9k.92 12k1.18! 20k1.05 24k1.14 32');
const g0=gai(T,-1,.05,.97,24,x=>19-12*x,1.45);s+=vien([g0,T])+f(g0,c.m)+ct(f(gai(T,-1,.054,.96,24,x=>9-5*x,1.15),c.ml))+thanRong(T,c,0,1,1,.0165);
s+=chanRong(c,'266,218,3 272,220,13 288,227,23 318,236,21 338,252,14 336,272,10 340,286,10',341,290,.55,-6,0,[342,246,-26,.62,.46])+chanRong(c,'78,318,3 80,312,13 88,302,22 114,284,19 142,280,13 160,288,10 180,292,10',188,293,.52,-78,0,[128,292,108,.55,.4]);
s+=chanRong(c,'300,104,3 294,110,14 288,128,21 280,156,18 250,172,13 226,176,10',220,177,.5,82,0,[286,160,40,.5,.42]);
s+=cc(170,130,dg('dau',150,124,bd(228,200,150,124,.6,2,0,()=>{const sg=['212,138,15 242,102,15 286,78,11 344,50,0','250,96,11 252,64,10 230,26,0','292,78,9 318,88,8 356,82,0'].map(v=>ong(v)),sg2=['180,132,14 194,92,13 226,62,10 254,18,0','196,92,10 184,64,8 188,36,0'].map(v=>ong(v));
return vien(sg2)+sg2.map(t=>f(t.d,c.hd)).join('')+bui(['250,226,12 296,252,22 336,268,13 376,256,0','248,200,14 304,214,25 348,226,15 396,206,0','244,174,14 302,172,26 352,184,15 402,158,0','232,150,14 288,136,24 334,140,14 378,112,0'],c.m,c.md,c.ml)+vien(sg)+sg.map(t=>f(t.d,c.h)+f(t.vach(.5,.5,.1,1),c.hd)+ct(f(t.vach(-.5,.24,.08,.85),c.hl))).join('')
+dauRong(c,{hien:1})+soi('90,203,1 68,210,4.4 32,214,5 6,240,4.5 14,284,4 -16,326,0',c.h,5)
+bui(['108,262,5 90,288,11 68,302,8 38,314,0','132,268,6 120,304,13 96,328,9 82,364,0','156,266,5 160,302,12 142,334,8 146,368,0'],c.m,c.md,c.ml);})),'0 8r6 12r-9x-5! 20r-7x-4 27r2 34');
return s;})+bongHoa(62,92,.8,10,c.hoa,c.hd2,'#ffe27a')+bongHoa(366,176,.72,40,c.hoa,c.hd2,'#ffe27a')+[[104,52,.8,-40],[28,196,.8,70],[330,262,.75,30],[24,118,.7,120],[150,26,.7,20],[382,262,.8,-30]].map(p=>canhHoa(p[0],p[1],p[2],p[3],c.hoa,c.hd2)).join('');
};
function matRong(c){let s='';
s+=lat2(()=>bui(['128,214,16 88,226,22 58,218,14 24,232,0','122,186,16 78,184,24 48,166,14 12,172,0','126,158,16 88,140,22 66,116,13 30,108,0','140,240,15 108,264,21 80,268,13 48,288,0','156,262,14 134,298,20 108,312,12 88,342,0','142,136,14 116,108,19 106,78,11 78,56,0'],c.m,c.md,c.ml));
s+=lat2(()=>{const L=['168,126,17 146,92,17 108,64,14 70,42,9 44,6,0','122,74,11 116,46,9 128,16,0','86,52,9 58,56,8 30,44,0'].map(v=>ong(v));return vien(L)+L.map(t=>f(t.d,c.h)).join('')+L.map(t=>f(t.vach(-.5,.5,.1,.98),c.hd)).join('')+ct(L.map(t=>f(t.vach(.5,.2,.1,.85),c.hl)).join(''));});
s+=lat2(()=>{const t=H('136,164* 108,142 66,146* 84,176 128,192');return vien(t)+khoi(t,c.a,c.d,c.l,7,5)+ct(f(C('128,170* 106,156 82,154* 98,172 124,182'),c.e));});
s+=bui(['172,290,8 160,322,15 144,338,9 142,362,0','228,290,8 240,322,15 256,338,9 258,362,0','200,296,9 196,328,17 206,350,10 200,378,0'],c.m,c.md,c.ml);
const ham=H('134,238 200,254 266,238 262,274 238,302 200,310 162,302 138,274');
s+=vien(ham)+khoi(ham,c.a,c.d,0,9,6)+f(C('146,244 200,256 254,244 248,270 228,288 200,294 172,288 152,270'),'#5a0f1f')+f(C('168,278* 184,266 200,272 216,266 232,278* 224,290 200,296 176,290'),'#ff6b6b')+ct(n(q('M200,274L200,290'),'#c93b4d',3))+lat2(()=>f(q('M158,278Q158,264 164,256Q170,268 171,286Z'),'#fffdf2'));
const d=H('200,110 238,114 272,134 288,168 282,206 268,234 200,246 132,234 118,206 112,168 128,134 162,114');s+=vien(d)+khoi(d,c.a,c.d,c.l,13,7);
s+=lat2(()=>f(q('M140,244Q142,270 152,284Q163,264 166,246ZM174,248Q176,260 181,267Q187,258 189,248Z'),'#fffdf2',`stroke="${MUC}" stroke-width="3"`));
const mo=H('200,208 224,200 252,204 272,222 282,242 264,260* 246,248 226,260 200,250 174,260 154,248 136,260* 118,242 128,222 148,204 176,200');s+=vien(mo)+khoi(mo,c.l,c.a,'#fffbe0',9,5,[ct(n(q('M200,248L200,232M132,240Q146,234 152,222M268,240Q254,234 248,222'),c.d,4))]);
const mu=H('200,190 214,182 232,186 250,200 254,216 242,226 220,222 200,230 180,222 158,226 146,216 150,200 168,186 186,182');s+=vien(mu)+khoi(mu,c.a,c.d,c.l,8,6)+lat2(()=>el(173,211,11,7,c.e,16)+ct(el(173,213,6.5,3.6,MUC,16)));
s+=ct(n(q('M186,176Q200,168 214,176M188,164Q200,157 212,164'),c.d,4.5));
s+=lat2(()=>{const m='120,166* 138,150 166,154 188,182* 164,188 138,184';const M=C(m);return dg('mat',160,176,f(no(H(m).s,5),MUC)+cat(M,f(M,'#fffbe8')+tr(157,168,16,c.v)+tr(157,171,11,'#ffe14d')+el(158,169,4.6,13,MUC)+f(q('M112,140L192,140L192,176Q160,154 116,164Z'),'rgba(60,20,10,.32)'))+tr(151,165,4.6,'#fff'));});
s+=lat2(()=>{const b=H('192,176* 176,148 150,134 122,132 86,98* 92,142 116,152 146,152');return vien(b)+khoi(b,c.m,c.md,c.ml,6,5);});
s+=bui(['194,184,3 178,148,12 184,116,10 170,88,0','206,184,3 222,148,12 216,116,10 230,88,0','200,190,3 194,144,14 206,104,11 200,60,0'],c.m,c.md,c.ml);
return s+lat2(()=>soi('140,214,4 112,206,6.5 82,232,6 50,224,5.5 26,250,5 2,240,0',c.h,5));}
HINH.dragon[8]=k=>{
const c=RM[8];MUC=c.k;let s=ct(tr(200,208,150,'#fff0bf'));
if(TO){let a='';for(let i=0;i<28;i++){const q=i*PI/14,r=.05;a+=`M200,208L${xy(200 + 128 * Math.cos(q - r), 208 + 128 * Math.sin(q - r))}L${xy(200 + 128 * Math.cos(q + r), 208 + 128 * Math.sin(q + r))}Z`;}s+=f(a,'#ffdf8c');}
s+=bd(200,200,200,208,.92,0,0,()=>{let s='';
const T=ong('216,357,30 190,357,30 122,342,30 66,300,32 40,222,32 60,138,32 118,80,31 200,58,31 282,80,31 340,138,32 360,222,32 334,300,32 278,342,30 210,357,30 184,357,30'),g0=gai(T,-1,.13,.87,20,20,1);
return vien([g0,T])+f(g0,'#f58a26')+ct(f(gai(T,-1,.133,.87,20,9,.85),'#ffd27a'))+thanRong(T,c,0,1,1,.019);});
s+=lat2(()=>banChan(c,88,306,.56,14));
return s+bd(200,200,200,208,.92,0,0,()=>cc(200,270,dg('dau',200,260,matRong(c)),'0 8k.96y3 12k1.06y-3! 20k1.04 26 38'));
};
function ngocNganHa(x,y,r,kb){return bd(0,0,x,y,r/100,0,0,()=>{const D=C(tron(0,0,100)),a=ap(0,0);let s=rg('nh',a[0],a[1],r,'0:#ffffff .16:#fff6d8 .36:#8ff0ff .64:#4a86f0 .86:#4a3fc0 1:#2a2478')+tr(0,0,100+700/r,MUC)+f(D,u('nh'));
if(!TO)return s+tr(0,0,34,'#fff');
const nhanh=(g0,w,c,o)=>{let L='';for(let i=0;i<=7;i++){const t=i/7,q=g0+t*4.4,R=12+84*t;L+=`${s1(R * Math.cos(q))},${s1(R * .8 * Math.sin(q))},${s1(w * Math.sin(PI * Math.min(1, t * .92 + .08)))} `;}return f(V(L.trim()),c,`opacity="${o}"`);};
s+=cat(D,bd(0,0,0,0,1,-24,0,()=>cc(0,0,dg('xoay',0,0,nhanh(0,17,'#bff6ff',.55)+nhanh(PI,17,'#bff6ff',.55)+nhanh(.35,7,'#ffffff',.85)+nhanh(PI+.35,7,'#ffffff',.85)+nhanh(1.5,9,'#ff9bd2',.5)+nhanh(PI+1.5,9,'#ff9bd2',.5)),kb))
+tr(0,0,17,'#fffbe8')+[[-62,34,4],[58,-44,4],[30,66,3],[-30,-66,3],[74,22,3],[-78,-14,3],[-8,80,3],[46,40,3],[-46,62,3]].map(p=>tr(p[0],p[1],p[2],'#fff')).join(''));
return s+f(V('-78,-40,0 -58,-66,9 -22,-84,8 16,-86,0'),'#fff','opacity=".9"')+f(V('88,20,0 72,56,7 40,82,7 4,90,0'),'#ffb3e6','opacity=".6"');});}
HINH.dragon[9]=k=>{
const HAM9='0 6r3 8r3 11r-15! 17r-12 23r3 27',c=RM[9];MUC=c.k;let s=dia('#1d2a66','#ffd75e');
if(TO){let a='';for(let i=0;i<32;i++){const q=i*PI/16+.05,r=i%2?.022:.04;a+=`M200,212L${xy(200 + 166 * Math.cos(q - r), 212 + 166 * Math.sin(q - r))}L${xy(200 + 166 * Math.cos(q + r), 212 + 166 * Math.sin(q + r))}Z`;}
s+=f(a,'#2b3c86')+n('M62,150L92,112L126,96L150,62M306,82L338,118L352,166','#7f9bff',2.5,'opacity=".7"')+[[62,150,5],[92,112,4],[126,96,5],[150,62,4],[306,82,4],[338,118,5],[352,166,4],[60,210,3],[120,60,3],[250,60,3],[180,90,3],[356,214,3],[128,200,3]].map(p=>tr(p[0],p[1],p[2],'#fff6cf')).join('');}
s+=bd(200,212,199,211,.875,0,0,()=>{let s='';
const T=ong('262,134,24 324,162,31 352,226,35 338,298,35 288,350,34 216,368,33 144,356,31 88,314,28 56,252,24 46,190,18 58,134,12 44,96,6');
s+=cc(52,122,dg('lua',52,120,bui(['48,112,8 66,82,13 54,52,9 70,16,0','46,108,7 38,76,12 22,58,8 24,26,0','48,118,7 24,104,11 6,104,6 -10,86,0','54,112,7 88,98,10 92,72,7 110,56,0'],c.m,c.md,c.ml)),'0 6r-8 11k1.18r10! 17k1.05r-5 24');
const g0=gai(T,-1,.06,.95,22,x=>22-11*x,1.4);s+=vien([g0,T])+f(g0,c.m)+ct(f(gai(T,-1,.064,.94,22,x=>11-5*x,1.12),c.ml))+thanRong(T,c,0,1,1,.021);
s+=chanRong(c,'290,287,3 295,292,14 308,303,25 336,320,23 358,328,14 370,342,10 379,354,10',382,357,.54,-26,0,[360,318,-58,.62,.42])+chanRong(c,'122,280,3 117,284,13 104,293,23 74,306,21 48,310,13 34,326,10 26,342,10',24,346,.52,20,0,[46,300,-138,.6,.44]);
s+=cc(200,266,ngocNganHa(200,266,70,'0 10 26r360 '),'0 6k.94 11k.95 15k1.1! 20k1 24k1.04 30');
if(CD){s+=cc(200,266,tr(200,266,72,'#eafcff'),'0 11 14o.75! 24',1)+cc(200,266,tr(200,266,78,'none','stroke="#bff6ff" stroke-width="7"'),'0 12k.9 14o.95k1.05 25k1.7!',1)
+cc(150,176,f(V('146,168,3 130,192,10 136,222,13 164,246,12 204,262,0'),'#8ff0ff','opacity=".6"')+f(V('150,170,2 142,196,5 150,222,7 176,240,6 210,250,0')+V('138,172,1.5 118,196,4 120,226,6 142,252,5 176,272,0'),'#e4fcff','opacity=".9"'),'0 10.5h.1 12o1! 17o1 20w.6',1)
+[[-164,136,24],[-128,118,17],[-96,140,20],[-62,122,18],[-20,130,23],[18,120,16],[60,112,20],[118,116,18],[160,128,22]].map((p,i)=>{const a=p[0]*PI/180,x=s1(p[1]*Math.cos(a)),y=s1(p[1]*Math.sin(a));return toe(200,266,p[2],i%3?'#fff6cf':'#ff9bd2',`0 13k.2 ${17 + i % 3}o1x${s1(x * .72)}y${s1(y * .72)}! 27k.3x${x}y${y}r60`);}).join('');}
s+=cc(326,190,chanRong(c,'344,196,19 322,226,18 294,234,15 268,222,11',262,219,.62,62,0,[318,240,58,.6]),'0 6r4 11r-5! 17r-4 24r1 29');
s+=cc(270,134,dg('dau',262,134,bd(228,200,262,134,.72,0,0,()=>{const sg=['212,140,14 240,104,15 288,84,12 330,60,8 372,58,0','250,98,10 264,66,9 254,32,0','304,76,9 328,42,7 326,14,0'],sg2=['180,132,11 188,100,11 206,72,9 214,30,0','190,98,8 170,76,7 162,46,0'];
return gacRong(sg2,c,1)+cc(244,210,bui(['246,240,12 288,282,22 318,310,14 356,314,0','252,222,14 304,246,26 344,268,16 392,260,0','248,196,15 308,206,28 356,220,17 408,198,0','242,170,15 304,164,28 354,174,16 404,146,0','230,146,14 286,130,24 332,134,14 374,106,0'],c.m,c.md,c.ml),'0 6r-4 11r7! 17r-3 24r2 30')+gacRong(sg,c)
+cc(92,212,soi('94,204,1 72,208,4.6 44,206,5 10,226,5 6,270,4.5 -26,300,0',c.h,5),'0 6r-9 11r16! 16r-7 21r5 27')+dauRong(c,{hien:1,ham:HAM9,mao:'0 6h.8w.96 11h1.5w1.12r-4! 14h1.28r3 18h1.4r-3 26',nheo:'0 4h.62 8h.62 11h1.1! 20'})
+cc(200,232,bui(['104,262,5 84,284,11 62,294,8 30,300,0','128,268,6 112,298,13 86,316,9 66,348,0','150,268,5 150,298,11 134,322,7 134,350,0'],c.m,c.md,c.ml),HAM9);})),'0 6x9y-8r8 8.5x10y-8r9 11.5x-10y9r-9! 17x-9y8r-8 24x2y-2r2 30');
return cc(200,230,s,'0 6k.985r1.5 11.5k1.015r-1.5! 17k1.01r-1 26');});
return s+ct(lap(96,176,11,'#fff6cf')+lap(296,64,9,'#fff6cf')+lap(164,332,8,'#fff')+lap(130,40,8,'#fff6cf'));
};
HINH.phoenix=[];
const PM={
9:{a:'#ff8a2b',d:'#d8412b',e:'#9c1f34',l:'#ffe9a0',b:'#fff6d2',bd:'#ffc65a',m:'#ffb52e',mo:'#ffcf3d',mod:'#d9831c',v:'#fff',k:'#3b0c1e',x1:'#19c3c7',x2:'#123a86',x3:'#b8fff0'}
};
const matLong=(x,y,r,g,c)=>bd(0,0,x,y,r/20,g,0,()=>{const a=H('0,-34* 14,-14 20,4 12,20 0,24 -12,20 -20,4 -14,-14'),b=C('0,-20* 9,-8 13,4 8,14 0,17 -8,14 -13,4 -9,-8');
return vien(a)+f(a.d,c.mo)+ct(f(C('0,-34* 14,-14 20,4 12,20 0,24 8,8 8,-8'),c.mod))+f(b,c.x1)+el(0,6,6.5,8,c.x2)+ct(tr(-3,1,3,'#fff'));});
function dauChim(c,o){o=o||{};let s='';
const so=H('128,170* 132,140 152,114 186,100 222,108 248,134 256,172 250,214 206,218 172,206 146,192'),tr1=H('138,136* 112,138 86,154 70,190* 92,180 116,176 142,180*'),du=H('146,176* 122,180 100,190* 118,200 146,198 160,186*');
s+=vien([so,tr1,du])+khoi(du,c.mo,c.mod,0,5)+khoi(so,c.a,c.d,c.l,12,7,[f(C('128,196 150,170 188,168 214,180 232,204 206,240 140,230'),c.b)]);
s+=(TO?f(no(tr1.s,NET*.5),MUC):'')+khoi(tr1,c.mo,c.mod,'#fff3b8',8,6)+el(112,156,5,3.4,c.mod,-28);
s+=dg('mat',184,162,f(C('142,170* 156,150 182,142 206,150 246,136* 228,158 208,168 178,178'),MUC)+f(C('156,168* 166,154 186,149 204,157* 192,168 174,173'),'#fffdf2')+tr(182,160,10.5,c.ma||'#e8461f')+tr(182,160,5.5,MUC)+tr(186,155,3.4,'#fff'));
return s;}
function canhLua(m1,m2,m3,tay,o){o=o||{};
const L=ong(o.tay||'-6,6,15 40,-16,14 76,-58,11 94,-108,7.5 84,-156,0');
const hang=(N,t0,t1,g0,g1,dd,w,m,cg)=>{const R=[];for(let i=0;i<N;i++){const e=i/(N-1),p=nghich(L.at(t0+(t1-t0)*e,0));R.push(longVu(p[0],p[1],g0+(g1-g0)*e,dd(e),w,m,cg));}return hangLong(R);};
const g0=o.g0==null?-104:o.g0,g1=o.g1==null?74:o.g1;
return hang(TO?o.n||10:7,.99,.1,g0,g1,e=>(o.d||1)*(66+66*Math.sin(PI*Math.min(1,e*.9+.12))),TO?17:23,m1,-.8)+manh(.62,()=>hang(TO?o.t?7:8:6,o.t||.95,.08,g0+4,g1+4,e=>(o.d||1)*(44+40*Math.sin(PI*Math.min(1,e*.9+.1))),TO?15:19,m2,-.6)+(TO?hang(o.t?6:8,o.t||.95,.06,g0+8,g1+10,e=>(o.d||1)*(26+22*Math.sin(PI*Math.min(1,e*.9+.1))),12,m3,-.4):''))
+manh(.8,()=>vien(L))+f(L.d,tay[0])+f(L.vach(.5,.5,0,1),tay[1])+ct(f(L.vach(-.45,.24,.05,.95),tay[2])+n(vay(L,.1,.9,[-.5,0,.5],.07,1.6),tay[3],3));}
function longDuoi(t,x,y,r,g,c,mau){const T=ong(t),a=gai(T,-1,.12,.92,9,e=>6+9*e,1.9),b=gai(T,1,.12,.92,9,e=>6+9*e,1.9);
return vien([a+b,T])+f(a,mau[0])+f(b,mau[1])+f(T.d,mau[0])+f(T.vach(.55,.45,.02,1),mau[1])+ct(n(T.net(0,.02,.98),mau[2],3.5))+manh(.75,()=>matLong(x,y,r,g,c));}
HINH.phoenix[9]=k=>{
const c=PM[9];MUC=c.k;let s=dia('#ffefc2','#ffc659');
if(TO){let a='';for(let i=0;i<24;i++){const q=i*PI/12,r=.06;a+=`M200,170L${xy(200 + 210 * Math.cos(q - r), 170 + 210 * Math.sin(q - r))}L${xy(200 + 210 * Math.cos(q + r), 170 + 210 * Math.sin(q + r))}Z`;}
s+=cat(vongDia(166),f(a,'#ffe39a')+f('M20,400L20,300Q44,330 60,296Q70,262 58,232Q100,262 104,306Q124,290 122,262Q160,300 156,340Q200,300 200,262Q206,300 244,340Q240,300 278,262Q276,290 296,306Q300,262 342,232Q330,262 340,296Q356,330 380,300L380,400Z','#ffcf70')+f('M20,400L20,352Q52,360 72,330Q100,344 108,360Q132,350 140,324Q176,350 200,322Q224,350 260,324Q268,350 292,360Q300,344 328,330Q348,360 380,352L380,400Z','#ffac4d'));}
s+=lg('lo',0,20,0,250,'0:#d01c36 .5:#fb5a2c 1:#ff9a2e')+lg('ld',0,20,0,250,'0:#99123a .5:#c93227 1:#d96a22')+lg('ls',0,20,0,250,'0:#ff7a5a .5:#ffb070 1:#ffe39a')+lg('ho',0,250,0,396,'0:#ffb52e .45:#f4562c 1:#c01d3c')+lg('hd',0,250,0,396,'0:#e07a24 .45:#b8322e 1:#820f38');
const m1=[u('lo'),u('ld'),u('ls')],m2=['#ffa531','#e8702a','#ffdc8a'],m3=['#ffd95a','#f3a42e','#fff6c4'],du=[u('ho'),u('hd'),'#ffd88a'];
s+=bd(200,212,200,224,.815,0,0,()=>{let s='';
s+=lat2(()=>longDuoi('190,252,5 156,288,7 112,308,8 64,306,8 30,288,5',14,276,17,-56,c,du)+longDuoi('194,256,5 178,302,7 150,342,8 110,366,8 74,366,5',56,362,17,-80,c,du))+longDuoi('200,256,6 206,300,8 196,342,8 200,376,5',200,392,18,180,c,du);
const canh=()=>canhLua(m1,m2,m3,['#ffc940','#f08c26','#fff3b0','#c9551f']);
s+=cc(222,204,dg('canhP',226,196,bd(0,0,222,204,1.02,0,0,canh)),'0 7r11 10.5r3k.95! 15r11 18.5r3k.95! 25r3 32')+bd(200,0,200,0,1,0,1,()=>cc(222,204,dg('canhT',226,196,bd(0,0,222,204,1.02,0,0,canh)),'0 7r11 10.5r3k.95! 15r11 18.5r3k.95! 25r3 32'));
s+=manh(.62,()=>hangLong([[178,232,118,50],[222,232,62,50],[188,240,104,58],[212,240,76,58],[200,240,90,66]].map(p=>longVu(p[0],p[1],p[2],p[3],14,m3,0))));
const T=ong('216,96,18 231,120,20 229,148,23 210,180,31 200,214,33 200,246,20 200,266,4');
s+=vien(T)+rg('ng',186,150,100,'0:#ffc05a .45:#ff8a33 1:#e04a2a')+f(T.d,u('ng'))+f(T.vach(-.62,.42,.04,.98),'#c23326','opacity=".75"')+ct(n(vay(T,.5,.86,[-.68,-.34,0,.34,.68],.06,1.3),'#b8322a',3.2));
s+=lat2(()=>bd(0,0,164,282,1.16,12,0,()=>{const N=['-2,0,6.5 -13,6,7 -20,18,5.5','2,0,6.5 13,6,7 18,18,5.5','0,0,7 -1,14,7.5 -2,26,6'].map(v=>ong(v)),V=['-19,15,5 -26,25,4 -22,37,0','17,15,5 23,25,4 17,37,0','-2,23,5.5 -5,34,4.5 1,46,0'].map(v=>ong(v));
return manh(.72,()=>vien([...V,...N])+V.map(t=>f(t.d,'#fff3d6')+f(t.vach(.5,.5,0,1),'#c9925a')).join('')+N.map(t=>ct(f(t.vien(NET*.55),MUC))+f(t.d,c.mo)+f(t.vach(.6,.4,0,1),c.mod)).join(''));})+manh(.62,()=>hangLong([[180,236,138,46],[186,244,100,46],[180,240,118,52]].map(p=>longVu(p[0],p[1],p[2],p[3],14,m2,0)))));
s+=manh(.62,()=>hangLong([[246,142,58,42],[205,146,142,40],[238,152,74,48],[212,156,122,46],[224,158,98,54]].map(p=>longVu(p[0],p[1],p[2],p[3],11,['#ff6a2c','#c22b36','#ffc06a'],0))));
s+=cc(220,150,dg('dau',214,108,bd(224,200,221,114,.64,-4,0,()=>{
const mao=[['206,112,5 208,84,5 222,58,4 220,32,3',218,14,17,-6],['222,118,5 246,92,5 258,66,4 266,46,3',272,30,16,24],['238,134,5 260,114,5 274,98,4 288,84,3',297,71,14,38]];
return manh(.7,()=>mao.map(m=>{const T=ong(m[0]);return vien(T)+f(T.d,'#ffc23a')+matLong(m[1],m[2],m[3],m[4],c);}).join(''))+bui(['236,196,9 262,214,13 288,206,9 306,216,0','244,170,9 276,176,14 302,162,9 322,166,0','232,142,9 262,142,13 288,124,9 306,120,0'],'#ff6a2c','#c22b36','#ffc06a')+dauChim(c)+ct(f(C('150,132* 176,112 206,112 262,92* 236,126 206,130 178,132'),c.mo)+n(q('M150,132Q176,112 206,112Q236,108 262,92'),c.mod,3));})),'0 7y4r3 11x4y-6r-6! 19x4y-6r-6 26r3 33');
return s;});
return s+ct([[24,246,7],[378,262,8],[178,30,6],[150,62,5],[336,330,6],[36,330,5]].map(p=>f(q(`M${p[0]},${p[1] - p[2] * 1.6}L${p[0] + p[2]},${p[1]}L${p[0]},${p[1] + p[2] * 1.6}L${p[0] - p[2]},${p[1]}Z`),'#ff8a2b')).join(''));
};
Object.assign(PM,{
0:{k:'#2e1626',a:'#7d6a78',d:'#4f3e50',l:'#b9a5ad',mo:'#ffcf3d',mod:'#e8702a',x1:'#ff5a2c',x2:'#8c1230'},
1:{k:'#3b0c1e',a:'#e8482c',d:'#a81f34',l:'#ff9a62',mo:'#ffcf3d',mod:'#e07a24',x1:'#19c3c7',x2:'#123a86'},
2:{k:'#4a1c12',a:'#ffc23a',d:'#f08a24',l:'#fff0a6',b:'#fff6d8',mo:'#ff8a2b',mod:'#d4501f',x1:'#19c3c7',x2:'#123a86'},
3:{k:'#43121a',a:'#ff7a2c',d:'#cf3a26',l:'#ffc27a',b:'#fff0cf',mo:'#ffc93a',mod:'#d9831c',x1:'#19c3c7',x2:'#123a86'},
4:{k:'#3f0a1c',a:'#f2442e',d:'#b01b36',l:'#ff9a7a',b:'#ffe9b8',mo:'#ffcf3d',mod:'#d9831c',x1:'#19c3c7',x2:'#123a86',ma:'#ffb52e'},
5:{k:'#08243f',a:'#2fb9cf',d:'#1a6fa6',l:'#b6fbf4',b:'#eefcff',mo:'#ffcf5a',mod:'#d98a2c',x1:'#ff8a5c',x2:'#a3203e',ma:'#e8703a'},
6:{k:'#3a0618',a:'#dc2440',d:'#8f1038',l:'#ff8a80',b:'#ffe3cf',mo:'#ffc93a',mod:'#c9741c',x1:'#ffb52e',x2:'#7a1030',ma:'#ffb52e'},
7:{k:'#3b0c1e',a:'#ff6a2c',d:'#c4283a',l:'#ffc08a',b:'#fff0c4',mo:'#ffd24a',mod:'#d9831c',x1:'#19c3c7',x2:'#123a86',ma:'#c4283a'},
8:{k:'#40210a',a:'#ffc93a',d:'#d98a1c',l:'#fff6c0',b:'#fffbe6',mo:'#ff9a3a',mod:'#c8501e',x1:'#1fb58f',x2:'#0d4a63',ma:'#c8401e'}
});
const longTo=(x,y,a,b,n,h)=>{const R=[],p=(t,e)=>[x+(a+e)*Math.cos(t),y+(b+e)*Math.sin(t)];const dt=PI/n;
for(let i=0;i<n;i++){const t=-PI/2+i*dt;R.push([p(t,0),1],[p(t+dt*.45,h*.62),0],[p(t+dt*.86,h),1]);}
const m=R.slice(1).reverse().map(v=>[[2*x-v[0][0],v[0][1]],v[1]]);
return R.concat([[p(PI/2,h*.9),1]],m).map(v=>s1(v[0][0])+','+s1(v[0][1])+(v[1]?'*':'')).join(' ');};
const chanChim=(x,y,dai,k,r,lat,c)=>bd(0,0,x,y,k,r,lat,()=>{const N=[`0,${dai - 4},5 -12,${dai + 4},5 -26,${dai + 10},3.4 -34,${dai + 9},0`,`0,${dai - 4},5 3,${dai + 8},5 0,${dai + 17},3.4 -4,${dai + 22},0`,`0,${dai - 4},4.5 14,${dai + 2},4.5 26,${dai + 9},3 33,${dai + 8},0`,`0,-4,6 0,${dai * .5},5 0,${dai},6`].map(v=>ong(v));
return manh(.7,()=>vien(N)+N.map(t=>f(t.d,c.mo)+ct(f(t.vach(.55,.42,0,1),c.mod))).join(''));});
const maoMat=(L,c,s0)=>manh(.72,()=>L.map(m=>{const T=ong(m[0]);return vien(T)+f(T.d,s0||c.mo)+matLong(m[1],m[2],m[3],m[4],c);}).join(''));
const duoiLua=(L,c1,c2,c3)=>{const A=L.map(s=>ong(s));return vien(A)+A.map(t=>f(t.d,c1)).join('')+A.map(t=>f(t.vach(.1,.56,0,.86),c2)).join('')+ct(A.map(t=>f(t.vach(-.05,.26,0,.66),c3)).join(''));};
HINH.phoenix[0]=k=>{const c=PM[0];MUC=c.k;let s=dia('#ffe3c4','#f7b27a');
s+=ct(rg('q',200,250,170,'0:#ffb45a .6:#ffcf96/.6 1:#ffe3c4/0')+cat(vongDia(166),tr(200,250,170,u('q'))+n(q('M92,190Q66,160 90,132Q112,106 88,74M312,176Q340,150 316,120Q298,96 318,66'),'#f6cda6',13)));
s+=cc(200,320,dg('lua',200,300,lua(118,312,116,'#e8402c','#ff8a2e','#ffd95a',0,-10)+lua(286,312,124,'#e8402c','#ff8a2e','#ffd95a',1,10)+lua(162,280,130,'#f4502c','#ff9a2e','#ffe27a',1,-4)+lua(242,280,128,'#f4502c','#ff9a2e','#ffe27a',0,5)),'0 12k1.08 20 28k1.14 36k.98 46');
const cu=(x,y,r,k,l)=>bd(0,0,x,y,k,r,l,()=>{const m=H('0,34* -10,10 -17,-26 -13,-62 4,-92* 16,-58 17,-22 9,10');return vien(m)+khoi(m,'#8a3a34','#5a2230','#d9704a',8,4,[ct(f(C('4,-96* -18,-60 -20,-30 -6,-44 0,-34 8,-46 20,-32 20,-60'),'#ff9a2e')+f(C('4,-92* -11,-66 -10,-52 0,-60 10,-52 14,-64'),'#ffe07a')),n(q('M0,34L3,-74'),'#3f1626',4)]);});
s+=cu(74,316,-34,.82,0)+cu(330,314,32,.88,1);
s+=cc(200,330,cc(204,214,dg('dau',204,214,maoMat([['203,226,8 197,192,7 206,160,6 204,136,5.5',206,104,28,4]],c)),'0 20 26k1.2y-4~ 40k1.12 48')
+(()=>{const m=H('44,338* 60,304 88,298 96,262 124,250 142,220 172,204 204,197 236,204 262,226 278,254 306,264 316,298 344,306 362,338* 320,360 200,368 84,360');
return vien(m)+khoi(m,c.a,c.d,c.l,22,9,[ct(f(C('60,350 96,312 150,322 200,306 262,324 312,308 350,350 300,380 90,380'),'#655062')+f(C('150,226 176,212 206,210 236,216 214,226 178,228'),'#a48f9b')+f(C('100,280 112,268 128,266 118,280'),'#a48f9b')+f(C('286,284 300,276 310,288 298,296'),'#625063')),(TO?n(q('M150,240L164,226M262,236L250,222M108,300L122,288L116,274M300,304L288,290L296,276'),'#ff7a2c',8):'')+n(q('M150,240L164,226M262,236L250,222M108,300L122,288L116,274M300,304L288,290L296,276'),'#ffd05a',TO?3.4:7)]);})()
+(()=>{const h=H('124,272* 140,250 166,240* 180,248 200,238* 222,248 240,239* 264,250 278,272* 262,292 236,304* 220,298 198,308* 178,299 160,304* 140,292');return manh(.55,()=>vien(h))+f(h.d,'#2a1020')+rg('t',200,278,84,'0:#ff9a3a .5:#c93a2a .95:#3a1424')+cat(h.d,tr(200,280,90,u('t')));})()
+matTron(166,270,22,24,'#b8301a','#ffe05a')+matTron(236,270,22,24,'#b8301a','#ffe05a')
+[[96,344,17,-8],[140,354,20,6],[190,350,17,-4],[236,357,21,8],[286,350,18,-10],[322,342,14,12]].map(p=>bd(0,0,p[0],p[1],p[2]/20,p[3],0,()=>{const h=H('-24,8* -20,-10* -4,-18* 16,-14* 25,2* 18,14* -10,16*');return manh(.8,()=>vien(h))+khoi(h,'#e2502a','#7a1f2e','#ffb35a',7,5,[ct(n(q('M-14,2L-2,-6L4,4L14,-2'),'#ffd76a',3.4))]);})).join(''),'0 20h.97 26h1.04~ 40 48');
return s+[[80,214,7,0],[318,190,6,1],[124,120,5,0],[286,110,5,1],[342,236,4,0],[58,262,4,1]].map(p=>cc(p[0],p[1],tr(p[0],p[1],p[2]+3,c.k)+tr(p[0],p[1],p[2],'#ff9a2e')+tr(p[0]-1,p[1]-1,p[2]*.5,'#fff0a0'),p[3]?'0 18 34y-34o.2 40y6o.2 50':'0 24 40y-40o.1 46y6o.2 56')).join('');
};
HINH.phoenix[1]=k=>{const c=PM[1];MUC=c.k;let s=dia('#fff0cf','#ffcf7a');
s+=ct(f(C('70,330 60,250 84,196 92,140 112,190 124,230 150,330'),'#ffdf9c')+f(C('330,330 344,250 320,200 312,150 290,200 276,240 254,330'),'#ffdf9c'));
const co=(L,m,t)=>vien(L.map(v=>ong(v)))+L.map(v=>{const T=ong(v);return(TO?f(T.vien(NET*.5),MUC):'')+f(T.d,m)+f(T.vach(.5,.46,0,1),t);}).join('');
s+=co(['66,300,8 130,278,9 210,284,8','334,298,8 270,276,9 190,284,8','50,322,7 40,300,5 30,286,0','350,318,7 362,296,5 372,284,0'],'#9c5a34','#6b3424');
s+=cc(200,320,cc(206,90,dg('dau',206,92,maoMat([['200,100,7 192,72,6 202,50,5',206,30,21,10],['214,104,6 228,84,5 246,76,4',266,68,15,66]],c)),'0 16r-6 20r14~ 24r-10 30r6 36')
+(()=>{const e=H('200,76 246,104 280,162 292,226 276,290 236,324 200,330 164,324 124,290 108,226 120,162 154,104');
const nut='M198,78L212,104L194,128L208,160M160,236L150,262L170,280L158,308M244,238L256,264L240,286L252,312M208,246L200,268L214,286';
return vien(e)+rg('e',170,170,190,'0:#ff8a4a .55:#e8482c 1:#a81f34')+khoi(e,u('e'),'#8f1730',c.l,22,10,[0,(TO?n(q(nut),'#8f1730',15)+n(q(nut),'#ff9a2e',9):'')+n(q(nut),'#ffe88a',TO?4:10)])
+ct(el(150,132,13,24,'#ffd0a8',24,'opacity=".8"'));})()
+(()=>{const l=H('116,206* 128,186* 146,190* 160,166* 180,178* 200,160* 222,178* 242,166* 254,188* 274,184* 286,208* 270,226* 252,222* 242,244* 220,232* 202,250* 182,232* 160,246* 148,224* 130,228*');
return manh(.7,()=>vien(l))+f(l.d,'#3b0c1e')+cat(l.d,rg('kh',201,214,84,'0:#ffb03a .5:#e2502a .95:#6a1426')+tr(201,210,92,u('kh'))+ct(f(C('120,250 150,232 200,222 252,232 284,250 260,280 140,280'),'#ffc95a'))+cc(202,206,matTron(168,204,20,23,'#7a2c10','#ffd84d')+matTron(236,204,20,23,'#7a2c10','#ffd84d'),'0 7 9x-5 14x-5 16x5 21x5 23 36'))
+cc(202,226,(()=>{const m=H('186,224* 194,214 210,214 218,224* 212,240 202,250* 192,240');return manh(.7,()=>vien(m))+khoi(m,c.mo,c.mod,'#fff3b8',4,3);})(),'0 16y4 19y-7! 21y3 24y-7! 27y2 30y-6! 36');})(),'0 14 18r-4 21r4 24r-5 27r4 31r-2 36');
s+=co(['46,326,9 120,344,12 210,332,10 300,346,10 356,322,7','58,346,8 130,326,11 220,350,12 330,336,8','350,350,8 280,330,10 190,352,11 90,356,7','84,310,7 150,336,9 250,334,9 322,308,6'],'#b87040','#7c3e28');
s+=[[96,342,8],[306,330,8],[204,346,7]].map(p=>bd(0,0,p[0],p[1],.55,p[0]>200?40:-30,0,()=>{const l=H('0,20* -16,2 -10,-20 0,-32* 12,-18 14,4');return vien(l)+f(l.d,'#e2923e')+ct(n(q('M0,18L0,-20'),'#8a4a24',5));})).join('');
return s+ct([[84,178,7],[326,160,8],[300,100,5]].map(p=>f(q(`M${p[0]},${p[1] - p[2] * 1.6}L${p[0] + p[2]},${p[1]}L${p[0]},${p[1] + p[2] * 1.6}L${p[0] - p[2]},${p[1]}Z`),'#ff8a2b')).join(''));
};
HINH.phoenix[2]=k=>{const c=PM[2];MUC=c.k;let s=dia('#fff4c9','#ffd77a');
s+=ct(tr(200,212,128,'#ffe9a3'));
const vo=(x,y,r)=>bd(0,0,x,y,1,r,0,()=>{const m=H('-44,-6* -26,4* -14,-12* 4,4* 18,-12* 40,-4* 34,20 6,30 -30,22');return vien(m)+khoi(m,'#e8482c','#a81f34','#ff9a62',8,5);});
s+=vo(92,344,-8)+vo(316,346,10);
s+=chanChim(170,318,26,1.15,0,0,c)+chanChim(232,318,26,1.15,0,1,c);
const canh=()=>{const L=['0,0,14 -30,10,20 -58,-2,15 -84,-26,0','0,10,14 -28,26,18 -54,26,13 -78,12,0','4,22,12 -20,40,14 -44,48,9 -62,42,0'].map(v=>ong(v));return vien(L)+L.map((t,i)=>(i?ct(f(t.vien(NET*.5),MUC)):'')+f(t.d,['#ff9a2e','#ffab3a','#ffbd4c'][i])+f(t.vach(.55,.42,.05,.96),c.d)).join('');};
s+=cc(200,320,cc(112,230,dg('canhT',112,232,bd(0,0,112,226,1,0,0,canh)),'0 8 11r26! 14r-16 17r26! 20r-14 23r22 30')+cc(290,230,dg('canhP',290,232,bd(0,0,290,226,1,0,1,canh)),'0 8 11r-26! 14r16 17r-26! 20r14 23r-22 30')
+cc(200,110,dg('dau',200,116,maoMat([['200,128,8 190,96,7 204,62,6',208,34,24,8]],c)+bui(['184,118,8 166,100,8 160,80,0','216,118,8 236,104,7 246,86,0'],c.a,c.d,c.l)),'0 10r-10 14r16~ 20r-12 26r8 34')
+(()=>{const b=H(longTo(200,222,104,100,TO?9:7,15));return vien(b)+khoi(b,c.a,c.d,c.l,17,9,[0,f(C('132,258 160,236 200,248 240,236 270,258 262,306 200,326 140,306'),c.b)+ct(n(q('M172,276Q180,286 188,276M206,284Q214,294 222,284M186,300Q194,310 202,300'),'#f0c878',4))]);})()
+matTron(154,200,25,29,'#7a2c10','#ffa52e')+matTron(246,200,25,29,'#7a2c10','#ffa52e')+ct(el(126,238,14,9,'#ff8f7a',0,'opacity=".75"')+el(274,238,14,9,'#ff8f7a',0,'opacity=".75"'))
+(()=>{const d=H('178,232* 200,240 222,232* 214,254 200,262 186,254'),t=H('172,230* 186,216 200,212 214,216 228,230* 200,240');return manh(.7,()=>vien([d,t])+f(d.d,'#a81f34')+el(200,252,9,5,'#ff7f86')+khoi(t,c.mo,c.mod,'#ffc27a',5,4));})(),'0 8h.92 11y-22h1.05! 14h.93y0 17y-22h1.05! 20h.93y0 23y-14 27h.96 32');
return s+ct([[78,150,8],[330,132,9],[316,236,0]].filter(p=>p[2]).map(p=>lap(p[0],p[1],p[2]+3,'#ff9a2e')).join(''));
};
const dauLoan=(c,o)=>{o=o||{};const so=H('146,172* 146,140 166,114 200,104 234,114 254,142 256,178 246,212 206,216 174,206 154,190'),tr1=H('160,142* 134,146 110,160 92,188* 114,181 140,180 166,187* 173,164'),du=o.ha?H('168,182* 142,188 122,204* 146,212 168,206 176,192*'):H('166,180* 142,182 122,188* 140,199 162,200 174,190*');
return vien([so,tr1,du])+(o.ha?f(C('166,182 140,184 128,196 150,200 170,194'),'#8a1a2c'):'')+khoi(du,c.mo,c.mod,0,4)+khoi(so,c.a,c.d,c.l,12,7,[f(C('140,196 156,176 184,178 212,192 230,212 206,240 140,230'),c.b)])+(TO?f(no(tr1.s,NET*.5),MUC):'')+khoi(tr1,c.mo,c.mod,'#fff3b8',7,5)+el(132,158,4.4,3,c.mod,-30)
+(o.mat==='cuoi'?n(q('M182,160Q198,143 217,158'),MUC,6.5)+n(q('M217,158L231,150M212,152L222,142'),MUC,5)
:dg('mat',188,158,f(C(o.mat==='uy'?'158,150* 174,150 202,148 236,130* 222,156 206,170 184,176 166,166':'158,164* 166,144 188,136 210,142 238,128* 226,152 212,172 188,176 170,172'),MUC)+(()=>{const m=C(o.mat==='uy'?'166,156* 184,155 206,156* 200,166 186,171 172,166':'166,164* 172,150 190,143 208,152* 204,166 188,171 174,169');return f(m,'#fffdf2')+cat(m,tr(187,159,12,c.ma)+tr(187,160,6,MUC))+tr(191,154,3.4,'#fff');})()))
+(o.mat==='uy'?f(V('152,146,0 180,140,6 212,136,5 246,116,0'),c.x2||c.d):'')+(o.hong?ct(el(188,188,13,7,'#ff9aa8',0,'opacity=".75"')):'');};
HINH.phoenix[3]=k=>{const c=PM[3];MUC=c.k;let s=dia('#ffe6c4','#ffb867');
const W={w:[['#f2502c','#b8283a','#ff9a6a'],['#ff9a2e','#dd5f24','#ffd08a'],['#ffd050','#f0982c','#fff3c0']],a:'#ffc23a',d:'#e07a24',l:'#fff0b0'};
s+=ct(tr(120,120,40,'#ffd49a'));
const ca=ong('28,366,10 110,352,13 210,352,13 310,342,11 376,322,7'),nh=ong('296,344,7 322,364,6 342,384,4');
s+=vien([nh,ca])+f(nh.d,'#8a5238')+f(ca.d,'#a5633c')+f(ca.vach(.5,.5,0,1),'#6b3a2a')+ct(f(ca.vach(-.45,.22,.05,.95),'#d99a66'));
s+=cc(210,330,dg('canhT',236,206,cc(236,206,canhLon(W,236,206,.62,-18,0),'0 8r14 11r-30! 14r16 17r-26! 20r12 26'))
+dg('duoi',280,262,hangLong([[278,268,2,112],[276,262,-18,124],[272,256,-36,110]].map((p,i)=>longVu(p[0],p[1],p[2],p[3],20,[['#c4283a','#8a1638','#f06a5a'],['#f2502c','#b8283a','#ff9a6a'],['#ff9a2e','#dd5f24','#ffd08a']][i],.25))))
+chanChim(178,300,36,1.05,10,0,c)+chanChim(226,306,32,1.05,-6,0,c)
+(()=>{const b=H('86,176 100,130 140,106 184,112 216,144 246,186 284,226 300,262* 276,292 232,314 184,316 138,296 106,258 90,216');
return vien(b)+khoi(b,c.a,c.d,c.l,17,8,[f(C('78,196 118,206 150,240 178,290 220,330 120,330 70,250'),c.b),ct(n(q('M126,246Q134,256 142,246M148,270Q156,280 164,270M124,226Q130,234 138,226'),'#f0b468',4)+f(C('190,150 220,178 214,196 186,176'),c.d,'opacity=".5"'))]);})()
+cc(206,200,(()=>{const L=(A,m,w)=>hangLong(A.map(p=>longVu(p[0],p[1],p[2],p[3],w,m,.2)));
return L([[204,222,32,92],[210,212,18,108],[214,200,2,108]],W.w[0],20)+manh(.7,()=>L([[196,218,40,68],[202,208,22,82],[206,196,6,82]],W.w[1],19)+L([[186,210,52,46],[190,202,30,56],[194,192,10,58],[194,182,-8,52]],['#ff9440','#e25a26','#ffcb8a'],17))+manh(.6,()=>{const v=H('216,160 190,153 167,163 155,186 163,208 184,217 196,204 208,186');return vien(v)+khoi(v,'#ff9440','#e25a26','#ffcb8a',7,5,[0,ct(n(q('M168,178Q176,188 184,178M186,170Q194,180 202,170M168,196Q176,206 184,196M184,188Q191,197 198,188'),'#d9531f',3.5))]);});})(),'0 8r8 11r-24! 14r10 17r-20! 20r8 26')
+cc(150,200,dg('dau',160,176,maoMat([['168,122,7 184,94,6 206,78,5',226,66,18,62],['150,116,7 156,88,6 170,66,5',184,48,17,34]],c)+bui(['128,120,8 126,98,8 136,78,0','146,116,8 150,96,7 164,84,0'],c.a,c.d,c.l)
+(()=>{const m1=H('96,160* 70,162 42,178* 66,186 98,188*'),m2=H('100,192* 80,194 60,200* 80,210 104,206*');const m0=C('98,170* 74,178 60,190* 80,198 104,196*');return vien([m1,m2])+f(m0,'#8a1a2c')+f(C('100,184 82,186 72,192 88,197 104,196'),'#ff7f7a')+khoi(m2,c.mo,c.mod,0,4)+khoi(m1,c.mo,c.mod,'#fff3b0',5,4);})()
+f(C('86,150 104,138 124,150 132,180 118,206 96,204 86,180'),c.b)+matTron(128,158,21,24,'#8a2a12','#ffb52e')+n(q('M104,134Q122,122 144,132'),MUC,7)+ct(el(118,194,13,8,'#ff8f7a',0,'opacity=".8"'))),'0 6r8 10r-8! 20r-6 26'),'0 6y14h.93 10y-26h1.06! 16y-20 24y0h.95! 28');
s+=[[66,338,-20],[340,312,30],[330,388,80]].map(p=>bd(0,0,p[0],p[1],.8,p[2],0,()=>{const l=H('0,14* -14,0 -9,-20 0,-32* 11,-18 13,2');return vien(l)+khoi(l,'#ffb52e','#e0702a','#ffe39a',5,3);})).join('');
return s+ct([[60,268,5],[330,250,5],[306,116,6]].map(p=>lap(p[0],p[1],p[2]+5,'#ff8a2b')).join(''));
};
HINH.phoenix[4]=k=>{const c=PM[4];MUC=c.k;let s=dia('#ffd9c9','#ff9c7a');
s+=ct(cat(vongDia(166),bd(200,200,200,200,1,33,0,()=>['70,84,0 170,80,4 250,82,0','30,150,0 80,148,3 120,149,0','60,316,0 180,312,4 270,314,0','210,356,0 280,353,3 330,354,0','270,60,0 330,58,3 370,59,0'].map(v=>f(V(v),'#ffb99a')).join(''))));
const W={w:[['#e8332e','#9c1638','#ff8a6a'],['#ff8a2b','#d4501f','#ffc88a'],['#ffd050','#f0982c','#fff3c0']],a:'#ffb52e',d:'#d9681f',l:'#ffe9a0'};
s+=bd(200,200,178,188,.74,33,0,()=>cc(200,200,dg('lua',290,204,duoiLua(['286,196,24 340,168,24 392,176,16 462,132,0','286,214,24 340,242,24 392,234,16 466,276,0','276,205,32 344,204,30 416,210,18 500,200,0'],'#d01c36','#fb6a2c','#ffd25a'))
+manh(.75,()=>dg('canhP',218,182,cc(218,182,canhLon(W,212,190,.8,4,0,{n:8}),'0 8r18 11r-20! 15r14 19r-10! 25'))+dg('canhT',212,214,cc(212,216,canhLon(W,206,214,.8,178,1,{n:8}),'0 8r-18 11r20! 15r-14 19r10! 25')))
+manh(.75,()=>hangLong([[286,192,-10,60],[286,220,12,60],[284,206,0,72]].map(p=>longVu(p[0],p[1],p[2],p[3],15,W.w[1],.1))))
+(()=>{const b=ong('78,206,13 116,208,17 158,204,27 206,204,42 256,206,37 296,206,22 322,206,0');return vien(b)+f(b.d,'#ff5a34')+f(b.vach(.76,.26,0,1),c.d)+cat(b.d,f(C('70,214 120,214 160,206 206,204 250,212 280,226 240,238 180,238 80,232'),c.b)+ct(n(q('M150,218Q160,228 170,218M178,214Q188,224 198,214M206,216Q216,226 226,216M164,232Q174,242 184,232M194,230Q204,240 214,230'),'#eeb06a',3.6)))+ct(f(b.vach(-.62,.2,.06,.84),c.l));})()
+dg('dau',96,206,bd(224,200,104,208,.66,-24,0,()=>maoMat([['212,112,6 246,82,5 290,70,4',312,66,18,82],['194,106,6 212,70,5 250,48,4',270,38,18,62]],c)+bui(['240,186,10 280,190,13 316,172,0','248,160,10 288,156,14 328,136,0','236,132,9 274,124,13 308,102,0'],'#ff8a2b','#d4501f','#ffc88a')+dauLoan(c,{ha:1}))),'0 8x22 12x-26y-4! 20x-18 28'));
return s+ct([[78,300,7],[330,90,7],[148,340,5]].map(p=>lap(p[0],p[1],p[2]+5,'#ff6a2c')).join(''));
};
const quap=(x,y,k,r,lat,c)=>bd(0,0,x,y,k,r,lat,()=>{const N=['-2,6,7 -14,24,7 -13,44,4 -8,50,0','0,6,7 0,26,7 2,46,4 6,53,0','3,6,7 14,24,7 16,42,4 20,48,0'].map(v=>ong(v));return manh(.7,()=>vien(N)+N.map(t=>f(t.d,c.mo)+ct(f(t.vach(.5,.46,0,1),c.mod))).join(''));});
HINH.phoenix[5]=k=>{const c=PM[5];MUC=c.k;let s=dia('#dff6f7','#8fdde0');
s+=mayNen(230,96,.8,0,'#c5eef0')+mayNen(300,330,.9,1,'#c5eef0');
const m1=['#2f9fd0','#1b5f9e','#9fe6f5'],m2=['#35cdd0','#1c8fae','#c9fff6'],m3=['#a9f2e4','#5cc9cc','#fff'],du=['#2fa9cf','#1a5f9c','#bff6f2'];
const gia=[ong('66,226,7 66,300,7 66,346,7'),ong('30,356,7 66,346,8 102,356,7')],v=H(tron(66,176,54)),v2=H(tron(66,176,41));
s+=vien(gia)+gia.map(t=>f(t.d,'#b5562e')+f(t.vach(.5,.5,0,1),'#7a3424')).join('')+vien(v)+khoi(v,'#ffc84f','#c8812c','#fff0ae',10,5)+ct([0,1,2,3,4,5,6,7].map(i=>tr(66+47.5*Math.cos(i*PI/4+.4),176+47.5*Math.sin(i*PI/4+.4),3.4,'#e8503a')).join(''))+manh(.6,()=>vien(v2))+f(v2.d,'#d6f4fb')
+cat(v2.d,manh(.6,()=>cc(66,210,bd(224,200,52,192,.4,12,1,()=>{const T=ong('224,180,24 236,240,32 240,320,46');return vien(T)+f(T.d,'#7fd3e2')+dauLoan({...c,a:'#7fd3e2',d:'#58a9cb',l:'#e2fffb',b:'#f4feff',mo:'#ffe2a0',mod:'#e0b06a'},{mat:'cuoi'});}),'0 10r8 18r-8 26r6 34'))+f(q('M36,214L88,128L100,133L50,222Z'),'#fff','opacity=".45"'));
s+=bd(236,364,252,366,.86,0,0,()=>cc(236,340,dg('duoi',262,270,longDuoi('252,262,6 306,262,8 346,222,8 352,170,5',352,150,18,2,c,du)+longDuoi('250,272,6 312,296,8 362,284,8 382,244,5',386,224,17,14,c,du)+longDuoi('246,280,6 290,330,8 342,346,8 378,326,5',392,314,17,52,c,du))
+dg('canhP',252,206,cc(252,206,bd(0,0,254,206,.8,18,0,()=>canhLua(m1,m2,m3,['#ffcf5a','#d98a2c','#fff0b0','#b8701f'],{n:8,g0:-84,g1:80})),'0 10r-14 18r12 26r-12 34'))
+chanChim(228,296,48,1.1,0,0,c)
+(()=>{const T=ong('192,104,15 214,126,17 212,162,20 204,204,37 228,250,42 262,276,20 286,284,0');return vien(T)+f(T.d,c.a)+cat(T.d,f(C('150,176 196,176 204,206 206,240 240,296 180,300 150,240'),c.b)+ct(n(q('M176,206Q184,216 192,206M174,228Q182,238 190,228M184,248Q192,258 200,248'),'#7cc8dc',3.4)))+f(T.vach(-.6,.4,.04,.96),c.d);})()
+cc(212,252,(()=>{const d=ong('190,276,8 168,292,7.5 162,314,6');return manh(.8,()=>vien(d))+chanChim(162,308,12,.95,26,0,c)+f(d.d,c.mo)+f(d.vach(.5,.46,0,1),c.mod)+manh(.75,()=>hangLong([[210,240,142,50],[220,252,108,46],[214,244,126,58]].map(p=>longVu(p[0],p[1],p[2],p[3],15,[m2[1],'#146f8c',m2[0]],.1))));})(),'0 10r-10 18r6 26r-8 34')
+manh(.8,()=>hangLong([[262,212,40,46],[252,204,16,50],[244,196,-10,44]].map(p=>longVu(p[0],p[1],p[2],p[3],14,m2,.1))))
+hangLong([[226,252,58,66],[214,262,80,60],[240,246,40,62]].map(p=>longVu(p[0],p[1],p[2],p[3],16,m2,.1)))
+manh(.62,()=>hangLong([[230,168,60,40],[194,168,128,38],[222,178,80,46],[202,178,106,44]].map(p=>longVu(p[0],p[1],p[2],p[3],11,m3,0))))
+dg('dau',204,122,cc(208,140,bd(224,200,206,124,.62,16,0,()=>maoMat([['206,112,5 206,78,5 224,48,4',230,28,17,18],['230,120,5 260,94,5 284,68,4',302,52,16,46],['246,146,5 288,138,5 318,128,4',338,124,15,76]],c)+bui(['242,192,9 270,206,12 300,196,0','250,164,9 282,166,12 312,152,0'],c.a,c.d,c.l)+dauLoan(c,{mat:'cuoi',hong:1})),'0 10r-12x-4 18r10x3 26r-10 34')),'0 10x-6r-3 18x6r3 26x-5r-3 34'));
return s+[[186,72,0],[338,92,1],[150,300,0]].map((p,i)=>cc(p[0],p[1],canhHoa(p[0],p[1],.8,30+i*70,'#ff9cc4','#e8649a'),'0 40x-16y22r60 80')).join('');
};
HINH.phoenix[6]=k=>{const c=PM[6];MUC=c.k;let s=dia('#ffe0da','#f59a94');
const m1=['#d01c3c','#820f38','#ff7a7a'],m2=['#f4562c','#b8282e','#ffab7a'],m3=['#ffc23a','#e07a24','#fff0b0'],tay=['#ea3f3c','#a81e3a','#ff9a7a','#9c1a38'],du=['#d8263e','#8a1038','#ffb08a'];
s+=ct(tr(118,116,44,'#ffc9bd'));
s+=bd(200,366,188,347,.8,0,0,()=>cc(200,330,dg('duoi',190,270,longDuoi('196,262,6 140,284,8 88,268,8 58,224,5',46,204,18,-28,c,du)+longDuoi('196,272,6 144,312,8 86,314,8 46,286,5',30,270,17,-48,c,du)+longDuoi('206,274,6 256,310,8 312,314,8 350,290,5',366,276,17,50,c,du))
+dg('canhP',236,186,cc(238,186,bd(0,0,238,188,.98,4,0,()=>canhLua(m1,m2,m3,tay,{n:9})),'0 10r10 14r1! 24r2 32'))
+bd(188,347,200,366,1.25,0,0,()=>dg('bay',200,360,(()=>{const m=H('30,380* 56,371 66,370 68,350 88,340 110,348 118,361 142,352 190,346 238,352 260,360 266,344 288,334 312,346 316,364 332,368 366,379* 312,388 200,392 90,388');return vien(m)+khoi(m,'#ffd0a0','#f08a5a','#ffe9cf',12,5,[0,ct(n(q('M78,372Q76,356 90,356Q102,358 98,368Q92,374 88,366M282,366Q276,350 290,348Q304,350 300,362Q294,368 290,360M144,380Q138,368 150,366Q162,368 158,377Q152,380 150,374M234,380Q240,368 228,366Q216,368 220,377Q226,380 228,374'),'#c8323e',4.5))]);})()))
+chanChim(174,300,44,1.1,4,0,c)+chanChim(242,300,44,1.1,-4,1,c)
+(()=>{const T=ong('204,100,18 220,126,19 214,156,24 202,196,40 206,240,42 210,274,22 212,292,6');return vien(T)+f(T.d,c.a)+f(T.vach(-.6,.44,.04,.96),c.d)+f(T.dai(-.2,.7,.3,.8),'#ffb07a','opacity=".55"')+ct(n(vay(T,.4,.86,[-.7,-.35,0,.35,.7],.06,1.4),'#a3143a',3));})()
+hangLong([[208,250,90,52],[170,250,104,54],[244,250,76,54],[186,256,92,56],[230,256,88,56]].map(p=>longVu(p[0],p[1],p[2],p[3],17,m2,0)))
+dg('ao',164,180,cc(166,178,(()=>{const L=ong('150,196,18 174,184,17 212,206,14 250,224,9 280,226,0'),A=[],B=[];for(let i=0;i<8;i++){const p=nghich(L.at(.94-i*.125,0));A.push(longVu(p[0],p[1],44+i*10,i<3?92:88-i*3,17,m1,.2));if(i<7)B.push(longVu(p[0],p[1],48+i*10,54,14,m2,.2));}
const K=[];for(let i=0;i<7;i++){const p=nghich(L.at(.86-i*.13,-.5));K.push(longVu(p[0],p[1],50+i*10,36,13,['#ff8f3a','#dd5a24','#ffd08a'],.1));}
const C2=ong('150,202,15 174,190,17 212,209,14 250,226,9 290,230,0');
return hangLong(A)+manh(.62,()=>hangLong(B)+hangLong(K))+manh(.62,()=>vien(C2))+f(C2.d,'#ea3f3c')+f(C2.vach(.5,.5,.04,.98),'#a81e3a')+ct(f(C2.vach(-.5,.24,.06,.9),'#ff9a7a'));})(),'0 10r-6 14r9! 24r5 32'))
+manh(.62,()=>hangLong([[232,150,54,38],[188,152,136,38],[220,158,76,44],[200,160,108,44]].map(p=>longVu(p[0],p[1],p[2],p[3],11,m3,0))))
+dg('dau',206,116,cc(212,130,bd(224,200,216,122,.66,-4,0,()=>maoMat([['212,108,5 214,74,5 230,46,4',236,26,17,16],['232,118,5 264,90,5 286,62,4',302,46,16,44],['242,140,5 284,126,5 312,110,4',332,102,15,68]],c)+bui(['236,192,9 264,208,12 294,200,0','246,162,9 280,166,13 312,152,0'],'#f4562c','#b8282e','#ffab7a')+dauLoan({...c,x2:'#ffb52e'},{mat:'mo'})),'0 10r10 14r-12! 24r-8 32')),'0 10y3 14y-6! 24y-4 32'));
return s+ct([[60,130,6],[352,286,6]].map(p=>lap(p[0],p[1],p[2]+6,'#f4562c')).join(''));
};
HINH.phoenix[7]=k=>{const c=PM[7];MUC=c.k;let s=dia('#ffeab5','#ffc04f');
s+=ct(cat(vongDia(166),f('M200,20L230,212L170,212ZM20,60L200,190L180,230ZM380,60L200,190L220,230Z','#fff5d2')));
s+=lg('lo',0,130,0,390,'0:#ffb52e .4:#fb5a2c 1:#c01d3c')+lg('ld',0,130,0,390,'0:#e07a24 .4:#b8322e 1:#7a0f38')+lg('ls',0,130,0,390,'0:#fff0a0 .5:#ffb070 1:#ff7a6a');
const m1=[u('lo'),u('ld'),u('ls')],m2=['#ffb23a','#ee6f2a','#ffe09a'],m3=['#ffe06a','#f5ab34','#fff8d0'],tay=['#ffd24a','#ee9a2a','#fff6c4','#c9651f'],du=['#f4562c','#b8322e','#ffd88a'];
const canh=()=>canhLua(m1,m2,m3,tay,{tay:'-10,14,18 14,-34,19 54,-74,16 98,-72,11 130,-30,0',g0:60,g1:100,d:1.66,n:9,t:.74});
s+=bd(200,212,200,214,.9,0,0,()=>cc(200,200,lat2(()=>longDuoi('192,262,7 176,304,10 150,342,10 122,366,6',106,378,20,-118,c,du))+longDuoi('200,264,7 206,310,10 196,352,10 200,384,6',200,404,21,180,c,du)
+dg('canhP',226,170,cc(226,170,bd(0,0,224,176,1,0,0,canh),'0 9r-14 14r12! 20r-10 25r8! 34'))+dg('canhT',174,170,cc(174,170,bd(0,0,176,176,1,0,1,canh),'0 9r14 14r-12! 20r10 25r-8! 34'))
+(()=>{const T=ong('206,62,17 222,88,20 220,120,26 204,168,43 200,214,42 200,252,25 200,276,4');return vien(T)+rg('ng',180,150,110,'0:#ffd98a .5:#ff9a3e 1:#f0602c')+f(T.d,u('ng'))+f(T.vach(-.62,.42,.04,.98),'#d8452a','opacity=".8"')+ct(n(vay(T,.48,.86,[-.68,-.34,0,.34,.68],.06,1.3),'#c23a26',3.2));})()
+lat2(()=>quap(166,266,1.25,14,0,c)+manh(.7,()=>hangLong([[182,238,132,48],[188,244,90,50],[182,242,112,58]].map(p=>longVu(p[0],p[1],p[2],p[3],16,m2,0)))))
+manh(.66,()=>hangLong([[246,130,50,46],[188,134,140,46],[234,142,72,54],[200,144,116,54],[217,146,94,62]].map(p=>longVu(p[0],p[1],p[2],p[3],13,['#ff6a2c','#c22b36','#ffc06a'],0))))
+dg('dau',204,80,cc(208,92,bd(224,200,210,84,.78,-4,0,()=>maoMat([['188,108,5 176,74,5 184,44,4',186,22,17,0],['210,108,6 216,68,6 234,34,5',242,10,21,16],['232,116,5 262,84,5 288,62,4',304,46,17,46]],c)+bui(['236,196,10 268,218,14 306,216,0','248,170,10 288,178,15 328,164,0','244,142,10 280,138,14 314,116,0'],'#ff6a2c','#c22b36','#ffc06a')+dauChim(c)),'0 9r8 14r-10! 24r-6 34')),'0 9y8 14y-12! 20y-2 25y-8! 34'));
return s+ct([[52,330,7],[348,330,7],[70,82,6],[334,74,6]].map(p=>lap(p[0],p[1],p[2]+6,'#ff8a2b')).join(''));
};
HINH.phoenix[8]=k=>{const c=PM[8];MUC=c.k;let s=dia('#2a2f6b','#ffd98a');
s+=ct(tr(168,154,98,'#45467f')+tr(168,154,84,'#fff3c4')+tr(226,128,12,'#f3dc9a')+tr(116,196,14,'#f3dc9a')+tr(108,128,8,'#f3dc9a')+[[318,130],[340,190],[300,84],[60,250],[92,300],[296,160]].map(p=>tr(p[0],p[1],2.6,'#fff')).join(''));
const m1=['#ffb52c','#c26e1a','#fff0a8'],m2=['#ffd24a','#df9222','#fff8cc'],m3=['#fff0a8','#f0bf4a','#fff'],du=['#ffc02e','#c9781c','#fffbe0'];
s+=bd(200,212,200,218,.84,0,0,()=>{let s='';
const ca=ong('8,268,14 70,276,14 150,270,13 236,276,11 320,262,8 372,240,4'),nh=ong('84,274,7 58,300,6 36,322,4');
const la=(x,y,k,r,m)=>bd(0,0,x,y,k,r,0,()=>{const l=H('0,24* -14,20 -34,24* -30,4 -44,-12* -22,-16 -16,-32* 0,-22 0,-46* 6,-22 20,-32* 22,-16 44,-12* 30,4 34,24* 14,20');return vien(l)+khoi(l,m[0],m[1],m[2],8,4)+ct(n(q('M0,24L0,-34M0,16L-30,-8M0,16L30,-8'),m[1],4));});
const X=['#4fb86a','#1f7a52','#a5ec9a'];
s+=vien([nh,ca])+f(nh.d,'#7a4a34')+f(ca.d,'#96603c')+f(ca.vach(.5,.5,0,1),'#5c3424')+ct(f(ca.vach(-.45,.22,.05,.95),'#c99064'));
s+=la(34,336,.74,-34,X)+la(366,226,.66,34,X)+la(30,244,.6,-46,['#ff9f3a','#cf5f2a','#ffd48a']);
s+=[[84,258],[70,248],[92,244]].map(p=>bongHoa(p[0],p[1],.5,10,'#c9a0ff','#8a5fd6','#fff3a0')).join('');
s+=dg('duoi',240,240,cc(240,238,longDuoi('236,238,8 290,218,10 338,262,11 352,330,9 346,366,6',344,384,19,184,c,du)+longDuoi('234,240,8 282,232,11 314,284,11 316,350,9 304,390,6',298,408,19,196,c,du)+longDuoi('220,246,8 226,290,11 200,344,11 160,376,9 136,384,6',116,386,18,262,c,du)+longDuoi('226,244,9 246,290,12 236,350,12 208,396,9 192,410,6',176,422,19,236,c,du)+longDuoi('230,240,10 270,256,13 280,320,13 258,390,10 250,412,6',244,432,21,192,c,du),'0 12r-4 22r4 32r-3 42'));
s+=cc(200,262,(()=>{const T=ong('150,56,14 178,74,15 188,102,16 172,132,20 156,166,32 170,210,36 212,238,27 250,238,14 268,232,0');return vien(T)+rg('ng',150,178,100,'0:#fffef0 .5:#ffe98a 1:#ffbf33')+f(T.d,u('ng'))+f(T.vach(-.6,.42,.04,.98),'#dc9226')+ct(n(vay(T,.4,.64,[-.4,0,.4,.75],.06,1.4),'#dc9a2c',3));})()
+[[158,236,0],[200,244,0]].map(p=>bd(0,0,p[0],p[1],1,p[2],0,()=>{return quap(0,0,1,0,0,c)+manh(.7,()=>hangLong([[-12,-24,84,34],[14,-24,96,34],[0,-26,90,40]].map(h=>longVu(h[0],h[1],h[2],h[3],15,m2,0))));})).join('')
+dg('canh',184,160,cc(180,162,hangLong([[212,218,34,86],[208,204,24,108],[202,190,14,122],[196,178,4,126]].map(p=>longVu(p[0],p[1],p[2],p[3],17,m1,.25)))+manh(.62,()=>hangLong([[194,214,46,54],[192,202,32,70],[188,188,20,80],[184,174,8,80]].map(p=>longVu(p[0],p[1],p[2],p[3],15,m2,.2)))+hangLong([[176,204,58,38],[178,192,42,46],[176,178,26,50],[174,166,12,48]].map(p=>longVu(p[0],p[1],p[2],p[3],13,m3,.1)))),'0 10 14r-18! 18r4 22r-14! 28'))
+manh(.62,()=>hangLong([[190,138,52,40],[152,138,132,36],[180,148,76,46],[162,148,106,44]].map(p=>longVu(p[0],p[1],p[2],p[3],11,m3,0))))
+dg('dau',168,74,cc(172,80,bd(224,200,160,72,.62,-2,0,()=>maoMat([['196,110,5 192,76,5 204,46,4',208,24,19,8],['222,112,5 242,80,5 266,58,4',282,42,18,42],['242,132,5 280,118,5 310,108,4',332,102,17,72]],c)+bui(['240,190,9 268,212,13 302,212,0','250,164,9 284,172,13 320,160,0'],'#ffab33','#cf6a24','#ffe9a0')+dauLoan(c,{mat:'uy'})),'0 10r14y-3 24r12 32r-3 40')),'0');
return s;});
return s+cc(96,96,n(q('M86,118Q74,112 68,98M72,132Q52,124 44,102'),'#ffe98a',5),'0 9 12o1x-4 22o1x-14 28o0x-20',1);
};
HINH.cat=[];
const CM={
9:{a:'#474bb0',d:'#2b2a75',e:'#1d1b52',l:'#8f9bff',s:'#c9d2ff',t:'#ff9cc6',td:'#c75a9a',g:'#ffd257',gd:'#d08c24',gl:'#fff3b8',v1:'#ffb21e',v2:'#ffe46b',x1:'#18a8d8',x2:'#8df4ff',k:'#0e0f33'}
};
function matMeo(x,y,k,lat,c1,c2,o){o=o||{};const dx=(o.nx||0)*(lat?-1:1),dy=o.ny||0;return bd(0,0,x,y,k,0,lat,()=>{const D=C('0,4* -16,-20 -40,-24 -62,-8* -46,14 -18,14');
const mi=o.mi?-46+48*o.mi:0,dm=o.da||['#888','#666'];
return dg('mat',-30,-4,f(C('4,9* -12,-25 -38,-32 -60,-22 -68,-19* -65,-3 -50,19 -16,21'),MUC)+cat(D,f(D,c1)+el(-30,13,30,15,c2)+cc(-31,-4,el(-31+dx,-4+dy,o.hep||6,17,MUC),lat?dao(o.liec):o.liec)+f(q('M4,8Q-14,-28 -42,-32L-76,-18Q-44,-20 -20,-8Z'),'rgba(20,10,60,.3)')
+(o.mi?f(q(`M8,4Q-30,${mi} -70,-10L-80,-50L10,-50Z`),dm[0])+ct(n(q(`M-2,-10Q-30,${mi - 13} -60,-19`),dm[1],4))+n(q(`M8,4Q-30,${mi} -70,-10`),MUC,7):''))
+tr(-39+dx,(o.mi?Math.max(-12,mi/2+6):-13)+dy,5.4,'#fff')+ct(tr(-22+dx,5+dy,2.8,'#fff')));});}
const MOMEO={
thuong:()=>n(q('M180,179Q180,190 167,190M180,179Q180,190 193,190'),MUC,4.5),
nhech:()=>f(q('M190,189L200,186L196,198Z'),'#fff')+n(q('M180,179Q181,191 168,189M180,179Q182,193 197,188Q206,184 209,176'),MUC,4.8)+ct(n(q('M205,173L213,178'),MUC,3.6)),
cuoi:()=>f(C('162,186* 171,189 180,183 189,189 198,186* 195,200 180,208 165,200'),MUC)+f(C('168,192* 180,190 192,192* 190,200 180,204 170,200'),'#ff7f9c')+n(q('M180,179L180,185'),MUC,4.5),
nghiem:()=>n(q('M180,179L180,186M161,186Q172,192 180,186Q188,192 199,186'),MUC,4.8)
};
function dauMieu(c,o){o=o||{};let s='';
const ta='112,120* 92,76 92,18* 132,40 166,86*',tb='194,86* 228,40 268,18* 268,76 248,120*',ca='106,128 114,102 134,87 162,81 198,81 226,87 246,102 254,128 263,150* 249,160 254,177* 236,183 216,202 194,211 166,211 144,202 124,183 106,177* 111,160 97,150*';
const t1=khoi(ta,c.a,c.d,c.l,5,6)+f(C('116,108* 104,76 103,44* 128,61 148,89*'),c.td)+f(C('121,104* 112,84 113,60* 130,73 143,90*'),c.t)+ct(f(q('M112,114Q124,102 122,84Q133,96 134,86Q145,94 152,90L130,118Z'),c.s));
const t2=khoi(tb,c.a,c.d,c.l,10,5)+f(C('244,108* 256,76 257,44* 232,61 212,89*'),c.td)+f(C('239,104* 248,84 247,60* 230,73 217,90*'),c.t)+ct(f(q('M248,114Q236,102 238,84Q227,96 226,86Q215,94 208,90L230,118Z'),c.s));
s+=CD&&o.tai?vien(H(ca))+cc(138,112,vien(H(ta))+t1,o.tai)+cc(222,112,vien(H(tb))+t2,dao(o.tai)):vien([H(ta),H(tb),H(ca)])+t1+t2;
s+=khoi(ca,c.a,c.d,c.l,13,7);
s+=(o.nen||'')+f(C('180,166* 192,164 208,176 206,194 192,206 180,208 168,206 154,194 152,176 168,164'),c.l)+ct(f(C('186,207* 200,200 208,188 208,176 212,192 200,206'),c.d,'opacity=".45"'));
o.da=o.da||[c.a,c.d];const m0=matMeo(168,146,1,0,c.v1,c.v2,o),m1=matMeo(192,146,1,1,c.x1,c.x2,o),nh=d=>n(q(d),MUC,9),h0=nh('M164,152Q138,112 106,144'),h1=nh('M196,152Q222,112 254,144');
s+=o.nhay?cc(180,144,h0+m1,'0 11.9 12o0 24o0 24.1')+cc(180,144,m0+h1,'0 11.9 12o1 24o1 24.1',1):cc(180,144,m0+m1,o.nham);
if(o.hip)s+=cc(180,144,h0+h1,o.hip,1);
s+=f(C('170,169* 180,165 190,169* 180,180'),c.t)+(MOMEO[o.mieng]||MOMEO.thuong)()+ct(f(q('M154,178L154,178.1M146,186L146,186.1M206,178L206,178.1M214,186L214,186.1'),'none',`stroke="${c.d}" stroke-width="4" stroke-linecap="round"`)+n(q('M134,180Q108,173 84,178M134,189Q110,193 92,204M226,180Q260,172 290,178M226,189Q256,193 280,206'),MUC,3));
return s+(o.an||'');}
const banGio=(c,x,y,k,r,lat)=>bd(80,208,x,y,k,r||0,lat,()=>{const h=H('60,212 57,199 62,190 70,189 75,182 85,182 90,188 98,190 102,200 99,212 90,221 69,221');
return[vien(h),khoi(h,c.a,c.d,c.l,6,5)+f(C('80,203 87,209 84,216 75,216 71,209'),c.t)+ct(el(66,200,4,5,c.t,-30)+el(75,192,4,5,c.t,-8)+el(86,192,4,5,c.t,14)+el(94,200,3.8,4.8,c.t,34))];});
const duoiMeo=(s,c,t,m)=>{const d=ong(s);return{T:d,ve:vien(d)+f(d.d,c.a)+f(d.vach(.5,.45,0,1),c.d)+ct(f(d.vach(-.55,.16,.05,.95),c.l))+(m?f(d.dai(-1,1,t,1),m):'')};};
const nguc=(c,x,y,k,l2)=>bd(180,214,x,y,k,0,0,()=>{const h=H('140,216* 141,238 132,256* 151,256 154,278* 170,268 181,294* 192,266 211,276* 211,252 230,250* 217,236 217,216*');
return manh(.5,()=>vien(h))+f(h.d,c.l)+ct(f(C('192,216* 197,240 192,266* 211,276* 211,252 230,250* 217,236 217,216*'),l2));});
const chuong=(x,y,r,c)=>bd(0,0,x,y,r/20,0,0,()=>{const b=H(tron(0,0,20));return vien(b)+khoi(b,c.g,c.gd,c.gl,9,6,[0,f(q('M-20,1L20,1L20,7L-20,7Z'),c.gd)])+el(0,11,5,4,MUC)+f(q('M-1.6,11L1.6,11L1.6,20L-1.6,20Z'),MUC);});
const honMeo=(x,y,r,c,l)=>bd(0,0,x,y,r/10,0,0,()=>{const h=H('-9,-15* -4,-9 4,-9 9,-15* 11,0 6,9 2,11 0,18* -4,12 -8,8 -11,0');return manh(.5,()=>vien(h))+f(h.d,c)+f(C(tron(0,0,6,5)),l)+tr(-3,-1,1.7,MUC)+tr(3,-1,1.7,MUC);});
HINH.cat[9]=k=>{
const c=CM[9];MUC=c.k;let s=dia('#e9e6ff','#c9c2fa');
s+=ct([0,1,2,3,4,5,6,7,8].map(i=>{const q=(186-i*8.6)*PI/180,x=200+183*Math.cos(q),y=208+178*Math.sin(q);return cc(x,y,dg('bay',x,y,honMeo(x,y,8.6,i%2?'#2fb9df':'#ffb62e',i%2?'#d8fbff':'#fff6cf'),`animation-delay:-${s1(i * .4)}s`),`0 ${9 + i * 1.6} ${11.5 + i * 1.6}y-8k1.5! ${16 + i * 1.6}`);}).join(''));
const D=ong('276,378,10 304,354,14 333,314,20 354,249,27 351,176,32 319,108,31 255,56,24 170,41,15 98,62,8 48,102,0');
const duoi=vien(D)+lg('tr',300,372,230,30,'0:#474bb0 .14:#7b5fd0 .36:#ffa94a .62:#ffd866 1:#fffbe0')+f(D.d,u('tr'))+f(D.vach(-.62,.4,.22,.99),'#ea932f','opacity=".5"')+ct(f(D.vach(.6,.16,.16,.9),'#fffef0')+[[346,214,7,9],[326,160,5,6],[354,176,4,5],[292,96,6,5],[226,48,4,3]].map(p=>el(p[0],p[1],p[2],p[3],'#e79a35',0,'opacity=".55"')).join(''));
const sao=cc(52,100,dg('treo',52,100,n('M52,100L50,140',c.gd,3.5)+cc(50,162,bd(0,0,50,162,1.06,-8,0,()=>{const v=H('0,-22* 6,-7* 21,-6* 9,4* 13,19* 0,10* -13,19* -9,4* -21,-6* -6,-7*');return manh(.75,()=>vien(v))+f(v.d,c.g)+ct(f(q('M0,-22L6,-7L21,-6L9,4L13,19L0,10Z'),c.gd));}),'0 8 28r360!')),'0 8 11r36! 16r-24 20r26! 26r-15 32r9 38r-4 44');
s+=cc(276,378,dg('duoi',276,378,duoi+sao),'0 6r-.8 9r1.2! 14r-.5 18r1.2! 26')+toe(66,172,40,'#ff9d2e','0 7k.2 9o1k1.1! 13k.5r40')+toe(72,166,32,'#ff9d2e','0 16k.2 18o1k1.1! 22k.5r40');
const nen=s;s='';
const than=H('142,214* 222,212* 256,252 284,308 298,352 288,384 250,391 196,390 180,362 162,316 142,290 128,252'),bt=H('130,378 138,363 164,361 180,371 182,387 166,394 142,394 129,388');
const ch=ong('178,256,28 175,306,21 168,350,16 162,378,15'),tay=ong('158,254,27 130,276,22 106,279,18.5 91,256,15.5 83,230,13 80,208,12');
const kbTay='0 2 6x9y12r14 8.5x-14y-30r-6! 11x-6y-8r6 14x7y6r13 17x-14y-30r-7! 20x-5y-7r3 26',tayDong=v=>cc(150,262,dg('ao',150,262,v),kbTay);
s+=tayDong(f(tay.vien(NET,.02,1),MUC))+vien(than)+f(ch.vien(NET,.06,1),MUC)+khoi(than,c.a,c.d,c.l,24,6)+chanGap(c,'212,330 242,302 280,314 300,348 294,380 256,392 218,388 202,360','186,382 198,367 232,365 254,376 254,389 226,394 198,393','M206,384L206,391M220,384L220,391');
s+=f(ong([.2,.34,.55,.8,1].map((v,i)=>{const p=nghich(ch.at(v,-1,1.6));return p.slice(0,2).map(s1).join(',')+','+[0,1.7,2.6,3,3][i];}).join(' ')).d,MUC)+vien(bt)+f(ch.d,c.a)+f(ch.vach(-.6,.42,.02,1),c.d)+ct(f(ch.vach(.62,.16,.2,1),c.l))+khoi(bt,c.a,c.d,c.l,6,5)+ct(n(q('M148,382L148,391M162,382L162,391'),MUC,3.5));
const vong=(T,t0,t1)=>f(T.vien(NET*.3,t0-.012,t1+.012),MUC)+f(T.dai(-1,1,t0,t1),c.g)+ct(f(T.dai(-1,-.1,t0,t1),c.gd));
s+=vong(ch,.62,.74);
const bx=banGio(c,80,208,1);
s+=tayDong(bx[0]+f(tay.d,c.a)+f(tay.vach(-.58,.42,.1,1),c.d)+ct(f(tay.vach(.6,.16,.2,.9),c.l))+vong(tay,.61,.73)+bx[1]);
s+=nguc(c,180,214,1,'#6f78e4');
const vg=ong('128,212,2 148,226,9 178,233,10 208,226,9 230,212,2');
s+=vien(vg)+f(vg.d,'#e8375f')+f(vg.vach(-.5,.5,0,1),'#a81c4c');
s+=cc(180,214,dg('dau',180,214,bd(180,146,178,156,.88,-6,0,()=>dauMieu(c,{nx:-5,ny:1,mi:.3,liec:'0 2x-6y-3 22x-6y-3 26',tai:'0 2r-6 5 6r8 9r-5! 14r4 17r-5! 22',nham:'0 28 28.1o0 38o0 38.1',hip:'0 28 28.1o1 38o1 38.1',an:f(C('180,92* 169,101 167,114 180,125* 193,114 191,101'),c.gd)+f(C('180,95* 171,103 169,113 180,121* 185,108'),c.gl)+ct(f(C('150,97* 158,104 158,114 153,121* 148,108'),c.g)+f(C('210,97* 202,104 202,114 207,121* 212,108'),c.g))}))),'0 3x-3r-3 6x3y4r5 9x-7y-4r-8! 14x1y3r3 17x-7y-4r-8! 22x-2r-3 28y3r5 38y3r5 43');
s+=cc(178,230,dg('chuong',178,230,chuong(180,246,17,c)),'0 8 9r-18 11r20 13r-15 15r12 17.5r-18 20r18 23r-11 26r6 29');
s=nen+cc(215,392,s,'0 3 6h.965w1.015 9h1.03w.99! 14h.98 17h1.025! 23 28h.985 38h.985 43');
return s+ct(lap(254,232,8,'#fff')+lap(296,212,9,'#a79df0'));
};
const _cm={t:'#ff9cc6',td:'#c75a9a',g:'#ffd257',gd:'#d08c24',gl:'#fff3b8',v1:'#ffb21e',v2:'#ffe46b',x1:'#18a8d8',x2:'#8df4ff'};
Object.assign(CM,{
0:{..._cm,a:'#ffe6bd',d:'#eeb67c',e:'#b9743f',l:'#fffaf0',s:'#fff',k:'#3a2018'},
1:{..._cm,a:'#b9a58e',d:'#857063',e:'#5c4a48',l:'#f1e6d6',s:'#fff8ec',k:'#2c2024'},
2:{..._cm,a:'#3b3a5e',d:'#232240',e:'#151430',l:'#7d7cb4',s:'#b9b8e4',k:'#0b0a1e'},
3:{..._cm,a:'#e8a765',d:'#b86f3c',e:'#7c4326',l:'#fff0d8',s:'#fff',k:'#3a1c12'},
4:{..._cm,a:'#e9e2ff',d:'#a99be0',e:'#7060b8',l:'#ffffff',s:'#fff',k:'#241a52'},
5:{..._cm,a:'#4a52a8',d:'#2b2f70',e:'#1b1c4a',l:'#95a0ff',s:'#cfd6ff',k:'#0e1030'},
6:{..._cm,a:'#e4f1ff',d:'#9dbfee',e:'#5f86c8',l:'#ffffff',s:'#fff',k:'#1c3160'},
7:{..._cm,a:'#ffcb45',d:'#d98a1f',e:'#a35c14',l:'#fff7c8',s:'#fffbe2',k:'#4a2508'},
8:{..._cm,a:'#6d63c9',d:'#43389a',e:'#2a2268',l:'#b9b2ff',s:'#e2deff',k:'#150f3a'}
});
const nep=(T,ben,t0,w)=>ong([0,.3,.65,1].map((e,i)=>{const p=nghich(T.at(t0+(1-t0)*e,ben,1));return p.slice(0,2).map(s1).join(',')+','+[0,w*.7,w,w][i];}).join(' ')).d;
const HBAN='-15,-13 -2,-17 12,-13 17,-2 15,9 0,12 -17,12 -24,3';
function chanThu(c,s,o){o=o||{};const T=ong(s),e=nghich(T.at(1)),ben=o.ben||1,w=+s.trim().split(/\s+/).pop().split(',')[2],z=o.p||[0,0,0],kb=(o.k||1)*w/13;
const B=fn=>bd(0,0,e[0]+z[0],e[1]+z[1],kb,z[2]||0,o.lat,fn),ban=B(()=>H(HBAN));
return{h:T,T,ban,ve:()=>ct(f(nep(T,-1,o.t0==null?.34:o.t0,2)+nep(T,1,o.t1==null?(o.t0==null?.34:o.t0):o.t1,2.4),MUC))+f(T.d,c.a)+f(T.vach(-.58*ben,.4,.12,1),c.d)+ct(f(T.vach(.6*ben,.15,.2,.92),c.l))+(o.vang?o.vang(T):'')
+B(()=>khoi(ban,c.a,c.d,c.l,6,4)+ct(n(q('M-8,3L-9,11M3,4L3,12'),MUC,3.2))+(o.dem?f(C('-8,0 0,-5 8,0 6,7 -6,7'),c.t):''))};}
const ghepThu=(than,L)=>vien([...than.map(t=>t.h),...L.map(l=>l.h),...L.map(l=>l.ban)])+than.map(t=>t.ve()).join('')+L.map(l=>l.ve()).join('');
function chanGap(c,d,b,ng,them){d=H(d);b=H(b);return ct(f(no(d.s,3),MUC))+khoi(d,c.a,c.d,c.l,12,5,them)+vien(b)+khoi(b,c.a,c.d,c.l,5,4)+ct(n(q(ng),MUC,3.2));}
function vongCo(c,s,m,md,x,y,y1,r){const g=ong(s);return vien(g)+f(g.d,m)+f(g.vach(-.5,.5,0,1),md)+dg('chuong',x,y,chuong(x,y1,r,c));}
const chiRoi=(x,y,t,kb)=>[cc(x,y,vien([t.h,t.ban]),kb),cc(x,y,t.ve(),kb)];
const xa=c=>({...c,a:c.d,d:c.e,l:c.a});
function dauMeoCon(c,o){o=o||{};const D=H('98,150 102,112 132,84 180,75 228,84 258,112 262,150 246,188 214,207 180,211 146,207 114,188');
const tai=()=>{const t=H('100,132* 86,66 98,36* 134,56 164,90*');return{t,v:()=>khoi(t,c.a,c.d,c.l,6,6)+f(C('110,116* 102,76 107,56* 130,72 146,92*'),c.td)+f(C('116,112* 110,84 113,68* 130,80 142,94*'),c.t)};};
let s=lat2(()=>{const t=tai();return cc(120,96,vien(t.t)+t.v(),o.tai);},180)+vien(D)+khoi(D,c.a,c.d,c.l,14,7,[0,o.van||'']);
s+=f(C('180,170 200,168 216,182 208,200 180,208 152,200 144,182 160,168'),c.l);
s+=cc(180,146,matTron(143,146,25,29,c.v1,c.v2)+matTron(217,146,25,29,c.x1,c.x2),o.nham);
if(o.hip)s+=cc(180,146,n(q('M120,154Q143,124 166,154M194,154Q217,124 240,154'),MUC,8),o.hip,1);
s+=ct(el(116,178,13,8,'#ff9d8a',0,'opacity=".7"')+el(244,178,13,8,'#ff9d8a',0,'opacity=".7"'))+f(C('170,172* 180,168 190,172* 180,182'),c.t)+(o.mieng||n(q('M180,181Q179,193 166,190Q160,188 158,182M180,181Q181,193 194,190Q200,188 202,182'),MUC,5));
return s+ct(n(q('M126,182Q102,178 80,184M130,192Q108,198 92,208M234,182Q258,178 280,184M230,192Q252,198 268,208'),MUC,3));}
HINH.cat[0]=k=>{const c=CM[0];MUC=c.k;let s=dia('#e2f1ff','#a9cdf0');
s+=ct(f(C('30,330 200,316 370,330 330,376 200,384 70,376'),'#c4def5'));
s+=bd(200,212,206,222,.92,0,0,()=>{let s='';
const quai=ong('296,236,11 352,224,12 372,276,12 346,328,12 288,330,10'),voi=ong('160,322,4 122,322,24 84,300,20 58,262,15 38,232,14');
s+=vien(quai)+f(quai.d,'#f6fbff')+f(quai.vach(.5,.5,0,1),'#a8c8ec');
s+=cc(40,236,dg('duoi',40,236,(()=>{const d=ong('46,244,10 32,214,11 40,184,11 24,160,10 14,150,5');return vien(d)+f(d.d,c.a)+f(d.dai(-1,1,.66,1),'#e8904a')+f(d.vach(.55,.42,0,.9),c.d);})()),'0 4r16 8r-14 12r16 16r-14 20r8 26');
s+=vien(voi)+f(voi.d,'#f6fbff')+f(voi.vach(.55,.5,0,1),'#a8c8ec')+el(39,230,15,6,'#23406e',-34);
const mi=ong('102,218,8 130,206,7 210,200,7 290,206,7 318,218,8');s+=vien(mi)+f(mi.d,'#d6e6f8')+f(C(tron(210,219,100,14)),'#23406e');
const m=H('160,176 260,176 268,232 210,240 152,232');s+=vien(m)+khoi(m,c.a,c.d,0,10);
const dai=ong('166,192,3 188,204,7 210,208,7 232,204,7 254,192,3');s+=vien(dai)+f(dai.d,'#e8375f')+f(dai.vach(-.5,.5,0,1),'#a81c4c');
s+=cc(210,226,dg('dau',210,210,bd(180,146,210,122,.98,0,0,()=>dauMeoCon(c,{tai:'0 5r-8 7 9r-8 11',van:f(C('150,70 176,70 178,118 164,132 150,112'),'#f0a35c')+f(C('184,70 210,70 208,112 194,130 184,116'),'#f0a35c')+f(C('88,120 116,126 122,146 104,156 88,150'),'#f0a35c')+f(C('272,120 244,126 238,146 256,156 272,150'),'#f0a35c')}))),'0 5r-9 12r-9 17r9x4 25r9x4 31');
const am=H('112,232 210,244 308,232 328,272 324,318 292,352 210,365 128,352 96,318 92,272'),mg=ong('102,218,8 130,233,9 210,241,9.5 290,233,9 318,218,8'),de=H('158,352 262,352 272,372 210,380 148,372');
s+=vien([de,am])+khoi(de,'#d6e6f8','#8fb2dc',0,5)+khoi(am,'#fafdff','#b3cdec','#fff',20,0,[0,ct(f(V('112,318,0 108,284,7 122,258,0'),'#fff'))+n(q('M88,262Q210,298 332,262'),'#4c86d8',6)+ct(n(q('M88,274Q210,310 332,274'),'#4c86d8',2.6))+bd(0,0,124,322,.9,0,0,()=>n(q('M-20,26Q4,10 16,-20'),'#2f62b8',5)+f(C('-6,14* -24,8 -30,-8* -10,-4'),'#6fa4ea')+f(C('6,4* 24,2 32,-12* 12,-10'),'#6fa4ea')+bongHoa(18,-26,.8,10,'#4c86d8','#2f62b8','#fff'))
+bd(0,0,286,324,.8,0,1,()=>n(q('M-20,26Q4,10 16,-20'),'#2f62b8',5)+f(C('-6,14* -24,8 -30,-8* -10,-4'),'#6fa4ea')+bongHoa(18,-26,.7,40,'#4c86d8','#2f62b8','#fff'))])+vien(mg)+f(mg.d,'#fff')+f(mg.vach(.5,.45,0,1),'#a8c8ec');
const tay=(x,lat)=>bd(0,0,x,228,1.02,0,lat,()=>{const b=H('-20,-20 0,-26 20,-20 24,4 16,20 0,23 -16,20 -24,4');return vien(b)+khoi(b,c.a,c.d,c.l,7,5)+ct(n(q('M-7,9L-7,19M7,9L7,19'),MUC,3.4));});
s+=tay(152,0)+dg('chuong',210,212,cc(210,214,chuong(210,240,24,c),'0 18 20r-16 23r15 26r-12 29r9 32r-5 36'))+cc(268,250,tay(268,1),'0 14 17x-10y4r-12 20x-26y10r-20! 24x-4 30');
s+=bd(0,0,352,352,.82,24,0,()=>{const n1=H('-52,8 -40,-14 0,-26 40,-14 52,8 0,18'),nu=H(tron(0,-34,12));return vien([nu,n1])+khoi(nu,'#6fa4ea','#2f62b8','#d4e6ff',5,3)+khoi(n1,'#fafdff','#b3cdec','#fff',9,0,[0,n(q('M-44,2Q0,-14 44,2'),'#4c86d8',5)]);});
return s;});
return s+ct([[102,142],[328,166]].map(p=>n(`M${p[0]},${p[1]}q-10,-12 0,-24t0,-24`,'#fff',7)).join(''));
};
const vanMuop=m=>f(C('150,68 168,68 166,112 156,118 148,96'),m)+f(C('172,66 188,66 184,124 176,124'),m)+f(C('192,68 210,68 212,96 204,118 194,112'),m)+f(C('90,138 118,142 124,150 92,154'),m)+f(C('90,166 114,164 120,172 96,180'),m)+f(C('270,138 242,142 236,150 268,154'),m)+f(C('270,166 246,164 240,172 264,180'),m);
HINH.cat[1]=k=>{const c=CM[1];MUC=c.k;let s=dia('#ffeadb','#f5c1a2');
const td=H('40,332 120,306 280,306 360,332 330,366 200,378 70,366');
s+=ct(f(td.d,'#f3b9a4')+n(q('M62,342Q200,318 338,342'),'#e59c86',5));
const van=(T,L)=>ct(f(L.map(t=>'M'+[T.at(t,-1),T.at(t+.02,-.1),T.at(t+.07,-1)].map(p=>xy(p[0],p[1])).join('L')+'Z').join(''),c.e));
s+=dg('duoi',320,316,cc(320,316,(()=>{const d=ong('306,316,16 352,326,15 380,292,13 368,250,11 346,240,5');return vien(d)+f(d.d,c.a)+f(d.vach(-.5,.45,0,1),c.d)+f(d.dai(-1,1,.3,.38)+d.dai(-1,1,.5,.58)+d.dai(-1,1,.7,.78),c.e);})(),'0 5r-10 10r8 15r-10 20r8 26'));
const xc=xa(c);
s+=cc(292,268,(()=>{const l=chanThu(xc,'286,276,28 322,232,19 316,192,13 308,166,12',{p:[-2,-8,100],t0:0});return ghepThu([],[l]);})(),'0 5r10 9r-8! 13r10 17r-8! 22')+cc(190,250,ghepThu([],[chanThu(xc,'160,262,12 200,236,17 232,206,14 246,176,12 246,166,11',{p:[0,-8,80],t0:0})]),'0 4r-4 7r5! 11r-4 14r5! 20');
s+=cc(196,150,dg('bay',198,128,(()=>{const b=H(tron(198,118,46));return vien(b)+khoi(b,'#ef4a5e','#a81f44','#ff9aa0',14,7,[0,n(q('M156,104Q198,78 240,112M154,122Q196,94 242,130M162,140Q196,114 236,146M176,72Q162,118 184,164M200,72Q190,118 212,164M224,80Q218,120 232,150'),'#c22a4c',TO?4:6)]);})()),'0 5y-14r20 8y6r-30! 12y-16r40 15y4r-60! 22');
const cg=chiRoi(286,306,chanThu(c,'246,322,3 274,314,25 308,292,28 336,246,17 342,206,13',{p:[2,-9,100],t0:.36,dem:1,vang:T=>van(T,[.52,.64,.76])}),'0 5r-8 9r10! 13r-8 17r10! 22'),tg=chiRoi(168,262,chanThu(c,'172,304,3 164,278,19 150,238,18 152,196,14 160,172,13',{p:[4,-9,80],t0:.55,dem:1,ben:-1}),'0 4r-6 7r6! 11r-6 14r6! 20');
s+=cg[0]+tg[0];
const th=H('132,276 160,246 214,234 270,240 316,262 336,300 316,336 254,352 180,350 128,332 112,302');
s+=vien(th)+khoi(th,c.a,c.d,0,12,0,[f(C('130,262 170,232 240,226 304,246 316,282 262,302 180,302 134,290'),c.l)+ct(n(q('M200,262Q208,272 216,262M232,268Q240,278 248,268M176,272Q184,282 192,272M262,262Q270,272 278,262'),'#d9c6ae',4)),ct(f('M176,356L184,318L198,356ZM222,358L228,320L244,358ZM270,352L272,316L292,346ZM306,338L300,306L326,320Z',c.e))]);
s+=cg[1];
s+=(()=>{const d=ong('234,120,3 280,122,3.4 304,100,3.4 286,82,3.4 272,102,3.4 302,124,3.4 344,120,3.4 376,148,3');return TO?f(d.vien(NET*.6),MUC)+f(d.d,'#ef4a5e'):n(d.net(0),'#ef4a5e',7);})();
s+=tg[1];
s+=bd(0,0,156,306,.9,4,0,()=>{const v=ong('-34,-40,6 -2,-30,8 22,4,7.5 28,34,7 26,60,6');return cat(th.d,vien(v)+f(v.d,'#2fa8a0')+f(v.vach(.5,.5,0,1),'#1b7a78'))+cc(8,-16,chuong(18,-6,15,c),'0 8 9r-18 11r20 13r-15 15r12 18');});
s+=cc(110,290,dg('dau',120,280,bd(180,146,98,258,.86,-52,0,()=>dauMeoCon(c,{tai:'0 6r-8 8 10r-8 12',van:vanMuop(c.e),mieng:f(C('164,184* 180,190 196,184* 192,202 180,208 168,202'),'#8a1f3e')+ct(el(180,202,7,4,'#ff8fa0'))+n(q('M180,181L180,188'),MUC,4)}))),'0 5r5 10r-6 15r5 22');
return s;
};
HINH.cat[2]=k=>{const c=CM[2];MUC=c.k;let s=dia('#27356f','#9fb4f2');
s+=tr(224,154,TO?122:128,'#ffe9a8')+ct(tr(180,106,18,'#f3d488')+tr(276,196,24,'#f3d488')+tr(262,88,11,'#f3d488')+tr(204,212,13,'#f3d488')+[[62,170],[84,110],[60,236],[356,246],[120,74]].map(p=>tr(p[0],p[1],3,'#fff')).join(''));
const mai=H('48,306* 352,306* 364,334 380,350 396,351* 384,374 362,382 200,388 38,382 16,374 4,351* 20,350 36,334');
let ng='';for(let r=2;r>=0;r--)for(let i=-1;i<(TO?11:7);i++){const w=TO?40:66,x=i*w-(r%2)*w/2,y=318+r*21;ng+=f(q(`M${x},${y}L${x + w},${y}L${x + w},${y + 12}Q${x + w},${y + 27} ${x + w / 2},${y + 30}Q${x},${y + 27} ${x},${y + 12}Z`),(i+r)%2?'#c9593f':'#dc7650',`stroke="${MUC}" stroke-width="${TO ? 4 : 6}"`);}
s+=vien(mai)+f(mai.d,'#8f3a30')+cat(mai.d,ng+ct(f(q('M-10,312L410,312L410,330L-10,330Z'),MUC,'opacity=".28"')));
const noc=H('22,293* 200,298 378,293* 371,318* 200,321 29,318*'),dn=lat2(()=>{const d=ong('52,312,10 28,308,10 10,294,7 8,276,4 18,270,0');return vien(d)+f(d.d,'#7d5a72')+ct(f(d.vach(.5,.4,0,1),'#c39ab0'));});s+=dn+vien(noc)+khoi(noc,'#9a6f86','#5f3c56','#d9b4c6',7,5)+ct(n(q('M96,300L96,316M160,300L160,318M240,300L240,318M304,300L304,316'),'#5f3c56',3.6));
s+=bd(200,316,200,300,.96,0,0,()=>cc(210,316,dg('duoi',318,226,cc(318,226,duoiMeo('304,226,17 350,214,15.5 366,166,14 342,124,13 350,86,12 366,70,10 376,66,7 381,65,3',c).ve,'0 5r-6 10r7 15r-8 20r5 26'))
+ghepThu([],[chanThu(xa(c),'190,246,20 196,280,14 190,308,12',{p:[-2,-4,0],t0:0}),chanThu(xa(c),'276,240,26 266,278,16 282,304,12',{p:[-4,-4,0],t0:0})])
+ghepThu([mon('138,216 170,190 230,200 290,188 326,210 334,244 306,264 240,250 184,268 146,252',c.a,c.d,c.l,14,6)],[chanThu(c,'154,232,30 148,276,17 140,306,13',{p:[-3,-3,0],t0:.4}),chanThu(c,'304,232,32 322,272,18 314,306,13',{p:[-5,-3,0],t0:.42})])
+cc(150,216,vongCo(c,'128,226,3 152,238,9 180,232,9 196,216,3','#e8375f','#a81c4c',158,238,252,15),'0 9 10r-10 12r10 14r-8 17')
+dg('dau',156,214,cc(156,214,bd(180,146,140,170,.84,-6,0,()=>dauMieu(c,{tai:'0 5r-8 7 9r-8 11',mi:.5,hep:7,mieng:'nhech',liec:'0 4x-9 14x-9 17x9 26x9 29',nham:'0 32 33h.1 34'})),'0 4r-8x-4 14r-8x-4 17r7 26r7 30')),'0'));
return s;
};
const maXom=(c,d,g)=>lat2(()=>{const h=H(d);return vien(h)+khoi(h,c.a,c.d,c.l,8,6)+(g?ct(n(q(g),c.d,3)):'');},180);
const XOM=['110,126* 86,140 62,166 46,198* 64,196 78,190* 70,208 68,230* 88,220 102,208* 100,228 108,248* 124,232 138,210 154,196*','M84,160Q70,174 62,188M96,178Q84,194 78,214M116,194Q110,212 111,232'];
const mayEm=(x,y,k,lat,c)=>ct(bd(65,50,x,y,k,0,lat,()=>f(C('0,42 10,30 24,30 30,15 52,4 74,10 84,24 102,20 120,28 130,42 118,53 98,49 78,56 52,50 28,56 8,53'),c)));
HINH.cat[3]=k=>{const c=CM[3];MUC=c.k;let s=dia('#e6f4d8','#b4d89a');
s+=ct(cat(vongDia(166),f('M20,250Q90,210 160,236T300,214T400,240L400,400L20,400Z','#c9e6b0')+[[60,222,60],[92,216,44],[352,214,60],[230,196,50]].map(p=>thong(p[0],p[1],p[2],'#8cc084','#a9d79c')).join('')));
s+=trongDia(f(C('0,420 20,340 120,326 260,330 390,322 420,420'),'#7cbf6a')+ct(f(C('60,420 120,372 240,364 400,372 420,420'),'#5aa35c')),326,170,322);
const dom=L=>ct(L.map(p=>el(p[0],p[1],p[2],p[2]*.6,c.e,p[3]||0)).join(''));
const nua='#7a4a2c';
s+=cc(250,340,cc(336,200,dg('duoi',336,200,duoiMeo('314,220,15 340,198,17 358,172,16 366,152,12 369,144,8 371,139,3.5',c,.56,nua).ve),'0 4r-12 8r12 12r-12 16r12 20')
+ghepThu([],[chanThu(xa(c),'212,262,24 188,304,17 172,334,14',{p:[-6,-4,0],t0:0,k:1.15})])
+ghepThu([mon('108,268 140,232 176,204 210,204 244,212 280,184 322,180 354,206 364,252 350,294 316,318 262,304 214,298 170,306 128,300',c.a,c.d,c.l,18,7,[0,f(C('110,304 170,286 230,284 276,300 300,330 140,330'),c.l)+dom([[186,226,8,-30],[206,244,8,-20],[232,232,9,-10],[262,216,9,-28],[290,200,9,-16],[322,202,9,10],[240,260,8,-10],[268,246,8,-24]])])],
[chanThu(c,'150,270,32 114,312,20 80,336,15',{p:[-8,0,0],t0:.36,k:1.2})])
+chanGap(c,'268,262 288,224 324,214 354,236 364,280 346,320 304,330 274,308','250,338 262,320 292,316 332,322 346,338 334,350 290,352 258,350','M268,342L268,350M282,343L282,351',[0,dom([[308,240,9,-8],[336,262,9,30],[298,270,9,-14],[326,294,8,16]])])
+ct(dom([[132,292,6,-40],[112,310,5,-40]]))
+dg('dau',146,246,cc(146,240,bd(180,146,128,214,.86,-3,0,()=>cc(110,40,bui(['96,34,8 86,8,6 90,-22,0','90,46,7 72,24,5 66,2,0'],nua,c.k,0),'0 4r-8 6 9r-8 11')+cc(250,40,bui(['264,34,8 274,8,6 270,-22,0','270,46,7 288,24,5 294,2,0'],nua,c.k,0),'0 4r8 6 9r8 11')
+maXom({...c,a:'#f6d3a0'},...XOM)+dauMieu(c,{tai:'0 4r-8 6 9r-8 11',nx:-2,ny:3,hep:11,mieng:'nghiem',liec:'0 3x-7 20x-7 26',nen:lat2(()=>f(C('176,160 164,128 138,112 110,114* 100,140 112,166 140,178 160,176'),'#fff3df'),180)+ct(f(C('172,82* 188,82* 186,120 180,132 174,120')+C('146,86* 160,82* 166,112 158,118')+C('214,86* 200,82* 194,112 202,118'),c.e))})),'0 4y10 14y12 19y-10x4r-6! 26y4 32')),'0 4y6x8 6x3 8x9 10x3 12x9 14x2y8 18x-6y-18! 24x-2 32');
const co=(x,y,k)=>bd(0,0,x,y,k,0,0,()=>bui(['-10,6,7 -24,-16,6 -40,-32,0','10,6,7 26,-14,6 42,-28,0','-6,8,8 -12,-24,7 -18,-52,0','8,8,8 14,-20,7 24,-46,0','0,10,9 2,-30,8 2,-64,0'],'#6bb85c','#3f8a4c','#b5e39c'));
s+=dg('ao',48,372,co(46,370,1))+co(216,380,.8)+dg('ao',364,366,co(366,366,1.05));
return s;
};
HINH.cat[4]=k=>{const c=CM[4];MUC=c.k;let s=dia('#3b2f7c','#c6b0ff');
s+=ct(tr(200,200,128,'#4c3f96')+[[70,150],[96,96],[348,260],[110,340],[330,330]].map(p=>tr(p[0],p[1],3,'#fff')).join(''));
s+=bd(200,212,200,214,.92,0,0,()=>{let s='';
const lm=(x,y,h)=>lua(x,y,h,'#35c8ff','#8df0ff','#fff');
const c2={...c,a:'#cdbff8',d:'#8d7cd2',l:'#f1ebff'},d1=duoiMeo('236,360,12 300,356,18 346,326,19 338,276,19 304,238,18 308,190,16 350,154,14 374,116,11 370,86,7 366,80,3',c,.86,'#8f7be0'),d2=duoiMeo('236,350,12 284,344,18 304,310,19 322,272,19 350,234,18 344,188,16 306,150,14 290,114,11 298,86,7 302,80,3',c2,.86,'#6a55c0');
const k1='0 8r5 14r-4 20r5 26r-3 34',k2='0 8r-4 14r3 20r-4 26r3 34',a2=v=>cc(258,350,v,k2);
s+=dg('duoi',258,350,a2(lm(300,86,46)+d2.ve)+cc(258,350,lm(370,86,46)+d1.ve,k1)+a2(f(d2.T.vien(NET,.6,.74),MUC)+f(d2.T.dai(-1,1,.59,.75),c2.a)+f(d2.T.dai(.1,.9,.59,.75),c2.d)+ct(f(d2.T.dai(-.7,-.42,.59,.75),c2.l))));
const tay=ong('172,266,4 146,268,23 108,268,18 82,242,14.5 74,212,13'),bg=banGio(c,72,206,1.04,-8),kb='0 7r10 10r-12! 13r8 16r-12! 20r6 26',gio=v=>cc(150,262,v,kb);
const ch=chanThu(c,'184,252,26 180,306,20 174,346,15.5 170,372,14.5',{p:[-4,2,0],t0:.78,t1:.26,k:1.08});
s+=cc(200,390,gio(vien(tay)+bg[0])+ghepThu([mon('142,208 216,208 250,250 274,308 282,352 270,384 230,391 186,389 170,360 154,316 138,290 128,250',c.a,c.d,c.l,22,7)],[ch])
+chanGap(c,'208,330 238,302 272,316 288,350 280,382 244,390 212,386 200,358','186,384 198,368 232,366 254,377 254,390 226,395 198,394','M208,385L208,392M222,385L222,392')
+gio(f(tay.d,c.a)+f(tay.vach(-.58,.42,.14,1),c.d)+ct(f(tay.vach(.6,.16,.2,.9),c.l))+bg[1])
+nguc(c,180,214,1,'#d3c8f8')
+vongCo(c,'134,212,3 158,230,9 196,230,9 224,210,3','#2fa8d0','#1a6fa8',178,230,246,16)
+dg('dau',180,214,cc(180,214,bd(180,146,176,150,.88,-7,0,()=>dauMieu(c,{tai:'0 5r-8 7 9r-8 11',nx:-9,ny:2,hep:9.5,mieng:'cuoi',liec:'0 5y-6x-3 12x-6 26',an:f(C('168,98* 176,84 192,88 190,102 180,106* 184,96 178,92'),'#35c8ff')+ct(f(C('147,171 132,174 131,181 145,181')+C('213,171 228,174 229,181 215,181'),'#d9a9ff'))+n(q('M158,86L154,106M202,86L206,106'),'#8f7be0',6)})),'0 7r-7 16r-7 22r5 28r5 34')),'0 7h.98 10h1.02! 13h.99 16h1.02! 26');
s+=cc(66,180,dg('bay',66,160,lm(66,170,78)),'0 10x-4y-26k1.12! 14y-6 17x6y-30k1.12! 26')+dg('bay',60,340,lm(58,344,46));
return s;});
return s;
};
HINH.cat[5]=k=>{const c=CM[5];MUC=c.k;let s=dia('#dfe3ff','#a7b0f5');
s+=mayEm(96,118,.9,0,'#c4cbfa')+mayEm(300,92,.8,1,'#c4cbfa');
const VG=['#ffd83d','#f09a1c','#fff8c0'],set=d=>{const h=H(d);return vien(h)+khoi(h,...VG,6,4);};
const gai6=[];for(let i=0;i<5;i++){const p=(a,r)=>{const q=a*PI/180;return s1(222+(112+r)*Math.cos(q))+','+s1(232-(82+r)*Math.sin(q));},a=152-i*24;gai6.push(p(a,0),p(a-17,34)+'*',p(a-19,4)+'*');}
s+=cc(212,356,cc(318,226,dg('duoi',318,226,set('328,138* 356,136* 350,112* 374,94* 354,90* 362,44* 314,96* 336,100* 322,120*')+(()=>{const d=H('288,236* 310,214 322,198* 306,188* 324,178* 308,164* 328,158* 316,140* 335,141* 338,118* 349,135* 366,130* 361,149* 379,152* 365,167* 381,180* 363,190* 371,206* 350,216 336,238 306,250*');return vien(d)+khoi(d,c.a,c.d,c.l,9,6);})()),'0 5r-5 8r7! 11r-6 14r7! 17r-4 22')
+ghepThu([],[chanThu(xa(c),'176,236,22 186,296,14 186,346,12',{p:[-2,-2,0],t0:0}),chanThu(xa(c),'284,226,24 272,292,15 262,346,12',{p:[-2,-2,0],t0:0})])
+ghepThu([mon('110,262 104,228 '+gai6.join(' ')+' 336,216 338,244 314,270 268,262 224,236 186,254 142,274',c.a,c.d,c.l,16,7,[0,['184,152* 208,192* 192,196* 212,238* 172,190* 188,186*','234,146* 258,188* 242,192* 262,234* 222,186* 238,182*','284,158* 304,196* 290,200* 304,236* 270,194* 284,190*'].map(d=>f(H(d).d,VG[0])).join('')])],
[chanThu(c,'148,242,30 142,300,17 132,356,14',{p:[-2,-2,0],t0:.34}),chanThu(c,'298,232,28 314,262,27 318,300,19 304,356,14',{p:[-3,-2,0],t0:.36})])
+vongCo(c,'110,232,3 134,248,9 162,244,9 178,228,3','#e8375f','#a81c4c',140,248,262,15)
+dg('dau',146,220,cc(146,214,bd(180,146,128,172,.86,-6,0,()=>maXom(c,'112,152* 86,158 60,154* 76,172 92,180* 80,194 70,212* 98,210 136,198*')+dauMieu({...c,x1:'#1fb2e8'},{ny:2,mi:.36,hep:4,da:[c.a,c.a],tai:'0 5r-10 26r-10 30',an:f(H('186,70* 200,96* 188,98* 196,126* 170,96* 183,92*').d,VG[0])})+lat2(()=>f(V('116,103,0 136,101,2.4 156,109,3.2 172,124,0'),MUC),180)
+(()=>{const m=H('156,186* 180,179 204,186* 208,206 195,222 180,226 165,222 152,206');return manh(.6,()=>vien(m))+f(m.d,'#7a1238')+el(180,217,14,7,'#ff7f9c')+f(q('M158,186L165,203L172,183ZM202,186L195,203L188,183ZM168,223L171,213L175,225ZM192,223L189,213L185,225Z'),'#fff');})()),'0 5r5y5 8r-8y-8! 11r3 14r-8y-8! 22')),'0 5h.94w1.03 8h1.07w.98y-6! 11h.97 14h1.07w.98y-6! 18h1 24');
s+=[[44,296,26,-20],[362,296,23,24]].map((p,i)=>bd(0,0,p[0],p[1],p[2]/24,p[3],0,()=>{const h=H('6,-26* -14,4* -2,4* -8,26* 14,-6* 2,-6*');return cc(0,0,vien(h)+f(h.d,VG[0]),`0 ${7 + i} ${8 + i}k1.2! ${10 + i}k.9 ${14 + i}k1.2! 20`);})).join('');
s+=ct(f('M70,372Q200,352 340,372Q200,392 70,372Z','#b9c1f8'));
return s;
};
HINH.cat[6]=k=>{const c=CM[6];MUC=c.k;let s='';
s+=ct(lg('tr',0,50,0,380,'0:#7fb8f2 .55:#cfe6ff 1:#ffe3d2'))+(TO?tr(200,212,170,u('tr'),'stroke="#fff" stroke-width="7"'):'')+ct(tr(110,110,34,'#fff6d0'))+mayEm(290,100,.8,0,'#eef7ff')+mayEm(70,176,.6,1,'#eef7ff');
const M=(L,m,t,sg)=>{const R=L.map(p=>H(tron(p[0],p[1],p[2],p[3])));return vien(R)+f(R.map(r=>r.d).join(''),t)+f(L.map(p=>C(tron(p[0]-p[2]*.1,p[1]-p[2]*.14,p[2]*.88,(p[3]||p[2])*.86))).join(''),m)+ct(L.map(p=>f(V(`${p[0] - p[2] * .72},${p[1] - p[2] * .1},0 ${p[0] - p[2] * .44},${p[1] - p[2] * .62},${p[2] * .08} ${p[0] + p[2] * .1},${p[1] - p[2] * .78},0`),sg)).join(''));};
s+=cc(330,268,dg('duoi',330,268,(()=>{const d=ong('318,286,24 366,262,24 382,206,20 344,166,15 306,186,11 316,214,6 332,208,0');return vien(d)+f(d.d,'#fff')+f(d.vach(-.45,.5,0,1),'#b9d6f7');})()),'0 8r-6 18r5 30');
s+=dg('bay',200,340,M([[70,344,32],[122,356,34],[184,362,34],[250,360,38],[318,346,40],[360,322,28]],'#fff','#b9d6f7','#fff'));
const ca=chanThu(c,'196,296,5 172,302,22 128,326,16 84,326,13',{p:[-4,-1,0],t0:.36}),cb=chanThu(c,'176,300,5 150,310,22 108,340,16 66,344,13',{p:[-4,-1,0],t0:.36});
s+=cc(210,340,vien([ca.h,ca.ban,cb.h,cb.ban])+(()=>{const th=H('110,250 150,226 214,214 276,222 322,250 334,290 306,320 240,330 160,332 112,318');
return vien(th)+lg('th',150,0,330,0,`0:${c.a} .45:#eef6ff 1:#ffffff`)+khoi(th,u('th'),c.d,'#fff',18,7,[0,ct(f(C('176,204* 200,202* 196,238 182,254* 186,230')+C('216,202* 240,202* 234,240 218,258* 224,232')+C('256,204* 280,210* 270,244 254,260* 260,236'),'#b4d0f5'))]);})()
+M([[258,316,28],[302,306,30],[330,276,26],[296,260,22],[322,246,18]],'#fff','#b9d6f7','#fff')
+ca.ve()+vien([{v:cb.T.vien(NET*.7,.5,1),d:cb.T.dai(-1,1,.5,1)},cb.ban])+cb.ve()
+vongCo(c,'96,268,3 118,284,9 150,284,9 172,266,3','#ff8a5c','#d9552e',134,284,298,14)
+dg('dau',140,270,cc(140,262,bd(180,146,134,200,.84,-5,0,()=>dauMieu(c,{mi:.6,hep:7.5,mieng:'nghiem',tai:'0 6r-8 8 26r-8 28',nham:'0 12 12.1o0 27o0 27.1',hip:'0 12 12.1o1 27o1 27.1',an:n(q('M150,112Q148,92 166,90Q182,90 180,102Q176,110 168,106M180,102Q192,86 206,94'),'#7fb0ec',5)+n(q('M150,84L154,96M210,84L206,96'),'#9dc2f0',5)})),'0 8r-6y-4 16r9y14 25r9y14 31r-4 36')),'0 8h1.02 16h.98 25h.98 34');
s+=dg('bay',60,366,M([[34,366,20],[70,378,24]],'#fff','#b9d6f7','#fff'))+cc(76,260,f(C(tron(76,262,8)),'#fff','opacity=".9"'),'0 14 18o1x-6 24o1x-20y-10k1.6 28o0x-26y-16k2',1);
return s;
};
HINH.cat[7]=k=>{const c=CM[7];MUC=c.k;let s=dia('#ffe0dc','#f59a8f');
if(TO){let a='';for(let i=0;i<16;i++){const q0=i*PI/8,r=.1;a+=`M200,212L${xy(200 + 210 * Math.cos(q0 - r), 212 + 210 * Math.sin(q0 - r))}L${xy(200 + 210 * Math.cos(q0 + r), 212 + 210 * Math.sin(q0 + r))}Z`;}s+=cat(vongDia(166),f(a,'#ffc9c0'));}
s+=bd(200,392,200,388,.93,0,0,()=>{let s='';
s+=dg('duoi',290,340,(()=>{const d=ong('276,356,18 334,346,18 344,302,16 318,286,11');return vien(d)+f(d.d,c.a)+f(d.vach(-.5,.45,0,1),c.d);})());
const de=H('92,372 120,354 200,346 280,354 308,372 296,398 200,408 104,398');s+=vien(de)+khoi(de,'#e23a48','#9c1a3c','#ff8f8a',9,5)+ct(n(q('M100,384Q200,400 300,384'),'#ffd257',4))+lat2(()=>tr(94,390,9+(TO?4:6),MUC)+tr(94,390,9,c.g));
const tay=ong('172,238,4 138,262,24 92,256,20 68,212,17 68,172,15'),bg=banGio(c,69,164,1.16,4),gio=v=>cc(130,262,v,'0 5r-10 8r9! 11r-10 14r9! 17r-10 20r9! 23r-6 28');
const om=chanThu(c,'222,232,4 262,246,23 302,284,20 292,320,16 256,326,14',{p:[-10,-1,-8],t0:.16,k:1.12});
s+=gio(vien(tay)+bg[0])+cc(200,390,vien([om.h])+(()=>{const b=H('150,206 250,206 282,262 296,322 284,372 240,390 160,390 116,372 104,322 118,262');return vien(b)+rg('v',160,240,190,'0:#fff0a0 .4:#ffcb45 1:#d98a1f')+khoi(b,u('v'),'#c07818',c.l,20,8,[0,f(C('156,280 200,270 244,280 256,330 236,372 200,380 164,372 144,330'),'#ffe99a')]);})()
+lat2(()=>{const d=H('112,330 144,316 172,336 176,370 148,388 114,380'),b=H('118,396 122,376 146,370 172,376 178,394 150,402');return ct(f(no(d.s,3),MUC))+khoi(d,c.a,c.d,c.l,9,5)+vien(b)+khoi(b,c.a,c.d,c.l,6,4)+f(C('140,380 150,378 158,384 150,391 140,390'),c.t)+tr(130,384,3.4,c.t)+tr(166,385,3.4,c.t);})
+dg('dan',204,322,(()=>{const x=H(tron(204,322,41));return vien(x)+khoi(x,'#ffe27a','#d9921f','#fffbe0',9,6,[0,ct(n(C(tron(204,322,31)),'#c9801c',4))+f(q('M193,311L215,311L215,333L193,333Z'),'#8a4f12',`stroke="${MUC}" stroke-width="4" stroke-linejoin="round"`)+ct(n(q('M204,296L204,302M204,342L204,348M178,322L184,322M224,322L230,322'),'#c9801c',5))]);})())
+vien([{v:om.T.vien(NET*.8,.2,1),d:om.T.dai(-1,1,.2,1)},om.ban])+om.ve()
+gio(f(tay.d,c.a)+f(tay.vach(-.58,.42,.1,1),c.d)+ct(f(tay.vach(.6,.16,.16,.92),c.l))+f(tay.vien(NET*.5,.64,.74),MUC)+f(tay.dai(-1,1,.64,.74),'#e23a48')+bg[1])
+(()=>{const y=H('142,208* 200,226 258,208* 262,238 238,263 200,273 162,263 138,238');return vien(y)+khoi(y,'#e23a48','#9c1a3c','#ff8f8a',9,5,[0,ct([[172,243],[200,252],[228,243]].map(p=>bongHoa(p[0],p[1],.3,0,'#ffd257','#d08c24','#fff')).join(''))])+n(q('M139,230Q152,267 200,270Q248,267 261,230'),'#ffd257',4);})()
+dg('dau',200,214,cc(200,210,bd(180,146,200,146,.92,0,0,()=>dauMieu(c,{tai:'0 6r-8 8 14r-8 16',nhay:1,hep:9,mieng:'cuoi',an:f(C('180,88* 166,98 166,114 180,126* 194,114 194,98'),'#e23a48')+tr(180,107,6,'#fff0b0')+ct(n(q('M146,92Q152,104 150,116M214,92Q208,104 210,116'),c.d,5))})),'0 7r-4 12r4 17r-4 22r4 28r-3 38')),'0 7h.985 12h1.01 17h.985 22h1.01 28')
;
return s;});
return s+[[60,90,13],[344,120,12],[336,236,9],[50,316,9]].map((p,i)=>cc(p[0],p[1],lap(p[0],p[1],p[2]+3,'#ffb21e'),`0 ${8 + i * 3} ${10 + i * 3}k1.6! ${14 + i * 3}`)).join('');
};
HINH.cat[8]=k=>{const c=CM[8];MUC=c.k;let s=dia('#ffeccb','#f2c069');
s+=bd(200,212,200,214,.94,0,0,()=>{let s='';
const V1=['#ffc94a','#c07f22','#fff3b8'];
const l0=H('70,352* 66,150 84,98 140,66 200,52 260,66 316,98 334,150 330,352*'),l1=H('92,340 90,158 106,118 152,90 200,74* 248,90 294,118 310,158 308,340');
s+=vien(l0)+khoi(l0,...V1,14,8)+manh(.7,()=>vien(l1))+khoi(l1,'#c8244a','#7d1040','#f0667a',16,0,[0,ct([[116,150],[284,150],[116,216],[284,216]].map(p=>tr(p[0],p[1],5.5,'#ffd257')+n(q(`M${p[0] - 24},${p[1] - 30}L${p[0]},${p[1]}L${p[0] + 24},${p[1] - 30}`),'#9c1840',3)).join(''))]);
s+=[74,326].map(x=>{const v=H(tron(x,104,13));return vien(v)+khoi(v,...V1,6,4);}).join('');
s+=dg('duoi',300,330,cc(300,330,duoiMeo('280,344,14 336,340,18 372,304,16 364,256,13 376,226,11.5 380,215,8.5 382,209,4',c,.84,c.l).ve,'0 6r-5 14r6 22r-5 30'));
const ne=H('32,358* 58,346 200,342 342,346 368,358* 356,384 300,393 200,395 100,393 44,384');s+=vien(ne)+khoi(ne,'#d92c50','#8a1340','#ff8a96',12,6)+ct(n(q('M44,372Q200,386 356,372'),'#ffd257',4))+lat2(()=>tr(34,367,10+(TO?5:6),MUC)+tr(34,367,10,V1[0]));
s+=cc(200,366,(()=>{const b=H('146,190 254,190 292,232 306,290 298,346 200,362 102,346 94,290 108,232');return vien(b)+khoi(b,c.a,c.d,c.l,20,7);})()
+lat2(()=>{const a=H('156,196* 106,206 74,246 58,304 50,354* 76,368 106,360* 98,320 104,272 128,234 164,214*'),v=ong('158,214,5 126,240,10 106,282,11 100,326,11 106,358,10');return vien(a)+khoi(a,'#d92c50','#8a1340','#ff8a96',12,6,[0,ct(n(q('M112,226Q80,268 74,356M98,262Q86,300 90,358'),'#a51a44',4))])+manh(.7,()=>vien(v))+f(v.d,'#fffaf0')+f(v.vach(.5,.45,0,1),'#dcd0e8')+ct([.22,.42,.62,.82].map(t=>{const p=nghich(v.at(t,0));return f(C(`${p[0]},${p[1] - 7}* ${p[0] + 3.5},${p[1] + 3} ${p[0]},${p[1] + 6} ${p[0] - 3.5},${p[1] + 3}`),MUC);}).join(''));})
+nguc(c,200,222,1.5,'#9087e0')
+(()=>{const o={t0:.2,k:1.18},a=chanThu(c,'262,226,5 270,266,24 236,310,19 178,340,16',{...o,p:[-12,4,-14]}),b=chanThu(c,'138,226,5 130,266,24 164,310,19 222,340,16',{...o,p:[12,4,14],lat:1,ben:-1});return[a,b].map(t=>vien([{v:t.T.vien(NET*.9,.16,1),d:t.T.dai(-1,1,.16,1)},t.ban])+t.ve()+f(t.T.vien(NET*.5,.77,.87),MUC)+f(t.T.dai(-1,1,.77,.87),c.g)+ct(f(t.T.dai(t===a?-1:0,t===a?0:1,.77,.87),c.gd))).join('');})()
+(()=>{const a=H('130,198* 156,186 200,194 244,186 270,198* 284,218 264,232 242,226 228,242 210,232 200,248 190,232 172,242 158,226 136,232 116,218');return vien(a)+khoi(a,'#fffaf0','#dcd0e8','#fff',8,0,[0,ct([[140,212],[164,220],[236,220],[260,212]].map(p=>f(C(`${p[0]},${p[1] - 6}* ${p[0] + 4},${p[1] + 2} ${p[0]},${p[1] + 7} ${p[0] - 4},${p[1] + 2}`),MUC)).join(''))])+dg('chuong',200,226,chuong(200,244,18,c));})()
+dg('dau',200,200,cc(200,196,bd(180,146,200,138,.82,0,0,()=>maXom(c,...XOM)+dauMieu(c,{tai:'0 6r-7 8 11r-7 13',mi:.56,hep:5,mieng:'nghiem',liec:'0 4x-9 14x-9 17x9 26x9 29'})
+(()=>{const v=H('124,86* 114,32* 146,58* 180,14* 214,58* 246,32* 236,86* 180,74');return cc(180,80,vien(v)+khoi(v,'#ffcf4a','#cf8622','#fff6c4',8,6,[0,f(q('M118,70Q180,54 242,70L242,80Q180,64 118,80Z'),'#cf8622')])+[[114,30,7,'#ff5f7a'],[246,30,7,'#ff5f7a'],[180,10,11,'#35c4e0']].map(p=>tr(p[0],p[1],p[2]+(TO?5:7),MUC)+tr(p[0],p[1],p[2],p[3])+ct(tr(p[0]-2.5,p[1]-3,p[2]*.3,'#fff'))).join('')+f(C('180,40* 170,53 180,66* 190,53'),'#e8375f'),'0 14 17r-5y-4! 21r2 25');})()),'0 4r-6 14r-6 17r6 26r6 31y6 34y6 40')),'0 6h.99 16h1.01 28h.99 36');
return s;});
return s+ct(lap(38,118,10,'#ffb21e')+lap(362,122,11,'#ffb21e'));
};
HINH.wolf=[];
const WM={
9:{a:'#e3ecff',d:'#9db2ec',e:'#6079cc',l:'#ffffff',m:'#a9bdf2',md:'#7088d6',t:'#c79be8',v:'#12b8f2',vl:'#9ff4ff',k:'#0c1740',
b:[['#ff86d0','#c94aa6','#ffd0ef'],['#a66bf5','#6f3fc8','#dcc2ff'],['#5b7cf7','#3850c8','#b9caff'],['#25b4ee','#1579c4','#b2f0ff'],['#1fd6c0','#0f9a9c','#b6fff0'],['#5cec9c','#22ae7c','#d6ffe2']]}
};
function dauSoi(c,o){o=o||{};let s='';const g=o.ngam,xt=o.tai||0,hm=fn=>bd(184,206,184,206,1,g?0:-(o.ha||3),0,fn);
const so=H('64,182 69,168 88,161 112,157 134,147 149,126 178,110 214,112 246,132 266,162 274,190* 258,196 265,220* 247,218 243,240* 226,228 211,242* 196,220 174,203* 146,201 112,200 84,201 68,194'),
ham=hm(()=>H(g?'178,198* 140,200 104,200 80,200* 84,213 106,223 150,228 200,232 214,214':'180,204* 152,212 124,216 104,215 95,222 102,233 122,239 164,239 200,234 214,214'));
const tai=(d,x,y,r)=>bd(x,y,x,y,1,r,0,()=>H(d)),t1=tai('184,124* 192,90 210,57 228,30* 238,60 247,96 246,144*',218,130,xt),t2=tai('162,122* 162,94 172,64 186,42* 198,64 208,92 208,120*',186,120,xt);
s+=vien([t2])+khoi(t2,c.m,c.md,0,8)+vien([so,ham,t1]);
if(!g)s+=f(C('192,200 140,194 82,196* '+nghich(hm(()=>ap(100,222))).map(s1)+'* 146,226 194,216'),'#3a1240')+hm(()=>f(C('184,206* 156,207 130,210 110,223 134,226 170,220'),'#ff7fa8')+f(q('M106,224Q106,213 110,206Q117,212 119,224Z'),'#fff'))
+f(q('M80,198Q81,210 89,218Q96,209 98,198ZM112,199Q114,207 118,212Q123,206 124,199Z'),'#fff');
s+=khoi(ham,c.a,c.d,0,7);
s+=khoi(t1,c.m,c.md,c.a,9,6)+bd(218,130,218,130,1,xt,0,()=>f(C('198,122* 203,94 225,60* 236,94 232,132*'),c.t));
s+=khoi(so,c.a,0,0,12,7,[f(C('58,168 92,154 128,147 146,120 178,104 220,106 256,132 282,190 258,192 236,170 214,152 186,150 172,162 146,164 116,170 90,176 66,182'),c.m)+ct(f(C('144,126 178,105 220,106 256,132 280,186 254,178 236,150 206,134 176,132 154,140'),c.md,'opacity=".5"')),ct(f(C('172,203* 196,206 226,204 250,186 262,168 284,190 268,244 206,250 190,220'),c.d,'opacity=".75"'))]);
if(g)s+=n(q('M74,198Q100,205 134,202Q156,201 171,197'),MUC,5.5)+f(q('M92,203L99,217L106,204Z'),'#fff')+ct(n(q('M91,205L99,218L107,205'),MUC,3));
s+=f(C('62,181 66,167 80,161 93,166 93,180 79,189 65,187'),MUC)+ct(el(74,169,5.5,2.8,'#8fa6e8',-14));
s+=dg('mat',154,158,f(C('120,171* 134,149 158,140 190,141* 173,163 144,174'),MUC)+cat(C('130,167* 142,153 160,147 178,148* 165,161 146,168'),f(C('130,167* 142,153 160,147 178,148* 165,161 146,168'),'#fff')+tr(155,156,10.5,c.v)+tr(154,160,5.5,c.vl)+el(154,156,3,9,MUC))+tr(150,152,2.6,'#fff'));
return s+ct(n(q('M118,180L118,180.1M130,184L130,184.1M112,188L112,188.1'),c.md,4));}
const trangKhuyet=(x,y,r,g,c)=>bd(0,0,x,y,r/20,g,0,()=>f(C('6,-19* -12,-16 -20,0 -12,16 6,19* -4,8 -6,0 -4,-8'),c));
const thong=(x,y,h,c,l)=>bd(0,0,x,y,h/40,0,0,()=>f(q('M0,-40L9,-24L5,-24L13,-11L7,-11L16,2L-16,2L-7,-11L-13,-11L-5,-24L-9,-24Z'),c)+ct(f(q('M0,-40L-9,-24L-5,-24L-13,-11L-7,-11L-16,2L-6,2L0,-12L-3,-22Z'),l)));
HINH.wolf[9]=k=>{
const c=WM[9];MUC=c.k;let s=dia('#1b2a6b','#8fe9f2');
if(TO)s+=cat(vongDia(166),f('M20,190Q90,110 160,150T300,120T400,140L400,20L20,20Z','#24408f','opacity=".75"')+f('M20,140Q100,80 170,108T300,80T400,90L400,20L20,20Z','#24689f','opacity=".55"')+f('M20,100Q110,60 190,76T330,50L400,40L400,20L20,20Z','#23a0a0','opacity=".45"'))+[[84,186,3.5],[54,222,2.5],[180,62,3],[50,246,2.5],[340,316,3],[64,270,2.5],[70,156,2]].map(p=>tr(p[0],p[1],p[2],'#fff')).join('');
s+=ct(tr(46,104,48,'#fff3c4','opacity=".22"'))+bd(60,86,46,104,.86,0,0,()=>tr(60,86,36+NET,MUC)+tr(60,86,36,'#fff0b8')+(CANH?f(C('78,56 95,78 93,104 74,121 46,118 66,108 80,88'),'#f2c878'):'')+ct(f(C('80,58 94,78 92,104 74,120 52,120 72,110 82,90'),'#f2c878')+el(50,76,8,6,'#f2d08a')+el(68,98,5,4,'#f2d08a')+el(48,102,4,3,'#f2d08a')));
s+=cc(230,180,dg('bom',230,180,['240,262,16 282,300,24 320,312,17 342,342,10 368,344,0','246,226,18 298,256,30 340,264,20 364,298,10 386,297,0','246,190,18 304,202,34 346,204,22 368,232,10 388,227,0','238,154,18 296,152,34 342,144,24 366,164,12 390,148,0','226,124,16 278,102,32 326,96,24 354,106,12 390,74,0','212,104,14 252,62,26 296,56,20 322,60,10 350,22,0'].map((t,i)=>bui([t],c.b[i][0],c.b[i][1],c.b[i][2])).join('')),'0 8r3 13r-4! 24r-3 34');
const th=H('172,196 154,250* 142,290 126,330* 110,372 100,420 352,420 336,372 316,330* 300,286 282,250* 262,200 200,170');
s+=trongDia(vien(th)+khoi(th,'#dfe8ff',0,0,0,0,[f('M212,170L236,262L218,300L250,330L226,372L240,420L380,420L380,170Z','#8ea6ea')+ct(f('M280,230L262,290L292,330L276,380L300,420L380,420L380,230Z','#5f78cc')+f('M150,280L168,326L160,330L184,376L194,340L206,362L216,326L198,328L190,298L178,316Z','#b4c6f6'))])
+(()=>{const n1=H('126,420* 160,374* 184,348* 196,336* 212,356* 236,386* 254,420*'),n2=H('216,420* 256,362* 284,328* 300,314* 318,338* 346,372* 380,420*');
const dinh=(h,x,y)=>vien(h)+khoi(h,'#6f8fe2',0,0,0,0,[f(`M${x},${y - 6}L${x + 110},${y + 130}L${x + 6},${y + 130}L${x + 12},${y + 62}L${x - 3},${y + 40}Z`,'#40589f')+f(`M${x},${y - 10}L${x - 46},${y + 56}L${x - 20},${y + 32}L${x - 14},${y + 46}L${x - 3},${y + 28}L${x + 6},${y + 44}L${x + 16},${y + 28}L${x + 40},${y + 52}Z`,'#fff')]);
return dinh(n2,300,314)+dinh(n1,196,336);})()
+ct([[224,384,34],[246,386,44],[268,384,34],[290,380,44],[312,370,34]].map(p=>thong(p[0],p[1],p[2],'#0f3563','#1b7a92')).join(''))
+vien(H('0,420 40,330 76,318 112,326 140,352 176,380 210,420'))+f(C('0,420 40,330 76,318 112,326 140,352 176,380 210,420'),'#f4f8ff')+ct(f(C('96,322 112,326 140,352 176,380 210,420 130,420 140,384 116,350'),'#bccdf8'))+f('M150,420Q200,372 270,382T390,366L390,420Z','#e6eeff'),282,170,330);
s+=bd(0,0,94,322,TO?.98:1.15,0,0,()=>{const t=ong('8,0,6 24,0,9 32,-16,6 28,-32,0'),h=H('-17,6* -18,-10 -13,-22 -20,-29 -33,-41* -25,-43* -35,-54* -23,-57 -13,-59 -7,-77* 0,-61 8,-70* 10,-50 9,-38 14,-22 17,-6 15,6*');
return manh(.62,()=>vien([t,h]))+f(t.d,'#8299e2')+ct(f(t.vach(-.4,.3,.3,1),'#c3d2fb'))+khoi(h,'#b4c5f8','#8299e2',0,5,3,[0,f(C('-17,6* -18,-10 -13,-22 -20,-29 -33,-41* -24,-42 -10,-34 -4,-18 -6,6*'),'#eef3ff')])+ct(n(q('M-3,6L-4,-8M-20,-51L-15,-48'),MUC,3)+tr(-33,-53,3,MUC));});
s+=manh(.8,()=>bui(['172,200,15 160,234,18 158,266,11 144,290,0','252,184,18 272,226,20 284,260,11 298,284,0','188,202,17 182,248,21 180,286,12 168,316,0','226,196,18 240,242,22 246,282,12 254,310,0','208,202,17 210,254,21 214,296,12 210,326,0'],'#b9caf9','#8299e2','#eef3ff')
+bui(['170,170,13 152,196,15 146,222,9 128,242,0','240,158,16 256,192,18 264,220,10 278,238,0','184,176,15 172,210,18 170,240,10 156,264,0','216,170,16 224,208,19 230,238,10 238,260,0','202,180,15 198,220,19 201,252,10 194,280,0'],c.a,'#aabcf2','#ffffff'));
s+=cc(218,190,dg('dau',200,160,bd(228,200,204,150,.82,38,0,()=>dauSoi(c,{ha:13})+trangKhuyet(214,158,15,40,'#12b8f2'))),'0 8r-12y5 12r9y-5! 14r7y-5 16r9y-5 22r7y-5 28r-3 36');
return s+ct(lap(366,190,7,'#fff')+lap(76,218,7,'#fff'));
};
const _wm={t:'#c79be8',v:'#12b8f2',vl:'#9ff4ff'};
Object.assign(WM,{
0:{..._wm,a:'#dfe7fb',d:'#a9b8e4',e:'#7284bd',l:'#ffffff',m:'#8b9bd0',md:'#6172ad',t:'#ff9cc6',k:'#1f2850'},
1:{..._wm,a:'#d3def6',d:'#9cadde',e:'#6476b2',l:'#ffffff',m:'#7486c2',md:'#4f609c',t:'#ff9cc6',k:'#1b2450'},
2:{..._wm,a:'#c3cbe0',d:'#8691b8',e:'#59658f',l:'#f6f9ff',m:'#667199',md:'#465078',v:'#ffb52e',vl:'#ffe89a',k:'#161c3a'},
3:{..._wm,a:'#8f9cc8',d:'#5c6a9e',e:'#3c4878',l:'#e9efff',m:'#4b5888',md:'#333e6a',v:'#ffc93a',vl:'#fff0b0',k:'#10163a'},
4:{..._wm,a:'#eef2fc',d:'#b3c0e4',e:'#7f90c4',l:'#ffffff',m:'#b9c6ea',md:'#8d9dd0',v:'#ffd866',vl:'#fff6c8',k:'#1a2352'},
5:{..._wm,a:'#d3f0ff',d:'#86bfe8',e:'#4a86bd',l:'#ffffff',m:'#8accf0',md:'#4f97cf',v:'#1487e0',vl:'#a8f0ff',k:'#0c2a55'},
6:{..._wm,a:'#6a5fc4',d:'#40378e',e:'#282260',l:'#d9d2ff',m:'#41388f',md:'#2b2568',v:'#ffd83d',vl:'#fffbd0',t:'#ff9cd6',k:'#130f38'},
7:{..._wm,a:'#5877ea',d:'#3148bc',e:'#22338f',l:'#c4ecff',m:'#3a53cc',md:'#2a3da6',v:'#7ff0ff',vl:'#ffffff',t:'#8f7bff',k:'#080e33'},
8:{..._wm,a:'#d6d3de',d:'#9a94ae',e:'#665f80',l:'#ffffff',m:'#6b6484',md:'#4a4464',v:'#ff9a2e',vl:'#ffe39a',k:'#1c1630'}
});
function dauSoiCon(c,o){o=o||{};const D=H('180,82 216,88 246,112 258,142 276,160* 254,170 258,190* 234,194 212,212 180,220 148,212 126,194 102,190* 106,170 84,160* 102,142 114,112 144,88');
const tai=lat=>{if(o.cup&&lat)return cc(124,100,(()=>{const t=H('106,134* 92,104 92,72 112,50 134,52* 150,72 166,97*'),g=H('136,50* 114,41 92,50 76,76 67,112 64,160* 90,136 110,110 126,82');return vien([t,g])+f(t.d,c.m)+f(C('114,126* 104,104 116,92 130,72* 142,82 152,99*'),c.t)+ct(f(no(g.s,3.4),MUC))+khoi(g,c.m,c.md,c.a,7,5);})(),o.tai);
const t=H('108,128* 88,70 96,28* 134,58 164,96*');return cc(124,100,vien(t)+khoi(t,c.m,c.md,c.a,6,6)+f(C('116,114* 104,76 107,50* 130,74 146,94*'),c.t),o.tai);};
let s=lat2(tai,180)+vien(D)+khoi(D,c.a,c.d,c.l,14,7,[f(C('80,160 100,120 130,88 180,78 230,88 260,120 280,160 246,158 226,120 200,118 186,150 180,176 174,150 160,118 134,120 114,158'),c.m)]);
s+=cc(180,148,matTron(142,152,22,26,c.v,c.vl)+matTron(218,152,22,26,c.v,c.vl),o.nham)+(o.hip?cc(180,148,n(q('M122,160Q143,132 164,160M196,160Q217,132 238,160'),MUC,8),o.hip,1):'');
s+=ct(el(127,187,10,6,'#ff9d8a',0,'opacity=".6"')+el(233,187,10,6,'#ff9d8a',0,'opacity=".6"'))+trangKhuyet(180,104,11,-90,'#fff');
s+=(o.mieng||n(q('M180,190Q178,203 162,201M180,190Q182,203 198,201'),MUC,5))+f(C('160,176 180,168 200,176 196,190 180,196 164,190'),MUC)+ct(el(174,177,6,3,'#8fa6e8',-10));
return s;}
function dauSoiMat(c,o){o=o||{};const D=H('180,74 214,80 246,102 260,134 282,160* 258,168 268,194* 242,198 242,218* 218,220 202,242 180,250 158,242 142,220 118,218* 118,198 92,194* 102,168 78,160* 100,134 114,102 146,80');
let s=lat2(lat=>{const t=H('108,126* 88,64 98,14* 138,50 168,90*');return cc(124,96,vien(t)+khoi(t,c.m,c.md,c.a,6,6)+f(C('117,112* 104,72 108,42* 132,68 148,90*'),c.t)+ct(f(q('M116,118Q126,106 124,86Q136,100 140,90Q150,98 156,94L132,122Z'),c.l)),lat?dao(o.tai):o.tai);},180);
s+=vien(D)+khoi(D,c.a,c.d,c.l,14,7,[f(C('74,164 96,122 130,82 180,70 230,82 264,122 286,164 250,158 226,124 202,120 190,150 180,190 170,150 158,120 134,124 110,158'),c.m)+ct(f(C('180,72 206,78 200,112 188,140 180,178 184,120'),c.md))]);
s+=f(C('180,156 200,176 210,204 198,232 180,238 162,232 150,204 160,176'),c.l)+ct(f(C('186,236 200,230 210,206 204,184 216,206 206,236 184,246'),c.d));
const mt=lat=>bd(180,0,180,0,1,0,lat,()=>{const m=C('123,143* 146,139 168,158* 150,168 131,163'),y=o.trang;return n(q('M116,130Q144,123 172,146'),MUC,y?7:9)+f(C('112,136* 144,129 175,163* 150,175 127,169'),MUC)
+cat(m,f(m,y?c.v:'#fff')+(y?el(145,164,18,8,c.vl)+tr(145,153,10.5,MUC)+trangKhuyet(lat?149:141,149,5,lat?200:-20,'#fff'):tr(147,153,12.5,c.v)+tr(147,158,7,c.vl)+el(147,153,3.6,10,MUC))+f(q('M110,132L180,132L180,162Q146,142 116,146Z'),'rgba(12,10,40,.25)'))+(y?'':tr(142,149,2.6,'#fff'));});
s+=dg('mat',180,156,mt(0)+mt(1));
s+=(o.mieng||n(q('M180,216L180,226Q172,236 156,230M180,226Q188,236 204,230'),MUC,5))+f(C('160,196 180,189 200,196 197,210 180,219 163,210'),MUC)+ct(el(173,197,7,3,'#8fa6e8',-10));
if(o.seo)s+=n(q('M219,117L224,134'),c.m,9)+f(V('208,88,0 217,112,2.2 224,136,2.6 226,140,1.4')+V('233,172,1.4 236,181,2.6 238,192,1.6 238,203,0'),'#f0a0a0');
return s+(o.an||trangKhuyet(180,104,12,-90,'#fff'));}
const tuyet=(x,y,r,c,w)=>n(q([0,1,2].map(i=>`M${s1(x + r * Math.cos(i * PI / 3))},${s1(y + r * Math.sin(i * PI / 3))}L${s1(x - r * Math.cos(i * PI / 3))},${s1(y - r * Math.sin(i * PI / 3))}`).join('')),c,w||3);
const duoiSoi=(s,c)=>{const d=ong(s);return vien(d)+f(d.d,c.a)+f(d.vach(.5,.5,0,1),c.d)+ct(f(d.vach(-.5,.22,.05,.9),c.l))+f(d.dai(-1,1,.74,1),c.l);};
HINH.wolf[0]=k=>{const c=WM[0];MUC=c.k;let s=dia('#26397f','#9fc2ff');
s+=ct(trangKhuyet(322,214,24,30,'#fff0b8')+[[96,90],[70,250],[300,90],[230,64],[288,270]].map(p=>tr(p[0],p[1],3,'#fff')).join(''));
const nen=H('-10,430 0,340 110,326 220,336 320,326 410,336 420,430');s+=trongDia(vien(nen)+f(nen.d,'#eaf1ff')+ct(f(C('120,430 200,360 400,350 420,430'),'#c3d2f5')),321,170,328);
s+=cc(216,360,dg('duoi',280,330,cc(280,336,duoiSoi('262,340,16 312,338,22 344,300,20 342,262,0',c),'0 6r8 9r-6 12r8 15r-6 18r8 24'))
+ghepThu([mon('166,204 238,204 276,268 286,330 262,364 212,372 168,366 146,330 146,270',c.a,c.d,c.l,16,7,[0,f(C('160,216 206,230 226,262 218,320 190,352 150,350 130,280'),c.l)])],[chanThu(c,'232,268,24 226,318,16 214,350,14',{p:[-3,0,0],t0:.3}),chanThu(c,'188,270,24 180,318,16 172,352,14',{p:[-3,0,0],t0:.3})])
+chanGap(c,'236,322 262,304 290,322 292,356 270,372 236,372','222,374 234,360 262,360 282,368 282,380 248,384','M242,373L242,380M256,373L256,380')
+bui(['178,204,14 156,244,16 160,272,7 152,288,0','202,206,14 198,256,17 190,284,7 192,300,0','226,204,14 240,248,16 230,272,7 238,290,0'],c.l,'#c9d5f3','#fff')
+dg('dau',204,220,cc(204,220,bd(180,150,192,150,.92,-13,0,()=>dauSoiCon(c,{cup:1,tai:'0 7r-7 9r5 11',nham:'0 7.9 8o0 22o0 22.1',hip:'0 7.9 8o1 22o1 22.1',mieng:(()=>{const m=H('166,196 180,192 194,196 196,212 180,224 164,212');return vien(m)+f(m.d,'#8a1f3e')+ct(el(180,215,9,5,'#ff8fa0'));})()})),'0 5r8y4 9r-14y-6! 21r-14y-6 26r3 31')),'0 5h.96 9h1.04! 21h1.03 26');
const bb=(x,y,r)=>ct(tr(x,y,r,'#8fe0ff','opacity=".45"'))+`<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="#8fd4ff" stroke-width="${TO ? 4.5 : r > 20 ? 9 : 6}"/>`+f(V(`${x - r * .66},${y - r * .1},0 ${x - r * .46},${y - r * .56},${r * .1} ${x + r * .06},${y - r * .7},0`),'#fff');
s+=[[192,214,5],[168,229,7],[139,233,10],[104,226,13]].map((p,i)=>cc(p[0],p[1],bb(...p),`0 4 5o0 ${7 + i}k.3o0 ${9 + i}k1.2! 24 30x-6y-14o0 44o0 48`)).join('')+cc(62,180,bb(62,180,26),'0 4 5k1.2o0 5.1k.3x40y46o0 11k.4x40y46o0 13k.6x14y20 20k1.1x-2y-8! 24k1.1x-2y-8 30x-4y-34o0 30.1k.5o0 44k1o1');
return s;
};
HINH.wolf[1]=k=>{const c=WM[1];MUC=c.k;let s=dia('#e2f2e4','#a8d8b4');
s+=ct(cat(vongDia(166),f('M20,270Q120,236 210,262T400,250L400,400L20,400Z','#bfe5c6')+[[330,256,60],[296,252,42],[66,262,50]].map(p=>thong(p[0],p[1],p[2],'#7cbf90','#9ad4a8')).join('')));
s+=ct([[330,356,24],[362,344,17],[302,366,15]].map(p=>cc(p[0],p[1],tr(p[0],p[1],p[2],'#f0e2c4'),'0 6k1.3x14 12x4 18k1.3x14 24')).join(''));
const xuong=()=>{const L=[ong('156,212,4 126,212,10.5 234,212,10.5 204,212,4'),...[[118,201],[116,222],[242,201],[244,222]].map(p=>H(tron(p[0],p[1],14)))];return vien(L)+f(L.map(h=>h.d).join(''),'#fbeccb')+ct(f(q('M126,215L234,215L234,222L126,222Z')+C(tron(119,229,9,5))+C(tron(247,229,9,5)),'#d8bf94'));};
const mieng=()=>(()=>{const h=H('146,206* 180,222 214,206* 210,236 196,252 180,257 164,252 150,236');return vien(h)+khoi(h,c.a,c.d,0,6)+f(C('144,190* 180,196 216,190* 214,228 198,240 180,242 162,240 146,228'),'#7a1f3c')+ct(el(180,238,15,6,'#ff8fa0'));})()+cc(180,219,bd(0,0,0,7,1,0,0,xuong),'0 8r-5 12r5 16r-5 20')+f(q('M151,193L159,221L169,195ZM209,193L201,221L191,195Z'),'#fff',TO?`stroke="${MUC}" stroke-width="4" stroke-linejoin="round"`:'')+n(q('M140,184Q148,196 164,195Q176,194 180,187Q184,194 196,195Q212,196 220,184'),MUC,5.5);
s+=f(C('60,366 200,352 340,366 200,380'),'#8fcf9e')+cc(210,300,dg('duoi',310,232,cc(306,232,duoiSoi('286,236,8 312,218,19 344,206,23 376,194,19 394,160,0',c),'0 4r12 8r-10 12r12 16r-10 20r12 24'))
+ghepThu([],[chanThu(xa(c),'178,262,24 204,304,17 236,322,16',{p:[2,0,-150],t0:0,k:1.15}),chanThu(xa(c),'292,248,26 336,280,18 358,310,16',{p:[2,0,-120],t0:0,k:1.15})])
+ghepThu([mon('142,226 172,202 214,198 262,206 304,206 324,232 318,266 288,276 256,264 222,274 188,294 156,286 138,260',c.a,c.d,c.l,15,7,[0,f(C('128,262 156,270 186,276 220,262 252,254 268,264 222,284 186,304 148,298'),c.l)])],
[chanThu(c,'172,238,6 158,256,27 118,290,19 78,298,17',{p:[-6,2,-14],t0:.4,k:1.2}),chanThu(c,'300,218,5 298,246,31 268,298,20 292,342,17',{p:[4,0,-70],t0:.4,k:1.2})])
+bui(['156,226,12 146,254,14 150,276,7 142,292,0','184,228,12 184,256,14 190,276,7 184,294,0'],c.l,'#c9d5f3','#fff')
+dg('dau',150,220,cc(150,214,bd(180,150,126,160,.88,-9,0,()=>dauSoiCon(c,{tai:'0 4r-10 8r6 12r-10 16r6 20',mieng:mieng()})),'0 6r5y5 10r-4y-6 14r5y5 18r-4y-6 24')),'0 3y6r3 6y-20x-6r-5! 9y0r2 12y6r3 15y-20x-6r-5! 18y0 24');
return s+ct(bd(0,0,84,344,1,0,0,()=>{const d=H('-20,18 -18,-4 0,-14 18,-6 22,18');return vien(d)+khoi(d,'#b9b3c8','#857d9c','#e6e2f0',6,4);}));
};
HINH.wolf[2]=k=>{const c=WM[2];MUC=c.k;let s=dia('#d3e2f6','#a9c4e8');
s+=ct(cat(vongDia(166),f('M20,240L90,150L130,196L190,110L260,206L310,150L400,250L400,400L20,400Z','#b4cbea')+f('M190,110L160,152L186,144L204,156L222,150Z','#fff')+[[320,268,90],[360,264,70],[284,262,60],[60,268,70]].map(p=>thong(p[0],p[1],p[2],'#7f9cca','#a0b9e0')).join('')));
const nen=H('-10,430 0,336 90,322 170,330 250,320 330,328 410,316 420,430');
s+=trongDia(vien(nen)+f(nen.d,'#f3f8ff')+ct(f(C('60,430 190,356 300,362 410,340 420,430'),'#c3d6f1')),324,170,324);
s+=cc(210,330,dg('duoi',326,226,cc(318,222,duoiSoi('296,212,8 326,218,20 360,248,24 384,284,16 392,316,0',c),'0 6r-5 14r5 22r-5 28'))
+ghepThu([],[chanThu(xa(c),'176,256,24 200,296,16 190,336,13',{p:[-4,-2,0],t0:0}),chanThu(xa(c),'300,230,26 314,272,20 346,304,13 344,334,12.5',{p:[-4,-1,0],t0:0})])
+ghepThu([mon('112,240 140,206 180,184 220,194 262,196 302,190 330,212 336,244 316,268 286,262 256,258 224,276 184,292 146,286 118,268',c.a,c.d,c.l,16,7,[f(C('100,236 150,180 190,176 270,182 344,196 344,244 300,224 236,222 190,226 150,244'),c.m),0])],
[chanThu(c,'156,236,6 146,262,30 108,304,18 76,334,14',{p:[-6,0,6],t0:.36}),chanThu(c,'304,204,4 306,236,30 276,282,22 294,310,13 270,338,13',{p:[-7,0,0],t0:.54})])
+bui(['184,188,3 188,216,16 182,246,18 184,274,9 172,296,0','156,196,5 150,244,18 152,276,8 138,302,0','126,210,5 114,254,16 114,280,8 100,300,0'],c.a,c.d,c.l)
+dg('dau',146,226,cc(150,224,bd(228,200,148,222,.76,-8,0,()=>dauSoi(c,{ngam:1,tai:24})+trangKhuyet(222,158,15,40,'#fff')),'0 6r-5x-4 14r-5x-6 18r4 24r4 30')),'0 5y4 14x-10y6 22x-10y6 28x4 34');
s+=ct([[90,120,9],[330,116,11],[262,82,8],[60,158,7],[352,196,8]].map((p,i)=>cc(p[0],p[1],tuyet(p[0],p[1],p[2],'#fff',3.4),`0 ${30 + i * 4}x-14y40r60 ${31 + i * 4}x4y-20 60`)).join(''));
return s;
};
HINH.wolf[3]=k=>{const c=WM[3];MUC=c.k;let s=dia('#ffd9a6','#f2a35e');
s+=ct(tr(270,170,74,'#fff0c0'));
const bong=(x,y,k,lat,m)=>bd(0,0,x,y,k,0,lat,()=>f(H('-52,70* -46,20 -34,-4 -40,-20 -34,-62* -14,-38 14,-38 34,-62* 40,-20 34,-4 46,20 52,70*').d,m)+f(q('M-24,-20L-6,-10L-18,-8ZM24,-20L6,-10L18,-8Z'),'#fff0a0'));
s+=ct(cat(vongDia(166),bong(322,214,.7,0,'#e2a67c')+bong(106,250,.8,0,'#cf8e6c')+bong(350,250,.9,0,'#cf8e6c')+bong(60,268,.8,0,'#b8765c')+f('M20,270L400,262L400,400L20,400Z','#d3906a')));
const da=H('40,420 66,352* 96,330 128,336* 170,318 250,316 300,326* 340,342 362,376* 380,420');
s+=trongDia(vien(da)+khoi(da,'#8d86a8','#57507a','#c3bdd8',0,9,[0,f('M200,420L176,366L214,344L196,318L330,330L380,420ZM96,420L110,372L92,340L70,352L40,420Z','#6a638c')+ct(f(C('96,334 128,340* 170,322 250,320 292,328 250,334 170,336 128,350'),'#fff','opacity=".9"'))]),334,170,334);
s+=cc(220,320,dg('duoi',316,214,cc(310,210,duoiSoi('298,206,16 340,220,24 358,268,21 344,306,0',c),'0 8r-6 18r5 28'))
+ghepThu([],[chanThu(xa(c),'204,236,24 212,284,14 208,316,13',{p:[-3,-2,0],t0:0}),chanThu(xa(c),'282,216,24 260,262,17 278,292,12.5 266,315,12.5',{p:[-4,-2,0],t0:0})])
+ghepThu([mon('144,206 172,164 218,176 264,184 304,190 324,214 318,244 292,252 258,246 226,264 190,284 158,272 142,240',c.a,c.d,c.l,16,7,[f(C('170,140 230,166 290,176 334,196 334,230 290,212 214,200'),c.m),0])],
[chanThu(c,'178,214,6 174,244,28 170,290,17 160,322,14',{p:[-4,-2,0],t0:.36}),chanThu(c,'298,196,4 302,224,29 284,266,21 306,294,13 296,321,13',{p:[-5,-2,0],t0:.54})])
+manh(.85,()=>bui(['204,150,3 224,184,15 230,214,16 236,236,8 250,252,0','192,160,6 196,214,20 204,248,10 200,272,0','166,166,6 164,220,20 172,256,10 160,282,0','140,166,6 130,214,18 136,244,9 122,264,0'],c.l,'#b4c0ea','#fff'))
+dg('dau',176,176,cc(180,178,bd(228,200,178,158,.76,15,0,()=>dauSoi(c,{ngam:1})+trangKhuyet(222,158,15,40,'#fff')),'0 7r-8 18r-8 25r6y-4! 34r6y-4 40')),'0 7h.99 25h1.02! 34h1.01 40');
return s;
};
HINH.wolf[4]=k=>{const c=WM[4];MUC=c.k;let s=dia('#2f3f96','#dfe6ff');
s+=ct([[60,200],[84,128],[348,268],[330,330],[66,288],[150,74],[340,96]].map((p,i)=>tr(p[0],p[1],i%2?2.4:3.6,'#fff')).join('')+tr(210,200,138,'#3f51ac'));
const tg=ong('150,372,0 60,316,20 34,214,30 70,110,32 160,46,28 262,36,17 318,64,0');s+=dg('bay',200,200,vien(tg)+f(tg.d,'#ffe9a8')+f(tg.vach(-.5,.5,.02,.98),'#f2c264')+ct(f(tg.vach(.6,.16,.1,.9),'#fffbe6')+el(62,170,7,9,'#eebf66')+el(56,238,5,6,'#eebf66')+el(118,78,6,5,'#eebf66')));
s+=cc(210,384,trongDia((()=>{const v=H('96,420* 104,350 136,290 180,262 240,262 288,290 318,350 330,420*');return vien(v)+khoi(v,c.a,c.d,c.l,20,8);})()
+manh(.85,()=>bui(['120,250,18 92,296,24 90,344,12 66,372,0','300,250,18 330,296,24 334,344,12 358,372,0','148,262,18 128,314,24 132,362,12 112,392,0','272,262,18 294,314,24 290,362,12 312,392,0'],'#c3cef0','#8d9dd0','#fff')+bui(['176,266,18 164,324,24 172,372,12 158,402,0','246,266,18 258,324,24 250,372,12 266,402,0','210,268,20 206,334,26 212,384,12 208,412,0'],c.a,'#b3c0e4','#fff')),366,170,366)
+dg('dau',210,260,cc(210,262,bd(180,150,210,186,1.02,0,0,()=>lat2(()=>bui(['108,150,12 72,170,16 52,206,8 40,214,0','112,184,12 82,210,15 72,240,7 60,250,0'],'#c3cef0','#8d9dd0','#fff'),180)+dauSoiMat(c,{trang:1,tai:'0 6r-6 8 13r-6 15',an:trangKhuyet(180,106,15,-90,'#ffd866')})),'0 8r-5 18r-5 24r5 34r5 40')),'0 14h1.015 28');
return s+lap(330,120,13,'#fff3b0')+ct(lap(92,160,8,'#fff')+lap(352,210,8,'#fff'));
};
HINH.wolf[5]=k=>{const c=WM[5];MUC=c.k;let s=dia('#c9eefc','#7fcdf0');
s+=ct(cat(vongDia(166),f('M20,300L70,200L104,250L150,150L196,240L250,130L310,236L350,190L400,290L400,400L20,400Z','#a9dcf5')+f('M150,150L128,196L150,188L168,194ZM250,130L226,176L250,166L274,176Z','#fff')));
s+=trongDia((()=>{const b=H('20,420 40,346* 110,334 180,342* 260,330 340,338 386,352* 400,420');return vien(b)+khoi(b,'#8fd4f4',0,0,0,0,[f('M120,420L150,364L240,350L300,420ZM330,420L320,366L400,350L400,420Z','#5fb0e0')+ct(n(q('M80,352L108,372L98,396M212,344L196,372L226,392M344,346L330,372'),'#e2f8ff',4))]);})(),331,170,346);
const gb=(L,m)=>{const R=L.map(p=>bd(0,0,p[0],p[1],p[2]/100,p[3],0,()=>{const h=H('-15,8* -13,-46 0,-100* 14,-44 15,8*');return{h,ve:f(h.d,m[0])+f(q('M2,-98L14,-44L15,8L2,8Z'),m[1])+ct(f(q('M-9,2L-8,-46L-1,-82L-3,2Z'),'#fff'))};}));return vien(R.map(r=>r.h))+R.map(r=>(TO?f(no(r.h.s,NET*.4),MUC):'')+r.ve).join('');};
s+=cc(220,344,dg('duoi',318,232,cc(312,232,gb([[318,226,78,74],[320,236,92,96],[314,244,84,120],[306,250,66,144]],['#a8e6ff','#4fa8df']),'0 8r-6 18r5 28'))
+ghepThu([],[chanThu(xa(c),'200,250,24 212,300,15 206,336,13',{p:[-3,-2,0],t0:0}),chanThu(xa(c),'284,232,24 262,280,17 282,312,13 270,336,12.5',{p:[-4,-2,0],t0:0})])
+ghepThu([mon('144,226 176,190 226,196 278,200 314,212 328,236 320,266 290,272 252,266 220,284 186,302 156,290 140,262',c.a,c.d,c.l,18,7)],
[chanThu(c,'182,236,6 170,266,29 146,310,17 128,342,14',{p:[-4,-2,0],t0:.38}),chanThu(c,'302,212,4 306,244,30 288,288,21 310,316,13 300,342,13',{p:[-5,-2,0],t0:.54})])
+dg('bom',200,200,gb([[214,176,108,34],[236,196,104,56],[236,214,96,78]],['#7fd0f5','#3a8fd0'])+gb([[196,186,92,150],[174,206,98,172],[150,206,92,192],[214,196,78,128]],['#bff0ff','#5fb4e6']))
+dg('dau',176,206,cc(180,206,bd(228,200,176,190,.78,4,0,()=>gb([[252,120,92,40],[262,152,92,66]],['#a8e6ff','#4fa8df'])+dauSoi(c,{ha:7})+trangKhuyet(222,158,15,40,'#1487e0')),'0 6r10x6 11r-6x-6! 22r-5x-5 28')),'0 6h.98 11h1.015! 22 28');
s+=cc(52,196,(TO?f(C('64,186 40,166 10,170 -14,154 -20,180 -34,196 -10,206 12,204 38,212'),'#fff','opacity=".85"')+f(C('56,190 34,178 10,184 -8,186 10,194 34,198'),'#9fe2fb'):''),'0k.2o0 10k.2o0 13k1o1! 24k1.15x-10o1 30k1.3x-24o0',1)+ct(tuyet(56,246,13,'#4fa8df',4)+tuyet(40,292,9,'#4fa8df',3.4))+[[330,116,12],[100,110,10],[360,190,9]].map(p=>ct(tuyet(p[0],p[1],p[2],'#fff',4))).join('');
return s;
};
HINH.wolf[6]=k=>{const c=WM[6];MUC=c.k;let s=dia('#d8d2f7','#9a8ae8');
s+=mayEm(300,110,1,0,'#bdb2f0')+mayEm(84,128,.8,1,'#bdb2f0');
const Y=['#ffd83d','#f09a1c','#fffbd0'],set=(d,m)=>{const h=H(d);return vien(h)+khoi(h,Y[0],Y[1],Y[2],m||5,3);};
s+=cc(200,200,set('330,20* 286,84* 312,86* 270,150* 344,74* 318,72* 358,24*'),'0o1 6o1 7o.1 8o1k1.15! 9o.2 10o1k1.1! 15');
s+=bd(200,212,206,206,.94,-10,0,()=>cc(200,240,dg('duoi',304,214,cc(300,214,(()=>{const L=['292,214,14 334,196,20 368,204,11 398,186,0','292,222,14 336,222,18 366,238,10 392,234,0'];return bui([L[0]],...Y)+bui([L[1]],c.l,'#a99be8','#fff');})(),'0 4r8 8r-8 12r8 16r-8 22'))
+ghepThu([],[chanThu(xa(c),'190,232,24 150,268,17 104,276,14',{p:[-6,0,8],t0:0}),chanThu(xa(c),'278,226,26 318,262,19 338,268,14 374,300,12.5',{p:[3,2,-120],t0:0})])
+dg('bom',200,190,bui(['168,196,16 214,156,21 262,134,12 288,104,0','190,204,16 246,168,20 298,152,11 326,122,0','204,214,16 262,194,18 312,186,10 342,164,0'],...Y))
+ghepThu([mon('130,214 160,182 214,186 272,184 306,200 314,226 298,250 262,250 232,254 204,276 166,284 136,262',c.a,c.d,c.l,16,7,[f(C('120,200 170,168 290,176 326,206 316,232 260,210 180,212'),c.m),0])],
[chanThu(c,'172,222,6 160,248,28 118,296,18 74,310,14',{p:[-5,0,12],t0:.4}),chanThu(c,'284,196,4 290,222,29 300,268,21 330,282,14 344,318,13',{p:[4,0,-110],t0:.36})])
+manh(.85,()=>bui(['196,182,8 214,220,18 230,246,10 236,266,0','176,186,8 174,236,20 188,266,10 182,288,0','140,190,8 130,236,18 140,266,9 128,286,0'],c.l,'#a99be8','#fff'))
+dg('dau',160,196,cc(166,196,bd(228,200,160,188,.78,6,0,()=>dauSoi(c,{ha:9,tai:16})+trangKhuyet(222,158,15,40,Y[0])),'0 6r8 10r-8! 18r-6 24')),'0 4x12y8r4 8x-14y-12r-5! 13x-8y4r2 16x-14y-10r-4! 24'));
s+=set('62,300* 40,336* 56,336* 36,372* 82,326* 66,328* 82,302*',3)+set('352,318* 336,344* 350,346* 340,376* 376,336* 360,336* 370,316*',3);
s+=dg('bay',200,370,may(96,384,1.1,0,'#8f84d8','#5a4fa8','#40378e')+may(300,388,1.2,1,'#a99ee8','#6a5fbe','#40378e')+may(200,392,1,0,'#c3baf5','#8579d6','#5a4fa8'));
return s;
};
HINH.wolf[7]=k=>{const c=WM[7];MUC=c.k;let s=rg('tr',190,170,190,'0:#4a68dc .55:#26398f 1:#121c5c')+(TO?tr(200,212,170,u('tr'),'stroke="#7fd6ff" stroke-width="7"'):'');
if(TO)s+=cat(vongDia(166),f('M20,330Q110,240 190,240T400,110L400,190Q300,264 220,290T20,400Z','#5a7bea','opacity=".45"')+f('M20,360Q120,276 210,266T400,150L400,176Q300,246 220,276T20,388Z','#b7c9ff','opacity=".5"'))+[[70,150,3],[96,92,4],[330,96,3],[354,214,3],[58,236,4],[286,66,3],[104,300,3],[80,330,2.5]].map(p=>tr(p[0],p[1],p[2],'#fff')).join('');
const sao=(x,y,r)=>lap(x,y,r,'#fff'),M1=['#86a4ff','#4a63d0','#e3f4ff'];
const chom=(L,i0)=>ct(n(q('M'+L.map(p=>p[0]+','+p[1]).join('L')),'#c9f1ff',2.6,'opacity=".85"'))+L.map((p,i)=>p[2]?cc(p[0],p[1],sao(p[0],p[1],p[2]),`0 ${14 + (i + i0) * 2} ${16 + (i + i0) * 2}k1.8! ${20 + (i + i0) * 2}`):'').join('');
s+=bd(200,392,200,382,.95,0,0,()=>cc(216,372,dg('duoi',280,340,cc(276,346,(()=>{const d=ong('250,356,14 318,356,25 362,312,25 366,252,17 340,214,8 326,188,0');return vien(d)+lg('du',280,370,340,190,`0:${c.a} .55:#8f9bff 1:#eafaff`)+f(d.d,u('du'))+f(d.vach(.5,.45,0,.9),'#3a4fc0','opacity=".55"')+ct(f(d.vach(-.55,.16,.1,.9),'#dff4ff'))+chom([[290,346,0],[350,322,12],[356,252,14]],3);})(),'0 8r-6 18r6 28'))
+ghepThu([mon('146,204 240,204 272,250 290,312 278,360 226,378 168,374 136,344 130,272',c.a,c.d,c.l,20,7,[0,ct(f(C('250,214 276,262 296,330 270,380 230,384 262,340 262,280'),'#5a49b8','opacity=".55"'))])],
[chanThu(c,'226,252,24 222,318,16 212,360,14',{p:[-3,0,0],t0:.3}),chanThu(c,'178,254,24 172,320,16 162,362,14',{p:[-3,0,0],t0:.3})])
+chanGap(c,'236,322 264,304 292,322 296,356 274,374 238,376','222,380 234,364 264,363 286,371 286,385 250,389','M242,377L242,385M257,377L257,385')
+manh(.85,()=>bui(['140,206,18 118,250,20 118,284,10 98,308,0','246,206,18 268,250,20 268,284,10 288,308,0','164,214,18 154,264,21 160,300,10 148,326,0','222,214,18 232,264,21 226,300,10 238,326,0','193,218,20 190,274,23 194,314,11 190,342,0'],...M1))
+dg('dau',194,214,cc(194,216,bd(180,150,194,152,.9,-3,0,()=>lat2(()=>bui(['110,150,14 74,168,16 52,204,8 38,212,0','116,184,14 86,212,15 76,244,7 62,256,0'],...M1),180)+dauSoiMat(c,{tai:'0 6r-6 8 13r-6 15',an:ct(tr(180,102,25,'#8fe3ff','opacity=".45"'))+f(q('M180,72Q182,100 206,102Q182,104 180,132Q178,104 154,102Q178,100 180,72Z'),'#fff')+ct(lap(180,102,34,'#fff'))})),'0 8r-6 16r6! 28r6 36'))
+chom([[136,262,12],[192,292,16],[262,268,12],[268,340,14]],0),'0 8h.99 16h1.015! 28 36'));
s+=cc(120,90,f(q('M150,60L70,108L74,112L152,66Z'),'#fff'),'0x40y-24 20x40y-24 24o1x0y0= 28o0x-50y30=',1);
return s;
};
HINH.wolf[8]=k=>{const c=WM[8];MUC=c.k;let s=dia('#f3c6b4','#c96a5a');
s+=ct(tr(206,160,118,'#ffdfc0')+cat(vongDia(166),f('M20,320L80,240L120,280L330,268L372,226L400,300L400,400L20,400Z','#d99a8c')));
const da=H('24,338* 58,308* 128,300* 210,308* 290,298* 350,304* 384,332* 362,358* 318,370* 288,384* 196,377* 128,386* 74,372* 48,356*');
s+=vien(da)+khoi(da,'#857d9c',0,0,0,0,[0,f('M60,420L92,362L70,336L30,336L40,400ZM128,390L148,350L212,336L236,372L196,388ZM288,400L276,360L318,334L352,346L392,330L370,390Z','#5a5274')+f('M10,330L58,300L128,292L210,300L290,290L350,296L400,336L346,322L318,334L286,318L240,336L212,326L166,338L140,322L92,336L64,322Z','#fff')]);
s+=bd(200,350,208,338,.87,0,0,()=>{let s='';
const bom=(L,m)=>lat2(()=>bui(L,...m),0),DX=['#5b5476','#3c3657','#9f98ba'],TR=['#cfcbdb','#9790ad','#fff'];
s+=cc(200,350,dg('duoi',316,300,cc(310,306,duoiSoi('286,300,14 338,300,25 376,322,23 384,364,15 362,396,0',c),'0 10r-6 20r5 30'))
+(()=>{const th=mon('190,196 254,190 306,212 340,254 346,302 318,326 214,330 160,320 150,250',c.a,c.d,c.l,20,7,[f(C('190,180 260,176 320,206 360,270 354,300 306,248 230,232'),c.m),0]);return vien(th.h)+th.ve()+chanGap(c,'262,276 296,256 332,272 344,306 320,328 270,328','226,334 240,317 280,316 306,326 304,340 260,344','M246,332L246,340M262,332L262,340');})()
+ghepThu([],[chanThu(c,'206,250,6 212,280,24 206,312,17 184,328,16',{p:[-8,0,0],t0:.4,k:1.15}),chanThu(c,'120,246,6 110,278,25 98,310,18 76,328,16',{p:[-8,0,0],t0:.4,k:1.15})])
+dg('dau',152,220,cc(152,224,bd(0,0,152,160,1,-4,0,()=>dg('bom',0,20,bom(['-8,-40,26 -20,-88,25 -38,-120,15 -36,-156,0','-30,-34,27 -64,-70,26 -94,-92,16 -106,-126,0','-40,-16,27 -84,-34,26 -120,-44,16 -142,-72,0','-42,6,27 -90,8,26 -126,12,16 -154,0,0','-38,30,27 -78,50,26 -108,66,16 -140,66,0','-24,48,27 -54,84,26 -76,112,16 -108,124,0'],DX))
+bui(['-24,42,22 -40,88,20 -38,124,11 -54,152,0','24,42,22 40,88,20 38,124,11 54,152,0','0,46,24 -4,98,24 4,138,12 0,168,0'],...TR)
+bom(['-34,-20,18 -66,-32,15 -88,-34,8 -104,-50,0','-38,2,19 -72,8,16 -96,16,8 -116,8,0','-32,24,19 -62,44,16 -80,60,8 -102,58,0','-20,38,18 -42,68,15 -54,92,8 -74,98,0'],TR)
+bd(180,150,0,0,.84,0,0,()=>dauSoiMat(c,{seo:1,mieng:f(q('M159,228L165,242L172,226ZM201,228L195,242L188,226Z'),'#fff',TO?`stroke="${MUC}" stroke-width="3" stroke-linejoin="round"`:'')+n(q('M180,216L180,226M152,232Q166,223 180,227Q194,223 208,232'),MUC,5.5),tai:'0 6r-6 8 13r-6 15'})))),'0 9r-7y3 20r-7y3 27r5y-3 38r5y-3 44')),'0 14h1.015 28h.995 44';
return s;});
return s;
};
HINH.hero=[];
const TM={
9:{a:'#f2a63c',d:'#c86c1f',e:'#8f4318',l:'#ffdf95',f:'#ffdfba',fd:'#f3b283',fe:'#e08d63',r:'#e63b34',rd:'#9c1d36',rl:'#ff8d6a',g:'#ffd04a',gd:'#d4861d',gl:'#fff4bd',p:'#7446cf',pd:'#47268f',k:'#35101b',b:'#2b3f86',bd:'#182355',bl:'#6d8be0'}
};
const longTri=(s,c1,c2,c3)=>{const T=ong(s);let v='';for(let t=.08;t<.93;t+=.072)v+=T.dai(-1,1,t,t+.026);return vien(T)+f(T.d,c1)+f(T.vach(.55,.45,0,1),c2)+f(v,c3)+ct(n(T.net(-.1,.02,.96),'#fff3b8',2.4));};
function dauHau(c,o){o=o||{};let s='';
const lo=H('0,-80 34,-76 58,-58 72,-34* 65,-22 82,-4* 70,6 78,32* 60,32 56,56* 36,54 18,64 0,68 -18,64 -36,54 -56,56* -60,32 -78,32* -70,6 -82,-4* -65,-22 -72,-34* -58,-58 -34,-76'),t1=H(tron(-79,-6,19,21)),t2=H(tron(79,-6,19,21));
s+=vien([t1,t2])+khoi(t1,c.fd,c.fe,0,5)+khoi(t2,c.fd,c.fe,0,5)+vien(lo)+khoi(lo,c.a,c.d,c.l,13,7);
s+=bd(0,0,0,3,1.13,0,0,()=>{let s='';
const m='0,-36* 14,-52 40,-50 55,-28 50,0 38,14 38,34 22,52 0,57 -22,52 -38,34 -38,14 -50,0 -55,-28 -40,-50 -14,-52',M=H(m);
s+=manh(.55,()=>vien(M))+khoi(M,c.f,c.fd,'#fff2dc',8,4);
const mat=lat=>bd(0,0,0,0,1,0,lat,()=>{const D=C('-9,-10* -17,-24 -33,-29 -50,-24* -44,-10 -28,-4');
return f(C('-4,-4* -8,-24 -28,-37 -62,-42* -52,-22 -48,-6 -26,2'),c.r)+ct(f(C('-26,2 -48,-6 -52,-22 -62,-42* -40,-10 -20,-6'),c.rd))+f(C('-6,-7* -15,-27 -34,-33 -56,-27* -46,-7 -28,-1'),MUC)+cat(D,f(D,'#fffdf0')+cc(-29,-16,tr(-29,-16,12.5,'#ef5a22')+tr(-29,-15,9.5,'#ffcf33')+tr(-29,-16,5,MUC),lat?dao(o.liec):o.liec))+tr(-33,-20,3.4,'#fff');});
s+=dg('mat',0,-14,mat(0)+mat(1))+(o.loe?toe(-30,-18,34,'#ffe45c',o.loe)+toe(30,-18,34,'#ffe45c',o.loe)+toe(-30,-18,17,'#fff',o.loe)+toe(30,-18,17,'#fff',o.loe):'');
s+=lat2(()=>f(C('-7,-32* -24,-48 -46,-52 -64,-60* -52,-42 -30,-40'),c.e),0);
s+=f(C('0,-2 9,8 12,16 5,20 0,18 -5,20 -12,16 -9,8'),c.fe)+ct(tr(-5,16,2,c.rd)+tr(5,16,2,c.rd));
s+=f(C('-24,30* -10,36 6,36 27,24* 22,42 4,48 -14,43'),MUC)+f(C('-16,36 0,40 18,33 14,41 2,44 -10,41'),'#ff7d6b')+f(q('M-19,32L-13,34.5L-15,42Z M19,28.5L13,32L17,39Z'),'#fff')+ct(n(q('M-28,27L-22,31M30,20L26,26'),MUC,4));
return s;});
return s;}
const quan=c=>{const canh=lat=>bd(0,0,0,0,1,0,lat,()=>mon('-20,-70* -32,-92 -56,-108 -82,-108* -72,-94 -76,-80* -58,-76 -46,-60*',c.g,c.gd,c.gl,6,4)),L=[canh(0),canh(1),mon('0,-128* 15,-106 13,-90 28,-88* 20,-72 0,-70 -20,-72 -28,-88* -13,-90 -15,-106',c.g,c.gd,c.gl,7,4),mon('-62,-38 -36,-57 0,-64 36,-57 62,-38 59,-56 36,-74 0,-81 -36,-74 -59,-56',c.p,c.pd,'#b196f5',5,4)];
return bd(0,0,0,0,1,0,0,()=>nhom(L))+tr(0,-83,9.5+(TO?3.5:5),MUC)+tr(0,-83,9.5,'#ff5a4a')+ct(tr(-3,-86,3,'#fff')+[[-42,-57],[-23,-66],[23,-66],[42,-57]].map(p=>tr(p[0],p[1],3.6,c.g)).join(''));};
HINH.hero[9]=k=>{
const DAU='0 3x-7r-5 4.5x-7r-5 8x9y-1r5 10x9r5 13y3r-3 16y-4r2! 23y-3 26y5r1 30',c=TM[9];MUC=c.k;let s=dia('#d3eeff','#79c3f3')+mayNen(84,150,.8,0,'#f0fbff')+mayNen(330,252,.8,1,'#f0fbff')+mayNen(290,104,.55,0,'#f0fbff');
return s+bd(200,400,199,396,.95,0,0,()=>{let s='';
const ao=H('160,196* 124,216 92,250 40,262* 64,284 38,312* 80,308 112,330* 156,316 212,322 262,342* 286,320 288,276 270,230 244,196*');
s+=cc(200,200,dg('ao',200,200,vien(ao)+khoi(ao,c.r,c.rd,c.rl,14,7)+ct(f(C('150,214* 120,250 78,284* 120,272 152,238'),c.rd)+f(C('162,230* 146,280 112,330* 160,300 176,250'),c.rd))),'0 13s3 17s-9h.94 22s9h1.03 26s-5 31');
const G=ong('58,362,10 390,106,10');let gay=vien(G)+f(G.d,'#dd3236')+f(G.dai(.1,1),'#96182f')+ct(f(G.dai(-.72,-.38),'#ff9a85'))+[[0,.115],[.885,1]].map(t=>f(G.vien(NET*.55,t[0]+.002,t[1]-.002),MUC)+f(G.dai(-1.1,1.1,t[0],t[1]),c.g)+f(G.dai(.1,1.1,t[0],t[1]),c.gd)+ct(f(G.dai(-.8,-.45,t[0],t[1]),c.gl))).join('');
const TAY='0 11 14x-5y7r-10 17x6y-9r16! 20.5x-5y-7r-12 24x3y-5r9 27y4 31';
if(CD){const vet=w=>ong([0,1,2,3,4,5].map(i=>{const a=(136-i*21)*PI/180;return`${s1(224 + 200 * Math.cos(a))},${s1(234 + 200 * Math.sin(a))},${s1(w * (1 - i / 5))}`;}).join(' ')).d;
gay=cc(224,234,f(vet(34),c.g)+f(vet(14),'#fffbe0'),'0 14 16o.95 22o.95 24',1)+gay;}
s+=cc(312,168,cc(224,234,gay,'0 11 14x87y-68r-18k.46! 24x87y-68r740k.46 27.5r712 31r720'),TAY);
s+=cc(318,392,may(318,388,.7,1,'#fffdf4','#ffd9a0','#f09a3e'),'0 14y3 17y-4 23y-3 26y7h.94 30y-2 34')+cc(186,402,may(186,398,1.16,0,'#fffdf4','#ffd9a0','#f09a3e'),'0 14y3 17y-3 23y-3 26.5y7h.94 31y-2 35');
const hia=(x,y,k,r,lat)=>bd(0,0,x,y,k,r,lat,()=>[mon('-15,-34* 15,-34* 15,-8 17,10 8,18 -34,18* -46,14 -47,5 -39,-2 -25,-5 -15,-14',c.r,c.rd,c.rl,8,4,[0,ct(n(q('M-14,-13Q-2,-6 6,6M-15,-20Q0,-14 12,-2'),c.rd,3))]),mon('-43,14 -14,15 16,14 19,22 12,28 -30,28 -43,23','#fff','#c9d4ec',0,4),mon('-21,-46* 0,-41 21,-46* 18,-28* 0,-32 -18,-28*',c.g,c.gd,c.gl,4,3)]);
const goi=(x,y,r)=>bd(0,0,x,y,1,r,0,()=>mon('0,-24* 12,-15 23,-14* 20,4 10,16 0,26* -10,16 -20,4 -23,-14* -12,-15',c.g,c.gd,c.gl,5,4,[0,ct(n(q('M-15,-4L0,5L15,-4M0,5L0,18'),c.gd,3))]));
const gt=ong('200,190,54 200,232,46 200,276,38');
const than=[
chi('186,284,22 182,312,19 180,334,16',c.b,c.bd,c.bl,-1),...hia(182,356,.9,0),goi(181,321,2),
chi('216,288,23 260,276,22 296,272,19 303,290,17 293,316,14',c.b,c.bd,c.bl,1),...hia(283,340,.86,20),goi(302,283,36),
mon('160,258* 242,258* 262,292* 244,290 235,307* 218,295 203,311* 188,296 171,307* 160,294 138,297*','#ffb347','#e07f26','#ffe0a0',8,5,[0,ct(f(q('M176,268Q170,282 176,298Q182,282 184,268ZM202,270Q196,290 202,310Q208,290 210,270ZM230,268Q228,282 236,300Q240,282 240,268ZM156,276Q152,288 150,302Q160,290 164,276ZM250,278Q252,290 260,300Q260,288 256,276Z'),'#5b2417'))]),
mon('150,194 200,186 250,194 252,220 238,246 236,268 166,268 163,246 148,220',c.g,c.gd,c.gl,11,6,[0,ct(n(vay(gt,.08,.92,[-.84,-.5,-.17,.17,.5,.84],.11,1.5),c.gd,3))]),
mon('158,254 200,262 243,254 246,270 200,280 156,270',c.r,c.rd,c.rl,5,4),mon('186,256 200,252 214,256 217,272 200,281 183,272',c.g,c.gd,c.gl,5,3),
chi('246,206,17 282,232,17 308,238,16 322,222,15 322,194,12',c.b,c.bd,c.bl,1),
mon('226,190* 250,180 274,188 292,206* 280,212 276,228* 256,220 234,222*',c.g,c.gd,c.gl,6,4,[0,ct(n(q('M236,198Q258,196 278,208M236,210Q256,208 270,218'),c.gd,3))])];
s+=nhom(than);
s+=manh(.6,()=>tr(200,226,19+(TO?5:7),MUC)+tr(200,226,19,'#dff2ff')+f(C('200,207 214,213 219,226 214,239 200,245 208,236 210,226 208,216'),'#8fb7dd')+ct(f(V('187,228,0 190,217,3 201,212,0'),'#fff')));
const tc={f:c.a,fd:c.d,fl:c.l},bao=(s,v)=>mon(s,c.g,c.gd,c.gl,6,4,[0,ct(n(q(v),c.gd,3))]);
s+=cc(312,168,nhomTay(tayNam(tc,311,166,.98,52.4),'#6f3410')+nhom([bao('300,184* 322,190 344,184* 339,204 344,220* 322,214 300,220* 305,204','M306,202Q322,208 338,202')]),TAY);
s+=nhom([mon('154,190 176,202 200,207 226,202 248,188 250,202 228,216 200,221 174,216 152,204',c.r,c.rd,c.rl,6,4)]);
s+=cc(200,190,cc(182,62,dg('tri',182,62,longTri('184,70,7 158,28,7.5 112,8,7 58,18,5.5 22,56,3.5 8,104,0','#ffb52e','#e07a24','#8a2b1c')),'0 3r5 8r-6 12r2 15r-5 19r11 24r-9 28r5 33r-2 37')+cc(220,62,dg('tri',220,62,longTri('218,70,7 246,28,7.5 292,8,7 344,18,5.5 380,56,3.5 394,104,0','#ffb52e','#e07a24','#8a2b1c')),'0 3r6 8r-5 12r3 15r5 19r-11 24r9 28r-5 33r2 37'),DAU);
s+=cc(200,190,dg('dau',200,190,bd(0,0,200,136,.84,-3,0,()=>dauHau(c,{liec:'0 2x-6 5x-6 8x7 10x7 12',loe:'0 9.5k.1 11.5o1k1.25! 13o1k1 16k.2r45'})+quan(c))),DAU);
s+=cc(158,206,nhomTay(tayNghieng(tc,114,119,1.12,-17),'#6f3410')+nhom([chi('158,206,18 116,222,17 95,212,16 93,184,14 112,136,11',c.b,c.bd,c.bl,1),bao('92,126* 108,137 129,141* 118,162 116,190* 98,181 74,180* 84,154','M88,156Q102,160 118,164'),mon('174,190* 150,180 126,188 108,206* 120,212 124,228* 144,220 166,222*',c.g,c.gd,c.gl,6,4,[0,ct(n(q('M164,198Q142,196 122,208M164,210Q144,208 130,218'),c.gd,3))])]),'0 3x-6r-3 4.5x-6r-3 8x7y-2r4 10x7y-1r4 13y3r-2 16y-3r1! 23y-2 26y5 30');
s=cc(200,392,s,'0 11 14h.965w1.012 17h1.025y-4! 23h1.01y-4 26h.965w1.015 30');
return s;});
};
const _tm={f:'#ffe0c4',fd:'#f0b48e',fl:'#fff3e6',fd2:'#d98f68',mo:'#b8473a',ma:'#5a3a26',may:'#2a1a20',t:'#3d2f42',td:'#241a2c',tl:'#75618a',r:'#e63b34',rd:'#9c1d36',rl:'#ff8d6a',g:'#ffcb45',gd:'#cf8226',gl:'#fff3b8',k:'#2a1220',s:'#eef5ff',sd:'#94acd4',sl:'#ffffff'};
Object.assign(TM,{
0:{..._tm,a:'#d9e4f4',d:'#93a7cc',l:'#ffffff',b:'#3f5fa8',bd:'#27407c',bl:'#86a5e6',k:'#1f1f3a'},
1:{..._tm,a:'#f6faff',d:'#a9c0e2',l:'#ffffff',b:'#3fa0d8',bd:'#2470a8',bl:'#9fdcff',k:'#16284a',t:'#33405e',td:'#1f2a44',tl:'#6f86b4'},
2:{..._tm,a:'#6b3fa6',d:'#42236f',l:'#b98af0',b:'#3a2050',bd:'#241036',bl:'#7a5a9c',k:'#220d30',p:'#8b2f8e',pd:'#5a1a62',may:'#1c0f22'},
3:{..._tm,f:'#f0805a',fd:'#c2502f',fl:'#ffb38c',fd2:'#983418',ho:'#c2402a',a:'#2f9a58',d:'#1a6540',l:'#86dc92',b:'#246f49',bd:'#154a31',bl:'#5cb880',mo:'#7a1f22',t:'#33303c',td:'#1c1a26',tl:'#6d6880',k:'#13281e',ma:'#2a1a14'},
4:{..._tm,a:'#f0c25a',d:'#b97a26',l:'#fff1bd',b:'#2f62b8',bd:'#1d3f82',bl:'#86b0f4',k:'#2c1a14'},
5:{..._tm,a:'#3a86d8',d:'#2257a0',l:'#96cdff',b:'#2c5fae',bd:'#1b3f7c',bl:'#7fb2f0',k:'#12203f',t:'#3a3346',td:'#211c2c'},
6:{..._tm,f:'#f2bf96',fd:'#cd8a5e',fl:'#ffe0c0',a:'#4d5076',d:'#2c2e4c',l:'#9aa0cc',b:'#3a3040',bd:'#231c28',bl:'#75657e',k:'#14121f'},
7:{..._tm,a:'#f2468a',d:'#b32363',l:'#ffa3c4',b:'#2fae7c',bd:'#1b7a5a',bl:'#93e8b8',k:'#3a0f26',t:'#3a2a4a',td:'#221632',tl:'#7a5f9a',ma:'#c2372f'},
8:{..._tm,a:'#c9d6ee',d:'#7f93bf',l:'#ffffff',b:'#34407a',bd:'#202a56',bl:'#7f90cc',k:'#141a38',ma:'#3a5fc0'}
});
const TOC='0,-66 28,-61 47,-40 51,-8 46,22 34,30 -34,30 -46,22 -51,-8 -47,-40 -28,-61';
const dauNguoi=(c,o)=>nhom([...(o.sau||[]),mon(o.toc||TOC,c.t,c.td,c.tl,8,5),...(o.tai===0?[]:[mon(tron(-41,6,8,11),c.f,c.fd,0,3),mon(tron(41,6,8,11),c.f,c.fd,0,3)])])+manh(.6,()=>vien(H(HMAT)))+matNguoi(c,o)+(o.giua||'')+(o.truoc?nhom(o.truoc):'');
const HTG='-39,-22 -41,4 -39,22 -30,38 -14,50 0,52 14,50 30,38 39,22 41,4 39,-22 28,-44 0,-50 -28,-44';
function matTuong(c,o){o=o||{};const nx=o.nx||0,ny=o.ny||0;
let s=khoi(H(HTG),c.f,c.fd,c.fl,7,4,[0,ct(f(C('-44,-50 0,-60 44,-50 44,-14 30,-26 8,-19 0,-28 -10,-19 -32,-26 -44,-12'),c.fd,'opacity=".75"')+f(C('-41,12* -34,14 -22,30 -16,46* -32,40 -40,24')+C('41,12* 34,14 22,30 16,46* 32,40 40,24'),c.fd,'opacity=".45"'))]);
const mt=lat=>bd(0,0,0,0,1,0,lat,()=>{const l=lat?-1:1,x=-20+nx*l,D=C(o.he?'-6,8* -14,2 -26,0 -36,1* -30,9 -18,12':'-6,8* -13,-3 -25,-6 -36,-3* -31,7 -18,11');
return f(V(o.mayS||'-4,-6,3 -14,-14,6.4 -29,-21,5.2 -44,-21,0'),c.may||MUC)+(o.nham?n(q('M-33,3Q-20,13 -7,7'),MUC,4.6):cat(D,f(D,'#fffdf6')+tr(x,2+ny,8.2,c.ma)+tr(x,2+ny,4,MUC))+tr(x-2.6*l,-.6+ny,2.3,'#fff')+f(C(o.he?'-4,10* -12,-2 -26,-5 -40,-1* -33,3 -24,2 -12,5':'-4,10* -11,-7 -25,-11 -40,-6* -34,-2 -24,-5 -12,1'),MUC)+ct(n(q('M-9,11Q-19,15 -29,9'),c.fd2||c.fd,2.6)));});
return s+(o.nham?mt(0)+mt(1):dg('mat',0,4,mt(0)+mt(1)))+ct(n(q('M4,8Q-3,18 -6,22Q0,27 6,23'),c.fd2||c.fd,3.2))+(o.mieng||n(q('M-13,35Q2,38 14,33'),c.mom||'#7a3324',4.2)+ct(n(q('M-6,43Q0,45 6,43'),c.fd2||c.fd,2.6)));}
const TOCN='0,-66 28,-61 46,-42 49,-14 42,8 -42,8 -49,-14 -46,-42 -28,-61';
const dauTuong=(c,o)=>nhom([...(o.sau||[]),mon(o.toc||TOCN,c.t,c.td,c.tl,8,5),mon(tron(-43,7,9,12),c.f,c.fd,0,3),mon(tron(43,7,9,12),c.f,c.fd,0,3)])+manh(.6,()=>vien(H(HTG)))+matTuong(c,o)+(o.giua||'')+(o.truoc?nhom(o.truoc):'');
const ongSau=(c,x,y,k,lat)=>bd(105,262,x,y,k||1,0,lat,()=>nhom([mon('82,266 90,254 114,248 130,256 130,270 104,280 84,276',c.dd||c.d,c.dd||c.d,0,3)]));
const cang=c=>chi('106,286,13 105,250,13 104,214,12',c.f,c.fd,c.fl,1);
const ongTruoc=(c,x,y,k,lat)=>bd(105,262,x,y,k||1,0,lat,()=>nhom([mon('74,266* 81,263* 91,274 112,273 130,254* 137,256* 150,284 156,316 138,318 122,325 104,316 84,326 64,316 74,292',c.a,c.d,c.l,11,6,[0,ct(n(q('M126,272Q138,294 140,314M104,284Q108,300 104,313M86,284Q86,304 78,318'),c.dd||c.d,3.4))]),mon('74,266* 81,263* 91,274 112,273 130,254* 137,256* 139,266* 114,285 88,285 73,278*',c.n||c.g,c.nd||c.gd,c.nl||c.gl,3,2)]));
const maiGon=c=>lat2x(()=>mon('0,-64 -26,-62 -46,-44 -51,-18* -45,-10 -38,12* -36,-14 -32,-31 -14,-41*',c.t,c.td,c.tl,5,4));
const bao=(T,t0,t1,a,d,l)=>({h:{S:T.S,get v(){return T.vien(NET,t0,t1);},d:T.dai(-1.14,1.14,t0,t1)},ve:()=>f(T.dai(-1.14,1.14,t0,t1),a)+f(T.dai(.2,1.14,t0,t1),d)+(l?ct(f(T.dai(-.85,-.5,t0,t1),l)):'')});
const hiaT=(c,x,y,k,r,lat)=>bd(0,0,x,y,k,r||0,lat,()=>[mon('-15,-34* 15,-34* 15,-8 17,10 8,18 -34,18* -46,14 -47,5 -39,-2 -25,-5 -15,-14',c.ha||c.b,c.hd||c.bd,c.hl||c.bl,8,4),mon('-43,14 -14,15 16,14 19,22 12,28 -30,28 -43,23','#fff','#c9d4ec',0,4),mon('-19,-42 0,-46 19,-42 19,-29 0,-33 -19,-29',c.g,c.gd,c.gl,4,3)]);
const vaiGiap=(c,x,y,k,r,lat)=>bd(0,0,x,y,k,r||0,lat,()=>mon('28,-18 6,-26 -16,-16 -28,8* -12,16 -2,28* 12,16 26,14',c.g,c.gd,c.gl,7,4,[0,ct(n(q('M20,-8Q-2,-14 -16,4M20,4Q4,0 -4,14'),c.gd,3))]));
const tayBo=(c,s,ben,t0)=>{const m=chi(s,c.b,c.bd,c.bl,ben);return[m,bao(m.T,t0||.72,1,c.g,c.gd,c.gl)];};
const thanGiap=(c,kieu,o)=>{o=o||{};const gt=ong('200,190,54 200,232,46 200,276,38'),hv=kieu==='vay'?ct(n(vay(gt,.08,.92,[-.84,-.5,-.17,.17,.5,.84],.11,1.5),c.d,3)):kieu==='nan'?ct(n(q('M146,216Q200,226 254,216M150,230Q200,240 250,230M156,244Q200,254 244,244M176,190L178,250M200,190L200,252M224,190L222,250'),c.d,3)):'';
const vat=o.vat==='la'?[mon('140,256* 260,256* 278,304* 256,300 246,330* 226,308 200,340* 174,308 154,330* 144,300 122,304*',c.a,c.d,c.l,9,6,[0,ct(n(q('M136,284Q200,304 264,284M172,262L160,308M228,262L240,308M200,264L200,322'),c.d,3)+n(q('M126,300Q142,297 154,322Q170,300 200,332Q230,300 246,322Q258,297 274,300'),c.g,4.4))])]
:[mon('180,260* 220,260* 226,332* 200,346* 174,332*',c.v||c.r,c.vd||c.rd,c.vl||c.rl,6,4),...doi2(()=>mon(o.tam||'197,252* 150,250* 136,286 126,322* 158,334 190,320* 197,288',c.a,c.d,c.l,10,6,[0,ct(n(q('M142,276Q168,286 197,280M134,298Q162,310 194,300M168,252L156,330'),c.d,3)+n(q('M129,319Q158,330 188,317'),c.g,5))]))];
return[...vat,mon('144,198 200,184 256,198 262,222 244,248 200,256 156,248 138,222',c.a,c.d,c.l,12,6,[0,hv]),
mon('154,246 200,254 246,246 250,264 200,274 150,264',c.b2||c.r,c.bd2||c.rd,c.bl2||c.rl,5,4),mon('186,248 200,244 214,248 217,264 200,274 183,264',c.g,c.gd,c.gl,5,3)];};
const kinhHo=(x,y,r,m)=>manh(.6,()=>tr(x,y,r+(TO?5:7),MUC)+tr(x,y,r,m||'#dff2ff')+ct(f(C(`${x},${y - r} ${x + r * .72},${y - r * .7} ${x + r},${y} ${x + r * .72},${y + r * .7} ${x},${y + r} ${x + r * .4},${y + r * .5} ${x + r * .5},${y} ${x + r * .4},${y - r * .5}`),'#8fb7dd')+f(V(`${x - r * .68},${y},0 ${x - r * .5},${y - r * .5},3 ${x},${y - r * .7},0`),'#fff')));
const _t={s:'#f2f8ff',sd:'#93abd2',sl:'#fff'};
const khiGioi=(loai,x,y,k,r,a,b,m)=>bd(0,0,x,y,k,r,0,()=>{const c={..._t,c:'#c23a34',cd:'#7e1a2e',g:'#ffcb45',gd:'#cf8226',gl:'#fff3b8',...(m||{})},T=ong(`0,${b},5.4 0,${-a + 6},5.4`),M=(s,p,h)=>mon(s.replace(/(-?[\d.]+),(-?[\d.]+)/g,(z,u0,v0)=>u0+','+(+v0-a)),p==='g'?c.g:p==='r'?'#e63b34':c.s,p==='g'?c.gd:p==='r'?'#9c1d36':c.sd,p==='g'?c.gl:p==='r'?'#ff8d6a':c.sl,h||4,3);
const L={thuong:[M('-11,8 0,4 11,8 17,28 11,40 0,48* -11,40 -17,28','r'),M('0,-52* 11,-22 7,0 0,6 -7,0 -11,-22'),M('-10,2 0,-3 10,2 9,11 0,14 -9,11','g')],
kich:[M('5,-26* 50,-22* 50,-13* 5,-16*'),M('5,2* 50,4* 48,13* 5,12*'),M('0,-92* 12,-50 8,2 -8,2 -12,-50'),M('28,-56* 50,-38 62,-6 54,26 30,46* 44,20 47,-6 43,-30'),M('-13,14 0,8 13,14 11,27 0,31 -11,27','g'),M('-11,30 0,26 11,30 16,52 0,66* -16,52','r')],
dao:[M('6,-16 14,-60 4,-108* 38,-86 56,-46 50,-8 36,12* 34,-2 22,4 6,8'),M('-10,-14 -30,-22* -22,-4 -34,8* -10,8'),M('-13,-14 2,-24 18,-16 16,12 0,20 -13,12','g'),M('-6,20 6,20 16,48* 4,42 0,58* -5,42 -15,48*','r')],
tam:[M('0,-78* 13,-46 9,-4 -9,-4 -13,-46'),M('8,-8 14,-22 30,-36 32,-62* 46,-34 36,-8 14,10'),M('-8,-8 -14,-22 -30,-36 -32,-62* -46,-34 -36,-8 -14,10'),M('-15,-4 0,-10 15,-4 12,16 0,21 -12,16','g')],
hoa:[M('0,-66* 15,-40 9,-28 18,-14 10,6 -10,6 -18,-14 -9,-28 -15,-40'),M('-13,2 0,-4 13,2 11,16 0,20 -11,16','g'),M('-11,18 0,14 11,18 20,42 9,36 3,54* -3,38 -9,46* -11,34 -20,40','r')]}[loai];
const z=loai==='thuong'||loai==='hoa'?1:0;
return vien([T,...L.map(p=>p.h)])+f(T.d,c.c)+f(T.dai(.1,1),c.cd)+ct(f(T.dai(-.75,-.4),'#ff9a85'))+f(T.dai(-1.3,1.3,0,.05),c.g)+(TO?L.map(p=>manh(.45,()=>vien(p.h))+p.ve()).join(''):L.map(p=>p.ve()).join(''));});
const muTru=(c,o)=>{o=o||{};return[...(o.ngu||[]),mon('-51,-2* -56,-38 -40,-70 0,-86 40,-70 56,-38 51,-2* 44,-26 24,-36 0,-30 -24,-36 -44,-26',c.a,c.d,c.l,9,5),mon('-10,-88 0,-108* 10,-88 13,-72 -13,-72',c.g,c.gd,c.gl,4,3),mon('-52,-20 -30,-36 0,-26 30,-36 52,-20 50,-32 30,-52 0,-44 -30,-52 -50,-32',c.g,c.gd,c.gl,4,3),...[0,1].map(l=>bd(0,0,0,0,1,0,l,()=>mon('-56,-18 -40,-14 -36,14 -42,38* -54,26 -60,4',c.a,c.d,c.l,5,3)))];};
const doi2=fn=>[0,1].map(l=>bd(200,0,200,0,1,0,l,fn));
const lat2x=fn=>[bd(0,0,0,0,1,0,0,fn),bd(0,0,0,0,1,0,1,fn)];
const dau9=(x,y,k,r,kb,fn)=>cc(x,y+44,dg('dau',x,y+44,bd(0,0,x,y,k,r,0,fn)),kb);
const datBui=(L,m)=>ct(L.map((p,i)=>cc(p[0],p[1],tr(p[0],p[1],p[2],m),`0 ${6 + i}k1.3x10 ${13 + i}x3 ${20 + i}k1.3x10 ${26 + i}`)).join(''));
HINH.hero[0]=k=>{const c=TM[0];MUC=c.k;let s=dia('#ffe6c8','#f0b070')+datBui([[316,348,26],[350,336,18],[284,362,18]],'#eccfa2');
s+=bd(200,212,212,206,.9,0,0,()=>cc(290,370,(()=>{let s='';
const ao=H('170,196* 236,196 292,206 340,190 396,206* 366,228 384,262* 338,262 344,304* 284,284 236,288 200,250');s+=cc(230,210,dg('ao',230,210,vien(ao)+khoi(ao,c.r,c.rd,c.rl,14,7)+ct(n(q('M250,222Q310,226 356,222M246,248Q300,256 336,284'),c.rd,5))),'0 5s8 9s-6h1.05 13s8 17s-6h1.05 24');
s+=nhom([chi('226,274,24 264,304,21 296,326,17',c.b,c.bd,c.bl,1),...hiaT(c,308,338,.86,-32),chi('178,274,25 136,288,22 130,326,17',c.b,c.bd,c.bl,-1),...hiaT(c,130,342,.9,0),...bd(200,262,200,262,1,-9,0,()=>thanGiap(c,'vay'))])+kinhHo(182,226,17);
s+=cc(200,250,khiGioi('thuong',196,254,1,-100,160,150,{c:'#e9eef8',cd:'#93a7cc'})+nhom([...tayBo(c,'232,204,17 282,222,16 268,238,13',1),vaiGiap(c,238,200,.95,20,1)])+nhomTay(tayNam(c,256,243,.72,-100),'#c98058')
+nhom([...tayBo(c,'146,212,17 106,232,16 124,258,13',1),vaiGiap(c,140,208,1,-4,0)])+nhomTay(tayNam(c,132,264,.72,80,1),'#c98058'),'0 5x18r3 8x-26y4! 12x-22y4 15x12 18x-26y4! 24');
s+=dau9(170,146,1.06,-7,'0 5x8 8x-10r-4! 12x-8 15x5 18x-10r-4! 24',()=>dauTuong(c,{nx:-4,mieng:f(C('-14,32 0,35 15,31 10,43 -8,44'),'#7a1f2a')+ct(f(C('-11,33 0,36 12,32 10,37 -9,38'),'#fff')),
sau:[...['-40,-46,14 -78,-38,17 -92,0,11 -80,34,0','40,-46,14 78,-38,17 92,0,11 80,34,0','-30,-66,14 -66,-78,15 -92,-56,8 -100,-34,0','30,-66,14 66,-78,15 92,-56,8 100,-34,0'].map(z=>chi(z,'#fff','#c6d3ea',0,1))],
truoc:[mon(tron(-36,-72,15),c.a,c.d,c.l,5,3),mon(tron(36,-72,15),c.a,c.d,c.l,5,3),...muTru(c).filter((_,i)=>i!==1),mon('0,-84 12,-78 26,-78* 24,-64 32,-52* 20,-48 14,-34* 0,-38 -14,-34* -20,-48 -32,-52* -24,-64 -26,-78* -12,-78',c.g,c.gd,c.gl,5,3,[0,f(C('-19,-64* -10,-64 -4,-57* -12,-54')+C('19,-64* 10,-64 4,-57* 12,-54')+C('-6,-53* 0,-55 6,-53* 0,-46'),MUC)+ct(f(q('M-12,-42L-8,-42L-10,-32ZM12,-42L8,-42L10,-32Z'),'#fff'))])]}));
return s;})(),'0 5x14r1 8x-16r-3! 12x-12 15x8 18x-16r-3! 24'));
return s+ct(n(q('M34,150L92,142M26,186L74,180M330,130L372,124'),'#fff',5));};
HINH.hero[1]=k=>{const c=TM[1];MUC=c.k;let s=dia('#dcecff','#8fbdf0')+ct(cat(vongDia(166),f('M20,300Q120,268 210,292T400,280L400,400L20,400Z','#c0dafa')));
s+=bd(200,212,204,208,.94,0,0,()=>{let s='';
const ao=H('152,192* 118,224 98,280 74,344* 112,336 140,366* 176,344 226,344 262,366* 290,336 330,344* 304,280 282,224 248,192*');s+=cc(200,200,dg('ao',200,200,vien(ao)+khoi(ao,c.r,c.rd,c.rl,14,7)+ct(n(q('M124,248Q112,300 112,336M278,248Q290,300 290,336'),c.rd,5))),'0 10s4 20s-4 30');
s+=nhom([chi('182,278,23 174,312,20 172,336,17',c.b,c.bd,c.bl,-1),...hiaT(c,172,350,.9,0),chi('218,278,23 226,312,20 228,336,17',c.b,c.bd,c.bl,1),...hiaT(c,228,350,.9,0,1),...thanGiap(c,'nan')]);
s+=cc(96,380,khiGioi('thuong',92,226,1,-5,160,148,{c:'#7fb4e8',cd:'#3f74b4'}),'0 14r-2 26r2 38');
s+=cc(158,206,nhom(tayBo(c,'158,206,18 124,248,17 106,236,13',1))+nhom([vaiGiap(c,150,204,1.05,0)])+nhomTay(tayNam(c,92,222,.74,-5),'#c98058'),'0 14r-2 26r1 38');
s+=cc(236,240,nhom([...tayBo(c,'246,208,18 296,250,17 272,286,14 244,288,12',-1,.74),vaiGiap(c,254,204,1.05,0,1)]),'0 10r-4y2 20r4y2 30r-4y2 40');
s+=cc(236,240,dg('dan',236,240,bd(0,0,210,236,1.12,-14,0,()=>{const b=H('-46,-8 -34,-26 -8,-30 26,-20 50,-2 52,14 30,26 -10,28 -38,18'),m=H(tron(-24,-4,17,17));return vien(b)+khoi(b,'#ffcf52','#d98a26','#fff1b0',8,6,[0,ct(n(q('M0,-28Q14,0 4,26M22,-20Q34,0 26,24'),'#d98a26',4)+bongHoa(40,8,.26,0,'#e8455a','#a81f42','#fff'))])+manh(.6,()=>vien(m))+f(m.d,c.f)+ct(el(-33,2,4,3,'#ff9d8a')+el(-14,2,4,3,'#ff9d8a')+f(C('-40,-10 -30,-22 -18,-22 -8,-12 -18,-16 -28,-15'),c.t))+n(q('M-33,-5Q-30,-2 -27,-5M-21,-5Q-18,-2 -15,-5M-26,5Q-24,7 -21,5'),MUC,TO?2.6:4);})),'0 10r-4y2 20r4y2 30r-4y2 40');
s+=cc(236,240,nhomTay(bd(0,0,26,10,1,0,0,()=>[mon('228,268 206,264 194,272 196,288 210,294 230,290',c.f,c.fd,c.fl,5,4),ngon('204,284 188,280 178,272',5.4,c),ngon('202,276 188,270 180,260',5.6,c),ngon('206,268 194,260 188,250',5.4,c)]),'#c98058'),'0 10r-4y2 20r4y2 30r-4y2 40');
s+=dau9(200,144,1.08,6,'0 8r5y2 34r5y2 42',()=>dauTuong(c,{he:1,nx:-4,ny:2,mayS:'-6,-8,2.4 -17,-16,5.2 -31,-20,4 -44,-17,0',truoc:[...muTru(c,{ngu:['0,-92,4 18,-112,11 48,-104,9 66,-74,0','0,-94,4 6,-122,11 38,-126,9 66,-106,0'].map(z=>chi(z,'#4db4f0','#2a78bc','#c3ecff',1))}),...[0,1].map(l=>bd(0,0,0,0,1,0,l,()=>mon('-48,-34 -70,-48 -92,-52* -80,-34 -74,-20* -56,-18',c.g,c.gd,c.gl,5,3)))]}));
return s;});
return s+ct(lap(330,100,9,'#fff')+lap(60,300,7,'#fff'));};
HINH.hero[2]=k=>{const c=TM[2];MUC=c.k;let s=dia('#ffd3c2','#e8826a')+ct(cat(vongDia(166),f('M20,300L80,250L120,280L190,230L250,276L310,240L400,296L400,400L20,400Z','#f3b09c')));
s+=bd(200,212,196,220,.9,0,0,()=>{let s='';
const ao=H('152,192* 112,226 84,276 36,300* 76,316 78,356* 134,338 200,346 262,340 316,360* 316,326 358,318* 316,280 288,226 248,192*');s+=cc(200,200,dg('ao',200,200,vien(ao)+khoi(ao,c.r,c.rd,c.rl,14,7)+ct(n(q('M116,244Q100,300 88,346M284,244Q300,300 312,350'),c.rd,5))),'0 10s6 20s-4 30');
s+=nhom([chi('178,276,25 150,308,23 142,338,18',c.b,c.bd,c.bl,-1),...hiaT(c,142,352,.96,0),chi('222,276,25 252,308,23 262,338,18',c.b,c.bd,c.bl,1),...hiaT(c,262,352,.96,0,1),...thanGiap(c,'vay',{vat:'la'})]);
s+=cc(236,200,nhom([mon('130,222 176,212 196,232 182,262 150,284 112,262',c.b,c.bd,0,8),...tayBo(c,'154,206,18 92,246,18 122,292,14',-1),vaiGiap(c,144,204,1.2,0),...tayBo(c,'246,206,18 288,252,18 232,264,14',1),vaiGiap(c,256,206,1.2,0,1)])+khiGioi('kich',208,250,1,52,146,106,{c:'#5a3a8e',cd:'#331a5c'})+nhomTay([...tayNam(c,208,250,.78,52),...tayNam(c,148,297,.76,52,1)],'#c98058'),'0 8r-4 12r4! 26r4 32r-2 38');
s+=cc(200,196,cc(182,70,dg('tri',182,70,longTri('186,74,7 158,28,7.5 114,6,7 62,16,5.5 28,52,3.5 16,100,0','#ff7a4a','#c23a34','#6a1430')),'0 8r7 14r-7 20r5 28r-3 38')+cc(218,70,dg('tri',218,70,longTri('214,74,7 240,28,7.5 280,4,7 326,4,5.5 358,26,3.5 372,56,0','#ff7a4a','#c23a34','#6a1430')),'0 8r-7 14r7 20r-5 28r3 38'),'0 8x-6r-4 12x5r4! 26x5r4 32 38')
+dau9(200,146,1.08,0,'0 8x-6r-4 12x5r4! 26x5r4 32 38',()=>dauTuong(c,{nx:-4,mayS:'-3,-4,3.4 -14,-15,7 -30,-24,5.6 -46,-26,0',mieng:n(q('M-15,36Q0,34 15,30'),'#7a3324',4.4)+ct(n(q('M16,26L19,33M-6,43Q0,45 7,42'),c.fd,2.8)),giua:ct(f(C('0,-32* 5,-22 0,-12 -5,-22'),c.r)),truoc:maiGon(c)})+quan({...c,p:'#8b2f8e',pd:'#5a1a62'}));
return s;});
return s;};
HINH.hero[3]=k=>{const c=TM[3],G={a:'#a8643a',d:'#6c3a22',l:'#d8986a'},hd={...c,b:'#4a3a34',bd:'#2c211e',bl:'#85706a'};MUC=c.k;let s=dia('#e2f3d4','#96cf8c')+ct(cat(vongDia(166),n(q('M52,400L58,60M84,400L88,100M36,400L38,150'),'#a9d79c',9)+f(C('58,90 90,80 116,92 90,98')+C('58,130 28,118 10,130 32,140')+C('86,210 60,196 40,206 60,216'),'#a9d79c')));
s+=bd(200,212,198,214,.93,0,0,()=>{let s='';
s+=dg('kiem',336,380,khiGioi('dao',338,226,1,2,106,160,{c:'#b8433a',cd:'#76202c'}));
s+=nhom([mon('98,196* 84,176 98,162 126,158* 200,150 274,158* 302,162 316,176 302,196* 298,330* 102,330*',G.a,G.d,G.l,14,6,[0,ct(n(q('M124,186L122,320M276,186L278,320M120,182Q200,172 280,182'),G.d,4))]),...doi2(()=>mon('96,318* 136,318* 134,388* 104,388*',G.a,G.d,G.l,5,3)),mon('100,330* 300,330* 296,352* 104,352*',G.a,G.d,0,0,5)]);
s+=nhom([...hiaT(hd,158,366,.84,0),...hiaT(hd,244,366,.84,0,1),
mon('156,262 244,262 292,284 312,318 300,350 246,344 216,356* 200,316 184,356* 154,344 100,350 88,318 108,284',c.a,c.d,c.l,14,7,[0,ct(n(q('M126,292Q160,306 176,338M274,292Q240,306 224,338M112,322Q136,320 150,338M288,322Q264,320 250,338'),c.d,4))+f(C('100,350 84,322* 92,340 156,356 184,356* 156,344')+C('300,350 316,322* 308,340 244,356 216,356* 244,344'),c.g)]),
mon('146,198 200,186 254,198 262,232 250,276 200,284 150,276 138,232',c.a,c.d,c.l,14,7),mon('154,262 200,270 246,262 248,280 200,290 152,280',c.g,c.gd,c.gl,5,3)]);
s+=cc(326,318,nhom([mon('236,198* 276,198 314,216 340,250 352,292 344,322 322,334 300,326* 308,304 322,286* 314,262 292,246 246,240*',c.a,c.d,c.l,13,6,[0,ct(n(q('M326,254Q338,276 336,300M314,304Q326,314 340,308M286,212Q308,222 320,240'),c.d,4))])])
+nhomTay([...['249,290 245,270 244,250','261,288 258,268 257,250','273,288 271,268 270,250','285,290 285,270 283,250'].map(z=>ngon(z,6,c)),mon('241,286 252,278 270,276 290,280 304,290 306,304 294,316 276,314 256,308 243,298',c.f,c.fd,0,5,4)],'#8e3a1e')
+bd(0,0,270,226,.94,3,0,()=>{const tg=l=>bd(0,0,0,0,1,0,l,()=>mon('0,-14* 22,-25 50,-19* 47,25* 22,19 0,26*','#fff8e2','#e2d2a8',0,5,0,[0,ct(n(q('M13,-14L12,20M23,-18L21,15M33,-17L31,15M42,-15L40,18'),'#8a7a62',2.6))]));
return nhom([mon('-56,-24* -22,-30 0,-20 22,-30 56,-24* 52,33* 22,27 0,35 -22,27 -52,33*','#2f6fb8','#1c4684','#8ac0f4',5,4),tg(0),tg(1)]);})
+(()=>{const m=MUC;MUC='#8e3a1e';const r=manh(.36,()=>nhom([chi('292,308,11 299,290,11 296,272,8.6 284,256,7.4 275,250,4',c.f,c.fd,0,1)],1));MUC=m;return r;})()
+nhom([mon('284,322* 292,302 312,283* 322,284 326,292* 312,308 304,328* 294,330',c.g,c.gd,c.gl,4,3)]),'0 16r-3 24r2 36');
s+=dau9(196,142,1.1,5,'0 8r4 30r4 38',()=>dauTuong(c,{he:1,nx:5,ny:3,mayS:'-5,-7,2.6 -16,-18,6.4 -32,-25,5 -48,-24,0',mieng:f(C('-11,34 0,32 11,34 0,40'),c.mo),
truoc:[mon('-50,-10* -56,-40 -44,-70 -10,-84 34,-80 58,-62 62,-34* 50,-12* 40,-30 0,-38 -40,-30',c.a,c.d,c.l,10,6),mon('-52,-14 -42,-34 0,-42 42,-34 52,-14 52,-30 40,-52 0,-60 -40,-52 -52,-30',c.g,c.gd,c.gl,4,3),mon('0,-64* 9,-52 0,-38* -9,-52','#e63b34','#9c1d36','#ff9a85',3,2),chi('-52,-34,6 -72,-12,8 -70,14,6 -84,38,0',c.a,c.d,0,1)]})
+dg('toc',0,34,cc(0,34,nhom(['-30,24,4 -36,56,10 -28,98,8 -34,134,0','30,24,4 38,56,10 32,98,8 38,130,0','-11,40,5 -15,66,13 -8,92,7 -10,112,0','11,40,5 16,84,13 14,124,8 8,160,0'].map(z=>chi(z,c.t,c.td,c.tl,1)).concat(lat2x(()=>chi('0,28,3 -14,29,6 -28,38,4 -38,62,0',c.t,c.td,0,1)))),'0 10s5 20s-3 26s4 38')));
s+=cc(150,214,nhom([mon('160,198 128,206 98,244 80,288 104,312 134,296 152,262 158,232',c.a,c.d,c.l,12,6),chi('128,288,12 158,276,13 180,262,12',c.f,c.fd,c.fl,1)])+nhom(['182,200,7 184,228,11 188,256,8 180,290,13 184,322,8 172,350,0','196,204,6 198,230,9 194,256,7 202,290,10 198,318,6 206,340,0'].map(z=>chi(z,c.t,c.td,c.tl,1)))+nhomTay(bd(0,0,192,254,.74,14,1,()=>tayNam(c,0,0,1,0)),'#8e3a1e')+nhom([mon('80,284 104,264 146,258* 156,284 154,318* 118,322 88,310',c.a,c.d,c.l,12,6,[0,ct(n(q('M104,288Q112,304 130,310'),c.d,4))]),mon('138,258* 150,257* 162,286 158,320* 146,320* 148,288',c.g,c.gd,0,3)]),'0 8y-18r-8 20y14r5 26y-18r-8 38');
return s;});
return s;};
HINH.hero[4]=k=>{const c=TM[4];MUC=c.k;let s=dia('#cfe8ff','#7fb4ea')+ct(tr(120,120,34,'#fff3c4')+cat(vongDia(166),f('M20,310L74,226L112,270L160,196L214,280L262,220L312,286L352,238L400,300L400,400L20,400Z','#9cc8f0')+f('M160,196L138,230L156,224L170,232L182,228ZM74,226L58,250L74,246L88,252Z','#fff')+f('M20,330Q120,300 220,326T400,316L400,400L20,400Z','#86c08a')));
s+=bd(200,212,200,214,.92,0,0,()=>{let s='';
const co=(r,i,lat)=>cc(200,250,bd(0,0,200,250,.95,r,lat,()=>{const T=ong('0,0,3.8 0,-190,3.8'),h=H('3,-180* 34,-188 62,-172 98,-182* 78,-158 94,-132* 60,-128 34,-142 3,-132*'),m=H('0,-222* 9,-202 0,-184* -9,-202');return vien([T,h,m])+khoi(h,'#d02a40','#86152e','#ff7a6a',7,5,[0,ct(n(q('M10,-171Q34,-178 58,-164Q66,-162 78,-168M10,-141Q34,-151 58,-138Q66,-136 76,-138'),'#ffcb45',3.4))])+f(T.d,'#a8643a')+khoi(m,c.g,c.gd,c.gl,3,2);}),`0 ${7 + i}r${lat ? -5 : 5} ${15 + i}r${lat ? 4 : -4} ${24 + i}r${lat ? -3 : 3} ${33 + i}`);
s+=co(-46,0,1)+co(46,1,0)+co(-23,2,1)+co(23,3,0);
const ao=H('152,192* 112,230 88,292 70,340* 114,336 146,356* 200,344 254,356* 286,336 330,340* 312,292 288,230 248,192*');s+=cc(200,200,dg('ao',200,200,vien(ao)+khoi(ao,'#3d7fd0','#22508f','#8fc0fa',14,7)),'0 10s4 20s-4 30');
s+=nhom([chi('182,278,23 170,312,20 168,336,17',c.b,c.bd,c.bl,-1),...hiaT(c,168,350,.92,0),chi('218,278,23 230,312,20 232,336,17',c.b,c.bd,c.bl,1),...hiaT(c,232,350,.92,0,1),...thanGiap(c,'vay')]);
s+=cc(290,380,khiGioi('thuong',304,232,1,10,150,138,{c:'#a8643a',cd:'#6c3a22'})+nhom([...tayBo(c,'246,206,18 284,248,17 300,246,14',1,.6),vaiGiap(c,254,204,1.08,0,1)])+nhomTay(bd(0,0,304,232,.76,10,0,()=>tayNam(c,0,0,1,0,1)),'#c98058'),'0 14r2 30r-2 40');
s+=cc(154,206,nhom([...tayBo(c,'154,206,18 100,240,17 148,250,14',-1),vaiGiap(c,146,204,1.08,0)])+nhomTay(tayNam(c,178,238,.78,96,1),'#c98058'),'0 6r9 9r-3! 12 22r9 25r-3! 28');
s+=dau9(200,146,1.08,-5,'0 8r-6y-3 30r-6y-3 38',()=>dauTuong(c,{nx:-4,ny:-2,mayS:'-5,-10,2.8 -16,-18,6 -31,-21,4.6 -44,-17,0',truoc:[...muTru(c,{ngu:['0,-94,4 -14,-122,12 -46,-126,10 -72,-98,0','0,-94,4 6,-128,12 -18,-146,9 -44,-142,0'].map(z=>chi(z,c.r,c.rd,c.rl,1))})]}));
return s;});
return s;};
HINH.hero[5]=k=>{const c=TM[5],G={a:'#e2a860',d:'#a8683a',l:'#ffe3b0'};MUC=c.k;let s=dia('#dfe6ff','#93a5ec')+ct(cat(vongDia(166),n(q([0,1,2,3,4,5,6].map(i=>`M30,${90 + i * 40}L370,${90 + i * 40}M${80 + i * 40},40L${80 + i * 40},390`).join('')),'#c6d0fa',4)));
s+=bd(200,212,200,208,.95,0,0,()=>{let s='';
s+=bd(0,0,196,206,1,42,0,()=>{const L=[mon('-10,-40* 10,-40* 10,-92* -10,-92*',c.r,c.rd,c.rl,5,3),chi('3,-158,3 22,-150,6 34,-128,7 30,-104,0','#e63b34','#9c1d36','#ff9a85',1),mon('-6,-98* 6,-98* 7,-146* -7,-146*','#7a2130','#4a1020','#c05a5a',4,3,[0,ct(n(q('M-7,-108L7,-114M-7,-120L7,-126M-7,-132L7,-138'),'#ffcb45',3))]),mon('-22,-104 0,-108 22,-104 19,-92 0,-88 -19,-92',c.g,c.gd,c.gl,4,3),mon(tron(0,-152,11),c.g,c.gd,c.gl,4,3)];return nhom(L);});
const ao=H('152,196* 100,226 60,290 50,352* 200,366 350,352* 340,290 300,226 248,196*');s+=dg('ao',200,200,vien(ao)+khoi(ao,c.r,c.rd,c.rl,14,7));
s+=nhom([mon('144,200 200,186 256,200 270,250 276,330 200,346 124,330 130,250',c.a,c.d,c.l,16,7,[0,ct(n(q('M160,280Q150,310 152,336M240,280Q250,310 248,336'),c.d,4))]),mon('180,186 220,186 226,206 200,236 174,206','#fff','#c9d8f0',0,5),mon('232,192* 250,200 214,264 196,296* 184,280',c.g,c.gd,c.gl,4,3),mon('168,192* 150,200 186,264 206,298* 216,280',c.g,c.gd,c.gl,4,3),mon('140,272 200,282 260,272 263,292 200,304 137,292',c.b,c.bd,c.bl,5,3)]);
s+=dau9(200,144,1.1,4,'0 6r7y4 22r7y4 26r-4y-2! 34r-4y-2 40',()=>dauTuong(c,{he:1,nx:-4,ny:2,mayS:'-5,-8,2.6 -16,-17,5.8 -31,-22,4.4 -45,-20,0',mieng:n(q('M-13,34Q0,38 14,31'),'#7a3324',4.2)+ct(n(q('M-5,43Q1,45 7,42'),c.fd,2.6)),truoc:[mon('0,-108 20,-100 26,-82 18,-64 -18,-64 -26,-82 -20,-100',c.t,c.td,c.tl,6,4),...maiGon(c),mon('-28,-80* -16,-94 0,-104* 16,-94 28,-80* 20,-62 0,-66 -20,-62',c.g,c.gd,c.gl,5,4,[0,tr(0,-80,5.4,'#e63b34')]),chi('-50,-82,2.6 0,-82,3.8 50,-82,2.6',c.g,c.gd,0,1)].map((p,i,a)=>a[[0,1,2,4,3][i]])}));
const ban=H('62,308* 338,308* 374,366* 26,366*'),vo=H('62,308* 338,308* 374,366* 372,386* 28,386* 26,366*'),ch=[H('46,380* 96,380* 86,404* 56,404*'),H('354,380* 304,380* 314,404* 344,404*')];
s+=vien([vo,...ch])+ch.map(h=>khoi(h,'#8a5030','#5c3020',0,5)).join('')+f(vo.d,'#a8623a')+ct(f(q('M27,377L373,377L372,386L28,386Z'),'#7a3f28'))+khoi(ban,'#f0c078',0,'#ffe3b0',0,4,[0,f(C('74,308 200,318 326,308* 328,322 200,332 72,322'),'#c98f48','opacity=".5"')+ct(n(q('M52,324L348,324M42,341L358,341M104,308L82,366M152,308L141,366M200,308L200,366M248,308L259,366M296,308L318,366'),'#a8683a',3))])+n(q('M27,366L373,366'),MUC,3);
const quanCo=(x,y,m)=>vien(H(tron(x,y,15,11)))+f(C(tron(x,y+3,15,9)),'#c9a878')+f(C(tron(x,y-3,15,9)),'#fff6e0')+el(x,y-3,9,5,'none',0,`stroke="${m}" stroke-width="3"`);
s+=quanCo(144,344,'#d8323a')+quanCo(200,326,'#d8323a')+quanCo(272,354,'#2b4f8c')+quanCo(326,340,'#2b4f8c')+quanCo(82,350,'#d8323a');
s+=nhom([mon('246,204 276,214 306,256 314,300* 288,318 256,322* 252,290 242,250',c.a,c.d,c.l,12,6,[0,ct(n(q('M268,240Q286,264 294,304'),c.d,4))]),mon('314,300* 288,318 256,322* 252,308 280,302 306,284',c.g,c.gd,0,3)])+nhomTay([mon('282,304 260,306 240,314 238,328 258,334 284,328',c.f,c.fd,c.fl,6,4),ngon('252,329 234,334 220,334',6,c),ngon('250,321 230,324 214,324',6.2,c),ngon('252,312 236,312 222,313',5.8,c)],'#c98058');
s+=cc(108,316,nhom([mon('156,200 126,208 100,244 86,284 108,304 142,284 160,244',c.a,c.d,c.l,12,6)])+ongSau(c,105,262)+nhomTay([cang(c),ngon('111,204 121,182 126,155',6.3,c),ngon('97,206 88,182 90,152',6.3,c),mon('86,226 84,208 92,196 114,194 123,205 121,224 105,234',c.f,c.fd,c.fl,6,4),ngon('119,211 112,205 104,206',5.8,c),ngon('118,221 111,215 103,217',5.4,c),ngon('88,221 91,213 98,211',5.8,c)],'#c98058')
+bd(0,0,107,147,1,0,0,()=>{const Q=H(tron(0,0,16));return vien(Q)+khoi(Q,'#fff6e0','#d0b080','#fff',5,3,[0,tr(0,0,11,'none','stroke="#d8323a" stroke-width="3.6"')+tr(0,0,3.6,'#d8323a')]);})
+(()=>{const m=MUC;MUC='#c98058';const r=manh(.36,()=>cat(q('M60,120L130,120L130,176L60,176Z'),nhom([ngon('97,206 88,182 90,152',6.3,c)],1)));MUC=m;return r;})()+ongTruoc(c,105,262),'0 6r-3 20r-3 24.5r9x4y4! 27r9x4y2 33r-2 40');
return s;});
return s;};
HINH.hero[6]=k=>{const c=TM[6];MUC=c.k;let s=dia('#f3dcb8','#d8a868')+ct(cat(vongDia(166),(()=>{let a='';for(let i=0;i<14;i++){const q0=i*PI/7,r=.11;a+=`M200,250L${xy(200 + 240 * Math.cos(q0 - r), 250 + 240 * Math.sin(q0 - r))}L${xy(200 + 240 * Math.cos(q0 + r), 250 + 240 * Math.sin(q0 + r))}Z`;}return f(a,'#ecc898');})()));
s+=bd(200,400,200,398,.84,0,0,()=>{let s='';
const ao=H('150,232* 106,262 76,316 50,356* 104,350 130,376* 200,356 270,376* 296,350 350,356* 324,316 294,262 250,232*');s+=cc(200,236,dg('ao',200,236,vien(ao)+khoi(ao,c.r,c.rd,c.rl,14,7)),'0 8s4h.96 14s-6h1.05 28s4h.96 36');
s+=cc(200,392,bd(200,384,200,396,.92,0,0,()=>nhom([chi('178,290,28 126,312,26 122,342,19',c.b,c.bd,c.bl,-1),...hiaT(c,122,352,1.02,0),chi('222,290,28 274,312,26 278,342,19',c.b,c.bd,c.bl,1),...hiaT(c,278,352,1.02,0,1),...bd(0,0,0,34,1,0,0,()=>thanGiap(c,'nan',{tam:'197,252* 148,250* 120,272 98,302* 138,326 182,306* 196,284'}))])+(()=>{const h=H('200,222* 216,236 236,232 226,250 200,266* 174,250 164,232 184,236');return manh(.6,()=>vien(h))+khoi(h,c.g,c.gd,c.gl,5,3,[0,f(C('186,236* 196,240 198,246 188,244')+C('214,236* 204,240 202,246 212,244'),MUC)]);})()),'0 8h.97 14h1.02! 28h.97 36');
const D={a:'#c08a3e',d:'#7c5226',l:'#f0cc84'},kb='0 8y6 14y-10! 26y-10 31y5 36';
const dinh=cc(200,120,bd(0,0,0,-25,1,0,0,()=>nhom([...doi2(()=>mon('146,104 176,112 172,126 162,132 150,124',D.a,D.d,D.l,5,3)),...doi2(()=>{const h=H('112,30* 116,-6* 150,-10* 156,30* 144,30* 141,4* 127,6* 125,30*');return{h,ve:()=>khoi(h,D.a,D.d,D.l,3,2)};}),
mon('100,40* 300,40* 302,70 286,100 250,114 150,114 114,100 98,70',D.a,D.d,D.l,13,7,[0,ct(n(q('M106,84Q200,106 294,84'),D.d,4)+f(C('170,62* 186,57 194,66 184,74* 174,71')+C('230,62* 214,57 206,66 216,74* 226,71'),'#3f2a18')+n(q('M130,58L150,58L150,70L140,70M270,58L250,58L250,70L260,70M200,56L200,82M182,86L191,80L200,87L209,80L218,86'),D.d,4.4))]),
mon('94,22* 306,22* 312,34 306,48* 94,48* 88,34',D.a,D.d,D.l,5,5,[0,ct(n(q('M108,35L292,35'),D.d,3.4))])])),kb);
s+=cc(200,210,dg('dau',200,210,bd(0,0,200,193,1,0,0,()=>dauTuong(c,{toc:TOC,mayS:'-3,-3,3.4 -14,-14,7.4 -31,-24,6 -47,-24,0',mieng:f(C('-18,30* -8,26 8,26 18,30* 14,40 0,43 -14,40'),MUC)+f(C('-14,31* -7,29 7,29 14,31* 11,38 0,40 -11,38'),'#fff')+ct(n(q('M-14,34.5L14,34.5'),MUC,2.4)+n(q('M-24,22Q-22,30 -25,36M24,22Q22,30 25,36'),c.fd,3)),sau:lat2x(()=>chi('-34,-30,14 -62,4,16 -62,44,11 -78,70,0',c.t,c.td,c.tl,1)).concat(lat2x(()=>chi('-30,-50,12 -66,-34,13 -76,-4,8 -90,8,0',c.t,c.td,c.tl,1))),giua:f(C('-36,16* -30,34 -16,44 0,46 16,44 30,34 36,16* 32,40 18,54 0,60* -18,54 -32,40'),c.t)+f(C('-9,44* 0,41 9,44* 0,52'),c.t),
truoc:[...lat2x(()=>mon('0,-64 -28,-63 -48,-42 -52,-10* -42,-22 -34,-36 -22,-34* -12,-44 0,-46*',c.t,c.td,c.tl,5,4)),mon('-50,-30 -30,-44 0,-49 30,-44 50,-30 50,-20 30,-33 0,-38 -30,-33 -50,-20',c.r,c.rd,c.rl,3,2),mon('0,-54 11,-44 0,-32 -11,-44',c.g,c.gd,c.gl,3,2)]}))),'0 8y4 14y-3! 28y4 36');
s+=lat2(()=>cc(150,246,nhom([chi('158,252,21 102,226,23 112,146,17',c.f,c.fd,c.fl,1),vaiGiap(c,130,246,1.06,26)])+nhomTay([ngon('92,104 88,92 90,78',6,c),ngon('106,102 104,90 106,74',6,c),mon('86,110 90,92 108,84 132,86 144,96 139,116 129,134 128,172* 92,168* 95,134',c.f,c.fd,c.fl,6,4,[0,ct(n(q('M100,114Q114,106 128,112'),'#a8683c',3))])],'#a8683c')+nhom([mon('78,194* 102,201 128,195* 133,160* 112,166 88,158*',c.g,c.gd,c.gl,8,4,[0,ct(n(q('M83,187Q103,193 126,188M90,166Q111,173 130,167'),c.gd,3))])],.8),kb));
s+=dinh+lat2(()=>cc(150,246,(()=>{const m=MUC;MUC='#a8683c';const r=manh(.36,()=>nhom([ngon('128,112 140,100 141,82',6.6,c)],1));MUC=m;return r;})(),kb));
return s;});
return s+[[50,300],[352,300]].map((p,i)=>ct(cc(p[0],p[1],n(q(i?'M352,286L372,276M356,304L380,304':'M50,286L30,276M46,304L22,304'),'#b87c3e',5),'0o0 13o0 15o1! 20o0 28'))).join('');};
HINH.hero[7]=k=>{const c=TM[7];MUC=c.k;let s=dia('#d5f4ea','#86d6bd')+mayNen(84,118,.7,0,'#eefcf6')+mayNen(320,300,.8,1,'#eefcf6');
s+=bd(200,212,200,208,.92,0,0,()=>cc(200,200,(()=>{let s='';
const lang=(z,kb)=>{const m=chi(z,'#f03a3e','#a81c3a','#ff9a85',1);return cc(200,210,vien(m.h)+m.ve(),kb);};
s+=dg('lua',200,210,lang('228,210,8 290,206,15 344,224,17 372,268,13 354,308,9 376,346,0','0 8r5 16r-4 24r4 34')+lang('164,206,8 104,224,14 46,206,17 18,156,14 34,104,10 24,58,0','0 8r-5 16r4 24r-4 34'));
const banh=(x,y,kb)=>cc(x,y,bd(0,0,x,y,1,-8,0,()=>{const L=['-30,2,11 -52,2,12 -62,-14,7 -78,-20,0','-24,12,11 -44,24,12 -62,18,7 -74,24,0','30,2,11 52,2,12 62,-14,7 78,-20,0','24,12,11 44,24,12 62,18,7 74,24,0','-8,16,11 -14,30,9 -4,40,0','12,16,11 18,28,8 28,36,0'].map(z=>chi(z,'#ff5a2e','#e03a24','#ffc23a',1)),v=H(tron(0,0,40,23)),r=C(tron(0,0,29,14)),nan=q([0,1,2].map(i=>{const a=(i*60+14)*PI/180;return`M${s1(-30 * Math.cos(a))},${s1(-15 * Math.sin(a))}L${s1(30 * Math.cos(a))},${s1(15 * Math.sin(a))}`;}).join(''));
return nhom(L)+vien(v)+khoi(v,'#ffc23a','#d8701e','#fff3b8',5,4)+f(r,'#8a1f33')+ct(n(r,MUC,3))+n(nan,MUC,9)+n(nan,'#ffc23a',4.6)+tr(0,0,9,MUC)+tr(0,0,6,'#fff3b8');}),kb);
s+=banh(150,378,'0 8y5r5 16y-4r-5 24y5 34')+banh(262,350,'0 8y-5r-5 16y4r5 24y-5 34');
const hs={...c,b:'#f03a3e',bd:'#a81c3a',bl:'#ff9a85'};
s+=nhom([chi('184,276,22 166,304,18 158,336,14',c.f,c.fd,c.fl,-1),...hiaT(hs,158,344,.74,0),chi('218,276,22 256,286,18 262,310,14',c.f,c.fd,c.fl,1),...hiaT(hs,264,318,.74,-6,1),
...[[158,268,28,46,200],[242,268,28,46,160],[182,268,28,54,186],[218,268,28,54,174],[200,266,26,56,180]].map(p=>canhSen(p[0],p[1],p[2]*.8,p[3],p[4],'#3fc48c','#1f8a62','#b0f2cc')),
mon('156,200 200,190 244,200 248,226 238,258 200,268 162,258 152,226',c.a,c.d,c.l,13,6,[0,ct(bongHoa(200,228,.5,0,'#ffd257','#d08c24','#fff'))]),mon('156,250 200,260 244,250 246,266 200,278 154,266',c.g,c.gd,c.gl,5,3),
...[[-58,168],[58,232],[-22,184],[22,216]].map(p=>canhSen(p[1],196,15,32,180+p[0]*-.7,'#ffb3cf','#e8648f','#fff'))]);
s+=cc(236,240,nhom([chi('240,206,16 304,232,15 296,206,12',c.f,c.fd,c.fl,1),mon('228,194 250,194 268,206 266,226 246,226 232,214',c.a,c.d,c.l,6,4),bao(ong('303,226,15 296,206,12'),.2,1,c.g,c.gd,c.gl)])+khiGioi('hoa',288,190,1,28,134,150,{c:'#7a4fc0',cd:'#472a80'})+nhomTay(tayNam(c,288,190,.74,28),'#c98058'),'0 6r10 14r-14! 22r6 30');
s+=cc(160,206,manh(.8,()=>tr(78,122,26,'none',`stroke="${MUC}" stroke-width="${11 + 2 * NET}"`)+tr(78,122,26,'none',`stroke="${c.g}" stroke-width="11"`)+ct(n(q('M54,111Q61,98 80,95'),'#fff8d0',4)+n(q('M101,132Q93,149 76,148'),c.gd,4)))+nhom([chi('160,206,16 104,218,15 88,176,12',c.f,c.fd,c.fl,1),mon('172,194 150,194 132,206 134,226 154,226 168,214',c.a,c.d,c.l,6,4),bao(ong('98,206,15 88,176,12'),.25,1,c.g,c.gd,c.gl)])+nhomTay(tayNam(c,80,152,.72,-8),'#c98058'),'0 6r-8 14r14! 18r8 22r14! 30');
s+=dau9(200,144,1.1,-4,'0 6r-6 14r7! 24r-4 34',()=>dauNguoi(c,{nx:2,mayS:'-5,-8,2.4 -17,-17,5 -36,-17,0',mieng:f(C('-13,29* 0,34 14,28* 10,42 0,45 -10,42'),'#8a1f33')+ct(f(C('-6,40 0,37 7,39 4,43 -4,43'),'#ff8f8a')),giua:ct(f(C('0,-30* 6,-19 0,-9 -6,-19'),'#f03a3e')),
sau:lat2x(()=>mon(tron(-42,-66,22,21),c.t,c.td,c.tl,6,4)).concat(lat2x(()=>chi('-52,-48,4 -68,-44,8 -73,-26,6 -76,-12,0','#f03a3e','#a81c3a','#ff9a85',1))),
truoc:[...lat2x(()=>mon('0,-64 -26,-62 -46,-42 -52,-10 -48,14* -42,-10 -36,-25* -27,-39 -20,-26* -10,-39 0,-29*',c.t,c.td,c.tl,5,4)),...lat2x(()=>mon('-60,-54 -44,-46 -30,-54 -32,-42 -46,-34 -60,-42','#f03a3e','#a81c3a','#ff9a85',3,2))]}));
return s;})(),'0 6y8r-3 14y-12r5! 24y6r-2 34'));
return s;};
HINH.hero[8]=k=>{const c=TM[8];MUC=c.k;let s=dia('#cfd6f6','#8391d8')+ct(tr(200,170,112,'#e6eaff')+mayNen(80,300,.9,0,'#f4f6ff')+mayNen(330,260,.7,1,'#f4f6ff'));
s+=bd(200,212,198,210,.92,0,0,()=>{let s='';
const ao=H('126,196* 92,234 66,292 24,322* 72,330 82,364* 126,346 176,354 230,344 252,346 268,328 296,316* 280,290 262,232 226,196*');s+=cc(180,200,dg('ao',180,200,vien(ao)+khoi(ao,c.r,c.rd,c.rl,14,7)+ct(n(q('M100,244Q84,300 78,336M254,244Q266,290 276,326'),c.rd,5))),'0 10s6 20s-4 30');
s+=bd(200,0,176,0,1,0,0,()=>nhom([chi('182,278,23 172,312,20 170,336,17',c.b,c.bd,c.bl,-1),...hiaT(c,170,350,.92,0),chi('218,278,23 228,312,20 230,336,17',c.b,c.bd,c.bl,1),...hiaT(c,230,350,.92,0,1),...thanGiap(c,'vay')])+kinhHo(200,220,17));
s+=cc(66,380,khiGioi('tam',72,224,1,-4,138,150,{c:'#3f4c8c',cd:'#232c5c'})+nhom([...tayBo(c,'130,206,18 98,248,17 82,238,13',1),vaiGiap(c,124,204,1.08,0)])+nhomTay(tayNam(c,71,226,.74,-4),'#c98058'),'0 14r-2 28r2 40');
const D={a:'#59638f',d:'#363e66',l:'#a9b4e0'},dl={a:D.a,d:D.d,l:D.l,n:D.a,t:'#e58aa8',k:MUC};
s+=bd(300,378,338,380,.94,0,1,()=>cc(300,370,dg('duoi',340,356,(()=>{const d=ong('326,354,8 362,346,8 372,316,6 364,298,3');return vien(d)+f(d.d,D.a)+f(d.vach(.5,.5,0,1),D.d);})())
+nhom([mon('286,270 312,266 330,290 346,330 344,362 322,374 288,372 274,340 272,300',D.a,D.d,D.l,12,6,[0,f(C('274,284 290,290 298,320 290,350 274,340'),D.l)]),chi('296,300,14 290,340,10 286,366,9',D.a,D.d,D.l,1),mon('272,376 272,366 288,362 300,368 300,378',D.a,D.d,D.l,4,3),mon('306,344 326,326 346,342 346,366 326,376 308,368',D.a,D.d,D.l,7,5),mon('306,378 308,366 326,364 344,370 344,379',D.a,D.d,D.l,4,3)])
+dg('dau',296,276,cc(300,276,nhom([mon('282,230* 276,196 286,180* 302,206 306,230*',D.d,D.d,D.a,4,3),mon('322,232* 330,188 350,162* 356,206 342,248*',D.a,D.d,D.l,4,3),mon('236,256 252,244 276,236 292,222 318,218 338,234 340,262 322,284 296,284 274,276 246,276 234,268',D.a,D.d,D.l,8,5,[0,f(C('238,264 262,264 290,272 300,284 274,276 246,276'),D.l)]),mon('272,284 298,290 328,282 334,294 300,304 270,296',c.g,c.gd,c.gl,3,2)])+f(C('230,252 242,248 248,256 240,264 231,262'),MUC)+f(C('276,244* 288,236 300,242* 288,250'),MUC)+ct(f(C('279,244* 288,238 297,242* 288,247'),'#ffd83d')+tr(288,243,3,MUC))+n(q('M246,268Q266,272 282,266'),MUC,3.4),'0 11r-3 14r2 17r-3 20r2 24r-3 28')),'0 11 12h1.03! 14 16h1.03! 20'));
s+=cc(222,206,nhom([...tayBo(c,'220,208,18 252,240,18 302,214,13',1,.72),vaiGiap(c,226,202,.98,0,1)])+nhomTay(tayDuoi(c,306,211,.66,34,0,.78,.5),'#c98058'),'0 11r3 14r-2 17r3 20r-2 24r3 28 40');
const TN=()=>H('0,-37* 10,-22 0,-5* -10,-22');
s+=dau9(176,146,1.08,3,'0 8r-5 26r-5 34',()=>dauTuong(c,{nx:-4,mayS:'-8,-5,2.6 -17,-14,6.2 -32,-22,5 -46,-22,0',
giua:manh(.5,()=>vien(TN()))+f(TN().d,'#fffbe6')+tr(0,-20,5.4,'#ff7a1e')+tr(0,-20,2.4,MUC),
truoc:[...maiGon(c),...lat2x(()=>mon('-6,-60* -14,-92 -36,-112* -40,-90 -58,-82* -52,-62 -46,-46*',c.g,c.gd,c.gl,5,3)),mon('0,-134* 14,-108 13,-80 20,-58 0,-52 -20,-58 -13,-80 -14,-108','#4a5cb8','#2a3674','#a3b2f4',6,4),mon('-50,-38 -28,-54 0,-59 28,-54 50,-38 48,-50 28,-66 0,-72 -28,-66 -48,-50','#4a5cb8','#2a3674','#a3b2f4',4,3)]})
+tr(0,-62,6+(TO?3.5:5),MUC)+tr(0,-62,6,'#ff5a4a')+cc(0,-20,f(q('M0,-23L-190,10L-186,34L0,-17Z'),'#ffe45c','opacity=".75"')+f(q('M0,-21.500L-190,17L-188,27L0,-18.500Z'),'#fff')+toe(0,-20,22,'#ffe45c','0 26'),'0o0k.1 11o0k.1 13o1k1! 19o1k1r-9 21o0k1r-9 21.1o0k.1 30',1));
return s;});
return s;};
HINH.sage=[];
const SM={
9:{f:'#ffe9d8',fd:'#f2bfa4',fl:'#fff8f0',mo:'#c9564f',may:'#4d6779',t:'#f4fbff',td:'#a9c4dc',tl:'#ffffff',a:'#fbfffc',d:'#b4d9d6',dd:'#7fb5b6',l:'#ffffff',n:'#27b08f',nd:'#127a6b',nl:'#93f0cc',g:'#ffd257',gd:'#d0912a',gl:'#fff6c9',s:'#ffdbe8',sd:'#f58fb5',sl:'#ffffff',k:'#17323f',kb:'#e9fffb',kd:'#7fc6cc'}
};
const kiem=(x,y,h,r,c,k)=>bd(0,0,x,y,k||1,r,0,()=>{const lu=H(`-8,-2* 8,-2* 7.5,${-h + 15}* 0,${-h}* -7.5,${-h + 15}*`),ch=H('-17,-6* -9,2 9,2 17,-6* 14,-10 0,-6 -14,-10'),cn=H('-4,0 4,0 4,22 -4,22'),nm=H(tron(0,25,6));
const nua=q(`M0,-4L8,-4L7.5,${-h + 15}L0,${-h}Z`);
return{h:[cn,lu,ch,nm],nua,ve:f(cn.d,c.nd)+f(lu.d,c.kb)+f(nua,c.kd)+f(ch.d,c.g)+ct(f(q('M0,-7L14,-10L17,-6L9,2L0,2Z'),c.gd))+f(nm.d,c.g)};});
const vangKiem=(N,x,y,r0,h,a0,a1,c,k)=>{const L=[];for(let i=0;i<N;i++){const a=N===1?-90:a0+(a1-a0)*i/(N-1),q=a*PI/180;L.push(kiem(x+r0*Math.cos(q),y+r0*Math.sin(q),h,a+90,c,k));}const gop=i=>L.map(l=>l.h[i].d).join('');return manh(.85,()=>vien([].concat(...L.map(l=>l.h))))+(TO?L.map(l=>l.ve).join(''):f(gop(0),c.nd)+f(gop(1),c.kb)+f(L.map(l=>l.nua).join(''),c.kd)+f(gop(2)+gop(3),c.g));};
HINH.sage[9]=k=>{
const c=SM[9];MUC=c.k;let s=dia('#d8f3ec','#8ed9c3')+mayNen(70,286,.7,0,'#f3fffb')+mayNen(334,290,.7,1,'#f3fffb');
s+=ct(tr(200,200,98,'none','stroke="#fff" stroke-width="16" opacity=".55"')+tr(200,200,98,'none',`stroke="${c.g}" stroke-width="3.5"`)+tr(200,200,87,'none',`stroke="${c.g}" stroke-width="2"`));
s+=cc(200,200,dg('kiem',200,196,vangKiem(9,200,200,110,70,-198,18,c,1.02)),'0 8r-12k.96 15r40k1.05! 22r40k1.05 32r0');
s+=bd(200,392,200,388,.93,0,0,()=>{let s='';
const lua1=lat=>bd(200,0,200,0,1,0,lat,()=>nhom([chi('150,226,4 116,212,9 84,226,3 62,254,9 64,278,6 78,300,4 96,318,0','#7ce6c6','#2fb394','#d6fff0',1)],.6));
s+=cc(200,240,dg('lua',200,230,lua1(0)+lua1(1)),'0 10k1.05r1.5 20k1.03r-1.5 32');
s+=lat2(()=>bui(['168,130,16 140,190,24 122,244,18 86,276,11 48,272,0','174,150,16 154,214,22 140,268,16 112,304,9 78,314,0'],c.t,c.td,c.tl));
const sen=(L,m)=>{const P=L.map(p=>canhSen(p[0],p[1],p[2],p[3],p[4],m[0],m[1],m[2]));return nhom(P,.6);};
s+=sen([[92,356,24,80,-56],[308,356,24,80,56],[124,352,27,80,-34],[276,352,27,80,34]],['#f9a8c7','#dc6a96','#ffd9e6']);
s+=nhom([...ngoiThien(c),ongTay(c,0),ongTay(c,1)])+anThien(c);
s+=cc(200,260,dg('dan',200,262,ct(tr(200,260,30,'#fff3a8','opacity=".5"')+tr(200,260,20,'#ffe06a','opacity=".6"'))+ngoc(200,260,12,'0:#ffffff .35:#fff3b0 1:#ffab2e','da')),'0 9k.8 13k1.6! 22k1.35 27k1.5 34');
s+=sen([[114,376,28,66,-48],[286,376,28,66,48],[144,386,31,74,-27],[256,386,31,74,27],[200,394,34,58,0],[171,392,29,60,-13],[229,392,29,60,13]],[c.s,c.sd,c.sl]);
s+=dg('dau',200,200,bd(0,0,200,148,1.12,0,0,()=>dauTien(c,{bui:1,mat:'nham',giua:f(C('0,-27* 5,-19 5,-13 0,-8 -5,-13 -5,-19'),'#e23b3f')})+tr(0,-79,5,c.g)+tr(49,-84,4.4+(TO?3:4),MUC)+tr(49,-84,4.4,'#ff8f5e')));
return s;});
return s+ct(lap(50,214,0,'#fff')+lap(120,92,8,'#fff')+lap(282,96,8,'#fff')+lap(30,300,7,c.g)+lap(372,296,7,c.g));
};
const _sm={...SM[9],ma:'#6b4a34'};
Object.assign(SM,{
0:{..._sm,t:'#4a3a4e',td:'#2c2032',tl:'#8a7192',may:'#3a2a3c',a:'#c9e6b8',d:'#8abf86',dd:'#5d9a66',l:'#eefadc',n:'#7a5a3e',nd:'#543a28',nl:'#c79a6c',k:'#24331f'},
1:{..._sm,t:'#433848',td:'#281f30',tl:'#83708f',may:'#3a2a3c',a:'#f0dcb4',d:'#cfa66c',dd:'#a87a44',l:'#fff6dd',n:'#4f8f6a',nd:'#2f6248',nl:'#a3dcae',k:'#33261a'},
2:{..._sm,t:'#3a3448',td:'#221d2e',tl:'#7a6f94',may:'#2e2538',a:'#ffd7b0',d:'#ec9a62',dd:'#c06f3e',l:'#fff3df',n:'#c2402f',nd:'#862338',nl:'#ff9c7c',k:'#3a1a18'},
3:{..._sm,t:'#37405c',td:'#202840',tl:'#7788b4',may:'#2a3048',a:'#dceaff',d:'#9ab8ea',dd:'#6b8cc8',l:'#ffffff',n:'#4a78d8',nd:'#2c4ea0',nl:'#a4c8ff',k:'#182444'},
4:{..._sm,t:'#4a3f6c',td:'#2c2448',tl:'#9484c4',may:'#33284e',a:'#eadcff',d:'#b494ea',dd:'#8a66c8',l:'#ffffff',n:'#8a4fd8',nd:'#5a2ca0',nl:'#d0a8ff',k:'#241640'},
5:{..._sm,t:'#2c3440',td:'#181e28',tl:'#6a7a90',may:'#1e2630',a:'#f4f6f4',d:'#b4c0c6',dd:'#7c8c96',l:'#ffffff',n:'#3c4854',nd:'#222c36',nl:'#8a9aa8',k:'#151c24'},
6:{..._sm,t:'#6a4a2c',td:'#44301c',tl:'#c09058',may:'#4a321e',a:'#fff0c8',d:'#eab85e',dd:'#c48a34',l:'#ffffff',n:'#e0902a',nd:'#a85e18',nl:'#ffd48a',k:'#3a2410'},
7:{..._sm,t:'#dfe8f0',td:'#9fb2c6',tl:'#ffffff',may:'#7488a0',a:'#e4f6f4',d:'#98d0d0',dd:'#5fa4ac',l:'#ffffff',n:'#2f9ab0',nd:'#1c6880',nl:'#9ce4ea',k:'#14323e'},
8:{..._sm,t:'#e4ecf8',td:'#a0b0d4',tl:'#ffffff',may:'#5a6a94',a:'#e6ecff',d:'#9cacdc',dd:'#6a7cba',l:'#ffffff',n:'#5a4fc4',nd:'#382e8c',nl:'#a8a0f8',k:'#171c44',kb:'#fffbe0',kd:'#e8c860'}
});
const dauTien=(c,o)=>{o=o||{};const m=lat2x(()=>[mon('0,-62 -24,-60 -43,-40 -48,-14 -40,2* -39,-16 -30,-30 -14,-38 -4,-50*',c.t,c.td,c.tl,5,4),chi('-43,-20,6 -47,8,6.5 -40,38,5.5 -45,66,4 -38,92,0',c.t,c.td,c.tl,1)]).flat(),be=lat2x(()=>mon('0,-64 -26,-62 -46,-42 -51,-8 -46,12* -40,-8 -34,-24* -26,-32 -16,-22* -10,-34 0,-24*',c.t,c.td,c.tl,5,4));
const bt=o.bui===2?lat2x(()=>mon(tron(-40,-66,19,18),c.t,c.td,c.tl,6,4)):o.bui?[o.tram!==0&&chi('-50,-86,0 -26,-84,3.6 26,-82,3.8 46,-84,2.4',c.g,c.gd,0,1),mon('0,-108 17,-100 23,-84 16,-68 -16,-68 -23,-84 -17,-100',c.t,c.td,c.tl,6,4),mon('-24,-78* -13,-92 0,-98* 13,-92 24,-78* 20,-62 0,-66 -20,-62',c.n,c.nd,c.nl,5,4)]:[];
return(o.tuong?dauTuong:dauNguoi)({...c,r:c.fd},{toc:TOC,...o,mayS:o.mayS||o.tuong&&'-6,-9,2.2 -17,-17,5 -31,-22,3.8 -45,-20,0'||(o.bui===2?'-10,-12,1.4 -20,-19,3 -34,-16,0':'-7,-12,1.8 -20,-21,3.8 -38,-21,0'),sau:[...(o.sau||[]),...bt],truoc:[...(o.truoc||(o.bui===2?be:m)),...(o.bui===2?lat2x(()=>mon('-52,-54 -40,-48 -28,-54 -30,-44 -41,-40 -52,-44',c.n,c.nd,c.nl,3,2)):[])]});};
const ngoiThien=c=>[mon('88,332 96,302 138,282 200,290 262,282 304,302 312,332 290,352 240,354 200,344 160,354 110,352',c.a,c.d,c.l,13,6,[0,ct(n(q('M116,342Q150,318 196,328M284,342Q250,318 204,328M106,320Q130,304 160,304M294,320Q270,304 240,304'),c.dd,3.2))]),
mon('182,190 218,190 222,214 200,236 178,214',c.f,c.fd,0,5),mon('150,216 180,204 200,240 220,204 250,216 254,250 246,296 154,296 146,250',c.a,c.d,c.l,11,5),
mon('226,204* 214,200 176,268 176,296 188,292',c.n,c.nd,0,4),mon('174,204* 186,200 226,270 226,298 214,298',c.n,c.nd,c.nl,4,3),mon('150,264 200,274 250,264 252,284 200,294 148,284',c.g,c.gd,c.gl,5,3)];
const ongTay=(c,lat)=>bd(200,0,200,0,1,0,lat,()=>mon('154,212 126,226 100,262 80,310* 104,334 150,342* 160,322 170,290* 156,280 160,248',c.a,c.d,c.l,13,6,[0,f(C('170,290* 160,322 150,342* 133,340 145,316 154,284'),c.n)+ct(n(q('M138,232Q120,266 108,308M150,256Q138,280 124,316'),c.dd,3.2))]));
const anThien=c=>nhomTay([mon('250,296 236,289 222,296 206,308 208,326 230,328 246,318',c.f,c.fd,0,5,4),ngon('234,297 222,288 204,285',5.6,c),mon('150,296 164,289 178,296 190,308 186,326 168,328 154,318',c.f,c.fd,0,5,4),ngon('176,325 196,328 212,326',5.4,c),ngon('174,315 200,317 220,315',5.8,c),ngon('174,304 200,306 224,304',5.8,c),ngon('166,297 178,288 196,285',5.6,c)],'#c07c5c');
const mN='#c07c5c';
const tayQuyet=(c,lat,x)=>bd(200,0,200+(x||0),8,1,0,lat,()=>nhom([mon('156,200 126,208 100,244 86,284 108,304 142,284 160,244',c.a,c.d,c.l,12,6)])+ongSau(c,105,262)+nhomTay([cang(c),ngon('111,206 113,184 114,160',6.3,c),mon('88,226 86,206 96,192 114,192 122,206 120,226 104,232',c.f,c.fd,c.fl,6,4),ngon('119,209 111,203 104,206',5.6,c),ngon('118,220 109,215 101,218',5.4,c),ngon('97,206 97,184 100,162',6.3,c),ngon('88,216 97,211 107,210',6,c)],mN)+ongTruoc(c,105,262));
const tayGoi=(c,lat)=>bd(200,0,200,0,1,0,lat,()=>nhom([chi('112,270,12 126,290,10 131,304,9',c.f,c.fd,c.fl,1)])+nhomTay(tayDuoi(c,131,303,.68,-104,1,.95,.7),mN)+nhom([mon('154,212 126,226 100,250 84,280* 100,298 116,302* 136,286 148,268* 156,244',c.a,c.d,c.l,13,6,[0,ct(n(q('M138,232Q118,256 104,284M150,248Q138,266 122,286'),c.dd,3.2))]),mon('116,302* 136,286 148,268* 139,263 126,278 107,294*',c.n,c.nd,c.nl,3,2)]));
const tayDon=c=>nhom([chi('134,304,12 152,298,11 164,294,10',c.f,c.fd,c.fl,1)])+nhomTay([ngon('172,288 194,291 212,276',5.8,c),ngon('170,294 194,298 214,284',6,c),mon('156,284 172,282 192,290 200,300 188,310 168,309 154,304',c.f,c.fd,c.fl,6,4),ngon('170,303 194,305 213,293',6,c),ngon('160,292 160,280 167,271',5.8,c)],mN)+nhom([mon('154,212 126,226 98,260 80,304* 102,330 140,328* 153,308 150,286* 150,262 160,246',c.a,c.d,c.l,13,6,[0,ct(n(q('M138,232Q120,262 106,306M146,256Q134,280 126,312'),c.dd,3.2))]),mon('140,328* 153,308 150,286* 139,283 141,306 128,326*',c.n,c.nd,c.nl,3,2)]);
const chapTay=(c,l)=>nhomTay(bd(200,0,200,0,1,0,l,()=>[ngon('171,262 174,238 183,216',5.6,c),ngon('179,262 180,228 189,203',6,c),ngon('191,262 191,224 195,196',6.2,c),mon('163,306* 164,288 164,268 172,252 188,248 200,252* 200,306*',c.f,c.fd,c.fl,5,4),ngon('179,298 186,276 195,250',6.4,c)]),c.nt||mN)+nhom(bd(200,0,200,0,1,0,l,()=>[mon('154,212 128,226 104,262 86,300* 98,330 132,346* 156,328 168,308 172,286* 160,268 156,246',c.a,c.d,c.l,13,6,[0,ct(n(q('M138,230Q120,260 102,298M152,248Q140,280 116,322M166,266Q158,294 136,328'),c.dd,3.2))]),mon('132,346* 156,328 168,308 172,286* 197,300* 190,322 170,342 146,354*',c.n,c.nd,c.nl,3,2)]));
const thienAn=c=>bd(200,304,200,306,.84,0,0,()=>nhomTay([...[1,0].map(l=>bd(200,0,200,0,1,0,l,()=>[mon('140,300 144,282 156,274 170,280 180,296 182,318 164,324 146,316',c.f,c.fd,0,5,4),...(l?[]:['168,320 196,324 222,318','170,310 200,313 228,307','170,299 200,302 226,296'].map(z=>ngon(z,5.8,c)))])).flat(),...[0,1].map(l=>bd(200,0,200,0,1,0,l,()=>ngon('156,284 164,264 180,251 194,248',6.4,c)))],mN)+[1,0].map(l=>bd(200,0,200,0,1,0,l,()=>nhom([mon('124,282* 142,272* 158,296 164,326* 146,340* 122,318',c.n,c.nd,c.nl,4,3)]))).join('')+tr(200,268,34,'#ffd75a','opacity=".45"')+tr(200,268,25,'#f0a02c')+tr(200,268,22,'#ffcf45')+ct(tr(199,266,13,'#ffeb9a')+lap(199,266,19,'#fff')));
const lat2t=fn=>[0,1].map(l=>bd(200,0,200,0,1,0,l,fn));
const dan=(x,y,r,id)=>dg('dan',x,y,ct(tr(x,y,r*2.5,'#fff3a8','opacity=".5"')+tr(x,y,r*1.7,'#ffe06a','opacity=".6"'))+ngoc(x,y,r,'0:#ffffff .35:#fff3b0 1:#ffab2e',id||'da'));
const vongKiem=(N,c,a0,a1,o)=>{o=o||{};const x=200,y=o.y||200,r=o.r||98;return ct(tr(x,y,r,'none','stroke="#fff" stroke-width="14" opacity=".5"')+tr(x,y,r,'none',`stroke="${c.g}" stroke-width="3.5"`))+cc(x,y,dg('kiem',x,y-4,vangKiem(N,x,y,r+12,o.h||70,a0,a1,c,o.k||1.02)),o.kb||'0 10r14 22r-14 36');};
const toaThien=(c,o)=>cc(200,352,nhom(ngoiThien(c))+nhom([ongTay(c,0),ongTay(c,1)])+anThien(c)+(o&&o.dan===0?'':dan(200,262,12)),'0 12h1.012 24h.99 36');
const khoi1=(s,m,w,kb)=>cc(200,260,TO?n(q(s),m,w):'',kb);
HINH.sage[0]=k=>{const c=SM[0];MUC=c.k;let s=dia('#eaf7dc','#b2dc9c')+ct(cat(vongDia(166),f('M20,320Q110,278 200,306T400,290L400,400L20,400Z','#cdeab4')+n(q('M70,320L74,60M100,320L98,100M330,310L326,70M356,310L358,130'),'#b9dfa0',9)));
s+=bd(200,390,200,384,.98,0,0,()=>{let s='';
const bo=H('78,356 96,342 200,336 304,342 322,356 316,378 200,390 84,378');s+=vien(bo)+khoi(bo,'#e2bd72','#b0823e','#fbe6ae',8,5,[0,ct(n(q('M86,364Q200,384 314,364M120,344Q128,364 124,384M160,340Q166,362 164,388M200,338L200,390M240,340Q234,362 236,388M280,344Q272,364 276,384'),'#b0823e',3.2))]);
s=cc(200,260,TO?n(q('M284,250Q320,214 302,170Q288,136 308,112Q326,94 338,110Q340,124 326,125M118,262Q76,236 88,194Q100,160 72,142Q52,130 42,146Q42,160 56,158'),'#ffffff',5):'','0y10o.5 14y-6o1 28y10o.5')+s;
s+=toaThien(c,{dan:0})+khoi1('M200,258Q190,246 200,236Q208,228 202,218','#fff',4.4,'0o0 8o1 30o1 38o0')+cc(200,262,ngoc(200,266,7,'0:#ffffff .4:#f0ffd0 1:#8fd46a','da'),'0 10k1.5 20 28k1.5 38');
s+=dau9(200,148,1.2,0,'0 14y3r-3 20y12r-9 22y0r3! 26y0r0 40',()=>dauTien(c,{bui:2,mat:'nham',mieng:n(q('M-7,31Q0,36 7,31'),c.mo,3.6)}));
return s;});
return s+dg('bay',340,226,bd(0,0,344,232,1,-14,0,()=>{const L=lat2x(()=>[mon('-3,3 -16,3 -25,14 -15,23 -5,13','#ff8a3c','#d8562a',0,3),mon('-3,0 -10,-18 -28,-24 -35,-9 -20,4','#ffb52e','#e8842a','#ffe08a',4,4)]).flat(),th=ong('0,-14,3 0,-4,4.4 0,12,3');return cc(0,0,vien([...L.map(p=>p.h),th])+L.map(p=>p.ve()).join('')+f(th.d,MUC)+ct(n(q('M-1,-13Q-3,-22 -10,-24M1,-13Q3,-22 10,-24'),MUC,2.6)),'0x-8y-14 8x4y-22 16x0y0= 30x0y0 38x-8y-14');}));};
HINH.sage[1]=k=>{const c=SM[1];MUC=c.k;let s=dia('#fbeccd','#e4bd7c')+ct(cat(vongDia(166),f('M20,300L88,214L140,270L206,200L268,268L330,216L400,300L400,400L20,400Z','#f2d8a4')));
const g=(x,y,w,h,r,m,kb)=>cc(x,y,bd(0,0,x,y,1,r,0,()=>{const b=H(`${-w},${-h}* ${w},${-h}* ${w},${h}* ${-w},${h}*`);return vien(b)+khoi(b,['#a9b6a4','#c4b79c','#97a7a8'][m],['#74836e','#93866c','#677a7c'][m],'#eef2e2',7,4);}),kb);
s+=ct(tr(200,176,104,'none','stroke="#fff" stroke-width="14" opacity=".5"')+tr(200,176,104,'none',`stroke="${c.g}" stroke-width="3.5"`))+cc(292,128,dg('kiem',292,128,bd(0,0,296,130,1.14,40,0,()=>vangKiem(1,0,0,0,78,0,0,c,1))),'0 12y-12r8 24y8r-6 36');
s+=bd(200,390,200,376,.86,0,0,()=>{let s='';
s+=[[104,384,46,15,0,0],[200,386,46,15,0,1],[296,384,46,15,0,2],[148,358,46,14,0,2],[246,358,48,14,0,0]].map(p=>g(...p)).join('');
return s+bd(200,352,200,346,1,0,0,()=>toaThien(c))+dau9(200,142,1.12,0,'0 14h1.01 28h.99 40',()=>dauTien(c,{bui:1,mat:'nham'}));});
return s+g(52,262,22,12,-14,1,'0 14x14y-20r12 24x4y10r-6! 34')+g(350,238,24,12,12,0,'0 12x-10y-26r-14 26x-2y8r8! 36')+g(330,312,17,9,-8,2,'0 16y-22r20 28y6 38')+g(74,326,15,9,14,2,'0 10y-16r-16 22y8 32');};
HINH.sage[2]=k=>{const c=SM[2];MUC=c.k;let s=dia('#ffe3cc','#f5a878');
s+=vongKiem(2,c,-146,-34,{y:170,r:104,h:74,k:1.08});
s+=bd(200,400,200,384,.86,0,0,()=>{let s='';
s+=nhom(ngoiThien(c))+cc(188,264,dan(188,261,14),'0 9y4k.8 14y-8k1.2! 20y-3k1.08 30y-6k1.08 38')+cc(120,300,tayDon(c),'0 9y4 14y-4! 30y-4 38');
s+=dau9(200,142,1.12,3,'0 9y5 13y-3! 30y-3 38',()=>dauTien(c,{bui:1,tuong:1,he:1,nx:1,ny:3,mieng:n(q('M-11,33Q1,40 12,32'),'#8a3a2e',4.2)}));
const lo={a:'#d8703a',d:'#96402a',l:'#ffc08c'};
s+=bd(200,398,200,396,.66,0,0,()=>[[142,-16],[258,16]].map(p=>lua(p[0],402,74,'#ff5a2e','#ffc23a','#fff8d0',p[1]>0?1:0,p[1])).join('')+nhom([mon('152,350 168,360 164,398 150,398',lo.a,lo.d,lo.l,4,3),mon('248,350 232,360 236,398 250,398',lo.a,lo.d,lo.l,4,3),mon('134,300 122,290 118,306 130,320',c.g,c.gd,c.gl,3,2),mon('266,300 278,290 282,306 270,320',c.g,c.gd,c.gl,3,2),mon('144,296 200,290 256,296 268,328 246,362 200,374 154,362 132,328',lo.a,lo.d,lo.l,13,7,[0,tr(200,332,20,lo.d)+f(C('200,314 212,326 208,344 200,348 192,344 188,326'),'#ffd257')+f(C('200,324 206,334 200,344 194,334'),'#fff8d0')+ct(n(q('M140,322Q152,316 164,322M236,322Q248,316 260,322'),lo.d,4))]),mon('138,286 200,278 262,286 264,300 200,308 136,300',c.g,c.gd,c.gl,5,4)])+lua(200,404,46,'#ff5a2e','#ffc23a','#fff8d0'));
s+=cc(290,300,tayQuyet(c,1,-4),'0 8r3 13r-5! 28r-5 36');
return s;});
return s;};
HINH.sage[3]=k=>{const c=SM[3];MUC=c.k;let s=dia('#dce8ff','#94b6f4');
s+=vongKiem(2,c,-152,-28,{y:206,r:108,h:66});
s+=bd(200,400,200,398,.74,0,0,()=>cc(200,352,nhom(ngoiThien(c))+bd(0,0,112,324,1.12,90,0,()=>{const p=kiem(0,0,184,0,c,1);return manh(.8,()=>vien(p.h))+p.ve;})+tayGoi(c,0)+tayGoi(c,1),'0 12h1.012 24h.99 36')+dau9(200,142,1.12,0,'0 14h1.012 28h.99 40',()=>dauTien(c,{bui:0,mat:'nham',sau:lat2x(()=>chi('-34,-40,14 -58,6,17 -62,60,12 -84,96,0',c.t,c.td,c.tl,1))})));
const b={...c,f:'#fff3c0',fd:'#ffce6a',fl:'#fff',t:'#ffb83e',td:'#e08a1e',tl:'#fff0a8',a:'#ffe48a',d:'#f0ac3a',dd:'#d88e24',l:'#fff',n:'#ff9a3e',nd:'#d8701e',nl:'#ffd4a0',mo:'#c0602a',ma:'#c0702a',may:'#c07a24',ho:'#ff9a6a'};
s+=cc(200,140,dg('bay',200,82,ct(tr(200,74,62,'#fff3b8','opacity=".7"')+tr(200,74,62,'none','stroke="#fff" stroke-width="4"'))+bd(200,200,200,76,.38,0,0,()=>{const m=MUC,n0=NET;MUC='#a8641c';NET=n0*(TO?.62:.5);const r=nhom(ngoiThien(b))+nhom([ongTay(b,0),ongTay(b,1)])+anThien(b)+bd(0,0,200,140,1.36,0,0,()=>dauTien(b,{bui:2,mat:'thuong',mieng:f(C('-11,29* 0,33 11,29* 7,40 -7,40'),'#b04a2a')}));MUC=m;NET=n0;return r;})),'0y40k.5o0 6y40k.5o0 13y3k1.03o1 24y10o1 36y2o1 48y10o1 60y2o1 72y0o1 78y40k.5o0');
return s+ct(lap(60,300,8,'#fff')+lap(340,300,8,'#fff'));};
HINH.sage[4]=k=>{const c=SM[4];MUC=c.k;let s=dia('#5b3f9c','#cbb0ff');
s+=ct(tr(200,190,130,'#7355b8')+tr(200,170,92,'#8c6cd0'));
s+=dg('kiem',200,140,vangKiem(2,200,144,106,58,-162,-128,c,.96)+vangKiem(2,200,144,106,58,-52,-18,c,.96));
const g={...c,f:'#e8d4ff',fd:'#bfa0f4',fl:'#fff',t:'#c4a4f8',td:'#a07ce4',tl:'#f0e2ff',a:'#d4bcfc',d:'#a884ec',dd:'#9068d8',l:'#fff',n:'#b08cf0',nd:'#8a62d4',nl:'#fff',g:'#ffe9a8',gd:'#e0b860',mo:'#8a5cc8',may:'#7a50bc',ho:'#ffb0dc',k:'#4a2f8c'};
s+=cc(200,300,(()=>{const m=MUC,n0=NET;MUC='#5a3c9c';NET=n0*.7;const th=H('200,184 254,190 300,226 330,290 336,356 316,374 200,380 84,374 64,356 70,290 100,226 146,190');let r=`<g opacity="${TO ? '.94' : '1'}">`+vien(th)+khoi(th,g.a,g.d,g.l,16,9)
+[0,1].map(l=>cc(l?330:70,310,bd(200,0,200,0,1,0,l,()=>nhomTay(tayDuoi(g,62,240,.96,-98,0,.95,1),'#9a74dc')+nhom([mon('34,250* 88,240* 112,276 106,322 66,338 32,314',g.a,g.d,g.l,12,6,[0,ct(n(q('M88,262Q92,292 78,316M50,266Q44,290 52,310'),g.dd,3.2))]),mon('32,245* 88,234* 92,250* 35,261*',g.n,g.nd,g.nl,3,3)])),`0 12r${l ? 5 : -5} 26r${l ? -4 : 4} 40`)).join('')
+bd(0,0,200,132,1.12,0,0,()=>dauTien(g,{bui:1,mat:'nham'}))+'</g>';MUC=m;NET=n0;return r;})(),'0 12y8o.55k.98 26y-6o1k1.02 40');
s+=manh(.6,()=>bd(200,396,200,396,.54,0,0,()=>toaThien(c)+dau9(200,142,1.14,0,'0 14h1.012 28h.99 40',()=>dauTien(c,{bui:1,mat:'nham'}))));
return s+ct(lap(44,134,7,'#fff')+lap(356,134,7,'#fff'));};
HINH.sage[5]=k=>{const c=SM[5];MUC=c.k;let s=dia('#eef0ea','#b8c2c4')+ct(cat(vongDia(166),f('M200,300Q260,220 300,262T400,230L400,400L200,400Z','#d9dedb')+f('M20,330Q90,290 160,326T400,316L400,400L20,400Z','#cfd6d4')));
const xo={y:200,r:106,h:62,k:.98};s+=vongKiem(3,c,-166,-122,xo)+cc(200,200,dg('kiem',200,196,vangKiem(2,200,200,118,62,-54,-28,c,.98)),'0 10r14 22r-14 36');
const m1={...c,f:'#7f8d98',fd:'#54626e',fl:'#b8c4cc',t:'#39444f',td:'#1e2730',tl:'#6d7b88',a:'#96a4ae',d:'#5e6c78',dd:'#3f4b56',l:'#d5dee4',n:'#54626e',nd:'#36424e',nl:'#96a4ae',g:'#8a98a2',gd:'#5e6c78',gl:'#c8d2d8',mo:'#2c3640',ho:'#6b7884'},than=q0=>nhom(ngoiThien(q0))+dau9(200,142,1.12,0,'0',()=>dauTien(q0,{bui:1,tuong:1,he:1,nx:-4,ny:1}));
const rach='M-60,-60L214,-60L206,40L220,84L200,118L203,164L216,200L236,236L214,268L240,300L216,334L232,420L-60,420Z',ph='M420,-60L214,-60L206,40L220,84L200,118L203,164L216,200L236,236L214,268L240,300L216,334L232,420L420,420Z';
s+=bd(200,390,192,390,.88,0,0,()=>{let s='';
s+=cat(q(rach),than(c))+cat(q(ph),than(m1))+n(q('M214,30L206,40L220,84L200,118L203,164L216,200L236,236L214,268L240,300L216,334L228,356'),'#fff',TO?5:8);
s+=nhom([mon('246,212 278,222 308,242 330,262* 322,274 332,290* 318,298 322,314* 290,310 262,292 248,268 242,240',m1.a,m1.d,m1.l,12,6,[0,ct(n(q('M262,228Q284,244 300,268M256,250Q270,270 292,288'),m1.dd,3.2))+f(C('330,262* 322,274 332,290* 318,298 322,314* 300,312 308,292 312,268'),m1.nd)])]);
s+=[[346,258,13,5,-16,'#36424e'],[346,286,14,5.4,4,'#36424e'],[338,311,12,4.6,16,'#4a5864'],[374,246,9,3.8,-20,'#6d7b88'],[377,274,11,4,-4,'#6d7b88'],[369,303,9,3.6,14,'#7f8d98'],[398,262,5,2.6,-8,'#9aa7b0']].map((p,i)=>cc(p[0],p[1],bd(0,0,p[0],p[1],1,p[4],0,()=>f(ong(`${-p[2]},0,0 ${s1(-p[2] * .3)},-1,${p[3]} ${s1(p[2] * .4)},1,${s1(p[3] * .8)} ${p[2]},0,0`).d,p[5])),`0 ${10 + i}x10y-3o.7 ${24 + i}x-3 36`)).join('');
s+=ct([[362,262,3.4,'#54626e'],[360,290,2.8,'#6d7b88'],[392,240,2.6,'#8a98a2'],[396,288,2.8,'#8a98a2'],[388,312,2.2,'#a3afb8'],[410,250,1.8,'#a3afb8'],[412,276,2,'#a3afb8']].map((p,i)=>cc(p[0],p[1],tr(...p),`0 ${8 + i * 2}x14y-8k.6 ${20 + i * 2}`)).join(''));
return s+cc(104,300,tayQuyet(c,0,2),'0 9r-5 13r4! 28r4 36')+dan(192,274,12);});
return s;};
HINH.sage[6]=k=>{const c=SM[6];MUC=c.k;let s=dia('#fff0c8','#f2c468');
if(TO)s+=cat(vongDia(166),f([...Array(12)].map((_,i)=>{const a=(i*30-82)*PI/180,r=.1;return`M200,196L${xy(200 + 230 * Math.cos(a - r), 196 + 230 * Math.sin(a - r))}L${xy(200 + 230 * Math.cos(a + r), 196 + 230 * Math.sin(a + r))}Z`;}).join(''),'#ffe19a'));
s+=cc(200,200,tr(200,212,118,'#ffffff','opacity=".75"'),'0x-60 8x-60o.8 18x0o.9! 26x0o0',1)+cc(200,200,tr(200,212,118,'#ffc93a','opacity=".6"'),'0x60 8x60o.8 18x0o.9! 26x0o0',1);
s+=vongKiem(3,c,-186,-130,{y:200,r:106,h:62,k:.98})+cc(200,200,dg('kiem',200,196,vangKiem(3,200,200,118,62,-50,6,c,.98)),'0 10r14 22r-14 36');
const v={...c,f:'#ffd75e',fd:'#e8a02c',fl:'#fff6c0',t:'#c8701e',td:'#8e4614',tl:'#ffc05a',a:'#ffbf3a',d:'#d9831e',dd:'#a85e14',l:'#fff3b0',n:'#d8452e',nd:'#96263a',nl:'#ff9a72',mo:'#a8401e',ma:'#e8431e',may:'#8e4614',ho:'#ff8a4a',nt:'#96451a'};
const than=(q0,l,o)=>cc(200,352,nhom(ngoiThien(q0))+chapTay(q0,l),'0 12h1.012 24h.99 36')+dau9(200,142,1.12,0,'0',()=>dauTien(q0,o));
s+=bd(200,390,200,388,.9,0,0,()=>cat(q('M-60,-60L200,-60L200,420L-60,420Z'),than(c,0,{bui:1,mat:'nham'}))+cat(q('M200,-60L460,-60L460,420L200,420Z'),than(v,1,{bui:1,mat:'nham'}))+cc(200,130,lap(200,122,13,'#fff'),'0 20k1 21.5k2.2! 26k1 40'));
return s;};
HINH.sage[7]=k=>{const c=SM[7];MUC=c.k;let s=dia('#d4f0f4','#86ccd6')+ct(tr(286,120,40,'#fff8dc')+cat(vongDia(166),f('M20,330L78,236L112,284L170,196L226,300L290,232L338,296L400,250L400,400L20,400Z','#a8dce2')+f('M170,196L148,232L166,226L180,238L190,232ZM290,232L272,252L290,248L306,256Z','#fff')))+mayNen(80,366,1,0,'#f4fdff')+mayNen(310,372,1.1,1,'#f4fdff');
s+=bd(200,212,204,210,.92,0,0,()=>cc(200,240,(()=>{let s='';
s+=bd(0,0,224,186,1,0,0,()=>dg('kiem',0,0,vangKiem(7,0,0,120,58,-141,-39,c,.88)));
const W={a:'#ffffff',d:'#b8cfe2',l:'#ffffff',p1:'#34405e',p2:'#1c2540'},long=(a,r,L,w)=>{const T=ong(`${a[0]},${a[1]},${w} ${s1(a[0] + L * .55 * Math.cos(r))},${s1(a[1] + L * .55 * Math.sin(r))},${s1(w * 1.15)} ${s1(a[0] + L * Math.cos(r))},${s1(a[1] + L * Math.sin(r))},0`);return T;};
const canh=lat=>bd(0,0,0,0,1,0,lat,()=>{const L=[];for(let i=0;i<8;i++)L.push(long([-18-i*13,4-i*6+i*i*.5],(100+i*11.5)*PI/180,84+i*7,10));const phu=H('10,-14 -24,-34 -78,-52 -124,-52* -128,-30 -104,-8 -84,20* -66,10 -54,34* -40,18 -24,36* -8,20 12,12');return vien([...L,phu])+L.map(T=>(TO?f(T.vien(NET*.4),MUC):'')+f(T.d,W.a)+f(T.vach(.5,.5,0,1),W.d)+f(T.dai(-1,1,.62,1),W.p1)).join('')+(TO?f(no(phu.s,NET*.4),MUC):'')+khoi(phu,'#fff',W.d,0,9,0,[0,ct(n(q('M-20,-18Q-60,-34 -108,-38M-16,-4Q-50,-14 -88,-16'),W.d,3.6))]);});
s+=cc(250,254,bd(0,0,262,262,.96,-34,1,()=>canh(0)),'0 10r22 18r-10 28r22 36r-10 44');
const co=ong('150,268,26 112,252,16 96,216,11 104,178,10 96,146,12'),th=H('128,262 160,238 216,236 268,252 316,284 338,300* 300,308 244,316 186,312 146,294');
const cg=['M250,300L306,336L352,350M352,350L372,342M352,350L374,354M352,350L364,366','M234,304L286,350L330,366M330,366L352,362M330,366L350,374M330,366L338,382'].map(d=>n(q(d),MUC,5+1.7*NET)).join('')+['M250,300L306,336L352,350M352,350L372,342M352,350L374,354M352,350L364,366','M234,304L286,350L330,366M330,366L352,362M330,366L350,374M330,366L338,382'].map(d=>n(q(d),'#e8a83a',5)).join('')+tr(306,336,5,'#e8a83a')+tr(286,350,5,'#e8a83a');
s+=cc(250,300,cg,'0 10r-5 18r4 28r-5 36r4 44')+nhom([...['286,276,9 330,286,10 366,316,0','284,284,9 322,302,10 348,336,0','276,290,9 306,314,9 322,346,0'].map(z=>chi(z,W.p1,W.p2,'#7f8fb8',1))]);
s+=cc(140,262,vien([co,H(tron(98,146,20,17)),H('86,138 56,146 22,156* 56,158 86,156')])+khoi(H('90,138 56,146 22,156* 56,158 90,156'),'#e8a83a','#b0702a','#ffdf96',3,3)+f(co.d,'#fff')+f(co.vach(.55,.45,0,1),W.d)+f(co.dai(-1,1,.52,.9),W.p1)+ct(f(co.dai(.1,1,.52,.9),W.p2))+khoi(H(tron(98,146,20,17)),'#fff',W.d,0,5,0)+f(C('82,136 88,130 98,128 109,131 116,139 106,138 94,137'),'#e8384a')+tr(97,147,4.6,MUC)+ct(tr(95.6,145.6,1.6,'#fff')),'0 10r5 18r-4 28r5 36r-4 44');
s+=vien(th)+khoi(th,'#fff',W.d,0,14,0);
s+=bd(200,352,226,270,.62,0,0,()=>cc(200,352,nhom(ngoiThien(c))+nhom([ongTay(c,0),ongTay(c,1)])+thienAn(c),'0 12h1.012 24h.99 36')+dau9(200,138,1.16,-3,'0 16r5 32r-3 44',()=>dauTien(c,{bui:1,tram:0,mat:'nham',giua:(()=>{const m=MUC;MUC='#6f8ea8';const r=nhom(['-11,44,7 -15,56,9 -8,67,0','11,44,7 15,56,9 9,66,0','0,44,9 0,56,11 1,72,0','-2,29,2 -14,31,5 -25,40,4 -30,54,0','2,29,2 14,31,5 25,40,4 30,54,0'].map(z=>chi(z,'#fff','#c4d6e6',0,1)),.4);MUC=m;return r;})()})));
s+=cc(182,266,bd(0,0,176,280,.84,24,1,()=>canh(0)),'0 10r-20 18r12 28r-20 36r12 44');
return s;})(),'0 10y-14 18y6 28y-14 36y6 44'));
return s;};
HINH.sage[8]=k=>{const c=SM[8];MUC=c.k;let s=dia('#3a3a84','#b0b4ff')+ct(tr(200,210,130,'#4c4ca0')+tr(200,210,88,'#6464bc'))+mayNen(76,104,1.1,0,'#2a2a66')+mayNen(330,110,1.1,1,'#2a2a66');
s+=bd(200,400,200,392,.84,0,0,()=>{let s='';
const Y=['#ffe45c','#f0a01c','#ffffff'],set=(d,kb)=>{const h=H(d);return cc(300,20,vien(h)+khoi(h,Y[0],Y[1],Y[2],5,3),kb);};
s+=set('388,-84* 308,-30* 336,-20* 300,38* 380,-34* 354,-42* 432,-80*','0o1 5o1 6o0 9o0 10o1k1.3! 11o.3 12o1k1.3! 16k1');
s+=dg('toc',200,130,bui(['176,120,16 128,96,24 84,122,17 44,100,0','176,138,16 122,138,24 82,172,16 40,164,0','180,156,14 138,178,20 104,216,12 66,216,0'],c.t,c.td,c.tl));
s+=dg('kiem',200,220,cc(200,230,vangKiem(4,200,236,132,62,-204,-138,c,.98)+vangKiem(3,200,236,134,62,-4,36,c,.98),'0 16 17k1.1! 26k1 40'));
const hx={...c,b:'#4a4a80',bd:'#2c2c58',bl:'#9a9ad4'};
s+=nhom([...hiaT(hx,166,370,.8,0),...hiaT(hx,236,370,.8,0,1),
mon('156,262 244,262 268,310 288,344* 264,342 258,354* 240,347 222,358* 206,349 186,358* 172,347 148,354* 142,342 114,348* 132,310',c.a,c.d,c.l,13,6,[0,ct(n(q('M176,290Q168,326 172,350M224,290Q232,326 230,350'),c.dd,3.4))]),...ngoiThien(c).slice(1)]);
s+=cc(154,220,nhomTay([mon('90,318 92,336 104,343 116,336 116,316 110,300 96,300',c.f,c.fd,c.fl,5,4),ngon('100,334 98,350 95,366',5,c),ngon('109,335 108,352 106,369',5,c),ngon('117,326 113,337 104,338',4.8,c)],mN)+nhom([mon('154,210 126,222 96,252 74,286* 90,296 88,316* 106,304 124,316* 134,300 152,300* 160,250',c.a,c.d,c.l,12,6,[0,ct(n(q('M136,236Q112,260 100,290M148,258Q136,276 128,300'),c.dd,3.2))])]),'0 9r4 10r-5! 16 40');
s+=cc(248,220,bd(0,0,0,0,1,0,0,()=>{const p=kiem(292,96,58,8,c,1.1);return vien(p.h)+p.ve+f(p.nua,c.kd);})+nhom([mon('244,204 270,206 298,222 314,240 290,254 262,250 246,242',c.a,c.d,c.l,12,6)])+ongSau(c,290,178,.84,1)+nhomTay([chi('290,198,11 290,128,10',c.f,c.fd,c.fl,1),...tayNam(c,289,118,.68,8)],mN)+ongTruoc(c,290,178,.84,1),'0 9r-3 10r3! 11r-2 12r3! 18 40');
s+=dau9(200,146,1.1,5,'0 9r4 10r-5! 20r-5 28',()=>dauTien(c,{bui:1,tuong:1,nx:4,ny:-2,mieng:f(C('-15,32* 0,29 15,32* 12,41 -12,41'),'#5a2030')+f(C('-12,33* 0,31 12,33* 11,37 -11,37'),'#fff')}));
s+=cc(300,34,toe(300,34,60,'#fff','0 40'),'0o0 9o0 10o1k1! 11o.2 12o1k1.2! 17o0k.4 40',1);
return s;});
return s+cc(100,80,f(q('M96,62L70,112L88,110L74,150L116,96L96,98L112,64Z'),'#ffe45c'),'0o.8 7o.8 8o0 14o0 14.6o1! 16o.8')+cc(60,260,ct(f(q('M50,232L34,262L48,262L38,290L64,254L50,254L60,234Z'),'#ffe45c')),'0o.8 18o0 19o1! 22o.8');};
HINH.tree=[];
const CMOC={
9:{a:'#a8683c',d:'#6f3d2a',e:'#4a2622',l:'#e0a066',k:'#2a1620',x:'#4cc46a',xd:'#1f8a56',xl:'#b8f08a',h:'#ff9cc4',hd:'#e0608f',hl:'#ffe0ec',c:'#ff9f3a',cd:'#d8552a',cl:'#ffd884',b:'#e8f6ff',bd:'#a9cdec',bl:'#ffffff',da:'#8f7f9c',dad:'#5d4d72',dal:'#c4b6d0',co:'#6fce5c',cod:'#2f9150',col:'#c8f28c',n1:'#4fd6ff',n2:'#2a8fe0',n3:'#eafcff'}
};
const tan=(x,y,rx,ry,n0,ph,c,d,l,them)=>{let P='';for(let i=0;i<n0;i++){const w=2*PI/n0,a=ph+i*w,m=1+.07*Math.sin(i*2.4+ph);[[0,.87,'*'],[.24,1.09,''],[.5,1.17,''],[.76,1.09,'']].forEach(p=>{P+=`${s1(x + rx * m * p[1] * Math.cos(a + p[0] * w))},${s1(y + ry * m * p[1] * Math.sin(a + p[0] * w))}${p[2]} `;});}
const cung=[[-.42,-.1,1],[.12,.22,1.1],[.5,-.18,.9],[-.18,.52,.9]].map(p=>{const a=x+rx*p[0],b=y+ry*p[1],e=rx*.2*p[2];return`M${s1(a - e)},${s1(b - e * .3)}Q${s1(a - e * .5)},${s1(b + e * .7)} ${s1(a)},${s1(b)}Q${s1(a + e * .5)},${s1(b + e * .7)} ${s1(a + e)},${s1(b - e * .3)}`;}).join('');
const h=H(P.trim());return{h,ve:()=>khoi(h,c,d,l,15,7,[0,ct(n(q(cung),d,3.6,'opacity=".7"'))+(them||'')])};};
const la=(x,y,k,r,c,d)=>bd(0,0,x,y,k,r,0,()=>f(C('0,0* -8,-9 -7,-22 0,-34* 7,-22 8,-9'),c)+ct(f(C('0,0* 1,-16 0,-34* 7,-22 8,-9'),d)));
const chamTan=(L,fn)=>L.map(p=>fn(p[0],p[1],p[2]||1,p[3]||0)).join('');
const haiLa=(c,x,y,k,r,kb)=>cc(x,y,dg('mam',x,y,bd(0,0,x,y,k||1,r||0,0,()=>{const m1=H('-1,-26* -25,-26 -45,-40 -51,-64* -25,-64 -7,-48'),m2=H('1,-26* 25,-28 45,-44 49,-68* 23,-66 5,-48'),cu=ong('0,12,3 -1,-8,5 0,-28,4');
return vien([cu,m1,m2])+f(cu.d,c.xd)+khoi(m1,'#8be35a',c.xd,'#e6ffb0',6,5)+khoi(m2,'#8be35a',c.xd,'#e6ffb0',7,5)+ct(n(q('M-5,-30Q-23,-40 -39,-54M5,-31Q23,-44 39,-58'),c.xd,3));})),kb||'0 8r-9 14r8 20r-4 26');
const laTan=(c,L)=>ct(chamTan(L,(x,y,k,r)=>la(x,y+12,k,r,c.xl,c.xd)));
const goMoc=(c,than,re,nh,van)=>{const R=re.map(v=>ong(v)),N=nh.map(v=>ong(v)),T=H(than),doc=(i0,dx,w)=>V(than.split(' ').slice(i0,i0+5).map((p,i)=>{const v=p.split(',').map(parseFloat);return`${v[0] + dx},${v[1] - (i0 ? 0 : i * 3)},${w[i]}`;}).join(' '));return vien([...N,...R,T])+N.map(t=>f(t.d,c.a)+f(t.vach(.5,.5,0,1),c.d)).join('')+R.map((t,i)=>f(t.d,c.a)+f(t.vach(i%2?-.55:-.5,.46,0,1),c.d)+ct(f(t.vach(i%2?.5:.55,.2,.05,.9),c.l))).join('')+khoi(T,c.a,0,0,0,0,[f(doc(8,-8,[12,17,15,13,11]),c.d)+ct(f(doc(0,11,[0,5,5.5,4,0]),c.l)+n(q(van||'M172,180Q166,214 158,250M228,184Q236,216 244,252'),c.d,4))]);};
HINH.tree[9]=k=>{
const c=CMOC[9];MUC=c.k;return dia('#e6f7e4','#f0c65a')+ct(f([0,1,2,3,4,5,6,7,8,9,10,11].map(i=>{const a=i*PI/6,b=a+.2;return q(`M200,200L${s1(200 + 165 * Math.cos(a))},${s1(212 + 165 * Math.sin(a))}L${s1(200 + 165 * Math.cos(b))},${s1(212 + 165 * Math.sin(b))}Z`);}).join(''),'#fff6c8'))+bd(200,400,200,398,.965,0,0,()=>{let s='';
const dao=H('58,334 112,320 200,316 288,320 342,334 328,352 296,362 274,378 246,384 222,391 204,394 186,391 158,384 134,376 104,362 72,352'),co=H('50,332 104,314 200,308 296,314 350,332 332,346 306,340 286,352 262,342 238,354 200,346 162,354 138,342 114,352 94,340 68,346');
s+=dg('bay',200,350,vien([dao,co])+khoi(dao,c.da,c.dad,c.dal,14,5,[0,ct(f(q('M112,356L138,350L130,368ZM256,376L268,352L288,362Z'),c.dad,'opacity=".7"'))])+khoi(co,c.co,c.cod,c.col,7,5));
s+=goMoc(c,'146,130 142,178 130,226 116,272 106,322* 150,332 200,334 250,332 294,322* 284,272 270,226 258,178 254,130',['124,302,24 92,330,18 58,344,12 24,346,0','276,302,24 308,330,18 342,344,12 376,346,0','146,314,21 136,348,15 118,372,9 112,392,0','254,314,21 264,348,15 282,372,9 288,392,0'],['150,182,24 110,164,18 70,152,0','250,182,24 290,164,18 330,152,0'],'M150,180Q144,208 136,232M250,180Q256,208 264,232M130,276Q126,296 122,310M270,276Q274,296 278,310');
const ho=H(tron(200,370,46,17)),suoi=H('188,316* 212,316* 214,340 222,366* 200,372 178,366* 186,340');
s+=vien([ho,suoi])+khoi(ho,c.n1,c.n2,c.n3,5,4)+ct(n(q('M164,372Q180,382 200,382Q220,382 236,372'),c.n3,3))+f(suoi.d,c.n1)+dg('nap',200,320,ct(n(q('M194,324L190,362M205,324L208,362'),c.n3,4.5)))+ct(el(182,367,9,6,'#fff')+el(200,370,11,6,'#fff')+el(218,367,9,6,'#fff'));
const tim='200,274* 214,260 234,262 243,279 235,300 200,328* 165,300 157,279 166,262 186,260';
s+=cc(200,290,dg('tim',200,290,f(no(tim,13),MUC)+f(no(tim,9),c.l)+ct(f(no('204,280* 216,266 236,268 245,283 237,304 203,332* 168,306 164,295 200,321',5),c.a))+f(no(tim,3.4),MUC)+khoi(H(tim),c.n1,c.n2,c.n3,9,6,[0,ct(n(q('M172,288Q186,280 200,288Q214,296 228,288M182,302Q192,296 200,302Q208,308 217,302'),c.n3,3.6)+f(q('M168,268Q172,260 182,261Q174,266 172,276Z'),'#fff'))])+ct(lap(228,266,9,'#fff')+lap(178,312,6,'#fff'))),'0 10k1.07 20 30k1.07 40');
s+=f(V('148,188,0 165,177,6 188,187,2.5'),c.e)+f(V('252,188,0 235,177,6 212,187,2.5'),c.e)+cc(200,205,matTron(171,205,13,16,'#2f9150','#a8f08a')+matTron(229,205,13,16,'#2f9150','#a8f08a'),'0 14 15h.1 16.2! 34 35h.1 36.2!')
+f(C('200,196 207,210 210,224 200,230 190,224 193,210'),c.l)+ct(f(C('201,198 207,210 210,224 201,229'),c.d))+n(q('M179,232Q200,249 221,232'),MUC,5.5)+ct(el(152,226,10,6,'#ff8a6a',0,'opacity=".55"')+el(248,226,10,6,'#ff8a6a',0,'opacity=".55"'));
s+=haiLa(c,201,64,.94);
const giua=tan(200,130,56,38,7,.3,'#3f9d5c','#1d6a4a','#7fd58a'),xu=tan(74,128,64,46,8,.2,c.h,c.hd,c.hl),ha=tan(140,88,64,52,8,.5,c.x,c.xd,c.xl),th=tan(264,88,62,50,8,.1,c.c,c.cd,c.cl),dg1=tan(328,128,62,46,8,.45,c.b,c.bd,c.bl);
s+=cc(200,196,dg('tan',200,170,nhom([giua,dg1,xu,th,ha],.72)
+chamTan([[42,128,.66],[66,102,.7,30],[98,152,.6,50],[62,156,.54,12],[30,104,.42,70],[84,128,.5,40]],(x,y,k,r)=>bongHoa(x,y,k,r,'#fff3f8',c.hd,'#ffe27a'))
+ct(chamTan([[118,66,.85,-30],[160,62,.85,24],[142,108,.9,-8],[178,92,.75,40]],(x,y,k,r)=>la(x,y+12,k,r,c.xl,c.xd))+chamTan([[242,64,.85,-24],[284,68,.9,30],[264,108,.85,4],[232,98,.7,-50]],(x,y,k,r)=>la(x,y+12,k,r,'#ffe58a','#f07a2c'))
+chamTan([[348,104,1.1],[372,128,.9],[342,142,1.2],[318,158,.8],[364,154,.8]],(x,y,k)=>n(q(`M${x - 9 * k},${y}L${x + 9 * k},${y}M${x - 4.5 * k},${y - 8 * k}L${x + 4.5 * k},${y + 8 * k}M${x + 4.5 * k},${y - 8 * k}L${x - 4.5 * k},${y + 8 * k}`),'#6fa8e2',3.4)))),'0 8r-3 16r3.5 24r-3 32r1.5 38');
s+=ct([[52,214,.9,30],[76,258,.8,90]].map((p,i)=>dg('bay',p[0],p[1],canhHoa(p[0],p[1],p[2],p[3],c.h,c.hd))).join('')+tr(346,212,5,'#9fcdf0')+tr(362,240,4,'#9fcdf0')+tr(330,236,3.5,'#9fcdf0')+la(312,256,.7,130,c.c,c.cd));
return s;});
};
const _mc=CMOC[9];
const matMoc=(c,x,y,k,o)=>{o=o||{};return bd(0,0,x,y,k,o.r||0,0,()=>(o.may===0?'':f(V('-38,-32,0 -25,-40,3.8 -11,-37,0'),o.nau||c.e)+f(V('38,-32,0 25,-40,3.8 11,-37,0'),o.nau||c.e))
+(o.mat==='ngu'?n(q('M-34,-14Q-23,-2 -12,-14M12,-14Q23,-2 34,-14'),MUC,5.5):o.mat==='cuoi'?n(q('M-34,-8Q-23,-23 -12,-8M12,-8Q23,-23 34,-8'),MUC,5.5):cc(0,-12,el(-22,-13,10,13,MUC)+el(22,-13,10,13,MUC)+tr(-25,-18,4.2,'#fff')+tr(19,-18,4.2,'#fff')+ct(tr(-18,-8,2,'#fff')+tr(26,-8,2,'#fff')),o.nham||'0 14 15h.1 16.2! 34 35h.1 36.2!'))
+(o.mui?f(C('0,-14 6,-2 8,10 0,14 -8,10 -6,-2'),c.l)+ct(f(C('1,-12 6,-2 8,10 1,13'),c.d)):'')
+(o.mieng==='ngap'?cc(0,22,el(0,22,13,17,MUC)+el(0,31,9,7,'#ff7f8a'),'0h.3w.6 8h.3w.6 13h1.1w1! 26h1.1w1 31h.3w.6'):o.mieng==='ha'?f(C('-19,14* 0,18 19,14* 13,32 0,37 -13,32'),MUC)+f(C('-10,28 0,24 10,28 5,34 -5,34'),'#ff7f8a'):o.mieng==='o'?el(0,22,6,7,MUC):n(q('M-21,17Q0,35 21,17'),MUC,5.5))
+ct([-1,1].map(i=>el(i*(o.mx||38),8,o.mx?8.5:10,6,o.ma||'#ff8a6a',0,'opacity=".6"')).join('')));};
const datTron=(y,m,m1,l)=>{const g=Math.asin((y+6-212)/170),P=[];for(let i=0;i<=8;i++){const t=g+(PI-2*g)*i/8;P.push(`${s1(200 + 170 * Math.cos(t))},${s1(Math.min(CANH ? DAY : 999, 212 + 170 * Math.sin(t)))}${i % 8 ? '' : '*'}`);}
const b=H(`${P[8]} 110,${y - 8} 200,${y} 290,${y - 8} ${P.slice(0, 8).join(' ')}`);return vien(b)+khoi(b,m,0,l,0,8,[f(C(`10,420 24,${y + 34} 120,${y + 22} 210,${y + 34} 300,${y + 22} 390,${y + 36} 390,420`),m1)]);};
const mayDia=s=>s&&cat(vongDia(166),s);
const chimNho=(x,y,k,m,lat,kb)=>cc(x,y,bd(0,0,x,y,k,0,lat,()=>{const b=H('-22,4 -16,-16 4,-20 20,-6 34,-14* 32,6 16,20 -8,20'),mo=H('-20,-6* -36,0* -20,6*');return vien([b,mo])+f(mo.d,'#ffb52e')+khoi(b,m[0],m[1],m[2],6,4)+f(C('0,-4* 18,-2 22,8 8,12'),m[1])+tr(-9,-5,3.6,MUC);}),kb);
HINH.tree[0]=k=>{const c={..._mc,k:'#33180f'};MUC=c.k;let s=dia('#cdeeff','#c99868');
const dat=f(C('0,132 90,120 200,128 310,118 400,130 400,420 0,420'),'#a8704a')+ct(f(C('0,250 110,232 210,250 310,234 400,250 400,420 0,420'),'#8a5538')+f(C('0,336 120,320 260,340 400,322 400,420 0,420'),'#6e4030'));
s+=CANH?'':TO?cat(vongDia(168),dat):f(C(tron(200,240,160,142)),'#a8704a');
s+=ct(cat(vongDia(172),f(q([[58,128],[98,124],[142,126],[240,124],[274,122],[340,124]].map(p=>[[-9,-15],[0,-23],[9,-13]].map(v=>`M${p[0] + v[0] * .5 - 4},${p[1]}Q${p[0] + v[0] * .5 - 3},${p[1] + v[1] * .6} ${p[0] + v[0] * 1.5},${p[1] + v[1]}Q${p[0] + v[0] * .5 + 4},${p[1] + v[1] * .5} ${p[0] + v[0] * .5 + 5},${p[1]}Z`).join('')).join('')),'#5fc26a')+f(C('0,136 90,124 200,132 310,122 400,134 400,122 310,110 200,120 90,112 0,124'),'#7fd67a'))+[[72,206,13,9,'#c99a74'],[330,214,15,10,'#c99a74'],[92,322,14,10,'#a27a66'],[304,322,16,11,'#a27a66'],[250,354,9,6,'#a27a66']].map(p=>el(...p.slice(0,5),12)).join(''));
s+=cc(76,268,dg('duoi',76,268,nhom([chi('38,292,0 46,284,7 62,264,8.5 82,274,8.5 94,262,6','#ff9ab0','#d8607e','#ffd3dd',1,ct(n(q('M50,270L60,279M66,257L68,272M79,264L80,281'),'#d8607e',3))),mon(tron(98,252,13),'#ff9ab0','#d8607e','#ffd3dd',4,3)],.6)+el(94,249,3,4.2,MUC)+el(104,249,3,4.2,MUC)+ct(tr(93,247,1.3,'#fff')+tr(103,247,1.3,'#fff')+n(q('M95,257Q99,261 103,257'),MUC,2.6))),'0 8x10r-8 16 24x-8r8 32');
s+=cc(200,330,(()=>{const re=ong('196,330,8 190,352,6 204,366,4 198,382,0'),h=H('200,154* 236,188 268,232 270,284 240,326 200,336 160,326 130,284 132,232 164,188');return dg('bom',200,330,vien([re,h])+f(re.d,'#f4dcb4')+rg('hg',160,220,150,'0:#f0b878 .5:#c98048 1:#96543a')+khoi(h,u('hg'),'#8a4a34','#ffe0ac',18,9,[0,ct(n(q('M200,166Q176,190 166,214M206,172Q232,196 240,220'),'#96543a',4))])
+matMoc(c,200,244,1.12,{mat:'ngu',nau:'#7a4028',mieng:'cuoi'})
+(()=>{const l=H('118,298* 156,288 200,297 246,288 282,298* 280,332 240,352 200,348 160,352 122,332');return vien(l)+khoi(l,'#6bcf62','#2f9150','#d0f59a',10,6,[0,ct(n(q('M126,310Q200,321 274,310M160,312Q154,326 158,342M200,312L200,342M240,308Q246,326 242,342'),'#2f9150',3.6))]);})()
+haiLa(c,200,164,.52));})(),'0 10h1.025w.99 20 30h1.025w.99 40r0 48r9 60r9 68');
s+=dg('bay',300,100,cc(276,150,(()=>{const L=[[286,88,34],[318,76,32],[346,96,26],[318,108,32],[262,104,22]],R=L.map(p=>H(tron(...p)));return vien([...R,H(tron(258,146,9)),H(tron(244,164,5.5))])+f(R.map(r=>r.d).join('')+C(tron(258,146,9))+C(tron(244,164,5.5)),'#fff');})()
+ct(nhom([mon('300,118 310,96 316,96 324,118',c.a,c.d,0,3,2),tan(312,80,26,20,7,.2,c.x,c.xd,c.xl)],.5)+tr(304,76,3.4,'#ff6f7a')+tr(320,84,3.4,'#ff6f7a')),'0 12k1.08 24k.96 36'));
return s;};
HINH.tree[1]=k=>{const c={..._mc,k:'#23361a'};MUC=c.k;let s=dia('#fff3cf','#ffd27a');
s+=ct(tr(306,128,34,'#ffe08a')+[[-50],[-15],[20],[55],[90],[125]].map(a=>{const r=a[0]*PI/180;return n(q(`M${306 + 44 * Math.cos(r)},${128 + 44 * Math.sin(r)}L${306 + 58 * Math.cos(r)},${128 + 58 * Math.sin(r)}`),'#ffd257',6);}).join(''));
s+=datTron(322,'#a8704a','#7f4c34','#e0ae7c');
s+=cc(200,344,(()=>{const G={a:'#b4e87a',d:'#6fbe58',l:'#f2ffcc'},th=ong('200,352,20 194,310,17 200,270,20'),d=H('200,154 246,164 268,204 256,246 220,268 180,268 144,246 132,204 154,164');
const tay=(lat,kb)=>cc(lat?248:152,250,bd(200,0,200,0,1,0,lat,()=>{const a=ong('200,276,8 164,264,9 128,250,8 108,222,6'),l=H('110,228* 84,214 74,184 92,164* 112,184 122,210');return vien([a,l])+f(a.d,G.a)+f(a.vach(.5,.5,0,1),G.d)+khoi(l,'#8be35a',c.xd,'#e6ffb0',6,5)+ct(n(q('M108,220Q98,196 93,176'),c.xd,3));}),kb);
return tay(0,'0r24 8r24 13r-8! 26r-8 31r24')+tay(1,'0r-24 8r-24 13r8! 26r8 31r-24')
+cc(200,270,dg('dau',200,270,vien([th,d])+f(th.d,G.a)+f(th.vach(.5,.5,0,1),G.d)+khoi(d,G.a,G.d,G.l,14,7)+matMoc(c,200,214,1.12,{mat:'ngu',mieng:'ngap',nau:'#5a9a48',ma:'#ff8f8f'})
+cc(200,160,(()=>{const l1=H('198,166* 160,166 128,146 118,112* 160,118 190,140'),l2=H('202,166* 240,166 272,146 282,112* 240,118 210,140'),m=H('142,134 146,104 172,80 206,74 240,84 260,110 258,136 226,146 200,140 172,146');return vien([l1,l2])+khoi(l1,'#8be35a',c.xd,'#e6ffb0',8,6)+khoi(l2,'#8be35a',c.xd,'#e6ffb0',9,6)+ct(n(q('M192,160Q158,146 132,122M208,160Q242,146 268,122'),c.xd,3))+vien(m)+khoi(m,'#b07a50','#7f4c34','#e6b888',10,6,[0,ct(el(176,108,8,5,'#8a5a3e')+el(222,104,9,6,'#d8b08a')+el(206,126,6,4,'#8a5a3e'))])+nhom([chi('206,80,4 200,58,4 184,46,0','#7fd67a',c.xd,0,1),chi('212,80,4 216,56,4 234,46,0','#7fd67a',c.xd,0,1)]);})(),'0r3 8r3 13y-10r-7! 26y-10r-7 31y3r3 34r3')),'0y6h.97 8y6h.97 13y-4h1.03! 26y-4h1.03 31y6h.97');})(),'0');
s+=trongDia((()=>{const b=H('130,352 156,330 200,324 246,330 272,352 256,380 144,380');return vien(b)+khoi(b,'#b47c52','#7f4c34','#e0ae7c',8,5);})(),344,170,372)+ct(el(106,344,10,6,'#cf9a70')+el(302,346,11,6,'#cf9a70')+el(284,360,6,3.6,'#6b3f2c'));
return s;};
HINH.tree[2]=k=>{const c={..._mc,k:'#143a30'};MUC=c.k;let s=dia('#cfe8f4','#86bfd8')+mayDia(mayNen(110,104,.9,0,'#f3fbff')+mayNen(300,96,.8,1,'#f3fbff'));
const mua=[[60,150],[92,210],[46,260],[352,256],[372,196],[128,150],[368,300],[76,306]].map((p,i)=>cc(p[0],p[1],n(q(`M${p[0]},${p[1]}L${p[0] - 6},${p[1] + 20}`),'#4fa8d8',TO?5:8),`0o0y-20 ${i % 4 * 1.5}o0y-20 ${2 + i % 4 * 1.5}o1y0= ${6 + i % 4 * 1.5}o0y34x-10=`,1)).join('');
s+=mua+datTron(332,'#7fcf6a','#4a9f5a','#ccf29a');
const G={a:'#7fd66a',d:'#3f9f56',l:'#dcffb0'};
s+=cc(160,350,(()=>{const th=ong('150,360,16 146,312,14 158,262,17'),d=H('158,166 200,174 222,210 212,248 180,266 140,264 108,244 100,206 120,174'),nho=H('152,176* 112,166 82,140 78,104* 116,112 146,140'),tay=ong('200,244,8 232,250,7 250,232,6'),cuong=ong('164,174,8 176,150,7 204,134,6');
const o=H('186,152* 196,112 236,76 292,66 344,88 372,132 376,170* 344,150 318,166* 290,148 262,164* 232,146 208,160*');
return dg('mam',160,180,cc(164,180,vien([nho,cuong])+f(cuong.d,G.a)+f(cuong.vach(.5,.5,0,1),G.d)+khoi(nho,'#8be35a',c.xd,'#e6ffb0',8,6)+ct(n(q('M146,164Q110,148 88,118'),c.xd,3))+vien(o)+khoi(o,'#5fcf62','#23895a','#cdfaa0',14,8,[0,ct(n(q('M200,146Q262,104 370,160M236,122Q230,100 244,84M284,112Q286,90 300,76M250,120Q256,136 262,154M300,118Q312,136 318,156'),'#23895a',4))]),'0 10r5 18r-3 26r5 36'))
+cc(162,296,nhom([chi('150,298,7 170,303,7 190,303,6.5 212,292,6',G.a,G.d,G.l,1),mon('208,296* 214,276 232,264 252,262* 246,284 230,298','#8be35a',c.xd,'#e6ffb0',5,4)]),'0 8r8 11r-14! 14r8 17r-14! 22')
+vien([th,d])+f(th.d,G.a)+f(th.vach(.5,.5,0,1),G.d)+khoi(d,G.a,G.d,G.l,14,7)+matMoc(c,164,218,1.02,{mat:'mo',nau:'#2f7a48',ma:'#ff9a8a'});})(),'0 10r3 18r-2 26r3 36');
s+=nhom([mon('104,366 116,346 148,336 180,346 192,366 148,378','#b47c52','#7f4c34','#e0ae7c',6,4)])+ct(el(130,356,6,3.6,'#8a5a3e')+el(164,362,5,3,'#8a5a3e'));
s+=cc(300,340,dg('bay',300,340,(()=>{const b=H('228,346 236,326 246,300 262,296 270,310 266,328 300,336 350,340 356,352 340,358 240,358'),r1=ong('250,304,4 240,284,3.6 236,272,4.4'),r2=ong('260,302,4 264,282,3.6 272,270,4.4'),v=H(tron(306,312,36,34));return vien([b,r1,r2,v])+f(r1.d+r2.d,'#ffd9a0')+khoi(b,'#ffd9a0','#e0a060','#fff3d8',7,4)+(TO?f(no(v.s,NET*.5),MUC):'')+khoi(v,'#ff8f6a','#c9503f','#ffd0ac',10,6,[0,n(q('M306,336Q280,330 282,308Q286,290 306,292Q324,296 320,314Q314,326 302,320Q296,312 304,308'),'#a83c38',5)])+el(248,314,3.4,4.6,MUC)+ct(n(q('M240,324Q246,329 252,325'),MUC,3)+el(258,324,5,3,'#ff8a7a',0,'opacity=".7"'));})()),'0 12x-10 14x-10 24 36');
return s;};
HINH.tree[3]=k=>{const c={..._mc,k:'#2a2412'};MUC=c.k;let s=dia('#e2f6ff','#9fd8f0')+mayDia(mayNen(92,128,.8,0,'#fff')+mayNen(322,286,.7,1,'#fff'));
s+=cc(200,180,ct(n(q('M330,116Q372,112 376,132Q376,146 362,144M314,176L384,172M326,204Q366,200 372,218Q372,230 360,228'),'#7fc4e4',5)),'0x40o0 6x40o0 12x-10o1 20x-50o0 40x-50o0',1);
s+=datTron(338,'#8fd66e','#54a85a','#d6f7a4');
const tre=ong('240,360,9 190,300,9 118,212,8.5'),dt=(a,b)=>`M${a - 9},${b + 6}Q${a + 2},${b + 5} ${a + 7},${b - 8}`;s+=vien(tre)+f(tre.d,'#e8cf7a')+f(tre.vach(-.5,.5,0,1),'#b8923c')+ct(f(tre.vach(.5,.22,.02,.98),'#fff6c4'))+n(q(dt(226,344)+dt(166,270)+dt(138,236)),'#8a6a2a',TO?4:6);
const xp={...c,a:'#b87a48',d:'#7f4a30',l:'#efb87c'},D3=['#f0474a','#a81f3e','#ffa08a'];
s+=cc(196,372,haiLa(c,226,64,.84)+(()=>{const T=ong('194,362,24 184,326,21 186,292,23 198,242,37 220,194,20 218,150,13 216,110,10'),R=['196,330,18 176,348,14 156,357,8 140,360,0','194,330,18 212,348,14 230,358,8 246,361,0'].map(v=>ong(v)),N=ong('216,222,10 248,216,8 270,224,5 284,214,0');
return vien([N,...R,T])+f(N.d,xp.a)+f(N.vach(.5,.5,0,1),xp.d)+f(T.d,xp.a)+f(T.vach(.52,.5,0,1),xp.d)+ct(f(T.vach(-.62,.2,.1,.95),xp.l)+n(q('M206,176Q210,190 206,204M190,316Q186,328 190,344'),xp.d,4))+R.map((r,i)=>f(r.d,xp.a)+f(r.vach(i?-.55:-.5,.46,0,1),xp.d)).join('')+ct(f(R[0].vach(.55,.2,.05,.9),xp.l));})()
+la(280,218,1,50,c.xl,c.xd)+la(264,224,.8,130,c.x,c.xd)+matMoc(xp,196,246,.92,{mx:30,mat:'cuoi',mieng:'ha',nau:'#6a3a26'})
+dg('lua',164,306,cc(164,306,nhom([chi('166,306,5 140,312,9 116,298,7 92,306,0',...D3,1),chi('166,306,5 146,326,8 126,322,6 106,332,0',...D3,1)]),'0 8r8 12r-8! 18r5 24r-4 34'))+nhom([mon('152,296 186,304 218,294 220,310 188,321 154,314',...D3,4,3,[0,ct(n(q('M160,306Q188,314 212,302'),D3[1],3))]),mon('166,302 152,286 138,288 140,304',...D3,3,2),mon('164,308 150,322 136,322 138,306',...D3,3,2),mon(tron(167,305,8),...D3,3,2)])
+cc(236,150,dg('tan',236,150,nhom([tan(164,134,48,38,7,.4,c.x,c.xd,c.xl),tan(284,130,46,36,7,.1,c.x,c.xd,c.xl),tan(226,106,68,52,8,.3,'#5fd06c',c.xd,c.xl)],.7)+laTan(c,[[198,90,.8,-30],[252,96,.8,30],[226,126,.85,4],[150,132,.7,-40],[296,128,.7,40]])),'0 8r-7 16r4 24r-6 34'),'0 8r-5 16r3 24r-5 34');
s+=nhom([mon('222,368 226,352 236,360 242,346 250,358 260,352 260,368 240,374','#8fd66e','#54a85a','#d6f7a4',4,3)]);
return s+cc(80,200,la(80,216,.8,60,c.x,c.xd)+la(104,268,.7,120,c.xl,c.xd),'0 8x-10y-14r60 20x-30y-4r160 34r360');};
HINH.tree[4]=k=>{const c={..._mc,k:'#1c2c18'};MUC=c.k;let s=dia('#dff4ff','#9cd6ee')+mayDia(mayNen(84,252,.7,0,'#fff')+mayNen(330,268,.7,1,'#fff'));
s+=datTron(344,'#7fd066','#4a9f56','#d0f59a')+bd(200,380,200,378,.95,0,0,()=>{let s='';
s+=goMoc(c,'174,140 168,190 158,240 148,290 142,326* 172,334 200,336 228,334 258,326* 250,290 242,240 232,190 226,140',['164,300,22 144,336,16 112,356,11 78,364,0','236,300,22 256,336,16 288,356,11 322,364,0','200,316,18 198,350,12 186,372,0'],['226,200,17 262,196,14 298,204,11 330,192,0','176,196,15 146,176,11 120,170,0'],'M176,160Q172,176 170,192M226,160Q230,180 232,196');
s+=matMoc(c,200,268,1.12,{mx:31,mat:'mo',mieng:'ha',mui:0});
s+=haiLa(c,200,42,.8)+dg('tan',200,170,cc(200,180,nhom([tan(98,134,58,46,8,.2,'#3fb463',c.xd,c.xl),tan(300,130,58,44,8,.5,'#3fb463',c.xd,c.xl),tan(200,104,98,70,10,.3,c.x,c.xd,c.xl)],.72)+laTan(c,[[150,84,.9,-30],[206,66,.9,10],[252,92,.9,40],[180,126,.85,-10],[230,134,.8,24],[84,126,.8,-40],[316,126,.8,40],[110,152,.7,20],[290,152,.7,-20]]),'0 10r3 20r-2 30r2 40'));
s+=cc(298,200,dg('bay',300,196,chimNho(296,172,.92,['#4fb8f0','#2478bc','#c4ecff'],0,'0 8y-7 10y0 12y-7 14y0 26r-10 30r-10 34')+nhom([mon(tron(318,184,9,12),'#eaf6ff','#a9cde8',0,4,3),mon(tron(334,186,8,11),'#eaf6ff','#a9cde8',0,4,3),mon('256,188 298,196 340,186 334,212 298,222 264,212','#c98f4c','#8a5a2c','#f2cb8a',7,5,[0,ct(n(q('M262,198Q298,210 334,196M268,208Q298,218 328,206M280,196L272,212M304,200L298,218M324,196L316,214'),'#8a5a2c',3))])])),'0 8r-2 12r2 16');
return s;});
return s;};
HINH.tree[5]=k=>{const c={..._mc,a:'#9c6048',d:'#673a38',l:'#d8a088',k:'#38162a'};MUC=c.k;let s=dia('#ffe9f1','#ffb0cc');
s+=datTron(346,'#a6dc86','#6cb86c','#e2f9b4')+bd(200,380,200,378,.95,0,0,()=>{let s='';
s+=goMoc(c,'176,150 168,196 154,240 146,284 140,322* 170,332 200,334 230,332 260,322* 252,284 246,240 232,196 224,150',['162,298,22 142,334,16 110,354,11 74,360,0','238,298,22 258,334,16 290,354,11 326,360,0','204,314,18 208,350,12 224,370,0','166,268,13 126,266,11 94,250,9 76,226,6','234,268,13 274,266,11 306,250,9 324,226,6'],['178,200,17 142,182,14 110,176,0','222,200,17 258,182,14 290,176,0']);
s+=bongHoa(74,222,.9,0,'#fff5f9',c.hd,'#ffe27a')+bongHoa(326,222,.9,0,'#fff5f9',c.hd,'#ffe27a')+matMoc(c,200,262,1.16,{mx:31,mat:'cuoi',ma:'#ff5f8f',nau:'#5c2c34'});
s+=haiLa(c,200,52,.84)+dg('tan',200,170,cc(200,180,nhom([tan(94,150,58,46,8,.2,'#ff8ab8',c.hd,c.hl),tan(306,150,58,46,8,.5,'#ff8ab8',c.hd,c.hl),tan(144,96,62,50,8,.1,c.h,c.hd,c.hl),tan(258,96,62,50,8,.4,c.h,c.hd,c.hl),tan(200,124,66,48,8,.3,'#ffb4d2','#ec7aa6','#fff0f6')],.7)
+chamTan([[76,140,.66],[112,164,.56,40],[128,82,.78,20],[168,74,.56,50],[150,118,.6,10],[238,78,.7,30],[280,98,.66,60],[250,124,.5,15],[300,150,.66,25],[330,146,.5,50],[200,118,.84,0],[178,146,.5,44],[226,150,.5,12]],(x,y,k0,r)=>bongHoa(x,y,k0,r,'#fff5f9',c.hd,'#ffe27a')),'0 10r3 20r-2 30r2 40'));
return s;});
return s+[[60,226,.9,20],[104,292,.8,100],[318,250,.9,60],[352,306,.8,150],[146,340,.7,220],[272,330,.7,300]].map((p,i)=>cc(p[0],p[1],canhHoa(p[0],p[1],p[2],p[3],'#ff9cc4','#e0608f'),`0y-60o0 ${i * 2}y-60o0 ${3 + i * 2}y-40x10o1 ${14 + i * 2}y30x-14o1r120 ${18 + i * 2}y50o0r180`)).join('');};
HINH.tree[6]=k=>{const c={..._mc,k:'#30180e'};MUC=c.k;let s=dia('#fff0d2','#ffc37a');
const qua=(x,y,r,m)=>{const h=H(`${x},${y - r * .8} ${x + r * .6},${y - r} ${x + r},${y - r * .1} ${x + r * .6},${y + r * .9} ${x},${y + r * .8} ${x - r * .6},${y + r * .9} ${x - r},${y - r * .1} ${x - r * .6},${y - r}`);return{h,ve:()=>khoi(h,m[0],m[1],m[2],r*.4,r*.22)+ct(n(q(`M${x},${y - r * .8}Q${x + 1},${y - r * 1.2} ${x + r * .3},${y - r * 1.4}`),MUC,3.4))};},D=['#f04848','#a8203c','#ffb09a'],V0=['#ffb52e','#d8762a','#ffeaa0'];
s+=datTron(350,'#a4d676','#6bb060','#e4f7ac')+bd(200,380,200,378,.95,0,0,()=>{let s=haiLa(c,200,40,.84);
s+=goMoc(c,'160,140 154,184 142,224 134,270 130,322* 168,334 200,336 232,334 270,322* 266,270 258,224 246,184 240,140',['164,312,22 140,340,16 108,358,11 74,366,0','236,312,22 260,340,16 292,358,11 326,366,0','156,236,18 122,250,17 96,284,15.5 102,320,14.5 134,342,13','244,236,18 278,250,17 304,284,15.5 298,320,14.5 266,342,13','98,288,7 84,275,5 78,263,3.5','302,288,7 316,275,5 322,263,3.5'],[],'M168,164Q164,180 160,194M234,164Q238,180 242,194');
s+=la(79,265,.95,-40,c.xl,c.xd)+la(321,265,.95,40,c.xl,c.xd)+matMoc(c,200,202,1.08,{mat:'mo',mieng:'ha',mui:0,mx:33});
const G=['#cf8f45','#96581f',0],S=['#f2c27c','#b0743a','#fff0c4'],gio=H('138,296* 200,302 262,296* 256,330 250,358* 200,364 150,358* 144,330');
const nan=[0,1,2,3].map(h=>{const y=311+h*13.5,w=60-h*3;let o='';for(let i=-4;i<5;i++)if((i+h)%2===0){const x=200+i*w/4,r=w/7;o+=`M${s1(x - r)},${y - 4}Q${s1(x)},${y - 7.5} ${s1(x + r)},${y - 4}L${s1(x + r)},${y + 4}Q${s1(x)},${y + 7.5} ${s1(x - r)},${y + 4}Z`;}return o;}).join('');
s+=lat2(()=>nhom([chi('148,300,5.5 126,300,5.5 118,282,5.5 134,272,5.5 152,284,5.5',...S,1)]))
+nhom([qua(158,282,18,D),qua(243,282,18,D),qua(179,268,17,V0),qua(223,269,17,V0)])+cc(201,264,nhom([qua(201,267,18,D)]),'0 9h.94 12y-11r12~! 15h.92 17 19y-9~ 21 30')
+nhom([qua(181,288,16,D),qua(220,288,16,V0)])+vien(gio)+khoi(gio,...G,0,0,[0,ct(f(q(nan),'#f0be76')+n(q(nan),'#96581f',2.2)+f(C('236,290 246,330 238,370 280,370 280,290'),'#7a4214','opacity=".28"'))])
+(()=>{const v=chi('126,288,3 130,289.5,6.5 138,292,8.5 168,298,8.5 200,300,8.5 232,298,8.5 262,292,8.5 270,289.5,6.5 274,288,3',...S,1);return vien(v.T)+v.ve()+ct(n(q([0,1,2,3,4,5,6,7,8,9].map(i=>{const x=141+i*12.5,y=300.5-Math.pow((x-200)/64,2)*8;return`M${s1(x - 3)},${s1(y - 7)}Q${s1(x + 5)},${s1(y - 2)} ${s1(x + 5)},${s1(y + 7)}`;}).join('')),'#96581f',3));})();
const gon=(x,y,u,v,z,w)=>chi(`${x},${y},5 ${u},${v},6 ${z},${w},5.4 ${z + 4},${w + .4},4 ${z + 6.5},${w + .6},1.6`,c.a,c.d,c.l,1);
s+=lat2(()=>nhom([gon(134,361,154,363,168,364),gon(134,351,156,351,175,352),gon(134,341,156,338,176,339),gon(134,331,154,326,172,326),mon('110,340 118,326 132,322 142,330 145,344 143,358 134,367 120,362 112,352',c.a,c.d,c.l,6,4),chi('126,336,2 128,326,6 135,315,6.4 145,309,5 149,307.5,3.4 151,307,1.4',c.a,c.d,c.l,1)],.55));
s+=dg('tan',200,160,cc(200,170,nhom([tan(92,134,58,42,8,.2,'#3fb463',c.xd,c.xl),tan(308,134,58,42,8,.5,'#3fb463',c.xd,c.xl),tan(200,94,104,60,10,.3,c.x,c.xd,c.xl)],.72)+nhom([qua(130,80,14,D),qua(188,62,13,V0),qua(256,74,14,D),qua(84,136,13,V0),qua(168,116,14,D),qua(232,118,13,V0),qua(300,142,14,D),qua(334,120,12,V0)]),'0 10r3 20r-2 30r2 40'));
return s;});
return s;};
HINH.tree[7]=k=>{const c={..._mc,k:'#241a12',x:'#38a85c',xd:'#17694a',xl:'#98de7c'};MUC=c.k;let s=dia('#fff2c6','#f0cf7a')+ct(tr(300,150,50,'#ffe28a'));
s+=datTron(346,'#8ccf62','#54a052','#dcf49a')+bd(200,380,200,378,.95,0,0,()=>{let s='';
s+=goMoc(c,'146,130 138,180 122,232 104,280 92,326* 140,332 180,326 220,332 262,326* 254,280 244,232 234,180 226,130',['122,296,26 96,334,20 62,354,13 26,362,0','236,296,26 254,336,19 284,356,12 316,362,0','164,312,22 152,350,15 124,374,0','198,312,22 208,350,15 232,374,0'],['222,176,24 268,158,19 316,156,14 356,144,0','148,176,20 108,152,15 72,146,0'],'M150,170Q142,196 134,220M222,176Q230,200 236,220M130,276Q122,300 112,320M228,276Q236,300 244,318');
s+=matMoc(c,184,250,1.36,{mat:'mo',mui:1});
s+=cc(312,160,(()=>{const g=['#ffffff','#c6d2ea',0],G=['#ffffff','#c6d2ea',0],day='M284,150L284,304M342,150L342,304';
return n(q(day),MUC,TO?10:14)+n(q(day),'#e0b468',TO?5:6)
+nhom([mon('306,222* 294,200 294,176 304,164 312,178 314,220*',...g,3,3,[0,ct(f(C('306,212 300,196 300,180 304,174 308,184 309,210'),'#ffb0c4'))]),mon('314,220* 316,178 326,164 334,178 332,202 322,222*',...g,3,3,[0,ct(f(C('319,212 319,184 325,174 329,184 326,202'),'#ffb0c4'))]),mon('298,254 328,254 340,282 332,304 294,304 286,282',...g,7,4),chi('304,262,5 294,270,6 286,264,6 283,254,5',...G,1),chi('322,262,5 332,270,6 340,264,6 343,254,5',...G,1),mon('288,236 298,218 313,214 328,218 338,236 334,254 313,262 292,254',...g,7,4)])
+el(304,236,3.6,5.2,MUC)+el(323,236,3.6,5.2,MUC)+ct(tr(303,234,1.5,'#fff')+tr(322,234,1.5,'#fff')+el(313.5,243,3.4,2.4,'#ff7f9c')+el(296,245,5,3,'#ffb0c0')+el(331,245,5,3,'#ffb0c0')+n(q('M307,248Q310,252 313.5,248Q317,252 320,248'),MUC,2.6))
+nhom([mon('273,297* 353,297* 358,304* 353,311* 273,311* 268,304*','#d09450','#8a5428','#f4cc90',4,3)])
+nhom([mon('296,292 306,292 308,312 306,330 296,336 286,330 290,314',...G,4,3),mon('330,292 320,292 318,312 320,330 330,336 340,330 336,314',...G,4,3),mon(tron(283,250,8),...G,3,3),mon(tron(343,250,8),...G,3,3)],.7)+ct(el(296,328,5,3.4,'#ffb0c4')+el(330,328,5,3.4,'#ffb0c4'));})(),'0r8 10r-8 20r8 30r-8 40r8');
s+=haiLa(c,196,46,.84)+dg('tan',200,170,cc(200,170,nhom([tan(66,136,56,44,8,.2,'#2f9a58',c.xd,c.xl),tan(338,128,58,42,8,.5,'#2f9a58',c.xd,c.xl),tan(128,88,74,56,9,.1,c.x,c.xd,c.xl),tan(268,84,78,56,9,.4,c.x,c.xd,c.xl),tan(196,124,70,40,8,.3,'#4cbf68',c.xd,'#c0f090')],.72)+laTan(c,[[100,82,.9,-30],[150,70,.9,20],[236,66,.9,-20],[296,80,.9,30],[54,134,.8,-40],[350,128,.8,40],[190,126,.9,0],[262,110,.8,20],[128,114,.8,-10]]),'0 10r2 20r-2 30r2 40'));
return s;});
return s;};
HINH.tree[8]=k=>{const c={..._mc,a:'#96705a',d:'#5a4048',l:'#d2ac8c',e:'#f0e4d2',k:'#1a1430',x:'#2f8f6a',xd:'#175248',xl:'#7fd0a0'};MUC=c.k;let s=dia('#2f3f78','#9ab0ee')+ct(tr(304,116,36,'#ffeeb8')+[[70,210],[92,90],[350,214],[48,268],[366,268]].map(p=>tr(p[0],p[1],3,'#fff')).join(''));
s+=datTron(350,'#3f7f6a','#2a5a54','#8cc8a0')+bd(200,380,200,378,.95,0,0,()=>{let s='';
s+=goMoc(c,'140,130 134,180 118,230 100,282 84,326* 130,334 170,328 214,334 262,326* 256,282 246,230 236,180 228,130',['112,300,26 86,336,20 54,354,13 20,360,0','236,300,26 256,336,19 290,354,12 330,360,0','150,314,22 136,350,15 106,372,0','206,314,22 214,350,15 236,374,0'],['222,176,24 268,158,19 316,160,14 352,150,0','142,176,20 102,154,15 66,150,0'],'M142,170Q134,196 126,220M226,176Q234,200 238,220');
s+=dg('toc',200,170,bui(['72,150,6 66,196,5 72,238,0','96,156,6 94,212,5 86,262,0','268,166,6 272,218,5 264,262,0','342,156,6 348,200,5 340,240,0'],'#b48e70',c.d,0));
s+=matMoc(c,182,236,1.32,{mat:'ngu',mui:1,mieng:'cuoi',may:0});
s+=lat2(()=>dg('ao',160,190,bui(['172,196,5 146,184,8 120,198,6 108,222,0'],'#f0e4d2','#c0a894','#fff')),182);
s+=dg('toc',182,264,cc(182,264,bui(['150,262,6 134,300,9 140,340,6 126,368,0','214,262,6 230,300,9 224,340,6 238,368,0','162,270,7 152,316,10 160,352,6 150,382,0','202,270,7 212,316,10 204,352,6 214,382,0','182,274,8 180,322,12 184,360,7 180,392,0'],'#e6d6c0','#b09880','#fff8ea'),'0 12s5 24s-4 36'));
s+=n(q('M156,258Q182,276 208,258'),MUC,TO?6:8);
s+=haiLa(c,194,44,.84)+dg('tan',200,170,cc(200,170,nhom([tan(64,134,56,42,8,.2,'#27805e',c.xd,c.xl),tan(338,130,56,42,8,.5,'#27805e',c.xd,c.xl),tan(124,86,74,56,9,.1,c.x,c.xd,c.xl),tan(264,84,76,56,9,.4,c.x,c.xd,c.xl),tan(194,122,72,40,8,.3,'#3fa87a',c.xd,'#a0e6b4')],.72)+laTan(c,[[96,80,.9,-30],[148,70,.9,20],[232,66,.9,-20],[292,80,.9,30],[54,132,.8,-40],[348,128,.8,40],[190,124,.9,0]]),'0 10r2 20r-2 30r2 40'));
s+=nhom([mon('286,318* 344,318* 344,362* 286,362*','#c8504a','#862c40','#f59a84',5,4,[0,f(C('302,362* 302,334* 315,326 328,334* 328,362*'),'#ffd873')+ct(f(C('309,362* 309,342 315,338 321,342 321,362*'),'#fff3b8'))]),mon('270,320 284,304 300,288 315,276* 330,288 346,304 360,320 340,323 290,323','#e0664a','#93303e','#ffb090',6,4,[0,ct(n(q('M300,290L292,318M315,280L315,318M330,290L338,318'),'#93303e',3))]),mon('280,360* 350,360* 354,372* 276,372*','#a89ab4','#6b5c80','#e2d8ec',4,3)]);
return s;});
return s+[[62,300,6],[104,256,5],[290,236,6],[354,300,5],[250,330,5],[330,200,4.5],[140,356,5]].map((p,i)=>cc(p[0],p[1],ct(tr(p[0],p[1],p[2]*2.6,'#ffe98a','opacity=".35"'))+tr(p[0],p[1],p[2],'#fff6b0'),`0o.3 ${6 + i * 2}x12y-16o1 ${16 + i * 2}x-10y-24o.4 ${26 + i * 2}x6y-6o1 ${36 + i * 2}o.3`)).join('');};
HINH.star=[];
const SAO={
9:{a:'#ffd644',d:'#ff9d4a',e:'#f0628f',l:'#fffbd2',k:'#22124d',t1:'#ff7fc0',t2:'#c2419c',t3:'#ffd3ee',u1:'#8b6cff',u2:'#5236c4',u3:'#d5c9ff',w1:'#35cdf5',w2:'#1789cf',w3:'#c8f8ff',da:'#2b1a68',dv:'#c79bff'}
};
const saoTron=(x,y,R,r,n0,g,bo)=>{let P='';for(let i=0;i<n0;i++){const a=(g+i*360/n0)*PI/180,b=a+PI/n0,e=bo||.11;P+=`${s1(x + R * .97 * Math.cos(a - e))},${s1(y + R * .97 * Math.sin(a - e))} ${s1(x + R * .97 * Math.cos(a + e))},${s1(y + R * .97 * Math.sin(a + e))} ${s1(x + r * Math.cos(b))},${s1(y + r * Math.sin(b))} `;}return P.trim();};
const matSao=(x,y,a,b,c1,c2)=>dg('mat',x,y,el(x,y,a,b,MUC)+el(x,y+b*.3,a*.78,b*.62,c1)+el(x,y+b*.58,a*.5,b*.28,c2)+f(q(`M${x - a * .25},${y - b * .86}Q${x - a * .2},${y - b * .38} ${x + a * .42},${y - b * .32}Q${x - a * .2},${y - b * .26} ${x - a * .25},${y + b * .2}Q${x - a * .3},${y - b * .26} ${x - a * .86},${y - b * .32}Q${x - a * .3},${y - b * .38} ${x - a * .25},${y - b * .86}Z`),'#fff')+ct(tr(x+a*.4,y+b*.36,a*.17,'#fff')));
const cung=(x,y,rx,ry,g,t0,t1,w,xo,mu)=>{let P='';const N=9,G=g*PI/180;for(let i=0;i<=N;i++){const e=i/N,t=(t0+(t1-t0)*e)*PI/180,m=1+(xo||0)*e,u0=rx*m*Math.cos(t),v0=ry*m*Math.sin(t);P+=`${s1(x + u0 * Math.cos(G) - v0 * Math.sin(G))},${s1(y + u0 * Math.sin(G) + v0 * Math.cos(G))},${i && i < N || mu ? s1(w * Math.pow(Math.max(.02, Math.sin(PI * e)), mu || .62)) : 0} `;}return P.trim();};
const saoCon=(x,y,r,m,g)=>manh(TO?.5:.62,()=>{let P='';for(let i=0;i<10;i++){const a=(-90+(g||0)+i*36)*PI/180,e=i%2?r*.52:r*1.2;P+=`${s1(x + e * Math.cos(a))},${s1(y + e * Math.sin(a))}* `;}const h=H(P.trim());return vien(h)+f(h.d,m)+ct(tr(x-r*.22,y-r*.24,r*.17,'#fff'));});
HINH.star[9]=k=>{
const c=SAO[9];MUC=c.k;let s=dia(c.da,c.dv);
if(TO)s+=cat(vongDia(166),f(C('20,150 90,100 160,130 210,90 300,110 390,60 390,20 20,20'),'#4a2a9a','opacity=".6"')+f(C('20,300 90,250 170,290 260,250 390,300 390,400 20,400'),'#6a2f9e','opacity=".55"')+f(C('20,350 110,310 200,340 300,310 390,350 390,400 20,400'),'#a43c9c','opacity=".45"'))
+n('M66,118L92,102L118,108L140,92M306,300L330,288L346,300L336,322L310,320Z','#b9a2ff',2.5,'opacity=".8"')+[[66,118,4],[92,102,3.5],[118,108,4],[140,92,3.5],[306,300,3.5],[330,288,4],[346,300,3.5],[336,322,3.5],[310,320,4],[60,210,3],[104,330,3],[180,360,3],[262,62,3],[348,172,3],[84,70,2.5]].map(p=>tr(p[0],p[1],p[2],'#fff')).join('');
const X=200,Y=234,G=-16,E=[[188,66,2],[172,50.5,1],[155,36.5,0],[140,25,-1]];
const vanh=m=>{const P=E.map(e=>C(tron(0,e[2],e[0],e[1])));return`<path d="${P[0] + P[3]}" fill="${MUC}" fill-rule="evenodd" stroke="${MUC}" stroke-width="${NET * 2}"/>`+m.map((v,i)=>f(P[i]+P[i+1],v,'fill-rule="evenodd"')).join('')+n(P[1]+P[2],MUC,NET*.55);};
const sang=(i,a,b)=>{let P='';for(let j=0;j<=6;j++){const t=(a+(b-a)*j/6)*PI/180,e=E[i],g=E[i+1],k=.34;P+=`${s1((e[0] + (g[0] - e[0]) * k) * Math.cos(t))},${s1(e[2] + (e[1] + (g[1] - e[1]) * k) * Math.sin(t))},${j % 6 ? 2.6 : 0} `;}return f(V(P.trim()),[c.t3,c.u3,c.w3][i]);};
s+=dg('vong',X,Y,bd(0,0,X,Y,1,G,0,()=>vanh([c.t2,c.u2,c.w2])));
s+=cc(200,300,bd(0,0,200,206,1.02,-7,0,()=>thanSao(c,{mieng:'ha',y:-8})),'0 7h.95w1.04 11y-10r-9! 15r8 19y-10r-9 23h.96w1.03r3 29');
s+=dg('vong',X,Y,bd(0,0,X,Y,1,G,0,()=>cat(q('M-240,0L240,0L240,140L-240,140Z'),vanh([c.t1,c.u1,c.w1])+ct(sang(0,172,96)+sang(1,168,104)+sang(2,164,110)+sang(0,60,24)+[[-120,42,3],[-40,58,3.4],[34,46,2.6],[92,48,3.4],[-84,30,2.4],[130,24,2.6],[8,33,2.4]].map(p=>tr(p[0],p[1],p[2],'#fff')).join('')))));
const ht=(x,y,r,a,d,l)=>{const h=H(tron(x,y,r));return{h,ve:()=>khoi(h,a,d,l,r*.55,r*.25)};};
s+=cc(200,212,dg('bay',58,100,nhom([ht(58,100,17,'#4fd39a','#1f8f86','#d2ffe0')])+ct(f(C('48,92 58,88 64,94 56,100 48,98'),'#e9fff0','opacity=".7"'))),'0 10r-10 24r12 38');
const vt=ong(cung(346,302,33,9,-22,-16,196,3.4,0,.1)),vs=ong(cung(346,302,33,9,-22,180,360,3.4,0,.1));
s+=cc(200,212,dg('bay',346,302,f(vs.vien(4),MUC)+f(vs.d,'#ffe08a')+nhom([ht(346,302,18,'#ff8a6a','#d14a63','#ffd2b8')])+f(vt.vien(4),MUC)+f(vt.d,'#ffe08a'),'animation-delay:-1.3s'),'0 12r8 26r-10 38');
return s+ct(lap(122,88,11,'#fff')+lap(370,236,9,'#ffe9a0')+lap(36,272,9,'#ffe9a0')+lap(272,350,10,'#fff'));
};
const TV=SAO[9];
const matTinh=(o)=>{o=o||{};let s='';
if(o.mat==='nham')s+=n(q('M-46,-8Q-32,8 -18,-8M18,-8Q32,8 46,-8'),MUC,6);
else if(o.mat==='cuoi')s+=n(q('M-46,0Q-32,-20 -18,0M18,0Q32,-20 46,0'),MUC,6);
else if(o.mat==='gang')s+=n(q('M-48,-16L-20,-4L-46,6M48,-16L20,-4L46,6'),MUC,6);
else s+=cc(0,-8,matSao(-31,-8,17,25,o.m1||'#6b3fe0',o.m2||'#5fd8ff')+matSao(31,-8,17,25,o.m1||'#6b3fe0',o.m2||'#5fd8ff'),o.nham||'0 12 13h.1 14! 30 31h.1 32! 33h.1 34!');
if(o.mat!=='gang')s+=f(V('-46,-46,0 -34,-51,3.4 -20,-46,0'),o.may||'#c2552f')+f(V('46,-46,0 34,-51,3.4 20,-46,0'),o.may||'#c2552f');
s+=el(-54,20,13,8,o.ma||'#ff6f91',0,'opacity=".75"')+el(54,20,13,8,o.ma||'#ff6f91',0,'opacity=".75"');
return s+(o.mieng==='ha'?f(C('-17,18* 0,23 17,18* 12,36 0,42 -12,36'),MUC)+f(C('-9,34 0,29 9,34 5,38 0,39 -5,38'),'#ff7f9a')+ct(f(C('-12,20 0,24 12,20 10,25 0,28 -10,25'),'#fff')):o.mieng==='hat'?cc(0,28,el(0,28,10,13,MUC)+el(0,34,6,5,'#ff7f9a'),o.kbm||'0h.6 6h1.1 9h.6 14h1.1 20h.6'):o.mieng==='ngu'?el(0,24,5,6,MUC):o.mieng==='meu'?n(q('M-14,28Q-7,20 0,27Q7,20 14,28'),MUC,5.5):n(q('M-15,20Q0,34 15,20'),MUC,5.5));};
const tocSao=(c,k)=>dg('toc',0,-100,bd(0,0,0,0,k||1,0,0,()=>nhom([chi('-2,-96,20 14,-134,20 52,-160,15 98,-162,8 140,-142,0',c.t1,c.t2,c.t3,1),chi('6,-94,18 34,-126,17 74,-140,12 112,-132,6 138,-112,0',c.u1,c.u2,c.u3,1),chi('10,-88,14 44,-108,13 82,-112,8 116,-92,0',c.w1,c.w2,c.w3,1)],.5)));
const thanSao=(c,o)=>{o=o||{};const S=H(saoTron(0,0,134,77,5,-90,.13));return(o.toc===0?'':tocSao({...TV,...c}))+vien(S)+khoi(S,c.a,0,0,0,0,[f(C('60,-150 40,-60 78,-20 62,40 90,130 170,130 170,-150'),c.d)+f(C('-130,60 -60,48 0,62 60,40 140,50 140,160 -130,160'),c.d)+f(C('-130,104 -60,84 10,92 70,66 140,80 140,170 -130,170'),c.e)+ct(f(C('-14,-124 -40,-60 -60,-38 -122,-40 -128,-52 -60,-62 -30,-90 -12,-134'),c.l)+f(C('-118,-26 -74,8 -76,50 -88,104 -98,98 -90,40 -128,-20'),c.l,'opacity=".9"'))])+(o.y?bd(0,0,0,o.y,1,0,0,()=>matTinh(o)):matTinh(o));};
const troiSao=(N,h)=>{let s='';for(let i=0;i<N;i++){const a=(h+i*137.5)*PI/180,r=60+(i*53+h*7)%100;s+=tr(200+r*Math.cos(a),212+r*Math.sin(a),2+i%3*.8,'#fff',i%2?'opacity=".7"':'');}return ct(s);};
const cumBui=(L,m)=>{const R=L.map(p=>H(tron(p[0],p[1],p[2],p[3])));return vien(R)+f(R.map(r=>r.d).join(''),m[1])+f(L.map(p=>C(tron(p[0]-p[2]*.1,p[1]-p[2]*.13,p[2]*.88,(p[3]||p[2])*.87))).join(''),m[0])+ct(L.map(p=>p[4]===0?'':f(V(`${p[0] - p[2] * .7},${p[1] - p[2] * .1},0 ${p[0] - p[2] * .44},${p[1] - p[2] * .58},${p[2] * .09} ${p[0] + p[2] * .1},${p[1] - p[2] * .74},0`),m[2])).join(''));};
HINH.star[0]=k=>{const c=TV;MUC='#1c1440';let s=dia('#2c2560','#8f86d8')+troiSao(9,20);
const xu=(R,d,n0,g)=>{let P='';for(let i=0;i<n0;i++){const w=2*PI/n0,a=g+i*w,r=R+d*(.75+.5*((i*7)%5)/4);P+=`${s1(R * Math.cos(a))},${s1(R * .94 * Math.sin(a))} ${s1(r * Math.cos(a + w * .74))},${s1(r * .94 * Math.sin(a + w * .74))}* `;}return P.trim();};
s+=cc(232,300,bd(0,0,232,226,1,0,0,()=>{const h=H(xu(84,17,14,.1)),T=['#bba9dc','#8371b4','#eee2ff'];
return bd(0,0,12,-26,.58,0,0,()=>tocSao(c))+manh(.85,()=>vien(h))+khoi(h,...T,18,9)+ct(f(C(xu(56,11,12,.5)),'#cbbbe8')+n(q('M44,-58Q62,-52 64,-34M66,20Q70,40 56,52M-8,74Q12,80 28,72M-62,-44Q-54,-60 -38,-66'),T[1],4)+[[60,-8,6],[30,64,5],[-34,66,6],[48,38,4]].map(p=>tr(...p,'#6a59ac')).join('')+[[66,-30,7,'#ffe066'],[12,84,6,'#8fe8ff'],[-52,-62,6,'#ff9fd0']].map(p=>saoCon(...p)).join(''))
+bd(0,0,-14,-6,1.04,-8,0,()=>n(q('M-46,-18L-20,-6L-46,6M44,-18L18,-6L44,6'),MUC,6.5)+ct(el(-50,20,12,8,'#ff7fae',0,'opacity=".75"')+el(46,20,13,8,'#ff7fae',0,'opacity=".75"'))+f(C('-32,18* -12,10 12,18* 8,40 -14,48 -34,38'),MUC)+f(C('-26,38 -12,30 4,36 -2,43 -14,45 -26,42'),'#ff7f9a'));}),'0 6x8r8k1.05 10x14y-6r14k1.1 12x-12y4r-8k.95! 15 24');
s+=cc(186,262,cumBui([[142,268,11],[116,280,16],[92,258,17],[82,292,20]],['#f4ecff','#b9a8e6','#ffffff']),'0 11k.05o0 11.9k.05o0 12.6k1.15o1! 15k1 38');
return s+[[58,220,15,'#ffd644'],[34,262,12,'#ff8fc8'],[38,314,14,'#6fe0ff'],[88,336,12,'#ffb35a'],[100,212,10,'#b9a0ff']].map((p,i)=>{const v=`x${180 - p[0]}y${264 - p[1]}k.2`;return cc(p[0],p[1],saoCon(...p,i*20),`0 10o0${v} 11.5o0${v} 12o1${v}= 16x-6! 24 38`);}).join('');};
HINH.star[1]=k=>{const c=TV;MUC='#2a1250';let s=dia('#30207a','#d79cff')+troiSao(10,70);
const duoi=()=>{const h=H('318,270* 300,296 256,314 204,316 154,302 122,276 110,250 120,228 136,232* 128,212 104,210 88,228 84,246* 68,250 62,272 74,290* 68,308 84,328 106,326* 112,346 144,356 166,342* 182,364 218,366 236,350* 256,364 290,356 302,336* 328,340 346,318 342,296* 362,282 356,256 330,246');return vien(h)+khoi(h,c.t1,c.t2,c.t3,13,8,[0,ct(n(q('M112,326Q104,312 108,300M168,342Q162,330 164,320M236,350Q232,338 236,330M302,336Q296,326 298,318M342,296Q332,292 326,284M74,290Q84,288 90,280'),c.t2,4)+tr(190,330,3.4,'#fff')+tr(272,330,4,'#fff')+tr(92,270,3,'#fff'))]);};
s+=dg('bay',200,230,cc(200,330,bd(0,0,232,196,.58,0,0,()=>tocSao(c))+duoi()+cumBui([[228,272,80,78,0],[158,232,46],[298,226,52],[226,186,58],[150,290,44,44,0]],['#c58aff','#8a4fd8','#f0d8ff'])+ct(tr(316,212,5,'#fff')+tr(142,214,4,'#ffd3ee'))
+bd(0,0,222,242,1.12,-6,0,()=>matTinh({mat:'nham',mieng:'ngu',may:'#7a3cc0'}))+cat('M-40,-40L300,-40L304,288L320,281L336,270L349,256L357,238L440,238L440,440L-40,440Z',duoi()),'0 10h1.035w1.01 20 30h1.035w1.01 40 50h1.035w1.01 60'));
s+=[[322,150,15],[344,114,20],[366,68,26]].map((p,i)=>cc(p[0],p[1],TO?n(q(`M${p[0] - p[2] * .5},${p[1] - p[2] * .45}L${p[0] + p[2] * .5},${p[1] - p[2] * .45}L${p[0] - p[2] * .5},${p[1] + p[2] * .45}L${p[0] + p[2] * .5},${p[1] + p[2] * .45}`),'#ffd3ee',p[2]*.24):'',`0o0k.6 ${4 + i * 5}o0k.6 ${9 + i * 5}o1k1 ${20 + i * 3}o1y-6 ${28 + i * 3}o0y-14 40`)).join('');
return s;};
HINH.star[2]=k=>{const c=TV;MUC='#2c1238';let s=dia('#3a1f5e','#ff9a6a')+troiSao(9,130);
const tay=(g,m)=>bd(0,0,200,216,1,g,0,()=>{const T=ong('0,-40,10 34,-84,28 100,-92,28 150,-36,22 150,36,15 112,86,8 70,112,0');return{T,m};});
const L=[tay(0,['#ff8a4a','#d8503f','#ffd0a0']),tay(120,[c.t1,c.t2,c.t3]),tay(240,['#ffc23a','#ee7f2c','#fff0b0'])];
s+=cc(200,216,dg('xoay',200,216,vien(L.map(t=>t.T))+L.map(t=>(TO?f(t.T.vien(NET*.5),MUC):'')+f(t.T.d,t.m[0])+f(t.T.vach(.5,.5,0,1),t.m[1])+ct(f(t.T.vach(-.5,.2,.06,.9),t.m[2]))).join('')+ct([[66,168,13,'#fff0a0',10],[98,118,9,'#ff9fd0',40],[318,128,12,'#8fe8ff',0],[350,236,9,'#fff0a0',30],[216,372,12,'#ffd644',15],[128,340,9,'#8fe8ff',50]].map(p=>saoCon(...p)).join('')+[[84,226,3.4],[160,84,3],[340,184,3],[286,334,3.4],[176,358,3],[262,98,3]].map(p=>tr(...p,'#fff')).join(''))),'0 8r40 14r130k.92! 18r130k.92 24r360 25r360');
s+=cc(200,216,dg('bom',200,216,(()=>{const h=H(tron(200,216,86));return bd(0,0,206,188,.54,0,0,()=>tocSao(c))+vien(h)+rg('ts',176,186,100,'0:#fff3b0 .5:#ffb84a 1:#f0683c')+khoi(h,u('ts'),'#d8453c','#fff8d8',16,9)+ct(n(q('M126,190Q148,178 176,182M150,158Q170,146 196,150M236,152Q256,158 266,172'),'#fff0b0',5,'opacity=".7"')+f(V('128,256,0 156,284,5 200,295,6.5 244,284,5 272,256,0'),'#ffc08a'));})()+bd(0,0,200,214,1.12,0,0,()=>matTinh({mat:'gang',mieng:'meu',ma:'#ff5a6a'}))+(TO?n(q('M264,164Q272,176 262,182Q254,176 264,164'),'#6fd8ff',4)+f(C('264,162* 273,176 264,184 255,176'),'#8fe8ff'):'')+lat2(()=>cc(128,276,nhom([mon('116,262 126,250 144,250 154,262 152,278 140,288 124,286 114,276','#ffb84a','#e8603c','#fff3b0',5,4,[0,ct(n(q('M136,262L152,264M136,272L151,273'),'#c0452f',3.4))])]),'0 10y-6 10.8x-3y-6 11.6x3y-6 12.4x-3y-6 13.2x3y-6 14y-8 16x-16y6! 20 26'))),'0 8k1.02 10k.9 10.8x-3k.9 11.6x3k.9 12.4x-3k.9 13.2x3k.9 14k.88 16k1.14! 20k1 26');
s+=cc(200,216,ct(tr(200,216,100,'none','stroke="#fff3b0" stroke-width="6"')),'0o0k.8 14o0k.8 15o1k.9 20o0k1.6',1);
return s;};
HINH.star[3]=k=>{const c={a:'#ffe06a',d:'#ffb04a',e:'#ff8a5a',l:'#fffde0'};MUC='#331a4a';let s=dia('#4a3a9a','#ffd890')+troiSao(9,200);
s+=cc(200,180,ct(tr(200,170,112,'#7a62c8','opacity=".75"')+tr(200,170,92,'#ffd98a','opacity=".45"')),'0 10k1.12 20 30k1.12 40');
s+=cc(200,330,dg('dau',200,250,bd(0,0,200,178,.86,0,0,()=>thanSao(c,{nham:'0 14 15h.1 16! 26 27h.1 28!',mieng:'cuoi'})))
+(()=>{const t=H('126,214* 160,236 200,240 242,236 276,214* 300,250 296,300 262,342 200,358 138,342 104,300 100,250'),v1=H('100,250 126,214* 176,244 240,290 268,338 236,352 180,320 124,284'),no0=H(tron(200,252,13));
return vien(t)+khoi(t,'#a8b8ff','#6f78d8','#e8ecff',14,7)+manh(.55,()=>vien(v1))+khoi(v1,'#c4d0ff','#8a94e8','#f4f6ff',9,5)+ct([[128,262],[168,292],[214,316],[252,272],[274,302],[142,318]].map(p=>lap(p[0],p[1],9,'#fff')).join(''))+vien(no0)+khoi(no0,'#ffd644','#ff9d4a','#fff8d0',4,3);})()
+lat2(()=>cc(120,240,nhom([mon('118,238 100,224 90,204 100,192 116,198 130,216 134,232',c.a,c.d,c.l,6,4)]),'0 6r-14 10r10! 14r-14 18r10! 24')),'0 6r-4 14r4 22r-4 30r4 38');
return s+[[70,130,12],[332,120,13],[352,250,9],[56,270,9],[270,64,9]].map((p,i)=>cc(p[0],p[1],lap(p[0],p[1],p[2],'#fff3b0'),`0 ${6 + i * 4}k.4 ${10 + i * 4}k1.5! ${16 + i * 4}`)).join('');};
HINH.star[4]=k=>{const c={a:'#ffd63a',d:'#ffa53a',e:'#f5743c',l:'#fffcd0'};MUC='#3a1a10';let s=dia('#fff0b8','#ffc43a');
if(TO){let a='';for(let i=0;i<16;i++){const q0=i*PI/8,r=.1;a+=`M200,212L${xy(200 + 220 * Math.cos(q0 - r), 212 + 220 * Math.sin(q0 - r))}L${xy(200 + 220 * Math.cos(q0 + r), 212 + 220 * Math.sin(q0 + r))}Z`;}s+=cat(vongDia(166),cc(200,212,f(a,'#ffe07a'),'0 40r22.5='));}
const g={f:'#fff',fd:'#d6dcf0',fl:'#fff'};
s+=cc(200,380,nhom([chi('176,280,13 170,316,12 168,344,11',c.a,c.d,c.l,1),chi('226,280,13 232,316,12 234,344,11',c.a,c.d,c.l,1),mon('182,336 184,360 180,374 138,374 134,358 152,344','#f0474a','#a81f3e','#ffa08a',7,4),mon('220,336 218,360 222,374 264,374 268,358 250,344','#f0474a','#a81f3e','#ffa08a',7,4),mon('136,368 180,368 181,380 134,380','#fff','#d6dcf0',0,4),mon('222,368 266,368 268,380 221,380','#fff','#d6dcf0',0,4)])
+cc(200,340,cc(200,260,lat2(()=>{const T=ong('110,170,11 66,204,11 82,250,11 128,262,11');return vien(T)+f(T.d,c.a)+f(T.vach(.5,.5,0,1),c.d);}),'0')+bd(0,0,200,190,1.04,0,0,()=>thanSao(c,{mieng:'ha'}))
+lat2(()=>nhom([mon('112,250 122,238 142,238 154,250 154,268 140,280 120,278 112,264',g.f,g.fd,0,6,4,[0,ct(n(q('M136,256L152,254M136,266L152,266'),'#a8b0d0',3))]),chi('110,244,4.5 116,278,4.5','#f0474a','#a81f3e','#ffa08a',1)])),'0 8r-5 10r5! 14r-5 16r5! 22'),'0 7h.94w1.04 10y-16h1.04w.98! 13h.95w1.03 16 26');
return s+ct(lap(92,116,13,'#fff')+lap(314,114,13,'#fff')+lap(324,308,10,'#fff')+lap(76,304,10,'#fff'));};
HINH.star[5]=k=>{MUC='#1a1244';let s=dia('#2b2370','#a89cff')+troiSao(8,300);
const R={a:'#ff7a5a',d:'#e0484f',e:'#a82a5a',l:'#ffd8b8',t1:'#ffb03a',t2:'#e0701e',t3:'#fff0b8',u1:'#ff6fa8',u2:'#c23a78',u3:'#ffd0e4',w1:'#ffd84a',w2:'#e89a1e',w3:'#fff8c8'},B={a:'#5fc8ff',d:'#3a8af0',e:'#4a56d0',l:'#e4fbff',t1:'#8b7cff',t2:'#5236c4',t3:'#d5c9ff',u1:'#4fe0e0',u2:'#1f94b8',u3:'#d0ffff',w1:'#b0a0ff',w2:'#7058d0',w3:'#ece6ff'};
s+=dg('vong',200,212,n(q('M60,214Q60,110 200,96Q340,110 340,214Q340,320 200,332Q60,320 60,214Z'),'#fff',3,'opacity=".35" stroke-dasharray="3 14"')+'');
const tayS=(c,a,b,x,y)=>{const T=[ong(a),ong(b)],g=H(tron(x,y,13));return vien([...T,g])+T.map(v=>f(v.d,c.a)+f(v.vach(.5,.5,0,1),c.d)).join('')+khoi(g,'#fff','#cdd5ee',0,4);};
const doi=(c,x,y,r,o,T,kb)=>cc(200,266,T+bd(0,0,x,y,.7,r,0,()=>thanSao(c,o)),kb),W=['#fff','#cdd5ee',0,5,4];
s+=cc(200,212,doi(B,293,214,9,{mieng:'cuoi',may:'#2a3a9a',ma:'#ff9ad0',m1:'#2a3fae'},tayS(B,'256,222,9 232,224,9 218,240,9 210,262,9','330,240,9 350,258,9 364,276,8.5 368,292,8',368,300),'0 8r5 16r-5 24r5 32')
+doi(R,107,176,-9,{mat:'cuoi',mieng:'ha',may:'#8e2048',ma:'#ffb0a0'},tayS(R,'146,190,9 170,200,9 184,226,9 190,260,9','74,206,9 54,222,9 38,240,8.5 32,254,8',32,264),'0 8r-5 16r5 24r-5 32')
+manh(.8,()=>nhom([mon('174,264 180,252 196,250 208,258 208,272 196,282 182,278',...W),mon('228,262 222,250 208,250 194,258 189,266 194,276 208,282 222,278',...W,[0,ct(n(q('M194,264L206,264M195,271L207,271'),'#8f9cc4',3.4))]),mon('186,254 196,247 207,250 205,257 194,260',...W)],.7))
+cc(200,194,dg('tim',200,194,(()=>{const h=H('200,187* 207,178 218,182 216,194 200,208* 184,194 182,182 193,178');return manh(.7,()=>vien(h))+khoi(h,'#ff6f9f','#d83a78','#ffd0e0',5,4);})()),'0 9k1.25! 12 18k1.25! 21 40'),'0 6r-8 16r372! 20r360');
s+=ct(lap(74,300,10,'#ffd0b8')+lap(262,104,11,'#c4f0ff')+lap(306,322,9,'#fff')+lap(196,84,10,'#fff')+lap(140,338,8,'#fff'));
return s;};
HINH.star[6]=k=>{const c={a:'#ffe05a',d:'#ff9d4a',e:'#e8608a',l:'#fffcd8'};MUC='#15104a';let s=dia('#1e2468','#8fb0ff')+troiSao(8,40);
const D=[[196,236],[236,176],[286,152],[340,118],[300,92],[350,62],[262,92],[218,66],[240,118]],noi=[[0,1],[1,2],[2,3],[3,4],[4,5],[4,6],[6,7],[6,8],[8,1],[8,2]];
s+=cc(180,250,dg('dieu',180,250,ct(f(q('M236,176L286,152L340,118L300,92L262,92L240,118Z'),'#8fb0ff','opacity=".22"'))+n(q('M256,262Q264,220 236,176'+noi.slice(1).map(e=>`M${D[e[0]]}L${D[e[1]]}`).join('')),'#bcd4ff',TO?3.6:7)+D.slice(1).map((p,i)=>{const r=[10,10,13,11,9,11,9,9][i],m=i%3===2?'#ff9fd0':i%3?'#8ff0ff':'#ffe98a';return cc(p[0],p[1],saoCon(p[0],p[1],r+4,m,i*30),`0 ${8 + i * 1.5} ${10 + i * 1.5}k1.6! ${14 + i * 1.5}`);}).join('')),'0 8r-7 18r7 28r-7 38');
s+=cc(130,380,nhom([chi('112,330,10 104,356,9.5 100,372,9',c.a,c.d,c.l,1),chi('152,330,10 164,352,9.5 170,370,9',c.a,c.d,c.l,1),mon(tron(94,376,17,9),'#8b6cff','#5236c4','#d5c9ff',4,3),mon(tron(178,374,17,9),'#8b6cff','#5236c4','#d5c9ff',4,3)])
+(()=>{const T=ong('78,240,11 48,262,10 50,294,10'),nm=H(tron(52,300,13));return cc(80,240,vien([T,nm])+f(T.d,c.a)+f(T.vach(.5,.5,0,1),c.d)+khoi(nm,'#fff','#d6dcf0',0,4,0),'0 8r10 18r-14 28r10 38');})()
+(()=>{const T=ong('170,270,10 226,296,10 254,270,10'),nm=H(tron(256,262,14));return cc(180,270,vien([T,nm])+f(T.d,c.a)+f(T.vach(.5,.5,0,1),c.d)+khoi(nm,'#fff','#d6dcf0',0,4,0)+ct(n(q('M248,258L264,256M248,265L264,264'),'#a8b0d0',3)),'0 8r-7 18r7 28r-7 38');})()
+cc(130,320,bd(0,0,132,252,.8,-8,0,()=>thanSao(c,{mieng:'ha'})),'0 8r-4 18r5 28r-4 38'),'0 12y-3 24 36');
return s;};
HINH.star[7]=k=>{MUC='#1d1046';let s=dia('#3a2478','#ffb0dc')+troiSao(8,90)+ct(f('M60,400L150,40L250,40L340,400Z','#ffffff','opacity=".10"'));
const P={v:{a:'#ffd63a',d:'#ffa53a',e:'#f5743c',l:'#fffcd0'},h:{a:'#ff9fd0',d:'#e868a8',e:'#b8408c',l:'#ffe6f4'},l:{a:'#7fd8ff',d:'#3f9af0',e:'#4a62d0',l:'#ecfcff'},t:{a:'#b8a0ff',d:'#8468e0',e:'#5a3cb8',l:'#f0eaff'},x:{a:'#9ff0b0',d:'#4fc890',e:'#2a8f8a',l:'#eefff0'}};
const nho=(x,y,k0,m,r,i)=>cc(x,y+60*k0,bd(0,0,x,y,k0,r,0,()=>thanSao(P[m],{toc:0,mat:i%3?'cuoi':'mo',mieng:'hat',may:P[m].e,kbm:`0h.6 ${5 + i}h1.15 ${9 + i}h.6 ${13 + i}h1.15 ${19 + i}h.6 26`})),`0 ${4 + i % 2 * 4}r-7 ${12 + i % 2 * 4}r7 ${20 + i % 2 * 4}r-7 30`);
s+=[[146,120,.5,'h',-6,0],[254,120,.5,'l',6,1],[74,196,.5,'t',-12,3],[326,196,.5,'x',12,4]].map(p=>nho(...p)).join('');
s+=cc(200,380,cc(272,300,nhom([chi('240,312,0 256,322,9 286,324,8.5 304,302,8',P.v.a,P.v.d,P.v.l,1),mon('292,321* 335,238* 341,241* 300,325*','#fff','#c8cce8',0,1,2),mon(tron(305,298,14),'#fff','#d6dcf0',0,4,[0,ct(n(q('M296,293L309,300M294,300L305,306'),'#8f9cc4',3))]),mon(tron(306,289,9,5),'#fff','#d6dcf0',0,1,2)],.6),'0 5r-26! 9r22! 13r-26! 17r22! 21r-26! 26')+cc(128,300,nhom([chi('160,312,0 144,322,9 114,324,8.5 96,302,8',P.v.a,P.v.d,P.v.l,1),mon(tron(95,297,12),'#fff','#d6dcf0',0,4)]),'0 5r26! 9r-22! 13r26! 17r-22! 21r26! 26')+bd(0,0,200,302,.66,0,0,()=>thanSao(P.v,{mieng:'ha'}))+nhom([mon('200,344 184,334 172,336 172,354 184,356','#f0474a','#a81f3e','#ffa08a',3,3),mon('200,344 216,334 228,336 228,354 216,356','#f0474a','#a81f3e','#ffa08a',3,3),mon(tron(200,345,6),'#f0474a','#a81f3e',0,3,2)]),'0 5r-3 9r3 13r-3 17r3 24');
return s+[[66,112,'#ffd644'],[326,108,'#8ff0ff'],[194,72,'#ff9fd0'],[60,290,'#b8ffcc']].map((p,i)=>cc(p[0],p[1],TO?f(C(tron(p[0],p[1],9,7)),p[2])+n(q(`M${p[0] + 7},${p[1]}L${p[0] + 7},${p[1] - 30}Q${p[0] + 20},${p[1] - 26} ${p[0] + 20},${p[1] - 14}`),p[2],5):'',`0o0y16 ${i * 4}o0y16 ${5 + i * 4}o1y0 ${14 + i * 4}o1y-10x5 ${20 + i * 4}o0y-26 44`)).join('');};
HINH.star[8]=k=>{const c={a:'#fff0a0',d:'#ffb96a',e:'#ff7fae',l:'#ffffff'};MUC='#1e0f48';let s=dia('#241560','#e0a0ff')+troiSao(11,160);
if(TO)s+=cat(vongDia(166),f(C('20,130 100,80 200,120 300,70 390,100 390,20 20,20'),'#4a2a9a','opacity=".5"')+f(C('20,330 120,290 220,330 320,290 390,320 390,400 20,400'),'#7a2f9e','opacity=".5"'));
s+=cc(200,372,(()=>{let s='';
const H3=['#ff7fc0','#c2419c','#ffd3ee'];
s+=nhom([chi('204,270,0 224,292,9 256,316,9 232,338,7.5 212,346,5',c.a,c.d,c.l,1),mon('232,330 218,336 198,348* 204,356 222,354 238,344',...H3,3,2),chi('200,266,0 200,286,10 197,318,9 200,346,7 200,356,6.5',c.a,c.d,c.l,1),mon('191,342 209,342 208,362 203,380 200,387 197,380 192,362',...H3,3,3,[0,ct(n(q('M192,334L208,346M208,334L192,346'),H3[1],3))])]);
s+=dg('vong',200,262,bd(0,0,200,248,1,-7,0,()=>{
const tang=(a,b,y,n0,m)=>{let P='',N='';for(let i=0;i<n0*2;i++){const t=i*PI/n0,u=Math.sin(t),w=.25+.75*Math.abs(u),r=1+(i%2?-.09:.05)*w;P+=`${s1(a * r * Math.cos(t))},${s1(y + b * r * u + (i % 2 ? -4 : 4) * w)} `;if(i%2&&u>.3)N+=`M${s1(a * .55 * Math.cos(t))},${s1(y + b * .55 * u)}L${s1(a * .84 * Math.cos(t))},${s1(y + b * .8 * u)}`;}
const h=H(P.trim());return manh(m===TV.u2?1:.5,()=>vien(h))+khoi(h,...(m===TV.u2?[TV.u1,m,TV.u3]:[TV.t1,m,TV.t3]),0,7,[0,ct(n(q(N),m,4))]);};
const eo=()=>tang(66,22,-20,8,TV.t2);
const cap=()=>{const n=NET;NET=n*.5;const v=nhom([chi('-19,-30,5.4 -10,-25,6 0,-23,6.2 10,-25,6 19,-30,5.4','#ffd95a','#f09a3a','#fff6c0',1)],1);NET=n;return v;};
return tang(160,48,4,12,TV.u2)+tang(114,34,-6,10,TV.t2)+eo()+nhom([mon('-24,-64 0,-70 24,-64 19,-44 16,-26 16,-8 -16,-8 -16,-26 -19,-44',TV.t1,TV.t2,TV.t3,7,5)])
+cat(q('M-100,-27L-18,-27Q0,-17 18,-27L100,-27L100,30L-100,30Z'),eo())+cap()
+ct([[-132,14],[-92,38],[-20,48],[62,44],[122,24],[140,-4],[-142,-6],[-62,14],[44,18],[86,2]].map((p,i)=>tr(p[0],p[1],2.4+i%3,'#fff')).join(''));}));
s+=cc(200,200,dg('dau',200,200,lat2(()=>cc(146,146,nhomTay([chi('166,136,8 142,158,8.5 110,158,8.5 82,136,7.5 68,108,6.5 67,98,6',c.a,c.d,c.l,1),...tayDuoi({f:c.a,fd:c.d,fl:c.l},68,102,.66,-58,0,.72,.9)],'#d9893f'),'0 8r-9 16r-1 24r-9 34'))+bd(0,0,200,124,.7,3,0,()=>thanSao(c,{mat:'cuoi',mieng:'cuoi',may:'#d8608a'}))),'0 8r-8 16r8 24r-8 34');
return s;})(),'0 8r-4 13w.9y-6 15w.3y-10= 17w1y-10! 22r4 34');
return s+ct(lap(58,176,11,'#fff')+lap(342,172,11,'#ffe9a0')+lap(296,334,9,'#fff')+lap(106,334,9,'#ffe9a0'));};
HINH.dragon_d=[];
const HM={
5:{a:'#5a45b5',d:'#33256f',e:'#1f1547',l:'#a996ff',b:'#ff9c5a',bd:'#b8463f',h:'#3b2a55',hd:'#1d1230',hl:'#ff9d5c',m:'#8a34c9',md:'#451a80',ml:'#ff9f63',v:'#ffd23e',k:'#0e0620',g:'#ffd257',gd:'#d98a1e',o:'#ff7a3c'}
};
const vayVang=(c,x,y,k,r)=>bd(0,0,x,y,k,r,0,()=>{const v=H('0,-20* 13,-6 13,8 0,20* -13,8 -13,-6');return manh(.7,()=>vien(v))+khoi(v,c.g,c.gd,'#fff6c2',5,4);}),veSung=(c,L)=>vien(L)+L.map(t=>f(t.d,c.h)+f(t.vach(.5,.5,.04,1),c.hd)+ct(f(t.vach(-.6,.2,.05,.94),c.hl))).join('');
const MIENG='216,204 176,170 120,150 64,144* 98,166 110,198 98,232 66,250* 120,252 184,224';
const chanLien=(c,s,n0,nep,b)=>{const T=ong(s);return f(T.vien(NET,n0,1),MUC)+f(T.d,c.a)+f(T.vach(.6,.4,n0*.8,1),c.d)+ct(f(T.vach(-.52,.2,n0,.92),c.l)+n(vay(T,.1,.8,[-.62,-.2,.2,.62],.085,1.5),c.e,2.6,'opacity=".5"'))+n(O(nep),c.k,4)+chanRong(c,`${b[0]},${b[1]},1 ${b[0]},${b[1] + 1},1`,...b);};
function dauMaLong(c){let s='';
const tren=H('44,132 34,114 44,94 66,86 92,92 116,86 138,64 170,50 208,56 240,82 256,124 250,170 230,204 208,210* 190,188 162,172 128,160 96,150 64,148'),ham=H('210,198* 188,216 156,234 122,246 92,250 68,242* 56,262 72,282 108,290 152,282 194,262 228,232 246,200');
const vayT=H('214,150* 240,118 286,96 338,92* 318,112 330,132* 304,142 308,164* 280,166 272,186* 240,178'),may=H('112,96* 128,64 158,44 196,40 236,20 286,18* 256,46 222,70 184,76 146,88');
s+=vien([vayT])+khoi(vayT,c.m,c.md,0,8)+ct(n(q('M232,152Q270,122 322,100M238,162Q276,146 314,136M242,170Q270,162 296,164'),c.ml,3.5));
s+=vien([tren,ham,may]);
s+=khoi(ham,c.a,c.d,0,10)+f(C('206,206* 184,226 152,244 118,254 88,258 68,244* 62,260 90,270 126,268 166,254 204,232'),c.b)+ct(f(C('62,262 90,270 126,268 166,254 204,232 206,206* 214,222 196,244 160,264 120,278 84,278'),c.bd));
s+=khoi(tren,c.a,c.d,c.l,13,6,[0,f(C('60,150 100,146 136,156 172,170 200,194 208,212 230,206 214,186 180,160 140,144 100,134 60,136'),c.e,'opacity=".5"')]);
const r1='M50,146Q50,170 62,186Q74,166 74,146ZM86,150Q88,164 96,172Q104,162 106,154ZM118,158Q120,170 128,178Q136,170 138,164ZM150,170Q153,180 160,186Q166,180 168,177Z',r2='M66,248Q64,224 74,206Q86,226 88,252ZM100,252Q100,238 108,228Q116,238 118,250ZM132,246Q133,234 140,226Q147,232 150,240Z';
s+=f(q(r1+r2),'#fff8e6',`stroke="${MUC}" stroke-width="${s1(4 * TL)}" stroke-linejoin="round"`);
s+=f(C('40,122 46,104 62,96 80,104 78,120 62,130 48,136'),c.l)+el(58,113,9,6,c.e,-28);
s+=dg('mat',166,107,f(C('126,124* 140,98 170,86 206,92* 190,116 156,128'),MUC)+cat(C('138,118* 150,100 172,93 194,97* 180,112 156,120'),f(C('138,118* 150,100 172,93 194,97* 180,112 156,120'),'#ffef9a')+tr(166,107,13,'#ff8a2b')+el(166,107,4,14,MUC))+tr(160,101,3.4,'#fff'))+ct(f(C('190,103* 210,93 232,86 256,83* 236,96 212,104'),c.o));
s+=khoi(may,c.m,c.md,c.ml,7,5);
s+=vayVang(c,196,66,1,24);
return s+ct(n(q('M108,112Q116,116 124,112M216,140Q226,150 228,164M226,132Q238,144 240,158'),c.e,3.6));}
const duoiChep=c=>{const a=H('10,-9 -18,-22 -50,-52 -86,-64* -84,-34 -72,-16* -56,-10 -40,0* -56,10 -72,18* -82,38 -80,66* -48,52 -18,22 10,9');return{h:a,ve:()=>khoi(a,c.m,c.md,c.ml,8,6,[0,ct(n(q('M0,-4Q-36,-18 -74,-50M-2,-2Q-36,-10 -68,-24M-2,2Q-36,10 -66,26M0,4Q-34,18 -70,52'),c.ml,3.5))])};};
HINH.dragon_d[5]=k=>{
const c=HM[5];MUC=c.k;let s=diaToi('#7a2348','#1c0a2c','#ff9a4a',120,200);
if(TO){let a='';for(let i=0;i<30;i++){const q=i*PI/15,r=i%2?.035:.06,R=i%2?150:210;a+=`M112,196L${xy(112 + R * Math.cos(q - r), 196 + R * Math.sin(q - r))}L${xy(112 + R * Math.cos(q + r), 196 + R * Math.sin(q + r))}Z`;}s+=cat(vongDia(166),f(a,'#ff9a4a','opacity=".2"'));}
s+=bd(200,212,196,210,.86,0,0,()=>{let s='';
s+=cc(112,196,dg('lua',112,196,ct(tr(112,196,104,'#ffb14a','opacity=".28"'))+(()=>{let L='';for(let i=0;i<16;i++){const a=i*PI/8+.1,h=i%2?24:38,p=(r,e)=>xy(112+r*Math.cos(a+e),196+r*Math.sin(a+e));L+=`M${p(74, -.2)}Q${p(86, -.06)} ${p(80 + h, .16)}Q${p(88, .14)} ${p(74, .2)}Z`;}return vien([L])+f(L,'#ffb52e')+ct(f(L,'none','stroke="#ff7a3c" stroke-width="3"'));})()),'0 7 10.5k.93! 13k.98 15.5k.92! 26k.95 34');
s+=bd(228,200,292,194,.92,0,0,()=>vien(H('216,204 176,170 120,150 66,142 40,196 66,250 120,252 184,224'))+f(C('216,204 176,170 120,150 66,142 40,196 66,250 120,252 184,224'),'#3d0a2e')+f(C('206,204 168,190 128,196 104,214 130,226 172,222'),'#ff5f6d'));
s+=tr(112,196,78+(TO?3:5),MUC)+rg('mt',84,170,96,'0:#fffbe0 .45:#ffe06a 1:#ff9a2e')+tr(112,196,78,u('mt'))+f(C('128,122 166,140 188,176 188,216 166,252 128,270 150,240 158,200 150,156'),'#1b0a24')+ct(f(C('128,122 150,156 158,200 150,240 128,270 142,240 148,200 142,156'),'#c2364a'));
const T=ong('292,196,34 346,236,37 352,304,35 296,350,33 216,362,30 140,350,25 84,330,18 48,300,11');
s+=bd(0,0,60,306,.9,42,0,()=>nhom([duoiChep(c)]));
const g0=gai(T,-1,.06,.93,15,x=>24-12*x,1.4);s+=vien([g0,T])+f(g0,c.m)+ct(f(gai(T,-1,.064,.92,15,x=>12-6*x,1.12),c.ml))+thanRong(T,c,0,1,1,.031);
s+=chanLien({...c,h:'#ffcf8a',hd:'#c9622f'},'232,366,10 206,360,22 176,346,24 146,326,17 134,302,12 126,284,11',.5,'196,334 214,344 222,362 216,380',[124,279,.68,172,0]);
s+=cc(330,214,dg('dau',292,194,bd(228,200,292,194,.92,0,0,()=>{const sg=['214,92,15 250,64,16 296,50,13 340,6,0','270,60,11 300,74,9 344,62,0'].map(v=>ong(v)),sg2=['178,64,13 206,32,13 246,10,10 268,-28,0'].map(v=>ong(v)),vs=L=>veSung(c,L);
return vs(sg2)+bui(['236,232,14 268,274,24 288,310,13 322,322,0','250,212,16 306,240,28 336,274,16 366,276,0','252,184,16 312,196,30 340,222,18 370,212,0','248,152,16 310,148,30 342,164,18 372,148,0','238,126,15 296,106,26 336,112,15 368,88,0'],c.m,c.md,c.ml)+vs(sg)+dauMaLong(c)
+soi('46,104,5 24,84,6 2,92,5 -8,72,4 -30,74,0',c.o,5);})),'0 7r5x4 10.5r-7x-9! 13r-3x-5 15.5r-7x-9! 23r-4x-5 32');
return s;});
return s+ct([[42,88,6],[82,58,5],[22,250,5],[196,30,5],[366,340,4]].map(p=>f(q(`M${p[0]},${p[1] - p[2] * 1.7}L${p[0] + p[2]},${p[1]}L${p[0]},${p[1] + p[2] * 1.7}L${p[0] - p[2]},${p[1]}Z`),'#ffb84d')).join(''));
};
const _hm=HM[5];
Object.assign(HM,{
1:{..._hm,a:'#5a5792',d:'#363263',e:'#25214a',l:'#a5a3e6',b:'#ddd8f4',bd:'#a79fd0',k:'#120d28'},
2:{..._hm,a:'#3f4f8e',d:'#232c5c',e:'#161c42',l:'#86b4ee',b:'#9fe6de',bd:'#4b9fae',m:'#6a48c8',md:'#38247e',ml:'#a9a0ff',k:'#080c22'},
3:{..._hm,a:'#4b4aa8',d:'#292864',e:'#1a1946',l:'#9aa8ff',b:'#ffd98a',bd:'#cf8f3e',m:'#6a3fd0',md:'#3a1f86',ml:'#8fe6ff',o:'#8ff0ff',k:'#0a0a24'},
4:{..._hm,a:'#523fa6',d:'#2e2166',e:'#1c1344',l:'#a294ff',b:'#ffbd72',bd:'#c26a45',h:'#ffe07a',hd:'#d9862c',hl:'#fffbd0',m:'#7a34cc',md:'#401a80',ml:'#7fe4ff',o:'#8ff0ff',k:'#0c0622'}
});
const set=(s,w,kb)=>{const T=ong(s.split(' ').map((p,i,L)=>p+','+(i&&i<L.length-1?w:0)+'*').join(' '));return vien(T)+f(T.d,'#ffd23e')+ct(f(T.dai(-.35,.45),'#fffbd0'));};
HINH.dragon_d[1]=k=>{const c=HM[1];MUC=c.k;let s=diaToi('#5b6ab8','#1d1c48','#9aa4ff',270,120);
if(TO)s+=cat(vongDia(166),f('M274,150L314,150L328,330L256,330Z','#7fa6ea')+f('M282,150L294,150L290,330L272,330Z','#e0f0ff','opacity=".6"')+['212,330* 234,220 242,172 254,152 270,148 284,156 278,176 282,200 268,240 270,330*','380,330* 356,220 348,172 334,152 318,148 306,156 312,176 308,200 318,240 316,330*'].map((v,i)=>f(C(v),'#30326f')+f(C(['212,330* 244,190 256,170 262,200 246,250 244,330*','380,330* 350,190 336,170 330,200 344,250 346,330*'][i]),'#23245a')).join('')+tr(96,104,18,'#e8ecff','opacity=".8"')+tr(103,99,16,'#4c57a4'));
s+=ct(manh(.6,()=>bd(76,152,292,152,1.12,0,0,()=>nhom([mon('52,106* 61,106* 61,152* 52,152*','#d8483c','#8e1f34',0,0,2),mon('91,106* 100,106* 100,152* 91,152*','#d8483c','#8e1f34',0,0,2),mon('40,104* 52,108 76,104 100,108 112,104* 104,118 76,114 48,118','#e8a13a','#a8602a','#ffe08a',3,2),mon('48,88* 60,92 76,88 92,92 104,88* 96,102 76,98 56,102','#e8a13a','#a8602a','#ffe08a',3,2)]))));
s+=trongDia(song([[60,314,30],[150,306,30],[262,306,-30],[344,314,-30]],400,'#3a56a8','#223470','#cfe2ff').ve,306);
s+=cc(200,340,bd(200,200,190,210,.98,0,0,()=>{let s='';
const T=ong('128,226,58 190,256,66 252,264,49 300,246,30 332,214,17'),vl=H('146,160* 150,112 184,84* 194,112 224,102* 228,134 256,132* 254,164 280,174* 270,202 284,224* 232,220 186,196');
s+=cc(290,250,nhom([bd(0,0,332,214,.94,132,0,()=>duoiChep(c))],1),'0 8r8 11r-12! 13r7 15r-9 18 30');
s+=vien([vl,T])+khoi(vl,c.m,c.md,c.ml,8,6,[0,ct(n(q('M172,172Q168,130 180,102M202,186Q206,146 220,120M232,200Q240,166 252,146M256,212Q264,194 274,182'),c.ml,4))]);
s+=f(T.d,c.a)+f(T.dai(.2,.5),c.d)+ct(f(T.vach(-.82,.13,.2,.97),c.l)+n(vay(T,.3,.95,[-.74,-.44,-.14,.16],.07,1.6),c.e,3.4))+f(T.dai(.46,1),c.b)+f(T.dai(.76,1),c.bd);
const da=H('58,232 58,192 80,156 122,140 166,152 194,188 198,234 178,276 134,296 90,284 66,262');
s+=khoi(da,c.a,c.d,c.l,14,8,[f(C('50,236 84,226 130,232 176,250 186,280 130,310 60,290'),c.b)])+n(O('166,152 194,188 198,234 178,276 146,294'),MUC,6)+ct(n(O('176,176 186,206 182,240 166,266'),c.e,4));
const mt=(x,a,b,ng)=>el(x,206,a+4,b+4,MUC)+cat(C(tron(x,206,a,b)),el(x,206,a,b,'#fffbe8')+el(x-7,210,a*.56,b*.58,'#ff9a2e')+el(x-7,210,a*.32,b*.36,MUC)+f(q(`M${x - 40},160L${x + 40},160L${x + 40},${206 - 5 * ng}L${x - 40},${206 + 5 * ng}Z`),c.d)+n(q(`M${x - 40},${206 + 5 * ng}L${x + 40},${206 - 5 * ng}`),MUC,6))+tr(x-11,208,3.6,'#fff');
s+=cc(110,206,mt(84,17,23,-1.5)+mt(144,25,25,1.5),'0 6x3 12x3 18x-3 26x-3 30');
s+=el(70,240,9,7,'#ff7f9a',0,'opacity=".7"')+el(156,246,14,8,'#ff7f9a',0,'opacity=".7"');
s+=soi('90,254,3.5 72,266,3.5 60,286,2.5 66,306,0','#ffd2a0',4)+soi('130,254,3.5 146,268,3.5 152,288,2.5 144,306,0','#ffd2a0',4);
s+=cc(108,252,nhom([mon('90,262 98,254 122,254 130,262 126,272 110,277 94,272','#b3aade','#7f76b4','#e4deff',4,3),mon('82,266 84,248 96,238 110,235 124,238 136,248 138,266* 124,256 110,253 96,256*','#cbc4ee','#968dc8','#f0ecff',5,4)]),'0 10h.86 12h1.25w1.08! 16 28');
s+=vayVang(c,106,166,1,-6);
s+=manh(.6,()=>nhom([bd(0,0,152,164,.9,48,0,()=>mon('-32,-8* 32,-8* 32,8* -32,8*','#ffe6cc','#e0a98c','#fff',4,3)),bd(0,0,152,164,.9,-32,0,()=>mon('-32,-8* 32,-8* 32,8* -32,8*','#ffe6cc','#e0a98c','#fff',4,3,[0,ct(f(q('M-9,-9L9,-9L9,9L-9,9Z'),'#fff6ea')+tr(-4,-3,1.6,'#d9907a')+tr(4,-3,1.6,'#d9907a')+tr(-4,4,1.6,'#d9907a')+tr(4,4,1.6,'#d9907a'))]))]));
const v1=H('178,266* 206,262 240,280 264,322* 250,350 200,350 186,322');
s+=cc(182,272,vien(v1)+khoi(v1,c.m,c.md,c.ml,8,5,[0,ct(n(q('M194,276Q220,286 238,302M190,282Q206,296 214,312'),c.ml,3.5))]),'0 10r-10 13r12! 18 30');
return s;}),'0 10h1.03w.98 13h.96w1.03! 18 30');
s+=trongDia(song([[70,344,28],[160,350,30],[252,350,-30],[336,344,-28]],400,'#5b86dc','#36539e','#fff').ve,334);
return s;};
HINH.dragon_d[2]=k=>{const c=HM[2];MUC=c.k;let s=diaToi('#1f6a8a','#071430','#5fd8d0',120,300);
if(TO)s+=cat(vongDia(166),f('M150,30L190,30L110,400L-10,400Z','#7fe0e0','opacity=".10"')+f('M220,30L250,30L330,400L210,400Z','#7fe0e0','opacity=".08"')+f(C('20,240 60,200 84,250 110,300 120,400 20,400'),'#0c2444')+f(C('380,190 340,180 330,240 300,290 290,400 400,400'),'#0c2444'));
const T=ong('190,150,30 262,112,33 318,150,35 312,216,36 250,252,36 178,268,34 142,318,31 190,356,28 254,350,22 302,330,14 338,308,5');
s+=cc(250,250,(()=>{const g0=gai(T,-1,.06,.43,7,x=>25-7*x,1.4);return vien([g0,T])+f(g0,c.m)+ct(f(gai(T,-1,.064,.426,7,x=>13-4*x,1.12),c.ml))+thanRong(T,{...c,e:'none'},0,1,1,.04)+ct(n(vay(T,.05,.96,[-.74,-.38,-.02],.021,1.3),c.e,2.8,'opacity=".6"'))+ct(f(T.vach(-.78,.16,.04,.95),c.l,'opacity=".7"'))+cc(334,310,nhom([bd(0,0,332,311,.7,158,0,()=>duoiChep(c))],1),'0 9r-9 18r8 27r-9 36');})(),'0 9r2x3 18r-2x-3 27r2x3 36');
s+=cc(196,150,dg('dau',190,150,bd(228,200,196,148,.86,-4,0,()=>{const b2={...c,b:'#c6f6ea'};return soi('100,224,2 72,228,5 46,240,5 40,268,4 58,292,0',c.ml,4.5)+veSung({h:'#ffd98a',hd:'#d08a34',hl:'#fff6d0'},['198,126,12 206,100,11 226,78,7 234,48,0','224,126,12 242,106,11 270,92,7 292,66,0'].map(v=>ong(v)))+dauGiao(b2).replace(bui(['104,176,5 116,154,8 134,138,6 150,112,0','94,178,7 80,152,12 88,126,9 80,92,0'],c.m,c.md,c.ml),'')
+vayVang(c,176,124,.8,10);})),'0 8r5x3 13x-8y6r-5! 16x-8y6r-3 22x-6y4r-6 30');
s+=cc(74,300,(()=>{const b=H('52,300 70,284 94,286 106,300* 118,290 116,312 106,302* 94,318 70,318');return ct(tr(58,262,34,'#fff3a0','opacity=".22"')+tr(58,262,20,'#fff3a0','opacity=".4"'))+n(q('M78,286Q80,262 62,262'),MUC,5)+tr(58,263,10,MUC)+tr(58,263,7,'#fff6b0')+vien(b)+khoi(b,'#ff9a5a','#d8543f','#ffd8a0',5,4)+tr(66,298,7,MUC)+tr(66,298,5.4,'#fff')+tr(67,297,2.4,MUC)+n(q('M56,309Q62,304 68,309'),MUC,3);})(),'0 12 13x-2y1 13.6x2 14.2x-2 14.8x2 15.4x-2 16x2 16.6x-2 17.2x-8y4 26x-8y4 32');
s+=ct([[104,214,7],[92,192,5],[110,176,3.5],[300,270,5],[222,304,6],[346,176,5],[356,156,3]].map(p=>cc(p[0],p[1],tr(p[0],p[1],p[2],'none','stroke="#a8f4ea" stroke-width="2.6"')+tr(p[0]-p[2]*.3,p[1]-p[2]*.3,p[2]*.25,'#fff'),'0 14y-12 28y-2 40')).join(''));
return s;};
HINH.dragon_d[3]=k=>{const c=HM[3];MUC=c.k;let s=diaToi('#3f5cc0','#10123a','#8fe0ff',130,110);
if(TO)s+=cat(vongDia(166),f(C('20,120 40,70 90,60 120,30 200,40 250,24 330,50 390,120 390,20 20,20'),'#232a66')+f(C('20,90 60,50 130,40 200,24 300,30 390,70 390,10 20,10'),'#171b4a')+tr(128,158,84,'#aef2ff','opacity=".16"')+tr(128,158,54,'#eaffff','opacity=".22"'));
s+=bd(200,212,206,224,.86,0,0,()=>{let s='';
const T=ong('250,196,33 322,222,36 334,290,36 280,340,35 196,352,32 118,346,26 66,320,17 40,282,10');
s+=cc(220,340,nhom([bd(0,0,40,284,.86,80,0,()=>duoiChep(c))],1)+(()=>{const g0=gai(T,-1,.05,.88,13,x=>26-12*x,1.4);return vien([g0,T])+f(g0,c.m)+ct(f(gai(T,-1,.054,.87,13,x=>13-6*x,1.12),c.ml))+thanRong(T,c,0,1,1,.034);})()
+cc(276,300,ct(n(q('M318,232L330,250L320,262L334,282L318,296L312,316L294,318L280,336L258,330L238,346L216,338L196,350'),'#eaffff',4.5)),'0o0 15o0 15.6o1 16.4o.2 17o1 18o.3 19o1 21o0 40o0',.9),'0 14r-2 15r3! 22r1 34');
s+=cc(250,200,dg('dau',250,196,bd(228,200,250,196,.84,30,0,()=>{const sg=['206,66,12 232,42,12 262,36,0','236,82,11 268,64,11 300,64,0'].map(v=>ong(v));
return bd(0,0,0,0,1,0,0,()=>vien(H(MIENG))+f(C(MIENG),'#2a1450')+f(C('206,204 168,190 128,196 104,214 130,226 172,222'),'#8fe6ff'))
+bui(['246,226,14 280,258,22 300,300,12 330,320,0','252,206,15 310,226,26 344,262,15 378,262,0','250,170,15 314,178,28 346,202,16 382,192,0','236,134,14 298,124,24 340,136,15 376,112,0'],c.m,c.md,c.ml)+veSung(c,sg)
+cc(120,205,bd(0,0,118,206,1.1,-30,0,()=>set('-62,-176 -18,-108 -50,-92 -4,-30 -30,-18 40,40',15)),'0 1o0y-90 12o0y-90 12.6o1y0! 14o1 14.4o.5 14.8o1 20o1 27o1k.9 40')
+dauMaLong(c);})),'0 11r-8 12.6r10x6! 13.2r4 13.8r9 14.4r4 15r8 24r2 34');
s+=['96,128 66,120 74,104 34,92','92,186 58,190 64,206 22,214','290,50 310,36 300,26 330,2'].map((p,i)=>cc(parseFloat(p),parseFloat(p.split(',')[1]),ct((()=>{const T=ong(p.split(' ').map((v,j)=>v+','+[1,8,6,0][j]+'*').join(' '));return f(T.vien(4),MUC)+f(T.d,'#c8f8ff');})()),`0o1 ${3 + i}o.2 ${6 + i}o1 ${12 + i}o.1 13o1k1.4 15o.4 17o1k1.4 24o.3 40`)).join('');
return s;});
return s;};
HINH.dragon_d[4]=k=>{const c=HM[4];MUC=c.k;let s=diaToi('#4a48b0','#120f34','#a89cff',250,130);
if(TO)s+=cat(vongDia(166),f(C('150,20 200,60 260,54 300,84 350,90 400,130 400,20'),'#262560')+f(C('20,330 90,300 150,326 220,306 300,330 400,300 400,400 20,400'),'#1a1a48'));
s+=bd(200,212,194,222,.8,0,0,()=>{let s='';
const mg=(x,y,k0,lat)=>may(x,y,k0,lat,'#5a5fb4','#363a80','#a8b0f4'),cv={...c,h:'#ffcf8a',hd:'#c9622f'};
s+=cc(326,90,set('330,84 312,128 338,132 306,190',9),'0o0 10o0 10.4o1 11o.3 11.4o1 14o0 40o0',1);
s+=cc(210,360,(()=>{let s='';
const T=ong('236,146,28 252,190,34 238,246,39 224,302,38 256,350,34 316,352,28 360,310,21 372,254,14 354,212,8');
s+=cc(362,300,nhom([bd(0,0,354,214,.84,78,0,()=>duoiChep(c))],1),'0 9r-12 18r12 27r-12 36');
s+=cc(206,256,ct(tr(82,236,40,'#8ff0ff','opacity=".28"'))+nhom([chi('216,246,16 176,286,20 144,312,18 122,306,14 108,292,12',c.a,c.d,c.l,1)])+manh(.55,()=>chanRong(cv,'106,290,1 106,291,1',106,290,.66,152,0))+dg('lua',82,236,tr(82,236,25,MUC)+tr(82,236,20,'#5fd2ff')+tr(82,236,13,'#eaffff')+ct(n(q('M62,232L72,238L78,226M98,248L90,240L100,230'),'#fff',3.4))),'0 9r-4 14r8! 18r5 27r-4 36');
const g1=(a,x,y)=>gai(T,-1,.1+a,.3,4,x,y)+gai(T,-1,.6+a,.92,6,x,y),g0=g1(0,x=>27-13*x,1.4);s+=vien([g0,T])+f(g0,c.m)+ct(f(g1(.004,x=>13-6*x,1.12),c.ml))+thanRong(T,c,0,1,1,.034);
s+=cc(200,400,mg(110,388,1.05,0)+mg(306,392,1.1,1),'0 14x5 28x-4 38');
s+=cc(250,236,nhom([chi('244,206,14 256,238,29 282,276,26 288,314,17 282,338,14','#6c5ccc','#4a3aa0','#a79cff',1)])+ct(n(q('M250,262Q262,272 280,268M262,286Q276,294 292,288'),'#4a3aa0',3.6))+manh(.7,()=>chanRong({...cv,a:'#6c5ccc',d:'#4a3aa0'},'280,342,1 280,343,1',280,342,.68,14,0)),'0 9r3 18r-3 27r3 36');
s+=cc(236,156,dg('dau',232,150,bd(228,200,232,142,.82,6,0,()=>{const sg=['196,74 232,58 220,30 272,24 258,-8 326,-38','250,84 292,76 284,50 338,48 390,20'].map(v=>{const P=v.split(' ');return ong(P.map((p,i)=>p+','+[15,14,14,12,10,0].slice(P.length>5?0:1)[i]+'*').join(' '));});
return bui(['236,232,14 268,274,24 288,310,13 322,322,0','250,212,16 306,240,28 336,274,16 366,276,0','252,184,16 312,196,30 340,222,18 370,212,0','248,152,16 310,148,30 342,164,18 372,148,0','238,130,14 296,124,24 336,134,14 368,116,0'],c.m,c.md,c.ml)+veSung(c,sg)
+vien(H(MIENG))+f(C(MIENG),'#2a0f4a')+f(C('206,204 168,190 128,196 112,212 134,226 172,222'),'#ff6f8d')+cc(118,206,tr(110,204,30,'#8ff0ff','opacity=".5"')+tr(110,204,18,'#fff'),'0o0 6o0 13o1k1.5! 16o1k1.2 17o0k.4! 40o0',1)
+dauMaLong(c)+soi('46,104,5 24,84,6 2,92,5 -8,72,4 -30,74,0',c.ml,5);})),'0 8r-5x4 16.5r-7x6 17.5r6x-10! 24r2 34');
return s;})(),'0 9y-5 18y4 27y-5 36');
s+=cc(60,230,set('66,264 48,296 70,300 46,342',7),'0o0 17o0 17.4o1 18o.3 18.4o1 21o0 40o0',1);
return s;});
return s;};
HINH.satan=[];
const ST={
5:{f:'#f0665c',fd:'#b32a45',fl:'#ff9d86',ho:'#ffb199',mo:'#3a0a18',ma:'#ffd23e',may:'#1d0a16',t:'#2b1426',td:'#14070f',tl:'#7a3a5c',a:'#332238',d:'#180d1e',l:'#7d5a86',r:'#e8303c',rd:'#8e1230',rl:'#ff8a70',w:'#fff4ea',wd:'#d8bcc0',g:'#ffce4a',gd:'#cf8420',gl:'#fff2b0',h:'#4b2a3d',hd:'#24111f',hl:'#ff9f6a',c1:['#3b2444','#1d1026','#6d4a7a'],c2:['#5a2340','#2f0f24','#a34a62'],c3:['#8e2540','#520f2a','#e0625c'],k:'#0f0410',gi:'#fff0cf',gid:'#dfb27c'}
};
const sung=(s,c)=>{const T=ong(s);let v='';for(let t=.1;t<.8;t+=.13){const a=T.at(t,-1),b=T.at(t+.035,0),e=T.at(t,1);v+=`M${xy(a[0], a[1])}Q${xy(b[0], b[1])} ${xy(e[0], e[1])}`;}return{h:T,ve:()=>f(T.d,c.h)+f(T.vach(.5,.5,0,1),c.hd)+ct(f(T.vach(-.55,.22,.04,.95),c.hl)+n(v,c.hd,3))};};
const butLong=(x,y,k,r,lat)=>bd(0,0,x,y,k,r,lat,()=>{const h=H('-3,-34* -15,-48 -21,-66* -13,-66* -22,-84 -20,-108 -2,-134 20,-150* 25,-126 22,-108* 15,-106* 21,-90 18,-64 5,-34*');
return vien([h,H('-3,-4* 3,-4* 4,-40* -4,-40*')])+f(q('M-3.5,-40L4,-40L2.5,-4L0,2L-2.5,-4Z'),'#ffce4a')+khoi(h,'#ffffff','#c3c9e6',0,9,4,[0,ct(n(q('M-8,-58L-1,-52M-12,-76L0,-68M-11,-96L2,-86M17,-120L6,-110M15,-84L4,-76M10,-62L3,-56'),'#aab2d6',2.6))])+n(q('M0,-36Q0,-90 16,-140'),'#8a94bf',3);});
HINH.satan[5]=k=>{
const c=ST[5];MUC=c.k;let s=diaToi('#b32c3c','#3a0c20','#ff7a4a',200,150);
if(TO){let a='';for(let i=0;i<26;i++){const q0=i*PI/13,r=.055;a+=`M200,150L${xy(200 + 240 * Math.cos(q0 - r), 150 + 240 * Math.sin(q0 - r))}L${xy(200 + 240 * Math.cos(q0 + r), 150 + 240 * Math.sin(q0 + r))}Z`;}s+=cat(vongDia(166),f(a,'#ff7a4a','opacity=".16"'));}
s+=bd(200,392,200,390,.93,0,0,()=>{let s='';
const T3=['#4c2b4e','#24122c','#a2668c'],m1=['#33193c','#190b20'],m2=['#5c2342','#331026'],canh=lat=>bd(200,0,200,0,1,0,lat,()=>canhGon(222,236,.47,64,0,m1,m2,T3,{n:6})+canhGon(226,224,.5,10,0,m1,m2,T3,{n:7}));
s+=dg('canhT',200,210,canh(1))+dg('canhP',200,210,canh(0));
s+=nhom([mon('128,232 160,212 200,204 240,212 272,232 282,270 282,330 118,330 118,270',c.a,c.d,c.l,13,6),mon('168,206* 232,206* 220,262 200,312* 180,262',c.w,c.wd,0,5),mon('166,262* 200,300* 234,262* 238,330 162,330',c.r,c.rd,c.rl,8,5),
mon('170,204* 146,214 142,246* 160,250 152,262* 194,316* 186,262',c.a,c.d,c.l,6,4),mon('230,204* 254,214 258,246* 240,250 248,262* 206,316* 214,262',c.a,c.d,c.l,6,4),
mon('186,212 214,212 208,228 217,268 200,290* 183,268 192,228',c.r,c.rd,c.rl,6,4)])+tr(200,220,5,c.g);
s+=trongDia(f('M0,300L400,300L400,420L0,420Z','#5b1a2c')+f('M0,318L400,318L400,332L0,332Z','#3a0e1f')+ct(f('M70,344L330,344L330,420L70,420Z','#471324')+n('M70,344L330,344L330,420M70,344L70,420','#d58a34',4))+f('M0,296L400,296L400,318L0,318Z','#a8453a')+ct(f('M0,296L400,296L400,303L0,303Z','#ff9a6a'))+n('M0,296L400,296M0,318L400,318',MUC,6),296);
const gk=H('150,290* 250,290* 255,306 251,334 256,362 250,392* 148,392* 152,362 147,334 151,306');
s+=dg('giay',200,300,vien([gk])+khoi(gk,c.gi,c.gid,'#fffaf0',9,5,[f(q('M146,290L256,290L256,305L146,305Z'),'#ffffff'),ct(n(q('M168,317L234,315M167,329L238,327M167,341L214,339'),'#b0744a',3.6))+n(q('M165,370L202,368'),'#b0744a',3.4)+ct(n(q('M167,363Q173,350 179,360Q183,369 189,358Q193,352 200,361'),c.r,3.6))])+nhom([mon(tron(229,357,14),c.r,c.rd,c.rl,5,3)])+ct(f(q('M229,347L232,354L239,354L233.6,358.4L235.6,366L229,361.6L222.4,366L224.4,358.4L219,354L226,354Z'),'#ffb09a'))+nhom([mon('142,384* 258,384* 264,392 258,401* 142,401* 136,392','#f2d29c','#b98352','#fff0cc',4,3)]));
s+=cc(270,262,(()=>{const F={c:[...'34,-48,3 26,-74,9 34,-100,8 24,-120,0|44,-66,3 42,-98,10 54,-122,8 48,-142,0|58,-92,3 66,-122,10 86,-138,8 88,-158,0|74,-114,3 94,-138,9 116,-144,7 130,-160,0|44,-50,3 66,-66,10 74,-88,8 92,-94,0|58,-72,3 86,-86,10 98,-106,8 118,-108,0|74,-96,3 104,-104,10 120,-120,8 142,-116,0|84,-114,4 112,-128,9 136,-130,6 152,-140,0'.split('|')]};
const but=bd(0,0,244,300,1,0,0,()=>dg('but',40,-60,bui(F.c,'#fbf7ff','#c9bfe0','#ffffff')+ct(n(q('M40,-52Q62,-104 128,-136'),'#8f84b8',3)))+(()=>{const T=ong('0,2,0 6,-8,4.5 40,-54,4 52,-74,2');return vien(T)+f(T.d,c.g)+f(T.vach(.5,.5,0,1),c.gd);})());
return nhom([mon('240,202 272,214 308,238 346,270 358,290 348,305 326,305 304,294 280,270 252,246',c.a,c.d,c.l,8,5,[0,ct(n(q('M322,268Q336,276 344,290'),c.l,3.4))])])+nhomTay([chi('312,274,12 296,262,12 288,258,10',c.f,c.fd,0,1),mon('274,248 292,238 310,244 316,262 308,280 290,287 274,284 266,272',c.f,c.fd,c.fl,7,4,[0,n(q('M270,279Q284,274 296,280'),'#7a1626',3)])],'#7a1626')+but+nhomTay([ngon('284,264 270,266 258,276',6.4,c),ngon('288,248 268,250 257,268',6.8,c)],'#7a1626')+nhom([mon('304,286 300,270 306,252 316,249 324,256 326,272 318,286 310,290',c.w,c.wd,0,5,3)]);})(),'0 8r3 11r-4! 13r2 15r-4! 20r1 28');
s+=cc(176,226,dg('dau',196,214,bd(0,0,200,152,1.14,-7,0,()=>{let s='';
s+=nhom([sung('22,-44,15 66,-48,15.5 102,-78,10.5 100,-124,0',c),bd(0,0,0,0,1,0,1,()=>sung('22,-44,15 66,-48,15.5 102,-78,10.5 100,-124,0',c)),
mon('0,-68 26,-64 46,-44 52,-14 46,16* 40,-6 -40,-6 -46,16* -52,-14 -46,-44 -26,-64',c.t,c.td,c.tl,8,5),
mon('-37,-4* -56,-18 -76,-18* -64,4 -39,18',c.f,c.fd,c.fl,4,3),mon('37,-4* 56,-18 76,-18* 64,4 39,18',c.f,c.fd,c.fl,4,3)]);
s+=manh(.6,()=>vien(H(HMAT)))+matNguoi(c,{mat:'sac',nx:1.5,mayS:'-6,-9,2 -20,-18,4.6 -40,-24,0',mieng:f(C('-15,28* -2,34 12,31 23,20* 19,35 4,42 -9,38'),MUC)+f(q('M5,34L11,32L9,40Z'),'#fff')+ct(f(C('-8,36 4,38 14,34 6,41'),'#ff5a5a'))});
s+=nhom([mon('0,-30* -14,-46 -32,-40 -40,-20 -42,8* -51,-14 -49,-42 -28,-63 0,-69 28,-63 49,-42 51,-14 42,8* 40,-20 32,-40 14,-46',c.t,c.td,c.tl,5,4)])+ct(n(q('M-6,-42Q-20,-58 -38,-48M6,-42Q20,-58 38,-48'),c.tl,3));
s+=tr(20,5,15.5,'rgba(255,240,190,.22)',`stroke="${c.g}" stroke-width="${s1(4.6 * TL)}"`)+ct(n(q('M34,12Q48,34 42,60'),c.g,2.6));
s+=dg('lua',0,-86,manh(.7,()=>vien(H('-50,-78* -58,-98 -52,-114* -42,-104 -34,-124* -22,-104 -12,-134* 2,-110 14,-130* 24,-104 38,-120* 44,-102 54,-112* 58,-96 50,-78* 0,-70')))+f(C('-50,-78* -58,-98 -52,-114* -42,-104 -34,-124* -22,-104 -12,-134* 2,-110 14,-130* 24,-104 38,-120* 44,-102 54,-112* 58,-96 50,-78* 0,-70'),'#ff6a2c')+f(C('-40,-80* -44,-94 -36,-106* -26,-92 -14,-116* 0,-94 14,-112* 26,-92 36,-104* 44,-92 40,-80* 0,-74'),'#ffb52e')+ct(f(C('-26,-80* -26,-90 -14,-100* -2,-86 12,-98* 26,-88 26,-80* 0,-76'),'#fff0a0')));
const vo=s0=>{const T=ong(s0);return{h:T,ve:()=>f(T.d,c.g)+f(T.vach(.5,.5,0,1),c.gd)+ct(f(T.vach(-.4,.26,.05,.95),'#fffbe0'))};};
s+=nhom([vo('-58,-84,5.5 -36,-74,6 -10,-70,6 -3,-70,5'),vo('7,-70,5 14,-70.5,6 40,-75,6 58,-84,5.5')]);
return s;})),'0 9r-3 14r3! 22r2 28r-2 36');
s+=nhom([mon('166,202 134,214 98,248 74,282 80,301 100,306 122,293 146,270 164,250 170,226',c.a,c.d,c.l,9,5,[0,ct(n(q('M92,284Q100,268 116,258'),c.l,3.4))]),mon('126,246 142,228 166,246 154,268 138,264',c.w,c.wd,0,4)])+nhomTay(tayNam(c,169,219,.92,74),'#7a1626');
return s;});
return s+ct([[40,126,5],[364,118,5],[26,250,4],[376,246,5],[104,52,4],[300,44,4]].map(p=>tr(p[0],p[1],p[2],'#ffb04a')).join(''));
};
const _sa=ST[5];
Object.assign(ST,{
1:{..._sa,f:'#ffe6d2',fd:'#eab08f',fl:'#fffaf2',ho:'#ff9d8a',mo:'#b8505a',ma:'#3f8fe0',may:'#a8702e',t:'#ffd873',td:'#dd9a3a',tl:'#fff4c0',a:'#ffffff',d:'#c3cdf0',l:'#ffffff',dd:'#93a2d8',c1:['#ffffff','#c9d4f4','#ffffff'],c2:['#f2f5ff','#b4c2ec','#ffffff'],c3:['#ffeec4','#e6c078','#ffffff'],k:'#23264f'},
2:{..._sa,f:'#ffd9c6',fd:'#dc9a86',fl:'#fff4ea',ho:'#ff8f7a',mo:'#8e3448',ma:'#e8493c',may:'#8a5230',t:'#ffc25a',td:'#c9652e',tl:'#fff0b0',a:'#f2ecf6',d:'#a898c4',l:'#ffffff',dd:'#6a5690',k:'#1f1030'},
3:{..._sa,f:'#f6a48c',fd:'#c65f5a',fl:'#ffd0b8',ho:'#ff7a6a',mo:'#5a1426',t:'#4a2130',td:'#280f1c',tl:'#9a4a5c'},
4:{..._sa,f:'#c8505e',fd:'#7c2142',fl:'#ff9a90',ho:'#e8606a',ma:'#fff0a0',a:'#2c2140',d:'#150e24',l:'#6a5296',h:'#54344a',hl:'#ffb070',k:'#0b0512'}
});
const cungVong=(x,y,a,b,t0,t1,N,w,w1)=>ong(Array.from({length:N+1},(_,i)=>{const t=(t0+(t1-t0)*i/N)*PI/180;return`${s1(x + a * Math.cos(t))},${s1(y + b * Math.sin(t))},${i % N ? w : w1}`;}).join(' '));
const quangVong=(x,y,a,b,r,m)=>bd(x,y,x,y,1,r||0,0,()=>{const T=cungVong(x,y,a,b,90,450,12,5.5,5.5);return vien(T)+f(T.d,m||'#ffce4a')+ct(f(T.vach(-.3,.3,0,1),'#fffbe0'));});
const giayKeo=(c,x,y,k,r,lat)=>bd(0,0,x,y,k,r,lat,()=>nhom([mon('-30,-44* 28,-48* 32,-10 28,44* -28,48* -33,8',c.gi,c.gid,'#fffaf0',5,4,[0,ct(n(q('M-20,-32L16,-34M-21,-20L20,-23M-21,-8L12,-10M-20,4L18,2'),'#b0744a',3.4)+n(q('M-20,28L4,26'),'#b0744a',3))]),mon(tron(14,26,10),c.r,c.rd,c.rl,4,3)]));
HINH.satan[1]=k=>{const c=ST[1];MUC=c.k;let s=dia('#cfe0ff','#ffe39a')+ct(cat(vongDia(166),tr(200,110,118,'#fff6d0','opacity=".7"')+tr(200,110,80,'#fffbe8')));
s+=quaDia(bd(200,212,200,212,.92,0,0,()=>{let s='';const W={w:[c.c1,c.c2,c.c3],a:'#ffffff',d:'#b9c6ee',l:'#ffffff'};
s+=lat2(l=>cc(230,240,dg(l?'canhT':'canhP',230,240,canhLon(W,228,250,.68,-4,0)),'0 12r-7 16r5 20r-5 24r4 36'));
s+=cc(262,300,giayKeo(c,306,300,1.02,15,0)+nhomTay([0,1,2,3].map(i=>ngon(`262,${288 + i * 11} ${280 - i},${285 + i * 11.5} ${296 - i * 2.5},${289 + i * 11}`,6.4,c)),'#c98468'),'0 9r4x4 17r-14x-22~ 28r-14x-22 34');
s+=nhom([mon('232,214 258,216 284,232 306,258 306,276 288,290 262,300 240,296',c.a,c.d,c.l,10,6,[0,ct(n(q('M262,246Q276,256 284,272'),c.dd,3.6))])]);
s+=cc(200,380,nhom([mon('150,220 176,206 200,202 224,206 250,220 262,250 256,292 268,340 296,396* 104,396* 132,340 144,292 138,250',c.a,c.d,c.l,14,7,[0,ct(n(q('M172,310Q162,350 152,392M200,314L200,392M228,310Q240,350 252,392'),c.dd,3.6))]),mon('142,284* 200,294 258,284* 263,303* 200,314 137,303*','#5c98ea','#2f5fb8','#a8d2ff',5,3,[0,ct(n(q('M150,295Q200,306 252,294'),'#2f5fb8',2.6))]),mon('176,206* 200,240 224,206* 214,200 186,200',c.f,c.fd,0,4),mon('163,209* 177,202* 203,240* 197,256*',c.g,c.gd,c.gl,4,3),mon('237,209* 223,202* 197,240* 203,256*',c.g,c.gd,c.gl,4,3)]),'0 12h1.01 24 36');
s+=nhomTay([chi('150,284,9 176,270,9 186,266,8',c.f,c.fd,0,1),...tayDuoi(c,182,268,.86,160,1,.95,1)],'#c98468')+nhom([mon('156,216 134,226 112,258 102,296 112,318 134,318 160,310 184,294* 178,270 166,254* 152,264 158,242',c.a,c.d,c.l,10,6,[0,ct(n(q('M124,296Q128,276 142,262'),c.dd,3.6))]),mon('162,254* 171,250* 184,268 192,291* 183,297* 175,274',c.g,c.gd,c.gl,4,3)]);
s+=cc(200,210,dg('dau',200,214,bd(0,0,200,150,1.12,-5,0,()=>dauNguoi({...c,r:'#eab894'},{mat:'sac',nx:4,mayS:'-7,-14,2 -21,-24,4 -39,-20,0',mieng:n(q('M-12,31Q4,39 19,25'),c.mo,4.4)+ct(n(q('M17,20Q23,22 22,29'),c.fd,3)),
sau:lat2x(()=>chi('-36,-30,14 -47,4,13 -43,38,11 -52,62,0',c.t,c.td,c.tl,1)),
truoc:[...lat2x(()=>mon('4,-66 -26,-64 -48,-42 -52,-8 -44,12* -40,-10 -30,-28 -10,-38 6,-50*',c.t,c.td,c.tl,6,4)),mon('-6,-62* 10,-56 18,-44 12,-31* 4,-40 -8,-44',c.t,c.td,c.tl,4,3)]}))),'0 9r4 17r-9 28r-9 34r2 39');
s+=cc(200,60,dg('bay',200,62,quangVong(192,60,52,15,-5)),'0 12y-6 20y2 34');
return s;}),330);
s+=daNhon(may(92,372,.92,0,'#ffffff','#b9c9f2','#d8e2fb')+may(328,374,.86,1,'#ffffff','#b9c9f2','#d8e2fb')+may(200,398,1.5,0,'#ffffff','#b9c9f2','#d8e2fb'),330);
return s;};
const tayXoe=(c,x,y,k,r,lat)=>bd(0,0,x,y,k,r,lat,()=>[ngon('22,-12 38,-20 50,-29',5.7,c),ngon('26,-4 46,-8 62,-13',6,c),ngon('26,4 46,5 61,4',5.9,c),ngon('22,11 38,17 50,22',5.3,c),ngon('4,8 14,22 24,34',6,c),mon('-8,-9 8,-15 24,-17 32,-6 32,6 25,16 10,16 -8,9',c.f,c.fd,c.fl,6,4,[0,ct(n(q('M10,12Q14,2 24,-2M20,-10Q26,-4 27,4'),c.fd,2.4))])]);
const chanRoi=(c,x,y,r,lat)=>bd(0,0,x,y,1,r,lat,()=>{const b=mon('-8,-14* 8,-14* 9,0 15,15 17,26 8,35 -4,37 -11,30 -10,10',c.f,c.fd,c.fl,5,3),N=[[-5.5,34,6],[2.4,36.8,4.6],[9,35.4,4.1],[14.4,31.4,3.7],[18,26,3.2]].map(p=>H(tron(...p)));
return[...N.map(h=>({h,ve:()=>''})),{h:b.h,ve:()=>b.ve()+N.map(h=>f(h.d,c.f)+n(h.d,c.fd,1.7)).join('')},mon('-14,-12 -11,-18 11,-18 14,-12 11,-6 -11,-6',c.g,c.gd,0,3,3)];});
const vienThan=(x,y,k,r,lat)=>{const n0=NET;NET=n0*1.75;try{return bd(0,0,x,y,k,r,lat,()=>{const L=ong('0,0,15 4,-60,16 44,-116,12 104,-156,8 172,-172,0'),N=TO?9:6;return vien(Array.from({length:N},(_,i)=>{const e=i/(N-1),p=nghich(L.at(.98-.86*e,0));return longVu(p[0],p[1],-34+122*e,150-22*e+26*Math.sin(PI*e),TO?23:32,W0,.3);}),'#ff8a3c');});}finally{NET=n0;}},W0=['#000','#000','#000'];
const manhVong=(t0,t1)=>{const p=(t,r)=>{t*=PI/180;return xy((60+6*r)*Math.cos(t),(21+5.4*r)*Math.sin(t));},m=Math.round((t1-t0)/16),L=r=>Array.from({length:m+1},(_,i)=>p(t0+(t1-t0)*i/m,r)+(i%m?'':'*'));return H([...L(1),p(t1+7,.3)+'*',p(t1-3,-.2)+'*',...L(-1).reverse(),p(t0+5,-.3)+'*',p(t0-5,.3)+'*'].join(' '));};
HINH.satan[2]=k=>{const c=ST[2];MUC=c.k;let s=diaToi('#a8405c','#241038','#ff9a6a',250,110);
if(TO)s+=cat(vongDia(166),f(C('60,400 96,260 180,110 280,0 400,0 380,120 300,260 200,400'),'#ff6a3a','opacity=".32"')+f(C('100,400 140,260 210,130 300,10 360,30 330,140 250,270 170,390'),'#ffb04a','opacity=".38"'));
s+=cc(200,212,bd(200,220,198,204,.78,22,0,()=>{let s='';
const W={w:[['#f4f0fa','#b0a2cc','#ffffff'],['#e0d8ee','#9484b4','#fff'],['#fff','#c8bcdc','#fff']],a:'#fff',d:'#b0a2cc',l:'#fff'},W2={w:[['#4c3050','#2a1834','#ff8a4a'],['#8a3a4a','#4c1a30','#ff9a5a'],['#e0583a','#96283a','#ffc87a']],a:'#5a3654',d:'#2c1836',l:'#ff8a4a'};
s+=cc(228,256,dg('canhP',228,256,canhLon(W,226,258,.66,-4,0)),'0 6r5 12r-5 18r5 24r-5 30')+cc(172,256,dg('canhT',172,256,vienThan(176,254,.67,9,1)+canhLon(W2,176,254,.67,9,1)),'0 6r-5 12r5 18r-5 24r5 30');
s+=cc(200,300,bui(['176,304,8 128,330,13 84,312,12 66,268,9 38,240,0'],c.r,c.rd,c.rl),'0 6r3 12r-3 18r3 24r-3 30');
s+=cc(236,290,nhom([mon('222,272 262,272 298,254 326,222* 326,262 354,256* 330,296 342,316* 296,322 256,320 228,306',c.a,c.d,c.l,9,5,[0,ct(n(q('M250,300Q290,300 318,276M254,312Q284,314 310,308'),c.dd,3.6))])]),'0 6r-5 12r5 18r-5 24r5 30');
s+=cc(188,296,nhom([chi('200,284,8 182,292,20 160,309,23 139,326,20 148,352,15 166,376,11',c.a,c.d,c.l,1),...chanRoi(c,172,384,-32,1)]),'0 6r5 12r-4 18r5 24r-4 30')
+cc(214,296,nhom([chi('212,280,8 219,298,20 228,322,23 244,356,18 257,392,11',c.a,c.d,c.l,1),...chanRoi(c,262,402,-14)]),'0 6r-4 12r5 18r-4 24r5 30');
s+=f(C('168,286* 234,286* 240,306 232,322 214,322 202,315 190,320 168,318 160,304'),c.a)+ct(f(C('166,296* 236,296* 238,310 200,316 164,308'),c.d)+n(q('M202,318Q200,310 194,306'),c.dd,3.4));
s+=nhom([mon('164,230 200,216 236,230 242,258 238,294* 162,294* 158,258',c.a,c.d,c.l,12,6),mon('162,280* 200,290 238,280* 240,297* 200,308 160,297*',c.r,c.rd,c.rl,5,3),mon('178,218* 200,248 222,218* 212,212 188,212',c.f,c.fd,0,4),mon('166,221* 179,214* 203,248* 197,263*',c.g,c.gd,c.gl,4,3),mon('234,221* 221,214* 197,248* 203,263*',c.g,c.gd,c.gl,4,3)]);
s+=cc(200,214,dg('dau',200,216,bd(0,0,200,172,1.02,2,0,()=>dauNguoi(c,{mat:'thuong',nx:2,mayS:'-6,-21,2 -20,-20,3.8 -36,-11,0',mieng:f(C('-8,30 0,27 9,30 10,38 1,44 -8,39'),MUC)+ct(f(C('-5,39 1,36 7,39 1,43'),c.ho))+ct(f(C('-31,14* -26,24 -31,32 -36,24'),'#bfeaff')),
sau:['44,-20,14 64,-42,12 64,-62,6 84,-76,0','-32,-28,20 -58,-60,18 -50,-88,11 -76,-108,0','22,-40,21 42,-76,17 32,-98,9 52,-116,0','-6,-40,25 -20,-78,21 4,-104,12 -10,-128,0'].map(v=>chi(v,c.t,c.td,c.tl,1)),
truoc:lat2x(()=>mon('2,-64 -26,-64 -50,-46 -52,-12 -44,4* -38,-16 -26,-32 -6,-42 6,-54*',c.t,c.td,c.tl,6,4))}))),'0 10r4 18r-3 30');
const tay=(lat,r,kb)=>bd(200,0,200,0,1,0,lat,()=>cc(238,240,nhomTay([chi('288,206,12 286,166,11 280,132,8.5',c.f,c.fd,c.fl,1),...tayXoe(c,280,134,.92,r,1)],'#b86a5c')+nhom([mon('228,226 246,220 260,204 264,178* 286,186 310,176* 312,206 294,236 264,256 240,260 230,248',c.a,c.d,c.l,9,6,[0,ct(n(q('M282,208Q278,226 262,238'),c.dd,3.4))]),mon('262,170* 286,179 312,168* 313,181* 287,192 263,183*',c.g,c.gd,c.gl,4,3)]),kb));
s+=tay(1,74,'0 8r-5 14r8! 20r-4 30')+tay(0,74,'0 8r5 14r-8! 20r4 30');
s+=cc(204,40,dg('bay',204,40,bd(0,0,200,4,1.14,-4,0,()=>{const M=[[104,226,-5,1,-3],[246,336,3,-5,3],[354,440,5,3,3]],cu=g=>M.map(m=>bd(0,0,m[2],m[3],1,m[4],0,()=>g(m))),L=cu(m=>manhVong(m[0],m[1])).concat([92,236,345].map(t=>H(tron(62*Math.cos(t*PI/180),22*Math.sin(t*PI/180),2.6))));return manh(.72,()=>vien(L))+f(L.map(a=>a.d).join(''),c.g)+ct(f(cu(m=>cungVong(0,-1.5,60,21,m[0]+9,m[1]-9,4,1.8,.4).d).join(''),'#fffbe0'));})),'0 8y-2r4 14y-6r-8 20y-6r-4 30');
return s;}),'0 7y-5 14y5 21y-5 28');
return s+[[74,104,40],[330,316,-50]].map((p,i)=>cc(p[0],p[1],bd(0,0,p[0],p[1],.5,p[2],0,()=>{const h=H('0,-26* 12,-10 10,12 0,30* -10,12 -12,-10');return manh(.6,()=>vien(h))+khoi(h,i%2?'#fff':'#4a2c4c',i%2?'#b0a2cc':'#22122c',0,0,4);}),`0 ${12 + i * 2}y-30x${i % 2 ? 10 : -10}r40 40`)).join('')+ct([[120,60,4],[350,130,4],[60,250,4],[236,384,4]].map(p=>tr(p[0],p[1],p[2],'#ffb04a')).join(''));};
const vongTruoc=(x,y,a,b,r)=>bd(x,y,x,y,1,r,0,()=>{const T=cungVong(x,y,a,b,-6,186,6,5.5,5.5);return f(T.vien(NET,0,1),MUC)+f(T.d,'#ffce4a')+ct(f(T.vach(-.3,.3,0,1),'#fffbe0'));});
HINH.satan[3]=k=>{const c=ST[3];MUC=c.k;let s=diaToi('#8e2a4a','#2a0f26','#ffb04a',200,150);
if(TO)s+=cat(vongDia(166),f('M20,20L74,20Q66,150 96,330L20,400Z','#6a1534')+f('M380,20L326,20Q334,150 304,330L380,400Z','#6a1534')+n(q('M44,30Q42,180 60,340M356,30Q358,180 340,340'),'#4a0c26',6));
s+=quaDia(bd(200,212,200,218,.92,0,0,()=>{let s='';
s+=cc(300,300,nhom([chi('301,222,4.500 312,340,4.500 316,404,4','#3a2430','#1c0f18','#8a5a6a',1),mon(tron(300,214,13),c.g,c.gd,c.gl,5,4)]),'0 14r-3 28r2 38');
s+=nhom([mon('140,226 168,210 200,204 232,210 260,226 276,276 280,340 292,400* 108,400* 120,340 124,276',c.a,c.d,c.l,14,7),mon('170,208* 230,208* 224,300 200,342* 176,300',c.w,c.wd,0,5),mon('166,250* 200,292* 234,250* 238,340 218,366 200,350* 182,366 162,340',c.r,c.rd,c.rl,8,5,[0,tr(200,312,4.5,c.g)+tr(200,332,4.5,c.g)])]);
s+=cc(258,226,nhom([mon('300,282 292,268 298,256 316,258 320,272 314,284',c.w,c.wd,0,4)])+nhomTay(tayNam({...c,f:'#fff',fd:'#cfc6dc',fl:0},303,246,.84,2),'#9a8fb0')+nhom([chi('232,216,8 256,234,20 284,284,19 298,296,17 307,276,15',c.a,c.d,c.l,1),mon('288,274 298,263 312,262 323,270 320,279 306,276 294,283',c.w,c.wd,0,3,3)]),'0 14r-3 28r2 38');
s+=cc(144,240,nhom([chi('168,216,8 144,234,20 118,288,18 90,291,14',c.a,c.d,c.l,-1),mon('100,274 86,272 78,288 84,306 100,306',c.w,c.wd,0,4)])
+cc(80,290,bd(0,0,52,258,1,-14,0,()=>nhom([mon('-34,-24* 34,-24* 34,24* -34,24*','#fff8e6','#e0c294','#fff',4,4,[0,ct(n(q('M-26,-16L26,-16L26,16L-26,16Z'),c.g,2.6))+f(C('0,14 -11,8 -12,-3 -6,-9 -5,-16* 3,-8 6,-1 9,-5* 12,5 8,12'),c.r)+f(C('0,11 -5,6 -1,-1 4,5'),c.g)])])),'0 8r4 11r-14! 13r8 15 30')+nhomTay([ngon('78,282 64,274 54,276',6.4,{...c,f:'#fff',fd:'#cfc6dc'}),mon('88,274 74,272 60,284 64,302 86,306 94,292','#fff','#cfc6dc',0,5,4),ngon('78,296 60,294 48,288',6.2,{...c,f:'#fff',fd:'#cfc6dc'}),ngon('80,304 64,304 54,298',5.8,{...c,f:'#fff',fd:'#cfc6dc'})],'#9a8fb0'),'0 8r-6 11r8y-4! 14r3 28r3 36');
s+=nhom([mon('172,206* 146,218 140,250* 160,254 150,268* 190,356 198,344* 180,270',c.a,c.d,c.l,6,4),mon('228,206* 254,218 260,250* 240,254 250,268* 210,356 202,344* 220,270',c.a,c.d,c.l,6,4),mon('200,222 176,212 168,222 176,238 200,230 224,238 232,222 224,212',c.r,c.rd,c.rl,4,3),mon(tron(200,226,7),c.g,c.gd,0,3,2)])+bd(0,0,238,268,.3,10,0,()=>manh(.5,()=>vien(H(tron(0,0,26))))+bongHoa(0,0,1.1,0,'#ff5a6a',c.rd,c.g));
s+=cc(200,210,dg('dau',200,214,bd(0,0,200,158,1.1,5,0,()=>{let s='';
const hq=v=>cc(103,-84,dg('bay',103,-84,v),'0 11r-20 13r18 15r-12 17r8 19r-4 21 34');
s+=hq(quangVong(106,-84,38,13,20))+nhom(lat2x(()=>sung('28,-34,12 74,-30,15 108,-56,12 110,-116,0',c)))+hq(vongTruoc(106,-84,38,13,20));
s+=dauNguoi(c,{mat:'sac',nx:0,mayS:'-7,-11,2 -21,-20,4.4 -40,-24,0',sau:[mon('-37,-4* -58,-18 -74,-16* -62,6 -39,18',c.f,c.fd,c.fl,4,3),mon('37,-4* 58,-18 74,-16* 62,6 39,18',c.f,c.fd,c.fl,4,3)],tai:0,
mieng:f(C('-15,30* 0,35 18,25* 12,39 -4,40'),MUC)+ct(f(q('M-8,33L-3,34L-6,39Z'),'#fff'))+f(V('-3,24,0 -14,20,4 -26,24,2 -32,16,0')+V('3,24,0 14,20,4 26,24,2 32,16,0'),c.t)+f(C('-6,44* 0,47 6,44* 0,64*'),c.t),truoc:lat2x(()=>mon('0,-30* -24,-34 -44,-28 -50,-2 -45,14* -40,-8 -30,-18 -12,-22',c.t,c.td,c.tl,4,3))});
s+=tr(20,5,16,'rgba(255,240,190,.22)',`stroke="${c.g}" stroke-width="${s1(4.6 * TL)}"`)+ct(n(q('M35,11Q50,34 44,62'),c.g,2.6));
s+=cc(0,-36,nhom([mon('-40,-40* -46,-104* -20,-112 20,-112 46,-104* 40,-40*',c.a,c.d,c.l,9,5),mon('-41,-58* 0,-50 41,-58* 40,-36* 0,-30 -40,-36*',c.r,c.rd,c.rl,5,3),mon('-72,-48 -40,-38 0,-34 40,-38 72,-48 74,-36 44,-22 0,-16 -44,-22 -74,-36',c.a,c.d,c.l,6,4)])+bd(0,0,-34,-50,.62,-24,0,()=>butLong(0,34,1,0,0)),'0 8 11y-22x-8r-16! 15y-22x-8r-16 19 30');
return s;})),'0 8r-4 11r6y4! 17r6y4 22 32');
return s;}),320);
return s+ct([[46,130,4],[352,300,4],[60,330,4],[340,60,5]].map(p=>tr(p[0],p[1],p[2],'#ffce4a')).join(''));};
HINH.satan[4]=k=>{const c=ST[4];MUC=c.k;let s=diaToi('#5a2a9a','#0f0720','#ff8a5a',200,230);
if(TO)s+=cat(vongDia(166),dg('xoay',200,212,[0,90,180,270].map(a=>bd(0,0,200,212,1,a,0,()=>f(V('20,0,8 60,50,22 20,120,30 -70,140,24 -150,80,0'),a%180?'#7a3fd0':'#c0426a','opacity=".45"'))).join('')));
s+=bd(200,212,206,222,.86,0,0,()=>{let s='';
s+=cc(200,380,nhom([mon('128,222 170,204 200,200 230,204 272,222 312,290 350,372* 318,366 300,396* 276,374 250,404* 222,380 200,406* 178,380 150,404* 124,374 100,396* 82,366 50,372* 88,290',c.a,c.d,c.l,16,8,[0,ct(n(q('M150,260Q130,320 122,372M250,260Q270,320 278,372M176,300Q172,344 176,378M224,300Q228,344 224,378'),'#0c0616',4))]),mon('172,214* 228,214* 238,300 222,372 200,392* 178,372 162,300','#5a1a3c','#300c24','#a83a5c',7,5),mon('168,262 200,274 232,262 234,280 200,292 166,280',c.g,c.gd,c.gl,4,3)]),'0 12w1.03 24w.99 36');
s+=bd(0,0,200,278,1,0,0,()=>vien(H(tron(0,0,17)))+tr(0,0,17,c.g)+tr(0,0,11,MUC)+f(C('-9,0* 0,-7 9,0* 0,7'),'#ff6a5a')+el(0,0,2.4,6,MUC));
s+=cc(292,270,(()=>{const can=ong('344,398,6 332,250,6 318,58,6'),L=H('328,42* 282,4 206,-8 130,6 70,54 46,116* 86,76 140,48 204,38 268,46 320,76*');return vien([can,L])+f(can.d,'#3a2436')+f(can.vach(.5,.5,0,1),'#1c0f1c')+ct(f(can.vach(-.5,.3,.02,.98),'#8a5a7a'))+khoi(L,c.g,c.gd,0,0,8,[0,f(C('46,116* 70,54 130,6 206,-8 282,4 328,42* 270,14 206,4 134,20 84,60'),'#fffbe0')+ct(n(q('M128,10L138,28L128,54M236,-4L230,14L242,42'),'#8a4a18',3.6))])+nhom([mon('303,48 330,40 338,76 311,86','#5a1a3c','#300c24','#a83a5c',4,3)])+lua(84,42,30,'#ff6a2c','#ffb52e','#fff0a0',0,-22)+lua(166,2,28,'#ff6a2c','#ffb52e','#fff0a0',0,-6);})(),'0 9r5 12r-14! 16r-10 20r2 30');
s+=cc(292,270,nhomTay([chi('322,300,10 328,276,10',c.f,c.fd,0,1),...tayNam(c,331,246,.92,-4)],'#5c1430')+nhom([mon('238,214 262,220 284,246 300,276 312,280 348,276* 350,300 334,326 306,336 276,318 252,286 242,250',c.a,c.d,c.l,10,6,[0,ct(n(q('M298,312Q318,310 330,296'),'#0c0616',3.6))]),mon('308,274 328,268 350,270 354,279 330,281 311,287',c.g,c.gd,c.gl,3,3)]),'0 9r5 12r-14! 16r-10 20r2 30');
s+=cc(108,290,(()=>{const ch=[chi('92,262,7 92,380,7',c.g,c.gd,c.gl,1),mon('96,344* 122,344* 122,354* 112,354* 112,362* 122,362* 122,374* 96,374*',c.g,c.gd,c.gl,3,3),mon('92,196 116,208 124,232 112,254 92,262 72,254 60,232 68,208',c.g,c.gd,c.gl,6,5,[0,tr(92,230,18,MUC)+tr(92,230,14,'#8a3fe0')+tr(88,226,5,'#f0c8ff')]),mon('78,268 106,268 106,280 78,280',c.g,c.gd,c.gl,3,3)];return nhom(ch);})(),'0 12r8 16r-22! 24r6 32');
s+=nhom([mon('154,218 124,234 96,276 74,300* 88,318 118,312 146,288 156,254',c.a,c.d,c.l,10,6,[0,f(C('74,300* 88,318 118,312 108,304 90,296'),c.g)])])+cc(108,290,nhomTay(tayNam(c,92,296,.92,6,1),'#5c1430'),'0 12r8 16r-22! 24r6 32');
s+=cc(200,214,dg('dau',200,216,bd(0,0,196,172,1,-3,0,()=>{let s='';
s+=nhom([...lat2x(()=>sung('24,-50,14 58,-58,14 82,-84,9 78,-116,0',c)),mon('0,-92* 34,-72 60,-34 64,10 56,54 30,66 -30,66 -56,54 -64,10 -60,-34 -34,-72',c.a,c.d,c.l,10,6)]);
s+=f(C('0,-66 30,-52 48,-20 48,18 34,48 0,60 -34,48 -48,18 -48,-20 -30,-52'),'#0a0412');
s+=matNguoi(c,{mat:'sac',nx:0,mayS:'-6,-8,2.4 -20,-17,5 -40,-22,0',mieng:n(q('M-13,33Q0,30 13,33'),c.mo,4.4)});
s+=f(C('0,-66* 30,-54 48,-22 46,4* 30,-22 0,-34 -30,-22 -46,4* -48,-22 -30,-54'),'#0a0412','opacity=".72"')+ct(f(C('30,-46 50,-18 48,18 34,48 0,60 18,40 30,16 34,-10'),'#0a0412','opacity=".45"'));
s+=lat2(()=>ct(tr(-22,2,15,'#ffb04a','opacity=".3"')),0);
s+=nhom([mon('0,-72* 32,-56 52,-22 54,20 40,56* 62,48 66,8 60,-36 34,-74 0,-94* -34,-74 -60,-36 -66,8 -62,48 -40,56* -54,20 -52,-22 -32,-56',c.a,c.d,c.l,6,4)])+ct(n(O('-41,54 -55,20 -53,-22 -33,-56 0,-73* 33,-56 53,-22 55,20 41,54'),c.g,3.6));
return s;})),'0 9r3 12r-7! 18r-5 30');
return s;});
return s+[[60,340,40,0],[340,350,44,1]].map(p=>lua(p[0],p[1],p[2],'#6a2fc0','#b06aff','#f3c8ff',p[3],0)).join('')+ct([[46,180,4],[356,200,4],[70,110,4]].map(p=>tr(p[0],p[1],p[2],'#ff9a6a')).join(''));};
HINH.matu=[];
const MA={
5:{f:'#fbe6e2',fd:'#c9a2bd',fl:'#ffffff',ho:'#e8a0b4',mo:'#7a2c5c',ma:'#5b3a8a',may:'#4a3568',t:'#f3eeff',td:'#a897da',tl:'#ffffff',a:'#3a2466',d:'#1e1140',l:'#8762cf',s:'#d9ccff',sd:'#8d79c9',r:'#c22b7a',rd:'#6d1450',rl:'#ff8fc4',g:'#e9c46a',gd:'#a87a2c',gl:'#fff0b8',b:'#22123f',bl:'#7a4be0',bs:'#0f0720',sg:'#f3b8ff',k:'#0c0518'}
};
const mangBong=(hs,c,k)=>{hs=[].concat(hs);return hs.map(h=>f(h.s?no(h.s,NET*(k||.85)):h.vien(NET*(k||.85)),c.bl)).join('')+hs.map(h=>f(h.d,c.b)).join('');};
const dayTuong=s=>CANH?cat('M-80,-80L480,-80L480,362L-80,362Z',s):cat('M-80,-80L480,-80L480,392L292,392L292,300L-80,300Z'+C(tron(200,206,188,178)),s)+f(cungVong(200,206,188,178,149.4,58.7,7,4.5,0).d,MUC);
HINH.matu[5]=k=>{
const c=MA[5];MUC=c.k;let s=diaToi('#a052e0','#1e0d36','#c98aff',250,120);
if(TO){let a='';for(let i=0;i<22;i++){const g=i*PI/11+.1,e=i%2?.05:.085;a+=`M250,110L${xy(250 + 330 * Math.cos(g - e), 110 + 330 * Math.sin(g - e))}L${xy(250 + 330 * Math.cos(g + e), 110 + 330 * Math.sin(g + e))}Z`;}s+=cat(vongDia(166),f(a,'#e3a6ff','opacity=".17"'))+[[62,150,3],[84,112,2.5],[44,206,2.5],[112,78,3]].map(p=>tr(p[0],p[1],p[2],'#e6c4ff')).join('');}
s+=dayTuong(bd(200,400,190,397,.95,0,0,()=>{let s='';
const B=H('126,410* 88,362 62,308 60,254 88,214 130,202 158,184 164,152 158,108 164,70* 150,48 154,18* 170,40 196,54 218,49 238,46* 230,28 236,10 254,2 272,10 278,28 270,46* 292,49 314,54 340,40 356,18* 360,48 346,70* 360,108 356,152 354,184 380,206 394,250 384,300 352,334 312,346 280,374 250,410*'),tayB=['150,226,8 104,224,20 70,244,20 58,270,15','366,210,8 392,258,21 398,308,20 376,336,18 342,348,14 314,346,8 288,336,0'].map(v=>ong(v)),tram=ong('190,28,0 226,27,4.5 282,20,4.5 320,12,0');
s+=cc(246,390,dg('bong',246,390,mangBong([tram,B,...tayB],c)+ct(cat(B.d,f(C('150,196 176,154 170,106 184,74 222,54 252,52 222,74 196,104 190,150 178,192 130,232 70,280 50,320 40,250 90,204'),'#40246f')+f(C('410,196* 372,216 352,262 344,320 300,392 410,410'),c.bs)))+ct(tr(262,78,22,c.sg,'opacity=".25"'))+f(C('262,58* 270,68 270,84 262,98* 254,84 254,68'),'#ff5fae')+el(262,78,3,10,c.bs)
+dg('mat',262,100,f(C('244,110* 228,86 204,76 178,78* 191,102 218,114'),'#fff')+f(C('280,110* 296,86 320,76 346,78* 333,102 306,114'),'#fff')+ct(f(C('235,105* 224,92 206,84 191,85* 201,98 219,106'),c.sg)+f(C('289,105* 300,92 318,84 333,85* 323,98 305,106'),c.sg))+tr(212,95,5,c.bs)+tr(312,95,5,c.bs))
+f(C('170,112* 198,142 262,154 326,142 354,112* 344,154 310,188 262,199 214,188 180,154'),'#fff')+ct(f(C('177,124* 204,150 262,161 320,150 347,124* 338,156 306,182 262,193 218,182 186,156'),c.sg))+n(q('M193,132L198,170M216,143L221,186M240,149L242,195M262,152L262,198M284,149L282,195M308,143L303,186M331,132L326,170M181,140Q262,198 343,140'),c.bs,TO?4.6:8)),'0 11r-2k1.02 20r2k1.03 30r-1 38');
s+=cc(336,320,dg('sach',336,300,ct(tr(336,280,60,c.sg,'opacity=".2"'))+bd(316,290,328,282,.84,0,0,()=>nhom([mon('244,258* 284,248 316,260* 348,248 390,258* 390,334* 348,322 316,335* 284,322 244,334*',c.r,c.rd,c.rl,6,4)])+nhom([mon('254,254* 286,244 316,258* 316,318* 286,306 254,316*','#fbeed6','#d8bfa0','#ffffff',4,4,[0,n(q('M264,266L304,264M264,279L304,277M264,292L292,290'),'#8a45c9',4)]),mon('316,258* 346,244 378,254* 378,316* 346,306 316,318*','#f3dfc4','#c9a98c',0,7,4,[0,f(C('330,282* 346,270 362,282* 346,294'),c.r)+tr(346,282,4.6,MUC)])]))+tayBongXoe(c,328,335,.62,0,0)+tr(341,344,13,c.b)),'0 10r-3 20r4 32');
s+=bd(200,392,128,402,.98,0,0,()=>{let s='';
s+=lat2(()=>bui(['178,214,16 152,266,22 150,314,15 136,346,9 124,364,0','186,226,16 168,284,20 162,336,13 142,372,0'],c.t,c.td,c.tl));
s+=nhom([mon('160,270 200,262 240,270 256,310 262,356 284,420* 116,420* 138,356 144,310',c.a,c.d,c.l,13,6),mon('188,262* 212,262* 208,300 206,420* 194,420* 192,300',c.s,c.sd,0,5),mon('186,258* 172,268 190,340 198,420* 180,420* 164,340 158,276',c.a,c.d,c.l,6,4),mon('214,258* 228,268 210,340 202,420* 220,420* 236,340 242,276',c.a,c.d,c.l,6,4),
mon('150,322* 200,330 250,322* 254,340* 200,349 146,340*',c.r,c.rd,c.rl,5,3),mon('188,322 200,318 212,322 214,344 200,352 186,344',c.g,c.gd,c.gl,5,3)]);
s+=nhom([mon('162,264 138,274 120,306 112,346 122,378 146,384 162,352 172,300',c.a,c.d,c.l,11,6,[0,f(C('108,356* 122,392 160,390* 162,370 140,374 122,350'),c.s)])]);
s+=bd(200,0,200,0,1,0,1,()=>nhom([mon('116,300* 108,328 118,354* 130,330 132,304',c.d,0,0,3),chi('140,324,8.5 122,320,8.5 104,315,8',c.f,c.fd,0,1)])+nhom([mon('158,266 134,278 116,300* 122,328 118,354* 146,356 164,330 170,296',c.a,c.d,c.l,11,6,[0,f(C('116,300* 122,328 118,354* 134,356 136,328 132,298'),c.s)])])+nhomTay(tayDuoi(c,112,317,.8,190,0,.7,.8),'#8f5f8c')
+cc(92,304,ct(tr(92,276,40,'#f3b8ff','opacity=".22"'))+lua(92,306,78,'#5a1fb0','#b06aff','#ffe0ff',0,0),'0 8k.85 12k1.3! 18k1.15 24k1.28 32'));
s+=nhom([mon('200,282* 172,268 152,238 142,214* 166,230 184,250',c.a,c.d,c.l,5,4),mon('200,282* 228,268 248,238 258,214* 234,230 216,250',c.a,c.d,c.l,5,4)]);
s+=cc(140,262,dg('tayb',140,262,vatVai({...c,b:'#3d2478'},148,261,.74,-12)),'0 10r-3 13r5! 16r-3 20r2 32');
s+=cc(200,268,dg('dau',200,268,bd(0,0,200,210,1.04,3,0,()=>{let s='';
s+=nhom([chi('-44,-86,0 -24,-84,3.6 26,-85,3.8 37,-87,2.4',c.g,c.gd,0,1),mon('0,-108 17,-100 23,-84 16,-66 -16,-66 -23,-84 -17,-100',c.t,c.td,c.tl,6,4),mon('-24,-80* -14,-96* -6,-88 0,-104* 6,-88 14,-96* 24,-80* 20,-62 0,-66 -20,-62','#4a2a86',c.d,c.l,5,4)])+tr(0,-78,5.4,'#ff5fae');
s+=nhom([mon('0,-68 28,-63 48,-42 52,-10 47,22 34,32 -34,32 -47,22 -52,-10 -48,-42 -28,-63',c.t,c.td,c.tl,8,5)]);
s+=manh(.6,()=>vien(H(HMAT)))+matNguoi(c,{mat:'sac',nx:0,mayS:'-6,-10,1.8 -20,-19,4 -39,-21,0',mieng:n(q('M-10,32Q2,39 15,29'),c.mo,3.8)});
s+=cat(C(HMAT),f(C('4,-60* 0,-30 6,-8 0,14 4,34 -2,60* 60,60 60,-60'),'#2b1650','opacity=".93"'))+f(C('5,9* 13,-7 27,-12 43,-16* 36,3 20,14'),'#fff')+f(C('10,8* 17,-3 28,-7 37,-9* 31,2 20,9'),c.sg)+tr(23,1,4.6,'#5a13b8')+f(q('M3,35Q12,36 22,24L18,38L12,35.5L9,42Z'),'#fff');
const m=lat=>[mon('0,-60* -22,-58 -42,-42 -50,-14 -42,10* -38,-14 -26,-32 -8,-44',c.t,c.td,c.tl,5,4),chi('-44,-20,6.5 -49,10,7 -42,42,6 -48,72,4.5 -42,100,0',c.t,c.td,c.tl,1)];
return s+nhom(m(0).concat(bd(0,0,0,0,1,0,1,()=>m(1))));})),'0 12r-4 24r3 36');
return s;});
return s;}));
return s;
};
const _mt5=MA[5];
Object.assign(MA,{
1:{..._mt5,f:'#ffdcc0',fd:'#d99a78',fl:'#fff4e4',ho:'#ff9a80',mo:'#9c4440',ma:'#5a3a2a',may:'#2a1c30',t:'#3a2c4a',td:'#211830',tl:'#7d6a9a',a:'#dfe4f8',d:'#a3a6d4',l:'#ffffff',s:'#5a6ac0',sd:'#38427e',k:'#170c1e',b:'#2a1440',bl:'#8a4fc0'},
2:{..._mt5,f:'#ffe0d0',fd:'#d29c94',ho:'#f0907e',ma:'#7a4ad8',may:'#2c2040',t:'#4a3c6a',td:'#2a2046',tl:'#8d7cc0',a:'#b9b4ea',d:'#7a70bc',l:'#eeeaff',s:'#4a3a9a',sd:'#2c2266',b:'#241046'},
3:{..._mt5,t:'#6f5fb0',td:'#463a84',tl:'#b3a4ea',a:'#efe8ff',d:'#ab98e4',l:'#ffffff',s:'#c22b7a',sd:'#7a1858'},
4:{..._mt5,a:'#e9e2ff',d:'#a996e0',l:'#ffffff',s:'#c22b7a',sd:'#6d1450',b:'#1a0f3c',bl:'#8a5cf4'}
});
const mong=(L,mau)=>f(L.map(t=>t.dai(-1,1,mau?.82:.72,1)).join(''),mau||'#e6d8ff');
const tayBongXoe=(c,x,y,k,r,lat,tr0)=>{const F=bd(0,0,x,y,k,r,lat,()=>['-16,-12,9 -27,-34,8.5 -32,-54,6 -37,-76,0','-5,-18,9.5 -8,-44,9 -9,-66,6.5 -13,-90,0','7,-18,9.5 13,-42,9 17,-62,6.5 17,-86,0','17,-8,9 30,-28,8 39,-46,5.5 43,-66,0','-16,8,9 -34,0,8 -46,-12,5.5 -56,-30,0'].map(v=>ong(v)).concat(H('-22,12 -25,-10 -10,-26 10,-26 25,-10 21,14 0,22')));return mangBong([...(tr0||[]),...F],c,.8)+mong(F.slice(0,5));};
const vatVai=(c,x,y,k,r,lat)=>bd(0,0,x,y,k,r,lat,()=>{const F=['-28,-6,9 -33,12,9.5 -33,32,8.5 -39,58,0','-9,-10,9 -11,12,10 -11,35,9 -15,66,0','10,-10,9 11,12,10 13,35,9 12,66,0','28,-6,8 32,12,9 34,31,8 34,56,0'].map(v=>ong(v));return mangBong([...F,H('-42,10 -38,-12 -20,-25 4,-28 26,-23 38,-8 41,10 20,16 -20,16')],c,.75)+mong(F,'#a35cff')+n(q('M-22,38L-22,14L-19,-10M1,38L0,14L0,-12M23,38L21,14L18,-10'),c.bl,NET*.5);});
const daNhon=(s,y0)=>{if(CANH||!TO)return trongDia(s,y0);const a=Math.asin((y0-212)/170)*180/PI;return cat(vongCat(170),s)+f(cungVong(200,212,171,171,180-a,a,8,4.5,0).d,MUC);};
const dauBong=(c,x,y,k,r,lat,o)=>bd(0,0,x,y,k,r,lat,()=>{o=o||{};const m=o.lon?1.1:1,n1=Math.min(1.6,1/k);
return mangBong([ong((o.cam||'-54,-92')+',0 -20,-88,3.6 30,-82,4 52,-84,0'),H(tron(0,-80,25,21)),...(o.than||[]).map(v=>H(v)),H('0,-66 34,-60 56,-32 60,4 50,40 24,62 -24,62 -50,40 -60,4 -56,-32 -34,-60')],c,n1)
+ct(f(C('-34,-56 -52,-30 -55,2 -46,36 -40,20 -44,-8 -34,-34 -10,-52'),'#4a2c86','opacity=".8"'))
+dg('mat',0,-4,[0,1].map(l=>bd(0,0,0,0,1,0,l,()=>f(C('-9,4* -16,-14 -32,-22 -46,-21* -40,-2 -25,9'),'#fff')+ct(f(C('-15,1* -22,-11 -33,-16 -41,-16* -36,-3 -25,5'),c.sg))+tr(-27+(o.nx||0)*(l?-1:1),-6,4,c.bs))).join(''))
+cc(0,20,bd(0,20,0,20,m,0,0,()=>f(C('-44,10* -26,26 0,31 26,26 44,10* 38,38 20,54 0,57 -20,54 -38,38'),'#fff')+ct(f(C('-41,20* -20,40 0,44 20,40 41,20* 36,40 20,54 0,57 -20,54 -36,40'),c.sg))+n(q('M-30,22L-27,47M-15,28L-14,54M0,30L0,56M15,28L14,54M30,22L27,47M-41,26Q0,60 41,26'),c.bs,TO?3.4*n1:6)),o.kb);});
HINH.matu[1]=k=>{const c=MA[1];MUC=c.k;let s=diaToi('#e0954a','#3a1c48','#ffcf8a',96,220);
if(TO)s+=cat(vongDia(166),tr(96,220,120,'#ffd48a','opacity=".35"')+tr(96,220,76,'#ffe9b0','opacity=".45"')+n('M20,120L380,120M300,20L300,300M120,20L120,120','#8a4a40',4,'opacity=".35"'));
s+=cat(vongDia(TO?166:170),cc(256,340,dg('bong',256,340,dauBong(c,262,160,1.2,7,0,{nx:-4,than:['-92,190* -88,110 -60,72 -20,54 20,54 60,72 88,110 92,190*'],kb:'0 10k.9 14k1.12! 26k1.12 32'})),'0 10 14k1.06r-2 26k1.06r-2 34'));
s+=cc(172,330,(()=>{let s='';
s+=nhom([mon('106,262 140,244 172,238 204,244 238,262 254,330* 90,330*',c.a,c.d,c.l,12,6),mon('150,242* 194,242* 188,268 172,288 156,268',c.f,c.fd,0,4),mon('146,242* 130,252 166,330* 182,330*',c.s,c.sd,0,4),mon('198,242* 214,252 178,330* 162,330*',c.s,c.sd,'#9aa6f0',4,3)]);
s+=cc(172,246,dg('dau',172,246,bd(0,0,172,196,.98,-3,0,()=>dauTien({...c,n:c.s,nd:c.sd,nl:'#9aa6f0'},{bui:1,mat:'thuong',nx:0,mayS:'-9,-24,1.4 -21,-26,3.2 -35,-17,0',mieng:el(0,33,6,7,MUC)}))),'0 9y4 13y4r3 18y-2r-9 26r-9 32');
return s;})(),'0 12y2 22y-1 32');
s+=trongDia(f('M0,318L400,318L400,420L0,420Z','#7a3f2a')+f('M0,318L400,318L400,334L0,334Z','#b0683c')+ct(f('M0,318L400,318L400,323L0,323Z','#e8a865')+n('M40,352L190,352M230,366L360,366','#5a2a20',4))+n('M0,318L400,318M0,334L400,334',MUC,5),318);
s+=bd(96,0,62,0,1,0,0,()=>{
return nhom([mon('60,336 132,336 126,350 66,350',c.g,c.gd,c.gl,4,3),mon('82,262* 88,256 104,256 110,262* 110,338* 82,338*','#fff4dc','#e0b48a','#fff',6,4,[0,ct(f(C('96,258 108,262 108,290 102,298 100,280'),'#fff'))])])+n(q('M96,258L96,246'),MUC,4)+cc(96,250,lua(96,250,46,'#ff8a2b','#ffc53a','#fff8d0',0,0),'0 9 11r14k.8 13r-6k1.15! 15 26r-6 32');});
s+=cc(180,330,dg('sach',180,330,nhom(bd(0,0,178,0,1,0,0,()=>lat2x(()=>[mon('-50,250 -76,258 -98,286 -108,322* -84,338 -54,340* -52,290',c.a,c.d,c.l,9,6,[0,ct(n(q('M-70,274Q-84,290 -88,308'),c.d,4))]),mon('-110,318* -84,332 -52,335* -52,346* -86,345 -113,329*',c.s,c.sd,'#9aa6f0',3,3)]).flat()))+nhom([mon('106,268* 142,258 178,270* 214,258 250,268* 250,340* 214,332 178,344* 142,332 106,340*','#fbeed6','#d8bfa0','#fff',0,0),mon('110,274* 142,266 174,276* 174,348* 142,338 110,346*',c.r,c.rd,c.rl,7,4),mon('182,276* 214,266 246,274* 246,346* 214,338 182,348*',c.r,c.rd,c.rl,7,4,[0,f(C('192,306* 214,290 236,304* 214,322'),c.g)+tr(214,306,9,MUC)+tr(214,306,5,'#ff5fae')+ct(n(q('M214,282L214,276M196,292L191,287M232,290L237,285'),c.g,3.6))])])+ct(n(q('M120,286Q142,278 164,288M120,298Q142,290 164,300M120,310Q142,302 156,308'),c.rd,4)))
+nhomTay([mon('92,300 104,292 114,300 114,328 102,334 90,326',c.f,c.fd,0,4,4),ngon('104,300 118,300 126,302',5.8,c),ngon('104,310 120,311 129,312',5.8,c),ngon('104,321 119,321 126,321',5.6,c)],'#a86a54')+nhomTay([mon('264,300 252,292 242,300 242,328 254,334 266,326',c.f,c.fd,c.fl,4,4),ngon('252,300 238,300 230,302',5.8,c),ngon('252,310 236,311 227,312',5.8,c),ngon('252,321 237,321 230,321',5.6,c)],'#a86a54'),'0 12y3 22y-3 32');
return s;};
HINH.matu[2]=k=>{const c=MA[2];MUC=c.k;let s=diaToi('#6a3fc0','#1a0c38','#c08aff',130,130);
if(TO)s+=cat(vongDia(166),n(q('M60,120Q90,80 140,84Q200,88 220,60M50,170Q80,140 110,150M300,330Q340,300 360,250'),'#a070f0',5,'opacity=".4"'));
s+=daNhon(cc(300,380,dg('bong',300,380,mangBong(H('380,410* 392,330 372,262 340,214 300,190 262,196 236,226 230,280 250,340 262,410*'),c)),'0 12r-2 24r2 36'),300);
s+=quaDia(cc(160,390,(()=>{let s='';
s+=nhom([mon('80,250 116,226 160,216 204,226 240,250 256,310 250,400* 78,400* 80,310',c.a,c.d,c.l,14,7,[0,ct(n(q('M112,290Q100,340 104,392M210,290Q222,340 218,392'),c.d,4))]),mon('138,220* 182,220* 176,248 160,268 144,248',c.f,c.fd,0,4),mon('134,220* 116,232 152,330 176,330 184,312',c.s,c.sd,0,4),mon('186,220* 204,232 166,340 138,340 134,326',c.s,c.sd,'#8f80e0',4,3),mon('82,334* 160,346 252,334* 254,350* 160,362 82,350*',c.r,c.rd,c.rl,4,3)]);
const bit=l=>bd(158,0,158,0,1,0,l,()=>nhomTay(tayDuoi(c,94,206,.92,-80,0,.9,.4),'#b0706a')+nhom([chi('128,250,20 100,264,26 79,250,29 74,228,25 81,206,18',c.a,c.d,c.l,1),mon('62,204* 76,194 96,197 104,204* 98,220* 82,212 66,218*',c.s,c.sd,'#8f80e0',3,2)]));
s+=cc(160,220,dg('dau',160,220,bd(0,0,158,164,1.14,-7,0,()=>dauTien({...c,n:c.s,nd:c.sd,nl:'#8f80e0'},{bui:1,mat:'nham',mayS:'-7,-13,2 -20,-19,3.8 -36,-21,0',mieng:n(q('M-11,35Q0,29 11,35'),c.mo,4)+ct(n(q('M-3,-24L-4,-15M4,-24L3,-15'),c.fd,3)+f(C('38,-34* 45,-22 38,-15 31,-22'),'#8fe0ff',`stroke="${MUC}" stroke-width="2.5"`))})))+bit(0)+bit(1),'0 9r-3 14x-2r3 15x2r-3 16x-2r3 17x2r-3 18 28r-3 36');
return s;})(),'0 12k1.01 24 36'),330);
s+=cc(300,220,dauBong(c,290,142,.98,-14,0,{nx:-8,cam:'-36,-90',kb:'0 8k.8 10k1.1 12k.8 14k1.1 16k.8 18k1.1 24k1 36'}),'0 8x-8r-5 20x-8r-5 28x6r4 38')
+cat(vongDia(174),cc(300,240,dg('tayb',330,260,mangBong(['410,318,30 360,292,23 306,254,17 262,222,13','250,232,8 236,212,7 232,192,4 236,180,0','260,224,8 250,202,7 248,182,4 254,168,0','272,220,8 266,198,7 268,178,4 276,166,0'].map(v=>ong(v)).concat([H(tron(262,226,18))]),c,.8)),'0 8x-8 20x-8 28x6 38'));
return s;};
HINH.matu[3]=k=>{const c=MA[3];MUC=c.k;let s=diaToi('#5a3ab8','#170a34','#d8a4ff',200,110);
if(TO)s+=cat(vongDia(166),tr(200,100,96,'#e4b8ff','opacity=".2"'));
s+=cat(vongDia(TO?166:170),f('M0,206L400,206L400,400L0,400Z','#b9a4ee')+ct(f('M0,300L400,250L400,400L0,400Z','#9479da')+f('M20,400L170,206L214,206L64,400ZM84,400L234,206L250,206L100,400Z','#e6dcff','opacity=".6"')));
const ao=(da,dd)=>nhom([mon('-78,8* -72,-30 -44,-54 0,-62 44,-54 72,-30 78,8*',c.a,c.d,c.l,11,6),mon('-17,-60* 17,-60* 11,-36 0,-20 -11,-36',da||c.f,dd||c.fd,0,4),mon('-19,-61* -34,-54 -8,8* 16,8*',c.s,c.sd,0,4),mon('19,-61* 34,-54 8,8* -16,8*',c.s,c.sd,'#ff8fc4',4,3)]);
s+=cat(vongDia(TO?166:170),cat('M-20,206L420,206L420,440L-20,440Z',lat2(l=>cc(112,290,nhomTay([chi('100,280,9 98,266,8',c.f,c.fd,0,1),...tayXoe(c,98,266,.8,-94,0)],'#a86a7c')+nhom([mon('150,232 162,252 148,292 122,310 94,304 84,276* 98,270 112,274* 124,262 134,242',c.a,c.d,c.l,8,5),mon('82,275* 97,268 113,273* 113,281* 97,277 84,284*',c.s,c.sd,0,3,2)]),l?'0 9y9 10.5y-3! 13y9 14.5y-3! 22 36':'0 9.7y9 11.2y-3! 13.7y9 15.2y-3! 22 36'))));
s+=cat(vongDia(TO?166:170),cat('M-20,206L420,206L420,440L-20,440Z',cc(200,210,bd(0,0,200,212,.84,180,1,()=>ao()+cc(0,-56,bd(0,0,0,-108,1,4,0,()=>dauTien({...c,n:c.s,nd:c.sd,nl:'#ff8fc4'},{bui:1,mat:'thuong',nx:0,mayS:'-6,-14,2 -20,-21,4 -37,-25,0',mieng:n(q('M-10,34Q-4,31 1,34Q6,37 11,33'),c.mo,4.4)})),'0 9r4 12r-5 15r5 18r-5 21 36')),'0 10y-3 14y4 24 36')));
if(TO)s+=cat(vongDia(166),f('M0,206L400,206L400,400L0,400Z','#8f6fe8','opacity=".08"'));
s+=cat('M-80,-80L480,-80L480,206L-80,206Z',cc(200,206,dg('bong',200,206,cc(272,160,tayBongXoe(c,314,92,.62,14,1,[ong('286,150,11 306,124,10 314,96,10')])+nhom([mon('240,152 258,160 272,150 284,132* 302,138 316,152* 306,180 280,198 250,196',c.a,c.d,c.l,8,5),mon('283,130* 301,135 319,150* 314,157* 298,144 280,139*',c.s,c.sd,'#ff8fc4',3,2)]),'0 8r9 11r-9 14r9 17r-9 20r9 23 36')+cc(140,170,tayBongXoe(c,76,153,.6,184,0,[ong('92,118,10 82,134,9.5 77,150,10')])+nhom([mon('166,158 144,146 124,118 102,102 78,105 60,130* 76,143 101,144* 110,140 121,162 140,192 170,200',c.a,c.d,c.l,9,6,[0,ct(n(q('M120,132Q110,125 100,126'),c.d,4))]),mon('58,127* 80,137 104,139* 102,150* 78,149 53,137*',c.s,c.sd,'#ff8fc4',3,2)]),'0 8r-3! 11r1 14r-3! 17r1 20r-3! 23 36')+bd(0,0,200,206,.92,0,0,()=>ao(c.b,c.b))
+dauBong(c,196,98,.86,-4,0,{lon:1,kb:'0 10k.9 14k1.12! 24k1.12 32'})),'0 8r-2 16r2 26r-2 36'));
s+=ct(cat(vongDia(166),n(q('M20,206L380,206'),MUC,13)+n(q('M20,206L380,206'),'#ffd873',6.5)));
return s;};
const tayDo=(c,d)=>{const F=['160,356,11 171,326,10.5 175,304,9.5 173,290,7.5 170,283,2','136,348,11.5 142,310,11 143,282,10 139,265,8 135,257,2','112,346,12 109,302,11.5 111,272,10 116,254,8 121,246,2','92,354,11.5 77,316,11 76,290,10 83,273,8 89,266,2','106,380,17 78,360,14 61,338,12.5 57,320,10 60,308,3'].map(v=>ong(v)),dot=(T,t)=>{const a=T.at(t,-.6),m=T.at(t+.04,0),b=T.at(t,.6);return`M${xy(a[0],a[1])}Q${xy(m[0],m[1])} ${xy(b[0],b[1])}`;};
return mangBong([...F,H('86,354 104,340 130,335 156,342 186,354 199,368 197,386 168,398 124,402 94,392'),ong('130,378,22 96,386,18 58,376,16')],c,.75)+ct(f(F.map(T=>T.vach(-.4,.22,.3,.8)).join('')+C('80,368 100,362 124,376 122,392 102,396 86,386'),d)+f(F.map(T=>T.dai(-.5,.62,.86,.985)).join(''),'#d9c4ff')+n(F.map(T=>dot(T,.4)+dot(T,.64)).join('')+q('M94,358Q130,344 172,360M108,352Q138,366 130,394M136,372Q160,366 184,376'),c.bl,3));};
HINH.matu[4]=k=>{const c=MA[4];MUC=c.k;let s=diaToi('#a04ad8','#260d4a','#f0b8ff',200,260);
if(TO)s+=ct(tr(200,250,90,'#ffd0f4','opacity=".22"')+tr(200,250,60,'#fff0fa','opacity=".3"'));
s+=bd(200,212,200,222,.92,0,0,()=>{let s='';
s+=cc(200,400,(()=>{const cb={...c,b:'#38237c'};let s='';
s+=dg('bong',200,400,mangBong(H('12,330 16,240 58,172 110,140 200,120 290,140 342,172 384,240 388,330 372,388 300,410 200,412 100,410 28,388'),c)+ct([[60,220,2.6],[88,190,2],[340,216,2.6],[312,186,2],[120,176,2.4],[284,170,2.4],[38,270,2]].map(p=>tr(p[0],p[1],p[2],'#e6c4ff')).join(''))+dauBong(c,200,99,1.12,0,0,{lon:1,kb:'0 12k.94 18k1.08 28 38'}));
const ho=C('200,210 290,224 340,264 354,322 336,384 200,400 64,384 46,322 60,264 110,224');
s+=f(ho,'#a868d8')+ct(cat(ho,tr(200,290,118,'#c994f0')+tr(200,284,76,'#ebccff')))+n(ho,c.bl,NET*.85);
s+=lat2(()=>tayDo(cb,'#5f46ba')+f(C('16,330 46,336 66,352* 80,380 72,402* 44,396 26,380'),c.b)+n(q('M52,346Q92,372 72,404'),c.bl,NET*.85))+ct(el(200,366,46,8,'#1a0f3c',0,'opacity=".6"'));
s+=cc(180,350,bd(180,350,200,358,.8,0,0,()=>{const n0=NET;NET=n0*(TO?.8:1);try{let s='';
s+=dg('toc',180,250,bui(['196,232,10 236,238,15 262,268,12 290,270,8 312,250,0','192,246,10 226,262,14 246,296,10 276,302,0'],c.t,c.td,c.tl));
s+=nhom([mon('158,252 180,246 202,252 208,286 222,330 236,354* 204,346 184,356* 162,346 136,354* 146,322 152,286',c.a,c.d,c.l,9,5),mon('172,248* 188,248* 186,300 192,350* 172,350* 176,300',c.s,c.sd,0,4),mon('153,292 180,297 207,292 208,303 180,308 152,303',c.g,c.gd,c.gl,3,2)])+nhomTay([mon('178,277 192,274 204,279 204,292 190,295 178,291',c.f,c.fd,0,4),mon('156,279 170,273 185,276 192,284 186,294 170,297 156,292',c.f,c.fd,0,4,0,[0,n(q('M176,280L189,281M177,286L191,286M175,291L187,291'),'#a86a8a',2.4)])],'#8f5f8c')+nhom([mon('158,250 136,264 128,288 137,302 153,297* 161,273* 161,264',c.a,c.d,c.l,5,4),mon('156,270* 163,273* 157,298* 150,297*',c.s,c.sd,0,2),mon('202,250 224,264 232,288 223,302 207,297* 199,273* 199,264',c.a,c.d,0,5,4),mon('204,270* 197,273* 203,298* 210,297*',c.s,c.sd,0,2)]);
s+=dg('dau',180,250,bd(0,0,180,216,.66,0,0,()=>dauTien({...c,n:'#4a2a86',nd:c.d,nl:c.l},{bui:1,mat:'sac',nx:0,mayS:'-7,-11,1.8 -20,-19,4 -38,-20,0'})));
return s;}finally{NET=n0;}}),'0 12y-3 24y1 36');
return s;})(),'0 12y-5 24y-1 36');
return s;});
return s;};
HINH.fox=[];
const FX={
5:{f:'#ffeadb',fd:'#efb79f',fl:'#fffaf4',ho:'#ff8f86',mo:'#c23a4b',ma:'#f59a1c',may:'#5b2140',t:'#4b2150',td:'#2a1032',tl:'#9a5fa0',a:'#ff8b3d',d:'#cf4a2e',l:'#ffc98a',w:'#fff3e2',wd:'#f1c9ae',r:'#e2314a',rd:'#961a3c',rl:'#ff8d86',g:'#ffd257',gd:'#d08c22',gl:'#fff4bf',k:'#240a22',x:'#55e6ff',xd:'#1f8fd6',xl:'#e2fdff'}
};
const duoiCao=(s,c)=>{const T=ong(s),p=(t,o)=>{const a=T.at(t,o);return xy(a[0],a[1]);};
return{h:T,T,ve:()=>f(T.d,c.a)+f(T.vach(.55,.45,.05,.98),c.d)+f(`M${p(.6, -1)}Q${p(.7, -.95)} ${p(.76, -.6)}Q${p(.7, -.4)} ${p(.64, -.3)}Q${p(.74, -.2)} ${p(.79, .1)}Q${p(.73, .25)} ${p(.67, .4)}Q${p(.75, .5)} ${p(.78, 1)}L${p(.86, 1)}L${p(.86, -1)}Z`,c.w)+f(T.dai(-1.02,1.02,.85,1),c.w)+ct(f(T.vach(.6,.4,.8,1),c.wd)+f(T.vach(-.55,.2,.12,.72),c.l))};};
const quatDuoi=(N,x,y,rx,ry,yc,a0,a1,w,c)=>{const L=[];for(let i=0;i<N;i++){const a=(a0+(a1-a0)*(N===1?.5:i/(N-1)))*PI/180,ex=x+rx*Math.cos(a),ey=yc+ry*Math.sin(a),dx=ex-x,dy=ey-y,sg=Math.cos(a)<-.01?1:Math.cos(a)>.01?-1:.4,P=(t,v)=>`${s1(x + dx * t - dy * v * sg * -1)},${s1(y + dy * t + dx * v * sg * -1)}`;
const D=duoiCao(`${P(0, 0)},8 ${P(.3, .1)},${s1(w * .7)} ${P(.56, .12)},${w} ${P(.76, .06)},${s1(w * .8)} ${P(.92, -.02)},${s1(w * .42)} ${P(1.05, -.06)},0`,c);D.i=i;L.push([Math.abs(a+PI/2),D]);}
return L.sort((p,r)=>r[0]-p[0]).map(p=>p[1]);};
const quat=(x,y,k,r,c)=>bd(0,0,x,y,k,r,0,()=>{const R=96,a0=-148,a1=-32,P=(d,a)=>[d*Math.cos(a*PI/180),d*Math.sin(a*PI/180)],N=8;let g1=[],g2=[],nan='',bong='';
for(let i=0;i<=N;i++){const a=a0+(a1-a0)*i/N,p=P(R+(i%2?-3:3),a),e=P(42,a);g1.push(`${s1(p[0])},${s1(p[1])}*`);g2.unshift(`${s1(e[0])},${s1(e[1])}*`);nan+=`M0,0L${s1(p[0])},${s1(p[1])}`;if(i%2&&i<N){const p2=P(R+3,a+(a1-a0)/N),e2=P(42,a+(a1-a0)/N);bong+=`M${s1(p[0])},${s1(p[1])}L${s1(p2[0])},${s1(p2[1])}L${s1(e2[0])},${s1(e2[1])}L${s1(e[0])},${s1(e[1])}Z`;}}
const giay=H(g1.concat(g2).join(' ')),nan0=H(`-3,6* 3,6* ${s1(P(46, a1)[0])},${s1(P(46, a1)[1])}* ${s1(P(46, a0)[0])},${s1(P(46, a0)[1])}*`);
return vien([giay,nan0])+f(nan0.d,c.gd)+n(q(nan),c.g,5)+khoi(giay,'#fff6ea',0,0,0,0,[0,tr(-20,-70,17,c.r)+ct(f(q(bong),'#e8b9a0','opacity=".5"')+n(q('M70,-40Q46,-58 30,-52Q14,-46 4,-58'),c.t,4)+bongHoa(34,-56,.4,10,'#ff7f98',c.r,c.g)+bongHoa(54,-52,.32,50,'#ff7f98',c.r,c.g)+bongHoa(8,-62,.3,30,'#ff7f98',c.r,c.g))])+n(q(g1.map((p,i)=>(i?'L':'M')+p.replace('*','')).join('')),c.g,5)+tr(0,0,6+(TO?3:4),MUC)+tr(0,0,6,c.g);});
const matGon=m=>{[0,1].forEach(l=>bd(0,0,0,0,1,0,l,()=>{m=m.replace(C('-4,9* -12,-3 -27,-7 -47,-15* -39,2 -31,4 -37,-3* -26,-1 -13,3'),C('-4,9* -12,-3 -27,-7 -47,-15* -37,-4* -26,-1 -13,3')).replace(q('M-30,3L-36,-1M-25,8L-29,12'),q('M-30,3L-33.500,7M-22,9L-25,15'));}));return m;};
HINH.fox[5]=k=>{
const c=FX[5];MUC=c.k;let s=diaToi('#7a2a78','#210c36','#ff9ac2',200,150);
if(TO)s+=tr(200,146,112,'#ffdfae','opacity=".16"')+tr(200,146,88,'#ffdfae','opacity=".2"');
const D=quatDuoi(9,200,340,184,188,246,-192,12,27,c);
if(CD){
const nhip=p=>{const d=p.i-4,a=Math.abs(d),t=a*1.1;return`0 ${4 + t * .5}r${s1(-d * 1.5)}k.985 ${11 + t}r${s1(d * 2.1)}k1.05! ${17 + t}r${s1(d * 1.2)}k1.02 ${24 + t}r${s1(d * 1.9)}k1.04 ${33 + t}r${s1(-d * .7)} ${39 + t}`;};
s+=dg('duoi',200,330,D.map(p=>cc(200,340,vien(p.h),nhip(p))).join('')+manh(.55,()=>D.map(p=>cc(200,340,vien(p.h)+p.ve(),nhip(p))).join('')));
}else s+=nhom(D,.55);
s+=lat2(()=>bui(['176,196,16 150,250,22 142,300,16 132,326,8 122,344,0','184,206,16 166,268,20 158,316,12 148,346,0'],c.t,c.td,c.tl));
s+=nhom([mon('166,240 200,232 234,240 252,270 254,310 284,350 330,378 340,392* 300,398 200,400 100,398 60,392* 70,378 116,350 146,310 148,270',c.r,c.rd,c.rl,13,6,[0,ct(n(q('M150,330Q132,362 126,396M250,330Q268,362 274,396M200,340L200,396'),c.rd,4)+[[134,376],[168,384],[234,382],[266,374]].map(p=>tr(p[0],p[1],5,c.g)+tr(p[0],p[1],2,c.rd)).join(''))]),
mon('184,230 216,230 218,246 200,262 182,246',c.f,c.fd,0,4),mon('172,234* 200,258* 228,234* 246,268 240,306 160,306 154,268','#7c3272','#4f1c52','#b26aa6',9,4),chi('224,230,6 206,262,8.5 172,308,8.5',c.w,c.wd,0,1),chi('176,230,6 194,262,8.5 228,308,8.5',c.w,c.wd,0,-1),
mon('146,292 200,302 254,292 258,326 200,338 142,326',c.g,c.gd,c.gl,8,4,[0,ct(n(q('M144,304Q200,316 256,304M143,316Q200,328 257,316'),c.r,4))])]);
s+=nhom([mon('214,328* 226,338 226,364 214,378* 206,352','#5c1a4c',0,0,3),mon('162,248 140,252 114,280 97,314 88,352* 122,374 170,381 214,378* 219,352 214,328* 190,322 166,304 155,276',c.r,c.rd,c.rl,11,6,[0,f(C('214,328* 219,352 214,378* 198,380 204,352 199,325*'),c.g)+ct(n(q('M150,292Q160,314 180,324M128,330Q152,350 178,352'),c.rd,4))])]);
s+=cc(200,240,dg('dau',200,236,bd(0,0,200,170,1.12,-4,0,()=>{let s='';
const tai=lat=>bd(0,0,0,0,1,0,lat,()=>mon('-14,-54* -34,-92 -58,-112* -66,-72 -50,-28*',c.a,c.d,c.l,6,5,[0,f(C('-58,-112* -64,-88 -58,-86 -48,-94 -42,-98'),c.t)+f(C('-24,-52* -40,-78 -52,-90* -56,-66 -46,-38*'),c.w)]));
s+=cc(0,-50,dg('tai',0,-50,nhom([tai(0),tai(1)])),'0 11 12.5r-3h.94 14r3 15.5r-2h.96 17');
s+=nhom([mon('0,-68 28,-63 48,-42 52,-10 47,24 34,34 -34,34 -47,24 -52,-10 -48,-42 -28,-63',c.t,c.td,c.tl,8,5)]);
s+=manh(.6,()=>vien(H(HMAT)))+matGon(matNguoi(c,{mat:'lim',nx:-3,mayS:'-9,-19,1.4 -24,-29,3 -43,-26,0',mieng:' ',nhay:'0 17 18.4h.1 18.5h.1o0 22h.1o0 22.1h.1 23.5'}));
s+=cc(24,4,n(q('M8,8Q23,-11 41,5M41,5L49,1M34,-2L41,-8'),MUC,5),'0 18.4 18.5o1 22o1 22.1',1);
s+=cc(0,32,f(C('-15,29* -6,30 0,28 7,29 19,22* 12,36 2,42 -8,38'),'#7d1734')+f(C('-15,29* -6,30 0,28 7,29 19,22* 9,32 0,33 -8,32'),c.mo)+f(q('M8,31L13.5,28L12.5,36Z'),'#fff')+f(C('-7,37* 0,38.5 7,37* 3,42 -3,42'),'#ff7d8a'),'0 5.9 6o1 32.5o1 32.6',1);
s+=lat2(()=>f(C('-18,20* -27,14 -38,14* -31,20'),c.r),0)+f(C('0,-32* 7,-22 5,-14 0,-9* -5,-14 -7,-22'),c.r)+ct(tr(0,-17,2,'#ffd257'));
const m=lat=>[mon('2,-62* -20,-60 -42,-44 -50,-16 -45,8* -38,-14 -28,-28 -14,-34 0,-46',c.t,c.td,c.tl,5,4),chi('-45,-16,6 -50,14,7 -43,46,6 -49,78,4.5 -44,108,0',c.t,c.td,c.tl,1)];
s+=nhom(m(0).concat(bd(0,0,0,0,1,0,1,()=>m(1))));
s+=manh(.6,()=>nhom([chi('40,-56,2.4 62,-44,2.6 72,-14,2.4',c.g,c.gd,0,1),chi('46,-58,2.4 74,-52,2.6 88,-28,2.4',c.g,c.gd,0,1),mon(tron(72,-8,5.5),'#ff5a6a',c.rd,0,3),mon(tron(89,-22,5.5),'#ff5a6a',c.rd,0,3)]))+bd(0,0,40,-56,1,0,0,()=>vien(H(tron(0,0,17)))+bongHoa(0,0,.78,0,'#ff5a6a',c.rd,c.g));
return s;})),'0 4r3y3 7r3y3 12.5x-4r-9! 26x-4r-8 31.5r3y2 34r2y1 39');
s+=cc(222,318,nhom([chi('272,338,9 246,328,8 224,322,7.5',c.f,c.fd,c.fl,1)]),'0 4x-4y-30r3 7x-4y-32r3 12.5x18y14r-6~ 19x18y12r-8 26x18y14r-6 31x-4y-32r3 34x-4y-30r2 39');
s+=cc(240,256,nhom([mon('238,248 260,252 286,280 304,316 314,354* 288,374 250,378* 242,350 238,326 234,298* 248,292 244,272',c.r,c.rd,c.rl,11,6,[0,f(C('234,298* 238,326 242,350 250,378* 266,377 256,348 250,322 249,294'),c.g)]),mon('234,298* 233,316 237,346 250,378* 243,350 239,326','#5c1a4c',0,0,3)]),'0 4r3 7r3 12r-5! 26r-4 31r2 38');
s+=cc(222,318,dg('quat',214,312,quat(212,314,.98,-9,c))+nhomTay(tayNam({...c,fl:0},213,317,.64,-9,0,1),'#b5697c'),'0 4x-4y-30r3 7x-4y-32r3 12.5x20y14r58~ 19x20y12r52 26x20y14r56 31x-4y-32r3 34x-4y-30r2 39');
s+=ct([[276,240,78,-120,200,1],[286,262,92,-44,-160,.8],[262,236,36,-196,120,.9],[290,282,84,30,220,.75],[120,250,-84,-92,-200,.85],[130,236,-40,-178,260,.7]].map((p,i)=>cc(p[0],p[1],canhHoa(p[0],p[1],p[5]*1.25,i*50,i%2?'#ffb3c6':'#ff7f98',c.r),`0 ${8 + i * .4}k.5 ${11 + i * .4}o1x${s1(p[2] * .4)}y${s1(p[3] * .5)}r${p[4] / 2}! ${25 + i}k.8x${p[2]}y${p[3]}r${p[4]}`,1)).join(''));
const hh=(x,y,h,l,d)=>cc(x,y,dg('bay',x,y,lua(x,y,h,c.xd,c.x,c.xl,l),`animation-delay:-${d}s`),'0 6k.8 12.5k1.45y-4! 26k1.25y-2 34');
return s+hh(58,330,42,0,0)+hh(346,338,42,1,.8)+ct([[112,40,.7,30],[300,54,.7,100],[24,262,.7,60],[380,268,.7,10]].map(p=>canhHoa(p[0],p[1],p[2],p[3],'#ff7f98',c.r)).join(''));
};
const _fx=FX[5];
Object.assign(FX,{
1:{..._fx,a:'#ff9a4a',d:'#dc5c30',l:'#ffd3a0',k:'#3a1420'},
2:{..._fx,a:'#ff8f45',d:'#d4502f',l:'#ffcb95',k:'#2c1024'},
3:{..._fx,a:'#f9803e',d:'#c4442f',l:'#ffc088',k:'#22102c'},
4:{..._fx,a:'#fff0dc',d:'#f0b08c',l:'#ffffff',w:'#ff9a4a',wd:'#dc5c30',k:'#2c1236'}
});
const dauCao=(c,o)=>{o=o||{};const tai=l=>bd(0,0,0,0,1,0,l,()=>mon('-16,-46* -36,-86 -62,-112* -76,-66 -66,-16*',c.a,c.d,c.l,8,6,[0,f(C('-62,-112* -70,-88 -62,-82 -52,-88 -44,-96'),c.t)+f(C('-30,-48* -44,-74 -56,-88* -64,-58 -58,-26*'),c.a==='#fff0dc'?'#ffb0a0':c.w)]));
const D=H('0,-58 34,-54 62,-28 76,8* 60,30 34,52 0,64* -34,52 -60,30 -76,8* -62,-28 -34,-54');let s=o.kt===0?'':cc(0,-40,dg('tai',0,-40,nhom([tai(0),tai(1)],1)),o.kt||'0 11 12.5r-3h.94 14r3 15.5r-2h.96 17');
s+=vien(D)+khoi(D,c.a,c.d,c.l,10,7,[f(C('-80,8 -56,10 -34,2 -18,14 0,24 18,14 34,2 56,10 80,8 60,44 0,76 -60,44'),c.a==='#fff0dc'?'#ffffff':c.w)]);
const mt=l=>bd(0,0,0,0,1,0,l,()=>{const dx=(o.nx||0)*(l?-1:1),X=-33+dx;if(o.mat==='tron')return el(-33,3,19.500,21.500,MUC)+el(-33,4,15.500,17,'#fffbe8')+el(X,4,12.500,14.500,c.ma)+el(X,5,7.500,10,MUC)+tr(X-4,-3,5,'#fff')+ct(tr(X+5,11,2.600,'#fff'))+n(q('M-50,-6L-60,-11M-46,-25Q-35,-33 -23,-27'),MUC,5);
if(o.mat==='cuoi')return n(q('M-46,8Q-32,-10 -16,6M-46,8L-54,3'),MUC,6);
if(o.mat==='nham')return n(q('M-46,0Q-32,14 -16,4M-46,0L-54,-6'),MUC,6);
const E=C(o.mat==='lim'?'-14,10* -26,-4 -42,-8 -54,-12* -48,8 -32,16':'-14,10* -20,-10 -36,-16 -52,-12* -50,8 -32,17');return(o.mat==='lim'?f(C('-12,6* -26,-12 -44,-17 -62,-20* -52,-6 -36,-4'),c.r):'')+f(E,'#fffbe8')+cat(E,el(-34+dx,2,11,14,c.ma)+el(-34+dx,2,5,10,MUC))+n(q(o.mat==='lim'?'M-12,11Q-26,-8 -44,-10L-62,-17':'M-12,11Q-20,-13 -38,-17L-60,-17'),MUC,6.5)+n(q('M-14,11Q-32,21 -48,8'),MUC,3)+tr(-38+dx,-4,3.6,'#fff');});
s+=o.mat==='cuoi'||o.mat==='nham'?mt(0)+mt(1):cc(0,4,dg('mat',0,4,mt(0)+mt(1)),o.nhay);
if(o.mat!=='lim')s+=el(-50,26,10,6,'#ff8f86',0,'opacity=".7"')+el(50,26,10,6,'#ff8f86',0,'opacity=".7"');
s+=f(C('0,-44* 8,-32 6,-23 0,-17* -6,-23 -8,-32'),c.r)+ct(f(C('0,-34* 3,-28 0,-22* -3,-28'),'#ffd257'));
s+=f(C('-9,26 0,23 9,26 0,36'),MUC)+(o.mieng==='ha'?f(C('-15,40* 0,44 15,40* 10,56 0,60 -10,56'),'#7d1734')+f(C('-8,54 0,50 8,54 0,59'),'#ff7d8a')+n(q('M0,34L0,42M-16,39Q-8,46 0,41Q8,46 16,39'),MUC,4):n(q(o.mieng==='nhech'?'M0,34L0,41M-14,42Q-6,47 0,41Q10,48 22,36':'M0,34L0,41M-15,40Q-7,48 0,41Q7,48 15,40'),MUC,4.4)+(o.mieng==='nhech'?ct(f(q('M10,44L17,41L15,50Z'),'#fff',`stroke="${MUC}" stroke-width="1.6"`)):''));
return s;};
const chumDuoi=(D,x,y,g)=>{const m=(D.length-1)/2,nhip=p=>{const d=p.i-m,t=Math.abs(d)*1.1;return`0 ${4 + t * .5}r${s1(-d * 1.8)}k.985 ${11 + t}r${s1(d * (g || 2.6))}k1.05! ${19 + t}r${s1(d * 1.2)}k1.02 ${30 + t}r${s1(-d)} ${38 + t}`;};
return dg('duoi',x,y,CD?D.map(p=>cc(x,y,vien(p.h),nhip(p))).join('')+manh(.55,()=>D.map(p=>cc(x,y,vien(p.h)+p.ve(),nhip(p))).join('')):nhom(D,.55));};
const datThon=(s,y0,y1)=>{if(CANH)return trongDia(s,y0,170,y1);const a=Math.asin((y0-212)/170),b=Math.asin((y1-212)/170),P=[];for(let i=0;i<=10;i++){const t=PI-a-(PI-a-b)*i/10;P.push(`${s1(200 + 171 * Math.cos(t))},${s1(212 + 171 * Math.sin(t))},${s1(Math.min(1, i * .42, (10 - i) * .42) * (NET / 2 + 1))}`);}return cat(vongDia(170),s)+f(V(P.join(' ')),MUC);};
const chanCao=(c,x,y,k,r,lat)=>bd(0,0,x,y,k,r,lat,()=>mon('-9,-9* 6,-10 20,-12 31,-5 32,5 22,11 4,10 -9,9* -3,0',c.w,c.wd,'#ffd29a',5,4,[0,ct(n(q('M31,-3L20,-2M29,5L19,4'),MUC,3))]));
const quatLa=(x,y,k,r)=>bd(0,0,x,y,k,r,0,()=>{const l=H('0,-26* -34,-34 -46,-66 -34,-98 0,-122* 34,-98 46,-66 34,-34'),T=ong('0,49,5.5 0,-20,5 0,-60,3 0,-112,0');return vien([l,T])+khoi(l,'#6fcf5f','#2f8f55','#d0f7a0',7,5,[0,ct(n(q('M0,-44L-30,-58M0,-44L30,-58M0,-66L-34,-82M0,-66L34,-82M0,-88L-20,-102M0,-88L20,-102'),'#2f8f55',3.4))])+f(T.d,'#c8f08a')+f(T.vach(.5,.5,0,1),'#7fb84a');});
HINH.fox[1]=k=>{const c=FX[1];MUC=c.k;let s=diaToi('#8a3a7a','#2a1038','#ffb46a',200,150);
if(TO)s+=cat(vongDia(166),f('M20,20L70,20Q60,200 100,400L20,400ZM380,20L330,20Q340,200 300,400L380,400Z','#b5304c')+n(q('M46,30Q42,190 68,380M354,30Q358,190 332,380'),'#7e1c3c',6));
s+=bd(200,392,200,380,.91,0,0,()=>{let s='';
s+=nhom([mon('118,330* 118,84 134,52 164,60 200,34* 236,60 266,52 282,84 282,330*',c.g,c.gd,c.gl,12,7),mon('138,320* 138,104 152,80 200,68 248,80 262,104 262,320*',c.r,c.rd,c.rl,9,6),mon(tron(134,50,14),c.g,c.gd,c.gl,5,4),mon(tron(266,50,14),c.g,c.gd,c.gl,5,4),mon(tron(200,34,16),'#ff5a6a',c.rd,'#ffc0c0',6,4)]);
const nho=fn=>bd(200,310,200,302,.74,0,0,fn);
s+=nho(()=>cc(240,300,nhom([duoiCao('214,306,10 262,300,17 300,264,24 314,214,20 296,178,10 280,166,0',c)],1),'0 6r-8 12r9! 18r-6 26r5 32'));
s+=nhom([mon('104,300 296,300 298,326 288,342 112,342 102,326',c.r,c.rd,c.rl,8,5),mon('104,342* 128,342* 124,376 128,394* 100,394* 106,372',c.g,c.gd,c.gl,5,4),mon('272,342* 296,342* 294,372 300,394* 272,394* 276,376',c.g,c.gd,c.gl,5,4),mon('84,246 122,246 126,262 118,340 92,340 82,262',c.g,c.gd,c.gl,7,5),mon('278,246 316,246 318,262 308,340 282,340 274,262',c.g,c.gd,c.gl,7,5)]);
s+=nho(()=>{let s='';
s+=nhom([mon('200,204 232,212 253,252 250,298 200,313 150,298 147,252 168,212',c.a,c.d,c.l,10,6,[0])]);
s+=lat2(l=>cc(156,308,nhom([chi('186,291,10 170,293,14 152,304,15 146,326,12.5 144,350,11',c.a,c.d,c.l,1),mon('126,354 136,344 154,344 162,356 158,370 142,375 128,369',c.t,c.td,c.tl,5,4,[0,ct(n(q('M137,372L138,363M146,373L146,364'),MUC,3))])]),l?'0 5r-9 10r8 15r-9 20r7 26':'0 5r8 10r-9 15r8 20r-9 26'));
s+=f(C('193,266* 207,266* 222,275 229,289 222,308 200,314 178,308 171,289 178,275'),c.a)+lat2(()=>f(V('146,291,0 157,282,3.6 168,275.5,4.6 180,274,3.8 191,279.5,0'),MUC));
s+=nhom([chi('228,234,10 256,258,11 248,284,10',c.a,c.d,0,1),mon(tron(244,292,13,11),c.t,c.td,c.tl,4,3,[0,ct(n(q('M240,294L239,302M247,294L248,302'),MUC,3))])]);
s+=cc(164,240,nhom([chi('172,234,10 138,262,11 108,264,10',c.a,c.d,c.l,1)]),'0 3r-10 6r8 9r-10 12r8 15r-10 18r8 23');
s+=f(C('175,222 225,222 221,246 213,254* 187,254* 179,246'),c.a)+f(C('183,224 217,224 225,246 214,264 200,280* 186,264 175,246'),c.w);
s+=cc(200,220,dg('dau',200,224,bd(0,0,200,154,1.16,-4,0,()=>dauCao(c,{mat:'tron',nx:3,mieng:'nhech'}))),'0 8r-5 18r5 28r-5 36');
s+=cc(164,240,quatLa(97,262,.9,-14)+nhom([mon(tron(104,264,14,14),c.t,c.td,c.tl,4,3),...[-9,0,9].map(v=>mon(tron(93+Math.abs(v)*.25,264+v,8,5.500),c.t,c.td,c.tl,2,2))]),'0 3r-10 6r8 9r-10 12r8 15r-10 18r8 23');
return s;});
return s;});
return s;};
HINH.fox[2]=k=>{const c=FX[2];MUC=c.k;let s=diaToi('#5a3a98','#1a1038','#ffb46a',200,270);
if(TO)s+=cat(vongDia(166),f(C('20,300 60,280 90,296 120,270 150,300 150,400 20,400'),'#231447')+f(C('380,290 340,266 310,290 270,276 250,300 250,400 380,400'),'#231447')+tr(200,312,104,'#ff6a7a','opacity=".16"')+tr(200,312,84,'#ff8a6a','opacity=".2"')+[[80,110,2.6],[120,70,2],[320,96,2.6],[290,60,2],[60,190,2],[346,180,2]].map(p=>tr(p[0],p[1],p[2],'#ffe9b0')).join(''));
const den=(x,y,k0)=>bd(0,0,x,y,k0,0,0,()=>nhom([chi('0,46,3 0,78,3',c.g,c.gd,0,1),mon('-9,74* 9,74* 13,104* 4,98 -4,98 -13,104*',c.r,c.rd,c.rl,3,3),mon('0,-44 44,-34 66,0 44,36 0,46 -44,36 -66,0 -44,-34','#ff6a4a','#c22b3c','#ffc08a',10,6,[0,f(C('0,-40 24,-30 32,0 24,32 0,42 -24,32 -32,0 -24,-30'),'#ffb04a')+tr(0,4,20,'#fff0b0')+ct(n(q('M0,-44Q-34,0 0,46M0,-44Q34,0 0,46M-30,-40Q-62,0 -30,40M30,-40Q62,0 30,40'),'#c22b3c',3.4))]),mon('-26,-52* 26,-52* 28,-36* -28,-36*',c.g,c.gd,c.gl,4,3),mon('-26,40* 26,40* 22,54* -22,54*',c.g,c.gd,c.gl,4,3)]));
s+=dg('dieu',330,60,cc(58,230,den(58,262,.32),'0 14r8 28r-8 38'))+cc(352,70,den(352,104,.3),'0 14r-8 28r8 38');
s+=bd(200,392,200,366,.88,0,0,()=>cc(200,400,den(200,318,.98)+(()=>{let s='';
s+=chumDuoi(quatDuoi(3,236,246,104,120,170,-100,-14,27,c),232,246,5);
s+=nhom([chi('236,234,14 242,254,10 236,270,9',c.a,c.d,0,1),chi('184,238,13 192,256,10 194,270,9',c.a,c.d,0,1),mon(tron(234,270,13,8),c.t,c.td,c.tl,3,3),mon(tron(190,270,12,8),c.t,c.td,c.tl,3,3)]);
s+=nhom([mon('146,186 180,184 222,186 252,200 262,224 250,246 222,248 192,244 164,248 144,232',c.a,c.d,c.l,11,6,[0,f(C('140,190 160,196 176,222 170,250 140,240'),c.w)]),chi('216,206,0 238,222,16 252,246,12 250,268,9',c.a,c.d,c.l,1),chi('158,226,14 162,250,10 162,268,9',c.a,c.d,c.l,1),mon(tron(247,271,15,9),c.t,c.td,c.tl,4,3),mon(tron(157,271,14,9),c.t,c.td,c.tl,4,3)])+ct(n(q('M150,272L150,277M156,273L156,278M239,272L239,277M245,273L245,278'),MUC,2.6));
s+=nhom([mon('118,196 150,212 182,200 184,214 152,228 120,212',c.r,c.rd,c.rl,4,3),mon(tron(152,226,11),c.g,c.gd,c.gl,4,3)]);
s+=cc(160,200,dg('dau',160,200,bd(0,0,150,142,.94,-6,0,()=>dauCao(c,{mat:'lim',nx:0,mieng:'cuoi',nhay:'0 14 15h.1 16! 26 27h.1 28!'}))),'0 6r-8 12r9 18r-8 24r6 32');
return s;})(),'0 6r-3 12r4 18r-4 24r3 32'));
return s;};
HINH.fox[3]=k=>{const c=FX[3];MUC=c.k;let s=diaToi('#4a5ac0','#121440','#ffe6a8',280,130);
s+=cc(280,140,(TO?cat(vongDia(166),tr(282,140,104,'#fff3c8','opacity=".22"')):'')+tr(282,140,TO?80:84,MUC)+tr(282,140,76,'#fff1bd')+ct(f('M326,78A76,76 0 0 1 306,212A96,96 0 0 0 326,78Z','#f0cf86')+tr(318,112,9,'#f3d996')+tr(322,158,13,'#f3d996')+tr(292,86,7,'#f3d996')),'0 13k1.04 26 38');
if(!CANH)s+=datThon(f(C('-20,326 60,310 140,322 220,308 300,320 420,304 420,420 -20,420'),'#2c5a6a')+ct(f(C('-20,326 60,310 140,322 220,308 300,320 420,304 420,316 300,332 220,320 140,334 60,322 -20,338'),'#5fa89a')),316,312);
s+=bd(200,374,204,362,.94,0,0,()=>cc(176,372,(()=>{let s='';
s+=chumDuoi(quatDuoi(5,128,338,128,156,268,-204,-92,27,c),124,336,3.4);
s+=nhom([mon('112,350 88,346 72,356 74,370 92,376 118,374',c.t,c.td,c.tl,4,3,[0,ct(n(q('M80,354Q76,362 81,370M90,351Q86,361 91,373'),MUC,3.4))]),mon('150,286 118,308 98,344 92,372* 122,379 154,374 190,380 226,374 258,380 288,372* 294,354 278,328 240,308 212,288',c.r,c.rd,c.rl,11,7,[0,ct(n(q('M206,306Q246,318 262,344M170,306Q152,336 154,370'),c.rd,4)+[[122,360],[180,360],[214,356],[250,360]].map(p=>tr(p[0],p[1],4.4,c.g)).join(''))])]);
s+=cc(204,256,nhom([mon('246,236* 262,226 282,234 282,250* 266,256','#5c1a4c',0,0,3),mon('254,254 253,226 260,200 272,188 284,197 285,222 278,254',c.t,c.td,0,1,3),mon('196,232 222,238 246,236* 282,250* 288,276 278,308* 252,296 216,284',c.rd,'#701232',0,1,5)]),'0 8r4 14r4 20r-3 26r4 32r4 38');
s+=nhom([mon('152,228 184,216 212,228 222,262 220,306 150,306 140,266',c.r,c.rd,c.rl,10,6),mon('176,214* 206,214* 212,236 198,258 180,238',c.w,c.wd,0,4,3),mon('146,282 184,292 222,282 224,300 184,312 144,300',c.g,c.gd,c.gl,4,3)]);
s+=cc(184,230,dg('dau',184,224,bd(0,0,166,172,.96,8,0,()=>dauCao(c,{mat:'nham',mieng:'cuoi',kt:0})+
cc(0,-50,bd(0,-28,0,-34,.93,0,0,()=>{const l=H('0,-102 46,-95 84,-72 108,-46 98,-32 80,-42 62,-26 40,-38 20,-24 -4,-36 -26,-23 -44,-37 -64,-25 -82,-41 -99,-31 -108,-46 -84,-72 -46,-95'),T=ong('0,-98,3.4 5,-114,3 18,-124,3 28,-122,3.4');return vien([l,T])+khoi(l,'#4fbf7a','#1f7f62','#b8f4b0',6,5,[0,ct(n(q('M0,-98L-52,-62L-86,-50M-52,-62L-58,-38M0,-98L-14,-60L-30,-36M-14,-60L-2,-44M0,-98L18,-62L10,-40M18,-62L36,-46M0,-98L56,-64L88,-52M56,-64L64,-38'),'#1f7f62',3.2)+tr(0,-97,7,'#d0f7a0'))])+f(T.d,'#8fe08a');})
+lat2(()=>f(C('-17,-70* -30,-88 -58,-86 -73,-66* -62,-52 -34,-52'),'#1a4a44')+nhom([mon('-23,-60* -36,-100 -62,-124* -73,-88 -68,-54* -46,-48',c.a,c.d,c.l,5,5,[0,f(C('-62,-124* -72,-100 -62,-96 -53,-101 -44,-108'),c.t)+f(C('-32,-58* -44,-90 -56,-101* -64,-80 -60,-50*'),c.w)])],.8)
+f(C('-15,-70* -28,-58 -54,-54 -76,-65* -76,-48 -46,-38 -12,-46*'),'#4fbf7a')+n(q('M-16,-69Q-40,-47 -75,-64'),MUC,NET*.8)+ct(n(q('M-22,-60Q-42,-46 -70,-56'),'#b8f4b0',3)),0),'0 11y3r3 14y-5r-3! 18 30'))),'0 8r9y3 14r9y3 20r-4 26r9y3 32r9y3 38');
s+=cc(170,246,nhom([mon('232,244* 246,234 264,244 262,262* 246,268','#5c1a4c',0,0,3),mon('240,262 235,232 241,206 254,193 267,203 269,230 263,264',c.t,c.td,c.tl,5,4,[0,ct(n(q('M246,216Q245,208 248,202M255,214Q254,206 256,199M263,216Q263,209 263,205'),MUC,3.6))]),mon('150,246 168,234 188,242 210,254 232,242* 262,262* 262,298 246,336* 214,318 178,300 154,276 144,252',c.r,c.rd,c.rl,11,6,[0,f(C('262,262* 262,298 246,336* 234,330 249,296 249,254*'),c.g)+ct(n(q('M214,258Q204,272 188,274'),c.rd,4))])]),'0 8r4 14r4 20r-3 26r4 32r4 38');
return s;})(),'0 8r5 14r5 20r-2 26r5 32r5 38'));
const hh=(x,y,h,l,d)=>cc(x,y,dg('bay',x,y,lua(x,y,h,c.xd,c.x,c.xl,l),`animation-delay:-${d}s`),'0 14k1.25y-4 28 38');
return s+hh(56,156,36,0,0)+hh(344,276,40,1,.8)+hh(92,92,24,0,1.4);};
HINH.fox[4]=k=>{const c=FX[4];MUC=c.k;let s=diaToi('#c04a8a','#34104a','#ffd9a0',200,160);
if(TO)s+=cat(vongDia(166),tr(170,150,100,'#ffe0b0','opacity=".18"')+tr(170,150,66,'#fff0d0','opacity=".2"')+f(C('40,300 58,280 84,284 100,268 132,276 140,294 166,300 150,314 100,318 58,316'),'#8a2f78','opacity=".7"')+f(C('236,356 258,340 280,344 300,328 330,340 336,356 300,372 256,370'),'#8a2f78','opacity=".7"'));
const lua0=(v,kb)=>{const T=ong(v);return cc(200,230,vien(T)+f(T.d,c.r)+f(T.vach(.45,.55,0,1),c.rd)+ct(f(T.vach(-.55,.22,.03,.97),c.rl)),kb);};
s+=lua0('20,250,0 40,196,10 96,176,13 150,196,12 200,240,12 262,262,13 322,236,13 356,180,10 350,130,0','0 12r-3 24r3 36');
s+=cc(200,230,(()=>{let s='';
s+=chumDuoi(quatDuoi(7,272,240,118,136,196,-118,34,24,{...c,w:'#ff8b3d',wd:'#d4452c'}),268,240,3);
s+=nhom([chi('244,244,0 268,264,17 304,284,12 334,286,8.5 346,288,8',c.a,c.d,0,1),chanCao(c,344,288,.84,18,0),chi('160,236,0 150,262,14 128,292,10 106,304,8.5 98,308,8',c.a,c.d,0,-1),chanCao(c,100,307,.84,-24,1)]);
s+=nhom([mon('126,200 160,190 206,198 252,206 284,224 290,252 266,272 224,268 184,270 148,266 122,238',c.a,c.d,c.l,13,7),chi('226,226,0 252,246,22 276,284,15 304,308,10 322,322,8.5',c.a,c.d,c.l,1),chanCao(c,320,320,.94,34,0)]);
s+=bui(['128,190,14 150,228,20 156,262,12 146,286,0','112,196,14 122,236,18 118,268,10 104,288,0','146,186,12 178,220,18 190,240,10 187,257,0'],c.a,c.d,c.l);
s+=cc(140,200,dg('dau',140,200,bd(0,0,124,150,.96,-8,0,()=>dauCao(c,{mat:'lim',nx:-3,mieng:'nhech'}))),'0 9r-8 18r6 27r-8 36');
s+=cc(150,252,cc(92,236,quat(90,236,.62,-10,c),'0 9r-14 13r12! 17r-14 21r8 28r-6 36')+nhom([chi('180,234,11 160,250,14 132,276,12 104,262,9.500 96,250,9',c.a,c.d,c.l,-1),chi('90,256,4 74,262,6 66,278,6.5 52,284,5 44,300,0',c.r,c.rd,c.rl,1),mon('84,252 78,238 84,226 98,224 108,234 106,250 96,258',c.w,c.wd,'#ffd29a',5,4,[0,ct(n(q('M84,229L88,240M93,226L95,238'),MUC,3))]),mon('80,251 106,244* 110,254 84,263*',c.r,c.rd,c.rl,3,2),mon('88,256 76,246* 66,252 72,264*',c.r,c.rd,c.rl,3,2),mon(tron(90,256,6),c.r,c.rd,c.rl,2,2)])+f(C('166,235* 164,229 180,215* 196,226* 197,248 185,257* 177,243*'),c.a),'0 9r-4 13r5 17r-4 21r4 28 36');
return s;})(),'0 9y-8r-2 18y8r2 27y-8r-2 36');
s+=lua0('46,300,0 60,340,9 120,352,12 180,330,12 226,300,12 280,310,12 330,350,8 366,340,0','0 12r3 24r-3 36');
return s+ct([[30,236,.7,30],[196,52,.8,100],[372,330,.6,60],[210,356,.7,10]].map(p=>canhHoa(p[0],p[1],p[2],p[3],'#ffb3c6',c.r)).join(''));};
HINH.blackhole=[];
const HD={
5:{s:'#0d0822',s2:'#2a1c5e',sl:'#6f5bd8',b1:'#fff6c8',b2:'#ffcf4a',b3:'#ff8a2b',b4:'#d93a3a',b5:'#7a1f5c',j1:'#e9fbff',j2:'#6fdcff',j3:'#2b7fe0',k:'#080414',v:'#6f7bff',st:'#ffd644',sd:'#ff9d4a',sl2:'#fffbd2'}
};
const daiNong=(X,Y,rx,ry,G,t0,t1,w,c)=>{const P=(u,k)=>{let a='',b='';const N=TO?16:10,g=G*PI/180;for(let i=0;i<=N;i++){const e=i/N,t=(t0+(t1-t0)*e)*PI/180,d=w*(1-.3*Math.cos(t))*Math.pow(Math.sin(PI*e),.72),p=r=>{const x=(rx+r*.5)*Math.cos(t),y=ry*Math.sin(t)+r*Math.max(.35,Math.sin(t));return`${s1(X + x * Math.cos(g) - y * Math.sin(g))},${s1(Y + x * Math.sin(g) + y * Math.cos(g))}`;},m=i===0||i===N?'* ':' ';a+=p(d*u)+m;b=p(d*k)+m+b;}return a+b;};
const L=[[-.8,.8,c.b3],[-.62,.42,c.b2],[-.46,.06,c.b1]],h=H(P(-1,1));return{h,ve:()=>f(h.d,c.b4)+(TO?L:L.slice(1)).map(v=>f(C(P(v[0],v[1])),v[2])).join('')};};
HINH.blackhole[5]=k=>{
const c=HD[5];MUC=c.k;let s=diaToi('#3a3fae','#0e0a30',c.v,170,160);
if(TO){let a='',b='';[[178,20,44],[178,66,80],[176,104,112],[178,150,176],[177,200,222],[178,236,262],[176,286,300],[178,318,344]].forEach((v,i)=>{const p=t=>xy(200+v[0]*.92*Math.cos(t*PI/180),208+v[0]*.92*Math.sin(t*PI/180));const e=`M${p(v[1])}A${s1(v[0] * .92)},${s1(v[0] * .92)} 0 0 1 ${p(v[2])}`;if(i%3)a+=e;else b+=e;});s+=cat(vongDia(166),n(a,'#8fb4ff',3.4)+n(b,'#ffffff',4.2));}
const X=192,Y=212,G=-13;
const lu=v=>{const T=ong(v);return{h:T,ve:()=>f(T.d,c.j3)+f(T.vach(.12,.62,0,.98),c.j2)+ct(f(T.vach(.1,.28,0,.9),c.j1))};};
s+=dg('toc',X-20,Y-130,bd(170,112,172,118,.9,0,0,()=>nhom([lu('150,112,18 124,74,17 120,38,11 138,16,0'),lu('186,104,18 200,66,15 224,52,10 246,62,0'),lu('166,112,24 150,64,25 164,26,20 200,10,14 232,22,9 230,42,0')],.5)));
s+=dg('lua',X+24,Y+120,nhom([lu('240,318,14 262,340,11 284,346,0'),lu('214,322,20 224,352,16 222,372,10 238,386,0')],.5));
const vg=[[151,MUC,7,5],[144,c.b5,7,5],[139,c.b4,7,5],[132,c.b3,6.5,4.5],[123,c.b2,6,4],[113,c.b1,4,3]];
s+=dg('vong',X,Y,(TO?vg:[[156,MUC,7,5],[142,c.b4,7,5],[128,c.b2,6,4]]).map(v=>tr(X-v[2],Y-v[3],v[0],v[1])).join(''));
if(TO){const vet=(R,t0,t1,w)=>{const T=ong(cung(X-5,Y-4,R,R,0,t0,t1,w,0,.7));return T.d;};s+=dg('xoay',X,Y,f(vet(133,150,214,3.2)+vet(136,246,300,3)+vet(131,20,66,2.6),'#ffe9a0')+f(vet(122,196,262,3)+vet(120,60,120,2.6)+vet(121,318,368,2.6),'#ff8a2b')+f(vet(142,100,142,2.4)+vet(144,214,244,2.4),'#ff9d5a'));}
s+=tr(X,Y,105,MUC)+ct(tr(X,Y,99,c.b1))+tr(X,Y,95,MUC)+(TO?rg('hc',X-34,Y-44,130,`0:#3a2a7c .5:${c.s} 1:#04020c`)+tr(X,Y,92,u('hc'))+f(C(`${X - 74},${Y - 30}* ${X - 54},${Y - 64} ${X - 18},${Y - 80}* ${X - 46},${Y - 54} ${X - 64},${Y - 18}`),c.sl,'opacity=".6"'):tr(X,Y,91,c.s));
s+=cc(192,212,dg('dau',X,Y,bd(0,0,X-4,Y-18,1,-7,0,()=>{let s='';
const mt=lat=>bd(0,0,0,0,1,0,lat,()=>{const D=C('10,6* 13,-9 26,-14 62,-24* 64,2 50,16 26,18 14,14'),dx=lat?27:45;return f(D,'#fffbe0')+cat(D,f(C('4,4 28,14 48,8 70,-8 70,30 4,30'),'#ffc64a')+tr(dx,-3,13.5,MUC)+tr(dx,-3,8,'#ff6a2b')+tr(dx,-3,4.2,MUC))+tr(dx-5,-9,4.6,'#fff');});
s+=dg('mat',0,0,mt(1)+mt(0));
s+=f(V('-72,-34,0 -48,-34,5.5 -12,-16,0'),'#8d7bff')+f(V('10,-24,0 40,-46,5.5 70,-46,0'),'#8d7bff');
s+=f(C('-46,28* -18,42 20,40 54,18* 48,50 18,68 -18,62'),'#fff')+ct(f(C('-44,34* -18,52 20,52 50,30* 44,52 18,68 -18,62'),'#cfc3ff'))+n(q('M-24,38L-21,59M-4,42L-3,64M16,40L19,64M35,31L41,52'),'#7d6bd6',TO?3:5);
return s;})),'0 7k.98 11k1.05x5y-3! 14k1 18k1.05x5y-3! 26 34');
s+=dg('vong',X,Y,nhom([daiNong(X+4,Y+30,190,46,G,-20,200,23,c)],.5));
s+=cc(330,150,dg('bay',322,92,(()=>{const T=ong('330,112,24 340,156,16 326,196,9.5 290,228,6.5 246,241,5 226,240,4 206,236,0'),T2=ong('346,120,8 360,158,5 352,196,3.5 318,232,2.5 290,244,0'),S=H(saoTron(326,84,58,29,5,-62,.13));return vien([T,T2,S])+f(T2.d,c.sd)+f(T.d,c.st)+f(T.vach(-.5,.5,0,1),c.sd)+khoi(S,c.st,c.sd,c.sl2,9,5)+f(C('313,108* 320,100 342,98 352,106* 351,130 334,150 317,136'),c.st)
+el(313,82,7.4,10,MUC)+el(340,77,7.4,10,MUC)+tr(311,78,3,'#fff')+tr(338,73,3,'#fff')+f(C('318,104* 327,94 338,99* 337,112 323,115'),MUC)+ct(f(C('323,110 330,106 335,108 331,113'),'#ff6f7f')+n(q('M302,67L313,64M335,59L346,62'),MUC,3.6)+f(C('362,40* 371,54 366,63 358,61 356,52'),'#9be4ff',`stroke="${MUC}" stroke-width="3"`)+el(304,97,5.5,3.6,'#ff6f91')+el(351,88,5.5,3.6,'#ff6f91'));})()),'0 7y-6x5r5 11x-9y9r-9! 14y-3x2r5 18x-9y9r-9! 25x3y-3 33');
return s;
};
const _hd=HD[5];
Object.assign(HD,{
1:{..._hd,a:'#4fb8ff',d:'#2a6ce6',e:'#3a40c4',l:'#dcf8ff',k:'#0c1240'},
2:{..._hd,a:'#ff6242',d:'#cf2f3a',e:'#931c44',l:'#ffc09a',j1:'#fff6c0',j2:'#ffc23a',j3:'#ff7a2a',k:'#33081c'},
3:{..._hd,a:'#fff0a8',d:'#ffb03a',e:'#ff6a3a',l:'#ffffff',j1:'#ffffff',j2:'#ffd84a',j3:'#ff5a3a',k:'#2a0a34'},
4:{..._hd,a:'#b8ecff',d:'#5aa6f4',e:'#5a5ae0',l:'#ffffff',j1:'#ffffff',j2:'#9cf4ff',j3:'#3f8cf0',k:'#0a1038'}
});
const tocPlasma=(c,x,y,k,r)=>dg('toc',x,y,bd(0,0,x,y,k,r||0,0,()=>{const lu=v=>{const T=ong(v);return{h:T,ve:()=>f(T.d,c.j3)+f(T.vach(.12,.62,0,.98),c.j2)+ct(f(T.vach(.1,.28,0,.9),c.j1))};};return nhom([lu('-22,6,14 -46,-28,15 -50,-62,9 -34,-82,0'),lu('20,6,14 36,-32,13 60,-46,8 82,-36,0'),lu('0,8,20 -14,-48,22 -2,-84,17 34,-98,12 62,-84,8 60,-66,0')],.5);}));
const matJack=(c,o)=>{o=o||{};const lm=o.may||c.e;let s='';
const mt=l=>bd(0,0,0,0,1,0,l,()=>{const D=C('10,6* 13,-9 26,-14 62,-24* 64,2 50,16 26,18 14,14'),dx=l?27:45,x=o.nx===0?36:dx;if(o.mat==='hi')return n(q('M14,2Q34,-22 58,-6'),MUC,7.5);
return f(no('10,6* 13,-9 26,-14 62,-24* 64,2 50,16 26,18 14,14',4.5),MUC)+f(D,'#fffdf0')+cat(D,tr(x,-3,13.5,MUC)+tr(x,-3,8.4,o.ma||'#ff6a2b')+tr(x,-3,4.2,MUC))+tr(x-5,-9,4.6,'#fff');});
s+=cc(0,-4,dg('mat',0,-4,mt(1)+mt(0)),o.nhay)+f(V('-72,-34,0 -48,-36,6 -12,-20,0'),lm)+f(V('10,-24,0 40,-46,6 70,-46,0'),lm);
if(o.mieng==='ha'){s+=cc(0,30,f(no('-44,30* -14,37 18,36 46,27* 44,57 18,78 -20,73 -40,52',3),MUC)+cat(C('-44,30* -14,37 18,36 46,27* 44,57 18,78 -20,73 -40,52'),f('M-60,0L70,0L70,90L-60,90Z','#7a1238')+f(C('-24,67 0,54 30,59 40,82 0,92 -30,86'),'#ff7088')+f(C('-46,26 -14,33 18,32 48,22* 40,42 18,48 -14,50 -44,42'),'#fff')),o.kb);return s;}
const M='-46,30* -18,44 18,43 50,28* 46,55 18,71 -18,65 -38,51';return s+cc(0,30,f(no(M,3),MUC)+f(C(M),'#fff')+ct(f(C('-42,43* -18,57 18,57 47,42* 42,58 18,71 -18,65 -36,53'),'#d4dcf4'))+n(q('M-24,41L-21,63M-4,45L-3,67M16,43L19,67M33,37L38,58'),'#8a94c8',TO?3:5),o.kb);};
const tayJack=(c,x,y,k,r,lat,tro)=>{const t={f:c.a,fd:c.d,fl:c.l},L=tayNam(t,x,y,k,r,lat);return nhomTay(tro?bd(0,0,x,y,k,r,lat,()=>[ngon('5,-14 1,-36 -1,-54',7.4,t)]).concat(L.slice(0,4),L.slice(5)):L,c.e,.4);};
const vanhLua=(x,y,r0,r1,r2,N,m)=>{const L=vanhNet(x,y,r0,r1,r2,N);return vien([L])+f(L,m);};
const vanhNet=(x,y,r0,r1,r2,N)=>{let L='';for(let i=0;i<N;i++){const a=i*2*PI/N,w=PI/N*1.25,h=i%2?r1:r2,p=(r,e)=>xy(x+r*Math.cos(a+e),y+r*Math.sin(a+e));L+=`M${p(r0, -w)}Q${p(r0 + (h - r0) * .3, -w * .3)} ${p(h, w * .7)}Q${p(r0 + (h - r0) * .35, w * .7)} ${p(r0, w)}Z`;}return L;};
const cauSao=(c,x,y,r,id)=>{const h=H(tron(x,y,r));return vien(h)+rg(id,x-r*.36,y-r*.44,r*1.5,`0:${c.l} .32:${c.a} .75:${c.d} 1:${c.e}`)+(TO?f(h.d,u(id)):f(h.d,c.a))+ct(f(C(`${x - r * .8},${y - r * .1}* ${x - r * .62},${y - r * .56} ${x - r * .1},${y - r * .84}* ${x - r * .42},${y - r * .5} ${x - r * .66},${y}`),'#fff','opacity=".55"'));};
HINH.blackhole[1]=k=>{const c=HD[1];MUC=c.k;let s=diaToi('#3f4fd0','#101244','#8fd8ff',200,200)+troiSao(9,60);
const tay=l=>cc(118,226,(()=>{const T=ong('128,234,16 84,246,24 50,232,17 46,186,15 62,154,13'),nm=H(tron(66,146,21,20));return vien([T,nm])+f(T.d,c.a)+f(T.vach(.5,.5,0,1),c.d)+ct(f(T.vach(-.5,.24,.08,.9),c.l))+khoi(nm,c.a,c.d,c.l,5,4)+ct(n(q('M56,150Q66,154 78,150M56,140Q66,143 80,139'),c.e,3.4));})(),l?'0 6r6 10r-8k1.08! 13r-4k1 16r-8k1.08! 20r-4 30':'0 6r6 10r-8k1.08! 13r-4k1 16r-8k1.08! 20r-4 30');
s+=cc(200,300,dg('xoay',200,214,vanhLua(200,214,92,124,142,14,c.j2))+lat2(tay)+cauSao(c,200,214,96,'sj')+tocPlasma(c,200,124,1,0)
+bd(0,0,200,207,1,0,0,()=>{const b=H('-82,-50* -40,-66 0,-70 40,-66 82,-50* 88,-32* 44,-48 0,-52 -44,-48 -88,-32*');return manh(.7,()=>vien(b))+khoi(b,'#ff5a5a','#b8263e','#ffb0a0',4,3)+f(C('0,-72* 8,-62 0,-52* -8,-62'),'#ffe06a');})
+dg('dau',200,214,bd(0,0,200,222,1,-5,0,()=>matJack(c,{may:'#2438a8',ma:'#ff7a3a',nhay:'0 11 12h.1 13! 24 25h.1 26!',kb:'0 9k1 11k1.12! 18k1.06 26'}))),'0 6h.95w1.04 10h1.05w.98! 13h.97 16h1.05w.98! 21 30');
return s+[[44,122],[356,122]].map((p,i)=>cc(p[0],p[1],ct(lap(p[0],p[1],14,'#fff')),'0k.4 8k.4 11k1.5! 14k.8 17k1.5! 24k.4')).join('');};
HINH.blackhole[2]=k=>{const c=HD[2];MUC=c.k;let s=diaToi('#7a2a4a','#220a26','#ff9a5a',200,200)+troiSao(8,20);
const ht=(x,y,r,m,v)=>{const h=H(tron(x,y,r));return(v?'':'')+vien(h)+khoi(h,m[0],m[1],m[2],r*.4,r*.22,[0,ct(n(q(`M${x - r},${y - r * .2}Q${x},${y + r * .1} ${x + r},${y - r * .3}M${x - r},${y + r * .35}Q${x},${y + r * .6} ${x + r},${y + r * .2}`),m[1],r*.16))])+(v?n(q(`M${x - r * 1.7},${y + r * .5}Q${x},${y + r * 1} ${x + r * 1.7},${y - r * .5}`),MUC,9)+n(q(`M${x - r * 1.65},${y + r * .48}Q${x},${y + r * 1} ${x + r * 1.65},${y - r * .48}`),'#ffe0a0',4.5):'');};
s+=cc(200,380,tocPlasma(c,206,104,.78,4)+(()=>{const X=200,Y=232,h=H(tron(X,Y,146,140));let s=dg('bom',X,Y+120,vien(h)+rg('sk',150,160,240,`0:${c.l} .3:${c.a} .75:${c.d} 1:${c.e}`)+(TO?f(h.d,u('sk')):f(h.d,c.a))+ct(f(C('78,214* 92,158 140,114* 118,158 96,216'),'#fff','opacity=".45"')+cat(h.d,f(C('96,130 120,120 130,134 112,146'),c.e,'opacity=".25"')+f(C('296,170 322,176 326,200 304,200'),c.e,'opacity=".25"')))
+cat(h.d,f(q('M40,300Q100,320 176,300Q194,340 196,390L20,400Z'),'#3a4a9e')+f(q('M360,300Q300,320 224,300Q206,340 204,390L380,400Z'),'#2b3780')+n(q('M40,300Q100,320 176,300Q194,340 196,390M360,300Q300,320 224,300Q206,340 204,390'),MUC,6)+ct(n(q('M56,314Q104,328 168,312M344,314Q296,328 232,312'),'#7d92e8',4))));
s+=tr(186,356,8,MUC)+tr(186,356,5,'#ffd257');
return s;})()
+dg('dau',200,220,bd(0,0,196,208,1.12,0,0,()=>matJack(c,{may:'#6e1030',mieng:'ha',ma:'#ffb02e',nx:0,kb:'0h.5 4h1.1 9h1.1 10h.35! 12h.8 14h.35 16h.8 18h.35 20h.8 24h.5'})+el(-66,24,15,9,'#ffb08a',0,'opacity=".6"')+el(72,18,15,9,'#ffb08a',0,'opacity=".6"')))
+cc(326,262,cc(262,258,ht(250,262,25,['#5ad6b4','#1f8f8a','#d0fff0'],1),'0o1 9.4o1 10o0 24o0 25o1')+nhom([chi('316,236,0 334,258,17 343,296,19 312,318,16 284,298,13',c.a,c.d,c.l,1)])+tayJack(c,266,284,.7,-24,0),'0r-6 4r-10 9r6x-8y-4! 14r-2 24r-6')
+cc(80,262,ht(82,294,16,['#ffd257','#d9902a','#fff4b0'])+ht(114,296,18,['#8a7cff','#5040c0','#d8d0ff'])+nhom([mon('62,304* 136,304* 130,350 122,376 78,376 68,350','#fff0dc','#d8b49a','#fff',6,4,[0,ct(f(q('M75,304L86,304L88,378L80,378ZM99,304L110,304L108,378L98,378ZM124,304L136,304L128,352L122,378L114,378Z'),'#ff7a8a'))])])+nhom([chi('84,236,0 65,256,17 48,296,19 66,342,16 98,350,13',c.a,c.d,c.l,-1)])+tayJack(c,116,344,.7,10,1),'0 4r-3 10r3 14r-2 24'),'0 4 10h.97w1.02 12h1.03w.99 24');
s+=cc(236,330,(()=>{const b=H(tron(262,366,15));return ct(n(q('M242,346L226,334M238,360L218,354M250,336L242,320'),'#ffe9a0',5))+vien(b)+khoi(b,'#ffd257','#d08c22','#fff4bf',4,3)+tr(258,363,2.8,MUC)+tr(266,369,2.8,MUC);})(),'0 11 12x-50y-30 13x10y-10r90! 20r0 34');
return s+ht(66,84,15,['#ff9ac0','#c0487e','#ffe0ec'])+ht(340,96,13,['#7fd8ff','#3a86d8','#e0f8ff'],1);};
HINH.blackhole[3]=k=>{const c=HD[3];MUC=c.k;let s=diaToi('#8a2ac0','#1a0a3a','#ffb0f0',200,212)+troiSao(9,110);
const vo=(R,r,N,a0)=>{const P=[];for(let i=0;i<N*2;i++){const a=(a0+i*180/N)*PI/180,d=i%2?r:R*(i==18?.86:1-.05*Math.sin(a));P.push(`${s1(200 + d * Math.cos(a))},${s1(212 + d * Math.sin(a))}*`);}return H(P.join(' '));};
const v1=vo(170,124,13,20.8),v2=vo(146,106,13,20.8),v3=vo(122,92,11,0);
s+=cc(200,212,dg('bom',200,212,vien(v1)+f(v1.d,'#ff4fa0')+ct(f(vo(157,118,13,20.8).d,'#ff86c0'))),'0 8k.7 10k.66 12.5k1.1! 17k1 30')+cc(200,212,manh(.7,()=>vien(v2))+f(v2.d,'#ff8a2e'),'0 8k.7 10k.66r-6 12.8k1.12r4! 18k1 30')+cc(200,212,manh(.7,()=>vien(v3))+f(v3.d,'#ffd84a'),'0 8k.75 10k.7r6 13k1.12! 18k1 30');
s+=[[60,96,13,'#8ff0ff'],[342,88,14,'#8ff0ff'],[372,236,11,'#ffd84a'],[330,352,13,'#c9a0ff'],[66,344,12,'#ffd84a'],[26,226,11,'#c9a0ff']].map((p,i)=>cc(p[0],p[1],bd(0,0,p[0],p[1],1,i*40,0,()=>{const h=H(`${-p[2]},${p[2] * .4}* ${-p[2] * .3},${-p[2]}* ${p[2]},${-p[2] * .5}* ${p[2] * .6},${p[2] * .9}*`);return manh(.7,()=>vien(h))+khoi(h,p[3],'#5a3ab0','#fff',3,3);}),`0 10x${s1((200 - p[0]) * .6)}y${s1((212 - p[1]) * .6)}k.4 13x${s1((p[0] - 200) * .08)}y${s1((p[1] - 212) * .08)}k1.2r120! 30r360=`)).join('');
const tay={f:c.a,fd:c.d,fl:c.l};
s+=cc(200,260,tocPlasma(c,202,146,1.02,0)+lat2(l=>cc(136,236,nhom([chi('150,240,13 112,238,14 88,216,12.5 78,196,11',c.a,c.d,c.l,1)])+nhomTay(tayDuoi(tay,74,188,.8,-114,0,1,3),c.e,.42),'0 8r-24 10r-30 12.5r12! 16r4 20r8 24r2 32'))+cauSao(c,200,214,74,'sn')+dg('dau',200,214,bd(0,0,200,210,.86,4,0,()=>matJack(c,{may:'#b02a4a',mat:'hi',mieng:'ha',kb:'0 8h.4 11h.5 12.5h1.15! 22 32'})+el(-62,24,12,8,'#ff7a6a',0,'opacity=".55"')+el(68,20,12,8,'#ff7a6a',0,'opacity=".55"'))),'0 8k.86 10k.8 11k.82x-2 11.5k.82x2 12.5k1.12! 16k1 30');
return s;};
HINH.blackhole[4]=k=>{const c=HD[4];MUC=c.k;let s=diaToi('#2f52c0','#0a1038','#9cecff',200,212)+troiSao(9,140);
if(!CANH)s+=cat(vongDia(TO?166:170),bd(0,0,200,214,1,24,0,()=>n(q('M0,-44Q-190,-170 -190,0Q-190,170 0,44M0,-44Q190,-170 190,0Q190,170 0,44'),'#4a7cf0',TO?4:8)));
s+=cc(200,214,dg('xoay',200,214,vanhLua(200,214,98,126,150,16,'#2f7be8')+ct(f(vanhNet(200,214,96,114,132,16),'#5fd0ff'))),'0 6r20 9r24 14r-160! 17r-200 22r-340= 26r-360');
s+=cc(200,214,bd(0,0,200,214,1,24,0,()=>{const no=(R,m)=>[-1,1].map(d=>{const w=m*(12+(R-60)*.38),h=Math.sqrt(R*R-w*w);return`M${s1(-m * 12)},${d * 60}L${s1(-w)},${s1(d * h)}Q0,${s1(d * (2 * R - h))} ${s1(w)},${s1(d * h)}L${s1(m * 12)},${d * 60}Z`;}).join('');
return[[198,'#cdeeff'],[176,'#92d8ff'],[150,'#4db8ff']].map(v=>f(q(no(v[0],1)),v[1])).join('')+[[198,'#fff8c4'],[176,'#fff09a'],[150,'#ffe45e']].map(v=>f(q(no(v[0],.46)),v[1])).join('')+f([-1,1].map(a=>[-1,1].map(d=>V(`${a * 12},${d * 60},3.4 ${a * 36},${d * 122},2.8 ${a * 58},${d * 180},0`)).join('')).join(''),'#2272d8');}),'0 6r-14 9r-14 14r180! 17r180 22r360= 26r360');
s+=[[322,146,1,18],[88,296,.9,200]].map((p,i)=>cc(p[0],p[1],bd(0,0,p[0],p[1],p[2],p[3],0,()=>{const h=H('-2,-32* 16,-30* 6,-8* 20,-8* -12,34* -2,6* -16,6*');return manh(.8,()=>vien(h))+khoi(h,'#ffe45e','#ffab3a','#fff',4,3);}),`0 ${6 + i * 3}k.7 ${9 + i * 3}k1.25! ${12 + i * 3}k.8 ${16 + i * 3}k1.2! 26`)).join('');
s+=cc(200,214,tocPlasma(c,206,138,.94,6)
+cc(128,220,nhom([chi('150,222,13 108,234,14 78,218,13 68,202,11.5',c.a,c.d,c.l,1)])+tayJack(c,56,186,.76,-20,0,1),'0 6r8 10r-16! 14r6 18r-10 26')
+cc(272,220,nhom([chi('250,222,13 292,236,14 318,258,13 330,276,11.5',c.a,c.d,0,1)])+tayJack(c,338,290,.76,84,1),'0 6r-8 10r16! 14r-6 18r10 26')
+cauSao(c,200,214,88,'sp')+dg('dau',200,214,bd(0,0,200,214,1.02,-4,0,()=>matJack(c,{may:'#2f46b8',ma:'#ff7a3a',nhay:'0 5 5.6h.1 8h.1 8.6 22h1 24h.2 26'})+el(-66,30,11,7,'#ff8ab8',0,'opacity=".7"')+el(70,26,11,7,'#ff8ab8',0,'opacity=".7"'))),'0 6w1.03 9x-6 11.5x6w.9 14x-4 16.5x4w.9 19x-2 22 28');
s+=cc(62,104,bd(0,0,70,66,.92,46,0,()=>nhom([mon('0,-34* 14,-14 15,10 9,24 -9,24 -15,10 -14,-14','#fff4ea','#c9b8d8','#fff',5,4,[0,tr(0,-4,6.5,MUC)+tr(0,-4,4.4,'#5fd8ff')+ct(f(C('0,-34* 8,-24 6,-19 -6,-19 -8,-24'),'#ff5a5a'))]),mon('-13,8* -26,26* -9,24*','#ff5a5a','#b8263e',0,2,2),mon('13,8* 26,26* 9,24*','#ff5a5a','#b8263e',0,2,2)])+bd(0,0,0,26,1,180,0,()=>lua(0,0,24,'#ff7a2b','#ffc53a','#fff3b0',0,0))),'0 12x-8y8 26x6y-6 38');
return s;};
HINH.jiang=[];
const JG={
5:{f:'#93dcc8',fd:'#4b9d9c',fl:'#d3f8e8',ho:'#5fc0ae',mo:'#1f4a55',ma:'#ff9d2b',may:'#23424e',t:'#2a1526',td:'#170a16',tl:'#6d4560',a:'#c62534',d:'#7d1128',l:'#ff7a5e',g:'#ffcf4a',gd:'#cf8420',gl:'#fff2b0',n:'#2b1c46',nd:'#170d2a',nl:'#6a55a0',m:'#3a1a5a',b:'#ffdc5e',bd:'#eba02c',bc:'#cf2436',k:'#1a0611',r:'#1f7f8c',w:'#fff4e2',wd:'#dcb9ae'}
};
const laBua=(x,y,k,r,c,chay)=>{const G=bd(0,0,x,y,k,r,0,()=>{const h=H(chay?'-17,0* 17,0* 19,30 16,64* 9,56 4,70* -3,58 -9,66* -15,56 -18,30':'-17,0* 17,0* 19,30 15,70* 0,66 -17,72* -19,34');
return{h,m:khoi(h,c.b,c.bd,0,5,0,[0,n(q('M-9,8L9,8M0,8L0,18M-8,18Q0,26 8,18M-8,28L8,28L-7,40L8,40M0,40L0,52'),c.bc,TO?3.6:6)])};});return{h:G.h,ve:()=>G.m};};
HINH.jiang[5]=k=>{
const c=JG[5];MUC=c.k;let s=diaToi('#b8321f','#3d0c1c','#ffa23a',214,180);
s+=datThon(f('M0,322Q200,300 400,322L400,420L0,420Z','#8a3a22')+ct(f('M0,322Q200,300 400,322L400,334Q200,312 0,334Z','#e07a3a')+n('M60,322L84,346L70,380M84,346L128,352L146,384M128,352L150,326M210,314L222,344L204,384M222,344L268,350L286,388M268,350L290,322M330,326L322,352L350,368M322,352L286,388','#3d0c1c',5)),318,318);
s+=bd(200,400,206,393,.9,0,0,()=>{let s='';
const X=216,Y=150,N=TO?12:9,tia=[];for(let i=0;i<N;i++){const a=-90+i*360/N,r=a*PI/180;if(Math.sin(r)<.82)tia.push(laBua(X+96*Math.cos(r),Y+96*Math.sin(r),.92,a-90,c,0));}
s+=dg('vong',X,Y,nhom(tia,.5));
s+=tr(X,Y,104,MUC)+(TO?rg('mt',X,Y,100,'0:#fff3b0 .6:#ffc53a 1:#ff7a2b')+tr(X,Y,97,u('mt'))+tr(X,Y,84,'none','stroke="#ff8a2b" stroke-width="4" stroke-dasharray="3 13" stroke-linecap="round"'):tr(X,Y,96,'#ffb93a'));
s+=cc(214,392,bd(200,390,200,388,1,0,0,()=>{let s='';
s+=nhom([chi('262,84,5 306,92,8 338,124,13 346,160,9 340,176,0','#2fa58c','#14625f','#9ff0c8',1)])+ct(el(337,134,9,12,'#ffcf4a',20)+el(337,136,6,8,'#2557c9',20)+el(337,138,3,4,MUC,20));
{const T=ong('244,226,1 292,236,1 334,262,1 350,304,1 336,340,1'),m=TO?8:0,L=[];for(let i=m;i>=0;i--){const p=T.at(i/m,0),q1=T.at(Math.min(1,i/m+.02),0),a=Math.atan2(q1[1]-p[1],q1[0]-p[0])*180/PI;if(i<m)L.push(bd(0,0,p[0],p[1],1-i*.05,a,0,()=>mon('-15,-6 -4,-15 13,-9* 17,4 6,14 -12,9',c.t,c.td,c.tl,4,4)));}
if(!TO)L.push(chi('244,226,14 292,236,14 334,262,13 350,304,11 338,336,9',c.t,c.td,0,1));
s+=dg('toc',244,226,nhom([mon('328,330* 346,334* 352,352 344,372* 338,356 332,374* 328,356 318,368* 320,348','#ff4a4a','#a3122e','#ffb3a0',4,3)].concat(L,[mon('326,322 346,326 344,338 324,334',c.g,c.gd,c.gl,3,2)]),.5));}
s+=nhom([chi('190,240,20 128,224,19 84,222,20',c.a,c.d,c.l,1),mon('92,200* 72,206 68,226 78,244* 100,242 104,204',c.w,c.wd,0,4)]);
{const vu=[[27,262,3],[40,270,1],[54,272,-1],[76,256,-2]];s+=nhom([mon('80,208 60,204 40,210 32,224 40,236 62,240 82,236',c.f,c.fd,c.fl,5,4),chi('39,224,6.4 29,242,6.2 26,258,5',c.f,c.fd,0,-1),chi('50,230,6.6 41,250,6.2 39,266,5',c.f,c.fd,0,-1),chi('62,232,6.6 55,252,6.2 53,268,5',c.f,c.fd,0,-1),chi('76,228,6.4 77,242,6 75,254,4.8',c.f,c.fd,0,-1)],.42)+f(vu.map(v=>C(`${v[0] - 6},${v[1] - 6}* ${v[0] + 5},${v[1] - 5}* ${v[0] + 3},${v[1] + 8} ${v[0] - 5 + v[2]},${v[1] + (v[0] > 70 ? 16 : 24)}* ${v[0] - 6},${v[1] + 8}`)).join(''),c.m,`stroke="${MUC}" stroke-width="3" stroke-linejoin="round"`);}
s+=nhom([0,1].flatMap(l=>giayVai(l?242:188,372,.95,0,l,[c.n,c.nd,c.nl])));
s+=nhom([mon('176,218 214,208 254,218 268,262 272,320 284,362 262,376 214,380 166,376 144,362 158,320 160,262',c.a,c.d,c.l,14,7,[0,f(C('140,344* 166,336 190,346 214,336 238,346 262,336 290,344* 292,384 138,384'),c.n)+f(C('140,356* 166,348 190,358 214,348 238,358 262,348 290,356* 292,384 138,384'),c.g)+ct(f(C('140,364* 166,356 190,366 214,356 238,366 262,356 290,364* 292,384 138,384'),'#2fa58c')+n(q('M214,210L214,336'),c.d,4))]),
mon('186,262* 242,262* 242,314* 186,314*',c.n,c.nd,c.nl,6,4,[0,tr(214,288,14,c.g)+ct(n(q('M214,266L214,272M214,304L214,310M192,288L198,288M230,288L236,288M198,272L203,277M225,299L230,304M230,272L225,277M203,299L198,304'),c.g,4)+tr(214,288,8,c.a))]),mon('184,216 214,226 246,216 250,228 214,244 180,228',c.g,c.gd,c.gl,5,3)]);
{let v='';const T=ong('190,226,1 184,262,1 196,300,1 214,316,1 232,300,1 246,262,1 238,226,1'),m=15;if(TO){for(let i=0;i<=m;i++){const p=T.at(i/m,0);v+=tr(p[0],p[1],6.4,MUC);}for(let i=0;i<=m;i++){const p=T.at(i/m,0);v+=tr(p[0],p[1],4.2,i%5===0?c.g:'#3fc0a0');}}s+=v;}
s+=nhom([mon('126,236 172,232 208,218 240,214 264,228 271,254 254,274 214,284 126,284',c.a,c.d,c.l,15,7,[0,ct(n(q('M222,240Q206,252 186,254M236,262Q214,270 190,270'),c.d,4))]),mon('136,230* 114,236 108,258 118,284* 144,282 148,234',c.w,c.wd,0,4)]);
{const vu=[[62,306,3],[77,316,1],[92,318,-1],[107,312,-3]];s+=nhom([mon('122,238 98,236 76,244 67,260 78,274 104,280 124,274',c.f,c.fd,c.fl,6,4),chi('75,261,7 65,282,6.8 61,301,5.4',c.f,c.fd,0,-1),chi('87,268,7.2 78,292,6.8 76,311,5.4',c.f,c.fd,0,-1),chi('100,270,7.2 93,294,6.8 91,313,5.4',c.f,c.fd,0,-1),chi('113,268,7 108,290,6.6 106,307,5.4',c.f,c.fd,0,-1)],.42)+f(vu.map(v=>C(`${v[0] - 7},${v[1] - 7}* ${v[0] + 6},${v[1] - 6}* ${v[0] + 4},${v[1] + 10} ${v[0] - 6 + v[2]},${v[1] + 30}* ${v[0] - 7},${v[1] + 10}`)).join(''),c.m,`stroke="${MUC}" stroke-width="3.4" stroke-linejoin="round"`)+ct(n(q('M84,248Q78,254 80,264M98,246Q92,255 94,266M111,247Q106,256 108,266'),c.fd,3));}
s+=cc(214,214,dg('dau',214,214,bd(0,0,212,160,1.22,3,0,()=>{let s='';
s+=nhom([mon('0,-60 30,-54 50,-30 52,0 46,26* 36,20 -36,20 -46,26* -52,0 -50,-30 -30,-54',c.t,c.td,c.tl,8,5)]);
s+=manh(.6,()=>vien(H(HMAT)))+matNguoi(c,{mat:'lim',nx:-2,mayS:'-8,-16,2 -24,-24,5 -44,-24,0',mieng:n(q('M-15,32Q0,37 15,32'),c.mo,4)+f(q('M-11,33L-4,34.4L-8,44ZM11,33L4,34.4L8,44Z'),'#fff',`stroke="${c.mo}" stroke-width="2" stroke-linejoin="round"`)});
s+=nhom([mon('-44,-50 -35,-78 -12,-96 12,-96 35,-78 44,-50 30,-24 0,-18 -30,-24',c.a,c.d,c.l,9,5,[0,ct(n(q('M-4,-94Q-22,-78 -30,-52M4,-94Q22,-78 30,-52M0,-94L0,-50'),c.d,4))]),mon('-60,-62* -48,-38 -24,-28 0,-26 24,-28 48,-38 60,-62* 64,-38 48,-18 24,-10 0,-8 -24,-10 -48,-18 -64,-38',c.n,c.nd,c.nl,6,5),mon('-13,-98 13,-98 10,-90 -10,-90',c.g,c.gd,c.gl,3,2),mon(tron(0,-110,12),'#ff4a4a','#a3122e','#ffb3a0',5,4),mon('0,-26 12,-19 0,-10 -12,-19',c.g,c.gd,c.gl,3,2)]);
return s;})),'0 5r3y2 9r-4 15r5y4! 19 22r3y2 26r-4 32r5y4! 36');
s+=cc(238,146,dg('bua',238,146,bd(0,0,248,140,1.06,-8,0,()=>{const b=laBua(0,0,1,0,c,1);return nhom([b])+ct(f(C('-18,46* -9,58 -3,50 4,62 10,48 18,54* 16,66* 9,56 4,70* -3,58 -9,66* -15,56'),'#5a1a14'))+lua(-1,78,34,'#ff7a2b','#ffc53a','#fff3b0',0,0);})),'0 5r4 9r-16 14r12! 19 22r4 26r-16 31r12! 36');
return s;}),'0 4h.95w1.03 8y-26~ 11y-26 14.5h.93w1.05! 18 21h.95w1.03 25y-26~ 28y-26 31.5h.93w1.05! 36');
return s;});
return s+ct([[44,130,5],[66,96,4],[30,180,4],[378,240,5],[366,290,4],[92,66,4]].map(p=>tr(p[0],p[1],p[2],'#ffc04a')).join(''));
};
const _jg=JG[5];
Object.assign(JG,{
1:{..._jg,f:'#a9dccb',fd:'#62a8a6',a:'#4b5fae',d:'#2b387a',l:'#93a6ec',n:'#2a2450',nd:'#161230',nl:'#6a62a8',ma:'#7a5a2a',k:'#101030'},
2:{..._jg,f:'#9fdccb',fd:'#58a3a2',a:'#2f86a8',d:'#1d5575',l:'#8ad6e8',lo:'#f6fbff',lod:'#b2c6e4',lol:'#ffffff',ma:'#e0742a',k:'#14183a'},
3:{..._jg,f:'#c3e8dc',fd:'#7ab4b4',a:'#a01f3e',d:'#5c0f2c',l:'#e8607a',n:'#231a3a',nd:'#120c20',nl:'#5f5290',ma:'#e8303c',k:'#12081a'},
4:{..._jg,f:'#8fd6c6',fd:'#469494',a:'#5a3aa8',d:'#321f6c',l:'#a48af0',n:'#2b1c46',ma:'#ffb02e',k:'#0e0a26'}
});
const dauThi=(c,o)=>{let s=nhom([...(o.sau||[]),mon('0,-60 30,-54 50,-30 52,0 46,26* 36,20 -36,20 -46,26* -52,0 -50,-30 -30,-54',c.t,c.td,c.tl,8,5),mon('-37,-2* -52,-10 -62,-8* -56,8 -39,18',c.f,c.fd,c.fl,4,3),mon('37,-2* 52,-10 62,-8* 56,8 39,18',c.f,c.fd,c.fl,4,3)]);
s+=manh(.6,()=>vien(H(HMAT)))+matGon(matNguoi(c,o));
s+=cc(0,-24,bd(0,-24,0,-24,1,o.mu||0,0,()=>nhom([mon('-44,-50 -35,-78 -12,-96 12,-96 35,-78 44,-50 30,-24 0,-18 -30,-24',o.m1||c.a,o.m2||c.d,o.m3||c.l,9,5,[0,ct(n(q('M-4,-94Q-22,-78 -30,-52M4,-94Q22,-78 30,-52'),o.m2||c.d,4))]),mon('-60,-62* -48,-38 -24,-28 0,-26 24,-28 48,-38 60,-62* 64,-38 48,-18 24,-10 0,-8 -24,-10 -48,-18 -64,-38',c.n,c.nd,c.nl,6,5),mon('-13,-98 13,-98 10,-90 -10,-90',c.g,c.gd,c.gl,3,2),mon(tron(0,-110,12),'#ff4a4a','#a3122e','#ffb3a0',5,4)])),o.kmu);
if(o.bua!==0)s+=cc(0,-22,dg('bua',0,-22,manh(.5,()=>nhom([laBua(o.xb||0,o.yb||-22,o.kb||.86,o.gb||0,c,0)]))),o.bua);
return s;};
const giayVai=(x,y,k,r,lat,m)=>bd(0,0,x,y,k,r,lat,()=>[mon('-11,-14* 12,-14* 14,2 13,16* -38,16* -46,5 -35,0 -14,-2',m[0],m[1],m[2],5,4),mon('-45,13* 14,13* 14,24* -34,25 -44,21','#fdf9f0','#c6bdd6',0,3)]);
const boTu=(c,x,y,k)=>bd(0,0,x,y,k,0,0,()=>mon('-23,-20* 23,-20* 23,20* -23,20*',c.n,c.nd,0,3,0,[0,ct(n(q('M-18,-15L18,-15L18,15L-18,15Z'),c.g,2.2)+n(q('M-15,11Q-11,6 -7,11Q-3,6 1,11Q5,6 9,11Q12,7 15,11'),c.gd,2.2))+f(C('-6,0* -4,-7 4,-12 15,-12* 10,-4 6,1 13,6* 2,7 -5,5 -9,2')+C('-4,-1* -6,-8 -10,-11 -13,-11* -13,-5 -9,1'),c.g)+ct(n(q('M-6,3Q-12,4 -12,-1L-15,1'),c.g,2.4))]));
const taySoang=(c,x,y,k,r,lat,nam)=>bd(0,0,x,y,k,r||0,lat,()=>{const X=nam?[-33,-19,-5,9]:[-34,-20,-6,8];return nhom([mon('14,-22 -10,-24 -32,-16 -42,-2 -32,14 -6,20 14,16',c.f,c.fd,c.fl,6,4),...X.map((v,i)=>chi(nam?`${v},0,6.4 ${v - 3},12,7.4 ${v - 1},25,6.6`:`${v + 2},4,6.6 ${v - 4 + i},24,6.2 ${v - 6 + i * 1.5},40,4.6`,c.f,c.fd,0,-1))],.42)+f(X.map((v,i)=>C(nam?`${v - 6},25* ${v + 4},25* ${v + 5},31 ${v + 3},38* ${v - 4},32`:`${v - 12 + i * 1.5},36* ${v - 1 + i * 1.5},37* ${v - 3 + i},48 ${v - 9 + i * 2},62* ${v - 11 + i},48`)).join(''),c.m,`stroke="${MUC}" stroke-width="${s1(3 * Math.max(.7, k))}" stroke-linejoin="round"`);});
const vaiLien=(p,t,c,b,m)=>f(C(p),c.a)+(t?ct(b?f(V(t),c.l)+f(V(b),c.d):n(q(t),c.l,5)):'')+(m?f(V(m),MUC):'');
const canhDoi=(x,y,k,r,lat,m,xg)=>bd(0,0,x,y,k,r,lat,()=>{const w=H('0,-6 26,-62 74,-118* 118,-134 170,-128* 180,-76 178,-22* 154,-34 134,-6* 116,-16 94,22* 72,6 44,42* 26,28 0,26'),L=['0,8,8 28,-58,7.5 74,-116,6.5 86,-134,0','70,-112,5.5 118,-126,4.500 170,-128,0','70,-112,5 130,-72,4 178,-22,0','70,-112,5 104,-52,4 134,-6,0','70,-112,4.500 80,-40,3.6 94,22,0'].map(v=>ong(v));
return vien(w)+khoi(w,m[0],m[1],m[2],8,7,[0,ct(f(C('70,-108 100,-80 118,-40 134,-6* 116,-16 94,22* 84,-30'),m[1],'opacity=".55"'))])+manh(.55,()=>vien(L))+L.map(t=>f(t.d,xg[0])+f(t.vach(.5,.5,0,1),xg[1])).join('');});
HINH.jiang[1]=k=>{const c=JG[1];MUC=c.k;let s=diaToi('#3f5aa0','#0f1436','#a8e8d8',280,120);
if(TO)s+=cat(vongDia(166),tr(292,112,46,'#f4ffe8','opacity=".25"')+tr(292,112,32,'#f4ffe0')+f(C('20,300 90,270 170,290 260,268 340,290 400,270 400,400 20,400'),'#1b2450'));
s+=trongDia(f('M0,352Q200,338 400,352L400,420L0,420Z','#3a4a5e')+ct(f('M0,352Q200,338 400,352L400,361Q200,347 0,361Z','#7fa8a0')),350);
s+=bd(200,392,200,384,.95,0,0,()=>{let s='';
s+=nhom([mon('252,96* 300,84* 350,120* 340,352* 268,352*','#8a4a34','#54262a','#cf8a5e',9,7,[0,ct(n(q('M282,100L292,346M318,110L316,346'),'#54262a',4))+bd(0,0,304,190,1,0,0,()=>tr(0,0,22,c.g)+ct(tr(0,0,15,'none',`stroke="${'#8a4a34'}" stroke-width="3.5"`)+f(q('M-6,-6L6,-6L6,6L-6,6Z'),'#8a4a34')))])]);
s+=cc(180,330,(()=>{let s='';
s+=nhom([mon('126,240 154,222 180,216 206,222 234,240 246,300 246,360 114,360 114,300',c.a,c.d,c.l,12,6,[0,n(q('M180,222L180,350'),c.d,4)]),boTu(c,180,288,1.05)]);
s+=cc(140,252,nhom([mon('176,226 128,230 86,234* 78,268* 122,273 156,262 176,246',c.a,c.d,c.l,9,6),mon('90,230* 72,234 68,252 74,272* 92,270',c.w,c.wd,0,4)])+vaiLien('136,236* 162,228* 182,226 192,243 171,262.5* 150,250','124,233.6,3.8 136,232.3,3.8 152,228.3,1',c,'135,263.2,5.8 149,258.2,6.2 162,252.6,5.3 178,241.3,0','145,271,3.7 164,262.2,3.7 175,255.1,2.2 188,242.9,0')+taySoang(c,66,250,.8,0,0),'0 6r3 12r-9! 18r-6 24r4 32')+nhom([mon('152,224 180,234 208,224 212,236 180,250 148,236',c.g,c.gd,c.gl,4,3)]);
s+=cc(180,220,dg('dau',180,220,bd(0,0,180,162,1.12,-5,0,()=>dauThi(c,{mat:'nham',mu:-9,mayS:'-8,-13,2 -22,-23,4 -40,-20,0',mieng:cc(0,32,f(C('-13,28* 0,20 13,28* 12,42 0,48 -12,42'),MUC)+f(C('-8,42 0,37 8,42 0,46'),'#c05a7a')+f(q('M-10,28L-5,27L-7,34ZM10,28L5,27L7,34Z'),'#fff'),'0h.7 7h.6 10h1.25 16h1.3 19h.6 30')+ct(f(C('33,12* 38,20 33,26 28,20'),'#c8f4ff',`stroke="${MUC}" stroke-width="2.2"`)),xb:-5,kb:.45,gb:2,bua:'0 8r10 12r-14 16r10 20 32'}))),'0 7r3y3 10r-10y-4 16r-10y-4 19r3y2 30');
s+=cc(240,280,nhom([chi('206,238,0 236,254,17 252,284,16 246,262,14 236,240,12',c.a,c.d,0,1),chi('250,296,15 254,268,14 240,238,12',c.a,c.d,c.l,1),mon('226,242 236,222 252,228 252,246 238,252',c.w,c.wd,0,4)])+nhomTay(tayDuoi(c,236,230,.7,208,0,.9,.2),'#3f8a8c'),'0 7r4 10r-6 16r-6 19r3 30');
return s;})(),'0 7y5 10y-4 16y-4 19y3 30');
s+=nhom([mon('58,310* 306,310* 296,392* 70,392*','#a05a3c','#64302c','#e8a270',9,8,[0,ct(n(q('M62,338Q180,346 302,338M66,366Q180,374 298,366'),'#64302c',4))+bd(0,0,182,354,1,0,0,()=>f(C('0,-24* 14,-10 30,-6 14,4 0,24* -14,4 -30,-6 -14,-10'),c.g)+tr(0,-2,6,'#a05a3c'))]),mon('48,300* 316,300* 314,322* 50,322*','#c27a4e','#7a3f30','#f4c08c',4,5)]);
return s;});
return s+[[330,176,16],[350,140,22],[368,96,28]].map((p,i)=>cc(p[0],p[1],TO?n(q(`M${p[0] - p[2] * .5},${p[1] - p[2] * .45}L${p[0] + p[2] * .5},${p[1] - p[2] * .45}L${p[0] - p[2] * .5},${p[1] + p[2] * .45}L${p[0] + p[2] * .5},${p[1] + p[2] * .45}`),'#c8f4e8',p[2]*.24):'',`0o0k.6 ${4 + i * 5}o0k.6 ${9 + i * 5}o1k1 ${20 + i * 3}o1y-6 ${28 + i * 3}o0y-14 40`)).join('');};
HINH.jiang[2]=k=>{const c=JG[2];MUC=c.k;let s=diaToi('#5a86c8','#16224e','#e0f4ff',200,150);
if(TO)s+=cat(vongDia(166),[[60,120,5],[110,70,4],[312,84,5],[348,150,4],[46,176,4],[330,236,5],[96,128,3.4],[80,312,4]].map(p=>tr(p[0],p[1],p[2],'#fff','opacity=".85"')).join('')+f(C('20,310 100,280 190,300 300,276 400,304 400,400 20,400'),'#3a5a94'));
s+=datThon(f(C('-20,340 80,330 200,340 320,328 420,340 420,420 -20,420'),'#eaf4ff')+ct(f(C('-20,362 100,350 220,362 340,348 420,360 420,420 -20,420'),'#bfd4f0')),334,334);
s+=cc(224,368,ct(el(226,364,58,9,'#8fa8d0')),'0 4w1.1 9w.5o.6 13w.5o.6 17w1.15! 21w1 26w.5o.6 30w.5o.6 34w1.1! 38');
const long=(v,a,b)=>mon(v,c.lo,c.lod,c.lol,a||4,b||6);
s+=bd(214,366,225,366,.94,0,0,()=>cc(214,364,(()=>{let s='';
{const m=['#4a3480','#2b1c52','#8a74d0'],q3=['#7fc4da','#3f86a4','#d0f2fb',1];s+=nhom([chi('236,276,14 246,308,14.500 284,317,12',...q3),...giayVai(288,318,.76,-78,0,m),chi('206,276,14 206,318,13 206,350,12',...q3),...giayVai(206,350,.86,0,0,m)]);}
s+=cc(186,230,nhom([mon('220,214 160,202 94,184* 88,215* 150,232 220,250',c.a,c.d,c.l,7,6),long('70,178 90,177* 98,189 112,198* 99,204 100,219* 70,216',3,5)])+taySoang(c,58,196,.78,5,0),'0 4r5 9r-6 17r8! 21 26r-6 34r8! 38');
s+=cc(290,240,nhom([long('160,278 214,284 268,278 286,297* 267,294 257,308* 241,297 222,311* 206,297 182,308* 172,294 142,297*',4,6),mon('176,226 214,214 252,226 267,254 274,285* 258,292 236,285 214,293 192,285 170,292 154,285* 161,254',c.a,c.d,c.l,11,6,[0,f(C('146,271* 170,281 192,274 214,282 236,274 258,281 282,271* 282,300 146,300'),c.g)]),boTu(c,222,256,.8)]),'0 4w1.04h.96 9w.97h1.05 17w1.05h.94! 21 26w.97h1.05 34w1.05h.94! 38');
s+=cc(176,244,nhom([mon('192,225 150,231 102,246* 98,284* 148,279 176,264 192,246',c.a,c.d,c.l,8,7),long('72,244 93,239* 101,253 114,258* 106,269 112,282* 100,286 91,299* 72,293',4,6)])+vaiLien('154,238* 176,229* 200,228 200,246 188,271* 166,254','142,238.5,4.7 154,234.8,4.7 167,229.4,3.5 186,222.2,0',c,'147,271.1,4.9 156,267.7,5.3 168,261.9,5.5 177,257.5,5 194,247.4,0','154,278,3.8 176,268.4,3.7 187,263.4,3 198,255.8,0')+taySoang(c,62,268,.92,0,0),'0 4r5 9r-7 17r9! 21 26r-7 34r9! 38');
s+=cc(214,214,dg('dau',214,216,bd(0,0,214,150,1.12,3,0,()=>nhom([long('-26,40 0,46 26,40 52,48* 40,55 43,64* 26,58 14,66* 1,58 -13,66* -23,58 -38,65* -38,55 -52,50*',0,7)])+dauThi(c,{mat:'sac',nx:-3,sau:[long('-36,-4* -52,14 -76,22* -58,31 -62,50* -36,44 -20,30',4,5),long('36,-4* 52,14 76,22* 58,31 62,50* 36,44 20,30',4,5)],mayS:'-6,-11,2 -21,-22,6 -43,-27,0',mieng:f(C('-23,28* -12,33 0,33 9,29* 5,40 -6,43 -17,40'),MUC)+f(q('M-19,31L-11,32L-14,42ZM5,32L-2,32L1,41Z'),'#fff'),
xb:21,yb:-29,kb:.78,gb:-3,kmu:'0 4y0 9y-10 15y-10 18y3! 21 26y-10 32y-10 35y3! 38',bua:'0 4r0 9r-20h.8 15r-24h.75 18r6! 21 26r-20h.8 32r-24h.75 35r6! 38'}))),'0 4y3 9y-2 17y4! 21 26y-2 34y4! 38');
return s;})(),'0 4h.95w1.04 9y-22~ 13y-22 17h.93w1.06! 21 22h.95w1.04 26y-22~ 30y-22 34h.93w1.06! 38'));
return s+ct([[52,334,7],[350,330,8]].map(p=>tr(p[0],p[1],p[2],'#fff')).join(''));};
HINH.jiang[3]=k=>{const c=JG[3];MUC=c.k;let s=diaToi('#8a2f5a','#1c0b28','#ff9ab0',200,140);
if(TO)s+=cat(vongDia(166),tr(110,110,50,'#ffe0d8','opacity=".22"')+tr(110,110,36,'#ffece0')+[[250,70,1,0],[330,130,.8,1],[60,200,.7,0]].map(p=>bd(0,0,p[0],p[1],p[2],0,p[3],()=>f(q('M0,0L-6,-8L-8,-2Q-24,-14 -40,-4Q-28,-4 -26,6Q-16,0 -10,8L0,12L10,8Q16,0 26,6Q28,-4 40,-4Q24,-14 8,-2L6,-8Z'),'#2c1034'))).join(''));
s+=bd(200,392,200,388,.94,0,0,()=>{let s='';
s+=cc(200,210,nhom([mon('200,206 144,216 96,262 62,330 40,392* 76,374 104,398* 134,376 166,400* 200,380 234,400* 266,376 296,398* 324,374 360,392* 338,330 304,262 256,216',c.n,c.nd,c.nl,12,7),mon('200,214 158,224 122,270 104,340 104,384 134,364 166,388* 200,368 234,388* 266,364 296,384 296,340 278,270 242,224','#d8304a','#8e1230',0,0,6)]),'0 10w1.07 20w.97 32');
s+=nhom([0,1].flatMap(l=>[bd(200,0,200,0,1,0,l,()=>chi('177,318,12.500 176,352,11.500 176,372,11','#b9aee4','#7d6fb8','#e9e3fc',1)),...giayVai(l?224:176,371,.84,0,l,['#4a3a86','#2a1f56','#8f7dd6'])]));
s+=nhom([mon('152,224 178,212 200,210 222,212 248,224 258,276 254,326 230,338 200,342 170,338 146,326 142,276',c.a,c.d,c.l,12,6,[0,f(C('138,304* 170,312 200,306 230,312 262,304* 262,350 138,350'),c.n)+f(C('138,316* 170,324 200,318 230,324 262,316* 262,324 230,332 200,326 170,332 138,324'),c.g)+n(q('M200,216L200,304'),c.d,4)]),boTu(c,190,280,.96)]);
s+=cc(150,244,nhom([mon('186,222 134,226 84,232* 78,264* 124,269 160,260 184,244',c.a,c.d,c.l,9,6),mon('90,226* 72,232 68,250 76,270* 94,268',c.w,c.wd,0,4)])+vaiLien('142,234* 170,225* 194,226 200,244 174,261* 156,248','108,233.3,3.6 121,231.4,3.4 133,229.2,2',c,'138,261.5,5.4 155,255.3,6.2 167,250.6,5.3 183,241,0','138,270.9,3.8 155,266,3.8 169,260,3.6 182,255.6,2 189,251.1,0')
+cc(58,268,n(q('M25,338L21,284Q21,264 40,263L74,263Q93,264 93,284L89,338'),MUC,12)+n(q('M25,338L21,284Q21,264 40,263L74,263Q93,264 93,284L89,338'),'#d99a55',5.6)+nhom([...[[40,323],[74,323],[57,320]].map(p=>mon(tron(p[0],p[1],13,12),'#ff4a5a','#b81e3c','#ffb0b0',4,3,[0,ct([[-6,-1],[0,3],[6,-1],[-3,8],[4,8]].map(v=>el(p[0]+v[0],p[1]+v[1],1.4,2,'#ffe08a')).join(''))])),mon('22,335* 92,335* 85,367 29,367','#e0a55e','#9a6030','#ffdca0',5,4,[0,ct(n(q('M24,346L90,346M27,357L87,357M40,335L43,367M57,335L57,367M74,335L71,367'),'#9a6030',3))])])+ct([[40,312],[74,312],[57,309]].map(p=>f(C(`${p[0] - 8},${p[1] - 1}* ${p[0] - 3},${p[1] - 3} ${p[0]},${p[1] - 6}* ${p[0] + 3},${p[1] - 3} ${p[0] + 8},${p[1] - 1}* ${p[0] + 4},${p[1] + 2} ${p[0]},${p[1] + 6}* ${p[0] - 4},${p[1] + 2}`),'#6fce62',`stroke="${MUC}" stroke-width="2.4" stroke-linejoin="round"`)).join('')),'0 10r7 18r-7 26r4 34')+taySoang(c,66,248,.8,0,0,1),'0 10r-3 22r3 34');
s+=f(q('M146,140L254,140L250,206L200,238L150,206Z'),c.nd)+nhom([mon('196,232* 168,214 142,176 128,130* 116,176 126,214 158,238',c.n,c.nd,c.nl,6,5),mon('204,232* 232,214 258,176 272,130* 284,176 274,214 242,238',c.n,c.nd,c.nl,6,5)]);
s+=cc(200,214,dg('dau',200,216,bd(0,0,200,156,1.1,4,0,()=>dauThi({...c,ho:'#ff7f98'},{mat:'lim',nx:-2,mayS:'-8,-15,2 -24,-25,5 -44,-23,0',bua:0,mieng:el(0,34,10,8.500,c.mo)+el(0,35,7.600,6,'#5f9ea2')+el(1,34,5,4,c.mo)+f(q('M-10,32L-4,33L-7.5,42ZM10,32L4,33L7.5,42Z'),'#fff',`stroke="${c.mo}" stroke-width="1.8" stroke-linejoin="round"`)+f(V('4,37,6.200 14,60,6.600 33,98,6.600'),MUC)+f(V('1,33,4.200 14,60,4.200 33,98,4.200'),'#9ad06a')+ct(f(V('0,33,1.200 12,60,1.200 31,98,1.200'),'#dcf8b0')+n(q('M8,49L16,45M18,70L26,66'),'#4f8f45',3))+cc(0,32,f(C('-11,33* -7,25 0,28 7,25 11,33* 5,33 0,34.500 -5,33'),'#5f9ea2',`stroke="${c.mo}" stroke-width="2.4" stroke-linejoin="round"`),'0 6w.86 9 12w.86 15 18w.86 21 32')}))),'0 6r5y3 20r5y3 25r-4 34');
s+=cc(240,300,(()=>{let s='';
s+=nhom([chi('244,240,15 288,272,16 282,302,14 252,296,12',c.a,c.d,c.l,1),mon('262,286 256,308 238,306 236,284 250,278',c.w,c.wd,0,4)]);
s+=nhom([mon('200,250* 258,250* 252,314 244,320 214,320 206,314','#ffe4ec','#e0a8bc','#fff',4,5,[f(C('196,268* 212,264 230,270 246,265 262,268* 256,330 202,330'),'#ff5a78')+ct(f(C('240,268 262,266 256,330 236,330'),'#d8304a')+tr(218,286,4,'#ffc0cc')+tr(230,300,3.4,'#ffc0cc')+tr(222,308,2.6,'#ffc0cc'))]),mon('194,244* 264,244* 264,256* 194,256*','#fff','#d8c0d0',0,0,3),mon('252,226 266,224 274,236 262,252 250,246 246,234','#ff4a5a','#b81e3c','#ffb0b0',4,3,[0,ct(tr(258,236,1.6,'#ffe08a')+tr(265,238,1.6,'#ffe08a')+tr(259,244,1.6,'#ffe08a'))]),mon('248,226* 258,218 270,222* 262,230','#5fbf5a','#2f8f45',0,2,2)]);
s+=nhomTay([ngon('256,281 238,277 219,279',5.4,c),ngon('256,291 238,288 216,290',5.6,c),ngon('256,301 238,300 216,301',5.6,c),ngon('255,310 238,311 220,312',5.2,c),mon('246,274 262,274 270,288 268,308 256,317 246,312',c.f,c.fd,c.fl,4,4),ngon('262,282 254,270 243,265',5.8,c)],'#3f8a8c')+nhom([mon('264,276* 276,274* 284,296 278,318* 264,316* 270,296',c.w,c.wd,0,4)])+f([[217,279],[214,290],[214,301],[218,312]].map(p=>C(`${p[0] + 3},${p[1] - 5}* ${p[0] - 8},${p[1] - 3} ${p[0] - 16},${p[1] + 3}* ${p[0] - 6},${p[1] + 5} ${p[0] + 3},${p[1] + 5}*`)).join(''),c.m,`stroke="${MUC}" stroke-width="2.6" stroke-linejoin="round"`);
return s;})(),'0 6y2 20y2 25y5 34');
return s;});
return s;};
HINH.jiang[4]=k=>{const c=JG[4];MUC=c.k;let s=diaToi('#3a55b0','#0d1034','#ffe08a',280,110);
if(TO)s+=cat(vongDia(166),tr(284,108,62,'#fff0b8','opacity=".25"')+tr(284,108,44,'#fff3c8')+f(C('20,340 80,310 120,330 170,300 230,330 290,306 400,340 400,400 20,400'),'#25357e')+f(C('20,366 90,346 160,360 240,344 330,362 400,350 400,410 20,410'),'#1a2560'));
s+=cc(206,220,(()=>{let s='';const m=['#7a4ad0','#40246f','#c4a0ff'],xg=['#3a2a6a','#1d1440'];
s+=cc(236,230,dg('canhP',236,230,canhDoi(236,236,.82,-14,0,m,xg)),'0 6r14w.9 11r-12! 17r14w.9 22r-12! 28 40')+cc(176,230,dg('canhT',176,230,canhDoi(176,236,.82,14,1,m,xg)),'0 6r-14w.9 11r12! 17r-14w.9 22r12! 28 40');
s+=cc(248,246,nhom([mon('236,230 270,232 318,246* 318,278* 280,272 240,266',c.a,c.d,c.l,9,6),mon('312,242* 330,248 332,266 322,284* 306,278',c.w,c.wd,0,4)])+taySoang(c,332,264,.76,10,1),'0 9r5 20r-6 30');
s+=cc(164,246,cc(74,184,dg('chuong',74,184,bd(74,80,74,184,.94,0,0,()=>nhom([mon(tron(74,180,9),c.g,c.gd,0,3,2),chi('74,116,5 74,48,5','#c2414a','#7a1c34','#ff9a90',1),mon(tron(74,46,8),c.g,c.gd,0,3,2),mon('74,104 90,113 98,140 110,164* 38,164* 50,140 58,113',c.g,c.gd,c.gl,8,6,[0,ct(n(q('M54,140Q74,148 94,140'),c.gd,4))]),mon('34,160* 114,160* 112,173* 36,173*',c.g,c.gd,c.gl,3,3)]))),'0 5r-16! 7r16! 9r-16! 11r16! 13r-10 15 24r-16! 26r16! 28r-10 30')+nhom([mon('188,222 150,226 118,196* 96,222* 124,258 160,272 180,262',c.a,c.d,c.l,9,6),mon('122,192* 104,186 88,200 86,216* 102,228',c.w,c.wd,0,4)])+nhomTay(tayNam(c,74,184,.8,0,0),'#3f8a8c'),'0 9r4 20r-6 30');
s+=cc(214,320,nhom([chi('232,306,14 246,334,13 270,341,11','#7d68d2','#4a3a98','#c0b2f8',1),...giayVai(273,342,.74,-74,0,['#3a2a7a','#21174e','#8f7be0']),chi('194,306,14 198,338,13 208,352,11.500','#7d68d2','#4a3a98','#c0b2f8',1),...giayVai(210,353,.74,-30,0,['#3a2a7a','#21174e','#8f7be0'])]),'0 9r-7 20r7 30');
s+=nhom([mon('158,232 184,220 206,218 228,220 254,232 262,280 262,308 282,332* 246,322 228,336* 206,320 182,334* 166,318 142,326* 152,296 150,270',c.a,c.d,c.l,12,6,[0,n(q('M206,224L206,314'),c.d,4)]),mon('182,266* 230,266* 230,314* 182,314*',c.n,c.nd,c.nl,5,4,[0,tr(206,290,14,c.g)+bd(0,0,206,290,.16,0,0,()=>f(q('M0,0L-6,-8L-8,-2Q-24,-14 -40,-4Q-28,-4 -26,6Q-16,0 -10,8L0,12L10,8Q16,0 26,6Q28,-4 40,-4Q24,-14 8,-2L6,-8Z'),MUC,'transform-origin="0 0"'))]),mon('176,230 206,240 236,230 240,242 206,256 172,242',c.g,c.gd,c.gl,4,3)])+vaiLien('142,236* 168,244* 166,240* 140,258*','',c)+vaiLien('270,238* 244,246* 246,244* 272,262*','',c);
s+=cc(168,314,nhom([laBua(166,312,.62,16,c,0),laBua(246,312,.62,-18,c,0)]),'0 6r8 17r-8 28r6 40');
s+=cc(206,226,dg('dau',206,226,bd(0,0,206,170,1.06,-4,0,()=>dauThi(c,{mat:'sac',nx:2,bua:0,mayS:'-7,-12,2 -21,-22,5 -41,-25,0',mieng:f(C('-17,28* 0,33 17,28* 11,41 0,44 -11,41'),MUC)+f(q('M-13,30L-6,31L-9,39ZM13,30L6,31L9,39Z'),'#fff')+ct(f(C('-7,40 0,37 7,40 0,43'),'#ff6a7a'))}))),'0 9r-5 20r5 30');
return s;})(),'0 6y10 11y-12 17y8 22y-12 32y4 40');
s+=cc(74,140,ct(n(q('M28,226Q18,246 26,270M14,218Q0,246 12,278M118,234Q128,250 122,270'),'#ffe9a0',5)),'0o0k.8 5o0k.8 7o1k1! 11o.2k1.15 13o1k1 15o0k1.15 23o0k.8 26o1k1! 30o0k1.2 40');
return s;};
const QC={dragon:['#1fa8b8','#ff7a4a','#ffd257'],phoenix:['#ff8a2b','#e8403a','#ffd257'],cat:['#8f7bff','#ffb52e','#ff9cc6'],wolf:['#35c4d6','#a57bff','#e3ecff'],hero:['#ffb52e','#ec4a3c','#fff0a8'],sage:['#35bd98','#f58fb5','#ffe08a'],tree:['#5cc46a','#ff9f3a','#ff9cc4'],star:['#8b6cff','#ff7fc0','#ffd644']};
const QV={dragon:c=>tr(0,0,9,MUC)+tr(0,0,5.5,c[2])+tr(-1.6,-1.8,1.8,'#fff'),phoenix:c=>{const h=H('0,16* -10,4 -7,-8 1,-18* 9,-6 8,6');return vien(h)+f(h.d,c[1])+f(C('0,13* -5,4 -2,-4 1,-9* 5,-2 4,6'),c[2]);},
cat:c=>{const L=[[0,4,6.5],[-8,-4,3.4],[-2.8,-8.5,3.4],[3.8,-8.5,3.4],[8.6,-3.6,3.4]];return L.map(p=>tr(p[0],p[1],p[2]+2.6,MUC)).join('')+L.map(p=>tr(p[0],p[1],p[2],c[2])).join('');},
wolf:c=>n(q('M0,-13L0,13M-11.3,-6.5L11.3,6.5M-11.3,6.5L11.3,-6.5'),MUC,8)+n(q('M0,-13L0,13M-11.3,-6.5L11.3,6.5M-11.3,6.5L11.3,-6.5'),'#cfeaff',3.6),hero:c=>{const h=H('0,-15* 11,0* 0,15* -11,0*');return vien(h)+f(h.d,c[2])+f(q('M0,-15L11,0L0,15Z'),c[0]);},
sage:c=>{const h=H('0,15* -11,4 -8,-9 0,-16* 8,-9 11,4');return vien(h)+f(h.d,c[1])+f(C('0,15* 0,2 0,-16* 8,-9 11,4'),'#ffc6dc');},tree:c=>{const h=H('-2,16* -11,2 -6,-10 6,-16* 11,-2 6,10');return vien(h)+f(h.d,c[0])+n(q('M-1,12Q0,0 5,-11'),MUC,2.4);},
star:c=>{const h=H('0,-16* 4.5,-5* 16,-4* 7,4* 10,15* 0,9* -10,15* -7,4* -16,-4* -4.5,-5*');return vien(h)+f(h.d,c[2]);}};
const NHOQ={};
function quang(l,k){if(k<2||!QC[l])return'';const kh=l+k;if(NHOQ[kh])return NHOQ[kh];
TO=CD=1;CANH=0;NET=4.5;DEM=900;MUC='#14202c';const c=QC[l],m=k<4?0:k<6?1:k<8?2:3;
const net=(a0,d,R,w)=>{const P=(r,k0)=>[0,1,2,3,4,5,6].map(i=>{const e=i/6,a=(a0+d*e)*PI/180;return`${s1(200 + r * Math.cos(a))},${s1(212 + r * Math.sin(a))},${s1(k0 * Math.pow(Math.sin(PI * Math.pow(e, .6)), .8))}`;}).join(' ');return V(P(R,w))+V(P(R+w+3.5,w*.24));};
let net1='',troi='',lap4='';const vang=rg('q',200,212,246,`.68:${c[0]}/0 .72:${c[0]}/${[.42, .5, .55, .62][m]} .82:${c[0]}/${[.16, .2, .24, .3][m]} 1:${c[0]}/0`)+tr(200,212,246,u('q'));
if(m>0)net1=f(net(-60,118,194,5.5)+net(120,118,194,5.5),c[0])+(m>1?f(net(78,30,194,3.5)+net(258,30,194,3.5),c[1]):'');
if(m>2)troi=[...Array(24)].map((_,i)=>{const a=i*PI/12;return tr(200+212*Math.cos(a),212+212*Math.sin(a),i%3?2.2:4.2,i%3?c[0]:c[2],i%3?'':`stroke="${MUC}" stroke-width="2"`);}).join('');
if(m>1){const N=m>2?5:3;troi+=[...Array(N)].map((_,i)=>{const a=(i*360/N-68)*PI/180;return bd(0,0,200+206*Math.cos(a),212+206*Math.sin(a),m>2?1.15:1,i*47,0,()=>QV[l](c));}).join('');}
if(m>0)lap4=[[34,58,11],[372,96,9],[352,366,12],[44,350,9]].slice(0,m+1).map((p,i)=>bd(0,0,p[0],p[1],1,0,0,()=>f(q(`M0,${-p[2]}Q1.4,-1.4 ${p[2]},0Q1.4,1.4 0,${p[2]}Q-1.4,1.4 ${-p[2]},0Q-1.4,-1.4 0,${-p[2]}Z`),i%2?'#fff':c[2],`stroke="${MUC}" stroke-width="2.4" stroke-linejoin="round"`))).join('');
return NHOQ[kh]=`<span class="lv-quang" aria-hidden="true">${[vang, net1, troi, lap4].map((s, i) => s && `<svg class="q${i}" viewBox="-4 -6 108 108">${khung(s)}</svg>`).join('')}</span>`;}
const VUA={'blackhole:4':[1,0,-13.1],'blackhole:5':[0.995,5.7,1.1],'cat:1':[0.918,29.2,17.4],'cat:2':[0.95,10.8,10.5],'cat:3':[0.938,5.5,13.2],'cat:6':[0.963,-1.6,2.0],'cat:7':[1,0,-18.7],'cat:9':[1,0,-7.6],'dragon:0':[1,0,0.1],'dragon:1':[1,0,0.1],'dragon:3':[0.976,4.7,5.6],'dragon:4':[0.959,-3.3,8.7],'dragon:5':[0.959,2.0,12.7],'dragon:6':[0.99,16.7,2.1],'dragon:7':[0.963,9.1,7.8],'dragon:8':[0.963,7.4,7.8],'dragon:9':[0.968,2.0,6.9],'dragon_d:1':[0.976,-19.7,5.0],'dragon_d:2':[1,-18.7,0],'dragon_d:3':[1,2.0,-2.0],'dragon_d:5':[0.959,16.2,8.7],'fox:2':[1,0,-15.0],'fox:4':[1,-3.9,0],'fox:5':[1,0,-11.3],'hero:0':[0.995,-7.2,1.1],'hero:1':[1,0,5.7],'hero:4':[1,0,11.3],'hero:5':[1,0,-2.0],'hero:6':[1,0,-7.6],'hero:7':[1,0,-11.3],'hero:9':[0.981,3.8,-5.3],'jiang:3':[1,0,-11.3],'jiang:5':[1,0,-2.0],'matu:3':[1,0,2.0],'matu:4':[0.959,8.2,-3.3],'matu:5':[1,-13.1,0],'phoenix:1':[0.999,0.1,13.1],'phoenix:2':[0.99,2.0,14.8],'phoenix:3':[0.955,5.5,7.3],'phoenix:4':[0.981,-23.4,-19.8],'phoenix:5':[0.887,0.4,23.9],'phoenix:6':[1,-0.1,-3.9],'phoenix:7':[0.798,40.4,55.2],'phoenix:8':[0.866,26.9,14.8],'phoenix:9':[0.985,2.0,-1.6],'sage:0':[1,0,-3.9],'sage:7':[0.93,-11.8,14.9],'sage:8':[0.938,10.7,24.6],'sage:9':[1,0,-2.0],'satan:1':[0.93,14.1,14.9],'satan:2':[1,-5.7,0],'satan:4':[0.976,4.7,-3.4],'satan:5':[1,0,-9.4],'star:2':[1,0,-2.0],'star:4':[0.981,3.8,3.8],'star:5':[0.968,-3.4,6.9],'star:7':[0.981,3.8,4.0],'star:8':[0.985,2.9,7.5],'tree:3':[1,0,5.7],'tree:4':[0.999,0.1,7.6],'tree:5':[1,0,0.1],'tree:6':[0.99,2.0,11.2],'tree:7':[0.985,3.8,5.6],'tree:8':[0.976,5.6,7.4],'tree:9':[0.981,7.4,3.8],'wolf:1':[1,-5.7,0],'wolf:2':[0.999,-11.0,0.2],'wolf:4':[1,7.6,2.0],'wolf:5':[0.976,-23.3,5.0],'wolf:6':[0.869,21.3,27.7],'wolf:9':[1,-2.0,0],'blackhole:1c':[1.069,-13.8,19.9],'blackhole:2c':[1.028,-1.7,-5.4],'blackhole:3c':[1.028,-3.6,9.8],'blackhole:4c':[0.994,1.2,-10.6],'blackhole:5c':[0.985,7.6,9.6],'cat:0c':[1.064,-19.6,-17.6],'cat:1c':[0.908,30.9,68.2],'cat:2c':[0.941,12.7,19.9],'cat:3c':[0.928,7.4,28.4],'cat:4c':[1.097,-32.6,-32.6],'cat:5c':[1.048,-13.5,2.1],'cat:6c':[0.954,0.5,6.0],'cat:7c':[1.043,-9.5,-36.5],'cat:8c':[1.058,-20.5,-21.4],'cat:9c':[0.998,-8.0,-6.9],'dragon:0c':[1.075,-15.9,2.0],'dragon:1c':[1.003,-6.2,4.1],'dragon:2c':[1.048,-13.5,11.8],'dragon:3c':[0.985,4.0,7.8],'dragon:4c':[0.949,-1.3,20.1],'dragon:5c':[0.949,4.0,27.1],'dragon:6c':[0.985,18.6,6.0],'dragon:7c':[0.954,11.1,25.4],'dragon:8c':[0.954,9.3,27.2],'dragon:9c':[0.958,4.0,11.3],'dragon_d:1c':[1.028,-41.7,13.6],'dragon_d:2c':[1.008,-24.9,-1.5],'dragon_d:3c':[1.023,4.0,-11.0],'dragon_d:4c':[1.008,-4.4,-1.5],'dragon_d:5c':[0.949,18.1,25.3],'fox:1c':[1.086,-17.1,-26.2],'fox:2c':[1.086,-22.1,-36.2],'fox:3c':[1.086,-2.0,-12.1],'fox:4c':[1.003,-7.1,22.7],'fox:5c':[0.998,0.3,-10.6],'hero:0c':[1.013,-7.3,30.4],'hero:1c':[1.038,-7.5,9.8],'hero:2c':[1.064,-13.7,-9.8],'hero:3c':[1.048,-45.5,-13.4],'hero:4c':[1.013,-2.6,15.4],'hero:5c':[1.038,-7.5,-17.1],'hero:6c':[1.028,-5.5,-18.7],'hero:7c':[0.994,4.9,-8.7],'hero:8c':[1.038,-12.3,0.2],'hero:9c':[0.971,4.9,-1.2],'jiang:1c':[1.075,-5.0,-25.8],'jiang:2c':[1.097,3.0,-22.4],'jiang:3c':[1.043,1.1,-24.9],'jiang:4c':[1.086,-22.1,-28.2],'jiang:5c':[1.013,-8.2,-7.1],'matu:1c':[1.157,-14.2,-43.3],'matu:2c':[1.17,-38.2,-33.0],'matu:3c':[1.028,-5.5,6.0],'matu:4c':[0.949,8.4,0.7],'matu:5c':[1.028,-26.4,25.0],'phoenix:0c':[1.103,-22.5,-22.6],'phoenix:1c':[1.018,-4.5,17.3],'phoenix:2c':[0.98,3.1,18.7],'phoenix:3c':[0.945,-1.2,11.2],'phoenix:4c':[1.023,-39.6,-33.8],'phoenix:5c':[0.889,2.4,58.7],'phoenix:6c':[1.003,-8.1,-5.1],'phoenix:7c':[0.796,40.8,59.1],'phoenix:8c':[0.864,28.8,18.8],'phoenix:9c':[0.989,2.2,-1.3],'sage:0c':[1.08,-46.0,-36.0],'sage:1c':[1.069,-15.8,-23.7],'sage:2c':[1.132,-26.4,-48.5],'sage:3c':[1.058,-11.7,0.1],'sage:4c':[1.008,-1.6,2.3],'sage:5c':[1.114,-16.6,-14.6],'sage:6c':[1.058,-11.7,9.9],'sage:7c':[0.958,-26.2,36.2],'sage:8c':[0.928,-1.2,28.4],'sage:9c':[1.008,-1.6,-5.2],'satan:1c':[0.92,15.9,58.8],'satan:2c':[1.023,-34.8,-3.5],'satan:3c':[1.138,-17.1,-15.1],'satan:4c':[1.003,-1.6,-1.4],'satan:5c':[0.994,1.2,-6.9],'star:0c':[1.21,-13.9,-32.1],'star:1c':[1.224,-59.4,-66.5],'star:2c':[1.097,-29.5,-40.7],'star:3c':[1.12,-28.1,-12.7],'star:4c':[0.971,5.8,7.8],'star:5c':[0.958,-1.3,89.4],'star:6c':[1.108,-15.5,-39.2],'star:7c':[0.971,5.8,22.2],'star:8c':[0.975,4.9,11.4],'star:9c':[1.018,-3.5,53.1],'tree:0c':[1.102,-26.6,-32.8],'tree:1c':[1.17,-33.9,-37.3],'tree:2c':[1.176,-66.8,-59.3],'tree:3c':[1.013,-16.6,9.8],'tree:4c':[1.018,1.2,11.7],'tree:5c':[1.043,-4.7,4.1],'tree:6c':[1.013,1.2,15.4],'tree:7c':[0.975,5.8,25.9],'tree:8c':[0.971,8.5,11.4],'tree:9c':[0.971,9.4,7.8],'wolf:0c':[1.069,-16.8,-25.7],'wolf:1c':[1.033,-20.9,-7.4],'wolf:2c':[0.989,-8.8,33.5],'wolf:3c':[1.138,-49.7,-21.4],'wolf:4c':[1.028,16.4,6.0],'wolf:5c':[1.028,-36.0,19.3],'wolf:6c':[0.889,18.8,34.0],'wolf:7c':[1.064,-43.3,-19.6],'wolf:8c':[1.028,-11.2,-9.2],'wolf:9c':[0.994,-1.5,31.8]};
const khung=(s,m,lat)=>{m=m||[1,0,0];const v=t=>+t.toFixed(3);return`<g transform="translate(${v(.27 * (lat ? 400 - m[1] : m[1]) - 4)} ${v(.27 * m[2] - 6)}) scale(${lat ? v(-.27 * m[0]) + ' ' : ''}${v(.27 * m[0])})">${s}</g>`;};
let UID=0;const NHO={};
function dung(l,k,to,lat){
const key=l+k+'sbca'[+to]+(lat?'l':'');
if(NHO[key]==null){TO=+to===1||+to===3?1:0;CD=to?1:0;CANH=+to>1?1:0;AVT=+to===3?1:0;NET=TO?7:11;DEM=0;const r=HINH[l][k](k);NHO[key]=khung(r,VUA[l+':'+k+(CANH?'c':'')],lat);CANH=AVT=0;}
if(KFM){let e=document.getElementById('lv-cc');if(!e){e=document.createElement('style');e.id='lv-cc';document.head.append(e);}e.append(KFM);KFM='';}
const id='lv'+(++UID);return NHO[key].replace(/~/g,id);
}
const CO=(l,k)=>!!(HINH[l]&&HINH[l][k]);
Object.keys(HINH).forEach(l=>{
if(typeof ART!=='undefined'&&ART[l]){const cu=ART[l];ART[l]=k=>CO(l,k)?dung(l,k,1):cu(k);}
if(typeof TA_BR!=='undefined'&&TA_BR[l]){const cu=TA_BR[l].art;TA_BR[l].art=k=>CO(l,k)?dung(l,k,1):cu(k);}
});
const SAN_PHAI={dragon7:1};
const loai=c=>/\bavt\b/.test(c||'')?3:/\bcanh\b/.test(c||'')?2:/big/.test(c||'')?1:0,quay=(c,lk)=>/\bphai\b/.test(c||'')&&!SAN_PHAI[lk]?1:0;
const evoCu=window.evo,evoTaBCu=window.evoTaB;
window.evo=function(line,skin,k,cls){
const l=LINES[line]?line:'tree',j=Math.max(0,Math.min(9,k|0));
if(!CO(l,j))return evoCu?evoCu(line,skin,k,cls):'';
return`<svg class="ev lvat l-${l} k${j} s-${skin || 'base'} ${cls || ''}" viewBox="-4 -6 108 108" aria-hidden="true"><g class="bd"><g class="pt-all">${dung(l, j, loai(cls), quay(cls, l + j))}</g></g></svg>${loai(cls) === 1 ? quang(l, j).replace(/~/g, 'lq' + (++UID)) : ''}`;
};
window.evoTaB=function(br,k,cls){
const l=TA_BR[br]?br:'fox',j=Math.max(1,Math.min(5,k|0));
if(!CO(l,j))return evoTaBCu?evoTaBCu(br,k,cls):'';
return`<svg class="ev lvat l-${l} k${j} ${cls || ''}${loai(cls) === 1 ? ' tafx' : ''}" viewBox="-4 -6 108 108" aria-hidden="true"><g class="bd"><g class="pt-all">${dung(l, j, loai(cls), quay(cls, l + j))}</g></g></svg>`;
};
const fxCu=window.fxDraw;
if(fxCu)window.fxDraw=function(cv,khungHinh){const b=cv.parentNode;if(b&&b.querySelector('.ev.lvat')){b.classList.add('lvm');return;}return fxCu(cv,khungHinh);};
const dien=v=>{
if(!v||!v.getAnimations)return;
const L=v.classList,lay=()=>v.getAnimations({subtree:true}).filter(a=>/^lvc/.test(a.animationName));
let A=lay();if(!A.length){L.remove('lv-dien');L.add('lv-lai');v.getBoundingClientRect();L.remove('lv-lai');L.add('lv-dien');A=lay();}
A.forEach(a=>{a.currentTime=a.effect.getTiming().delay;});
};
document.addEventListener('pointerdown',e=>{const t=e.target.closest&&e.target.closest('.evbig,.ev.lvat');if(t)dien(t.matches('.ev')?t:t.querySelector('.ev.lvat'));},{passive:true,capture:true});
if('IntersectionObserver'in window){
const io=new IntersectionObserver(es=>es.forEach(e=>{e.target.isConnected?e.target.classList.toggle('lv-ngu',!e.isIntersecting):io.unobserve(e.target);}),{rootMargin:'40px'});
const DA=new WeakSet();
document.addEventListener('animationstart',e=>{if(!/^lv/.test(e.animationName))return;const v=e.target.closest('.ev.lvat');if(v&&!DA.has(v)){DA.add(v);io.observe(v);}},{passive:true,capture:true});
}
window.LINHVAT={dien,HINH,dung,CO,VUA};
})();
