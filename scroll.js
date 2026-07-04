// scroll.js — the narrative spine of the site. Lenis provides buttery
// smooth scrolling; GSAP ScrollTrigger choreographs every reveal, pin,
// horizontal rail and camera move, and drives the Core's morph state.

import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { isMobileViewport, prefersReducedMotion, animateCount } from './utils.js';

gsap.registerPlugin(ScrollTrigger);

export function initSmoothScroll() {
  const reduced = prefersReducedMotion();
  const lenis = new Lenis({
    duration: reduced ? 0.1 : 1.15,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: true,
    wheelMultiplier: 1,
    touchMultiplier: 1.15,
  });

  lenis.on('scroll', ScrollTrigger.update);

  gsap.ticker.add((time) => {
    lenis.raf(time * 1000);
  });
  gsap.ticker.lagSmoothing(0);

  return lenis;
}

export function initProgressBar() {
  const bar = document.querySelector('.progress-bar__fill');
  ScrollTrigger.create({
    trigger: document.body,
    start: 'top top',
    end: 'bottom bottom',
    onUpdate: (self) => {
      gsap.set(bar, { scaleX: self.progress });
    },
  });
}

function splitTextToSpans(el) {
  if (el.dataset.split === 'true') return el.querySelectorAll('.word');
  const text = el.textContent.trim();
  el.textContent = '';
  el.dataset.split = 'true';
  const words = text.split(/\s+/);
  words.forEach((word, i) => {
    const wrap = document.createElement('span');
    wrap.className = 'word';
    wrap.style.overflow = 'hidden';
    wrap.style.display = 'inline-block';
    wrap.style.verticalAlign = 'top';
    const inner = document.createElement('span');
    inner.className = 'word__inner';
    inner.style.display = 'inline-block';
    inner.textContent = word + (i < words.length - 1 ? '\u00A0' : '');
    wrap.appendChild(inner);
    el.appendChild(wrap);
  });
  return el.querySelectorAll('.word');
}

function initTextReveals() {
  document.querySelectorAll('[data-reveal-text]').forEach((el) => {
    const words = splitTextToSpans(el);
    gsap.set(Array.from(words).map((w) => w.firstChild), { yPercent: 110, opacity: 0 });
    ScrollTrigger.create({
      trigger: el,
      start: 'top 85%',
      onEnter: () =>
        gsap.to(
          Array.from(words).map((w) => w.firstChild),
          {
            yPercent: 0,
            opacity: 1,
            duration: 1.1,
            ease: 'power4.out',
            stagger: 0.03,
          }
        ),
      once: true,
    });
  });
}

function initFadeUps() {
  gsap.utils.toArray('[data-reveal]').forEach((el) => {
    const delay = parseFloat(el.dataset.revealDelay || '0');
    gsap.set(el, { y: 48, opacity: 0 });
    ScrollTrigger.create({
      trigger: el,
      start: 'top 88%',
      once: true,
      onEnter: () =>
        gsap.to(el, {
          y: 0,
          opacity: 1,
          duration: 1,
          delay,
          ease: 'power3.out',
        }),
    });
  });
}

function initStaggerGroups() {
  gsap.utils.toArray('[data-stagger-group]').forEach((group) => {
    const items = group.querySelectorAll('[data-stagger-item]');
    gsap.set(items, { y: 40, opacity: 0 });
    ScrollTrigger.create({
      trigger: group,
      start: 'top 80%',
      once: true,
      onEnter: () =>
        gsap.to(items, {
          y: 0,
          opacity: 1,
          duration: 0.9,
          stagger: 0.09,
          ease: 'power3.out',
        }),
    });
  });
}

function initCounters() {
  gsap.utils.toArray('[data-counter]').forEach((el) => {
    const target = parseFloat(el.dataset.counter);
    const suffix = el.dataset.suffix || '';
    ScrollTrigger.create({
      trigger: el,
      start: 'top 85%',
      once: true,
      onEnter: () => animateCount(el, target, 1800, suffix),
    });
  });
}

function initHorizontalRail(sectionSelector, railSelector) {
  const section = document.querySelector(sectionSelector);
  if (!section) return;
  const rail = section.querySelector(railSelector);
  if (!rail) return;

  if (isMobileViewport()) {
    rail.style.overflowX = 'auto';
    rail.style.display = 'flex';
    rail.style.scrollSnapType = 'x mandatory';
    return;
  }

  const getDistance = () => rail.scrollWidth - section.offsetWidth;

  const tween = gsap.to(rail, {
    x: () => -getDistance(),
    ease: 'none',
  });

  ScrollTrigger.create({
    trigger: section,
    start: 'top top',
    end: () => `+=${getDistance()}`,
    pin: true,
    animation: tween,
    scrub: 1,
    invalidateOnRefresh: true,
  });
}

function initProcessSection(sceneManager) {
  const section = document.querySelector('.process');
  if (!section) return;
  const steps = section.querySelectorAll('.process__step');
  if (isMobileViewport()) {
    steps.forEach((step, i) => {
      ScrollTrigger.create({
        trigger: step,
        start: 'top 70%',
        once: true,
        onEnter: () => step.classList.add('is-active'),
      });
    });
    return;
  }

  ScrollTrigger.create({
    trigger: section,
    start: 'top top',
    end: `+=${steps.length * 100}%`,
    pin: true,
    scrub: 0.4,
    onUpdate: (self) => {
      const idx = Math.min(steps.length - 1, Math.floor(self.progress * steps.length));
      steps.forEach((s, i) => s.classList.toggle('is-active', i === idx));
      if (sceneManager?.ready) {
        sceneManager.setCameraDolly(
          6.4 - self.progress * 1.2,
          Math.sin(self.progress * Math.PI * 2) * 0.6,
          Math.cos(self.progress * Math.PI * 2) * 0.2
        );
      }
    },
  });
}

function initTestimonials() {
  const section = document.querySelector('.testimonials');
  if (!section) return;
  const cards = section.querySelectorAll('.testimonial-card');
  if (cards.length < 2) return;

  gsap.set(cards, { opacity: 0, y: 60, rotate: (i) => (i % 2 === 0 ? -2 : 2) });
  gsap.set(cards[0], { opacity: 1, y: 0 });

  ScrollTrigger.create({
    trigger: section,
    start: 'top top',
    end: `+=${(cards.length - 1) * 90}%`,
    pin: true,
    scrub: 0.5,
    onUpdate: (self) => {
      const idx = Math.min(cards.length - 1, Math.round(self.progress * (cards.length - 1)));
      cards.forEach((card, i) => {
        gsap.to(card, {
          opacity: i === idx ? 1 : 0,
          y: i === idx ? 0 : 60,
          duration: 0.5,
          overwrite: 'auto',
        });
      });
      const dots = section.querySelectorAll('.testimonial-dots span');
      dots.forEach((d, i) => d.classList.toggle('is-active', i === idx));
    },
  });
}

function initCoreNarrative(sceneManager, lightingRig, particleField) {
  if (!sceneManager) return;

  ScrollTrigger.create({
    trigger: '.hero',
    start: 'top top',
    end: 'bottom top',
    scrub: true,
    onUpdate: (self) => {
      sceneManager.setMorph(self.progress * 0.4);
      sceneManager.setAmpBoost(1 - self.progress * 0.2);
    },
  });

  ScrollTrigger.create({
    trigger: '.about',
    start: 'top center',
    end: 'bottom center',
    onEnter: () => sceneManager.setGeometry('ico'),
    onEnterBack: () => sceneManager.setGeometry('ico'),
  });

  ScrollTrigger.create({
    trigger: '.solutions',
    start: 'top center',
    onEnter: () => {
      sceneManager.setGeometry('sphere');
      sceneManager.setMorph(0.75);
    },
    onEnterBack: () => {
      sceneManager.setGeometry('sphere');
      sceneManager.setMorph(0.75);
    },
  });

  ScrollTrigger.create({
    trigger: '.process',
    start: 'top center',
    onEnter: () => {
      sceneManager.setGeometry('torus');
      sceneManager.setMorph(0.9);
      lightingRig?.setMood(1.3);
    },
    onEnterBack: () => {
      sceneManager.setGeometry('torus');
      lightingRig?.setMood(1.3);
    },
    onLeave: () => lightingRig?.setMood(1),
    onLeaveBack: () => lightingRig?.setMood(1),
  });

  ScrollTrigger.create({
    trigger: '.stats',
    start: 'top center',
    onEnter: () => {
      sceneManager.setGeometry('sphere');
      sceneManager.setMorph(1);
      sceneManager.setAmpBoost(1.4);
    },
    onEnterBack: () => sceneManager.setGeometry('sphere'),
  });

  ScrollTrigger.create({
    trigger: '.contact',
    start: 'top center',
    onEnter: () => {
      sceneManager.setGeometry('ico');
      sceneManager.setMorph(0.5);
      sceneManager.setAmpBoost(1);
    },
  });

  // The Core's visual presence fades as the canvas moves behind ordinary
  // content sections and returns to full strength near the hero/contact.
  gsap.utils.toArray('.canvas-dim').forEach((section) => {
    ScrollTrigger.create({
      trigger: section,
      start: 'top bottom',
      end: 'bottom top',
      onUpdate: (self) => {
        const opacity = 1 - Math.sin(self.progress * Math.PI) * 0.55;
        gsap.set('#webgl-canvas', { opacity });
      },
    });
  });
}

function initPinnedSectionLabel() {
  const label = document.querySelector('.section-index');
  if (!label) return;
  const sections = gsap.utils.toArray('[data-section-name]');
  sections.forEach((section) => {
    ScrollTrigger.create({
      trigger: section,
      start: 'top center',
      end: 'bottom center',
      onEnter: () => (label.textContent = section.dataset.sectionName),
      onEnterBack: () => (label.textContent = section.dataset.sectionName),
    });
  });
}

export function initScrollExperience({ sceneManager, lightingRig, particleField } = {}) {
  initTextReveals();
  initFadeUps();
  initStaggerGroups();
  initCounters();
  initHorizontalRail('.solutions', '.solutions__rail');
  initHorizontalRail('.case-studies', '.case-studies__rail');
  initProcessSection(sceneManager);
  initTestimonials();
  initCoreNarrative(sceneManager, lightingRig, particleField);
  initPinnedSectionLabel();

  ScrollTrigger.refresh();

  window.addEventListener(
    'resize',
    () => {
      clearTimeout(window.__srTO);
      window.__srTO = setTimeout(() => ScrollTrigger.refresh(), 200);
    },
    { passive: true }
  );
}
