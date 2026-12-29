(() => {
  const section = document.querySelector('#install');
  const el = selector => section.querySelector(selector);
  const pick = el('#flash-pick'), write = el('#flash-write'), cancel = el('#flash-cancel');
  const review = el('#flash-review'), check = el('input'), progress = el('progress');
  const status = el('#flash-status');
  const language = document.documentElement.lang;
  const t = (vi, en) => language === 'en' ? en : vi;
  const assets = new URL('.', document.currentScript.src);
  const images = JSON.parse(section.dataset.images);
  let port = null, busy = false;

  function say(message, state = 'ready') {
    status.textContent = message;
    status.dataset.state = state;
  }
  if (!window.isSecureContext || !/^https?:$/.test(location.protocol)) {
    say(t('Mở trang qua HTTPS hoặc localhost để nạp USB.', 'Open this page over HTTPS or localhost for USB installation.'));
    return;
  }
  if (!navigator.serial?.requestPort) {
    say(t('Trình duyệt này chưa hỗ trợ Web Serial. Bạn vẫn có thể tải tệp BIN để cập nhật qua Wi-Fi.',
          'Web Serial is unavailable here. You can still download the BIN to update over Wi-Fi.'));
    return;
  }

  function reset() {
    port = null;
    check.checked = false;
    pick.hidden = pick.disabled = false;
    write.disabled = write.hidden = review.hidden = cancel.hidden = true;
    progress.hidden = true;
  }
  function beforeExit(event) {
    event.preventDefault();
    event.returnValue = '';
  }
  reset();
  say(t('Chọn cổng để bắt đầu. Chưa có dữ liệu nào được ghi.', 'Choose a port to start. Nothing will be written yet.'));
  check.onchange = () => { write.disabled = !check.checked || busy; };
  cancel.onclick = () => {
    if (busy) return;
    reset();
    say(t('Đã hủy. Chưa ghi dữ liệu.', 'Cancelled. Nothing was written.'));
    pick.focus();
  };
  pick.onclick = async () => {
    if (busy || port) return;
    pick.disabled = true;
    try {
      port = await navigator.serial.requestPort();
      pick.hidden = true;
      review.hidden = write.hidden = cancel.hidden = false;
      say(t('Đã chọn cổng USB. Kiểm tra tên bo in trên mạch.', 'USB port selected. Check the model printed on the board.'));
      check.focus();
    } catch (error) {
      reset();
      if (error.name === 'NotFoundError') say(t('Chưa chọn cổng USB.', 'No USB port selected.'));
      else say(t('Không mở được danh sách cổng. Kiểm tra quyền truy cập cổng nối tiếp.', 'Unable to list ports. Check serial permissions.'), 'error');
    }
  };

  async function loadImage([name, address, sha]) {
    const url = new URL(name, assets);
    url.searchParams.set('sha', sha.slice(0, 12));
    const response = await fetch(url, {redirect:'error', signal:AbortSignal.timeout(60000)});
    if (!response.ok) throw Error(name);
    const data = new Uint8Array(await response.arrayBuffer());
    const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', data));
    const actual = Array.from(digest, b => b.toString(16).padStart(2,'0')).join('');
    if (actual !== sha) throw Error(name);
    return {address, data};
  }

  write.onclick = async () => {
    if (!port || !check.checked || busy) return;
    busy = true;
    review.hidden = write.hidden = cancel.hidden = true;
    progress.hidden = false;
    progress.removeAttribute('value');
    window.addEventListener('beforeunload', beforeExit);
    let transport, loader, phase = 'files', resetNeeded = false;
    try {
      say(t('Đang tải và kiểm tra 4 tệp nạp…', 'Downloading and checking all four images…'));
      const [{ESPLoader, Transport}, fileArray] = await Promise.all([
        import(new URL('esptool-0.8.3.js', assets).href), Promise.all(images.map(loadImage))
      ]);
      phase = 'connect';
      say(t('Đang kiểm tra chip và bộ nhớ flash…', 'Checking chip and flash capacity…'));
      transport = new Transport(port);
      loader = new ESPLoader({transport, baudrate:460800, romBaudrate:115200,
        terminal:{clean(){},write(){},writeLine(){}}});
      await loader.detectChip();
      if (loader.chip?.CHIP_NAME !== 'ESP32' || loader.secureDownloadMode) {
        phase = 'unsupported';
        throw Error(phase);
      }
      resetNeeded = true;
      // Classic ESP32 only. Reject any FLASH_CRYPT_CNT or ABS_DONE flags.
      const crypt = await loader.chip.readEfuse(loader, 0);
      const boot = await loader.chip.readEfuse(loader, 6);
      if (!Number.isInteger(crypt) || !Number.isInteger(boot) || (crypt & 0x07f00000) || (boot & 0x30)) {
        phase = 'protected';
        throw Error(phase);
      }
      await loader.runStub();
      await loader.changeBaud();
      const size = await loader.detectFlashSize();
      if (size !== '4MB') {
        phase = 'unsupported';
        throw Error(phase);
      }

      const lengths = fileArray.map(image => Math.ceil(image.data.length / 4)*4);
      const total = lengths.reduce((a,b) => a+b, 0);
      let previous = -1;
      phase = 'write';
      resetNeeded = false;
      say(t('Đang nạp. Giữ nguyên cáp USB…', 'Installing. Keep USB connected…'));
      await loader.writeFlash({
        fileArray, flashMode:'keep', flashFreq:'keep', flashSize:'keep', eraseAll:false, compress:true,
        reportProgress(index, written) {
          const bytes = lengths.slice(0,index).reduce((sum,n) => sum+n, 0) + written;
          const percent = Math.min(99, Math.floor(bytes*100/total));
          if (previous === percent) return;
          progress.value = previous = percent;
          say(t('Đang nạp ' + percent + '%. Giữ nguyên cáp USB.', 'Installing ' + percent + '%. Keep USB connected.'));
        }
      });
      phase = 'restart';
      progress.value = 100;
      await loader.after('hard_reset');
      say(t('Nạp và kiểm tra xong. Đợi DeskBuddy khởi động lại rồi kiểm tra màn hình.',
            'Written and verified. Wait for DeskBuddy to reboot, then check the display.'), 'done');
    } catch {
      const errors = {
        files:t('Không tải hoặc xác minh được bộ tệp. Chưa ghi dữ liệu. Tải lại trang và thử lại.',
                'The installer could not load or verify its files. Nothing written. Reload and retry.'),
        connect:t('Không kết nối được. Đóng ứng dụng dùng cổng USB, kiểm tra cáp và thử lại với nút BOOT.',
                  'Connection failed. Close other serial apps, check the cable and retry using BOOT.'),
        unsupported:t('Đã dừng trước khi ghi. Chỉ hỗ trợ ESP32 thường với flash 4 MB.',
                      'Stopped before writing. Only classic ESP32 boards with 4 MB flash are supported.'),
        protected:t('Đã dừng trước khi ghi. Không thể xác nhận bo ở chế độ tiêu chuẩn.',
                    'Stopped before writing. Cannot confirm standard boot and flash settings.'),
        write:t('Nạp hoặc kiểm tra thất bại. Firmware có thể chưa đầy đủ. Giữ nguồn và nạp lại từ đầu qua USB.',
                'Write or verification failed. Firmware may be incomplete. Keep power connected and repeat USB installation.'),
        restart:t('Đã ghi và kiểm tra xong. Nhấn RESET trên bo để khởi động.',
                  'Written and verified. Press RESET on the board to start it.')
      };
      say(errors[phase], phase === 'restart' ? 'done' : 'error');
    } finally {
      if (resetNeeded) try { await loader.after('hard_reset'); } catch {}
      if (transport) try { await transport.disconnect(); } catch {}
      window.removeEventListener('beforeunload', beforeExit);
      busy = false;
      reset();
      pick.focus({preventScroll:true});
    }
  };
})();
