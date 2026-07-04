// cursor.js — replaces the native cursor with a two-part dot + ring cursor
// that eases toward the pointer, dilates on hover targets, and snaps
// magnetically toward buttons that opt in via [data-magnetic].

import { gsap } from 'gsap';
import { isTouchDevice } from './utils.js';

export function initCursor() {
  if (isTouchDevice()) return { setNDCCallback: () => {} };

  const dot = document.createElement('div');
  dot.className = 'cursor-dot';
  const ring = document.createElement('div');
  ring.className = 'cursor-ring';
  document.body.append(ring, dot);

  let mouseX = window.innerWidth / 2;
  let mouseY = window.innerHeight / 2;
  let ringX = mouseX;
  let ringY = mouseY;

  let ndcCallback = () => {};

  window.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    gsap.set(dot, { x: mouseX, y: mouseY });

    const ndcX = (mouseX / window.innerWidth) * 2 - 1;
    const ndcY = -(mouseY / window.innerHeight) * 2 + 1;
    ndcCallback(ndcX, ndcY);
  });

  function raf() {
    ringX += (mouseX - ringX) * 0.16;
    ringY += (mouseY - ringY) * 0.16;
    gsap.set(ring, { x: ringX, y: ringY });
    requestAnimationFrame(raf);
  }
  raf();

  document.addEventListener('mouseleave', () => {
    gsap.to([dot, ring], { opacity: 0, duration: 0.3 });
  });
  document.addEventListener('mouseenter', () => {
    gsap.to([dot, ring], { opacity: 1, duration: 0.3 });
  });

  const hoverables = document.querySelectorAll(
    'a, button, [data-cursor-hover], input, textarea, select'
  );
  hoverables.forEach((el) => {
    el.addEventListener('mouseenter', () => ring.classList.add('is-hover'));
    el.addEventListener('mouseleave', () => ring.classList.remove('is-hover'));
  });

  document.querySelectorAll('[data-magnetic]').forEach((el) => {
    const strength = parseFloat(el.dataset.magnetic) || 0.4;
    el.addEventListener('mousemove', (e) => {
      const rect = el.getBoundingClientRect();
      const relX = e.clientX - rect.left - rect.width / 2;
      const relY = e.clientY - rect.top - rect.height / 2;
      gsap.to(el, {
        x: relX * strength,
        y: relY * strength,
        duration: 0.4,
        ease: 'power3.out',
      });
      ring.classList.add('is-magnetic');
    });
    el.addEventListener('mouseleave', () => {
      gsap.to(el, { x: 0, y: 0, duration: 0.5, ease: 'elastic.out(1, 0.4)' });
      ring.classList.remove('is-magnetic');
    });
  });

  // expose a way for other modules to react to raw NDC coordinates
  return {
    setNDCCallback: (fn) => {
      ndcCallback = fn;
    },
  };
}
