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
// Index of the first level not yet completed (levels before it are open).
const frontier = p => { const i = LEVELS.findIndex(l => !p.levels[l.id]); return i < 0 ? LEVELS.length - 1 : i; };
const isOpen = (p, i) => p.unlockAll || i <= frontier(p);
// A level left half way through, kept so the child carries on from the same word.
const resumable = p => {
  const ip = p?.inProgress, L = ip && LEVELS[ip.li];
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
const sfx = {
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
const IT = t => ['it', t], EN = t => ['en', t];
// say(...parts): each part is [lang, text]; a plain string is Italian.
function say(...parts) {
  if (!synth || !S.settings.voice) return;
  synth.cancel();
  setTimeout(() => {
    for (let part of parts) {
      if (typeof part === 'string') part = IT(part);
      const [lang, text] = part;
      const u = new SpeechSynthesisUtterance(text.replace(/’/g, "'"));
      if (lang === 'it') { u.lang = 'it-IT'; if (itVoice) u.voice = itVoice; u.rate = .8; }
      else { u.lang = enVoice?.lang || 'en-GB'; if (enVoice) u.voice = enVoice; u.rate = .95; }
      u.pitch = 1.1;
      synth.speak(u);
    }
  }, 60);
}
const PRAISE = ['Well done!', 'Yes!', 'Great job!', 'Brilliant!', 'Amazing!', 'Super!', 'You got it!', 'Fantastic!'];

/* ---------------- Effects ---------------- */
const cv = $('#fx'), cx = cv.getContext('2d');
let parts = [], fxRun = false, snowUntil = 0;
const COLORS = ['#FFB400', '#E0457B', '#33B95A', '#2E9BD6', '#9266CC', '#FF6B3D'];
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
function runFx() {
  if (fxRun) return; fxRun = true;
  const step = () => {
    cx.clearRect(0, 0, innerWidth, innerHeight);
    if (performance.now() < snowUntil && Math.random() < .5) parts.push({ x: Math.random() * innerWidth, y: -10, vx: 0, vy: 1 + Math.random() * 1.5, r: 3 + Math.random() * 4, c: '#fff', life: 600, snow: true });
    parts = parts.filter(p => p.life > 0 && p.y < innerHeight + 30);
    for (const p of parts) {
      p.life--; p.x += p.vx; p.y += p.vy;
      if (p.snow) { p.x += Math.sin(p.y / 30); } else if (p.slow) { p.vy = Math.min(p.vy + .02, 4); } else { p.vy += .35; p.vx *= .98; }
      cx.save(); cx.translate(p.x, p.y); cx.globalAlpha = Math.min(1, p.life / 25);
      if (p.snow) { cx.fillStyle = '#fff'; cx.shadowColor = 'rgba(60,100,140,.5)'; cx.shadowBlur = 3; cx.beginPath(); cx.arc(0, 0, p.r, 0, 7); cx.fill(); }
      else { p.rot += p.vr; cx.rotate(p.rot); cx.fillStyle = p.c; if (p.sq) cx.fillRect(-p.r / 2, -p.r / 3, p.r, p.r * .66); else { cx.beginPath(); cx.arc(0, 0, p.r / 2, 0, 7); cx.fill(); } }
      cx.restore();
    }
    if (parts.length || performance.now() < snowUntil) requestAnimationFrame(step); else { fxRun = false; cx.clearRect(0, 0, innerWidth, innerHeight); }
  };
  requestAnimationFrame(step);
}
function flyPlus(fromEl) {
  const a = fromEl.getBoundingClientRect(), b = $('#scoreChip').getBoundingClientRect();
  const el = document.createElement('div'); el.className = 'plus'; el.textContent = '+1';
  document.body.appendChild(el);
  const x0 = a.left + a.width / 2 - 20, y0 = a.top + a.height / 2 - 25;
  const anim = el.animate([
    { transform: `translate(${x0}px,${y0}px) scale(.5)`, opacity: 0 },
    { transform: `translate(${x0}px,${y0 - 50}px) scale(1.3)`, opacity: 1, offset: .35 },
    { transform: `translate(${b.left}px,${b.top}px) scale(.6)`, opacity: .9 }], { duration: 950, easing: 'ease-in-out' });
  anim.onfinish = () => { el.remove(); const c = $('#scoreChip'); c.classList.remove('bump'); void c.offsetWidth; c.classList.add('bump'); };
}

/* ---------------- Screens ---------------- */
function show(id) {
  for (const s of document.querySelectorAll('.screen')) s.hidden = s.id !== id;
}
function overlay(id, on) { $('#' + id).hidden = !on; }

/* ---- Who plays ---- */
function renderWho() {
  $('#players').innerHTML = S.players.map(p => `
    <button class="pcard" data-id="${esc(p.id)}"><span class="av">${ICONS[p.avatar]}</span><span class="nm">${esc(p.name)}</span>
    <span class="mini">${ic('⭐')}${points(p)}</span></button>`).join('') +
    `<button class="pcard add" id="addPlayer"><span class="addplus">+</span><span class="nm">New player</span></button>`;
  show('who');
}
$('#players').addEventListener('click', e => {
  const b = e.target.closest('.pcard'); if (!b) return;
  audio(); sfx.tap();
  if (b.id === 'addPlayer') return openNewPlayer();
  S.current = b.dataset.id; save();
  const ip = resumable(me());
  if (ip) startLevel(ip.li, false, `Welcome back, ${me().name}!`);
  else { say(EN(`Hi ${me().name}!`)); openMap(); }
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
  const p = { id: 'p' + Date.now().toString(36), name, avatar: npAvatar, levels: {}, unlockAll: false };
  S.players.push(p); S.current = p.id; save();
  navigator.storage?.persist?.().catch(() => {});
  overlay('newPlayer', false);
  say(EN(`Hi ${name}! Let's go and find Santa!`));
  openMap();
});

/* ---- Map ---- */
let walkFrom = null;
function openMap(from) {
  if (!me()) return renderWho();
  walkFrom = from ?? null;
  show('map');
  renderMap();
}
function renderMap() {
  const p = me(), inner = $('#mapInner'), W = inner.clientWidth || innerWidth, n = LEVELS.length;
  $('#meBtn .av').innerHTML = ICONS[p.avatar]; $('#meBtn .nm').textContent = p.name;
  $('#map .pts .ic').innerHTML = ICONS['⭐']; $('#totalPts').textContent = points(p);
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
  const fr = frontier(p), ip = resumable(p);
  // Stepping stones along each segment: gold once walked, grey ahead.
  const tmp = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  let pebbles = '';
  seg.forEach((d, i) => {
    tmp.setAttribute('d', d);
    const len = tmp.getTotalLength(), k = Math.max(2, Math.round(len / 42));
    const walked = i === 0 || !!p.levels[LEVELS[i - 1].id] || p.unlockAll;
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
    const going = ip && ip.li === i ? `<span class="resume" title="Carry on">${ip.idx}/${l.words.length}</span>` : '';
    return `<button class="${cls}" data-i="${i}" style="left:${pts[i][0]}px;top:${pts[i][1]}px;--c:${l.color}" aria-label="${esc(l.en)}${open ? '' : ' (locked)'}">
      <span class="disc">${ic(l.icon)}${open ? '' : `<span class="lockb">${ICONS['🔒']}</span>`}${going}</span>
      <span class="name">${last ? 'Santa' : esc(l.en)}</span>
      <span class="st">${r ? stars(r.stars) : ''}</span></button>`;
  }).join('');
  inner.innerHTML = `<div class="snow">${snow}</div>
    <svg class="path" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${pebbles}</svg>${deco}
    <div class="deco" style="left:${start[0]}px;top:${start[1] - 10}px;width:70px">${ICONS['🏡']}</div>
    <div class="signpost" style="left:${start[0]}px;top:${start[1] + 38}px">Start</div>
    <div class="deco" style="left:${W / 2 - 110}px;top:${pts[n - 1][1] - 40}px;width:56px">${ICONS['🎄']}</div>
    <div class="deco" style="left:${W / 2 + 110}px;top:${pts[n - 1][1] - 30}px;width:56px">${ICONS['🦌']}</div>
    <div class="deco" style="left:${W / 2 + 92}px;top:${pts[n - 1][1] - 205}px;width:44px">${ICONS['🎁']}</div>
    <div class="signpost" style="left:${W / 2}px;top:${pts[n - 1][1] - 205}px;background:#D22F3C;box-shadow:0 4px 0 #8E1C26">North Pole</div>
    ${stones}<div class="walker"><div class="in">${ICONS[p.avatar]}</div></div>`;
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
    }, 500);
    walkFrom = null;
  } else { place(fr === 0 && !p.levels[LEVELS[0].id] ? 0 : target); scrollTo(target); }
}
$('#mapInner').addEventListener('click', e => {
  const b = e.target.closest('.stone'); if (!b) return;
  const i = +b.dataset.i;
  audio();
  if (!isOpen(me(), i)) {
    sfx.buzz(); b.animate([{ transform: 'translate(-50%,-50%)' }, { transform: 'translate(-56%,-50%)' }, { transform: 'translate(-44%,-50%)' }, { transform: 'translate(-50%,-50%)' }], { duration: 350 });
    say(EN('Finish the other levels first!')); return;
  }
  sfx.tap(); startLevel(i);
});
$('#meBtn').onclick = () => { sfx.tap(); renderWho(); };
let resizeT;
addEventListener('resize', () => {
  sizeFx(); clearTimeout(resizeT);
  resizeT = setTimeout(() => { if (!$('#map').hidden) renderMap(); if (!$('#play').hidden) layout(); }, 120);
});

/* ---------------- Play ---------------- */
let G = null;
function startLevel(li, fresh, intro) {
  const L = LEVELS[li], ip = resumable(me());
  G = { li, L, order: shuffle(L.words.map((_, i) => i)), idx: 0, score: 0, miss: 0, busy: false, results: [], intro };
  if (!fresh && ip && ip.li === li) Object.assign(G, { order: ip.order, idx: ip.idx, score: ip.score | 0, results: Array.isArray(ip.results) ? ip.results : [] });
  $('#play').style.setProperty('--c', L.color);
  $('#lvlIcon').innerHTML = ICONS[L.icon]; $('#lvlName').textContent = L.en;
  $('#scoreChip .ic').innerHTML = ICONS['⭐']; $('#score').textContent = G.score;
  $('#dots').innerHTML = L.words.map(() => '<i></i>').join('');
  show('play');
  overlay('win', false);
  round();
}
function round() {
  const { L, order, idx } = G;
  if (idx >= order.length) return finish();
  me().inProgress = { li: G.li, order, idx, score: G.score, results: G.results }; save();
  const t = order[idx], tIcon = L.words[t][1];
  const n = Math.min(S.settings.choices, L.words.length);
  const others = shuffle(L.words.map((_, i) => i).filter(i => i !== t && L.words[i][1] !== tIcon)).slice(0, n - 1);
  G.target = t; G.miss = 0; G.busy = false;
  [...$('#dots').children].forEach((d, i) => { d.className = G.results[i] || (i === idx ? 'now' : ''); });
  const [w] = L.words[t];
  const m = w.match(/^(Il|Lo|La|I|Gli|Le|L’)\s?(.*)$/);
  $('#word').innerHTML = m ? `<span class="art">${esc(m[1])}</span>${m[1].endsWith("’") ? "" : "&nbsp;"}${esc(m[2])}` : esc(w);
  const card = $('#card'); card.className = ''; void card.offsetWidth; card.classList.add('in');
  const A = $('#arena');
  A.querySelectorAll('.slot').forEach(s => s.remove());
  A.insertAdjacentHTML('beforeend', shuffle([t, ...others]).map((i, k) =>
    `<div class="slot"><button class="tile" data-w="${i}" style="--d:${(k * .07).toFixed(2)}s" aria-label="Picture ${k + 1}">${ic(L.words[i][1])}</button></div>`).join(''));
  layout();
  const intro = G.intro; G.intro = null;
  setTimeout(() => intro ? say(EN(intro), IT(w)) : say(w), 350);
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
  if (!tile) { if (e.target.closest('#card')) { audio(); say(G.L.words[G.target][0]); } return; }
  if (G.busy || tile.classList.contains('no')) return;
  audio();
  const wi = +tile.dataset.w;
  if (wi === G.target) {
    G.busy = true;
    const first = G.miss === 0;
    G.results[G.idx] = first ? 'good' : 'meh';
    tile.classList.remove('hint'); tile.classList.add('ok');
    $('#card').classList.add('good');
    sfx.ding();
    const r = tile.getBoundingClientRect();
    burst(r.left + r.width / 2, r.top + r.height / 2, first ? 50 : 26);
    if (first) { G.score++; flyPlus(tile); setTimeout(() => { $('#score').textContent = G.score; }, 900); }
    if (first) say(EN(pick(PRAISE))); else say(EN('Yes!'), IT(G.L.words[wi][0]));
    $('#dots').children[G.idx].className = G.results[G.idx];
    setTimeout(() => {
      document.querySelectorAll('#arena .slot').forEach(s => s.classList.add('gone'));
      setTimeout(() => { G.idx++; round(); }, 330);
    }, 1500);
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
$('#backBtn').onclick = () => { sfx.tap(); synth?.cancel(); openMap(); };

function finish() {
  const p = me(), { L, li, score } = G, total = L.words.length;
  const stars = score / total >= .9 ? 3 : score / total >= .6 ? 2 : 1;
  const prev = p.levels[L.id];
  const firstTime = !prev;
  delete p.inProgress;
  p.levels[L.id] = { best: Math.max(score, prev?.best || 0), stars: Math.max(stars, prev?.stars || 0), plays: (prev?.plays || 0) + 1 };
  save();
  G.firstTime = firstTime;
  sfx.fanfare(); rain(1800);
  if (li === LEVELS.length - 1 && firstTime) {
    $('#final .santa').innerHTML = ICONS['🎅'];
    $('#final .ic').innerHTML = ICONS['⭐']; $('#finalPts').textContent = points(p);
    overlay('final', true); rain(6000, true);
    setTimeout(() => say(EN(`Ho ho ho! You made it, ${p.name}!`), IT('Buon Natale!')), 700);
    return;
  }
  $('#win .bigstars').innerHTML = [1, 2, 3].map(k => `<span class="${stars >= k ? '' : 'off'}" style="animation-delay:${.15 + k * .18}s">${ICONS['⭐']}</span>`).join('');
  $('#winTitle').textContent = stars === 3 ? 'Amazing!' : stars === 2 ? 'Great job!' : 'Well done!';
  $('#win .big-score .ic').innerHTML = ICONS['⭐'];
  $('#winScore').textContent = score; $('#winOf').textContent = ` out of ${total}`;
  const nextL = LEVELS[li + 1];
  $('#winNote').textContent = firstTime && nextL ? `You opened the next level: ${li + 1 === LEVELS.length - 1 ? 'Santa' : nextL.en}!` : (prev && score > prev.best ? 'New best score!' : '');
  overlay('win', true);
  setTimeout(() => say(EN(`${$('#winTitle').textContent} ${p.name}! You got ${score} ${score === 1 ? 'point' : 'points'}!`)), 600);
}
$('#nextBtn').onclick = () => { sfx.tap(); overlay('win', false); openMap(G.firstTime ? G.li : null); };
$('#againBtn').onclick = () => { sfx.tap(); startLevel(G.li, true); };
$('#finalBtn').onclick = () => { sfx.tap(); overlay('final', false); openMap(); };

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
$('#optUnlock').onchange = e => { me().unlockAll = e.target.checked; save(); };
function twoTap(btn, label, action) {
  btn.onclick = () => {
    if (!btn.classList.contains('armed')) { btn.classList.add('armed', 'danger'); btn.textContent = 'Tap again to confirm'; return; }
    action();
  };
}
twoTap($('#resetBtn'), 'Reset progress', () => { me().levels = {}; delete me().inProgress; save(); overlay('settings', false); renderMap(); });
twoTap($('#delBtn'), 'Delete player', () => {
  S.players = S.players.filter(p => p.id !== S.current); S.current = null; save();
  overlay('settings', false); renderWho();
});
$('#closeSettings').onclick = () => { overlay('settings', false); renderMap(); };

/* ---------------- Boot ---------------- */
sizeFx();
renderWho();
// Offline: cache every file on the device (works when served over https, e.g. GitHub Pages).
if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}
}
