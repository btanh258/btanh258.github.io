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
const base='https://github.com/btanh258/';
const apps=[
['GoViet','Gõ Việt','go.ico','go.png','v2.1.5',['Gõ tiếng Việt với Telex và VNI.','Type Vietnamese with Telex or VNI.'],['Bộ gõ tiếng Việt gọn nhẹ cho Windows. Hỗ trợ Telex, VNI, gõ tắt và sửa dấu ngay tại con trỏ.','A lightweight Vietnamese keyboard for Windows with Telex, VNI, shortcuts and in-place tone correction.']],
['ScreenShotTool','ScreenShotTool','shot.ico','shot.png','v1.8.0',['Chụp, chú thích và ghim ảnh màn hình.','Capture, annotate and pin screenshots.'],['Nhấn Alt + X để chụp một vùng hoặc cửa sổ. Thêm ghi chú, làm mờ thông tin và ghim ảnh lên màn hình.','Press Alt + X to capture a region or window. Annotate, blur private details and pin your capture.']],
['TaskbarWidget','TaskbarWidget','task.ico','task.png','v1.3.5',['Xem pin Bluetooth và hiệu năng máy.','Check Bluetooth batteries and PC performance.'],['Xem pin thiết bị Bluetooth, mức sử dụng CPU, GPU, RAM và tốc độ mạng ngay trên thanh tác vụ.','Check Bluetooth battery levels, CPU, GPU, RAM and network speeds right on your taskbar.']],
['AutoClickTool','AutoClickTool','auto.png','click.png','v1.4.2',['Ghi và phát lại thao tác chuột, bàn phím.','Record and replay mouse and keyboard actions.'],['Ghi lại chuỗi thao tác chuột và bàn phím để tự động hóa những công việc lặp lại trên Windows.','Record and replay mouse clicks and keystrokes for repetitive Windows tasks.']],
['YouTubeDownloader','YouTubeDownloader','yt.png','video.png','v3.5.1',['Tải video và danh sách phát YouTube.','Download YouTube videos and playlists.'],['Lưu video và danh sách phát bạn có quyền tải. Mở ứng dụng ngay từ trình duyệt Chrome hoặc Edge.','Save videos and playlists you have permission to download. Launch the app from Chrome or Edge.']]
].map(([repo,name,icon,shot,version,short,long])=>({repo,name,icon,shot,version,short,long,url:base+repo}));
const projects=[
['Tiệm ăn vặt của Aley','game.png',['Game trên trình duyệt','Browser game'],['Pha trà chanh, chiên xiên que và phục vụ những vị khách mèo trong con hẻm nhỏ.','Make lemonade, fry skewers and serve the cats who visit your snack stall.'],'https://btanh258.github.io/Tiem_an_vat_cua_Aley/','play'],
['DeskBuddy','deskbuddy-2.8.4.svg',['Màn hình ESP32','ESP32 display'],['Xem thời tiết, lịch âm, điều khiển thiết bị trong nhà và theo dõi máy in 3D Klipper từ bàn làm việc.','Check the weather and lunar calendar, control smart devices and monitor your Klipper printer at your desk.'],base+'DeskBuddy','open'],
['Mini Ruler','mini-ruler.png',['Vỏ thước cuộn in 3D','3D-printed tape measure case'],['Vỏ thước cuộn 1 m có lỗ gắn móc khóa. Bản V6 có kích thước 35 × 35 × 11,4 mm, dùng hai vít M2 × 6 để cố định nắp.','A compact case for a 1 m tape measure with a keyring hole. The V6 case measures 35 × 35 × 11.4 mm and uses two M2 × 6 screws to secure the lid.']]
];
const version=a=>'<span class="version" data-repo="'+a.repo+'">'+a.version+'</span>';
const download=(a,hero=false)=>'<a class="download" aria-label="'+t('download')+' '+a.name+'" href="'+(a.missing?a.url+'/releases/latest':a.url+'/releases/latest/download/'+a.repo+'.exe')+'">'+svg('download',hero?19:16)+t(hero?'win':'download')+'</a>';
const link=(url,label)=>'<a class="external" target="_blank" rel="noopener noreferrer" href="'+url+'">'+label+svg('ext',16)+'</a>';
function keycap(letter,n){
 return '<div class="key k'+n+'"><div class="plastic">'+Array.from({length:29},(_,i)=>'<span style="--z:'+i+'"></span>').join('')+'<strong>'+(n?letter:'<svg viewBox="0 0 100 100"><path d="M19 19 50 82 81 19" fill="none" stroke="white" stroke-width="18" stroke-linecap="round" stroke-linejoin="round"/></svg>')+'</strong></div></div>';
}
const keys='<div class="keys">'+['V','ă','Đ','ô','ư'].map(keycap).join('')+'</div>';
function feature(i){
 active=(i+apps.length)%apps.length;
 const a=apps[active];
 $('.hero').dataset.app=active;
 $('.featured').innerHTML='<div class="title"><h1>'+a.name+'</h1>'+version(a)+'</div><p>'+l(a.long)+'</p><div class="actions">'+download(a,true)+'<button class="detail" data-info="'+active+'">'+t('detail')+svg('chev',16)+'</button></div>';
 $('#art').innerHTML=active?'<img class="shot" src="assets/'+a.shot+'" alt=""><img class="bigIcon" src="assets/'+a.icon+'" alt="">':keys;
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
 show('<h2 id="modalTitle">'+a.name+'</h2><div class="meta">'+version(a)+' · Windows x64 · EXE</div><p>'+l(a.long)+'</p><div class="actions">'+download(a)+link(a.url+'/releases',t('release'))+'</div><img class="preview" src="assets/'+a.shot+'" alt="'+t('preview')+' '+a.name+'">'+link(a.url,t('open')));
}
function projectImage(img,name=''){
 const detail=Boolean(name);
 const attrs=detail?'class="preview"':'loading="lazy"';
 if(img==='deskbuddy-2.8.4.svg'&&detail){
  const alt=l(['DeskBuddy v2.8.4 · Màn hình chờ khi phát nhạc, dữ liệu minh họa','DeskBuddy v2.8.4 · Music standby display with sample data']);
  return '<img class="preview" src="assets/'+img+'" alt="'+alt+'">';
 }
 if(img!=='mini-ruler.png')return '<img '+attrs+' src="assets/'+img+'" alt="'+name+'">';
 const image=(file,alt)=>'<img '+(detail?'':'loading="lazy"')+' src="assets/'+file+'" alt="'+(detail?alt:'')+'">';
 const views=image(img,name)+image('mini-ruler-lid.png',l(['Mặt trong nắp V3','Inside of the V3 lid']))+image('mini-ruler-boss.png',l(['Trụ vít trên nắp','Screw boss on the lid']));
 const panel='<span class="ruler-views">'+views+'</span>';
 if(!detail)return panel;
 return panel+'<p class="ruler-note">'+l(['Nắp V3 có hai trụ Ø5,00 mm với lỗ mồi Ø1,70 mm. Thân V6 có bệ Ø5,20 mm. Nếu đã có nắp V3, bạn chỉ cần in lại thân.','The V3 lid has two Ø5.00 mm bosses with Ø1.70 mm pilot holes. The V6 body has Ø5.20 mm seats. If you already have a V3 lid, only the body needs reprinting.'])+'</p>';
}
function project(i){
 const [name,img,sub,desc,url,cta]=projects[i];
 show('<h2 id="modalTitle">'+name+'</h2><div class="meta">'+l(sub)+'</div><p>'+l(desc)+'</p>'+(url?link(url,t(cta)):'')+projectImage(img,name));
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
$('#prev').onclick=()=>feature(active-1);$('#next').onclick=()=>feature(active+1);
$('.hero').onkeydown=e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();feature(active+(e.key==='ArrowLeft'?-1:1))}};
let touch;
$('.hero').addEventListener('touchstart',e=>touch=e.touches[0],{passive:true});
$('.hero').addEventListener('touchend',e=>{const p=e.changedTouches[0];if(touch&&Math.abs(touch.clientX-p.clientX)>Math.max(50,Math.abs(touch.clientY-p.clientY)*1.5))feature(active+Math.sign(touch.clientX-p.clientX))},{passive:true});
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;
 const {slide,info:id,project:p}=b.dataset;
 if(slide!==undefined)feature(+slide);
 if(id!==undefined)info(+id);
 if(p!==undefined)project(+p);
});
render();
async function latest(a){
 const key='release-'+a.repo;
 try{
  let cache=JSON.parse(getPref(key)||'null');
  if(!cache||Date.now()-cache.when>3600000){
   const res=await fetch('https://api.github.com/repos/btanh258/'+a.repo+'/releases/latest',{signal:AbortSignal.timeout(6000)});
   if(!res.ok)return;
   const {tag_name:tag,assets}=await res.json();
   if(!/^v?[0-9]+(?:[.][0-9]+){1,3}$/.test(tag))return;
   cache={when:Date.now(),tag,hasExe:assets.some(f=>f.name===a.repo+'.exe')};savePref(key,JSON.stringify(cache));
  }
  if(!/^v?[0-9]+(?:[.][0-9]+){1,3}$/.test(cache.tag))return;
  a.version=cache.tag;
  document.querySelectorAll('[data-repo="'+a.repo+'"]').forEach(v=>v.textContent=a.version);
  if(!cache.hasExe){
   a.missing=true;
   document.querySelectorAll('a[href^="'+a.url+'/releases/latest/download/"]').forEach(el=>el.href=a.url+'/releases/latest');
  }
 }catch{/* Keep the bundled release information when offline. */}
}
apps.forEach(latest);



