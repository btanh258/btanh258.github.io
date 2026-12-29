const fs = require('node:fs');
const {createHash} = require('node:crypto');

// A USB install also writes the boot chain. Keep this independent of automated OTA news.
const deskTag = 'v2.8.4';
const bootSelection = ['boot_app0.bin', 0xe000, 'f94c5d786a7a8fab06ac5d10e33bf37711a6697636dc037559ea19cc410a17f0'];
const deskParts = [
  ['bootloader.bin', 0x1000, 'f7ec7b7d9026e12dd3616bf79cee0e78974a2605afbc2863fcfb0ac9aeb159d4'],
  ['partitions.bin', 0x8000, '0a8b5720e7b77ff11f1462458c3a509dee79224e5279898f26d6a2e3ae0517b7'],
  bootSelection,
  ['firmware.bin', 0x10000, 'b95dbd96157948c712895f4a8d73479d60f2ec95b62583f101258dbbbccae544']
];
const clockParts = [
  ['../clock-c3/usb/bootloader.bin', 0, '9b2fa5e4af7cf282b2db5ed726b26bcca0aec7946eb3fdacc14444195ba754b3'],
  ['../clock-c3/usb/partitions.bin', 0x8000, 'a389b2b9e699ec7b77108ea281c04abf8560cd1df9aab02c1482a9cd53003fb2'],
  bootSelection,
  ['../clock-c3/usb/firmware.bin', 0x10000, '733874a257c9edc3c9d7a8c16ec84e6ed8f00908c701404ea7f81d4f5345aaa9']
];
const picker = require('./desk-picker.cjs');
const wifi = require('./clock-usb/panel.cjs');
module.exports = ({t, icon, binary, repo, esc, assets, clock}) => {
const product = clock ? 'Clock-C3' : 'DeskBuddy';
const board = clock ? 'ESP32-C3 Super Mini' : 'JC2432W328C · ESP32';
const image = clock ? 'clock-c3.webp' : 'deskbuddy-r10.webp';
const tag = clock ? clock.tag : deskTag;
const parts = clock ? clockParts : deskParts;
const ends = [0x8000, 0x9000, 0x10000, clock ? 0x150000 : 0x1f0000];
for (const [i, [name, address, sha]] of parts.entries()) {
  const data = fs.readFileSync('assets/desk-flash/' + name);
  if (!data.length || address + data.length > ends[i] ||
      createHash('sha256').update(data).digest('hex') !== sha) throw Error('Check USB image ' + name);
}

const mb = fs.statSync('assets/desk-flash/' + parts[3][0]).size / 1e6;
return `
<section class="line" id="install" data-product="${product}" aria-labelledby="flash-title" data-images="${esc(JSON.stringify(parts))}">
  <div>
    <h2 id="flash-title">${t('Nạp qua USB','Install via USB')}</h2>
    <p>${product} ${tag} · ${clock ? "ESP32-C3" : "ESP32"} · 4 MB</p>
    <a href="${repo}/releases/tag/${tag}">${t('Xem bản phát hành','Release notes')} ${icon('external')}</a>
  </div>
  <div class="flash-controls">
    <div id="flash-start"><p><strong>${clock ? t('ESP32-C3 Super Mini · Bản thử nghiệm','ESP32-C3 Super Mini · Pre-release') : 'JC2432W328C · ST7789'}</strong></p>
    ${clock?`<p><strong>${t('Ngắt nguồn pin khỏi chân 3V3 trước khi cắm USB.','Disconnect the battery supply from 3V3 before plugging in USB.')}</strong> ${t('Sau khi kiểm tra bo, bạn sẽ nhập Wi-Fi cho đồng hồ.','Enter your clock’s Wi-Fi details after the board check.')}</p>`:''}
    <p>${t('Dùng Chrome hoặc Edge trên máy tính. Cắm cáp USB truyền dữ liệu và đóng các ứng dụng đang dùng cổng nối tiếp.','Use desktop Chrome or Edge. Connect a USB data cable and close other apps using the serial port.')}</p></div>
    <p id="flash-status" role="status" aria-atomic="true">${icon('warning')}<span>${t('Đang kiểm tra trình duyệt…','Checking browser support…')}</span></p>
    <div id="flash-device" hidden>
      <div class="device-head">
       <img id="usb-uno" src="${assets}desk-flash/uno.jpg" alt="" width="96" height="72" hidden>
       <img id="usb-desk" src="${assets}${image}" alt="" width="74" height="74" hidden>
       <span id="usb-generic">${icon('usb')}</span>
       <div><strong id="usb-name"></strong><p id="usb-id"></p></div>
       <span id="usb-state"></span>
      </div>
      <dl class="usb-spec">
       <div hidden><dt>Chip</dt><dd id="usb-chip"></dd></div>
       <div hidden><dt>${t('Bộ nhớ flash','Flash memory')}</dt><dd id="usb-size"></dd></div>
       <div hidden><dt>${t('Địa chỉ MAC','MAC address')}</dt><dd><span id="usb-mac"></span> <button id="mac-toggle" hidden aria-pressed="false"></button></dd></div>
       <div><dt>${t('Bản firmware USB','Target firmware')}</dt><dd>${product} ${tag}${clock?" USB":""} · ${mb.toLocaleString(t('vi-VN','en-GB'),{maximumFractionDigits:2})} MB</dd></div>
       <div hidden><dt>${t('Tương thích','Compatibility')}</dt><dd id="usb-match">${icon('passed')}<span></span></dd></div>
      </dl>
    </div>
    <progress hidden max="100" value="0" aria-label="${t('Tiến độ nạp','Flash progress')}"></progress>
    <div id="flash-review" hidden>
      ${clock?wifi.network(t):''}
      <p>${clock?t('Bản USB sẽ ghi lại bộ khởi động, bảng phân vùng, vùng chọn bản khởi động, firmware và Wi-Fi. Hãy sao lưu dữ liệu trước khi nạp.','This replaces the bootloader, partition table, boot selection, firmware and Wi-Fi settings. Back up your data first.'):t('Thao tác này ghi lại bootloader, bảng phân vùng, vùng chọn bản khởi động và firmware. Hãy sao lưu cấu hình trước khi nạp.','This replaces the bootloader, partition table, boot selection and firmware. Back up your settings first.')}</p>
      <label><input type="checkbox"> ${clock?t('Tôi đã ngắt nguồn pin, chọn đúng ESP32-C3 Super Mini của Clock-C3 và đồng ý ghi đè.','I disconnected the battery supply, selected my Clock-C3 ESP32-C3 Super Mini and agree to overwrite it.'):t('Tôi đã chọn đúng bo JC2432W328C và đồng ý ghi đè firmware.','I selected the correct JC2432W328C board and agree to overwrite its firmware.')}</label>
    </div>
    <div class="actions">
      <button type="button" class="primary" id="flash-pick" hidden>${icon('usb')}${t('Chọn cổng USB','Choose USB port')}</button>
      <button type="button" class="primary" id="flash-write" hidden disabled>${t('Nạp','Install')} ${tag}</button>
      <button type="button" id="flash-cancel" hidden>${t('Ngắt kết nối','Disconnect')}</button>
      <a id="flash-download" href="${clock?clock.zip:binary}">${icon('download')}${clock?t('Tải trọn bộ ZIP','Download project ZIP'):t('Tải BIN cho Web OTA','Download BIN for Web OTA')}</a>
    </div>
    <details id="flash-history" hidden><summary>${t('Nhật ký nạp','Installation log')}</summary><pre></pre></details>
    ${clock?wifi.help(t,repo,tag,icon):`<details><summary>${t('Đã cài DeskBuddy hoặc không thấy cổng USB?','Already installed DeskBuddy or missing a USB port?')}</summary>
      <p>${t('Để cập nhật qua Wi-Fi, chọn Cài đặt → Cập nhật → Tìm bản mới trên DeskBuddy. Nếu dùng Web OTA, chọn Mở Web OTA rồi làm theo hướng dẫn trên màn hình.','To update over Wi-Fi, choose Settings → Update → Check update on DeskBuddy. For Web OTA, select Open web OTA and follow the on-screen instructions.')}</p>
      <p>${t('Nếu không thấy cổng, thử cáp dữ liệu khác hoặc kiểm tra trình điều khiển USB. Nếu không kết nối được, giữ BOOT, nhấn và thả RESET rồi thả BOOT và thử lại.','If no port appears, try another data cable or check the USB driver. If connection fails, hold BOOT, press and release RESET, then release BOOT and retry.')}</p>
      <a href="${repo}/blob/${tag}/docs/SETUP.md">${t('Hướng dẫn thiết lập','Setup guide')} ${icon('external')}</a>
    </details>`}
    <noscript>${clock?t('Bật JavaScript để nạp USB hoặc tải trọn bộ ZIP.','Enable JavaScript for USB or download the project ZIP.'):t('Bật JavaScript để dùng USB hoặc tải BIN cho Web OTA.','Enable JavaScript for USB or download the BIN for Web OTA.')}</noscript>
  </div>
${picker({t, icon, assets, product, board, image})}
</section>`.replace(/^[ \t]+\n/gm,'');
};
