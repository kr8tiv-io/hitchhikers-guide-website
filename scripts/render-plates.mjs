import { chromium } from 'playwright'
import { spawnSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'

const outDir = '/tmp/plates'
fs.mkdirSync(outDir, { recursive: true })

const html = `<!doctype html>
<html>
<body style="margin:0;background:#000">
<canvas id="c" width="1920" height="1080"></canvas>
<script>
const canvas = document.getElementById('c');
const ctx = canvas.getContext('2d');

function lerp(a, b, t) { return a + (b - a) * t; }

function drawGrid(horizon, floorBottom, vanishX, drift, alpha) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, horizon, 1920, floorBottom - horizon);
  ctx.clip();
  ctx.strokeStyle = 'rgba(120, 132, 148,' + alpha + ')';
  ctx.lineWidth = 1.4;
  const rows = 18;
  for (let i = 1; i <= rows; i++) {
    const t = i / rows;
    const y = horizon + Math.pow(t, 1.55) * (floorBottom - horizon);
    ctx.globalAlpha = 0.18 + t * 0.42;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(1920, y);
    ctx.stroke();
  }
  const cols = 28;
  for (let i = -cols; i <= cols; i++) {
    const xBottom = vanishX + i * 92 + drift;
    ctx.globalAlpha = 0.28;
    ctx.beginPath();
    ctx.moveTo(vanishX + i * 8, horizon);
    ctx.lineTo(xBottom, floorBottom);
    ctx.stroke();
  }
  ctx.restore();
}

window.__hero = (t) => {
  const drift = Math.sin(t * Math.PI * 2) * 10;
  const wall = ctx.createLinearGradient(0, 0, 0, 1080);
  wall.addColorStop(0, '#fbfcfd');
  wall.addColorStop(0.55, '#f4f6f8');
  wall.addColorStop(1, '#e7ebef');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, 1920, 1080);

  const windowGlow = ctx.createRadialGradient(180, 220, 20, 180, 280, 620);
  windowGlow.addColorStop(0, 'rgba(255,255,255,0.95)');
  windowGlow.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = windowGlow;
  ctx.fillRect(0, 0, 900, 900);

  const strip = ctx.createLinearGradient(1680, 0, 1860, 0);
  strip.addColorStop(0, 'rgba(255,255,255,0)');
  strip.addColorStop(0.45, 'rgba(255,255,255,0.95)');
  strip.addColorStop(1, 'rgba(226,232,238,0.2)');
  ctx.fillStyle = strip;
  ctx.fillRect(1640, 40, 240, 700);

  const horizon = 628;
  const floor = ctx.createLinearGradient(0, horizon, 0, 1080);
  floor.addColorStop(0, '#eef1f4');
  floor.addColorStop(0.35, '#e4e8ec');
  floor.addColorStop(1, '#d5dbe1');
  ctx.fillStyle = floor;
  ctx.fillRect(0, horizon, 1920, 1080 - horizon);

  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  ctx.fillRect(0, horizon - 2, 1920, 3);

  drawGrid(horizon, 1120, 980 + drift * 0.2, drift, 0.55);

  const reflect = ctx.createLinearGradient(0, horizon, 0, 1080);
  reflect.addColorStop(0, 'rgba(255,255,255,0.28)');
  reflect.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = reflect;
  ctx.fillRect(0, horizon, 1920, 220);

  const vignette = ctx.createRadialGradient(960, 480, 280, 960, 540, 1100);
  vignette.addColorStop(0, 'rgba(255,255,255,0)');
  vignette.addColorStop(1, 'rgba(186,196,206,0.18)');
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, 1920, 1080);
};

window.__drop = (t) => {
  const pitch = t * 18;
  ctx.fillStyle = '#05070c';
  ctx.fillRect(0, 0, 1920, 1080);

  const horizon = 250 + pitch;
  const floor = ctx.createLinearGradient(0, horizon - 40, 0, 620);
  floor.addColorStop(0, '#f4f6f8');
  floor.addColorStop(0.45, '#d5dbe2');
  floor.addColorStop(1, 'rgba(5,7,12,0)');
  ctx.fillStyle = floor;
  ctx.fillRect(0, 0, 1920, 640);

  drawGrid(horizon, 620, 960, Math.sin(t * Math.PI * 2) * 6, 0.7);

  const fade = ctx.createLinearGradient(0, 280, 0, 760);
  fade.addColorStop(0, 'rgba(5,7,12,0)');
  fade.addColorStop(0.42, 'rgba(5,7,12,0.35)');
  fade.addColorStop(1, '#05070c');
  ctx.fillStyle = fade;
  ctx.fillRect(0, 260, 1920, 820);
};

window.__vortex = (t) => {
  ctx.fillStyle = '#02040a';
  ctx.fillRect(0, 0, 1920, 1080);
  const cx = 960;
  const cy = 560;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(-0.18);
  ctx.scale(1.18, 0.62);

  for (let i = 0; i < 46; i++) {
    const radius = 70 + i * 18;
    const spin = t * Math.PI * 2 * (0.35 + (i % 5) * 0.04);
    ctx.beginPath();
    ctx.ellipse(0, 0, radius, radius * 0.98, spin, 0, Math.PI * 2);
    const bright = i % 3 === 0;
    ctx.strokeStyle = bright ? 'rgba(125, 232, 255, 0.55)' : 'rgba(34, 180, 220, 0.22)';
    ctx.lineWidth = bright ? 3.2 : 1.4;
    ctx.shadowColor = 'rgba(56, 220, 255, 0.8)';
    ctx.shadowBlur = bright ? 18 : 6;
    ctx.stroke();
  }

  for (let i = 0; i < 180; i++) {
    const a = (i / 180) * Math.PI * 2 + t * Math.PI * 2;
    const r = 120 + (i % 17) * 28;
    const len = 18 + (i % 7) * 6;
    ctx.beginPath();
    ctx.strokeStyle = i % 4 === 0 ? 'rgba(224, 247, 255, 0.7)' : 'rgba(56, 210, 245, 0.35)';
    ctx.lineWidth = 1.6;
    ctx.shadowBlur = 8;
    ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
    ctx.lineTo(Math.cos(a + 0.08) * (r + len), Math.sin(a + 0.08) * (r + len));
    ctx.stroke();
  }
  ctx.restore();

  const well = ctx.createRadialGradient(cx, cy + 20, 10, cx, cy + 10, 280);
  well.addColorStop(0, 'rgba(2, 8, 16, 0.15)');
  well.addColorStop(0.35, 'rgba(8, 40, 58, 0.08)');
  well.addColorStop(1, 'rgba(2, 4, 10, 0)');
  ctx.fillStyle = well;
  ctx.fillRect(0, 0, 1920, 1080);

  const core = ctx.createRadialGradient(cx, cy + 36, 8, cx, cy + 40, 150);
  core.addColorStop(0, 'rgba(180, 245, 255, 0.55)');
  core.addColorStop(0.25, 'rgba(34, 180, 220, 0.18)');
  core.addColorStop(1, 'rgba(2, 4, 10, 0)');
  ctx.fillStyle = core;
  ctx.beginPath();
  ctx.ellipse(cx, cy + 28, 160, 70, -0.18, 0, Math.PI * 2);
  ctx.fill();
};
window.__ready = true;
</script>
</body>
</html>`

function encode(pattern, mp4, webm, fps) {
  const mp4r = spawnSync('ffmpeg', ['-y', '-framerate', String(fps), '-i', pattern, '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '20', '-movflags', '+faststart', mp4], { stdio: 'inherit' })
  if (mp4r.status !== 0) throw new Error('mp4 failed ' + mp4)
  const webmr = spawnSync('ffmpeg', ['-y', '-framerate', String(fps), '-i', pattern, '-c:v', 'libvpx-vp9', '-b:v', '0', '-crf', '32', '-row-mt', '1', webm], { stdio: 'inherit' })
  if (webmr.status !== 0) throw new Error('webm failed ' + webm)
}

const browser = await chromium.launch({ headless: true })
const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } })
await page.setContent(html)
await page.waitForFunction(() => window.__ready === true)

async function frames(kind, count, dir) {
  fs.mkdirSync(dir, { recursive: true })
  for (let i = 0; i < count; i++) {
    const t = count === 1 ? 0 : i / count
    await page.evaluate(({ kind, t }) => window[kind](t), { kind, t })
    const buf = await page.locator('#c').screenshot({ type: 'png' })
    fs.writeFileSync(path.join(dir, `f${String(i).padStart(3, '0')}.png`), buf)
  }
}

await frames('__hero', 48, path.join(outDir, 'hero'))
await frames('__drop', 24, path.join(outDir, 'drop'))
await frames('__vortex', 72, path.join(outDir, 'vortex'))
await browser.close()

fs.copyFileSync(path.join(outDir, 'hero/f000.png'), path.join(outDir, 'hero-poster.png'))
fs.copyFileSync(path.join(outDir, 'drop/f000.png'), path.join(outDir, 'drop-poster.png'))
fs.copyFileSync(path.join(outDir, 'vortex/f000.png'), path.join(outDir, 'vortex-poster.png'))

encode(path.join(outDir, 'hero/f%03d.png'), '/workspace/public/video/gallery-hero-loop.mp4', '/workspace/public/video/gallery-hero-loop.webm', 24)
encode(path.join(outDir, 'drop/f%03d.png'), '/workspace/public/video/drop-floor-loop.mp4', '/workspace/public/video/drop-floor-loop.webm', 24)
encode(path.join(outDir, 'vortex/f%03d.png'), '/workspace/public/video/vortex-tunnel.mp4', '/workspace/public/video/vortex-tunnel.webm', 24)

spawnSync('ffmpeg', ['-y', '-i', path.join(outDir, 'hero-poster.png'), '-vf', 'scale=1600:900', '-quality', '80', '/workspace/public/video/gallery-hero-poster.webp'], { stdio: 'inherit' })
spawnSync('ffmpeg', ['-y', '-i', path.join(outDir, 'drop-poster.png'), '-vf', 'scale=1600:900', '-quality', '80', '/workspace/public/video/drop-floor-poster.webp'], { stdio: 'inherit' })
spawnSync('ffmpeg', ['-y', '-i', path.join(outDir, 'vortex-poster.png'), '-vf', 'scale=1600:900', '-quality', '80', '/workspace/public/video/vortex-tunnel-poster.webp'], { stdio: 'inherit' })
console.log('plates ready')
