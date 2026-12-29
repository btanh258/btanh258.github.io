// Public screenshots from the app documentation. The first image follows
// the release preview. Additional examples are curated independently.
const galleries={
 GoViet:[
  ['', 'Gõ thử với Telex và VNI','Try Telex and VNI'],
  ['expansions','Danh sách từ gõ tắt','Text expansion shortcuts'],
  ['draft','Gõ thử và sao chép văn bản','Test and copy text'],
  ['menu-dark','Bật tắt nhanh từ khay hệ thống','Quick controls in the system tray'],
  ['settings','Chọn giao diện theo mùa','Seasonal theme settings'],
  ['trung-thu-light','Trung thu · Chế độ sáng','Mid-Autumn Festival · Light'],
  ['tet-dark','Tết Việt · Chế độ tối','Lunar New Year · Dark'],
  ['bien-light','Biển mùa hè · Chế độ sáng','Summer beach · Light']
 ],
 ScreenShotTool:[
  ['', 'Trình chỉnh sửa · Tết Việt','Image editor · Lunar New Year'],
  ['editor-dark','Công cụ chú thích · Tết Việt tối','Annotation tools · Dark Lunar New Year'],
  ['other-light','Bảng chọn chủ đề · Trung thu','Theme picker · Mid-Autumn Festival'],
  ['other-dark','Màu và độ dày nét vẽ · Giáng sinh','Stroke color and width · Christmas']
 ],
 TaskbarWidget:[
  ['','Tổng quan pin và hiệu năng','Battery and performance overview'],
  ['strip-dark','Chỉ số trên thanh tác vụ','Live taskbar readings'],
  ['bluetooth-dark','Pin thiết bị Bluetooth','Bluetooth device batteries'],
  ['readings-light','Chọn chỉ số CPU, GPU và RAM','Choose CPU, GPU and RAM readings'],
  ['system','Chu kỳ cập nhật dữ liệu','System refresh interval'],
  ['general-light','Cỡ chữ và vị trí hiển thị','Text size and positioning'],
  ['tools-dark','Cập nhật và chẩn đoán','Updates and diagnostics']
 ],
 AutoClickTool:[
  ['','Danh sách kịch bản','Script list'],
  ['tuy-chinh-sang','Vị trí nhấp và tốc độ chạy','Click position and run speed'],
  ['kich-ban-toi','Chọn kịch bản · Chế độ tối','Script selection · Dark mode'],
  ['tuy-chinh-toi','Số lần lặp và thời gian nghỉ','Loop count and pause duration']
 ],
 YouTubeDownloader:[
  ['','Chọn chất lượng video','Choose video quality'],
  ['mp3','Chuyển sang âm thanh MP3','Switch to MP3 audio'],
  ['playlist','Chọn video trong danh sách phát','Select videos in a playlist'],
  ['extension-dark','Tiện ích trên trình duyệt','Browser extension'],
  ['settings','Tùy chọn tải và tích hợp Windows','Downloads and Windows integration'],
  ['guide','Tra cứu hướng dẫn trong ứng dụng','Search the in-app guide'],
  ['video-dark','Tải video · Chế độ tối','Video downloads · Dark mode']
 ],
 'Clock-C3':[
  ['','Vỏ R1 và nút chỉnh sáng','R1 case and brightness button'],
  ['straight','Màn hình LED bốn số','Four-digit LED display'],
  ['rear','Khay ba pin AAA','Three-AAA battery holder'],
  ['open','Bố trí bo mạch bên trong','Board layout inside the case']
 ],
 DeskBuddy:[
  ['','Vỏ R10 và đế GOFA','R10 enclosure and GOFA dock'],
  ['P2-De','Đế GOFA tháo nhanh','Quick-release GOFA dock'],
  ['Nang-28','Vỏ R10 với chân để bàn','R10 case with desk feet'],
  ['Nang-28-back','Mặt sau và cổng kết nối','Rear panel and connector'],
  ['Anten','Các phần của ăng-ten trang trí','Decorative antenna components']
 ]
};
module.exports=function gallery({p,assets,cover,full,t,esc,icon}){
 const entries=galleries[p.repo];
 if(!entries)return '';
 const slides=entries.map(([id,vi,en])=>{
  const path=assets+'gallery/'+p.repo.toLowerCase()+'/'+id;
  const thumb=id?path+'-sm.webp':p.app?cover.replace('.webp','-sm.webp'):cover;
  const src=id?path+'.webp':cover;
  return {src,thumb,link:id?src:full,title:esc(t(vi,en))};
 });
 const prev=t('Ảnh trước','Previous image'),next=t('Ảnh tiếp theo','Next image');
 const controls='<button data-dir="-1" aria-label="'+prev+'">'+icon('back')+'</button><button data-dir="1" aria-label="'+next+'">'+icon('next')+'</button>';
 const thumbs=slides.map(({src,thumb,link,title},i)=>
  `<a href="${link}" data-view="${src}" aria-label="${i+1}. ${title}" title="${title}" aria-current="${i===0}"><img src="${thumb}" width="66" height="46" alt="" decoding="async" fetchpriority="low"></a>`).join('');
 return `<div class="album" aria-label="${t('Thư viện ảnh','Gallery')}" role="group">
  <div class="media"><a id="zoom" href="${full}" aria-label="${t('Phóng to','Enlarge')}"><img src="${cover}" alt="${slides[0].title}" draggable="false" fetchpriority="high"><span>${icon('zoom')}</span></a></div>
  <div class="album-bar"><div aria-live="polite" aria-atomic="true"><small>1 / ${slides.length}</small> <span>${slides[0].title}</span></div>${controls}</div>
  <div class="thumbs">${thumbs}</div></div>`;
};
