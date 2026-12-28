# The Hitchhiker's Guide to Web Design

Interactive 3D and scroll-video showcase for [The Hitchhiker's Guide to Web Design](https://github.com/kr8tiv-ai/hitchhikers-guide-to-web-design).

The page is one continuous WebGL scene. Scroll carries a single globe from the Hitchhiker droid's open hands, through an obsidian descent flanked by three interactive artifact stations, into a wormhole warp, then an orbital-ring cradle above the open-source repo strip.

Station 1 loads `hitchhiker-guide-slate.glb`. Stations 2 and 3 accept optional `.glb` URLs in `src/lib/stations.ts` and render metallic cyan procedural sculptures until those files are dropped in.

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

The wormhole plate lives at `public/video/v2-03-wormhole-warp.mp4` and is scrubbed to scroll during the Scene 2 to Scene 3 transition.

To swap a custom Tripo model into Station 2 or 3, place the file in `public/models/` and set the matching `url` on that station.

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
