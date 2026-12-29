import { FILM, assetUrl, isPortraitFilm } from './film.js';

function waitForPlayable(video) {
  if (video.readyState >= HTMLMediaElement.HAVE_FUTURE_DATA) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const onReady = () => {
      cleanup();
      resolve();
    };
    const onError = () => {
      cleanup();
      reject(new Error('story failed'));
    };
    const cleanup = () => {
      video.removeEventListener('canplay', onReady);
      video.removeEventListener('loadeddata', onReady);
      video.removeEventListener('error', onError);
    };
    video.addEventListener('canplay', onReady, { once: true });
    video.addEventListener('loadeddata', onReady, { once: true });
    video.addEventListener('error', onError, { once: true });
  });
}

export class FilmStage {
  constructor({ stage, poster, story, backdrop }) {
    this.stage = stage;
    this.poster = poster;
    this.story = story;
    this.backdrop = backdrop;
    this.backdropCtx = backdrop ? backdrop.getContext('2d', { alpha: false }) : null;
    this.mode = isPortraitFilm() ? 'mobile' : 'desktop';
    this.ready = false;
    this.failed = false;
    this.blocked = false;
    this.ended = false;
    this.userPaused = false;
    this.panelPaused = false;
    this.paintRaf = 0;
    this.story.muted = true;
    this.story.defaultMuted = true;
    this.story.playsInline = true;
    this.story.setAttribute('playsinline', '');
    this.story.setAttribute('webkit-playsinline', '');
    this.story.preload = 'auto';
    this.story.controls = false;
    this.story.loop = false;
    this.story.addEventListener('ended', () => {
      this.ended = true;
      this.story.pause();
    });
    this.story.addEventListener('play', () => {
      this.ended = false;
    });
    if ('requestVideoFrameCallback' in HTMLVideoElement.prototype) {
      const onFrame = () => {
        this.onFrame?.();
        this.story.requestVideoFrameCallback(onFrame);
      };
      this.story.requestVideoFrameCallback(onFrame);
    }
  }

  plates() {
    return FILM.plates[this.mode];
  }

  currentTime() {
    if (!this.ready) return 0;
    if (this.ended) return this.story.duration || FILM.duration;
    return this.story.currentTime || 0;
  }

  isPlaying() {
    return this.ready && !this.story.paused && !this.story.ended;
  }

  async load() {
    const plates = this.plates();
    this.poster.src = assetUrl(plates.poster);
    this.poster.alt = '';
    this.story.muted = true;
    this.story.src = assetUrl(plates.story);
    this.story.load();
    try {
      await waitForPlayable(this.story);
      this.resizeBackdrop();
      this.ready = true;
      this.stage.classList.add('has-frame');
      this.drawBackdrop(this.story);
      this.watchPaint();
      window.addEventListener('resize', () => {
        this.resizeBackdrop();
        this.drawBackdrop(this.story);
      });
      return true;
    } catch {
      this.failed = true;
      return false;
    }
  }

  async play() {
    if (!this.ready || this.failed) return false;
    this.story.muted = true;
    try {
      await this.story.play();
      this.blocked = false;
      this.ended = false;
      return true;
    } catch {
      this.blocked = true;
      return false;
    }
  }

  pause() {
    if (!this.ready) return;
    this.story.pause();
  }

  async replay() {
    if (!this.ready) return false;
    this.ended = false;
    this.userPaused = false;
    this.panelPaused = false;
    try {
      this.story.currentTime = 0;
    } catch {
      // Some browsers reject a seek before metadata. Playback can still restart.
    }
    return this.play();
  }

  setUserPaused(paused) {
    this.userPaused = paused;
    if (paused) this.pause();
    else if (!this.panelPaused) this.play();
  }

  setPanelPaused(paused) {
    this.panelPaused = paused;
    if (paused) {
      this.pause();
      return;
    }
    if (!this.userPaused && !this.ended && !this.blocked) this.play();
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

  watchPaint() {
    const tick = () => {
      this.paintRaf = requestAnimationFrame(tick);
      if (this.ready) this.drawBackdrop(this.story);
    };
    this.paintRaf = requestAnimationFrame(tick);
  }
}
