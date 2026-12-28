(()=>{
 const get=s=>document.querySelector(s);
 const theme=get('#theme');
 function apply(dark){
  document.documentElement.dataset.theme=dark?'dark':'light';
  theme.setAttribute('aria-label',dark?theme.dataset.light:theme.dataset.dark);
 }
 try{apply(localStorage.getItem('bta-theme')==='dark')}catch{apply(false)}
 theme.onclick=()=>{
  let dark=document.documentElement.dataset.theme!=='dark';
  apply(dark);
  try{localStorage.setItem('bta-theme',dark?'dark':'light')}catch{}
 };
 const showStudy=()=>{if(location.hash==='#cae'){get('#cae').open=true;get('#cae').scrollIntoView({behavior:'instant'})}};
 window.addEventListener('hashchange',showStudy);
 showStudy();
 const box=get('dialog');
 document.querySelectorAll('button.gallery').forEach(el=>el.onclick=event=>{
  get('#gallery-name').textContent=el.dataset.title;
  const img=get('dialog img');
  const items=Array.from(el.querySelectorAll('img[data-shot]'));
  if(items.length){
   const initial=Math.max(0,items.indexOf(event.target));
   const slides=items.map(item=>({
    src:new URL(item.dataset.shot,item.src).href,icon:item.src,title:item.alt,
    alt:(document.documentElement.lang==='vi'?'Giao diện ':'Screenshot of ')+item.alt
   }));
   img.src=slides[initial].src;
   img.alt=slides[initial].alt;
   setupImageGallery(img,slides,{initial});
  }else{
   const cover=el.querySelector('img');
   img.src=cover.src;
   img.alt=cover.alt;
   if(el.dataset.title==='DeskBuddy')setupDeskGallery(img,{showCover:true});
  }
  box.showModal();
  box.firstElementChild.scrollTop=0;
 });
 get('#close').onclick=()=>box.close();
 box.onclick=e=>{if(e.target===box)box.close()};
 let expanded=[];
 window.addEventListener('beforeprint',()=>{
  expanded=Array.from(document.querySelectorAll('.timeline details:not([open])'));
  expanded.forEach(d=>d.open=true)
 });
 window.addEventListener('afterprint',()=>expanded.forEach(d=>d.open=false));
 get('#print').onclick=()=>window.print();
 if(location.protocol!=='file:')document.querySelectorAll('a[href$="/index.html"]').forEach(a=>a.href=a.href.slice(0,-10));
})();
