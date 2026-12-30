import { gsap } from 'gsap';

function setupScrollChrome(): void {
  const masthead = document.querySelector<HTMLElement>('.masthead-wrap');
  const progressBar = document.querySelector<HTMLElement>('[data-scroll-progress]');
  const navLinks = Array.from(document.querySelectorAll<HTMLAnchorElement>('.masthead nav a[href^="#"]'));
  const observedSections = navLinks.flatMap((link) => {
    const section = document.querySelector<HTMLElement>(link.hash);
    return section ? [{ link, section }] : [];
  });

  let rafId = 0;
  const sync = () => {
    rafId = 0;
    const y = window.scrollY;
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    if (progressBar) {
      progressBar.style.transform = `scaleX(${Math.min(1, Math.max(0, y / maxScroll))})`;
    }

    const start = y + (masthead?.offsetHeight ?? 0);
    let activeLink: HTMLAnchorElement | undefined;
    for (const { link, section } of observedSections) {
      if (section.offsetTop <= start + 1) activeLink = link;
    }
    // Several short sections can share the last scroll position. Honor the chosen anchor there.
    if (y >= maxScroll - 1) {
      const target = observedSections.find(
        ({ link, section }) => link.hash === location.hash && section.offsetTop >= start - 1,
      );
      activeLink = target?.link ?? (y > 0 ? observedSections.at(-1)?.link : undefined);
    }
    for (const { link } of observedSections) {
      if (link === activeLink) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    }
  };

  const onScroll = () => {
    if (!rafId) rafId = window.requestAnimationFrame(sync);
  };

  sync();
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  window.addEventListener('hashchange', onScroll);
}

function setupPointerDepth(): void {
  const hero = document.querySelector<HTMLElement>('.hero-stage');
  if (!hero) return;
  const layers = Array.from(hero.querySelectorAll<SVGElement>('[data-parallax]'), (el) => ({
    depth: Number(el.dataset.parallax),
    xTo: gsap.quickTo(el, 'x', { duration: 0.75, ease: 'power3.out' }),
    yTo: gsap.quickTo(el, 'y', { duration: 0.75, ease: 'power3.out' }),
  }));

  hero.addEventListener('pointermove', (event) => {
    const rect = hero.getBoundingClientRect();
    const nx = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
    const ny = ((event.clientY - rect.top) / rect.height - 0.5) * 2;
    for (const layer of layers) {
      layer.xTo(nx * layer.depth);
      layer.yTo(ny * layer.depth * 0.7);
    }
  });

  hero.addEventListener('pointerleave', () => {
    for (const layer of layers) {
      layer.xTo(0);
      layer.yTo(0);
    }
  });
}

export function initWelcomeMotion(): void {
  setupScrollChrome();
  if (window.matchMedia('(prefers-reduced-motion: no-preference) and (hover: hover) and (pointer: fine)').matches) {
    setupPointerDepth();
  }
}
