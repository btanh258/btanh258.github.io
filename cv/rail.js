// Parametric visual explanation of progressive crushing. No solver data or physical units.
(()=>{
const q=s=>document.querySelector(s), vi=document.documentElement.lang==='vi';
const canvas=q('#rail'),ctx=canvas.getContext('2d'),range=q('#travel'),play=q('#play'),PI=Math.PI;
const {sin,cos,min,max,abs,pow}=Math;
let yaw=.58,tilt=.51,zoom=1,grid=true,t=.58,playing=false,phase=0,frame;
const limit=(x,a,b)=>max(a,min(b,x));
const palette=[[22,75,205],[35,125,246],[27,203,243],[44,220,161],[206,235,75],[255,177,28],[255,76,32],[242,36,50]];
function ramp(u){
 let z=limit(u,0,.999)*7,k=z|0;
 return palette[k].map((c,i)=>c+(palette[k+1][i]-c)*(z-k))
}
const rgb=(c,f)=>'rgb('+c.map(v=>Math.round(min(255,v*f))).join(',')+')';
function normal(a,b,d){
 const x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2],u=d[0]-a[0],v=d[1]-a[1],w=d[2]-a[2];
 const N=[y*w-z*v,z*u-x*w,x*v-y*u],len=Math.hypot(...N)||1;
 return N.map(c=>c/len)
}
const rect=(h,w,r,n,m)=>{
 let pts=[];
 for(let j=0;j<4;j++){
  let s=j*PI/2,c=cos(s),d=sin(s),a=j%2?w:h,b=j%2?h:w;
  function emit(x,y){pts.push([c*x-d*y,d*x+c*y])}
  for(let i=0;i<n;i++)emit(a,(b-r)*(2*i/n-1));
  for(let i=0;i<m;i++)emit(a-r+r*cos(i*PI/(2*m)),b-r+r*sin(i*PI/(2*m)))
 }
 return pts;
};
// Reuse geometry and graph samples instead of rebuilding them on every frame.
const lowPower=navigator.hardwareConcurrency<=4||navigator.deviceMemory<=4||navigator.connection?.saveData;
const plate=rect(1.24,1.09,.19,8,5);
const shape=rect(.78,.68,.135,12,3).map(([y,z])=>[y,z,pow(abs(y)/.78,3),pow(abs(z)/.68,3)]);
const heatFactors=shape.map((_,i)=>.105*cos(i*PI/7.5));
function draw(){
 const W=canvas.width,H=canvas.height,scale=min(W/7.68,H/4.32)*zoom,ca=cos(yaw),sa=sin(yaw),ce=cos(tilt),se=sin(tilt);
 const end=3.05,shorten=1.78*t,center=shorten*.44;
 ctx.clearRect(0,0,W,H);
 const project=([x,y,z])=>{
  x-=center;const a=x*sa+y*ca,b=x*ca-y*sa;
  return [W*.479+scale*b,H*.545-scale*(z*ce+a*se),z*se-a*ce]
 };
 const faces=[];
 function face(pts,color,stroke,bias=0,flat=false){
  const coords=pts.map(project),N=normal(pts[0],pts[1],pts.at(-1));
  const lum=.64+.4*abs(N[2])+.21*abs(N[0]*.85+N[1]*.42-N[2]*.48);
  faces.push([coords.reduce((a,p)=>a+p[2],0)/coords.length+bias,coords,rgb(color,flat?1:lum),stroke])
 }
 function band(r1,r2,color,edge,offset=0){
  for(let i=0;i<r1.length;i++){
   let j=(i+1)%r1.length;
   face([r1[i],r1[j],r2[j],r2[i]],color,edge,offset)
  }
 }
 const steel=[138,188,235],line='rgba(6,29,78,.68)',gridLine=grid?line:null;
 // Mounting plate with four counterbored bosses.
 const ring=(x,r)=>plate.map(([y,z])=>[x,r*y,r*z]);
 band(ring(end,.99),ring(end+.05,1),steel,null);
 band(ring(end+.05,1),ring(end+.17,1),[77,121,187],null);
 for(const dir of [-1,1]){
  let x=dir<0?end:end+.17;
  let edge=ring(x,dir<0?.99:1);
  for(let i=0;i<12;i++){
   let next=ring(x,(dir<0?.99:1)*(11-i)/12);
   band(edge,next,[105,162,218],grid?'rgba(40,81,143,.36)':null);
   edge=next;
  }
  for(const y of [-.99,.99])for(const z of [-.84,.84]){
   function bolt(dx,r,n=24){return Array.from({length:n},(_,i)=>[x+dir*dx,y+r*cos(i*2*PI/n),z+r*sin(i*2*PI/n)])}
   band(bolt(.01,.152),bolt(.045,.14),[73,110,160],null,.03);
   band(bolt(.045,.14),bolt(.05,.086),[205,223,247],null,.04);
   band(bolt(.05,.104,6),bolt(.135,.104,6),[155,198,228],line,.045);
   face(bolt(.135,.104,6),[220,238,253],line,.04);
   face(bolt(.14,.057,6),[30,53,99],null,.05)
  }
 }
 const segs=lowPower&&(playing||drag)?56:84,k=phase?3:4;
 function profile(i){
  const u=i/segs,angle=2*PI*k*u/.72,crush=limit((t*.68-u+.12)/.2,0,1);
  const gate=crush*crush*(3-2*crush)*min(1,u*24)*min(t*8,1);
  const fold=gate*(.91*sin(angle)+.09*sin(3*angle));
  const x=-end+6.1*u+shorten*max(0,1-u/(.16+.67*t));
  return {x,gate,fold,angle,hot:gate*(.38+.52*pow(abs(cos(angle)),1.7))+.05*(1-u)}
 }
 function section(i,ratio){
  const {x,fold,gate,angle}=profile(i);
  const shift=gate*.07*cos(angle);
  return shape.map(([y,z,s,v])=>{
   return [x+shift*(s-v),y*ratio*(1+.38*fold*(1-.86*v)+.035*gate),z*ratio*(1-.44*fold*(1-.88*s)+.035*gate)]
  })
 }
 const first=section(0,1);
 let next=first;
 for(let i=0;i<segs;i++){
  const a=next,b=section(i+1,1),mid=profile(i+.5);
  next=b;
  for(let j=0;j<shape.length;j++){
   const z=(j+1)%shape.length;
   const pts=[a[j],a[z],b[z],b[j]],normalVec=normal(pts[0],pts[1],pts[3]);
   // Both sides are visible through the open impact end.
   const visible=normalVec[2]*se-(normalVec[0]*sa+normalVec[1]*ca)*ce;
   const heat=mid.hot+mid.gate*heatFactors[j];
   const col=visible>0?ramp(heat):ramp(heat).map(c=>c*.32);
   face(pts,col,gridLine)
  }
 }
 band(first,section(0,.93),[151,224,255],line,.018);
 band(section(0,.93),section(1,.93),[36,91,143],null,.01);
 faces.sort((a,b)=>a[0]-b[0]);
 ctx.lineJoin='round';ctx.lineWidth=Math.max(.72,scale*.0068);
 for(const [,pts,fill,stroke] of faces){
  ctx.beginPath();ctx.moveTo(pts[0][0],pts[0][1]);
  for(let i=1;i<pts.length;i++)ctx.lineTo(pts[i][0],pts[i][1]);
  ctx.closePath();ctx.fillStyle=fill;ctx.fill();ctx.strokeStyle=stroke||fill;ctx.stroke();
 }
}
let scheduled=false;
function requestDraw(){
 if(!scheduled){scheduled=true;requestAnimationFrame(()=>{scheduled=false;draw()})}
}
function resize(){
 const d=min(lowPower?1.5:2,devicePixelRatio||1);
 canvas.width=Math.round(canvas.clientWidth*d);canvas.height=Math.round(canvas.clientHeight*d);requestDraw()
}
new ResizeObserver(resize).observe(canvas);
let drag;
canvas.onpointerdown=e=>{drag=[e.clientX,e.clientY,yaw,tilt];canvas.setPointerCapture(e.pointerId)};
canvas.onpointermove=e=>{
 if(!drag)return;
 yaw=drag[2]+(e.clientX-drag[0])*.009;tilt=limit(drag[3]+(e.clientY-drag[1])*.008,-1.25,1.25);requestDraw()
};
canvas.onlostpointercapture=()=>{drag=null;if(lowPower)requestDraw()};
canvas.onkeydown=e=>{
 if(!e.key.startsWith('Arrow'))return;
 e.preventDefault();yaw+=e.key==='ArrowLeft'?-.12:e.key==='ArrowRight'?.12:0;
 tilt=limit(tilt+(e.key==='ArrowUp'?.12:e.key==='ArrowDown'?-.12:0),-1.25,1.25);requestDraw()
};
q('#reset').onclick=()=>{yaw=.58;tilt=.51;zoom=1;requestDraw()};
q('#closer').onclick=()=>{zoom=min(1.65,zoom+.15);requestDraw()};
q('#farther').onclick=()=>{zoom=max(.6,zoom-.15);requestDraw()};
q('#mesh').onclick=e=>{grid=!grid;e.currentTarget.setAttribute('aria-pressed',grid);requestDraw()};
function setPlay(state){
 playing=state;play.dataset.run=String(state);
 play.setAttribute('aria-label',state?(vi?'Tạm dừng':'Pause'):(vi?'Phát minh họa':'Play illustration'));
 if(!state){cancelAnimationFrame(frame);if(lowPower)requestDraw()}
}
function setTime(u){
 t=u;range.value=Math.round(t*100);q('#time').textContent=range.value+'%';
 range.style.setProperty('--pos',range.value+'%');requestDraw();chart()
}
function force(u,b){
 const a=1-Math.exp(-u*45);
 return a*((b?.53:.45)+(.46*Math.exp(-Math.pow((u-.08)*21,2)))+.12*sin(u*(b?24:34))+.13*Math.pow(u,4))
}
// Integrate exactly the same polyline used by the chart, in normalized coordinates.
const probe=q('#probe'),number=new Intl.NumberFormat(vi?'vi-VN':'en-US',{minimumFractionDigits:3,maximumFractionDigits:3});
const metrics=[0,1].map(b=>{
 let work=0,peak=0,last=0;
 return Array.from({length:151},(_,i)=>{
  const value=force(i/150,b);
  work+=(last+value)/300;peak=max(peak,value);last=value;
  return {work,peak,mean:i?work*150/i:0};
 });
});
function compare(i){
 probe.value=range.value;q('#pct').textContent=range.value+'%';
 const a=metrics[0][i],b=metrics[1][i];
 for(const key of ['work','peak','mean']){
  q('#'+key+0).textContent=number.format(a[key]);
  q('#'+key+1).textContent=number.format(b[key]);
 }
 const winner=a.work>b.work?'A':'B',ratio=Math.round(100*abs(a.work-b.work)/max(.00001,min(a.work,b.work)));
 q('#reading').textContent=i===0?(vi?'Kéo thanh trượt để bắt đầu nén.':'Move the slider to start compression.'):
  ratio===0?(vi?'Công nén hai phương án gần bằng nhau.':'Both designs have nearly equal work.'):
  vi?'Ở hành trình này, công nén của '+winner+' cao hơn khoảng '+ratio+'% so với phương án còn lại.':
  'At this displacement, '+winner+' requires about '+ratio+'% more work than the other design.';
}
probe.oninput=()=>{setPlay(false);setTime(+probe.value/100)};
const curves=[0,1].map(b=>{
 const pts=Array.from({length:151},(_,i)=>[26+348*i/150,145-121*force(i/150,b)]);
 q('#curve'+b).setAttribute('d','M'+pts.join(' L'));
 return pts;
});
let chartPhase=-1,chartPoint=-1;
function chart(){
 const pts=curves[phase],i=Math.round(t*150);
 if(chartPhase===phase&&chartPoint===i)return;
 if(chartPhase!==phase){
  for(let b of [0,1])q('#curve'+b).style.opacity=phase===b?1:.8;
  chartPhase=phase;
 }
 chartPoint=i;compare(i);
 q('#area').setAttribute('fill',phase?'#ffbd66':'#21c9de');
 q('#mark').setAttribute('fill',phase?'#ffbd66':'#55e3ff');
 q('#area').setAttribute('d','M26 145 L'+pts.slice(0,i+1).join(' L')+' V145 Z');
 q('#mark').setAttribute('cx',pts[i][0]);q('#mark').setAttribute('cy',pts[i][1]);
}
q('#case').onchange=e=>{phase=Number(e.target.value);setTime(t)};
range.oninput=()=>{setPlay(false);setTime(+range.value/100)};
play.onclick=()=>{
 if(playing)return setPlay(false);
 const start=performance.now()-(t>=.999?0:t)*5500;
 setPlay(true);
 function tick(now){
  if(!playing)return;
  setTime(limit((now-start)/5500,0,1));
  if(t<1)frame=requestAnimationFrame(tick);else setPlay(false)
 }
 frame=requestAnimationFrame(tick)
};
setTime(t);resize()
})();
