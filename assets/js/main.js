/* Kangaroo · interacciones ligeras, sin dependencias */
(() => {
  const d = document, root = d.documentElement, body = d.body;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, c = d) => c.querySelector(s), $$ = (s, c = d) => [...c.querySelectorAll(s)];

  // Recordar idioma elegido manualmente
  $$('[data-lang]').forEach(a => a.addEventListener('click', () => { try { localStorage.setItem('kg-lang', a.dataset.lang); } catch (e) {} }));

  // Entrada del hero
  requestAnimationFrame(() => setTimeout(() => body.classList.add('ready'), 60));

  // Reveal on scroll
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { rootMargin: '0px 0px -10% 0px', threshold: 0.12 });
  $$('.reveal, .route, .step').forEach(el => io.observe(el));

  // Scroll: barra de progreso con canguro saltando, nav, parallax
  const nav = $('[data-nav]'), sky = $('[data-parallax]'), track = $('.hop-track');
  let lastY = 0, ticking = false;
  const onScroll = () => {
    const y = scrollY, max = root.scrollHeight - innerHeight;
    const p = max > 0 ? y / max : 0;
    track.style.setProperty('--p', p.toFixed(4));
    track.style.setProperty('--hy', reduce ? '0px' : `${-Math.abs(Math.sin(y / 70)) * 12}px`);
    body.classList.toggle('scrolled', y > 40);
    if (nav) nav.classList.toggle('hide', y > 500 && y > lastY + 4);
    if (nav && y < lastY - 4) nav.classList.remove('hide');
    if (sky && !reduce && y < innerHeight * 1.2) sky.style.transform = `translate3d(0, ${y * 0.25}px, 0)`;
    lastY = y; ticking = false;
  };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  // Mascota: salta al tocarla
  const mascot = $('.mascot');
  if (mascot && !reduce) mascot.addEventListener('click', () => {
    mascot.classList.remove('hop'); void mascot.offsetWidth; mascot.classList.add('hop');
  });

  // Narrativa sticky (desktop): cambiar pose según el paso activo
  const stage = $('.story-stage');
  if (stage) {
    const imgs = $$('.stage-img', stage), dots = $$('.stage-dots span', stage), steps = $$('.step');
    const so = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return;
      const i = +e.target.dataset.step;
      steps.forEach((s, k) => s.classList.toggle('active', k === i));
      imgs.forEach((m, k) => m.classList.toggle('on', k === i));
      dots.forEach((m, k) => m.classList.toggle('on', k === i));
      stage.dataset.active = i;
    }), { rootMargin: '-45% 0px -45% 0px' });
    steps.forEach(s => so.observe(s));
  }

  // Contadores
  const co = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    const el = e.target, end = +el.dataset.count, t0 = performance.now(), dur = 1400;
    co.unobserve(el);
    if (reduce) return;
    const tick = now => {
      const k = Math.min(1, (now - t0) / dur), v = Math.round(end * (1 - Math.pow(1 - k, 3)));
      el.textContent = v; if (k < 1) requestAnimationFrame(tick);
    };
    el.textContent = 0; requestAnimationFrame(tick);
  }), { threshold: 0.6 });
  $$('[data-count]').forEach(el => co.observe(el));

  // Nav activo
  const links = $$('.links a');
  const no = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) links.forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + e.target.id));
  }), { rootMargin: '-40% 0px -55% 0px' });
  links.forEach(a => { const s = $(a.getAttribute('href')); if (s) no.observe(s); });

  // Botones magnéticos y teléfono 3D (solo con puntero fino)
  if (!reduce && matchMedia('(hover: hover) and (pointer: fine)').matches) {
    $$('.magnetic').forEach(b => {
      b.addEventListener('mousemove', e => {
        const r = b.getBoundingClientRect();
        b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.18}px, ${(e.clientY - r.top - r.height / 2) * 0.3}px)`;
      });
      b.addEventListener('mouseleave', () => { b.style.transform = ''; });
    });
    const tilt = $('[data-tilt]'), phone = $('.phone');
    if (tilt && phone) {
      tilt.addEventListener('mousemove', e => {
        const r = tilt.getBoundingClientRect();
        phone.style.setProperty('--ry', `${((e.clientX - r.left) / r.width - 0.5) * 22}deg`);
        phone.style.setProperty('--rx', `${-((e.clientY - r.top) / r.height - 0.5) * 16}deg`);
      });
      tilt.addEventListener('mouseleave', () => { phone.style.removeProperty('--ry'); phone.style.removeProperty('--rx'); });
    }
  }

  // FAQ: solo uno abierto a la vez
  $$('.acc details').forEach(dt => dt.addEventListener('toggle', () => {
    if (dt.open) $$('.acc details').forEach(o => { if (o !== dt) o.open = false; });
  }));

  // Botones de tienda "próximamente"
  $$('.store.is-soon').forEach(a => a.addEventListener('click', e => e.preventDefault()));
})();
