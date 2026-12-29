(() => {
  const section = document.querySelector('#install');
  const el = selector => section.querySelector(selector);
  const pick = el('#flash-pick'), write = el('#flash-write'), cancel = el('#flash-cancel');
  const review = el('#flash-review'), check = el('#flash-review input[type=checkbox]'), progress = el('progress');
  const status = el('#flash-status');
  const language = document.documentElement.lang;
  const t = (vi, en) => language === 'en' ? en : vi;
  const assets = new URL('.', document.currentScript.src);
  const images = JSON.parse(section.dataset.images);
  const product = section.dataset.product;
  const clock = product === 'Clock-C3';
  const target = clock ? 'ESP32-C3' : 'ESP32';
  const ssid = el('#wifi-name'), password = el('#wifi-pass');
  let busy = false;

  function say(message, state = 'ready') {
    status.querySelector('span').textContent = message;
    status.dataset.state = state;
  }
  if (clock ? !ssid || !password || images[0][1] !== 0 : product !== 'DeskBuddy' || images[0][1] !== 0x1000) {
    say(t('Bộ nạp chưa đồng bộ. Vui lòng tải lại trang.', 'Installer mismatch. Please reload the page.'), 'error');
    return;
  }
  if (!window.isSecureContext || !/^https?:$/.test(location.protocol)) {
    say(t('Mở trang qua HTTPS hoặc localhost để nạp USB.', 'Open this page over HTTPS or localhost for USB installation.'));
    return;
  }
  if (!navigator.serial?.requestPort) {
    say(clock ? t('Trình duyệt này chưa hỗ trợ Web Serial. Hãy mở bằng Chrome hoặc Edge trên máy tính, hoặc tải mã nguồn ZIP.', 'Web Serial is unavailable. Use desktop Chrome or Edge, or download the source ZIP.') : t('Trình duyệt này chưa hỗ trợ Web Serial. Bạn vẫn có thể tải tệp BIN để cập nhật qua Wi-Fi.',
          'Web Serial is unavailable here. You can still download the BIN to update over Wi-Fi.'));
    return;
  }

  // The original gallery owns the first dialog in product.js.
  const dialog = el('#usb-template').content.querySelector('dialog').cloneNode(true);
  document.body.append(dialog);
  const ui = selector => dialog.querySelector(selector);
  const next = ui('#usb-next'), add = ui('#usb-add'), ports = ui('#usb-ports');
  const note = ui('#usb-note'), empty = ui('#usb-empty'), refresh = ui('#usb-refresh');
  const device = el('#flash-device'), history = el('#flash-history'), logBox = el('pre');
  const state = el('#usb-state'), match = el('#usb-match'), macToggle = el('#mac-toggle');
  let selected, generation = 0, choosing = false, session = null, mac = '';
  const initial = t('Chọn cổng USB để kiểm tra thiết bị trước khi nạp.', 'Choose a USB port to check the device before installing.');
  say(initial);
  pick.hidden = false;
  const hex = id => id.toString(16).toUpperCase().padStart(4, '0');
  function identify(candidate) {
    const {usbVendorId:vid, usbProductId:pid} = candidate.getInfo();
    if (!Number.isInteger(vid) || !Number.isInteger(pid)) return {
      name:t('Cổng ngoài USB','Non-USB port'), id:'', blocked:true
    };
    const id = hex(vid) + ':' + hex(pid);
    const uno = [0x2341,0x2a03].includes(vid) && [1,0x43].includes(pid);
    const bridge = {'1A86:7523':'CH340', '10C4:EA60':'CP210x','0403:6001':'FT232'}[id];
    const name = uno ? 'Arduino Uno' : id === '303A:1001' ? 'Espressif USB Serial/JTAG' : 'USB Serial' + (bridge ? ' · ' + bridge : '');
    return {id:'USB ' + id, name, uno, blocked:uno};
  }

  function mark(candidate) {
    selected = candidate;
    const info = identify(candidate);
    note.textContent = info.blocked ?
      t('Cổng này không tương thích. Bạn có thể xem thông tin mà không mở cổng.',
        'Incompatible port. You can view its details without opening it.') :
      t('Kết nối có thể khởi động lại bo để đọc thông tin. Chưa ghi firmware.',
        'Connecting may restart the board to read its details. No firmware will be written yet.');
    ui('#usb-next span').textContent = info.blocked ? t('Xem thông tin','View details') : t('Kết nối','Connect');
    next.disabled = false;
  }

  function renderPorts(list, chosen) {
    ports.replaceChildren();
    selected = null;
    const candidates = list.filter(p => identify(p).id || p === chosen);
    if (chosen && !candidates.includes(chosen)) candidates.unshift(chosen);
    ui('#usb-label').textContent = candidates.length ? t('Cổng đã cấp quyền','Authorized ports') : t('Chưa có cổng USB đã cấp quyền','No authorized USB ports');
    empty.hidden = add.hidden = false;
    next.disabled = false;
    if (!candidates.length) {
      add.hidden = true;
      empty.textContent = t(`Cắm ${product} bằng cáp USB truyền dữ liệu. Chọn cổng vừa xuất hiện trong cửa sổ trình duyệt.`,
                            `Connect ${product} using a USB data cable. Select the port that appears in the browser window.`);
      note.textContent = t('Trình duyệt sẽ xin quyền dùng cổng mới. Bạn có thể chọn lại cổng ở đây khi quyền còn hiệu lực.',
                           'Your browser will ask for permission. Authorized ports will appear here while connected.');
      ui('#usb-next span').textContent = t('Chọn cổng USB','Choose USB port');
      return;
    }
    empty.hidden = true;
    next.disabled = true;
    ui('#usb-next span').textContent = t('Kết nối','Connect');
    note.textContent = t(`Chọn cổng của ${product}. Nếu có nhiều cổng giống nhau, hãy rút các thiết bị khác.`,
                         `Select the ${product} port. If several look alike, unplug the other devices.`);
    candidates.forEach((candidate,i) => {
      const info = identify(candidate);
      const label = document.createElement('label'), radio = document.createElement('input');
      const row = document.createElement('span'), title = document.createElement('span'), sub = document.createElement('small');
      radio.type = 'radio';
      radio.name = 'desk-usb';
      radio.checked = candidate === chosen;
      radio.onchange = () => mark(candidate);
      row.className = 'usb-row';
      const icon = pick.querySelector('svg').cloneNode(true);
      if (info.uno) icon.querySelector('path').setAttribute('d',
        'M5 5h14q3 0 3 3v8q0 3-3 3H5q-3 0-3-3V8q0-3 3-3ZM12 12C9 7 5 9 5 12s4 5 7 0 7-3 7 0-4 5-7 0Z');
      title.textContent = info.name;
      const duplicate = candidates.some(other => other !== candidate && identify(other).id === info.id);
      sub.textContent = [info.id, duplicate && t('Vị trí ','List entry ') + (i+1),
        info.blocked && t('Không tương thích','Incompatible')].filter(Boolean).join(' · ');
      title.append(sub);
      row.append(icon,title);
      label.append(radio,row);
      ports.append(label);
    });
    if (chosen) mark(chosen);
  }

  async function updateList(chosen = null) {
    if (!dialog.open || choosing) return;
    const token = ++generation;
    refresh.disabled = next.disabled = true;
    let list = [];
    try { list = await navigator.serial.getPorts(); } catch { /* requestPort remains available */ }
    if (token !== generation || !dialog.open) return;
    refresh.disabled = false;
    renderPorts(list,chosen);
  }
  async function authorize() {
    if (choosing) return;
    choosing = true;
    const token = ++generation;
    refresh.disabled = next.disabled = add.disabled = true;
    let chosen, error;
    try { chosen = await navigator.serial.requestPort(); }
    catch (e) { error = e; }
    choosing = false;
    add.disabled = false;
    if (!dialog.open || token !== generation) return;
    if (chosen) {
      await updateList(chosen);
      if (dialog.open) next.focus();
    } else {
      refresh.disabled = false;
      next.disabled = !selected && empty.hidden;
      note.textContent = error?.name === 'NotFoundError' ? t('Chưa chọn cổng USB.', 'No port selected.') :
        t('Không mở được danh sách cổng. Kiểm tra quyền truy cập cổng nối tiếp.', 'Cannot list ports. Check serial permissions.');
    }
  }
  pick.onclick = () => {
    if (busy || session || choosing) return;
    selected = null;
    ports.replaceChildren();
    add.hidden = true;
    empty.hidden = false;
    empty.textContent = t('Đang tìm cổng…', 'Looking for ports…');
    note.textContent = '';
    dialog.showModal();
    updateList();
  };
  ui('#usb-close').onclick = ui('#usb-back').onclick = () => dialog.close();
  dialog.onclose = () => { ++generation; selected = null; ports.replaceChildren(); };
  refresh.onclick = () => updateList();
  add.onclick = authorize;
  next.onclick = () => {
    if (next.disabled || busy || session) return;
    if (!selected) return authorize();
    const candidate = selected;
    dialog.close();
    inspect(candidate);
  };

  function log(text) {
    const time = new Date().toTimeString().slice(0,8);
    logBox.textContent += (logBox.textContent ? '\n' : '') + time + '  ' + text;
    logBox.scrollTop = logBox.scrollHeight;
  }
  function report(text, kind) { say(text, kind); log(text); }
  function live(text, connected = false) {
    state.textContent = text;
    state.toggleAttribute('data-live', connected);
  }
  function field(id, value = '') {
    const node = el('#usb-' + id);
    node.textContent = value;
    node.closest('.usb-spec > div').hidden = !value;
  }
  function compatibility(outcome) {
    device.dataset.result = outcome;
    const passed = outcome === 'passed';
    const blocked = outcome === 'blocked';
    if (blocked) live(t('Không tương thích','Incompatible'));
    match.parentElement.hidden = blocked || !outcome;
    match.toggleAttribute('data-match',passed);
    match.querySelector('span').textContent = passed ?
      t('Đạt kiểm tra chip và flash','Chip and flash checks passed') : t('Chưa xác minh','Unverified');
    el('#usb-desk').hidden = !passed;
    el('#usb-generic').hidden = passed || !el('#usb-uno').hidden;
  }
  function showMac(reveal = false) {
    macToggle.hidden = !mac;
    field('mac', mac && (reveal ? mac : mac.slice(0,8) + ':••:••:••'));
    macToggle.setAttribute('aria-pressed', String(reveal));
    macToggle.textContent = reveal ? t('Ẩn','Hide') : t('Hiện','Show');
  }
  macToggle.onclick = () => showMac(macToggle.getAttribute('aria-pressed') !== 'true');
  function validNetwork() {
    if (!clock) return true;
    const size = value => new TextEncoder().encode(value).length;
    const okName = ssid.value.length && size(ssid.value) <= 32 && !ssid.value.includes('\0');
    const okPass = size(password.value) >= 8 && size(password.value) <= 63 && !password.value.includes('\0');
    el('#wifi-help').textContent = !okName ? t('Tên Wi-Fi cần từ 1 đến 32 byte.', 'Network name must be 1–32 bytes.') :
      !okPass ? t('Mật khẩu cần từ 8 đến 63 byte.', 'Password must be 8–63 bytes.') : '';
    return okName && okPass;
  }

  // Match WebWifi.h. Never fetch, cache, submit or log this sector.
  function wifiSector() {
    const data = new Uint8Array(4096).fill(255);
    data.fill(0, 0, 108);
    const encoder = new TextEncoder();
    data.set(encoder.encode('C3W1'));
    data.set(encoder.encode(ssid.value), 4);
    data.set(encoder.encode(password.value), 37);
    let crc = 0xffffffff;
    for (const byte of data.subarray(0,104)) {
      crc ^= byte;
      for (let n=0; n<8; n++) crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0);
    }
    new DataView(data.buffer).setUint32(104, ~crc, true);
    return {address:0x290000, data};
  }

  function conceal() {
    if (clock) {
      ssid.value = password.value = '';
      el('#wifi-help').textContent = '';
    }
    check.checked = false;
    write.disabled = write.hidden = review.hidden = cancel.hidden = true;
  }
  function prepare(candidate) {
    const info = identify(candidate);
    history.open = false;
    logBox.textContent = '';
    el('#flash-start').hidden = pick.hidden = progress.hidden = true;
    device.hidden = history.hidden = false;
    mac = '';
    showMac();
    conceal();
    el('#usb-name').textContent = info.name;
    el('#usb-id').textContent = info.id;
    el('#usb-uno').hidden = !info.uno;
    field('chip');
    field('size');
    compatibility('');
    log(info.name + ' ' + info.id);
    return info;
  }

  function beforeExit(event) { event.preventDefault(); event.returnValue = ''; }
  function guard(s) {
    if (s.lost || session !== s) throw Error('Disconnected');
  }
  async function release(s, reset) {
    clearTimeout(s.timeout);
    conceal();
    if (reset && s.detected && !s.lost) {
      try { await s.loader.after('hard_reset'); }
      catch { log(t('Nhấn RESET nếu bo chưa khởi động.', 'Press RESET if the board has not started.')); }
    }
    if (s.transport) {
      try { await s.transport.disconnect(); }
      catch { log(t('Nếu cổng còn bận, hãy rút và cắm lại cáp.', 'If the port stays busy, reconnect the cable.')); }
    }
    session = null;
    window.removeEventListener('beforeunload', beforeExit);
    busy = false;
    pick.hidden = false;
    el('#flash-download').hidden = false;
    mac = '';
    showMac();
    if (device.dataset.result !== 'blocked') live(t('Đã ngắt kết nối','Disconnected'));
  }
  async function disconnect(message, error = false) {
    if (!session || busy) return;
    busy = true;
    await release(session,true);
    device.hidden = true;
    el('#flash-start').hidden = false;
    report(message, error ? 'error' : 'ready');
    pick.focus({preventScroll:true});
  }
  cancel.onclick = () => disconnect(t('Đã ngắt kết nối. Chưa ghi dữ liệu.', 'Disconnected. Nothing written.'));
  function updateReview() {
    const valid = validNetwork();
    write.disabled = !valid || !check.checked || busy || !session?.ready;
  }
  check.onchange = updateReview;
  if (clock) ssid.oninput = password.oninput = () => {
    check.checked = false;
    updateReview();
    if (session?.ready && !busy) waitForReview(session);
  };
  function waitForReview(s) {
    clearTimeout(s.timeout);
    s.timeout = setTimeout(() => {
      if (session === s) disconnect(t('Đã ngắt sau 3 phút chờ. Chưa ghi dữ liệu.',
        'Disconnected after 3 minutes idle. Nothing written.'), false);
    }, 180000);
  }
  navigator.serial.addEventListener('connect', () => { if (dialog.open) updateList(); });
  navigator.serial.addEventListener('disconnect', event => {
    if (dialog.open) updateList();
    if (session && (event.target === session.port || event.port === session.port)) {
      session.lost = true;
      if (!busy) disconnect(t('Cáp USB đã ngắt. Kết nối lại để kiểm tra.', 'USB unplugged. Reconnect to check again.'), true);
    }
  });
  window.addEventListener('pagehide', () => {
    if (session && !busy) disconnect(t('Kết nối đã đóng.', 'Connection closed.'));
  });

  const errors = {
    files:t('Không xác minh được bộ tệp. Chưa ghi dữ liệu. Tải lại trang và thử lại.',
            'Could not verify installer files. Nothing written. Reload and retry.'),
    connect:t('Không kết nối được. Đóng ứng dụng dùng cổng USB, kiểm tra cáp và thử lại với nút BOOT.',
              'Connection failed. Close other serial apps, check the cable and retry using BOOT.'),
    changed:t('Không xác nhận được bo vừa chọn. Chưa ghi dữ liệu. Hãy kết nối lại.',
              'Could not confirm the selected board. Nothing written. Please reconnect.'),
    unsupported:clock ? t('Thiết bị không tương thích. Clock-C3 cần ESP32-C3 với flash 4 MB.',
                        'Incompatible device. Clock-C3 requires an ESP32-C3 with 4 MB flash.') : t('Thiết bị không tương thích. Chỉ hỗ trợ ESP32 thường với flash 4 MB.',
                  'Incompatible device. Only classic ESP32 boards with 4 MB flash are supported.'),
    protected:t('Đã dừng trước khi ghi. Không thể xác nhận bo ở chế độ tiêu chuẩn.',
                'Stopped before writing. Cannot confirm standard boot and flash settings.'),
    write:t('Nạp hoặc kiểm tra thất bại. Firmware có thể chưa đầy đủ. Giữ nguồn và nạp lại từ đầu qua USB.',
            'Write or verification failed. Firmware may be incomplete. Keep power connected and repeat USB installation.'),
    restart:t('Đã ghi và kiểm tra xong. Nhấn RESET trên bo để khởi động.',
              'Written and verified. Press RESET on the board to start it.')
  };

  async function checkProtection(loader) {
    const chip = loader.chip;
    // ESP32-C3 eFuse block 0 REPEAT_DATA1/2/3, or classic ESP32 words 0/6.
    // Reject any flash encryption count, secure boot or secure download flag.
    const flags = clock
      ? [[0x60008834, 7 << 18], [0x60008838, 1 << 20], [0x6000883c, 1 << 5]]
      : [[0, 0x07f00000], [6, 0x30]];
    for (const [offset, mask] of flags) {
      const value = clock ? await loader.readReg(offset) : await chip.readEfuse(loader, offset);
      if (!Number.isInteger(value) || (value & mask)) throw Error('protected');
    }
  }
  async function inspect(candidate) {
    const info = prepare(candidate);
    section.scrollIntoView({block:'start', behavior:'instant'});
    if (info.blocked) {
      compatibility('blocked');
      report(info.uno ?
        t(`Đã nhận diện Arduino Uno qua USB. Hãy chọn bo ${target} của ${product}. Trang chưa mở cổng.`,
          `Arduino Uno detected via USB. Choose the ${product} ${target} board. The port was not opened.`) :
        t(`Hãy chọn cổng USB của ${product}. Trang chưa mở cổng.`,
          `Choose the ${product} USB port. The port was not opened.`), 'error');
      pick.hidden = false;
      return;
    }
    busy = true;
    const s = session = {port:candidate};
    let phase = 'connect';
    live(t('Đang kiểm tra','Checking'));
    report(t('Đang đọc thông tin bo. Giữ nguyên cáp USB…', 'Reading board details. Keep USB connected…'));
    progress.hidden = false;
    progress.removeAttribute('value');
    try {
      const {ESPLoader, Transport} = await import(new URL('esptool-0.8.3.js', assets).href);
      guard(s);
      s.transport = new Transport(candidate);
      const loader = s.loader = new ESPLoader({transport:s.transport, baudrate:460800, romBaudrate:115200,
        terminal:{clean(){},write(){},writeLine(){}}});
      await loader.detectChip();
      guard(s);
      const chip = loader.chip;
      if (chip?.CHIP_NAME) {
        field('chip', chip.CHIP_NAME);
        s.detected = true;
      }
      if (chip?.CHIP_NAME !== target || loader.secureDownloadMode) {
        phase = 'unsupported';
        throw Error(phase);
      }
      phase = 'protected';
      await checkProtection(loader);
      phase = 'connect';
      const model = await chip.getChipDescription(loader);
      field('chip', model || chip.CHIP_NAME);
      log(model || chip.CHIP_NAME);
      const address = await chip.readMac(loader);
      if (!/^([\da-f]{2}:){5}[\da-f]{2}$/i.test(address) || /^(00:){5}00$|^(ff:){5}ff$/i.test(address)) {
        phase = 'changed';
        throw Error(phase);
      }
      mac = address.toUpperCase();
      showMac();
      guard(s);
      await loader.runStub();
      const size = await loader.detectFlashSize();
      guard(s);
      if (size) field('size', size.replace('MB', ' MB'));
      if (size !== '4MB') {
        phase = 'unsupported';
        throw Error(phase);
      }
      compatibility('passed');
      live(t('Đã kết nối','Connected'),true);
      log(target + ' · 4 MB');
      report(clock ? t('Đã kiểm tra chip và flash. Nhập Wi-Fi rồi xác nhận đúng bo Clock-C3.',
                       'Chip and flash checked. Enter Wi-Fi settings and confirm this is your Clock-C3.') : t('Kiểm tra mã JC2432W328C và màn hình ST7789 trên bo trước khi nạp.',
               'Check the JC2432W328C model and ST7789 display before installing.'));
      s.ready = true;
      busy = false;
      progress.hidden = true;
      cancel.hidden = review.hidden = write.hidden = false;
      (clock ? ssid : check).focus({preventScroll:true});
      waitForReview(s);
    } catch {
      progress.hidden = true;
      compatibility(phase === 'unsupported' ? 'blocked' : 'unknown');
      report(errors[phase], 'error');
      await release(s,true);
    }
  }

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
    const s = session;
    if (!s?.ready || s.lost || !check.checked || busy || !validNetwork()) return;
    const network = clock ? wifiSector() : null;
    busy = true;
    clearTimeout(s.timeout);
    conceal();
    el('#flash-download').hidden = true;
    progress.hidden = false;
    progress.removeAttribute('value');
    window.addEventListener('beforeunload', beforeExit);
    let phase = 'files';
    const start = performance.now();
    const elapsed = () => ((performance.now()-start)/1000).toLocaleString(language,{maximumFractionDigits:1}) + t(' giây',' s');
    try {
      report(t('Đang tải và kiểm tra 4 tệp nạp…', 'Downloading and checking all four images…'));
      const fileArray = await Promise.all(images.map(loadImage));
      guard(s);
      log(t('Đã xác minh SHA-256 cho cả 4 tệp.', 'Verified SHA-256 for all four files.'));
      phase = 'connect';
      const loader = s.loader;
      await loader.changeBaud();
      guard(s);
      if (!loader.IS_STUB || loader.chip.CHIP_NAME !== target || loader.secureDownloadMode ||
          await loader.detectFlashSize() !== '4MB') {
        phase = 'unsupported';
        throw Error(phase);
      }
      guard(s);
      phase = 'changed';
      const currentMac = await loader.chip.readMac(loader);
      if (currentMac.toUpperCase() !== mac) throw Error(phase);
      guard(s);
      if (network) {
        phase = 'protected';
        await checkProtection(loader);
        guard(s);
        fileArray.push(network);
      }
      const lengths = fileArray.map(image => Math.ceil(image.data.length / 4)*4);
      const total = lengths.reduce((a,b) => a+b, 0);
      let previous = -1, currentFile = -1;
      phase = 'write';
      section.scrollIntoView({block:'start',behavior:'instant'});
      live(t('Đang nạp','Installing'),true);
      report(t('Đang nạp. Giữ nguyên cáp USB…', 'Installing. Keep USB connected…'));
      await loader.writeFlash({
        fileArray, flashMode:'keep', flashFreq:'keep', flashSize:'keep', eraseAll:false, compress:true,
        reportProgress(index, written) {
          guard(s);
          if (currentFile !== index) {
            const name = images[index]?.[0].split('/').pop() || 'Wi-Fi';
            log(t('Đang ghi ','Writing ') + name + ' · 0x' + fileArray[index].address.toString(16));
            currentFile = index;
          }
          const bytes = lengths.slice(0,index).reduce((sum,n) => sum+n, 0) + written;
          const percent = Math.min(99, Math.floor(bytes*100/total));
          if (previous === percent) return;
          progress.value = previous = percent;
          say(t('Đang nạp ' + percent + '%. Giữ nguyên cáp USB.', 'Installing ' + percent + '%. Keep USB connected.'));
        }
      });
      phase = 'restart';
      progress.value = 100;
      log(clock ? t('Đã ghi và kiểm tra firmware cùng cấu hình Wi-Fi.', 'Firmware and Wi-Fi settings written and verified.') : t('Đã ghi và kiểm tra 4 tệp.', 'All four images written and verified.'));
      await loader.after('hard_reset');
      report(clock ? t('Đã nạp và kiểm tra 100% trong ' + elapsed() + '. Chờ đồng hồ đồng bộ giờ. Nếu chưa chạy, hãy nhấn RESET.',
                       '100% written and verified in ' + elapsed() + '. Wait for time sync. Press RESET if the clock does not start.') : t('Đã nạp và kiểm tra 100% trong ' + elapsed() + '. Đợi DeskBuddy khởi động lại.',
               '100% written and verified in ' + elapsed() + '. Wait for DeskBuddy to restart.'), 'done');
    } catch {
      if (phase !== 'restart') progress.hidden = true;
      if (phase === 'unsupported' || phase === 'changed') {
        compatibility(phase === 'unsupported' ? 'blocked' : 'unknown');
      }
      report(phase === 'restart' ? errors.restart + ' (' + elapsed() + ')' : errors[phase], phase === 'restart' ? 'done' : 'error');
    } finally {
      network?.data.fill(0);
      await release(s, phase !== 'write' && phase !== 'restart');
    }
  };
})();
