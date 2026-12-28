"""Encode the five catalog previews. Keep the original PNGs for zoom."""
from pathlib import Path
from hashlib import sha256
import json

assets = Path('assets')
manifest = Path('.github/previews.json')
hashes = json.loads(manifest.read_text()) if manifest.exists() else {}
folder = assets / 'preview'
folder.mkdir(exist_ok=True)
for key in ['go','shot','task','click','video']:
    src = assets / (key + '.png')
    digest = sha256(src.read_bytes()).hexdigest()[:10]
    if hashes.get(key) == digest and all((folder / (key + ext)).exists() for ext in ['.webp','-sm.webp']):
        continue
    from PIL import Image
    with Image.open(src) as img:
        for suffix, size, quality in [('.webp', (800, 600), 83), ('-sm.webp', (128, 96), 75)]:
            preview = img.copy()
            preview.thumbnail(size, Image.Resampling.LANCZOS)
            preview.save(folder / (key + suffix), quality=quality, method=6)
    hashes[key] = digest
manifest.write_text(json.dumps(hashes, indent=2) + '\n')
