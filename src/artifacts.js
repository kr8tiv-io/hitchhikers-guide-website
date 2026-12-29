import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { ARTIFACTS, assetUrl, clamp, containedFilmRect, isPortraitFilm, lightingMode, rangeOpacity } from './film.js';

const RENDER_SIZE = 384;
const PANEL_SIZE = 360;
const ACCENT_SCALE = 1.65;
const MOBILE_ACCENT_SCALE = 1.5;

function fitObject(root, target = 1.28) {
  root.updateMatrixWorld(true);
  let box = new THREE.Box3().setFromObject(root);
  const center = box.getCenter(new THREE.Vector3());
  root.position.sub(center);
  root.updateMatrixWorld(true);
  box = new THREE.Box3().setFromObject(root);
  const size = box.getSize(new THREE.Vector3());
  const maxDim = Math.max(size.x, size.y, size.z) || 1;
  // Multiply so a clone that was already fitted keeps the same world size.
  root.scale.multiplyScalar(target / maxDim);
}

function cloneModel(source) {
  const root = source.clone(true);
  root.traverse((node) => {
    if (!node.isMesh) return;
    node.material = Array.isArray(node.material)
      ? node.material.map((material) => material.clone())
      : node.material.clone();
  });
  return root;
}

function setEmissive(root, amount) {
  root.traverse((node) => {
    if (!node.isMesh) return;
    const materials = Array.isArray(node.material) ? node.material : [node.material];
    materials.forEach((material) => {
      if (!material || !('emissive' in material)) return;
      if (!material.userData.baseEmissive) {
        material.userData.baseEmissive = material.emissive.clone();
        material.userData.baseIntensity = material.emissiveIntensity ?? 1;
      }
      material.emissive.copy(material.userData.baseEmissive);
      material.emissiveIntensity = material.userData.baseIntensity + amount;
    });
  });
}

function reducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function nextFrame() {
  return new Promise((resolve) => requestAnimationFrame(() => resolve()));
}

export class ArtifactLayer {
  constructor(host, panel) {
    this.host = host;
    this.panel = panel;
    this.card = panel.querySelector('#feature-card');
    this.panelCanvas = panel.querySelector('#feature-model');
    this.panelCtx = this.panelCanvas.getContext('2d');
    this.items = [];
    this.models = new Map();
    this.ring = null;
    this.globe = null;
    this.panelGroup = new THREE.Group();
    this.panelRing = null;
    this.panelInner = null;
    this.openId = null;
    this.time = 0;
    this.mode = 'studio';
    this.raf = 0;
    this.loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      preserveDrawingBuffer: true,
      powerPreference: 'low-power',
    });
    this.renderer.setPixelRatio(1);
    this.renderer.setSize(RENDER_SIZE, RENDER_SIZE, false);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.02;
    this.renderer.setClearColor(0x000000, 0);

    this.scenes = {};
    this.camera = new THREE.PerspectiveCamera(30, 1, 0.1, 20);
    this.camera.position.set(0, 0.16, 2.95);
    this.panelCamera = new THREE.PerspectiveCamera(30, 1, 0.1, 20);
    this.panelCamera.position.set(0, 0.1, 2.72);
    this.panelBase = { x: 0, y: 0, z: 0 };
    this.captureTime = null;
    this.clock = 0;
    this.paintCursor = 0;

    this.bindPanel();
    this.mountButtons();
  }

  makeScene(mode) {
    const scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    const environment = new RoomEnvironment();
    scene.environment = pmrem.fromScene(environment, 0.04).texture;
    environment.dispose();
    pmrem.dispose();
    if (mode === 'studio') {
      scene.environmentIntensity = 0.78;
      scene.add(new THREE.HemisphereLight(0xffffff, 0xb7b1a6, 1.05));
      const key = new THREE.DirectionalLight(0xfff7ed, 1.7);
      key.position.set(2.4, 3.2, 2.2);
      scene.add(key);
      const fill = new THREE.DirectionalLight(0xdbeafe, 0.5);
      fill.position.set(-2.6, 0.4, 1.4);
      scene.add(fill);
      const rim = new THREE.DirectionalLight(0x334155, 0.85);
      rim.position.set(-0.4, 1.2, -2.4);
      scene.add(rim);
    } else if (mode === 'bright-space') {
      scene.environmentIntensity = 0.7;
      scene.add(new THREE.HemisphereLight(0xf8fafc, 0x0f172a, 0.78));
      const key = new THREE.DirectionalLight(0xf8fafc, 1.05);
      key.position.set(1.6, 2.8, 2.6);
      scene.add(key);
      const fill = new THREE.DirectionalLight(0x64748b, 0.42);
      fill.position.set(-1.4, -0.6, 2.1);
      scene.add(fill);
      const rim = new THREE.DirectionalLight(0x082033, 1.7);
      rim.position.set(-2.2, 0.6, -1.6);
      scene.add(rim);
      const edge = new THREE.DirectionalLight(0x0f2744, 1.05);
      edge.position.set(2.4, -0.4, -1.2);
      scene.add(edge);
    } else {
      scene.environmentIntensity = 0.62;
      scene.add(new THREE.HemisphereLight(0x93c5fd, 0x020617, 0.7));
      const key = new THREE.DirectionalLight(0xe0f2fe, 1.42);
      key.position.set(-1.6, 2.4, 2.6);
      scene.add(key);
      const fill = new THREE.DirectionalLight(0x93c5fd, 0.58);
      fill.position.set(1.4, -0.5, 2.2);
      scene.add(fill);
      const rim = new THREE.DirectionalLight(0x67e8f9, 1.2);
      rim.position.set(2.4, 0.5, -1.8);
      scene.add(rim);
    }
    return scene;
  }

  mountButtons() {
    ARTIFACTS.forEach((artifact, index) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'accent';
      button.dataset.id = artifact.id;
      button.setAttribute('aria-label', `${artifact.label}. ${artifact.opens}. ${artifact.phase}`);
      button.setAttribute('aria-expanded', 'false');
      button.setAttribute('aria-controls', 'feature-panel');
      const canvasW = artifact.wide ? 512 : RENDER_SIZE;
      const canvasH = artifact.wide ? 332 : RENDER_SIZE;
      button.innerHTML = `<canvas width="${canvasW}" height="${canvasH}" aria-hidden="true"></canvas><span class="accent-label"><span class="accent-name">${artifact.label}</span><span class="accent-desc">${artifact.opens}</span></span>`;
      button.addEventListener('click', () => this.activate(artifact.id));
      this.host.appendChild(button);
      const canvas = button.querySelector('canvas');
      this.items.push({
        artifact,
        button,
        canvas,
        ctx: canvas.getContext('2d'),
        root: null,
        reaction: 0,
        reactionStarted: 0,
        sway: index * 1.37,
        opacity: 0,
        drawn: false,
      });
    });
  }

  async ensureScenes() {
    for (const mode of ['studio', 'space', 'bright-space']) {
      if (this.scenes[mode]) continue;
      this.scenes[mode] = this.makeScene(mode);
      await nextFrame();
    }
  }

  async load() {
    if (MeshoptDecoder.ready) await MeshoptDecoder.ready;
    await this.ensureScenes();
    for (const artifact of ARTIFACTS) {
      const gltf = await this.loader.loadAsync(assetUrl(artifact.file));
      const root = gltf.scene;
      fitObject(root, artifact.fit || 1.28);
      this.models.set(artifact.id, root);
      await nextFrame();
    }
    try {
      const ringGltf = await this.loader.loadAsync(assetUrl('film/models/hitchhiker-orbital-ring.glb'));
      this.ring = ringGltf.scene;
      fitObject(this.ring, 1.42);
    } catch {
      this.ring = null;
    }
    await nextFrame();
    try {
      const globeGltf = await this.loader.loadAsync(assetUrl('film/models/hitchhiker-globe-web.glb'));
      this.globe = globeGltf.scene;
      fitObject(this.globe, 1.12);
    } catch {
      this.globe = null;
    }
    this.items.forEach((item) => {
      item.root = cloneModel(this.models.get(item.artifact.id));
      item.root.userData.baseScale = item.root.scale.x;
    });
    this.host.hidden = false;
    this.tick();
  }

  bindPanel() {
    this.panel.querySelector('[data-close-panel]').addEventListener('click', () => this.close());
    this.card.addEventListener('pointermove', (event) => {
      if (reducedMotion()) return;
      const rect = this.card.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - 0.5;
      const y = (event.clientY - rect.top) / rect.height - 0.5;
      this.card.style.transform = `perspective(920px) rotateX(${(-y * 6).toFixed(2)}deg) rotateY(${(x * 7).toFixed(2)}deg)`;
    });
    this.card.addEventListener('pointerleave', () => {
      this.card.style.transform = '';
    });
    window.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') this.close();
    });
    window.addEventListener('pointerdown', (event) => {
      if (this.panel.hidden) return;
      if (this.card.contains(event.target)) return;
      if (event.target.closest('.accent')) return;
      this.close();
    });
    this.card.addEventListener(
      'wheel',
      (event) => {
        event.preventDefault();
        window.scrollBy(0, event.deltaY);
      },
      { passive: false },
    );
    let touchY = 0;
    this.card.addEventListener(
      'touchstart',
      (event) => {
        touchY = event.touches[0]?.clientY || 0;
      },
      { passive: true },
    );
    this.card.addEventListener(
      'touchmove',
      (event) => {
        const next = event.touches[0]?.clientY || touchY;
        window.scrollBy(0, touchY - next);
        touchY = next;
      },
      { passive: true },
    );
  }

  activate(id) {
    const item = this.items.find((entry) => entry.artifact.id === id);
    if (!item || item.opacity < 0.2) return;
    item.reaction = 1;
    item.reactionStarted = this.now();
    this.open(item.artifact);
  }

  preparePanel(artifact) {
    while (this.panelGroup.children.length) {
      this.panelGroup.remove(this.panelGroup.children[0]);
    }
    this.panelRing = null;
    this.panelInner = null;
    const pose = artifact.panelPose || artifact.pose || { x: 0.1, y: 0.3, z: 0 };
    this.panelBase = { ...pose };
    if (artifact.panel === 'globe-ring' && this.ring && this.globe) {
      this.panelRing = cloneModel(this.ring);
      fitObject(this.panelRing, 1.72);
      this.panelRing.rotation.x = 0.92;
      this.panelGroup.add(this.panelRing);
      this.panelInner = cloneModel(this.globe);
      fitObject(this.panelInner, 1.08);
      this.panelInner.rotation.set(pose.x, pose.y, pose.z);
      this.panelCamera.position.set(0, 0.12, 3.18);
    } else {
      const source = this.models.get(artifact.id);
      if (!source) return;
      this.panelInner = cloneModel(source);
      fitObject(this.panelInner, artifact.panelFit || 1.42);
      this.panelInner.rotation.set(pose.x, pose.y, pose.z);
      this.panelCamera.position.set(0, 0.08, artifact.id === 'heart-of-gold' ? 2.12 : 2.62);
    }
    if (this.panelInner) this.panelGroup.add(this.panelInner);
  }

  open(artifact) {
    this.openId = artifact.id;
    this.panel.hidden = false;
    this.card.classList.toggle('is-space', this.mode !== 'studio');
    this.card.classList.toggle('is-bright', this.mode === 'bright-space');
    this.panel.querySelector('#feature-kicker').textContent = artifact.label;
    this.panel.querySelector('#feature-title').textContent = artifact.phase;
    this.panel.querySelector('#feature-summary').textContent = artifact.summary;
    this.panel.querySelector('#feature-detail').textContent = artifact.detail;
    const link = this.panel.querySelector('#feature-link');
    link.href = artifact.href;
    link.textContent = artifact.action;
    this.items.forEach((item) => {
      item.button.setAttribute('aria-expanded', item.artifact.id === artifact.id ? 'true' : 'false');
    });
    this.preparePanel(artifact);
    this.placePanel();
    requestAnimationFrame(() => this.placePanel());
    this.panel.querySelector('[data-close-panel]').focus({ preventScroll: true });
  }

  close() {
    if (this.panel.hidden && !this.openId) return;
    const previous = this.openId;
    this.openId = null;
    this.panel.hidden = true;
    this.card.style.transform = '';
    this.items.forEach((item) => item.button.setAttribute('aria-expanded', 'false'));
    if (previous) {
      const item = this.items.find((entry) => entry.artifact.id === previous);
      if (item && item.opacity > 0.2) item.button.focus({ preventScroll: true });
    }
  }

  placePanel() {
    if (this.panel.hidden) return;
    const mobile = isPortraitFilm();
    const hero = this.time < 1.7;
    this.card.classList.toggle('is-hero', hero);
    this.card.classList.toggle('is-compact', mobile || hero);
    if (mobile) {
      this.card.style.left = '12px';
      this.card.style.right = '12px';
      this.card.style.width = 'auto';
      this.card.style.top = 'auto';
      this.card.style.bottom = '10px';
      return;
    }
    const item = this.items.find((entry) => entry.artifact.id === this.openId);
    if (!item) return;
    const rect = item.button.getBoundingClientRect();
    const width = Math.min(hero ? 392 : 428, Math.max(348, window.innerWidth * 0.3), window.innerWidth - 24);
    this.card.style.width = `${width}px`;
    const height = this.card.offsetHeight || 240;
    let left;
    let top;
    if (hero) {
      const copy = document.getElementById('hero-copy');
      const actions = document.querySelector('#hero-copy .hero-actions');
      const copyBox = copy ? copy.getBoundingClientRect() : null;
      const floor = actions ? actions.getBoundingClientRect().bottom + 14 : 78;
      left = 24;
      if (floor + height + 12 <= window.innerHeight) {
        top = floor;
      } else if (copyBox && copyBox.right + 16 + width < window.innerWidth * 0.58) {
        left = Math.round(copyBox.right + 16);
        top = Math.max(78, Math.min(copyBox.top + 40, window.innerHeight - height - 16));
      } else {
        top = Math.min(floor, Math.max(78, window.innerHeight - height - 12));
      }
    } else if (rect.left < window.innerWidth * 0.5) {
      left = 20;
      top = rect.top - 36;
    } else {
      left = window.innerWidth - width - 20;
      top = rect.top - 36;
    }
    top = clamp(top, 78, Math.max(78, window.innerHeight - height - 14));
    if (hero) {
      const actions = document.querySelector('#hero-copy .hero-actions');
      const floor = actions ? actions.getBoundingClientRect().bottom + 14 : 78;
      if (top < floor) top = Math.min(floor, Math.max(78, window.innerHeight - height - 12));
    }
    this.card.style.left = `${left}px`;
    this.card.style.top = `${top}px`;
    this.card.style.right = 'auto';
    this.card.style.bottom = 'auto';
  }

  windowFor(artifact, time) {
    const plate = isPortraitFilm() ? 'mobile' : 'desktop';
    return artifact.windows[plate].find((window) => time >= window.start - 0.28 && time <= window.end + 0.28) || null;
  }

  update(time) {
    this.time = time;
    this.mode = lightingMode(time);
    this.renderer.toneMappingExposure = this.mode === 'studio' ? 1.0 : this.mode === 'bright-space' ? 0.98 : 0.96;
    const stage = document.getElementById('stage');
    stage?.classList.toggle('is-bright', this.mode === 'bright-space');
    const mobile = isPortraitFilm();
    this.items.forEach((item) => {
      const win = this.windowFor(item.artifact, time);
      const opacity = win ? rangeOpacity(time, win.start, win.end, 0.26) : 0;
      const visible = opacity > 0.04;
      item.opacity = opacity;
      item.button.classList.toggle('is-on', visible);
      item.button.classList.toggle('is-drawn', Boolean(item.drawn));
      item.button.style.opacity = String(opacity);
      item.button.style.pointerEvents = visible ? 'auto' : 'none';
      item.button.tabIndex = visible ? 0 : -1;
      item.button.setAttribute('aria-hidden', visible ? 'false' : 'true');
      const scale = 0.78 + opacity * 0.22;
      const rise = (1 - opacity) * 18;
      item.button.style.transform = `translate(-50%, calc(-50% + ${rise.toFixed(1)}px)) scale(${scale.toFixed(3)})`;
      const ship = item.artifact.id === 'heart-of-gold';
      const ring = item.artifact.id === 'orbital-ring';
      const baseW = mobile ? (ship ? 118 : ring ? 76 : 68) : ship ? 210 : ring ? 148 : 122;
      const baseH = mobile ? (ship ? 78 : ring ? 76 : 68) : ship ? 132 : ring ? 148 : 122;
      const accentScale = mobile ? MOBILE_ACCENT_SCALE : ACCENT_SCALE;
      let width = baseW * accentScale;
      let height = baseH * accentScale;
      item.button.classList.remove('is-short');
      item.button.classList.remove('label-beside');
      if (win) {
        let leftPct = win.x;
        let topPct = win.y;
        if (mobile) {
          const box = containedFilmRect();
          leftPct = ((box.left + (win.x / 100) * box.width) / window.innerWidth) * 100;
          topPct = ((box.top + (win.y / 100) * box.height) / window.innerHeight) * 100;
        } else if (time < 1.7) {
          const actions = document.querySelector('#hero-copy .hero-actions');
          const floor = actions ? actions.getBoundingClientRect().bottom + 12 : 0;
          const labelH = 42;
          const room = window.innerHeight - floor - 10;
          const minH = baseH * 1.5;
          if (height + 8 + labelH > room) {
            const next = Math.max(minH, Math.min(height, room - 8 - labelH));
            const ratio = width / height;
            height = next;
            width = next * ratio;
            item.button.classList.add('is-short');
          }
          const half = height / 2;
          const minCenter = floor + half;
          const maxCenter = window.innerHeight - half - labelH - 8;
          let center = (win.y / 100) * window.innerHeight;
          if (minCenter <= maxCenter) center = Math.min(maxCenter, Math.max(center, minCenter));
          else center = Math.max(half + 8, maxCenter);
          topPct = (center / window.innerHeight) * 100;
        }
        const halfW = width / 2;
        const halfH = height / 2;
        item.button.classList.remove('label-beside');
        const labelH = mobile ? 36 : item.button.classList.contains('is-short') ? 34 : 42;
        const labelHalf = Math.max(halfW, mobile ? 68 : 78);
        const minLeft = ((labelHalf + 6) / window.innerWidth) * 100;
        const maxLeft = 100 - ((labelHalf + 6) / window.innerWidth) * 100;
        const minTop = ((halfH + 8) / window.innerHeight) * 100;
        const maxTop = ((window.innerHeight - halfH - labelH - 8) / window.innerHeight) * 100;
        leftPct = Math.min(maxLeft, Math.max(minLeft, leftPct));
        if (minTop <= maxTop) topPct = Math.min(maxTop, Math.max(minTop, topPct));
        else topPct = minTop;
        item.button.style.left = `${leftPct}%`;
        item.button.style.top = `${topPct}%`;
      }
      item.button.style.width = `${width}px`;
      item.button.style.height = `${height}px`;
      if (!visible && this.openId === item.artifact.id) this.close();
      item.button.classList.toggle('is-bright-ship', ship && this.mode === 'bright-space');
    });
    if (!this.panel.hidden) {
      this.card.classList.toggle('is-space', this.mode !== 'studio');
      this.card.classList.toggle('is-bright', this.mode === 'bright-space');
      this.placePanel();
    }
  }

  paint(root, ctx, canvas, camera = this.camera) {
    const scene = this.scenes[this.mode] || this.scenes.space;
    if (!scene) return;
    const previous = this.renderer.getSize(new THREE.Vector2());
    if (previous.x !== canvas.width || previous.y !== canvas.height) {
      this.renderer.setSize(canvas.width, canvas.height, false);
    }
    const previousAspect = camera.aspect;
    camera.aspect = canvas.width / canvas.height;
    camera.updateProjectionMatrix();
    scene.add(root);
    this.renderer.render(scene, camera);
    scene.remove(root);
    camera.aspect = previousAspect;
    camera.updateProjectionMatrix();
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(this.renderer.domElement, 0, 0, canvas.width, canvas.height);
    return true;
  }

  paintAccent(item) {
    const previousExposure = this.renderer.toneMappingExposure;
    if (item.artifact.id === 'heart-of-gold' && this.mode === 'bright-space') {
      this.renderer.toneMappingExposure = 0.78;
    }
    const painted = this.paint(item.root, item.ctx, item.canvas, this.camera);
    if (painted) {
      item.drawn = true;
      item.button.classList.add('is-drawn');
    }
    this.renderer.toneMappingExposure = previousExposure;
    if (item.artifact.id !== 'heart-of-gold' || this.mode !== 'bright-space') return;
    const { canvas, ctx } = item;
    ctx.save();
    ctx.globalCompositeOperation = 'destination-over';
    const glow = ctx.createRadialGradient(
      canvas.width * 0.5,
      canvas.height * 0.58,
      canvas.width * 0.08,
      canvas.width * 0.5,
      canvas.height * 0.58,
      canvas.width * 0.48,
    );
    glow.addColorStop(0, 'rgba(8, 22, 40, 0.78)');
    glow.addColorStop(0.55, 'rgba(8, 22, 40, 0.34)');
    glow.addColorStop(1, 'rgba(8, 22, 40, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.restore();
  }

  now() {
    return this.captureTime == null ? performance.now() / 1000 : this.captureTime;
  }

  applyPose(item, pulse) {
    const pose = item.artifact.pose || { x: 0.1, y: 0.3, z: 0 };
    const wave = Math.sin(pulse * Math.PI);
    const idle = reducedMotion() ? 0 : Math.sin(item.sway) * 0.08;
    const base = item.root.userData.baseScale || item.root.scale.x;
    item.root.position.set(0, 0, 0);
    item.root.scale.setScalar(base);
    item.root.rotation.set(pose.x + idle * 0.35, pose.y + idle, pose.z);
    setEmissive(item.root, 0);
    if (item.artifact.reaction === 'dart') {
      item.root.position.x = wave * 0.72;
      item.root.position.y = wave * 0.12;
      item.root.rotation.z = pose.z + wave * 0.55;
      item.root.rotation.y = pose.y + wave * 0.7;
    }
    if (item.artifact.reaction === 'warp') {
      item.root.scale.set(base * (1 + wave * 0.48), base * (1 - wave * 0.22), base * (1 - wave * 0.82));
      item.root.position.z = -wave * 1.35;
      item.root.position.x = wave * 0.28;
      item.root.rotation.y = pose.y + wave * 1.85;
    }
    if (item.artifact.reaction === 'glow') setEmissive(item.root, wave * 1.05);
    if (item.artifact.reaction === 'ping') {
      item.root.scale.setScalar(base * (1 + wave * 0.2));
      setEmissive(item.root, wave * 1.35);
    }
    if (item.artifact.reaction === 'spin') {
      item.root.rotation.y = pose.y + wave * Math.PI * 1.8;
      item.root.rotation.x = pose.x + wave * 0.62;
      setEmissive(item.root, wave * 0.78);
    }
  }

  renderFrame() {
    const time = this.now();
    const dt = this.clock ? Math.min(0.05, Math.max(0, time - this.clock)) : 1 / 60;
    this.clock = time;
    const visible = this.items.filter((item) => item.root && item.opacity > 0.02);
    visible.forEach((item) => {
      if (item.reaction > 0) {
        const age = time - item.reactionStarted;
        item.reaction = Math.max(0, 1 - age / 0.92);
      }
      if (!reducedMotion()) item.sway = item.sway + dt * 1.08;
      this.applyPose(item, item.reaction);
    });
    if (visible.length) {
      const item = visible[this.paintCursor % visible.length];
      this.paintCursor += 1;
      this.paintAccent(item);
    }

    if (!this.panel.hidden && this.openId && this.panelInner) {
      const scene = this.scenes[this.mode] || this.scenes.space;
      this.renderer.setSize(PANEL_SIZE, PANEL_SIZE, false);
      this.panelCamera.aspect = 1;
      this.panelCamera.updateProjectionMatrix();
      if (this.panelRing && !reducedMotion()) this.panelRing.rotation.y = 0.42 + time * 0.6;
      if (this.panelInner && !reducedMotion()) {
        if (this.openId === 'orbital-ring') {
          this.panelInner.rotation.y = this.panelBase.y + time * 0.3;
        } else if (this.openId === 'drive') {
          this.panelInner.rotation.y = this.panelBase.y + time * 0.48;
        } else {
          this.panelInner.rotation.x = this.panelBase.x + Math.sin(time * 1.08) * 0.05;
          this.panelInner.rotation.y = this.panelBase.y + Math.sin(time * 0.86) * 0.16;
        }
      }
      scene.add(this.panelGroup);
      this.renderer.render(scene, this.panelCamera);
      scene.remove(this.panelGroup);
      this.panelCtx.clearRect(0, 0, this.panelCanvas.width, this.panelCanvas.height);
      this.panelCtx.drawImage(this.renderer.domElement, 0, 0, this.panelCanvas.width, this.panelCanvas.height);
      if (this.openId === 'heart-of-gold') {
        this.panelCtx.save();
        this.panelCtx.globalCompositeOperation = 'destination-over';
        const well = this.panelCtx.createRadialGradient(
          this.panelCanvas.width * 0.5,
          this.panelCanvas.height * 0.56,
          this.panelCanvas.width * 0.08,
          this.panelCanvas.width * 0.5,
          this.panelCanvas.height * 0.56,
          this.panelCanvas.width * 0.46,
        );
        well.addColorStop(0, 'rgba(8, 22, 40, 0.72)');
        well.addColorStop(0.62, 'rgba(8, 22, 40, 0.28)');
        well.addColorStop(1, 'rgba(8, 22, 40, 0)');
        this.panelCtx.fillStyle = well;
        this.panelCtx.fillRect(0, 0, this.panelCanvas.width, this.panelCanvas.height);
        this.panelCtx.restore();
      }
      this.renderer.setSize(RENDER_SIZE, RENDER_SIZE, false);
    }
  }

  tick = () => {
    this.raf = requestAnimationFrame(this.tick);
    if (this.captureTime != null) return;
    this.renderFrame();
  };
}
