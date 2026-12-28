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
 const box=get('dialog');
 document.querySelectorAll('button.gallery').forEach(el=>el.onclick=()=>{
  get('#gallery-name').textContent=el.dataset.title;
  get('dialog img').src=el.querySelector('img').src;
  get('dialog img').alt=el.querySelector('img').alt;
  box.showModal();
  if(el.dataset.title==='DeskBuddy')setupDeskGallery(get('dialog img'),{showCover:true});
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
