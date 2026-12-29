# The Hitchhiker's Guide to Web Design

Film-driven flagship site. Scroll pins the 27 second story and scrubs a decoded WebP frame sequence on a canvas. GSAP ScrollTrigger drives the film, the hero, the captions, the six phases, and the 3D objects on one timeline. Small Hitchhiker artifacts sit in the margins at the story beats. Click, tap, or use the keyboard to open a Guide feature and see the object react.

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

All plate paths, duration, captions, pin length, and accent windows live in `src/film.js`.

Replacement footage should keep these names:

- `public/film/desktop/story-web-desktop.mp4`
- `public/film/desktop/hero-poster-desktop.jpg`
- `public/film/desktop/story-end-poster-desktop.jpg`
- `public/film/mobile/story-web-mobile.mp4`
- `public/film/mobile/hero-poster-mobile.jpg`
- `public/film/mobile/story-end-poster-mobile.jpg`

After replacing a story plate, regenerate its frames:

```bash
ffmpeg -y -i public/film/desktop/story-web-desktop.mp4 -c:v libwebp -quality 76 -start_number 0 public/film/desktop/frames/%03d.webp
ffmpeg -y -i public/film/mobile/story-web-mobile.mp4 -c:v libwebp -quality 76 -start_number 0 public/film/mobile/frames/%03d.webp
```

The current plates are the approved v2 photoreal space cut. The site loads frame 0 first, then fills coarser frames before the full sequence. Scroll only advances the frames.

On portrait screens the 2:3 plate is fitted with contain, so the globe and orbital ring stay inside the frame around 12.5s to 14.5s. A soft cover of the same frame fills the rest of the stage.

## Fallbacks

If the visitor prefers reduced motion, or a plate fails to load, the site shows the hero poster, the closing poster, the full pitch, and the same links.
