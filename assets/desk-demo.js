// Browser simulation. No requests or commands are sent to physical devices.
function createDeskDemo(root,vi){
 const t=(vn,en)=>vi?vn:en;
 const modes=[t('Thiết bị','Devices'),t('Máy in 3D','3D printer'),t('Trang chủ','Home'),t('Làm việc','Focus'),t('Cài đặt','Settings')];
 const icons=[
  'M9 18h6M10 21h4M8 15c0-3-3-3-3-7a7 7 0 0 1 14 0c0 4-3 4-3 7Z',
  'M4 20V3h16v17M2 21h20M5 7h14M10 7v4l2 2 2-2V7M8 18v-2h8v2',
  'M2 11 12 3l10 8M5 10v11h5v-7h4v7h5V10',
  'M3 4h18v13H3zM12 17v4M8 21h8',
  'M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2M19 12a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0'
 ];
 const icon=i=>'<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+icons[i]+'"/></svg>';
 const tabs=modes.map((title,i)=>'<button data-do="tab'+i+'" title="'+title+'" aria-label="'+title+'">'+icon(i)+'</button>').join('');
 root.innerHTML='<div class="db-stage"><div class="db-case"><div class="db-screen"><div class="db-body"></div><div class="db-tabs">'+tabs+'</div></div></div></div><div class="db-tip" aria-live="polite"></div><div class="db-note">'+t('Bản mô phỏng trên web. Dữ liệu mẫu, không kết nối thiết bị thật.','Web simulation with sample data. No device connection.')+'</div>';
 const get=sel=>root.querySelector(sel);
 const screen=get('.db-screen'),body=get('.db-body');
 const devices=[t('Phòng ngủ','Bedroom'),t('Bể cạn','Terrarium'),t('Bể cá','Aquarium'),t('Ổ cắm i7','i7 socket')];
 const on=[false,true,false,true];
 const weather=[[27,t('Có mây','Cloudy'),34],[31,t('Trời nắng','Sunny'),47],[24,t('Mưa nhẹ','Light rain'),22]];
 let tab=2,sky=0,dark=document.documentElement.dataset.theme==='dark',water=0;
 let work=0,running=false,layer=128,printing=true,details=false;
 let duration=25*60000,left=duration,counting=false;
 let timer,last=Date.now();
 const pad=n=>String(n).padStart(2,'0');
 const clock=new Intl.DateTimeFormat(vi?'vi-VN':'en-GB',{hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
 const calendar=new Intl.DateTimeFormat(vi?'vi-VN':'en-GB',{weekday:'short',day:'2-digit',month:'2-digit'});
 const action=(key,text,style='')=>'<button class="'+style+'" data-do="'+key+'">'+text+'</button>';
 const big=(key,value='')=>'<span class="db-big" data-value="'+key+'">'+value+'</span>';
 function draw(){
  screen.classList.toggle('db-dark',dark);
  root.querySelectorAll('.db-tabs button').forEach((b,i)=>b.setAttribute('aria-pressed',i===tab));
  body.className='db-body db-page-'+tab;
  let hint;
  if(tab===2){
   const [deg,label,aqi]=weather[sky];
   const cloud='<svg width="52" height="40" viewBox="0 0 52 40" aria-hidden="true"><circle cx="21" cy="16" r="14" fill="#f6ac00"/>'+
    (sky===1?'':'<path d="M15 34a9 9 0 0 1 1-18 12 12 0 0 1 23 2 8 8 0 0 1 0 16Z" fill="'+(sky===0?'#85c9fa':'#819ab4')+'"/>')+
    (sky===2?'<path d="m21 33-3 6m12-6-3 6m12-6-3 6" stroke="#3286d4" stroke-width="3"/>':'')+'</svg>';
   body.innerHTML=action('timer',big('clock')+'<span data-value="date"></span><span>'+t('Hẹn giờ','Timer')+'</span>','db-tile')+
    action('weather',cloud+big('temp',deg+'°C')+label+'<span class="db-aqi">AQI '+aqi+' · '+t('Tốt','Good')+'</span>','db-tile');
   hint=t('Chạm đồng hồ để hẹn giờ. Vuốt ngang hoặc chọn một biểu tượng bên dưới để đổi màn hình.','Tap the clock to set a timer. Swipe or select an icon below to switch screens.');
  }else if(tab===0){
   body.innerHTML=devices.map((name,i)=>action('device'+i,name+'<span class="db-switch">'+(on[i]?t('Bật','On'):t('Tắt','Off'))+'</span>',on[i]?'db-on':'')).join('');
   hint=t('Chạm từng công tắc để bật hoặc tắt thiết bị mẫu.','Tap a switch to toggle a sample device.');
  }else if(tab===1){
   body.innerHTML='<div class="db-line"><span data-value="state"></span>'+big('percent')+'</div><div class="db-line"><span data-value="layer"></span><span data-value="remaining"></span></div><progress max="200"></progress><div class="db-line">'+action('details',details?t('Quay lại','Back'):t('Chi tiết','Details'))+action('print','','db-primary')+'</div>';
   hint=t('Bản in mô phỏng chạy nhanh với tốc độ một lớp mỗi giây.','The simulated print advances one layer per second.');
  }else if(tab===3){
   body.innerHTML='<div class="db-line">'+big('work')+'<span>'+water+'/8 '+t('cốc','cups')+'</span></div><div>'+t('Phiên làm việc','Focus session')+'</div><div class="db-line">'+action('work',running?t('Tạm dừng','Pause'):work?t('Tiếp tục','Resume'):t('Bắt đầu','Start'),'db-primary')+action('water',water===8?t('Đủ 8 cốc','8 cups ✓'):t('+1 cốc','+1 cup'),'db-water')+'</div>'+action('reset',t('Đặt lại phiên','Reset session'));
   get('[data-do="water"]').disabled=water===8;
   hint=t('Đồng hồ vẫn chạy khi bạn chuyển màn hình. Chạm +1 cốc sau mỗi lần uống nước.','The clock keeps running as you switch screens. Tap +1 cup after each drink.');
  }else if(tab===5){
   body.innerHTML='<div class="db-line">'+t('Hẹn giờ','Timer')+big('timer')+'</div><div class="db-line">'+[1,5,25].map(n=>action('minutes'+n,n+t(' phút',' min'),duration===n*60000?'db-primary':'')).join('')+'</div><div class="db-line">'+action('cancel',t('Đặt lại','Reset'))+action('count','','db-primary')+'</div>';
   hint=t('Chọn số phút để đặt lại thời gian đếm ngược.','Choose a duration to reset the countdown.');
  }else{
   body.innerHTML='<div>'+modes[4]+'</div>'+action('theme',dark?t('Chuyển sang sáng','Use light mode'):t('Chuyển sang tối','Use dark mode'),'db-primary')+action('resetAll',t('Khôi phục bản demo','Reset demo'));
   hint=t('Cài đặt chỉ áp dụng cho bản demo đang mở.','Changes apply only to this demo.');
  }
  get('.db-tip').textContent=hint;
  update();
 }
 function update(){
  const now=Date.now();
  if(running)work+=now-last;
  if(counting){
   left=Math.max(0,left-(now-last));
   if(!left){counting=false;get('.db-tip').textContent=t('Đã hết giờ.','Time’s up.')}
  }
  if(printing)layer=Math.min(200,layer+(now-last)/1000);
  last=now;
  const set=(key,s)=>get('[data-value="'+key+'"]').textContent=s;
  if(tab===2){
   set('clock',clock.format(now));set('date',calendar.format(now));
  }else if(tab===1){
   const n=Math.floor(layer),done=n===200;
   set('state',done?t('Hoàn tất','Finished'):printing?t('Đang in','Printing'):t('Tạm dừng','Paused'));
   set('percent',Math.floor(n/2)+'%');
   set('layer',details?t('Đầu in 210°C','Nozzle 210°C'):t('Lớp ','Layer ')+n+'/200');
   set('remaining',details?t('Bàn in 60°C','Bed 60°C'):t('Còn ','Left ')+(200-n)+'s');
   get('progress').value=n;
   get('[data-do="print"]').textContent=done?t('In lại','Restart'):printing?t('Tạm dừng','Pause'):t('Tiếp tục','Resume');
  }else if(tab===3){
   set('work',pad(Math.floor(work/60000))+':'+pad(Math.floor(work/1000)%60));
  }else if(tab===5){
   const seconds=Math.ceil(left/1000);
   set('timer',pad(Math.floor(seconds/60))+':'+pad(seconds%60));
   get('[data-do=count]').textContent=counting?t('Tạm dừng','Pause'):left&&left<duration?t('Tiếp tục','Resume'):t('Bắt đầu','Start');
  }
 }
 let start;
 screen.addEventListener('touchstart',e=>start=e.touches[0],{passive:true});
 screen.addEventListener('touchend',e=>{
  if(!start||tab===5)return;
  const point=e.changedTouches[0],dx=start.clientX-point.clientX;
  if(Math.abs(dx)>Math.max(38,Math.abs(start.clientY-point.clientY)*1.4)){
   tab=(tab+Math.sign(dx)+5)%5;
   draw();
  }
  start=null;
 },{passive:true});
 root.onclick=e=>{
  const button=e.target.closest('[data-do]');
  if(!button)return;
  update();
  const key=button.dataset.do;
  if(key.startsWith('tab'))tab=Number(key.slice(3));
  if(key.startsWith('minutes')){
   left=duration=Number(key.slice(7))*60000;counting=false;
  }
  if(key.startsWith('device')){
   const i=Number(key.slice(6));on[i]=!on[i];
  }
  switch(key){
   case 'timer':tab=5;break;
   case 'count':if(!left)left=duration;counting=!counting;break;
   case 'cancel':counting=false;left=duration;break;
   case 'theme':dark=!dark;break;
   case 'weather':sky=(sky+1)%weather.length;break;
   case 'details':details=!details;break;
   case 'print':if(layer===200){layer=0;printing=true}else printing=!printing;break;
   case 'work':running=!running;break;
   case 'water':water=Math.min(8,water+1);break;
   case 'reset':water=work=0;running=false;break;
   case 'resetAll':
    left=duration=25*60000;counting=false;
    tab=2;dark=document.documentElement.dataset.theme==='dark';sky=work=water=0;
    running=details=false;printing=true;layer=128;on.splice(0,4,false,true,false,true);
    break;
  }
  draw();
  if(!button.isConnected)(get('[data-do="'+key+'"]:enabled')||get('[data-do="tab'+tab+'"]')||get('[data-do="count"]')).focus({preventScroll:true});
 };
 draw();
 return {setVisible(visible){
  clearInterval(timer);
  if(visible){update();timer=setInterval(update,500)}
 }};
}
