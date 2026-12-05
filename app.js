'use strict';

// CBSE 2027 main-exam dates [subject, date, verify?]; all start 10:30 AM IST.
const PRESETS = {
  12: [
    ['Physics', '2027-02-16'], ['Engineering Graphics', '2027-02-17'], ['Physical Education', '2027-02-18'],
    ['Biotechnology', '2027-02-19'], ['Entrepreneurship', '2027-02-19'], ['Accountancy', '2027-02-23'],
    ['Geography', '2027-02-25'], ['Chemistry', '2027-02-27'], ['Psychology', '2027-03-02'], ['Yoga', '2027-03-04'],
    ['English Core', '2027-03-05'], ['Mathematics', '2027-03-09'], ['Applied Mathematics', '2027-03-09'],
    ['Home Science', '2027-03-11'], ['Hindi Core', '2027-03-13'], ['Economics', '2027-03-16'],
    ['Political Science', '2027-03-19'], ['Artificial Intelligence', '2027-03-20'], ['Biology', '2027-03-25'],
    ['History', '2027-03-27'], ['Sociology', '2027-03-30'],
    ['Computer Science', '2027-03-31', 1], ['Informatics Practices', '2027-03-31', 1],
    ['Business Studies', '2027-04-01'], ['Sanskrit Core', '2027-04-06'], ['Legal Studies', '2027-04-08'],
  ],
  10: [
    ['Painting', '2027-02-16'], ['Mathematics (Standard/Basic)', '2027-02-17'], ['Home Science', '2027-02-19'],
    ['Science', '2027-02-22'], ['Computer Applications / IT / AI', '2027-02-24'],
    ['English (Comm. / Lang & Lit)', '2027-02-26'], ['Sanskrit', '2027-03-01'], ['Hindi (Course A/B)', '2027-03-03'],
    ['Regional language (Tamil, Telugu, etc.)', '2027-03-04'], ['French', '2027-03-06'], ['Social Science', '2027-03-08'],
  ],
};

const MILE_PRESETS = [
  { cat: 'preboard', title: 'Pre-Board Examinations Begin', date: '2026-12-15' },
  { cat: 'practical', title: 'CBSE Practical & Internal Assessments', date: '2027-01-05' },
  { cat: 'admit', title: 'Board Exam Admit Card Release', date: '2027-02-02' },
  { cat: 'result', title: 'Expected CBSE Board Result Day', date: '2027-05-15' },
];

const STARTER_TOPICS = {
  Physics: ['Electrostatics & Capacitance', 'Current Electricity', 'Magnetism & Matter', 'Electromagnetic Induction & AC', 'Optics (Ray & Wave)', 'Modern Physics & Semiconductors'],
  Chemistry: ['Solutions & Electrochemistry', 'Chemical Kinetics', 'd & f Block Elements', 'Coordination Compounds', 'Aldehydes, Ketones & Carboxylic Acids', 'Biomolecules'],
  Mathematics: ['Relations, Functions & Matrices', 'Continuity & Differentiability', 'Integrals & Applications', 'Differential Equations', 'Vectors & 3D Geometry', 'Linear Programming & Probability'],
  'English Core': ['Reading Comprehension & Unseen Passages', 'Notice, Invitation & Formal Letters', 'Flamingo Prose Revision', 'Flamingo Poetry & Literary Devices', 'Vistas Supplementary Chapters'],
  'Computer Science': ['Python Revision & Functions', 'File Handling (Text, Binary, CSV)', 'Data Structures: Stacks', 'Computer Networks', 'Database & SQL Queries'],
  Biology: ['Sexual Reproduction in Plants & Humans', 'Principles of Inheritance & Molecular Basis', 'Human Health & Disease', 'Biotechnology & Applications', 'Ecology & Biodiversity'],
  Accountancy: ['Accounting for Partnership Firms', 'Goodwill & Reconstitution', 'Accounting for Share Capital', 'Debentures & Financial Statements', 'Cash Flow Statement'],
  Economics: ['National Income & Aggregates', 'Money, Banking & Govt Budget', 'Determination of Income & Employment', 'Indian Economic Development 1947-91', 'Current Challenges & Comparative Dev'],
  Science: ['Chemical Reactions, Acids & Metals', 'Life Processes & Control', 'Heredity & Environment', 'Light: Reflection & Refraction', 'Electricity & Magnetic Effects'],
};

const CAT_LABEL = { practical: 'Practical', admit: 'Admit Card', preboard: 'Pre-Board', result: 'Result Day', other: 'Milestone' };
const BADGES = [
  { id: 'first-spark', name: 'First Step', req: '1-day streak', tier: 'emerald', icon: '⚡', test: (st, done) => st >= 1 },
  { id: 'momentum-3', name: 'Momentum', req: '3-day streak', tier: 'blue', icon: '🔥', test: (st, done) => st >= 3 },
  { id: 'scholar-7', name: '7-Day Scholar', req: '7-day streak', tier: 'violet', icon: '📘', test: (st, done) => st >= 7 },
  { id: 'unstoppable-14', name: 'Unstoppable', req: '14-day streak', tier: 'amber', icon: '🏆', test: (st, done) => st >= 14 },
  { id: 'legend-30', name: 'Board Legend', req: '30-day streak', tier: 'rose', icon: '👑', test: (st, done) => st >= 30 },
  { id: 'finisher-5', name: 'Sprinter', req: '5 chapters done', tier: 'emerald', icon: '✓', test: (st, done) => done >= 5 },
];
const KEY = 'bec_v2';
const THEME_KEY = 'bb_theme';
const $ = id => document.getElementById(id);
const esc = s => String(s || '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const DUR = 3 * 36e5;
const IST = { timeZone: 'Asia/Kolkata' };
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;

const start = e => Date.parse(`${e.date}T${e.time || '10:30'}:00+05:30`);
const parts = ms => ({ d: Math.floor(ms / 864e5), h: Math.floor((ms % 864e5) / 36e5), m: Math.floor((ms % 36e5) / 6e4) });
const status = (e, now) => (now < start(e) ? 'up' : now < start(e) + DUR ? 'live' : 'done');
const fmtDate = dStr => new Date(`${dStr}T10:30:00+05:30`).toLocaleDateString('en-IN', { ...IST, weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
const fmtTime = e => new Date(start(e)).toLocaleTimeString('en-IN', { ...IST, hour: 'numeric', minute: '2-digit' });
const short = ms => { const p = parts(ms); return p.d ? `${p.d}d ${p.h}h` : `${p.h}h ${p.m}m`; };
const todayISO = () => new Date().toLocaleDateString('en-CA', IST);
const daysBetween = (aISO, bISO) => Math.round((Date.parse(`${bISO}T00:00:00+05:30`) - Date.parse(`${aISO}T00:00:00+05:30`)) / 864e5);

const emptyState = () => ({ exams: [], milestones: [], chapters: [], streak: { count: 0, lastDate: null, history: [] }, settings: { reminders: false, sound: true } });
let state = emptyState();
let currentUser = null;
let lastSig = null;
let toastTimer;
let syncTimer;
let cls = '12';
let activeView = 'today';
let chapFilter = 'all';
const seen = new Set();

// ===== Sound Effects (Web Audio API) =====
let audioCtx = null;
function playTone(freqs, dur = 0.09, type = 'sine', vol = 0.06) {
  if (state.settings?.sound === false) return;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    if (!audioCtx) audioCtx = new AC();
    if (audioCtx.state === 'suspended') audioCtx.resume();
    const now = audioCtx.currentTime;
    freqs.forEach((f, i) => {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(f, now + i * 0.055);
      gain.gain.setValueAtTime(0.001, now + i * 0.055);
      gain.gain.exponentialRampToValueAtTime(vol, now + i * 0.055 + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.055 + dur);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now + i * 0.055);
      osc.stop(now + i * 0.055 + dur + 0.02);
    });
  } catch { /* audio blocked or unsupported */ }
}
const sfx = {
  tap: () => playTone([520], 0.045, 'triangle', 0.03),
  add: () => playTone([523.25, 659.25, 783.99], 0.11, 'sine', 0.055),
  check: () => playTone([587.33, 880], 0.14, 'sine', 0.065),
  uncheck: () => playTone([420, 320], 0.08, 'sine', 0.04),
  streak: () => playTone([523.25, 659.25, 783.99, 1046.5], 0.16, 'triangle', 0.065),
  warn: () => playTone([240, 200], 0.1, 'sawtooth', 0.035),
};

// ===== Confetti Particle Burst =====
function burst(cx = innerWidth / 2, cy = innerHeight * 0.35) {
  if (RM) return;
  const cv = $('fxCanvas');
  if (!cv) return;
  const ctx = cv.getContext('2d');
  cv.width = innerWidth;
  cv.height = innerHeight;
  const colors = ['#2563EB', '#059669', '#7C3AED', '#F59E0B', '#E11D48'];
  const pts = Array.from({ length: 28 }, (_, i) => {
    const ang = (Math.PI * 2 * i) / 28 + (Math.random() - 0.5) * 0.4;
    const spd = 2.5 + Math.random() * 4.5;
    return { x: cx, y: cy, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd - 2, r: 3 + Math.random() * 3, c: colors[i % colors.length], a: 1 };
  });
  function step() {
    ctx.clearRect(0, 0, cv.width, cv.height);
    let alive = false;
    for (const p of pts) {
      p.x += p.vx; p.y += p.vy; p.vy += 0.18; p.a -= 0.024;
      if (p.a > 0) {
        alive = true;
        ctx.globalAlpha = Math.max(0, p.a);
        ctx.fillStyle = p.c;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
    if (alive) requestAnimationFrame(step);
    else ctx.clearRect(0, 0, cv.width, cv.height);
  }
  requestAnimationFrame(step);
}

function toneClass(subj) {
  let h = 0;
  for (let i = 0; i < subj.length; i++) h = (h * 31 + subj.charCodeAt(i)) | 0;
  return `tone-${Math.abs(h) % 6}`;
}

function loadLocal() {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY)) || JSON.parse(localStorage.getItem('bec_v1'));
    if (raw && Array.isArray(raw.exams)) {
      state = { ...emptyState(), ...raw };
    }
  } catch { /* ignore corrupt storage */ }
}

function setSyncPill(text, ok) {
  const p = $('syncPill');
  p.textContent = text;
  p.classList.toggle('ok', !!ok);
}

const API_BASE = (location.protocol === 'file:' || (location.hostname === 'localhost' || location.hostname === '127.0.0.1') && location.port !== '3456')
  ? 'http://localhost:3456'
  : '';
const LOCAL_ACC_KEY = 'bb_local_accounts_v1';

function localAuthFallback(url, method, body) {
  const store = JSON.parse(localStorage.getItem(LOCAL_ACC_KEY) || '{"users":{},"current":null}');
  if (url === '/api/auth/register' && method === 'POST') {
    const email = String(body.email || '').trim().toLowerCase();
    if (!body.name || body.name.length < 2) throw new Error('Please enter your full name.');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error('Please enter a valid email address.');
    if (!body.password || body.password.length < 6) throw new Error('Password must be at least 6 characters.');
    if (store.users[email]) throw new Error('An account with this email already exists. Try signing in.');
    const user = { id: uid(), name: body.name, email, grade: body.grade || '12', board: body.board || 'CBSE', stream: body.stream || 'Science', school: body.school || '' };
    store.users[email] = { user, password: body.password, state: body.initialState || emptyState() };
    store.current = email;
    localStorage.setItem(LOCAL_ACC_KEY, JSON.stringify(store));
    return { user, state: store.users[email].state };
  }
  if (url === '/api/auth/login' && method === 'POST') {
    const email = String(body.email || '').trim().toLowerCase();
    const rec = store.users[email];
    if (!rec || rec.password !== body.password) throw new Error('Incorrect email or password.');
    store.current = email;
    localStorage.setItem(LOCAL_ACC_KEY, JSON.stringify(store));
    return { user: rec.user, state: rec.state };
  }
  if (url === '/api/auth/logout') {
    store.current = null;
    localStorage.setItem(LOCAL_ACC_KEY, JSON.stringify(store));
    return { ok: true };
  }
  if (url === '/api/auth/me') {
    const rec = store.current ? store.users[store.current] : null;
    if (!rec) throw new Error('Not signed in.');
    return { user: rec.user, state: rec.state };
  }
  if (url === '/api/auth/profile' && method === 'PUT') {
    const rec = store.current ? store.users[store.current] : null;
    if (!rec) throw new Error('Not signed in.');
    Object.assign(rec.user, { name: body.name || rec.user.name, grade: body.grade || rec.user.grade, board: body.board || rec.user.board, stream: body.stream || rec.user.stream, school: body.school ?? rec.user.school });
    localStorage.setItem(LOCAL_ACC_KEY, JSON.stringify(store));
    return { user: rec.user };
  }
  if (url === '/api/state') {
    const rec = store.current ? store.users[store.current] : null;
    if (!rec) throw new Error('Not signed in.');
    if (method === 'PUT') {
      rec.state = body;
      localStorage.setItem(LOCAL_ACC_KEY, JSON.stringify(store));
      return { ok: true };
    }
    return { state: rec.state };
  }
  throw new Error('Offline mode: action unavailable.');
}

async function api(url, method = 'GET', body) {
  try {
    const res = await fetch(API_BASE + url, {
      method,
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined,
      credentials: 'include',
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
    return data;
  } catch (err) {
    if (err instanceof TypeError || /fetch/i.test(err.message)) {
      return localAuthFallback(url, method, body);
    }
    throw err;
  }
}

function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    toast('Could not save locally: storage full or blocked.');
  }
  if (currentUser) {
    setSyncPill('Saving…', false);
    clearTimeout(syncTimer);
    syncTimer = setTimeout(async () => {
      try {
        await api('/api/state', 'PUT', state);
        setSyncPill('Synced', true);
      } catch {
        setSyncPill('Offline', false);
      }
    }, 350);
  }
}

function toast(msg, undo) {
  const t = $('toast');
  t.innerHTML = `<span>${esc(msg)}</span>${undo ? '<button type="button">Undo</button>' : ''}`;
  if (undo) t.querySelector('button').onclick = () => { undo(); t.classList.remove('on'); };
  t.classList.add('on');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('on'), 5500);
}

// ===== Navigation =====
function switchView(view) {
  activeView = view;
  sfx.tap();
  document.querySelectorAll('.view').forEach(v => { v.hidden = v.id !== `view-${view}`; });
  document.querySelectorAll('[data-view]').forEach(b => b.setAttribute('aria-current', b.dataset.view === view ? 'page' : 'false'));
  if (view === 'plan') renderPlan();
  if (view === 'exams') { renderList(Date.now()); renderMilestones(); }
  if (view === 'today') renderToday();
  if (view === 'account') renderAccount();
}

document.querySelectorAll('[data-view]').forEach(b => { b.onclick = () => switchView(b.dataset.view); });
document.querySelectorAll('[data-jump]').forEach(b => { b.onclick = () => switchView(b.dataset.jump); });
$('userPill').onclick = () => switchView('account');

// ===== Theme =====
function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
  localStorage.setItem(THEME_KEY, theme);
}
applyTheme(localStorage.getItem(THEME_KEY) || (matchMedia('(prefers-color-scheme:dark)').matches ? 'dark' : 'light'));
$('themeBtn').onclick = () => applyTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark');

// ===== Hero Countdown =====
function renderHero(now) {
  const next = state.exams.filter(e => status(e, now) !== 'done').sort((a, b) => start(a) - start(b))[0];
  const nid = next ? next.id : '';
  const changed = $('hero').dataset.id !== nid;
  $('hero').dataset.id = nid;
  if (!next) {
    $('hero').innerHTML = `<div class="empty"><strong>No upcoming board exams yet.</strong> Open <em>Exams &amp; Dates</em> to add your subjects or load the CBSE 2027 preset.</div>`;
    return;
  }
  const live = status(next, now) === 'live';
  const left = state.exams.filter(e => status(e, now) === 'up').length;
  $('hero').innerHTML = `<div class="hero ${live ? 'live' : ''} ${changed ? 'pop' : ''}">
    <div>
      <div class="hero-kicker">${live ? 'Paper in progress' : 'Next board exam'}${left > 1 ? ` · ${left - (live ? 0 : 1)} more after` : ''}</div>
      <h1 class="hero-title">${esc(next.subject)}</h1>
      <div class="hero-when">${fmtDate(next.date)} · ${fmtTime(next)} IST</div>
    </div>
    ${live ? '' : `<div class="units" aria-label="Time remaining">
      <div class="unit"><b id="hd">0</b><span>Days</span></div>
      <div class="unit"><b id="hh">0</b><span>Hours</span></div>
      <div class="unit"><b id="hm">0</b><span>Min</span></div>
    </div>`}
  </div>`;
}

// ===== Exams & Presets =====
const hasExam = (s, d) => state.exams.some(e => e.subject.toLowerCase() === s.toLowerCase() && e.date === d);
function addExam(subject, date, time) {
  if (hasExam(subject, date)) return false;
  state.exams.push({ id: uid(), subject, date, time });
  return true;
}

function renderList(now) {
  const ex = [...state.exams].sort((a, b) => (status(a, now) === 'done') - (status(b, now) === 'done') || start(a) - start(b));
  $('list').innerHTML = ex.length ? ex.map((e, i) => {
    const st = status(e, now);
    const dt = new Date(start(e));
    const d = dt.toLocaleDateString('en-IN', { ...IST, day: 'numeric' });
    const mo = dt.toLocaleDateString('en-IN', { ...IST, month: 'short' });
    return `<div class="exam ${st} ${seen.has(e.id) ? '' : 'enter'}" style="--i:${Math.min(i, 10)}">
      <div class="date-box" aria-hidden="true"><b>${d}</b><span>${mo}</span></div>
      <div class="info"><strong>${esc(e.subject)}</strong><small>${fmtDate(e.date)} · ${fmtTime(e)}</small></div>
      <span class="chip ${st === 'live' ? 'live' : ''}" data-ts="${start(e)}">${st === 'live' ? 'Live' : st === 'done' ? 'Done' : short(start(e) - now)}</span>
      <button class="del" data-del-exam="${e.id}" aria-label="Delete ${esc(e.subject)}"><svg class="ic"><use href="#i-trash"/></svg></button>
    </div>`;
  }).join('') : `<div class="empty">No exams added yet.</div>`;
  ex.forEach(e => seen.add(e.id));
}

function renderPicks(anim) {
  $('picks').classList.toggle('anim', !!anim);
  $('picks').innerHTML = PRESETS[cls].map((p, i) => {
    const added = hasExam(p[0], p[1]);
    return `<label class="pick ${added ? 'off' : ''}" style="--i:${Math.min(i, 14)}">
      <input type="checkbox" value="${i}" ${added ? 'disabled' : ''}>
      <span>${esc(p[0])}</span>
      <small>${added ? 'Added' : new Date(`${p[1]}T10:30:00+05:30`).toLocaleDateString('en-IN', { ...IST, day: 'numeric', month: 'short' })}${p[2] && !added ? ' · <span class="warn-txt">verify</span>' : ''}</small>
    </label>`;
  }).join('');
  countSel();
}

function countSel() {
  const n = $('picks').querySelectorAll('input:checked').length;
  $('addSel').disabled = !n;
  $('addSel').textContent = n ? `Add selected (${n})` : 'Add selected';
}

$('addForm').onsubmit = ev => {
  ev.preventDefault();
  const s = $('subj').value.trim();
  if (!s) return;
  if (!addExam(s, $('date').value, $('time').value)) {
    $('addForm').classList.remove('shake');
    void $('addForm').offsetWidth;
    $('addForm').classList.add('shake');
    return toast('That exam is already in your schedule.');
  }
  save();
  renderAll();
  sfx.add();
  $('subj').value = '';
  toast(`Added ${s}`);
};

$('list').onclick = ev => {
  const b = ev.target.closest('[data-del-exam]');
  if (!b) return;
  const row = b.closest('.exam');
  row.classList.add('leaving');
  setTimeout(() => {
    const i = state.exams.findIndex(e => e.id === b.dataset.delExam);
    if (i < 0) return;
    const gone = state.exams.splice(i, 1)[0];
    seen.delete(gone.id);
    save();
    renderAll();
    toast(`Removed ${gone.subject}`, () => { state.exams.splice(i, 0, gone); save(); renderAll(); });
  }, RM ? 0 : 250);
};

function setExamTab(preset) {
  $('tabC').setAttribute('aria-pressed', String(!preset));
  $('tabP').setAttribute('aria-pressed', String(preset));
  $('addForm').hidden = preset;
  $('preset').hidden = !preset;
  if (preset) renderPicks(true);
}
$('tabC').onclick = () => setExamTab(false);
$('tabP').onclick = () => setExamTab(true);
$('preset').querySelectorAll('[data-cls]').forEach(b => {
  b.onclick = () => {
    cls = b.dataset.cls;
    $('preset').querySelectorAll('[data-cls]').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
    renderPicks(true);
  };
});
$('picks').onchange = countSel;
$('selAll').onclick = () => { $('picks').querySelectorAll('input:not(:disabled)').forEach(c => { c.checked = true; }); countSel(); };
$('addSel').onclick = () => {
  let n = 0;
  $('picks').querySelectorAll('input:checked').forEach(c => {
    const p = PRESETS[cls][c.value];
    if (addExam(p[0], p[1], '10:30')) n++;
  });
  save();
  renderAll();
  toast(`Added ${n} exam${n === 1 ? '' : 's'}`);
};

// ===== Important Dates / Milestones =====
function renderMilestones() {
  const items = [...state.milestones].sort((a, b) => a.date.localeCompare(b.date));
  const today = todayISO();
  $('mileList').innerHTML = items.length ? items.map(m => {
    const diff = daysBetween(today, m.date);
    const chipTxt = diff < 0 ? 'Passed' : diff === 0 ? 'Today' : `${diff}d left`;
    const dt = new Date(`${m.date}T10:30:00+05:30`);
    return `<div class="exam ${diff < 0 ? 'done' : ''}">
      <div class="date-box"><b>${dt.toLocaleDateString('en-IN', { ...IST, day: 'numeric' })}</b><span>${dt.toLocaleDateString('en-IN', { ...IST, month: 'short' })}</span></div>
      <div class="info">
        <strong><span class="cat-badge cat-${esc(m.cat)}">${esc(CAT_LABEL[m.cat] || 'Date')}</span>${esc(m.title)}</strong>
        <small>${fmtDate(m.date)}</small>
      </div>
      <span class="chip ${diff >= 0 && diff <= 5 ? 'soon' : ''}">${chipTxt}</span>
      <button class="del" data-del-mile="${m.id}" aria-label="Delete ${esc(m.title)}"><svg class="ic"><use href="#i-trash"/></svg></button>
    </div>`;
  }).join('') : `<div class="empty">No practicals, admit cards, or pre-boards added yet.</div>`;
}

$('mileForm').onsubmit = ev => {
  ev.preventDefault();
  const title = $('mTitle').value.trim();
  const date = $('mDate').value;
  if (!title || !date) return;
  state.milestones.push({ id: uid(), cat: $('mCat').value, title, date });
  save();
  sfx.add();
  $('mTitle').value = '';
  renderAll();
  toast(`Added milestone: ${title}`);
};

$('mileList').onclick = ev => {
  const b = ev.target.closest('[data-del-mile]');
  if (!b) return;
  state.milestones = state.milestones.filter(m => m.id !== b.dataset.delMile);
  save();
  renderAll();
  toast('Milestone removed');
};

$('loadMilePresets').onclick = () => {
  let n = 0;
  for (const p of MILE_PRESETS) {
    if (!state.milestones.some(m => m.title === p.title && m.date === p.date)) {
      state.milestones.push({ id: uid(), ...p });
      n++;
    }
  }
  save();
  renderAll();
  toast(n ? `Loaded ${n} CBSE milestones` : 'CBSE milestones already added.');
};

// ===== Chapters & Preparation Timeline =====
function getSubjects() {
  const set = new Set(state.exams.map(e => e.subject));
  state.chapters.forEach(c => set.add(c.subject));
  return [...set];
}

function earnedBadges() {
  const st = state.streak?.count || 0;
  const done = state.chapters.filter(c => c.done).length;
  return BADGES.filter(b => b.test(st, done));
}

function toggleChapter(id, originEl) {
  const ch = state.chapters.find(c => c.id === id);
  if (!ch) return;
  const beforeIds = new Set(earnedBadges().map(b => b.id));
  ch.done = !ch.done;
  if (ch.done) {
    const today = todayISO();
    const s = state.streak;
    if (s.lastDate !== today) {
      const diff = s.lastDate ? daysBetween(s.lastDate, today) : 99;
      s.count = diff === 1 ? s.count + 1 : 1;
      s.lastDate = today;
      if (!s.history.includes(today)) s.history.push(today);
      sfx.streak();
    } else {
      sfx.check();
    }
    const newlyUnlocked = earnedBadges().filter(b => !beforeIds.has(b.id));
    if (newlyUnlocked.length) {
      sfx.streak();
      toast(`Badge unlocked: ${newlyUnlocked[0].icon} ${newlyUnlocked[0].name}!`);
    }
    const rect = originEl?.getBoundingClientRect();
    burst(rect ? rect.left + rect.width / 2 : innerWidth / 2, rect ? rect.top : innerHeight * 0.35);
  } else {
    sfx.uncheck();
  }
  save();
  renderAll();
}

function renderPlan() {
  const subjects = getSubjects();
  const sel = $('cSubjSelect');
  const prev = sel.value;
  sel.innerHTML = subjects.length
    ? subjects.map(s => `<option value="${esc(s)}">${esc(s)}</option>`).join('')
    : `<option value="">Add an exam subject first</option>`;
  if (subjects.includes(prev)) sel.value = prev;

  const total = state.chapters.length;
  const doneCount = state.chapters.filter(c => c.done).length;
  $('overallPct').textContent = `${total ? Math.round((doneCount / total) * 100) : 0}% done (${doneCount}/${total})`;

  $('chapSubjectFilter').innerHTML = [`<button type="button" class="fchip" data-cf="all" aria-pressed="${chapFilter === 'all'}">All (${total})</button>`]
    .concat(subjects.map(s => {
      const cnt = state.chapters.filter(c => c.subject === s).length;
      return `<button type="button" class="fchip" data-cf="${esc(s)}" aria-pressed="${chapFilter === s}">${esc(s)} (${cnt})</button>`;
    })).join('');

  const showSubs = chapFilter === 'all' ? subjects : subjects.filter(s => s === chapFilter);
  const today = todayISO();

  $('chapGroups').innerHTML = showSubs.length ? showSubs.map(subj => {
    const chaps = state.chapters.filter(c => c.subject === subj).sort((a, b) => a.done - b.done || a.targetDate.localeCompare(b.targetDate));
    if (!chaps.length) return '';
    const d = chaps.filter(c => c.done).length;
    const pct = Math.round((d / chaps.length) * 100);
    return `<div class="chap-group">
      <div class="chap-group-head">
        <span>${esc(subj)}</span>
        <span class="mono-stat">${pct}% (${d}/${chaps.length})</span>
      </div>
      <div class="bar" style="margin-bottom:8px"><i class="${pct < 40 ? 'low' : pct < 75 ? 'mid' : ''}" style="width:${pct}%"></i></div>
      <div class="task-list">
        ${chaps.map(c => {
          const overdue = !c.done && c.targetDate < today;
          return `<div class="task-row ${c.done ? 'done' : ''} ${overdue ? 'overdue' : ''}">
            <input type="checkbox" class="task-chk" data-chk-chap="${c.id}" ${c.done ? 'checked' : ''} aria-label="Mark ${esc(c.title)} done">
            <div class="task-body">
              <div class="task-title">${esc(c.title)}</div>
              <div class="task-meta">
                <span>Target: ${fmtDate(c.targetDate)}</span>
                ${overdue ? '<span class="tag-urgent">Behind schedule</span>' : ''}
                ${c.prio === 'high' ? '<span class="tag-due">High weightage</span>' : ''}
              </div>
            </div>
            <button class="del" data-del-chap="${c.id}" aria-label="Delete ${esc(c.title)}"><svg class="ic"><use href="#i-trash"/></svg></button>
          </div>`;
        }).join('')}
      </div>
    </div>`;
  }).join('') || `<div class="empty">No chapters yet. Add one on the left or click <strong>Auto-fill starter chapters</strong>.</div>` : `<div class="empty">Add exams first to build your subject preparation timeline.</div>`;
}

$('chapForm').onsubmit = ev => {
  ev.preventDefault();
  const subject = $('cSubjSelect').value;
  const title = $('cTitle').value.trim();
  const targetDate = $('cTarget').value;
  if (!subject || !title || !targetDate) return toast('Add an exam subject first.');
  state.chapters.push({ id: uid(), subject, title, targetDate, prio: $('cPrio').value, done: false });
  save();
  $('cTitle').value = '';
  renderAll();
  toast(`Added chapter to ${subject}`);
};

$('chapSubjectFilter').onclick = ev => {
  const b = ev.target.closest('[data-cf]');
  if (!b) return;
  chapFilter = b.dataset.cf;
  renderPlan();
};

$('chapGroups').onclick = ev => {
  const chk = ev.target.closest('[data-chk-chap]');
  if (chk) return toggleChapter(chk.dataset.chkChap, chk);
  const del = ev.target.closest('[data-del-chap]');
  if (del) {
    state.chapters = state.chapters.filter(c => c.id !== del.dataset.delChap);
    save();
    renderAll();
    toast('Chapter removed');
  }
};

function seedChaptersForSubjects() {
  const subjects = getSubjects();
  if (!subjects.length) return 0;
  const today = todayISO();
  let added = 0;
  for (const subj of subjects) {
    if (state.chapters.some(c => c.subject === subj)) continue;
    const topics = STARTER_TOPICS[subj] || [`${subj} — Core Concepts`, `${subj} — Important Questions`, `${subj} — Sample Paper & Revision`];
    const exam = state.exams.find(e => e.subject === subj);
    const totalDays = exam ? Math.max(7, daysBetween(today, exam.date) - 3) : 30;
    topics.forEach((t, idx) => {
      const offset = Math.max(1, Math.round(((idx + 1) / topics.length) * totalDays));
      const dt = new Date(Date.parse(`${today}T00:00:00+05:30`) + offset * 864e5);
      state.chapters.push({
        id: uid(),
        subject: subj,
        title: t,
        targetDate: dt.toLocaleDateString('en-CA', IST),
        prio: idx < 2 ? 'high' : 'med',
        done: false,
      });
      added++;
    });
  }
  return added;
}

$('seedChaptersBtn').onclick = () => {
  if (!getSubjects().length) return toast('Add at least one exam first.');
  const added = seedChaptersForSubjects();
  if (added) sfx.add();
  save();
  renderAll();
  toast(added ? `Added ${added} starter chapters` : 'All subjects already have chapters.');
};

// ===== Smart Warnings, Today Plan & Readiness =====
function buildWarnings(now) {
  const warns = [];
  const upcoming = state.exams.filter(e => status(e, now) === 'up').sort((a, b) => start(a) - start(b));
  for (let i = 0; i < upcoming.length - 1; i++) {
    const gap = daysBetween(upcoming[i].date, upcoming[i + 1].date);
    if (gap <= 2) {
      warns.push({
        crit: gap <= 1,
        text: `Back-to-back exams: ${upcoming[i].subject} & ${upcoming[i + 1].subject} are ${gap === 0 ? 'on the same day' : `${gap} day apart`}. Prepare both early.`,
      });
    }
  }
  const today = todayISO();
  const overdueBySubj = {};
  state.chapters.filter(c => !c.done && c.targetDate < today).forEach(c => {
    overdueBySubj[c.subject] = (overdueBySubj[c.subject] || 0) + 1;
  });
  Object.entries(overdueBySubj).forEach(([subj, cnt]) => {
    warns.push({ crit: cnt >= 2, text: `${subj} is behind target dates (${cnt} overdue chapter${cnt > 1 ? 's' : ''}).` });
  });
  return warns.slice(0, 3);
}

function renderToday() {
  const now = Date.now();
  const today = todayISO();

  $('quickStartBar').hidden = state.exams.length > 0;

  // Dashboard stats
  const totalCh = state.chapters.length;
  const doneCh = state.chapters.filter(c => c.done).length;
  const upExams = state.exams.filter(e => status(e, now) !== 'done').length;
  const overallPct = totalCh ? Math.round((doneCh / totalCh) * 100) : 0;
  $('dashReadiness').textContent = `${overallPct}%`;
  $('dashRingFg').style.strokeDashoffset = String(163.36 * (1 - overallPct / 100));
  $('dashExamsCount').textContent = String(upExams);
  $('dashChapsDone').textContent = `${doneCh}/${totalCh}`;
  $('dashStreakVal').textContent = `${state.streak.count || 0}d`;

  // Streak 7-Day Strip & Achievement Badges
  const hitSet = new Set(state.streak?.history || []);
  const activeToday = hitSet.has(today);
  $('streakStatusPill').textContent = activeToday ? 'Active today ✓' : 'Study 1 chapter today';
  const days7 = Array.from({ length: 7 }, (_, i) => {
    const ms = Date.parse(`${today}T00:00:00+05:30`) - (6 - i) * 864e5;
    const d = new Date(ms);
    const iso = d.toLocaleDateString('en-CA', IST);
    const lbl = d.toLocaleDateString('en-IN', { ...IST, weekday: 'short' }).slice(0, 2);
    const hit = hitSet.has(iso);
    return `<div class="day-pill ${hit ? 'hit' : ''} ${iso === today ? 'today' : ''}">
      <span>${lbl}</span>
      <div class="day-dot">${hit ? '✓' : d.toLocaleDateString('en-IN', { ...IST, day: 'numeric' })}</div>
    </div>`;
  }).join('');
  $('weekStrip').innerHTML = days7;

  const stCount = state.streak?.count || 0;
  $('badgesGrid').innerHTML = BADGES.map(b => {
    const ok = b.test(stCount, doneCh);
    return `<div class="badge-card ${ok ? `earned tier-${b.tier}` : 'locked'}" title="${esc(b.req)}">
      <div class="badge-icon">${b.icon}</div>
      <div class="badge-name">${esc(b.name)}</div>
      <div class="badge-req">${ok ? 'Unlocked' : esc(b.req)}</div>
    </div>`;
  }).join('');

  // Warnings
  const warns = buildWarnings(now);
  $('warningsBar').innerHTML = warns.map(w => `
    <div class="warn-banner ${w.crit ? 'crit' : ''}">
      <svg class="ic"><use href="#i-warn"/></svg>
      <span>${esc(w.text)}</span>
    </div>`).join('');

  $('streakBadge').textContent = `${state.streak.count || 0}d streak`;

  // Rule-based Today Plan: prioritize overdue, due soon, and nearest exam
  const examMap = {};
  state.exams.forEach(e => {
    const d = daysBetween(today, e.date);
    if (d >= 0 && (!examMap[e.subject] || d < examMap[e.subject])) examMap[e.subject] = d;
  });

  const pending = state.chapters.filter(c => !c.done).map(c => {
    const daysToTarget = daysBetween(today, c.targetDate);
    const daysToExam = examMap[c.subject] ?? 90;
    const prioScore = c.prio === 'high' ? 15 : c.prio === 'med' ? 5 : 0;
    const urgency = (daysToTarget < 0 ? 120 + Math.abs(daysToTarget) * 5 : Math.max(0, 40 - daysToTarget * 3))
      + Math.max(0, 60 - daysToExam) + prioScore;
    return { ...c, daysToTarget, daysToExam, urgency };
  }).sort((a, b) => b.urgency - a.urgency);

  const todayPicks = pending.slice(0, 5);
  $('todaySummary').textContent = todayPicks.length
    ? `Focused on ${todayPicks.length} highest-priority chapter${todayPicks.length > 1 ? 's' : ''} based on exam proximity and target dates.`
    : state.chapters.length
      ? 'All tracked chapters are complete! Use past papers for timed mock practice.'
      : 'Add exams and chapters in Study Plan to generate your daily focus list.';

  $('todayList').innerHTML = todayPicks.length ? todayPicks.map(c => `
    <div class="task-row ${toneClass(c.subject)} ${c.daysToTarget < 0 ? 'overdue' : ''}">
      <input type="checkbox" class="task-chk" data-chk-today="${c.id}" aria-label="Complete ${esc(c.title)}">
      <div class="task-body">
        <div class="task-title">${esc(c.subject)}: ${esc(c.title)}</div>
        <div class="task-meta">
          ${c.daysToTarget < 0
            ? `<span class="tag-urgent">${Math.abs(c.daysToTarget)}d overdue</span>`
            : c.daysToTarget === 0
              ? `<span class="tag-due">Due today</span>`
              : `<span>Target in ${c.daysToTarget}d</span>`}
          <span>Exam in ${c.daysToExam}d</span>
        </div>
      </div>
    </div>`).join('') : `<div class="empty">Nothing pending for today.</div>`;

  // Readiness per subject
  const subjects = getSubjects();
  $('readinessList').innerHTML = subjects.length ? subjects.map(s => {
    const chs = state.chapters.filter(c => c.subject === s);
    const done = chs.filter(c => c.done).length;
    const overdue = chs.filter(c => !c.done && c.targetDate < today).length;
    const basePct = chs.length ? (done / chs.length) * 100 : 0;
    const score = Math.max(0, Math.round(basePct - overdue * 8));
    return `<div class="ready-item">
      <div class="ready-top">
        <span>${esc(s)}</span>
        <span class="mono-stat">${chs.length ? `${score}% ready` : 'No chapters'}</span>
      </div>
      <div class="bar"><i class="${score < 40 ? 'low' : score < 75 ? 'mid' : ''}" style="width:${chs.length ? score : 0}%"></i></div>
    </div>`;
  }).join('') : `<div class="empty">Add subjects to see readiness scores.</div>`;

  // Upcoming milestones preview
  const miles = state.milestones.filter(m => m.date >= today).sort((a, b) => a.date.localeCompare(b.date)).slice(0, 4);
  $('upcomingMilestones').innerHTML = miles.length ? miles.map(m => {
    const diff = daysBetween(today, m.date);
    return `<div class="ready-item">
      <div class="ready-top">
        <span><span class="cat-badge cat-${esc(m.cat)}">${esc(CAT_LABEL[m.cat] || 'Date')}</span>${esc(m.title)}</span>
        <span class="mono-stat">${diff === 0 ? 'Today' : `${diff}d`}</span>
      </div>
    </div>`;
  }).join('') : `<div class="empty">No upcoming practicals or admit card dates.</div>`;
}

$('todayList').onclick = ev => {
  const chk = ev.target.closest('[data-chk-today]');
  if (chk) toggleChapter(chk.dataset.chkToday, chk);
};

function runQuickStart(grade) {
  const picks = grade === '12'
    ? [['Physics', '2027-02-16'], ['Chemistry', '2027-02-27'], ['English Core', '2027-03-05'], ['Mathematics', '2027-03-09'], ['Computer Science', '2027-03-31']]
    : [['Mathematics (Standard/Basic)', '2027-02-17'], ['Science', '2027-02-22'], ['English (Comm. / Lang & Lit)', '2027-02-26'], ['Hindi (Course A/B)', '2027-03-03'], ['Social Science', '2027-03-08']];
  picks.forEach(([s, d]) => addExam(s, d, '10:30'));
  MILE_PRESETS.forEach(p => {
    if (!state.milestones.some(m => m.title === p.title && m.date === p.date)) {
      state.milestones.push({ id: uid(), ...p });
    }
  });
  seedChaptersForSubjects();
  sfx.streak();
  burst(innerWidth / 2, innerHeight * 0.35);
  save();
  renderAll();
  toast(`Loaded Class ${grade} CBSE 2027 starter plan!`);
}
$('qsDemo12').onclick = () => runQuickStart('12');
$('qsDemo10').onclick = () => runQuickStart('10');

$('soundBtn').onclick = () => {
  state.settings.sound = state.settings.sound === false;
  $('soundBtn').classList.toggle('on', state.settings.sound !== false);
  if (state.settings.sound !== false) sfx.check();
  save();
  toast(state.settings.sound !== false ? 'Sound effects on' : 'Sound effects muted');
};

// ===== Export .ics =====
function exportICS() {
  if (!state.exams.length && !state.milestones.length) return toast('Add exams or dates first to export.');
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//BoardBeat//Student Exam Planner//EN'];
  const stamp = new Date().toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
  state.exams.forEach(e => {
    const sUTC = new Date(start(e)).toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
    const eUTC = new Date(start(e) + DUR).toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
    lines.push('BEGIN:VEVENT', `UID:${e.id}@boardbeat`, `DTSTAMP:${stamp}`, `DTSTART:${sUTC}`, `DTEND:${eUTC}`, `SUMMARY:Board Exam: ${e.subject}`, 'END:VEVENT');
  });
  state.milestones.forEach(m => {
    const d = m.date.replace(/-/g, '');
    lines.push('BEGIN:VEVENT', `UID:${m.id}@boardbeat`, `DTSTAMP:${stamp}`, `DTSTART;VALUE=DATE:${d}`, `SUMMARY:${CAT_LABEL[m.cat] || 'Milestone'}: ${m.title}`, 'END:VEVENT');
  });
  lines.push('END:VCALENDAR');
  const blob = new Blob([lines.join('\r\n')], { type: 'text/calendar;charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'boardbeat-schedule.ics';
  a.click();
  URL.revokeObjectURL(a.href);
  toast('Downloaded boardbeat-schedule.ics');
}
$('icsBtn').onclick = exportICS;
$('icsBtn2').onclick = exportICS;
$('icsBtn3').onclick = exportICS;

// ===== Notifications =====
$('notifBtn').onclick = async () => {
  if (!('Notification' in window)) return toast('Notifications are not supported in this browser.');
  if (Notification.permission === 'default') await Notification.requestPermission();
  if (Notification.permission !== 'granted') return toast('Please allow notifications in browser settings.');
  state.settings.reminders = !state.settings.reminders;
  save();
  $('notifBtn').classList.toggle('on', state.settings.reminders);
  if (state.settings.reminders) {
    new Notification('BoardBeat Reminders Active', { body: 'We will remind you of upcoming board exams and today’s chapters.' });
  }
  toast(state.settings.reminders ? 'Reminders enabled' : 'Reminders paused');
};

// ===== Account & Auth =====
function updateHeaderUser() {
  if (currentUser) {
    const initials = currentUser.name.split(/\s+/).map(w => w[0]).join('').slice(0, 2).toUpperCase();
    $('userAvatar').textContent = initials || 'S';
    $('userLabel').textContent = currentUser.name.split(' ')[0];
    $('brandSub').textContent = `Class ${currentUser.grade} · ${currentUser.board}`;
    setSyncPill('Synced', true);
  } else {
    $('userAvatar').textContent = 'G';
    $('userLabel').textContent = 'Sign in';
    $('brandSub').textContent = 'Board Exam Command Desk';
    setSyncPill('Local', false);
  }
}

function renderAccount() {
  const signedIn = !!currentUser;
  $('authGuestCard').hidden = signedIn;
  $('authProfileCard').hidden = !signedIn;
  if (!signedIn) return;
  $('profHeading').textContent = currentUser.name;
  $('profName').value = currentUser.name;
  $('profEmail').value = currentUser.email;
  $('profEmailCopy').textContent = currentUser.email;
  $('profGrade').value = currentUser.grade;
  $('profBoard').value = currentUser.board;
  $('profStream').value = currentUser.stream;
  $('profSchool').value = currentUser.school || '';
  const doneChaps = state.chapters.filter(c => c.done).length;
  $('accountStats').innerHTML = `
    <div class="stat-box"><b>${state.exams.length}</b><span>Exams</span></div>
    <div class="stat-box"><b>${state.milestones.length}</b><span>Dates</span></div>
    <div class="stat-box"><b>${doneChaps}/${state.chapters.length}</b><span>Chapters</span></div>`;
}

function setAuthTab(signUp) {
  $('authTabSignUp').setAttribute('aria-pressed', String(signUp));
  $('authTabSignIn').setAttribute('aria-pressed', String(!signUp));
  $('registerForm').hidden = !signUp;
  $('loginForm').hidden = signUp;
  $('authErr').hidden = true;
}
$('authTabSignUp').onclick = () => setAuthTab(true);
$('authTabSignIn').onclick = () => setAuthTab(false);

function showAuthErr(msg) {
  $('authErr').textContent = msg;
  $('authErr').hidden = false;
}

$('registerForm').onsubmit = async ev => {
  ev.preventDefault();
  $('authErr').hidden = true;
  const password = $('regPass').value;
  if (password !== $('regPass2').value) return showAuthErr('Passwords do not match.');
  const btn = $('regSubmitBtn');
  btn.disabled = true;
  try {
    const data = await api('/api/auth/register', 'POST', {
      name: $('regName').value.trim(),
      email: $('regEmail').value.trim(),
      grade: $('regGrade').value,
      board: $('regBoard').value,
      stream: $('regStream').value,
      school: $('regSchool').value.trim(),
      password,
      initialState: state,
    });
    currentUser = data.user;
    state = { ...emptyState(), ...data.state };
    cls = ['10', '12'].includes(currentUser.grade) ? currentUser.grade : '12';
    updateHeaderUser();
    renderAll();
    toast(`Welcome, ${currentUser.name}! Account synced.`);
  } catch (err) {
    showAuthErr(err.message);
  } finally {
    btn.disabled = false;
  }
};

$('loginForm').onsubmit = async ev => {
  ev.preventDefault();
  $('authErr').hidden = true;
  const btn = $('logSubmitBtn');
  btn.disabled = true;
  try {
    const data = await api('/api/auth/login', 'POST', {
      email: $('logEmail').value.trim(),
      password: $('logPass').value,
    });
    currentUser = data.user;
    state = { ...emptyState(), ...data.state };
    localStorage.setItem(KEY, JSON.stringify(state));
    updateHeaderUser();
    renderAll();
    toast(`Signed in as ${currentUser.name}`);
  } catch (err) {
    showAuthErr(err.message);
  } finally {
    btn.disabled = false;
  }
};

$('profileForm').onsubmit = async ev => {
  ev.preventDefault();
  try {
    const data = await api('/api/auth/profile', 'PUT', {
      name: $('profName').value.trim(),
      grade: $('profGrade').value,
      board: $('profBoard').value,
      stream: $('profStream').value,
      school: $('profSchool').value.trim(),
    });
    currentUser = data.user;
    updateHeaderUser();
    renderAccount();
    toast('Profile updated');
  } catch (err) {
    toast(err.message);
  }
};

$('logoutBtn').onclick = async () => {
  await api('/api/auth/logout', 'POST').catch(() => {});
  currentUser = null;
  updateHeaderUser();
  renderAccount();
  toast('Signed out');
};

$('syncNowBtn').onclick = async () => {
  try {
    const data = await api('/api/state', 'GET');
    if (data.state) state = { ...emptyState(), ...data.state };
    localStorage.setItem(KEY, JSON.stringify(state));
    renderAll();
    toast('Synced from your account');
  } catch (err) {
    toast(err.message);
  }
};

// ===== Tick & Render Loop =====
function setNum(id, v) {
  const el = $(id);
  if (el && el.textContent !== String(v)) {
    el.textContent = v;
    el.classList.remove('flip');
    void el.offsetWidth;
    el.classList.add('flip');
  }
}

function tick() {
  const now = Date.now();
  const next = state.exams.filter(e => status(e, now) !== 'done').sort((a, b) => start(a) - start(b))[0];
  const sig = (next ? next.id + status(next, now) : '') + state.exams.map(e => status(e, now)).join('');
  if (lastSig !== null && sig !== lastSig) {
    lastSig = sig;
    return renderAll();
  }
  lastSig = sig;
  if (next && $('hd')) {
    const p = parts(start(next) - now);
    setNum('hd', p.d);
    setNum('hh', p.h);
    setNum('hm', p.m);
  }
  document.querySelectorAll('.chip[data-ts]').forEach(c => {
    const ms = +c.dataset.ts - now;
    if (ms > 0) {
      c.textContent = short(ms);
      c.classList.toggle('soon', ms < 3 * 864e5);
    }
  });
}

function renderAll() {
  const now = Date.now();
  renderHero(now);
  renderToday();
  renderList(now);
  renderMilestones();
  if (!$('preset').hidden) renderPicks();
  renderPlan();
  renderAccount();
  $('notifBtn').classList.toggle('on', !!state.settings?.reminders);
  $('soundBtn').classList.toggle('on', state.settings?.sound !== false);
  tick();
}

// ===== Boot =====
(async function init() {
  loadLocal();
  try {
    const me = await api('/api/auth/me');
    if (me && me.user) {
      currentUser = me.user;
      if (me.state) state = { ...emptyState(), ...me.state };
    }
  } catch { /* guest mode */ }
  updateHeaderUser();
  renderAll();
  setInterval(tick, 1000);
})();

// Splash: plays on open, tap/key to skip
const splash = $('splash');
function hideSplash() {
  if (!splash || splash.classList.contains('out')) return;
  splash.classList.add('out');
  document.body.classList.add('ready');
  setTimeout(() => splash.remove(), 600);
}
if (splash) {
  splash.onclick = hideSplash;
  addEventListener('keydown', hideSplash, { once: true });
  setTimeout(hideSplash, RM ? 400 : 2100);
} else {
  document.body.classList.add('ready');
}
const hl = document.querySelector('.hlogo');
if (hl) hl.onclick = () => { hl.classList.remove('jig'); void hl.offsetWidth; hl.classList.add('jig'); };
