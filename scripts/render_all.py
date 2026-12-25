# python render_all.py <episode dir> <out.mp4> [workers] [clay|comic|stopmotion|wallet] : renders in resumable parts cut at scene changes, joins them, adds the voice
# Finished parts are kept in <episode>/parts_<style>: delete a part (or the folder) after changing its shots.
import sys,os,re,subprocess,math,time
from concurrent.futures import ThreadPoolExecutor
ep,out=sys.argv[1:3]; wk=int(sys.argv[3]) if len(sys.argv)>3 else 2; style=sys.argv[4] if len(sys.argv)>4 else 'clay'; here=os.path.join(os.path.dirname(os.path.abspath(ep)),'engine'); FPS=30
dur=float(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',f'{ep}/vo.mp3'],capture_output=True,text=True).stdout); N=math.ceil(dur*FPS)
T=[float(x) for x in re.findall(r'^shot\(([\d.]+)',open(f'{ep}/shots.js',encoding='utf8').read(),re.M)]; B=[math.ceil(t*FPS-1e-6) for t in T]
cuts=[0]
for b in B[1:]:
    if b-cuts[-1]>=300: cuts.append(b)
cuts.append(N); tmp=f'{ep}/parts_{style}'; os.makedirs(tmp,exist_ok=True); t0=time.time()
def one(i):
    a,b=cuts[i],cuts[i+1]; f=f'{tmp}/{a:05d}.mp4'
    if os.path.exists(f): return
    r=subprocess.run(['node',f'{here}/render_film.cjs',f'{ep}/shots.js',f'{ep}/words.json','--from',str(a),'--to',str(b),'--out',f+'.tmp.mp4','--style',style],capture_output=True,text=True)
    if r.returncode: raise SystemExit(f'part {a} failed\n{r.stdout[-300:]}{r.stderr[-600:]}')
    os.replace(f+'.tmp.mp4',f); print(f'{a}-{b}',r.stdout.strip().splitlines()[-1][:40],f'{time.time()-t0:.0f}s',flush=True)
with ThreadPoolExecutor(wk) as p: list(p.map(one,range(len(cuts)-1)))
open(f'{tmp}/list.txt','w').write(''.join(f"file '{a:05d}.mp4'\n" for a in cuts[:-1]))
subprocess.run(['ffmpeg','-v','error','-y','-f','concat','-safe','0','-i',f'{tmp}/list.txt','-i',f'{ep}/vo.mp3','-map','0:v','-map','1:a','-c:v','copy','-af','loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000','-c:a','aac','-b:a','192k','-movflags','+faststart',out],check=True)
print('wrote',out,N,'frames',f'{time.time()-t0:.0f}s')
