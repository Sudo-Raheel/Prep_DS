// Interactive figures and calculator for the A/B testing page (no-op on other pages).
(function(){
if(!document.getElementById('stepChart'))return;
var TW=380;
function svgPlot(o){
  var L=20,R=360,B=o.B,x0=o.x0,x1=o.x1;
  function px(x){return L+(x-x0)/(x1-x0)*(R-L);}
  function g(z){return Math.exp(-z*z/2)/2.5066283;}
  function def(c){c.sd=c.sd||1;c.peak=c.peak||92;return c;}
  function yv(c,x){return B-g((x-c.m)/c.sd)*c.peak/0.3989423;}
  function area(c,a,b){c=def(c);var p='M'+px(a).toFixed(1)+' '+B,n=70,dx=(b-a)/n;for(var i=0;i<=n;i++){var x=a+i*dx;p+=' L'+px(x).toFixed(1)+' '+yv(c,x).toFixed(1);}return p+' L'+px(b).toFixed(1)+' '+B+' Z';}
  function ln(c){c=def(c);var p='',n=170,dx=(x1-x0)/n;for(var i=0;i<=n;i++){var x=x0+i*dx;p+=(i?' L':'M')+px(x).toFixed(1)+' '+yv(c,x).toFixed(1);}return p;}
  var s='<svg viewBox="0 0 '+TW+' '+o.H+'" role="img"><title>'+o.title+'</title><desc>'+o.desc+'</desc>';
  (o.areas||[]).forEach(function(a){s+='<path d="'+area(a.c,a.a,a.b)+'" style="fill:'+a.fill+';fill-opacity:'+a.op+'"/>';});
  (o.curves||[]).forEach(function(c){s+='<path d="'+ln(c)+'" fill="none" style="stroke:'+c.color+'" stroke-width="2"'+(c.dash?' stroke-dasharray="'+c.dash+'"':'')+'/>';});
  s+='<line x1="'+L+'" y1="'+B+'" x2="'+R+'" y2="'+B+'" style="stroke:var(--c-h0)"/>';
  (o.vlines||[]).forEach(function(v){s+='<line x1="'+px(v.x).toFixed(1)+'" y1="'+v.y1+'" x2="'+px(v.x).toFixed(1)+'" y2="'+v.y2+'" style="stroke:'+(v.color||'var(--ink-2)')+'" stroke-width="'+(v.w||1)+'"'+(v.dash?' stroke-dasharray="'+v.dash+'"':'')+'/>';});
  (o.markers||[]).forEach(function(m){var x=px(m.x).toFixed(1);s+='<line x1="'+x+'" y1="'+B+'" x2="'+x+'" y2="'+(m.y+10)+'" style="stroke:var(--ink)" stroke-width="1.5"/><circle cx="'+x+'" cy="'+m.y+'" r="10" style="fill:var(--card);stroke:var(--ink)" stroke-width="1.5"/><text x="'+x+'" y="'+m.y+'" text-anchor="middle" dominant-baseline="central" font-size="13" font-weight="600" class="tp">'+m.t+'</text>';});
  (o.brackets||[]).forEach(function(b){var xa=px(b.a),xb=px(b.b);s+='<path d="M'+xa+' '+(b.y-6)+' V'+b.y+' H'+xb+' V'+(b.y-6)+'" fill="none" style="stroke:var(--ink-2)"/><text x="'+((xa+xb)/2)+'" y="'+(b.y+16)+'" text-anchor="middle" font-size="12" class="tp">'+b.t+'</text>';});
  (o.texts||[]).forEach(function(t){var x=t.raw?t.x:px(t.x);s+='<text x="'+x+'" y="'+t.y+'" text-anchor="'+(t.a||'middle')+'" font-size="12"'+(t.w?' font-weight="'+t.w+'"':'')+' class="'+(t.c==='s'?'ts':'tp')+'">'+t.t+'</text>';});
  return s+'</svg>';
}
function put(id,o){document.getElementById(id).innerHTML=svgPlot(o);}
var H0={m:0,color:'var(--c-h0)'},AL='var(--c-alpha)',HELP='var(--c-help)',HURT='var(--c-hurt)',MISS='var(--c-h0)',WARN='var(--c-warn)',WEAK='var(--c-weak)';
function mk(m,color,dash){return {m:m,color:color,dash:dash};}
var c=1.96;

put('p1',{x0:-4,x1:4,B:150,H:228,title:'Two-sided test',desc:'H0 with cutoffs at plus and minus 1.96 and observed gaps a, b and c.',
 areas:[{c:H0,a:-4,b:-c,fill:AL,op:.75},{c:H0,a:c,b:4,fill:AL,op:.75}],curves:[H0],
 vlines:[{x:-c,y1:40,y2:212,dash:'4 3'},{x:c,y1:40,y2:212,dash:'4 3'}],
 markers:[{x:-2.5,y:84,t:'a'},{x:-1.2,y:84,t:'b'},{x:2.2,y:84,t:'c'}],
 texts:[{x:-c,y:166,t:'−1.96',c:'s'},{x:0,y:166,t:'0',c:'s'},{x:c,y:166,t:'+1.96',c:'s'},
  {x:-3,y:188,t:'B better',w:500},{x:-3,y:204,t:'reject H0',c:'s'},{x:0,y:188,t:'no evidence',w:500},{x:0,y:204,t:'fail to reject',c:'s'},{x:3,y:188,t:'B worse',w:500},{x:3,y:204,t:'reject H0',c:'s'},
  {x:0,y:24,t:'H0: no difference, α = 2.5% per tail',w:500}]});

put('p2',{x0:-4,x1:4,B:150,H:228,title:'One-sided test',desc:'Single cutoff at minus 1.645 with all of alpha in the left tail.',
 areas:[{c:H0,a:-4,b:-1.645,fill:AL,op:.75}],curves:[H0],
 vlines:[{x:-1.96,y1:40,y2:140,dash:'1 3'},{x:-1.645,y1:40,y2:212,color:'var(--ink)',w:1.5}],
 markers:[{x:-1.8,y:84,t:'d'},{x:3.0,y:84,t:'e'}],
 texts:[{x:-1.645,y:166,t:'−1.645',a:'start',c:'s'},{x:0,y:166,t:'0',c:'s'},
  {x:-2.8,y:188,t:'B better',w:500},{x:-2.8,y:204,t:'reject H0',c:'s'},{x:1.2,y:188,t:'everything else',w:500},{x:1.2,y:204,t:'fail to reject',c:'s'},
  {x:0,y:24,t:'H0 with all of α = 5% in the left tail',w:500}]});

put('p3',{x0:-4,x1:4,B:150,H:215,title:'Strong and weak effects',desc:'Two H1 curves compared with H0 and the minus 1.96 cutoff.',
 areas:[{c:mk(-2.8),a:-4,b:-c,fill:HELP,op:.5},{c:mk(-1.4),a:-4,b:-c,fill:WARN,op:.6},{c:H0,a:-4,b:-c,fill:AL,op:.75},{c:H0,a:c,b:4,fill:AL,op:.75}],
 curves:[H0,mk(-2.8,HELP,'6 3'),mk(-1.4,WEAK,'2 3')],
 vlines:[{x:-c,y1:40,y2:156,dash:'4 3'},{x:c,y1:40,y2:156,dash:'4 3'}],
 texts:[{x:-c,y:168,t:'−1.96',c:'s'},{x:0,y:168,t:'0',c:'s'},{x:c,y:168,t:'+1.96',c:'s'},
  {x:-2.8,y:30,t:'strong',w:500},{x:-1.4,y:30,t:'weak',w:500},{x:0,y:30,t:'H0',w:500},{x:0,y:196,t:'gap δ̂ in standard errors (negative = filter helps)',c:'s'}]});

function panel(id,se,B,peak,title,pw){
 var cc=1.96*se,hh=mk(-0.10,HELP,'6 3');hh.sd=se;hh.peak=peak;var h0=mk(0,'var(--c-h0)');h0.sd=se;h0.peak=peak;
 put(id,{x0:-0.35,x1:0.35,B:B,H:B+42,title:'Sample size panel',desc:title+', power '+pw,
  areas:[{c:hh,a:-0.35,b:-cc,fill:HELP,op:.5},{c:h0,a:-0.35,b:-cc,fill:AL,op:.75},{c:h0,a:cc,b:0.35,fill:AL,op:.75}],
  curves:[h0,hh],
  vlines:[{x:-cc,y1:B-peak-14,y2:B+6,dash:'4 3'},{x:cc,y1:B-peak-14,y2:B+6,dash:'4 3'}],
  texts:[{x:0,y:B+16,t:'0',c:'s'},{x:-0.10,y:B+16,t:'−0.10',c:'s'},{x:cc,y:B+16,t:'+'+cc.toFixed(2),a:'start',c:'s'},{x:-cc,y:B+30,t:'−'+cc.toFixed(2),a:'end',c:'s'},
   {x:20,y:18,t:title,a:'start',w:500,raw:true},{x:360,y:18,t:'power '+pw,a:'end',w:500,raw:true}]});
}
panel('p4a',0.0669,110,40,'n = 20,000 per group','≈ 32%');
panel('p4b',0.03345,150,80,'n = 80,000 per group','≈ 85%');

var c2=2.576;
put('p5',{x0:-4,x1:4,B:150,H:220,title:'Stricter alpha',desc:'Two cutoffs and an H1 curve at minus 2.80.',
 areas:[{c:mk(-2.8),a:-4,b:-c2,fill:HELP,op:.5},{c:mk(-2.8),a:-c2,b:-c,fill:WARN,op:.7},{c:mk(-2.8),a:-c,b:4,fill:MISS,op:.3},
  {c:H0,a:-4,b:-c,fill:AL,op:.3},{c:H0,a:c,b:4,fill:AL,op:.3},{c:H0,a:-4,b:-c2,fill:AL,op:.8},{c:H0,a:c2,b:4,fill:AL,op:.8}],
 curves:[H0,mk(-2.8,HELP,'6 3')],
 vlines:[{x:-c,y1:40,y2:156,dash:'4 3'},{x:c,y1:40,y2:156,dash:'4 3'},{x:-c2,y1:40,y2:156,color:'var(--ink)',w:1.5},{x:c2,y1:40,y2:156,color:'var(--ink)',w:1.5}],
 texts:[{x:-c2-0.08,y:168,t:'−2.58',a:'end',c:'s'},{x:-c+0.08,y:168,t:'−1.96',a:'start',c:'s'},{x:0,y:168,t:'0',c:'s'},{x:c,y:168,t:'+1.96',c:'s'},{x:c2+0.08,y:184,t:'+2.58',a:'start',c:'s'},
  {x:20,y:24,t:'solid line: α = 1%',a:'start',w:500,raw:true},{x:20,y:40,t:'dashed line: α = 5%',a:'start',c:'s',raw:true},
  {x:0,y:210,t:'gap δ̂ in standard errors (H1 center at −2.80)',c:'s'}]});

var d=2.8;
put('figGeom',{x0:-4,x1:4,B:150,H:300,title:'Geometry of 1.96 and 0.84',desc:'H0 at 0, cutoff at minus 1.96, H1 centered at minus 2.80.',
 areas:[{c:mk(-d),a:-4,b:-c,fill:HELP,op:.5},{c:mk(-d),a:-c,b:4,fill:MISS,op:.3},{c:H0,a:-4,b:-c,fill:AL,op:.75},{c:H0,a:c,b:4,fill:AL,op:.75}],
 curves:[H0,mk(-d,HELP,'6 3')],
 vlines:[{x:-c,y1:40,y2:170,dash:'4 3'},{x:c,y1:40,y2:170,dash:'4 3'},{x:-d,y1:58,y2:150,color:'var(--c-h0)',dash:'1 3'}],
 texts:[{x:0,y:24,t:'H0: no effect',w:500},{x:-d,y:24,t:'H1: δ = −2.80 SE',w:500},
  {x:-c,y:166,t:'−1.96',a:'start',c:'s'},{x:0,y:166,t:'0',c:'s'},{x:c,y:166,t:'+1.96',c:'s'},{x:-d,y:182,t:'−2.80',a:'middle',c:'s'},{x:-d,y:134,t:'80%',w:600}],
 brackets:[{a:0,b:-c,y:204,t:'1.96 SE (cutoff)'},{a:-c,b:-d,y:240,t:'0.84 SE'},{a:0,b:-d,y:274,t:'1.96 + 0.84 = 2.80 SE'}]});

put('figTwoSided',{x0:-5,x1:5,B:150,H:262,title:'Two-sided test with H1 on both sides',desc:'H0 at 0 with cutoffs at plus and minus 1.96, H1 at minus 2.80 where the filter helps and at plus 2.80 where it hurts.',
 areas:[{c:mk(-d),a:-5,b:-c,fill:HELP,op:.5},{c:mk(-d),a:-c,b:5,fill:MISS,op:.3},{c:mk(d),a:c,b:5,fill:HURT,op:.5},{c:mk(d),a:-5,b:c,fill:MISS,op:.3},{c:H0,a:-5,b:-c,fill:AL,op:.75},{c:H0,a:c,b:5,fill:AL,op:.75}],
 curves:[H0,mk(-d,HELP,'6 3'),mk(d,HURT,'6 3')],
 vlines:[{x:-c,y1:52,y2:232,dash:'4 3'},{x:c,y1:52,y2:232,dash:'4 3'}],
 texts:[{x:-d,y:22,t:'Filter helps',w:500},{x:-d,y:38,t:'H1: δ = −2.80 SE',c:'s'},{x:0,y:22,t:'H0: no effect',w:500},{x:0,y:38,t:'centered at 0',c:'s'},{x:d,y:22,t:'Filter hurts',w:500},{x:d,y:38,t:'H1: δ = +2.80 SE',c:'s'},
  {x:-c,y:166,t:'−1.96',c:'s'},{x:0,y:166,t:'0',c:'s'},{x:c,y:166,t:'+1.96',c:'s'},
  {x:-d,y:134,t:'80%',w:600},{x:d,y:134,t:'80%',w:600},
  {x:-3.5,y:198,t:'Significant gain',w:500},{x:-3.5,y:214,t:'favorable',c:'s'},{x:0,y:198,t:'No evidence',w:500},{x:0,y:214,t:'inconclusive',c:'s'},{x:3.5,y:198,t:'Significant harm',w:500},{x:3.5,y:214,t:'unfavorable',c:'s'},
  {x:0,y:250,t:'gap δ̂ in standard errors',c:'s'}]});

/* stepper */
(function(){
 var step=1,B=170,x0=-5,x1=5,L=20,R=360;
 function px(x){return L+(x-x0)/(x1-x0)*(R-L);}
 function pdf(x,m){return Math.exp(-(x-m)*(x-m)/2)/Math.sqrt(2*Math.PI);}
 function py(v){return B-v*260;}
 function Phi(z){var t=1/(1+0.2316419*Math.abs(z));var dd=0.3989423*Math.exp(-z*z/2);var p=dd*t*(0.3193815+t*(-0.3565638+t*(1.781478+t*(-1.821256+t*1.330274))));return z>0?1-p:p;}
 function area(m,a,b){var p='M'+px(a).toFixed(1)+' '+B;for(var x=a;x<=b+1e-9;x+=0.05){p+=' L'+px(x).toFixed(1)+' '+py(pdf(x,m)).toFixed(1);}return p+' L'+px(b).toFixed(1)+' '+B+' Z';}
 function line(m){var p='';for(var x=x0;x<=x1+1e-9;x+=0.05){p+=(p?' L':'M')+px(x).toFixed(1)+' '+py(pdf(x,m)).toFixed(1);}return p;}
 var caps=[
 "Repeat the experiment many times and each run gives one gap δ̂. If the filter does nothing (p_A = p_B), those gaps scatter around 0 in this bell shape. This is H0.",
 "Our one real experiment gave δ̂ = −1.2 SE. The red area, both tails beyond ±1.2, is the p-value (23%): how often luck alone gives a gap at least this big.",
 "Before the experiment we fix a cutoff at ±1.96 SE, so the red tails total 5% (α). Beyond the cutoff we reject H0; inside we fail to reject. Our −1.2 is inside.",
 "Now suppose the filter really works with true effect δ. The whole bell curve shifts there: that is H1. Drag the slider to try different true effects.",
 "Power is the share of the H1 curve beyond the cutoff (green). The grey share stays inside the cutoff, so the test misses it (β). Slide the effect to see power change."];
 function txt(x,y,t,a,w,cl){return '<text x="'+x+'" y="'+y+'" text-anchor="'+a+'" font-size="12"'+(w?' font-weight="'+w+'"':'')+' class="'+cl+'">'+t+'</text>';}
 function render(){
  var m=parseFloat(document.getElementById('stepM').value);
  document.getElementById('stepMout').textContent=m.toFixed(1).replace('-','−');
  var s='<svg viewBox="0 0 380 255" role="img"><title>H0 and H1 curves, step '+step+'</title><desc>Bell curves of the gap in standard errors.</desc>';
  if(step>=5)s+='<path d="'+area(m,-5,-c)+'" style="fill:var(--c-help);fill-opacity:.5"/><path d="'+area(m,-c,5)+'" style="fill:var(--c-h0);fill-opacity:.3"/>';
  if(step==2)s+='<path d="'+area(0,-5,-1.2)+'" style="fill:var(--c-alpha);fill-opacity:.7"/><path d="'+area(0,1.2,5)+'" style="fill:var(--c-alpha);fill-opacity:.7"/>';
  if(step>=3)s+='<path d="'+area(0,-5,-c)+'" style="fill:var(--c-alpha);fill-opacity:.75"/><path d="'+area(0,c,5)+'" style="fill:var(--c-alpha);fill-opacity:.75"/>';
  if(step>=4)s+='<path d="'+line(m)+'" fill="none" style="stroke:var(--c-help)" stroke-width="2" stroke-dasharray="6 3"/>';
  s+='<path d="'+line(0)+'" fill="none" style="stroke:var(--c-h0)" stroke-width="2"/><line x1="20" y1="'+B+'" x2="360" y2="'+B+'" style="stroke:var(--c-h0)"/>';
  s+=txt(px(0),186,'0','middle','','ts');
  s+=txt(360,22,'H0: no effect','end','600','tp')+txt(360,38,'centered at 0','end','','ts');
  if(step>=4)s+=txt(20,22,'H1: true effect','start','600','tp')+txt(20,38,'centered at '+m.toFixed(1).replace('-','−')+' SE','start','','ts');
  if(step==2||step==3)s+='<line x1="'+px(-1.2)+'" y1="58" x2="'+px(-1.2)+'" y2="'+B+'" style="stroke:var(--ink)" stroke-width="1.5"/>'+txt(px(-1.2)-4,70,'observed δ̂','end','','tp');
  if(step==2)s+=txt(300,150,'p = 23%','middle','600','tp');
  if(step>=3){
   [-c,c].forEach(function(v){s+='<line x1="'+px(v)+'" y1="52" x2="'+px(v)+'" y2="236" style="stroke:var(--ink-2)" stroke-dasharray="4 3"/>';});
   s+=txt(px(-c),186,'−1.96','middle','','ts')+txt(px(c),186,'+1.96','middle','','ts');
   s+=txt((px(-5)+px(-c))/2,214,'reject H0','middle','600','tp')+txt(px(0),214,'fail to reject','middle','600','tp')+txt((px(c)+px(5))/2,214,'reject H0','middle','600','tp');
  }
  s+=txt(190,248,'gap δ̂ = p̂_B − p̂_A, in standard errors','middle','','ts')+'</svg>';
  document.getElementById('stepChart').innerHTML=s;
  document.getElementById('stepCap').textContent=caps[step-1];
  var pw=Phi(-c-m)+(1-Phi(c-m)),r;
  if(step>=5)r='True effect '+m.toFixed(1).replace('-','−')+' SE · Power '+Math.round(pw*100)+'% · Miss (β) '+Math.round((1-pw)*100)+'% · False alarm (α) 5%';
  else if(step==4)r='Move the slider: the H1 curve slides. Power appears at step 5.';
  else r='Steps 1 to 3 use only H0. The slider starts to matter at step 4.';
  document.getElementById('stepRead').textContent=r;
  var bs=document.querySelectorAll('#stepBtns button');
  for(var i=0;i<bs.length;i++)bs[i].setAttribute('aria-pressed',(i+1==step)?'true':'false');
 }
 var names=['1 H0','2 Observed','3 Cutoff','4 H1','5 Power'],bw=document.getElementById('stepBtns');
 names.forEach(function(n,i){var b=document.createElement('button');b.type='button';b.textContent=n;b.onclick=function(){step=i+1;render();};bw.appendChild(b);});
 document.getElementById('stepM').addEventListener('input',render);
 render();
})();

/* calculator */
(function(){
 function Phi(z){var t=1/(1+0.2316419*Math.abs(z));var dd=0.3989423*Math.exp(-z*z/2);var p=dd*t*(0.3193815+t*(-0.3565638+t*(1.781478+t*(-1.821256+t*1.330274))));return z>0?1-p:p;}
 function qn(p){if(p<0.5)return -qn(1-p);var t=Math.sqrt(-2*Math.log(1-p));return t-(2.515517+0.802853*t+0.010328*t*t)/(1+1.432788*t+0.189269*t*t+0.001308*t*t*t);}
 function f(x){return Math.round(x).toLocaleString('en-US');}
 function calc(){
  var pa=parseFloat(document.getElementById('cA').value)/100,pb=parseFloat(document.getElementById('cB').value)/100;
  var al=parseFloat(document.getElementById('cAl').value),pw=parseFloat(document.getElementById('cPw').value),n=parseFloat(document.getElementById('cN').value);
  if(!(pa>0&&pb>0&&pa!==pb&&n>0)){document.getElementById('oN').textContent='–';document.getElementById('oMDE').textContent='–';document.getElementById('oPW').textContent='–';return;}
  var za=qn(1-al/2),zb=qn(pw),V=pa*(1-pa)+pb*(1-pb),dl=Math.abs(pa-pb);
  document.getElementById('oN').textContent=f(Math.ceil((za+zb)*(za+zb)*V/(dl*dl)));
  var se=Math.sqrt(V/n);
  document.getElementById('oMDE').textContent=((za+zb)*se*100).toFixed(3);
  var power=Phi(dl/se-za)+Phi(-dl/se-za);
  document.getElementById('oPW').textContent=Math.round(power*100)+'%';
 }
 ['cA','cB','cAl','cPw','cN'].forEach(function(id){document.getElementById(id).addEventListener('input',calc);document.getElementById(id).addEventListener('change',calc);});
 calc();
})();
})();

// Section 12 figure (precision test in z-units).
(function(){
if(!document.getElementById('figPrec'))return;
var TW=380;
function svgPlot(o){
  var L=20,R=360,B=o.B,x0=o.x0,x1=o.x1;
  function px(x){return L+(x-x0)/(x1-x0)*(R-L);}
  function g(z){return Math.exp(-z*z/2)/2.5066283;}
  function def(c){c.sd=c.sd||1;c.peak=c.peak||92;return c;}
  function yv(c,x){return B-g((x-c.m)/c.sd)*c.peak/0.3989423;}
  function area(c,a,b){c=def(c);var p='M'+px(a).toFixed(1)+' '+B,n=70,dx=(b-a)/n;for(var i=0;i<=n;i++){var x=a+i*dx;p+=' L'+px(x).toFixed(1)+' '+yv(c,x).toFixed(1);}return p+' L'+px(b).toFixed(1)+' '+B+' Z';}
  function ln(c){c=def(c);var p='',n=170,dx=(x1-x0)/n;for(var i=0;i<=n;i++){var x=x0+i*dx;p+=(i?' L':'M')+px(x).toFixed(1)+' '+yv(c,x).toFixed(1);}return p;}
  var s='<svg viewBox="0 0 '+TW+' '+o.H+'" role="img"><title>'+o.title+'</title><desc>'+o.desc+'</desc>';
  (o.areas||[]).forEach(function(a){s+='<path d="'+area(a.c,a.a,a.b)+'" style="fill:'+a.fill+';fill-opacity:'+a.op+'"/>';});
  (o.curves||[]).forEach(function(c){s+='<path d="'+ln(c)+'" fill="none" style="stroke:'+c.color+'" stroke-width="2"'+(c.dash?' stroke-dasharray="'+c.dash+'"':'')+'/>';});
  s+='<line x1="'+L+'" y1="'+B+'" x2="'+R+'" y2="'+B+'" style="stroke:var(--c-h0)"/>';
  (o.vlines||[]).forEach(function(v){s+='<line x1="'+px(v.x).toFixed(1)+'" y1="'+v.y1+'" x2="'+px(v.x).toFixed(1)+'" y2="'+v.y2+'" style="stroke:'+(v.color||'var(--ink-2)')+'" stroke-width="'+(v.w||1)+'"'+(v.dash?' stroke-dasharray="'+v.dash+'"':'')+'/>';});
  (o.markers||[]).forEach(function(m){var x=px(m.x).toFixed(1);s+='<line x1="'+x+'" y1="'+B+'" x2="'+x+'" y2="'+(m.y+10)+'" style="stroke:var(--ink)" stroke-width="1.5"/><circle cx="'+x+'" cy="'+m.y+'" r="10" style="fill:var(--card);stroke:var(--ink)" stroke-width="1.5"/><text x="'+x+'" y="'+m.y+'" text-anchor="middle" dominant-baseline="central" font-size="13" font-weight="600" class="tp">'+m.t+'</text>';});
  (o.brackets||[]).forEach(function(b){var xa=px(b.a),xb=px(b.b);s+='<path d="M'+xa+' '+(b.y-6)+' V'+b.y+' H'+xb+' V'+(b.y-6)+'" fill="none" style="stroke:var(--ink-2)"/><text x="'+((xa+xb)/2)+'" y="'+(b.y+16)+'" text-anchor="middle" font-size="12" class="tp">'+b.t+'</text>';});
  (o.texts||[]).forEach(function(t){var x=t.raw?t.x:px(t.x);s+='<text x="'+x+'" y="'+t.y+'" text-anchor="'+(t.a||'middle')+'" font-size="12"'+(t.w?' font-weight="'+t.w+'"':'')+' class="'+(t.c==='s'?'ts':'tp')+'">'+t.t+'</text>';});
  return s+'</svg>';
}
function put(id,o){document.getElementById(id).innerHTML=svgPlot(o);}
var H0={m:0,color:'var(--c-h0)'},AL='var(--c-alpha)',HELP='var(--c-help)',MISS='var(--c-h0)';
function mk(m,color,dash){return {m:m,color:color,dash:dash};}
var c=1.96;
put('figPrec',{x0:-4,x1:6.5,B:150,H:222,title:'Precision test in z-units',desc:'H0 centered at 0, H1 centered at 2.80, cutoffs at plus and minus 1.96, and an observed z of 3.32.',
 areas:[{c:mk(2.8),a:c,b:6.5,fill:HELP,op:.5},{c:mk(2.8),a:-4,b:c,fill:MISS,op:.3},{c:H0,a:-4,b:-c,fill:AL,op:.75},{c:H0,a:c,b:6.5,fill:AL,op:.75}],
 curves:[H0,mk(2.8,HELP,'6 3')],
 vlines:[{x:-c,y1:40,y2:156,dash:'4 3'},{x:c,y1:40,y2:156,dash:'4 3'}],
 markers:[{x:3.32,y:84,t:'z'}],
 texts:[{x:0,y:24,t:'H0: no difference',w:500},{x:2.8,y:24,t:'H1: θ = 2.80',w:500},
  {x:-c,y:168,t:'−1.96',c:'s'},{x:0,y:168,t:'0',c:'s'},{x:c,y:168,t:'+1.96',c:'s'},{x:2.8,y:184,t:'θ = 2.80',c:'s'},{x:4.6,y:134,t:'80%',w:600},
  {x:1.25,y:208,t:'z = δ̂ / SE (standard errors)',c:'s'}]});
})();
