# AXIOM — AI Systems Studio

A cinematic, single-page experience for a fictional AI studio, built with
plain HTML/CSS/JS (ES Modules) plus Three.js, GSAP/ScrollTrigger, Lenis and
hand-written GLSL. No frameworks, no bundler required.

## What's inside

The whole site is anchored around **"The Core"** — one procedural, shader-lit
entity (an icosahedron, a torus knot, a high-res sphere blob — same GLSL
identity, different geometry) that morphs, rotates and reacts to your cursor
as you scroll. It's a fixed full-viewport WebGL canvas sitting behind the
content, with bloom, film grain, vignette and chromatic aberration applied
in a small custom postprocessing pipeline.

Every section (Hero, Studio, Services, Solutions, Process, Technology, Work,
Difference, Numbers, Voices, Pricing, FAQ, Contact) has its own scroll
choreography via GSAP ScrollTrigger — text splitting/reveals, staggered
grids, two pinned horizontal-scroll rails (Solutions, Work), a pinned
step-through Process section that drives camera movement, and a pinned
testimonial crossfade stack. Lenis powers the smooth scroll feel and is
synced to GSAP's ticker so ScrollTrigger stays perfectly in step.

## File structure

```
index.html              All markup/content
style.css               Full design system (tokens, layout, components)
script.js               Entry point — boots everything, owns the render loop
js/
  scene.js              Three.js scene + "The Core" shader mesh + mouse raycast
  particles.js           Ambient floating point-sprite dust field
  lighting.js            Minimal animated light rig
  postprocessing.js      EffectComposer: bloom + grain/vignette/aberration pass
  scroll.js              Lenis + all ScrollTrigger choreography
  cursor.js              Custom cursor, magnetic buttons
  ui.js                  Nav, FAQ accordion, card tilt, marquee, form, preloader
  utils.js               Math helpers + shader loader (#include resolver)
shaders/
  vertex.glsl            Core displacement (fbm noise + mouse attraction)
  fragment.glsl          Core lighting (fresnel rim, metallic + glow)
  noise.glsl              Simplex/fbm noise, shared via `#include`
  common.glsl             Fresnel/lighting/tonemap helpers, shared via `#include`
README.md
```

`utils.js` contains a tiny preprocessor that resolves `#include filename.glsl`
lines inside `vertex.glsl`/`fragment.glsl` by fetching and inlining the
referenced file from `/shaders`, so the noise and lighting code stay shared
and DRY without needing a build step.

## Running it

This project uses native ES module imports and `fetch()` to load the `.glsl`
files, both of which require an HTTP server — opening `index.html` directly
via `file://` will not work.

Pick any static server, for example:

```bash
# Python
python3 -m http.server 8080

# Node (no install needed)
npx serve .

# VS Code
Use the "Live Server" extension
```

Then open `http://localhost:8080` (or whichever port your tool prints).

**Requires an internet connection** — Three.js, GSAP, ScrollTrigger and
Lenis are loaded via an `importmap` from CDNs (unpkg/jsdelivr) rather than
bundled locally, so the project stays dependency-free on disk. If you need
a fully offline build, download those four libraries and point the
`importmap` in `index.html` at local paths instead.

## Performance notes

- Core geometry uses a moderate icosahedron subdivision (12) — smooth
  enough for the displacement shader without tanking frame rate.
- Pixel ratio is capped at 2 (1.5 on narrow/mobile viewports).
- Horizontal-scroll rails (Solutions, Work) fall back to native
  touch-scrolling on viewports under 900px instead of pinning, since pinned
  horizontal scroll feels wrong on touch.
- `prefers-reduced-motion` is respected: Lenis's easing collapses to near-
  instant and CSS transition/animation durations are clamped globally.
- All shader code is compiled once; per-frame work is a handful of uniform
  updates plus one draw call for the Core and one for the particle field.

## Design notes

Palette is a warm graphite base (`#0a0906`) with two accents used
deliberately: **champagne** (`#c9a876`) for craftsmanship/brand moments, and
**ice-blue** (`#bfe3f0`) for "intelligence" — the Core's fresnel rim blends
between the two. Display type is Bricolage Grotesque, body copy is Inter,
and all data/labels/eyebrows use IBM Plex Mono to read like instrumentation.
