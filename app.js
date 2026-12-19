// Edit these when the committee confirms them. An empty ticket link shows "Tickets open soon".
const LINKS = {
  unstop: 'https://unstop.com/college-fests/atharva-2027-the-40th-edition-roots-reimagined-t-a-pai-management-institute-tapmi-manipal-571283',
  ticketsNight: '',
  ticketsSeason: '',
  // Optional: paste a form/endpoint URL here to collect Notify-me emails. Empty = opens the visitor's mail app addressed to notifyEmail.
  notifyEndpoint: '',
  notifyFields: { email: 'email', topics: 'topics' },
  notifyEmail: 'atharva.tapmi@manipal.edu'
};
const EVENTS = [
  ['ybl', 'Young Business Leader'], ['art-of-war', 'Art of War'], ['best-manager', 'Best Manager'], ['civitas', 'Civitas'],
  ['consultant-of-the-year', 'Consultant of the Year'], ['gharverse', 'Gharverse'], ['gharvolution', 'Gharvolution'],
  ['mind-scape', 'Mind Scape'], ['resilio', 'Resilio'], ['roots-to-recognition', 'Roots to Recognition'],
  ['scope', 'Scope'], ['the-data-gambit', 'The Data Gambit'], ['udyami', 'Udyami']
];

const DETAILS = {
 "ybl": [
  "Individual",
  "₹60,000",
  "The flagship challenge. An online quiz, then rounds of incomplete information and pressure, ending in a final test of judgment and nerve.",
  "https://unstop.com/competitions/young-business-leader-atharva-2027-the-40th-edition-roots-reimagined-t-a-pai-management-institute-tapmi-man-1838771"
 ],
 "art-of-war": [
  "Teams of 2 to 4",
  "₹40,000",
  "Strategy meets eloquence, run by TAPMI Toastmasters. A brand pitch, perspective-flip discussions, a secret-role survival game and a final debate.",
  "https://unstop.com/competitions/art-of-war-t-a-pai-management-institute-tapmi-manipal-1838151"
 ],
 "best-manager": [
  "Individual",
  "₹30,000",
  "Business riddles, a corporate-fraud investigation, a stakeholder negotiation case and a stress interview in front of experts.",
  "https://unstop.com/competitions/best-manager-atharva-2027-the-40th-edition-roots-reimagined-t-a-pai-management-institute-tapmi-manipal-1838824"
 ],
 "civitas": [
  "Teams of 4",
  "₹30,000",
  "Run a fictional village. Bid for resources, handle crises as rival teams share the room, then rebuild the company in front of judges.",
  "https://unstop.com/competitions/civitas-atharva-2026-the-40th-edition-roots-reimagined-t-a-pai-management-institute-tapmi-manipal-1837848"
 ],
 "consultant-of-the-year": [
  "Teams of 2 to 4",
  "₹40,000",
  "From OMEGA, the consulting wing. A strategy case, then a live data auction and a consulting war-room simulation.",
  "https://unstop.com/competitions/consultant-of-the-year-atharva-2027-the-40th-edition-roots-reimagined-t-a-pai-management-institute-tapmi-ma-1838196"
 ],
 "gharverse": [
  "Teams of 3 to 4",
  "₹40,000",
  "A housing-finance case for MBA and PGDM students, presented by PNB Housing Finance and pitched live to their team.",
  "https://unstop.com/quiz/gharverse-atharva-2027-the-40th-edition-roots-reimagined-t-a-pai-management-institute-tapmi-manipal-1838371"
 ],
 "gharvolution": [
  "Teams of 3 to 4",
  "₹40,000",
  "The same PNB Housing Finance housing-finance challenge, open to undergraduates from any stream.",
  "https://unstop.com/competitions/gharvolution-atharva-2027-the-40th-edition-roots-reimagined-t-a-pai-management-institute-tapmi-manipal-1839907"
 ],
 "mind-scape": [
  "Teams of 2 to 4",
  "₹40,000",
  "From the TAPMI HR Forum. An HR-led case across people, strategy and finance, then a Mystery Room investigation of a leaked dossier.",
  "https://unstop.com/quiz/mindscape-atharva-2027-the-40th-edition-roots-reimagined-t-a-pai-management-institute-tapmi-manipal-1838734"
 ],
 "resilio": [
  "Teams of 2 to 4",
  "₹40,000",
  "Pivot or Perish. Write the turnaround plan for a leading Indian knitwear exporter in crisis, then defend it to a jury.",
  "https://unstop.com/competitions/resilio-pivot-or-perish-atharva-2027-the-40th-edition-roots-reimagined-t-a-pai-management-institute-tapmi-m-1838067"
 ],
 "roots-to-recognition": [
  "Teams of 1 to 4",
  "₹40,000",
  "Turn a regional Indian product into a Pan-India brand, then adapt live and sell it with an impromptu ad and jingle.",
  "https://unstop.com/quiz/roots-to-recognition-atharva-2026-the-40th-edition-roots-reimagined-t-a-pai-management-institute-tapmi-manipal-1837932"
 ],
 "scope": [
  "Teams of 2 to 4",
  "₹40,000",
  "The operations strategy challenge, from the Operations Forum. A supply-chain quiz, a case study and a live simulation on campus.",
  "https://unstop.com/competitions/scope-the-ultimate-operations-strategy-challenge-atharva-2026-the-40th-edition-roots-reimagined-t-a-pai-man-1837055"
 ],
 "the-data-gambit": [
  "Teams of 2 to 3",
  "₹40,000",
  "From the TAPMI Analytics Forum. An analytics quiz, a dashboard case, then a live auction where teams bid for datasets.",
  "https://unstop.com/competitions/data-gambit-atharva-2027-the-40th-edition-roots-reimagined-t-a-pai-management-institute-tapmi-manipal-1838366"
 ],
 "udyami": [
  "Teams of 2 to 4",
  "₹40,000",
  "From the Entrepreneurship Cell. A startup quiz, a launch case, then a War Room crisis and a boardroom pitch to VC judges.",
  "https://unstop.com/competitions/udyami-atharva-2026-the-40th-edition-roots-reimagined-t-a-pai-management-institute-tapmi-manipal-1838776"
 ]
};

const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine = matchMedia('(min-width:701px) and (hover:hover) and (pointer:fine)');

$$('[data-link]').forEach(a => {
  const url = LINKS[a.dataset.link];
  if (url) { a.href = url; a.target = '_blank'; a.rel = 'noopener'; }
  else { a.setAttribute('aria-disabled', 'true'); a.textContent = 'Tickets open soon'; }
});

/* hero strip: banners swell towards the cursor */
const strip = $('.strip');
EVENTS.slice(0, 9).forEach(([slug]) => strip.insertAdjacentHTML('beforeend', `<figure><img src="assets/${slug}.jpg" alt=""></figure>`));
const figs = $$('.strip figure');
addEventListener('pointermove', e => {
  if (still || e.pointerType === 'touch') return;
  figs.forEach(f => {
    const r = f.getBoundingClientRect();
    const k = Math.max(0, 1 - Math.hypot(e.clientX - r.left - r.width / 2, e.clientY - r.top - r.height / 2) / 320);
    const tilt = (r.left + r.width / 2 - innerWidth / 2) / innerWidth * -28;
    f.style.transform = `rotateY(${tilt * (1 - k)}deg) scale(${1 + k * .35}) translateY(${-k * 14}px)`;
  });
});

/* dial card (only when the old cards exist) */
if ($('.pills')) {
const domains = ['Consulting', 'Marketing', 'Finance', 'Operations', 'HR', 'Analytics'];
const pills = $('.pills');
pills.innerHTML = domains.map(d => `<span>${d}</span>`).join('');
let di = 0;
const spin = () => {
  [...pills.children].forEach((s, i) => s.classList.toggle('on', i === di));
  pills.style.transform = `translateX(${-(di * 164 + 75)}px)`;
  $('.ticks').style.transform = `rotate(${di * 27}deg)`;
  $('.ticks').style.transition = 'transform .6s';
  di = (di + 1) % domains.length;
};
spin();
if (!still) setInterval(spin, 1800);

const toggle = $('.toggle');
const flip = () => {
  const on = toggle.getAttribute('aria-pressed') !== 'true';
  toggle.setAttribute('aria-pressed', on);
  toggle.firstElementChild.textContent = on ? 'NIGHT' : 'DAY';
};
let auto = still ? 0 : setInterval(flip, 2600);
toggle.addEventListener('click', () => { clearInterval(auto); flip(); });

const labels = ['Theme', 'Palette', 'Roots', 'Reimagined'];
let li = 0;
if (!still) setInterval(() => { li = (li + 1) % labels.length; $('.tag').textContent = labels[li]; $('.stack').classList.toggle('alt', li % 2 === 1); }, 1500);

}

/* words that turn into red italic one letter at a time */
const split = el => {
  if (el.dataset.split) return;
  el.dataset.split = 1;
  [...el.childNodes].forEach(n => {
    const chars = [...n.textContent].map(c => { const s = document.createElement('span'); s.className = 'ch'; s.textContent = c; return s; });
    n.replaceWith(...chars);
  });
};
const morph = (el, k) => {
  const c = el.querySelectorAll('.ch'), n = Math.round(Math.max(0, Math.min(1, k)) * c.length);
  c.forEach((s, i) => s.classList.toggle('alt', i < n));
};
const run = (el, to) => {          // timed version, used on hover
  split(el);
  cancelAnimationFrame(el._raf);
  const tick = () => {
    el._k = (el._k || 0) + Math.sign(to - (el._k || 0)) * .09;
    if (Math.abs(to - el._k) < .1) el._k = to;
    morph(el, el._k);
    if (el._k !== to) el._raf = requestAnimationFrame(tick);
  };
  tick();
};
$$('.morph').forEach(split);

const DEADLINE = 'Register by 20 Dec 2026';
/* banner assembles from loose pieces as you scroll (each logo and text block is a crop of the banner) */
const BW = 2000, BH = 580;
const PIECES = [[20,18,200,74],[525,18,180,70],[1190,22,235,66],[1840,18,115,76],[290,150,370,100],[1390,136,410,136],[760,92,545,392],[45,440,235,120],[425,492,1100,50],[1720,428,210,120]];
const stage = $('.asm-stage');
if (stage) {
  // phone: re-flow the pieces into a taller layout so they are big enough to read (destination [x, y, w, h] in a 1040 x 1180 canvas)
  const phone = innerWidth <= 700;
  const DEST = [[20, 10, 320, 118], [370, 10, 288, 112], [20, 170, 470, 132], [700, 10, 184, 122], [510, 170, 481, 130], [20, 960, 480, 159], [105, 330, 790, 568], [520, 960, 259, 132], [25, 1125, 990, 45], [790, 960, 231, 132]];
  const frag = document.createDocumentFragment();
  if (phone) { stage.style.aspectRatio = '1040/1180'; stage.classList.add('flow'); }
  PIECES.forEach(([x, y, w, h], i) => {
    const d = document.createElement('i');
    d.className = 'asm-piece'; d.setAttribute('aria-hidden', 'true');
    const [X, Y, W, H, CW, CH] = phone ? [...DEST[i], 1040, 1180] : [x, y, w, h, BW, BH];
    d.style.cssText = `left:${X / CW * 100}%;top:${Y / CH * 100}%;width:${W / CW * 100}%;height:${H / CH * 100}%;background-size:${BW / w * 100}% ${BH / h * 100}%;background-position:${x / (BW - w) * 100}% ${y / (BH - h) * 100}%`;
    frag.append(d);
  });
  stage.append(frag);
}
function assemblePartners() {
  const tiles = $$('.p-tile');
  if (!tiles.length) return;
  const tl = gsap.timeline({ defaults: { ease: 'power3.out' }, scrollTrigger: { trigger: '.p-pin', start: 'top top', end: () => `+=${innerHeight * 1.6}`, pin: true, scrub: .8, invalidateOnRefresh: true } });
  tiles.forEach((t, i) => {
    const a = i * 2.399 + .5, r = 1 + (i % 4) * .25;
    tl.fromTo(t, { x: Math.cos(a) * innerWidth * .6 * r, y: Math.sin(a) * innerHeight * .6 * r, rotation: (i % 2 ? 1 : -1) * (12 + (i * 7) % 30), scale: .3, opacity: 0 }, { x: 0, y: 0, rotation: 0, scale: 1, opacity: 1, duration: .5 }, i * .045);
  });
}
function assembleBanner() {
  const pieces = $$('.asm-piece');
  if (!pieces.length) return;
  const tl = gsap.timeline({ defaults: { ease: 'power3.out' }, scrollTrigger: { trigger: '.asm-pin', start: 'top top', end: () => `+=${innerHeight * 1.4}`, pin: true, scrub: .8, invalidateOnRefresh: true } });
  const sx = innerWidth * .45, sy = innerHeight * .4;
  pieces.forEach((p, i) => {
    const a = (i / pieces.length) * Math.PI * 2 + .6;
    tl.fromTo(p, { x: Math.cos(a) * sx * (.6 + (i % 3) * .25), y: Math.sin(a) * sy * (.7 + (i % 2) * .3), rotation: (i % 2 ? 1 : -1) * (18 + i * 7), scale: .35 + (i % 4) * .08, opacity: 0 }, { x: 0, y: 0, rotation: 0, scale: 1, opacity: 1, duration: .55 }, i * .06);
  });
  tl.fromTo('.asm-bg', { opacity: 0 }, { opacity: 1, duration: .7, ease: 'none' }, 0);
}

/* competition rows + cursor preview */
// rows are plain HTML (for search engines); here each title is split into letters for the hover animation
$$('.rows .row h3').forEach(h3 => {
  h3.innerHTML = h3.textContent.split(' ').map(w => `<span class="w">${[...w].map(c => `<span class="ch">${c}</span>`).join('')}</span>`).join(' ');
});

$$('.row').forEach(row => {
  const title = row.querySelector('h3');
  title.dataset.split = 1;
  ['pointerenter', 'focus'].forEach(t => row.addEventListener(t, () => run(title, 1)));
  ['pointerleave', 'blur'].forEach(t => row.addEventListener(t, () => run(title, 0)));
});

/* cassette */
const tracks = ['15 to 17 Jan · Offline rounds at TAPMI', 'Battle of the Bands · Vibes · Libas', 'The Pro Show · one grand finale', 'Full schedule to be announced'];
let ti = 0;
// the music player: songs live in assets/music
const PLAYLIST = [
  { title: 'Bang Bang', src: 'assets/music/bang-bang.mp3' },
  { title: 'Aadat Se Majboor', src: 'assets/music/aadat-se-majboor.mp3' },
  { title: 'Badtameez Dil', src: 'assets/music/badtameez-dil.mp3' }
];
// state the 3D scenes read
const S = window.S = { events: EVENTS, type: 1, reel: 0, lid: 0, print: 1, playing: false, message: '', title: PLAYLIST.length ? PLAYLIST[0].title : 'Press play' };
const setTrack = n => { ti = (n + tracks.length) % tracks.length; $('.track').textContent = tracks[ti]; };   // schedule caption, follows the scroll
setTrack(0);
const audio = new Audio(); audio.preload = 'none';
let mi = 0, loadedSrc = false;
const load = i => { mi = (i + PLAYLIST.length) % PLAYLIST.length; audio.src = PLAYLIST[mi].src; loadedSrc = true; S.title = PLAYLIST[mi].title; };
const sync = () => {
  S.playing = !audio.paused;
  $('[data-k="p"]').classList.toggle('on', S.playing);
  $('[data-k="0"]').classList.toggle('on', !S.playing);
};
const play = () => audio.play().catch(() => { S.title = 'Cannot play this file'; });
['play', 'pause'].forEach(e => audio.addEventListener(e, sync));
audio.addEventListener('ended', () => { load(mi + 1); play(); });
$$('.keys button').forEach(b => b.addEventListener('click', () => {
  const k = b.dataset.k;
  if (!PLAYLIST.length) { S.title = 'No songs added yet'; return; }
  if (k === '0') audio.pause();
  else if (k === 'p') { if (!loadedSrc) load(mi); play(); }
  else { load(mi + Number(k)); play(); }
}));
sync();
/* hint bubble: arrow + italic note that talks to the visitor on its own timeline */
{
  const deck = $('.deck'), tape = $('.tape');
  const tip = document.createElement('div'); tip.className = 'deck-tip'; tip.setAttribute('aria-hidden', 'true');
  tip.innerHTML = '<svg class="sv-d" viewBox="0 -16 230 76" width="230" height="76"><path class="tip-line" d="M224 38 C170 -8 40 -14 14 36"/><path class="tip-head" d="M25.5 28 L14 36 L13.8 22"/></svg><svg class="sv-m" viewBox="0 0 60 70" width="36" height="42"><path class="tip-line" d="M38 2 C52 24 40 44 30 62"/><path class="tip-head" d="M41.8 54.5 L30 62 L30.4 48"/></svg><span class="tip-text"></span>';
  deck.appendChild(tip);
  const txt = tip.querySelector('.tip-text');
  let inView = false, shown = '', played = false, timer = 0, nearEnd = false;
  const say = (key, text, target) => {
    if (shown === key) return;
    shown = key; clearTimeout(timer);
    if (!key) { tip.classList.remove('on'); deck.classList.remove('tipping'); return; }
    txt.textContent = text; tip.dataset.to = target;
    tip.classList.add('on'); deck.classList.add('tipping'); place();
  };
  const place = () => {
    const gl = $('.player-gl'), d = deck.getBoundingClientRect(), g = gl.getBoundingClientRect();
    const ph = innerWidth <= 700, nx = tip.dataset.to === '1';
    tip.classList.toggle('ph', ph);
    if (ph) {   // phone: no room above the 3D keys, so point up at the buttons underneath
      const r = $(`[data-k="${tip.dataset.to || 'p'}"]`).getBoundingClientRect();
      tip.style.left = (r.left - d.left + r.width / 2) + 'px';
      tip.style.top = (r.bottom - d.top + 2) + 'px';
      deck.classList.add('tipping');
      txt.style.transform = '';
      const t = txt.getBoundingClientRect(), over = t.right - (innerWidth - 12), under = 12 - t.left;
      txt.style.transform = `translateX(${over > 0 ? -over : under > 0 ? under : 0}px)`;
      return;
    }
    const x = g.left + g.width * (.517 + (nx ? .066 : 0)), y = g.top + g.height * .088 - 20;   // just above the 3D button
    tip.style.left = (x - d.left - 14) + 'px';
    tip.style.top = (y - d.top - 52) + 'px';
  };
  addEventListener('resize', place);
  const decide = () => {
    if (!inView) return say('', '');
    if (!S.playing) return say(played ? '' : 'play', 'Hit the play button', 'p');
    if (nearEnd) return say('end', 'Hang on, next song is coming, or press next', '1');
  };
  const pin = $('.tape-pin');
  setInterval(() => {
    const r = pin.getBoundingClientRect(), vis = Math.min(r.bottom, innerHeight) - Math.max(r.top, 0);
    const now = vis > Math.min(r.height, innerHeight) * .6;
    if (now === inView) { if (now && tip.classList.contains('on')) place(); return; }
    inView = now;
    if (!now) { tip.classList.remove('on'); deck.classList.remove('tipping'); shown = ''; clearTimeout(timer); } else setTimeout(decide, 700);
  }, 300);
  audio.addEventListener('play', () => {
    played = true; nearEnd = false; say('', '');
    timer = setTimeout(() => { if (S.playing && inView && !nearEnd) { say('skip', 'Not your vibe? Press next', '1'); timer = setTimeout(() => say('', ''), 5500); } }, 9000);
  });
  audio.addEventListener('pause', () => { clearTimeout(timer); if (!audio.ended) { shown = ''; setTimeout(() => { if (!S.playing && inView) say('resume', 'Paused. Hit play to carry on', 'p'); }, 2500); } });
  audio.addEventListener('timeupdate', () => {
    const left = audio.duration - audio.currentTime, ne = isFinite(left) && left < 9 && left > 0;
    if (ne !== nearEnd) { nearEnd = ne; if (ne) { shown = ''; decide(); } else if (shown === 'end') say('', ''); }
  });
  audio.addEventListener('ended', () => { nearEnd = false; say('', ''); });
  $$('.keys button').forEach(b => b.addEventListener('click', () => { if (b.dataset.k !== '0') { nearEnd = false; if (shown === 'end' || shown === 'skip' || shown === 'play') say('', ''); } }));
}
const turn = d => { S.reel += d; $$('.reel').forEach(r => r.style.transform = `rotate(${S.reel}deg)`); };
{ let last = performance.now(); const spinLoop = now => { if (S.playing) turn((now - last) * .18); last = now; requestAnimationFrame(spinLoop); }; requestAnimationFrame(spinLoop); }

/* canvas backdrops */
const tones = ['#262626', '#262626', '#3f3f3f', '#4d4545', '#e81919'];
const noise = n => { const v = Math.sin(n * 127.1) * 43758.5453; return v - Math.floor(v); };
function squares(canvas, amount, dim) {
  const w = canvas.clientWidth, h = canvas.clientHeight;
  if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
  const x = canvas.getContext('2d'), s = Math.max(60, Math.min(150, w / 10));
  x.clearRect(0, 0, w, h);
  for (let i = 0; i * s < w; i++) for (let j = 0; j * s < h; j++) {
    const id = i * 37 + j * 101 + 7;
    if (noise(id) > amount) continue;
    x.fillStyle = dim ? (noise(id + 3) > .5 ? '#1d1d1d' : '#222') : tones[Math.floor(noise(id + 9) * tones.length)];
    x.fillRect(i * s, j * s, Math.ceil(s), Math.ceil(s));
  }
}
function dots() {
  const d = $('.dots');
  d.width = d.clientWidth; d.height = d.clientHeight;
  const y = d.getContext('2d');
  y.fillStyle = '#ffffff18';
  for (let i = 0; i < d.width; i += 18) for (let j = 0; j < d.height; j += 18) {
    const k = 1 - Math.hypot(i - d.width / 2, j - d.height / 2) / (d.width * .34);
    if (k > 0) { y.beginPath(); y.arc(i, j, 3 * k, 0, 7); y.fill(); }
  }
}
let gridAmount = 0;
const paint = () => { dots(); squares($('.grid'), gridAmount); };
paint();
addEventListener('resize', paint);

const chapters = [
  ['THE FINALE', 'const finale = proShow;\nnights: 1,\nrole:   "grand finale",\n> one night, one stage'],
  ['XPRESSIONS', 'xpressions = [\n  "Battle of the Bands",\n  "Vibes",\n  "Libas"\n];\n> before the finale'],
  ['LINEUP', 'lineup = {\n  tentative: ["Benny Dayal",\n    "Muszik Mafia"],\n  status: "to be confirmed"\n};'],
  ['GET YOUR PASS', 'pass({\n  proShow: "one night",\n  price: "to be announced"\n});\n> scroll to passes']
];
const story = p => {               // p runs 0..4 across the chapters
  const i = Math.min(3, Math.floor(p)), k = Math.min(1, (p - i) * 1.5);
  S.head = `0${i + 1}/04  ${chapters[i][0]}`;
  S.message = chapters[i][1];
  S.type = k;
  $('.screen small').textContent = S.head;
  $('#type').textContent = S.message.slice(0, Math.round(S.message.length * k)) + '█';
};
story(.99);

/* scroll choreography: only when the libraries loaded and motion is allowed */
if (window.gsap && window.ScrollTrigger && !still) {
  document.documentElement.classList.add('motion');
  gsap.registerPlugin(ScrollTrigger);

  if (window.Lenis) {
    const lenis = new Lenis({ anchors: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(t => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }

  gsap.from('h1 .line', { yPercent: 105, duration: 1, stagger: .12, ease: 'power3.out' });
  gsap.from('.strip figure', { y: 60, opacity: 0, duration: .8, stagger: .06, ease: 'power3.out' });

  $$('.row').forEach(row => gsap.from(row.querySelectorAll('h3 span'), {
    yPercent: 60, opacity: 0, stagger: .025, duration: .5, ease: 'power3.out',
    scrollTrigger: { trigger: row, start: 'top 88%' }
  }));

  // cards panel slides over the pinned, dimming hero; the camera panel does the same over "more"
  const overlap = el => gsap.fromTo(el, { scale: 1, filter: 'brightness(1)' }, { scale: .96, filter: 'brightness(.45)', ease: 'none',
    scrollTrigger: { trigger: el, pin: el, pinSpacing: false, start: 'bottom bottom', end: () => `+=${innerHeight}`, scrub: .45, invalidateOnRefresh: true } });
  overlap($('.hero'));

  assembleBanner();


  // pro show: tv rises, sways while it types four chapters, squares fill in, then it leaves
  gsap.fromTo('.tv', { y: () => innerHeight * 1.2, scale: .64, rotation: -18 }, { y: 0, scale: 1, rotation: 0, ease: 'power2.out',
    scrollTrigger: { trigger: '.show', start: 'top 60%', end: 'top -40%', scrub: .55, invalidateOnRefresh: true } });
  const typed = { p: 0 }, grid = { a: 0 };
  story(0);
  const redraw = () => { gridAmount = grid.a; squares($('.grid'), gridAmount); };
  const tl = gsap.timeline({ scrollTrigger: { trigger: '.show', pin: '.show-pin', start: 'top top', end: '+=650%', scrub: .55, invalidateOnRefresh: true } });
  tl.to(typed, { p: 4, duration: 8, ease: 'none', onUpdate: () => story(typed.p) }, 0)
    .to(grid, { a: .75, duration: 7, ease: 'none', onUpdate: redraw }, 1)
    .fromTo('.show .bar b', { scaleX: 0 }, { scaleX: 1, duration: 8, ease: 'none' }, 0)
    .fromTo('.tv-sway', { rotation: 0 }, { rotation: -4, duration: 2, ease: 'sine.inOut' }, 0)
    .to('.tv-sway', { rotation: 3, duration: 2, ease: 'sine.inOut' }, 2)
    .to('.tv-sway', { rotation: -1.5, duration: 2, ease: 'sine.inOut' }, 4)
    .to('.tv-sway', { rotation: -9.32, duration: 2, ease: 'power2.inOut' }, 6)
    .to('.tv-sway', { y: () => -innerHeight, scale: .32, duration: 1.4, ease: 'power2.inOut' }, 8)
    .to(grid, { a: 0, duration: 1.4, ease: 'none', onUpdate: redraw }, 8.2);

  // words: a red card rises past each word while that word turns italic
  const notes = $$('.note'), words = $$('.stackwords .morph'), k = [{ v: 0 }, { v: 0 }, { v: 0 }];
  gsap.set(notes, { y: () => innerHeight * 1.1 });
  gsap.set('.after', { autoAlpha: 0, y: 60 });
  const wl = gsap.timeline({ scrollTrigger: { trigger: '.words', pin: '.words-pin', start: 'top top', end: '+=520%', scrub: .55, invalidateOnRefresh: true } });
  notes.forEach((n, i) => {
    const at = i * 2.7, dir = i === 1 ? -1 : 1;
    const set = () => morph(words[i], k[i].v);
    wl.fromTo(n, { y: () => innerHeight * 1.1, rotation: -7 * dir }, { y: 0, rotation: 0, duration: .95, ease: 'power1.out', immediateRender: false }, at)
      .to(k[i], { v: 1, duration: .4, ease: 'none', onUpdate: set }, at + .5)
      .to(n, { y: () => -innerHeight * 1.1, rotation: 4 * dir, duration: .9, ease: 'power1.in' }, at + 1.5)
      .to(k[i], { v: 0, duration: .4, ease: 'none', onUpdate: set }, at + 1.9);
  });
  const last = { v: 0 };
  wl.to(last, { v: 1, duration: .5, ease: 'none', onUpdate: () => morph(words[1], last.v) }, 8.2)
    .to('.stackwords', { y: () => -innerHeight * .12, duration: .8 }, 8.4)
    .to('.after', { autoAlpha: 1, y: 0, duration: .8 }, 8.5)
    .to({}, { duration: .5 });

  // domain cards: line art draws itself
  $$('.skill').forEach(card => {
    gsap.from(card, { y: 70, opacity: 0, duration: .8, ease: 'power3.out', scrollTrigger: { trigger: card, start: 'top 90%' } });
  });
  $$('[data-count]').forEach(el => {
    const end = Number(el.dataset.count), o = { v: 0 };
    gsap.to(o, { v: end, duration: 1.4, ease: 'power2.out', onUpdate: () => el.textContent = end % 1 ? o.v.toFixed(1) : Math.round(o.v), scrollTrigger: { trigger: el, start: 'top 90%' } });
  });

  // cassette: lid starts open at 76 degrees and shuts as you scroll, reels wind with it
  let wound = 0;
  const beats = $$('.beat .morph');
  S.lid = 1;
  gsap.from('.player-gl', { y: () => innerHeight * .18, scale: .97, autoAlpha: 0, scrollTrigger: { trigger: '.tape', start: 'top 55%', end: 'top 8%', scrub: .3 } });
  ScrollTrigger.create({ trigger: '.tape', pin: '.tape-pin', start: 'top top', end: '+=250%',
    onUpdate: s => { beats.forEach((w, i) => { const t = s.progress * 4 - i; morph(w, i === 3 ? t * 2.5 : Math.min(t * 2.5, (1 - t) * 4)); });
      $('.tape .bar b').style.transform = `scaleX(${s.progress})`;
      S.lid = 1 - gsap.utils.clamp(0, 1, (s.progress - .06) / .47); turn((s.progress - wound) * 2400); wound = s.progress; setTrack(Math.min(3, Math.floor(s.progress * 4))); } });

  assemblePartners();   // created in page order (after the tape pin, before the trio) so every later pin position accounts for its spacer
  overlap($('.more'));
  gsap.from('.trio article', { y: 90, opacity: 0, stagger: .15, scrollTrigger: { trigger: '.trio', start: 'top 80%' } });

  // camera: the photo feeds out while the section is held
  S.print = 0;
  const mm = gsap.matchMedia();
  mm.add('(min-width:901px)', () => {
    gsap.to(S, { print: 1, ease: 'none', scrollTrigger: { trigger: '.contact', pin: '.contact-pin', start: 'top top', end: '+=220%', scrub: .65 } });
  });
  mm.add('(max-width:900px)', () => {
    gsap.to(S, { print: 1, ease: 'none', scrollTrigger: { trigger: '.camera-wrap', start: 'top 70%', end: 'bottom bottom', scrub: .65 } });
  });

  // finale: social bar comes up
  gsap.timeline({ scrollTrigger: { trigger: '.finale', pin: '.finale-pin', start: 'top top', end: '+=160%', scrub: .6, invalidateOnRefresh: true } })
    .fromTo('.socials', { yPercent: 140, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: .5 }, .6)
    .to({}, { duration: .5 });

  // finale intro: a burst of photos forms a collage, holds for two seconds, scatters, then "Book your tickets now" bounces up from behind the poster
  {
    const pin = $('.finale-pin'), book = $('.book');
    const POOL = ['photos/fest-34', 'photos/fest-41', 'photos/fest-51', 'photos/fest-47', 'photos/fest-40', 'photos/fest-42', 'libas/11', 'photos/fest-46', 'photos/fest-33', 'photos/fest-36', 'photos/fest-43', 'libas/16', 'photos/fest-37', 'photos/fest-44', 'photos/fest-45', 'photos/stage-fashion', 'photos/fest-48', 'photos/fest-52', 'photos/fest-49', 'libas/30', 'photos/fest-50', 'photos/fest-39', 'photos/zone-dj', 'photos/stage-pronight'];
    const phone = innerWidth <= 700, count = phone ? 18 : 24;
    const col = document.createElement('div'); col.className = 'collage'; col.setAttribute('aria-hidden', 'true');
    col.style.gridTemplateColumns = `repeat(${phone ? 3 : 6},1fr)`;
    POOL.slice(0, count).forEach(p => { const f = document.createElement('figure'); f.innerHTML = `<img src="assets/${p}.jpg" alt="" loading="lazy" draggable="false">`; col.append(f); });
    pin.append(col);
    const figs = $$('.collage figure'), words = book.querySelectorAll('a > *');
    if (still) { col.style.display = 'none'; }
    else {
      const tl = gsap.timeline({ paused: true });
      tl.fromTo(col, { autoAlpha: 0 }, { autoAlpha: 1, duration: .05 }, 0)
        .fromTo(figs, { scale: 0, rotation: () => gsap.utils.random(-25, 25), y: () => gsap.utils.random(-120, 120) }, { scale: 1, rotation: () => gsap.utils.random(-2.5, 2.5), y: 0, duration: .55, ease: 'back.out(1.7)', stagger: { each: .035, from: 'random' } }, .05)
        .to(figs, { scale: 0, rotation: () => gsap.utils.random(-40, 40), y: () => gsap.utils.random(-200, 200), duration: .5, ease: 'back.in(1.6)', stagger: { each: .03, from: 'random' } }, '+=2')
        .to(col, { autoAlpha: 0, duration: .2 }, '>-.05')
        .fromTo(words, { yPercent: 160, autoAlpha: 0, scale: .85 }, { yPercent: 0, autoAlpha: 1, scale: 1, duration: 1.1, ease: 'bounce.out', stagger: .12 }, '>-.1');
      ScrollTrigger.create({ trigger: '.finale', start: 'top top', onEnter: () => tl.restart(), onLeaveBack: () => tl.pause(0) });
    }
  }

  // cursor preview over the competition list
  const box = $('.follower'), img = box.firstElementChild, list = $('.rows');
  const qx = gsap.quickTo(box, 'x', { duration: .28, ease: 'power3' });
  const qy = gsap.quickTo(box, 'y', { duration: .28, ease: 'power3' });
  gsap.set(box, { xPercent: -50, yPercent: -50, scale: .94 });
  let px = -1, py = -1, shown = false;
  const follow = () => {
    const row = fine.matches && document.elementFromPoint(px, py)?.closest('.row');
    if (!row) { if (shown) { shown = false; gsap.to(box, { autoAlpha: 0, scale: .94, duration: .15 }); } return; }
    const src = `assets/${row.dataset.slug}.jpg`;
    if (img.getAttribute('src') !== src) img.src = src;
    if (!shown) { shown = true; gsap.set(box, { x: px, y: py }); gsap.to(box, { autoAlpha: 1, scale: 1, duration: .2 }); }
    qx(px); qy(py);
  };
  list.addEventListener('pointermove', e => { px = e.clientX; py = e.clientY; follow(); });
  list.addEventListener('pointerleave', () => { px = py = -1; follow(); });
  addEventListener('scroll', follow, { passive: true });

  // tilt the pass cards toward the cursor
  $$('.plan').forEach(p => {
    p.addEventListener('pointermove', e => {
      if (e.pointerType === 'touch') return;
      const r = p.getBoundingClientRect();
      gsap.to(p, { rotationY: (e.clientX - r.left - r.width / 2) / r.width * 7, rotationX: -(e.clientY - r.top - r.height / 2) / r.height * 7, transformPerspective: 900, duration: .65 });
    });
    p.addEventListener('pointerleave', () => gsap.to(p, { rotationX: 0, rotationY: 0, duration: .65 }));
  });

  addEventListener('load', () => ScrollTrigger.refresh());
}

/* photo tiles: each one cycles through its own set, staggered so they never flip together */
$$('.slides').forEach((box, n) => {
  const pics = [...box.children], dots = document.createElement('i');
  dots.className = 'dots-row';
  dots.innerHTML = pics.map(() => '<b></b>').join('');
  box.append(dots);
  let i = 0, seen = false, timer;
  const show = k => {
    i = (k + pics.length) % pics.length;
    pics.forEach((p, j) => p.classList.toggle('on', j === i));
    [...dots.children].forEach((d, j) => d.classList.toggle('on', j === i));
  };
  const run = () => { clearInterval(timer); if (seen && !still) timer = setInterval(() => show(i + 1), 2600); };
  show(0);
  box.addEventListener('click', () => { show(i + 1); run(); });
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; setTimeout(run, n * 700); }).observe(box);
});

/* gallery: big stage photo with thumbnails */
{
  const slides = $$('.hype-reel figure'), tabs = $$('.thumbs button');
  let i = 0, seen = false, timer;
  const show = k => {
    i = (k + slides.length) % slides.length;
    slides.forEach((f, j) => f.classList.toggle('on', j === i));
    tabs.forEach((b, j) => { b.classList.toggle('on', j === i); b.setAttribute('aria-pressed', j === i); });
    $('.stage-label').textContent = slides[i].dataset.label;
  };
  const run = () => { clearInterval(timer); if (seen && !still) timer = setInterval(() => show(i + 1), 4000); };
  tabs.forEach((b, j) => b.addEventListener('click', () => { show(j); run(); }));
  show(0);
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; $('.thumbs').classList.toggle('live', seen && !still); run(); }, { threshold: .25 }).observe($('.stage'));
  if (window.gsap && window.ScrollTrigger && !still)
    gsap.fromTo('.stage', { scale: .78, borderRadius: 60 }, { scale: 1, borderRadius: 24, ease: 'none', scrollTrigger: { trigger: '.stage', start: 'top bottom', end: 'top 20%', scrub: .5 } });
}

/* photo belts: endless drift, opposite directions, pause on hover or drag */
$$('.belt').forEach(belt => {
  const track = belt.querySelector('.belt-track'), dir = belt.dataset.dir === '-1' ? -1 : 1;
  track.append(...[...track.children].map(n => n.cloneNode(true)));
  let x = 0, drag = false, lx = 0, hover = false, seen = false;
  new IntersectionObserver(([e]) => seen = e.isIntersecting).observe(belt);
  const half = () => track.scrollWidth / 2;
  const wrap = () => { const h = half(); if (h) { x = ((x % h) - h) % h; track.style.transform = `translateX(${x}px)`; } };
  gsap.ticker.add((t, dt) => { if (seen && !drag && !hover && !still) { x -= dir * dt * .05; wrap(); } });
  belt.addEventListener('pointerenter', e => hover = e.pointerType === 'mouse');
  belt.addEventListener('pointerleave', () => hover = false);
  belt.addEventListener('pointerdown', e => { drag = true; lx = e.clientX; belt.setPointerCapture(e.pointerId); });
  belt.addEventListener('pointermove', e => { if (drag) { x += e.clientX - lx; lx = e.clientX; wrap(); } });
  ['pointerup', 'pointercancel'].forEach(k => belt.addEventListener(k, () => drag = false));
  wrap();
});

/* reels: three vertical screens ripple in one after another, each plays only while on screen */
{
  const reels = $$('.vreel');
  if (reels.length) {
    if (!still) {
      gsap.set(reels, { autoAlpha: 0, y: 110, scale: .86 });
      ScrollTrigger.create({ trigger: '.vreels', start: 'top 82%', once: true, onEnter: () => gsap.to(reels, { autoAlpha: 1, y: 0, scale: 1, duration: .9, ease: 'back.out(1.5)', stagger: .22 }) });
    }
    const io = new IntersectionObserver(es => es.forEach(en => { const v = en.target.querySelector('video'); if (en.isIntersecting && !still) v.play().catch(() => {}); else v.pause(); }), { threshold: .3 });
    reels.forEach(r => io.observe(r));
  }
}

/* notify me: posts to LINKS.notifyEndpoint when set, otherwise opens a prefilled email */
{
  const form = $('#notify');
  if (form) form.addEventListener('submit', async e => {
    e.preventDefault();
    const msg = $('.notify-msg', form), email = form.email.value.trim();
    const topics = [...form.querySelectorAll('[name=topic]:checked')].map(i => i.value);
    msg.className = 'notify-msg';
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) { msg.textContent = 'That email does not look right. Check it and try again.'; msg.classList.add('bad'); form.email.focus(); return; }
    if (!topics.length) { msg.textContent = 'Pick at least one thing to hear about.'; msg.classList.add('bad'); return; }
    if (LINKS.notifyEndpoint) {
      try {
        const body = new FormData(); body.set(LINKS.notifyFields.email, email); body.set(LINKS.notifyFields.topics, topics.join(', '));
        await fetch(LINKS.notifyEndpoint, { method: 'POST', body, mode: 'no-cors' });
        msg.textContent = "You're on the list. We will write when there is news."; msg.classList.add('ok'); form.reset();
      } catch { msg.textContent = 'Could not send that. Please try again in a moment.'; msg.classList.add('bad'); }
    } else {
      const sub = encodeURIComponent("Notify me: Atharva'40"), text = encodeURIComponent(`Please notify ${email} about: ${topics.join(', ')}.`);
      location.href = `mailto:${LINKS.notifyEmail}?subject=${sub}&body=${text}`;
      msg.textContent = 'Your email app should open with a ready message. Send it and you are on the list.'; msg.classList.add('ok');
    }
  });
}

