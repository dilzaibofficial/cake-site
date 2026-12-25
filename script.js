'use strict';

/* ---------- Cakes: edit names, text and prices here ---------- */
const CAKES = [
  { img: 'p1',  name: 'Signature Cakes',      line: 'Vanilla cream, caramel crunch', text: 'Soft vanilla sponge under whipped cream, with a ring of caramel crunch and milk chocolate leaves.', serves: '8 to 10', price: 'Rs 5,500' },
  { img: 'p2',  name: 'Celebration Cakes',    line: 'Golden sponge, open layers',    text: 'Three golden sponge layers left bare at the sides, with cream peaks and gold leaf on top.', serves: '10 to 12', price: 'Rs 6,200' },
  { img: 'p3',  name: 'Chocolate Collection', line: 'Dark glaze, truffles',          text: 'Milk chocolate cream under a mirror-dark glaze, finished with hand-rolled truffles.', serves: '10 to 12', price: 'Rs 6,800' },
  { img: 'p4',  name: 'Custom Creations',     line: 'Your flavour, your message',    text: 'Start from this cream and cocoa-crumb cake, then choose the sponge, filling and topping.', serves: '8 to 30', price: 'Rs 7,500' },
  { img: 'p5',  name: 'Berry Cakes',          line: 'Raspberry cream, fresh fruit',  text: 'Raspberry cream over light sponge, with a berry crumb and whole berries on top.', serves: '8 to 10', price: 'Rs 6,000' },
  { img: 'p6',  name: 'Gold Leaf Cakes',      line: 'White cream, gold flakes',      text: 'A tall white cake with torn gold leaf, made for weddings and engagements.', serves: '14 to 16', price: 'Rs 9,500' },
  { img: 'p7',  name: 'Flame Drip',           line: 'Rs 7,200',  text: 'Our tall drip cake with truffles, gold leaves and pulled chocolate flames.', serves: '12 to 14', price: 'Rs 7,200' },
  { img: 'p8',  name: 'Triple Layer',         line: 'Rs 6,400',  text: 'Cocoa sponge and vanilla cream in open layers under a glossy glaze.', serves: '10 to 12', price: 'Rs 6,400' },
  { img: 'p9',  name: 'Milk Ganache',         line: 'Rs 6,600',  text: 'Milk chocolate ganache running over vanilla cream, with piped peaks.', serves: '10 to 12', price: 'Rs 6,600' },
  { img: 'p10', name: 'Caramel Slice',        line: 'Rs 850',    text: 'One generous slice: cocoa sponge, caramel cream and pistachio.', serves: '1', price: 'Rs 850' }
];

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, t) => a + (b - a) * t;
const ease = t => t * t * (3 - 2 * t);
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;

/* Pictures are downloaded and decoded off the main thread, so scrolling never waits for them */
const small = Math.min(screen.width, screen.height) < 700 || (navigator.deviceMemory || 8) <= 4;
async function load(src, W = 0) {
  if (location.protocol !== 'file:' && self.createImageBitmap) try {
    const b = await (await fetch(src)).blob();
    try { return await createImageBitmap(b, W ? { resizeWidth: W, resizeQuality: 'medium' } : undefined); } catch { return await createImageBitmap(b); }
  } catch { /* fall through to a normal image */ }
  const i = new Image(); i.src = src; await i.decode(); return i;
}

/* ---------- Cards ---------- */
const pic = c => `<img src="img/${c.img}.webp" alt="${c.name}" loading="lazy" width="640" height="689">`;
$('#cards').innerHTML = CAKES.slice(0, 6).map((c, i) =>
  `<article><div class="pic">${pic(c)}</div><div class="txt"><h3>${c.name}</h3><p>${c.line}</p><button class="btn${i === 2 ? ' black' : ''}" data-cake="${i}">Read more</button></div></article>`).join('');
$('#plain').innerHTML = CAKES.slice(6).concat(CAKES.slice(4, 6)).map(c =>
  `<article><button class="pic" data-cake="${CAKES.indexOf(c)}" aria-label="${c.name}">${pic(c)}</button><div class="txt"><h3>${c.name}</h3><p>${c.price}</p></div></article>`).join('');

/* ---------- Sliders: arrows, dots, keyboard ---------- */
$$('.slider').forEach(s => {
  const t = $('.track', s), prev = $('.prev', s), next = $('.next', s), dots = $('.dots', s);
  const step = () => t.children[1].offsetLeft - t.children[0].offsetLeft;
  const max = () => t.scrollWidth - t.clientWidth;
  const go = d => t.scrollBy({ left: d * step(), behavior: calm ? 'auto' : 'smooth' });
  prev.onclick = () => go(-1); next.onclick = () => go(1);
  t.addEventListener('keydown', e => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d) { e.preventDefault(); go(d); } });
  function sync() {
    prev.disabled = t.scrollLeft < 8; next.disabled = t.scrollLeft > max() - 8;
    if (dots) {
      const n = Math.max(1, Math.round(max() / step()) + 1), at = Math.round(t.scrollLeft / step());
      if (dots.children.length !== n) dots.innerHTML = Array.from({ length: n }, (_, i) => `<button aria-label="Go to position ${i + 1}" data-i="${i}"></button>`).join('');
      [...dots.children].forEach((b, i) => b.classList.toggle('on', i === at));
    }
    const p = $('.pic,figure', t); if (p) s.style.setProperty('--mid', p.offsetHeight / 2 + 'px');
  }
  if (dots) dots.onclick = e => { const i = e.target.dataset.i; if (i) t.scrollTo({ left: i * step(), behavior: calm ? 'auto' : 'smooth' }); };
  t.addEventListener('scroll', sync, { passive: true });
  new ResizeObserver(sync).observe(t);
});

/* ---------- Scroll scenes ---------- */
class Scene {
  constructor(id, opt) {
    this.c = $(id); this.g = this.c.getContext('2d', { alpha: false }); this.box = this.c.closest('.scene');
    Object.assign(this, opt); this.v = 0; this.dirty = true; this.top = 0; this.run = 1; this.len = 1;
    new ResizeObserver(() => this.size()).observe(this.c);
  }
  size() {
    this.w = this.c.clientWidth; this.h = this.c.clientHeight; if (!this.w) return;
    /* never draw more pixels than the pictures hold */
    const s = this.fit(0).s, d = clamp(1.2 / s, 1, Math.min(devicePixelRatio || 1, 2));
    this.c.width = this.w * d; this.c.height = this.h * d; this.d = d; this.dirty = true; this.measure();
  }
  measure() { const t = this.box.offsetTop, H = this.box.offsetHeight; this.top = t; this.len = H; this.run = Math.max(1, H - (this.h || innerHeight)); }
  progress() { return clamp((scrollY - this.top) / this.run); }
  near() { return scrollY > this.top - innerHeight * 1.2 && scrollY < this.top + this.len + innerHeight * .2; }
  async add(key, src, W) { try { this[key] = await load(src, W); this.dirty = true; } catch {} }
  /* Fit the 16:9 picture: fill the screen on laptops, frame the cake on phones */
  fit(p) {
    const { W, H } = this, cover = Math.max(this.w / W, this.h / H);
    this.tall = this.w / this.h < 1;
    if (!this.tall) return { s: cover, x: (this.w - W * cover) * this.fx, y: (this.h - H * cover) * .6 };
    const s = Math.min(cover, this.w / lerp(this.focus[0], this.focus[1], p));
    return { s, x: clamp(this.w / 2 - this.cx * W * s, this.w - W * s, 0), y: this.h * this.foot - H * this.base * s };
  }
  /* On phones the picture melts into the background colour above and below */
  melt(f) {
    if (!this.tall) return;
    const g = this.g, h = this.H * f.s, fade = (y0, y1) => {
      const k = g.createLinearGradient(0, y0, 0, y1); k.addColorStop(0, `rgb(${this.bg})`); k.addColorStop(1, `rgba(${this.bg},0)`); return k;
    };
    if (f.y > 0) { g.fillStyle = fade(f.y - 1, f.y + h * .3); g.fillRect(0, f.y - 2, this.w, h * .3 + 2); }
    const b = f.y + h; if (b < this.h) { g.fillStyle = fade(b + 1, b - h * .1); g.fillRect(0, b - h * .1, this.w, h * .1 + 2); }
  }
  begin() { const g = this.g; g.setTransform(this.d, 0, 0, this.d, 0, 0); g.globalAlpha = 1; g.fillStyle = `rgb(${this.bg})`; g.fillRect(0, 0, this.w, this.h); }
}

/* Image-sequence scene */
class Sequence extends Scene {
  constructor(id, o) {
    super(id, o); this.f = new Array(o.n); this.add('back', `img/${o.name}-bg.webp`);
    /* coarse frames first, so scrolling works before everything has arrived */
    this.order = []; const got = new Set();
    for (const st of [16, 8, 4, 2, 1]) for (let i = 0; i < o.n; i += st) if (!got.has(i)) { got.add(i); this.order.push(i); }
    if (o.lazy) new IntersectionObserver((e, ob) => { if (e[0].isIntersecting) { ob.disconnect(); this.start(); } }, { rootMargin: '250% 0px' }).observe(this.box);
  }
  start() {
    if (this.going) return this.going;
    let k = 0; const W = small ? Math.round(this.crop[2] * .7) : 0;
    const nxt = async () => { while (k < this.order.length) { const i = this.order[k++]; try { this.f[i] = await load(`img/${this.name}-${String(i).padStart(2, '0')}.webp`, W); if (Math.abs(i - this.v) < 17) this.dirty = true; } catch {} } };
    return this.going = Promise.all(Array.from({ length: 6 }, nxt));
  }
  get(i) { for (let d = 0; d < this.n; d++) { if (this.f[i - d]) return this.f[i - d]; if (this.f[i + d]) return this.f[i + d]; } }
  tick(now, dt) {
    const goal = 2 * Math.round(clamp(this.progress() / this.end) * (this.n - 1) / 2), d = goal - this.v;
    if (Math.abs(d) > .02) { this.v += calm ? d : d * (1 - Math.exp(-dt / 85)); this.dirty = true; } else if (d) { this.v = goal; this.dirty = true; }
    if (!this.dirty || !this.w) return; this.dirty = false;
    const g = this.g, f = this.fit(this.v / (this.n - 1)), i = Math.floor(this.v), k = this.v - i, [cx, cy, cw, ch] = this.crop;
    this.begin();
    if (this.back) g.drawImage(this.back, f.x, f.y, this.W * f.s, this.H * f.s);
    const put = (im, a) => { if (!im) return; g.globalAlpha = a; g.drawImage(im, f.x + cx * f.s, f.y + cy * f.s, cw * f.s, ch * f.s); };
    const A = this.get(i), B = k > .02 && i + 1 < this.n && this.get(i + 1);
    put(A, 1); if (B && B !== A) put(B, k);
    g.globalAlpha = 1; this.melt(f);
  }
}

/* Golden ring scene: background, ring behind, cake, ring in front */
class Ring extends Scene {
  constructor(id, o) {
    super(id, o);
    this.add('back', 'img/exp-bg.webp'); this.add('cake', 'img/exp-cake.webp');
    this.bits = [1, 2, 3, 4, 5, 6, 2, 5].map((n, i) => ({ n, a: i / 8 * 6.283, r: 1 + (i % 3 - 1) * .07, z: [.0, -.05, .04, .02, -.06, .05, .03, -.03][i], s: [1, .86, .62, .8, .7, .62, .78, .6][i], w: i % 2 ? 1 : -1 }));
    for (const n of new Set(this.bits.map(b => b.n))) load(`img/s${n}.webp`, 220).then(im => this.bits.forEach(b => { if (b.n === n) b.im = im; }), () => {});
  }
  at(a, r = 1) { return { x: Math.cos(a) * 322 * r, y: Math.sin(a) * 72 * r - Math.cos(a) * 62, z: Math.sin(a) }; }
  tick(now, dt) {
    const p = this.progress(); this.v += (p - this.v) * (calm ? 1 : 1 - Math.exp(-dt / 120));
    if (!this.w) return;
    const g = this.g, f = this.fit(0), t = calm ? 0 : now / 1000, v = this.v;
    this.begin();
    const full = im => im && g.drawImage(im, f.x, f.y, this.W * f.s, this.H * f.s);
    full(this.back);
    const ox = f.x + this.ring[0] * f.s, oy = f.y + this.ring[1] * f.s;
    const len = ease(clamp(v / .55)) * 5.9, head = 2.6 + v * 7.5 + t * .12, show = clamp((v - .06) / .3);
    const half = front => {
      g.save(); g.translate(ox, oy); g.scale(f.s, f.s); g.globalCompositeOperation = 'lighter';
      const N = 72;
      for (const [w, a] of [[16, .09], [7, .2], [3, 1]]) {
        g.lineWidth = w;
        for (let i = 0; i < N; i++) {
          const q = head - len * i / N, m = this.at(q - len / N / 2); if ((m.z > 0) !== front) continue;
          const A = this.at(q), B = this.at(q - len / N * 1.03);
          g.strokeStyle = `rgba(255,${205 - i * .5 | 0},${128 - i * .7 | 0},${a * (1 - i / N) ** .7})`;
          g.beginPath(); g.moveTo(A.x, A.y); g.lineTo(B.x, B.y); g.stroke();
        }
      }
      g.globalCompositeOperation = 'source-over';
      for (const b of this.bits) {
        const q = b.a + v * 4.2 + t * .1, o = this.at(q, b.r); if ((o.z > 0) !== front || !b.im) continue;
        const k = ease(clamp(show * 1.6 - b.a / 6.283 * .6)), z = 185 * b.s * (.84 + .2 * o.z) * k; if (z < 2) continue;
        g.save(); g.globalAlpha = k; g.translate(o.x, o.y + b.z * 400 + Math.sin(t * .9 + b.a * 3) * 4); g.rotate(b.w * (v * 3 + t * .15) + b.a); g.drawImage(b.im, -z / 2, -z / 2, z, z); g.restore();
      }
      g.restore();
    };
    half(false); full(this.cake); half(true); this.melt(f);
  }
}

/* fx: which side to keep if the picture is cropped. focus, cx, base, foot: phone framing */
const scenes = [
  new Sequence('#heroCanvas',  { name: 'hero',  n: 71, W: 1600, H: 900, crop: [528, 0, 912, 774], end: .9, fx: .7, cx: .615, focus: [640, 890], base: .94, foot: .93, bg: '19,10,5' }),
  new Sequence('#craftCanvas', { name: 'craft', n: 24, W: 1440, H: 810, crop: [288, 0, 1065, 810], end: .88, fx: .6, cx: .56, focus: [860, 860], base: 1, foot: 1, bg: '40,22,15', lazy: true }),
  new Ring('#ringCanvas', { W: 1600, H: 900, ring: [832, 520], fx: .5, cx: .52, focus: [740, 740], base: 1, foot: 1, bg: '30,18,11' })
];

/* ---------- Navigation ---------- */
const nav = $('#nav'), dark = $$('[data-dark]'), links = $$('#menu a'), spots = links.map(a => $(a.getAttribute('href')));
let zones = [], tops = [], light, here;
function measure() {
  scenes.forEach(s => s.measure());
  zones = dark.map(s => [s.offsetTop, s.offsetTop + s.offsetHeight]); tops = spots.map(s => s.offsetTop); navState();
}
function navState() {
  const y = scrollY + 36, on = !zones.some(([a, b]) => a <= y && b > y), mid = scrollY + innerHeight * .5, at = tops.filter(t => t < mid).length - 1;
  if (on !== light) nav.classList.toggle('onlight', light = on);
  if (at !== here) { here = at; links.forEach((a, i) => a.classList.toggle('on', i === at)); }
}
const burger = $('#burger'), menu = o => { nav.classList.toggle('open', o); burger.setAttribute('aria-expanded', o); };
burger.onclick = () => menu(!nav.classList.contains('open'));
$('#menu').onclick = () => menu(false);

let last = 0;
function loop(now) {
  const dt = Math.min(64, now - last); last = now;
  for (const s of scenes) if (s.near()) s.tick(now, dt);
  requestAnimationFrame(loop);
}
new ResizeObserver(measure).observe(document.body); measure();
requestAnimationFrame(loop);
addEventListener('scroll', navState, { passive: true });
/* the opening cake first, the second cake once that is done */
scenes[0].start().then(() => scenes[1].start());

/* ---------- Reveal on scroll ---------- */
const seen = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); seen.unobserve(e.target); } }), { threshold: .12 });
$$('.rise').forEach(e => seen.observe(e));

/* ---------- Cake details, search, help ---------- */
const box = $('#cakeBox'), find = $('#searchBox'), fab = $('#fab'), help = $('#help');
function openCake(i) {
  const c = CAKES[i]; $('#cImg').src = `img/${c.img}.webp`; $('#cImg').alt = c.name;
  $('#cName').textContent = c.name; $('#cText').textContent = c.text; $('#cMeta').textContent = `Serves ${c.serves}. From ${c.price}.`;
  if (find.open) find.close(); box.showModal();
}
document.addEventListener('click', e => { const b = e.target.closest('[data-cake]'); if (b) openCake(+b.dataset.cake); });
$$('dialog').forEach(d => d.addEventListener('click', e => { if (e.target === d || e.target.closest('.x,a')) d.close(); }));
function list() {
  const q = $('#q').value.trim().toLowerCase(), hit = CAKES.map((c, i) => [c, i]).filter(([c]) => (c.name + c.line + c.text).toLowerCase().includes(q)).slice(0, 5);
  $('#found').innerHTML = hit.length ? hit.map(([c, i]) => `<button data-cake="${i}"><img src="img/${c.img}.webp" alt=""><span>${c.name}</span></button>`).join('') : '<p>No cake matches that. Try chocolate or berry.</p>';
}
$('#searchBtn').onclick = () => { menu(false); $('#q').value = ''; list(); find.showModal(); };
$('#q').oninput = list;
const toggleHelp = o => { help.hidden = !o; fab.setAttribute('aria-expanded', o); };
fab.onclick = () => toggleHelp(help.hidden); help.onclick = () => toggleHelp(false);
