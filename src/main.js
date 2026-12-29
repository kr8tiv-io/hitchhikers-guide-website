import './styles.css';
import {
  FILM,
  PHASES,
  assetUrl,
  isPortraitFilm,
  rangeOpacity,
  smoothstep,
} from './film.js';
import { FilmStage } from './playback.js';
import { ArtifactLayer } from './artifacts.js';

const pin = document.getElementById('top');
const stage = document.getElementById('stage');
const nav = document.getElementById('nav');
const hero = document.getElementById('hero-copy');
const caption = document.getElementById('caption');
const closing = document.getElementById('closing');
const scrimHero = document.getElementById('scrim-hero');
const scrimCaption = document.getElementById('scrim-caption');
const scrimClosing = document.getElementById('scrim-closing');
const scrimNav = document.getElementById('scrim-nav');
const still = document.getElementById('still');
const sampleDrawer = document.getElementById('sample-drawer');
const featurePanel = document.getElementById('feature-panel');
const motionToggle = document.getElementById('motion-toggle');
const filmControls = document.getElementById('film-controls');
const pauseToggle = document.getElementById('film-pause');
const replayButton = document.getElementById('film-replay');
const playGate = document.getElementById('film-play');

const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
let forceStill = reduced.matches;
let film = null;
let artifacts = null;
let accentsReady = false;
let time = 0;
let chromeRaf = 0;

function plateMode() {
  return isPortraitFilm() ? 'mobile' : 'desktop';
}

function applyPlateAssets() {
  const plates = FILM.plates[plateMode()];
  document.getElementById('poster').src = assetUrl(plates.poster);
  document.getElementById('still-hero-img').src = assetUrl(plates.poster);
  document.getElementById('still-end-img').src = assetUrl(plates.endPoster);
}

function fillPhases() {
  const list = document.getElementById('phases');
  PHASES.forEach((phase) => {
    const item = document.createElement('li');
    item.innerHTML = `<a href="${phase.href}"><strong>${phase.name}</strong><span>${phase.line}</span></a>`;
    list.appendChild(item);
  });
}

function panelsOpen() {
  return !sampleDrawer.hidden || !featurePanel.hidden;
}

function setStill(on) {
  forceStill = on;
  document.body.classList.toggle('is-still', on);
  still.hidden = !on;
  motionToggle.hidden = false;
  motionToggle.textContent = on ? 'Play the film' : 'Less motion';
  filmControls.hidden = on;
  playGate.hidden = true;
  if (on) {
    film?.pause();
    nav.classList.remove('is-dark');
    artifacts?.close();
  }
}

function syncControls() {
  if (forceStill || !film || !film.ready) {
    filmControls.hidden = true;
    playGate.hidden = true;
    return;
  }
  const blocked = film.blocked && !film.isPlaying();
  playGate.hidden = !blocked;
  filmControls.hidden = blocked;
  const ended = film.ended || film.story.ended;
  if (ended) {
    pauseToggle.hidden = true;
    replayButton.hidden = false;
    return;
  }
  pauseToggle.hidden = false;
  replayButton.hidden = true;
  pauseToggle.textContent = film.userPaused ? 'Play the film' : 'Pause the film';
}

function updateChrome() {
  const heroOpacity = 1 - smoothstep(FILM.beats.heroFade.start, FILM.beats.heroFade.end, time);
  hero.style.opacity = String(heroOpacity);
  hero.style.pointerEvents = heroOpacity > 0.2 ? 'auto' : 'none';
  hero.toggleAttribute('inert', heroOpacity <= 0.2);
  scrimHero.style.opacity = String(isPortraitFilm() && heroOpacity > 0.05 ? 1 : 0);

  const theme = smoothstep(FILM.beats.navTheme.start, FILM.beats.navTheme.end, time);
  const pastFilm = window.scrollY > pin.offsetHeight * 0.55;
  const brightPortal = !pastFilm && time >= 4.85 && time <= 6.55;
  nav.classList.toggle('is-dark', theme > 0.45 || pastFilm || brightPortal);
  nav.classList.toggle('is-bright-nav', !pastFilm && ((time >= 12.15 && time <= 19.85) || brightPortal));
  stage.classList.toggle('is-space', theme > 0.2);
  const navScrim = pastFilm
    ? 0
    : Math.max(
        theme * 0.88,
        rangeOpacity(time, 4.7, 6.7, 0.22) * 0.98,
        rangeOpacity(time, 12.15, 19.85, 0.32) * 0.96,
        rangeOpacity(time, 19.5, 22.4, 0.3) * 0.48,
      );
  scrimNav.style.opacity = String(navScrim);
  scrimNav.classList.toggle('is-dark', theme > 0.45 || pastFilm);

  let captionText = '';
  let captionOpacity = 0;
  let whisper = false;
  FILM.captions.forEach((entry) => {
    const opacity = rangeOpacity(time, entry.start, entry.end, 0.22);
    if (opacity > captionOpacity) {
      captionOpacity = opacity;
      captionText = entry.text;
      whisper = entry.id === 'true-to-design';
    }
  });
  caption.textContent = captionText;
  caption.style.opacity = String(captionOpacity);
  caption.classList.toggle('is-whisper', whisper);
  scrimCaption.style.opacity = String(captionOpacity);

  const closingOpacity = smoothstep(FILM.beats.closing.start, FILM.beats.closing.start + 0.45, time);
  closing.style.opacity = String(closingOpacity);
  closing.classList.toggle('is-on', closingOpacity > 0.4);
  closing.toggleAttribute('inert', closingOpacity <= 0.4);
  scrimClosing.style.opacity = String(Math.max(closingOpacity, rangeOpacity(time, 24.6, 27, 0.3) * 0.35));

  artifacts?.update(time);
  syncControls();

  window.__film = {
    time,
    currentTime: film?.story?.currentTime ?? 0,
    paused: Boolean(film?.story?.paused),
    ended: Boolean(film?.ended || film?.story?.ended),
    playbackRate: film?.story?.playbackRate ?? 0,
    ready: Boolean(film?.ready),
    failed: Boolean(film?.failed),
    blocked: Boolean(film?.blocked),
    mode: plateMode(),
    accentsReady,
    src: film?.story?.currentSrc || '',
  };
}

function syncPanelPause() {
  if (!film || forceStill) return;
  film.setPanelPaused(panelsOpen());
}

function tickChrome() {
  chromeRaf = requestAnimationFrame(tickChrome);
  if (forceStill || !film) return;
  time = film.currentTime();
  syncPanelPause();
  updateChrome();
}

function openSample() {
  sampleDrawer.hidden = false;
  syncPanelPause();
}
function closeSample() {
  sampleDrawer.hidden = true;
  syncPanelPause();
}

function goShowcase(event) {
  event.preventDefault();
  const target = document.getElementById('showcase');
  window.scrollTo({ top: target.offsetTop, behavior: reduced.matches ? 'auto' : 'smooth' });
  history.replaceState(null, '', '#showcase');
  target.focus({ preventScroll: true });
}

async function startPlayback() {
  if (!film || forceStill) return;
  const started = await film.play();
  film.blocked = !started;
  syncControls();
}

async function bootFilm() {
  applyPlateAssets();
  if (forceStill) {
    setStill(true);
    return;
  }
  film = new FilmStage({
    stage,
    poster: document.getElementById('poster'),
    story: document.getElementById('story'),
    backdrop: document.getElementById('backdrop'),
  });
  const ok = await film.load();
  if (!ok) {
    setStill(true);
    return;
  }
  motionToggle.hidden = false;
  await startPlayback();
  updateChrome();
  if (!chromeRaf) tickChrome();
  film.onFrame = () => {
    if (forceStill || !film) return;
    time = film.currentTime();
    syncPanelPause();
    updateChrome();
  };
  artifacts = new ArtifactLayer(document.getElementById('accents'), featurePanel);
  artifacts.load().then(() => {
    accentsReady = true;
    updateChrome();
  }).catch((error) => {
    console.warn('Guide artifacts could not load', error);
    document.getElementById('accents').hidden = true;
  });
}

fillPhases();
applyPlateAssets();

document.querySelectorAll('[data-sample]').forEach((button) => button.addEventListener('click', openSample));
document.querySelector('[data-close-sample]').addEventListener('click', closeSample);
document.querySelectorAll('[data-showcase]').forEach((link) => link.addEventListener('click', goShowcase));
pauseToggle.addEventListener('click', () => {
  if (!film) return;
  film.setUserPaused(!film.userPaused);
  syncControls();
});
replayButton.addEventListener('click', async () => {
  if (!film) return;
  await film.replay();
  time = 0;
  updateChrome();
});
playGate.addEventListener('click', async () => {
  if (!film) return;
  film.userPaused = false;
  await startPlayback();
});
motionToggle.addEventListener('click', async () => {
  setStill(!forceStill);
  if (!forceStill && !film) await bootFilm();
  else if (!forceStill) {
    film.userPaused = false;
    await startPlayback();
    updateChrome();
  }
});
window.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') {
    closeSample();
    artifacts?.close();
    syncPanelPause();
  }
});
window.addEventListener('scroll', () => {
  if (!forceStill) updateChrome();
}, { passive: true });
window.addEventListener('resize', () => {
  applyPlateAssets();
  if (!forceStill) updateChrome();
});
reduced.addEventListener('change', () => {
  if (reduced.matches) setStill(true);
});

if (location.hash === '#showcase') {
  requestAnimationFrame(() => {
    const target = document.getElementById('showcase');
    window.scrollTo(0, target.offsetTop);
    target.focus({ preventScroll: true });
  });
}

bootFilm();
