# The Hitchhiker's Guide to Web Design

Interactive 3D and scroll-video showcase for [The Hitchhiker's Guide to Web Design](https://github.com/kr8tiv-ai/hitchhikers-guide-to-web-design).

The page is one continuous WebGL scene. Scroll carries a single globe from the Hitchhiker droid's open hands, through an obsidian descent flanked by interactive artifact stations, into a wormhole warp, then an orbital-ring cradle above the open-source repo strip.

Scene 2 stations load compressed `.glb` files and keep a procedural fallback if a slot has no URL yet:

- Station 1: `hitchhiker-guide-slate.glb`
- Station 2: `hitchhiker-improbability-drive.glb`
- Station 3: `hitchhiker-42-monolith.glb`
- Station 4: `hitchhiker-babel-fish.glb`

Upcoming slots for the Sub-Etha beacon, DON'T PANIC emblem, and Heart of Gold stay swappable in `src/lib/stations.ts`.

## Stack

- Vite, React, TypeScript
- Three.js, React Three Fiber, Drei
- GSAP ScrollTrigger
- Tailwind CSS

## Assets

Production models live in `public/models/`:

- `hitchhiker-droid-rigged.glb`
- `hitchhiker-globe-web.glb`
- `hitchhiker-orbital-ring.glb`
- `hitchhiker-guide-slate.glb`
- `hitchhiker-improbability-drive.glb`
- `hitchhiker-42-monolith.glb`
- `hitchhiker-babel-fish.glb`

The wormhole plate lives at `public/video/v2-03-wormhole-warp.mp4` and is scrubbed to scroll during the Scene 2 to Scene 3 transition.

Artifact stations lazy-load after the hero. To swap a custom Tripo model into a slot, compress it for the web and set the matching `url` in `src/lib/stations.ts`.

```bash
npm run compress:artifacts -- artifacts/raw public/models 2048
```

The compressor writes Meshopt geometry and WebP textures sized to 1-2K so each artifact stays near or under 3 MB.

## Develop

```bash
npm install
npm run dev
```

## Verify

```bash
npm run typecheck
npm run build
```
