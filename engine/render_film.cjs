// node render_film.cjs <shots.js> <words.json> --stills t,t,..|auto --out dir | --from frame --to frame --out part.mp4 [--fps 30]
// 'auto' = two stills per shot. SOFT=1 forces software rendering when there is no usable GPU.
const fs = require('fs'), path = require('path'), { pathToFileURL } = require('url'), { spawn } = require('child_process');
const [ep, words, ...r] = process.argv.slice(2), arg = k => { const i = r.indexOf('--' + k); return i < 0 ? null : r[i + 1]; };
const { chromium } = require('playwright');
(async () => {
  const gl = process.env.SOFT ? ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] : process.platform === 'win32' ? ['--use-angle=d3d11'] : process.platform === 'darwin' ? ['--use-angle=metal'] : ['--enable-unsafe-swiftshader'];
  const b = await chromium.launch({ args: ['--allow-file-access-from-files', '--ignore-gpu-blocklist', '--enable-gpu', ...gl] });
  const p = await b.newPage({ viewport: { width: 540, height: 960 } }); let bad = 0;
  p.on('pageerror', e => { bad = 1; console.error('[pageerror]', e.message, (e.stack || '').split('\n')[1] || ''); }); p.on('console', m => m.type() === 'error' && console.error('[page]', m.text()));
  await p.addInitScript(w => { window.WORDS = w; }, JSON.parse(fs.readFileSync(words, 'utf8')));
  await p.goto(pathToFileURL(path.join(__dirname, arg('style') === 'wallet' ? 'flat.html' : 'film.html')).href + '?ep=' + encodeURIComponent(pathToFileURL(path.resolve(ep)).href) + (arg('style') ? '&style=' + arg('style') : ''));
  await p.waitForFunction(() => window.readyFlag, null, { timeout: 60000 }); await p.evaluate(() => window.ready);
  const fps = +(arg('fps') || 30), out = arg('out'), t0 = Date.now(); let n = 0;
  if (arg('stills')) { fs.mkdirSync(out, { recursive: true }); let ts = arg('stills').split(',');
    if (arg('stills') === 'auto') { const S = await p.evaluate(() => STARTS), e = JSON.parse(fs.readFileSync(words, 'utf8')).at(-1)[1]; ts = S.flatMap((s, i) => { const d = (S[i + 1] ?? e) - s; return [s + d * .35, s + d * .85]; }); }
    if (arg('part')) { const [k, n] = arg('part').split('/').map(Number); ts = ts.filter((_, i) => i % n === k); }
    for (const t of ts) { try { fs.writeFileSync(path.join(out, `t${(+t).toFixed(2).padStart(7, '0')}.jpg`), Buffer.from(await p.evaluate(t => grab(t), +t), 'base64')); n++; } catch (e) { bad = 1; console.error('FAIL', t, e.message.split('\n').slice(0, 3).join(' ')); } } }
  else { const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', String(fps), '-i', '-', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '17', '-threads', '3', '-pix_fmt', 'yuv420p', '-r', String(fps), out], { stdio: ['pipe', 'inherit', 'inherit'] });
    const done = new Promise((res, rej) => ff.on('close', c => c ? rej(new Error('ffmpeg ' + c)) : res()));
    for (let f = +arg('from'); f < +arg('to'); f++) { const d = Buffer.from(await p.evaluate(t => grab(t), f / fps), 'base64'); if (!ff.stdin.write(d)) await new Promise(r => ff.stdin.once('drain', r)); if (++n % 150 === 0) console.log(n, ((Date.now() - t0) / n).toFixed(0) + 'ms/f'); }
    ff.stdin.end(); await done; }
  console.log('done', n, 'frames', ((Date.now() - t0) / Math.max(1, n)).toFixed(0) + ' ms/frame', out); await b.close(); process.exit(bad);
})().catch(e => { console.error(e); process.exit(1); });
