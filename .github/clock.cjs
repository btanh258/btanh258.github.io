// Clock-C3 is a pre-release. Keep both downloads tied to the pictured R1 case.
module.exports=function clockPage({t,repo,icon,assets}){
 const tag='v1.0.0-rc.1', release=repo+'/releases/tag/'+tag;
 const download=repo+'/releases/download/'+tag+'/';
 const zip=download+'Clock-C3-'+tag+'.zip',print=download+'Clock-C3-Print-R1.zip';
 const size=t('7,65 MB','7.65 MB');
 const title=t('Xoay 3D','3D view');
 const modes=[t('Nguyên bộ','Assembled'),t('Thay pin','Batteries'),t('Bên trong','Inside'),t('Bo mạch','Boards')];
 return {
  zip,
  head:`<link rel="stylesheet" href="${assets}clock-c3/viewer.css"><script defer src="${assets}clock-c3/viewer.js"></script>`,
  stats:`<div class="stats"><span>${t('Bản thử nghiệm','Pre-release')} · ${tag}</span><span>ZIP · ${size}</span></div>`,
  actions:`<a href="#viewer">${icon('box')} ${title}</a><a href="#files">${t('Tệp in 3D','Print files')}</a>`,
  viewer:`<section class="line" id="viewer"><div><h2>${title}</h2>
   <p>${t('Kéo để xoay và cuộn để thu phóng. Bấm nút cam để thử độ sáng hoặc mở nắp sau để xem khay pin.','Drag to rotate and scroll to zoom. Press the orange button to try the brightness levels or remove the back to see the batteries.')}</p>
   <p>${t('Mô hình minh họa, chưa có dây nối và mối hàn.','The model omits wires and solder joints.')}</p></div>
   <div class="turntable"><div class="turn-stage">
   <img src="${assets}gallery/clock-c3/rear.webp" alt="${t('Khay pin Clock-C3','Clock-C3 battery holder')}" loading="lazy">
   <button class="primary" id="load-clock">${icon('box')}${t('Mở mô hình 3D','Load 3D model')}</button></div>
   <div class="turn-controls" hidden>${modes.map(label=>`<button data-mode>${label}</button>`).join('')}</div>
   <p id="note" role="status"></p>
   </div></section>`,
  files:`<section class="line" id="files"><div><h2>${t('Tải tệp','Downloads')}</h2>
   <a href="${release}">${t('Bản thử nghiệm','Pre-release')} ${tag} ${icon('external')}</a></div>
   <dl><div><dt><a href="${zip}">${icon('download')} ${t('Trọn bộ','Full project')}</a></dt>
   <dd>${t('Mã nguồn firmware, mô hình 3D và tệp in. Điền thông tin Wi-Fi trên máy của bạn trước khi biên dịch firmware.','Firmware source, 3D model and print files. Enter your Wi-Fi settings locally before compiling the firmware.')} (ZIP · ${size})</dd></div>
   <div><dt><a href="${print}">${icon('download')} ${t('Vỏ R1','R1 case')}</a></dt>
   <dd>${t('Tệp STL, 3MF, STEP và miếng kiểm tra kích thước màn hình HT105.','STL, 3MF, STEP and a fit gauge for the HT105 display.')} (ZIP · ${t('7,63 MB','7.63 MB')})</dd></div>
   <div><dt>${t('Lắp ráp','Assembly')}</dt><dd><a href="${repo}/blob/${tag}/Print/README.md">${t('Hướng dẫn in vỏ','Printing guide (VI)')} ${icon('external')}</a> · <a href="${repo}/blob/${tag}/Demo/Wiring.svg">${t('Sơ đồ đấu dây','Wiring diagram')} ${icon('external')}</a></dd></div>
   </dl></section>`
 };
};
