/* IdeaCraft — main.js
   No third-party services: everything here runs in the browser. */

const root = document.documentElement;

// ── Theme ─────────────────────────────────────────────────────
const themeToggle = document.getElementById('themeToggle');

function setTheme(theme) {
  root.setAttribute('data-theme', theme);
  try { localStorage.setItem('ideacraft-theme', theme); } catch (e) {}
}

if (themeToggle) {
  themeToggle.addEventListener('click', () => {
    setTheme(root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');
  });
}

// ── Sticky nav ────────────────────────────────────────────────
const nav = document.getElementById('nav');
if (nav) {
  const onScroll = () => nav.classList.toggle('scrolled', window.scrollY > 24);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
}

// ── Mobile nav ────────────────────────────────────────────────
const navToggle = document.getElementById('navToggle');
const navMobile = document.getElementById('navMobile');
const navClose  = document.getElementById('navClose');

function closeMobileNav() {
  if (navMobile) navMobile.classList.remove('open');
  document.body.style.overflow = '';
}

if (navToggle && navMobile) {
  navToggle.addEventListener('click', () => {
    navMobile.classList.add('open');
    document.body.style.overflow = 'hidden';
  });
  navMobile.addEventListener('click', (e) => {
    if (e.target === navMobile) closeMobileNav();
  });
  navMobile.querySelectorAll('[data-nav-close]').forEach(a =>
    a.addEventListener('click', closeMobileNav));
}
if (navClose) navClose.addEventListener('click', closeMobileNav);
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeMobileNav(); });

// ── Scroll reveal ─────────────────────────────────────────────
const revealEls = document.querySelectorAll('.reveal');
if (revealEls.length) {
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });
  revealEls.forEach(el => revealObserver.observe(el));
}

// ── Scroll progress ───────────────────────────────────────────
const scrollProgress = document.getElementById('scrollProgress');
if (scrollProgress) {
  const updateProgress = () => {
    const max = root.scrollHeight - root.clientHeight;
    scrollProgress.style.width = (max > 0 ? (root.scrollTop / max) * 100 : 0) + '%';
  };
  window.addEventListener('scroll', updateProgress, { passive: true });
  updateProgress();
}

// ── Counters ──────────────────────────────────────────────────
const counters = document.querySelectorAll('[data-count]');
if (counters.length) {
  const runCounter = (el) => {
    const target = parseFloat(el.dataset.count);
    const suffix = el.dataset.suffix || '';
    const duration = 1200;
    const start = performance.now();
    const tick = (now) => {
      const p = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(eased * target) + suffix;
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
  const counterObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        runCounter(entry.target);
        counterObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.6 });
  counters.forEach(el => counterObserver.observe(el));
}

// ── FAQ — one open at a time ──────────────────────────────────
const faqItems = document.querySelectorAll('.faq details');
faqItems.forEach(item => {
  item.addEventListener('toggle', () => {
    if (!item.open) return;
    faqItems.forEach(other => { if (other !== item) other.open = false; });
  });
});

// ── Package buttons preselect the form ────────────────────────
const packageSelect = document.getElementById('package');
document.querySelectorAll('[data-package]').forEach(btn => {
  btn.addEventListener('click', () => {
    if (!packageSelect) return;
    const key = btn.dataset.package;
    const match = [...packageSelect.options].find(o =>
      (key === 'vow-suite'  && o.value.includes('Vow Suite')) ||
      (key === 'launchpad'  && o.value.includes('Launchpad')) ||
      (key === 'tailored'   && o.value.includes('Tailored'))
    );
    if (match) packageSelect.value = match.value;
  });
});

// ── Contact form — composes an email, no backend ──────────────
const contactForm = document.getElementById('contactForm');
if (contactForm) {
  contactForm.addEventListener('submit', (e) => {
    e.preventDefault();

    let valid = true;
    contactForm.querySelectorAll('[required]').forEach(field => {
      const ok = field.value.trim() !== '' &&
                 (field.type !== 'email' || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(field.value));
      field.closest('.form-group').classList.toggle('invalid', !ok);
      if (!ok && valid) { field.focus(); valid = false; }
    });
    if (!valid) return;

    const get = (id) => (document.getElementById(id).value || '').trim();
    const subject = `Project enquiry — ${get('package')}`;
    const body = [
      `Name: ${get('name')}`,
      `Business / partner: ${get('org') || '—'}`,
      `Email: ${get('email')}`,
      `WhatsApp / phone: ${get('phone') || '—'}`,
      `Package: ${get('package')}`,
      `Needs to be live: ${get('date') || '—'}`,
      '',
      'About the project:',
      get('message'),
    ].join('\n');

    window.location.href = 'mailto:ideacraftmain@gmail.com' +
      '?subject=' + encodeURIComponent(subject) +
      '&body=' + encodeURIComponent(body);
  });

  contactForm.querySelectorAll('input, select, textarea').forEach(field => {
    field.addEventListener('input', () =>
      field.closest('.form-group').classList.remove('invalid'));
  });
}

// ── Active nav link ───────────────────────────────────────────
const navLinkEls = document.querySelectorAll('.nav-links a');
const sections = [...navLinkEls]
  .map(a => document.querySelector(a.getAttribute('href')))
  .filter(Boolean);
if (sections.length) {
  const spyObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        navLinkEls.forEach(a =>
          a.classList.toggle('active', a.getAttribute('href') === '#' + entry.target.id));
      }
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  sections.forEach(s => spyObserver.observe(s));
}

// ── Footer year ───────────────────────────────────────────────
const yearEl = document.getElementById('year');
if (yearEl) yearEl.textContent = new Date().getFullYear();
