window.addEventListener('load', () => {
  const anchor = document.getElementById(location.hash.slice(1));
  if (!anchor) return;
  window.ScrollTrigger?.refresh();
  anchor.scrollIntoView({ behavior: 'instant' });
});

document.addEventListener('DOMContentLoaded', () => {
  function updateHeaderSurface() {
    document.body.classList.toggle('is-scrolled', window.scrollY > 0);
  }

  updateHeaderSurface();
  window.addEventListener('scroll', updateHeaderSurface, { passive: true });
  window.addEventListener('pageshow', updateHeaderSurface);

  const menuButton = document.querySelector('.hamburguer');
  const menu = document.getElementById('navMenu');
  const menuLinks = menu ? Array.from(menu.querySelectorAll('a')) : [];
  const firstLink = menuLinks[0];

  function syncMenuLabel(open) {
    const isEn = document.documentElement.lang === 'en';
    menuButton.setAttribute('aria-label', open ? (isEn ? 'Close menu' : 'Fechar menu') : (isEn ? 'Open menu' : 'Abrir menu'));
  }

  function toggleMenu(open, returnFocus = false) {
    menuButton.classList.toggle('active', open);
    menuButton.setAttribute('aria-expanded', String(open));
    syncMenuLabel(open);
    menu.inert = !open;
    menu.classList.toggle('is-open', open);
    if (open) firstLink?.focus({ preventScroll: true });
    if (!open && returnFocus) menuButton.focus({ preventScroll: true });
  }

  menuButton.addEventListener('click', () => {
    const nextOpen = menu.inert;
    toggleMenu(nextOpen, !nextOpen);
  });

  menu.addEventListener('click', event => {
    const link = event.target.closest('a');
    if (!link) return;
    toggleMenu(false);
    if (link.getAttribute('href').startsWith('#')) {
      document.getElementById(link.hash.slice(1))?.focus({ preventScroll: true });
    } else if (link.hasAttribute('download')) {
      menuButton.focus({ preventScroll: true });
    }
  });

  document.addEventListener('click', event => {
    if (!menu.inert && !menu.contains(event.target) && !menuButton.contains(event.target)) {
      toggleMenu(false, !event.target.closest('a, button'));
    }
  });

  document.addEventListener('keydown', event => {
    if (menu.inert) return;

    if (event.key === 'Escape') {
      event.preventDefault();
      toggleMenu(false, true);
      return;
    }

    if (event.key === 'Tab') {
      const focusables = [menuButton, ...menuLinks].filter(Boolean);
      const firstFocusable = focusables[0];
      const lastFocusable = focusables.at(-1);
      const active = document.activeElement;
      const boundary = event.shiftKey ? firstFocusable : lastFocusable;
      if (active === boundary || !focusables.includes(active)) {
        event.preventDefault();
        (event.shiftKey ? lastFocusable : firstFocusable)?.focus();
      }
    }
  });

  const clearHeroPending = () => {
    if (window.__heroAnimTimer) {
      clearTimeout(window.__heroAnimTimer);
      window.__heroAnimTimer = 0;
    }
    document.documentElement.classList.remove('hero-anim-pending');
  };

  const { gsap, ScrollTrigger, SplitText } = window;
  if (!gsap) {
    clearHeroPending();
    return;
  }
  document.documentElement.style.scrollBehavior = 'auto';

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduceMotion) clearHeroPending();
  const isCoarsePointer = window.matchMedia("(pointer: coarse)").matches;

  document.addEventListener('click', (event) => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const link = event.target.closest('a[href^="#"]');
    if (!link) return;
    const hash = link.getAttribute('href');
    if (!hash || hash === '#' || /^#metodo-\d+$/.test(hash) || hash === '#contato') return;
    const target = document.getElementById(hash.slice(1));
    if (!target) return;
    event.preventDefault();
    if (location.hash !== hash) history.pushState(null, '', hash);
    target.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' });
  });

  gsap.utils.toArray(".btn, .mensagem-btn").forEach((btn) => {
    let ink = btn.querySelector(".btn-ink");
    if (!ink) {
      ink = document.createElement("span");
      ink.className = "btn-ink";
      ink.setAttribute("aria-hidden", "true");
      btn.prepend(ink);
    }
    const icon = btn.querySelector("img, svg");

    let cachedRect = null;
    let xTo = null;
    let yTo = null;

    function measureBaseRect() {
      const r = btn.getBoundingClientRect();
      const currX = Number(gsap.getProperty(btn, "x")) || 0;
      const currY = Number(gsap.getProperty(btn, "y")) || 0;
      cachedRect = {
        left: r.left - currX,
        top: r.top - currY,
        width: r.width || 1,
        height: r.height || 1,
      };
    }

    btn.addEventListener("pointerenter", (e) => {
      measureBaseRect();

      if (!reduceMotion && !isCoarsePointer && !xTo) {
        xTo = gsap.quickTo(btn, "x", { duration: 0.18, ease: "power3.out" });
        yTo = gsap.quickTo(btn, "y", { duration: 0.18, ease: "power3.out" });
      }

      if (!reduceMotion && cachedRect) {
        const localX = e.clientX - cachedRect.left;
        const localY = e.clientY - cachedRect.top;
        const maxDist = Math.hypot(
          Math.max(localX, cachedRect.width - localX),
          Math.max(localY, cachedRect.height - localY)
        );
        const coverScale = Math.max(1.2, maxDist / 74);

        gsap.killTweensOf(ink);
        gsap.fromTo(
          ink,
          { x: localX, y: localY, scale: 0 },
          {
            x: localX,
            y: localY,
            scale: coverScale,
            duration: 0.34,
            ease: "power3.out",
            overwrite: true,
            force3D: true,
          }
        );

        if (icon) {
          gsap.fromTo(
            icon,
            { x: -2.5, y: 2.5 },
            { x: 0, y: 0, duration: 0.28, ease: "power3.out", overwrite: true, force3D: true }
          );
        }
      }
    });

    btn.addEventListener(
      "pointermove",
      (e) => {
        if (!xTo || !yTo || !cachedRect) return;
        const nx = (e.clientX - cachedRect.left - cachedRect.width * 0.5) / (cachedRect.width * 0.5);
        const ny = (e.clientY - cachedRect.top - cachedRect.height * 0.5) / (cachedRect.height * 0.5);
        xTo(gsap.utils.clamp(-7, 7, nx * 7));
        yTo(gsap.utils.clamp(-4.5, 4.5, ny * 4.5));
      },
      { passive: true }
    );

    btn.addEventListener("pointerleave", (e) => {
      if (!reduceMotion && cachedRect) {
        const localX = gsap.utils.clamp(0, cachedRect.width, e.clientX - cachedRect.left);
        const localY = gsap.utils.clamp(0, cachedRect.height, e.clientY - cachedRect.top);
        gsap.to(ink, {
          x: localX,
          y: localY,
          scale: 0,
          duration: 0.26,
          ease: "power2.out",
          overwrite: true,
          force3D: true,
        });
      }
      if (xTo && yTo) {
        xTo(0);
        yTo(0);
      }
      cachedRect = null;
    });
  });

  if (!reduceMotion && !isCoarsePointer) {
    gsap.utils.toArray("[data-magnetic]:not(.btn):not(.mensagem-btn)").forEach((el) => {
      let cachedRect = null;
      let xTo = null;
      let yTo = null;

      el.addEventListener("pointerenter", () => {
        const r = el.getBoundingClientRect();
        const currX = Number(gsap.getProperty(el, "x")) || 0;
        const currY = Number(gsap.getProperty(el, "y")) || 0;
        cachedRect = {
          left: r.left - currX,
          top: r.top - currY,
          width: r.width || 1,
          height: r.height || 1,
        };
        if (!xTo) {
          xTo = gsap.quickTo(el, "x", { duration: 0.18, ease: "power3.out" });
          yTo = gsap.quickTo(el, "y", { duration: 0.18, ease: "power3.out" });
        }
      });

      el.addEventListener(
        "pointermove",
        (e) => {
          if (!xTo || !yTo || !cachedRect) return;
          const nx = (e.clientX - cachedRect.left - cachedRect.width * 0.5) / (cachedRect.width * 0.5);
          const ny = (e.clientY - cachedRect.top - cachedRect.height * 0.5) / (cachedRect.height * 0.5);
          xTo(gsap.utils.clamp(-6, 6, nx * 6));
          yTo(gsap.utils.clamp(-4, 4, ny * 4));
        },
        { passive: true }
      );

      el.addEventListener("pointerleave", () => {
        if (xTo && yTo) {
          xTo(0);
          yTo(0);
        }
        cachedRect = null;
      });
    });
  }

  if (ScrollTrigger) gsap.registerPlugin(ScrollTrigger);
  if (SplitText) gsap.registerPlugin(SplitText);

  if (ScrollTrigger) {
    ScrollTrigger.config({ ignoreMobileResize: true });
    let refreshRaf = 0;
    const scheduleRefresh = () => {
      cancelAnimationFrame(refreshRaf);
      refreshRaf = requestAnimationFrame(() => ScrollTrigger.refresh());
    };
    if (typeof ResizeObserver === 'function') {
      const upstreamObserver = new ResizeObserver(scheduleRefresh);
      document.querySelectorAll('header.hero, #sobre, #portfolio').forEach(el => upstreamObserver.observe(el));
    }
    document.querySelectorAll('#portfolio img').forEach(img => {
      if (!img.complete) {
        img.addEventListener('load', scheduleRefresh, { once: true });
        img.addEventListener('error', scheduleRefresh, { once: true });
      }
    });
    window.addEventListener('pageshow', scheduleRefresh);
  }

  if (ScrollTrigger) {
    document.fonts.ready.then(() => {
      gsap.matchMedia().add({
        desktop: '(min-width: 769px)',
        mobile: '(max-width: 768px)',
        reduced: '(prefers-reduced-motion: reduce)',
      }, ({ conditions }) => {
        if (conditions.reduced) return;

        const desktop = conditions.desktop;
        const flow = document.querySelector('.dev-flow');
        const section = flow.querySelector('.servicos');
        const heading = section.querySelector('.servicos-titulo');
        const rail = section.querySelector('.list');
        const items = [...rail.querySelectorAll('.list-child')];
        const links = items.map(item => item.querySelector('a'));
        const slides = [...section.querySelectorAll('.slide')];
        const fill = section.querySelector('.fill');
        const contact = flow.querySelector('.contato');
        flow.classList.add('is-pinned');

        const entrance = gsap.timeline({
          scrollTrigger: {
            trigger: flow,
            start: 'top 85%',
            end: 'top 18%',
            scrub: desktop ? 0.85 : 0.3,
          },
        });
        if (!desktop) entrance.from(heading, { x: -90, opacity: 0, duration: 0.45 });
        entrance.from([...items, section.querySelector('.right')], {
          y: desktop ? 180 : 100,
          opacity: 0,
          duration: desktop ? 1 : 0.7,
          scale: desktop ? 0.72 : 0.92,
          stagger: desktop ? 0.2 : 0.14,
        });

        if (desktop && SplitText) {
          const split = SplitText.create(heading.querySelector('.split-h2'), { type: 'chars' });
          gsap.from(split.chars, {
            y: -50, opacity: 0, duration: 0.7, stagger: 0.04, ease: 'power2.out',
            scrollTrigger: {
              trigger: heading,
              start: 'top 85%',
              toggleActions: 'play none play reverse',
            },
          });
        }

        gsap.set(fill, { scaleY: 1 / items.length, transformOrigin: 'top left' });
        gsap.set(items[0], { color: '#c20c97' });
        gsap.set(slides[0], { autoAlpha: 1 });
        gsap.set(contact, { visibility: 'hidden' });

        let currentStep = 0;
        let focusContactAfterReveal = false;
        links[0].setAttribute('aria-current', 'step');
        const timeline = gsap.timeline({
          scrollTrigger: {
            trigger: flow,
            start: 'top top',
            end: '+=' + items.length * (desktop ? 80 : 60) + '%',
            pin: true,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            scrub: desktop ? 1.6 : 0.25,
          },
          onUpdate() {
            const active = Math.min(Math.floor(this.time() / 0.5), links.length - 1);
            if (active !== currentStep) {
              links[currentStep].removeAttribute('aria-current');
              links[active].setAttribute('aria-current', 'step');
              currentStep = active;
            }
            if (focusContactAfterReveal && this.progress() > 0.98) {
              focusContactAfterReveal = false;
              contact.focus({ preventScroll: true });
            }
          },
        });
        const fade = desktop ? 0.4 : 0.3;
        items.slice(1).forEach((item, index) => {
          const time = 0.5 * (index + 1);
          timeline.set(item, { color: '#c20c97', opacity: 1 }, time)
            .set(items[index], { color: '#eee', opacity: 1 }, time)
            .to(slides[index + 1], { autoAlpha: 1, duration: fade }, time)
            .to(slides[index], { autoAlpha: 0, duration: fade }, time);
        });
        timeline.to(fill, { scaleY: 1, ease: 'none', duration: timeline.duration() }, 0)
          .to({}, { duration: 0.3 })
          .set(contact, { visibility: 'visible' })
          .fromTo(contact, {
            rotateX: 90,
            scaleX: 0.5,
            opacity: desktop ? 0.9 : 0.8,
            transformOrigin: 'center center',
            transformPerspective: 3000,
          }, {
            rotateX: 0, scale: 1, opacity: 1, duration: desktop ? 1 : 0.7,
          });

        function scrollToFlowAnchor(hash, behavior) {
          const index = links.findIndex(link => link.hash === hash);
          if (index < 0 && hash !== '#contato') return false;
          const trigger = timeline.scrollTrigger;
          const time = index < 0 ? timeline.duration() : index === 0 ? 0 : 0.5 * index + fade;
          const top = Math.ceil(trigger.start + time / timeline.duration() * (trigger.end - trigger.start));
          window.scrollTo({ top, behavior });
          return true;
        }

        function onFlowLink(event) {
          const link = event.target.closest('a[href^="#"]');
          if (!link || event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
          if (!scrollToFlowAnchor(link.hash, 'smooth')) return;
          event.preventDefault();
          if (location.hash !== link.hash) history.pushState(null, '', link.hash);
          focusContactAfterReveal = link.hash === '#contato' && timeline.progress() <= 0.98;
        }

        function onFlowHash() {
          scrollToFlowAnchor(location.hash, 'instant');
        }

        document.addEventListener('click', onFlowLink);
        window.addEventListener('hashchange', onFlowHash);
        window.addEventListener('load', onFlowHash);
        ScrollTrigger.refresh();
        onFlowHash();

        return () => {
          document.removeEventListener('click', onFlowLink);
          window.removeEventListener('hashchange', onFlowHash);
          window.removeEventListener('load', onFlowHash);
          flow.classList.remove('is-pinned');
          links.forEach(link => link.removeAttribute('aria-current'));
        };
      });
    });
  }

  gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', async context => {
    await document.fonts.ready;
    if (context.isReverted) {
      clearHeroPending();
      return;
    }

    context.add(() => {
      const desktop = window.matchMedia('(min-width: 769px)').matches;
      if (document.documentElement.classList.contains('hero-anim-pending')) {
        const brand = SplitText && desktop ? SplitText.create('.split-logo', { type: 'chars' }) : null;
  
        gsap.set('.hero-fundo, .header', { opacity: 0.5 });
        gsap.set('.heroH1', { y: desktop ? -80 : -40, scale: desktop ? 8 : 2, opacity: 0 });
        gsap.set('.heroP, .hero-btn', { opacity: 0, y: 10 });
        gsap.set('.split-logo', { opacity: 1 });
        if (brand) {
          gsap.set(brand.chars, { opacity: 0, y: -20 });
        }
        clearHeroPending();
  
        const entry = gsap.timeline();
        entry.to('.hero-fundo', { opacity: 1, duration: 0.6 })
          .to('.header', { opacity: 1, duration: 0.6, ease: 'power3.out' }, desktop ? '-=0.3' : '>');
        if (brand) {
          entry.to(brand.chars, { opacity: 1, y: 0, duration: 0.5, stagger: 0.03, ease: 'power2.out' }, '<');
        }
        entry.to('.heroH1', { y: 0, scale: 1, opacity: 1, duration: 0.7, ease: 'power3.inOut' })
          .to('.heroP, .hero-btn', { opacity: 1, y: 0, duration: 0.5, ease: 'power3.inOut', stagger: 0.08 }, '-=0.3');
      }

      if (ScrollTrigger) {
        if (SplitText) {
          gsap.utils.toArray('.sobre p > span').forEach(paragraph => {
            const split = SplitText.create(paragraph, { type: 'words' });
            gsap.from(split.words, {
              opacity: 0.55, stagger: 0.035,
              scrollTrigger: { trigger: paragraph, start: 'top 92%', end: 'bottom 58%', scrub: true },
            });
          });
        }

        gsap.utils.toArray('.dev-section').forEach(section => {
          const cards = gsap.utils.toArray(section.querySelectorAll('.projeto-card'));
          if (!cards.length) return;
          const yOffset = desktop ? 64 : 44;
          const startScale = desktop ? 0.93 : 0.95;
          gsap.set(cards, { opacity: 0, y: yOffset, scale: startScale });
          ScrollTrigger.batch(cards, {
            start: 'top 88%',
            onEnter: batch =>
              gsap.to(batch, {
                opacity: 1,
                y: 0,
                scale: 1,
                duration: 0.72,
                stagger: 0.075,
                ease: 'power3.out',
                overwrite: true,
              }),
            onLeaveBack: batch =>
              gsap.to(batch, {
                opacity: 0,
                y: yOffset,
                scale: startScale,
                duration: 0.38,
                overwrite: true,
              }),
          });
        });

        ScrollTrigger.sort();
        ScrollTrigger.refresh();

        if (SplitText && desktop) {
          gsap.utils.toArray('.split-h2').filter(heading => !heading.closest('.dev-flow')).forEach(heading => {
            const split = SplitText.create(heading, { type: 'chars' });
            gsap.from(split.chars, {
              y: -50, opacity: 0, duration: 0.7, stagger: 0.04, ease: 'power2.out',
              scrollTrigger: { trigger: heading, start: 'top 85%', once: true },
            });
          });
        }
      }
    });
  });
});
