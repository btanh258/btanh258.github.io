// Independent, simplified exterior shapes. No manufacturing files or internal geometry.
import * as T from './three.module.js';
import {RoundedBoxGeometry} from './Round.js';
window.mountStudioModel=function(host,root){
 const desk=host.dataset.model==='desk',en=document.documentElement.lang==='en',t=(vi,eng)=>en?eng:vi;
 const canvas=document.createElement('canvas');
 const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true});
 renderer.setPixelRatio(Math.min(devicePixelRatio,2));
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-4,4,4,-4,.1,60);
 camera.position.set(0,0,15);
 const pivot=new T.Group();scene.add(pivot);pivot.rotation.order='YXZ';
 const light=new T.DirectionalLight(0xfff4de,2.4);
 light.position.set(-4,7,6); light.castShadow=true; light.shadow.mapSize.set(1024,1024);
 light.shadow.bias=-.0004;light.shadow.normalBias=.012;
 const rim=new T.DirectionalLight(0xe0efff,1.65);rim.position.set(3,4,-4);
 scene.add(new T.HemisphereLight(0xffffff,0xdce6ef,1.72),light,rim);
 const pigment=(color,roughness=.55)=>new T.MeshStandardMaterial({color,roughness,metalness:.07});
 const yellow=pigment(0xffb40b),amber=pigment(0xf6a311),teal=pigment(0x064854),ink=pigment(0x1b1c26),black=pigment(0x101318),charcoal=pigment(0x454951),metal=pigment(0x8994a0,.25);
 function mesh(g,mat,parent,x=0,y=0,z=0){
  const m=new T.Mesh(g,mat);parent.add(m);m.position.set(x,y,z);
  m.castShadow=m.receiveShadow=true;return m;
 }
 function box(parent,mat,x,y,z,w,h,d,r=.05){
  return mesh(new RoundedBoxGeometry(w,h,d,3,r),mat,parent,x,y,z);
 }
 function tube(parent,mat,x,y,z,top,bottom,h){
  return mesh(new T.CylinderGeometry(top,bottom,h,40),mat,parent,x,y,z);
 }
 const parts=[];
 function part(x,y,z,dx,dy,dz){
  const group=new T.Group();pivot.add(group);group.position.set(x,y,z);
  parts.push({group,start:group.position.clone(),offset:new T.Vector3(dx,dy,dz)});return group;
 }
 function contour(w,h,r,cut=false){
  const s=new T.Shape(),x=w/2,y=h/2;
  s.moveTo(-x+r,y);s.lineTo(x-r,y);s.quadraticCurveTo(x,y,x,y-r);
  s.lineTo(x,-y+r);s.quadraticCurveTo(x,-y,x-r,-y);
  if(cut){
   s.lineTo(-x+1.04,-y);s.quadraticCurveTo(-x+.96,-y,-x+.89,-y+.07);
   s.lineTo(-x+.07,-y+.89);s.quadraticCurveTo(-x,-y+.96,-x,-y+1.04);
  }else{s.lineTo(-x+r,-y);s.quadraticCurveTo(-x,-y,-x,-y+r)}
  s.lineTo(-x,y-r);s.quadraticCurveTo(-x,y,-x+r,y);return s;
 }
 function slab(parent,shape,mat,z,depth,bevel){
  const geo=new T.ExtrudeGeometry(shape,{depth:depth-2*bevel,bevelThickness:bevel,bevelSize:bevel,bevelSegments:5,curveSegments:14});
  return mesh(geo,mat,parent,0,0,z+bevel);
 }
 function decal(parent,texture,w,h,x,y,z){
  texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=4;
  const face=mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:texture,transparent:true,depthWrite:false}),parent,x,y,z);
  face.castShadow=false;face.receiveShadow=false;return face;
 }
 if(desk){
  const body=part(0,-.18,0,0,0,-.5),front=part(0,-.18,0,0,0,.77);
  slab(body,contour(4.52,2.93,.33),yellow,-.83,1.56,.105);
  slab(body,contour(4.29,2.72,.32),amber,.72,.07,.026);
  slab(front,contour(4.16,2.62,.3),ink,.75,.135,.051);
  slab(front,contour(2.64,2,.10),black,.868,.065,.025);
  const screen=new T.TextureLoader().load(root+'assets/deskbuddy-2.8.4-gofa.svg',()=>redraw());
  screen.repeat.set(.50,2/3);screen.offset.set(.25,98/540);
  decal(front,screen,2.52,1.89,0,0,.94);
  tube(front,black,-1.6,-.65,.89,.083,.083,.045).rotation.x=Math.PI/2;
  tube(front,teal,-1.6,-.65,.914,.045,.045,.01).rotation.x=Math.PI/2;
  for(let i=0;i<8;i++)box(body,ink,-.68+i*.14,1.391,-.13,.063,.012,.48,.006);
  const aerial=part(1.28,1.39,-.14,0,.58,-.5);
  tube(aerial,ink,0,.085,0,.345,.37,.18);
  tube(aerial,ink,0,.224,0,.26,.30,.126);
  const stem=new T.Group();aerial.add(stem);stem.position.y=.25;stem.rotation.z=-.275;
  tube(stem,ink,0,.625,0,.116,.197,1.25);
  for(let i=0;i<5;i++)tube(stem,black,0,.055+i*.074,0,.229-i*.01,.235-i*.01,.052);
  tube(stem,ink,0,1.25,0,.09,.118,.11);
  const stand=part(0,-1.78,0,0,-.64,0);
  box(stand,charcoal,0,-.53,0,4.05,.205,1.96,.10);
  box(stand,black,0,-.60,0,3.98,.12,1.91);
  for(const side of [-1,1]){
   box(stand,charcoal,side*1.31,-.245,0,.50,.56,1.34,.12);
   box(stand,ink,side*1.31,.014,0,.64,.102,1.41,.046);
  }
  box(stand,amber,0,-.3,-.74,1.54,.13,.26);
  box(body,black,2.37,-.87,.05,.025,.115,.31,.012);
 }else{
  const body=part(0,0,0,0,0,-.82),lid=part(0,0,0,0,0,.82);
  const base=contour(3.39,3.39,.45);
  const hole=new T.Path();hole.absarc(-1.35,-1.35,.181,0,Math.PI*2,false);base.holes.push(hole);
  slab(body,base,teal,-.6,.24,.039);
  slab(body,contour(3.36,3.36,.42,true),teal,-.37,.69,.055);
  box(body,black,1.747,.54,-.03,.038,.49,.34,.018);
  box(body,metal,1.774,.54,-.04,.043,.40,.29,.018);
  slab(lid,contour(3.38,3.38,.45,true),yellow,.33,.26,.049);
  const label=document.createElement('canvas');label.width=label.height=768;
  const cx=label.getContext('2d');cx.translate(384,384);
  cx.lineCap='round';cx.strokeStyle=cx.fillStyle='#074754';
  for(let i=-10;i<=10;i++){
   cx.save();cx.rotate(i*.229);cx.lineWidth=i%5?14:22;
   cx.beginPath();cx.moveTo(0,-276);cx.lineTo(0,i%5?-252:-228);cx.stroke();cx.restore();
  }
  cx.font='italic 900 238px Arial';cx.textAlign='center';cx.fillText('1m',-8,80);
  for(let i=-1;i<=1;i++){cx.lineWidth=24;cx.beginPath();cx.moveTo(i*54-10,242);cx.lineTo(i*54+10,192);cx.stroke()}
  decal(lid,new T.CanvasTexture(label),3.35,3.35,0,0,.595);
 }
 host.innerHTML='';
 const help=t('Kéo để xoay · Dùng hai ngón để thu phóng','Drag to rotate · Pinch to zoom');
 canvas.setAttribute('aria-label',t('Mô hình 3D. Dùng phím mũi tên để xoay và phím cộng hoặc trừ để thu phóng.','3D preview. Rotate with arrow keys, zoom with plus and minus.'));
 canvas.tabIndex=0;
 const panel=document.createElement('div');panel.className='controls';
 const note=document.createElement('div');note.textContent=help;note.className='drag-hint';
 host.append(note,canvas,panel);
 let rotX,rotY,zoom,gap=0,queued=false;
 function redraw(){
  if(queued)return;queued=true;
  requestAnimationFrame(()=>{
   queued=false;
   const w=canvas.clientWidth,h=canvas.clientHeight;
   if(!w||!h)return;
   if(canvas.width!==Math.floor(w*renderer.getPixelRatio())||canvas.height!==Math.floor(h*renderer.getPixelRatio()))renderer.setSize(w,h,false);
   const width=(desk?6.95:5.75)*(1+gap*.19)/zoom,scale=width/(2*Math.min(w,h));
   camera.left=-w*scale;camera.right=w*scale;camera.top=h*scale;camera.bottom=-h*scale;camera.updateProjectionMatrix();
   pivot.rotation.set(rotX,rotY,desk?0:-.28,'YXZ');
   parts.forEach(({group,start,offset})=>group.position.copy(start).addScaledVector(offset,gap));
   renderer.render(scene,camera)
  })
 }
 function reset(){rotX=desk?.24:.56;rotY=desk?-.50:.14;zoom=1;gap=0;split.value='0';redraw()}
 function magnify(value){zoom=Math.min(2.6,Math.max(.52,value));redraw()}
 function button(text,title,fn){
  const b=document.createElement('button');b.type='button';b.textContent=text;b.title=title;b.setAttribute('aria-label',title);b.onclick=fn;panel.append(b);
 }
 button('−',t('Thu nhỏ','Zoom out'),()=>magnify(zoom/1.18));
 button('+',t('Phóng to','Zoom in'),()=>magnify(zoom*1.18));
 button('↺',t('Đặt lại','Reset'),reset);
 const label=document.createElement('label'),split=document.createElement('input');
 split.type='range';split.min='0';split.max='100';split.value='0';
 split.oninput=()=>{gap=+split.value/100;redraw()};
 label.append(t('Tách vỏ','Separate parts'),split);panel.append(label);
 const pointers=new Map(),distance=()=>{const [a,b]=pointers.values();return Math.hypot(a.x-b.x,a.y-b.y)};
 canvas.onpointerdown=e=>{pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});canvas.setPointerCapture(e.pointerId)};
 canvas.onpointermove=e=>{
  const prev=pointers.get(e.pointerId);if(!prev)return;
  const old=pointers.size===2?distance():0;
  pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(old>0)magnify(zoom*distance()/old);
  else{rotY+=(e.clientX-prev.x)*.012;rotX+=(e.clientY-prev.y)*.012;redraw()}
 };
 canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=e=>pointers.delete(e.pointerId);
 canvas.onkeydown=e=>{
  if(e.key==='ArrowUp')rotX-=.16;
  else if(e.key==='ArrowDown')rotX+=.16;
  else if(e.key==='ArrowRight')rotY+=.16;
  else if(e.key==='ArrowLeft')rotY-=.16;
  else if(e.key==='+'||e.key==='=')magnify(zoom*1.18);
  else if(e.key==='-')magnify(zoom/1.18);
  else if(e.key==='Home')reset();
  else return;
  e.preventDefault();redraw()
 };
 reset();new ResizeObserver(redraw).observe(host);canvas.focus({preventScroll:true});
};
