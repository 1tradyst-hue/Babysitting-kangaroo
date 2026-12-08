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

  // Mascota: salta y suelta corazones al tocarla
  const mascot = $('.mascot');
  const HEART = '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 21s-8-4.9-8-10.6A4.6 4.6 0 0 1 12 7.6a4.6 4.6 0 0 1 8 2.8C20 16.1 12 21 12 21z"/></svg>';
  const burst = (x, y, n = 9) => {
    const colors = ['#E46B7F', '#FFD979', '#9DD8F4', '#F7A8B8'];
    for (let i = 0; i < n; i++) {
      const b = d.createElement('span'), a = (Math.PI * 2 * i) / n + Math.random() * .5, r = 60 + Math.random() * 70;
      b.className = 'burst'; b.innerHTML = HEART;
      b.style.cssText = `left:${x}px;top:${y}px;color:${colors[i % 4]};--dx:${Math.cos(a) * r}px;--dy:${Math.sin(a) * r - 40}px;--rot:${(Math.random() - .5) * 90}deg`;
      body.appendChild(b); b.addEventListener('animationend', () => b.parentNode && b.parentNode.removeChild(b));
    }
  };
  if (mascot && !reduce) mascot.addEventListener('click', e => {
    mascot.classList.remove('hop'); void mascot.offsetWidth; mascot.classList.add('hop');
    burst(e.clientX, e.clientY);
  });
  // Corazones al tocar WhatsApp (feedback táctil)
  if (!reduce) $$('.btn-wa, .mbar-wa').forEach(b => b.addEventListener('click', e => burst(e.clientX, e.clientY, 7)));

  // Zoom y parallax ligados al scroll
  const zooms = $$('[data-zoom]'), heroArt = $('.hero-art'), heroCopy = $('.hero-copy'), hero = $('.hero');
  const onZoom = () => {
    const vh = innerHeight;
    zooms.forEach(el => {
      const r = el.getBoundingClientRect();
      if (r.bottom < -100 || r.top > vh + 100) return;
      const p = Math.min(1, Math.max(0, (vh - r.top) / (vh * .75)));
      el.style.setProperty('--z', (0.78 + 0.22 * p).toFixed(3));
      el.style.setProperty('--zy', `${((1 - p) * 40).toFixed(1)}px`);
    });
    if (hero && heroArt) {
      const y = Math.min(scrollY, vh);
      heroArt.style.setProperty('--hs', (1 + y / vh * .18).toFixed(3));
      heroArt.style.setProperty('--hy2', `${(y * .12).toFixed(1)}px`);
      heroCopy.style.setProperty('--hc', `${(y * .12).toFixed(1)}px`);
      heroCopy.style.setProperty('--ho', (1 - y / vh * 1.1).toFixed(3));
    }
  };
  if (!reduce) { addEventListener('scroll', () => requestAnimationFrame(onZoom), { passive: true }); onZoom(); }

  // Pantallas de la app: rotan solas cuando están a la vista; tocar = siguiente
  const screens = $('[data-screens]');
  if (screens) {
    const scr = $$('.scr', screens), dots = $$('.scr-dots i', screens); let k = 0, timer;
    const show = i => { k = i % scr.length; scr.forEach((s, j) => s.classList.toggle('on', j === k)); dots.forEach((s, j) => s.classList.toggle('on', j === k)); };
    new IntersectionObserver(([e]) => {
      clearInterval(timer);
      if (e.isIntersecting && !reduce) timer = setInterval(() => show(k + 1), 3200);
    }).observe(screens);
    screens.addEventListener('click', () => show(k + 1));
  }

  // Pausar animaciones decorativas fuera de pantalla (ahorra batería en mobile)
  const po = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('off', !e.isIntersecting)));
  $$('.hero, .where, .app, .final').forEach(s => po.observe(s));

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
