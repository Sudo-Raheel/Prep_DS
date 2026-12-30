// Interactive charts for the Probability > Basics pages (a no-op on pages without a .pbviz element).
(function(){
'use strict';
if(!document.querySelector('.pbviz[data-viz]'))return;
const $=(s,r)=>(r||document).querySelector(s);
const lf=[0];for(let i=1;i<=500;i++)lf[i]=lf[i-1]+Math.log(i);
const bin=(n,k,p)=>k<0||k>n?0:Math.exp(lf[n]-lf[k]-lf[n-k]+(k?k*Math.log(p):0)+(n-k?(n-k)*Math.log(1-p):0));
const poi=(m,k)=>Math.exp(-m+k*Math.log(m)-lf[k]);
function erf(x){const s=x<0?-1:1;x=Math.abs(x);const t=1/(1+0.3275911*x);const y=1-(((((1.061405429*t-1.453152027)*t)+1.421413741)*t-0.284496736)*t+0.254829592)*t*Math.exp(-x*x);return s*y}
const Phi=z=>0.5*(1+erf(z/Math.SQRT2)),phi=z=>Math.exp(-z*z/2)/Math.sqrt(2*Math.PI);
function rng(seed){return function(){seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const pc=(x,d)=>(100*x).toFixed(d==null?2:d)+'%';
const f3=x=>x.toFixed(3),f4=x=>x.toFixed(4);

/* tooltip */
const tip=document.createElement('div');tip.className='pb-tip';tip.setAttribute('role','tooltip');document.body.appendChild(tip);
function showTip(e,h){tip.innerHTML=h;tip.style.opacity=1;const w=tip.offsetWidth,x=Math.min(e.clientX+14,innerWidth-w-8);tip.style.left=Math.max(8,x)+'px';tip.style.top=(e.clientY+16)+'px'}
function hideTip(){tip.style.opacity=0}
function tips(svg){svg.addEventListener('mousemove',e=>{const t=e.target.closest&&e.target.closest('[data-tip]');t?showTip(e,t.getAttribute('data-tip')):hideTip()});svg.addEventListener('mouseleave',hideTip);svg.addEventListener('focusin',e=>{const t=e.target.closest('[data-tip]');if(t){const r=t.getBoundingClientRect();showTip({clientX:r.left,clientY:r.top},t.getAttribute('data-tip'))}});svg.addEventListener('focusout',hideTip)}

/* chart helpers */
function nice(max,n){n=n||4;const raw=max/n,p=Math.pow(10,Math.floor(Math.log10(raw))),f=raw/p,s=(f<=1?1:f<=2?2:f<=2.5?2.5:f<=5?5:10)*p,t=[];for(let v=0;v<=max+1e-9;v+=s)t.push(+v.toFixed(10));return t}
const tl=(a,f)=>a.map(v=>[v,f?f(v):String(v)]);
function frame(W,H,xr,yr,o){const m=o.m||{l:50,r:16,t:12,b:44};const sx=v=>m.l+(v-xr[0])/(xr[1]-xr[0])*(W-m.l-m.r),sy=v=>H-m.b-(v-yr[0])/(yr[1]-yr[0])*(H-m.t-m.b);let s='<g class="ax">';(o.yt||[]).forEach(t=>{s+='<line class="gl" x1="'+m.l+'" x2="'+(W-m.r)+'" y1="'+sy(t[0])+'" y2="'+sy(t[0])+'"/><text x="'+(m.l-6)+'" y="'+(sy(t[0])+4)+'" text-anchor="end">'+t[1]+'</text>'});s+='<line class="base" x1="'+m.l+'" x2="'+(W-m.r)+'" y1="'+(H-m.b)+'" y2="'+(H-m.b)+'"/>';(o.xt||[]).forEach(t=>{s+='<line class="tk" x1="'+sx(t[0])+'" x2="'+sx(t[0])+'" y1="'+(H-m.b)+'" y2="'+(H-m.b+4)+'"/><text x="'+sx(t[0])+'" y="'+(H-m.b+17)+'" text-anchor="middle">'+t[1]+'</text>'});if(o.xl)s+='<text class="al" x="'+((m.l+W-m.r)/2)+'" y="'+(H-6)+'" text-anchor="middle">'+o.xl+'</text>';if(o.yl)s+='<text class="al" transform="rotate(-90)" x="'+(-(m.t+H-m.b)/2)+'" y="14" text-anchor="middle">'+o.yl+'</text>';return{sx:sx,sy:sy,m:m,W:W,H:H,s:s+'</g>'}}
const path=(pts,sx,sy)=>pts.map((p,i)=>(i?'L':'M')+sx(p[0]).toFixed(1)+' '+sy(p[1]).toFixed(1)).join('');
function svgTag(W,H,label,cls){return '<svg class="chart '+(cls||'')+'" viewBox="0 0 '+W+' '+H+'" role="img" aria-label="'+label+'"></svg>'}

/* controls */
function range(p,id,label,min,max,step,val){return '<div class="ctl"><label for="'+p+id+'">'+label+' <output id="'+p+id+'o"></output></label><input id="'+p+id+'" type="range" min="'+min+'" max="'+max+'" step="'+step+'" value="'+val+'"></div>'}
function sel(p,id,label,opts,val){return '<div class="ctl sel"><label for="'+p+id+'">'+label+'</label><select id="'+p+id+'">'+opts.map(o=>'<option value="'+o[0]+'"'+(o[0]==val?' selected':'')+'>'+o[1]+'</option>').join('')+'</select></div>'}
function card(root,title,desc,ctls,body){root.innerHTML='<div class="viz-h"><h4>'+title+'</h4><p>'+desc+'</p></div><div class="controls">'+ctls+'</div>'+body}
function ctx(root,p){return{g:k=>+$('#'+p+k,root).value,o:(k,t)=>{const e=$('#'+p+k+'o',root);if(e)e.textContent=t},set:(k,v)=>{$('#'+p+k,root).value=v},h:(sel_,html)=>{$(sel_,root).innerHTML=html},root:root}}
function wire(root,draw){root.querySelectorAll('input,select').forEach(e=>e.addEventListener('input',draw));draw()}
const legend=items=>'<div class="legend">'+items.map(i=>'<span><i style="background:var(--'+i[0]+')"></i>'+i[1]+'</span>').join('')+'</div>';

const V={};

/* 1 dice */
V.dice=root=>{const p='dc-';
 card(root,'Condition on the sum of two dice','Choose what you are told (the sum) and the event you care about. Blue cells survive the condition; orange cells are the survivors where your event also holds.',
  range(p,'s','Given the sum is',2,12,1,8)+sel(p,'e','Event',[['larger','first die larger than second'],['three','first die shows 3'],['double','both dice match']],'larger'),
  svgTag(340,330,'Six by six grid of two-dice outcomes','dots')+legend([['c1','survives the condition'],['c2','survives and event holds']])+'<div class="big" id="dc-r"></div>');
 const c=ctx(root,p),svg=$('svg',root);tips(svg);
 wire(root,()=>{const s=c.g('s'),e=$('#dc-e',root).value;c.o('s',s);let N=0,M=0,E=0,h='<g class="ax"><text class="al" x="190" y="16" text-anchor="middle">second die</text><text class="al" transform="rotate(-90)" x="-170" y="12" text-anchor="middle">first die</text></g>';
  for(let a=1;a<=6;a++)for(let b=1;b<=6;b++){const ev=e==='larger'?a>b:e==='three'?a===3:a===b,sv=a+b===s;if(ev)E++;if(sv){N++;if(ev)M++}
   const x=44+(b-1)*46,y=30+(a-1)*46;h+='<rect x="'+x+'" y="'+y+'" width="42" height="42" rx="5" class="'+(sv?(ev?'f2':'f1'):'fline')+'" style="opacity:'+(sv?(ev?1:.55):.55)+'" data-tip="('+a+', '+b+')  sum '+(a+b)+(ev?'  event holds':'')+'" tabindex="-1"/><text class="lb m" x="'+(x+21)+'" y="'+(y+25)+'" text-anchor="middle" style="fill:'+(sv&&ev?'#fff':'var(--ink)')+'">'+a+','+b+'</text>'}
  svg.innerHTML=h;
  c.h('#dc-r',N?'Surviving outcomes: <b>'+N+'</b>. Event holds in <b>'+M+'</b>. P(event | sum = '+s+') = <b>'+M+'/'+N+' = '+f3(M/N)+'</b>. Unconditional P(event) = '+E+'/36 = '+f3(E/36)+'.':'No outcome has that sum.')})};

/* 2 machines (T2 + T3) */
V.machines=root=>{const p='mc-';
 card(root,'Which machine made the defective item?','Set each machine\'s share of output and defect rate. Orange bars show P(machine | defective), the Bayes posterior; blue bars show the share before you see the item. Defaults are the notes\' example (50/30/20 and 1%, 2%, 5%).',
  range(p,'a','Share M₁',1,100,1,50)+range(p,'b','Share M₂',1,100,1,30)+range(p,'c','Share M₃',1,100,1,20)+range(p,'x','Defect rate M₁ (%)',0.1,10,0.1,1)+range(p,'y','Defect rate M₂ (%)',0.1,10,0.1,2)+range(p,'z','Defect rate M₃ (%)',0.1,10,0.1,5),
  legend([['c1','prior: share of output'],['c2','posterior: given a defective item']])+svgTag(640,260,'Prior and posterior probability for each machine')+'<div class="stats" id="mc-s"></div>');
 const c=ctx(root,p),svg=$('svg',root);tips(svg);
 wire(root,()=>{const w=[c.g('a'),c.g('b'),c.g('c')],r=[c.g('x'),c.g('y'),c.g('z')].map(v=>v/100),T=w[0]+w[1]+w[2],pr=w.map(v=>v/T),j=pr.map((v,i)=>v*r[i]),ev=j[0]+j[1]+j[2],po=j.map(v=>v/ev);
  ['a','b','c'].forEach((k,i)=>c.o(k,pc(pr[i],0)));['x','y','z'].forEach((k,i)=>c.o(k,r[i]*100+'%'));
  const F=frame(640,260,[0,3],[0,100],{yt:tl([0,25,50,75,100],v=>v+'%'),xt:[],yl:'probability'}),bw=70;let h=F.s;
  for(let i=0;i<3;i++){const cx=F.sx(i+.5),nm='M'+['₁','₂','₃'][i];[[pr[i],'f1','prior'],[po[i],'f2','posterior']].forEach((d,k)=>{const x=cx+(k?2:-bw-2),y=F.sy(d[0]*100),hh=F.sy(0)-y;h+='<rect class="'+d[1]+'" x="'+x+'" y="'+y+'" width="'+bw+'" height="'+Math.max(hh,0)+'" rx="4" data-tip="<b>'+nm+'</b> '+d[2]+': '+pc(d[0])+'"/><text class="lb m" x="'+(x+bw/2)+'" y="'+(y-5)+'" text-anchor="middle">'+pc(d[0],1)+'</text>'});h+='<text class="lb" x="'+cx+'" y="'+(F.sy(0)+20)+'" text-anchor="middle">'+nm+'</text>'}
  svg.innerHTML=h;
  c.h('#mc-s','<div class="stat"><span>P(defective) = Σ share × rate</span><b>'+pc(ev,3)+'</b></div><div class="stat"><span>plain average of rates</span><b>'+pc((r[0]+r[1]+r[2])/3,3)+'</b></div><div class="stat"><span>largest posterior</span><b>M'+['₁','₂','₃'][po.indexOf(Math.max.apply(null,po))]+'</b></div>')})};

/* 3 bayes */
V.bayes=root=>{const p='by-';
 card(root,'Base-rate explorer','1,000 transactions. Orange dots are fraud that was flagged, gold dots fraud that was missed, blue dots legitimate transactions that were flagged, grey dots legitimate and not flagged. Flagged means orange plus blue. Defaults give the classic result: a 95% test with a 0.1% base rate.',
  range(p,'p','Base rate (fraud share)',0.1,50,0.1,0.1)+range(p,'t','True positive rate',50,100,1,95)+range(p,'f','False positive rate',0.1,20,0.1,5),
  legend([['c2','fraud, flagged'],['c4','fraud, missed'],['c1','legit, flagged'],['line','legit, not flagged']])+svgTag(600,240,'One thousand dots coloured by fraud and flag status','dots')+'<div class="big" id="by-r"></div><div class="stats" id="by-s"></div>'+
  '<h4 style="margin-top:14px">Posterior against base rate</h4><p class="note">Same test (current TPR and FPR). The dot marks the base rate you chose.</p>'+svgTag(640,250,'Posterior probability of fraud given a flag, against base rate'));
 const c=ctx(root,p),sv=root.querySelectorAll('svg'),d=sv[0],cv=sv[1];tips(d);tips(cv);
 wire(root,()=>{const pr=c.g('p')/100,tp=c.g('t')/100,fp=c.g('f')/100;c.o('p',pc(pr,1));c.o('t',pc(tp,0));c.o('f',pc(fp,1));
  const post=q=>q*tp/(q*tp+(1-q)*fp),pe=pr*tp+(1-pr)*fp,po=post(pr),lr=tp/fp;
  const nF=Math.round(1000*pr),nTP=Math.round(nF*tp),nFN=nF-nTP,nL=1000-nF,nFP=Math.round(nL*fp),nTN=nL-nFP,seq=[];
  for(let i=0;i<nTP;i++)seq.push(['d-hit','fraud, flagged']);for(let i=0;i<nFN;i++)seq.push(['f4','fraud, missed']);for(let i=0;i<nFP;i++)seq.push(['f1','legit, flagged']);for(let i=0;i<nTN;i++)seq.push(['fline','legit, not flagged']);
  let h='';seq.forEach((s,i)=>{const cx=14+(i%50)*11.7,cy=14+Math.floor(i/50)*11.7;h+='<circle cx="'+cx+'" cy="'+cy+'" r="4.2" class="'+(s[0]==='d-hit'?'f2':s[0])+'" data-tip="'+s[1]+'"/>'});d.innerHTML=h;
  c.h('#by-r','P(fraud | flagged) = <b>'+pc(po)+'</b> &nbsp; <span class="note">in the dots: '+nTP+' of '+(nTP+nFP)+' flagged are fraud</span>');
  c.h('#by-s','<div class="stat"><span>P(flagged) = evidence</span><b>'+pc(pe,3)+'</b></div><div class="stat"><span>likelihood ratio TPR/FPR</span><b>'+lr.toFixed(1)+'</b></div><div class="stat"><span>prior odds</span><b>'+(pr/(1-pr)).toFixed(4)+'</b></div><div class="stat"><span>posterior odds</span><b>'+(po/(1-po)).toFixed(4)+'</b></div>');
  const lo=Math.log10(0.001),hi=Math.log10(0.5),F=frame(640,250,[lo,hi],[0,100],{xt:[[-3,'0.1%'],[-2,'1%'],[-1,'10%'],[Math.log10(.5),'50%']],yt:tl([0,25,50,75,100],v=>v+'%'),xl:'base rate (log scale)',yl:'P(fraud | flagged)'}),pts=[];
  for(let i=0;i<=120;i++){const x=lo+(hi-lo)*i/120;pts.push([x,post(Math.pow(10,x))*100])}
  const mx=F.sx(Math.log10(pr)),my=F.sy(po*100);
  cv.innerHTML=F.s+'<path d="'+path(pts,F.sx,F.sy)+'" class="fn s1" stroke-width="2.5"/><line x1="'+mx+'" x2="'+mx+'" y1="'+my+'" y2="'+F.sy(0)+'" class="s2" stroke-width="1.5" stroke-dasharray="4 3"/><circle cx="'+mx+'" cy="'+my+'" r="6" class="f2" style="stroke:var(--surface);stroke-width:2" data-tip="base rate '+pc(pr,1)+' gives '+pc(po)+'"/><text class="lb m" x="'+Math.min(mx+10,560)+'" y="'+(my-10)+'">'+pc(po,1)+'</text>'})};

/* 4 at least one */
V.atleast=root=>{const p='al-';
 card(root,'At least one success in n independent trials','The curve is 1 − (1 − p)ⁿ. Slide p and n; the marker shows the chance at your n. Useful for the de Méré dice problem, reliability and "at least one defect" questions.',
  range(p,'p','Chance per trial p',0.5,50,0.5,2)+range(p,'n','Number of trials n',1,200,1,50),
  svgTag(640,260,'Probability of at least one success against number of trials')+'<div class="stats" id="al-s"></div>');
 const c=ctx(root,p),svg=$('svg',root);tips(svg);
 wire(root,()=>{const q=c.g('p')/100,n=c.g('n');c.o('p',pc(q,1));c.o('n',n);const f=k=>1-Math.pow(1-q,k),N=200,F=frame(640,260,[0,N],[0,100],{xt:tl([0,50,100,150,200]),yt:tl([0,25,50,75,100],v=>v+'%'),xl:'trials n',yl:'P(at least one)'}),pts=[];for(let k=0;k<=N;k++)pts.push([k,f(k)*100]);
  svg.innerHTML=F.s+'<path d="'+path(pts,F.sx,F.sy)+'" class="fn s1" stroke-width="2.5"/><line x1="'+F.sx(n)+'" x2="'+F.sx(n)+'" y1="'+F.sy(f(n)*100)+'" y2="'+F.sy(0)+'" class="s2" stroke-width="1.5" stroke-dasharray="4 3"/><circle cx="'+F.sx(n)+'" cy="'+F.sy(f(n)*100)+'" r="6" class="f2" style="stroke:var(--surface);stroke-width:2" data-tip="n = '+n+': '+pc(f(n))+'"/><text class="lb m" x="'+Math.min(F.sx(n)+10,560)+'" y="'+(F.sy(f(n)*100)-10)+'">'+pc(f(n),1)+'</text>';
  c.h('#al-s','<div class="stat"><span>P(at least one) at n</span><b>'+pc(f(n))+'</b></div><div class="stat"><span>P(none) = (1 − p)ⁿ</span><b>'+pc(1-f(n))+'</b></div><div class="stat"><span>n for 50%</span><b>'+Math.ceil(Math.log(.5)/Math.log(1-q))+'</b></div><div class="stat"><span>n for 90%</span><b>'+Math.ceil(Math.log(.1)/Math.log(1-q))+'</b></div>')})};

/* 5 law of large numbers */
V.lln=root=>{const p='ll-';
 card(root,'The running average of a die settles on 3.5','Each point is the average of the first n rolls (log scale on n). The dashed band is 3.5 ± 1.96 × 1.708/√n, so it narrows as 1/√n. That is expectation (the target) and the standard error (the band) in one picture.',
  '<div class="prob-actions"><button class="btn" id="ll-more" type="button">Roll 500 more</button><button class="btn" id="ll-reset" type="button">Reset</button></div>',
  svgTag(640,270,'Running average of die rolls against number of rolls')+'<div class="stats" id="ll-s"></div>');
 const svg=$('svg',root);tips(svg);let seed=11,r,sum,avg;
 function reset(){seed+=17;r=rng(seed);sum=0;avg=[];more(200)}
 function more(k){for(let i=0;i<k;i++){sum+=Math.floor(r()*6)+1;avg.push(sum/(avg.length+1))}draw()}
 function draw(){const N=avg.length,F=frame(640,270,[0,Math.log10(Math.max(N,1000))],[1,6],{xt:[[0,'1'],[1,'10'],[2,'100'],[3,'1,000'],[4,'10,000']].filter(t=>t[0]<=Math.log10(Math.max(N,1000))),yt:tl([1,2,3,4,5,6]),xl:'number of rolls n (log scale)',yl:'average so far'}),pts=[],up=[],dn=[],xm=Math.log10(Math.max(N,1000));
  const step=Math.max(1,Math.floor(N/400));for(let i=1;i<=N;i+=(i<50?1:step)){pts.push([Math.log10(i),avg[i-1]])}
  for(let i=1;i<=Math.max(N,1000);i+=Math.max(1,Math.floor(i/40))){const w=1.96*1.7078/Math.sqrt(i);up.push([Math.log10(i),Math.min(6,3.5+w)]);dn.push([Math.log10(i),Math.max(1,3.5-w)])}
  svg.innerHTML=F.s+'<path d="'+path(up,F.sx,F.sy)+'" class="fn s3" stroke-width="1.5" stroke-dasharray="5 4"/><path d="'+path(dn,F.sx,F.sy)+'" class="fn s3" stroke-width="1.5" stroke-dasharray="5 4"/><line x1="'+F.sx(0)+'" x2="'+F.sx(xm)+'" y1="'+F.sy(3.5)+'" y2="'+F.sy(3.5)+'" stroke="var(--muted)" stroke-width="1"/><path d="'+path(pts,F.sx,F.sy)+'" class="fn s1" stroke-width="2"/><circle cx="'+F.sx(Math.log10(N))+'" cy="'+F.sy(avg[N-1])+'" r="5" class="f2" style="stroke:var(--surface);stroke-width:2" data-tip="after '+N+' rolls: '+f3(avg[N-1])+'"/><text class="lb sm" x="'+(F.sx(xm)-4)+'" y="'+(F.sy(3.5)-6)+'" text-anchor="end">E[X] = 3.5</text>';
  $('#ll-s',root).innerHTML='<div class="stat"><span>rolls so far</span><b>'+N+'</b></div><div class="stat"><span>average so far</span><b>'+f3(avg[N-1])+'</b></div><div class="stat"><span>distance from 3.5</span><b>'+f3(Math.abs(avg[N-1]-3.5))+'</b></div><div class="stat"><span>1.96 × SE at n</span><b>'+f3(1.96*1.7078/Math.sqrt(N))+'</b></div>'}
 $('#ll-more',root).addEventListener('click',()=>more(500));$('#ll-reset',root).addEventListener('click',reset);reset()};

/* 6 scatter */
V.scatter=root=>{const p='sc-';
 card(root,'Correlation, covariance and variance of a sum','300 points. Linear shape: drag ρ and watch Var(X + Y) = Var(X) + Var(Y) + 2Cov move. The other two shapes are strongly dependent yet have correlation near zero.',
  sel(p,'k','Shape',[['lin','Linear, set by ρ'],['u','U-shape, Y = X² − 1'],['ring','Ring']],'lin')+range(p,'r','Correlation ρ (linear shape)',-1,1,0.05,0.6),
  svgTag(420,340,'Scatter plot of 300 points','dots')+'<div class="stats" id="sc-s"></div><p class="note" id="sc-n"></p>');
 const c=ctx(root,p),svg=$('svg',root);tips(svg);const R=rng(7),Z1=[],Z2=[];function gz(){return Math.sqrt(-2*Math.log(1-R()))*Math.cos(2*Math.PI*R())}for(let i=0;i<300;i++){Z1.push(gz());Z2.push(gz())}
 wire(root,()=>{const k=$('#sc-k',root).value,rho=c.g('r');c.o('r',rho.toFixed(2));$('#sc-r',root).disabled=k!=='lin';const X=[],Y=[];
  for(let i=0;i<300;i++){const a=Z1[i],b=Z2[i];if(k==='lin'){X.push(a);Y.push(rho*a+Math.sqrt(1-rho*rho)*b)}else if(k==='u'){X.push(a);Y.push(a*a-1)}else{const u=2*Math.PI*(0.5+0.5*erf(b/Math.SQRT2)),rr=2+0.18*a;X.push(rr*Math.cos(u));Y.push(rr*Math.sin(u))}}
  const mean=a=>a.reduce((s,v)=>s+v,0)/a.length,mx=mean(X),my=mean(Y);let vx=0,vy=0,cv=0,vs=0;for(let i=0;i<300;i++){vx+=(X[i]-mx)**2;vy+=(Y[i]-my)**2;cv+=(X[i]-mx)*(Y[i]-my);vs+=(X[i]+Y[i]-mx-my)**2}vx/=300;vy/=300;cv/=300;vs/=300;
  const lim=Math.max(3,Math.ceil(Math.max.apply(null,X.concat(Y).map(Math.abs)))),F=frame(420,340,[-lim,lim],[-lim,lim],{xt:tl(nice(lim,2).concat(nice(lim,2).slice(1).map(v=>-v))),yt:tl(nice(lim,2).concat(nice(lim,2).slice(1).map(v=>-v))),xl:'X',yl:'Y',m:{l:44,r:12,t:10,b:40}});let h=F.s;
  for(let i=0;i<300;i++)h+='<circle cx="'+F.sx(X[i]).toFixed(1)+'" cy="'+F.sy(Y[i]).toFixed(1)+'" r="3" class="f1" style="opacity:.55" data-tip="X = '+X[i].toFixed(2)+', Y = '+Y[i].toFixed(2)+'"/>';svg.innerHTML=h;
  const r=cv/Math.sqrt(vx*vy);c.h('#sc-s','<div class="stat"><span>sample correlation</span><b>'+r.toFixed(2)+'</b></div><div class="stat"><span>Var(X) + Var(Y)</span><b>'+(vx+vy).toFixed(2)+'</b></div><div class="stat"><span>2 × Cov(X, Y)</span><b>'+(2*cv).toFixed(2)+'</b></div><div class="stat"><span>Var(X + Y)</span><b>'+vs.toFixed(2)+'</b></div>');
  $('#sc-n',root).textContent=k==='lin'?'Correlation near +1 or −1 means the points hug a line. Near 0 with a round cloud means no linear pattern.':'Correlation is close to zero, yet Y is a function of X (U-shape) or X and Y lie on a ring: uncorrelated does not mean independent.'})};

/* 7 standard error with correlation */
V.se=root=>{const p='se-';
 card(root,'Standard error of the sample mean, with and without correlation','Blue: independent samples, SE = σ/√n. Orange: every pair of samples has correlation ρ, so Var(X̄) = (σ²/n)(1 + (n − 1)ρ). Here σ = 1, so the y-axis reads in units of σ.',
  range(p,'n','Sample size n',1,200,1,36)+range(p,'r','Pairwise correlation ρ',0,0.5,0.01,0.2),
  svgTag(640,270,'Standard error against sample size for independent and correlated samples')+'<div class="stats" id="se-s"></div>');
 const c=ctx(root,p),svg=$('svg',root);tips(svg);
 wire(root,()=>{const n=c.g('n'),r=c.g('r');c.o('n',n);c.o('r',r.toFixed(2));const si=k=>1/Math.sqrt(k),sc=k=>Math.sqrt((1+(k-1)*r)/k),F=frame(640,270,[1,200],[0,1],{xt:tl([1,50,100,150,200]),yt:tl([0,.25,.5,.75,1]),xl:'sample size n',yl:'standard error (units of σ)',m:{l:50,r:92,t:12,b:44}}),a=[],b=[];
  for(let k=1;k<=200;k++){a.push([k,si(k)]);b.push([k,sc(k)])}
  svg.innerHTML=F.s+'<path d="'+path(a,F.sx,F.sy)+'" class="fn s1" stroke-width="2.5"/><path d="'+path(b,F.sx,F.sy)+'" class="fn s2" stroke-width="2.5"/><line x1="'+F.sx(n)+'" x2="'+F.sx(n)+'" y1="'+F.sy(0)+'" y2="'+F.sy(sc(n))+'" stroke="var(--muted)" stroke-dasharray="4 3"/><circle cx="'+F.sx(n)+'" cy="'+F.sy(si(n))+'" r="5" class="f1" style="stroke:var(--surface);stroke-width:2" data-tip="independent: '+f3(si(n))+'"/><circle cx="'+F.sx(n)+'" cy="'+F.sy(sc(n))+'" r="5" class="f2" style="stroke:var(--surface);stroke-width:2" data-tip="correlated: '+f3(sc(n))+'"/><text class="lb" x="'+(F.sx(200)+6)+'" y="'+(F.sy(si(200))+4)+'">independent</text><text class="lb" x="'+(F.sx(200)+6)+'" y="'+(F.sy(sc(200))+4)+'">correlated</text>';
  c.h('#se-s','<div class="stat"><span>SE independent</span><b>'+f3(si(n))+'</b></div><div class="stat"><span>SE correlated</span><b>'+f3(sc(n))+'</b></div><div class="stat"><span>inflation</span><b>'+(sc(n)/si(n)).toFixed(2)+'×</b></div><div class="stat"><span>effective sample size</span><b>'+(n/(1+(n-1)*r)).toFixed(1)+'</b></div><div class="stat"><span>floor as n grows: √ρ</span><b>'+Math.sqrt(r).toFixed(3)+'</b></div>')})};

/* 8 binomial */
function bars(svg,xs,ys,o){const F=frame(o.W,o.H,[xs[0]-.5,xs[xs.length-1]+.5],[0,o.ymax],{xt:o.xt,yt:o.yt,xl:o.xl,yl:o.yl}),bw=Math.max(1.5,(F.sx(1)-F.sx(0))-(o.gap==null?2:o.gap));let h=F.s;xs.forEach((x,i)=>{const y=F.sy(ys[i]),hh=F.sy(0)-y;h+='<rect class="'+o.cls(x,i)+'" x="'+(F.sx(x)-bw/2)+'" y="'+y+'" width="'+bw+'" height="'+Math.max(hh,0)+'" rx="'+(bw>6?3:1)+'" data-tip="'+o.tip(x,ys[i])+'"/>'});return{F:F,h:h}}
V.binom=root=>{const p='bn-';
 card(root,'Binomial pmf','Bars are P(X = k). Orange bars are the values at or above the threshold k, so their total is P(X ≥ k). The line is the Normal approximation N(np, np(1 − p)); the readout compares the exact tail with the continuity-corrected Normal tail.',
  range(p,'n','Trials n',1,100,1,20)+range(p,'p','Success probability p',0.01,0.99,0.01,0.5)+range(p,'k','Threshold k',0,100,1,14)+'<div class="ctl sel"><label for="bn-c">Normal overlay</label><select id="bn-c"><option value="1">on</option><option value="0">off</option></select></div>',
  svgTag(640,280,'Binomial probability mass function')+'<div class="stats" id="bn-s"></div>');
 const c=ctx(root,p),svg=$('svg',root);tips(svg);
 wire(root,()=>{const n=c.g('n'),q=c.g('p');$('#bn-k',root).max=n;let k=Math.min(c.g('k'),n);c.o('n',n);c.o('p',q.toFixed(2));c.o('k',k);const mu=n*q,sd=Math.sqrt(n*q*(1-q)),lo=Math.max(0,Math.floor(mu-5*sd)),hi=Math.min(n,Math.ceil(mu+5*sd)),xs=[],ys=[];for(let i=lo;i<=hi;i++){xs.push(i);ys.push(bin(n,i,q))}
  const ym=Math.max.apply(null,ys)*1.15,st=Math.max(1,Math.round((hi-lo)/8)),xt=xs.filter((v,i)=>(v-lo)%st===0),B=bars(svg,xs,ys,{W:640,H:280,ymax:ym,xt:tl(xt),yt:tl(nice(ym,4),v=>v.toFixed(2)),xl:'number of successes k',yl:'P(X = k)',cls:x=>x>=k?'f2':'f1',tip:(x,y)=>'P(X = '+x+') = '+f4(y)});
  let h=B.h;if($('#bn-c',root).value==='1'){const pts=[];for(let i=0;i<=100;i++){const x=lo-.5+(hi-lo+1)*i/100;pts.push([x,phi((x-mu)/sd)/sd])}h+='<path d="'+path(pts,B.F.sx,B.F.sy)+'" class="fn s7" stroke-width="2.2"/>'}
  svg.innerHTML=h;let tail=0;for(let i=k;i<=n;i++)tail+=bin(n,i,q);const ap=1-Phi((k-.5-mu)/sd);
  c.h('#bn-s','<div class="stat"><span>mean np</span><b>'+mu.toFixed(2)+'</b></div><div class="stat"><span>variance np(1 − p)</span><b>'+(sd*sd).toFixed(2)+'</b></div><div class="stat"><span>P(X ≥ k) exact</span><b>'+f4(tail)+'</b></div><div class="stat"><span>Normal, continuity-corrected</span><b>'+f4(ap)+'</b></div><div class="stat"><span>np and n(1 − p) both ≥ 10?</span><b>'+(mu>=10&&n-mu>=10?'yes':'no')+'</b></div>')})};

/* 9 poisson */
V.poisson=root=>{const p='po-';
 card(root,'Poisson counts in a window','Set the event rate per hour and the window length. The count in the window is Poisson(μ) with μ = rate × window. Dots show a Binomial with n = 100 trials and the same mean, to see when the two agree.',
  range(p,'r','Rate per hour',0.5,20,0.5,3)+range(p,'w','Window (minutes)',5,120,5,60)+'<div class="ctl sel"><label for="po-b">Binomial overlay</label><select id="po-b"><option value="1">on</option><option value="0">off</option></select></div>',
  legend([['c1','Poisson(μ)'],['c2','Binomial(100, μ/100)']])+svgTag(640,270,'Poisson probability mass function')+'<div class="stats" id="po-s"></div>');
 const c=ctx(root,p),svg=$('svg',root);tips(svg);
 wire(root,()=>{const r=c.g('r'),w=c.g('w'),mu=r*w/60;c.o('r',r);c.o('w',w+' min');const kmax=Math.max(8,Math.ceil(mu+5*Math.sqrt(mu))),xs=[],ys=[],bs=[];for(let k=0;k<=kmax;k++){xs.push(k);ys.push(poi(mu,k));bs.push(mu<100?bin(100,k,mu/100):0)}
  const ym=Math.max.apply(null,ys)*1.15,st=Math.max(1,Math.round(kmax/10)),B=bars(svg,xs,ys,{W:640,H:270,ymax:ym,xt:tl(xs.filter(v=>v%st===0)),yt:tl(nice(ym,4),v=>v.toFixed(2)),xl:'number of events k',yl:'P(X = k)',cls:()=>'f1',tip:(x,y)=>'P(X = '+x+') = '+f4(y)+(mu<100?'<br>Binomial: '+f4(bs[x]):'')});let h=B.h;
  if($('#po-b',root).value==='1'&&mu<100)xs.forEach((x,i)=>{h+='<circle cx="'+B.F.sx(x)+'" cy="'+B.F.sy(bs[i])+'" r="4" class="f2" style="stroke:var(--surface);stroke-width:1.5" data-tip="Binomial(100, '+(mu/100).toFixed(3)+') P(X = '+x+') = '+f4(bs[i])+'"/>'});svg.innerHTML=h;
  c.h('#po-s','<div class="stat"><span>mean = variance = μ</span><b>'+mu.toFixed(2)+'</b></div><div class="stat"><span>P(no events) = e^(−μ)</span><b>'+f4(Math.exp(-mu))+'</b></div><div class="stat"><span>P(at least one)</span><b>'+f4(1-Math.exp(-mu))+'</b></div><div class="stat"><span>standard deviation √μ</span><b>'+Math.sqrt(mu).toFixed(2)+'</b></div>')})};

/* 10 exponential */
V.expo=root=>{const p='ex-';
 card(root,'Exponential waiting time and memorylessness','The curve is the density of the wait for the next event. Orange area is the chance the wait exceeds s + t. Compare P(T > t) for a fresh wait with P(T > s + t | T > s) after already waiting s: they match.',
  range(p,'r','Rate λ per hour',0.5,10,0.5,3)+range(p,'s','Already waited s (min)',0,120,5,20)+range(p,'t','Further time t (min)',1,120,1,30),
  svgTag(640,270,'Exponential probability density')+'<div class="stats" id="ex-s"></div>');
 const c=ctx(root,p),svg=$('svg',root);tips(svg);
 wire(root,()=>{const l=c.g('r'),s=c.g('s'),t=c.g('t'),r=l/60;c.o('r',l);c.o('s',s+' min');c.o('t',t+' min');const xm=Math.max(5/r,s+t+20),F=frame(640,270,[0,xm],[0,r*1.1],{xt:tl(nice(xm,6)),yt:tl(nice(r*1.1,3),v=>v.toFixed(3)),xl:'minutes',yl:'density f(x)'}),a=s+t,pts=[],sh=[[a,0]];
  for(let i=0;i<=200;i++){const x=xm*i/200;pts.push([x,r*Math.exp(-r*x)]);if(x>=a)sh.push([x,r*Math.exp(-r*x)])}sh.push([xm,0]);
  svg.innerHTML=F.s+'<path d="'+path(sh,F.sx,F.sy)+'Z" class="f2" style="opacity:.35"/><path d="'+path(pts,F.sx,F.sy)+'" class="fn s1" stroke-width="2.5"/><line x1="'+F.sx(s)+'" x2="'+F.sx(s)+'" y1="'+F.sy(0)+'" y2="'+F.sy(r*1.1)+'" stroke="var(--muted)" stroke-dasharray="4 3"/><text class="lb sm" x="'+(F.sx(s)+4)+'" y="'+(F.sy(r*1.1)+10)+'">s</text><line x1="'+F.sx(a)+'" x2="'+F.sx(a)+'" y1="'+F.sy(0)+'" y2="'+F.sy(r*Math.exp(-r*a))+'" class="s2" stroke-width="1.5"/><text class="lb sm" x="'+(F.sx(a)+4)+'" y="'+(F.sy(r*Math.exp(-r*a))-6)+'">s + t</text><circle cx="'+F.sx(1/r)+'" cy="'+F.sy(r*Math.exp(-1))+'" r="5" class="f4" style="stroke:var(--surface);stroke-width:2" data-tip="mean 1/λ = '+(60/l).toFixed(1)+' min"/>';
  c.h('#ex-s','<div class="stat"><span>mean = sd = 1/λ (min)</span><b>'+(60/l).toFixed(1)+'</b></div><div class="stat"><span>median ln 2/λ (min)</span><b>'+(Math.LN2*60/l).toFixed(1)+'</b></div><div class="stat"><span>P(T > t), fresh wait</span><b>'+f4(Math.exp(-r*t))+'</b></div><div class="stat"><span>P(T > s + t | T > s)</span><b>'+f4(Math.exp(-r*a)/Math.exp(-r*s))+'</b></div><div class="stat"><span>P(T > s + t)</span><b>'+f4(Math.exp(-r*a))+'</b></div>')})};

/* 11 normal */
V.normal=root=>{const p='nm-';
 card(root,'Normal density and z-scores','Set the mean and standard deviation, then pick two values a and b. The orange area is P(a < X < b). Defaults are the exam-score example, N(70, 10²), with a = 60 and b = 80, which is within one standard deviation.',
  range(p,'m','Mean μ',0,100,1,70)+range(p,'s','Standard deviation σ',1,25,1,10)+range(p,'a','a',0,140,0.5,60)+range(p,'b','b',0,140,0.5,80)+
  '<div class="prob-actions" style="width:100%"><button class="btn" data-k="1" type="button">μ ± 1σ</button><button class="btn" data-k="1.96" type="button">μ ± 1.96σ</button><button class="btn" data-k="2" type="button">μ ± 2σ</button><button class="btn" data-k="3" type="button">μ ± 3σ</button></div>',
  svgTag(640,270,'Normal probability density with shaded interval')+'<div class="stats" id="nm-s"></div>');
 const c=ctx(root,p),svg=$('svg',root);tips(svg);
 root.querySelectorAll('button[data-k]').forEach(b=>b.addEventListener('click',()=>{const k=+b.dataset.k,m=c.g('m'),s=c.g('s');c.set('a',Math.max(0,m-k*s));c.set('b',Math.min(140,m+k*s));draw()}));
 function draw(){const m=c.g('m'),s=c.g('s');let a=c.g('a'),b=c.g('b');if(a>b){const t=a;a=b;b=t}c.o('m',m);c.o('s',s);c.o('a',a);c.o('b',b);const lo=m-4*s,hi=m+4*s,pk=1/(s*Math.sqrt(2*Math.PI)),F=frame(640,270,[lo,hi],[0,pk*1.12],{xt:tl([-4,-3,-2,-1,0,1,2,3,4].map(k=>+(m+k*s).toFixed(1))),yt:tl(nice(pk*1.12,3),v=>v.toFixed(3)),xl:'x',yl:'density f(x)'}),pts=[],sh=[],aa=Math.max(a,lo),bb=Math.min(b,hi);
  for(let i=0;i<=200;i++){const x=lo+(hi-lo)*i/200;pts.push([x,phi((x-m)/s)/s])}if(bb>aa){sh.push([aa,0]);for(let i=0;i<=100;i++){const x=aa+(bb-aa)*i/100;sh.push([x,phi((x-m)/s)/s])}sh.push([bb,0])}
  svg.innerHTML=F.s+(sh.length?'<path d="'+path(sh,F.sx,F.sy)+'Z" class="f2" style="opacity:.4"/>':'')+'<path d="'+path(pts,F.sx,F.sy)+'" class="fn s1" stroke-width="2.5"/><line x1="'+F.sx(m)+'" x2="'+F.sx(m)+'" y1="'+F.sy(0)+'" y2="'+F.sy(pk)+'" stroke="var(--muted)" stroke-dasharray="4 3"/><text class="lb sm" x="'+(F.sx(m)+5)+'" y="'+(F.sy(pk)+4)+'">peak '+pk.toFixed(4)+'</text>';
  const za=(a-m)/s,zb=(b-m)/s;c.h('#nm-s','<div class="stat"><span>z at a</span><b>'+za.toFixed(3)+'</b></div><div class="stat"><span>z at b</span><b>'+zb.toFixed(3)+'</b></div><div class="stat"><span>P(a &lt; X &lt; b) = Φ(zb) − Φ(za)</span><b>'+f4(Phi(zb)-Phi(za))+'</b></div><div class="stat"><span>P(X &gt; b)</span><b>'+f4(1-Phi(zb))+'</b></div>')}
 root.querySelectorAll('input').forEach(e=>e.addEventListener('input',draw));draw()};

/* 12 CLT */
V.clt=root=>{const p='cl-';
 card(root,'Central limit theorem simulator','Each bar set is the histogram of 3,000 sample means, each from n draws of the chosen source. The orange curve is N(μ, σ²/n). At n = 1 you see the source itself; raise n and the means turn bell-shaped, however odd the source.',
  sel(p,'d','Source distribution',[['die','Fair die (μ 3.5, σ 1.71)'],['exp','Exponential, rate 1 (μ 1, σ 1)'],['spk','Two spikes, 0 or 10 (μ 5, σ 5)']],'exp')+range(p,'n','Sample size n',1,100,1,5)+'<div class="prob-actions" style="width:100%"><button class="btn" id="cl-re" type="button">Draw new samples</button></div>',
  svgTag(640,280,'Histogram of sample means with Normal curve')+'<div class="stats" id="cl-s"></div>');
 const c=ctx(root,p),svg=$('svg',root);tips(svg);let seed=3;
 const SRC={die:{m:3.5,s:Math.sqrt(35/12),g:r=>Math.floor(r()*6)+1},exp:{m:1,s:1,g:r=>-Math.log(1-r())},spk:{m:5,s:5,g:r=>r()<.5?0:10}};
 function draw(){const S=SRC[$('#cl-d',root).value],n=c.g('n');c.o('n',n);const r=rng(seed),M=3000,se=S.s/Math.sqrt(n),lo=S.m-4*se,hi=S.m+4*se,NB=48,bw=(hi-lo)/NB,cnt=new Array(NB).fill(0);let sm=0,sq=0;
  for(let i=0;i<M;i++){let t=0;for(let j=0;j<n;j++)t+=S.g(r);t/=n;sm+=t;sq+=t*t;const b=Math.floor((t-lo)/bw);if(b>=0&&b<NB)cnt[b]++}
  const dens=cnt.map(v=>v/(M*bw)),pk=1/(se*Math.sqrt(2*Math.PI)),ym=Math.max(pk,Math.max.apply(null,dens))*1.12,F=frame(640,280,[lo,hi],[0,ym],{xt:tl([-4,-2,0,2,4].map(k=>+(S.m+k*se).toFixed(2))),yt:tl(nice(ym,4),v=>v.toFixed(2)),xl:'sample mean',yl:'density'});let h=F.s;
  dens.forEach((d,i)=>{const x=F.sx(lo+i*bw),y=F.sy(d);h+='<rect class="f1" style="opacity:.75" x="'+(x+.5)+'" y="'+y+'" width="'+Math.max(1,F.sx(lo+bw)-F.sx(lo)-1)+'" height="'+Math.max(0,F.sy(0)-y)+'" data-tip="means in ['+(lo+i*bw).toFixed(2)+', '+(lo+(i+1)*bw).toFixed(2)+'): '+cnt[i]+' of 3000"/>'});
  const pts=[];for(let i=0;i<=160;i++){const x=lo+(hi-lo)*i/160;pts.push([x,phi((x-S.m)/se)/se])}svg.innerHTML=h+'<path d="'+path(pts,F.sx,F.sy)+'" class="fn s2" stroke-width="2.5"/>';
  const mm=sm/M,sd=Math.sqrt(sq/M-mm*mm);c.h('#cl-s','<div class="stat"><span>mean of the means</span><b>'+mm.toFixed(3)+'</b></div><div class="stat"><span>theory μ</span><b>'+S.m.toFixed(3)+'</b></div><div class="stat"><span>sd of the means</span><b>'+sd.toFixed(3)+'</b></div><div class="stat"><span>theory σ/√n</span><b>'+se.toFixed(3)+'</b></div>')}
 root.querySelectorAll('input,select').forEach(e=>e.addEventListener('input',draw));$('#cl-re',root).addEventListener('click',()=>{seed+=101;draw()});draw()};

document.querySelectorAll('.pbviz[data-viz]').forEach(r=>{const f=V[r.dataset.viz];if(f){try{f(r)}catch(e){r.innerHTML='<p class="note">This chart could not load.</p>';console.error(e)}}});

})();
