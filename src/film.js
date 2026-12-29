/**
 * Single swap point for the film plates and beat map.
 *
 * Replacement footage should keep these file names, the 27.00s duration,
 * 24 fps, and the same framing. Drop the new files into public/film/desktop
 * and public/film/mobile, regenerate the WebP frame sequences, then adjust
 * the times below only if the cut changes.
 */

export const FILM = {
  version: 'v2-photoreal-space',
  duration: 27,
  fps: 24,
  frameCount: 648,
  idleDuration: 5.041667,
  pinVh: { desktop: 1200, mobile: 1100 },
  scrub: 1,
  plates: {
    desktop: {
      idle: 'film/desktop/hero-idle-web-desktop.mp4',
      story: 'film/desktop/story-web-desktop.mp4',
      frames: 'film/desktop/frames',
      poster: 'film/desktop/hero-poster-desktop.jpg',
      endPoster: 'film/desktop/story-end-poster-desktop.jpg',
      width: 1920,
      height: 1080,
      idleCalmEnd: 0.417,
    },
    mobile: {
      idle: 'film/mobile/hero-idle-web-mobile.mp4',
      story: 'film/mobile/story-web-mobile.mp4',
      frames: 'film/mobile/frames',
      poster: 'film/mobile/hero-poster-mobile.jpg',
      endPoster: 'film/mobile/story-end-poster-mobile.jpg',
      width: 640,
      height: 960,
      idleCalmEnd: 0.25,
    },
  },
  beats: {
    heroFade: { start: 2.6, end: 3.8 },
    dropClear: { start: 2.05, end: 5.35 },
    navTheme: { start: 5.15, end: 5.65 },
    nebula: { start: 5.4, end: 9.5 },
    accretion: { start: 9.5, end: 13.96 },
    diveClear: { start: 15.5, end: 19.5 },
    emerge: { start: 19.5, end: 21.0 },
    settle: { start: 21.0, end: 25.2 },
    closing: { start: 25.2, end: 27.0 },
    mobileGlobeTight: { start: 12.5, end: 14.5 },
  },
  // copy.md captions, retimed onto the v2 beats.
  captions: [
    {
      id: 'lock-visuals',
      text: 'Lock the visuals before a single line of code is written.',
      start: 9.8,
      end: 12.4,
    },
    {
      id: 'true-to-design',
      text: 'Every frame, layout, and motion beat stays true to the approved design.',
      start: 19.55,
      end: 21.0,
    },
  ],
};

export const LINKS = {
  repo: 'https://github.com/kr8tiv-ai/hitchhikers-guide-to-web-design',
  guide: 'https://github.com/kr8tiv-ai/hitchhikers-guide-to-web-design#quick-start',
  docs: 'https://github.com/kr8tiv-ai/hitchhikers-guide-to-web-design#desk-walkthrough',
  tryIt: 'https://github.com/kr8tiv-ai/hitchhikers-guide-to-web-design#try-it',
  howItWorks: 'https://github.com/kr8tiv-ai/hitchhikers-guide-to-web-design#how-it-works-six-phases',
  phases: {
    dontPanic: 'https://github.com/kr8tiv-ai/hitchhikers-guide-to-web-design#1-dont-panic-the-interview',
    babelFish: 'https://github.com/kr8tiv-ai/hitchhikers-guide-to-web-design#2-babel-fish-the-brand',
    deepThought: 'https://github.com/kr8tiv-ai/hitchhikers-guide-to-web-design#3-deep-thought-the-plan',
    drive: 'https://github.com/kr8tiv-ai/hitchhikers-guide-to-web-design#4-improbability-drive-the-build',
    mostlyHarmless: 'https://github.com/kr8tiv-ai/hitchhikers-guide-to-web-design#5-mostly-harmless-the-review',
    soLong: 'https://github.com/kr8tiv-ai/hitchhikers-guide-to-web-design#6-so-long-and-thanks-for-all-the-fish-the-launch',
  },
};

export const ARTIFACTS = [
  {
    id: 'dont-panic',
    file: 'film/models/hitchhiker-dont-panic-emblem.glb',
    label: "Don't Panic",
    opens: 'The interview',
    phase: "Don't Panic: the interview",
    reaction: 'glow',
    summary:
      'A deep interview writes the Site Brief, then asks what the Guide got wrong. Answer, Suggest, or Skip, one question at a time.',
    detail:
      'The interview covers experience, brand, goals, competitors, taste, motion, budget, and hosting. It saves as you go and resumes in the same folder.',
    href: LINKS.phases.dontPanic,
    action: 'Read the interview phase',
    fit: 1.16,
    pose: { x: 0.08, y: 0.18, z: 0 },
    panelPose: { x: 0.06, y: 0.16, z: 0 },
    panelFit: 1.42,
    windows: {
      desktop: [{ start: 0.0, end: 1.55, x: 8.5, y: 80 }],
      mobile: [{ start: 0.0, end: 1.48, x: 13, y: 28 }],
    },
  },
  {
    id: 'babel-fish',
    file: 'film/models/hitchhiker-babel-fish.glb',
    label: 'Babel Fish',
    opens: 'The brand',
    phase: 'Babel Fish: the brand',
    reaction: 'dart',
    summary:
      'Positioning, palette, type, imagery, and voice become a brand kit you approve before the plan is written.',
    detail:
      'Already have a brand? Upload it and skip ahead. The Guide still asks whether the kit is right, and offers to improve it.',
    href: LINKS.phases.babelFish,
    action: 'Read the brand phase',
    fit: 1.34,
    pose: { x: 0.06, y: 0.08, z: 0.04 },
    panelPose: { x: 0.04, y: 0.1, z: 0 },
    panelFit: 1.64,
    windows: {
      desktop: [
        { start: 0.0, end: 1.55, x: 22, y: 80 },
        { start: 6.25, end: 9.15, x: 86, y: 36 },
      ],
      mobile: [
        { start: 0.0, end: 1.48, x: 86, y: 1 },
        { start: 6.3, end: 9.05, x: 82, y: 14 },
      ],
    },
  },
  {
    id: 'drive',
    file: 'film/models/hitchhiker-improbability-drive.glb',
    label: 'Improbability Drive',
    opens: 'The build',
    phase: 'Improbability Drive: the build',
    reaction: 'spin',
    summary:
      'Each prompt runs in a fresh Grok Build session. One prompt is one job and one commit.',
    detail:
      'Page prompts carry the sketches you approved. A miss is photographed, fixed, and shot again. If it is still off, the queue pauses.',
    href: LINKS.phases.drive,
    action: 'Read the build phase',
    fit: 1.22,
    pose: { x: 0.22, y: 0.12, z: 0 },
    panelPose: { x: 0.22, y: 0.28, z: 0 },
    panelFit: 1.46,
    windows: {
      desktop: [
        { start: 0.0, end: 1.55, x: 36, y: 80 },
        { start: 6.2, end: 9.2, x: 9, y: 48 },
      ],
      mobile: [
        { start: 0.0, end: 1.48, x: 15, y: 1 },
        { start: 6.25, end: 9.05, x: 18, y: 14 },
      ],
    },
  },
  {
    id: 'beacon',
    file: 'film/models/hitchhiker-sub-etha-beacon.glb',
    label: 'Sub-Etha',
    opens: 'The desk',
    phase: 'Desk walkthrough',
    reaction: 'ping',
    summary:
      'The local desk interviews you, then shows the brief, the brand, the queue, and the launch card.',
    detail:
      'A bare hh, with no subcommand, opens that same desk on this computer. The desk does not answer on a public address.',
    href: LINKS.docs,
    action: 'Open the desk walkthrough',
    fit: 1.24,
    pose: { x: 0.04, y: 0.16, z: 0 },
    panelPose: { x: 0.06, y: 0.22, z: 0 },
    panelFit: 1.48,
    windows: {
      desktop: [{ start: 9.85, end: 12.15, x: 80, y: 24 }],
      mobile: [{ start: 9.9, end: 12.05, x: 82, y: 78 }],
    },
  },
  {
    id: 'heart-of-gold',
    file: 'film/models/hitchhiker-heart-of-gold.glb',
    label: 'Heart of Gold',
    opens: 'The launch',
    phase: 'So Long and Thanks for All the Fish: the launch',
    reaction: 'warp',
    summary:
      'Preview on this computer first. Publishing waits until you name the host and say yes.',
    detail:
      'hh so-long reads the quality check for the version you have now. A missing or blocked check stops the command, and nothing is published.',
    href: LINKS.phases.soLong,
    action: 'Read the launch phase',
    fit: 1.42,
    pose: { x: 0.34, y: 0.58, z: 0.08 },
    panelPose: { x: 0.32, y: 0.52, z: 0.06 },
    panelFit: 1.92,
    wide: true,
    windows: {
      desktop: [{ start: 19.82, end: 24.4, x: 12, y: 36 }],
      mobile: [{ start: 19.82, end: 23.6, x: 28, y: 78 }],
    },
  },
  {
    id: 'orbital-ring',
    file: 'film/models/hitchhiker-orbital-ring.glb',
    label: 'Orbital ring',
    opens: 'The plan',
    phase: 'Deep Thought: the plan',
    reaction: 'spin',
    fit: 1.56,
    summary:
      'Deep Thought writes the PRD, the motion spec, the visual direction, and the prompt package. You approve all of it before anything is built.',
    detail:
      'Grok picks the framework, explains the trade-offs, and waits. The build queue stays closed until the plan and the sketches are approved.',
    href: LINKS.phases.deepThought,
    action: 'Read the plan phase',
    pose: { x: 0.42, y: 0.22, z: 0.06 },
    panelPose: { x: 0.16, y: 0.38, z: 0 },
    panelFit: 1.18,
    panel: 'globe-ring',
    windows: {
      desktop: [{ start: 10.05, end: 12.1, x: 88, y: 70 }],
      mobile: [{ start: 10.1, end: 12.0, x: 20, y: 78 }],
    },
  },
];

export const JOURNEY = [
  {
    name: "Don't Panic: the interview",
    line: 'The Guide interviews you, writes a Site Brief, and asks what it got wrong.',
    start: 0.35,
    end: 4.55,
  },
  {
    name: 'Babel Fish: the brand',
    line: 'Positioning, palette, type, imagery, and voice become a brand kit you approve.',
    start: 6.25,
    end: 9.15,
  },
  {
    name: 'Deep Thought: the plan',
    line: 'The PRD, motion spec, and prompt package wait for your approval.',
    start: 9.85,
    end: 12.2,
  },
  {
    name: 'Improbability Drive: the build',
    line: 'Each prompt is one job and one commit. The build has to match the approved sketches.',
    start: 12.35,
    end: 15.25,
  },
  {
    name: 'Mostly Harmless: the review',
    line: 'Quality gates, an anti-slop audit, and a jury score the built site.',
    start: 19.7,
    end: 22.15,
  },
  {
    name: 'So Long and Thanks for All the Fish: the launch',
    line: 'Preview on this computer, then publish only after you name the host and say yes.',
    start: 22.3,
    end: 24.85,
  },
];

export const PHASES = [
  {
    name: "Don't Panic: the interview",
    line: 'The Guide interviews you, writes a Site Brief, and asks what it got wrong.',
    href: LINKS.phases.dontPanic,
  },
  {
    name: 'Babel Fish: the brand',
    line: 'Positioning, palette, typography, imagery, and voice become a brand kit.',
    href: LINKS.phases.babelFish,
  },
  {
    name: 'Deep Thought: the plan',
    line: 'The PRD, motion spec, and prompt package wait for your approval.',
    href: LINKS.phases.deepThought,
  },
  {
    name: 'Improbability Drive: the build',
    line: 'Grok Build runs one prompt, one job, and one commit at a time.',
    href: LINKS.phases.drive,
  },
  {
    name: 'Mostly Harmless: the review',
    line: 'Quality gates, an anti-slop audit, and a jury score the built site.',
    href: LINKS.phases.mostlyHarmless,
  },
  {
    name: 'So Long and Thanks for All the Fish: the launch',
    line: 'Preview locally, then publish only after you name the host and say yes.',
    href: LINKS.phases.soLong,
  },
];

export function assetUrl(path) {
  const base = import.meta.env.BASE_URL || './';
  return `${base}${path}`.replace(/([^:]\/)\/+/g, '$1');
}

export function frameUrl(mode, index) {
  const frames = FILM.plates[mode].frames;
  return assetUrl(`${frames}/${String(index).padStart(3, '0')}.webp`);
}

export function filmTimeFromProgress(progress) {
  return clamp(progress) * FILM.duration;
}

export function filmFrameFromProgress(progress) {
  const last = FILM.frameCount - 1;
  return Math.round(clamp(progress) * last);
}

export function clamp(value, min = 0, max = 1) {
  return Math.min(max, Math.max(min, value));
}

export function lerp(a, b, t) {
  return a + (b - a) * t;
}

export function smoothstep(edge0, edge1, x) {
  const t = clamp((x - edge0) / (edge1 - edge0 || 1));
  return t * t * (3 - 2 * t);
}

export function rangeOpacity(time, start, end, fade = 0.28) {
  if (time <= start - fade || time >= end + fade) return 0;
  if (time < start) return smoothstep(start - fade, start, time);
  if (time > end) return 1 - smoothstep(end, end + fade, time);
  return 1;
}

export function isPortraitFilm() {
  return window.matchMedia('(max-width: 820px), (orientation: portrait)').matches;
}

export function containedFilmRect(viewportWidth = window.innerWidth, viewportHeight = window.innerHeight) {
  const plate = FILM.plates.mobile;
  const scale = Math.min(viewportWidth / plate.width, viewportHeight / plate.height);
  const width = plate.width * scale;
  const height = plate.height * scale;
  return {
    left: (viewportWidth - width) / 2,
    top: (viewportHeight - height) / 2,
    width,
    height,
  };
}

export function lightingMode(time) {
  if (time < FILM.beats.navTheme.start) return 'studio';
  // Emergence sits over a bright cloud sea, so the ship needs a brighter key than deep space.
  if (time >= 19.55 && time <= 24.35) return 'bright-space';
  return 'space';
}
