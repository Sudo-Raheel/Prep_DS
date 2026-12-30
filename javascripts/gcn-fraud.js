// Interactive tables and charts for Graph neural networks > GCN for fraud (no-op unless the page has them).
(function(){
if(!document.getElementById('m0')||!document.getElementById('renorm'))return;
const N=['A','B','C'],C=['f1','f2'],F=['f1','f2','f1+f2','f1−f2'];
const $=id=>document.getElementById(id);
const mul=(P,Q)=>P.map(r=>Q[0].map((_,j)=>r.reduce((s,v,k)=>s+v*Q[k][j],0)));
const T=M=>M[0].map((_,j)=>M.map(r=>r[j]));
const mix=(P,Q,a,b)=>P.map((r,i)=>r.map((v,j)=>a*v+b*Q[i][j]));
const sig=z=>1/(1+Math.exp(-z));
const I=[[1,0,0],[0,1,0],[0,0,1]];
const A=[[0,1,0],[1,0,1],[0,1,0]];
const At=mix(A,I,1,1);
const d=At.map(r=>r.reduce((a,b)=>a+b,0));
const Dt=I.map((r,i)=>r.map(v=>v*d[i]));
const Ah=At.map((r,i)=>r.map((v,j)=>v/Math.sqrt(d[i]*d[j])));
const Mean=At.map((r,i)=>r.map(v=>v/d[i]));
const X=[[1,0],[0,1],[1,1]],y=[1,null,0];

function mat(title,M,rows,cols){
  const max=Math.max(...M.flat().map(Math.abs))||1;
  let o='<table><caption>'+title+'</caption><tr><th></th>'+cols.map(c=>'<th>'+c+'</th>').join('')+'</tr>';
  M.forEach((r,i)=>{o+='<tr><th>'+rows[i]+'</th>'+r.map(v=>'<td style="background:rgba('+(v<0?'239,68,68':'59,130,246')+','+(Math.abs(v)/max*0.45)+')">'+(+v.toFixed(3))+'</td>').join('')+'</tr>';});
  return o+'</table>';
}
$('m0').innerHTML=mat('X',X,N,C)+mat('A',A,N,N);
$('m1').innerHTML=mat('A',A,N,N)+mat('X',X,N,C)+mat('AX',mul(A,X),N,C);
$('m2').innerHTML=mat('Ã = A + I',At,N,N)+mat('ÃX (sum)',mul(At,X),N,C);
$('m3').innerHTML=mat('D̃',Dt,N,N)+mat('D̃⁻¹Ã (rows add to 1)',Mean,N,N)+mat('Mean: D̃⁻¹ÃX',mul(Mean,X),N,C);
$('m4').innerHTML=mat('Â',Ah,N,N);
$('m5').innerHTML=mat('Sum ÃX',mul(At,X),N,C)+mat('Mean D̃⁻¹ÃX',mul(Mean,X),N,C)+mat('Symmetric ÂX',mul(Ah,X),N,C);
$('m6').innerHTML=mat('Â (one layer: A–C is 0)',Ah,N,N)+mat('Â² (two layers: A–C is not 0)',mul(Ah,Ah),N,N);

function chart(series,xlabel,ylabel){
  const max=Math.max(...series.flatMap(s=>s[2]))*1.05,n=series[0][2].length-1;
  const px=i=>60+i*520/n,py=v=>220-v/max*190;
  let o='<svg width="620" height="290" viewBox="0 0 620 290" font-size="12"><path d="M60 20V220H590" stroke="#475569" fill="none"/>';
  for(let t=0;t<=4;t++){const v=max*t/4;o+='<text x="52" y="'+(py(v)+4)+'" text-anchor="end">'+v.toFixed(1)+'</text>';}
  for(let t=0;t<=4;t++){const i=Math.round(n*t/4);o+='<text x="'+px(i)+'" y="237" text-anchor="middle">'+i+'</text>';}
  series.forEach((s,k)=>{o+='<polyline fill="none" stroke="'+s[1]+'" stroke-width="2.5" points="'+s[2].map((v,i)=>px(i)+','+py(v)).join(' ')+'"/><text x="'+(70+k*185)+'" y="280" fill="'+s[1]+'" font-weight="bold">— '+s[0]+'</text>';});
  return o+'<text x="325" y="256" text-anchor="middle">'+xlabel+'</text><text x="60" y="12">'+ylabel+'</text></svg>';
}
function run(step,start,n){const out=[start];for(let k=0;k<n;k++)out.push(step(out[k]));return out;}

// renormalization: size of the signal under repeated propagation
const dg=A.map(r=>r.reduce((a,b)=>a+b,0));
const First=mix(I,A.map((r,i)=>r.map((v,j)=>v/Math.sqrt(dg[i]*dg[j]))),1,1);
const size=M=>Math.hypot(...M.flat());
$('renorm').innerHTML=chart([['first version','#dc2626',run(H=>mul(First,H),X,6).map(size)],['renormalised','#16a34a',run(H=>mul(Ah,H),X,6).map(size)]],'times applied','size of the feature matrix');

function forward(W1,W2){
  const AX=mul(Ah,X),Z1=mul(AX,W1),H=Z1.map(r=>r.map(v=>Math.max(0,v))),AH=mul(Ah,H);
  const p=mul(AH,W2).map(r=>sig(r[0]));
  return {AX,Z1,H,AH,p,L:-(Math.log(p[0])+Math.log(1-p[2]))/2};
}
function backward(f,W2){
  const delta=f.p.map((p,i)=>[y[i]===null?0:(p-y[i])/2]);
  const back=mul(T(Ah),delta);
  const gH=mul(back,T(W2));
  const gZ=gH.map((r,i)=>r.map((v,j)=>f.Z1[i][j]>0?v:0));
  return {delta,back,gH,g2:mul(T(f.AH),delta),g1:mul(T(f.AX),gZ)};
}
const W1=[[1,0,1,1],[0,1,1,-1]],W2=[[1],[-1],[0],[1]];
const f=forward(W1,W2),g=backward(f,W2);
$('fw1').innerHTML=mat('ÂX',f.AX,N,C)+mat('W₁',W1,C,F)+mat('Z₁ = ÂXW₁',f.Z1,N,F);
$('fw2').innerHTML=mat('H = ReLU(Z₁)',f.H,N,F)+mat('W₂',W2,F,['score'])+mat('p = sigmoid(ÂHW₂)',f.p.map(v=>[v]),N,['P(fraud)']);
$('lossText').innerHTML='With the starting weights, L = −[log '+f.p[0].toFixed(3)+' + log(1 − '+f.p[2].toFixed(3)+')] / 2 = <b>'+f.L.toFixed(3)+'</b>.';
$('bp').innerHTML=mat('δ',g.delta,N,['error'])+mat('∂L/∂W₂',g.g2,F,['grad'])+mat('Âᵀδ',g.back,N,['blame'])+mat('∂L/∂H',g.gH,N,F)+mat('∂L/∂W₁',g.g1,C,F);
const nudge=e=>{const W=W1.map(r=>r.slice());W[0][0]+=e;return forward(W,W2).L;};
$('check').innerHTML='<b>Check:</b> nudging the top-left weight of W₁ and measuring the loss gives a slope of '+((nudge(1e-5)-nudge(-1e-5))/2e-5).toFixed(5)+'. Backpropagation gives '+g.g1[0][0].toFixed(5)+'.';

let a=W1,b=W2;const losses=[f.L];
for(let s=0;s<100;s++){
  const q=backward(forward(a,b),b);
  a=mix(a,q.g1,1,-0.5);b=mix(b,q.g2,1,-0.5);
  losses.push(forward(a,b).L);
}
const end=forward(a,b);
$('curve').innerHTML=chart([['training loss','#1d4ed8',losses]],'training step','loss');
$('after').innerHTML=mat('W₁ after 100 steps',a,C,F)+mat('W₂ after 100 steps',b,F,['score'])+mat('p before and after',f.p.map((v,i)=>[v,end.p[i]]),N,['before','after']);

const plain=run(H=>mul(Ah,H),X,12);
const resid=run(H=>mix(mul(Ah,H),H,0.5,0.5),X,12);
const init=run(H=>mix(mul(Ah,H),X,0.8,0.2),X,12);
$('smooth').innerHTML=[0,1,2,4,8].map(k=>mat('K = '+k,plain[k],N,C)).join('');
const gap=s=>s.map(M=>Math.hypot(M[0][0]-M[2][0],M[0][1]-M[2][1]));
$('smoothBars').innerHTML=chart([['gap between A and C','#dc2626',gap(plain)]],'number of layers K','distance');
$('res').innerHTML=chart([['plain','#dc2626',gap(plain)],['residual','#d97706',gap(resid)],['initial residual','#16a34a',gap(init)]],'number of layers K','distance between A and C');

const e2=Math.exp(2),fr=e2/(e2+9),or=1/(e2+9);
const bar=v=>'<div style="display:inline-block;width:'+(v*220)+'px;height:12px;background:#1d4ed8"></div> '+v.toFixed(2);
$('att').innerHTML='<table><tr><th>Neighbour</th><th>GCN share</th><th>GAT share</th></tr><tr><td>Fraudster</td><td>'+bar(0.1)+'</td><td>'+bar(fr)+'</td></tr><tr><td>Each ordinary account</td><td>'+bar(0.1)+'</td><td>'+bar(or)+'</td></tr></table>';
})();
