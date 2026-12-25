#!/usr/bin/env python3
"""transcribe.py <episode dir> [script.txt] [--lang en] [--model small]
Writes words.json ([start, end, word] per word) from vo.mp3 and prints every sentence with its time.
With a script it also prints where the voice and the script differ. Needs: pip install faster-whisper"""
import argparse, difflib, json, re, subprocess
from concurrent.futures import ThreadPoolExecutor
import numpy as np
from faster_whisper import WhisperModel
a = argparse.ArgumentParser(); a.add_argument('ep'); a.add_argument('script', nargs='?'); a.add_argument('--lang', default='en'); a.add_argument('--model', default='small'); a = a.parse_args()
vo = f'{a.ep}/vo.mp3'; SR = 16000
A = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', vo, '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True, check=True).stdout, np.float32); D = len(A) / SR
e = subprocess.run(['ffmpeg', '-hide_banner', '-i', vo, '-af', 'silencedetect=n=-35dB:d=0.3', '-f', 'null', '-'], capture_output=True, text=True, errors='replace').stderr
mid = [float(b) - float(d) / 2 for b, d in re.findall(r'silence_end: ([\d.]+) \| silence_duration: ([\d.]+)', e)]
n = max(1, round(D / 28)); C = sorted({0.0, D, *(min(mid, key=lambda m: abs(m - D * k / n)) for k in range(1, n) if mid)})  # cut at silences
m = WhisperModel(a.model, device='cpu', compute_type='int8', cpu_threads=3, num_workers=2)
def part(k):
    s, _ = m.transcribe(A[int(C[k] * SR):int(C[k + 1] * SR)], language=a.lang, word_timestamps=True, beam_size=3, condition_on_previous_text=False)
    return [[round(w.start + C[k], 2), round(w.end + C[k], 2), w.word.strip()] for g in s for w in g.words]
with ThreadPoolExecutor(2) as p: W = sum(p.map(part, range(len(C) - 1)), [])
out = []
for w in W:
    if w[0] >= D - .05: continue
    if out and re.match(r'^[,.]\d', w[2]): out[-1][2] += w[2]; out[-1][1] = w[1]  # rejoin "$200 ,000"
    else: out.append(w)
# Whisper often invents a closing line ("Thank you for watching") squeezed into the last instant: drop end sentences faster than anyone speaks
while True:
    i = next((k for k in range(len(out) - 2, -1, -1) if re.search(r'[.?!]$', out[k][2])), None)
    tail = out[i + 1:] if i is not None else []
    if len(tail) < 2 or len(tail) / max(.01, tail[-1][1] - tail[0][0]) < 7: break
    print('dropped invented ending:', ' '.join(w[2] for w in tail)); out = out[:i + 1]
json.dump(out, open(f'{a.ep}/words.json', 'w', encoding='utf8'), ensure_ascii=False)
line = []
for w in out:
    line.append(w)
    if re.search(r'[.?!]$', w[2]): print(f'{line[0][0]:7.2f}  ' + ' '.join(x[2] for x in line)); line = []
if line: print(f'{line[0][0]:7.2f}  ' + ' '.join(x[2] for x in line))
print(f'\n{len(out)} words, {D:.1f} s')
if a.script:
    N = lambda s: re.findall(r"[\w']+", s.lower().replace('’', "'").replace('-', ' '))
    x, y = N(re.sub(r'\[[^\]]*\]', '', open(a.script, encoding='utf8').read())), N(' '.join(w[2] for w in out))
    for t, i, j, k, l in difflib.SequenceMatcher(None, x, y, autojunk=False).get_opcodes():
        if t != 'equal': print('DIFF script:', ' '.join(x[i:j]) or '-', '| heard:', ' '.join(y[k:l]) or '-')
