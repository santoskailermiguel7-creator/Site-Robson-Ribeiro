(() => {
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isTouch = window.matchMedia('(hover: none)').matches;

  // ==========================================
  // Page reveal (entrada cinematográfica)
  // ==========================================
  const pageReveal = document.getElementById('pageReveal');
  const counterEl = document.querySelector('[data-counter]');
  let counter = 0;
  const counterTick = () => {
    counter = Math.min(100, counter + Math.floor(Math.random() * 14) + 4);
    if (counterEl) counterEl.textContent = String(counter).padStart(2, '0');
    if (counter < 100) {
      setTimeout(counterTick, 70);
    } else {
      setTimeout(() => {
        pageReveal?.classList.add('is-done');
        setTimeout(() => {
          pageReveal && (pageReveal.style.display = 'none');
          revealAboveFold();
          startHeroTitle();
        }, 1700);
      }, 250);
    }
  };
  window.addEventListener('load', counterTick);

  function startHeroTitle() {
    const t = document.getElementById('heroTitle');
    if (t) t.classList.add('is-in');
  }

  // ==========================================
  // Lenis smooth scroll
  // ==========================================
  let lenis = null;
  if (window.Lenis && !prefersReduced) {
    lenis = new Lenis({
      duration: 1.2,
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

  // anchor smooth-scroll
  document.querySelectorAll('a[href^="#"]').forEach((a) => {
    a.addEventListener('click', (e) => {
      const id = a.getAttribute('href');
      if (!id || id === '#') return;
      const target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      if (lenis) lenis.scrollTo(target, { offset: -60, duration: 1.3 });
      else target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      document.getElementById('nav')?.classList.remove('is-open');
    });
  });

  // ==========================================
  // Nav scrolled state
  // ==========================================
  const nav = document.getElementById('nav');
  const onScroll = () => {
    if (window.scrollY > 30) nav?.classList.add('is-scrolled');
    else nav?.classList.remove('is-scrolled');
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  document.getElementById('navBurger')?.addEventListener('click', () => {
    nav?.classList.toggle('is-open');
  });

  // ==========================================
  // Custom cursor (dot + follower)
  // ==========================================
  const cursor = document.getElementById('cursor');
  if (cursor && !isTouch) {
    const dot = cursor.querySelector('.cursor__dot');
    const follower = cursor.querySelector('.cursor__follower');
    let mx = window.innerWidth / 2, my = window.innerHeight / 2;
    let dx = mx, dy = my;
    let fx = mx, fy = my;

    window.addEventListener('mousemove', (e) => {
      mx = e.clientX; my = e.clientY;
    });

    const cursorLoop = () => {
      dx += (mx - dx) * 0.55;
      dy += (my - dy) * 0.55;
      fx += (mx - fx) * 0.16;
      fy += (my - fy) * 0.16;
      if (dot) dot.style.transform = `translate(${dx}px, ${dy}px) translate(-50%, -50%)`;
      if (follower) follower.style.transform = `translate(${fx}px, ${fy}px) translate(-50%, -50%)`;
      requestAnimationFrame(cursorLoop);
    };
    cursorLoop();

    const hoverables = document.querySelectorAll('a, button, .work-item__media, .coverflow__slide, .proc__media, .pillars li, .contact-card');
    hoverables.forEach((el) => {
      el.addEventListener('mouseenter', () => cursor.classList.add('is-hover'));
      el.addEventListener('mouseleave', () => cursor.classList.remove('is-hover'));
    });
  }

  // ==========================================
  // Magnetic buttons
  // ==========================================
  if (!isTouch && !prefersReduced) {
    document.querySelectorAll('[data-magnetic]').forEach((el) => {
      const strength = 0.32;
      el.addEventListener('mousemove', (e) => {
        const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left - r.width / 2) * strength;
        const y = (e.clientY - r.top - r.height / 2) * strength;
        el.style.transform = `translate(${x}px, ${y}px)`;
      });
      el.addEventListener('mouseleave', () => {
        el.style.transform = '';
      });
    });
  }

  // ==========================================
  // Tilt 3D on cards
  // ==========================================
  if (!isTouch && !prefersReduced) {
    document.querySelectorAll('[data-tilt]').forEach((el) => {
      const max = 6;
      el.addEventListener('mousemove', (e) => {
        const r = el.getBoundingClientRect();
        const cx = r.left + r.width / 2;
        const cy = r.top + r.height / 2;
        const px = (e.clientX - cx) / (r.width / 2);
        const py = (e.clientY - cy) / (r.height / 2);
        const rx = -py * max;
        const ry = px * max;
        el.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg) scale(1.01)`;
      });
      el.addEventListener('mouseleave', () => {
        el.style.transform = '';
      });
    });
  }

  // ==========================================
  // Reveal on scroll
  // ==========================================
  const revealEls = document.querySelectorAll(
    '[data-reveal], [data-reveal-text], [data-reveal-row], [data-reveal-img], [data-reveal-step], [data-reveal-mega], .sec-title, .work-item, .proc'
  );
  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-in');
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -8% 0px' });

  revealEls.forEach((el) => io.observe(el));

  function revealAboveFold() {
    const vh = window.innerHeight;
    revealEls.forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.top < vh * 0.9) {
        setTimeout(() => el.classList.add('is-in'), 80);
      }
    });
  }

  // process step trigger that ALSO triggers proc (line draw)
  const procContainer = document.querySelector('.proc');
  if (procContainer) {
    new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) entry.target.classList.add('is-in');
      });
    }, { threshold: 0.05 }).observe(procContainer);
  }

  // ==========================================
  // Hero slideshow
  // ==========================================
  const slides = document.querySelectorAll('.hero__slide');
  const dots = document.querySelectorAll('.hero__dot');
  let currentSlide = 0;
  let slideTimer = null;
  const SLIDE_INTERVAL = 5400;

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
  const stopSlideshow = () => { if (slideTimer) { clearInterval(slideTimer); slideTimer = null; } };

  dots.forEach((dot, i) => {
    dot.addEventListener('click', () => { goToSlide(i); startSlideshow(); });
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stopSlideshow();
    else startSlideshow();
  });
  if (!prefersReduced) startSlideshow();

  // ==========================================
  // Counter animation (stats)
  // ==========================================
  document.querySelectorAll('[data-counter-to]').forEach((el) => {
    const target = parseInt(el.dataset.counterTo, 10);
    const suffix = el.dataset.suffix || '';
    let started = false;
    const obs = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting && !started) {
          started = true;
          const duration = 1800;
          const start = performance.now();
          const tick = (now) => {
            const p = Math.min(1, (now - start) / duration);
            const eased = 1 - Math.pow(1 - p, 3);
            const value = Math.round(eased * target);
            el.textContent = String(value).padStart(2, '0') + suffix;
            if (p < 1) requestAnimationFrame(tick);
          };
          requestAnimationFrame(tick);
          obs.unobserve(el);
        }
      });
    }, { threshold: 0.5 });
    obs.observe(el);
  });

  // ==========================================
  // GSAP ScrollTrigger
  // ==========================================
  if (window.gsap && window.ScrollTrigger && !prefersReduced) {
    gsap.registerPlugin(ScrollTrigger);

    if (lenis) lenis.on('scroll', ScrollTrigger.update);

    // Hero slides parallax (subtle)
    gsap.to('.hero__slides', {
      yPercent: 20,
      ease: 'none',
      scrollTrigger: {
        trigger: '.hero',
        start: 'top top',
        end: 'bottom top',
        scrub: true,
      },
    });

    // Work item images parallax
    gsap.utils.toArray('.work-item__media img').forEach((img) => {
      gsap.fromTo(img,
        { yPercent: -6 },
        {
          yPercent: 8,
          ease: 'none',
          scrollTrigger: {
            trigger: img,
            start: 'top bottom',
            end: 'bottom top',
            scrub: true,
          },
        }
      );
    });

    // Process step images parallax
    gsap.utils.toArray('.proc__media img').forEach((img) => {
      gsap.fromTo(img,
        { yPercent: -4 },
        {
          yPercent: 6,
          ease: 'none',
          scrollTrigger: {
            trigger: img,
            start: 'top bottom',
            end: 'bottom top',
            scrub: true,
          },
        }
      );
    });

    // BG number parallax
    gsap.utils.toArray('.bg-num').forEach((bg) => {
      gsap.fromTo(bg,
        { xPercent: 8 },
        {
          xPercent: -8,
          ease: 'none',
          scrollTrigger: {
            trigger: bg.parentElement,
            start: 'top bottom',
            end: 'bottom top',
            scrub: true,
          },
        }
      );
    });

    // Work rail: highlight the active step based on scroll
    const workItems = gsap.utils.toArray('.work-item');
    const railSteps = document.querySelectorAll('.work__rail-step');
    workItems.forEach((item, i) => {
      ScrollTrigger.create({
        trigger: item,
        start: 'top 60%',
        end: 'bottom 40%',
        onToggle: (self) => {
          if (self.isActive) {
            railSteps.forEach((s) => s.classList.remove('is-active'));
            railSteps[i]?.classList.add('is-active');
          }
        },
      });
    });

    // Marquee in contact section parallax
    gsap.to('.contact__bg-track', {
      xPercent: -20,
      ease: 'none',
      scrollTrigger: {
        trigger: '.contact',
        start: 'top bottom',
        end: 'bottom top',
        scrub: 1,
      },
    });
  }

  // ==========================================
  // Coverflow gallery
  // ==========================================
  const cfStage = document.getElementById('cfStage');
  const cfPrev = document.getElementById('cfPrev');
  const cfNext = document.getElementById('cfNext');
  const cfCurrent = document.getElementById('cfCurrent');
  const cfTotal = document.getElementById('cfTotal');
  const cfBar = document.getElementById('cfBar');

  if (cfStage) {
    const cfSlides = Array.from(cfStage.querySelectorAll('.coverflow__slide'));
    let cfIndex = Math.floor(cfSlides.length / 2);
    if (cfTotal) cfTotal.textContent = String(cfSlides.length).padStart(2, '0');

    const layout = () => {
      cfSlides.forEach((slide, i) => {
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
        const scale = 1 - abs * 0.13;
        const z = -abs * 120;
        slide.style.transform = `translate(-50%, -50%) translateX(${x}%) translateZ(${z}px) rotateY(${rotY}deg) scale(${scale})`;
        slide.style.opacity = abs > 1 ? '0.5' : '1';
        slide.style.zIndex = String(10 - abs);
        if (abs === 0) slide.classList.add('is-center');
        else slide.classList.add('is-side');
      });

      if (cfCurrent) cfCurrent.textContent = String(cfIndex + 1).padStart(2, '0');
      if (cfBar) cfBar.style.width = `${((cfIndex + 1) / cfSlides.length) * 100}%`;
    };

    const goTo = (i) => {
      cfIndex = (i + cfSlides.length) % cfSlides.length;
      layout();
    };

    cfPrev?.addEventListener('click', () => goTo(cfIndex - 1));
    cfNext?.addEventListener('click', () => goTo(cfIndex + 1));
    cfSlides.forEach((slide, i) => slide.addEventListener('click', () => goTo(i)));

    document.addEventListener('keydown', (e) => {
      const rect = cfStage.getBoundingClientRect();
      if (rect.bottom < 0 || rect.top > window.innerHeight) return;
      if (e.key === 'ArrowLeft') goTo(cfIndex - 1);
      if (e.key === 'ArrowRight') goTo(cfIndex + 1);
    });

    let touchStartX = 0;
    cfStage.addEventListener('touchstart', (e) => { touchStartX = e.touches[0].clientX; }, { passive: true });
    cfStage.addEventListener('touchend', (e) => {
      const dx = e.changedTouches[0].clientX - touchStartX;
      if (Math.abs(dx) > 40) goTo(cfIndex + (dx < 0 ? 1 : -1));
    });

    layout();
  }

  // ==========================================
  // Hover preview (segue cursor nos work items)
  // ==========================================
  const hoverPreview = document.getElementById('hoverPreview');
  if (hoverPreview && !isTouch) {
    const hoverImg = hoverPreview.querySelector('img');
    let hpx = 0, hpy = 0, htx = 0, hty = 0;

    document.querySelectorAll('.work-item').forEach((item) => {
      const src = item.querySelector('img')?.src;
      if (!src) return;
      const meta = item.querySelector('.work-item__meta');
      if (!meta) return;

      meta.addEventListener('mouseenter', () => {
        if (hoverImg) hoverImg.src = src;
        hoverPreview.classList.add('is-active');
      });
      meta.addEventListener('mouseleave', () => {
        hoverPreview.classList.remove('is-active');
      });
    });

    window.addEventListener('mousemove', (e) => {
      htx = e.clientX; hty = e.clientY;
    });
    const previewLoop = () => {
      hpx += (htx - hpx) * 0.18;
      hpy += (hty - hpy) * 0.18;
      hoverPreview.style.left = hpx + 'px';
      hoverPreview.style.top = hpy + 'px';
      requestAnimationFrame(previewLoop);
    };
    previewLoop();
  }

  // ==========================================
  // Local time (rail + footer)
  // ==========================================
  const localTimeEl = document.getElementById('localTime');
  const footerTimeEl = document.getElementById('footerTime');
  const updateTime = () => {
    const opts = { timeZone: 'America/Sao_Paulo', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false };
    const t = new Intl.DateTimeFormat('pt-BR', opts).format(new Date());
    if (localTimeEl) localTimeEl.textContent = `São Paulo · ${t}`;
    if (footerTimeEl) footerTimeEl.textContent = t;
  };
  updateTime();
  setInterval(updateTime, 1000);

  // ==========================================
  // Footer year
  // ==========================================
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();
})();
