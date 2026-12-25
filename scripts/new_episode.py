#!/usr/bin/env python3
"""new_episode.py <project dir> <episode name> [voice.mp3] [wallet]
Creates <project>/engine (shared) and <project>/<episode>/ with a starter shots.js (add 'wallet' for the wallet style). Safe to re-run: never overwrites an episode."""
import sys, shutil, subprocess
from pathlib import Path
sk = Path(__file__).resolve().parent.parent; wallet = 'wallet' in sys.argv[3:]; av = [a for a in sys.argv if a != 'wallet' or a in sys.argv[1:3]]; pr = Path(sys.argv[1]).resolve(); ep = pr / sys.argv[2]
for tool in ('node', 'npm', 'ffmpeg', 'ffprobe'):
    if not shutil.which(tool): sys.exit(f'Missing: {tool}. Install Node.js 18+ and ffmpeg first.')
en = pr / 'engine'
if not en.exists(): shutil.copytree(sk / 'engine', en, ignore=shutil.ignore_patterns('node_modules'))
if not (en / 'node_modules' / 'three').exists():
    subprocess.run([shutil.which('npm'), 'install', '--no-audit', '--no-fund'], cwd=en, check=True)
    subprocess.run([shutil.which('npx'), 'playwright', 'install', 'chromium'], cwd=en, check=True)
ep.mkdir(parents=True, exist_ok=True)
if not (ep / 'shots.js').exists(): shutil.copy(sk / 'examples' / ('demo-wallet' if wallet else 'demo') / 'shots.js', ep / 'shots.js')
if len(av) > 3: shutil.copy(av[3], ep / 'vo.mp3')
print('ready:', ep)
