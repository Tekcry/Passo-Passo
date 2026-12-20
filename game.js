{
const $ = s => document.querySelector(s);
const ic = k => `<span class="ic">${ICONS[k] || ''}</span>`;
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pick = a => a[Math.random() * a.length | 0];

/* ---------------- Saved data ---------------- */
const KEY = 'passoPasso.v1';
let S;
try { S = JSON.parse(localStorage.getItem(KEY)); } catch (e) { S = null; }
if (!S || !Array.isArray(S.players)) S = { players: [], current: null };
S.settings = Object.assign({ choices: 6, voice: true, sfx: true }, S.settings);
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
const me = () => S.players.find(p => p.id === S.current);
const points = p => LEVELS.reduce((t, l) => t + (p.levels[l.id]?.best || 0), 0);
// Treats: a cookie for every word right first time (replays earn more), a glass of milk for every star (best per book).
const milk = p => LEVELS.reduce((t, l) => t + (p.levels[l.id]?.stars || 0), 0);
// Cookies needed to open each book, and milk needed for Santa, so nobody races too far ahead.
const COOKIE_NEED = [0, 10, 20, 30, 45, 55, 65, 80, 90, 100, 110, 120];
const MILK_NEED = { 11: 22 };
const needs = (p, i) => ({ ck: Math.max(0, COOKIE_NEED[i] - (p.cookies | 0)), mk: Math.max(0, (MILK_NEED[i] || 0) - milk(p)) });
// Index of the first level not yet completed (levels before it are all done).
const frontier = p => { const i = LEVELS.findIndex(l => !p.levels[l.id]); return i < 0 ? LEVELS.length - 1 : i; };
const isOpen = (p, i) => {
  if (p.unlockAll || p.levels[LEVELS[i].id]) return true;
  if (i > frontier(p)) return false;
  const n = needs(p, i); return !n.ck && !n.mk;
};
const reach = p => LEVELS.reduce((r, _, i) => isOpen(p, i) ? i : r, 0);
for (const p of S.players) if (typeof p.cookies !== 'number') p.cookies = points(p);
// Cookies won during a level ride along in the play screen and are loaded onto the sleigh when the level ends.
// A level left unfinished still keeps its cookies: they are banked when another level is started.
// (pre = cookies an older version had already counted.)
const pending = ip => ip && !ip.learn ? Math.max(0, (ip.score | 0) - (ip.pre | 0)) : 0;
const bank = p => { const n = pending(p.inProgress); if (n) { p.cookies = (p.cookies | 0) + n; p.inProgress.pre = p.inProgress.score | 0; } };

/* ---------------- The sleigh: the player's buddy rides it, with every cookie and milk won piled in the back ---------------- */
const SL_BACK = '<svg class="sl-back" viewBox="0 0 160 100" aria-hidden="true"><path d="M11 24Q11 20 15 20H64Q70 20 70 27V46H11Z" fill="#A11D2E"/><path d="M75 34Q75 27 82 27H88V52H75Z" fill="#A11D2E"/></svg>';
const SL_FRONT = '<svg class="sl-front" viewBox="0 0 160 100" aria-hidden="true">' +
  '<path d="M38 74V87M104 74V87" stroke="#D99A00" stroke-width="5" stroke-linecap="round"/>' +
  '<path d="M20 87H122Q149 87 151 72Q152 63 143 65" fill="none" stroke="#FFC12E" stroke-width="5.5" stroke-linecap="round"/>' +
  '<path d="M8 36Q8 30 14 30H64Q72 30 73 38L74 48H120Q130 48 134 40Q140 28 150 31Q158 35 152 46Q144 76 112 76H30Q8 76 8 58Z" fill="#D7263D"/>' +
  '<path d="M8 36Q8 30 14 30H64Q72 30 73 38L74 48H120Q130 48 134 40Q140 28 150 31" fill="none" stroke="#FFC12E" stroke-width="3.5" stroke-linejoin="round"/>' +
  '<path d="M12 63Q14 69 30 69H112Q137 69 146 47" fill="none" stroke="#FFC12E" stroke-width="3" stroke-linecap="round"/>' +
  '<circle cx="40" cy="51" r="7" fill="none" stroke="#FFC12E" stroke-width="2.5"/><circle cx="40" cy="51" r="2.5" fill="#FFC12E"/>' +
  '<circle cx="104" cy="60" r="4" fill="#FFC12E"/></svg>';
// Pile in the back grows with every treat won (up to 14 pictures), milk mixed in with the cookies.
const SLOTS = [[-2, 0], [17, 0], [36, 0], [55, 0], [74, 0], [7, 24], [26, 24], [45, 24], [64, 24], [16, 46], [35, 46], [54, 46], [25, 66], [44, 66]];
function cargo(ck, mk) {
  const total = ck + mk; if (!total) return '';
  const n = Math.min(SLOTS.length, Math.ceil(Math.sqrt(total) * 1.2));
  let m = mk ? Math.max(1, Math.round(n * mk / total)) : 0; if (m >= n && ck) m = n - 1;
  return SLOTS.slice(0, n).map(([x, y], i) => {
    const isMilk = Math.floor((i + 1) * m / n) > Math.floor(i * m / n);
    return `<span class="ci" style="left:${x}%;bottom:${y}%;transform:rotate(${((i * 37) % 30) - 15}deg)">${ICONS[isMilk ? '🥛' : '🍪']}</span>`;
  }).join('');
}
const sleighHTML = (avatar, ck, mk) => `<div class="sleigh">${SL_BACK}<div class="sl-load">${cargo(ck, mk)}</div><div class="sl-av">${ICONS[avatar]}</div>${SL_FRONT}</div>`;
const mySleigh = p => sleighHTML(p.avatar, p.cookies | 0, milk(p));
// A level left half way through, kept so the child carries on from the same word.
const resumable = p => {
  const ip = p?.inProgress, L = ip && LEVELS[ip.li];
  if (L && ip.learn) return ip.page >= 0 && ip.page <= L.words.length ? ip : null;
  return L && Array.isArray(ip.order) && ip.order.length === L.words.length && ip.idx > 0 && ip.idx < ip.order.length ? ip : null;
};

/* ---------------- Sound ---------------- */
let ac;
const audio = () => {
  if (!ac) { try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {} }
  if (ac && ac.state === 'suspended') ac.resume();
  return ac;
};
function tone(f, at, dur, type = 'triangle', vol = .16, f2) {
  const a = audio(); if (!a || !S.settings.sfx) return;
  const t = a.currentTime + at, o = a.createOscillator(), g = a.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t);
  if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .02); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(a.destination); o.start(t); o.stop(t + dur + .05);
}
function noise(at, dur, vol, f0, f1) {
  const a = audio(); if (!a || !S.settings.sfx) return;
  const n = Math.floor(a.sampleRate * dur), buf = a.createBuffer(1, n, a.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
  const src = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(), t = a.currentTime + at;
  src.buffer = buf; f.type = 'bandpass'; f.Q.value = .8;
  f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + dur * .2); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(f).connect(g).connect(a.destination); src.start(t); src.stop(t + dur + .05);
}
const sfx = {
  page: () => noise(0, .45, .22, 500, 2600),
  whistle: at => tone(500, at, .45, 'sine', .035, 1500),
  bang: at => { noise(at, .5, .5, 1400, 120); for (let i = 1; i < 6; i++) noise(at + .12 + i * .05 + Math.random() * .04, .05, .12, 4000, 3000); },
  tap: () => tone(700, 0, .07, 'sine', .08),
  ding: () => [659, 784, 988, 1319].forEach((f, i) => tone(f, i * .08, .28)),
  buzz: () => tone(300, 0, .3, 'sine', .14, 170),
  fanfare: () => [[523, 0], [659, .14], [784, .28], [1047, .42], [784, .62], [1047, .76]].forEach(([f, t]) => tone(f, t, .32, 'triangle', .18)),
  hop: () => tone(400, 0, .18, 'sine', .1, 800),
};

/* ---------------- Voices: Italian for the words, English for the rest ---------------- */
const synth = window.speechSynthesis;
let itVoice = null, enVoice = null;
function loadVoices() {
  if (!synth) return;
  const all = synth.getVoices();
  const it = all.filter(x => /^it/i.test(x.lang));
  itVoice = it.find(x => /alice|federica|elsa|paola|google/i.test(x.name)) || it[0] || null;
  const en = all.filter(x => /^en/i.test(x.lang));
  const mine = (navigator.language || '').toLowerCase();
  enVoice = en.find(x => x.lang.toLowerCase().replace('_', '-') === mine && x.localService) || en.find(x => x.default) || en.find(x => x.localService) || en[0] || null;
}
if (synth) { loadVoices(); synth.addEventListener?.('voiceschanged', loadVoices); }
const IT = (t, o) => ['it', t, o], EN = (t, o) => ['en', t, o];
// say(...parts): each part is [lang, text, {pitch, rate}]; a plain string is Italian.
// Returns a promise that settles when the last part has been spoken (or soon, if it can't be).
function say(...parts) {
  return new Promise(done => {
    if (!synth || !S.settings.voice) return done();
    synth.cancel();
    let over = false; const end = () => { if (!over) { over = true; done(); } };
    setTimeout(end, 8000);
    setTimeout(() => {
      let last = null;
      for (let part of parts) {
        if (typeof part === 'string') part = IT(part);
        const [lang, text, o = {}] = part;
        const u = new SpeechSynthesisUtterance(text.replace(/’/g, "'"));
        if (lang === 'it') { u.lang = 'it-IT'; if (itVoice) u.voice = itVoice; u.rate = .8; }
        else { u.lang = enVoice?.lang || 'en-GB'; if (enVoice) u.voice = enVoice; u.rate = .95; }
        u.pitch = 1.1;
        if (o.pitch) u.pitch = o.pitch; if (o.rate) u.rate = o.rate;
        synth.speak(u); last = u;
      }
      if (last) { last.onend = end; last.onerror = end; } else end();
    }, 60);
  });
}
const wait = ms => new Promise(r => setTimeout(r, ms));
// Cheers: never the same one twice in a row.
const PRAISE = ['Brilliant!', 'Woohoo! You got it!', 'Amazing! You\'re a superstar!', 'Fantastic! High five!', 'Hooray! That\'s right!',
  'Wow! First try!', 'Spot on! So clever!', 'Yippee! Well done!', 'Awesome work!', 'You\'re a word wizard!', 'Boom! Nailed it!',
  'Ta-da! Perfect!', 'Super duper!', 'Wow, you know so much Italian!'];
const NAMED = n => [`Brilliant, ${n}!`, `Way to go, ${n}!`, `${n}, you're amazing!`, `Go ${n}, go!`, `Clever ${n}!`];
const RETRY = ['There it is! You found it!', 'Yes, that\'s the one! Great finding!', 'You got there! Good trying!',
  'Found it! Well done for not giving up!', 'That\'s it! Clever you!', 'Hooray, you found it!'];
const STREAK = { 3: 'Three in a row! You\'re on fire!', 5: 'Five in a row! Unstoppable!', 8: 'Eight in a row! Incredible!',
  10: 'Ten in a row! You\'re a champion!', 15: 'Fifteen in a row! Wow wow wow!', 20: 'Twenty in a row! Legendary!' };
let lastCheer = '';
const fresh = list => { let c; do c = pick(list); while (c === lastCheer && list.length > 1); return (lastCheer = c); };

/* ---------------- Effects ---------------- */
const cv = $('#fx'), cx = cv.getContext('2d');
let parts = [], fxRun = false, snowUntil = 0;
const COLORS = ['#FFB400', '#E0457B', '#33B95A', '#2E9BD6', '#9266CC', '#FF6B3D'];
const SPARK = ['#FFD23F', '#FF4F79', '#3DDC84', '#4FC3F7', '#C77DFF', '#FF8C42', '#FFFFFF'];
function sizeFx() { const r = devicePixelRatio || 1; cv.width = innerWidth * r; cv.height = innerHeight * r; cx.setTransform(r, 0, 0, r, 0, 0); }
function burst(x, y, n = 46) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2, v = 4 + Math.random() * 8;
    parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 5, r: 5 + Math.random() * 6, c: pick(COLORS), rot: Math.random() * 6, vr: (Math.random() - .5) * .4, life: 70 + Math.random() * 40, sq: Math.random() < .6 });
  }
  runFx();
}
function rain(ms, snow) {
  const end = performance.now() + ms;
  if (snow) snowUntil = end + 4000;
  const add = () => {
    for (let i = 0; i < 4; i++) parts.push({ x: Math.random() * innerWidth, y: -20, vx: (Math.random() - .5) * 2, vy: 2 + Math.random() * 3, r: 5 + Math.random() * 6, c: pick(COLORS), rot: Math.random() * 6, vr: (Math.random() - .5) * .3, life: 400, sq: true, slow: true });
    if (performance.now() < end) setTimeout(add, 70);
  };
  add(); runFx();
}
// Quick fireworks: rockets shoot up and burst into glowing sparks.
function fireworks(n = 3) {
  for (let k = 0; k < n; k++) {
    const at = k * .22;
    setTimeout(() => {
      const x = innerWidth * (.18 + Math.random() * .64), ty = innerHeight * (.14 + Math.random() * .26), y = innerHeight + 10;
      parts.push({ rocket: true, x, y, px: x, py: y, vx: (Math.random() - .5) * 1.5, vy: -Math.sqrt(2 * .2 * (y - ty)), c: pick(SPARK), life: 200 });
      runFx();
    }, at * 1000);
    sfx.whistle(at); sfx.bang(at + .62);
  }
}
function explode(p) {
  const n = 64, c2 = pick(SPARK);
  for (let i = 0; i < n; i++) {
    const a = i / n * Math.PI * 2, v = 2.5 + Math.random() * 4.5;
    parts.push({ spark: true, x: p.x, y: p.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, c: i % 3 ? p.c : c2, life: 45 + Math.random() * 30, max: 75 });
  }
  parts.push({ flash: true, x: p.x, y: p.y, life: 8 });
}
function runFx() {
  if (fxRun) return; fxRun = true;
  const step = () => {
    cx.clearRect(0, 0, innerWidth, innerHeight);
    if (performance.now() < snowUntil && Math.random() < .5) parts.push({ x: Math.random() * innerWidth, y: -10, vx: 0, vy: 1 + Math.random() * 1.5, r: 3 + Math.random() * 4, c: '#fff', life: 600, snow: true });
    parts = parts.filter(p => p.life > 0 && p.y < innerHeight + 40);
    for (const p of parts.slice()) {
      p.life--;
      cx.save();
      if (p.rocket) {
        p.px = p.x; p.py = p.y; p.x += p.vx; p.y += p.vy; p.vy += .2;
        cx.strokeStyle = p.c; cx.lineWidth = 3; cx.lineCap = 'round'; cx.shadowColor = p.c; cx.shadowBlur = 10;
        cx.beginPath(); cx.moveTo(p.px, p.py + 10); cx.lineTo(p.x, p.y); cx.stroke();
        if (p.vy >= -1) { p.life = 0; explode(p); }
      } else if (p.spark) {
        p.x += p.vx; p.y += p.vy; p.vx *= .965; p.vy = p.vy * .965 + .07;
        cx.globalCompositeOperation = 'lighter'; cx.globalAlpha = Math.min(1, p.life / 30) * (Math.random() < .15 ? .4 : 1);
        cx.fillStyle = p.c; cx.shadowColor = p.c; cx.shadowBlur = 8;
        cx.beginPath(); cx.arc(p.x, p.y, 2.8, 0, 7); cx.fill();
      } else if (p.flash) {
        cx.globalCompositeOperation = 'lighter'; cx.globalAlpha = p.life / 8 * .6;
        const g = cx.createRadialGradient(p.x, p.y, 0, p.x, p.y, 90); g.addColorStop(0, '#fff'); g.addColorStop(1, 'rgba(255,255,255,0)');
        cx.fillStyle = g; cx.beginPath(); cx.arc(p.x, p.y, 90, 0, 7); cx.fill();
      } else {
        p.x += p.vx; p.y += p.vy;
        if (p.snow) { p.x += Math.sin(p.y / 30); } else if (p.slow) { p.vy = Math.min(p.vy + .02, 4); } else { p.vy += .35; p.vx *= .98; }
        cx.translate(p.x, p.y); cx.globalAlpha = Math.min(1, p.life / 25);
        if (p.snow) { cx.fillStyle = '#fff'; cx.shadowColor = 'rgba(60,100,140,.5)'; cx.shadowBlur = 3; cx.beginPath(); cx.arc(0, 0, p.r, 0, 7); cx.fill(); }
        else { p.rot += p.vr; cx.rotate(p.rot); cx.fillStyle = p.c; if (p.sq) cx.fillRect(-p.r / 2, -p.r / 3, p.r, p.r * .66); else { cx.beginPath(); cx.arc(0, 0, p.r / 2, 0, 7); cx.fill(); } }
      }
      cx.restore();
    }
    if (parts.length || performance.now() < snowUntil) requestAnimationFrame(step); else { fxRun = false; cx.clearRect(0, 0, innerWidth, innerHeight); }
  };
  requestAnimationFrame(step);
}
// Big cheer bubble that pops up over the word.
function cheer(text) {
  const el = document.createElement('div'); el.className = 'cheer'; el.textContent = text;
  el.style.background = pick(['#FF4F79', '#7B4DFF', '#FF8C1A', '#18B66A', '#1E90FF']);
  const r = $('#card').getBoundingClientRect();
  el.style.top = Math.max(70, r.top - 20) + 'px';
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 1900);
}
// A cookie jumps out of the picture and flies into the jar on the dashboard.
function flyCookie(fromEl) {
  const tgt = $('#play .dash .ck'), a = fromEl.getBoundingClientRect(), b = tgt.getBoundingClientRect();
  const el = document.createElement('div'); el.className = 'flyck'; el.innerHTML = ICONS['🍪'];
  document.body.appendChild(el);
  const x0 = a.left + a.width / 2 - 32, y0 = a.top + a.height / 2 - 32, x1 = b.left + b.width / 2 - 32, y1 = b.top + b.height / 2 - 32;
  const anim = el.animate([
    { transform: `translate(${x0}px,${y0}px) scale(.3) rotate(0)`, opacity: 0 },
    { transform: `translate(${x0}px,${y0 - 70}px) scale(1.4) rotate(-20deg)`, opacity: 1, offset: .35 },
    { transform: `translate(${x1}px,${y1}px) scale(.45) rotate(200deg)`, opacity: 1 }], { duration: 1000, easing: 'ease-in-out' });
  const done = () => {
    if (!el.isConnected) return; el.remove(); renderDash(); tone(1046, 0, .12, 'sine', .1); tone(1568, .07, .16, 'sine', .08);
    const c = $('#play .dash .ck'); c.classList.remove('bump'); void c.offsetWidth; c.classList.add('bump');
  };
  anim.onfinish = done; setTimeout(done, 1300);
}
// The player's dashboard: their buddy, name, cookies and milk. One copy per screen, all kept the same.
function renderDash() {
  const p = me(); if (!p) return;
  for (const d of document.querySelectorAll('.screen .dash')) {
    d.querySelector('.sv').innerHTML = mySleigh(p); d.querySelector('.nm').textContent = p.name;
    const g = d.querySelector('.gain'), n = d.closest('#play') && G ? Math.max(0, G.score - (G.pre | 0)) : 0;
    g.hidden = !n; g.textContent = '+' + n;
    d.querySelector('.ck .ic').innerHTML = ICONS['🍪']; d.querySelector('.ck b').textContent = p.cookies | 0;
    d.querySelector('.mk .ic').innerHTML = ICONS['🥛']; d.querySelector('.mk b').textContent = milk(p);
    d.setAttribute('title', `${p.cookies | 0} cookies, ${milk(p)} milk`);
  }
}
// Speaker buttons: tap to hear a word in English or Italian.
const SPK = '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M3 9v6h4l5 4V5L7 9z"/><path fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/></svg>';
const spk = (lang, text) => `<button type="button" class="spk ${lang}" data-lang="${lang}" data-text="${esc(text)}" aria-label="Hear it in ${lang === 'en' ? 'English' : 'Italian'}">${SPK}</button>`;
document.addEventListener('click', e => {
  const b = e.target.closest('.spk'); if (!b) return;
  e.stopPropagation(); e.preventDefault(); audio();
  b.classList.remove('talk'); void b.offsetWidth; b.classList.add('talk');
  say([b.dataset.lang, b.dataset.text]);
}, true);

/* ---------------- Screens ---------------- */
function show(id) {
  for (const s of document.querySelectorAll('.screen')) s.hidden = s.id !== id;
}
function overlay(id, on) { $('#' + id).hidden = !on; }
// Like a book: a copy of the current page turns over to show the next one underneath.
// dir 1 = forward (page turns right to left), -1 = back.
let turning = false;
function turnPage(dir, change) {
  const from = [...document.querySelectorAll('.screen')].find(s => !s.hidden);
  if (!from || turning || matchMedia('(prefers-reduced-motion: reduce)').matches) { change(); return; }
  turning = true;
  const page = from.cloneNode(true), sc = from.querySelector('#mapScroll');
  page.classList.remove('screen'); page.classList.add('turning'); page.setAttribute('aria-hidden', 'true');
  page.style.transformOrigin = dir > 0 ? 'left center' : 'right center';
  page.insertAdjacentHTML('beforeend', `<div class="pshade" style="background:linear-gradient(${dir > 0 ? 'to left' : 'to right'},rgba(0,0,0,.4),rgba(0,0,0,0) 70%)"></div>`);
  const under = document.createElement('div'); under.className = 'under';
  document.body.append(under, page);
  if (sc) page.querySelector('#mapScroll').scrollTop = sc.scrollTop;
  try { change(); } catch (e) { console.error(e); }
  sfx.page();
  const T = 'perspective(2400px) rotateY(';
  const D = 1000, sg = dir > 0 ? -1 : 1;
  const a = page.animate([{ transform: T + '0deg)' }, { transform: T + sg * 40 + 'deg)', offset: .35 }, { transform: T + sg * 90 + 'deg)', offset: .6 }, { transform: T + sg * 180 + 'deg)' }],
    { duration: D, easing: 'ease-in-out' });
  page.lastElementChild.animate([{ opacity: 0 }, { opacity: 1 }], { duration: D * .6, fill: 'forwards' });
  under.animate([{ opacity: .6 }, { opacity: .6, offset: .5 }, { opacity: 0 }], { duration: D });
  const end = () => { page.remove(); under.remove(); turning = false; };
  a.onfinish = end; setTimeout(end, D + 400);
}

/* ---- Who plays ---- */
function renderWho() {
  $('#players').innerHTML = S.players.map(p => `
    <button class="pcard" data-id="${esc(p.id)}"><span class="sv">${mySleigh(p)}</span><span class="nm">${esc(p.name)}</span>
    <span class="mini">${ic('🍪')}${p.cookies | 0}${ic('🥛')}${milk(p)}</span></button>`).join('') +
    `<button class="pcard add" id="addPlayer"><span class="addplus">+</span><span class="nm">New player</span></button>`;
  show('who');
}
$('#players').addEventListener('click', e => {
  const b = e.target.closest('.pcard'); if (!b) return;
  audio(); sfx.tap();
  if (b.id === 'addPlayer') return openNewPlayer();
  S.current = b.dataset.id; save();
  const ip = resumable(me()), hi = `Welcome back, ${me().name}!`;
  if (ip) openBook(ip.li, () => ip.learn ? startLearn(ip.li, ip.page, hi) : startLevel(ip.li, false, hi));
  else turnPage(1, () => { say(EN(`Hi ${me().name}!`)); openMap(); });
});

/* ---- New player ---- */
let npAvatar = AVATARS[0];
function openNewPlayer() {
  const used = new Set(S.players.map(p => p.avatar));
  npAvatar = AVATARS.find(a => !used.has(a)) || AVATARS[0];
  $('#npName').value = '';
  $('#npAvatars').innerHTML = AVATARS.map(a => `<button type="button" data-a="${a}" class="${a === npAvatar ? 'on' : ''}" aria-label="Buddy">${ICONS[a]}</button>`).join('');
  overlay('newPlayer', true);
  setTimeout(() => $('#npName').focus(), 100);
}
$('#npAvatars').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  npAvatar = b.dataset.a; sfx.tap();
  for (const x of $('#npAvatars').children) x.classList.toggle('on', x === b);
});
$('#npCancel').onclick = () => overlay('newPlayer', false);
$('#npForm').addEventListener('submit', e => {
  e.preventDefault();
  const name = $('#npName').value.trim().slice(0, 14) || 'Player';
  const p = { id: 'p' + Date.now().toString(36), name, avatar: npAvatar, levels: {}, cookies: 0, unlockAll: false };
  S.players.push(p); S.current = p.id; save();
  navigator.storage?.persist?.().catch(() => {});
  overlay('newPlayer', false);
  say(EN(`Hi ${name}! Let's go and find Santa!`));
  turnPage(1, () => openMap());
});

/* ---- Map ---- */
let walkFrom = null;
function openMap() {
  const p = me(); if (!p) return renderWho();
  // If new books opened since the map was last shown, the buddy hops along to the newest one.
  const r = reach(p);
  walkFrom = typeof p.lastReach === 'number' && r > p.lastReach ? p.lastReach : null;
  p.lastReach = r; save();
  show('map');
  renderMap();
}
function renderMap() {
  const p = me(), inner = $('#mapInner'), n = LEVELS.length;
  renderDash();
  // On wide screens the dashboard sits on the left, so the trail moves over to make room.
  const ox = getComputedStyle($('#meBtn')).position === 'fixed' ? $('#meBtn').getBoundingClientRect().right + 10 : 0;
  const W = (inner.clientWidth || innerWidth) - ox;
  const gap = 165, top = 330, bottom = 230, H = top + (n - 1) * gap + bottom;
  inner.style.height = H + 'px';
  const amp = Math.min(W * .28, 210);
  const pts = LEVELS.map((l, i) => [i === n - 1 ? W / 2 : W / 2 + amp * Math.sin(i * 1.3 + .6), H - bottom - i * gap]);
  const start = [W / 2, H - 70];
  const all = [start, ...pts];
  // Smooth path through all points (Catmull-Rom to Bezier), one segment per step.
  const seg = [];
  for (let i = 0; i < all.length - 1; i++) {
    const p0 = all[i - 1] || all[i], p1 = all[i], p2 = all[i + 1], p3 = all[i + 2] || p2;
    seg.push(`M${p1[0]},${p1[1]} C${p1[0] + (p2[0] - p0[0]) / 6},${p1[1] + (p2[1] - p0[1]) / 6} ${p2[0] - (p3[0] - p1[0]) / 6},${p2[1] - (p3[1] - p1[1]) / 6} ${p2[0]},${p2[1]}`);
  }
  const fr = reach(p), ip = resumable(p);
  // Stepping stones along each segment: gold once walked, grey ahead.
  const tmp = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  let pebbles = '';
  seg.forEach((d, i) => {
    tmp.setAttribute('d', d);
    const len = tmp.getTotalLength(), k = Math.max(2, Math.round(len / 42));
    const walked = isOpen(p, i);
    for (let j = 1; j < k; j++) {
      const t = len * j / k;
      if (t < 56 || len - t < 56) continue;
      const q = tmp.getPointAtLength(t), q2 = tmp.getPointAtLength(Math.min(len, t + 1));
      const ang = Math.atan2(q2.y - q.y, q2.x - q.x) * 180 / Math.PI;
      pebbles += `<ellipse cx="${q.x.toFixed(1)}" cy="${q.y.toFixed(1)}" rx="15" ry="10" transform="rotate(${ang.toFixed(0)} ${q.x.toFixed(1)} ${q.y.toFixed(1)})" fill="${walked ? '#FFD45C' : '#E3DCCB'}" stroke="${walked ? '#E0A800' : '#C4BBA6'}" stroke-width="3"/>`;
    }
  });
  // Scenery: meadow at the start, forest in the middle, snow near Santa.
  let deco = '';
  let seed = 7; const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
  for (let y = H - 120; y > 90; y -= 70) {
    const f = 1 - y / H;
    const set = f < .35 ? ['🌼', '🌳', '🌻', '🌼'] : f < .7 ? ['🌳', '🍄', '🌲', '🌼'] : ['🌲', '❄️', '⛄', '🌲'];
    for (const side of [0, 1]) {
      if (rnd() < .35) continue;
      const x = side ? W - 26 - rnd() * W * .13 : 26 + rnd() * W * .13;
      const near = pts.some(q => Math.abs(q[0] - x) < 80 && Math.abs(q[1] - y) < 80);
      if (near) continue;
      const s = 30 + rnd() * 22;
      deco += `<div class="deco" style="left:${x}px;top:${y}px;width:${s}px">${ICONS[pick(set)]}</div>`;
    }
  }
  let snow = '';
  for (let i = 0; i < 26; i++) snow += `<i style="left:${(i * 37) % 100}%;animation-duration:${6 + (i % 5)}s;animation-delay:-${(i * 1.3) % 8}s;opacity:${.5 + (i % 3) * .2}"></i>`;
  const stars = best => [1, 2, 3].map(k => `<span class="${best >= k ? '' : 'off'}">${ICONS['⭐']}</span>`).join('');
  const stones = LEVELS.map((l, i) => {
    const r = p.levels[l.id], open = isOpen(p, i), last = i === n - 1;
    const cls = ['stone', open ? '' : 'locked', i === fr && open && !r ? 'current' : '', last ? 'final' : ''].join(' ');
    const going = ip && ip.li === i ? `<span class="resume" title="Carry on">${ip.learn ? 'Learning' : ip.idx + '/' + l.words.length}</span>` : '';
    return `<button class="${cls}" data-i="${i}" style="left:${pts[i][0]}px;top:${pts[i][1]}px;--c:${l.color}" aria-label="${esc(l.en)}${open ? '' : ' (locked)'}">
      <span class="disc">${ic(l.icon)}${open ? '' : `<span class="lockb">${ICONS['🔒']}</span>`}${going}</span>
      <span class="name">${last ? 'Santa' : esc(l.en)}</span>
      <span class="st">${r ? stars(r.stars) : open || !COOKIE_NEED[i] ? '' : `<span class="need">${ic('🍪')}${COOKIE_NEED[i]}${MILK_NEED[i] ? ic('🥛') + MILK_NEED[i] : ''}</span>`}</span></button>`;
  }).join('');
  inner.innerHTML = `<div class="snow">${snow}</div><div class="mapc" style="left:${ox}px;width:${W}px;height:${H}px">
    <svg class="path" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${pebbles}</svg>${deco}
    <div class="deco" style="left:${start[0]}px;top:${start[1] - 10}px;width:70px">${ICONS['🏡']}</div>
    <div class="signpost" style="left:${start[0]}px;top:${start[1] + 38}px">Start</div>
    <div class="deco" style="left:${W / 2 - 110}px;top:${pts[n - 1][1] - 40}px;width:56px">${ICONS['🎄']}</div>
    <div class="deco" style="left:${W / 2 + 110}px;top:${pts[n - 1][1] - 30}px;width:56px">${ICONS['🦌']}</div>
    <div class="deco" style="left:${W / 2 + 92}px;top:${pts[n - 1][1] - 205}px;width:44px">${ICONS['🎁']}</div>
    <div class="signpost" style="left:${W / 2}px;top:${pts[n - 1][1] - 205}px;background:#D22F3C;box-shadow:0 4px 0 #8E1C26">North Pole</div>
    ${stones}<div class="walker"><div class="in">${mySleigh(p)}</div></div></div>`;
  // The player marker stands on the newest open stone (or the last one played).
  const target = Math.min(fr, n - 1);
  const wk = inner.querySelector('.walker');
  const place = i => { const [x, y] = i < 0 ? start : pts[i]; wk.style.left = x + 'px'; wk.style.top = (y - (i === n - 1 ? 64 : 46)) + 'px'; };
  const sc = $('#mapScroll');
  const scrollTo = (i, smooth) => sc.scrollTo({ top: (i < 0 ? start : pts[i])[1] - sc.clientHeight * .55, behavior: smooth ? 'smooth' : 'auto' });
  if (walkFrom !== null && walkFrom !== target) {
    wk.style.transition = 'none'; place(walkFrom); scrollTo(walkFrom); void wk.offsetWidth; wk.style.transition = '';
    setTimeout(() => {
      place(target); scrollTo(target, true); sfx.hop();
      setTimeout(() => {
        const st = inner.querySelector(`.stone[data-i="${target}"]`);
        if (st) { const b = st.getBoundingClientRect(); burst(b.left + b.width / 2, b.top + b.height / 3, 40); sfx.ding(); }
        if (target === n - 1) say(EN('Now let\'s go and see Santa!')); else say(EN(LEVELS[target].en), IT(LEVELS[target].title));
      }, 950);
    }, 1000);
    walkFrom = null;
  } else { place(target); scrollTo(target); }
}
$('#mapInner').addEventListener('click', e => {
  const b = e.target.closest('.stone'); if (!b) return;
  const i = +b.dataset.i;
  audio();
  if (booking || turning) return;
  const p = me();
  if (!isOpen(p, i)) {
    sfx.buzz(); b.animate([{ transform: 'translate(-50%,-50%)' }, { transform: 'translate(-56%,-50%)' }, { transform: 'translate(-44%,-50%)' }, { transform: 'translate(-50%,-50%)' }], { duration: 350 });
    say(EN(i > frontier(p) ? 'Finish the other books first!' : lockedText(needs(p, i), i) + ' Play a book again to earn more!')); return;
  }
  sfx.tap();
  const ip = resumable(p);
  openBook(i, () => (ip && ip.li === i && !ip.learn) ? startLevel(i) : startLearn(i, ip && ip.li === i ? ip.page : 0));
});
const plural = (n, one, many) => `${n} more ${n === 1 ? one : many}`;
function lockedText(n, i) {
  const what = i === LEVELS.length - 1 ? 'to reach Santa' : 'to open this book';
  if (n.ck && n.mk) return `You need ${plural(n.ck, 'cookie', 'cookies')} and ${plural(n.mk, 'glass of milk', 'glasses of milk')} ${what}!`;
  if (n.mk) return `You need ${plural(n.mk, 'glass of milk', 'glasses of milk')} ${what}! Win more stars to get more milk.`;
  return `You need ${plural(n.ck, 'cookie', 'cookies')} ${what}!`;
}
$('#meBtn').onclick = () => { sfx.tap(); turnPage(-1, renderWho); };

/* ---- Book cover: slides in from the side, then opens on the first page ---- */
let booking = false;
async function openBook(li, then) {
  if (booking || turning) return;
  booking = true;
  const L = LEVELS[li], r = me().levels[L.id], reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const cv = document.createElement('div'); cv.className = 'cover'; cv.style.setProperty('--c', L.color);
  cv.innerHTML = `<div class="cv-spine"></div><div class="cv-in">
    <span class="cv-tag">${li === LEVELS.length - 1 ? 'The last book!' : `Book ${li + 1} of ${LEVELS.length}`}</span>
    <div class="cv-pic">${ic(L.icon)}</div>
    <div class="cv-plate">
      <div class="row cv-en"><span>${esc(L.en)}</span>${spk('en', L.en)}</div>
      <div class="row cv-it" lang="it"><span>${esc(L.title)}</span>${spk('it', L.title)}</div>
    </div>
    ${r ? `<div class="cv-stars">${[1, 2, 3].map(k => `<span class="${r.stars >= k ? '' : 'off'}">${ICONS['⭐']}</span>`).join('')}</div>` : ''}
  </div>`;
  document.body.appendChild(cv);
  try {
    noise(0, .55, .2, 300, 1400);
    if (!reduce) await cv.animate([{ transform: 'translateX(115%) rotate(10deg)' }, { transform: 'translateX(-2%) rotate(-1.5deg)', offset: .8 }, { transform: 'none' }],
      { duration: 800, easing: 'cubic-bezier(.2,.8,.3,1)' }).finished;
    const t0 = performance.now();
    await Promise.race([say(EN(L.en), IT(L.title)), wait(4500)]);
    const rest = 1500 - (performance.now() - t0); if (rest > 0) await wait(rest);
    then();
    sfx.page();
    if (!reduce) {
      cv.classList.add('opening');
      await cv.animate([{ transform: 'perspective(2200px) rotateY(0deg)' }, { transform: 'perspective(2200px) rotateY(-70deg)', offset: .5 }, { transform: 'perspective(2200px) rotateY(-180deg)' }],
        { duration: 1100, easing: 'ease-in', fill: 'forwards' }).finished;
    }
  } catch (e) { console.error(e); }
  cv.remove(); booking = false;
}
let resizeT;
addEventListener('resize', () => {
  sizeFx(); clearTimeout(resizeT);
  resizeT = setTimeout(() => { if (!$('#map').hidden) renderMap(); if (!$('#play').hidden) layout(); if (!$('#learn').hidden) sizeLetters(); }, 120);
});

/* ---------------- My words: every word, coloured in once it was got right first time ---------------- */
function openDict() {
  const p = me(), known = p.known || {};
  let got = 0;
  $('#dictScroll').innerHTML = LEVELS.map((L, li) => {
    const n = L.words.filter(([w]) => known[L.id + ':' + w]).length; got += n;
    return `<section class="dsec" style="--c:${L.color}">
      <h3 class="dhead">${ic(L.icon)}<span>${esc(L.en)}</span><i lang="it">${esc(L.title)}</i><b>${n} / ${L.words.length}</b></h3>
      <div class="dgrid">${L.words.map(([w, i, en], k) => known[L.id + ':' + w]
        ? `<button type="button" class="dw" data-l="${li}" data-k="${k}" aria-label="${esc(en)}">${ic(i)}<span lang="it">${esc(w)}</span><small>${esc(en)}</small></button>`
        : `<button type="button" class="dw off" aria-label="Not learned yet">${ic(i)}<span>?</span></button>`).join('')}</div></section>`;
  }).join('');
  $('#dictCount').textContent = `${got} / ${LEVELS.reduce((t, L) => t + L.words.length, 0)}`;
  show('dict'); renderDash();
  $('#dictScroll').scrollTop = 0;
}
$('#dictScroll').addEventListener('click', e => {
  const b = e.target.closest('.dw'); if (!b) return;
  audio(); b.classList.remove('talk'); void b.offsetWidth; b.classList.add('talk');
  if (b.classList.contains('off')) { sfx.tap(); say(EN('Not learned yet! Get it right first time in the game to colour it in.')); return; }
  const [w, , en] = LEVELS[+b.dataset.l].words[+b.dataset.k];
  sfx.tap(); say(EN(en), IT(w));
});
$('#dictBtn').onclick = () => { if (turning || booking) return; audio(); sfx.tap(); turnPage(1, openDict); };
$('#dictBack').onclick = () => { sfx.tap(); synth?.cancel(); turnPage(-1, () => openMap()); };

/* ---------------- Learn: a picture book of the level's words ---------------- */
// One page per word: picture, English first, then the Italian word spelt out letter by letter and said aloud.
// The last page recaps every word and starts the game.
let LS = null;
function startLearn(li, page = 0, intro) {
  const L = LEVELS[li], p = me();
  LS = { li, L, page: Math.min(page, L.words.length), intro };
  $('#learn').style.setProperty('--c', L.color);
  $('#learnIcon').innerHTML = ICONS[L.icon]; $('#learnName').textContent = L.en;
  renderDash();
  $('#skipLearn').hidden = !(p.learned && p.learned[L.id]);
  show('learn');
  renderLearn();
}
function spellHTML(word) {
  const m = word.match(/^(Il|Lo|La|I|Gli|Le|L’)\s?(.*)$/), artLen = m ? m[1].length : 0;
  let k = 0;
  return word.split(' ').map(w => `<span class="sw">${[...w].map(ch => {
    const art = k < artLen; k++;
    return `<span class="lt${ch === '’' ? ' ap' : ''}${art ? ' art' : ''}">${esc(ch)}</span>`;
  }).join('')}</span>`).join('');
}
function sizeLetters() {
  const sp = $('#lpage .spell'); if (!sp) return;
  const longest = Math.max(...[...sp.querySelectorAll('.sw')].map(w => w.children.length));
  const avail = Math.min($('#lpage').clientWidth - 40, 760);
  const ls = Math.max(22, Math.min(54, avail / longest - 5, $('#lpage').clientHeight * .085));
  $('#lpage').style.setProperty('--ls', ls + 'px');
}
function renderLearn() {
  const { L, page } = LS, N = L.words.length, p = me();
  bank(p); p.inProgress = { li: LS.li, learn: true, page }; save();
  $('#lPrev').disabled = page === 0;
  $('#lNext').classList.remove('ready');
  $('#lNext').hidden = page >= N; $('#lAgain').hidden = page >= N;
  const tk = LS.token = {};
  const alive = () => LS && LS.token === tk && !$('#learn').hidden;
  if (page >= N) {
    // Last page: everything learnt, time to play.
    $('#lpage').innerHTML = `<p class="endTitle">You learned ${N} Italian words!</p>
      <div class="recap">${L.words.map(([w, i, en], k) => `<button type="button" data-k="${k}" style="animation-delay:${(.3 + k * .04).toFixed(2)}s">${ic(i)}<span lang="it">${esc(w)}</span><small>${esc(en)}</small></button>`).join('')}</div>
      <button id="letsPlay" class="btn">Let’s play!</button>
      <span class="lp-num">The end</span>`;
    p.learned = Object.assign(p.learned || {}, { [L.id]: true }); save();
    const li = LS.li;
    $('#lpage .recap').onclick = e => { const b = e.target.closest('button'); if (!b) return; audio(); const [w, , en] = L.words[+b.dataset.k]; say(IT(w), EN(en)); };
    $('#letsPlay').onclick = () => { sfx.tap(); synth?.cancel(); LS = null; turnPage(1, () => startLevel(li, true)); };
    setTimeout(() => { if (alive()) { sfx.fanfare(); rain(1200); say(EN(`Great listening, ${p.name}! Now let's play the game!`, { pitch: 1.2 })); } }, 700);
    return;
  }
  const [word, icon, meaning] = L.words[page];
  const m = word.match(/^(Il|Lo|La|I|Gli|Le|L’)\s?(.*)$/);
  const full = m ? `<span class="art">${esc(m[1])}</span>${m[1].endsWith('’') ? '' : '&nbsp;'}${esc(m[2])}` : esc(word);
  $('#lpage').innerHTML = `
    <div class="lp-pic" role="button" aria-label="Hear the Italian word">${ic(icon)}</div>
    <div class="lp-en"><span class="lab en">English</span><div class="row"><b>${esc(meaning)}</b>${spk('en', meaning)}</div></div>
    <div class="lp-it"><span class="lab it">Italian</span><div class="spell" lang="it">${spellHTML(word)}</div><div class="row lp-row"><div class="lp-word" lang="it">${full}</div>${spk('it', word)}</div></div>
    <span class="lp-num">${page + 1} of ${N}</span>`;
  sizeLetters();
  $('#lpage .lp-pic').onclick = () => { const el = $('#lpage .lp-pic'); el.classList.remove('wiggle'); void el.offsetWidth; el.classList.add('wiggle'); say(IT(word)); };
  (async () => {
    const intro = LS.intro; LS.intro = null;
    await wait(intro ? 400 : 900); if (!alive()) return;
    $('#lpage .lp-en').classList.add('on');
    await say(...(intro ? [EN(intro)] : []), EN(meaning, { pitch: 1.15 })); if (!alive()) return;
    await wait(250); if (!alive()) return;
    $('#lpage .lp-it').classList.add('on');
    const tiles = [...document.querySelectorAll('#lpage .lt')];
    for (let i = 0; i < tiles.length; i++) {
      await wait(i ? 120 : 200); if (!alive()) return;
      tiles[i].classList.add('on'); tone(520 * Math.pow(2, Math.min(i, 14) / 12), 0, .12, 'triangle', .08);
    }
    await wait(300); if (!alive()) return;
    $('#lpage .lp-row').classList.add('on'); sfx.ding();
    await say(IT(word)); if (!alive()) return;
    await wait(400); if (!alive()) return;
    await say(EN('Say it with me!', { pitch: 1.25 })); if (!alive()) return;
    await wait(300); if (!alive()) return;
    await say(IT(word, { rate: .7 })); if (!alive()) return;
    $('#lNext').classList.add('ready');
  })();
}
function learnTurn(dir) {
  if (!LS || turning) return;
  const np = LS.page + dir;
  if (np < 0 || np > LS.L.words.length) return;
  synth?.cancel(); sfx.tap();
  turnPage(dir, () => { LS.page = np; renderLearn(); });
}
$('#lNext').onclick = () => learnTurn(1);
$('#lPrev').onclick = () => learnTurn(-1);
$('#lAgain').onclick = () => { if (!LS) return; audio(); const [w, , en] = LS.L.words[LS.page]; say(EN(en), IT(w), IT(w, { rate: .7 })); };
$('#learnBack').onclick = () => { sfx.tap(); synth?.cancel(); LS = null; turnPage(-1, () => openMap()); };
$('#skipLearn').onclick = () => { if (!LS) return; sfx.tap(); synth?.cancel(); const li = LS.li; LS = null; turnPage(1, () => startLevel(li, true)); };
// Swipe pages like a book, or use the arrow keys.
{
  let x0 = null, y0 = 0;
  $('#learn').addEventListener('pointerdown', e => { x0 = e.clientX; y0 = e.clientY; });
  $('#learn').addEventListener('pointerup', e => {
    if (x0 === null) return;
    const dx = e.clientX - x0, dy = e.clientY - y0; x0 = null;
    if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) learnTurn(dx < 0 ? 1 : -1);
  });
  addEventListener('keydown', e => {
    if ($('#learn').hidden) return;
    if (e.key === 'ArrowRight') learnTurn(1); else if (e.key === 'ArrowLeft') learnTurn(-1);
  });
}

/* ---------------- Play ---------------- */
let G = null;
function startLevel(li, fresh, intro) {
  const p = me(), L = LEVELS[li], ip = resumable(p);
  G = { li, L, order: shuffle(L.words.map((_, i) => i)), idx: 0, score: 0, pre: 0, miss: 0, busy: false, results: [], intro };
  if (!fresh && ip && ip.li === li && !ip.learn) Object.assign(G, { order: ip.order, idx: ip.idx, score: ip.score | 0, pre: ip.v ? ip.pre | 0 : ip.score | 0, results: Array.isArray(ip.results) ? ip.results : [] });
  else { bank(p); delete p.inProgress; save(); }
  $('#play').style.setProperty('--c', L.color);
  $('#lvlIcon').innerHTML = ICONS[L.icon]; $('#lvlName').textContent = L.en;
  renderDash();
  $('#dots').innerHTML = L.words.map(() => '<i></i>').join('');
  G.streak = 0;
  show('play');
  overlay('win', false);
  round();
}
function round() {
  const { L, order, idx } = G;
  if (idx >= order.length) return finish();
  me().inProgress = { v: 2, li: G.li, order, idx, score: G.score, pre: G.pre, results: G.results }; save();
  const t = order[idx], tIcon = L.words[t][1];
  const n = Math.min(S.settings.choices, L.words.length);
  const others = shuffle(L.words.map((_, i) => i).filter(i => i !== t && L.words[i][1] !== tIcon)).slice(0, n - 1);
  G.target = t; G.miss = 0; G.busy = false;
  drawDots();
  $('#eng').hidden = true;
  const [w] = L.words[t];
  const m = w.match(/^(Il|Lo|La|I|Gli|Le|L’)\s?(.*)$/);
  $('#word').innerHTML = m ? `<span class="art">${esc(m[1])}</span>${m[1].endsWith("’") ? "" : "&nbsp;"}${esc(m[2])}` : esc(w);
  const card = $('#card'); card.className = ''; void card.offsetWidth; card.classList.add('in');
  const A = $('#arena');
  A.querySelectorAll('.slot').forEach(s => s.remove());
  A.insertAdjacentHTML('beforeend', shuffle([t, ...others]).map((i, k) =>
    `<div class="slot"><button class="tile" data-w="${i}" style="--d:${(.3 + k * .07).toFixed(2)}s" aria-label="Picture ${k + 1}">${ic(L.words[i][1])}</button></div>`).join(''));
  layout();
  const intro = G.intro; G.intro = null;
  setTimeout(() => intro ? say(EN(intro), IT(w)) : say(w), 650);
}
// Tracker at the top: a tick for right first time, a cross if it took more than one go.
const TICK = '<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="#fff" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const CROSS = '<svg viewBox="0 0 24 24"><path d="M7 7l10 10M17 7L7 17" fill="none" stroke="#fff" stroke-width="3.6" stroke-linecap="round"/></svg>';
function drawDots() {
  [...$('#dots').children].forEach((d, i) => {
    const r = G.results[i];
    d.className = r || (i === G.idx ? 'now' : '');
    d.innerHTML = r === 'good' ? TICK : r === 'meh' ? CROSS : '';
  });
}
function layout() {
  const A = $('#arena'), W = A.clientWidth, H = A.clientHeight, slots = [...A.querySelectorAll('.slot')], N = slots.length;
  if (!N || !W) return;
  const place = (pts, s) => slots.forEach((el, i) => {
    el.style.width = el.style.height = s + 'px';
    el.style.margin = `${-s / 2}px 0 0 ${-s / 2}px`;
    el.style.transform = `translate(${pts[i][0]}px,${pts[i][1]}px)`;
  });
  if (H > W * 1.2) {
    // Tall screen (phone held upright): pictures above and below the word.
    const pad = 8, gap = 14, cardH = Math.max(96, Math.min(150, H * .17));
    const halves = [Math.ceil(N / 2), Math.floor(N / 2)];
    const shape = c => { const cols = c <= 3 ? c : 2; return [cols, Math.ceil(c / cols)]; };
    const colsMax = Math.max(...halves.map(c => shape(c)[0])), rowsMax = Math.max(...halves.map(c => shape(c)[1]));
    const half = H / 2 - cardH / 2;
    const s = Math.min(170, (W - 2 * pad - (colsMax - 1) * gap) / colsMax, (half - gap * (rowsMax + .5)) / rowsMax);
    const pts = [];
    halves.forEach((c, h) => {
      const [cols, rows] = shape(c), sign = h ? 1 : -1;
      for (let i = 0; i < c; i++) {
        const r = Math.floor(i / cols), inRow = Math.min(cols, c - r * cols), col = i % cols;
        const sp = inRow > 1 ? Math.min((W - 2 * pad - s) / (inRow - 1), s * 1.45) : 0;
        pts.push([(col - (inRow - 1) / 2) * sp, sign * (cardH / 2 + half * (rows - r - .5) / rows)]);
      }
    });
    place(pts, s);
    return fitCard(W - 2 * pad, cardH - 6, 0);
  }
  const k = { 4: .3, 5: .27, 6: .25, 7: .23, 8: .215 }[N] || .22;
  const sMin = Math.max(64, Math.min(W, H) * .16);
  let s = Math.min(170, Math.max(64, Math.min(W, H) * k)), best;
  const pad = 8, hh = Math.max(44, Math.min(78, H * .12));
  for (let tries = 0; tries < 14; tries++) {
    const rx = Math.max(0, W / 2 - s / 2 - pad), ry = Math.max(0, H / 2 - s / 2 - pad - 4);
    best = null;
    for (const off of [-90, -90 + 180 / N]) {
      const pts = slots.map((_, i) => { const a = (off + i * 360 / N) * Math.PI / 180; return [rx * Math.cos(a), ry * Math.sin(a)]; });
      let md = 1e9;
      for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) md = Math.min(md, Math.max(Math.abs(pts[i][0] - pts[j][0]), Math.abs(pts[i][1] - pts[j][1])));
      let hw = W / 2 - pad;
      for (const [x, y] of pts) if (Math.abs(y) - s / 2 < hh + 6) hw = Math.min(hw, Math.abs(x) - s / 2 - 10);
      const c = { pts, hw, md };
      if (!best || (c.md >= s + 6) > (best.md >= s + 6) || ((c.md >= s + 6) === (best.md >= s + 6) && c.hw > best.hw)) best = c;
    }
    if ((best.md >= s + 6 && best.hw >= 115) || s * .93 < sMin) break;
    s *= .93;
  }
  place(best.pts, s);
  fitCard(Math.max(140, best.hw * 2), hh * 2);
}
function fitCard(maxW, maxH, slack = 30) {
  const card = $('#card'), word = $('#word');
  card.style.maxWidth = maxW + 'px';
  let fs = Math.min(56, Math.max(22, maxW / 6.5));
  word.style.fontSize = fs + 'px';
  while (fs > 16 && (word.scrollWidth > word.clientWidth + 1 || card.offsetHeight > maxH + slack)) { fs -= 2; word.style.fontSize = fs + 'px'; }
}
$('#arena').addEventListener('click', e => {
  const tile = e.target.closest('.tile');
  if (!tile) { if (e.target.closest('#card') && !e.target.closest('#eng')) { audio(); say(G.L.words[G.target][0]); } return; }
  if (G.busy || tile.classList.contains('no')) return;
  audio();
  const wi = +tile.dataset.w;
  if (wi === G.target) {
    G.busy = true;
    const first = G.miss === 0, game = G, [word, , meaning] = G.L.words[wi];
    G.results[G.idx] = first ? 'good' : 'meh';
    G.streak = first ? G.streak + 1 : 0;
    tile.classList.remove('hint'); tile.classList.add('ok');
    $('#card').classList.add('good');
    $('#eng').innerHTML = `<span>${esc(meaning)}</span>${spk('en', meaning)}`; $('#eng').hidden = false;
    sfx.ding();
    const r = tile.getBoundingClientRect();
    burst(r.left + r.width / 2, r.top + r.height / 2, first ? 40 : 26);
    if (first) { G.score++; const p = me(); (p.known ||= {})[G.L.id + ':' + word] = 1; p.inProgress.score = G.score; save(); flyCookie(tile); fireworks(3); }
    const line = !first ? fresh(RETRY) : STREAK[G.streak] || (Math.random() < .3 ? fresh(NAMED(me().name)) : fresh(PRAISE));
    cheer(line);
    drawDots();
    const spoken = say(EN(line, { pitch: 1.3, rate: 1.02 }), IT(word), EN(meaning + '!', { pitch: 1.15 }));
    Promise.all([spoken, wait(1700)]).then(() => wait(250)).then(() => {
      if (G !== game || game.left || $('#play').hidden) return;
      turnPage(1, () => { G.idx++; round(); });
    });
  } else {
    G.miss++;
    tile.classList.add('no');
    sfx.buzz();
    say(G.L.words[wi][0]);
    if (G.miss >= 2) {
      const right = $(`#arena .tile[data-w="${G.target}"]`); if (!right) return;
      setTimeout(() => { if (!G.busy) { right.classList.add('hint'); say(EN('Find'), IT(G.L.words[G.target][0])); } }, 1100);
    }
  }
});
$('#say').addEventListener('click', e => { e.stopPropagation(); audio(); say(G.L.words[G.target][0]); });
$('#backBtn').onclick = () => { sfx.tap(); synth?.cancel(); G.left = true; turnPage(-1, () => openMap()); };

// End of a level: the cookies and milk just won jump one by one into the back of the sleigh.
function loadSleigh(box, p, ck0, mk0, gotCk, gotMk) {
  const tk = box.dataset.tk = String(Math.random());
  let ck = ck0, mk = mk0;
  const counts = () => { box.querySelector('.ck b').textContent = ck; box.querySelector('.mk b').textContent = mk; };
  box.querySelector('.ck .ic').innerHTML = ICONS['🍪']; box.querySelector('.mk .ic').innerHTML = ICONS['🥛'];
  box.querySelector('.lsl').innerHTML = sleighHTML(p.avatar, ck, mk); counts();
  const gain = box.querySelector('.lgain');
  gain.innerHTML = [...Array(gotCk)].map(() => `<span class="gi">${ICONS['🍪']}</span>`).join('') + [...Array(gotMk)].map(() => `<span class="gi mk">${ICONS['🥛']}</span>`).join('');
  gain.hidden = !(gotCk + gotMk);
  if (!(gotCk + gotMk)) return;
  const items = [...gain.children], step = Math.max(110, Math.min(220, 2600 / items.length));
  items.forEach((it, k) => setTimeout(() => {
    if (box.dataset.tk !== tk || box.closest('.ov').hidden) return;
    const a = it.getBoundingClientRect(), b = box.querySelector('.sl-load').getBoundingClientRect();
    const el = document.createElement('div'); el.className = 'flyck small'; el.innerHTML = it.innerHTML;
    document.body.appendChild(el); it.style.visibility = 'hidden';
    const x0 = a.left + a.width / 2 - 20, y0 = a.top + a.height / 2 - 20, x1 = b.left + b.width / 2 - 20, y1 = b.top + b.height * .6 - 20;
    const anim = el.animate([{ transform: `translate(${x0}px,${y0}px)` }, { transform: `translate(${(x0 + x1) / 2}px,${Math.min(y0, y1) - 70}px) rotate(160deg)`, offset: .5 },
      { transform: `translate(${x1}px,${y1}px) rotate(330deg) scale(.6)` }], { duration: 650, easing: 'ease-in-out' });
    anim.onfinish = () => {
      el.remove();
      if (it.classList.contains('mk')) mk++; else ck++;
      counts(); tone(700 * Math.pow(2, Math.min(k, 24) / 24), 0, .09, 'sine', .07);
      const sl = box.querySelector('.lsl'); sl.innerHTML = sleighHTML(p.avatar, ck, mk);
      sl.classList.remove('bump'); void sl.offsetWidth; sl.classList.add('bump');
      if (k === items.length - 1) { sfx.ding(); renderDash(); const r = sl.getBoundingClientRect(); burst(r.left + r.width * .3, r.top + r.height * .3, 30); }
    };
  }, 1400 + k * step));
}
function finish() {
  const p = me(), { L, li, score } = G, total = L.words.length;
  const stars = score / total >= .9 ? 3 : score / total >= .6 ? 2 : 1;
  const prev = p.levels[L.id];
  const firstTime = !prev, milkBefore = milk(p), reachBefore = reach(p), ckBefore = p.cookies | 0, gotCk = Math.max(0, score - (G.pre | 0));
  p.cookies = ckBefore + gotCk; G.pre = score;
  delete p.inProgress;
  p.levels[L.id] = { best: Math.max(score, prev?.best || 0), stars: Math.max(stars, prev?.stars || 0), plays: (prev?.plays || 0) + 1 };
  save();
  const gotMilk = milk(p) - milkBefore;
  sfx.fanfare(); rain(1800);
  if (li === LEVELS.length - 1 && firstTime) {
    $('#final .santa').innerHTML = ICONS['🎅'];
    overlay('final', true); rain(6000, true);
    loadSleigh($('#final .load'), p, ckBefore, milkBefore, gotCk, gotMilk);
    setTimeout(() => say(EN(`Ho ho ho! Thank you for all the milk and cookies, ${p.name}! You made it!`), IT('Buon Natale!')), 700);
    return;
  }
  $('#win .bigstars').innerHTML = [1, 2, 3].map(k => `<span class="${stars >= k ? '' : 'off'}" style="animation-delay:${.15 + k * .18}s">${ICONS['⭐']}</span>`).join('');
  $('#winTitle').textContent = stars === 3 ? 'Amazing!' : stars === 2 ? 'Great job!' : 'Well done!';
  loadSleigh($('#win .load'), p, ckBefore, milkBefore, gotCk, gotMilk);
  const ni = li + 1, last = ni === LEVELS.length - 1;
  let note = '';
  if (ni < LEVELS.length) {
    if (reach(p) > reachBefore) note = last ? 'You opened the path to Santa!' : `You opened the next book: ${LEVELS[ni].en}!`;
    else if (!isOpen(p, ni) && ni <= frontier(p)) note = lockedText(needs(p, ni), ni).replace('this book', 'the next book') + ' Play a book again to earn more.';
  }
  if (!note && prev && score > prev.best) note = 'New best score!';
  $('#winNote').textContent = note;
  overlay('win', true);
  const treats = `You won ${gotCk} ${gotCk === 1 ? 'cookie' : 'cookies'}${gotMilk ? ` and ${gotMilk} ${gotMilk === 1 ? 'glass' : 'glasses'} of milk` : ''}!`;
  setTimeout(() => say(EN(`${$('#winTitle').textContent} ${p.name}! ${treats} ${note}`)), 600);
}
$('#nextBtn').onclick = () => { sfx.tap(); overlay('win', false); turnPage(1, () => openMap()); };
$('#againBtn').onclick = () => { sfx.tap(); overlay('win', false); turnPage(1, () => startLevel(G.li, true)); };
$('#finalBtn').onclick = () => { sfx.tap(); overlay('final', false); turnPage(1, () => openMap()); };

/* ---------------- Settings ---------------- */
function openSettings() {
  const p = me();
  [...$('#segChoices').children].forEach(b => b.classList.toggle('on', +b.dataset.n === S.settings.choices));
  $('#optVoice').checked = S.settings.voice; $('#optSfx').checked = S.settings.sfx; $('#optUnlock').checked = !!p.unlockAll;
  $('#voiceNote').hidden = !synth || !!itVoice;
  for (const b of ['#resetBtn', '#delBtn']) { $(b).classList.remove('armed'); }
  $('#resetBtn').textContent = 'Reset progress'; $('#delBtn').textContent = 'Delete player';
  overlay('settings', true);
}
$('#gear').onclick = () => { sfx.tap(); openSettings(); };
$('#segChoices').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  S.settings.choices = +b.dataset.n; save();
  [...$('#segChoices').children].forEach(x => x.classList.toggle('on', x === b));
});
$('#optVoice').onchange = e => { S.settings.voice = e.target.checked; save(); };
$('#optSfx').onchange = e => { S.settings.sfx = e.target.checked; save(); };
$('#optUnlock').onchange = e => { me().unlockAll = e.target.checked; if (!e.target.checked) delete me().lastReach; save(); };
function twoTap(btn, label, action) {
  btn.onclick = () => {
    if (!btn.classList.contains('armed')) { btn.classList.add('armed', 'danger'); btn.textContent = 'Tap again to confirm'; return; }
    action();
  };
}
twoTap($('#resetBtn'), 'Reset progress', () => {
  const p = me(); Object.assign(p, { levels: {}, cookies: 0, learned: {}, known: {} }); delete p.inProgress; delete p.lastReach;
  save(); overlay('settings', false); openMap();
});
twoTap($('#delBtn'), 'Delete player', () => {
  S.players = S.players.filter(p => p.id !== S.current); S.current = null; save();
  overlay('settings', false); turnPage(-1, renderWho);
});
$('#closeSettings').onclick = () => { overlay('settings', false); openMap(); };

/* ---------------- Boot ---------------- */
sizeFx();
renderWho();
// Offline: cache every file on the device (works when served over https, e.g. GitHub Pages).
if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}
}
