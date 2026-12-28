// Enhance the DeskBuddy image in either project dialog, keeping one slide visible.
function setupDeskGallery(img) {
 const dialog=img.closest('dialog');
 const vi=document.documentElement.lang==='vi';
 const slides=[
  ['-weather','Thời tiết và nhạc','Weather and music'],
  ['','Màn hình chờ khi phát nhạc','Music standby screen'],
  ['-print','Tiến độ in 3D','3D print progress'],
  ['-focus','Phiên làm việc','Focus session'],
  ['-gofa','Dẫn đường GOFA','GOFA navigation']
 ];
 const source=img.src;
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
  img.alt='DeskBuddy v2.8.4 · '+title+(vi?' · Dữ liệu minh họa':' · Sample data');
  img.src=source.replace(/-weather\.svg(?=\?|$)/,slides[index][0]+'.svg');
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
 go(0);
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
  frame.replaceWith(img);
 },{once:true});
}
