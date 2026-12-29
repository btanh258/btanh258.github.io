module.exports = ({t, icon, assets}) => `
<template id="usb-template">
 <dialog id="usb-picker" aria-labelledby="usb-title" aria-describedby="usb-note">
  <div class="usb-head">
   <img src="${assets}deskbuddy-r10.webp" width="76" height="76" alt="">
   <div><h2 id="usb-title">${t('Kết nối DeskBuddy','Connect DeskBuddy')}</h2><p>JC2432W328C · ESP32 · 4 MB</p></div>
   <button id="usb-close" aria-label="${t('Đóng','Close')}">${icon('close')}</button>
  </div>
  <div class="usb-body">
   <div class="usb-caption">
    <strong id="usb-label">${t('Cổng đã cấp quyền','Authorized ports')}</strong>
    <button id="usb-refresh">${icon('refresh')}${t('Làm mới','Refresh')}</button>
   </div>
   <div role="radiogroup" aria-labelledby="usb-label" id="usb-ports"></div>
   <p id="usb-empty">${t('Đang tìm cổng…','Checking ports…')}</p>
   <button id="usb-add" hidden>${icon('plus')}${t('Chọn cổng USB khác','Choose another USB port')}</button>
   <div class="usb-hint">${icon('info')}<p id="usb-note" role="status"></p></div>
  </div>
  <div class="usb-foot">
   <button id="usb-back">${t('Hủy','Cancel')}</button>
   <button id="usb-next" class="primary" disabled><span>${t('Kết nối','Connect')}</span>${icon('next')}</button>
  </div>
 </dialog>
</template>`;
