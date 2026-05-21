/**
 * Spartan Fitness Studio — Vanilla JS
 * Modular, production-ready interactions
 */

(function () {
  'use strict';

  /* ==========================================
     DOM References
     ========================================== */
  const navbar = document.getElementById('navbar');
  const hamburger = document.getElementById('hamburger');
  const mobileMenu = document.getElementById('mobileMenu');
  const navLinks = document.querySelectorAll('.nav-link, .mobile-nav-link');
  const sections = document.querySelectorAll('section[id], footer[id]');
  const revealElements = document.querySelectorAll('.reveal, .reveal-left, .reveal-right');
  const joinForm = document.getElementById('joinForm');
  const popupOverlay = document.getElementById('popupOverlay');
  const closePopup = document.getElementById('closePopup');
  const testimonialTrack = document.getElementById('testimonialTrack');
  const testimonialViewport = document.querySelector('.testimonial-viewport');
  const prevBtn = document.getElementById('prevBtn');
  const nextBtn = document.getElementById('nextBtn');
  const sliderDotsContainer = document.getElementById('sliderDots');
  const statNumbers = document.querySelectorAll('.stat-number[data-target]');

  /* ==========================================
     Navbar — Scroll & Blur
     ========================================== */
  function handleNavbarScroll() {
    if (window.scrollY > 50) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  }

  /* ==========================================
     Mobile Menu Toggle
     ========================================== */
  function toggleMobileMenu() {
    const isOpen = mobileMenu.classList.toggle('open');
    hamburger.classList.toggle('active', isOpen);
    hamburger.setAttribute('aria-expanded', isOpen);
    mobileMenu.setAttribute('aria-hidden', !isOpen);
    document.body.classList.toggle('menu-open', isOpen);
    document.body.style.overflow = isOpen ? 'hidden' : '';
  }

  function closeMobileMenu() {
    mobileMenu.classList.remove('open');
    hamburger.classList.remove('active');
    hamburger.setAttribute('aria-expanded', 'false');
    mobileMenu.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('menu-open');
    document.body.style.overflow = '';
  }

  /* ==========================================
     Smooth Scrolling
     ========================================== */
  function initSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
      anchor.addEventListener('click', (e) => {
        const targetId = anchor.getAttribute('href');
        if (!targetId || targetId === '#') return;

        const target = document.querySelector(targetId);
        if (!target) return;

        e.preventDefault();
        closeMobileMenu();

        const offset = navbar.offsetHeight;
        const top = target.getBoundingClientRect().top + window.scrollY - offset;

        window.scrollTo({ top, behavior: 'smooth' });
      });
    });
  }

  /* ==========================================
     Active Nav Link Highlighting
     ========================================== */
  function updateActiveNavLink() {
    const scrollPos = window.scrollY + navbar.offsetHeight + 100;

    let currentSection = 'home';

    sections.forEach((section) => {
      const sectionTop = section.offsetTop;
      const sectionHeight = section.offsetHeight;

      if (scrollPos >= sectionTop && scrollPos < sectionTop + sectionHeight) {
        currentSection = section.id;
      }
    });

    document.querySelectorAll('.nav-link').forEach((link) => {
      link.classList.remove('active');
      const href = link.getAttribute('href').slice(1);
      if (href === currentSection) {
        link.classList.add('active');
      }
    });
  }

  /* ==========================================
     Scroll Reveal Animations
     ========================================== */
  function initScrollReveal() {
    const observerOptions = {
      root: null,
      rootMargin: '0px 0px -80px 0px',
      threshold: 0.15,
    };

    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          revealObserver.unobserve(entry.target);
        }
      });
    }, observerOptions);

    revealElements.forEach((el) => revealObserver.observe(el));
  }

  /* ==========================================
     Animated Counters
     ========================================== */
  function animateCounter(element) {
    const target = parseInt(element.getAttribute('data-target'), 10);
    const duration = 2000;
    const startTime = performance.now();

    function update(currentTime) {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = Math.floor(eased * target);

      element.textContent = current;

      if (progress < 1) {
        requestAnimationFrame(update);
      } else {
        element.textContent = target;
      }
    }

    requestAnimationFrame(update);
  }

  function initCounters() {
    const counterObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            animateCounter(entry.target);
            counterObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.5 }
    );

    statNumbers.forEach((stat) => counterObserver.observe(stat));
  }

  /* ==========================================
     Testimonial Slider
     ========================================== */
  const TestimonialSlider = {
    currentIndex: 0,
    slides: [],
    totalSlides: 0,
    autoSlideInterval: null,
    autoSlideDelay: 5000,
    viewport: testimonialViewport,

    init() {
      if (!testimonialTrack || !this.viewport) return;

      this.slides = testimonialTrack.querySelectorAll('.testimonial-card');
      this.totalSlides = this.slides.length;

      if (this.totalSlides === 0) return;

      this.setSlideWidths();
      this.createDots();
      this.bindEvents();
      this.startAutoSlide();
      this.goToSlide(0);

      window.addEventListener('resize', () => {
        this.setSlideWidths();
        this.goToSlide(this.currentIndex);
      });
    },

    setSlideWidths() {
      const slideWidth = this.viewport.offsetWidth;
      this.slides.forEach((slide) => {
        slide.style.flex = `0 0 ${slideWidth}px`;
        slide.style.width = `${slideWidth}px`;
        slide.style.maxWidth = `${slideWidth}px`;
      });
    },

    createDots() {
      if (!sliderDotsContainer) return;

      sliderDotsContainer.innerHTML = '';

      for (let i = 0; i < this.totalSlides; i++) {
        const dot = document.createElement('button');
        dot.classList.add('slider-dot');
        dot.setAttribute('aria-label', `Go to testimonial ${i + 1}`);
        if (i === 0) dot.classList.add('active');

        dot.addEventListener('click', () => {
          this.goToSlide(i);
          this.resetAutoSlide();
        });

        sliderDotsContainer.appendChild(dot);
      }
    },

    bindEvents() {
      if (prevBtn) {
        prevBtn.addEventListener('click', () => {
          this.prev();
          this.resetAutoSlide();
        });
      }

      if (nextBtn) {
        nextBtn.addEventListener('click', () => {
          this.next();
          this.resetAutoSlide();
        });
      }

      testimonialTrack.addEventListener('mouseenter', () => this.stopAutoSlide());
      testimonialTrack.addEventListener('mouseleave', () => this.startAutoSlide());
    },

    goToSlide(index) {
      this.currentIndex = ((index % this.totalSlides) + this.totalSlides) % this.totalSlides;
      const offset = this.currentIndex * this.viewport.offsetWidth;
      testimonialTrack.style.transform = `translateX(-${offset}px)`;

      const dots = sliderDotsContainer?.querySelectorAll('.slider-dot');
      dots?.forEach((dot, i) => {
        dot.classList.toggle('active', i === this.currentIndex);
      });
    },

    next() {
      this.goToSlide(this.currentIndex + 1);
    },

    prev() {
      this.goToSlide(this.currentIndex - 1);
    },

    startAutoSlide() {
      this.stopAutoSlide();
      this.autoSlideInterval = setInterval(() => this.next(), this.autoSlideDelay);
    },

    stopAutoSlide() {
      if (this.autoSlideInterval) {
        clearInterval(this.autoSlideInterval);
        this.autoSlideInterval = null;
      }
    },

    resetAutoSlide() {
      this.stopAutoSlide();
      this.startAutoSlide();
    },
  };

  /* ==========================================
     Form Validation
     ========================================== */
  const FormValidator = {
    rules: {
      fullName: {
        validate: (value) => value.trim().length >= 2,
        message: 'Please enter your full name (at least 2 characters).',
      },
      email: {
        validate: (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim()),
        message: 'Please enter a valid email address.',
      },
      phone: {
        validate: (value) => /^[\d\s\-+()]{10,}$/.test(value.trim()),
        message: 'Please enter a valid phone number (at least 10 digits).',
      },
      fitnessGoal: {
        validate: (value) => value !== '',
        message: 'Please select your fitness goal.',
      },
      membershipPlan: {
        validate: (value) => value !== '',
        message: 'Please select a membership plan.',
      },
    },

    validateField(fieldName) {
      const input = document.getElementById(fieldName);
      const errorEl = document.getElementById(`${fieldName}Error`);
      const rule = this.rules[fieldName];

      if (!input || !rule) return true;

      const isValid = rule.validate(input.value);
      const formGroup = input.closest('.form-group');

      if (!isValid) {
        formGroup?.classList.add('error');
        if (errorEl) errorEl.textContent = rule.message;
        return false;
      }

      formGroup?.classList.remove('error');
      if (errorEl) errorEl.textContent = '';
      return true;
    },

    validateAll() {
      return Object.keys(this.rules).every((field) => this.validateField(field));
    },

    init() {
      if (!joinForm) return;

      Object.keys(this.rules).forEach((fieldName) => {
        const input = document.getElementById(fieldName);
        if (!input) return;

        input.addEventListener('blur', () => this.validateField(fieldName));
        input.addEventListener('input', () => {
          const formGroup = input.closest('.form-group');
          if (formGroup?.classList.contains('error')) {
            this.validateField(fieldName);
          }
        });
      });

      joinForm.addEventListener('submit', (e) => {
        e.preventDefault();

        if (!this.validateAll()) return;

        this.showSuccess();
        joinForm.reset();
      });

      joinForm.addEventListener('reset', () => {
        Object.keys(this.rules).forEach((fieldName) => {
          const errorEl = document.getElementById(`${fieldName}Error`);
          const input = document.getElementById(fieldName);
          input?.closest('.form-group')?.classList.remove('error');
          if (errorEl) errorEl.textContent = '';
        });
      });
    },

    showSuccess() {
      popupOverlay?.classList.add('active');
      document.body.style.overflow = 'hidden';
    },
  };

  function initPopup() {
    closePopup?.addEventListener('click', () => {
      popupOverlay?.classList.remove('active');
      document.body.style.overflow = '';
    });

    popupOverlay?.addEventListener('click', (e) => {
      if (e.target === popupOverlay) {
        popupOverlay.classList.remove('active');
        document.body.style.overflow = '';
      }
    });
  }

  /* ==========================================
     Event Bindings & Init
     ========================================== */
  function init() {
    handleNavbarScroll();
    initSmoothScroll();
    initScrollReveal();
    initCounters();
    TestimonialSlider.init();
    FormValidator.init();
    initPopup();

    window.addEventListener('scroll', () => {
      handleNavbarScroll();
      updateActiveNavLink();
    }, { passive: true });

    hamburger?.addEventListener('click', toggleMobileMenu);

    navLinks.forEach((link) => {
      link.addEventListener('click', closeMobileMenu);
    });

    updateActiveNavLink();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
