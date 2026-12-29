import { chromium } from 'playwright'
import fs from 'node:fs'
import http from 'node:http'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const outDir = '/tmp/vortex-frames'
fs.mkdirSync(outDir, { recursive: true })

const html = `<!doctype html>
<html>
<body style="margin:0;background:#000;overflow:hidden">
<canvas id="c" width="1920" height="1080"></canvas>
<script type="module">
import * as THREE from '/node_modules/three/build/three.module.js';

const canvas = document.getElementById('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false });
renderer.setSize(1920, 1080, false);
renderer.setClearColor(0x02040a, 1);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.12;

const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x02040a, 0.028);
const camera = new THREE.PerspectiveCamera(38, 1920 / 1080, 0.1, 80);
camera.position.set(0, 3.15, 6.4);
camera.lookAt(0, -0.35, 0);

const group = new THREE.Group();
scene.add(group);

function streakField(count, inner, outer, flatten, color, opacity, length) {
  const positions = new Float32Array(count * 6);
  const geo = new THREE.BufferGeometry();
  for (let i = 0; i < count; i++) {
    const t = Math.pow(Math.random(), 0.72);
    const r = inner + t * (outer - inner);
    const a = Math.random() * Math.PI * 2;
    const span = length * (0.55 + Math.random() * 0.9) * (0.45 + r * 0.18);
    const y = (Math.random() - 0.5) * 0.08;
    const x1 = Math.cos(a) * r * 1.42;
    const z1 = Math.sin(a) * r * flatten;
    const x2 = Math.cos(a + span) * r * 1.42;
    const z2 = Math.sin(a + span) * r * flatten;
    positions[i * 6] = x1;
    positions[i * 6 + 1] = y;
    positions[i * 6 + 2] = z1;
    positions[i * 6 + 3] = x2;
    positions[i * 6 + 4] = y;
    positions[i * 6 + 5] = z2;
  }
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const mat = new THREE.LineBasicMaterial({
    color,
    transparent: true,
    opacity,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  return new THREE.LineSegments(geo, mat);
}

group.add(streakField(2200, 0.72, 4.6, 0.62, 0x67e8f9, 0.55, 0.22));
group.add(streakField(1400, 0.9, 4.2, 0.62, 0xe0f2fe, 0.28, 0.16));
group.add(streakField(900, 1.1, 3.8, 0.62, 0x22d3ee, 0.42, 0.3));

const well = new THREE.Mesh(
  new THREE.CircleGeometry(0.62, 64),
  new THREE.MeshBasicMaterial({ color: 0x031018, transparent: true, opacity: 0.92 }),
);
well.rotation.x = -Math.PI / 2;
well.position.y = -0.02;
group.add(well);

const glow = new THREE.Mesh(
  new THREE.RingGeometry(0.58, 1.55, 96),
  new THREE.MeshBasicMaterial({
    color: 0x67e8f9,
    transparent: true,
    opacity: 0.22,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    depthWrite: false,
  }),
);
glow.rotation.x = -Math.PI / 2;
group.add(glow);

const stars = new THREE.BufferGeometry();
const pos = new Float32Array(700 * 3);
for (let i = 0; i < 700; i++) {
  pos[i * 3] = (Math.random() - 0.5) * 18;
  pos[i * 3 + 1] = (Math.random() - 0.5) * 8;
  pos[i * 3 + 2] = (Math.random() - 0.5) * 14;
}
stars.setAttribute('position', new THREE.BufferAttribute(pos, 3));
scene.add(new THREE.Points(stars, new THREE.PointsMaterial({ color: 0xbae6fd, size: 0.03, transparent: true, opacity: 0.55 })));

window.__render = (t) => {
  group.rotation.y = t * Math.PI * 2;
  camera.position.y = 3.15 - t * 0.18;
  camera.position.z = 6.4 - t * 0.35;
  camera.lookAt(0, -0.35, 0);
  renderer.render(scene, camera);
};
window.__ready = true;
</script>
</body>
</html>`

const server = http.createServer((req, res) => {
  const url = decodeURIComponent((req.url || '/').split('?')[0])
  if (url === '/' || url === '/index.html') {
    res.writeHead(200, { 'content-type': 'text/html' })
    res.end(html)
    return
  }
  const file = path.join(root, url)
  if (!file.startsWith(root) || !fs.existsSync(file)) {
    res.writeHead(404)
    res.end('missing')
    return
  }
  const ext = path.extname(file)
  const type = ext === '.js' ? 'text/javascript' : 'application/octet-stream'
  res.writeHead(200, { 'content-type': type })
  fs.createReadStream(file).pipe(res)
})

await new Promise((resolve) => server.listen(5211, '127.0.0.1', resolve))

const browser = await chromium.launch({
  headless: true,
  args: ['--use-gl=angle', '--enable-webgl', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader'],
})
const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } })
await page.goto('http://127.0.0.1:5211/', { waitUntil: 'networkidle' })
await page.waitForFunction(() => window.__ready === true, null, { timeout: 30000 })

const frames = 72
for (let i = 0; i < frames; i++) {
  const t = i / frames
  await page.evaluate((time) => window.__render(time), t)
  const buf = await page.locator('#c').screenshot({ type: 'png' })
  fs.writeFileSync(path.join(outDir, `f${String(i).padStart(3, '0')}.png`), buf)
}
await browser.close()
server.close()
console.log('frames', frames)
