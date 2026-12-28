(()=>{
 const q=s=>document.querySelector(s),en=document.documentElement.lang==='en';
 const remember=(key,value)=>{try{localStorage.setItem('bta-'+key,value)}catch{}};
 const theme=q('#theme');
 function apply(dark){
  document.documentElement.dataset.theme=dark?'dark':'light';
  theme.setAttribute('aria-pressed',dark);
 }
 let dark=false;
 try{dark=localStorage.getItem('bta-theme')==='dark'}catch{}
 apply(dark);
 theme.onclick=()=>{dark=!dark;apply(dark);remember('theme',dark?'dark':'light')};
 remember('lang',en?'en':'vi');
 if(location.protocol!=='file:')document.querySelectorAll('a[href]').forEach(a=>{
  if(a.origin===location.origin)a.href=a.href.replace(/index\.html(?=#|$)/,'');
 });
 const label=q('#share span'),original=label.textContent;
 let timer;
 q('#share').onclick=async()=>{
  const url=q('link[rel=canonical]').href;
  try{
   await navigator.clipboard.writeText(url);
   label.textContent=en?'Copied':'Đã sao chép';
   clearTimeout(timer);timer=setTimeout(()=>label.textContent=original,2000);
  }catch{window.prompt(original,url)}
 };
 const zoom=q('#zoom'),dialog=q('dialog'),album=q('.album');
 const slides=Array.from(document.querySelectorAll('.thumbs a'));
 const preview=new Image();
 preview.draggable=false;
 let current=0,target=0,revision=0,ignoreUntil=0;
 function gesture(node,step){
  let start;
  node.addEventListener('touchstart',e=>{
   start=e.touches.length===1?e.touches[0]:null;
  },{passive:true});
  node.addEventListener('touchend',e=>{
   if(!start)return;
   const end=e.changedTouches[0],dx=end.clientX-start.clientX;
   if(Math.abs(dx)>Math.max(32,1.5*Math.abs(end.clientY-start.clientY))){
    ignoreUntil=performance.now()+350;
    step(-Math.sign(dx));
   }
   start=null;
  },{passive:true});
  node.addEventListener('touchcancel',()=>start=null);
 }
 function enlarge(){
  preview.alt=zoom.querySelector('img').alt;
  preview.src=zoom.href;
  if(album)q('dialog .position').textContent=(current+1)+' / '+slides.length+' · '+preview.alt;
 }
 if(zoom){
  dialog.append(preview);
  zoom.onclick=e=>{
   if(e.ctrlKey||e.metaKey||e.shiftKey)return;
   e.preventDefault();
   if(performance.now()<ignoreUntil)return;
   enlarge();dialog.showModal();
  };
  q('#close').onclick=()=>dialog.close();
  dialog.onclick=e=>{if(e.target===dialog)dialog.close()};
 }
 if(album){
  const bar=q('.album-bar'),picture=zoom.querySelector('img');
  const controls=bar.cloneNode(true);
  controls.firstElementChild.className='position';
  dialog.append(controls);
  async function select(i,focus=false){
   const id=++revision;
   target=(i+slides.length)%slides.length;
   const link=slides[target];
   if(focus)link.focus({preventScroll:true});
   const photo=new Image();
   photo.src=link.dataset.view;
   album.setAttribute('aria-busy','true');
   try{await photo.decode()}catch{
    if(id===revision){
     album.removeAttribute('aria-busy');
     bar.querySelector('span').textContent=en?'Image unavailable. Try again.':'Chưa tải được ảnh. Thử lại nhé.';
    }
    return;
   }
   if(id!==revision)return;
   album.removeAttribute('aria-busy');
   current=target;
   picture.src=photo.src;picture.alt=link.title;
   zoom.href=link.href;
   slides.forEach((a,j)=>a.setAttribute('aria-current',String(current===j)));
   bar.querySelector('small').textContent=(current+1)+' / '+slides.length;
   bar.querySelector('span').textContent=link.title;
   const strip=link.parentElement;
   strip.scrollLeft=link.offsetLeft+(link.clientWidth-strip.clientWidth)/2;
   if(dialog.open)enlarge();
  }
  const warm=link=>{
   if(navigator.connection?.saveData||link.dataset.warm)return;
   const img=new Image();
   img.fetchPriority='low';img.src=link.dataset.view;
   link.dataset.warm='true';
  };
  for(const [index,link] of slides.entries()){
   link.onpointerenter=link.onfocus=()=>warm(link);
   link.onclick=e=>{
    if(e.ctrlKey||e.metaKey||e.shiftKey)return;
    e.preventDefault();select(index);
   };
  }
  for(const node of [album,dialog]){
   node.querySelectorAll('button[data-dir]').forEach(b=>{
    const dir=Number(b.dataset.dir);
    b.onpointerenter=b.onfocus=()=>warm(slides[(target+dir+slides.length)%slides.length]);
    b.onclick=()=>select(target+dir);
   });
   node.addEventListener('keydown',e=>{
    if(e.key!=='ArrowRight'&&e.key!=='ArrowLeft')return;
    e.preventDefault();
    select(target+(e.key==='ArrowRight'?1:-1),slides.includes(e.target));
   });
  }
  gesture(zoom,dir=>select(target+dir));
  gesture(preview,dir=>select(target+dir));
 }
 if(q('.screens img'))setupDeskGallery(q('.screens img'));
 const load=q('#load-turn');
 if(!load)return;
 const desk=!!q('.lead.desk');
 const stage=q('.turn-stage'),controls=q('.turn-controls'),slider=controls.querySelector('input');
 const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');
 const split=q('#separate'),magnify=q('#magnify');
 canvas.width=640;canvas.height=480;
 canvas.setAttribute('aria-label',stage.querySelector('img').alt+(en?', 360° view':', góc xoay 360°'));
 canvas.tabIndex=0;
 let sheet,opened=false,large=false,index=0;
 function draw(n){
  index=(n+36)%36;
  slider.value=index;
  slider.setAttribute('aria-valuetext',(index*10)+'°');
  const z=large?1.35:1;
  ctx.drawImage(sheet,index%6*640,Math.floor(index/6)*480,640,480,320*(1-z),240*(1-z),640*z,480*z);
 }
 async function loadSheet(open){
  const btn=sheet?split:load;
  btn.disabled=true;
  btn.textContent=en?'Loading…':'Đang tải…';
  const next=new Image();
  next.src=document.body.dataset.root+'assets/turn/'+(desk?'desk-':'')+(open?'open':'closed')+'.webp';
  try{
   await next.decode();
   if(next.naturalWidth!==3840||next.naturalHeight!==2880)throw new Error();
   sheet=next;opened=open;draw(index);
   if(!canvas.isConnected){
    stage.replaceChildren(canvas);
    controls.hidden=false;canvas.focus({preventScroll:true});
   }
   split.setAttribute('aria-pressed',String(opened));
   split.textContent=desk
     ?(opened?(en?'Assemble':'Ghép vỏ'):(en?'Separate parts':'Tách vỏ'))
     :(opened?(en?'Close lid':'Đóng nắp'):(en?'Lift lid':'Tách nắp'));
  }catch{btn.textContent=en?'Retry':'Thử lại'}
  finally{btn.disabled=false}
 }
 load.onclick=()=>loadSheet(false);
 split.onclick=()=>loadSheet(!opened);
 magnify.onclick=()=>{
  large=!large;
  magnify.setAttribute('aria-pressed',String(large));
  magnify.textContent=large?(en?'Zoom out':'Thu nhỏ'):(en?'Zoom in':'Phóng to');
  draw(index);
 };
 slider.oninput=()=>draw(+slider.value);
 canvas.onkeydown=e=>{
  if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
   e.preventDefault();draw(index+(e.key==='ArrowRight'?1:-1));
  }
 };
 let drag;
 canvas.onpointerdown=e=>{
  if(!e.isPrimary)return;
  canvas.setPointerCapture(e.pointerId);
  drag={start:e.clientX,index};
 };
 canvas.onpointermove=e=>{
  if(drag&&e.isPrimary)draw(drag.index+Math.round((e.clientX-drag.start)*36/canvas.clientWidth));
 };
 canvas.onlostpointercapture=canvas.onpointercancel=()=>drag=null;
})();
