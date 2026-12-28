"""Build a dependency-free static distribution from an explicit public allowlist."""
from pathlib import Path
import shutil
from jose.render import build_card

ROOT = Path(__file__).resolve().parent
DIST = ROOT / 'dist'
PAGES = ('index', '404', 'about', 'contact', 'networks', 'privacy', 'services',
         'thanks', 'tools', 'websites', 'work')
FILES = ['access/index.html', 'brief/index.html', 'workspace-privacy/index.html',
         'favicon.svg', 'favicon.ico', 'site.webmanifest', 'robots.txt', 'sitemap.xml',
         'style.css', 'language.js', 'site.js', '_headers', '_redirects']
for prefix in ('', 'es/', 'vi/'):
    FILES.append(prefix + 'messages.js')
    FILES.extend(prefix + page + '.html' for page in PAGES)
if DIST.exists():
    shutil.rmtree(DIST)
DIST.mkdir()
build_card(DIST)
for name in FILES:
    target = DIST / name
    target.parent.mkdir(parents=True, exist_ok=True)
    shutil.copy2(ROOT / name, target)
for source in (ROOT / 'assets').rglob('*'):
    if source.is_file() and source.suffix in {'.css', '.js', '.woff', '.webp', '.avif', '.jpg', '.txt', '.woff2', '.svg', '.png', '.jpeg'}:
        target = DIST / source.relative_to(ROOT)
        target.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(source, target)
files = [p for p in DIST.rglob('*') if p.is_file()]
print(f'Built {len(files)} files, {sum(p.stat().st_size for p in files):,} bytes in dist/')
