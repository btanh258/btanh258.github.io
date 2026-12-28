"""Fetch only approved public release metadata and tag-specific screenshots."""
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timezone
import base64, json, re, subprocess, time, zlib

# Preserve curated screenshots until the next stable release.
apps = {
    'GoViet': ('v2.1.5','go.png','docs/giang-sinh-light.png'),
    'ScreenShotTool': ('v1.8.0','shot.png','docs/images/editor-light.png'),
    'TaskbarWidget': ('v1.3.5','task.png','docs/screenshots/overview-light.png'),
    'AutoClickTool': ('v1.4.2','click.png','docs/screenshots/kich-ban-sang.png'),
    'YouTubeDownloader': ('v3.5.3','video.png','docs/screenshots/video.png'),
}
extra = {'DeskBuddy':'firmware.bin','Tiem_an_vat_cua_Aley':'.zip'}
version = re.compile(r'v?[0-9]+(?:\.[0-9]+){1,3}')

def api(repo, path, optional=False):
    for attempt in range(3):
        p=subprocess.run(['gh','api',f'repos/btanh258/{repo}/{path}'],capture_output=True,timeout=60)
        if not p.returncode:
            return json.loads(p.stdout)
        if optional and b'404' in p.stderr:
            return None
        time.sleep(2**attempt)
    raise RuntimeError(f'GitHub API failed for {repo}/{path}')

def check_png(data):
    if not data.startswith(b'\x89PNG\r\n\x1a\n') or len(data)>1000000:
        return False
    pos=8
    while pos+12<=len(data):
        end=pos+8+int.from_bytes(data[pos:pos+4],'big')
        chunk=data[pos+4:pos+8]
        if end+4>len(data) or zlib.crc32(data[pos+4:end])!=int.from_bytes(data[end:end+4],'big'):
            return False
        if pos==8 and (chunk!=b'IHDR' or any(not 240<=int.from_bytes(data[j:j+4],'big')<=4096 for j in (16,20))):
            return False
        if chunk==b'IEND':return end+4==len(data)
        pos=end+4
    return False

def screenshot(repo,tag):
    pinned,name,default=apps[repo]
    if tag==pinned:return
    for file in ('docs/bta-studio.png',default):
        image=api(repo,f'contents/{file}?ref={tag}',True)
        if not image or image.get('encoding')!='base64':continue
        data=base64.b64decode(image['content'])
        if check_png(data):
            Path('assets',name).write_bytes(data)
            print(repo,'Updated preview from',file)
            return
    print(repo,'Using bundled preview')

def excerpt(body):
    # Plain text only. The HTML builder escapes it again at output.
    body=re.sub(r'!\[[^\]]*\]\([^)]*\)|\[[^\]]*\]\([^)]*\)|https?://\S+','',body or '')
    lines=[]
    for line in body.splitlines():
        if line.strip().startswith(('#','|','<','>','[')):continue
        line=re.sub(r'[*_\x60]+','',line).strip(' -\t')
        if line.startswith(('hoặc ','or ')) or len(line)<22:continue
        if any(x in line.lower() for x in ('sha256','sha-256','tải ','download ','cài đặt bản','onedrive','@','\\')):continue
        lines.append(line)
        if len(' '.join(lines))>210:break
    s=' '.join(lines)
    if len(s)<=215:return s
    end=s.rfind('. ',0,215)
    return s[:end+1] if end>45 else s[:208].rsplit(' ',1)[0]+'…'

def collect(repo):
    items=[]
    page=1
    while True:
        batch=api(repo,f'releases?per_page=100&page={page}')
        items.extend(r for r in batch if not r['draft'] and not r['prerelease'] and r['published_at'])
        if len(batch)<100:break
        page+=1
    items.sort(key=lambda r:r['published_at'],reverse=True)
    current=api(repo,'releases/latest')
    tag=current['tag_name']
    if not version.fullmatch(tag):raise ValueError('Unexpected release tag for '+repo)
    name=extra.get(repo,repo+'.exe')
    binary=next((a for a in current['assets'] if a['name']==name or (name=='.zip' and a['name'].endswith('.zip'))),None)
    extensions=('.bin',) if repo=='DeskBuddy' else ('.exe','.zip','.msi','.7z','.msix')
    downloads=sum(a['download_count'] for r in items for a in r['assets'] if a['name'].lower().endswith(extensions))
    recent=[current]+[r for r in items if r['id']!=current['id'] and version.fullmatch(r['tag_name'])][:2]
    if repo in apps:screenshot(repo,tag)
    print(repo,tag,len(items),downloads)
    return dict(tag=tag,bytes=binary['size'] if binary else None,filename=binary['name'] if binary else None,
                downloads=downloads,releases=[dict(tag=r['tag_name'],date=r['published_at'][:10],note=excerpt(r['body'])) for r in recent])

if __name__=='__main__':
    repos=[*apps,*extra]
    with ThreadPoolExecutor(3) as pool:
        result=dict(zip(repos,pool.map(collect,repos)))
    record=dict(updated=datetime.now(timezone.utc).strftime('%Y-%m-%dT%H:%MZ'),repos=result)
    Path('.github/releases.json').write_text(json.dumps(record,ensure_ascii=False,indent=2)+'\n',encoding='utf8')
