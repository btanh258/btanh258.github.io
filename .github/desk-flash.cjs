const fs = require('node:fs');
const {createHash} = require('node:crypto');

// A USB install also writes the boot chain. Keep this independent of automated OTA news.
const tag = 'v2.8.4';
const parts = [
  ['bootloader.bin', 0x1000, 'f7ec7b7d9026e12dd3616bf79cee0e78974a2605afbc2863fcfb0ac9aeb159d4'],
  ['partitions.bin', 0x8000, '0a8b5720e7b77ff11f1462458c3a509dee79224e5279898f26d6a2e3ae0517b7'],
  ['boot_app0.bin', 0xe000, 'f94c5d786a7a8fab06ac5d10e33bf37711a6697636dc037559ea19cc410a17f0'],
  ['firmware.bin', 0x10000, 'b95dbd96157948c712895f4a8d73479d60f2ec95b62583f101258dbbbccae544']
];
const ends = [0x8000, 0x9000, 0x10000, 0x1f0000];
for (const [i, [name, address, sha]] of parts.entries()) {
  const data = fs.readFileSync('assets/desk-flash/' + name);
  if (!data.length || address + data.length > ends[i] ||
      createHash('sha256').update(data).digest('hex') !== sha) throw Error('Check USB image ' + name);
}

const picker = require('./desk-picker.cjs');
const mb = fs.statSync('assets/desk-flash/firmware.bin').size / 1e6;
module.exports = ({t, icon, binary, repo, esc, assets}) => `
<section class="line" id="install" aria-labelledby="flash-title" data-images="${esc(JSON.stringify(parts))}">
  <div>
    <h2 id="flash-title">${t('Nạp qua USB','Install via USB')}</h2>
    <p>DeskBuddy ${tag} · ESP32 · 4 MB</p>
    <a href="${repo}/releases/tag/${tag}">${t('Xem bản phát hành','Release notes')} ${icon('external')}</a>
  </div>
  <div class="flash-controls">
    <div id="flash-start"><p><strong>JC2432W328C · ST7789</strong></p>
    <p>${t('Dùng Chrome hoặc Edge trên máy tính. Cắm cáp USB truyền dữ liệu và đóng các ứng dụng đang dùng cổng nối tiếp.','Use desktop Chrome or Edge. Connect a USB data cable and close other apps using the serial port.')}</p></div>
    <p id="flash-status" role="status" aria-atomic="true">${icon('warning')}<span>${t('Đang kiểm tra trình duyệt…','Checking browser support…')}</span></p>
    <div id="flash-device" hidden>
      <div class="device-head">
       <img id="usb-uno" src="${assets}desk-flash/uno.jpg" alt="" width="96" height="72" hidden>
       <img id="usb-desk" src="${assets}deskbuddy-r10.webp" alt="" width="74" height="74" hidden>
       <span id="usb-generic">${icon('usb')}</span>
       <div><strong id="usb-name"></strong><p id="usb-id"></p></div>
       <span id="usb-state"></span>
      </div>
      <dl class="usb-spec">
       <div hidden><dt>Chip</dt><dd id="usb-chip"></dd></div>
       <div hidden><dt>${t('Bộ nhớ flash','Flash memory')}</dt><dd id="usb-size"></dd></div>
       <div hidden><dt>${t('Địa chỉ MAC','MAC address')}</dt><dd><span id="usb-mac"></span> <button id="mac-toggle" hidden aria-pressed="false"></button></dd></div>
       <div><dt>${t('Bản firmware USB','Target firmware')}</dt><dd>DeskBuddy ${tag} · ${mb.toLocaleString(t('vi-VN','en-GB'),{maximumFractionDigits:2})} MB</dd></div>
       <div hidden><dt>${t('Tương thích','Compatibility')}</dt><dd id="usb-match">${icon('passed')}<span></span></dd></div>
      </dl>
    </div>
    <progress hidden max="100" value="0" aria-label="${t('Tiến độ nạp','Flash progress')}"></progress>
    <div id="flash-review" hidden>
      <p>${t('Thao tác này ghi lại bootloader, bảng phân vùng, vùng chọn bản khởi động và firmware. Hãy sao lưu cấu hình trước khi nạp.','This replaces the bootloader, partition table, boot selection and firmware. Back up your settings first.')}</p>
      <label><input type="checkbox"> ${t('Tôi đã chọn đúng bo JC2432W328C và đồng ý ghi đè firmware.','I selected the correct JC2432W328C board and agree to overwrite its firmware.')}</label>
    </div>
    <div class="actions">
      <button type="button" class="primary" id="flash-pick" hidden>${icon('usb')}${t('Chọn cổng USB','Choose USB port')}</button>
      <button type="button" class="primary" id="flash-write" hidden disabled>${t('Nạp','Install')} ${tag}</button>
      <button type="button" id="flash-cancel" hidden>${t('Ngắt kết nối','Disconnect')}</button>
      <a id="flash-download" href="${binary}">${icon('download')}${t('Tải BIN cho Web OTA','Download BIN for Web OTA')}</a>
    </div>
    <details id="flash-history" hidden><summary>${t('Nhật ký nạp','Installation log')}</summary><pre></pre></details>
    <details><summary>${t('Đã cài DeskBuddy hoặc không thấy cổng USB?','Already installed DeskBuddy or missing a USB port?')}</summary>
      <p>${t('Để cập nhật qua Wi-Fi, chọn Cài đặt → Cập nhật → Tìm bản mới trên DeskBuddy. Nếu dùng Web OTA, chọn Mở Web OTA rồi làm theo hướng dẫn trên màn hình.','To update over Wi-Fi, choose Settings → Update → Check update on DeskBuddy. For Web OTA, select Open web OTA and follow the on-screen instructions.')}</p>
      <p>${t('Nếu không thấy cổng, thử cáp dữ liệu khác hoặc kiểm tra trình điều khiển USB. Nếu không kết nối được, giữ BOOT, nhấn và thả RESET rồi thả BOOT và thử lại.','If no port appears, try another data cable or check the USB driver. If connection fails, hold BOOT, press and release RESET, then release BOOT and retry.')}</p>
      <a href="${repo}/blob/${tag}/docs/SETUP.md">${t('Hướng dẫn thiết lập','Setup guide')} ${icon('external')}</a>
    </details>
    <noscript>${t('Bật JavaScript để dùng USB hoặc tải BIN cho Web OTA.','Enable JavaScript for USB or download the BIN for Web OTA.')}</noscript>
  </div>
${picker({t, icon, assets})}
</section>`;
