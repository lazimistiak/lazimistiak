(() => {
  "use strict";

  const root = document.documentElement;
  const body = document.body;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  body.classList.add("page-enter");

  // Theme
  const themeButton = document.querySelector("[data-theme-toggle]");
  const savedTheme = localStorage.getItem("lazim-theme");
  const systemLight = window.matchMedia("(prefers-color-scheme: light)").matches;
  const initialTheme = savedTheme || (systemLight ? "light" : "dark");
  root.dataset.theme = initialTheme;

  const updateThemeIcon = () => {
    if (!themeButton) return;
    const light = root.dataset.theme === "light";
    themeButton.setAttribute("aria-label", light ? "Switch to dark theme" : "Switch to light theme");
    themeButton.innerHTML = light
      ? '<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" d="M12 3v2m0 14v2M3 12h2m14 0h2M5.64 5.64l1.42 1.42m9.88 9.88 1.42 1.42m0-12.72-1.42 1.42M7.06 16.94l-1.42 1.42"/><circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>'
      : '<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" d="M20.5 15.5A8.5 8.5 0 0 1 8.5 3.5 8.5 8.5 0 1 0 20.5 15.5Z"/></svg>';
  };

  updateThemeIcon();

  themeButton?.addEventListener("click", () => {
    root.dataset.theme = root.dataset.theme === "light" ? "dark" : "light";
    localStorage.setItem("lazim-theme", root.dataset.theme);
    updateThemeIcon();
  });

  // Mobile navigation
  const navToggle = document.querySelector(".nav-toggle");
  const navLinks = document.querySelector(".nav-links");

  const closeMenu = () => {
    if (!navToggle || !navLinks) return;
    navToggle.setAttribute("aria-expanded", "false");
    navLinks.classList.remove("open");
  };

  navToggle?.addEventListener("click", () => {
    const open = navToggle.getAttribute("aria-expanded") === "true";
    navToggle.setAttribute("aria-expanded", String(!open));
    navLinks?.classList.toggle("open", !open);
  });

  navLinks?.querySelectorAll("a").forEach((link) => link.addEventListener("click", closeMenu));
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeMenu();
  });

  // Header behavior and scroll progress
  const header = document.querySelector(".site-header");
  const progress = document.querySelector(".scroll-progress");
  let lastScroll = window.scrollY;

  const onScroll = () => {
    const y = window.scrollY;
    header?.classList.toggle("scrolled", y > 16);

    if (y > 260 && y > lastScroll + 6) header?.classList.add("hidden");
    if (y < lastScroll - 6 || y < 100) header?.classList.remove("hidden");
    lastScroll = y;

    if (progress) {
      const height = document.documentElement.scrollHeight - window.innerHeight;
      progress.style.width = `${height > 0 ? (y / height) * 100 : 0}%`;
    }
  };

  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // Reveal animations
  const revealItems = document.querySelectorAll(".reveal");
  if (reduceMotion || !("IntersectionObserver" in window)) {
    revealItems.forEach((item) => item.classList.add("is-visible"));
  } else {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.14, rootMargin: "0px 0px -7%" }
    );
    revealItems.forEach((item) => revealObserver.observe(item));
  }

  // Animated counters
  const counterItems = document.querySelectorAll("[data-counter]");
  const animateCounter = (element) => {
    const target = Number(element.dataset.counter || 0);
    const decimals = Number(element.dataset.decimals || 0);
    const suffix = element.dataset.suffix || "";
    const prefix = element.dataset.prefix || "";
    const duration = 1300;
    const start = performance.now();

    const tick = (now) => {
      const elapsed = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - elapsed, 4);
      const value = target * eased;
      element.textContent = `${prefix}${value.toFixed(decimals)}${suffix}`;
      if (elapsed < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };

  if (reduceMotion || !("IntersectionObserver" in window)) {
    counterItems.forEach((item) => animateCounter(item));
  } else {
    const counterObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          animateCounter(entry.target);
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.65 }
    );
    counterItems.forEach((item) => counterObserver.observe(item));
  }

  // Typewriter role text
  const typeTarget = document.querySelector("[data-typewriter]");
  if (typeTarget && !reduceMotion) {
    const roles = (typeTarget.dataset.typewriter || "Business Analyst").split("|");
    let roleIndex = 0;
    let charIndex = 0;
    let deleting = false;

    const type = () => {
      const current = roles[roleIndex].trim();
      typeTarget.textContent = deleting
        ? current.slice(0, Math.max(0, charIndex--))
        : current.slice(0, charIndex++);

      let delay = deleting ? 45 : 80;
      if (!deleting && charIndex > current.length) {
        deleting = true;
        delay = 1500;
      } else if (deleting && charIndex < 0) {
        deleting = false;
        roleIndex = (roleIndex + 1) % roles.length;
        charIndex = 0;
        delay = 350;
      }
      window.setTimeout(type, delay);
    };
    type();
  }

  // Cursor glow
  const glow = document.querySelector(".cursor-glow");
  if (glow && !reduceMotion && window.matchMedia("(pointer: fine)").matches) {
    let x = window.innerWidth / 2;
    let y = window.innerHeight / 2;
    let gx = x;
    let gy = y;

    window.addEventListener("pointermove", (event) => {
      x = event.clientX;
      y = event.clientY;
    }, { passive: true });

    const renderGlow = () => {
      gx += (x - gx) * 0.11;
      gy += (y - gy) * 0.11;
      glow.style.transform = `translate(${gx - 240}px, ${gy - 240}px)`;
      requestAnimationFrame(renderGlow);
    };
    renderGlow();
  }

  // 3D tilt cards
  if (!reduceMotion && window.matchMedia("(pointer: fine)").matches) {
    document.querySelectorAll(".tilt-card").forEach((card) => {
      card.addEventListener("pointermove", (event) => {
        const rect = card.getBoundingClientRect();
        const px = (event.clientX - rect.left) / rect.width;
        const py = (event.clientY - rect.top) / rect.height;
        const rotateY = (px - 0.5) * 8;
        const rotateX = (0.5 - py) * 8;
        card.style.transform = `perspective(900px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-3px)`;
      });
      card.addEventListener("pointerleave", () => {
        card.style.transform = "";
      });
    });
  }

  // Magnetic buttons
  if (!reduceMotion && window.matchMedia("(pointer: fine)").matches) {
    document.querySelectorAll(".magnetic").forEach((button) => {
      button.addEventListener("pointermove", (event) => {
        const rect = button.getBoundingClientRect();
        const x = event.clientX - rect.left - rect.width / 2;
        const y = event.clientY - rect.top - rect.height / 2;
        button.style.transform = `translate(${x * 0.12}px, ${y * 0.12}px) translateY(-3px)`;
      });
      button.addEventListener("pointerleave", () => {
        button.style.transform = "";
      });
    });
  }

  // Timeline progress
  const timeline = document.querySelector(".timeline");
  const timelineProgress = document.querySelector(".timeline-progress");
  if (timeline && timelineProgress) {
    const updateTimeline = () => {
      const rect = timeline.getBoundingClientRect();
      const viewportPoint = window.innerHeight * 0.62;
      const passed = Math.min(Math.max(viewportPoint - rect.top, 0), rect.height);
      timelineProgress.style.height = `${passed}px`;
    };
    window.addEventListener("scroll", updateTimeline, { passive: true });
    updateTimeline();
  }

  // Mailto contact form
  const contactForm = document.querySelector("[data-mail-form]");
  const formStatus = document.querySelector("[data-form-status]");
  contactForm?.addEventListener("submit", (event) => {
    event.preventDefault();
    const data = new FormData(contactForm);
    const name = String(data.get("name") || "").trim();
    const email = String(data.get("email") || "").trim();
    const subject = String(data.get("subject") || "Portfolio inquiry").trim();
    const message = String(data.get("message") || "").trim();

    if (!name || !email || !message) {
      if (formStatus) formStatus.textContent = "Please complete your name, email, and message.";
      return;
    }

    const bodyText = `Hello Lazim,\n\n${message}\n\nFrom: ${name}\nEmail: ${email}`;
    const mailto = `mailto:lazimistiak@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(bodyText)}`;
    if (formStatus) formStatus.textContent = "Opening your email app…";
    window.location.href = mailto;
  });

  // Smooth internal page exits
  document.querySelectorAll('a[href$=".html"]').forEach((link) => {
    link.addEventListener("click", (event) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const url = new URL(link.href, window.location.href);
      if (url.origin !== window.location.origin) return;
      event.preventDefault();
      body.classList.remove("page-enter");
      body.classList.add("page-exit");
      window.setTimeout(() => { window.location.href = url.href; }, reduceMotion ? 0 : 250);
    });
  });

  // Hero network canvas
  const canvas = document.querySelector(".hero-canvas");
  if (canvas && !reduceMotion) {
    const ctx = canvas.getContext("2d");
    let width = 0;
    let height = 0;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let nodes = [];
    let pointer = { x: -9999, y: -9999 };
    let animationId = 0;

    const cssColor = (name) => getComputedStyle(root).getPropertyValue(name).trim();

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.max(28, Math.min(74, Math.floor((width * height) / 18000)));
      nodes = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.28,
        vy: (Math.random() - 0.5) * 0.28,
        size: Math.random() * 1.8 + 0.7
      }));
    };

    const render = () => {
      ctx.clearRect(0, 0, width, height);
      const accent = cssColor("--accent") || "#66e6c4";
      const accent2 = cssColor("--accent-2") || "#7aa2ff";

      nodes.forEach((node) => {
        const dx = pointer.x - node.x;
        const dy = pointer.y - node.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 170) {
          node.vx -= (dx / Math.max(dist, 1)) * 0.004;
          node.vy -= (dy / Math.max(dist, 1)) * 0.004;
        }
        node.x += node.vx;
        node.y += node.vy;
        node.vx *= 0.995;
        node.vy *= 0.995;

        if (node.x < -10) node.x = width + 10;
        if (node.x > width + 10) node.x = -10;
        if (node.y < -10) node.y = height + 10;
        if (node.y > height + 10) node.y = -10;
      });

      for (let i = 0; i < nodes.length; i += 1) {
        for (let j = i + 1; j < nodes.length; j += 1) {
          const a = nodes[i];
          const b = nodes[j];
          const distance = Math.hypot(a.x - b.x, a.y - b.y);
          if (distance < 145) {
            ctx.globalAlpha = (1 - distance / 145) * 0.22;
            ctx.strokeStyle = accent2;
            ctx.lineWidth = 0.8;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
      }

      nodes.forEach((node) => {
        ctx.globalAlpha = 0.72;
        ctx.fillStyle = accent;
        ctx.beginPath();
        ctx.arc(node.x, node.y, node.size, 0, Math.PI * 2);
        ctx.fill();
      });

      ctx.globalAlpha = 1;
      animationId = requestAnimationFrame(render);
    };

    canvas.addEventListener("pointermove", (event) => {
      const rect = canvas.getBoundingClientRect();
      pointer.x = event.clientX - rect.left;
      pointer.y = event.clientY - rect.top;
    });
    canvas.addEventListener("pointerleave", () => {
      pointer.x = -9999;
      pointer.y = -9999;
    });

    window.addEventListener("resize", resize);
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) cancelAnimationFrame(animationId);
      else render();
    });

    resize();
    render();
  }
})();
