"""Validate paths and publish only the static website, without build tools."""
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urljoin, urlsplit
import shutil
import subprocess
import sys

origin = 'https://btanh258.github.io/'
suffixes = {'.html', '.css', '.js', '.svg', '.webp', '.png', '.woff2', '.ttf', '.ico'}
extra = {'assets/desk-flash/' + part for part in (
    'bootloader.bin', 'partitions.bin', 'boot_app0.bin', 'firmware.bin', 'NOTICE.txt', 'uno.jpg'
)} | {'assets/clock-c3/usb/' + part for part in (
    'bootloader.bin', 'partitions.bin', 'firmware.bin'
)} | {'assets/OFL.txt', 'cv/mini-ruler.mp4',
         'cv/Bach-Tuan-Anh-CV-EN.pdf', 'cv/Bach-Tuan-Anh-CV-VI.pdf'}
files = {'index.html', 'style.css', 'studio.js'}
tracked = subprocess.check_output(['git', 'ls-files', '--', 'assets', 'cv', 'apps', 'projects'], text=True)
for name in tracked.splitlines():
    path = Path(name)
    if (name not in extra and path.suffix not in suffixes) or not path.is_file() or path.is_symlink():
        raise ValueError('Unexpected site file: ' + name)
    files.add(name)

class Check(HTMLParser):
    def __init__(self, name):
        super().__init__()
        self.name = name

    def handle_starttag(self, tag, attrs):
        for key, value in attrs:
            if key not in ('src', 'href', 'poster') or not value:
                continue
            url = urlsplit(urljoin(origin + self.name, value))
            if url.hostname != 'btanh258.github.io' or url.path.startswith('/Tiem_an_vat_cua_Aley/'):
                continue
            path = unquote(url.path[1:]) + ('index.html' if url.path.endswith('/') else '')
            if path not in files:
                raise ValueError(f'{self.name}: missing {path}')

for name in files:
    if name.endswith('.html'):
        parser = Check(name)
        parser.feed(Path(name).read_text(encoding='utf-8'))
        parser.close()
output = Path(sys.argv[1])
output.mkdir(parents=True, exist_ok=False)
for name in sorted(files):
    dest = output / name
    dest.parent.mkdir(parents=True, exist_ok=True)
    shutil.copyfile(name, dest)
print(f'Validated and packaged {len(files)} static files.')
