/* Pooja Enterprises — v9 interactions. Scope builder + WhatsApp inquiry preserved. */
document.documentElement.classList.add('js');

/* Header shadow on scroll */
const header = document.getElementById('site-header');
if (header) {
  const onScroll = () => header.classList.toggle('scrolled', window.scrollY > 8);
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();
}

/* Footer year */
const year = document.getElementById('year');
if (year) year.textContent = new Date().getFullYear();

/* Mobile menu */
const menu = document.getElementById('menu');
const nav = document.getElementById('site-nav');
if (menu && nav) {
  const setMenu = open => {
    nav.classList.toggle('open', open);
    menu.setAttribute('aria-expanded', String(open));
    menu.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  };
  menu.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
  nav.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });
  document.addEventListener('click', e => {
    if (nav.classList.contains('open') && !e.target.closest('header')) setMenu(false);
  });
}

/* Reveal on scroll */
if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const targets = document.querySelectorAll(
    'section .h, .stats, .amc, .scroll, .products article, .three .ph, .why > div, .plan-card, .vc-steps li, .faq-item, .photo-strip a, .split-intro, .wide-photo, ' +
    '.brand-plate, .quick-card, .contact-steps > div, .plate, .form-card, #scope'
  );
  const io = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); setTimeout(() => { en.target.style.transitionDelay = ''; }, 1100); }
    });
  }, { threshold: 0.08, rootMargin: '0px 0px -40px 0px' });
  targets.forEach((t, i) => {
    t.style.transitionDelay = (i % 4) * 90 + 'ms';
    if (t.getBoundingClientRect().top < innerHeight * 0.92) { t.style.transitionDelay = ''; return; } /* already visible: never hide */
    t.classList.add('reveal');
    io.observe(t);
  });
  /* Safety: reveal everything after 2.5s no matter what */
  setTimeout(() => document.querySelectorAll('.reveal').forEach(t => t.classList.add('in')), 2500);
}

/* AMC scope builder */
const scope = document.getElementById('scope');
if (scope) {
  const text = () => {
    const d = new FormData(scope);
    return `Facility: ${d.get('Facility')} | Panels: ${d.getAll('Panels').join(', ') || 'none'} | Tier: ${d.get('AMC tier')} | Visits: ${d.get('Visits')}`;
  };
  const show = () => { document.getElementById('sum').textContent = text(); };
  scope.addEventListener('change', show);
  show();
  scope.addEventListener('submit', e => {
    e.preventDefault();
    const f = document.getElementById('inquiry');
    if (f) {
      f.elements.Scope.value = text();
      f.elements.Category.value = 'AMC Proposal';
      f.scrollIntoView({ behavior: 'smooth', block: 'center' });
      f.elements['Full name'].focus({ preventScroll: true });
    } else {
      location.href = 'contact.html?scope=' + encodeURIComponent(text());
    }
  });
}

/* Inquiry form -> WhatsApp */
const form = document.getElementById('inquiry');
if (form) {
  const preset = new URLSearchParams(location.search).get('scope');
  if (preset) form.elements.Scope.value = preset;
  form.addEventListener('submit', e => {
    e.preventDefault();
    const ref = 'INQ-' + new Date().getFullYear() + '-' + Math.floor(1000 + Math.random() * 9000);
    const lines = ['Website inquiry ' + ref];
    for (const [k, v] of new FormData(form)) if (String(v).trim()) lines.push(k + ': ' + String(v).trim());
    const url = 'https://wa.me/919923215455?text=' + encodeURIComponent(lines.join('\n'));
    window.open(url, '_blank', 'noopener');
    const a = document.createElement('a');
    a.href = url;
    a.textContent = 'Open WhatsApp';
    document.getElementById('status').replaceChildren(
      `Reference ${ref}. Press Send in WhatsApp to deliver it. For an urgent breakdown, call +91 99232 15455. `, a
    );
  });
}

/* Hero slider */
const slides = [...document.querySelectorAll('.slide')];
const dots = [...document.querySelectorAll('.dots button')];
if (slides.length) {
  let n = 0, timer = null;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const go = i => {
    n = (i + slides.length) % slides.length;
    slides.forEach((s, j) => s.classList.toggle('on', j === n));
    dots.forEach((d, j) => {
      d.classList.toggle('on', j === n);
      if (j === n) d.setAttribute('aria-current', 'true'); else d.removeAttribute('aria-current');
    });
  };
  const play = () => { if (!reduced && !timer) timer = setInterval(() => go(n + 1), 6000); };
  const pause = () => { clearInterval(timer); timer = null; };
  dots.forEach((d, j) => d.addEventListener('click', () => { pause(); go(j); play(); }));
  const slider = document.querySelector('.slider');
  if (slider) {
    slider.addEventListener('mouseenter', pause);
    slider.addEventListener('mouseleave', play);
    slider.addEventListener('focusin', pause);
    slider.addEventListener('focusout', play);
    let startX = null;
    slider.addEventListener('touchstart', e => { startX = e.touches[0].clientX; }, { passive: true });
    slider.addEventListener('touchend', e => {
      if (startX === null) return;
      const dx = e.changedTouches[0].clientX - startX;
      if (Math.abs(dx) > 48) { pause(); go(n + (dx < 0 ? 1 : -1)); play(); }
      startX = null;
    }, { passive: true });
  }
  go(0);
  play();
}

/* Scroll progress bar */
(() => {
  const bar = document.createElement('div');
  bar.id = 'progress';
  document.body.appendChild(bar);
  const update = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    bar.style.width = (max > 0 ? (scrollY / max) * 100 : 0) + '%';
  };
  addEventListener('scroll', update, { passive: true });
  addEventListener('resize', update);
  update();
})();

/* Animated stat counters */
(() => {
  const nums = document.querySelectorAll('.stats strong');
  if (!nums.length || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const io = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (!en.isIntersecting) return;
      io.unobserve(en.target);
      const el = en.target;
      const m = el.textContent.match(/^(\d+)(.*)$/);
      if (!m) return;
      const target = +m[1], suffix = m[2], t0 = performance.now(), dur = 1100;
      const tick = now => {
        const k = Math.min(1, (now - t0) / dur);
        const eased = 1 - Math.pow(1 - k, 3);
        el.textContent = Math.round(target * eased) + suffix;
        if (k < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
  }, { threshold: 0.4 });
  nums.forEach(n => io.observe(n));
})();

/* FAQ accordion — smooth height, one open at a time */
document.querySelectorAll('.faq-item').forEach(item => {
  const btn = item.querySelector('.faq-q');
  const panel = item.querySelector('.faq-a');
  if (!btn || !panel) return;
  btn.addEventListener('click', () => {
    const open = item.classList.contains('open');
    document.querySelectorAll('.faq-item.open').forEach(o => {
      o.classList.remove('open');
      o.querySelector('.faq-a').style.maxHeight = '0px';
      o.querySelector('.faq-q').setAttribute('aria-expanded', 'false');
    });
    if (!open) {
      item.classList.add('open');
      panel.style.maxHeight = panel.scrollHeight + 'px';
      btn.setAttribute('aria-expanded', 'true');
    }
  });
});
