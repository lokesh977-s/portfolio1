/* ═══════════════════════════════════════════════════════
   LOKESH S — PORTFOLIO JAVASCRIPT
   GSAP Animations + Particle Canvas + All Interactions
═══════════════════════════════════════════════════════ */

'use strict';

// ══════════════════════════════════════════
// HELPERS
// ══════════════════════════════════════════
const $ = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];
const clamp = (v, min, max) => Math.min(Math.max(v, min), max);

// Wait for GSAP to be ready
function onGSAPReady(cb) {
  if (window.gsap && window.ScrollTrigger) {
    gsap.registerPlugin(ScrollTrigger);
    cb();
  } else {
    // Poll until ready (scripts are deferred)
    const id = setInterval(() => {
      if (window.gsap && window.ScrollTrigger) {
        clearInterval(id);
        gsap.registerPlugin(ScrollTrigger);
        cb();
      }
    }, 40);
  }
}

// ══════════════════════════════════════════
// 1. LOADER
// ══════════════════════════════════════════
const loaderMessages = [
  'Initializing systems...',
  'Loading assets...',
  'Compiling modules...',
  'Almost ready...',
  'Launch!'
];

(function initLoader() {
  const loader    = $('#loader');
  const msgEl     = $('#loader-msg');
  if (!loader) return;

  let msgIdx = 0;
  const cycle = setInterval(() => {
    msgIdx = (msgIdx + 1) % loaderMessages.length;
    if (msgEl) msgEl.textContent = loaderMessages[msgIdx];
  }, 420);

  // Dismiss after 2.1s (fill animation = 1.8s + buffer)
  setTimeout(() => {
    clearInterval(cycle);
    loader.classList.add('done');
    loader.addEventListener('transitionend', () => loader.remove(), { once: true });
    // Kick off hero entrance after loader
    onGSAPReady(initHeroEntrance);
  }, 2100);
})();

// ══════════════════════════════════════════
// 2. HERO CANVAS PARTICLES
// ══════════════════════════════════════════
(function initParticles() {
  const canvas = $('#hero-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  let W, H, particles = [], mouseX = -9999, mouseY = -9999;

  const PARTICLE_COUNT = window.innerWidth < 640 ? 40 : 80;
  const COLORS = ['rgba(0,229,255,', 'rgba(180,79,255,', 'rgba(77,124,255,'];

  function resize() {
    W = canvas.width  = canvas.offsetWidth;
    H = canvas.height = canvas.offsetHeight;
  }

  function createParticle() {
    const color = COLORS[Math.floor(Math.random() * COLORS.length)];
    return {
      x: Math.random() * W,
      y: Math.random() * H,
      r: Math.random() * 1.5 + 0.3,
      vx: (Math.random() - 0.5) * 0.3,
      vy: (Math.random() - 0.5) * 0.3,
      a: Math.random() * 0.5 + 0.1,
      color
    };
  }

  function init() {
    resize();
    particles = Array.from({ length: PARTICLE_COUNT }, createParticle);
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);

    particles.forEach(p => {
      // Mouse repulsion
      const dx = mouseX - p.x, dy = mouseY - p.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < 120) {
        const force = (120 - dist) / 120;
        p.vx -= (dx / dist) * force * 0.5;
        p.vy -= (dy / dist) * force * 0.5;
      }

      p.vx *= 0.98; p.vy *= 0.98;
      p.x += p.vx; p.y += p.vy;

      // Wrap edges
      if (p.x < 0) p.x = W; if (p.x > W) p.x = 0;
      if (p.y < 0) p.y = H; if (p.y > H) p.y = 0;

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = p.color + p.a + ')';
      ctx.fill();
    });

    // Draw connections
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const d  = Math.sqrt(dx * dx + dy * dy);
        if (d < 100) {
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.strokeStyle = `rgba(0,229,255,${0.04 * (1 - d / 100)})`;
          ctx.lineWidth = 0.5;
          ctx.stroke();
        }
      }
    }

    requestAnimationFrame(draw);
  }

  init();
  draw();

  window.addEventListener('resize', () => { resize(); init(); });
  document.addEventListener('mousemove', e => {
    const rect = canvas.getBoundingClientRect();
    mouseX = e.clientX - rect.left;
    mouseY = e.clientY - rect.top;
  });
})();

// ══════════════════════════════════════════
// 3. CUSTOM CURSOR
// ══════════════════════════════════════════
(function initCursor() {
  if (window.innerWidth <= 640) return;
  const dot  = $('#cursor-dot');
  const ring = $('#cursor-ring');
  if (!dot || !ring) return;

  let cx = 0, cy = 0, rx = 0, ry = 0;

  document.addEventListener('mousemove', e => { cx = e.clientX; cy = e.clientY; });

  (function animRing() {
    rx += (cx - rx) * 0.14;
    ry += (cy - ry) * 0.14;
    dot.style.transform  = `translate(${cx}px, ${cy}px) translate(-50%,-50%)`;
    ring.style.transform = `translate(${rx}px, ${ry}px) translate(-50%,-50%)`;
    requestAnimationFrame(animRing);
  })();

  const hoverEls = $$('a, button, [data-tilt], .lang-pill, .trait-tag, .project-card');
  hoverEls.forEach(el => {
    el.addEventListener('mouseenter', () => document.body.classList.add('cursor-hover'));
    el.addEventListener('mouseleave', () => document.body.classList.remove('cursor-hover'));
  });
})();

// ══════════════════════════════════════════
// 4. SCROLL PROGRESS
// ══════════════════════════════════════════
(function initScrollProgress() {
  const fill = $('#scroll-fill');
  if (!fill) return;
  window.addEventListener('scroll', () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    fill.style.width = (max > 0 ? (window.scrollY / max) * 100 : 0) + '%';
  }, { passive: true });
})();

// ══════════════════════════════════════════
// 5. NAVIGATION
// ══════════════════════════════════════════
(function initNav() {
  const nav    = $('#nav');
  const toggle = $('#nav-toggle');
  const menu   = $('#nav-menu');
  if (!nav) return;

  // Sticky style
  window.addEventListener('scroll', () => {
    nav.classList.toggle('sticky', window.scrollY > 50);
  }, { passive: true });

  // Hamburger
  if (toggle && menu) {
    toggle.addEventListener('click', () => {
      const isOpen = menu.classList.toggle('mobile-open');
      toggle.classList.toggle('open', isOpen);
      toggle.setAttribute('aria-expanded', isOpen);
    });
    // Close on link click
    $$('.nav-link', menu).forEach(link => {
      link.addEventListener('click', () => {
        menu.classList.remove('mobile-open');
        toggle.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // Active nav link
  const sections = $$('section[id]');
  const links    = $$('.nav-link');

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.id;
        links.forEach(l => {
          l.classList.toggle('active', l.getAttribute('href') === `#${id}`);
        });
      }
    });
  }, { threshold: 0.35 });

  sections.forEach(s => observer.observe(s));
})();

// ══════════════════════════════════════════
// 6. HERO ENTRANCE (GSAP)
// ══════════════════════════════════════════
function initHeroEntrance() {
  const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

  // Stagger in the hero elements
  tl
    .from('.hero-status',  { opacity: 0, y: 20, duration: 0.55 })
    .from('#name-l',       { opacity: 0, y: 80, duration: 0.7 }, '-=0.2')
    .from('#name-s',       { opacity: 0, y: 80, duration: 0.7, ease: 'back.out(2)' }, '-=0.45')
    .from('.hero-role-line', { opacity: 0, x: -30, duration: 0.5 }, '-=0.3')
    .from('.hero-tagline',   { opacity: 0, x: -20, duration: 0.5 }, '-=0.25')
    .from('.hero-actions',   { opacity: 0, y: 20, duration: 0.45 }, '-=0.2')
    .from('.hero-stats',     { opacity: 0, y: 16, duration: 0.45 }, '-=0.2')
    .from('.hero-code-card', { opacity: 0, x: 60, duration: 0.8, ease: 'power2.out' }, '-=0.6')
    .from('.hero-scroll-cue', { opacity: 0, duration: 0.6 }, '-=0.2');

  // Animate stats counters
  tl.add(() => initCounters(), '-=0.5');

  // Start typewriter after entrance
  tl.add(() => initTypewriter(), '+=0.2');
}

// ══════════════════════════════════════════
// 7. STAT COUNTERS
// ══════════════════════════════════════════
function initCounters() {
  $$('.stat-value').forEach(el => {
    const target = parseInt(el.dataset.target, 10);
    const obj = { val: 0 };
    gsap.to(obj, {
      val: target, duration: 1.8, ease: 'power2.out',
      onUpdate() { el.textContent = Math.round(obj.val); }
    });
  });
}

// ══════════════════════════════════════════
// 8. TYPEWRITER
// ══════════════════════════════════════════
function initTypewriter() {
  const target = $('#typewriter-target');
  if (!target) return;

  const texts = [
    'Web Developer',
    'Frontend Engineer',
    'Python Enthusiast',
    'Problem Solver',
    'Software Developer'
  ];

  let ti = 0, ci = 0, deleting = false, paused = false;

  function tick() {
    if (paused) return;
    const current = texts[ti];

    if (!deleting) {
      target.textContent = current.slice(0, ++ci);
      if (ci === current.length) {
        paused = true;
        setTimeout(() => { deleting = true; paused = false; tick(); }, 2200);
        return;
      }
    } else {
      target.textContent = current.slice(0, --ci);
      if (ci === 0) {
        deleting = false;
        ti = (ti + 1) % texts.length;
      }
    }
    setTimeout(tick, deleting ? 38 : 72);
  }
  tick();
}

// ══════════════════════════════════════════
// 9. SCROLL REVEAL (GSAP ScrollTrigger)
// ══════════════════════════════════════════
onGSAPReady(function() {

  // Section headers
  $$('.section-header').forEach(el => {
    gsap.from(el.children, {
      scrollTrigger: { trigger: el, start: 'top 85%', once: true },
      opacity: 0, y: 30, stagger: 0.1, duration: 0.6, ease: 'power2.out'
    });
  });

  // data-reveal elements
  $$('[data-reveal]').forEach((el, i) => {
    gsap.to(el, {
      scrollTrigger: { trigger: el, start: 'top 88%', once: true },
      opacity: 1, y: 0, duration: 0.7,
      delay: (i % 2) * 0.12,
      ease: 'power3.out'
    });
  });

  // Skill groups
  $$('.skill-group').forEach((group, i) => {
    gsap.from(group, {
      scrollTrigger: { trigger: group, start: 'top 86%', once: true },
      opacity: 0, y: 44, duration: 0.65,
      delay: i * 0.12, ease: 'power3.out'
    });
  });

  // Skill bars
  $$('.sr-fill').forEach(fill => {
    ScrollTrigger.create({
      trigger: fill, start: 'top 90%', once: true,
      onEnter() {
        gsap.to(fill, {
          width: fill.style.getPropertyValue('--target') || '0%',
          duration: 1.4, ease: 'power2.out', delay: 0.25
        });
      }
    });
  });

  // Timeline card
  $$('.timeline-item').forEach((item, i) => {
    gsap.from(item, {
      scrollTrigger: { trigger: item, start: 'top 85%', once: true },
      opacity: 0, x: -40, duration: 0.7, delay: i * 0.15, ease: 'power3.out'
    });
  });

  // Project cards
  $$('.project-card').forEach((card, i) => {
    gsap.from(card, {
      scrollTrigger: { trigger: card, start: 'top 88%', once: true },
      opacity: 0, y: 50, scale: 0.97, duration: 0.65,
      delay: (i % 2) * 0.1, ease: 'power3.out'
    });
  });

  // Cert cards
  $$('.cert-card').forEach((card, i) => {
    gsap.from(card, {
      scrollTrigger: { trigger: card, start: 'top 86%', once: true },
      opacity: 0, y: 40, duration: 0.6, delay: i * 0.15, ease: 'back.out(1.5)'
    });
  });

  // About paragraphs
  $$('.about-para').forEach((p, i) => {
    gsap.from(p, {
      scrollTrigger: { trigger: p, start: 'top 88%', once: true },
      opacity: 0, y: 20, duration: 0.55, delay: i * 0.1, ease: 'power2.out'
    });
  });

  // Highlight items
  gsap.from('.highlight-item', {
    scrollTrigger: { trigger: '.about-highlights', start: 'top 86%', once: true },
    opacity: 0, y: 20, stagger: 0.1, duration: 0.5, ease: 'power2.out'
  });

  // Section subtitle
  $$('.section-subtitle').forEach(el => {
    gsap.from(el, {
      scrollTrigger: { trigger: el, start: 'top 88%', once: true },
      opacity: 0, y: 16, duration: 0.5, ease: 'power2.out'
    });
  });

  // Avatar morph entrance
  gsap.from('.avatar-hex', {
    scrollTrigger: { trigger: '.avatar-hex', start: 'top 82%', once: true },
    opacity: 0, scale: 0.7, duration: 0.8, ease: 'back.out(1.8)'
  });

  // Avatar info card
  gsap.from('.avatar-info-card', {
    scrollTrigger: { trigger: '.avatar-info-card', start: 'top 86%', once: true },
    opacity: 0, x: -24, duration: 0.6, ease: 'power2.out', delay: 0.2
  });

  // Trait tags
  gsap.from('.trait-tag', {
    scrollTrigger: { trigger: '.about-traits', start: 'top 88%', once: true },
    opacity: 0, scale: 0.8, stagger: 0.07, duration: 0.4, ease: 'back.out(2)'
  });

  // Lang pills
  gsap.from('.lang-pill', {
    scrollTrigger: { trigger: '.lang-orbit-grid', start: 'top 86%', once: true },
    opacity: 0, scale: 0.7, y: 10,
    stagger: 0.08, duration: 0.45, ease: 'back.out(2)', delay: 0.1
  });

  // Contact channels
  gsap.from('.channel-item', {
    scrollTrigger: { trigger: '.contact-channels', start: 'top 86%', once: true },
    opacity: 0, x: -20, stagger: 0.1, duration: 0.5, ease: 'power2.out'
  });

  // Contact form
  gsap.from('.contact-form-col', {
    scrollTrigger: { trigger: '.contact-form-col', start: 'top 85%', once: true },
    opacity: 0, x: 30, duration: 0.7, ease: 'power3.out'
  });

  // Footer
  gsap.from('.footer-inner > *', {
    scrollTrigger: { trigger: '#footer', start: 'top 90%', once: true },
    opacity: 0, y: 20, stagger: 0.1, duration: 0.5, ease: 'power2.out'
  });
});

// ══════════════════════════════════════════
// 10. 3D TILT ON PROJECT CARDS
// ══════════════════════════════════════════
(function initTilt() {
  $$('[data-tilt]').forEach(card => {
    card.addEventListener('mousemove', e => {
      const rect = card.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width  - 0.5) * 2;
      const y = ((e.clientY - rect.top)  / rect.height - 0.5) * 2;
      if (window.gsap) {
        gsap.to(card, {
          rotateY: x * 9,
          rotateX: -y * 9,
          transformPerspective: 700,
          duration: 0.3, ease: 'power1.out'
        });
      }
    });
    card.addEventListener('mouseleave', () => {
      if (window.gsap) {
        gsap.to(card, { rotateX: 0, rotateY: 0, duration: 0.5, ease: 'elastic.out(1, 0.6)' });
      }
    });
  });
})();

// ══════════════════════════════════════════
// 11. CONTACT FORM
// ══════════════════════════════════════════
(function initContactForm() {
  const form     = $('#contact-form');
  const submit   = $('#cf-submit');
  const feedback = $('#cf-feedback');
  if (!form) return;

  form.addEventListener('submit', e => {
    e.preventDefault();

    const name  = $('#cf-name',    form).value.trim();
    const email = $('#cf-email',   form).value.trim();
    const msg   = $('#cf-message', form).value.trim();

    if (!name || !email || !msg) {
      showFeedback('Please fill in all required fields.', 'error');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      showFeedback('Please enter a valid email address.', 'error');
      return;
    }

    // Simulate sending
    submit.classList.add('loading');
    submit.disabled = true;

    setTimeout(() => {
      submit.classList.remove('loading');
      submit.disabled = false;
      form.reset();
      showFeedback('✓ Message sent! I\'ll get back to you soon.', 'success');
    }, 1600);
  });

  function showFeedback(msg, type) {
    if (!feedback) return;
    feedback.textContent = msg;
    feedback.className = `cf-feedback ${type}`;
    if (window.gsap) {
      gsap.from(feedback, { opacity: 0, y: 8, duration: 0.35, ease: 'power2.out' });
    }
    setTimeout(() => {
      feedback.className = 'cf-feedback';
      if (window.gsap) gsap.to(feedback, { opacity: 0, duration: 0.3, onComplete: () => { feedback.style.opacity = ''; } });
    }, 5000);
  }
})();

// ══════════════════════════════════════════
// 12. SMOOTH ANCHOR SCROLL
// ══════════════════════════════════════════
(function initSmoothScroll() {
  $$('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
      const href = a.getAttribute('href');
      if (!href || href === '#') return;
      const target = $(href);
      if (!target) return;
      e.preventDefault();
      const offset = target.getBoundingClientRect().top + window.scrollY - 72;
      window.scrollTo({ top: offset, behavior: 'smooth' });
    });
  });
})();

// ══════════════════════════════════════════
// 13. HERO NAME GLITCH (occasional flicker)
// ══════════════════════════════════════════
(function initGlitch() {
  const nameS = $('#name-s');
  if (!nameS) return;
  setInterval(() => {
    if (Math.random() > 0.88) {
      nameS.style.textShadow = '3px 0 rgba(0,229,255,0.5), -3px 0 rgba(180,79,255,0.4)';
      nameS.style.transform = `skewX(${(Math.random() - 0.5) * 4}deg)`;
      setTimeout(() => {
        nameS.style.textShadow = '';
        nameS.style.transform = '';
      }, 80);
    }
  }, 2500);
})();

// ══════════════════════════════════════════
// 14. PARALLAX ORBS ON HERO
// ══════════════════════════════════════════
(function initParallax() {
  window.addEventListener('scroll', () => {
    const y = window.scrollY;
    const canvas = $('#hero-canvas');
    if (canvas) canvas.style.transform = `translateY(${y * 0.2}px)`;
    const scanline = $('.hero-scanline');
    // scanline animation is CSS-driven, no JS needed
  }, { passive: true });
})();

// ══════════════════════════════════════════
// 15. FOOTER SOCIAL HOVER RIPPLE
// ══════════════════════════════════════════
(function initSocialRipple() {
  $$('.fsocial').forEach(btn => {
    btn.addEventListener('click', e => {
      const ripple = document.createElement('span');
      ripple.className = 'ripple';
      const r = btn.getBoundingClientRect();
      ripple.style.cssText = `
        position:absolute; border-radius:50%;
        width:60px; height:60px;
        left:${e.clientX - r.left - 30}px;
        top:${e.clientY - r.top - 30}px;
        background:rgba(0,229,255,0.25);
        transform:scale(0); pointer-events:none;
        animation: rippleAnim 0.5s ease-out forwards;
      `;
      btn.style.position = 'relative';
      btn.style.overflow = 'hidden';
      btn.appendChild(ripple);
      ripple.addEventListener('animationend', () => ripple.remove());
    });
  });

  // Inject ripple keyframe
  const s = document.createElement('style');
  s.textContent = '@keyframes rippleAnim{to{transform:scale(3);opacity:0}}';
  document.head.appendChild(s);
})();

// ══════════════════════════════════════════
// INIT AFTER DOM READY
// ══════════════════════════════════════════
// (most functions are IIFEs; GSAP-dependent ones wait for onGSAPReady)
console.log(
  '%c⚡ Lokesh S Portfolio',
  'font-size:15px;font-weight:bold;color:#00e5ff;text-shadow:0 0 10px #00e5ff',
  '\nDesigned & built with passion.'
);
