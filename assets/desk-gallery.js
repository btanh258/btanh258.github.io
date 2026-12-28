// Enhance the DeskBuddy image in either project dialog, keeping one slide visible.
function setupDeskGallery(img,{showCover=false,shortcut=null}={}) {
 const dialog=img.closest('dialog');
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
 function go(i) {
  index=(i+slides.length)%slides.length;
  const title=slides[index][vi?1:2];
  const file=slides[index][0];
  img.alt=index===cover
   ?(vi?'Bản dựng DeskBuddy R10 với vỏ vàng, ăng-ten đen và đế GOFA':'Render of DeskBuddy R10 with a yellow case, black antenna and GOFA dock')
   :'DeskBuddy v2.8.4 · '+title+(vi?' · Dữ liệu minh họa':' · Sample data');
  img.src=new URL(file,source).href;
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
 go(showCover?cover:0);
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
 dialog.addEventListener('keydown',keys);
 dialog.addEventListener('close',()=>{
  dialog.removeEventListener('keydown',keys);
  img.onpointerdown=img.onpointerup=img.onpointercancel=null;
  img.draggable=true;
  img.src=source;
  img.alt=initialAlt;
  frame.replaceWith(img);
 },{once:true});
}
