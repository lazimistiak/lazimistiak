(() => {
  'use strict';

  const root = document.documentElement;
  const body = document.body;
  const header = document.querySelector('[data-header]');
  const progressBar = document.querySelector('.reading-progress span');
  const themeToggle = document.querySelector('[data-theme-toggle]');
  const themeLabel = document.querySelector('.theme-label');
  const menuToggle = document.querySelector('.menu-toggle');
  const nav = document.querySelector('.chapter-nav');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  document.querySelectorAll('[data-split]').forEach((line) => {
    const text = line.dataset.split || line.textContent;
    line.textContent = '';
    [...text].forEach((char, index) => {
      const span = document.createElement('span');
      span.className = 'char';
      span.style.setProperty('--i', index);
      span.textContent = char === ' ' ? '\u00A0' : char;
      line.appendChild(span);
    });
  });

  const storedTheme = (() => {
    try { return localStorage.getItem('lazim-editorial-theme'); } catch { return null; }
  })();
  if (storedTheme === 'ink' || storedTheme === 'paper') root.dataset.theme = storedTheme;

  const updateThemeUI = () => {
    const isInk = root.dataset.theme === 'ink';
    if (themeLabel) themeLabel.textContent = isInk ? 'Paper' : 'Ink';
    if (themeToggle) themeToggle.setAttribute('aria-label', isInk ? 'Switch to paper theme' : 'Switch to ink theme');
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', isInk ? '#171714' : '#f2eee6');
  };
  updateThemeUI();

  themeToggle?.addEventListener('click', () => {
    root.dataset.theme = root.dataset.theme === 'ink' ? 'paper' : 'ink';
    try { localStorage.setItem('lazim-editorial-theme', root.dataset.theme); } catch {}
    updateThemeUI();
  });

  menuToggle?.addEventListener('click', () => {
    const open = !nav?.classList.contains('is-open');
    nav?.classList.toggle('is-open', open);
    menuToggle.classList.toggle('is-open', open);
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
  });

  nav?.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      nav.classList.remove('is-open');
      menuToggle?.classList.remove('is-open');
      menuToggle?.setAttribute('aria-expanded', 'false');
      menuToggle?.setAttribute('aria-label', 'Open navigation');
    });
  });

  let lastScroll = window.scrollY;
  const onScroll = () => {
    const y = window.scrollY;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    if (progressBar) progressBar.style.width = `${max > 0 ? (y / max) * 100 : 0}%`;
    header?.classList.toggle('is-scrolled', y > 20);
    header?.classList.toggle('is-hidden', y > lastScroll && y > 220 && !nav?.classList.contains('is-open'));
    lastScroll = Math.max(0, y);

    const timeline = document.querySelector('[data-timeline]');
    const line = timeline?.querySelector('.timeline-line span');
    if (timeline && line) {
      const rect = timeline.getBoundingClientRect();
      const start = window.innerHeight * .72;
      const end = Math.max(1, rect.height - window.innerHeight * .24);
      const pct = Math.min(1, Math.max(0, (start - rect.top) / end));
      line.style.height = `${pct * 100}%`;
    }
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: .12, rootMargin: '0px 0px -7% 0px' });
  document.querySelectorAll('[data-reveal]').forEach((element) => revealObserver.observe(element));

  const sections = [...document.querySelectorAll('section[id]')];
  const navLinks = [...document.querySelectorAll('.chapter-nav a')];
  const activeObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      navLinks.forEach((link) => link.classList.toggle('is-active', link.getAttribute('href') === `#${entry.target.id}`));
    });
  }, { rootMargin: '-30% 0px -60% 0px' });
  sections.forEach((section) => activeObserver.observe(section));

  document.querySelectorAll('.publication-toggle').forEach((button) => {
    button.addEventListener('click', () => {
      const publication = button.closest('.publication');
      const willOpen = !publication?.classList.contains('is-open');
      document.querySelectorAll('.publication.is-open').forEach((openItem) => {
        if (openItem !== publication) {
          openItem.classList.remove('is-open');
          openItem.querySelector('.publication-toggle')?.setAttribute('aria-expanded', 'false');
        }
      });
      publication?.classList.toggle('is-open', willOpen);
      button.setAttribute('aria-expanded', String(willOpen));
    });
  });

  if (!reduceMotion && window.matchMedia('(pointer: fine)').matches) {
    const dot = document.querySelector('.cursor-dot');
    const ring = document.querySelector('.cursor-ring');
    let mouseX = 0, mouseY = 0, ringX = 0, ringY = 0;
    window.addEventListener('mousemove', (event) => {
      mouseX = event.clientX;
      mouseY = event.clientY;
      if (dot) dot.style.transform = `translate(${mouseX}px, ${mouseY}px) translate(-50%, -50%)`;
      body.classList.add('cursor-ready');
    }, { passive: true });
    const animateCursor = () => {
      ringX += (mouseX - ringX) * .16;
      ringY += (mouseY - ringY) * .16;
      if (ring) ring.style.transform = `translate(${ringX}px, ${ringY}px) translate(-50%, -50%)`;
      requestAnimationFrame(animateCursor);
    };
    animateCursor();
    document.querySelectorAll('a, button, [data-tilt]').forEach((element) => {
      element.addEventListener('mouseenter', () => body.classList.add('cursor-hover'));
      element.addEventListener('mouseleave', () => body.classList.remove('cursor-hover'));
    });

    document.querySelectorAll('[data-tilt]').forEach((card) => {
      card.addEventListener('mousemove', (event) => {
        const rect = card.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width - .5;
        const y = (event.clientY - rect.top) / rect.height - .5;
        card.style.transform = `perspective(1000px) rotateY(${x * 5}deg) rotateX(${y * -5}deg)`;
      });
      card.addEventListener('mouseleave', () => { card.style.transform = ''; });
    });
  }
})();
