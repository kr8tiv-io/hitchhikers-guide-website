# The Hitchhiker's Guide to Web Design

Film-driven flagship site. The 27 second story film plays by itself, muted and inline, on a one-screen stage. Small Hitchhiker artifacts pop into the margins at the story beats. Click, tap, or use the keyboard to open a Guide feature and see the object react. Each object maps to a real Guide feature: the interview, the brand, the plan, the build, the local desk, and the launch. The live 3D stage from the earlier showcase is not used.

## Run

```bash
npm install
npm run dev
```

Production build:

```bash
npm run build
npm run preview
```

The build uses relative asset paths, so it can be hosted from any folder.

## Film swap

All plate paths, duration, captions, and accent windows live in `src/film.js`.

Replacement footage should keep these names:

- `public/film/desktop/story-web-desktop.mp4`
- `public/film/desktop/hero-idle-web-desktop.mp4`
- `public/film/desktop/hero-poster-desktop.jpg`
- `public/film/desktop/story-end-poster-desktop.jpg`
- `public/film/mobile/story-web-mobile.mp4`
- `public/film/mobile/hero-idle-web-mobile.mp4`
- `public/film/mobile/hero-poster-mobile.jpg`
- `public/film/mobile/story-end-poster-mobile.jpg`

The current plates are the approved v2 photoreal space cut. The story plays at normal speed. Captions, accents, and the closing follow the video clock. Scrolling to the showcase does not scrub or skip the film.

On portrait screens the 2:3 plate is fitted with `object-fit: contain`, so the globe and orbital ring stay inside the frame around 12.5s to 14.5s. A soft cover of the same frame fills the rest of the stage.

## Fallbacks

If the visitor prefers reduced motion, or a plate fails to load, the site shows the hero poster, the closing poster, the full pitch, and the same links.
