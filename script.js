/**
 * Arctic Air Care - Interactions
 * Handles: sticky header, mobile nav, smooth scroll,
 * testimonial slider, FAQ accordion, counters, reveal-on-scroll,
 * contact form -> WhatsApp, back-to-top.
 */
(() => {
  'use strict';

  // ---------- Helpers ----------
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

  // ---------- Header scroll state ----------
  const header = $('#header');
  const backToTop = $('#backToTop');

  function handleScroll() {
    const scrolled = window.scrollY > 10;
    if (header) header.classList.toggle('scrolled', scrolled);
    if (backToTop) backToTop.classList.toggle('show', window.scrollY > 600);
  }

  window.addEventListener('scroll', handleScroll, { passive: true });
  handleScroll();

  // ---------- Mobile navigation ----------
  const navToggle = $('#navToggle');
  const navMenu = $('#navMenu');
  const navLinks = $$('.nav-link');

  function openNav() {
    if (!navMenu || !navToggle) return;
    navMenu.classList.add('open');
    navToggle.classList.add('active');
    navToggle.setAttribute('aria-expanded', 'true');
    navToggle.setAttribute('aria-label', 'Close menu');
    document.body.classList.add('nav-open');
  }

  function closeNav() {
    if (!navMenu || !navToggle) return;
    navMenu.classList.remove('open');
    navToggle.classList.remove('active');
    navToggle.setAttribute('aria-expanded', 'false');
    navToggle.setAttribute('aria-label', 'Open menu');
    document.body.classList.remove('nav-open');
  }

  if (navToggle) {
    navToggle.addEventListener('click', () => {
      const isOpen = navMenu && navMenu.classList.contains('open');
      if (isOpen) closeNav();
      else openNav();
    });
  }

  // Close menu when a nav link is clicked
  navLinks.forEach(link => {
    link.addEventListener('click', () => {
      closeNav();
    });
  });

  // Close menu when clicking outside
  document.addEventListener('click', (e) => {
    if (!navMenu || !navToggle) return;
    const isOpen = navMenu.classList.contains('open');
    if (!isOpen) return;
    if (navMenu.contains(e.target) || navToggle.contains(e.target)) return;
    closeNav();
  });

  // Close menu on Escape
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeNav();
  });

  // Reset nav state on resize to desktop
  let resizeTimer;
  window.addEventListener('resize', () => {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(() => {
      if (window.innerWidth > 860) {
        closeNav();
      }
      // Recalculate testimonial position on resize
      updateSlider();
    }, 100);
  });

  // ---------- Active nav link on scroll ----------
  const sections = $$('section[id]');
  function updateActiveLink() {
    const offset = 140;
    let currentId = '';
    sections.forEach(section => {
      const top = section.offsetTop - offset;
      const bottom = top + section.offsetHeight;
      if (window.scrollY >= top && window.scrollY < bottom) {
        currentId = section.getAttribute('id');
      }
    });
    navLinks.forEach(link => {
      const href = link.getAttribute('href');
      const match = href && href.startsWith('#') && href.slice(1) === currentId;
      link.classList.toggle('active', !!match);
    });
  }
  window.addEventListener('scroll', updateActiveLink, { passive: true });
  updateActiveLink();

  // ---------- Smooth scroll for in-page anchors ----------
  // (Native smooth scroll handles most cases; this ensures header offset on older browsers)
  $$('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      const targetId = this.getAttribute('href');
      if (!targetId || targetId === '#') return;
      const target = $(targetId);
      if (!target) return;
      e.preventDefault();
      const headerHeight = header ? header.offsetHeight : 0;
      const top = target.getBoundingClientRect().top + window.scrollY - headerHeight - 16;
      window.scrollTo({ top: Math.max(top, 0), behavior: 'smooth' });
      // Update hash without jump
      history.pushState(null, '', targetId);
    });
  });

  // ---------- Testimonial slider ----------
  const track = $('#testimonialTrack');
  const prevBtn = $('#testimonialPrev');
  const nextBtn = $('#testimonialNext');
  const dotsWrap = $('#testimonialDots');
  const cards = $$('.testimonial-card', track || document.createElement('div'));

  let currentIndex = 0;
  let slidesPerView = 3;
  let totalPages = 1;
  let autoplayTimer = null;

  function getSlidesPerView() {
    const w = window.innerWidth;
    if (w <= 720) return 1;
    if (w <= 980) return 2;
    return 3;
  }

  function buildDots() {
    if (!dotsWrap) return;
    dotsWrap.innerHTML = '';
    for (let i = 0; i < totalPages; i++) {
      const dot = document.createElement('button');
      dot.className = 'dot' + (i === currentIndex ? ' active' : '');
      dot.setAttribute('aria-label', 'Go to review group ' + (i + 1));
      dot.addEventListener('click', () => {
        goToSlide(i);
        restartAutoplay();
      });
      dotsWrap.appendChild(dot);
    }
  }

  function updateDots() {
    if (!dotsWrap) return;
    $$('.dot', dotsWrap).forEach((dot, i) => {
      dot.classList.toggle('active', i === currentIndex);
    });
  }

  function updateSlider() {
    if (!track || cards.length === 0) return;
    slidesPerView = getSlidesPerView();
    totalPages = Math.max(1, Math.ceil(cards.length - slidesPerView + 1));
    // Clamp index
    if (currentIndex > totalPages - 1) currentIndex = totalPages - 1;
    if (currentIndex < 0) currentIndex = 0;

    // Calculate translate based on card width + gap
    const cardWidth = cards[0].getBoundingClientRect().width;
    const gap = parseFloat(getComputedStyle(track).gap) || 28;
    const offset = currentIndex * (cardWidth + gap);
    track.style.transform = `translateX(-${offset}px)`;

    buildDots();
  }

  function goToSlide(index) {
    const maxIndex = Math.max(0, totalPages - 1);
    currentIndex = Math.max(0, Math.min(index, maxIndex));
    updateSlider();
  }

  function nextSlide() {
    const maxIndex = Math.max(0, totalPages - 1);
    currentIndex = currentIndex >= maxIndex ? 0 : currentIndex + 1;
    updateSlider();
  }

  function prevSlide() {
    const maxIndex = Math.max(0, totalPages - 1);
    currentIndex = currentIndex <= 0 ? maxIndex : currentIndex - 1;
    updateSlider();
  }

  if (prevBtn) prevBtn.addEventListener('click', () => { prevSlide(); restartAutoplay(); });
  if (nextBtn) nextBtn.addEventListener('click', () => { nextSlide(); restartAutoplay(); });

  // Touch/swipe support for testimonials
  let touchStartX = 0;
  let touchDeltaX = 0;
  let isSwiping = false;

  if (track) {
    track.addEventListener('touchstart', (e) => {
      touchStartX = e.touches[0].clientX;
      touchDeltaX = 0;
      isSwiping = true;
    }, { passive: true });

    track.addEventListener('touchmove', (e) => {
      if (!isSwiping) return;
      touchDeltaX = e.touches[0].clientX - touchStartX;
    }, { passive: true });

    track.addEventListener('touchend', () => {
      if (!isSwiping) return;
      isSwiping = false;
      const threshold = 50;
      if (touchDeltaX > threshold) { prevSlide(); restartAutoplay(); }
      else if (touchDeltaX < -threshold) { nextSlide(); restartAutoplay(); }
      touchDeltaX = 0;
    });
  }

  function startAutoplay() {
    stopAutoplay();
    autoplayTimer = window.setInterval(nextSlide, 5000);
  }
  function stopAutoplay() {
    if (autoplayTimer) { window.clearInterval(autoplayTimer); autoplayTimer = null; }
  }
  function restartAutoplay() {
    stopAutoplay();
    startAutoplay();
  }

  // Pause autoplay on hover
  const testimonialViewport = $('.testimonial-viewport');
  if (testimonialViewport) {
    testimonialViewport.addEventListener('mouseenter', stopAutoplay);
    testimonialViewport.addEventListener('mouseleave', startAutoplay);
  }

  // Initialise slider after layout settles
  window.addEventListener('load', () => {
    updateSlider();
    startAutoplay();
  });
  // Also run once now in case load already fired
  updateSlider();

  // ---------- FAQ Accordion ----------
  const faqItems = $$('.faq-item');

  faqItems.forEach((item) => {
    const btn = $('.faq-question', item);
    const answer = $('.faq-answer', item);
    if (!btn || !answer) return;

    btn.addEventListener('click', () => {
      const isActive = item.classList.contains('active');

      // Close all others (accordion behavior)
      faqItems.forEach((other) => {
        if (other === item) return;
        const otherBtn = $('.faq-question', other);
        const otherAnswer = $('.faq-answer', other);
        other.classList.remove('active');
        if (otherBtn) otherBtn.setAttribute('aria-expanded', 'false');
        if (otherAnswer) otherAnswer.style.maxHeight = '0px';
      });

      // Toggle current
      item.classList.toggle('active', !isActive);
      btn.setAttribute('aria-expanded', String(!isActive));
      answer.style.maxHeight = !isActive ? answer.scrollHeight + 'px' : '0px';
    });
  });

  // Recalculate open FAQ height on resize
  window.addEventListener('resize', () => {
    const active = $('.faq-item.active');
    if (active) {
      const answer = $('.faq-answer', active);
      if (answer) answer.style.maxHeight = answer.scrollHeight + 'px';
    }
  });

  // ---------- Animated counters ----------
  const counters = $$('.stat-number[data-target]');
  let countersDone = false;

  function animateCounters() {
    if (countersDone) return;
    counters.forEach(counter => {
      const target = parseInt(counter.getAttribute('data-target'), 10) || 0;
      const duration = 1800;
      const start = performance.now();

      function tick(now) {
        const elapsed = now - start;
        const progress = Math.min(elapsed / duration, 1);
        // Ease out cubic
        const eased = 1 - Math.pow(1 - progress, 3);
        const value = Math.floor(eased * target);
        counter.textContent = value.toString();
        if (progress < 1) {
          requestAnimationFrame(tick);
        } else {
          counter.textContent = target.toString();
        }
      }
      requestAnimationFrame(tick);
    });
    countersDone = true;
  }

  // Trigger counters when stats bar is visible
  const statsBar = $('.stats-bar');
  if (statsBar && 'IntersectionObserver' in window) {
    const counterObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          animateCounters();
          counterObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.3 });
    counterObserver.observe(statsBar);
  } else {
    // Fallback: just animate
    animateCounters();
  }

  // ---------- Reveal on scroll ----------
  const revealTargets = [
    ...$$('.service-card'),
    ...$$('.process-card'),
    ...$$('.feature-item'),
    ...$$('.brand-pill'),
    ...$$('.contact-card'),
    ...$$('.area-highlight'),
    ...$$('.faq-item'),
    ...$$('.about-media'),
    ...$$('.about-content'),
    ...$$('.areas-content'),
    ...$$('.areas-card'),
    ...$$('.contact-info'),
    ...$$('.contact-form-wrap')
  ];

  // Apply reveal class (but keep it subtle; if JS fails, content stays visible because class wasn't in HTML)
  revealTargets.forEach((el, i) => {
    el.classList.add('reveal');
    // small stagger within same parent
    // (we'll let the observer handle the actual reveal)
  });

  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

    revealTargets.forEach(el => revealObserver.observe(el));
  } else {
    // Fallback: show everything
    revealTargets.forEach(el => el.classList.add('visible'));
  }

  // ---------- Contact form -> WhatsApp ----------
  const contactForm = $('#contactForm');

  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();

      const name = ($('#name')?.value || '').trim();
      const phone = ($('#phone')?.value || '').trim();
      const service = ($('#service')?.value || '').trim();
      const location = ($('#location')?.value || '').trim();
      const message = ($('#message')?.value || '').trim();

      // Basic validation guard (HTML5 handles most)
      if (!name || !phone || !service) {
        alert('Please fill in your name, phone number, and the service you need.');
        return;
      }

      const lines = [
        'Hello Arctic Air Care, I would like to book a service.',
        '',
        '*Name:* ' + name,
        '*Phone:* ' + phone,
        '*Service:* ' + service
      ];

      if (location) lines.push('*Location:* ' + location);
      if (message) lines.push('*Message:* ' + message);

      const text = lines.join('\n');
      const waNumber = '923001234567'; // <-- Replace with your WhatsApp number (country code, no +)
      const url = 'https://wa.me/' + waNumber + '?text=' + encodeURIComponent(text);

      window.open(url, '_blank', 'noopener');
    });
  }

  // ---------- Back to top ----------
  if (backToTop) {
    backToTop.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  // ---------- Footer year ----------
  const yearEl = $('#currentYear');
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear().toString();
  }

  // ---------- Close mobile nav on outside scroll (small polish) ----------
  // (No-op: we already handle outside click and resize)

})();
