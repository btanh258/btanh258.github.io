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
['GoViet','Gõ Việt','go-icon.png','go.png?v=2','v2.1.5',['Gõ tiếng Việt với Telex và VNI.','Type Vietnamese with Telex or VNI.'],['Bộ gõ tiếng Việt gọn nhẹ cho Windows. Hỗ trợ Telex, VNI, gõ tắt và sửa dấu ngay tại con trỏ.','A lightweight Vietnamese keyboard for Windows with Telex, VNI, shortcuts and in-place tone correction.']],
['ScreenShotTool','ScreenShotTool','shot-icon.png','shot.png','v1.8.0',['Chụp, chú thích và ghim ảnh màn hình.','Capture, annotate and pin screenshots.'],['Nhấn Alt + X để chụp một vùng hoặc cửa sổ. Thêm ghi chú, làm mờ thông tin và ghim ảnh lên màn hình.','Press Alt + X to capture a region or window. Annotate, blur private details and pin your capture.']],
['TaskbarWidget','TaskbarWidget','task-icon.png','task.png','v1.3.5',['Xem pin Bluetooth và hiệu năng máy.','Check Bluetooth batteries and PC performance.'],['Xem pin thiết bị Bluetooth, mức sử dụng CPU, GPU, RAM và tốc độ mạng ngay trên thanh tác vụ.','Check Bluetooth battery levels, CPU, GPU, RAM and network speeds right on your taskbar.']],
['AutoClickTool','AutoClickTool','auto.png','click.png','v1.4.2',['Ghi và phát lại thao tác chuột, bàn phím.','Record and replay mouse and keyboard actions.'],['Ghi lại chuỗi thao tác chuột và bàn phím để tự động hóa những công việc lặp lại trên Windows.','Record and replay mouse clicks and keystrokes for repetitive Windows tasks.']],
['YouTubeDownloader','YouTubeDownloader','yt.png','video.png','v3.5.3',['Tải video và danh sách phát YouTube.','Download YouTube videos and playlists.'],['Lưu video và danh sách phát bạn có quyền tải. Mở ứng dụng ngay từ trình duyệt Chrome hoặc Edge.','Save videos and playlists you have permission to download. Launch the app from Chrome or Edge.']]
].map(([repo,name,icon,shot,version,short,long])=>({repo,name,icon,shot,version,short,long,url:base+repo}));
const projects=[
['Tiệm ăn vặt của Aley','game.png',['Game nấu ăn · Giao diện v4','Cooking game · v4 interface'],['Bảo vừa đạp xe đến tiệm và gọi một ly trà chanh cỡ M. Cùng cô chủ Aley pha ly đầu tiên, chiên xiên cho những vị khách mèo tiếp theo và tranh thủ vuốt ve bé mèo bên quầy.','Bảo has just cycled over for a medium lemon tea. Help Aley mix the first drink, fry skewers for the next feline customers and pet the shop cat between orders.'],'https://btanh258.github.io/Tiem_an_vat_cua_Aley/?v=4','play'],
['DeskBuddy','deskbuddy-r10.png',['Màn hình ESP32 · Vỏ in 3D','ESP32 display · 3D-printed case'],['Mình làm DeskBuddy để theo dõi máy in 3D ngay trên bàn làm việc. Cùng màn hình cảm ứng đó, bạn có thể bật đèn, xem thời tiết và hẹn giờ cho một phiên tập trung.','I built DeskBuddy to monitor a 3D printer from my desk. The same touchscreen lets you switch on a light, check the weather and set a timer for a focus session.'],base+'DeskBuddy','open'],
['Mini Ruler','mini-ruler.png',['Thước cuộn 1 m · In 3D','1 m tape measure · 3D print'],['Mình thiết kế vỏ thước bỏ túi với nắp tháo rời để có thể thay phần thân mà vẫn dùng lại nắp cũ. Video mô phỏng cho thấy cách hai phần khớp với nhau.','I designed a pocket tape measure with a removable lid so the body can be replaced independently. The rotating view shows how the two parts fit together.']]
];
// Details stay out of the compact cards and the featured carousel.
const introductions={
 GoViet:['Khi viết tài liệu tiếng Việt xen tên tệp và thuật ngữ tiếng Anh, bạn có thể giữ nguyên chế độ Telex. Gõ Việt hỗ trợ cả VNI, gõ tắt và tự thêm dấu theo ngữ cảnh.','Write Vietnamese alongside file names and English terms while staying in Telex mode. Gõ Việt also supports VNI, text shortcuts and context-aware accents.'],
 ScreenShotTool:['Chụp một phần cửa sổ, đánh dấu vị trí cần sửa rồi gửi cho đồng nghiệp. Khi cần so sánh hai phiên bản, bạn có thể ghim ảnh cũ ngay bên cạnh cửa sổ đang làm việc.','Capture part of a window, mark the exact spot that needs a change and share it with a colleague. To compare two versions, pin the earlier capture beside your work.'],
 TaskbarWidget:['Theo dõi tải CPU, GPU, RAM và tốc độ mạng ngay khi đang chạy ứng dụng. Một dải riêng trên thanh tác vụ hiển thị mức pin của các thiết bị Bluetooth tương thích.','Keep CPU, GPU, memory and network readings in view while you work. A separate taskbar strip shows battery levels for supported Bluetooth devices.'],
 AutoClickTool:['Nếu phải lặp lại cùng một chuỗi nhấp chuột và phím tắt, bạn có thể ghi thành kịch bản để dùng lại. Mỗi lần chạy, bạn tự chọn tốc độ, số vòng lặp và thời gian chờ.','Record a sequence of mouse clicks and keyboard shortcuts once, then replay it for repetitive tasks. Choose the speed, repeat count and start delay for each run.'],
 YouTubeDownloader:['Chọn từng video trong danh sách phát để lưu dưới dạng MP4 hoặc chỉ lấy phần âm thanh MP3. Ứng dụng chạy trực tiếp từ tệp EXE và có tiện ích đi kèm cho Chrome và Edge.','Select individual playlist entries to save as MP4 video or MP3 audio. The Windows app runs from a single EXE and has a companion extension for Chrome and Edge.']
};
const notes={
 GoViet:[
  ['Gõ thử trước khi bật','Try it first','Mở Gõ thử, chọn Telex hoặc VNI và viết vài dòng. Khi đã quen tay, bật Bộ gõ để dùng trong các ứng dụng khác. Gõ Việt xử lý văn bản ngay trên máy.','Open Gõ thử and type a few lines in Telex or VNI. Turn on Bộ gõ when you’re ready to type in other apps. Text processing happens on your PC.'],
  ['Viết xen kẽ hai ngôn ngữ','Mix Vietnamese and English','Trong Telex, gõ file.exxe để được file.exe. Theo thiết lập mặc định, nhấn Esc trước dấu cách để lấy lại chuỗi phím vừa gõ.','In Telex, type file.exxe to get file.exe. With the default settings, press Esc before the next space to restore your original keystrokes.'],
  ['Cụm từ dùng thường xuyên','Text shortcuts','Trong Gõ tắt, tạo một từ viết tắt cho chữ ký hoặc câu trả lời bạn thường dùng.','Use Gõ tắt to turn a short alias into a signature or a reply you use often.']
 ],
 ScreenShotTool:[
  ['Chọn vùng chụp','Choose a region','Nhấn Alt + X rồi bấm vào khung đang sáng hoặc kéo chuột để chọn một vùng. Ảnh được sao chép ngay và lưu trong Ảnh gần đây.','Press Alt + X and click the highlighted area or drag to define a region. The capture goes to your clipboard and your recent images.'],
  ['Gửi hướng dẫn bằng ảnh','Explain a step','Từ thông báo, chọn Chỉnh sửa để đánh dấu nút cần bấm bằng mũi tên, tô sáng một dòng hoặc thêm chú thích. Nhấn Ctrl + C để sao chép rồi Ctrl + V để dán vào cuộc trò chuyện.','Choose Edit in the notification. Draw an arrow to a button, highlight a line or add a label. Press Ctrl + C to copy, then Ctrl + V to paste into a conversation.'],
  ['Giữ ảnh để đối chiếu','Keep a reference handy','Chọn Ghim để giữ ảnh trên màn hình khi đổi cửa sổ. Nếu cần lưu bản đã chỉnh sửa, nhấn Ctrl + S trước khi đóng.','Pin the capture to keep it visible while switching windows. Press Ctrl + S before closing the editor to save your changes.']
 ],
 TaskbarWidget:[
  ['Chọn chỉ số cần xem','Choose your readings','Nhấp phải vào dải chỉ số để mở Overview. Bấm biểu tượng con mắt cạnh từng mục để chỉ giữ lại những số liệu bạn muốn xem thường xuyên.','Right-click the strip to open Overview. Use the eye beside each reading to choose what stays on your taskbar.'],
  ['Sắp xếp thanh tác vụ','Arrange the two strips','Trong System và Bluetooth, bạn có thể đặt tải CPU, GPU và RAM ở một bên, pin tai nghe hoặc chuột tương thích ở bên còn lại.','Use System and Bluetooth to put CPU, GPU and memory readings on one side and battery levels for supported headphones or mice on the other.'],
  ['Chu kỳ cập nhật','Refresh intervals','Mặc định, ứng dụng đọc chỉ số hệ thống mỗi 2 giây và pin mỗi 60 giây. Bạn có thể đổi riêng hai khoảng này.','System readings refresh every 2 seconds by default and battery levels every 60 seconds. You can adjust the intervals independently.']
 ],
 AutoClickTool:[
  ['Ghi một lần','Record a sequence','Chọn Ghi mới rồi thực hiện các bước cần lặp lại. Nhấn F12 để dừng ghi và lưu kịch bản thành tệp JSON.','Select Ghi mới to start recording, perform the steps once, then press F12 to stop and save the sequence as a JSON file.'],
  ['Chạy thử một vòng','Test a single pass','Đặt tốc độ 0,5× và một vòng lặp. Thêm vài giây chờ để chuyển sang cửa sổ đích sau khi bấm Chạy kịch bản.','Set playback to 0.5× for one pass. Add a short delay so you can switch to the target window after starting playback.'],
  ['Điều khiển khi phát','Control playback','Khi đã kiểm tra vị trí bấm, bạn có thể đổi sang tốc độ 1× hoặc 2×. Nhấn F11 để dừng phát bất cứ lúc nào.','Once the clicks land where you expect, switch to 1× or 2× speed. Press F11 at any time to stop playback.']
 ],
 YouTubeDownloader:[
  ['Chọn nội dung','Choose what to save','Dán liên kết đến video của bạn hoặc nội dung bạn được phép tải. Với danh sách phát, đánh dấu từng video cần lưu và theo dõi tiến độ riêng của từng mục.','Paste a link to your own video or one you have permission to download. For a playlist, select individual entries and follow each item’s progress.'],
  ['Định dạng và thư mục','Format and destination','Chọn MP4 để giữ hình và tiếng hoặc MP3 nếu chỉ cần âm thanh. Kiểm tra thư mục đích trước khi bắt đầu.','Choose MP4 for video with sound or MP3 for audio only. Check the destination folder before you start.'],
  ['Tra cứu ngay trong ứng dụng','Search the built-in guide','Nhấn F1 rồi Ctrl + F để tìm hướng dẫn có ảnh, kể cả khi đang tải. Bạn có thể tra cứu khi ngoại tuyến.','Press F1, then Ctrl + F to search the illustrated guide while a download is running. The guide is also available offline.']
 ],
 'game.png':[
  ['Ca đầu tiên','Your first shift','Trên điện thoại, chạm lời gọi món của khách để xem phiếu. Chọn ly vừa, cốt trà chanh và đá viên ở Bàn chuẩn bị. Bấm Rót trà rồi chọn Phục vụ khi khay đã đủ món.','On mobile, tap the customer’s speech bubble to see the ticket. Pick the medium cup, lemon tea concentrate and ice at the prep station. Pour the drink, then serve the complete tray.'],
  ['Canh lúc gắp xiên','Timing the skewers','Bạn có thể gắp xiên bất cứ lúc nào. Gắp khi kim vào vùng vàng và giao đúng đơn để nhận thêm tiền boa.','Lift the skewer whenever you like. For a tip, lift it in the yellow zone and serve the correct order.'],
  ['Sau giờ cao điểm','Between rushes','Ghé Kho hàng để bổ sung nguyên liệu và xem mục tiêu trong Nhật ký tiệm. Qua từng ca, bạn sẽ mở thêm trà tắc, bò viên, tôm viên và cá nhỏ chiên giòn.','Restock ingredients and check the shop journal for goals. Later shifts unlock kumquat tea, beef balls, shrimp balls and crispy little fish.'],
  ['Chơi tiếp vào lần sau','Pick up where you left off','Dùng cảm ứng trên điện thoại hoặc chuột và bàn phím trên máy tính. Tiệm tự lưu nếu trình duyệt cho phép lưu dữ liệu. Mở lại cùng địa chỉ trên cùng trình duyệt để chơi tiếp.','Play by touch on a phone or with a mouse and keyboard on desktop. Progress saves locally when browser storage is available. Return to the same address in the same browser to continue.']
 ],
 'deskbuddy-r10.png':[
  ['Vỏ in 3D','Enclosure design','Mình thiết kế vỏ R10 màu vàng với mặt trước màu đen và đế GOFA tháo nhanh. Ăng-ten trang trí gắn bằng hai nam châm Ø5 × 2 mm. Khớp chữ D giữ ăng-ten đúng hướng.','I designed the yellow R10 enclosure with a black front panel and a quick-release GOFA dock. Two 5 × 2 mm magnets hold the decorative antenna in place. A D-shaped joint keeps it aligned.'],
  ['Tại bàn làm việc','At your desk','Vuốt giữa năm màn hình để xem chất lượng không khí, bật đèn hoặc bắt đầu một phiên tập trung. Bạn cũng có thể đặt lời nhắc nghỉ mắt và ghi số cốc nước đã uống.','Swipe between five screens to check air quality, turn on a light or start a focus session. You can also set eye break reminders and track how much water you drink.'],
  ['Điều khiển nhạc','Music controls','Khi Nest Mini phát nhạc qua Google Cast trên cùng mạng Wi-Fi, tên bài hiện phía trên đồng hồ. Chạm vào tên bài để phát, tạm dừng, chỉnh âm lượng hoặc chuyển bài nếu ứng dụng hỗ trợ.','When a Nest Mini on the same Wi-Fi network plays music via Google Cast, the track title appears above the clock. Tap it to play, pause, adjust the volume or skip tracks in supported apps.'],
  ['Theo dõi bản in','Monitor a print','DeskBuddy kết nối với Klipper qua Moonraker để hiển thị lớp đang in, nhiệt độ và thời gian còn lại. Bạn có thể tạm dừng hoặc tiếp tục ngay trên màn hình cảm ứng.','DeskBuddy connects to Klipper through Moonraker to show layer number, temperatures and time remaining. Pause or resume a print from the touchscreen.'],
  ['Phần cứng và giao diện','Hardware and interface','Firmware dùng LVGL trên ESP32 CYD JC2432W328C với màn hình 320 × 240. Khi chuyển sang GOFA, thiết bị nhận chỉ dẫn đường từ điện thoại qua Bluetooth LE.','The firmware uses LVGL on an ESP32 CYD JC2432W328C with a 320 × 240 display. GOFA mode receives navigation cues from a phone over Bluetooth LE.']
 ],
 'mini-ruler.png':[
  ['Kích thước lắp ráp','Assembled dimensions','Vỏ 35 × 35 × 11,4 mm chứa thước cuộn dài 1 m. Lỗ ở góc vỏ dùng để luồn khoen móc khóa.','The 35 × 35 × 11.4 mm case holds a 1 m tape. A hole in the corner takes a key ring.'],
  ['Liên kết nắp và thân','How the lid fits','Nắp V3 có hai trụ Ø5,00 mm với lỗ mồi Ø1,70 mm. Hai bệ Ø5,20 mm trên thân V6 định vị trụ trước khi siết hai vít M2 × 6.','The V3 lid has two 5.00 mm diameter bosses with 1.70 mm pilot holes. The matching 5.20 mm seats in the V6 body locate the bosses before the two M2 × 6 screws are tightened.'],
  ['Tận dụng nắp đã in','Reuse an existing lid','Nếu đã có nắp V3, bạn chỉ cần in thân V6. Video cho thấy vị trí hai trụ khi nắp tách khỏi thân.','If you already have the V3 lid, print only the V6 body. The video shows where the two bosses sit as the lid lifts off.']
 ]
};
function detailNotes(key){
 const title=key==='game.png'?['Cách chơi','How to play']:key==='mini-ruler.png'?['Thiết kế và lắp ráp','Design and assembly']:key.startsWith('deskbuddy-')?['Tính năng DeskBuddy','DeskBuddy features']:['Hướng dẫn nhanh','Quick start'];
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
 const alt=a.repo==='GoViet'?l(['Gõ Việt · Thẻ Gõ thử với giao diện Giáng sinh','Gõ Việt · Typing preview with the Christmas theme']):t('preview')+' '+a.name;
 show('<h2 id="modalTitle">'+a.name+'</h2><div class="meta">'+version(a)+' · Windows x64 · EXE</div><p>'+l(introductions[a.repo])+'</p><div class="actions">'+download(a)+link(a.url+'/releases',t('release'))+'</div><img class="preview" src="assets/'+a.shot+'" alt="'+alt+'">'+detailNotes(a.repo)+link(a.url,t('open')));
}
function projectImage(img,name=''){
 const detail=Boolean(name);
 const image=(file,alt)=>{
  const src=detail?file+(file==='game.png'?'?v=4':''):file.replace(/\.png$/,'.webp');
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
 const meta=desk?'ESP32 · LVGL · v2.8.4':l(sub);
 const action=cta==='play'?'<div class="actions play-game"><a class="download" target="_blank" rel="noopener noreferrer" href="'+url+'">'+t(cta)+svg('ext',16)+'</a></div>':url?link(url,t(cta)):'';
 show('<h2 id="modalTitle">'+name+'</h2><div class="meta">'+meta+'</div><p>'+l(desc)+'</p>'+action+projectImage(img,name)+detailNotes(img));
 if(desk){
  const shortcut=document.createElement('button');
  shortcut.className='external case-link';
  $('#content .external').after(shortcut);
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
const releaseTag=/^v?[0-9]+(?:[.][0-9]+){1,3}$/;
const pending=[];
for(const app of apps){
 let cached;
 try{cached=JSON.parse(getPref('release-'+app.repo))}catch{/* Ignore malformed entries. */}
 const age=Date.now()-cached?.when;
 if(age>=0&&age<7*86400000&&releaseTag.test(cached?.tag)&&typeof cached.hasExe==='boolean'){
  app.version=cached.tag;
  app.missing=!cached.hasExe;
  if(age<3600000)continue;
 }
 pending.push(app);
}
render();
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
