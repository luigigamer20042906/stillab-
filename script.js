/* STIL lab — sitio web. Sin librerías ni servicios externos. */
(() => {
'use strict';

/* ====== CONFIGURACIÓN (edita aquí) ====== */
const CONFIG = {
  email: 'Luisz@stillab.studio',
  instagram: 'https://www.instagram.com/_stillab_/',
  instagramUser: '@_stillab_',
  whatsapp: '',            // Ejemplo: '593991234567' (código de país + número, sin + ni espacios). Vacío = no se muestra el botón.
  // Precios "desde". Pon un número (ej. 150) para mostrarlo; null = "Cotización a medida".
  prices: { identidad: null, fotografia: null, campanas: null }
};

const SERVICES = [
  { id: 'identidad', title: 'Identidad de marca',
    text: 'Creamos la imagen de tu marca desde cero o la renovamos: que se vea clara, distinta y consistente en todo lo que haces.',
    items: ['Logotipo y variantes', 'Paleta y tipografía', 'Aplicaciones y papelería', 'Manual de marca'] },
  { id: 'fotografia', title: 'Fotografía',
    text: 'Fotografía de producto, bebida y retrato con dirección de arte, para que tu marca se vea tan bien como lo que vende.',
    items: ['Producto y bebida', 'Retrato y campaña', 'Edición y retoque', 'Archivos listos para redes y web'] },
  { id: 'campanas', title: 'Campañas y piezas',
    text: 'Diseño para redes, afiches, editorial y packaging. Ideas con carácter para que tu comunicación destaque.',
    items: ['Piezas para redes sociales', 'Afiches y gráfica impresa', 'Diseño editorial e infografía', 'Packaging y etiquetas'] }
];

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine = matchMedia('(hover:hover) and (pointer:fine)').matches;
const store = { get(k){ try{return sessionStorage.getItem(k)}catch(e){return null} }, set(k,v){ try{sessionStorage.setItem(k,v)}catch(e){} } };

/* ====== Utilidades de texto ====== */
const OVERRIDE = { '212 VIP BLACK': '212 VIP Black', 'AURA STUDIO': 'Aura Studio', 'EL TESORO DE CUENCA': 'El tesoro de Cuenca' };
const nice = s => OVERRIDE[s] || (s.charAt(0) + s.slice(1).toLowerCase());
const pad = n => String(n).padStart(2, '0');
const P = projects.map((p, i) => ({ ...p, n: i + 1, name: nice(p.title), ratio: RATIOS[p.images[0]] || 1 }));
const CATS = ['Todo', ...new Set(P.map(p => p.category))];

/* ====== Intro: el logo se carga y la rendija se abre ====== */
const loader = $('#loader');
const modal = $('#modal');
function finishIntro() {
  loader.classList.add('done');
  started = true;
  document.body.classList.remove('loading');
  requestAnimationFrame(() => document.body.classList.add('ready'));
  setTimeout(() => { loader.classList.add('gone'); revealCheck(); }, 1700);
}
function runIntro() {
  if (reduce) { loader.classList.add('gone'); document.body.classList.remove('loading'); document.body.classList.add('ready'); return; }
  const seen = store.get('stil-intro') === '1';
  const dur = seen ? 900 : 2100;
  const rect = $('#lc-r'), num = $('#ld-n');
  const t0 = performance.now();
  const ready = Promise.race([
    Promise.all([document.fonts ? document.fonts.ready : 0, new Promise(r => window.addEventListener('load', r, { once: true }))]),
    new Promise(r => setTimeout(r, 6000))
  ]);
  let loaded = false; ready.then(() => loaded = true);
  const ease = t => 1 - Math.pow(1 - t, 3);
  (function tick(now) {
    let t = Math.max(0, Math.min(1, (now - t0) / dur));
    let p = ease(t);
    if (!loaded) p = Math.min(p, .92);
    rect.setAttribute('width', (2354.03 * p).toFixed(1));
    num.textContent = String(Math.round(p * 100)).padStart(3, '0');
    if (p >= 1 && loaded) { store.set('stil-intro', '1'); setTimeout(finishIntro, 220); return; }
    requestAnimationFrame(tick);
  })(t0);
}

/* ====== Encabezado ====== */
const header = $('#top');
let lastY = 0;
addEventListener('scroll', () => {
  const y = scrollY;
  header.classList.toggle('scrolled', y > 10);
  header.classList.toggle('hide', y > lastY && y > 500 && !$('#mnav').offsetParent);
  lastY = y;
}, { passive: true });
const burger = $('.burger'), mnav = $('#mnav');
function menu(open) {
  burger.setAttribute('aria-expanded', open);
  mnav.hidden = !open;
  document.body.style.overflow = open ? 'hidden' : '';
}
burger.addEventListener('click', () => menu(mnav.hidden));
$$('#mnav a').forEach(a => a.addEventListener('click', () => menu(false)));
// enlace activo
const navLinks = $$('header nav a');
const secObs = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) navLinks.forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + e.target.id));
}), { rootMargin: '-45% 0px -50% 0px' });
['trabajos', 'servicios', 'proceso', 'contacto'].forEach(id => secObs.observe($('#' + id)));

/* ====== Revelado al hacer scroll ====== */
const revObs = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); revObs.unobserve(e.target); } }), { threshold: .12 });
function revealCheck() { $$('.reveal:not(.in)').forEach(el => revObs.observe(el)); }
revealCheck();

/* ====== Botones magnéticos ====== */
if (fine && !reduce) $$('.magnet').forEach(el => {
  el.addEventListener('pointermove', e => {
    const r = el.getBoundingClientRect();
    el.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * .18}px,${(e.clientY - r.top - r.height / 2) * .28}px)`;
  });
  el.addEventListener('pointerleave', () => el.style.transform = '');
});

/* ====== Cursor personalizado ====== */
const cur = $('#cursor');
if (fine) {
  document.documentElement.classList.add('cur');
  let x = innerWidth / 2, y = innerHeight / 2, tx = x, ty = y;
  addEventListener('pointermove', e => { tx = e.clientX; ty = e.clientY; cur.classList.add('on'); });
  document.addEventListener('pointerleave', () => cur.classList.remove('on'));
  (function loop() {
    x += (tx - x) * .22; y += (ty - y) * .22;
    cur.style.transform = `translate(${x}px,${y}px)`;
    requestAnimationFrame(loop);
  })();
  const label = $('span', cur);
  document.addEventListener('pointerover', e => {
    if (e.target.closest('.rc')) { label.textContent = 'Ver'; cur.classList.add('big'); }
    else cur.classList.remove('big');
  });
}

/* ====== Galería 3D en anillo ====== */
const stage = $('#stage'), ring = $('#ring'), hero = $('#trabajos');
const TAU = Math.PI * 2;
let filter = 'Todo', cards = [], R = 600, H = 300;
let rot = 0, vel = 0, target = null, dragging = false, moved = 0, intro = reduce ? 1 : 0, started = reduce;
let idleAt = 0, hovering = false, inView = true, front = -1, px = 0, py = 0, tpx = 0, tpy = 0;

const filtersBox = $('#filters');
CATS.forEach(c => {
  const b = document.createElement('button');
  b.className = 'chip'; b.type = 'button'; b.textContent = c; b.setAttribute('aria-pressed', c === filter);
  b.addEventListener('click', () => setFilter(c));
  filtersBox.appendChild(b);
});
function setFilter(c) {
  if (!CATS.includes(c)) c = 'Todo';
  filter = c;
  $$('.chip').forEach(b => b.setAttribute('aria-pressed', b.textContent === c));
  ring.style.transition = 'opacity .3s'; ring.style.opacity = 0;
  setTimeout(() => { build(); rot = 0; vel = 0; target = null; ring.style.opacity = 1; }, reduce ? 0 : 300);
}
function build() {
  let list = P.filter(p => filter === 'Todo' || p.category === filter), src = list;
  while (src.length < 8) src = src.concat(list);       // con pocos proyectos se repiten para llenar el anillo
  ring.innerHTML = ''; cards = [];
  src.forEach(p => {
    const a = document.createElement('a');
    a.className = 'rc'; a.href = '#trabajo-' + p.id; a.dataset.id = p.id; a.setAttribute('aria-label', p.name + ', ' + p.category);
    a.innerHTML = `<div class="in"><img src="assets/${p.images[0]}" alt="${p.alt[0].replace(/"/g, '&quot;')}" draggable="false"></div>`;
    ring.appendChild(a); cards.push({ el: a, p });
  });
  front = -1; layout();
}
function layout() {
  const vw = innerWidth, vh = innerHeight, mob = vw < 760;
  H = Math.max(180, Math.min(vh * (mob ? .27 : .36), mob ? 250 : 390));
  const gap = H * (mob ? .22 : .34);
  const ws = cards.map(c => H * Math.min(1.5, Math.max(.62, c.p.ratio)));
  const total = ws.reduce((a, b) => a + b, 0) + gap * cards.length;
  R = total / TAU;
  stage.style.perspective = (R * 2.6) + 'px';
  let acc = 0;
  cards.forEach((c, i) => {
    c.w = ws[i]; c.phi = (acc + ws[i] / 2) / total * TAU; acc += ws[i] + gap;
    Object.assign(c.el.style, { width: ws[i] + 'px', height: H + 'px', marginLeft: (-ws[i] / 2) + 'px', marginTop: (-H / 2) + 'px' });
  });
  render();
}
const ease = t => 1 - Math.pow(1 - t, 3);
function render() {
  const e = ease(intro), Re = R * (.5 + .5 * e), spin = (1 - e) * 1.8, tilt = .2;
  let best = -2, bi = 0;
  cards.forEach((c, i) => {
    const th = c.phi + rot + spin, s = Math.sin(th), co = Math.cos(th);
    const x = Re * s + px, y = Re * tilt * co + py, z = Re * (co - 1);
    const d = (co + 1) / 2;
    c.el.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,${z.toFixed(1)}px) rotateY(${(s * 46).toFixed(1)}deg)`;
    c.el.style.opacity = ((.42 + .58 * Math.pow(d, .75)) * e).toFixed(3);
    c.el.style.zIndex = 100 + Math.round(co * 100);
    c.el.classList.toggle('back', co < -.1);
    c.el.tabIndex = co > -.1 ? 0 : -1;
    if (co > best) { best = co; bi = i; }
  });
  if (bi !== front) { front = bi; caption(); }
}
function caption() {
  const p = cards[front] && cards[front].p; if (!p) return;
  $('#cap-n').textContent = `${pad(p.n)} / ${pad(P.length)}`;
  $('#cap-open').textContent = p.name; $('#cap-open').dataset.id = p.id;
  $('#cap-cat').textContent = p.category;
}
function goTo(i) {
  const t0 = -cards[i].phi, k = Math.round((rot - t0) / TAU);
  target = t0 + k * TAU; vel = 0;
}
const step = d => goTo((front + d + cards.length) % cards.length);
$('#prev').addEventListener('click', () => step(-1));
$('#next').addEventListener('click', () => step(1));
$('#cap-open').addEventListener('click', e => openProject(e.currentTarget.dataset.id));

(function frame() {
  const now = performance.now();
  if (started && intro < 1) intro = Math.min(1, intro + .014);
  if (target !== null) {
    const dlt = target - rot; rot += dlt * .1;
    if (Math.abs(dlt) < .0006) { rot = target; target = null; idleAt = now + 3000; }
  } else if (!dragging) {
    rot += vel; vel *= .94; if (Math.abs(vel) < .00004) vel = 0;
    if (vel === 0 && now > idleAt && !hovering && inView && !reduce && modal.hidden) rot -= .0014;
  }
  px += (tpx - px) * .06; py += (tpy - py) * .06;
  if (inView) render();
  requestAnimationFrame(frame);
})();
new IntersectionObserver(e => inView = e[0].isIntersecting).observe(hero);
hero.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { tpx = (e.clientX / innerWidth - .5) * -26; tpy = (e.clientY / innerHeight - .5) * -16; } });
hero.addEventListener('pointerleave', () => { tpx = tpy = 0; });
ring.addEventListener('pointerover', e => { if (e.target.closest('.rc') && e.pointerType === 'mouse') hovering = true; });
ring.addEventListener('pointerout', e => { if (e.target.closest('.rc')) hovering = false; });

// Arrastrar (mouse y dedo) con inercia
(function drag() {
  let sx = 0, lx = 0, down = false;
  stage.addEventListener('pointerdown', e => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    down = true; moved = 0; sx = lx = e.clientX; vel = 0; target = null;
  });
  addEventListener('pointermove', e => {
    if (!down) return;
    const dx = e.clientX - lx; lx = e.clientX; moved += Math.abs(dx);
    if (moved > 6) { dragging = true; stage.classList.add('drag'); }
    if (dragging) { const dr = dx / (R * .9); rot += dr; vel = dr; }
  });
  const up = () => {
    if (!down) return; down = false;
    const was = dragging; dragging = false; idleAt = performance.now() + 2500;
    setTimeout(() => stage.classList.remove('drag'), 0);
    if (was) moved = 99;
  };
  addEventListener('pointerup', up); addEventListener('pointercancel', up);
  stage.addEventListener('click', e => { if (moved > 6) { e.preventDefault(); e.stopPropagation(); moved = 0; } }, true);
  stage.addEventListener('wheel', e => { if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) { rot -= e.deltaX * .0018; target = null; idleAt = performance.now() + 2500; e.preventDefault(); } }, { passive: false });
})();
ring.addEventListener('click', e => {
  const c = e.target.closest('.rc'); if (!c) return;
  e.preventDefault(); openProject(c.dataset.id);
});
ring.addEventListener('focusin', e => { const c = e.target.closest('.rc'); if (c) { const i = cards.findIndex(x => x.el === c); if (i >= 0 && i !== front) goTo(i); } });
document.addEventListener('keydown', e => {
  if (!modal.hidden || !inView || e.target.closest('input,textarea')) return;
  if (e.key === 'ArrowRight') step(1); if (e.key === 'ArrowLeft') step(-1);
});
addEventListener('resize', layout);
$$('[data-filter]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); setFilter(a.dataset.filter); }));
build();

/* ====== Ficha de proyecto ====== */
let current = null, lastFocus = null;
function fill(id) {
  const p = P.find(x => x.id === id); if (!p) return false;
  current = p;
  $('#m-idx').textContent = `${pad(p.n)} / ${pad(P.length)}`;
  $('#m-cat').textContent = p.category;
  $('#m-title').textContent = p.name;
  $('#m-desc').textContent = p.description;
  $('#m-area').textContent = p.area;
  $('#m-tools').textContent = p.tools;
  const l = $('#m-link');
  if (p.link) { l.href = p.link; l.textContent = (p.linkText || 'Ver proyecto').replace('↗', '').trim() + ' ↗'; l.hidden = false; } else l.hidden = true;
  $('#m-gallery').innerHTML = p.images.map((f, i) => `<img src="assets/${f}" alt="${p.alt[i].replace(/"/g, '&quot;')}" loading="${i ? 'lazy' : 'eager'}">`).join('');
  modal.scrollTop = 0;
  try { history.replaceState(null, '', '#trabajo-' + id); } catch (e) {}
  return true;
}
function openProject(id) {
  if (!fill(id)) return;
  lastFocus = document.activeElement;
  modal.hidden = false;
  document.body.style.overflow = 'hidden';
  requestAnimationFrame(() => requestAnimationFrame(() => modal.classList.add('open')));
  $('#m-close').focus({ preventScroll: true });
}
function closeProject() {
  modal.classList.remove('open');
  document.body.style.overflow = '';
  setTimeout(() => { modal.hidden = true; }, reduce ? 0 : 400);
  try { history.replaceState(null, '', location.pathname + location.search + '#trabajos'); } catch (e) {}
  if (lastFocus) lastFocus.focus({ preventScroll: true });
}
const go = d => { const i = P.indexOf(current); fill(P[(i + d + P.length) % P.length].id); };
$('#m-close').addEventListener('click', closeProject);
$('#m-prev').addEventListener('click', () => go(-1));
$('#m-next').addEventListener('click', () => go(1));
document.addEventListener('keydown', e => {
  if (modal.hidden) { if (e.key === 'Escape' && !mnav.hidden) menu(false); return; }
  if (e.key === 'Escape') closeProject();
  if (e.key === 'ArrowRight') go(1);
  if (e.key === 'ArrowLeft') go(-1);
  if (e.key === 'Tab') { // mantener el foco dentro de la ficha
    const f = $$('button,a[href]', modal).filter(x => !x.hidden && x.offsetParent !== null);
    const a = f[0], z = f[f.length - 1];
    if (e.shiftKey && document.activeElement === a) { z.focus(); e.preventDefault(); }
    else if (!e.shiftKey && document.activeElement === z) { a.focus(); e.preventDefault(); }
  }
});

/* ====== Servicios ====== */
const svcBox = $('#svc-list');
const priceTxt = id => CONFIG.prices[id] ? `Desde $${CONFIG.prices[id]}` : 'Cotización a medida';
SERVICES.forEach((s, i) => {
  const d = document.createElement('div');
  d.className = 'svc' + (i === 0 ? ' open' : '');
  d.innerHTML = `<button class="svc-btn" aria-expanded="${i === 0}" aria-controls="sp-${s.id}" id="sb-${s.id}">
      <span class="n">${pad(i + 1)}</span><span class="t">${s.title}</span><span class="pl" aria-hidden="true"></span></button>
    <div class="svc-panel" id="sp-${s.id}" role="region" aria-labelledby="sb-${s.id}"><div><div class="svc-in">
      <p>${s.text}</p><ul>${s.items.map(x => `<li>${x}</li>`).join('')}</ul>
      <span class="price">${priceTxt(s.id)}</span>
      <a class="btn" href="#contacto">Cotizar ${s.title.toLowerCase()} →</a></div></div></div>`;
  svcBox.appendChild(d);
});
function openSvc(el) {
  $$('.svc', svcBox).forEach(x => { const o = x === el; x.classList.toggle('open', o); $('.svc-btn', x).setAttribute('aria-expanded', o); });
}
$$('.svc', svcBox).forEach(el => {
  $('.svc-btn', el).addEventListener('click', () => el.classList.contains('open') ? (el.classList.remove('open'), $('.svc-btn', el).setAttribute('aria-expanded', false)) : openSvc(el));
  if (fine) $('.svc-btn', el).addEventListener('mouseenter', () => openSvc(el));
});

/* ====== Contacto ====== */
const mail = $('#mail');
$('#mail-t').textContent = CONFIG.email;
mail.addEventListener('click', async () => {
  try { await navigator.clipboard.writeText(CONFIG.email); $('#mail-s').textContent = '¡Copiado!'; }
  catch (e) { location.href = 'mailto:' + CONFIG.email; $('#mail-s').textContent = 'Abriendo…'; }
  setTimeout(() => $('#mail-s').textContent = 'Copiar', 1800);
});
const links = [];
if (CONFIG.whatsapp) links.push(`<a href="https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent('Hola STIL lab, quiero cotizar un proyecto.')}" target="_blank" rel="noopener">WhatsApp ↗</a>`);
links.push(`<a href="${CONFIG.instagram}" target="_blank" rel="noopener">Instagram ${CONFIG.instagramUser} ↗</a>`);
links.push(`<a href="mailto:${CONFIG.email}?subject=${encodeURIComponent('Quiero cotizar un proyecto')}">Escribir un correo ↗</a>`);
$('#c-links').innerHTML = links.join('');

/* ====== Inicio ====== */
// abrir proyecto desde el enlace (#trabajo-id)
const h = location.hash.match(/^#trabajo-(.+)$/);
runIntro();
if (h) setTimeout(() => openProject(h[1]), 400);
$('#to-top').addEventListener('click', e => { e.preventDefault(); scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }); });
})();
