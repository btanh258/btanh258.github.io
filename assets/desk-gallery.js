// Enhance the DeskBuddy image in either project dialog, keeping one slide visible.
function setupDeskGallery(img,{showCover=false,shortcut=null}={}) {
 const vi=document.documentElement.lang==='vi';
 const slides=[
  ['deskbuddy-2.8.4-weather.svg?v=2','Thời tiết và nhạc','Weather and music'],
  ['deskbuddy-2.8.4.svg','Màn hình chờ khi phát nhạc','Music standby screen'],
  ['deskbuddy-2.8.4-print.svg','Tiến độ in 3D','3D print progress'],
  ['deskbuddy-2.8.4-focus.svg','Phiên làm việc','Focus session'],
  ['deskbuddy-2.8.4-gofa.svg','Dẫn đường GOFA','GOFA navigation'],
  ['deskbuddy-r10.png','Vỏ R10 và đế GOFA','R10 enclosure and GOFA dock']
 ];
 const cover=slides.findIndex(([file])=>file==='deskbuddy-r10.png');
 setupImageGallery(img,slides.map(([file,vn,en],index)=>{
  const title=vi?vn:en;
  const alt=index===cover
   ?(vi?'Bản dựng DeskBuddy R10 với vỏ vàng, ăng-ten đen và đế GOFA':'Render of DeskBuddy R10 with a yellow case, black antenna and GOFA dock')
   :'DeskBuddy v2.8.4 · '+title+(vi?' · Dữ liệu minh họa':' · Sample data');
  return {src:new URL(file,img.src).href,title,alt};
 }),{initial:showCover?cover:0,shortcut,cover});
}

// Share arrow keys, swipe gestures and cleanup between the two project galleries.
function setupImageGallery(img,slides,{initial=0,shortcut=null,cover=null}={}){
 const dialog=img.closest('dialog');
 const scope=dialog||img.parentElement;
 const vi=document.documentElement.lang==='vi';
 const source=img.src;
 const initialAlt=img.alt;
 const frame=document.createElement('div');
 frame.className='desk-gallery';
 img.replaceWith(frame);
 const controls=document.createElement('div');
 const status=document.createElement('div');
 status.setAttribute('aria-live','polite');
 status.setAttribute('aria-atomic','true');
 let index=0;
 const choices=[];
 function go(i) {
  index=(i+slides.length)%slides.length;
  const {src,title,alt}=slides[index];
  img.alt=alt;
  img.src=src;
  choices.forEach((button,k)=>button.setAttribute('aria-pressed',k===index));
  if(shortcut)shortcut.textContent=index===cover
   ?(vi?'Xem giao diện':'View screens')
   :(vi?'Xem vỏ R10':'View R10 case');
  status.textContent=title;
  const count=document.createElement('small');
  count.textContent=(index+1)+' / '+slides.length;
  status.append(count);
 }
 function arrow(dir,label){
  const b=document.createElement('button');
  b.type='button';
  b.setAttribute('aria-label',label);
  b.innerHTML='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+(dir>0?'m9 5 7 7-7 7':'m15 5-7 7 7 7')+'"/></svg>';
  b.onclick=()=>go(index+dir);
  return b;
 }
 controls.append(arrow(-1,vi?'Ảnh trước':'Previous image'),status,arrow(1,vi?'Ảnh tiếp theo':'Next image'));
 frame.append(img,controls);
 if(shortcut)shortcut.onclick=()=>go(index===cover?0:cover);
 if(slides[0].icon){
  frame.classList.add('app-gallery');
  const stage=document.createElement('span');
  stage.className='app-screen';
  img.replaceWith(stage);
  stage.append(img);
  const picker=document.createElement('div');
  picker.className='app-picker';
  slides.forEach(({icon,title},i)=>{
   const button=document.createElement('button');
   button.type='button';
   button.setAttribute('aria-label',title);
   button.title=title;
   const logo=document.createElement('img');
   logo.src=icon;
   logo.alt='';
   button.append(logo);
   button.onclick=()=>go(i);
   choices.push(button);
   picker.append(button);
  });
  frame.prepend(picker);
 }
 go(initial);
 function keys(e){
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
   e.preventDefault();
   go(index+(e.key==='ArrowLeft'?-1:1));
  }
 }
 let start;
 img.draggable=false;
 img.onpointerdown=e=>{
  start=[e.clientX,e.clientY];img.setPointerCapture(e.pointerId);
 };
 img.onpointerup=e=>{
  if(!start)return;
  const dx=e.clientX-start[0],dy=e.clientY-start[1];
  if(Math.abs(dx)>Math.max(32,Math.abs(dy)*1.4))go(index-Math.sign(dx));
  start=null;
 };
 img.onpointercancel=()=>start=null;
 scope.addEventListener('keydown',keys);
 if(!dialog)return;
 dialog.addEventListener('close',()=>{
  dialog.removeEventListener('keydown',keys);
  img.onpointerdown=img.onpointerup=img.onpointercancel=null;
  img.draggable=true;
  img.src=source;
  img.alt=initialAlt;
  frame.replaceWith(img);
 },{once:true});
}
