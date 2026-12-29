import { FILM, assetUrl, clamp, isPortraitFilm } from './film.js';

function waitEvent(target, event) {
  return new Promise((resolve, reject) => {
    const onOk = () => {
      cleanup();
      resolve();
    };
    const onErr = () => {
      cleanup();
      reject(new Error(`${event} failed`));
    };
    const cleanup = () => {
      target.removeEventListener(event, onOk);
      target.removeEventListener('error', onErr);
    };
    target.addEventListener(event, onOk, { once: true });
    target.addEventListener('error', onErr, { once: true });
  });
}

async function blobUrl(path) {
  const response = await fetch(assetUrl(path));
  if (!response.ok) throw new Error(`Could not load ${path}`);
  const blob = await response.blob();
  return URL.createObjectURL(blob);
}

export class FilmStage {
  constructor({ stage, poster, idle, story, canvas, backdrop }) {
    this.stage = stage;
    this.poster = poster;
    this.idle = idle;
    this.story = story;
    this.canvas = canvas;
    this.backdrop = backdrop;
    this.ctx = canvas.getContext('2d', { alpha: false });
    this.backdropCtx = backdrop ? backdrop.getContext('2d', { alpha: false }) : null;
    this.idleRaf = 0;
    this.mode = isPortraitFilm() ? 'mobile' : 'desktop';
    this.ready = false;
    this.failed = false;
    this.seeking = false;
    this.targetTime = 0;
    this.drawnTime = -1;
    this.showingIdle = true;
    this.idleClock = 0;
    this.idleDir = 1;
    this.idleTarget = 0;
    this.idleSeeking = false;
    this.idleStamp = 0;
    this.idleHold = false;
    this.objectUrls = [];
    this.story.muted = true;
    this.idle.muted = true;
    this.story.playsInline = true;
    this.idle.playsInline = true;
    this.story.addEventListener('seeked', () => this.onSeeked());
    this.idle.addEventListener('seeked', () => this.onIdleSeeked());
    if ('requestVideoFrameCallback' in HTMLVideoElement.prototype) {
      const onFrame = () => {
        if (!this.showingIdle) this.drawStory();
        this.story.requestVideoFrameCallback(onFrame);
      };
      this.story.requestVideoFrameCallback(onFrame);
    }
  }

  plates() {
    return FILM.plates[this.mode];
  }

  async load() {
    const plates = this.plates();
    this.poster.src = assetUrl(plates.poster);
    this.poster.alt = '';
    try {
      const [idleUrl, storyUrl] = await Promise.all([blobUrl(plates.idle), blobUrl(plates.story)]);
      this.objectUrls.push(idleUrl, storyUrl);
      this.idle.src = idleUrl;
      this.story.src = storyUrl;
      await Promise.all([waitEvent(this.idle, 'loadeddata'), waitEvent(this.story, 'loadeddata')]);
      this.canvas.width = this.story.videoWidth || plates.width;
      this.canvas.height = this.story.videoHeight || plates.height;
      this.resizeBackdrop();
      this.story.currentTime = 0;
      this.idle.loop = false;
      this.idle.pause();
      this.ready = true;
      this.stage.classList.add('show-idle');
      await this.seekIdle(0);
      this.watchIdle();
      window.addEventListener('resize', () => {
        this.resizeBackdrop();
        this.drawBackdrop(this.showingIdle ? this.idle : this.story);
      });
      return true;
    } catch (error) {
      this.failed = true;
      return false;
    }
  }

  calmEnd() {
    return this.plates().idleCalmEnd || 0.33;
  }

  idleTimeFor(captureTime) {
    const end = this.calmEnd();
    const cycle = end * 2;
    if (cycle <= 0) return 0;
    const wrapped = ((captureTime % cycle) + cycle) % cycle;
    const phase = wrapped / cycle;
    return end * (0.5 - 0.5 * Math.cos(phase * Math.PI * 2));
  }

  setIdle(on) {
    const entering = on && !this.showingIdle;
    this.showingIdle = on;
    this.stage.classList.toggle('show-idle', on);
    this.idle.pause();
    if (entering) {
      this.idleClock = 0;
      this.idleDir = 1;
      this.idleStamp = 0;
      this.queueIdleSeek(0);
    }
  }

  seek(time) {
    const duration = this.story.duration || FILM.duration;
    const frame = 1 / FILM.fps;
    const clamped = clamp(time, 0, Math.max(0, duration - frame));
    this.targetTime = Math.round(clamped * FILM.fps) / FILM.fps;
    this.pump();
  }

  pump() {
    if (!this.ready || this.seeking) return;
    if (Math.abs(this.story.currentTime - this.targetTime) < 0.5 / FILM.fps) {
      this.drawStory();
      return;
    }
    this.seeking = true;
    try {
      this.story.currentTime = this.targetTime;
    } catch {
      this.seeking = false;
    }
  }

  onSeeked() {
    this.seeking = false;
    this.drawStory();
    if (Math.abs(this.story.currentTime - this.targetTime) >= 0.5 / FILM.fps) this.pump();
  }

  drawStory() {
    if (!this.ready || this.story.readyState < 2) return;
    this.ctx.drawImage(this.story, 0, 0, this.canvas.width, this.canvas.height);
    this.drawBackdrop(this.story);
    this.drawnTime = this.story.currentTime;
    this.stage.classList.add('has-frame');
  }

  drawIdle() {
    if (!this.ready || this.idle.readyState < 2) return;
    if (this.idle.videoWidth && this.canvas.width !== this.idle.videoWidth) {
      this.canvas.width = this.idle.videoWidth;
      this.canvas.height = this.idle.videoHeight;
    }
    this.ctx.drawImage(this.idle, 0, 0, this.canvas.width, this.canvas.height);
    this.drawBackdrop(this.idle);
    this.stage.classList.add('has-frame');
  }

  resizeBackdrop() {
    if (!this.backdrop) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const width = Math.max(1, Math.round(this.stage.clientWidth * dpr));
    const height = Math.max(1, Math.round(this.stage.clientHeight * dpr));
    if (this.backdrop.width !== width || this.backdrop.height !== height) {
      this.backdrop.width = width;
      this.backdrop.height = height;
    }
  }

  drawBackdrop(source) {
    if (!this.backdropCtx || !source) return;
    const portrait = isPortraitFilm();
    this.stage.classList.toggle('has-backdrop', portrait);
    if (!portrait) return;
    this.resizeBackdrop();
    const width = this.backdrop.width;
    const height = this.backdrop.height;
    const sourceWidth = source.videoWidth || source.naturalWidth || source.width;
    const sourceHeight = source.videoHeight || source.naturalHeight || source.height;
    if (!sourceWidth || !sourceHeight) return;
    const scale = Math.max(width / sourceWidth, height / sourceHeight);
    const drawWidth = sourceWidth * scale;
    const drawHeight = sourceHeight * scale;
    this.backdropCtx.drawImage(
      source,
      (width - drawWidth) / 2,
      (height - drawHeight) / 2,
      drawWidth,
      drawHeight,
    );
  }

  watchIdle() {
    const tick = (now) => {
      this.idleRaf = requestAnimationFrame(tick);
      if (!this.showingIdle || !this.ready || this.idleHold) {
        this.idleStamp = now;
        return;
      }
      const previous = this.idleStamp || now;
      this.idleStamp = now;
      const dt = Math.min(0.05, Math.max(0, (now - previous) / 1000));
      this.advanceIdle(dt);
    };
    this.idleRaf = requestAnimationFrame(tick);
  }

  advanceIdle(dt) {
    const end = this.calmEnd();
    const cycle = Math.max(end * 2, 1 / FILM.fps);
    this.idleClock = (this.idleClock + dt) % cycle;
    this.queueIdleSeek(this.idleTimeFor(this.idleClock));
  }

  queueIdleSeek(time) {
    const end = this.calmEnd();
    this.idleTarget = clamp(time, 0, end);
    this.pumpIdle();
  }

  pumpIdle() {
    if (!this.ready || this.idleSeeking) return;
    if (Math.abs(this.idle.currentTime - this.idleTarget) < 0.5 / FILM.fps) {
      this.drawIdle();
      return;
    }
    this.idleSeeking = true;
    try {
      this.idle.currentTime = this.idleTarget;
    } catch {
      this.idleSeeking = false;
    }
  }

  onIdleSeeked() {
    this.idleSeeking = false;
    if (this.showingIdle) this.drawIdle();
    if (Math.abs(this.idle.currentTime - this.idleTarget) >= 0.5 / FILM.fps) this.pumpIdle();
  }

  currentTime() {
    return this.showingIdle ? 0 : this.drawnTime < 0 ? this.targetTime : this.drawnTime;
  }

  async seekIdle(time) {
    const next = clamp(time, 0, this.calmEnd());
    this.idle.pause();
    this.idleTarget = next;
    if (Math.abs(this.idle.currentTime - next) >= 0.5 / FILM.fps) {
      const seeked = waitEvent(this.idle, 'seeked');
      this.idle.currentTime = next;
      await seeked;
    }
    this.drawIdle();
  }

  async seekAndDraw(time) {
    this.setIdle(false);
    this.seek(time);
    const started = performance.now();
    while (performance.now() - started < 2500) {
      if (
        this.drawnTime >= 0 &&
        Math.abs(this.drawnTime - this.targetTime) < 0.5 / FILM.fps &&
        !this.seeking
      ) {
        this.drawStory();
        return this.drawnTime;
      }
      await new Promise((resolve) => requestAnimationFrame(resolve));
    }
    this.drawStory();
    return this.drawnTime;
  }

  destroy() {
    this.objectUrls.forEach((url) => URL.revokeObjectURL(url));
  }
}
