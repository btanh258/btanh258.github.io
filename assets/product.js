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
 const zoom=q('#zoom'),dialog=q('dialog');
 if(zoom)zoom.onclick=e=>{
  if(e.ctrlKey||e.metaKey||e.shiftKey)return;
  e.preventDefault();
  const preview=dialog.querySelector('img')||new Image();
  preview.alt=zoom.querySelector('img').alt;
  preview.src=zoom.href;
  dialog.append(preview);dialog.showModal();
 };
 q('#close').onclick=()=>dialog.close();
 dialog.onclick=e=>{if(e.target===dialog)dialog.close()};
 if(q('.screens img'))setupDeskGallery(q('.screens img'));
 const host=q('.model'),load=q('[data-load]');
 if(load)load.onclick=async()=>{
  load.disabled=true;
  load.textContent=en?'Loading 3D…':'Đang tải 3D…';
  const fallback=host.querySelector('img');
  try{
   const script=document.createElement('script');
   const root=document.body.dataset.root;
   script.src=root+'assets/viewer.js?v=1';
   if(!window.mountStudioModel)await new Promise((resolve,reject)=>{
    script.onload=resolve;script.onerror=reject;document.head.append(script);
   });
   window.mountStudioModel(host,root);
  }catch{
   host.replaceChildren(fallback,load);
   load.disabled=false;
   load.textContent=en?'3D unavailable · Retry':'Chưa mở được 3D · Thử lại';
  }
 };
})();
