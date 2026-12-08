// Genera las páginas estáticas por idioma. Uso: node build.mjs
// Sin dependencias. El resultado (index.html, en/, terms/) se sube tal cual a Vercel o Hostinger.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { config } from './src/config.mjs';

const LANGS = ['es', 'en'];
const PATH = { es: '/', en: '/en/' };
const dict = Object.fromEntries(LANGS.map(l => [l, JSON.parse(readFileSync(`src/i18n/${l}.json`, 'utf8'))]));

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const img = (name, sizes, alt, cls = '', w = 420, extra = '') => {
  const set = sizes.map(s => `/assets/img/${name}-${s}.webp ${s}w`).join(', ');
  return `<img class="${cls}" src="/assets/img/${name}-${sizes[0]}.webp" srcset="${set}" sizes="(min-width: 900px) 40vw, 80vw" alt="${esc(alt)}" width="${w}" height="${w}" decoding="async" ${extra}>`;
};
const ICONS = {
  home: '<path d="M3 11.5 12 4l9 7.5"/><path d="M5.5 10v9.5h13V10"/><path d="M10 19.5v-5h4v5"/>',
  hotel: '<path d="M4 20V5h16v15"/><path d="M8 9h2M14 9h2M8 13h2M14 13h2"/><path d="M10.5 20v-3h3v3"/>',
  party: '<path d="M5 20 9.5 7l7.5 7.5z"/><path d="M14 4.5c.5 1-.5 2 .5 3s2 0 3 .5"/><path d="M19 11.5h1.5M15.5 3V1.5"/>',
  heart: '<path d="M12 20s-7.5-4.6-7.5-10A4.3 4.3 0 0 1 12 7.2 4.3 4.3 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10z"/>',
  check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
  wa: '<path d="M4 20l1.2-3.8A8 8 0 1 1 8 19z"/><path d="M9 9.5c0 3 2.5 5.5 5.5 5.5l1-1.5-2-1-1 .8a4 4 0 0 1-2-2l.8-1-1-2z"/>',
  phone: '<path d="M6.5 3.5h3l1.5 4-2 1.5a10 10 0 0 0 6 6l1.5-2 4 1.5v3a2 2 0 0 1-2 2A16 16 0 0 1 4.5 5.5a2 2 0 0 1 2-2z"/>',
  mail: '<rect x="3.5" y="5.5" width="17" height="13" rx="2"/><path d="m4 7 8 6 8-6"/>',
  pin: '<path d="M12 21s-6.5-6-6.5-11a6.5 6.5 0 0 1 13 0c0 5-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/>',
  apple: '<path d="M16.4 12.6c0-2.3 1.9-3.4 2-3.5a4.3 4.3 0 0 0-3.4-1.8c-1.4-.2-2.8.8-3.5.8s-1.8-.8-3-.8A4.5 4.5 0 0 0 4.7 9.6c-1.6 2.8-.4 6.9 1.2 9.1.8 1.1 1.7 2.3 2.9 2.3s1.6-.7 3-.7 1.8.7 3 .7 2-1.1 2.7-2.2a9.5 9.5 0 0 0 1.3-2.6 3.9 3.9 0 0 1-2.4-3.6zM14.1 5.8A4 4 0 0 0 15 3a4.1 4.1 0 0 0-2.7 1.4 3.8 3.8 0 0 0-1 2.7 3.4 3.4 0 0 0 2.8-1.3z" fill="currentColor" stroke="none"/>',
  play: '<path d="M5 3.5v17l9.5-8.5z" fill="#34A853" stroke="none"/><path d="M5 3.5l12.5 7-3 2z" fill="#FBBC04" stroke="none"/><path d="M5 20.5l12.5-7-3-1.5z" fill="#EA4335" stroke="none"/><path d="M17.5 10.5 20.5 12l-3 1.5-3-1.5z" fill="#4285F4" stroke="none"/>',
  ig: '<rect x="4" y="4" width="16" height="16" rx="4.5"/><circle cx="12" cy="12" r="3.6"/><circle cx="16.8" cy="7.2" r=".6" fill="currentColor"/>',
  fb: '<path d="M14 21v-7.5h2.6l.4-3H14V8.7c0-.9.3-1.5 1.5-1.5H17V4.5a20 20 0 0 0-2.3-.1c-2.3 0-3.7 1.4-3.7 3.9v2.2H8.5v3H11V21"/>'
};
const icon = (n, cls = 'i') => `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[n]}</svg>`;


// ── Escenografía animada (SVG inline, solo transform/opacity → fluido en mobile) ──
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
function grass(variant = 'day') {
  seed = variant === 'day' ? 7 : 11;
  const pal = variant === 'day'
    ? [['#7FC46A', '#5FAF52'], ['#9ED67E', '#79C463'], ['#B8E58F', '#97D474']]
    : [['#123A3A', '#0E2F31'], ['#18494A', '#123D3E'], ['#1F5652', '#18484A']];
  const layers = pal.map(([a, b], L) => {
    const groups = [];
    for (let g = 0; g < 10; g++) {
      let blades = '';
      for (let k = 0; k < 9; k++) {
        const x = g * 144 + rnd() * 144, h = (L === 0 ? 70 : L === 1 ? 95 : 120) * (0.55 + rnd() * 0.6), tilt = (rnd() - 0.5) * 34, w = 4 + rnd() * 5;
        blades += `<path d="M${(x - w).toFixed(0)} 160 Q${(x + tilt * .35).toFixed(0)} ${(160 - h * .6).toFixed(0)} ${(x + tilt).toFixed(0)} ${(160 - h).toFixed(0)} Q${(x + tilt * .3 + w * .3).toFixed(0)} ${(160 - h * .5).toFixed(0)} ${(x + w).toFixed(0)} 160Z" fill="${k % 3 ? a : b}"/>`;
      }
      groups.push(`<g class="sway" style="--sd:${(3 + rnd() * 2.5).toFixed(2)}s;--sl:${(-rnd() * 4).toFixed(2)}s">${blades}</g>`);
    }
    return `<g class="gl gl${L}">${groups.join('')}</g>`;
  }).join('');
  let flowers = '';
  if (variant === 'day') {
    const cols = ['#FFD979', '#FFFFFF', '#F7A8B8', '#FFD979', '#FFFFFF', '#F7A8B8', '#FFD979'];
    cols.forEach((c, i) => {
      const x = 90 + i * 205 + rnd() * 60, y = 112 + rnd() * 26;
      flowers += `<g class="flower" style="--fd:${(i * 0.4).toFixed(1)}s"><path d="M${x} 160 Q${x - 4} ${y + 20} ${x} ${y}" stroke="#5FAF52" stroke-width="2.5" fill="none"/>${[0, 72, 144, 216, 288].map(a => `<circle cx="${(x + Math.cos(a * Math.PI / 180) * 6).toFixed(0)}" cy="${(y + Math.sin(a * Math.PI / 180) * 6).toFixed(0)}" r="5" fill="${c}"/>`).join('')}<circle cx="${x}" cy="${y}" r="3.6" fill="${c === '#FFD979' ? '#E99A3A' : '#FFD979'}"/></g>`;
    });
  }
  return `<svg class="grass grass-${variant}" viewBox="0 0 1440 160" preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false">${layers}${flowers}</svg>`;
}
const butterfly = (cls, c1, c2) => `<div class="fly ${cls}" aria-hidden="true"><svg viewBox="0 0 40 32" width="40" height="32"><g class="wing wl"><path d="M20 16C14 2 2 2 3 11c1 6 9 7 17 5z" fill="${c1}"/><path d="M20 17C12 18 6 24 10 29c4 3 9-5 10-12z" fill="${c2}"/></g><g class="wing wr"><path d="M20 16C26 2 38 2 37 11c-1 6-9 7-17 5z" fill="${c1}"/><path d="M20 17c8 1 14 7 10 12-4 3-9-5-10-12z" fill="${c2}"/></g><rect x="19" y="9" width="2" height="15" rx="1" fill="#2C4562"/></svg></div>`;
const balloon = (cls, c) => `<div class="balloon ${cls}" aria-hidden="true"><svg viewBox="0 0 60 120" width="60" height="120"><path d="M30 70 Q24 90 32 104 T28 120" stroke="#ffffff99" stroke-width="1.5" fill="none"/><ellipse cx="30" cy="34" rx="25" ry="31" fill="${c}"/><ellipse cx="21" cy="22" rx="6" ry="10" fill="#fff" opacity=".35"/><path d="M26 64h8l-4 6z" fill="${c}"/></svg></div>`;
const birds = () => `<div class="birds" aria-hidden="true">${[0, 1, 2].map(i => `<svg class="bird" style="--bd:${i * 0.25}s;--bx:${i * 26}px;--by:${(i % 2) * 14}px" viewBox="0 0 24 10" width="24" height="10"><path d="M1 6Q6 0 12 6Q18 0 23 6" fill="none" stroke="#2C4562" stroke-width="1.6" stroke-linecap="round"/></svg>`).join('')}</div>`;
const sparkles = n => Array.from({ length: n }, (_, i) => `<span class="spark" style="--x:${[8, 86, 18, 92, 50, 72][i % 6]}%;--y:${[18, 30, 62, 70, 8, 88][i % 6]}%;--sd:${(i * 0.45).toFixed(2)}s" aria-hidden="true"></span>`).join('');
const nightStars = n => { seed = 3; return `<div class="stars-bg" aria-hidden="true">${Array.from({ length: n }, () => `<span style="left:${(rnd() * 100).toFixed(1)}%;top:${(rnd() * 70).toFixed(1)}%;--tw:${(2 + rnd() * 3).toFixed(1)}s;--td:${(-rnd() * 4).toFixed(1)}s;--sz:${(1 + rnd() * 2.2).toFixed(1)}px"></span>`).join('')}</div>`; };

function qr() { seed = 21; let c = ''; for (let y = 0; y < 13; y++) for (let x = 0; x < 13; x++) { const f = (x < 4 && y < 4) || (x > 8 && y < 4) || (x < 4 && y > 8); if (!f && rnd() > .5) c += `<rect x="${x}" y="${y}" width="1" height="1"/>`; } const eye = (x, y) => `<rect x="${x}" y="${y}" width="4" height="4" rx=".8" fill="none" stroke="#0F2A4A" stroke-width=".8"/><rect x="${x + 1.2}" y="${y + 1.2}" width="1.6" height="1.6"/>`; return `<svg viewBox="-1 -1 15 15" width="88" height="88" fill="#0F2A4A">${c}${eye(0, 0)}${eye(9, 0)}${eye(0, 9)}<image href="/assets/img/icon-192.webp" x="4.6" y="4.6" width="3.8" height="3.8"/></svg>`; }
const storeBtn = (t, kind) => {
  const url = kind === 'ios' ? config.appStoreUrl : config.playStoreUrl;
  const live = Boolean(url);
  return `<a class="store${live ? '' : ' is-soon'}" ${live ? `href="${url}" target="_blank" rel="noopener"` : 'href="#app" aria-disabled="true"'} data-store="${kind}">
    ${icon(kind === 'ios' ? 'apple' : 'play', 'store-i')}
    <span><small>${live ? esc(t.app[kind + '_top']) : esc(t.app.soon)}</small><b>${esc(t.app[kind])}</b></span></a>`;
};

function page(l) {
  const t = dict[l];
  const other = l === 'es' ? 'en' : 'es';
  const wa = `https://wa.me/${config.whatsapp}?text=${encodeURIComponent(t.wa_text)}`;
  const site = config.siteUrl.replace(/\/$/, '');
  const [h1a, h1b, h1c] = t.hero.title.split('|');
  const words = s => s.split(' ').map(w => `<span class="w"><span>${esc(w)}</span></span>`).join(' ');

  const jsonld = {
    '@context': 'https://schema.org', '@type': 'ChildCare', name: 'Kangaroo, The Babysitting Crew',
    url: site + PATH[l], image: site + '/assets/img/og.jpg', logo: site + '/assets/img/icon-512.webp',
    telephone: '+' + config.whatsapp, email: config.email, priceRange: '$$',
    areaServed: t.where.places.map(p => ({ '@type': 'City', name: p })),
    address: { '@type': 'PostalAddress', addressRegion: 'Quintana Roo', addressCountry: 'MX' },
    openingHoursSpecification: [{ '@type': 'OpeningHoursSpecification', dayOfWeek: ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'], opens: '08:00', closes: '23:00' }],
    sameAs: [config.instagram, config.facebook]
  };
  const faqld = { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: t.faq.items.map(f => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) };

  return `<!doctype html>
<html lang="${l}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(t.title)}</title>
<meta name="description" content="${esc(t.description)}">
<meta name="theme-color" content="#BFE6FA">
<link rel="canonical" href="${site}${PATH[l]}">
${LANGS.map(x => `<link rel="alternate" hreflang="${x}" href="${site}${PATH[x]}">`).join('\n')}
<link rel="alternate" hreflang="x-default" href="${site}/">
<meta property="og:type" content="website">
<meta property="og:title" content="${esc(t.title)}">
<meta property="og:description" content="${esc(t.description)}">
<meta property="og:image" content="${site}/assets/img/og.jpg">
<meta property="og:url" content="${site}${PATH[l]}">
<meta property="og:locale" content="${t.locale}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" type="image/png" href="/assets/img/favicon.png">
<link rel="apple-touch-icon" href="/assets/img/apple-touch-icon.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,500;9..144,600;9..144,700&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap">
<link rel="preload" as="image" href="/assets/img/hero_cut-520.webp" imagesrcset="/assets/img/hero_cut-520.webp 520w, /assets/img/hero_cut-900.webp 900w" imagesizes="(min-width: 900px) 40vw, 80vw">
<link rel="stylesheet" href="/assets/css/styles.css?v=${config.version}">
<script type="application/ld+json">${JSON.stringify(jsonld)}</script>
<script type="application/ld+json">${JSON.stringify(faqld)}</script>
${l === 'es' ? `<script>/* Visitantes sin idioma español: sugerir inglés una vez */try{if(!localStorage.getItem('kg-lang')&&!/^es/i.test(navigator.language||'')&&!/[?&]lang=es/.test(location.search)){localStorage.setItem('kg-lang','auto');location.replace('/en/')}}catch(e){}</script>` : ''}
</head>
<body>
<a class="skip" href="#main">${esc(t.skip)}</a>
<div class="hop-track" aria-hidden="true"><div class="hop-bar"></div><img class="hopper" src="/assets/img/icon-192.webp" alt="" width="34" height="34"></div>

<header class="nav" data-nav>
  <a class="brand" href="${PATH[l]}" aria-label="Kangaroo, The Babysitting Crew">
    <img src="/assets/img/icon-192.webp" alt="" width="40" height="40">
    <span><b>Kangaroo</b><small>The Babysitting Crew</small></span>
  </a>
  <nav class="links" aria-label="Main">
    <a href="#how">${esc(t.nav.how)}</a><a href="#safety">${esc(t.nav.safety)}</a><a href="#services">${esc(t.nav.services)}</a><a href="#app">${esc(t.nav.app)}</a><a href="#faq">${esc(t.nav.faq)}</a>
  </nav>
  <div class="nav-end">
    <a class="lang" href="${PATH[other]}" hreflang="${other}" lang="${other}" data-lang="${other}">${other.toUpperCase()}</a>
    <a class="btn btn-sm" href="${wa}" target="_blank" rel="noopener">${esc(t.nav.book)}</a>
  </div>
</header>

<main id="main">
<section class="hero" id="top">
  <div class="sky" data-parallax="0.25" aria-hidden="true"><picture><source media="(min-width: 900px)" srcset="/assets/img/sky-1920.webp"><img src="/assets/img/sky-1000.webp" alt="" width="1000" height="558"></picture></div>
  <div class="cloud c1" aria-hidden="true"></div><div class="cloud c2" aria-hidden="true"></div><div class="cloud c3" aria-hidden="true"></div>
  ${birds()}
  ${butterfly('bf1', '#FFD979', '#F7A8B8')}${butterfly('bf2', '#9DD8F4', '#FFFFFF')}
  ${balloon('bl1', '#F7A8B8')}${balloon('bl2', '#FFD979')}
  <div class="hero-in">
    <div class="hero-copy">
      <p class="kicker reveal">${icon('pin')} ${esc(t.hero.kicker)}</p>
      <h1 class="h-hero"><span class="line">${words(h1a)}</span><span class="line">${words(h1b)}</span><span class="line accent">${words(h1c)}</span></h1>
      <p class="lead reveal" style="--d:.5s">${esc(t.hero.lead)}</p>
      <div class="ctas reveal" style="--d:.65s">
        <a class="btn btn-wa magnetic" href="${wa}" target="_blank" rel="noopener">${icon('wa')} ${esc(t.hero.cta)}</a>
        <a class="btn btn-ghost" href="#app">${esc(t.hero.cta2)}</a>
      </div>
      <ul class="chips reveal" style="--d:.8s">${t.hero.chips.map(c => `<li>${icon('check')}${esc(c)}</li>`).join('')}</ul>
    </div>
    <div class="hero-art">
      <div class="halo" aria-hidden="true"></div>
      ${img('hero_cut', [520, 900], 'Kangaroo', 'mascot', 520, 'fetchpriority="high"').replace('height="520"', 'height="1052"')}
      <div class="bubble b1" aria-hidden="true">${icon('heart')}</div>
      <div class="bubble b2" aria-hidden="true">${icon('check')}</div>
      ${sparkles(6)}
    </div>
  </div>
  ${grass('day')}
  <a class="scroll-cue" href="#how" aria-label="${esc(t.hero.scroll)}"><span></span>${esc(t.hero.scroll)}</a>
</section>

<div class="marquee" aria-label="${esc(t.services.eyebrow)}"><div class="marquee-track">${[...t.occasions, ...t.occasions].map((o, i) => `<span${i >= t.occasions.length ? ' aria-hidden="true"' : ''}>${esc(o)}</span>`).join('<i aria-hidden="true">✦</i>')}</div></div>

<section class="story" id="how">
  <header class="sec-head reveal"><p class="eyebrow">${esc(t.story.eyebrow)}</p><h2>${esc(t.story.title)}</h2></header>
  <div class="story-grid">
    <div class="story-stage" aria-hidden="true">
      <div class="stage-disc"></div>
      ${t.story.steps.map((s, i) => img(s.img, [420, 760], '', `stage-img${i === 0 ? ' on' : ''}`, 420, `data-stage="${i}" loading="lazy"`)).join('')}
      <div class="stage-dots">${t.story.steps.map((_, i) => `<span class="${i === 0 ? 'on' : ''}"></span>`).join('')}</div>
    </div>
    <ol class="steps">
      ${t.story.steps.map((s, i) => `<li class="step" data-step="${i}">
        <div class="step-copy"><span class="step-n">${s.n}</span>
        <h3>${esc(s.title)}</h3><p>${esc(s.text)}</p></div>
        ${img(s.img, [420], s.alt, 'step-img', 420, 'loading="lazy" data-zoom')}
      </li>`).join('')}
    </ol>
  </div>
</section>

<section class="safety" id="safety">
  <div class="wrap">
    <header class="sec-head reveal"><p class="eyebrow">${esc(t.safety.eyebrow)}</p><h2>${esc(t.safety.title)}</h2><p class="lead">${esc(t.safety.lead)}</p></header>
    <div class="stats">${t.safety.stats.map((s, i) => `<div class="stat reveal" style="--d:${i * 0.08}s"><b><span data-count="${s.value}">${s.value}</span>${esc(s.suffix)}</b><p>${esc(s.label)}</p></div>`).join('')}</div>
    <div class="safety-row">
      ${img('clipboard', [420, 760], t.story.steps[1].alt, 'safety-img', 420, 'loading="lazy" data-zoom')}
      <ul class="checks">${t.safety.checks.map((c, i) => `<li class="reveal" style="--d:${i * 0.07}s">${icon('check')}<span>${esc(c)}</span></li>`).join('')}</ul>
    </div>
  </div>
</section>

<section class="services" id="services">
  <header class="sec-head reveal"><p class="eyebrow">${esc(t.services.eyebrow)}</p><h2>${esc(t.services.title)}</h2></header>
  <div class="cards" data-snap>
    ${t.services.items.map((s, i) => `<article class="card reveal" style="--d:${i * 0.08}s"><span class="card-i">${icon(s.icon)}</span><h3>${esc(s.title)}</h3><p>${esc(s.text)}</p></article>`).join('')}
  </div>
</section>

<section class="where">
  ${butterfly('bf3', '#F7A8B8', '#FFD979')}
  <div class="wrap where-in">
    <div class="reveal">
      <p class="eyebrow">${esc(t.where.eyebrow)}</p><h2>${esc(t.where.title)}</h2><p class="lead">${esc(t.where.text)}</p>
    </div>
    <div class="route reveal" aria-label="${esc(t.where.title)}">
      <svg class="route-line" viewBox="0 0 100 700" preserveAspectRatio="none" aria-hidden="true"><path d="M50 0 C 90 120, 10 220, 50 350 S 90 580, 50 700"/></svg>
      <ul>${t.where.places.map((p, i) => `<li style="--i:${i}">${icon('pin')}${esc(p)}</li>`).join('')}</ul>
    </div>
  </div>
  ${grass('day').replace('class="grass grass-day"', 'class="grass grass-day grass-sm"')}
</section>

<section class="app" id="app">
  ${balloon('bl3', '#FFFFFF')}${sparkles(4)}
  <div class="wrap app-in">
    <div class="app-copy">
      <p class="eyebrow reveal"><span class="soon-pill">${esc(t.app.badge)}</span></p>
      <h2 class="reveal">${esc(t.app.title)}</h2>
      <p class="lead reveal">${esc(t.app.lead)}</p>
      <ul class="feat">${t.app.features.map((f, i) => `<li class="reveal" style="--d:${i * 0.07}s">${icon('check')}${esc(f)}</li>`).join('')}</ul>
      <div class="stores reveal">${storeBtn(t, 'ios')}${storeBtn(t, 'android')}</div>
      <div class="notify reveal">
        <div class="qr" aria-hidden="true">${qr()}<span>${esc(t.app.soon_short)}</span></div>
        <div><b>${esc(t.app.notify_title)}</b><p>${esc(t.app.notify_text)}</p>
        <a class="btn btn-sm btn-wa" href="https://wa.me/${config.whatsapp}?text=${encodeURIComponent(t.app.notify_wa)}" target="_blank" rel="noopener">${icon('wa')} ${esc(t.app.notify_cta)}</a></div>
      </div>
    </div>
    <div class="phone-wrap reveal" data-tilt>
      <div class="ribbon">${esc(t.app.soon_short)}</div>
      <div class="phone">
        <div class="notch"></div>
        <div class="screen" data-screens>
          <div class="scr on">
            <div class="scr-top"><img src="/assets/img/icon-192.webp" alt="" width="36" height="36"><b>Kangaroo</b></div>
            <p class="scr-h">${esc(t.app.s1_title)}</p>
            <div class="scr-days">${t.app.s1_days.map((dd, i) => `<span class="${i === 2 ? 'on' : ''}"><small>${esc(dd)}</small><b>${12 + i}</b></span>`).join('')}</div>
            <div class="scr-row"><span>${esc(t.app.s1_time)}</span><b>19:00 – 23:00</b></div>
            <div class="scr-row"><span>${esc(t.app.s1_kids)}</span><b>2</b></div>
            <div class="scr-btn">${esc(t.app.s1_cta)}</div>
          </div>
          <div class="scr">
            <div class="scr-top"><img src="/assets/img/icon-192.webp" alt="" width="36" height="36"><b>Kangaroo</b></div>
            <p class="scr-h">${esc(t.app.s2_title)}</p>
            <div class="scr-profile"><img src="/assets/img/wave-420.webp" alt="" width="84" height="84" loading="lazy"><b>${esc(t.app.s2_name)}</b><small>★ 5.0 · ES / EN</small></div>
            <div class="scr-tags">${t.app.s2_tags.map(x => `<span>${icon('check')}${esc(x)}</span>`).join('')}</div>
          </div>
          <div class="scr">
            <div class="scr-top"><img src="/assets/img/icon-192.webp" alt="" width="36" height="36"><b>Kangaroo</b></div>
            <div class="scr-msg">${esc(t.app.phone_hello)}</div>
            <div class="scr-card"><span class="ok">${icon('check')}</span><div><b>${esc(t.app.phone_card)}</b><small>${esc(t.app.phone_meta)}</small></div></div>
            ${img('calendar', [420], '', 'scr-mascot', 420, 'loading="lazy"')}
          </div>
          <div class="scr-dots"><i class="on"></i><i></i><i></i></div>
        </div>
      </div>
    </div>
  </div>
</section>

<section class="reviews">
  <header class="sec-head reveal"><p class="eyebrow">${esc(t.reviews.eyebrow)}</p><h2>${esc(t.reviews.title)}</h2></header>
  <div class="quotes">${t.reviews.items.map((r, i) => `<figure class="quote reveal" style="--d:${i * 0.1}s"><span class="stars" aria-label="5/5">★★★★★</span><blockquote>“${esc(r.quote)}”</blockquote><figcaption><b>${esc(r.name)}</b><small>${esc(r.place)}</small></figcaption></figure>`).join('')}</div>
</section>

<section class="gift">
  <div class="wrap gift-in reveal">
    ${img('hug_cut', [700, 1300], t.story.steps[2].alt, 'gift-img', 700, 'loading="lazy" data-zoom').replace('height="700"', 'height="949"')}
    <div>
      <p class="eyebrow">${esc(t.gift.eyebrow)}</p><h2>${esc(t.gift.title)}</h2><p class="lead">${esc(t.gift.text)}</p>
      <a class="btn" href="https://wa.me/${config.whatsapp}?text=${encodeURIComponent(t.gift.title + ' 🎁')}" target="_blank" rel="noopener">${esc(t.gift.cta)}</a>
    </div>
  </div>
</section>

<section class="faq" id="faq">
  <div class="wrap faq-in">
    <header class="sec-head left reveal"><p class="eyebrow">${esc(t.faq.eyebrow)}</p><h2>${esc(t.faq.title)}</h2></header>
    <div class="acc">${t.faq.items.map(f => `<details class="reveal"><summary>${esc(f.q)}<span class="pm" aria-hidden="true"></span></summary><p>${esc(f.a)}</p></details>`).join('')}</div>
  </div>
</section>

<section class="about">
  <div class="wrap about-in">
    <div class="reveal">
      <p class="eyebrow">${esc(t.about.eyebrow)}</p><h2>${esc(t.about.title)}</h2><p class="lead">${esc(t.about.text)}</p>
    </div>
    <figure class="founder reveal"><figcaption><b>${esc(t.about.founder)}</b></figcaption><p>${esc(t.about.founder_text)}</p></figure>
  </div>
</section>

<section class="final" id="contact">
  ${nightStars(46)}
  <div class="moon" aria-hidden="true"></div>
  <span class="shooting" aria-hidden="true"></span>
  ${balloon('bl4', '#FFD979')}${balloon('bl5', '#9DD8F4')}
  <div class="final-in">
    ${img('wave', [420, 760], '', 'final-mascot', 420, 'loading="lazy" data-zoom')}
    <h2 class="reveal">${esc(t.cta.title)}</h2>
    <p class="lead reveal">${esc(t.cta.text)}</p>
    <div class="ctas center reveal">
      <a class="btn btn-wa magnetic" href="${wa}" target="_blank" rel="noopener">${icon('wa')} ${esc(t.cta.whatsapp)}</a>
      <a class="btn btn-ghost light" href="tel:+${config.whatsapp}">${icon('phone')} ${esc(t.cta.call)}</a>
      <a class="btn btn-ghost light" href="mailto:${config.email}">${icon('mail')} ${esc(t.cta.email)}</a>
    </div>
  </div>
  <div class="fireflies" aria-hidden="true">${Array.from({ length: 10 }, (_, i) => `<i style="left:${6 + i * 9.5}%;--fd:${(i * 0.7).toFixed(1)}s;--fx:${i % 2 ? 30 : -30}px"></i>`).join('')}</div>
  ${grass('night')}
</section>
</main>

<footer class="foot">
  <div class="wrap foot-in">
    <div class="brand"><img src="/assets/img/icon-192.webp" alt="" width="40" height="40" loading="lazy"><span><b>Kangaroo</b><small>${esc(t.footer.tag)}</small></span></div>
    <div class="foot-links">
      <a href="tel:+${config.whatsapp}">${config.phoneDisplay}</a>
      <a href="mailto:${config.email}">${config.email}</a>
      <span>${esc(t.footer.hours)}</span>
    </div>
    <div class="social">
      <a href="${config.instagram}" target="_blank" rel="noopener" aria-label="Instagram">${icon('ig')}</a>
      <a href="${config.facebook}" target="_blank" rel="noopener" aria-label="Facebook">${icon('fb')}</a>
      <a href="${wa}" target="_blank" rel="noopener" aria-label="WhatsApp">${icon('wa')}</a>
    </div>
  </div>
  <div class="wrap foot-legal"><span>© ${new Date().getFullYear()} Kangaroo, The Babysitting Crew. ${esc(t.footer.rights)}</span><a href="/terms/">${esc(t.footer.terms)}</a></div>
</footer>

<nav class="mbar" aria-label="${esc(t.nav.book)}">
  <a class="mbar-wa" href="${wa}" target="_blank" rel="noopener">${icon('wa')}${esc(t.mobilebar.book)}</a>
  <a href="#app">${icon('phone')}${esc(t.mobilebar.app)}</a>
</nav>

<script src="/assets/js/main.js?v=${config.version}" defer></script>
</body>
</html>
`;
}

for (const l of LANGS) {
  const out = l === 'es' ? 'index.html' : `${l}/index.html`;
  if (l !== 'es') mkdirSync(l, { recursive: true });
  writeFileSync(out, page(l));
  console.log('✓', out);
}

// Términos: texto legal original (inglés) envuelto en el nuevo diseño.
const legal = readFileSync('src/legal/terms.html', 'utf8');
mkdirSync('terms', { recursive: true });
writeFileSync('terms/index.html', `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Terms of Service & Privacy · Kangaroo, The Babysitting Crew</title><meta name="robots" content="index,follow">
<link rel="icon" type="image/png" href="/assets/img/favicon.png">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,600&family=Plus+Jakarta+Sans:wght@400;600&display=swap">
<link rel="stylesheet" href="/assets/css/styles.css?v=${config.version}"></head>
<body class="legal-page"><header class="nav is-solid"><a class="brand" href="/"><img src="/assets/img/icon-192.webp" alt="" width="40" height="40"><span><b>Kangaroo</b><small>The Babysitting Crew</small></span></a><div class="nav-end"><a class="lang" href="/">ES</a><a class="lang" href="/en/">EN</a></div></header>
<main class="legal wrap">${legal}</main></body></html>`);
console.log('✓ terms/index.html');

// Sitemap
writeFileSync('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${LANGS.map(l => `<url><loc>${config.siteUrl}${PATH[l]}</loc>${LANGS.map(x => `<xhtml:link rel="alternate" hreflang="${x}" href="${config.siteUrl}${PATH[x]}"/>`).join('')}</url>`).join('\n')}
<url><loc>${config.siteUrl}/terms/</loc></url>
</urlset>
`);
console.log('✓ sitemap.xml');
