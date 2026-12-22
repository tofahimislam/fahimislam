(() => {
  const links = [...document.querySelectorAll('.nav-link')];
  const sections = links
    .map(a => document.querySelector(a.hash))
    .filter(Boolean);
  const home = document.getElementById('home');
  const toTop = document.getElementById('toTop');

  // Move focus into the section after a nav click
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]');
    if (!a || a.hash.length < 2) return;
    const target = document.querySelector(a.hash);
    if (!target) return;
    history.pushState(null, '', a.hash);
    target.setAttribute('tabindex', '-1');
    target.focus({ preventScroll: true });
  });

  // Active-section indicator
  const setActive = id => {
    links.forEach(a => {
      if (a.hash === '#' + id) a.setAttribute('aria-current', 'true');
      else a.removeAttribute('aria-current');
    });
  };
  const sectionObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) setActive(entry.target.id);
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  sections.forEach(s => sectionObserver.observe(s));

  // Back-to-top appears once most of the hero has scrolled away
  new IntersectionObserver(([entry]) => {
    toTop.hidden = entry.isIntersecting;
  }, { threshold: 0.25 }).observe(home);

  toTop.addEventListener('click', () => {
    window.scrollTo({ top: 0 });
    history.pushState(null, '', '#home');
    home.focus({ preventScroll: true });
  });
})();

(() => {
  document.documentElement.classList.add('js');

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const header = document.querySelector('.site-header');
  const links = [...document.querySelectorAll('.nav-link')];
  const sections = links
    .map(a => document.querySelector(a.hash))
    .filter(Boolean);
  const home = document.getElementById('home');
  const toTop = document.getElementById('toTop');
  const bar = document.getElementById('progressBar');

  // 1. Smooth navigation with focus moved into the target section
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]');
    if (!a || a.hash.length < 2) return;
    const target = document.querySelector(a.hash);
    if (!target) return;
    e.preventDefault();
    target.scrollIntoView({
      behavior: reduceMotion.matches ? 'auto' : 'smooth',
      block: 'start'
    });
    history.pushState(null, '', a.hash);
    target.setAttribute('tabindex', '-1');
    target.focus({ preventScroll: true });
  });

  // 2. Scroll-linked state: progress bar, header, active section, back-to-top
  const setActive = id => {
    links.forEach(a => {
      if (a.hash === '#' + id) a.setAttribute('aria-current', 'true');
      else a.removeAttribute('aria-current');
    });
  };

  const update = () => {
    const y = window.scrollY;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = max > 0 ? Math.min(1, y / max) : 0;

    bar.style.transform = 'scaleX(' + ratio + ')';
    header.classList.toggle('is-scrolled', y > 24);

    // Active section: the last section whose top has passed 40% of the viewport
    let current = sections[0];
    const line = window.innerHeight * 0.4;
    sections.forEach(s => {
      if (s.getBoundingClientRect().top <= line) current = s;
    });
    // At the very bottom, the last section is always current
    if (max > 0 && y >= max - 2) current = sections[sections.length - 1];
    if (current) setActive(current.id);

    // Back-to-top shows once most of the hero has scrolled away
    toTop.hidden = y < home.offsetHeight * 0.6;
  };

  let ticking = false;
  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => { update(); ticking = false; });
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  update();

  // 3. Reveal sections as they enter the viewport
  const revealTargets = [...document.querySelectorAll('.sheet')]
    .filter(s => s !== home);

  if ('IntersectionObserver' in window && !reduceMotion.matches) {
    revealTargets.forEach(s => s.classList.add('reveal'));
    const revealObserver = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08 });
    revealTargets.forEach(s => revealObserver.observe(s));
  }

  // 4. Back to top
  toTop.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: reduceMotion.matches ? 'auto' : 'smooth' });
    history.pushState(null, '', '#home');
    home.setAttribute('tabindex', '-1');
    home.focus({ preventScroll: true });
  });
})();