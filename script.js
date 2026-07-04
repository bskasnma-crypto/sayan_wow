// script.js — AXIOM main entry point.
// Boots the preloader, the WebGL "Core" scene, postprocessing, ambient
// particles, custom cursor, UI micro-interactions and the full scroll
// choreography, then runs a single shared render loop.

import { SceneManager } from './js/scene.js';
import { ParticleField } from './js/particles.js';
import { LightingRig } from './js/lighting.js';
import { PostFX } from './js/postprocessing.js';
import { initCursor } from './js/cursor.js';
import {
  initNav,
  initFAQAccordion,
  initTilt,
  initMarquee,
  initForm,
  initPreloader,
  heroIntroTimeline,
  splitHeroTitle,
} from './js/ui.js';
import { initSmoothScroll, initProgressBar, initScrollExperience } from './js/scroll.js';
import { prefersReducedMotion, isTouchDevice } from './js/utils.js';

async function boot() {
  document.body.classList.add('is-loading');
  splitHeroTitle();

  const preloader = initPreloader();

  const canvas = document.getElementById('webgl-canvas');
  const sceneManager = new SceneManager(canvas);

  let lightingRig, particleField, postFX;

  try {
    await sceneManager.init();
    lightingRig = new LightingRig(sceneManager.scene);
    particleField = new ParticleField(sceneManager.scene);
    postFX = new PostFX(sceneManager.renderer, sceneManager.scene, sceneManager.camera);
  } catch (err) {
    console.error('[AXIOM] WebGL scene failed to initialise, continuing without it:', err);
    canvas.style.display = 'none';
  }

  const cursor = initCursor();
  if (sceneManager.ready) {
    cursor.setNDCCallback((x, y) => sceneManager.setMouseNDC(x, y));
    sceneManager.setMouseStrengthTarget(isTouchDevice() ? 0 : 0.85);
  }

  initNav();
  initFAQAccordion();
  initTilt();
  initMarquee();
  initForm();

  const lenis = initSmoothScroll();
  initProgressBar();
  initScrollExperience({ sceneManager, lightingRig, particleField });

  window.addEventListener('load', () => {
    preloader.finish();
    heroIntroTimeline();
  });
  // Fallback in case 'load' already fired
  if (document.readyState === 'complete') {
    preloader.finish();
    heroIntroTimeline();
  }

  const reduced = prefersReducedMotion();

  function renderLoop() {
    if (sceneManager.ready) {
      sceneManager.update();
      lightingRig?.update(sceneManager.clock.elapsedTime);
      particleField?.update(sceneManager.clock.elapsedTime);
      if (postFX) {
        postFX.update(sceneManager.clock.elapsedTime);
        sceneManager.render(postFX.composer);
      } else {
        sceneManager.render();
      }
    }
    requestAnimationFrame(renderLoop);
  }

  if (!reduced || true) {
    // Even with reduced motion we keep a lightweight static-ish render
    // (ambient noise still animates gently) rather than a frozen canvas.
    requestAnimationFrame(renderLoop);
  }

  window.__AXIOM__ = { sceneManager, lightingRig, particleField, postFX, lenis };
}

boot();
