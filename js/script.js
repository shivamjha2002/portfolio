/* ==========================================================================
   SHIVAM KUMAR JHA — PORTFOLIO
   Vanilla JavaScript, organised as small self-contained modules.
   Each module is an IIFE so nothing leaks into the global scope beyond
   what is intentionally needed (e.g. sendPrompt-style hooks are not used
   here, this is a static site).
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  Loader.init();
  ThemeToggle.init();
  Navbar.init();
  MobileMenu.init();
  CursorGlow.init();
  ScrollProgress.init();
  BackToTop.init();
  TypedRole.init();
  StackGraph.init();
  SkillRings.init();
  Counters.init();
  MagneticButtons.init();
  RippleEffect.init();
  ContactForm.init();
  FooterYear.init();
  Lightbox.init();

  // AOS — scroll reveal animations
  if (window.AOS) {
    AOS.init({
      duration: 700,
      easing: 'ease-out-cubic',
      once: true,
      offset: 60,
    });
  }
});

/* ==========================================================================
   LOADER — hides the page loader once everything is ready
   ========================================================================== */
const Loader = {
  init() {
    const loader = document.getElementById('loader');
    if (!loader) return;

    window.addEventListener('load', () => {
      setTimeout(() => {
        loader.classList.add('is-hidden');
        document.body.classList.remove('no-scroll');
      }, 400);
    });

    document.body.classList.add('no-scroll');
  },
};

/* ==========================================================================
   THEME TOGGLE — dark / light mode, persisted in localStorage
   ========================================================================== */
const ThemeToggle = {
  init() {
    const root = document.documentElement;
    const toggleBtn = document.getElementById('themeToggle');
    const stored = localStorage.getItem('portfolio-theme');
    const prefersLight = window.matchMedia('(prefers-color-scheme: light)').matches;

    const initialTheme = stored || (prefersLight ? 'light' : 'dark');
    root.setAttribute('data-theme', initialTheme);

    toggleBtn?.addEventListener('click', () => {
      const current = root.getAttribute('data-theme');
      const next = current === 'dark' ? 'light' : 'dark';
      root.setAttribute('data-theme', next);
      localStorage.setItem('portfolio-theme', next);
    });
  },
};

/* ==========================================================================
   NAVBAR — background on scroll + active link highlighting
   ========================================================================== */
const Navbar = {
  init() {
    const navbar = document.getElementById('navbar');
    const links = document.querySelectorAll('.nav-links a');
    const sections = document.querySelectorAll('main section[id]');
    if (!navbar) return;

    const onScroll = () => {
      navbar.classList.toggle('is-scrolled', window.scrollY > 40);

      let currentId = sections[0]?.id;
      const scrollPos = window.scrollY + 140;

      sections.forEach((section) => {
        if (scrollPos >= section.offsetTop) currentId = section.id;
      });

      links.forEach((link) => {
        link.classList.toggle('is-active', link.getAttribute('href') === `#${currentId}`);
      });
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  },
};

/* ==========================================================================
   MOBILE MENU — fullscreen nav toggle
   ========================================================================== */
const MobileMenu = {
  init() {
    const toggle = document.getElementById('navToggle');
    const menu = document.getElementById('mobileMenu');
    if (!toggle || !menu) return;

    const close = () => {
      toggle.classList.remove('is-active');
      toggle.setAttribute('aria-expanded', 'false');
      menu.classList.remove('is-open');
      document.body.classList.remove('no-scroll');
    };

    toggle.addEventListener('click', () => {
      const isOpen = menu.classList.toggle('is-open');
      toggle.classList.toggle('is-active', isOpen);
      toggle.setAttribute('aria-expanded', String(isOpen));
      document.body.classList.toggle('no-scroll', isOpen);
    });

    menu.querySelectorAll('a').forEach((link) => link.addEventListener('click', close));
  },
};

/* ==========================================================================
   CURSOR GLOW — ambient pointer-follow glow (desktop only, ignored on touch)
   ========================================================================== */
const CursorGlow = {
  init() {
    const glow = document.getElementById('cursorGlow');
    if (!glow || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;

    window.addEventListener('mousemove', (e) => {
      glow.style.transform = `translate(${e.clientX}px, ${e.clientY}px) translate(-50%, -50%)`;
    });
  },
};

/* ==========================================================================
   SCROLL PROGRESS BAR
   ========================================================================== */
const ScrollProgress = {
  init() {
    const bar = document.getElementById('scrollProgress');
    if (!bar) return;

    const update = () => {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const percent = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
      bar.style.width = `${percent}%`;
    };

    window.addEventListener('scroll', update, { passive: true });
    update();
  },
};

/* ==========================================================================
   BACK TO TOP
   ========================================================================== */
const BackToTop = {
  init() {
    const btn = document.getElementById('backToTop');
    if (!btn) return;

    window.addEventListener('scroll', () => {
      btn.classList.toggle('is-visible', window.scrollY > 500);
    }, { passive: true });

    btn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  },
};

/* ==========================================================================
   TYPED ROLE LINE — rotating role titles in the hero
   ========================================================================== */
const TypedRole = {
  init() {
    const el = document.getElementById('typed-role');
    if (!el || !window.Typed) return;

    new Typed(el, {
      strings: [
        'scalable full-stack apps.',
        'clean, testable REST APIs.',
        'data-driven ML models.',
        'responsive Angular interfaces.',
      ],
      typeSpeed: 45,
      backSpeed: 25,
      backDelay: 1400,
      loop: true,
      smartBackspace: true,
      cursorChar: '',
      showCursor: false,
    });
  },
};

/* ==========================================================================
   STACK GRAPH — the hero's signature element.
   A lightweight canvas animation of nodes (representing the tech stack)
   connected by pulsing edges, with gentle mouse-reactive parallax.
   ========================================================================== */
const StackGraph = {
  init() {
    const canvas = document.getElementById('graph-canvas');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    const wrap = canvas.parentElement;
    const labels = ['Angular', '.NET', 'SQL', 'Python', 'ML', 'API'];

    let nodes = [];
    let width = 0;
    let height = 0;
    let mouse = { x: 0, y: 0, active: false };
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function resize() {
      width = wrap.clientWidth;
      height = wrap.clientHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      buildNodes();
    }

    function buildNodes() {
      nodes = labels.map((label, i) => {
        const angle = (i / labels.length) * Math.PI * 2;
        const radius = Math.min(width, height) * 0.32;
        return {
          label,
          baseX: width / 2 + Math.cos(angle) * radius,
          baseY: height / 2 + Math.sin(angle) * radius,
          x: 0,
          y: 0,
          phase: Math.random() * Math.PI * 2,
        };
      });
      // center hub node
      nodes.push({ label: 'SJ', baseX: width / 2, baseY: height / 2, x: width / 2, y: height / 2, phase: 0, isHub: true });
    }

    function getVar(name) {
      return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
    }

    function draw(t) {
      ctx.clearRect(0, 0, width, height);
      const teal = getVar('--accent-teal') || '#4fe8c7';
      const violet = getVar('--accent-violet') || '#8b7cf6';
      const textFaint = getVar('--text-faint') || '#5b6478';

      const hub = nodes[nodes.length - 1];

      nodes.forEach((node) => {
        const drift = reduceMotion ? 0 : Math.sin(t / 1400 + node.phase) * 6;
        node.x = node.baseX + drift + (mouse.active ? (mouse.x - width / 2) * 0.03 : 0);
        node.y = node.baseY + drift + (mouse.active ? (mouse.y - height / 2) * 0.03 : 0);
      });

      // edges: hub to each node
      nodes.slice(0, -1).forEach((node, i) => {
        const pulse = (Math.sin(t / 900 + i) + 1) / 2;
        ctx.beginPath();
        ctx.moveTo(hub.x, hub.y);
        ctx.lineTo(node.x, node.y);
        ctx.strokeStyle = i % 2 === 0 ? teal : violet;
        ctx.globalAlpha = 0.15 + pulse * 0.25;
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.globalAlpha = 1;
      });

      // nodes
      nodes.forEach((node) => {
        const r = node.isHub ? 15 : 8;
        ctx.beginPath();
        ctx.arc(node.x, node.y, r, 0, Math.PI * 2);
        ctx.fillStyle = node.isHub ? violet : teal;
        ctx.globalAlpha = node.isHub ? 0.9 : 0.75;
        ctx.fill();
        ctx.globalAlpha = 1;

        ctx.font = node.isHub ? '600 11px JetBrains Mono, monospace' : '500 10px JetBrains Mono, monospace';
        ctx.fillStyle = textFaint;
        ctx.textAlign = 'center';
        ctx.fillText(node.label, node.x, node.y + r + 14);
      });
    }

    function loop(t) {
      draw(t);
      requestAnimationFrame(loop);
    }

    wrap.addEventListener('mousemove', (e) => {
      const rect = wrap.getBoundingClientRect();
      mouse.x = e.clientX - rect.left;
      mouse.y = e.clientY - rect.top;
      mouse.active = true;
    });
    wrap.addEventListener('mouseleave', () => { mouse.active = false; });

    window.addEventListener('resize', resize);
    resize();
    requestAnimationFrame(loop);
  },
};

/* ==========================================================================
   SKILL RINGS — animate circular meters into view once visible
   ========================================================================== */
const SkillRings = {
  init() {
    const rings = document.querySelectorAll('.ring-fill');
    if (!rings.length) return;

    const CIRCUMFERENCE = 2 * Math.PI * 48; // r=48

    const animateRing = (circle) => {
      const percent = parseFloat(circle.dataset.percent) || 0;
      const offset = CIRCUMFERENCE - (percent / 100) * CIRCUMFERENCE;
      circle.style.strokeDasharray = `${CIRCUMFERENCE}`;
      circle.style.strokeDashoffset = `${CIRCUMFERENCE}`;
      requestAnimationFrame(() => {
        circle.style.strokeDashoffset = `${offset}`;
      });
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          animateRing(entry.target);
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.4 });

    rings.forEach((ring) => observer.observe(ring));
  },
};

/* ==========================================================================
   COUNTERS — animated number counting for stats / achievements
   ========================================================================== */
const Counters = {
  init() {
    const counters = document.querySelectorAll('[data-count]');
    if (!counters.length) return;

    const animateCounter = (el) => {
      const target = parseInt(el.dataset.count, 10) || 0;
      const duration = 1200;
      const start = performance.now();

      const step = (now) => {
        const progress = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        el.textContent = Math.floor(eased * target);
        if (progress < 1) {
          requestAnimationFrame(step);
        } else {
          el.textContent = target;
        }
      };
      requestAnimationFrame(step);
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.5 });

    counters.forEach((el) => observer.observe(el));
  },
};

/* ==========================================================================
   MAGNETIC BUTTONS — subtle pointer-follow effect on [data-magnetic] CTAs
   ========================================================================== */
const MagneticButtons = {
  init() {
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    const buttons = document.querySelectorAll('[data-magnetic]');

    buttons.forEach((btn) => {
      btn.addEventListener('mousemove', (e) => {
        const rect = btn.getBoundingClientRect();
        const x = e.clientX - rect.left - rect.width / 2;
        const y = e.clientY - rect.top - rect.height / 2;
        btn.style.transform = `translate(${x * 0.18}px, ${y * 0.35}px)`;
      });
      btn.addEventListener('mouseleave', () => {
        btn.style.transform = '';
      });
    });
  },
};

/* ==========================================================================
   RIPPLE EFFECT — click feedback on buttons
   ========================================================================== */
const RippleEffect = {
  init() {
    document.querySelectorAll('.btn').forEach((btn) => {
      btn.addEventListener('click', function (e) {
        const rect = this.getBoundingClientRect();
        const ripple = document.createElement('span');
        const size = Math.max(rect.width, rect.height);
        ripple.className = 'ripple';
        ripple.style.width = ripple.style.height = `${size}px`;
        ripple.style.left = `${e.clientX - rect.left - size / 2}px`;
        ripple.style.top = `${e.clientY - rect.top - size / 2}px`;
        this.style.position = this.style.position || 'relative';
        this.appendChild(ripple);
        setTimeout(() => ripple.remove(), 650);
      });
    });
  },
};

/* ==========================================================================
   CONTACT FORM — client-side validation + EmailJS submission
   NOTE: Replace 'YOUR_EMAILJS_SERVICE_ID', 'YOUR_EMAILJS_TEMPLATE_ID' and
   'YOUR_EMAILJS_PUBLIC_KEY' below with the values from your own EmailJS
   account (emailjs.com) before this form can actually send email.
   ========================================================================== */
const ContactForm = {
  EMAILJS_SERVICE_ID: 'YOUR_EMAILJS_SERVICE_ID',
  EMAILJS_TEMPLATE_ID: 'YOUR_EMAILJS_TEMPLATE_ID',
  EMAILJS_PUBLIC_KEY: 'YOUR_EMAILJS_PUBLIC_KEY',

  init() {
    const form = document.getElementById('contactForm');
    if (!form) return;

    if (window.emailjs && this.EMAILJS_PUBLIC_KEY !== 'YOUR_EMAILJS_PUBLIC_KEY') {
      emailjs.init({ publicKey: this.EMAILJS_PUBLIC_KEY });
    }

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!this.validate(form)) return;
      this.submit(form);
    });

    form.querySelectorAll('input, textarea').forEach((field) => {
      field.addEventListener('input', () => this.clearFieldError(field));
    });
  },

  validate(form) {
    let isValid = true;
    const fields = {
      fieldName: (v) => v.trim().length >= 2 || 'Please enter your name.',
      fieldEmail: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) || 'Please enter a valid email address.',
      fieldSubject: (v) => v.trim().length >= 3 || 'Please add a short subject.',
      fieldMessage: (v) => v.trim().length >= 10 || 'Please write a slightly longer message.',
    };

    Object.entries(fields).forEach(([id, rule]) => {
      const field = document.getElementById(id);
      const result = rule(field.value);
      if (result !== true) {
        this.setFieldError(field, result);
        isValid = false;
      } else {
        this.clearFieldError(field);
      }
    });

    return isValid;
  },

  setFieldError(field, message) {
    field.classList.add('is-invalid');
    const errorEl = document.querySelector(`[data-error-for="${field.id}"]`);
    if (errorEl) errorEl.textContent = message;
  },

  clearFieldError(field) {
    field.classList.remove('is-invalid');
    const errorEl = document.querySelector(`[data-error-for="${field.id}"]`);
    if (errorEl) errorEl.textContent = '';
  },

  submit(form) {
    const statusEl = document.getElementById('formStatus');
    const submitBtn = form.querySelector('.form-submit');
    const originalLabel = submitBtn.innerHTML;

    submitBtn.disabled = true;
    submitBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Sending...';

    const showStatus = (type, message) => {
      statusEl.textContent = message;
      statusEl.className = `form-status is-${type}`;
    };

    const finish = () => {
      submitBtn.disabled = false;
      submitBtn.innerHTML = originalLabel;
    };

    const isConfigured = window.emailjs && this.EMAILJS_PUBLIC_KEY !== 'YOUR_EMAILJS_PUBLIC_KEY';

    if (!isConfigured) {
      // EmailJS keys have not been set yet — show a clear, honest message
      // instead of pretending the email was sent.
      setTimeout(() => {
        showStatus('error', 'Contact form is not fully configured yet — add your EmailJS keys in js/script.js to enable sending.');
        finish();
      }, 500);
      return;
    }

    emailjs.sendForm(this.EMAILJS_SERVICE_ID, this.EMAILJS_TEMPLATE_ID, form)
      .then(() => {
        showStatus('success', 'Thanks! Your message has been sent — I will get back to you soon.');
        form.reset();
      })
      .catch(() => {
        showStatus('error', 'Something went wrong sending your message. Please try again or email me directly.');
      })
      .finally(finish);
  },
};

/* ==========================================================================
   LIGHTBOX — dynamic image viewer for project galleries.
   Groups images by [data-lightbox-group], opens on click, supports
   prev/next cycling and keyboard navigation.
   ========================================================================== */
const Lightbox = {
  init() {
    const groups = document.querySelectorAll('[data-lightbox-group]');
    if (!groups.length) return;

    this.overlay = document.getElementById('lightbox');
    this.imgEl = document.getElementById('lightboxImg');
    this.counterEl = document.getElementById('lightboxCounter');
    if (!this.overlay) return;

    this.images = [];
    this.index = 0;

    groups.forEach((group) => {
      const imgs = Array.from(group.querySelectorAll('img[data-full]'));
      imgs.forEach((img, i) => {
        img.addEventListener('click', () => {
          this.images = imgs.map((el) => ({ src: el.dataset.full, alt: el.alt }));
          this.open(i);
        });
      });
    });

    document.getElementById('lightboxClose')?.addEventListener('click', () => this.close());
    document.getElementById('lightboxPrev')?.addEventListener('click', () => this.step(-1));
    document.getElementById('lightboxNext')?.addEventListener('click', () => this.step(1));
    this.overlay.addEventListener('click', (e) => {
      if (e.target === this.overlay) this.close();
    });
    document.addEventListener('keydown', (e) => {
      if (!this.overlay.classList.contains('is-open')) return;
      if (e.key === 'Escape') this.close();
      if (e.key === 'ArrowLeft') this.step(-1);
      if (e.key === 'ArrowRight') this.step(1);
    });
  },

  open(index) {
    this.index = index;
    this.render();
    this.overlay.classList.add('is-open');
    document.body.classList.add('no-scroll');
  },

  close() {
    this.overlay.classList.remove('is-open');
    document.body.classList.remove('no-scroll');
  },

  step(direction) {
    this.index = (this.index + direction + this.images.length) % this.images.length;
    this.render();
  },

  render() {
    const current = this.images[this.index];
    if (!current) return;
    this.imgEl.src = current.src;
    this.imgEl.alt = current.alt || 'Project screenshot';
    this.counterEl.textContent = `${this.index + 1} / ${this.images.length}`;
  },
};

/* ==========================================================================
   FOOTER YEAR
   ========================================================================== */
const FooterYear = {
  init() {
    const el = document.getElementById('footerYear');
    if (el) el.textContent = new Date().getFullYear();
  },
};
