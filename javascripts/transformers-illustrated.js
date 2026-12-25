// Interactive figures for Transformers > Illustrated (no-op unless the figures are on the page).
(function(){
var ROOT=document.querySelector('.tfi');if(!ROOT||!document.getElementById('g1'))return;
var NS='http://www.w3.org/2000/svg';
function S(tag,attrs,parent,text){var e=document.createElementNS(NS,tag);for(var k in attrs)e.setAttribute(k,attrs[k]);if(text!=null)e.textContent=text;if(parent)parent.appendChild(e);return e;}
function cssv(n){return getComputedStyle(ROOT).getPropertyValue(n).trim();}
function hex(c){c=c.replace('#','');if(c.length===3)c=c.split('').map(function(x){return x+x}).join('');return [parseInt(c.slice(0,2),16),parseInt(c.slice(2,4),16),parseInt(c.slice(4,6),16)];}
function mix(a,b,t){return 'rgb('+[0,1,2].map(function(i){return Math.round(a[i]+(b[i]-a[i])*t)}).join(',')+')';}
var redraw=[];
function onTheme(f){redraw.push(f);f();}
function fireTheme(){redraw.forEach(function(f){f();});}

new MutationObserver(fireTheme).observe(document.body,{attributes:true,attributeFilter:['data-md-color-scheme']});

/* ---------- toy attention ---------- */
var toks=['the','cat','sat','on','the','mat'],n=toks.length;
var Q=[[1.5,.5,0],[1.5,0,.5],[0,2,0],[0,.5,1.5],[.5,0,1.5],[1.5,0,1]];
var K=[[2,0,0],[0,2,0],[0,0,2],[0,.5,1.5],[2,0,0],[0,2,0]];
var V=[[.9,.1,0],[.1,.9,.2],[0,.2,.9],[.1,.1,.6],[.8,.2,.1],[.2,.8,.3]];
function dot(a,b){var s=0;for(var i=0;i<a.length;i++)s+=a[i]*b[i];return s;}
function attn(causal){
  var A=[];
  for(var i=0;i<n;i++){
    var s=[];
    for(var j=0;j<n;j++)s.push(causal&&j>i?-Infinity:dot(Q[i],K[j])/Math.sqrt(3));
    var m=Math.max.apply(null,s),e=s.map(function(x){return Math.exp(x-m)}),z=e.reduce(function(a,b){return a+b},0);
    A.push(e.map(function(x){return x/z}));
  }
  return A;
}
function drawGraph(svg,sel,w,o){
  o=o||{};svg.textContent='';
  var cx=180,cy=155,R=100,r=21,i,j;
  var pos=toks.map(function(_,j){var a=-Math.PI/2+j*2*Math.PI/n;return {x:cx+R*Math.cos(a),y:cy+R*Math.sin(a),a:a};});
  for(j=0;j<n;j++){
    if(j===sel)continue;
    var masked=o.causal&&j>sel;
    if(masked)S('line',{x1:pos[j].x,y1:pos[j].y,x2:pos[sel].x,y2:pos[sel].y,'stroke-dasharray':'3 5','stroke-width':1,style:'stroke:var(--axis)',opacity:.7},svg);
    else S('line',{x1:pos[j].x,y1:pos[j].y,x2:pos[sel].x,y2:pos[sel].y,'stroke-width':(1+10*w[j]).toFixed(2),'stroke-linecap':'round',style:'stroke:var(--s1)',opacity:(.22+.78*w[j]).toFixed(2)},svg);
  }
  if(w[sel]>0)S('circle',{cx:pos[sel].x,cy:pos[sel].y,r:r+6,fill:'none','stroke-width':(1+8*w[sel]).toFixed(2),style:'stroke:var(--s1)',opacity:(.22+.78*w[sel]).toFixed(2)},svg);
  for(j=0;j<n;j++){
    var g=S('g',{},svg),isSel=j===sel;
    if(o.onpick){g.setAttribute('tabindex','0');g.setAttribute('role','button');g.setAttribute('aria-label','Select token '+toks[j]+' number '+(j+1));g.style.cursor='pointer';
      (function(jj){g.addEventListener('click',function(){o.onpick(jj)});g.addEventListener('keydown',function(ev){if(ev.key==='Enter'||ev.key===' '){ev.preventDefault();o.onpick(jj)}});})(j);}
    S('circle',{cx:pos[j].x,cy:pos[j].y,r:r,'stroke-width':1.5,style:'stroke:'+(isSel?'var(--s1)':'var(--axis)')+';fill:'+(isSel?'var(--s1)':'var(--surface)')},g);
    S('text',{x:pos[j].x,y:pos[j].y+4,'text-anchor':'middle','font-size':13,style:'fill:'+(isSel?'#fff':'var(--ink)')},g,toks[j]);
    var lx=cx+(R+37)*Math.cos(pos[j].a),ly=cy+(R+37)*Math.sin(pos[j].a);
    var mk=o.causal&&j>sel;
    S('text',{x:lx,y:ly+4,'text-anchor':'middle','font-size':12,style:'fill:var(--ink2)'},svg,mk?'masked':w[j].toFixed(2));
  }
}
function drawHeat(svg,A,sel,causal,onpick){
  svg.textContent='';
  var ox=52,oy=44,c=40,i,j;
  S('text',{x:ox+n*c/2,y:14,'text-anchor':'middle','font-size':12,style:'fill:var(--ink2)'},svg,'listens to (j)');
  S('text',{x:4,y:oy-8,'font-size':12,style:'fill:var(--ink2)'},svg,'node i');
  for(j=0;j<n;j++)S('text',{x:ox+j*c+c/2,y:oy-8,'text-anchor':'middle','font-size':12,style:'fill:var(--ink)'},svg,toks[j]);
  for(i=0;i<n;i++){
    var t=S('text',{x:ox-8,y:oy+i*c+c/2+4,'text-anchor':'end','font-size':12,style:'fill:var(--ink);cursor:pointer'},svg,toks[i]);
    for(j=0;j<n;j++){
      var a=A[i][j],mk=causal&&j>i;
      var r=S('rect',{x:ox+j*c+1,y:oy+i*c+1,width:c-2,height:c-2,rx:4,style:mk?'fill:var(--mid)':'fill:var(--s1)',opacity:mk?1:(.08+.92*a).toFixed(2)},svg);
      S('text',{x:ox+j*c+c/2,y:oy+i*c+c/2+4,'text-anchor':'middle','font-size':11,style:'fill:'+(mk?'var(--ink2)':(a>.5?'#fff':'var(--ink)'))+';pointer-events:none'},svg,mk?'·':a.toFixed(2));
    }
    var hit=S('rect',{x:ox,y:oy+i*c,width:n*c,height:c,fill:'transparent',style:'cursor:pointer'},svg);
    (function(ii){hit.addEventListener('click',function(){onpick(ii)});t.addEventListener('click',function(){onpick(ii)});})(i);
  }
  S('rect',{x:ox-1,y:oy+sel*c-1,width:n*c+2,height:c+2,rx:5,fill:'none','stroke-width':2,style:'stroke:var(--s2)'},svg);
}
var sel=2,causal=false;
var g1=document.getElementById('g1'),h1=document.getElementById('h1'),eq1=document.getElementById('eq1');
var bEnc=document.getElementById('m-enc'),bDec=document.getElementById('m-dec');
function render1(){
  var A=attn(causal),w=A[sel];
  drawGraph(g1,sel,w,{causal:causal,onpick:function(j){sel=j;render1();}});
  drawHeat(h1,A,sel,causal,function(i){sel=i;render1();});
  var parts=[],out=[0,0,0],j,k;
  var order=w.map(function(x,j){return j}).sort(function(a,b){return w[b]-w[a]});
  order.forEach(function(j){if(w[j]>=0.005){parts.push(w[j].toFixed(2)+'·v('+toks[j]+(j===sel?'':'')+')');}});
  for(j=0;j<n;j++)for(k=0;k<3;k++)out[k]+=w[j]*V[j][k];
  eq1.textContent="h′("+toks[sel]+") = "+parts.join(' + ')+"  =  ["+out.map(function(x){return x.toFixed(2)}).join(', ')+"]  (then + h("+toks[sel]+") residual)";
  bEnc.setAttribute('aria-pressed',String(!causal));bDec.setAttribute('aria-pressed',String(causal));
}
bEnc.addEventListener('click',function(){causal=false;render1();});
bDec.addEventListener('click',function(){causal=true;render1();});
render1();

/* ---------- fig 5 ---------- */
drawGraph(document.getElementById('g5a'),2,[1/6,1/6,1/6,1/6,1/6,1/6],{});
drawGraph(document.getElementById('g5b'),2,attn(false)[2],{});

/* ---------- fig 4 positional encoding ---------- */
var PD=64,PP=64;
function pe(pos,k){var i=Math.floor(k/2),w=Math.pow(10000,-2*i/PD);return k%2===0?Math.sin(pos*w):Math.cos(pos*w);}
var cv=document.getElementById('pe');
onTheme(function(){
  var ctx=cv.getContext('2d'),W=cv.width,H=cv.height,cw=W/PP,ch=H/PD;
  var blue=hex(cssv('--s1')),red=hex(cssv('--neg')),mid=hex(cssv('--mid'));
  for(var p=0;p<PP;p++)for(var k=0;k<PD;k++){
    var v=pe(p,k);ctx.fillStyle=v>=0?mix(mid,blue,v):mix(mid,red,-v);
    ctx.fillRect(Math.floor(p*cw),Math.floor(k*ch),Math.ceil(cw),Math.ceil(ch));
  }
});
(function(){
  var svg=document.getElementById('pl'),W=720,H=230,ml=40,mr=120,mt=14,mb=30;
  var is=[0,4,8,16],cols=['--s1','--s2','--s3','--s4'],names=['i = 0 (fastest)','i = 4','i = 8','i = 16 (slowest)'];
  function X(p){return ml+p/63*(W-ml-mr);}function Y(v){return mt+(1-v)/2*(H-mt-mb);}
  [1,0,-1].forEach(function(v){S('line',{x1:ml,x2:W-mr,y1:Y(v),y2:Y(v),'stroke-width':1,style:'stroke:'+(v===0?'var(--axis)':'var(--grid)')},svg);S('text',{x:ml-6,y:Y(v)+4,'text-anchor':'end','font-size':11,style:'fill:var(--ink2)'},svg,String(v));});
  [0,16,32,48,63].forEach(function(p){S('text',{x:X(p),y:H-mb+16,'text-anchor':'middle','font-size':11,style:'fill:var(--ink2)'},svg,String(p));});
  S('text',{x:W-mr+8,y:H-mb+16,'font-size':11,style:'fill:var(--ink2)'},svg,'position');
  var ly=is.map(function(ii){return Y(Math.sin(63*Math.pow(10000,-2*ii/PD)))+4;});
  var idx=ly.map(function(_,k){return k}).sort(function(a,b){return ly[a]-ly[b]});
  for(var q=1;q<idx.length;q++){if(ly[idx[q]]-ly[idx[q-1]]<15)ly[idx[q]]=ly[idx[q-1]]+15;}
  is.forEach(function(ii,c){
    var d='';for(var p=0;p<=63;p+=.5){var v=Math.sin(p*Math.pow(10000,-2*ii/PD));d+=(p===0?'M':'L')+X(p).toFixed(1)+' '+Y(v).toFixed(1);}
    S('path',{d:d,fill:'none','stroke-width':2,'stroke-linejoin':'round',style:'stroke:var('+cols[c]+')'},svg);
    S('text',{x:W-mr+8,y:ly[c],'font-size':11,style:'fill:var(--ink)'},svg,names[c]);
  });
  var leg=document.createElement('div');
})();

/* ---------- fig 6 click sequences ---------- */
var bins=['<0.5s','0.5–1s','1–2s','2–4s','4–8s','8–16s','>16s'];
var CL={
  bot:{seq:['[CLS]','1–2s','1–2s','1–2s','1–2s','[MASK]','1–2s','1–2s'],tru:2,p:[.02,.03,.88,.04,.01,.01,.01]},
  hum:{seq:['[CLS]','2–4s','0.5–1s','8–16s','1–2s','[MASK]','>16s','0.5–1s'],tru:4,p:[.13,.15,.17,.19,.14,.12,.10]}
};
var cur='bot';
function renderC(){
  var d=CL[cur],chips=document.getElementById('chips');chips.textContent='';
  d.seq.forEach(function(t){var s=document.createElement('span');s.className='chip'+(t==='[MASK]'?' mask':t==='[CLS]'?' cls':'');s.textContent=t;chips.appendChild(s);});
  var svg=document.getElementById('cb');svg.textContent='';
  var W=720,H=230,ml=44,mr=12,mt=16,mb=34,bw=(W-ml-mr)/bins.length;
  function Y(v){return mt+(1-v)*(H-mt-mb);}
  [0,.25,.5,.75,1].forEach(function(v){S('line',{x1:ml,x2:W-mr,y1:Y(v),y2:Y(v),'stroke-width':1,style:'stroke:'+(v===0?'var(--axis)':'var(--grid)')},svg);S('text',{x:ml-6,y:Y(v)+4,'text-anchor':'end','font-size':11,style:'fill:var(--ink2)'},svg,v.toFixed(2));});
  bins.forEach(function(b,i){
    var x=ml+i*bw+bw*.2,w=bw*.6,y=Y(d.p[i]);
    S('rect',{x:x,y:y,width:w,height:Y(0)-y,rx:3,style:'fill:'+(i===d.tru?'var(--s2)':'var(--s1)')},svg);
    S('text',{x:x+w/2,y:y-5,'text-anchor':'middle','font-size':11,style:'fill:var(--ink)'},svg,d.p[i].toFixed(2));
    S('text',{x:ml+i*bw+bw/2,y:H-14,'text-anchor':'middle','font-size':11,style:'fill:var(--ink2)'},svg,b);
  });
  var loss=-Math.log(d.p[d.tru]),ent=-d.p.reduce(function(s,p){return s+p*Math.log(p)},0);
  document.getElementById('ckv').innerHTML='<div>Loss at the masked position<b>'+loss.toFixed(2)+'</b></div><div>Entropy of the prediction<b>'+ent.toFixed(2)+'</b></div><div>Reading<b style="font-size:16px">'+(cur==='bot'?'easy to predict: machine-like':'hard to predict: surprising')+'</b></div>';
  document.getElementById('c-bot').setAttribute('aria-pressed',String(cur==='bot'));
  document.getElementById('c-hum').setAttribute('aria-pressed',String(cur==='hum'));
}
document.getElementById('c-bot').addEventListener('click',function(){cur='bot';renderC();});
document.getElementById('c-hum').addEventListener('click',function(){cur='hum';renderC();});
renderC();

/* ---------- fig 7 parameter counter ---------- */
var pin={d:document.getElementById('p-d'),L:document.getElementById('p-L'),V:document.getElementById('p-V'),n:document.getElementById('p-n')};
function fmt(x){if(x>=1e12)return (x/1e12).toFixed(2)+' T';if(x>=1e9)return (x/1e9).toFixed(1)+' B';if(x>=1e6)return (x/1e6).toFixed(1)+' M';if(x>=1e3)return (x/1e3).toFixed(1)+' K';return String(Math.round(x));}
function renderP(){
  var d=+pin.d.value||0,L=+pin.L.value||0,Vv=+pin.V.value||0,nm=+pin.n.value||0;
  var parts=[{n:'Attention (4d² per layer)',v:L*4*d*d,c:'--s1'},{n:'MLP (8d² per layer)',v:L*8*d*d,c:'--s2'},{n:'Token embedding table (V·d)',v:Vv*d,c:'--s3'},{n:'Positions (n_max·d)',v:nm*d,c:'--s4'}];
  var tot=parts.reduce(function(s,p){return s+p.v},0)||1;
  var leg=document.getElementById('pleg');leg.textContent='';
  parts.forEach(function(p){var s=document.createElement('span');s.innerHTML='<i style="background:var('+p.c+')"></i>'+p.n+': <b style="color:var(--ink)">'+fmt(p.v)+'</b> ('+(100*p.v/tot).toFixed(1)+'%)';leg.appendChild(s);});
  var svg=document.getElementById('pb');svg.textContent='';var x=0,W=720;
  parts.forEach(function(p){var w=W*p.v/tot;if(w>0){S('rect',{x:x,y:4,width:Math.max(w-2,1),height:36,rx:4,style:'fill:var('+p.c+')'},svg);}x+=w;});
  document.getElementById('p-tot').textContent=fmt(tot);document.getElementById('p-layer').textContent=fmt(12*d*d);
}
Object.keys(pin).forEach(function(k){pin[k].addEventListener('input',renderP);});
Array.prototype.forEach.call(document.querySelectorAll('[data-p]'),function(b){b.addEventListener('click',function(){var a=b.getAttribute('data-p').split(',');pin.d.value=a[0];pin.L.value=a[1];pin.V.value=a[2];pin.n.value=a[3];renderP();});});
renderP();

/* ---------- fig 8 scaling ---------- */
(function(){
  var E=1.69,A=406.4,B=410.7,al=.34,be=.28;
  function loss(N,D){return E+A/Math.pow(N,al)+B/Math.pow(D,be);}
  var svg=document.getElementById('sc'),fig=document.getElementById('sfig'),tip=document.getElementById('stip');
  var W=720,H=360,ml=52,mr=112,mt=16,mb=44,y0=1.6,y1=4.8;
  function X(lg){return ml+(lg-7)/5*(W-ml-mr);}function Y(l){return mt+(y1-l)/(y1-y0)*(H-mt-mb);}
  var series=[{D:1e9,n:'1B tokens',c:'--s1'},{D:1e10,n:'10B tokens',c:'--s2'},{D:1e11,n:'100B tokens',c:'--s3'},{D:1e12,n:'1T tokens',c:'--s4'}];
  var leg=document.getElementById('sleg');
  series.forEach(function(s){var e=document.createElement('span');e.innerHTML='<i style="background:var('+s.c+')"></i>D = '+s.n;leg.appendChild(e);});
  [2,3,4].forEach(function(v){S('line',{x1:ml,x2:W-mr,y1:Y(v),y2:Y(v),'stroke-width':1,style:'stroke:var(--grid)'},svg);S('text',{x:ml-8,y:Y(v)+4,'text-anchor':'end','font-size':11,style:'fill:var(--ink2)'},svg,v.toFixed(1));});
  var xl=['10M','100M','1B','10B','100B','1T'];
  xl.forEach(function(t,i){S('line',{x1:X(7+i),x2:X(7+i),y1:H-mb,y2:H-mb+4,style:'stroke:var(--axis)'},svg);S('text',{x:X(7+i),y:H-mb+18,'text-anchor':'middle','font-size':11,style:'fill:var(--ink2)'},svg,t);});
  S('line',{x1:ml,x2:W-mr,y1:H-mb,y2:H-mb,style:'stroke:var(--axis)'},svg);
  S('text',{x:(ml+W-mr)/2,y:H-4,'text-anchor':'middle','font-size':12,style:'fill:var(--ink2)'},svg,'model parameters N (log scale)');
  S('text',{x:14,y:(mt+H-mb)/2,'text-anchor':'middle','font-size':12,transform:'rotate(-90 14 '+((mt+H-mb)/2)+')',style:'fill:var(--ink2)'},svg,'test loss L');
  S('line',{x1:ml,x2:W-mr,y1:Y(E),y2:Y(E),'stroke-dasharray':'5 4','stroke-width':1.2,style:'stroke:var(--ink2)'},svg);
  S('text',{x:ml+8,y:Y(E)-6,'font-size':11,style:'fill:var(--ink2)'},svg,'irreducible floor E = 1.69');
  series.forEach(function(s){
    var d='';for(var lg=7;lg<=12.001;lg+=.05){d+=(lg===7?'M':'L')+X(lg).toFixed(1)+' '+Y(loss(Math.pow(10,lg),s.D)).toFixed(1);}
    S('path',{d:d,fill:'none','stroke-width':2.2,'stroke-linejoin':'round','stroke-linecap':'round',style:'stroke:var('+s.c+')'},svg);
    S('text',{x:W-mr+8,y:Y(loss(1e12,s.D))+(s.D===1e12?6:s.D===1e11?-3:4),'font-size':11,style:'fill:var(--ink)'},svg,'D = '+s.n.replace(' tokens',''));
  });
  var cross=S('line',{y1:mt,y2:H-mb,'stroke-width':1,style:'stroke:var(--ink2)',visibility:'hidden'},svg);
  var dots=series.map(function(s){return S('circle',{r:4,'stroke-width':2,style:'fill:var(--surface);stroke:var('+s.c+')',visibility:'hidden'},svg);});
  var ov=S('rect',{x:ml,y:mt,width:W-ml-mr,height:H-mt-mb,fill:'transparent'},svg);
  function move(ev){
    var r=svg.getBoundingClientRect(),xv=(ev.clientX-r.left)/r.width*W,lg=7+(xv-ml)/(W-ml-mr)*5;
    if(lg<7||lg>12)return;
    var N=Math.pow(10,lg);cross.setAttribute('x1',X(lg));cross.setAttribute('x2',X(lg));cross.setAttribute('visibility','visible');
    var html='<b>N = '+fmt(N).replace(' ','')+'</b><br>';
    series.forEach(function(s,i){var l=loss(N,s.D);dots[i].setAttribute('cx',X(lg));dots[i].setAttribute('cy',Y(l));dots[i].setAttribute('visibility','visible');html+='<span style="color:var('+s.c+')">■</span> D '+s.n.replace(' tokens','')+': '+l.toFixed(2)+'<br>';});
    tip.innerHTML=html;tip.style.display='block';
    var fr=fig.getBoundingClientRect(),lx=ev.clientX-fr.left+14;
    if(lx>fr.width-170)lx=ev.clientX-fr.left-170;
    tip.style.left=lx+'px';tip.style.top=(ev.clientY-fr.top-20)+'px';
  }
  function leave(){cross.setAttribute('visibility','hidden');dots.forEach(function(d){d.setAttribute('visibility','hidden')});tip.style.display='none';}
  ov.addEventListener('mousemove',move);ov.addEventListener('mouseleave',leave);
})();
})();
