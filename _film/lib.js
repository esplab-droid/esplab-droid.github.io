// Shared helpers for the paper films (canvas, deterministic render(t)).
const W=1920,H=1080,cv=document.getElementById('c'),x=cv.getContext('2d');
const C={bg:'#0a1120',ink:'#e6e9ef',muted:'#8c96a8',dim:'#4a5468',gold:'#d8b25c',blue:'#86aee6',teal:'#5fc9c0',red:'#e46a5b',orange:'#e8964f',green:'#46e38a',line:'#2a3446'};
const SANS='PSans, sans-serif',SERIF='Corm, serif',MONO='PMono, monospace';
const cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const ease=t=>{t=cl(t);return t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2};
const ramp=(t,a,b)=>ease((t-a)/(b-a));
const lerp=(a,b,k)=>a+(b-a)*k;
function rng(s){return function(){s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function rgba(hex,a){const n=parseInt(hex.slice(1),16);return `rgba(${n>>16},${n>>8&255},${n&255},${a})`}

const dust=(()=>{const r=rng(7);return Array.from({length:70},()=>({x:r()*W,y:r()*H,s:r()*1.6+.4,v:r()*6+2,a:r()*.25+.05}))})();
function bg(t){
  x.fillStyle=C.bg;x.fillRect(0,0,W,H);
  const g=x.createRadialGradient(W*.62,H*.45,50,W*.62,H*.45,W*.75);
  g.addColorStop(0,'rgba(30,48,82,0.55)');g.addColorStop(1,'rgba(10,17,32,0)');
  x.fillStyle=g;x.fillRect(0,0,W,H);
  for(const d of dust){const y=(d.y-d.v*t+H*10)%H;x.fillStyle=`rgba(200,215,240,${d.a})`;x.beginPath();x.arc(d.x,y,d.s,0,7);x.fill()}
}
// rich text: "SrTiO_3", "cm^-1", "O^2-" ; _ and ^ apply to the following run of [0-9+-−δ]
function rich(s,X,Y,size,fam,col,al='left',weight='400',style=''){
  const segs=[];let i=0;
  while(i<s.length){const c=s[i];
    if((c==='_'||c==='^')&&i+1<s.length){let j=i+1;while(j<s.length&&/[0-9+\-−δ]/.test(s[j]))j++;segs.push({t:s.slice(i+1,j).replace(/-/g,'−'),k:c});i=j}
    else{let j=i;while(j<s.length&&!((s[j]==='_'||s[j]==='^')&&j+1<s.length&&/[0-9+\-−δ]/.test(s[j+1])))j++;segs.push({t:s.slice(i,j),k:''});i=j}}
  const f=k=>`${style} ${weight} ${k?Math.round(size*.62):size}px ${fam}`;
  let w=0;for(const g of segs){x.font=f(g.k);w+=x.measureText(g.t).width}
  let cx=al==='center'?X-w/2:al==='right'?X-w:X;x.fillStyle=col;x.textAlign='left';x.textBaseline='alphabetic';
  for(const g of segs){x.font=f(g.k);x.fillText(g.t,cx,Y+(g.k==='_'?size*.22:g.k==='^'?-size*.38:0));cx+=x.measureText(g.t).width}
  return w;
}
function txt(s,X,Y,font,col,al='left'){x.font=font;x.fillStyle=col;x.textAlign=al;x.textBaseline='alphabetic';x.fillText(s,X,Y)}
function spaced(s,X,Y,size,col,sp=3,al='left'){x.font=`400 ${size}px ${MONO}`;x.fillStyle=col;x.textBaseline='alphabetic';
  let w=0;for(const ch of s)w+=x.measureText(ch).width+sp;let cx=al==='center'?X-w/2:X;x.textAlign='left';for(const ch of s){x.fillText(ch,cx,Y);cx+=x.measureText(ch).width+sp}}
function para(s,X,Y,maxW,size,col,lh=1.5){x.font=`400 ${size}px ${SANS}`;x.fillStyle=col;x.textAlign='left';x.textBaseline='alphabetic';const ws=s.split(' ');let line='',y=Y;
  for(const w of ws){const tt=line?line+' '+w:w;if(x.measureText(tt).width>maxW){x.fillText(line,X,y);line=w;y+=size*lh}else line=tt}x.fillText(line,X,y);return y}
function serifLines(lines,X,Y,size,lh,a0,t,col1=C.ink,col2=C.gold){ // lines: [[text,italic?],...]
  lines.forEach((L,i)=>{x.globalAlpha=ramp(t,a0+i*.35,a0+.9+i*.35)*x._a;txt(L[0],X,Y+i*size*lh,`${L[1]?'italic ':''}400 ${size}px ${SERIF}`,L[1]?col2:col1)});x.globalAlpha=x._a}
function chrome(n,N,label,title,lt,a,foot){
  x.save();x.globalAlpha=a;
  const k=ramp(lt,0,.8);
  x.strokeStyle=C.gold;x.lineWidth=1.5;x.beginPath();x.moveTo(135,112);x.lineTo(135+44*k,112);x.stroke();
  spaced(label,195,118,17,C.gold,4);
  x.globalAlpha=a*ramp(lt,.1,.9);
  txt(title,133,205+12*(1-ramp(lt,.1,.9)),`400 66px ${SERIF}`,C.ink);
  x.globalAlpha=a*.9;
  txt(foot,135,1010,`400 17px ${SANS}`,C.dim);
  x.strokeStyle=rgba(C.gold,.35);x.lineWidth=1;x.beginPath();x.moveTo(135,1026);x.lineTo(560,1026);x.stroke();
  txt(`0${n}`,1742,1010,`italic 500 30px ${SERIF}`,C.gold,'right');
  txt(` / 0${N}`,1790,1010,`italic 400 26px ${SERIF}`,C.dim,'right');
  x.restore();
}
function sphere(X,Y,r,col,a=1){x.save();x.globalAlpha*=a;const g=x.createRadialGradient(X-r*.35,Y-r*.4,r*.1,X,Y,r);
  g.addColorStop(0,'rgba(255,255,255,.85)');g.addColorStop(.35,col);g.addColorStop(1,rgba(C.bg,.9));x.fillStyle=g;x.beginPath();x.arc(X,Y,r,0,7);x.fill();x.restore()}
function arrow(x0,y0,x1,y1,col,w=2,hs=10){x.strokeStyle=col;x.fillStyle=col;x.lineWidth=w;x.beginPath();x.moveTo(x0,y0);x.lineTo(x1,y1);x.stroke();
  const an=Math.atan2(y1-y0,x1-x0);x.beginPath();x.moveTo(x1,y1);x.lineTo(x1-hs*Math.cos(an-.45),y1-hs*Math.sin(an-.45));x.lineTo(x1-hs*Math.cos(an+.45),y1-hs*Math.sin(an+.45));x.fill()}
function progress(t,DUR){x.save();x.globalAlpha=.6;x.strokeStyle=rgba(C.gold,.5);x.lineWidth=2;x.beginPath();x.moveTo(0,H-2);x.lineTo(W*t/DUR,H-2);x.stroke();x.restore()}
function makeRender(S,SC,DUR){
  const sa=(t,i)=>{const [a,b]=S[i];const fin=i===S.length-1;return Math.min(i===0?1:ramp(t,a,a+.7),fin?1:1-ramp(t,b-.6,b))};
  window.render=function(t){bg(t);for(let i=0;i<SC.length;i++){const al=sa(t,i);if(al>0.001){x.save();x._a=al;SC[i](t,al);x.restore()}}progress(t,DUR)};
  window.DUR=DUR;
  window.ready=Promise.all(['400 70px Corm','italic 400 70px Corm','italic 500 70px Corm','500 70px Corm','400 20px PMono','400 20px PSans','600 20px PSans','500 20px PSans'].map(f=>document.fonts.load(f))).then(()=>{render(0);return true});
}
