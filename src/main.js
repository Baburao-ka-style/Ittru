import 'lenis/dist/lenis.css';
import './style.css';
import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { menu } from './menu-data.js';

gsap.registerPlugin(ScrollTrigger, SplitText);

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
const isMobile = () => window.innerWidth <= 760;

/* ==========================================================
   Smooth scroll
   ========================================================== */
let lenis = null;
if (!reduce) {
  lenis = new Lenis({ lerp: 0.09, wheelMultiplier: 1, smoothWheel: true });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
  lenis.stop();
}
const scrollTo = (target) => {
  if (lenis) lenis.scrollTo(target, { offset: 0, duration: 1.6 });
  else document.querySelector(target)?.scrollIntoView({ behavior: 'smooth' });
};
$$('a[href^="#"]').forEach((a) => a.addEventListener('click', (e) => {
  const id = a.getAttribute('href');
  if (id.length < 2 || !$(id)) return;
  e.preventDefault();
  closeDrawer();
  scrollTo(id);
}));

/* ==========================================================
   Intro — preload, then the doors swing open
   ========================================================== */
function preload(srcs) {
  return new Promise((resolve) => {
    let done = 0;
    const counter = { v: 0 };
    const out = $('#introCount');
    const bump = () => {
      done++;
      gsap.to(counter, { v: Math.round((done / srcs.length) * 100), duration: .4, onUpdate: () => { out.textContent = Math.round(counter.v); } });
      if (done === srcs.length) setTimeout(resolve, 450);
    };
    srcs.forEach((s) => { const i = new Image(); i.onload = i.onerror = bump; i.src = s; });
  });
}

async function intro() {
  const fontsReady = document.fonts ? document.fonts.ready : Promise.resolve();
  if (reduce || new URLSearchParams(location.search).has('skip')) {
    await fontsReady;
    lenis?.start();
    $('#intro').remove();
    document.body.classList.remove('is-loading');
    heroIn();
    return;
  }
  gsap.set('.intro__door', { rotateY: 0 });
  gsap.from('.intro__portal', { scale: .92, opacity: 0, duration: 1.2, ease: 'power3.out' });
  gsap.to('.intro__sign', { opacity: 1, duration: 1.2, delay: .4 });
  gsap.fromTo('.intro__lamp span', { opacity: 0 }, { opacity: 1, duration: .12, repeat: 4, yoyo: true, delay: .3, stagger: .15 });

  const min = new Promise((r) => setTimeout(r, 1400));
  await Promise.all([fontsReady, min, preload(['/images/lounge.webp', '/images/window-seats-sm.webp', '/images/cappuccino-sm.webp', '/images/facade.webp'])]);

  const tl = gsap.timeline({
    onComplete: () => { $('#intro').remove(); },
  });
  tl.to('.intro__meta', { opacity: 0, duration: .4 })
    .to('.intro__door--l', { rotateY: -112, duration: 1.6, ease: 'power3.inOut' }, '<')
    .to('.intro__door--r', { rotateY: 112, duration: 1.6, ease: 'power3.inOut' }, '<')
    .to('.intro__glow', { opacity: 1, filter: 'brightness(1.4)', duration: 1.2 }, '<.2')
    .to('.intro__wall', { scale: 4.2, duration: 1.6, ease: 'power3.in' }, '-=.75')
    .to('.intro', { opacity: 0, duration: .6, ease: 'power1.out' }, '-=.45')
    .add(() => { document.body.classList.remove('is-loading'); lenis?.start(); heroIn(); }, '-=.7');
}

function heroIn() {
  const tl = gsap.timeline({ defaults: { ease: 'power4.out' } });
  tl.from('.hero__arch', { clipPath: 'inset(100% 0 0 0 round 999px 999px 0 0)', duration: 1.6 })
    .from('.hero__arch img', { scale: 1.8, duration: 2.2 }, '<')
    .from('.hero__title .line > span', { yPercent: 110, duration: 1.3, stagger: .12 }, '<.3')
    .from('.hero__eyebrow span', { opacity: 0, y: 14, stagger: .06, duration: .8 }, '<.2')
    .from('.hero__ghost text', { strokeDashoffset: 2400, duration: 2.6, ease: 'power2.inOut' }, '<')
    .from(['.hero__side', '.badge', '.hero__scroll'], { opacity: 0, y: 20, duration: 1, stagger: .1 }, '<.4');
}

/* ==========================================================
   Cursor + magnetic
   ========================================================== */
if (finePointer && !reduce) {
  const cursor = $('.cursor'), dot = $('.cursor__dot'), ring = $('.cursor__ring'), label = $('.cursor__label');
  const dx = gsap.quickTo(dot, 'x', { duration: .1 }), dy = gsap.quickTo(dot, 'y', { duration: .1 });
  const rx = gsap.quickTo(ring, 'x', { duration: .45, ease: 'power3' }), ry = gsap.quickTo(ring, 'y', { duration: .45, ease: 'power3' });
  window.addEventListener('pointermove', (e) => { dx(e.clientX); dy(e.clientY); rx(e.clientX); ry(e.clientY); });
  document.addEventListener('pointerover', (e) => {
    const el = e.target.closest('a, button, [data-cursor], .frame, .brews li, #cupCanvas');
    cursor.classList.toggle('is-hover', !!el);
    const txt = el?.dataset.cursor || (el?.classList.contains('frame') ? 'View' : el?.id === 'cupCanvas' ? 'Drag' : '');
    cursor.classList.toggle('is-label', !!txt);
    label.textContent = txt || '';
  });
  $$('.magnetic').forEach((el) => {
    const xTo = gsap.quickTo(el, 'x', { duration: .6, ease: 'elastic.out(1,.4)' });
    const yTo = gsap.quickTo(el, 'y', { duration: .6, ease: 'elastic.out(1,.4)' });
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      xTo((e.clientX - r.left - r.width / 2) * .35); yTo((e.clientY - r.top - r.height / 2) * .35);
    });
    el.addEventListener('pointerleave', () => { xTo(0); yTo(0); });
  });
}

/* ==========================================================
   Nav: hide on scroll, solid background, live open status
   ========================================================== */
const nav = $('#nav');
let lastY = 0;
const onScrollNav = (y) => {
  nav.classList.toggle('is-solid', y > window.innerHeight * .6);
  nav.classList.toggle('is-hidden', y > lastY && y > window.innerHeight && !$('#drawer').classList.contains('is-open'));
  lastY = y;
};
if (lenis) lenis.on('scroll', ({ scroll }) => onScrollNav(scroll));
else window.addEventListener('scroll', () => onScrollNav(window.scrollY), { passive: true });

// created last (after pinned sections exist) so positions include pin spacing
function navActive() {
  $$('main section[id]').forEach((sec) => {
    ScrollTrigger.create({
      trigger: sec, start: 'top 50%', end: 'bottom 50%',
      onToggle: ({ isActive }) => { if (isActive) $$('.nav__links a').forEach((a) => a.classList.toggle('is-active', a.getAttribute('href') === '#' + sec.id)); },
    });
  });
}

const burger = $('#burger'), drawer = $('#drawer');
function closeDrawer() { drawer.classList.remove('is-open'); burger.setAttribute('aria-expanded', 'false'); drawer.setAttribute('aria-hidden', 'true'); }
burger.addEventListener('click', () => {
  const open = !drawer.classList.contains('is-open');
  drawer.classList.toggle('is-open', open);
  burger.setAttribute('aria-expanded', String(open));
  drawer.setAttribute('aria-hidden', String(!open));
  if (open) gsap.from('.drawer nav a', { y: 60, opacity: 0, stagger: .06, duration: .9, ease: 'power3.out', delay: .2 });
});

// Itrru keeps 11:00–23:30 IST daily
function istNow() {
  const now = new Date();
  return new Date(now.getTime() + (now.getTimezoneOffset() + 330) * 60000);
}
function updateStatus() {
  const d = istNow(), m = d.getHours() * 60 + d.getMinutes();
  const open = m >= 660 && m < 1410;
  const el = $('#status');
  el.classList.toggle('is-open', open); el.classList.toggle('is-closed', !open);
  let txt;
  if (open) txt = m >= 1350 ? `Closing soon · last orders` : 'Open now · till 11:30 pm';
  else txt = m < 660 ? 'Opens at 11 am today' : 'Closed · opens 11 am';
  el.querySelector('span').textContent = txt;
}
updateStatus(); setInterval(updateStatus, 60000);

/* ==========================================================
   HERO — arch opens to full screen
   ========================================================== */
function heroScroll() {
  if (reduce) return;
  const ghost = $('.hero__ghost text');
  ghost.style.strokeDasharray = 2400;
  const tl = gsap.timeline({
    scrollTrigger: { trigger: '#hero', start: 'top top', end: 'bottom bottom', scrub: 1 },
    defaults: { ease: 'none' },
  });
  tl.to('.hero__arch', { width: '100vw', height: '100vh', borderRadius: 0, boxShadow: '0 0 0 0 rgba(0,0,0,0)', duration: 1 }, 0)
    .to('.hero__arch img', { scale: 1, duration: 1 }, 0)
    .to('.hero__archShade', { opacity: 1, duration: .6 }, .4)
    .to('.hero__title .line--a', { xPercent: -30, opacity: 0, duration: .5 }, 0)
    .to('.hero__title .line--b', { xPercent: 30, opacity: 0, duration: .5 }, 0)
    .to(['.hero__eyebrow', '.hero__side', '.hero__scroll', '.hero__ghost'], { opacity: 0, duration: .3 }, 0)
    .to('.badge', { scale: .4, opacity: 0, rotate: 90, duration: .4 }, 0)
    .to('.hero__reveal', { opacity: 1, y: 0, duration: .3 }, .75)
    .from('.hero__reveal h2', { y: 60, duration: .35 }, .72);
}

/* ==========================================================
   Marquee with scroll velocity skew
   ========================================================== */
function marquee() {
  const track = $('.marquee__track');
  const loop = gsap.to(track, { xPercent: -50, ease: 'none', duration: 40, repeat: -1 });
  if (reduce) { loop.pause(); return; }
  let skew = 0;
  ScrollTrigger.create({
    onUpdate: (self) => {
      const v = self.getVelocity();
      loop.timeScale(1 + Math.min(Math.abs(v) / 300, 5) * (v < 0 ? -1 : 1));
      const s = gsap.utils.clamp(-8, 8, v / -300);
      if (Math.abs(s) > Math.abs(skew)) { skew = s; gsap.to(track, { skewX: skew, duration: .25, overwrite: true, onComplete: () => { skew = 0; gsap.to(track, { skewX: 0, duration: .8 }); } }); }
    },
  });
  ScrollTrigger.addEventListener('scrollEnd', () => gsap.to(loop, { timeScale: 1, duration: .8 }));
}

/* ==========================================================
   Generic reveals
   ========================================================== */
function reveals() {
  $$('.h-display').forEach((h) => {
    if (h.closest('.hero')) return;
    const split = new SplitText(h, { type: 'lines', mask: 'lines', linesClass: 'ln' });
    gsap.from(split.lines, { yPercent: 105, duration: 1.2, stagger: .1, ease: 'power4.out', scrollTrigger: { trigger: h, start: 'top 85%' } });
  });
  $$('.eyebrow').forEach((e) => {
    if (e.closest('.hero')) return;
    gsap.from(e, { opacity: 0, x: -20, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: e, start: 'top 90%' } });
  });

  // counters
  $$('[data-count]').forEach((el) => {
    const end = parseFloat(el.dataset.count), dec = +(el.dataset.dec || 0), suf = el.dataset.suffix || '';
    const o = { v: 0 };
    ScrollTrigger.create({
      trigger: el, start: 'top 90%', once: true,
      onEnter: () => gsap.to(o, { v: end, duration: 2, ease: 'power2.out', onUpdate: () => { el.textContent = (dec ? o.v.toFixed(dec) : Math.round(o.v).toLocaleString('en-IN')) + suf; } }),
    });
  });
}

/* ==========================================================
   Story — words light up as you read
   ========================================================== */
function story() {
  const split = new SplitText('#storyText', { type: 'words', wordsClass: 'w' });
  if (reduce) { gsap.set(split.words, { opacity: 1 }); return; }
  gsap.to(split.words, {
    opacity: 1, stagger: .1, ease: 'none',
    scrollTrigger: { trigger: '#storyText', start: 'top 78%', end: 'bottom 45%', scrub: true },
  });
  $$('.story__float').forEach((f) => {
    if (!isMobile()) gsap.to(f, { yPercent: parseFloat(f.dataset.speed) * 260, ease: 'none', scrollTrigger: { trigger: '.story', start: 'top bottom', end: 'bottom top', scrub: true } });
    gsap.from(f, { clipPath: 'inset(100% 0 0 0)', duration: 1.4, ease: 'power4.out', scrollTrigger: { trigger: f, start: 'top 90%' } });
  });
  gsap.from('.story__sign > *', { y: 40, opacity: 0, stagger: .15, duration: 1.2, ease: 'power3.out', scrollTrigger: { trigger: '.story__sign', start: 'top 85%' } });
  gsap.from('.facts li', { y: 40, opacity: 0, stagger: .1, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: '.facts', start: 'top 88%' } });
}

/* ==========================================================
   Spaces — horizontal scroll
   ========================================================== */
function spaces() {
  const track = $('#spacesTrack');
  if (reduce) { track.style.overflowX = 'auto'; return; }
  const dist = () => track.scrollWidth - window.innerWidth;
  const tween = gsap.to(track, {
    x: () => -dist(), ease: 'none',
    scrollTrigger: {
      trigger: '.spaces', start: 'top top', end: () => '+=' + dist(), pin: '.spaces__pin', scrub: 1, invalidateOnRefresh: true, anticipatePin: 1,
      onUpdate: (s) => gsap.set('#spacesBar', { scaleX: s.progress }),
    },
  });
  $$('.space').forEach((sp) => {
    const img = sp.querySelector('img');
    gsap.fromTo(img, { xPercent: -18 }, { xPercent: 0, ease: 'none', scrollTrigger: { trigger: sp, containerAnimation: tween, start: 'left right', end: 'right left', scrub: true } });
    gsap.from(sp.querySelector('.space__txt'), { y: 40, opacity: 0, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: sp, containerAnimation: tween, start: 'left 80%' } });
  });
}

/* ==========================================================
   The Cup (Three.js, lazy loaded)
   ========================================================== */
function cupSection() {
  const canvas = $('#cupCanvas');
  let api = null, pending = 'cappuccino';
  const load = async () => {
    try {
      const { initCup } = await import('./cup.js');
      api = initCup(canvas);
      if (pending !== 'cappuccino') api.setBrew(pending);
    } catch (err) {
      console.warn('3D cup unavailable', err);
      $('.cup__stage').innerHTML = `<img src="/images/cappuccino.webp" alt="Cappuccino at Itrru" style="width:100%;height:100%;object-fit:cover;border-radius:999px 999px 20px 20px">`;
    }
  };
  const io = new IntersectionObserver((entries) => {
    if (entries.some((e) => e.isIntersecting)) { io.disconnect(); load(); }
  }, { rootMargin: '120% 0px 120% 0px' });
  io.observe($('#cup'));
  ScrollTrigger.create({ trigger: '#cup', start: 'top bottom', end: 'bottom top', scrub: true, onUpdate: (s) => api?.setScroll(s.progress) });

  $$('#brews li').forEach((li) => {
    li.tabIndex = 0; li.setAttribute('role', 'button');
    const go = () => {
      $$('#brews li').forEach((x) => x.classList.toggle('is-active', x === li));
      pending = li.dataset.brew;
      api?.setBrew(li.dataset.brew);
    };
    li.addEventListener('click', go);
    li.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
  });
  gsap.from('#brews li', { x: 40, opacity: 0, stagger: .08, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: '#brews', start: 'top 85%' } });
}

/* ==========================================================
   Plates — stacking cards + tilt
   ========================================================== */
function plates() {
  const cards = $$('.plate');
  if (!reduce) {
    cards.forEach((card, i) => {
      const next = cards[i + 1];
      if (!next) return;
      gsap.to(card, {
        scale: .92, filter: 'brightness(.72)', ease: 'none',
        scrollTrigger: { trigger: next, start: 'top bottom', end: 'top 12%', scrub: true },
      });
    });
    cards.forEach((card) => {
      gsap.from(card.querySelectorAll('.plate__txt > *'), { y: 50, opacity: 0, stagger: .08, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: card, start: 'top 60%' } });
    });
  }
  if (finePointer && !reduce) {
    $$('.tilt').forEach((el) => {
      const img = el.querySelector('img');
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
        gsap.to(img, { rotateY: x * 8, rotateX: -y * 8, x: x * 14, y: y * 14, scale: 1.08, duration: .8, ease: 'power3.out' });
      });
      el.addEventListener('pointerleave', () => gsap.to(img, { rotateY: 0, rotateX: 0, x: 0, y: 0, scale: 1, duration: 1, ease: 'power3.out' }));
    });
  }
}

/* ==========================================================
   Menu
   ========================================================== */
function menuSection() {
  const tabsEl = $('#menuTabs'), listEl = $('#menuList'), titleEl = $('#menuTitle'), vegEl = $('#vegOnly');
  const seg = $('.seg'), pill = $('.seg__pill');
  let kind = 'food', cat = 'bites';

  const placePill = () => {
    const on = seg.querySelector('.is-on');
    pill.style.width = on.offsetWidth + 'px';
    pill.style.transform = `translateX(${on.offsetLeft - 5}px)`;
  };

  const renderTabs = () => {
    tabsEl.innerHTML = menu.filter((m) => m.kind === kind)
      .map((m) => `<button role="tab" aria-selected="${m.id === cat}" class="${m.id === cat ? 'is-on' : ''}" data-cat="${m.id}">${m.title}</button>`).join('');
    $('.vegtoggle').style.visibility = kind === 'food' ? 'visible' : 'hidden';
  };

  const renderList = (animate = true) => {
    const sec = menu.find((m) => m.id === cat);
    const veg = kind === 'food' && vegEl.checked;
    const items = sec.items.filter((it) => !veg || it.v);
    titleEl.innerHTML = `<h3>${sec.title}</h3><p>${sec.kicker}</p><span class="menu__count">${items.length} ${sec.kind === 'food' ? 'plates' : 'pours'}</span>`;
    listEl.innerHTML = items.map((it) => `
      <li class="dish ${sec.kind === 'drink' ? 'dish--drink' : ''}" ${it.img ? `data-img="${it.img}"` : ''}>
        <div class="dish__row">
          ${it.v === true ? '<span class="mk mk--v" aria-label="Vegetarian"></span>' : it.v === false ? '<span class="mk mk--n" aria-label="Non-vegetarian"></span>' : ''}
          <span class="dish__name">${it.n}${it.star ? '<span class="dish__star">Guest fav</span>' : ''}${it.img ? '<span class="dish__cam" aria-hidden="true">◉</span>' : ''}</span>
          <span class="dish__dots"></span>
          <span class="dish__price">₹${it.p.toLocaleString('en-IN')}</span>
        </div>
        <p class="dish__desc">${it.d}</p>
      </li>`).join('');
    if (animate && !reduce) {
      gsap.from(titleEl.children, { y: 30, opacity: 0, stagger: .06, duration: .8, ease: 'power3.out' });
      gsap.from(listEl.children, { y: 24, opacity: 0, stagger: .03, duration: .7, ease: 'power3.out' });
    }
  };

  const switchTo = (fn) => {
    if (reduce) { fn(); return; }
    gsap.to([listEl, titleEl], { opacity: 0, y: -10, duration: .25, onComplete: () => { fn(); gsap.set([listEl, titleEl], { opacity: 1, y: 0 }); } });
  };

  seg.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b || b.dataset.kind === kind) return;
    $$('button', seg).forEach((x) => { x.classList.toggle('is-on', x === b); x.setAttribute('aria-selected', String(x === b)); });
    placePill();
    kind = b.dataset.kind; cat = menu.find((m) => m.kind === kind).id;
    switchTo(() => { renderTabs(); renderList(); });
  });
  tabsEl.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b || b.dataset.cat === cat) return;
    cat = b.dataset.cat;
    $$('button', tabsEl).forEach((x) => { x.classList.toggle('is-on', x === b); x.setAttribute('aria-selected', String(x === b)); });
    switchTo(() => renderList());
  });
  vegEl.addEventListener('change', () => switchTo(() => renderList()));

  renderTabs(); renderList(false); placePill();
  window.addEventListener('resize', placePill);

  // hover preview that follows the pointer
  const prev = $('#menuPreview'), pimg = prev.querySelector('img');
  if (finePointer) {
    const xTo = gsap.quickTo(prev, 'x', { duration: .5, ease: 'power3' });
    const yTo = gsap.quickTo(prev, 'y', { duration: .5, ease: 'power3' });
    let curImg = null;
    listEl.addEventListener('pointermove', (e) => {
      xTo(e.clientX + 150); yTo(e.clientY - 40);
      const d = e.target.closest('.dish[data-img]');
      if (d && d.dataset.img !== curImg) {
        curImg = d.dataset.img; pimg.src = `/images/${curImg}-sm.webp`;
        gsap.to(prev, { opacity: 1, scale: 1, rotate: -4, duration: .5, ease: 'back.out(1.6)' });
      } else if (!d && curImg) {
        curImg = null; gsap.to(prev, { opacity: 0, scale: .6, rotate: -10, duration: .35 });
      }
    });
    listEl.addEventListener('pointerleave', () => { curImg = null; gsap.to(prev, { opacity: 0, scale: .6, duration: .35 }); });
  } else {
    listEl.addEventListener('click', (e) => {
      const d = e.target.closest('.dish[data-img]');
      if (d) openLightbox(`/images/${d.dataset.img}.webp`, d.querySelector('.dish__name').firstChild.textContent);
    });
  }
}

/* ==========================================================
   Gallery wall — salon hang in real 3D depth
   ========================================================== */
const WALL = [
  ['dining-bar', 2, 4, 30, 1.5, 40, 'wood', 'The salon, set for lunch'],
  ['entrance', 35, 0, 15, .667, 110, 'green', 'The green threshold'],
  ['hot-chocolate', 53.5, 5, 12, .667, 20, 'brass', 'Hot chocolate, speckled cup'],
  ['courtyard', 69, 1, 15, .667, 80, 'wood', 'Courtyard under glass'],
  ['masala-chai', 87, 7, 11, .667, 30, 'brass', 'Zaffran masala chai'],
  ['salon-1', 0, 34, 17, .667, 70, 'brass', 'Frames and walnut'],
  ['coffee-corner', 20, 37, 14, .667, 10, 'green', 'The coffee corner'],
  ['facade', 37, 36, 28, 1.5, 130, 'wood', 'Bodhale Building, Mahatma Nagar'],
  ['chefs-plate', 68, 34, 13, .667, 50, 'brass', 'From the kitchen'],
  ['green-doors', 84, 33, 15, .667, 90, 'green', 'Doors that fold open'],
  ['sticky-situation', 4, 71, 13, .667, 60, 'wood', 'Sticky Situation'],
  ['washroom', 20, 68, 15, .667, 25, 'brass', 'Even the washroom is a mood'],
  ['doorway', 39, 67, 15, .667, 100, 'wood', 'Looking in'],
  ['bar-stools', 57, 69, 14, .667, 40, 'green', 'Brass stools, cement tiles'],
  ['table-detail', 74, 72, 12, .667, 70, 'brass', 'Courtyard table'],
];
function galleryWall() {
  const inner = $('#wallInner');
  const ratio = .8; // container h / w (matches .wall__inner height)
  inner.innerHTML = WALL.map(([img, x, y, w, a, z, style, cap], i) => `
    <button class="frame frame--${style}" style="left:${x}%;top:${y}%;width:${w}%;height:${(w / (a * ratio)).toFixed(2)}%;transform:translateZ(${z}px);--bw:${style === 'brass' ? 9 : 12}px;--mat:${i % 3 === 0 ? 0 : 12}px" data-full="/images/${img}.webp" data-cap="${cap}" aria-label="View photo: ${cap}">
      <span class="frame__in"><img src="/images/${img}-sm.webp" alt="${cap}" loading="lazy" /></span>
    </button>`).join('') +
    `<span class="wall__sconce" style="left:33.4%;top:31%"></span><span class="wall__sconce" style="left:66.2%;top:64%"></span>`;

  $$('.frame', inner).forEach((f) => f.addEventListener('click', () => openLightbox(f.dataset.full, f.dataset.cap)));

  if (!reduce) {
    gsap.from('.frame', {
      opacity: 0, y: 80, rotate: () => gsap.utils.random(-6, 6), duration: 1.2, ease: 'power3.out', stagger: { each: .05, from: 'random' },
      scrollTrigger: { trigger: '#wall', start: 'top 80%' },
    });
    if (finePointer) {
      const wall = $('#wall');
      const rx = gsap.quickTo(inner, 'rotationX', { duration: 1.2, ease: 'power3' });
      const ry = gsap.quickTo(inner, 'rotationY', { duration: 1.2, ease: 'power3' });
      wall.addEventListener('pointermove', (e) => {
        if (isMobile()) return;
        const r = wall.getBoundingClientRect();
        ry(((e.clientX - r.left) / r.width - .5) * 14);
        rx(-((e.clientY - r.top) / r.height - .5) * 10);
      });
      wall.addEventListener('pointerleave', () => { rx(0); ry(0); });
    }
    gsap.fromTo(inner, { rotationX: 14 }, { rotationX: -4, ease: 'none', scrollTrigger: { trigger: '#wall', start: 'top bottom', end: 'bottom top', scrub: true } });
  }
}

/* ==========================================================
   Lightbox
   ========================================================== */
const lb = $('#lightbox');
function openLightbox(src, cap) {
  lb.querySelector('img').src = src;
  lb.querySelector('img').alt = cap;
  lb.querySelector('figcaption').textContent = cap;
  lb.classList.add('is-open'); lb.setAttribute('aria-hidden', 'false');
  lenis?.stop();
  lb.querySelector('.lightbox__close').focus();
}
function closeLightbox() { lb.classList.remove('is-open'); lb.setAttribute('aria-hidden', 'true'); lenis?.start(); }
lb.addEventListener('click', (e) => { if (e.target === lb || e.target.closest('.lightbox__close')) closeLightbox(); });
window.addEventListener('keydown', (e) => { if (e.key === 'Escape') { closeLightbox(); closeDrawer(); } });

/* ==========================================================
   Reviews
   ========================================================== */
function love() {
  if (reduce) return;
  gsap.from('.love__stars i', { scale: 0, rotate: -120, stagger: .1, duration: .8, ease: 'back.out(2)', scrollTrigger: { trigger: '.love__stars', start: 'top 85%' } });
  gsap.from('.chips li', { y: 30, opacity: 0, stagger: .05, duration: .8, ease: 'power3.out', scrollTrigger: { trigger: '.chips', start: 'top 88%' } });
}

/* ==========================================================
   Reservation ticket
   ========================================================== */
function reserve() {
  const state = { guests: 2, day: 0, time: null, seat: 'The Salon' };
  const out = $('#guests'), daysEl = $('#days'), timesEl = $('#times'), seatsEl = $('#seats'), sum = $('#summary');
  const base = istNow();
  const days = Array.from({ length: 7 }, (_, i) => { const d = new Date(base); d.setDate(d.getDate() + i); return d; });
  const fmtDay = (d, i) => i === 0 ? 'Today' : i === 1 ? 'Tomorrow' : d.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' });

  const slots = []; for (let m = 11 * 60; m <= 22 * 60 + 30; m += 30) slots.push(m);
  // after the last bookable slot, start on tomorrow
  if (base.getHours() * 60 + base.getMinutes() + 30 > slots[slots.length - 1]) state.day = 1;

  daysEl.innerHTML = days.map((d, i) => `<button type="button" data-i="${i}" class="${i === state.day ? 'is-on' : ''}"><small>${i === 0 ? 'Today' : d.toLocaleDateString('en-IN', { weekday: 'short' })}</small><b>${d.getDate()}</b></button>`).join('');

  const fmtTime = (m) => { const h = Math.floor(m / 60), mm = m % 60; return `${((h + 11) % 12) + 1}:${String(mm).padStart(2, '0')} ${h < 12 ? 'am' : 'pm'}`; };

  const renderTimes = () => {
    const nowM = base.getHours() * 60 + base.getMinutes();
    timesEl.innerHTML = slots.map((m) => {
      const past = state.day === 0 && m < nowM + 30;
      return `<button type="button" data-m="${m}" ${past ? 'disabled' : ''} class="${state.time === m ? 'is-on' : ''}">${fmtTime(m)}</button>`;
    }).join('');
    if (state.time == null || timesEl.querySelector(`[data-m="${state.time}"]`)?.disabled) {
      const first = timesEl.querySelector('button:not(:disabled)');
      const pref = timesEl.querySelector('[data-m="1200"]:not(:disabled)') || first;
      state.time = pref ? +pref.dataset.m : null;
      timesEl.querySelectorAll('button').forEach((b) => b.classList.toggle('is-on', +b.dataset.m === state.time));
    }
  };

  const renderSummary = () => {
    out.textContent = state.guests;
    if (state.time == null) { sum.innerHTML = `We're done for today, try <em>tomorrow</em>.`; return; }
    sum.innerHTML = `A table for <em>${state.guests}</em>, ${state.day < 2 ? fmtDay(days[state.day], state.day).toLowerCase() : fmtDay(days[state.day], state.day)} at <em>${fmtTime(state.time)}</em>, in ${state.seat === 'At the bar' ? 'at the bar' : 'the ' + state.seat.replace('The ', '')}.`;
    gsap.fromTo(sum, { opacity: .3 }, { opacity: 1, duration: .5 });
  };

  $$('.stepper button').forEach((b) => b.addEventListener('click', () => {
    state.guests = gsap.utils.clamp(1, 20, state.guests + +b.dataset.step);
    gsap.fromTo(out, { y: +b.dataset.step * -10, opacity: 0 }, { y: 0, opacity: 1, duration: .35 });
    renderSummary();
  }));
  daysEl.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    state.day = +b.dataset.i;
    $$('button', daysEl).forEach((x) => x.classList.toggle('is-on', x === b));
    renderTimes(); renderSummary();
  });
  timesEl.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    state.time = +b.dataset.m;
    $$('button', timesEl).forEach((x) => x.classList.toggle('is-on', x === b));
    renderSummary();
  });
  seatsEl.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    state.seat = b.textContent;
    $$('button', seatsEl).forEach((x) => x.classList.toggle('is-on', x === b));
    renderSummary();
  });
  $('#reserve').addEventListener('submit', (e) => e.preventDefault());
  renderTimes(); renderSummary();

  if (!reduce) gsap.from('.reserve__ticket', { y: 120, rotate: 4, opacity: 0, duration: 1.4, ease: 'power4.out', scrollTrigger: { trigger: '.reserve', start: 'top 85%' } });
}

/* ==========================================================
   Footer — the wordmark writes itself
   ========================================================== */
function footer() {
  const t = $('.foot__mark text');
  t.style.strokeDasharray = 2600; t.style.strokeDashoffset = 2600;
  if (reduce) { t.style.strokeDashoffset = 0; t.style.fill = 'var(--brass-hi)'; return; }
  gsap.timeline({ scrollTrigger: { trigger: '.foot', start: 'top 75%', end: 'bottom bottom', scrub: 1 } })
    .to(t, { strokeDashoffset: 0, ease: 'none', duration: 1 })
    .to(t, { fill: 'rgba(232,207,150,1)', duration: .3 }, .75);
}

/* ==========================================================
   Boot
   ========================================================== */
intro();
// Text splitting depends on final font metrics, so build scroll scenes once fonts are in (the intro covers the wait).
(document.fonts ? document.fonts.ready : Promise.resolve()).then(() => {
  heroScroll();
  marquee();
  reveals();
  story();
  spaces();
  cupSection();
  plates();
  menuSection();
  galleryWall();
  love();
  reserve();
  footer();
  navActive();
  ScrollTrigger.refresh();
});
window.addEventListener('load', () => ScrollTrigger.refresh());
