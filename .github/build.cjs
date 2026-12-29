const gallery=require('./gallery.cjs');
// Generate static, shareable pages from the same catalog as the quick views.
const fs=require('node:fs');
const {createHash}=require('node:crypto');
const {base,apps,projects,introductions,notes,paths}=require('../assets/catalog.js');
const {updated,repos}=require('./releases.json');
const origin='https://btanh258.github.io/';
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const write=(path,data)=>fs.writeFileSync(path,data.replace(/\r\n/g,'\n')+'\n','utf8');
const hashes=require('./previews.json');
const meta={};
for(const a of apps){
 const r=repos[a.repo],file=a.shot.split('?')[0];
 const image=createHash('sha256').update(fs.readFileSync('assets/'+file)).digest('hex').slice(0,10);
 if(hashes[file.slice(0,-4)]!==image)throw Error('Refresh previews with python .github/previews.py');
 meta[a.repo]={tag:r.tag,exe:!!r.filename,at:Date.parse(updated),image};
 a.shot=file+'?v='+image;
}
for(const path of ['cv/index.html','cv/vi/index.html','cv/en/index.html']){
 const shots=new Map(apps.map(a=>[a.shot.split('?')[0],a.shot]));
 const page=fs.readFileSync(path,'utf8').trim().replace(/data-shot="([^"?]+)(?:\?[^"]*)?"/g,(attr,name)=>shots.has(name)?'data-shot="'+shots.get(name)+'"':attr);
 write(path,page);
}
meta.DeskBuddy={tag:repos.DeskBuddy.tag};
const home=fs.readFileSync('index.html','utf8').trim().replace(/(<script type="application\/json" id="release-data">).*?(<\/script>)/,'$1'+JSON.stringify(meta)+'$2');
write('index.html',home);
const clockPage=require('./clock.cjs');
const projectRepos={'game.png':'Tiem_an_vat_cua_Aley','deskbuddy-r10.png':'DeskBuddy','clock-c3.png':'Clock-C3','mini-ruler.png':null};
const catalog=apps.map(a=>({...a,key:a.repo,desc:introductions[a.repo],app:true})).concat(
 projects.map(([name,key,sub,desc,url])=>({key,name,desc,sub,url,repo:projectRepos[key]})));
const titles={
 GoViet:['Recover a selected word with Esc and toggle automatic accents from the tray.','See the active input language in the tray and switch modes more easily.','Type file extensions such as exe without leaving Telex.'],
 ScreenShotTool:['Choose from six seasonal themes with automatic switching.','Fixed a click that could inadvertently open a Windows notification.','Improved menu capture near screen edges.'],
 TaskbarWidget:['Lower memory use in Overview and fewer background counters.','New tests for Unicode file paths and portable updates.','Improved type hierarchy and spacing in the settings panel.'],
 AutoClickTool:['A consistent dark window and aligned controls for long script names.','Updated tray icon with a high-contrast pointer.','Reused drawing buffers to reduce memory use.'],
 YouTubeDownloader:['Fixed Windows update cleanup and handling of temporary files.','Added a searchable, illustrated in-app guide.','Improved handling of YouTube Mix links with missing video IDs.'],
 DeskBuddy:['Updated the music standby clock to a pink-purple accent.','Activity colors and warmer timer and music labels.','Redesigned clock digits and adaptive idle polling.'],
 Tiem_an_vat_cua_Aley:['First offline release with a mobile layout, a new shop icon and the updated counter scene.']
};
const tags={
 GoViet:['v2.1.5','v2.1.4','v2.1.3'],ScreenShotTool:['v1.8.0','v1.7.0','v1.6.9'],
 TaskbarWidget:['v1.3.5','v1.3.4','v1.3.3'],AutoClickTool:['v1.4.2','v1.4.1','v1.4.0'],
 YouTubeDownloader:['v3.5.3','v3.5.2','v3.5.1'],DeskBuddy:['v2.8.4','v2.8.3','v2.8.2'],Tiem_an_vat_cua_Aley:['v1.0.0']
};
const flash=require('./desk-flash.cjs');
const icons={
 warning:'M10.3 4a2 2 0 0 1 3.4 0l8 14a2 2 0 0 1-1.7 3H4a2 2 0 0 1-1.7-3zM12 9v5m0 3v.1',
 passed:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0M8 12l3 3 5-6',
 refresh:'M21 11a9 9 0 1 0-2 7M21 4v7h-7',plus:'M12 5v14M5 12h14',info:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0M12 11v5m0-9v.1',
 usb:'M12 22V3m-3 3 3-3 3 3M5 10v4l7 4m7-7v1l-7 4M4 8h2v2H4zM18 9h2v2h-2z',
 link:'M9 15l6-6M10 7l2-2a5 5 0 017 7l-2 2M14 17l-2 2a5 5 0 01-7-7l2-2',
 download:'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',back:'M20 12H4m7-7-7 7 7 7',
 external:'M6 18 18 6M6 6h12v12',next:'M4 12h16m-7-7 7 7-7 7',
 zoom:'M17 17l5 5M19 10.5a8.5 8.5 0 1 1-17 0 8.5 8.5 0 1 1 17 0M7 10.5h7M10.5 7v7',
 moon:'M20 14A9 9 0 0 1 10 3a9 9 0 1 0 10 11Z',close:'M5 5l14 14M19 5 5 19',
 box:'M3 7l9-5 9 5v10l-9 5-9-5zM3 7l9 5 9-5M12 12v10'
};
const icon=k=>`<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${icons[k]}"/></svg>`;
for(const lang of ['vi','en']) for(const [idx,p] of catalog.entries()){
 const en=lang==='en', t=(vi,eng)=>en?eng:vi, l=pair=>pair[+en];
 const path=paths[p.key]+'/',folder=path+t('','en/'),root=t('../../','../../../'),assets=root+'assets/';
 const canonical=origin+folder, other=t('en/','../'),locale=t('vi-VN','en-GB');
 const date=d=>new Date(d).toLocaleDateString(locale,{timeZone:'UTC',year:'numeric',month:'short',day:'numeric'});
 const r=repos[p.repo],repo=base+p.repo,desk=p.repo==='DeskBuddy',mini=!p.repo,game=p.key==='game.png',device=desk||mini;
 const clock=p.repo==='Clock-C3'?clockPage({t,repo,icon,assets}):null;
 const desc=l(p.desc),name=p.name,cover=p.app?assets+'preview/'+p.shot.replace('.png','.webp'):mini?root+'cv/mini-ruler-view.webp':assets+p.key.replace('.png','.webp');
 const full=p.app?assets+p.shot:mini?assets+'mini-ruler.png':assets+p.key+(game?'?v=4':'');
 const heroAlt=desk?t('Bản dựng vỏ R10 và đế GOFA','R10 case and GOFA dock render'):name;
 const heading=game?t('Ca bán hàng đầu tiên','Your first shift'):device||clock?t('Thiết kế và tính năng','Design and features'):t('Hướng dẫn nhanh','Quick start');
 const next=catalog[(idx+1)%catalog.length];
 const href=key=>root+paths[key]+'/'+t('','en/')+'index.html';
 const version=r?esc(r.tag):t('Thân V6 · Nắp V3','V6 body · V3 lid');
 const size=r?.bytes?(r.bytes/1e6).toLocaleString(locale,{maximumFractionDigits:2})+' MB':'';
 const binary=r?.filename?repo+'/releases/download/'+encodeURIComponent(r.tag)+'/'+encodeURIComponent(r.filename):repo+'/releases/latest';
 const action=clock?clock.zip:mini?'#viewer':game?p.url:desk?'#install':binary;
 const label=clock?t('Tải trọn bộ','Download ZIP'):mini?t('Xoay 360°','Rotate 360°'):game?t('Chơi ngay','Play now'):desk?t('Nạp firmware','Install firmware'):r.filename?t('Tải cho Windows','Download for Windows'):t('Xem bản phát hành','View release');
 const steps=notes[p.key].map(([vn,us,v,e])=>`<div><dt>${esc(t(vn,us))}</dt><dd>${esc(t(v,e))}</dd></div>`).join('');
 const releases=r?r.releases.map(entry=>{
  const translation=titles[p.repo][tags[p.repo].indexOf(entry.tag)];
  const text=en?translation||entry.note:entry.note;
  return `<li><div><a href="${repo}/releases/tag/${entry.tag}">${entry.tag} ${icon('external')}</a><time datetime="${entry.date}">${date(entry.date)}</time></div><p>${en&&!translation&&entry.note?'Original release notes · ':''}${esc(text||t('Xem ghi chú trên GitHub.','Read the notes on GitHub.'))}</p></li>`;
 }).join(''):'';
 const sections=clock?clock.files:r?`<section class="line" id="updates"><div><h2>${t('Lịch sử phiên bản','Release history')}</h2><a href="${repo}/releases">${t('Tất cả phiên bản','All versions')} ${icon('external')}</a></div><ul>${releases}</ul></section>`:'';
 const stats=clock?clock.stats:r?`<div class="stats"><span>${version} · ${date(r.releases[0].date)}</span>${size?`<span>${p.app?'EXE':game?'ZIP':'BIN'} · ${size}</span>`:''}<span>${r.downloads.toLocaleString(locale)} ${t('lượt tải tệp','file downloads')}</span></div>`:`<div class="stats"><span>${version}</span><span>35 × 35 × 11${t(',','.') }4 mm</span></div>`;
 const media=gallery({p,assets,cover,full,t,esc,icon})||(mini?`<video muted controls playsinline preload="none" poster="${cover}" src="${root}cv/mini-ruler.mp4" aria-label="${t('Thân và nắp của Mini Ruler','Mini Ruler lid and body')}"></video>`:
 `<a id="zoom" href="${full}" aria-label="${t('Phóng to','Enlarge')} ${name}"><img src="${cover}" alt="${heroAlt}" fetchpriority="high"><span>${icon('zoom')}</span></a>`);
 const showcase=desk?`<section class="line" id="screens"><div><h2>${t('Giao diện','Interface')}</h2><p>ESP32 · LVGL · 320 × 240</p></div><div class="screens"><img src="${assets}deskbuddy-2.8.4-weather.svg?v=2" loading="lazy" alt="DeskBuddy"></div></section>`:
 mini?`<section class="line"><div><h2>${t('Chi tiết lắp ráp','Assembly details')}</h2><p>${t('Hai vít M2 × 6','Two M2 × 6 screws')}</p></div><div class="parts">${['mini-ruler','mini-ruler-lid','mini-ruler-boss'].map((f,i)=>`<a href="${assets}${f}.png"><img loading="lazy" src="${assets}${f}.webp" alt="${t(['Vỏ thước','Nắp V3','Trụ bắt vít'][i],['Case','V3 lid','Screw boss'][i])}"></a>`).join('')}</div></section>`:'';
 const viewer=clock?clock.viewer:device?`<section class="line" id="viewer"><div><h2>${t('Xoay 360°','360° view')}</h2><p>${desk?t('Ba phần của vỏ R10 gồm thân, khung màn hình và nắp lưng. Kéo ngang để xoay hoặc tách vỏ để xem các khớp lắp.','Explore the R10 shell, display frame and rear cover. Drag sideways to rotate or separate the parts to see how they fit.'):t('Thân V6 và nắp V3. Kéo ngang để xoay hoặc tách nắp để xem bên trong.','V6 body and V3 lid. Drag sideways to rotate or lift the lid to see inside.')}</p></div>
 <div class="turntable">
 <div class="turn-stage"><img src="${assets}turn/${desk?'desk':'mini'}-poster.webp" alt="${desk?t('Vỏ DeskBuddy R10','DeskBuddy R10 enclosure'):'Mini Ruler'}" loading="lazy"><button class="primary" id="load-turn">${icon('box')}${t('Mở góc xoay 360°','Load 360° view')}</button></div>
 <div class="turn-controls" hidden><input type="range" min="0" max="35" value="0" aria-label="${t('Góc xoay','Rotation angle')}"><button id="separate" aria-pressed="false">${desk?t('Tách vỏ','Separate parts'):t('Tách nắp','Lift lid')}</button><button id="magnify" aria-pressed="false">${icon('zoom')}${t('Phóng to','Zoom in')}</button></div>
 </div></section>`:'';
 const category=p.app?t('Ứng dụng Windows','Windows apps'):t('Dự án','Projects');
 const share=t('Sao chép liên kết','Copy link');
 const markup=`<!doctype html>
<html lang="${lang}"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${name} · BTA Studio</title><meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${canonical}"><link rel="alternate" hreflang="vi" href="${origin}${path}"><link rel="alternate" hreflang="en" href="${origin}${path}en/">
<meta property="og:title" content="${name} · BTA Studio"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${canonical}"><meta property="og:image" content="${new URL(full,canonical).href}"><meta property="og:type" content="website">
<link rel="icon" href="${assets}bta.svg"><link rel="stylesheet" href="${assets}product.css?v=2">
${desk?`<link rel="stylesheet" href="${assets}desk-gallery.css?v=4"><script defer src="${assets}desk-gallery.js?v=5"></script><link rel="stylesheet" href="${assets}desk-flash/install.css?v=3"><script defer src="${assets}desk-flash/install.js?v=3"></script>`:''}
${clock?clock.head:''}<script defer src="${assets}product.js?v=2"></script></head>
<body data-root="${root}"><header><div class="wrap"><a class="brand" href="${root}index.html"><img width="33" height="33" alt="" src="${assets}bta.svg">BTA Studio</a><div class="tools"><a id="lang" href="${other}index.html" lang="${t('en','vi')}"><img width="22" alt="" src="${assets}${t('en','vi')}.svg">${t('EN','VI')}</a><button id="theme" aria-label="${t('Giao diện tối','Dark mode')}">${icon('moon')}</button></div></div></header>
<main class="wrap">
<div class="trail"><a href="${root}index.html#${p.app?'apps':'projects'}">${icon('back')}${category}</a><button id="share" aria-live="polite">${icon('link')}<span>${share}</span></button></div>
<section class="lead ${p.app?'app':clock?'clock':desk?'desk':game?'game':'ruler'}" data-id="${p.repo||'mini'}">
<div class="intro">${p.app?`<img class="logo" width="64" height="64" alt="" src="${assets}${p.icon}">`:''}<h1>${name}</h1>
${stats}<p>${esc(desc)}</p><div class="actions"><a class="primary" href="${esc(action)}">${icon(desk?'usb':mini?'box':p.app||clock?'download':'external')}${label}</a>
${clock?clock.actions:device?`<a href="${desk?'#viewer':'#guide'}">${desk?t('Xoay vỏ 360°','360° enclosure'):t('Cách lắp ráp','Assembly')}</a>`:game?`<a href="${binary}">${t('Tải bản offline','Offline ZIP')}</a>`:`<a href="#updates">${t('Phiên bản','Releases')}</a>`}</div></div>${p.app||desk||clock?media:`<div class="media">${media}</div>`}
</section>
${desk?flash({t,icon,binary,repo,esc,assets})+'\n':''}<section class="line" id="guide"><div><h2>${heading}</h2>${r||clock?`<a href="${repo}">GitHub ${icon('external')}</a>`:''}</div><dl>${steps}</dl></section>
${showcase}${viewer}${sections}
${r?`<p class="source">${t('Lượt tải các tệp','Downloads of')} ${game?'ZIP':desk?'BIN':'EXE, ZIP, MSI, MSIX, 7Z'} ${t('trên mọi bản phát hành ổn định của GitHub. Cập nhật','across all stable GitHub releases. Updated')} <time datetime="${updated}">${date(updated)} · ${updated.slice(11,16)} UTC</time></p>`:''}
</main>
<footer class="wrap"><a href="${root}cv/${lang}/index.html">Bạch Tuấn Anh</a><a href="${href(next.key)}">${next.name} ${icon('next')}</a></footer>
<dialog aria-label="${name}"><button id="close" aria-label="${t('Đóng','Close')}">${icon('close')}</button></dialog></body></html>`;
 fs.mkdirSync(folder,{recursive:true});write(folder+'index.html',markup);
}
console.log('Generated',catalog.length*2,'static pages');
