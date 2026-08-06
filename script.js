/* ============================================================
   ALMADRAS — LUXURY WATCH STORE
   script.js
   ============================================================ */

'use strict';

document.addEventListener('DOMContentLoaded', () => {
  initHeader();
  initMobileNav();
  initHeroSlideshow();
  initBSSAccordion();
  initCollectionScrollbars();
  initRevealAnimations();
  initProductHovers();
  initNewsletter();
});

/* ════════════════════════════════════════════════════════════
   HEADER — Blur on scroll
   ════════════════════════════════════════════════════════════ */
function initHeader() {
  const header = document.getElementById('header');
  if (!header) return;

  let ticking = false;

  window.addEventListener('scroll', () => {
    if (!ticking) {
      requestAnimationFrame(() => {
        if (window.scrollY > 40) {
          header.classList.add('scrolled');
        } else {
          header.classList.remove('scrolled');
        }
        ticking = false;
      });
      ticking = true;
    }
  }, { passive: true });
}

/* ════════════════════════════════════════════════════════════
   MOBILE NAV — Hamburger toggle
   ════════════════════════════════════════════════════════════ */
function initMobileNav() {
  const hamburger = document.getElementById('hamburger-btn');
  const mobileNav = document.getElementById('mobile-nav');
  if (!hamburger || !mobileNav) return;

  hamburger.addEventListener('click', () => {
    const isOpen = mobileNav.classList.toggle('open');
    hamburger.classList.toggle('active', isOpen);
    hamburger.setAttribute('aria-expanded', isOpen);
    document.body.style.overflow = isOpen ? 'hidden' : '';
  });

  mobileNav.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      mobileNav.classList.remove('open');
      hamburger.classList.remove('active');
      hamburger.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
    });
  });
}

/* ════════════════════════════════════════════════════════════
   HERO SLIDESHOW — Auto-advance and dot controls
   ════════════════════════════════════════════════════════════ */
function initHeroSlideshow() {
  const hero = document.getElementById('hero');
  if (!hero) return;

  const slides = hero.querySelectorAll('.slide');
  const dots = hero.querySelectorAll('.slide__dot');
  if (slides.length <= 1) return;

  let current = 0;
  const total = slides.length;
  let timer;

  function goToSlide(index) {
    slides[current].classList.remove('slide--active');
    dots[current].classList.remove('slide__dot--active');
    dots[current].setAttribute('aria-current', 'false');

    current = (index + total) % total;

    slides[current].classList.add('slide--active');
    dots[current].classList.add('slide__dot--active');
    dots[current].setAttribute('aria-current', 'true');
    
    resetTimer();
  }

  function nextSlide() {
    goToSlide(current + 1);
  }

  function resetTimer() {
    clearInterval(timer);
    timer = setInterval(nextSlide, 6000);
  }

  dots.forEach((dot, i) => {
    dot.addEventListener('click', () => goToSlide(i));
  });

  resetTimer();
}

/* ════════════════════════════════════════════════════════════
   BRAND SPOTLIGHT (BSS) — Accordion & Slider
   ════════════════════════════════════════════════════════════ */
function initBSSAccordion() {
  const bss = document.getElementById('collections');
  if (!bss) return;

  const cards = bss.querySelectorAll('.bss__card');
  const dots = bss.querySelectorAll('.bss__dot');
  const currentEl = bss.querySelector('.bss__counter-cur');
  
  if (!cards.length) return;
  
  let current = Array.from(cards).findIndex(c => c.classList.contains('bss__card--active'));
  if (current === -1) current = 0;

  function setActive(index) {
    cards.forEach(c => c.classList.remove('bss__card--active'));
    dots.forEach(d => d.classList.remove('bss__dot--active'));
    
    current = index;
    
    cards[current].classList.add('bss__card--active');
    if (dots[current]) dots[current].classList.add('bss__dot--active');
    if (currentEl) currentEl.textContent = '0' + (current + 1);
  }

  // Desktop click
  cards.forEach((card, i) => {
    card.addEventListener('click', () => setActive(i));
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        setActive(i);
      }
    });
  });

  // Dots click (mostly for mobile)
  dots.forEach((dot, i) => {
    dot.addEventListener('click', () => {
      setActive(i);
      // Scroll to card on mobile
      const track = document.getElementById('bss-track');
      if (track && window.innerWidth < 768) {
        track.scrollTo({ left: cards[i].offsetLeft, behavior: 'smooth' });
      }
    });
  });

  // Mobile scroll sync
  const track = document.getElementById('bss-track');
  if (track && 'IntersectionObserver' in window && window.innerWidth < 768) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting && entry.intersectionRatio >= 0.5) {
          const idx = parseInt(entry.target.dataset.index, 10);
          setActive(idx);
        }
      });
    }, { root: track, threshold: 0.5 });
    
    cards.forEach(c => io.observe(c));
  }
}

/* ════════════════════════════════════════════════════════════
   COLLECTION LISTS — Custom scrollbar sync
   ════════════════════════════════════════════════════════════ */
function initCollectionScrollbars() {
  const sections = document.querySelectorAll('.col-list-scroll-wrap');
  
  sections.forEach(wrap => {
    const scrollArea = wrap.querySelector('.col-list');
    const progressBar = wrap.querySelector('.col-list-scrollbar__progress');
    if (!scrollArea || !progressBar) return;

    function updateProgress() {
      const max = scrollArea.scrollWidth - scrollArea.clientWidth;
      if (max <= 0) {
        progressBar.style.transform = 'scaleX(1)';
        return;
      }
      const val = scrollArea.scrollLeft / max;
      // Clamp between 0.05 and 1 so it's always visible
      const clamped = Math.max(0.05, val);
      progressBar.style.transform = `scaleX(${clamped})`;
    }

    scrollArea.addEventListener('scroll', () => {
      requestAnimationFrame(updateProgress);
    }, { passive: true });
    
    window.addEventListener('resize', updateProgress);
    updateProgress();
  });
}

/* ════════════════════════════════════════════════════════════
   REVEAL ANIMATIONS — IntersectionObserver
   ════════════════════════════════════════════════════════════ */
function initRevealAnimations() {
  const elements = document.querySelectorAll('.reveal');
  if (!elements.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in-view');
        observer.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
  });

  elements.forEach(el => observer.observe(el));
}

/* ════════════════════════════════════════════════════════════
   PRODUCT CARD — Magnetic hover effect (Desktop)
   ════════════════════════════════════════════════════════════ */
function initProductHovers() {
  if (window.matchMedia('(hover: none)').matches) return;

  const cards = document.querySelectorAll('.col-card, .product-card');

  cards.forEach(card => {
    const imgWrap = card.querySelector('.col-card__img-wrap, .product-card__img-wrap');
    if (!imgWrap) return;

    card.addEventListener('mousemove', (e) => {
      const rect = imgWrap.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const centerX = rect.width / 2;
      const centerY = rect.height / 2;
      const rotX = (y - centerY) / centerY * -5;
      const rotY = (x - centerX) / centerX * 5;

      imgWrap.style.transform = `perspective(1000px) rotateX(${rotX}deg) rotateY(${rotY}deg) scale3d(1.02, 1.02, 1.02)`;
      imgWrap.style.transition = 'transform 0.1s ease';
    });

    card.addEventListener('mouseleave', () => {
      imgWrap.style.transform = '';
      imgWrap.style.transition = 'transform 0.6s cubic-bezier(0.25, 0.46, 0.45, 0.94)';
    });
  });
}

/* ════════════════════════════════════════════════════════════
   NEWSLETTER POPUP
   ════════════════════════════════════════════════════════════ */
function initNewsletter() {
  const popup = document.getElementById('newsletter-popup');
  const closeBtn = document.getElementById('newsletter-close');
  const overlay = document.getElementById('newsletter-overlay');
  
  if (!popup) return;

  // Show after 5 seconds if not already seen
  if (!sessionStorage.getItem('almadras_newsletter_seen')) {
    setTimeout(() => {
      popup.removeAttribute('hidden');
      // small delay to allow display:block to apply before animating opacity
      requestAnimationFrame(() => {
        popup.classList.add('visible');
      });
      sessionStorage.setItem('almadras_newsletter_seen', 'true');
    }, 5000);
  }

  function closePopup() {
    popup.classList.remove('visible');
    setTimeout(() => popup.setAttribute('hidden', ''), 400); // match css transition
  }

  if (closeBtn) closeBtn.addEventListener('click', closePopup);
  if (overlay) overlay.addEventListener('click', closePopup);
  
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && popup.classList.contains('visible')) {
      closePopup();
    }
  });
}
