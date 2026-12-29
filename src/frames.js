import { FILM, assetUrl, frameUrl, isPortraitFilm } from './film.js';

const LOAD_STEPS = [24, 12, 6, 3, 1];
const DECODE_RADIUS = 18;
const FETCH_LIMIT = 6;
const DECODE_LIMIT = 6;

function plateMode() {
  return isPortraitFilm() ? 'mobile' : 'desktop';
}

export class FilmFrames {
  constructor({ stage, poster, canvas, backdrop }) {
    this.stage = stage;
    this.poster = poster;
    this.canvas = canvas;
    this.backdrop = backdrop;
    this.ctx = canvas.getContext('2d', { alpha: true });
    this.backdropCtx = backdrop ? backdrop.getContext('2d', { alpha: false }) : null;
    this.mode = plateMode();
    this.ready = false;
    this.failed = false;
    this.frame = 0;
    this.drawnFrame = -1;
    this.blobs = new Array(FILM.frameCount).fill(null);
    this.bitmaps = new Map();
    this.loading = new Set();
    this.queue = [];
    this.activeFetches = 0;
    this.loadedCount = 0;
    this.generation = 0;
    this.drawing = false;
    this.queuedDraw = null;
    this.decodeQueue = [];
    this.decodeWaiters = new Map();
    this.activeDecodes = 0;
  }

  plates() {
    return FILM.plates[this.mode];
  }

  currentTime() {
    return (this.frame / Math.max(1, FILM.frameCount - 1)) * FILM.duration;
  }

  async load() {
    const plates = this.plates();
    this.poster.src = assetUrl(plates.poster);
    this.poster.alt = '';
    this.resize();
    window.addEventListener('resize', () => this.resize());
    try {
      await this.fetchFrame(0);
      await this.decodeFrame(0);
      this.draw(0);
      this.ready = true;
      this.stage.classList.add('has-frame');
      this.pumpQueue();
      this.loadProgressively();
      return true;
    } catch {
      this.failed = true;
      return false;
    }
  }

  loadProgressively() {
    const generation = this.generation;
    const order = [];
    const seen = new Set([0]);
    LOAD_STEPS.forEach((step) => {
      for (let index = 0; index < FILM.frameCount; index += step) {
        if (seen.has(index)) continue;
        seen.add(index);
        order.push(index);
      }
      if (!seen.has(FILM.frameCount - 1)) {
        seen.add(FILM.frameCount - 1);
        order.push(FILM.frameCount - 1);
      }
    });
    order.forEach((index) => this.enqueue(index, generation));
  }

  enqueue(index, generation = this.generation) {
    if (index < 0 || index >= FILM.frameCount) return;
    if (this.blobs[index] || this.loading.has(index)) return;
    this.queue.push({ index, generation });
    this.pumpQueue();
  }

  prioritize(frame) {
    const nearby = [];
    for (let delta = 0; delta <= DECODE_RADIUS + 8; delta += 1) {
      nearby.push(frame - delta, frame + delta);
    }
    nearby.forEach((index) => {
      if (index < 0 || index >= FILM.frameCount || this.blobs[index] || this.loading.has(index)) return;
      this.queue = this.queue.filter((job) => job.index !== index);
      this.queue.unshift({ index, generation: this.generation });
    });
    this.pumpQueue();
  }

  pumpQueue() {
    while (this.activeFetches < FETCH_LIMIT && this.queue.length) {
      const job = this.queue.shift();
      if (!job || job.generation !== this.generation) continue;
      if (this.blobs[job.index] || this.loading.has(job.index)) continue;
      this.activeFetches += 1;
      this.fetchFrame(job.index)
        .catch(() => {})
        .finally(() => {
          this.activeFetches -= 1;
          this.pumpQueue();
        });
    }
  }

  async fetchFrame(index) {
    if (this.blobs[index]) return this.blobs[index];
    this.loading.add(index);
    try {
      const response = await fetch(frameUrl(this.mode, index));
      if (!response.ok) throw new Error(`frame ${index} failed`);
      const blob = await response.blob();
      this.blobs[index] = blob;
      this.loadedCount += 1;
      if (Math.abs(index - this.frame) <= DECODE_RADIUS) {
        this.decodeFrame(index).catch(() => {});
      }
      return blob;
    } finally {
      this.loading.delete(index);
    }
  }

  decodeFrame(index) {
    if (this.bitmaps.has(index)) return Promise.resolve(this.bitmaps.get(index));
    if (this.decodeWaiters.has(index)) return this.decodeWaiters.get(index);
    const pending = new Promise((resolve, reject) => {
      this.decodeQueue.push({ index, resolve, reject });
      this.pumpDecode();
    });
    this.decodeWaiters.set(index, pending);
    return pending;
  }

  pumpDecode() {
    this.decodeQueue.sort((a, b) => Math.abs(a.index - this.frame) - Math.abs(b.index - this.frame));
    while (this.activeDecodes < DECODE_LIMIT && this.decodeQueue.length) {
      const job = this.decodeQueue.shift();
      this.activeDecodes += 1;
      this.decodeNow(job.index)
        .then(job.resolve, job.reject)
        .finally(() => {
          this.activeDecodes -= 1;
          this.decodeWaiters.delete(job.index);
          this.pumpDecode();
        });
    }
  }

  async decodeNow(index) {
    if (this.bitmaps.has(index)) return this.bitmaps.get(index);
    const blob = this.blobs[index] || (await this.fetchFrame(index));
    const plates = this.plates();
    const width = Math.max(1, Math.min(plates.width, this.canvas.width || plates.width));
    const height = Math.max(1, Math.round((width / plates.width) * plates.height));
    const bitmap = await createImageBitmap(blob, {
      resizeWidth: width,
      resizeHeight: height,
      resizeQuality: 'high',
    });
    const previous = this.bitmaps.get(index);
    if (previous && previous !== bitmap) previous.close();
    this.bitmaps.set(index, bitmap);
    this.trimBitmaps(this.frame);
    return bitmap;
  }

  trimBitmaps(center) {
    this.bitmaps.forEach((bitmap, index) => {
      if (Math.abs(index - center) <= DECODE_RADIUS) return;
      bitmap.close();
      this.bitmaps.delete(index);
    });
  }

  nearestLoaded(target) {
    if (this.blobs[target]) return target;
    for (let delta = 1; delta < FILM.frameCount; delta += 1) {
      const before = target - delta;
      const after = target + delta;
      if (before >= 0 && this.blobs[before]) return before;
      if (after < FILM.frameCount && this.blobs[after]) return after;
    }
    return this.blobs[0] ? 0 : -1;
  }

  resize() {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const width = Math.max(1, Math.round(this.stage.clientWidth * dpr));
    const height = Math.max(1, Math.round(this.stage.clientHeight * dpr));
    if (this.canvas.width !== width || this.canvas.height !== height) {
      this.canvas.width = width;
      this.canvas.height = height;
    }
    if (this.backdrop && (this.backdrop.width !== width || this.backdrop.height !== height)) {
      this.backdrop.width = width;
      this.backdrop.height = height;
    }
    if (this.ready) this.draw(this.frame, true);
  }

  drawCover(ctx, source, width, height, contain) {
    const sourceWidth = source.width;
    const sourceHeight = source.height;
    if (!sourceWidth || !sourceHeight) return;
    const scale = contain
      ? Math.min(width / sourceWidth, height / sourceHeight)
      : Math.max(width / sourceWidth, height / sourceHeight);
    const drawWidth = sourceWidth * scale;
    const drawHeight = sourceHeight * scale;
    ctx.drawImage(source, (width - drawWidth) / 2, (height - drawHeight) / 2, drawWidth, drawHeight);
  }

  paint(bitmap) {
    const portrait = isPortraitFilm();
    const width = this.canvas.width;
    const height = this.canvas.height;
    if (portrait) {
      this.ctx.clearRect(0, 0, width, height);
    } else {
      this.ctx.fillStyle = '#050a14';
      this.ctx.fillRect(0, 0, width, height);
    }
    this.drawCover(this.ctx, bitmap, width, height, portrait);
    this.stage.classList.toggle('has-backdrop', portrait);
    if (!portrait || !this.backdropCtx) return;
    this.backdropCtx.fillStyle = '#050a14';
    this.backdropCtx.fillRect(0, 0, this.backdrop.width, this.backdrop.height);
    this.drawCover(this.backdropCtx, bitmap, this.backdrop.width, this.backdrop.height, false);
  }

  paintFrame(index, requested, notify = true) {
    const bitmap = this.bitmaps.get(index);
    if (!bitmap || bitmap.width === 0) return false;
    this.paint(bitmap);
    this.drawnFrame = index;
    this.onDraw?.(index, requested, notify);
    return true;
  }

  paintAvailable(target, force = false) {
    const available = this.nearestLoaded(target);
    if (available < 0) return false;
    if (!this.bitmaps.has(available)) return false;
    if (!force && available === this.drawnFrame) return true;
    const from = this.drawnFrame;
    if (from >= 0 && Math.abs(available - from) > 1 && Math.abs(available - from) <= 12) {
      const step = available > from ? 1 : -1;
      for (let index = from + step; index !== available; index += step) {
        if (this.bitmaps.has(index)) this.paintFrame(index, target, false);
      }
    }
    this.paintFrame(available, target, true);
    this.trimBitmaps(target);
    return true;
  }

  async draw(frame, force = false) {
    const target = Math.max(0, Math.min(FILM.frameCount - 1, Math.round(frame)));
    this.frame = target;
    this.prioritize(target);
    this.decodeAround(target);
    if (this.paintAvailable(target, force)) return;
    this.queuedDraw = { target, force };
    if (this.drawing) return;
    this.drawing = true;
    try {
      while (this.queuedDraw) {
        const job = this.queuedDraw;
        this.queuedDraw = null;
        const available = this.nearestLoaded(job.target);
        if (available < 0) continue;
        await this.decodeFrame(available);
        if (this.frame !== job.target && !job.force) continue;
        this.paintAvailable(job.target, true);
      }
    } catch {
      // Keep the last good frame on screen if a decode fails.
    } finally {
      this.drawing = false;
      if (this.queuedDraw) this.draw(this.queuedDraw.target, this.queuedDraw.force);
    }
  }

  decodeAround(center) {
    for (let delta = 0; delta <= DECODE_RADIUS; delta += 1) {
      [center + delta, center - delta].forEach((index) => {
        if (index < 0 || index >= FILM.frameCount || !this.blobs[index] || this.bitmaps.has(index)) return;
        this.decodeFrame(index).catch(() => {});
      });
    }
  }
}
