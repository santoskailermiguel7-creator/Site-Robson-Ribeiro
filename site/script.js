(() => {
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ----- Loader -----
  const loader = document.getElementById('loader');
  const loaderBar = document.getElementById('loaderBar');
  let progress = 0;
  const tick = () => {
    progress = Math.min(100, progress + (8 + Math.random() * 14));
    if (loaderBar) loaderBar.style.width = progress + '%';
    if (progress < 100) {
      setTimeout(tick, 130);
    } else {
      setTimeout(() => {
        loader && loader.classList.add('is-done');
        setTimeout(() => loader && (loader.style.display = 'none'), 1100);
        revealAboveFold();
      }, 220);
    }
  };
  window.addEventListener('load', tick);

  // ----- Lenis smooth scroll -----
  let lenis = null;
  if (window.Lenis && !prefersReduced) {
    lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      smoothTouch: false,
    });
    function raf(time) {
      lenis.raf(time);
      requestAnimationFrame(raf);
    }
    requestAnimationFrame(raf);
  }

  // anchors with smooth scroll fallback
  document.querySelectorAll('a[href^="#"]').forEach((a) => {
    a.addEventListener('click', (e) => {
      const id = a.getAttribute('href');
      if (!id || id === '#') return;
      const target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      if (lenis) {
        lenis.scrollTo(target, { offset: -60, duration: 1.2 });
      } else {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
      // close mobile menu if open
      document.getElementById('nav')?.classList.remove('is-open');
    });
  });

  // ----- Nav scrolled state -----
  const nav = document.getElementById('nav');
  const onScroll = () => {
    if (window.scrollY > 30) nav?.classList.add('is-scrolled');
    else nav?.classList.remove('is-scrolled');
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // mobile burger
  document.getElementById('navBurger')?.addEventListener('click', () => {
    nav?.classList.toggle('is-open');
  });

  // ----- Reveal on scroll (IntersectionObserver) -----
  const revealEls = document.querySelectorAll('[data-reveal], [data-reveal-words], [data-reveal-mega], [data-card]');
  const setupWordReveal = (el) => {
    const lines = el.querySelectorAll('.line');
    lines.forEach((l, i) => {
      l.style.setProperty('--d', `${i * 90}ms`);
    });
  };
  revealEls.forEach((el) => {
    if (el.hasAttribute('data-reveal-words')) setupWordReveal(el);
  });

  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-in');
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -8% 0px' });

  revealEls.forEach((el) => io.observe(el));

  // Reveal items already above the fold immediately after loader
  function revealAboveFold() {
    const vh = window.innerHeight;
    revealEls.forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.top < vh * 0.85) {
        setTimeout(() => el.classList.add('is-in'), 80);
      }
    });
  }

  // ----- Hero slideshow (auto-rotate + dots) -----
  const slides = document.querySelectorAll('.hero__slide');
  const dots = document.querySelectorAll('.hero__dot');
  let currentSlide = 0;
  let slideTimer = null;
  const SLIDE_INTERVAL = 5000;

  const goToSlide = (index) => {
    if (index === currentSlide) return;
    slides[currentSlide]?.classList.remove('is-active');
    dots[currentSlide]?.classList.remove('is-active');
    currentSlide = (index + slides.length) % slides.length;
    slides[currentSlide]?.classList.add('is-active');
    dots[currentSlide]?.classList.add('is-active');
  };

  const nextSlide = () => goToSlide(currentSlide + 1);

  const startSlideshow = () => {
    if (slideTimer) clearInterval(slideTimer);
    if (slides.length > 1) slideTimer = setInterval(nextSlide, SLIDE_INTERVAL);
  };

  const stopSlideshow = () => {
    if (slideTimer) { clearInterval(slideTimer); slideTimer = null; }
  };

  dots.forEach((dot, i) => {
    dot.addEventListener('click', () => {
      goToSlide(i);
      startSlideshow();
    });
  });

  // pause when tab hidden, resume when visible
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stopSlideshow();
    else startSlideshow();
  });

  if (!prefersReduced) startSlideshow();

  // ----- GSAP ScrollTrigger niceties -----
  if (window.gsap && window.ScrollTrigger && !prefersReduced) {
    gsap.registerPlugin(ScrollTrigger);

    // Sync Lenis with ScrollTrigger
    if (lenis) {
      lenis.on('scroll', ScrollTrigger.update);
    }

    // Converging projects: each card slides from left/right toward center as you scroll
    gsap.utils.toArray('.conv-card').forEach((card) => {
      const dir = card.dataset.from === 'right' ? 1 : -1;
      gsap.fromTo(
        card,
        { xPercent: dir * 60, opacity: 0 },
        {
          xPercent: 0,
          opacity: 1,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: card,
            start: 'top 92%',
            end: 'top 35%',
            scrub: 1.1,
          },
        }
      );

      const img = card.querySelector('.conv-card__media img');
      if (img) {
        gsap.fromTo(
          img,
          { yPercent: -4 },
          {
            yPercent: 4,
            ease: 'none',
            scrollTrigger: {
              trigger: card,
              start: 'top bottom',
              end: 'bottom top',
              scrub: true,
            },
          }
        );
      }
    });

    // Service hover slide bg (CSS handles it, ScrollTrigger just flips items in)
    gsap.utils.toArray('.service').forEach((el, i) => {
      gsap.fromTo(
        el,
        { opacity: 0, x: -20 },
        {
          opacity: 1,
          x: 0,
          duration: 0.7,
          delay: i * 0.05,
          ease: 'power3.out',
          scrollTrigger: { trigger: el, start: 'top 88%' },
        }
      );
    });
  }

  // ----- Custom cursor -----
  const cursor = document.getElementById('cursor');
  if (cursor && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    let x = 0, y = 0, tx = 0, ty = 0;
    window.addEventListener('mousemove', (e) => {
      tx = e.clientX; ty = e.clientY;
    });
    const loop = () => {
      x += (tx - x) * 0.18;
      y += (ty - y) * 0.18;
      cursor.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%)`;
      requestAnimationFrame(loop);
    };
    loop();

    const hoverables = document.querySelectorAll('a, button, .conv-card__media, .coverflow__slide, .proc-step__media');
    hoverables.forEach((el) => {
      el.addEventListener('mouseenter', () => cursor.classList.add('is-hover'));
      el.addEventListener('mouseleave', () => cursor.classList.remove('is-hover'));
    });
  }

  // ----- Coverflow gallery -----
  const cfStage = document.getElementById('cfStage');
  const cfPrev = document.getElementById('cfPrev');
  const cfNext = document.getElementById('cfNext');
  if (cfStage) {
    const slides = Array.from(cfStage.querySelectorAll('.coverflow__slide'));
    let cfIndex = Math.floor(slides.length / 2);

    const layoutSlides = () => {
      slides.forEach((slide, i) => {
        const offset = i - cfIndex;
        const abs = Math.abs(offset);
        slide.classList.remove('is-center', 'is-side', 'is-hidden');

        if (abs > 2) {
          slide.classList.add('is-hidden');
          slide.style.transform = `translate(-50%, -50%) translateX(${offset * 60}%) scale(0.5)`;
          slide.style.opacity = '0';
          slide.style.zIndex = '0';
          return;
        }

        const x = offset * 55;
        const rotY = offset * -22;
        const scale = 1 - abs * 0.12;
        const z = -abs * 100;

        slide.style.transform = `translate(-50%, -50%) translateX(${x}%) translateZ(${z}px) rotateY(${rotY}deg) scale(${scale})`;
        slide.style.opacity = abs > 1 ? '0.55' : '1';
        slide.style.zIndex = String(10 - abs);

        if (abs === 0) slide.classList.add('is-center');
        else slide.classList.add('is-side');
      });
    };

    const goTo = (i) => {
      cfIndex = (i + slides.length) % slides.length;
      layoutSlides();
    };

    cfPrev?.addEventListener('click', () => goTo(cfIndex - 1));
    cfNext?.addEventListener('click', () => goTo(cfIndex + 1));

    slides.forEach((slide, i) => slide.addEventListener('click', () => goTo(i)));

    // keyboard nav
    document.addEventListener('keydown', (e) => {
      const rect = cfStage.getBoundingClientRect();
      if (rect.bottom < 0 || rect.top > window.innerHeight) return;
      if (e.key === 'ArrowLeft') goTo(cfIndex - 1);
      if (e.key === 'ArrowRight') goTo(cfIndex + 1);
    });

    // touch swipe
    let touchStartX = 0;
    cfStage.addEventListener('touchstart', (e) => {
      touchStartX = e.touches[0].clientX;
    }, { passive: true });
    cfStage.addEventListener('touchend', (e) => {
      const dx = e.changedTouches[0].clientX - touchStartX;
      if (Math.abs(dx) > 40) goTo(cfIndex + (dx < 0 ? 1 : -1));
    });

    layoutSlides();
  }

  // ----- Scramble text effect (on hover) - handles multiple lines -----
  const scrambleChars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  document.querySelectorAll('.scramble').forEach((el) => {
    const inners = el.querySelectorAll('.mega__inner');
    if (!inners.length) return;
    let raf = null;
    let busy = false;

    const run = () => {
      if (busy) return;
      busy = true;
      const items = Array.from(inners).map((node) => {
        if (!node.dataset.text) node.dataset.text = node.textContent;
        node.style.display = 'inline-block';
        node.style.minWidth = node.offsetWidth + 'px';
        return { node, original: node.dataset.text };
      });

      let frame = 0;
      const totalFrames = 16;
      cancelAnimationFrame(raf);

      const tick = () => {
        const progress = frame / totalFrames;
        items.forEach(({ node, original }) => {
          let out = '';
          for (let i = 0; i < original.length; i++) {
            const code = original.charCodeAt(i);
            if (code === 32 || code === 160) { out += original[i]; continue; }
            if (i / original.length < progress) out += original[i];
            else out += scrambleChars[Math.floor(Math.random() * scrambleChars.length)];
          }
          node.textContent = out;
        });
        frame++;
        if (frame <= totalFrames) raf = requestAnimationFrame(tick);
        else {
          items.forEach(({ node, original }) => {
            node.textContent = original;
            node.style.minWidth = '';
          });
          busy = false;
        }
      };
      tick();
    };

    el.addEventListener('mouseenter', run);
  });

  // ----- Footer year -----
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();
})();
