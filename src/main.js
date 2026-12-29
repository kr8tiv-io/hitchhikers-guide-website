import './styles.css';
import 'lenis/dist/lenis.css';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import Lenis from 'lenis';
import {
  FILM,
  JOURNEY,
  PHASES,
  assetUrl,
  filmFrameFromProgress,
  filmTimeFromProgress,
  isPortraitFilm,
  rangeOpacity,
  smoothstep,
} from './film.js';
import { FilmFrames } from './frames.js';
import { ArtifactLayer } from './artifacts.js';

gsap.registerPlugin(ScrollTrigger, SplitText);

const pin = document.getElementById('top');
const stage = document.getElementById('stage');
const nav = document.getElementById('nav');
const hero = document.getElementById('hero-copy');
const caption = document.getElementById('caption');
const closing = document.getElementById('closing');
const journey = document.getElementById('journey');
const journeyKicker = document.getElementById('journey-kicker');
const journeyTitle = document.getElementById('journey-title');
const journeyLine = document.getElementById('journey-line');
const scrimHero = document.getElementById('scrim-hero');
const scrimCaption = document.getElementById('scrim-caption');
const scrimClosing = document.getElementById('scrim-closing');
const scrimNav = document.getElementById('scrim-nav');
const still = document.getElementById('still');
const sampleDrawer = document.getElementById('sample-drawer');
const featurePanel = document.getElementById('feature-panel');
const motionToggle = document.getElementById('motion-toggle');

const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
let forceStill = reduced.matches;
let film = null;
let artifacts = null;
let accentsReady = false;
let time = 0;
let lenis = null;
let filmTrigger = null;
let captionSplit = null;
const drawnFrames = new Set();
let lastDrawn = -1;
let maxJump = 0;

function plateMode() {
  return isPortraitFilm() ? 'mobile' : 'desktop';
}

function pinLength() {
  const vh = isPortraitFilm() ? FILM.pinVh.mobile : FILM.pinVh.desktop;
  return `${vh}%`;
}

function applyPlateAssets() {
  const plates = FILM.plates[plateMode()];
  document.getElementById('poster').src = assetUrl(plates.poster);
  document.getElementById('still-hero-img').src = assetUrl(plates.poster);
  document.getElementById('still-end-img').src = assetUrl(plates.endPoster);
}

function fillPhases() {
  const list = document.getElementById('phases-list');
  PHASES.forEach((phase) => {
    const item = document.createElement('li');
    item.className = 'phase-card reveal';
    item.innerHTML = `<a href="${phase.href}"><strong>${phase.name}</strong><span>${phase.line}</span></a>`;
    list.appendChild(item);
  });
}

function setStill(on) {
  forceStill = on;
  document.body.classList.toggle('is-still', on);
  still.hidden = !on;
  motionToggle.hidden = false;
  motionToggle.textContent = on ? 'Use scroll film' : 'Less motion';
  if (on) {
    nav.classList.remove('is-dark');
    artifacts?.close();
    filmTrigger?.kill();
    filmTrigger = null;
    lenis?.destroy();
    lenis = null;
  }
}

function journeyAt(now) {
  if (now >= FILM.beats.diveClear.start && now <= FILM.beats.diveClear.end) return null;
  return JOURNEY.find((entry) => now >= entry.start && now <= entry.end) || null;
}

function updateChrome() {
  const heroOpacity = 1 - smoothstep(FILM.beats.heroFade.start, FILM.beats.heroFade.end, time);
  hero.style.opacity = String(heroOpacity);
  hero.style.pointerEvents = heroOpacity > 0.2 ? 'auto' : 'none';
  hero.toggleAttribute('inert', heroOpacity <= 0.2);
  scrimHero.style.opacity = String(isPortraitFilm() && heroOpacity > 0.05 ? 1 : 0);

  const theme = smoothstep(FILM.beats.navTheme.start, FILM.beats.navTheme.end, time);
  const phases = document.getElementById('phases');
  const pastFilm = phases.getBoundingClientRect().top < window.innerHeight - 72;
  const start = document.getElementById('start');
  const overDarkEnd = start.getBoundingClientRect().top < 72;
  const brightPortal = !pastFilm && time >= 4.85 && time <= 6.55;
  nav.classList.toggle('is-dark', overDarkEnd || (!pastFilm && (theme > 0.45 || brightPortal)));
  nav.classList.toggle('is-bright-nav', !pastFilm && ((time >= 12.15 && time <= 19.85) || brightPortal));
  nav.classList.toggle('is-end', overDarkEnd);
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
  scrimNav.classList.toggle('is-dark', !pastFilm && theme > 0.45);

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
  if (caption.textContent !== captionText) {
    captionSplit?.revert();
    caption.textContent = captionText;
    captionSplit = captionText
      ? SplitText.create(caption, { type: 'words', wordsClass: 'caption-word' })
      : null;
  }
  caption.style.opacity = String(captionOpacity);
  caption.classList.toggle('is-whisper', whisper);
  if (captionSplit) {
    captionSplit.words.forEach((word, index) => {
      const local = Math.max(0, Math.min(1, captionOpacity * 1.35 - index * 0.06));
      word.style.opacity = String(local);
      word.style.transform = `translateY(${(1 - local) * 12}px)`;
    });
  }
  scrimCaption.style.opacity = String(captionOpacity);

  const phase = journeyAt(time);
  const heroGone = time >= FILM.beats.heroFade.end;
  const journeyOpacity = phase && heroGone ? rangeOpacity(time, phase.start, phase.end, 0.28) : 0;
  journey.style.opacity = String(journeyOpacity);
  journey.classList.toggle('is-on', journeyOpacity > 0.2);
  if (phase) {
    journeyKicker.textContent = 'The journey';
    journeyTitle.textContent = phase.name;
    journeyLine.textContent = phase.line;
  }

  const closingOpacity = smoothstep(FILM.beats.closing.start, FILM.beats.closing.start + 0.45, time);
  closing.style.opacity = String(closingOpacity);
  closing.classList.toggle('is-on', closingOpacity > 0.4);
  closing.toggleAttribute('inert', closingOpacity <= 0.4);
  scrimClosing.style.opacity = String(Math.max(closingOpacity, rangeOpacity(time, 24.6, 27, 0.3) * 0.35));

  artifacts?.update(time);

}

function filmState() {
  return {
    time,
    frame: film?.frame ?? 0,
    drawnFrame: film?.drawnFrame ?? -1,
    loadedCount: film?.loadedCount ?? 0,
    distinctFrames: drawnFrames.size,
    maxJump,
    ready: Boolean(film?.ready),
    failed: Boolean(film?.failed),
    mode: plateMode(),
    accentsReady,
    progress: filmTrigger ? filmTrigger.progress : 0,
  };
}

Object.defineProperty(window, '__film', {
  configurable: true,
  get: filmState,
});

function recordDraw(drawn) {
  drawnFrames.add(drawn);
  if (lastDrawn >= 0) maxJump = Math.max(maxJump, Math.abs(drawn - lastDrawn));
  lastDrawn = drawn;
}

window.__resetFilmStats = () => {
  drawnFrames.clear();
  lastDrawn = -1;
  maxJump = 0;
};

function setupLenis() {
  const desktopWheel = window.matchMedia('(pointer: fine) and (min-width: 821px)').matches;
  if (!desktopWheel || reduced.matches) return;
  lenis = new Lenis({
    autoRaf: false,
    smoothWheel: true,
    lerp: 0.09,
  });
  lenis.on('scroll', () => {
    ScrollTrigger.update();
    updateChrome();
  });
  gsap.ticker.add((tick) => {
    lenis.raf(tick * 1000);
  });
  gsap.ticker.lagSmoothing(0);
}

function setupFilmTimeline() {
  const playhead = { progress: 0 };
  const timeline = gsap.timeline({
    scrollTrigger: {
      id: 'film',
      trigger: pin,
      start: 'top top',
      end: () => `+=${pinLength()}`,
      pin: stage,
      scrub: FILM.scrub,
      anticipatePin: 1,
      invalidateOnRefresh: true,
    },
  });
  filmTrigger = timeline.scrollTrigger;
  timeline.to(playhead, {
    progress: 1,
    duration: FILM.duration,
    ease: 'none',
    onUpdate: () => {
      const progress = playhead.progress;
      time = filmTimeFromProgress(progress);
      film?.draw(filmFrameFromProgress(progress));
      updateChrome();
    },
  });
  timeline.to(hero.querySelectorAll('h1 span'), { yPercent: -18, autoAlpha: 0, stagger: 0.04, duration: 0.7, ease: 'none' }, FILM.beats.heroFade.start);
  timeline.to(hero.querySelector('.lead'), { autoAlpha: 0, y: -16, duration: 0.55, ease: 'none' }, FILM.beats.heroFade.start + 0.08);
  timeline.to(hero.querySelector('.hero-actions'), { autoAlpha: 0, y: -12, duration: 0.5, ease: 'none' }, FILM.beats.heroFade.start + 0.12);
}

function setupSectionMotion() {
  gsap.utils.toArray('.reveal').forEach((element) => {
    gsap.from(element, {
      y: 36,
      autoAlpha: 0,
      duration: 0.7,
      ease: 'power2.out',
      scrollTrigger: {
        trigger: element,
        start: 'top 86%',
        toggleActions: 'play none none reverse',
      },
    });
  });
}

function scrollToSection(hash) {
  const target = document.querySelector(hash);
  if (!target) return;
  if (lenis) {
    lenis.scrollTo(target, {
      offset: -72,
      duration: 1.15,
      onComplete: () => {
        ScrollTrigger.update();
        updateChrome();
      },
    });
  } else {
    target.scrollIntoView({ behavior: reduced.matches ? 'auto' : 'smooth' });
  }
  requestAnimationFrame(() => {
    ScrollTrigger.update();
    updateChrome();
  });
}

function openSample() {
  sampleDrawer.hidden = false;
}
function closeSample() {
  sampleDrawer.hidden = true;
}

async function bootFilm() {
  applyPlateAssets();
  if (forceStill) {
    setStill(true);
    return;
  }
  film = new FilmFrames({
    stage,
    poster: document.getElementById('poster'),
    canvas: document.getElementById('film-canvas'),
    backdrop: document.getElementById('backdrop'),
  });
  film.onDraw = (drawn, requested, notify = true) => {
    recordDraw(drawn);
    if (notify) updateChrome();
  };
  const ok = await film.load();
  if (!ok) {
    setStill(true);
    return;
  }
  motionToggle.hidden = false;
  setupLenis();
  setupFilmTimeline();
  setupSectionMotion();
  updateChrome();
  artifacts = new ArtifactLayer(document.getElementById('accents'), featurePanel);
  artifacts.load().then(() => {
    accentsReady = true;
    updateChrome();
  }).catch((error) => {
    console.warn('Guide artifacts could not load', error);
    document.getElementById('accents').hidden = true;
  });
  ScrollTrigger.refresh();
}

fillPhases();
applyPlateAssets();

document.querySelectorAll('[data-sample]').forEach((button) => button.addEventListener('click', openSample));
document.querySelectorAll('[data-close-sample]').forEach((button) => button.addEventListener('click', closeSample));
document.querySelectorAll('a[href^="#"]').forEach((link) => {
  link.addEventListener('click', (event) => {
    const hash = link.getAttribute('href');
    if (!hash || hash === '#') return;
    const target = document.querySelector(hash);
    if (!target) return;
    event.preventDefault();
    scrollToSection(hash);
    history.replaceState(null, '', hash);
    if (target.hasAttribute('tabindex')) target.focus({ preventScroll: true });
  });
});
motionToggle.addEventListener('click', async () => {
  setStill(!forceStill);
  if (!forceStill && !film) await bootFilm();
  else if (!forceStill) window.location.reload();
});
window.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') {
    closeSample();
    artifacts?.close();
  }
});
window.addEventListener('scroll', () => {
  if (!forceStill) updateChrome();
}, { passive: true });
window.addEventListener('resize', () => {
  applyPlateAssets();
  if (!forceStill) {
    film?.resize();
    updateChrome();
    ScrollTrigger.refresh();
  }
});
reduced.addEventListener('change', () => {
  if (reduced.matches) setStill(true);
});

if (location.hash && location.hash !== '#top') {
  requestAnimationFrame(() => scrollToSection(location.hash));
}

bootFilm();
