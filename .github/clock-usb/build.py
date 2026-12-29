"""Build the USB variant from pinned public source files in a fresh directory."""
from pathlib import Path
from subprocess import check_output, run
import hashlib
import shutil
import sys
import tempfile

pinned = 'dfab485ccb934a05953af791da209d9d55721b3a'
here = Path(__file__).resolve().parent
source, dest = Path(sys.argv[1]).resolve(), Path(sys.argv[2]).resolve()
dest.mkdir(parents=True, exist_ok=True)

with tempfile.TemporaryDirectory() as folder:
    root = Path(folder)
    src = root / 'ClockC3'
    src.mkdir()
    for name in ('ClockC3.ino', 'Timing.h', 'Display.h', 'Config.h', 'platformio.ini'):
        relative = name if name.endswith('.ini') else 'ClockC3/' + name
        code = check_output(['git', '-C', str(source), 'show', pinned + ':' + relative]).decode()
        if name == 'Config.h':
            code = '#pragma once\n#include "WebWifi.h"\n' + code[code.index('#ifndef CLOCK_LIGHT_ONLY'):]
        if name == 'ClockC3.ino':
            code = code.replace('  panel::begin();', '  loadWebWifi();\n  panel::begin();')
        if name == 'platformio.ini':
            code = code.replace('[env:aaa]', '[env:aaa]\nboard_build.partitions = partitions.csv\nextra_scripts = pre:paths.py')
        (root / relative).write_text(code, encoding='utf8')
    # Do not embed local Arduino core paths in assertion strings.
    (root / 'paths.py').write_text(
        'Import("env")\n'
        'core = env.PioPlatform().get_package_dir("framework-arduinoespressif32")\n'
        'env.Append(CCFLAGS=["-ffile-prefix-map=" + core + "=arduino"])\n', encoding='utf8')
    shutil.copyfile(here / 'WebWifi.h', src / 'WebWifi.h')
    shutil.copyfile(here / 'partitions.csv', root / 'partitions.csv')
    run([sys.executable, '-m', 'platformio', 'run', '-e', 'aaa'], cwd=root, check=True)
    for name in ('bootloader.bin', 'partitions.bin', 'firmware.bin'):
        data = (root / '.pio/build/aaa' / name).read_bytes()
        print(name, len(data), hashlib.sha256(data).hexdigest())
        (dest / name).write_bytes(data)
