exports.network = t => `
  <fieldset id="clock-network">
   <legend>${t('Wi-Fi của đồng hồ','Clock Wi-Fi')}</legend>
   <p>${t('Dùng mạng 2,4 GHz có mật khẩu. Trang chỉ gửi thông tin Wi-Fi qua USB. Mật khẩu được lưu trên bo ở dạng không mã hóa.','Use a password-protected 2.4 GHz network. This page sends Wi-Fi details only over USB. The password is stored unencrypted on the board.')}</p>
   <div class="wifi-fields">
    <label>${t('Tên Wi-Fi','Network name')}<input id="wifi-name" autocomplete="off" autocapitalize="none" spellcheck="false" required aria-describedby="wifi-help"></label>
    <label>${t('Mật khẩu','Password')}<input id="wifi-pass" type="password" autocomplete="new-password" required aria-describedby="wifi-help"></label>
   </div>
   <p id="wifi-help" role="status"></p>
  </fieldset>`;
exports.help = (t,repo,tag,icon) => `
   <details><summary>${t('Không thấy cổng USB hoặc muốn đổi Wi-Fi?','Missing USB port or changing Wi-Fi?')}</summary>
    <p>${t('Khi đồng hồ ngủ, cổng USB có thể biến mất. Giữ BOOT, nhấn rồi thả RESET, sau đó thả BOOT và chọn lại cổng. Nếu đồng hồ chưa chạy sau khi nạp, nhấn RESET.','The USB port can disappear during sleep. Hold BOOT, press and release RESET, then release BOOT and select the port again. Press RESET if the clock does not start after installation.')}</p>
    <p>${t('Để đổi mạng, nạp lại qua USB với thông tin Wi-Fi mới. Bản USB dùng vùng nhớ riêng cho Wi-Fi. Bản mã nguồn trong ZIP dùng PrivateWifi.h.','To change networks, repeat the USB installation with the new credentials. The USB build uses a dedicated Wi-Fi partition. The source ZIP uses PrivateWifi.h.')}</p>
    <a href="${repo}/blob/${tag}/README.md">${t('Hướng dẫn đấu nối và cấp nguồn','Wiring and power guide (VI)')} ${icon('external')}</a>
   </details>`;
