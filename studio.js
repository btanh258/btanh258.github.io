const $=s=>document.querySelector(s);
const icons={
download:'<path d="M12 3v12m-5-5 5 5 5-5M4 15v4a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-4"/>',
chev:'<path d="m9 6 6 6-6 6"/>',left:'<path d="m15 6-6 6 6 6"/>',
sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.4 1.4m11.2 11.2L19 19M5 19l1.4-1.4M17.6 6.4 19 5"/>',
moon:'<path d="M20.8 13.4A9 9 0 0 1 10.6 3.2 9 9 0 1 0 20.8 13.4Z"/>',
grid:'<rect x="3" y="3" width="7" height="7" rx="1.2"/><rect x="14" y="3" width="7" height="7" rx="1.2"/><rect x="3" y="14" width="7" height="7" rx="1.2"/><rect x="14" y="14" width="7" height="7" rx="1.2"/>',
list:'<path d="M4 5h.5m4.5 0h11M4 12h.5m4.5 0h11M4 19h.5m4.5 0h11"/>',
search:'<circle cx="10" cy="10" r="7"/><path d="m15.5 15.5 5 5"/>',
close:'<path d="m5 5 14 14M5 19 19 5"/>',up:'<path d="M12 20V4m-7 7 7-7 7 7"/>',
ext:'<path d="M5 19 19 5M6 5h13v13"/>',
github:'<path fill="currentColor" stroke="none" d="M12 .9a11.3 11.3 0 0 0-3.57 22c.57.1.78-.24.78-.55v-2.1c-3.16.68-3.83-1.34-3.83-1.34-.51-1.32-1.26-1.67-1.26-1.67-1.03-.7.08-.69.08-.69 1.14.08 1.74 1.17 1.74 1.17 1.01 1.73 2.65 1.23 3.3.94.1-.73.39-1.23.72-1.51-2.52-.29-5.17-1.27-5.17-5.61 0-1.24.44-2.25 1.17-3.04-.12-.29-.51-1.44.11-3 0 0 .95-.3 3.12 1.16a11 11 0 0 1 5.68 0c2.17-1.46 3.12-1.16 3.12-1.16.62 1.56.23 2.71.11 3a4.36 4.36 0 0 1 1.17 3.04c0 4.35-2.66 5.31-5.2 5.59.41.36.78 1.04.78 2.1v3.12c0 .31.21.66.79.55A11.3 11.3 0 0 0 12 .9Z"/>'
};
const svg=(name,w=20)=>'<svg aria-hidden="true" width="'+w+'" height="'+w+'" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24">'+icons[name]+'</svg>';
const strings={
apps:['Ứng dụng','Apps'],projects:['Dự án','Projects'],about:['Giới thiệu','About'],windows:['Ứng dụng Windows','Windows apps'],more:['Dự án khác','More projects'],download:['Tải xuống','Download'],detail:['Xem chi tiết','View details'],clear:['Xóa tìm kiếm','Clear search'],empty:['Không tìm thấy ứng dụng phù hợp.','No matching apps.'],back:['Về đầu trang','Back to top'],search:['Tìm ứng dụng','Search apps'],list:['Dạng danh sách','List view'],grid:['Dạng lưới','Grid view'],close:['Đóng','Close'],next:['Ứng dụng tiếp theo','Next app'],prev:['Ứng dụng trước','Previous app'],dark:['Giao diện tối','Dark mode'],light:['Giao diện sáng','Light mode'],feature:['Ứng dụng nổi bật','Featured apps'],release:['Lịch sử phiên bản','Release history'],open:['Xem trên GitHub','View on GitHub'],play:['Chơi ngay','Play now'],win:['Tải cho Windows','Download for Windows'],preview:['Giao diện','Screenshot']
};
function getPref(key){try{return localStorage.getItem(key)}catch{return null}}
function savePref(key,value){try{localStorage.setItem(key,value)}catch{/* Private mode can disable storage. */}}
let en=getPref('bta-lang')==='en', dark=getPref('bta-theme')==='dark', active=0, rows=false;
const l=pair=>pair[Number(en)], t=k=>l(strings[k]);
function pageLink(key,anchor='',label=key==='mini-ruler.png'?['Thiết kế và lắp ráp','Design and assembly']:['Chi tiết và tải tệp','Details and downloads']){
 const path=paths[key]+'/'+(en?'en/':'')+(location.protocol==='file:'?'index.html':'');
 return '<a class="external full-link" href="'+path+anchor+'">'+l(label)+svg('chev',16)+'</a>';
}
function detailNotes(key){
 const title=key==='game.png'?['Cách chơi','How to play']:(key==='mini-ruler.png'||key==='clock-c3.png')?['Thiết kế và lắp ráp','Design and assembly']:key.startsWith('deskbuddy-')?['Tính năng DeskBuddy','DeskBuddy features']:['Hướng dẫn nhanh','Quick start'];
 return '<div class="project-notes"><h3>'+l(title)+'</h3><dl>'+notes[key].map(([vn,us,vi,eng])=>'<div><dt>'+l([vn,us])+'</dt><dd>'+l([vi,eng])+'</dd></div>').join('')+'</dl></div>';
}

const version=a=>'<span class="version" data-repo="'+a.repo+'">'+a.version+'</span>';
const downloadUrl=a=>a.missing?a.url+'/releases/latest':a.url+'/releases/latest/download/'+a.repo+'.exe';
const download=(a,hero=false)=>'<a class="download" data-download="'+a.repo+'" aria-label="'+t('download')+' '+a.name+'" href="'+downloadUrl(a)+'">'+svg('download',hero?19:16)+t(hero?'win':'download')+'</a>';
const link=(url,label)=>'<a class="external" target="_blank" rel="noopener noreferrer" href="'+url+'">'+label+svg('ext',16)+'</a>';
// Keep the same key depth with fewer intermediate surfaces on small or low-power devices.
const lightGraphics=matchMedia('(max-width:730px), (prefers-reduced-motion:reduce)').matches||
 navigator.hardwareConcurrency<=4||navigator.deviceMemory<=4||navigator.connection?.saveData;
const keyStep=lightGraphics?4:2;
function keycap(letter,n){
 return '<div class="key k'+n+'"><div class="plastic">'+Array.from({length:1+28/keyStep},(_,i)=>'<span style="--z:'+i*keyStep+'"></span>').join('')+'<strong>'+(n?letter:'<svg viewBox="0 0 100 100"><path d="M19 19 50 82 81 19" fill="none" stroke="white" stroke-width="18" stroke-linecap="round" stroke-linejoin="round"/></svg>')+'</strong></div></div>';
}
const keys='<div class="keys">'+['V','ă','Đ','ô','ư'].map(keycap).join('')+'</div>';
// Keep decoded previews available across carousel turns. Never clear the current
// slide until its replacement is ready, even if the user swipes repeatedly.
const previews=new Map();
let requested=0,turn=0;
function preload(i,priority='low'){
 if(previews.has(i))return previews.get(i);
 const app=apps[i],shot=new Image(),icon=new Image();
 shot.className='shot';icon.className='bigIcon';shot.alt=icon.alt='';
 shot.fetchPriority=priority;shot.decoding='async';
 icon.src='assets/'+app.icon;
 shot.src='assets/preview/'+app.shot.replace('.png','.webp');
 const ready=shot.decode().catch(()=>{
  shot.src='assets/'+app.shot;
  return shot.decode();
 }).then(()=>[shot,icon]).catch(()=>{previews.delete(i);return [icon]});
 previews.set(i,ready);
 return ready;
}
async function feature(i){
 const id=++turn;
 requested=(i+apps.length)%apps.length;
 const nodes=requested?await preload(requested,'high'):null;
 if(id!==turn)return;
 active=requested;
 const a=apps[active];
 $('.hero').dataset.app=active;
 $('.featured').innerHTML='<div class="title"><h1>'+a.name+'</h1>'+version(a)+'</div><p>'+l(a.long)+'</p><div class="actions">'+download(a,true)+'<button class="detail" data-info="'+active+'">'+t('detail')+svg('chev',16)+'</button></div>';
 if(nodes)$('#art').replaceChildren(...nodes);
 else if(!$('#art .keys'))$('#art').innerHTML=keys;
 document.querySelectorAll('#indicators button').forEach((b,j)=>b.setAttribute('aria-pressed',j===active));
}
function normalize(s){return s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f\s]/g,'').replace(/đ/g,'d')}
function catalog(){
 const q=normalize($('#find').value);
 $('#catalog').innerHTML=apps.map((a,i)=>normalize(a.name+a.repo+' '+l(a.short)+' '+l(a.long)).includes(q)?
 '<article class="app"><button data-info="'+i+'" aria-label="'+t('detail')+' '+a.name+'"><img src="assets/'+a.icon+'" alt=""><span class="name">'+a.name+'</span>'+version(a)+'</button><p>'+l(a.short)+'</p>'+download(a)+'</article>':'').join('');
 $('#empty').hidden=!!$('#catalog').children.length;
 $('#catalog').classList.toggle('rows',rows);
 $('#list').setAttribute('aria-pressed',rows); $('#grid').setAttribute('aria-pressed',!rows);
}
function theme(){
 document.documentElement.dataset.theme=dark?'dark':'light';
 $('#mode').innerHTML=svg(dark?'sun':'moon');
 $('#mode').setAttribute('aria-label',t(dark?'light':'dark'));
}
function render(){
 document.documentElement.lang=en?'en':'vi';
 document.title='BTA Studio — '+t('windows');
 document.querySelector('meta[name=description]').content=l(['Tiện ích Windows, game, DeskBuddy và thiết kế in 3D của Bạch Tuấn Anh.','Windows utilities, a game, DeskBuddy and 3D prints by Bạch Tuấn Anh.']);
 document.querySelector(".hero").setAttribute('aria-roledescription',en?'carousel':'trình chiếu');
 document.querySelectorAll('[data-t]').forEach(e=>e.textContent=t(e.dataset.t));
 const code=en?'en':'vi';
 $('#lang').innerHTML='<img src="assets/'+code+'.svg" alt="" width="21" height="14">'+code.toUpperCase();
 $('#lang').title=en?'Tiếng Việt':'English';
 $('#portfolio').textContent=en?'Engineering CV':'Hồ sơ năng lực';
 $('#portfolio').href='cv/'+code+'/'+(location.protocol==='file:'?'index.html':'');
 $('#lang').setAttribute('aria-label',en?'Tiếng Việt':'English');
 theme();
 $('#github').innerHTML=svg('github',21)+'<span>GitHub</span>'+svg('ext',14);
 $('#back').innerHTML=t('back')+svg('up',16);
 $('#find').placeholder=t('search'); $('#find').setAttribute('aria-label',t('search'));
 $('.hero').setAttribute('aria-label',t('feature'));
 for(const n of ['list','grid','prev','next','close']){
  const b=$('#'+n); b.innerHTML=svg(({prev:'left',next:'chev'})[n]||n,n==='list'||n==='grid'?17:20);b.setAttribute('aria-label',t(n));b.title=t(n);
 }
 $('#indicators').innerHTML=apps.map((a,i)=>'<button data-slide="'+i+'" aria-label="'+a.name+'"></button>').join('');
 feature(active);catalog();
 $('#projects-grid').innerHTML=projects.map(([name,img,sub],i)=>'<button class="project" data-project="'+i+'">'+projectImage(img)+'<span>'+name+'<small>'+l(sub)+'</small></span>'+svg('chev')+'</button>').join('');
}
function show(html){
 $('#content').innerHTML=html;
 $('dialog').setAttribute('aria-labelledby','modalTitle');
 $('dialog').showModal();$('.sheet').scrollTop=0;
}
function info(i){
 const a=apps[i];
 const alt=a.repo==='GoViet'?l(['Gõ Việt · Thẻ Gõ thử với giao diện Giáng sinh','Gõ Việt · Typing preview with the Christmas theme']):t('preview')+' '+a.name;
 show('<h2 id="modalTitle">'+a.name+'</h2><div class="meta">'+version(a)+' · Windows x64 · EXE</div><p>'+l(introductions[a.repo])+'</p><div class="actions">'+download(a)+pageLink(a.repo)+link(a.url+'/releases',t('release'))+'</div><img class="preview" src="assets/preview/'+a.shot.replace('.png','.webp')+'" alt="'+alt+'">'+detailNotes(a.repo)+link(a.url,t('open')));
}
function projectImage(img,name=''){
 const detail=Boolean(name);
 const image=(file,alt)=>{
  const src=detail&&file==='deskbuddy-r10.png'?file:file.replace(/\.png$/,'.webp');
  const attrs=detail?(file.startsWith('mini-ruler')?'':'class="preview"'):'loading="lazy" fetchpriority="low"';
  return '<img '+attrs+' decoding="async" src="assets/'+src+'" alt="'+(detail?alt:'')+'">';
 };
 if(img==='game.png')return image(img,l(['Aley cầm ly trà chanh bên cạnh Bảo và bé mèo ở quầy, giao diện v4','Aley holding a lemon tea beside Bảo and the shop cat at the counter, interface v4']));
 if(img!=='mini-ruler.png')return image(img,name);
 const views=image(img,name)+image('mini-ruler-lid.png',l(['Mặt trong nắp V3','Inside of the V3 lid']))+image('mini-ruler-boss.png',l(['Trụ vít trên nắp','Screw boss on the lid']));
 const panel='<span class="ruler-views">'+views+'</span>';
 if(!detail)return panel;
 return '<video class="ruler-video" controls muted playsinline preload="none" src="cv/mini-ruler.mp4" poster="cv/mini-ruler-view.webp" aria-label="'+l(['Nắp và thân Mini Ruler xoay và tách rời','Mini Ruler case and lid rotating and separating'])+'"></video>'+panel;
}
function project(i){
 const [name,img,sub,desc,url,cta]=projects[i];
 const desk=name==='DeskBuddy';
 const meta=desk?'ESP32 · LVGL · '+published.DeskBuddy.tag:l(sub);
 const clock=img==='clock-c3.png';
 const action=clock?pageLink(img,'#viewer',['Xoay 3D','Explore in 3D']):cta==='play'?'<div class="actions play-game"><a class="download" target="_blank" rel="noopener noreferrer" href="'+url+'">'+t(cta)+svg('ext',16)+'</a></div>':url?link(url,t(cta)):'';
 show('<h2 id="modalTitle">'+name+'</h2><div class="meta">'+meta+'</div><p>'+l(desc)+'</p><div class="project-links">'+action+pageLink(img)+'</div>'+projectImage(img,name)+detailNotes(img));
 if(desk){
  const shortcut=document.createElement('button');
  shortcut.className='external case-link';
  $('#content .project-links').prepend(shortcut);
  setupDeskGallery($('#content .preview'),{shortcut});
 }
 const video=$('.ruler-video');
 if(video)$('dialog').addEventListener('close',()=>video.pause(),{once:true});
}
$('#about').onclick=()=>show('<h2 id="modalTitle">Bạch Tuấn Anh</h2><div class="meta">'+l(['Kỹ sư CAE · An toàn va chạm ô tô','CAE Engineer · Automotive Crash Safety'])+'</div><p>'+l(['Mình là Tuấn Anh. Mình có hơn 3 năm kinh nghiệm mô phỏng va chạm toàn xe. Ngoài công việc kỹ thuật, mình viết ứng dụng Windows, làm thiết bị ESP32 và thiết kế mẫu in 3D. BTA Studio là nơi mình chia sẻ những dự án này.','I’m Tuấn Anh, a CAE engineer with over three years of experience in full-vehicle crash simulation. Outside of engineering work, I build Windows utilities, ESP32 devices and 3D prints. I share those projects here at BTA Studio.'])+'</p><h3>'+l(['Mô phỏng và thiết kế','Simulation and design'])+'</h3><p>'+l(['Mình dùng ANSA để chia lưới, thiết lập mô hình LS-DYNA rồi so sánh kết quả va chạm bằng META và Animator. Khi đánh giá một thay đổi về kết cấu, mình xem cả độ xâm nhập và năng lượng hấp thụ để đề xuất điều chỉnh vật liệu hoặc chiều dày chi tiết.','I use ANSA to mesh and set up LS-DYNA models, then compare crash results in META and Animator. To evaluate a structural change, I examine intrusion and energy absorption before recommending adjustments to material or part thickness.'])+'</p><h3>'+l(['Học vấn','Education'])+'</h3><p>'+l(['Kỹ thuật ô tô · Trường Đại học Bách khoa, ĐHQG-HCM','Automotive Engineering · Ho Chi Minh City University of Technology'])+'</p>'+'<div class="actions contact">'+link(base,'GitHub · btanh258')+link($('#facebook').href,'Facebook · BachTuanAnhh')+'</div>');
$('#close').onclick=()=>$('dialog').close();
$('dialog').onclick=e=>{
 if(e.target!==e.currentTarget)return;
 const r=e.currentTarget.getBoundingClientRect();
 if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)e.currentTarget.close();
};
$('#mode').onclick=()=>{dark=!dark;theme();savePref('bta-theme',dark?'dark':'light')};
$('#lang').onclick=()=>{en=!en;render();savePref('bta-lang',en?'en':'vi')};
$('.search').insertAdjacentHTML('afterbegin',svg('search',17));
$('#find').oninput=catalog;
$('#empty button').onclick=()=>{$('#find').value='';catalog();$('#find').focus()};
$('#list').onclick=()=>{rows=true;catalog()};$('#grid').onclick=()=>{rows=false;catalog()};
$('#prev').onclick=()=>feature(requested-1);$('#next').onclick=()=>feature(requested+1);
$('.hero').onkeydown=e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();feature(requested+(e.key==='ArrowLeft'?-1:1))}};
let touch;
$('.hero').addEventListener('touchstart',e=>touch=e.touches[0],{passive:true});
$('.hero').addEventListener('touchend',e=>{const p=e.changedTouches[0];if(touch&&Math.abs(touch.clientX-p.clientX)>Math.max(50,Math.abs(touch.clientY-p.clientY)*1.5))feature(requested+Math.sign(touch.clientX-p.clientX))},{passive:true});
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;
 const {slide,info:id,project:p}=b.dataset;
 if(slide!==undefined)feature(+slide);
 if(id!==undefined)info(+id);
 if(p!==undefined)project(+p);
});
const releaseTag=/^v?[0-9]+(?:[.][0-9]+){1,3}$/;
const published=JSON.parse($('#release-data').textContent);
const pending=[];
for(const app of apps){
 const release=published[app.repo];
 if(release){
  app.version=release.tag;app.missing=!release.exe;
  app.shot=app.shot.split('?')[0]+'?v='+release.image;
 }
 let cached;
 try{cached=JSON.parse(getPref('release-'+app.repo))}catch{/* Ignore malformed entries. */}
 const age=Date.now()-cached?.when;
 if((!release||cached?.when>=release.at||cached?.tag===release.tag)&&age>=0&&age<7*86400000&&releaseTag.test(cached?.tag)&&typeof cached.hasExe==='boolean'){
  app.version=cached.tag;
  app.missing=!cached.hasExe;
  if(age<3600000)continue;
 }
 pending.push(app);
}
render();
const network=navigator.connection;
if(!network?.saveData&&!['slow-2g','2g'].includes(network?.effectiveType)){
 requestAnimationFrame(()=>{
  for(const i of [1,4,2,3])preload(i);
 });
}else{
 $('.hero').addEventListener('pointerenter',()=>preload((requested+1)%apps.length||1),{once:true});
}
function openDeskGallery(){
 if(location.hash==='#deskbuddy'&&!$('dialog').open){
  project(projects.findIndex(([name])=>name==='DeskBuddy'));
  $('dialog').addEventListener('close',()=>{history.replaceState(null,'','#projects');$('#projects').scrollIntoView({behavior:'instant'})},{once:true});
 }
}
window.addEventListener('hashchange',openDeskGallery);
openDeskGallery();
async function latest(a){
 try{
  const res=await fetch('https://api.github.com/repos/btanh258/'+a.repo+'/releases/latest',{signal:AbortSignal.timeout(6000),priority:'low'});
  if(!res.ok)return;
  const {tag_name:tag,assets}=await res.json();
  if(!releaseTag.test(tag)||!Array.isArray(assets))return;
  const hasExe=assets.some(f=>f.name===a.repo+'.exe');
  savePref('release-'+a.repo,JSON.stringify({when:Date.now(),tag,hasExe}));
  a.version=tag;
  a.missing=!hasExe;
  document.querySelectorAll('[data-repo="'+a.repo+'"]').forEach(v=>v.textContent=tag);
  document.querySelectorAll('[data-download="'+a.repo+'"]').forEach(el=>el.href=downloadUrl(a));
 }catch{/* Keep the last known release when offline. */}
}
if(pending.length){
 const refresh=()=>pending.forEach(latest);
 if('requestIdleCallback' in window)requestIdleCallback(refresh,{timeout:1800});
 else setTimeout(refresh,300);
}
