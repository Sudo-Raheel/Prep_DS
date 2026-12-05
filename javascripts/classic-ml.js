// Interactive widgets for the Classical ML pages (each block is a no-op unless its widget is on the page).
(function(){if(!window.Chart)return;var b=getComputedStyle(document.body);Chart.defaults.color=b.getPropertyValue('--md-default-fg-color--light').trim()||'#666';Chart.defaults.borderColor='rgba(128,128,128,0.25)';})();
(function(){
const root=document.getElementById('w-sigmoid');if(!root)return;
const zs=[];for(let z=-8;z<=8.01;z+=0.5)zs.push(Math.round(z*10)/10);
const s=z=>1/(1+Math.exp(-z));
new Chart(root.querySelector('canvas'),{type:'line',
data:{labels:zs,datasets:[
{data:zs.map(s),borderColor:'#2a78d6',borderWidth:2,pointRadius:0,tension:0.3},
{data:zs.map(z=>1-s(z)),borderColor:'#eb6834',borderWidth:2,pointRadius:0,tension:0.3},
{data:zs.map(z=>(1-s(z))*s(z)*(1-s(z))),borderColor:'#6250d6',borderWidth:2,borderDash:[6,4],pointRadius:0,tension:0.3}]},
options:{responsive:true,maintainAspectRatio:false,plugins:{legend:{display:false}},
scales:{x:{title:{display:true,text:'logit z = w·x + b'},ticks:{autoSkip:true,maxTicksLimit:9}},y:{min:0,max:1.05}}}});
})();
(function(){
const root=document.getElementById('w-lr'),$=s=>root.querySelector(s);if(!root)return;
const cv=$('.cv'),ctx=cv.getContext('2d');
let seed=7;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
const gauss=()=>Math.sqrt(-2*Math.log(rnd()+1e-9))*Math.cos(2*Math.PI*rnd());
let X=[],Y=[],w=[0,0],b=0,steps=0;
function gen(){seed=7;X=[];Y=[];const sep=$('.sep').checked;
const m=sep?1.8:0.9,sd=sep?0.5:0.9;
for(let i=0;i<60;i++){const c=i%2;const s=c?1:-1;X.push([s*m+sd*gauss(),s*m*0.7+sd*gauss()]);Y.push(c)}
w=[0,0];b=0;steps=0;draw()}
const sig=z=>1/(1+Math.exp(-z));
function stats(){const lam=+$('.lam').value;let L=0,acc=0;
for(let i=0;i<X.length;i++){const z=w[0]*X[i][0]+w[1]*X[i][1]+b;const p=sig(z);
L+=-(Y[i]*Math.log(p+1e-12)+(1-Y[i])*Math.log(1-p+1e-12));if((p>0.5)==(Y[i]==1))acc++}
L/=X.length;L+=lam/2*(w[0]*w[0]+w[1]*w[1]);return[L,acc/X.length]}
function train(n){const lr=+$('.lr').value,lam=+$('.lam').value;
for(let t=0;t<n;t++){let g0=0,g1=0,gb=0;
for(let i=0;i<X.length;i++){const e=sig(w[0]*X[i][0]+w[1]*X[i][1]+b)-Y[i];g0+=e*X[i][0];g1+=e*X[i][1];gb+=e}
const N=X.length;w[0]-=lr*(g0/N+lam*w[0]);w[1]-=lr*(g1/N+lam*w[1]);b-=lr*gb/N;steps++}
draw()}
function draw(){const W=cv.parentElement.clientWidth,H=340;cv.width=W;cv.height=H;
const cs=getComputedStyle(root);const grid=cs.getPropertyValue('--border').trim();const ink=cs.getPropertyValue('--text-secondary').trim();
const R=4,sx=x=>(x+R)/(2*R)*W,sy=y=>H-(y+R)/(2*R)*H;
ctx.clearRect(0,0,W,H);ctx.strokeStyle=grid;ctx.lineWidth=1;
ctx.beginPath();ctx.moveTo(sx(0),0);ctx.lineTo(sx(0),H);ctx.moveTo(0,sy(0));ctx.lineTo(W,sy(0));ctx.stroke();
ctx.strokeRect(0.5,0.5,W-1,H-1);
const line=(c,dash,col,lw)=>{if(Math.abs(w[0])<1e-9&&Math.abs(w[1])<1e-9)return;
const pts=[];for(const x of[-R,R]){if(Math.abs(w[1])>1e-9)pts.push([x,(c-b-w[0]*x)/w[1]])}
if(Math.abs(w[1])<1e-9||pts.some(p=>Math.abs(p[1])>1e3)){const x=(c-b)/w[0];pts.length=0;pts.push([x,-R],[x,R])}
ctx.setLineDash(dash);ctx.strokeStyle=col;ctx.lineWidth=lw;ctx.beginPath();ctx.moveTo(sx(pts[0][0]),sy(pts[0][1]));ctx.lineTo(sx(pts[1][0]),sy(pts[1][1]));ctx.stroke();ctx.setLineDash([])};
line(2.197,[5,4],ink,1);line(-2.197,[5,4],ink,1);line(0,[],'#6250d6',2.5);
for(let i=0;i<X.length;i++){const x=sx(X[i][0]),y=sy(X[i][1]);
if(Y[i]){ctx.fillStyle='#2a78d6';ctx.beginPath();ctx.arc(x,y,5,0,7);ctx.fill()}
else{ctx.fillStyle='#eb6834';ctx.fillRect(x-4.5,y-4.5,9,9)}}
const[L,a]=stats();
$('.m1').textContent=steps;$('.m2').textContent=L.toFixed(3);
$('.m3').textContent=Math.hypot(w[0],w[1]).toFixed(2);$('.m4').textContent=Math.round(a*100)+'%'}
$('.step').onclick=()=>train(20);
$('.reset').onclick=gen;
$('.sep').onchange=gen;
$('.lr').oninput=e=>$('.lrv').textContent=e.target.value;
$('.lam').oninput=e=>{$('.lamv').textContent=e.target.value;draw()};
window.addEventListener('resize',draw);
gen();
})();
(function(){
const root=document.getElementById('w-sep'),$=s=>root.querySelector(s);if(!root)return;
const m=[0.5,0.8,1.0,1.2,1.5,2.0];
const cs=[];for(let c=0;c<=15.001;c+=0.1)cs.push(Math.round(c*10)/10);
const data=cs.map(c=>m.reduce((a,mi)=>a+Math.log1p(Math.exp(-c*mi)),0)/m.length);
const chart=new Chart($('canvas'),{type:'line',
data:{labels:cs,datasets:[
{data:data,borderColor:'#2a78d6',borderWidth:2,borderDash:[6,4],pointRadius:0},
{data:cs.map(()=>0),borderColor:'#eb6834',borderWidth:2,borderDash:[2,3],pointRadius:0},
{data:data.slice(),borderColor:'#6250d6',borderWidth:2.5,pointRadius:0}]},
options:{responsive:true,maintainAspectRatio:false,animation:false,plugins:{legend:{display:false}},
scales:{x:{title:{display:true,text:'scale c = ‖w‖ along the separating direction'},ticks:{autoSkip:true,maxTicksLimit:10}},y:{min:0,max:0.8,title:{display:true,text:'loss'}}}}});
const lam=$('.lam');
function update(){const l=+lam.value;$('.lv').textContent=l.toFixed(3);
const pen=cs.map(c=>l/2*c*c),tot=cs.map((c,i)=>data[i]+pen[i]);
chart.data.datasets[1].data=pen;chart.data.datasets[2].data=tot;chart.update();
let bi=0;for(let i=1;i<tot.length;i++)if(tot[i]<tot[bi])bi=i;
if(l===0){$('.m1').textContent='none (→ ∞)';$('.m2').textContent='→ 0';$('.m3').textContent='∞'}
else{const edge=bi===tot.length-1;$('.m1').textContent=(edge?'> ':'')+cs[bi].toFixed(1);$('.m2').textContent=tot[bi].toFixed(4);$('.m3').textContent=Math.sqrt(2*Math.log(2)/l).toFixed(1)}}
lam.oninput=update;update();
})();
(function(){
const root=document.getElementById('w-svm'),$=s=>root.querySelector(s);if(!root)return;
const cnv=$('.cnv'),ctx=cnv.getContext('2d');
let seed=11;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
const gauss=()=>Math.sqrt(-2*Math.log(rnd()+1e-9))*Math.cos(2*Math.PI*rnd());
let X=[],Y=[];
function gen(){seed=11;X=[];Y=[];
for(let i=0;i<40;i++){const c=i%2?1:-1;X.push([c*1.3+0.9*gauss(),c*0.9+0.9*gauss()]);Y.push(c)}
if($('.out').checked){X.push([-1.2,-1.4]);Y.push(1)}}
function fit(C){const n=X.length;let w=[0,0],b=0,bw=[0,0],bb=0,bj=1e18;
const J=(w,b)=>{let h=0;for(let i=0;i<n;i++)h+=Math.max(0,1-Y[i]*(w[0]*X[i][0]+w[1]*X[i][1]+b));return .5*(w[0]*w[0]+w[1]*w[1])+C*h};
for(let t=0;t<6000;t++){let g0=0,g1=0,gb=0;
for(let i=0;i<n;i++){if(Y[i]*(w[0]*X[i][0]+w[1]*X[i][1]+b)<1){g0-=Y[i]*X[i][0];g1-=Y[i]*X[i][1];gb-=Y[i]}}
const lr=0.5/Math.sqrt(t+1);
const rg=Math.min(lr/(C*n),0.9);
w[0]=w[0]*(1-rg)-lr*g0/n;w[1]=w[1]*(1-rg)-lr*g1/n;b-=lr*gb/n;
if(t%10==0){const j=J(w,b);if(j<bj){bj=j;bw=[w[0],w[1]];bb=b}}}
return[bw,bb]}
function draw(){const C=Math.pow(10,+$('.c').value);
$('.cv2').textContent=C<1?C.toFixed(2):C<10?C.toFixed(1):Math.round(C);
const[w,b]=fit(C);const W=cnv.parentElement.clientWidth,H=340;cnv.width=W;cnv.height=H;
const cs=getComputedStyle(root);const grid=cs.getPropertyValue('--border').trim();const ink=cs.getPropertyValue('--text-primary').trim();
const R=4,sx=x=>(x+R)/(2*R)*W,sy=y=>H-(y+R)/(2*R)*H;
ctx.clearRect(0,0,W,H);ctx.strokeStyle=grid;ctx.lineWidth=1;ctx.strokeRect(.5,.5,W-1,H-1);
ctx.beginPath();ctx.moveTo(sx(0),0);ctx.lineTo(sx(0),H);ctx.moveTo(0,sy(0));ctx.lineTo(W,sy(0));ctx.stroke();
const line=(c,dash,col,lw)=>{const pts=[];
if(Math.abs(w[1])>1e-6){for(const x of[-R,R])pts.push([x,(c-b-w[0]*x)/w[1]])}else{const x=(c-b)/w[0];pts.push([x,-R],[x,R])}
ctx.setLineDash(dash);ctx.strokeStyle=col;ctx.lineWidth=lw;ctx.beginPath();ctx.moveTo(sx(pts[0][0]),sy(pts[0][1]));ctx.lineTo(sx(pts[1][0]),sy(pts[1][1]));ctx.stroke();ctx.setLineDash([])};
line(1,[6,4],'#6250d6',1.5);line(-1,[6,4],'#6250d6',1.5);line(0,[],'#6250d6',2.5);
let sv=0,viol=0,acc=0;
for(let i=0;i<X.length;i++){const f=w[0]*X[i][0]+w[1]*X[i][1]+b,m=Y[i]*f;const x=sx(X[i][0]),y=sy(X[i][1]);
if(m<=1.02)sv++;if(m<1-0.02)viol++;if(m>0)acc++;
if(Y[i]>0){ctx.fillStyle='#2a78d6';ctx.beginPath();ctx.arc(x,y,5,0,7);ctx.fill()}else{ctx.fillStyle='#eb6834';ctx.fillRect(x-4.5,y-4.5,9,9)}
if(m<=1.02){ctx.strokeStyle=ink;ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(x,y,9,0,7);ctx.stroke()}}
const nw=Math.hypot(w[0],w[1]);
$('.m1').textContent=(2/nw).toFixed(2);$('.m2').textContent=sv;
$('.m3').textContent=viol;$('.m4').textContent=Math.round(acc/X.length*100)+'%'}
$('.c').oninput=draw;
$('.out').onchange=()=>{gen();draw()};
window.addEventListener('resize',draw);
gen();draw();
})();
(function(){
const root=document.getElementById('w-nb'),$=s=>root.querySelector(s);if(!root)return;
const V=['free','win','money','now','meeting','project','lunch'];
const S=[20,15,15,10,0,0,0],H=[1,0,2,5,20,15,10];
const NS=S.reduce((a,b)=>a+b,0),NH=H.reduce((a,b)=>a+b,0);
const pS=0.4,pH=0.6;
const sel=new Set([0,1,4]);
const wd=$('.words');
V.forEach((w,i)=>{const l=document.createElement('label');
const c=document.createElement('input');c.type='checkbox';c.checked=sel.has(i);c.onchange=()=>{c.checked?sel.add(i):sel.delete(i);render()};
l.appendChild(c);l.appendChild(document.createTextNode(' '+w+' ('+S[i]+'/'+H[i]+')'));wd.appendChild(l)});
const av=$('.a');av.oninput=render;
function render(){const a=+av.value;$('.av').textContent=a.toFixed(1);
const p=(n,N)=>(n+a)/(N+a*V.length);
let ls=Math.log(pS),lh=Math.log(pH),zs=false,zh=false;
let rows='<tr><th>word</th><th>P(w|spam)</th><th>P(w|ham)</th><th>log ratio</th></tr>';
[...sel].sort((x,y)=>x-y).forEach(i=>{const a1=p(S[i],NS),b1=p(H[i],NH);
if(a1===0)zs=true;else ls+=Math.log(a1);if(b1===0)zh=true;else lh+=Math.log(b1);
const lr=(a1===0||b1===0)?'±∞':Math.log(a1/b1).toFixed(2);
rows+='<tr><td>'+V[i]+'</td><td>'+a1.toFixed(3)+'</td><td>'+b1.toFixed(3)+'</td><td>'+lr+'</td></tr>'});
$('.tb').innerHTML=sel.size?rows:'';
let msg;
if(!sel.size)msg='Select at least one word.';
else if(zs&&zh)msg='<b>Undefined.</b> Both classes get probability 0, so the posterior is 0/0. This is the zero-frequency problem.';
else if(zs)msg='P(spam | message) = <b>0%</b>. A word never seen in spam vetoes the class entirely.';
else if(zh)msg='P(spam | message) = <b>100%</b>. A word never seen in ham vetoes that class entirely.';
else{const m=Math.max(ls,lh);const ps=Math.exp(ls-m)/(Math.exp(ls-m)+Math.exp(lh-m));msg='P(spam | message) = <b>'+(ps*100).toFixed(1)+'%</b>';}
$('.res').innerHTML=msg}
render();
})();
(function(){
const root=document.getElementById('w-knn'),$=s=>root.querySelector(s);if(!root)return;
const cv=$('.cv'),ctx=cv.getContext('2d');
let seed=5;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
const gauss=()=>Math.sqrt(-2*Math.log(rnd()+1e-9))*Math.cos(2*Math.PI*rnd());
const X=[],Y=[];
for(let i=0;i<70;i++){const c=i%2;const s=c?1:-1;X.push([s*0.9+1.2*gauss(),s*0.7+1.2*gauss()]);Y.push(c)}
const kEl=$('.k'),sEl=$('.s');
function knn(qx,qy,skip,k,s){const d=[];for(let i=0;i<X.length;i++){if(i===skip)continue;const dx=X[i][0]-qx,dy=(X[i][1]-qy)*s;d.push([dx*dx+dy*dy,Y[i]])}
d.sort((a,b)=>a[0]-b[0]);let v=0;for(let j=0;j<k;j++)v+=d[j][1];return v*2>k?1:0}
function draw(){const k=2*(+kEl.value)+1,s=Math.pow(10,+sEl.value);
$('.kv').textContent=k;$('.sv').textContent=(s<10?s.toFixed(1):Math.round(s))+'×';
const W=cv.parentElement.clientWidth,H=340;cv.width=W;cv.height=H;
const cs=getComputedStyle(root);const grid=cs.getPropertyValue('--border').trim();
const R=4,sx=x=>(x+R)/(2*R)*W,sy=y=>H-(y+R)/(2*R)*H;
const cell=8,nx=Math.ceil(W/cell),ny=Math.ceil(H/cell);
for(let a=0;a<nx;a++)for(let b=0;b<ny;b++){const qx=((a+.5)*cell/W)*2*R-R,qy=R-((b+.5)*cell/H)*2*R;
ctx.fillStyle=knn(qx,qy,-1,k,s)?'rgba(42,120,214,0.20)':'rgba(235,104,52,0.20)';ctx.fillRect(a*cell,b*cell,cell,cell)}
ctx.strokeStyle=grid;ctx.lineWidth=1;ctx.strokeRect(.5,.5,W-1,H-1);
let tr=0,lo=0;
for(let i=0;i<X.length;i++){const x=sx(X[i][0]),y=sy(X[i][1]);
if(knn(X[i][0],X[i][1],-1,k,s)===Y[i])tr++;if(knn(X[i][0],X[i][1],i,k,s)===Y[i])lo++;
if(Y[i]){ctx.fillStyle='#2a78d6';ctx.beginPath();ctx.arc(x,y,5,0,7);ctx.fill()}else{ctx.fillStyle='#eb6834';ctx.fillRect(x-4.5,y-4.5,9,9)}}
$('.m1').textContent=Math.round(tr/X.length*100)+'%';
$('.m2').textContent=Math.round(lo/X.length*100)+'%'}
kEl.oninput=draw;sEl.oninput=draw;
window.addEventListener('resize',draw);
draw();
})();
(function(){
const root=document.getElementById('w-impurity');if(!root)return;
const ps=[];for(let p=0;p<=1.0001;p+=0.025)ps.push(Math.round(p*1000)/1000);
const H=p=>p<=0||p>=1?0:-(p*Math.log2(p)+(1-p)*Math.log2(1-p));
new Chart(root.querySelector('canvas'),{type:'line',
data:{labels:ps,datasets:[
{data:ps.map(p=>2*p*(1-p)),borderColor:'#2a78d6',borderWidth:2,pointRadius:0,tension:0.2},
{data:ps.map(p=>H(p)/2),borderColor:'#eb6834',borderWidth:2,borderDash:[6,4],pointRadius:0,tension:0.2},
{data:ps.map(p=>1-Math.max(p,1-p)),borderColor:'#6250d6',borderWidth:2,borderDash:[2,3],pointRadius:0}]},
options:{responsive:true,maintainAspectRatio:false,plugins:{legend:{display:false}},
scales:{x:{title:{display:true,text:'p = fraction of class 1 in the node'},ticks:{autoSkip:true,maxTicksLimit:9}},y:{min:0,max:0.55,title:{display:true,text:'impurity'}}}}});
})();
(function(){
const root=document.getElementById('w-split'),$=s=>root.querySelector(s);if(!root)return;
const Y=[0,0,0,0,1,0,0,1,1,1,0,1,1,1],n=Y.length;
const G=(a,b)=>{const t=a+b;if(!t)return 0;const p=b/t;return 1-p*p-(1-p)*(1-p)};
const E=(a,b)=>{const t=a+b;if(!t)return 0;const p=b/t;const f=q=>q>0?-q*Math.log2(q):0;return f(p)+f(1-p)};
const M=(a,b)=>{const t=a+b;return t?Math.min(a,b)/t:0};
function cnt(lo,hi){let a=0,b=0;for(let j=lo;j<hi;j++)Y[j]?b++:a++;return[a,b]}
function scores(i){const[la,lb]=cnt(0,i),[ra,rb]=cnt(i,n),[pa,pb]=cnt(0,n);const wl=i/n,wr=1-wl;
return{la,lb,ra,rb,gg:G(pa,pb)-(wl*G(la,lb)+wr*G(ra,rb)),eg:E(pa,pb)-(wl*E(la,lb)+wr*E(ra,rb)),mg:wl*M(la,lb)+wr*M(ra,rb)}}
let bg=1,be=1,bgv=-1,bev=-1;
for(let i=1;i<n;i++){const s=scores(i);if(s.gg>bgv+1e-12){bgv=s.gg;bg=i}if(s.eg>bev+1e-12){bev=s.eg;be=i}}
const t=$('.t');
function draw(){const i=+t.value,s=scores(i);
$('.tv').textContent='after point '+i+' (left '+i+', right '+(n-i)+')';
$('.l').textContent=s.la+' / '+s.lb;$('.r').textContent=s.ra+' / '+s.rb;
$('.gg').textContent=s.gg.toFixed(3);$('.eg').textContent=s.eg.toFixed(3);
$('.mg').textContent=(s.mg*100).toFixed(1)+'%';
$('.best').innerHTML='Best split by Gini: after point '+bg+' (gain '+bgv.toFixed(3)+'). Best by entropy: after point '+be+' (gain '+bev.toFixed(3)+').'+(bg===be?' They agree here.':' They differ here.');
const ink=getComputedStyle(root).getPropertyValue('--text-secondary').trim();
let h='';const dx=44;
for(let j=0;j<n;j++){const x=30+j*dx,y=35;
h+=Y[j]?'<circle cx="'+x+'" cy="'+y+'" r="8" fill="#2a78d6"/>':'<rect x="'+(x-7)+'" y="'+(y-7)+'" width="14" height="14" fill="#eb6834"/>';
h+='<text x="'+x+'" y="62" text-anchor="middle" font-size="11" fill="'+ink+'">'+(j+1)+'</text>'}
const sx=30+(i-1)*dx+dx/2;
h+='<line x1="'+sx+'" y1="6" x2="'+sx+'" y2="50" stroke="#6250d6" stroke-width="2.5"/>';
$('.sv').innerHTML=h}
t.oninput=draw;draw();
})();
(function(){
const root=document.getElementById('w-poly');if(!root)return;const $=s=>root.querySelector(s);
let seed=3;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
const gauss=()=>Math.sqrt(-2*Math.log(rnd()+1e-9))*Math.cos(2*Math.PI*rnd());
const f=x=>Math.sin(Math.PI*x);
const TR=[],TE=[];
for(let i=0;i<15;i++){const x=-1+2*(i+0.5)/15+0.08*gauss();TR.push([Math.max(-1,Math.min(1,x)),f(x)+0.3*gauss()])}
for(let i=0;i<200;i++){const x=-1+2*rnd();TE.push([x,f(x)+0.3*gauss()])}
const feat=(x,d)=>{const r=[];let p=1;for(let k=0;k<=d;k++){r.push(p);p*=x}return r};
function fit(d,lam){const m=d+1,A=[],b=new Array(m).fill(0);
for(let i=0;i<m;i++)A.push(new Array(m).fill(0));
for(const[x,y]of TR){const r=feat(x,d);for(let i=0;i<m;i++){b[i]+=r[i]*y;for(let j=0;j<m;j++)A[i][j]+=r[i]*r[j]}}
for(let i=1;i<m;i++)A[i][i]+=lam+1e-9;
for(let c=0;c<m;c++){let p=c;for(let r=c+1;r<m;r++)if(Math.abs(A[r][c])>Math.abs(A[p][c]))p=r;
[A[c],A[p]]=[A[p],A[c]];[b[c],b[p]]=[b[p],b[c]];
for(let r=c+1;r<m;r++){const k=A[r][c]/A[c][c];for(let j=c;j<m;j++)A[r][j]-=k*A[c][j];b[r]-=k*b[c]}}
const w=new Array(m).fill(0);for(let i=m-1;i>=0;i--){let s=b[i];for(let j=i+1;j<m;j++)s-=A[i][j]*w[j];w[i]=s/A[i][i]}return w}
const pred=(w,x)=>{let s=0,p=1;for(const c of w){s+=c*p;p*=x}return s};
const mse=(w,D)=>D.reduce((a,[x,y])=>a+(pred(w,x)-y)**2,0)/D.length;
const norm=w=>Math.hypot(...w.slice(1));
const cv=$('.cv'),ctx=cv.getContext('2d');
function draw(){const d=+$('.deg').value,lv=+$('.lam').value,lam=lv<=-7?0:Math.pow(10,lv);
$('.dv').textContent=d;$('.lv').textContent=lam===0?'0':(lam<0.01?lam.toExponential(0):lam<1?lam.toFixed(2):lam.toFixed(lam<10?1:0));
const w=fit(d,lam);
const W=cv.parentElement.clientWidth,H=320;cv.width=W;cv.height=H;
const cs=getComputedStyle(root);const grid=cs.getPropertyValue('--border').trim();const ink=cs.getPropertyValue('--text-secondary').trim();
const X0=-1.1,X1=1.1,Y0=-2,Y1=2,sx=x=>(x-X0)/(X1-X0)*W,sy=y=>H-(y-Y0)/(Y1-Y0)*H,cl=y=>Math.max(Y0-1,Math.min(Y1+1,y));
ctx.clearRect(0,0,W,H);ctx.strokeStyle=grid;ctx.lineWidth=1;ctx.strokeRect(.5,.5,W-1,H-1);
ctx.beginPath();ctx.moveTo(sx(0),0);ctx.lineTo(sx(0),H);ctx.moveTo(0,sy(0));ctx.lineTo(W,sy(0));ctx.stroke();
const curve=(g,col,lw,dash)=>{ctx.setLineDash(dash);ctx.strokeStyle=col;ctx.lineWidth=lw;ctx.beginPath();
for(let i=0;i<=300;i++){const x=X0+(X1-X0)*i/300,y=sy(cl(g(x)));i?ctx.lineTo(sx(x),y):ctx.moveTo(sx(x),y)}ctx.stroke();ctx.setLineDash([])};
curve(f,ink,1.5,[6,4]);curve(x=>pred(w,x),'#6250d6',2.5,[]);
ctx.fillStyle='#2a78d6';for(const[x,y]of TR){ctx.beginPath();ctx.arc(sx(x),sy(y),5,0,7);ctx.fill()}
$('.m1').textContent=mse(w,TR).toFixed(3);$('.m2').textContent=mse(w,TE).toFixed(3);
const nw=norm(w);$('.m3').textContent=nw<1000?nw.toFixed(1):nw.toExponential(1)}
$('.deg').oninput=draw;$('.lam').oninput=draw;
window.addEventListener('resize',draw);
draw();
})();
