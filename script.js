/**
 * Dr. Pegah Nafariye Portfolio — Interactive Behaviors
 * Handles mobile menu, accessible expertise cards, gallery lightbox,
 * portrait fallback, and active navigation tracking.
 */
document.addEventListener('DOMContentLoaded', () => {
  /* ------------------------------------------------------------------------
     1. Hero Portrait Fallback (replaces inline onerror)
     ------------------------------------------------------------------------ */
  const heroPortraitImg = document.getElementById('heroPortraitImg');
  const portraitFallback = document.getElementById('portraitFallback');

  if (heroPortraitImg && portraitFallback) {
    const showFallback = () => {
      heroPortraitImg.hidden = true;
      portraitFallback.hidden = false;
    };

    heroPortraitImg.addEventListener('error', showFallback);
    if (heroPortraitImg.complete && heroPortraitImg.naturalWidth === 0) {
      showFallback();
    }
  }

  /* ------------------------------------------------------------------------
     2. Mobile Navigation Toggle
     ------------------------------------------------------------------------ */
  const navToggle = document.getElementById('navToggle');
  const primaryNav = document.getElementById('primaryNav');
  const siteHeader = document.querySelector('.site-header');

  const setMenuOpen = (isOpen) => {
    if (!navToggle || !primaryNav) return;
    primaryNav.classList.toggle('is-open', isOpen);
    navToggle.classList.toggle('is-active', isOpen);
    navToggle.setAttribute('aria-expanded', String(isOpen));
    navToggle.setAttribute('aria-label', isOpen ? 'بستن منو' : 'باز کردن منو');
  };

  if (navToggle && primaryNav) {
    navToggle.addEventListener('click', (event) => {
      event.stopPropagation();
      const willOpen = !primaryNav.classList.contains('is-open');
      setMenuOpen(willOpen);
    });

    primaryNav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => setMenuOpen(false));
    });

    document.addEventListener('click', (event) => {
      if (
        primaryNav.classList.contains('is-open') &&
        siteHeader &&
        !siteHeader.contains(event.target)
      ) {
        setMenuOpen(false);
      }
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && primaryNav.classList.contains('is-open')) {
        setMenuOpen(false);
        navToggle.focus();
      }
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth > 768 && primaryNav.classList.contains('is-open')) {
        setMenuOpen(false);
      }
    });
  }

  /* ------------------------------------------------------------------------
     3. Interactive Expertise Cards
     ------------------------------------------------------------------------ */
  const expertiseCards = document.querySelectorAll('.expertise-card');
  expertiseCards.forEach((card) => {
    const toggleCard = () => {
      const expanded = card.classList.toggle('is-expanded');
      card.setAttribute('aria-expanded', String(expanded));

      const extra = card.querySelector('.card-extra');
      if (extra) {
        extra.setAttribute('aria-hidden', String(!expanded));
      }

      const hint = card.querySelector('.card-toggle-hint');
      if (hint) {
        hint.textContent = expanded ? 'بستن جزئیات' : 'مشاهده جزئیات';
      }
    };

    card.addEventListener('click', toggleCard);
    card.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        toggleCard();
      }
    });
  });

  /* ------------------------------------------------------------------------
     4. Gallery Lightbox Modal (with Prev/Next & Keyboard Navigation)
     ------------------------------------------------------------------------ */
  const lightbox = document.getElementById('galleryLightbox');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxCaption = document.getElementById('lightboxCaption');
  const lightboxClose = document.getElementById('lightboxClose');
  const lightboxPrev = document.getElementById('lightboxPrev');
  const lightboxNext = document.getElementById('lightboxNext');
  const galleryCards = Array.from(document.querySelectorAll('.gallery-card'));
  let currentGalleryIndex = 0;
  let lastTriggerEl = null;

  const showGalleryIndex = (index) => {
    if (!lightboxImg || !lightboxCaption || galleryCards.length === 0) return;
    const total = galleryCards.length;
    currentGalleryIndex = ((index % total) + total) % total;
    const card = galleryCards[currentGalleryIndex];
    const img = card.querySelector('img');
    if (!img) return;

    const title = card.querySelector('figcaption strong')?.textContent?.trim() || '';
    const desc = card.querySelector('figcaption span')?.textContent?.trim() || '';
    lightboxImg.src = img.currentSrc || img.src;
    lightboxImg.alt = img.alt;
    lightboxCaption.textContent = title && desc ? `${title} — ${desc}` : title || desc;
  };

  const closeLightbox = () => {
    if (!lightbox || lightbox.hidden) return;
    lightbox.hidden = true;
    document.body.style.overflow = '';
    if (lastTriggerEl && typeof lastTriggerEl.focus === 'function') {
      lastTriggerEl.focus();
      lastTriggerEl = null;
    }
  };

  galleryCards.forEach((card, index) => {
    const openLightbox = () => {
      if (!lightbox) return;
      lastTriggerEl = card;
      showGalleryIndex(index);
      lightbox.hidden = false;
      document.body.style.overflow = 'hidden';
      lightboxClose?.focus();
    };

    card.addEventListener('click', openLightbox);
    card.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        openLightbox();
      }
    });
  });

  lightboxPrev?.addEventListener('click', () => showGalleryIndex(currentGalleryIndex - 1));
  lightboxNext?.addEventListener('click', () => showGalleryIndex(currentGalleryIndex + 1));
  lightboxClose?.addEventListener('click', closeLightbox);
  lightbox?.addEventListener('click', (event) => {
    if (event.target === lightbox) {
      closeLightbox();
    }
  });
  document.addEventListener('keydown', (event) => {
    if (!lightbox || lightbox.hidden) return;
    if (event.key === 'Escape') {
      closeLightbox();
    } else if (event.key === 'ArrowLeft') {
      showGalleryIndex(currentGalleryIndex + 1);
    } else if (event.key === 'ArrowRight') {
      showGalleryIndex(currentGalleryIndex - 1);
    }
  });

  /* ------------------------------------------------------------------------
     5. Active Navigation Highlight on Scroll
     ------------------------------------------------------------------------ */
  const navLinks = Array.from(document.querySelectorAll('.primary-nav a[href^="#"]'));
  const sections = navLinks
    .map((link) => {
      const target = document.querySelector(link.getAttribute('href'));
      return target ? { link, target } : null;
    })
    .filter(Boolean);

  if ('IntersectionObserver' in window && sections.length > 0) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const match = sections.find((s) => s.target === entry.target);
          if (!match) return;
          navLinks.forEach((l) => l.classList.remove('is-active'));
          match.link.classList.add('is-active');
        });
      },
      { rootMargin: '-35% 0px -55% 0px', threshold: 0 }
    );

    sections.forEach(({ target }) => observer.observe(target));
  }
});
