// ui.js — every non-WebGL interactive behaviour: navigation, accordion,
// card tilt, marquee, contact form, preloader sequence and the hero
// type-in reveal.

import { gsap } from 'gsap';
import { clamp, isTouchDevice } from './utils.js';

export function initNav() {
  const nav = document.querySelector('.nav');
  const toggle = document.querySelector('.nav__toggle');
  const menu = document.querySelector('.nav__menu');
  let open = false;

  toggle?.addEventListener('click', () => {
    open = !open;
    toggle.classList.toggle('is-active', open);
    menu.classList.toggle('is-open', open);
    document.body.classList.toggle('nav-open', open);
  });

  menu?.querySelectorAll('a').forEach((link) =>
    link.addEventListener('click', () => {
      open = false;
      toggle?.classList.remove('is-active');
      menu.classList.remove('is-open');
      document.body.classList.remove('nav-open');
    })
  );

  let lastY = window.scrollY;
  window.addEventListener('scroll', () => {
    const y = window.scrollY;
    nav?.classList.toggle('is-scrolled', y > 40);
    if (y > lastY && y > 200) nav?.classList.add('is-hidden');
    else nav?.classList.remove('is-hidden');
    lastY = y;
  });
}

export function initFAQAccordion() {
  const items = document.querySelectorAll('.faq-item');
  items.forEach((item) => {
    const trigger = item.querySelector('.faq-item__trigger');
    const panel = item.querySelector('.faq-item__panel');
    panel.style.height = '0px';

    trigger.addEventListener('click', () => {
      const isOpen = item.classList.contains('is-open');
      items.forEach((other) => {
        if (other !== item) {
          other.classList.remove('is-open');
          const otherPanel = other.querySelector('.faq-item__panel');
          gsap.to(otherPanel, { height: 0, duration: 0.5, ease: 'power3.inOut' });
        }
      });

      item.classList.toggle('is-open', !isOpen);
      if (!isOpen) {
        gsap.set(panel, { height: 'auto' });
        const h = panel.offsetHeight;
        gsap.fromTo(panel, { height: 0 }, { height: h, duration: 0.55, ease: 'power3.inOut' });
      } else {
        gsap.to(panel, { height: 0, duration: 0.5, ease: 'power3.inOut' });
      }
    });
  });
}

export function initTilt() {
  if (isTouchDevice()) return;
  document.querySelectorAll('[data-tilt]').forEach((card) => {
    const maxTilt = parseFloat(card.dataset.tiltMax || '8');
    const glow = card.querySelector('.card-glow');

    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const px = (e.clientX - rect.left) / rect.width;
      const py = (e.clientY - rect.top) / rect.height;
      const rotateY = (px - 0.5) * maxTilt * 2;
      const rotateX = (0.5 - py) * maxTilt * 2;

      gsap.to(card, {
        rotateX,
        rotateY,
        duration: 0.4,
        ease: 'power2.out',
        transformPerspective: 900,
      });

      if (glow) {
        gsap.to(glow, {
          opacity: 1,
          x: px * rect.width,
          y: py * rect.height,
          duration: 0.3,
        });
      }
    });

    card.addEventListener('mouseleave', () => {
      gsap.to(card, { rotateX: 0, rotateY: 0, duration: 0.6, ease: 'power3.out' });
      if (glow) gsap.to(glow, { opacity: 0, duration: 0.4 });
    });
  });
}

export function initMarquee() {
  document.querySelectorAll('[data-marquee]').forEach((track) => {
    const content = track.innerHTML;
    track.innerHTML = content + content;
    const speed = parseFloat(track.dataset.marqueeSpeed || '38');
    const distance = track.scrollWidth / 2;

    gsap.to(track, {
      x: -distance,
      duration: distance / speed,
      ease: 'none',
      repeat: -1,
    });
  });
}

export function initForm() {
  const form = document.querySelector('.contact-form');
  if (!form) return;
  const button = form.querySelector('button[type="submit"]');
  const successMsg = form.querySelector('.contact-form__success');

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const requiredFields = form.querySelectorAll('[required]');
    let valid = true;
    requiredFields.forEach((field) => {
      if (!field.value.trim()) {
        valid = false;
        field.classList.add('is-error');
        gsap.fromTo(field, { x: -6 }, { x: 0, duration: 0.4, ease: 'elastic.out(1, 0.3)' });
      } else {
        field.classList.remove('is-error');
      }
    });
    if (!valid) return;

    button.classList.add('is-loading');
    button.disabled = true;

    setTimeout(() => {
      button.classList.remove('is-loading');
      button.classList.add('is-sent');
      form.classList.add('is-submitted');
      if (successMsg) {
        gsap.fromTo(successMsg, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.6 });
      }
    }, 1400);
  });

  form.querySelectorAll('input, textarea').forEach((field) => {
    field.addEventListener('input', () => field.classList.remove('is-error'));
  });
}

export function initFAQNothingElse() {}

export function heroIntroTimeline() {
  const tl = gsap.timeline({ delay: 0.15 });
  const eyebrow = document.querySelector('.hero__eyebrow');
  const words = document.querySelectorAll('.hero__title .word__inner');
  const sub = document.querySelector('.hero__sub');
  const cta = document.querySelector('.hero__cta');
  const scrollCue = document.querySelector('.scroll-cue');

  tl.fromTo(eyebrow, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.7, ease: 'power3.out' })
    .fromTo(
      words,
      { yPercent: 120, opacity: 0 },
      { yPercent: 0, opacity: 1, duration: 1.1, stagger: 0.045, ease: 'power4.out' },
      '-=0.3'
    )
    .fromTo(sub, { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.9, ease: 'power3.out' }, '-=0.5')
    .fromTo(cta, { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.9, ease: 'power3.out' }, '-=0.6')
    .fromTo(
      scrollCue,
      { opacity: 0 },
      { opacity: 1, duration: 0.8, ease: 'power2.out' },
      '-=0.4'
    );

  return tl;
}

export function splitHeroTitle() {
  const el = document.querySelector('.hero__title');
  if (!el || el.dataset.split === 'true') return;
  el.dataset.split = 'true';
  const text = el.textContent.trim();
  el.textContent = '';
  text.split(/\s+/).forEach((word, i, arr) => {
    const wrap = document.createElement('span');
    wrap.className = 'word';
    wrap.style.overflow = 'hidden';
    wrap.style.display = 'inline-block';
    wrap.style.verticalAlign = 'top';
    const inner = document.createElement('span');
    inner.className = 'word__inner';
    inner.style.display = 'inline-block';
    inner.textContent = word + (i < arr.length - 1 ? '\u00A0' : '');
    wrap.appendChild(inner);
    el.appendChild(wrap);
  });
}

export function initPreloader(onComplete) {
  const loader = document.querySelector('.preloader');
  const percentEl = document.querySelector('.preloader__percent');
  let progress = 0;
  const target = { value: 0 };

  const interval = setInterval(() => {
    target.value = clamp(target.value + Math.random() * 18, 0, 92);
  }, 180);

  function tick() {
    progress += (target.value - progress) * 0.12;
    if (percentEl) percentEl.textContent = `${Math.round(progress)}%`;
    if (progress < 99.2) {
      requestAnimationFrame(tick);
    }
  }
  tick();

  return {
    finish: () => {
      clearInterval(interval);
      target.value = 100;
      if (percentEl) percentEl.textContent = '100%';
      gsap.to(loader, {
        opacity: 0,
        duration: 0.8,
        delay: 0.25,
        ease: 'power2.out',
        onComplete: () => {
          loader.style.display = 'none';
          document.body.classList.remove('is-loading');
          onComplete?.();
        },
      });
    },
  };
}
