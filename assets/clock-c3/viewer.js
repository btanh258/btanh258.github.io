// Adapted from Clock-C3 v1.0.0-rc.1, design/view.js.
(()=>{
 const en=document.documentElement.lang==='en', note=document.querySelector('#note');
 const load=document.querySelector('#load-clock'), stage=load.parentElement;
 const controls=document.querySelector('#viewer .turn-controls');
 load.onclick=async()=>{
  const view=document.createElement('canvas');
  if(!view.getContext('webgl2',{alpha:true,antialias:true})){
   note.textContent=en?'3D requires WebGL 2. See the photos above.':'Máy cần hỗ trợ WebGL 2 để xem 3D. Bạn có thể xem bộ ảnh phía trên.';
   load.hidden=true;
   return;
  }
  load.disabled=true;
  load.textContent=en?'Loading…':'Đang tải…';
  try{
   const T=await import('./scene.js');
   view.tabIndex=0;
   view.setAttribute('aria-label',en?'Clock-C3. Use arrow keys to rotate, + and − to zoom, Space for brightness and Home to reset the view.':'Clock-C3. Dùng phím mũi tên để xoay, + và − để thu phóng, phím cách để chỉnh sáng và Home để đặt lại góc nhìn.');
   stage.append(view);
   start(T,T.data,view);
   stage.replaceChildren(view);
   controls.hidden=false;
   view.focus({preventScroll:true});
  }catch(error){
   view.remove();
   load.disabled=false;
   load.textContent=en?'Retry':'Thử lại';
   note.textContent=en?'Could not load the model. See the photos above.':'Chưa tải được mô hình. Bạn có thể xem bộ ảnh phía trên.';
   console.warn(error);
  }
 };
 function start(T,data,view){
  const scene=new T.Scene(), camera=new T.OrthographicCamera(-65,65,46,-46,1,1000);
  const renderer=new T.WebGLRenderer({canvas:view,alpha:true,antialias:true});
  renderer.setPixelRatio(Math.min(window.devicePixelRatio,2));
  const decode=s=>Uint8Array.from(atob(s),ch=>ch.charCodeAt(0)).buffer;
  for (const [id,group,hex,pts,indices] of data) {
    let geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.BufferAttribute(new Float32Array(decode(pts)),3));
    geo.setIndex(new T.BufferAttribute(new Uint32Array(decode(indices)),1));
    geo=geo.toNonIndexed();geo.computeVertexNormals();
    const material=new T.MeshStandardMaterial({color:hex,roughness:.72,metalness:0,side:T.DoubleSide});
    if(id==='light')material.emissive.setHex(0xee2200);
    const mesh=new T.Mesh(geo,material);mesh.userData.group=group;mesh.name=id;
    scene.add(mesh);
  }
  const sky=new T.HemisphereLight(0xfffdf6,0xe2e2ea,1.82);sky.position.set(0,0,1);scene.add(sky);
  for(const [x,y,z,k] of [[-2,-3,4,2.01],[1,3,2,1.7],[2,-1,1,.45]]){
   const sun=new T.DirectionalLight(0xffffff,k);sun.position.set(x,y,z);scene.add(sun)
  }
  let theta=.41,phi=.28,zoom=1,drag=null;
  function draw(){
   const w=view.clientWidth,h=view.clientHeight,a=w/h;
   renderer.setSize(w,h,false);
   const size=Math.max(39,55/a)/zoom;
   Object.assign(camera,{left:-size*a,right:size*a,top:size,bottom:-size});
   camera.up.set(0,0,1);
   camera.position.set(200*Math.sin(theta)*Math.cos(phi),20-200*Math.cos(theta)*Math.cos(phi),26+200*Math.sin(phi));
   camera.lookAt(0,20,26);camera.updateProjectionMatrix();renderer.render(scene,camera);
  }
  const btns=[...document.querySelectorAll('[data-mode]')];
  const key=scene.getObjectByName('key'),led=scene.getObjectByName('light');
  const ray=new T.Raycaster();
  let level=5,mode=0,press=null;
  function showLevel(){
   const strength=[.08,.16,.29,.45,.56,.72,.85,1][level];
   led.material.color.setHex(0xff4518).multiplyScalar(strength*.46);
   led.material.emissive.setHex(0xff2700).multiplyScalar(strength*.59);
   if(mode===0)note.textContent=en?'Brightness '+level+'/7 · Press the orange button or Space to change it.':'Độ sáng '+level+'/7 · Bấm nút cam hoặc phím cách để đổi mức.';
   draw();
  }
  function hitKey(e){
   const r=view.getBoundingClientRect();
   ray.setFromCamera({x:2*(e.clientX-r.left)/r.width-1,y:1-2*(e.clientY-r.top)/r.height},camera);
   const hits=ray.intersectObjects(scene.children.filter(o=>o.isMesh&&o.visible),false);
   return hits.length>0&&hits[0].object===key;
  }
  function pressKey(){
   press=true;
   key.position.z=-.5;
   level=({0:3,3:5,5:7,7:0})[level];
   showLevel();
  }
  function releaseKey(cancel){
   if(!press)return;
   press=null;
   key.position.z=0;
   showLevel();
  }
  function setMode(i){
   releaseKey(true);mode=i;
   theta=[.41,Math.PI+.38,Math.PI-.43,Math.PI+.68][i];phi=[.28,.25,.23,.55][i];zoom=1;
   btns.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
   for(const m of scene.children){
    const g=m.userData.group;
    if(!g)continue;
    m.visible=!(i>0&&g==='cover'||i>=2&&g==='bat'||i===3&&g==='case');
   }
   note.textContent=en?['','Remove the two rear screws to replace the three AAA batteries.','The battery holder is hidden. Drag to see how the boards fit.','The blue board is the HT105 display, the black one is the ESP32-C3. The power board sits below the display.'][i]:['','Tháo hai vít sau để thay ba viên AAA.','Đã ẩn khay pin. Kéo để xem vị trí các bo mạch.','Bo xanh dương là HT105, bo đen là ESP32-C3. Mạch nguồn nằm dưới màn hình.'][i];
   showLevel()
  }
  btns.forEach((b,i)=>b.onclick=()=>setMode(i));
  view.onpointerdown=e=>{
   if(!e.isPrimary||e.button!==0)return;
   view.setPointerCapture(e.pointerId);
   if(mode===0&&hitKey(e))pressKey();
   else drag=[e.clientX,e.clientY];
  };
  view.onpointerup=e=>{if(e.isPrimary)releaseKey(false)};
  view.onlostpointercapture=()=>{drag=null;releaseKey(true)};
  window.addEventListener('blur',()=>releaseKey(true));
  view.onpointermove=e=>{if(!drag)return;theta-=(e.clientX-drag[0])*.012;phi=T.MathUtils.clamp(phi+(e.clientY-drag[1])*.012,-1.52,1.52);drag=[e.clientX,e.clientY];draw()};
  view.onwheel=e=>{e.preventDefault();zoom=T.MathUtils.clamp(zoom*Math.exp(-e.deltaY*.001),.65,2.5);draw()};
  view.ondblclick=e=>{if(!hitKey(e))setMode(0)};
  view.onkeydown=e=>{
   const step=.16;
   switch(e.key){
    case 'ArrowLeft': theta+=step; break;
    case 'ArrowRight':theta-=step; break;
    case 'ArrowUp':phi=Math.min(1.52,phi+step); break;
    case 'ArrowDown':phi=Math.max(-1.52,phi-step); break;
    case '+':case '=':zoom=Math.min(2.5,zoom*1.12); break;
    case '-':zoom=Math.max(.65,zoom/1.12); break;
    case 'Home':setMode(0); break;
    case ' ':if(!mode&&!e.repeat){pressKey();releaseKey()}break;
    default:return;
   }
   e.preventDefault();draw();
  };
  setMode(0);
  new ResizeObserver(draw).observe(view);
 }
})();
