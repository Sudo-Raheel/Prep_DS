// Interactive widgets for the Deep learning pages (each block is a no-op unless its widget is on the page).
(function(){
const root=document.getElementById('w-dl-vanish'),$=s=>root.querySelector(s);if(!root)return;
const dark=document.body.getAttribute('data-md-color-scheme')==='slate';
const cv=$('.cv'),W=640,H=260,d0=window.devicePixelRatio||1;
cv.width=W*d0;cv.height=H*d0;cv.style.width='100%';cv.style.aspectRatio=W+'/'+H;
const c=cv.getContext('2d');c.setTransform(d0,0,0,d0,0,0);
const fmt=v=>v===0?'0':(Math.abs(v)<1e-3||Math.abs(v)>=1e4?v.toExponential(1):v.toPrecision(2));
function draw(){
 const w=+$('.w').value,D=+$('.d').value;$('.wv').textContent=w.toFixed(1);$('.dv').textContent=D;
 c.clearRect(0,0,W,H);
 const x0=50,x1=620,y0=20,y1=220,lo=-20,hi=20;
 const X=k=>x0+(x1-x0)*k/30,Y=v=>y1-(y1-y0)*(Math.max(lo,Math.min(hi,v))-lo)/(hi-lo);
 c.strokeStyle=dark?'#383835':'#c3c2b7';c.fillStyle=dark?'#c3c2b7':'#52514e';c.font='11px sans-serif';c.lineWidth=1;
 [-20,-10,0,10,20].forEach(v=>{c.beginPath();c.moveTo(x0,Y(v));c.lineTo(x1,Y(v));c.stroke();c.fillText('1e'+v,8,Y(v)+4)});
 [0,10,20,30].forEach(k=>c.fillText(k,X(k)-4,y1+16));
 c.fillText('layers back from the output',x0+200,y1+34);
 const line=(f,col,dash)=>{c.strokeStyle=col;c.lineWidth=2;c.setLineDash(dash);c.beginPath();for(let k=0;k<=30;k++){const v=k*Math.log10(f);k?c.lineTo(X(k),Y(v)):c.moveTo(X(k),Y(v))}c.stroke();c.setLineDash([])};
 line(0.25*w,'#2a78d6',[]);line(w,'#eb6834',[6,4]);
 c.strokeStyle=dark?'#c3c2b7':'#52514e';c.lineWidth=1.5;c.beginPath();c.moveTo(X(D),y0);c.lineTo(X(D),y1);c.stroke();
 $('.m1').textContent=fmt(Math.pow(0.25*w,D));$('.m2').textContent=fmt(Math.pow(w,D));
}
$('.w').addEventListener('input',draw);$('.d').addEventListener('input',draw);draw();
})();
(function(){
const root=document.getElementById('w-dl-loss'),$=s=>root.querySelector(s),$$=s=>[...root.querySelectorAll(s)];if(!root)return;
const dark=document.body.getAttribute('data-md-color-scheme')==='slate';
const cv=$('.cv'),W=640,H=300,d0=window.devicePixelRatio||1;
cv.width=W*d0;cv.height=H*d0;cv.style.width='100%';cv.style.aspectRatio=W+'/'+H;
const c=cv.getContext('2d');c.setTransform(d0,0,0,d0,0,0);
let view='reg',grad=false;
const B='#2a78d6',O='#eb6834',A='#1baf7a',V='#6250d6';
function plot(series,xr,yr,xl,ticksx,ticksy){
 c.clearRect(0,0,W,H);const x0=46,x1=626,y0=14,y1=262;
 const X=v=>x0+(x1-x0)*(v-xr[0])/(xr[1]-xr[0]),Y=v=>y1-(y1-y0)*(Math.min(yr[1],Math.max(yr[0],v))-yr[0])/(yr[1]-yr[0]);
 c.strokeStyle=dark?'#383835':'#c3c2b7';c.fillStyle=dark?'#c3c2b7':'#52514e';c.font='11px sans-serif';c.lineWidth=1;
 ticksy.forEach(v=>{c.beginPath();c.moveTo(x0,Y(v));c.lineTo(x1,Y(v));c.stroke();c.fillText(v,12,Y(v)+4)});
 ticksx.forEach(v=>{c.beginPath();c.moveTo(X(v),y0);c.lineTo(X(v),y1);c.stroke();c.fillText(v,X(v)-6,y1+14)});
 c.fillText(xl,x0+200,y1+32);
 series.forEach(s=>{c.strokeStyle=s.col;c.lineWidth=2;c.setLineDash(s.dash||[]);c.beginPath();let st=false;
  for(let i=0;i<=300;i++){const x=xr[0]+(xr[1]-xr[0])*i/300,y=s.f(x);if(!isFinite(y)){st=false;continue}const px=X(x),py=Y(y);st?c.lineTo(px,py):c.moveTo(px,py);st=true}c.stroke();c.setLineDash([])});
}
const leg=a=>$('.lg').innerHTML=a.map(s=>'<span><i style="background:'+s[0]+'"></i>'+s[1]+'</span>').join('');
function draw(){
 const tau=+$('.tau').value,g=+$('.gam').value;$('.tv').textContent=tau.toFixed(1);$('.gv').textContent=g;
 $$('.rg').forEach(e=>e.style.display=view==='reg'?'':'none');$$('.fc').forEach(e=>e.style.display=view==='foc'?'':'none');
 $$('.tabs button').forEach(b=>b.style.background=b.dataset.v===view?'var(--bg-neutral)':'transparent');
 $('.tg').textContent='Showing: '+(grad?'gradient':'loss');
 if(view==='reg'){
  const mse=e=>grad?e:.5*e*e,mae=e=>grad?Math.sign(e):Math.abs(e),hub=e=>grad?Math.max(-tau,Math.min(tau,e)):(Math.abs(e)<=tau?.5*e*e:tau*(Math.abs(e)-.5*tau));
  plot([{f:mse,col:B},{f:mae,col:O,dash:[6,4]},{f:hub,col:A,dash:[2,3]}],[-4,4],grad?[-4,4]:[0,8],'error e = prediction - target',[-4,-2,0,2,4],grad?[-4,-2,0,2,4]:[0,2,4,6,8]);
  leg([[B,'MSE (half squared)'],[O,'MAE'],[A,'Huber, tau = '+tau.toFixed(1)]]);
  $('.nt').textContent=grad?'Gradient with respect to the prediction. MSE grows without bound, MAE is a constant push of size 1, Huber follows MSE then flattens at tau.':'Loss against the error. Huber is quadratic inside tau and linear outside, so outliers pull with bounded force.';
 }else if(view==='cls'){
  const z1=m=>m<0?1:0,hg=m=>Math.max(0,1-m),lg=m=>Math.log(1+Math.exp(-m))/Math.LN2;
  plot([{f:z1,col:V,dash:[2,3]},{f:hg,col:O,dash:[6,4]},{f:lg,col:B}],[-3,3],[0,4],'margin m = signed label x score',[-3,-2,-1,0,1,2,3],[0,1,2,3,4]);
  leg([[V,'zero-one'],[O,'hinge'],[B,'logistic (divided by ln 2)']]);
  $('.nt').textContent='Both smooth losses upper-bound the zero-one loss. Hinge is exactly 0 once the margin passes 1; the logistic loss keeps decreasing slowly, so it never stops pushing towards confidence.';
 }else{
  const ce=p=>-Math.log(p),fo=p=>Math.pow(1-p,g)*-Math.log(p);
  plot([{f:ce,col:B},{f:fo,col:O,dash:[6,4]}],[0.01,1],[0,4.6],'probability of the true class p_t',[0,0.2,0.4,0.6,0.8,1],[0,1,2,3,4]);
  leg([[B,'cross-entropy'],[O,'focal, gamma = '+g]]);
  const e=fo(0.9)/ce(0.9),h=fo(0.1)/ce(0.1);
  $('.nt').textContent='Focal multiplies cross-entropy by (1 - p_t)^gamma. At p_t = 0.9 it keeps '+(e*100).toFixed(2)+'% of the loss; at p_t = 0.1 it keeps '+(h*100).toFixed(0)+'%. Easy examples fade out, hard ones stay.';
 }
}
$$('.tabs button').forEach(b=>b.addEventListener('click',()=>{view=b.dataset.v;draw()}));
$('.tg').addEventListener('click',()=>{grad=!grad;draw()});
$('.tau').addEventListener('input',draw);$('.gam').addEventListener('input',draw);draw();
})();
(function(){
const root=document.getElementById('w-dl-opt'),$=s=>root.querySelector(s);if(!root)return;
const dark=document.body.getAttribute('data-md-color-scheme')==='slate';
const cv=$('.cv'),W=640,H=256,S=64,d0=window.devicePixelRatio||1;
cv.width=W*d0;cv.height=H*d0;cv.style.width='100%';cv.style.aspectRatio=W+'/'+H;
const ctx=cv.getContext('2d');ctx.setTransform(d0,0,0,d0,0,0);
const px=x=>(x+5)*S,py=y=>(2-y)*S;
function traj(k,lr,be){
 let x=-4,y=1.5,ux=0,uy=0,mx=0,my=0,sx=0,sy=0;const P=[[x,y]];
 for(let t=1;t<=60;t++){
  const gx=x,gy=25*y;
  if(k===0){x-=lr*gx;y-=lr*gy}
  else if(k===1){ux=be*ux+gx;uy=be*uy+gy;x-=lr*ux;y-=lr*uy}
  else{mx=.9*mx+.1*gx;my=.9*my+.1*gy;sx=.999*sx+.001*gx*gx;sy=.999*sy+.001*gy*gy;
   const c1=1-Math.pow(.9,t),c2=1-Math.pow(.999,t);
   x-=lr*(mx/c1)/(Math.sqrt(sx/c2)+1e-8);y-=lr*(my/c1)/(Math.sqrt(sy/c2)+1e-8)}
  P.push([x,y]);
 }
 return P;
}
function fmt(p){const f=.5*(p[0]*p[0]+25*p[1]*p[1]);return isFinite(f)&&f<1e6?f.toPrecision(2):'diverged'}
function draw(){
 const a=+$('.a').value,b=+$('.b').value,c=+$('.c').value,d=+$('.d').value,n=+$('.n').value;
 $('.ao').textContent=a;$('.bo').textContent=b;$('.co').textContent=c;$('.do').textContent=d;$('.no').textContent=n;
 ctx.clearRect(0,0,W,H);
 ctx.strokeStyle=dark?'#383835':'#c3c2b7';ctx.lineWidth=1;
 [0.5,2,5,10,16].forEach(v=>{ctx.beginPath();ctx.ellipse(px(0),py(0),Math.sqrt(2*v)*S,Math.sqrt(2*v)/5*S,0,0,6.2832);ctx.stroke()});
 ctx.fillStyle=dark?'#c3c2b7':'#52514e';ctx.beginPath();ctx.arc(px(0),py(0),3,0,6.2832);ctx.fill();
 [[0,a,0,'#2a78d6',[],'.fa'],[1,b,c,'#eb6834',[7,4],'.fb'],[2,d,0,'#1baf7a',[2,3],'.fc']].forEach(([k,lr,be,col,dash,fid])=>{
  const P=traj(k,lr,be).slice(0,n+1);
  ctx.strokeStyle=col;ctx.lineWidth=2;ctx.setLineDash(dash);ctx.lineJoin='round';ctx.beginPath();
  P.forEach((p,i)=>{const X=px(p[0]),Y=py(p[1]);i?ctx.lineTo(X,Y):ctx.moveTo(X,Y)});ctx.stroke();ctx.setLineDash([]);
  const e=P[P.length-1];
  ctx.fillStyle=col;ctx.beginPath();ctx.arc(Math.max(-20,Math.min(660,px(e[0]))),Math.max(-20,Math.min(276,py(e[1]))),4,0,6.2832);ctx.fill();
  $(fid).textContent='loss '+fmt(e);
 });
}
['.a','.b','.c','.d','.n'].forEach(i=>$(i).addEventListener('input',draw));draw();
})();
(function(){
const root=document.getElementById('w-dl-drop'),$=s=>root.querySelector(s);if(!root)return;
const dark=document.body.getAttribute('data-md-color-scheme')==='slate';
const h=[.8,.3,1.2,.5,.9,.1,.6,1.0];
const cv=$('.cv'),W=640,H=230,d0=window.devicePixelRatio||1;
cv.width=W*d0;cv.height=H*d0;cv.style.width='100%';cv.style.aspectRatio=W+'/'+H;
const c=cv.getContext('2d');c.setTransform(d0,0,0,d0,0,0);
let mask=[],mean=null;
const P=()=>+$('.p').value;
function resample(){mask=h.map(()=>Math.random()<P()?1:0)}
function avg(){const p=P(),s=h.map(()=>0);for(let t=0;t<1000;t++)for(let j=0;j<8;j++)if(Math.random()<p)s[j]+=h[j]/p;mean=s.map(x=>x/1000);draw()}
function draw(){
 const p=P();$('.po').textContent=p.toFixed(1);
 c.clearRect(0,0,W,H);
 const base=195,sc=42,mx=4.2;
 c.strokeStyle=dark?'#383835':'#c3c2b7';c.beginPath();c.moveTo(10,base);c.lineTo(630,base);c.stroke();
 const gw=76;let kept=0,sumT=0;
 for(let j=0;j<8;j++){
  const x0=18+j*gw,ht=mask[j]?h[j]/p:0;kept+=mask[j];sumT+=ht;
  [[h[j],'#898781'],[ht,'#2a78d6'],[mean?mean[j]:null,'#eb6834']].forEach(([v,col],i)=>{if(v===null)return;const Hh=Math.min(v,mx)*sc;c.fillStyle=col;c.fillRect(x0+i*18,base-Hh,15,Hh)});
  c.fillStyle=dark?'#c3c2b7':'#52514e';c.font='12px sans-serif';c.fillText('unit '+(j+1),x0+2,base+16);
  if(!mask[j]){c.fillStyle='#2a78d6';c.fillText('x',x0+21,base-4)}
 }
 const sh=h.reduce((a,b)=>a+b,0);
 $('.out').textContent='Kept '+kept+' of 8 units. Sum of h = '+sh.toFixed(2)+'; sum of h-tilde this draw = '+sumT.toFixed(2)+(mean?'; sum of the 1000-draw mean = '+mean.reduce((a,b)=>a+b,0).toFixed(2):'')+'. Bars taller than '+mx+' are clipped.';
}
$('.p').addEventListener('input',()=>{mean=null;resample();draw()});
$('.rs').addEventListener('click',()=>{resample();draw()});
$('.av').addEventListener('click',avg);
resample();draw();
})();
(function(){
const root=document.getElementById('w-dl-bn'),$=s=>root.querySelector(s);if(!root)return;
const dark=document.body.getAttribute('data-md-color-scheme')==='slate';
const base=[-1.6,-1.1,-0.7,-0.4,-0.2,0.1,0.3,0.5,0.8,1.1,1.5,1.9];
const cv=$('.cv'),W=640,H=230,d0=window.devicePixelRatio||1;
cv.width=W*d0;cv.height=H*d0;cv.style.width='100%';cv.style.aspectRatio=W+'/'+H;
const c=cv.getContext('2d');c.setTransform(d0,0,0,d0,0,0);
const ms=a=>{const m=a.reduce((s,v)=>s+v,0)/a.length;return [m,Math.sqrt(a.reduce((s,v)=>s+(v-m)*(v-m),0)/a.length)]};
const X=v=>320+v*28;
function strip(arr,y,col,label){
 c.strokeStyle=dark?'#383835':'#c3c2b7';c.lineWidth=1;c.beginPath();c.moveTo(20,y);c.lineTo(620,y);c.stroke();
 c.fillStyle='#898781';c.font='11px sans-serif';
 [-10,-5,0,5,10].forEach(t=>{c.beginPath();c.moveTo(X(t),y-4);c.lineTo(X(t),y+4);c.stroke();c.fillText(t,X(t)-4,y+16)});
 c.fillStyle=col;arr.forEach(v=>{const x=Math.max(20,Math.min(620,X(v)));c.beginPath();c.arc(x,y,5,0,6.2832);c.fill()});
 const [m,s]=ms(arr);c.strokeStyle=col;c.lineWidth=2;c.beginPath();c.moveTo(X(m),y-14);c.lineTo(X(m),y-8);c.stroke();
 c.fillStyle=dark?'#c3c2b7':'#52514e';c.font='12px sans-serif';c.fillText(label,22,y-18);
 return [m,s];
}
function draw(){
 const a=+$('.a').value,b=+$('.b').value,g=+$('.c').value,be=+$('.d').value;
 $('.ao').textContent=a;$('.bo').textContent=b;$('.co').textContent=g;$('.do').textContent=be;
 c.clearRect(0,0,W,H);
 const x=base.map(v=>a+b*v),[m,s]=ms(x),eps=1e-5;
 const xh=x.map(v=>(v-m)/Math.sqrt(s*s+eps)),y=xh.map(v=>g*v+be);
 const r1=strip(x,50,'#2a78d6','x (input)'),r2=strip(xh,120,'#1baf7a','x-hat (normalized)'),r3=strip(y,190,'#eb6834','y = gamma * x-hat + beta');
 $('.out').textContent='Input: mean '+r1[0].toFixed(2)+', std '+r1[1].toFixed(2)+'. Normalized: mean '+r2[0].toFixed(2)+', std '+r2[1].toFixed(2)+'. Output: mean '+r3[0].toFixed(2)+', std '+r3[1].toFixed(2)+'. Move the input sliders: the middle strip does not change.';
}
['.a','.b','.c','.d'].forEach(i=>$(i).addEventListener('input',draw));draw();
})();
(function(){
const root=document.getElementById('w-dl-over'),$=s=>root.querySelector(s);if(!root)return;
const dark=document.body.getAttribute('data-md-color-scheme')==='slate';
const cv=$('.cv'),W=640,H=260,d0=window.devicePixelRatio||1;
cv.width=W*d0;cv.height=H*d0;cv.style.width='100%';cv.style.aspectRatio=W+'/'+H;
const c=cv.getContext('2d');c.setTransform(d0,0,0,d0,0,0);
let s=12345;const U=()=>{s=(s*1664525+1013904223)%4294967296;return s/4294967296};
const G=()=>Math.sqrt(-2*Math.log(U()+1e-12))*Math.cos(6.2832*U());
const f=x=>Math.sin(6.2832*x);
const xt=[];for(let i=0;i<12;i++)xt.push((i+U()*0.8+0.1)/12);
const yt=xt.map(x=>f(x)+0.25*G());
const xv=[],yv=[];for(let i=0;i<40;i++){const x=(i+0.5)/40;xv.push(x);yv.push(f(x)+0.25*G())}
const LAM=[0,1e-6,1e-5,1e-4,1e-3,1e-2,1e-1,1];
const phi=(x,d)=>{const t=2*x-1,r=[];for(let k=0;k<=d;k++)r.push(Math.pow(t,k));return r};
function solve(A,b){const n=b.length;for(let i=0;i<n;i++){let p=i;for(let r=i+1;r<n;r++)if(Math.abs(A[r][i])>Math.abs(A[p][i]))p=r;[A[i],A[p]]=[A[p],A[i]];[b[i],b[p]]=[b[p],b[i]];
 for(let r=i+1;r<n;r++){const m=A[r][i]/A[i][i];for(let k=i;k<n;k++)A[r][k]-=m*A[i][k];b[r]-=m*b[i]}}
 const w=Array(n).fill(0);for(let i=n-1;i>=0;i--){let t=b[i];for(let k=i+1;k<n;k++)t-=A[i][k]*w[k];w[i]=t/A[i][i]}return w}
function fit(d,lam){const P=xt.map(x=>phi(x,d)),n=d+1;
 const A=Array.from({length:n},(_,i)=>Array.from({length:n},(_,j)=>P.reduce((s,r)=>s+r[i]*r[j],0)+(i===j?(i>0?lam:0)+1e-10:0)));
 const b=Array.from({length:n},(_,i)=>P.reduce((s,r,k)=>s+r[i]*yt[k],0));return solve(A,b)}
const pred=(w,x)=>phi(x,w.length-1).reduce((s,v,i)=>s+v*w[i],0);
const mse=(w,X,Y)=>X.reduce((s,x,i)=>s+Math.pow(pred(w,x)-Y[i],2),0)/X.length;
const PX=x=>20+x*600,PY=y=>130-y*70;
function draw(){
 const d=+$('.a').value,L=LAM[+$('.b').value];$('.ao').textContent=d;$('.bo').textContent=L===0?'0':L.toExponential(0);
 const w=fit(d,L);c.clearRect(0,0,W,H);
 c.strokeStyle=dark?'#383835':'#c3c2b7';c.lineWidth=1;c.beginPath();c.moveTo(20,PY(0));c.lineTo(620,PY(0));c.stroke();
 c.strokeStyle='#898781';c.setLineDash([5,4]);c.beginPath();for(let i=0;i<=100;i++){const x=i/100;i?c.lineTo(PX(x),PY(f(x))):c.moveTo(PX(x),PY(f(x)))}c.stroke();c.setLineDash([]);
 c.strokeStyle='#2a78d6';c.lineWidth=2;c.beginPath();for(let i=0;i<=200;i++){const x=i/200,y=Math.max(-2.2,Math.min(2.2,pred(w,x)));i?c.lineTo(PX(x),PY(y)):c.moveTo(PX(x),PY(y))}c.stroke();
 c.strokeStyle='#eb6834';c.lineWidth=1.5;xv.forEach((x,i)=>{c.beginPath();c.arc(PX(x),PY(yv[i]),3,0,6.2832);c.stroke()});
 c.fillStyle='#2a78d6';xt.forEach((x,i)=>{c.beginPath();c.arc(PX(x),PY(yt[i]),4.5,0,6.2832);c.fill()});
 const tr=mse(w,xt,yt),va=mse(w,xv,yv);
 $('.tr').textContent=tr.toFixed(3);$('.va').textContent=va>100?'>100':va.toFixed(3);$('.gp').textContent=va>100?'huge':(va-tr).toFixed(3);
}
$('.a').addEventListener('input',draw);$('.b').addEventListener('input',draw);draw();
})();
