'use strict';

/* ---------- Your WhatsApp number, digits only with country code, for example '923001234567' ---------- */
const WHATSAPP = '';

/* ---------- Cakes and cookies: edit names, text and prices here ---------- */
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
  { img: 'p10', name: 'Caramel Slice',        line: 'Rs 850',    text: 'One generous slice: cocoa sponge, caramel cream and pistachio.', serves: '1', price: 'Rs 850' },
  { img: 'c1', cookie: 1, name: 'Classic Chunk',    line: 'Brown butter, dark chunks',      text: 'Brown butter dough with dark chocolate chunks. Crisp at the edge, soft in the middle.', price: 'Rs 1,500' },
  { img: 'c2', cookie: 1, name: 'Double Chocolate', line: 'Cocoa dough, white chocolate',   text: 'Deep cocoa dough with white chocolate pieces that stay creamy after baking.', price: 'Rs 1,700' },
  { img: 'c6', cookie: 1, name: "S'more Stack",     line: 'Marshmallow, milk chocolate',    text: 'Two cookies around toasted marshmallow and a thick square of milk chocolate.', price: 'Rs 2,400' },
  { img: 'c3', cookie: 1, name: 'Red Velvet',       line: 'Red cocoa, white chocolate',     text: 'Soft red velvet dough with a hint of cocoa and white chocolate pieces.', price: 'Rs 1,800' },
  { img: 'c4', cookie: 1, name: 'Pistachio',        line: 'Pistachio dough, white chocolate', text: 'Ground pistachio dough with white chocolate, lightly salted on top.', price: 'Rs 2,100' },
  { img: 'c5', cookie: 1, name: 'Salted Caramel',   line: 'Caramel pieces, sea salt',       text: 'Golden dough with chewy caramel pieces and a pinch of sea salt.', price: 'Rs 1,900' }
];

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, t) => a + (b - a) * t;
const ease = t => t * t * (3 - 2 * t);
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;

/* Pictures are downloaded and decoded off the main thread, so scrolling never waits for them */
const small = Math.min(screen.width, screen.height) < 700 || (navigator.deviceMemory || 8) <= 4;
const web = location.protocol !== 'file:' && !!self.createImageBitmap;
async function decode(b, W) {
  if (W) try { return await createImageBitmap(b, { resizeWidth: W, resizeQuality: 'medium' }); } catch { /* older browsers cannot resize here */ }
  return createImageBitmap(b);
}
async function fetchBlob(src) { const r = await fetch(src); if (!r.ok) throw r.status; return r.blob(); }
async function load(src, W = 0) {
  if (web) try { return await decode(await fetchBlob(src), W); } catch { /* fall through to a normal image */ }
  const i = new Image(); i.src = src; await i.decode(); return i;
}

/* ---------- Cards ---------- */
const pic = c => `<img src="img/${c.img}.webp" alt="${c.name}" loading="lazy" width="640" height="689">`;
const card = (c, dark) => `<article><div class="pic">${pic(c)}</div><div class="txt"><h3>${c.name}</h3><p>${c.line}</p><button class="btn${dark ? ' black' : ''}" data-cake="${CAKES.indexOf(c)}">Read more</button></div></article>`;
$('#cards').innerHTML = CAKES.slice(0, 6).map((c, i) => card(c, i === 2)).join('');
$('#cookieCards').innerHTML = CAKES.filter(c => c.cookie).map((c, i) => card(c, i === 2)).join('');
$('#plain').innerHTML = CAKES.slice(6, 10).concat(CAKES.slice(4, 6)).map(c =>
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
    this.c = $(id); this.g = this.c.getContext('2d', { alpha: !!opt.clear }); this.box = this.c.closest('.scene,.bake');
    Object.assign(this, opt); this.v = 0; this.dirty = true; this.top = 0; this.run = 1; this.len = 1;
    new ResizeObserver(() => this.size()).observe(this.c);
  }
  size() {
    this.w = this.c.clientWidth; this.h = this.c.clientHeight; if (!this.w) return;
    /* never draw more pixels than the pictures hold */
    const s = this.fit(0).s, d = clamp(1.2 / s, 1, Math.min(devicePixelRatio || 1, 2));
    this.c.width = this.w * d; this.c.height = this.h * d; this.d = d; this.dirty = true; this.measure();
  }
  measure() { const r = this.box.getBoundingClientRect(), t = r.top + scrollY, H = r.height; this.top = t; this.len = H; this.run = Math.max(1, H - (this.h || innerHeight)); }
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
    super(id, o); this.f = new Array(o.n); if (!o.clear) this.add('back', `img/${o.name}-bg.webp`);
    /* coarse frames first, so scrolling works before everything has arrived */
    this.order = []; const got = new Set();
    for (const st of [16, 8, 4, 2, 1]) for (let i = 0; i < o.n; i += st) if (!got.has(i)) { got.add(i); this.order.push(i); }
  }
  /* Download once and keep the small files; unpack them only while the scene is close, to save memory */
  start() {
    if (this.going) return this.going;
    this.blob = []; const src = i => `img/${this.file || this.name + '-'}${String(i).padStart(2, '0')}.webp`;
    return this.going = this.pool(6, async i => { if (web) this.blob[i] = await fetchBlob(src(i)); else this.f[i] = await load(src(i)); if (this.live) await this.open(i); });
  }
  pool(n, job) { let k = 0; const nxt = async () => { while (k < this.order.length) { try { await job(this.order[k++]); } catch {} } }; return Promise.all(Array.from({ length: n }, nxt)); }
  async open(i) {
    if (this.f[i] || !this.blob?.[i]) return;
    const im = await decode(this.blob[i], small ? Math.round(this.crop[2] * .7) : 0);
    if (!this.live || this.f[i]) return im.close(); this.f[i] = im; if (Math.abs(i - this.v) < 17) this.dirty = true;
  }
  wake() {
    const far = innerHeight * 3, on = scrollY > this.top - far - innerHeight && scrollY < this.top + this.len + far;
    if (on === !!this.live) return; this.live = on;
    if (on) { this.start(); this.pool(4, i => this.open(i)); } else if (web) { this.f.forEach(b => b?.close?.()); this.f = new Array(this.n); }
  }
  get(i) { for (let d = 0; d < this.n; d++) { if (this.f[i - d]) return this.f[i - d]; if (this.f[i + d]) return this.f[i + d]; } }
  goal() { return 2 * Math.round(clamp(this.progress() / this.end) * (this.n - 1) / 2); }
  tick(now, dt) {
    const goal = this.goal(), d = goal - this.v;
    if (Math.abs(d) > .02) { this.v += calm ? d : d * (1 - Math.exp(-dt / 85)); this.dirty = true; } else if (d) { this.v = goal; this.dirty = true; }
    if (!this.dirty || !this.w) return; this.dirty = false; this.draw();
  }
  draw() {
    const g = this.g, f = this.fit(this.v / (this.n - 1)), i = Math.floor(this.v), k = this.v - i, [cx, cy, cw, ch] = this.crop;
    this.begin();
    if (this.back) g.drawImage(this.back, f.x, f.y, this.W * f.s, this.H * f.s);
    const put = (im, a) => { if (!im) return; g.globalAlpha = a; g.drawImage(im, f.x + cx * f.s, f.y + cy * f.s, cw * f.s, ch * f.s); };
    const A = this.get(i), B = k > .02 && i + 1 < this.n && this.get(i + 1);
    put(A, 1); if (B && B !== A) put(B, k);
    g.globalAlpha = 1; this.melt(f);
  }
}

/* Cookie that builds itself: transparent frames over coloured bands that scroll past behind it */
class Bake extends Sequence {
  constructor(id, o) { super(id, o); this.bands = $$('.band', this.box); this.texts = this.bands.map(b => $('.say', b)); this.back = null; }
  fit() { return { s: this.w / this.W, x: 0, y: 0 }; }
  /* scroll position -> moment in the animation, so each piece lands when its band is in place */
  goal() {
    const p = this.progress(), K = [[0, 0], [.07, .06], [.23, .385], [.31, .4], [.48, .575], [.55, .6], [.73, .83], [.96, 1], [1, 1]];
    let i = 1; while (i < K.length - 1 && p > K[i][0]) i++;
    const [a, x] = K[i - 1], [b, y] = K[i]; return Math.round(lerp(x, y, clamp((p - a) / (b - a))) * (this.n - 1));
  }
  tick(now, dt) {
    const y = scrollY - this.top, H = innerHeight;
    if (y !== this.y) { this.y = y; const step = this.len / this.bands.length; this.texts.forEach((t, i) => { const d = (y - i * step) / H, o = clamp(d < 0 ? 1 + d * 1.7 : 1 - (d - (step / H - 1)) * 2.4); if (t.o !== o) t.style.opacity = t.o = o; }); }
    super.tick(now, dt);
  }
  draw() {
    const g = this.g, i = Math.floor(this.v), k = this.v - i, A = this.get(i), B = k > .02 && i + 1 < this.n && this.get(i + 1);
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, this.c.width, this.c.height);
    const put = (im, a) => { g.globalAlpha = a; g.drawImage(im, 0, 0, this.c.width, this.c.height); };
    /* add the two neighbours together so the cookie never turns see-through between frames */
    if (A && B && A !== B) { put(A, 1 - k); g.globalCompositeOperation = 'lighter'; put(B, k); g.globalCompositeOperation = 'source-over'; } else if (A) put(A, 1);
    g.globalAlpha = 1;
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
  new Sequence('#craftCanvas', { name: 'craft', file: 'k-', n: 47, W: 1440, H: 810, crop: [288, 0, 1065, 810], end: .88, fx: .6, cx: .56, focus: [860, 860], base: 1, foot: 1, bg: '40,22,15' }),
  new Bake('#bakeCanvas', { name: 'bake', n: 73, W: 760, H: 760, crop: [0, 0, 760, 760], clear: true }),
  new Ring('#ringCanvas', { W: 1600, H: 900, ring: [832, 520], fx: .5, cx: .52, focus: [740, 740], base: 1, foot: 1, bg: '30,18,11' })
];

/* ---------- Navigation ---------- */
const nav = $('#nav'), dark = $$('[data-dark]'), links = $$('#menu a'), spots = links.map(a => $(a.getAttribute('href')));
let zones = [], tops = [], light, here, plain;
function measure() {
  scenes.forEach(s => s.measure());
  const at = s => s.getBoundingClientRect().top + scrollY;
  zones = dark.map(s => [at(s), at(s) + s.offsetHeight, s.classList.contains('band')]); tops = spots.map(at); navState();
}
function navState() {
  const y = scrollY + 36, on = !zones.some(([a, b]) => a <= y && b > y), mid = scrollY + innerHeight * .5, at = tops.filter(t => t < mid).length - 1;
  if (on !== light) nav.classList.toggle('onlight', light = on);
  const soft = zones.some(([a, b, flat]) => flat && a <= y && b > y); if (soft !== plain) nav.classList.toggle('soft', plain = soft);
  if (at !== here) { here = at; links.forEach((a, i) => a.classList.toggle('on', i === at)); }
}
const burger = $('#burger'), menu = o => { nav.classList.toggle('open', o); burger.setAttribute('aria-expanded', o); };
burger.onclick = () => menu(!nav.classList.contains('open'));
$('#menu').onclick = () => menu(false);

let last = 0, beat = 0;
function loop(now) {
  const dt = Math.min(64, now - last); last = now;
  if (beat++ % 12 === 0) for (const s of scenes) s.wake?.();
  for (const s of scenes) if (s.near()) s.tick(now, dt);
  requestAnimationFrame(loop);
}
new ResizeObserver(measure).observe(document.body); measure();
requestAnimationFrame(loop);
addEventListener('scroll', navState, { passive: true });
/* the opening cake first, then the next scenes in order */
scenes.forEach(s => s.wake?.());
scenes[0].start().then(() => scenes[1].start()).then(() => scenes[2].start());

/* ---------- Reveal on scroll ---------- */
const seen = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); seen.unobserve(e.target); } }), { threshold: .12 });
$$('.rise').forEach(e => seen.observe(e));

/* ---------- Details, order list, search, help ---------- */
const box = $('#cakeBox'), find = $('#searchBox'), fab = $('#fab'), help = $('#help');
function openCake(i) {
  const c = CAKES[i]; $('#cImg').src = `img/${c.img}.webp`; $('#cImg').alt = c.name;
  $('#cName').textContent = c.name; $('#cText').textContent = c.text; $('#cMeta').textContent = c.cookie ? `Box of 6. ${c.price}.` : `Serves ${c.serves}. From ${c.price}.`; $('#cAdd').dataset.add = i;
  if (find.open) find.close(); box.showModal();
}
document.addEventListener('click', e => { const b = e.target.closest('[data-cake]'); if (b) openCake(+b.dataset.cake); });
$$('dialog').forEach(d => d.addEventListener('click', e => { if (e.target === d || e.target.closest('.x,a')) d.close(); }));
const KEY = 'cavelle-order', bag = $('#bagBox'); let order = {};
try { order = JSON.parse(localStorage.getItem(KEY)) || {}; } catch {}
const cost = c => +c.price.replace(/\D/g, ''), rs = n => 'Rs ' + n.toLocaleString('en-US');
const rows = () => Object.entries(order).filter(([i, n]) => CAKES[i] && n > 0).map(([i, n]) => ({ i, n, c: CAKES[i] }));
function showOrder() {
  const r = rows(), sum = r.reduce((t, x) => t + x.n * cost(x.c), 0), count = r.reduce((t, x) => t + x.n, 0);
  $('#bagCount').textContent = count || ''; $('#bagBtn').setAttribute('aria-label', `Your order, ${count} items`);
  $('#bagList').innerHTML = r.length ? r.map(({ i, n, c }) => `<li><img src="img/${c.img}.webp" alt=""><div><b>${c.name}</b><span>${c.cookie ? 'Box of 6, ' : ''}${rs(cost(c))}</span></div><div class="qty"><button data-less="${i}" aria-label="One less ${c.name}">&minus;</button><span>${n}</span><button data-more="${i}" aria-label="One more ${c.name}">+</button></div></li>`).join('') : '<li class="none">Your order is empty. Add a cake or a box of cookies.</li>';
  $('#bagSum').textContent = rs(sum); $('#bagEnd').hidden = !r.length;
  const text = 'Hello, I would like to order:\n' + r.map(x => `${x.n} x ${x.c.name} (${rs(x.n * cost(x.c))})`).join('\n') + `\nTotal: ${rs(sum)}`;
  const send = $('#bagSend'); send.textContent = WHATSAPP ? 'Send on WhatsApp' : 'Copy order'; send.dataset.text = text;
  try { localStorage.setItem(KEY, JSON.stringify(order)); } catch {}
}
const change = (i, d) => { order[i] = Math.max(0, Math.min(99, (order[i] || 0) + d)); if (!order[i]) delete order[i]; showOrder(); };
document.addEventListener('click', e => {
  const t = e.target.closest('[data-add],[data-more],[data-less]'); if (!t) return; const d = t.dataset;
  if (d.add) { change(d.add, 1); if (box.open) box.close(); if (!bag.open) bag.showModal(); } else change(d.more || d.less, d.more ? 1 : -1);
});
$('#bagBtn').onclick = () => { menu(false); showOrder(); bag.showModal(); };
$('#bagSend').onclick = async e => {
  const b = e.currentTarget, t = b.dataset.text;
  if (WHATSAPP) { const a = document.createElement('a'); a.href = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(t)}`; a.target = '_blank'; a.rel = 'noopener'; a.click(); return; }
  try { await navigator.clipboard.writeText(t); b.textContent = 'Copied'; } catch { b.textContent = 'Could not copy'; }
};
showOrder();
function list() {
  const q = $('#q').value.trim().toLowerCase(), hit = CAKES.map((c, i) => [c, i]).filter(([c]) => (c.name + c.line + c.text).toLowerCase().includes(q)).slice(0, 5);
  $('#found').innerHTML = hit.length ? hit.map(([c, i]) => `<button data-cake="${i}"><img src="img/${c.img}.webp" alt=""><span>${c.name}</span></button>`).join('') : '<p>Nothing matches that. Try chocolate, berry or pistachio.</p>';
}
$('#searchBtn').onclick = () => { menu(false); $('#q').value = ''; list(); find.showModal(); };
$('#q').oninput = list;
const toggleHelp = o => { help.hidden = !o; fab.setAttribute('aria-expanded', o); };
fab.onclick = () => toggleHelp(help.hidden); help.onclick = () => toggleHelp(false);
