import './styles.css';
import {
  FILM,
  PHASES,
  assetUrl,
  clamp,
  isPortraitFilm,
  rangeOpacity,
  smoothstep,
} from './film.js';
import { FilmStage } from './scrub.js';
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
const motionToggle = document.getElementById('motion-toggle');

const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
let forceStill = reduced.matches;
let film = null;
let artifacts = null;
let accentsReady = false;
let progress = 0;
let time = 0;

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

function pinProgress() {
  const max = Math.max(1, pin.offsetHeight - window.innerHeight);
  return clamp(window.scrollY / max, 0, 1);
}

function setStill(on) {
  forceStill = on;
  document.body.classList.toggle('is-still', on);
  still.hidden = !on;
  motionToggle.hidden = false;
  motionToggle.textContent = on ? 'Play the film' : 'Less motion';
  if (on) {
    nav.classList.remove('is-dark');
    artifacts?.close();
  }
}

function updateChrome() {
  const heroOpacity = 1 - smoothstep(FILM.beats.heroFade.start, FILM.beats.heroFade.end, time);
  hero.style.opacity = String(heroOpacity);
  hero.style.pointerEvents = heroOpacity > 0.2 ? 'auto' : 'none';
  hero.toggleAttribute('inert', heroOpacity <= 0.2);
  scrimHero.style.opacity = String(isPortraitFilm() && heroOpacity > 0.05 ? 1 : 0);

  const theme = smoothstep(FILM.beats.navTheme.start, FILM.beats.navTheme.end, time);
  const pastFilm = window.scrollY > pin.offsetHeight - window.innerHeight * 0.2;
  const brightPortal = !pastFilm && time >= 4.85 && time <= 6.55;
  nav.classList.toggle('is-dark', theme > 0.45 || pastFilm || brightPortal);
  nav.classList.toggle('is-bright-nav', !pastFilm && ((time >= 12.15 && time <= 19.85) || brightPortal));
  stage.classList.toggle('is-space', theme > 0.2);
  // Bright portal and vortex frames need a scrim so the nav stays readable.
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

  window.__film = {
    progress,
    time,
    drawnTime: film?.showingIdle ? 0 : film?.drawnTime ?? -1,
    idle: Boolean(film?.showingIdle),
    ready: Boolean(film?.ready),
    failed: Boolean(film?.failed),
    mode: plateMode(),
    accentsReady,
  };
}

function onScroll() {
  if (forceStill || !film) return;
  progress = pinProgress();
  time = progress * FILM.duration;
  if (progress <= 0.001) {
    film.setIdle(true);
    time = 0;
  } else {
    film.setIdle(false);
    film.seek(time);
  }
  updateChrome();
}

function openSample() {
  sampleDrawer.hidden = false;
}
function closeSample() {
  sampleDrawer.hidden = true;
}

function goShowcase(event) {
  event.preventDefault();
  const target = document.getElementById('showcase');
  const top = forceStill ? target.offsetTop : pin.offsetHeight;
  window.scrollTo({ top, behavior: reduced.matches ? 'auto' : 'smooth' });
  history.replaceState(null, '', '#showcase');
  target.focus({ preventScroll: true });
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
    idle: document.getElementById('idle'),
    story: document.getElementById('story'),
    canvas: document.getElementById('canvas'),
    backdrop: document.getElementById('backdrop'),
  });
  const ok = await film.load();
  if (!ok) {
    setStill(true);
    return;
  }
  motionToggle.hidden = false;
  artifacts = new ArtifactLayer(document.getElementById('accents'), document.getElementById('feature-panel'));
  artifacts.load().then(() => {
    accentsReady = true;
    onScroll();
  }).catch((error) => {
    console.warn('Guide artifacts could not load', error);
    document.getElementById('accents').hidden = true;
  });
  onScroll();
  if (new URLSearchParams(location.search).has('capture')) {
    document.body.classList.add('is-capture');
    film.idleHold = true;
    window.__capture = {
      async show(nextTime, captureTime) {
        artifacts.captureTime = captureTime;
        if (nextTime <= 0.001) {
          window.scrollTo(0, 0);
          film.setIdle(true);
          await film.seekIdle(film.idleTimeFor(captureTime));
          progress = 0;
          time = 0;
        } else {
          const max = Math.max(1, pin.offsetHeight - window.innerHeight);
          window.scrollTo(0, (nextTime / FILM.duration) * max);
          progress = pinProgress();
          time = progress * FILM.duration;
          await film.seekAndDraw(time);
        }
        updateChrome();
        artifacts.captureTime = captureTime;
        artifacts.renderFrame();
        return window.__film;
      },
      paint(captureTime) {
        artifacts.captureTime = captureTime;
        artifacts.renderFrame();
      },
    };
  }
}

fillPhases();
applyPlateAssets();

document.querySelectorAll('[data-sample]').forEach((button) => button.addEventListener('click', openSample));
document.querySelector('[data-close-sample]').addEventListener('click', closeSample);
document.querySelectorAll('[data-showcase]').forEach((link) => link.addEventListener('click', goShowcase));
motionToggle.addEventListener('click', () => {
  setStill(!forceStill);
  if (!forceStill && !film) bootFilm();
  else onScroll();
});
window.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') {
    closeSample();
    artifacts?.close();
  }
});
window.addEventListener('scroll', onScroll, { passive: true });
window.addEventListener('resize', () => {
  applyPlateAssets();
  onScroll();
});
reduced.addEventListener('change', () => {
  if (reduced.matches) setStill(true);
});

if (location.hash === '#showcase') {
  requestAnimationFrame(() => {
    const target = document.getElementById('showcase');
    window.scrollTo(0, forceStill ? target.offsetTop : pin.offsetHeight);
    target.focus({ preventScroll: true });
  });
}

bootFilm();
