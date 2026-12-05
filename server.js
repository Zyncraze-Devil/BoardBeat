const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

const PORT = Number(process.env.PORT) || 3456;
const ROOT = __dirname;
const DATA_DIR = path.join(ROOT, 'data');
const DB_PATH = path.join(DATA_DIR, 'db.json');

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
};

const emptyState = () => ({
  exams: [],
  milestones: [],
  chapters: [],
  streak: { count: 0, lastDate: null, history: [] },
  settings: { reminders: false },
});

function loadDB() {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(DB_PATH)) {
    const init = { users: {}, sessions: {}, states: {} };
    fs.writeFileSync(DB_PATH, JSON.stringify(init, null, 2));
    return init;
  }
  try {
    const parsed = JSON.parse(fs.readFileSync(DB_PATH, 'utf8'));
    return {
      users: parsed.users || {},
      sessions: parsed.sessions || {},
      states: parsed.states || {},
    };
  } catch {
    return { users: {}, sessions: {}, states: {} };
  }
}

let db = loadDB();

function saveDB() {
  const tmp = DB_PATH + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(db, null, 2));
  fs.renameSync(tmp, DB_PATH);
}

function hashPassword(password, salt = crypto.randomBytes(16).toString('hex')) {
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyPassword(password, stored) {
  const [salt, hashHex] = String(stored || '').split(':');
  if (!salt || !hashHex) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const expected = Buffer.from(hashHex, 'hex');
  return derived.length === expected.length && crypto.timingSafeEqual(derived, expected);
}

function parseCookies(req) {
  const out = {};
  const raw = req.headers.cookie || '';
  for (const part of raw.split(';')) {
    const idx = part.indexOf('=');
    if (idx > 0) {
      out[part.slice(0, idx).trim()] = decodeURIComponent(part.slice(idx + 1).trim());
    }
  }
  return out;
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', chunk => {
      raw += chunk;
      if (raw.length > 1e6) {
        reject(new Error('Payload too large'));
        req.destroy();
      }
    });
    req.on('end', () => {
      if (!raw) return resolve({});
      try {
        resolve(JSON.parse(raw));
      } catch {
        reject(new Error('Invalid JSON'));
      }
    });
    req.on('error', reject);
  });
}

function corsHeaders(req) {
  const origin = req.headers.origin;
  if (!origin) return {};
  return {
    'Access-Control-Allow-Origin': origin,
    'Access-Control-Allow-Credentials': 'true',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, OPTIONS',
  };
}

function json(res, status, data, extraHeaders = {}, req = null) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    ...(req ? corsHeaders(req) : {}),
    ...extraHeaders,
  });
  res.end(JSON.stringify(data));
}

function getSessionUser(req) {
  const sid = parseCookies(req).bb_sid;
  if (!sid) return null;
  const sess = db.sessions[sid];
  if (!sess) return null;
  if (Date.now() > sess.expiresAt) {
    delete db.sessions[sid];
    saveDB();
    return null;
  }
  const user = db.users[sess.userId];
  return user ? { sid, user } : null;
}

function publicUser(u) {
  return {
    id: u.id,
    name: u.name,
    email: u.email,
    grade: u.grade,
    board: u.board,
    stream: u.stream,
    school: u.school || '',
    createdAt: u.createdAt,
  };
}

function createSession(userId) {
  const sid = crypto.randomBytes(24).toString('hex');
  db.sessions[sid] = { userId, expiresAt: Date.now() + 30 * 864e5 };
  return sid;
}

function sessionCookie(sid, maxAge = 30 * 86400) {
  return `bb_sid=${encodeURIComponent(sid)}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${maxAge}`;
}

async function handleApi(req, res, pathname) {
  if (req.method === 'POST' && pathname === '/api/auth/register') {
    const body = await readBody(req);
    const name = String(body.name || '').trim();
    const email = String(body.email || '').trim().toLowerCase();
    const password = String(body.password || '');
    const grade = ['10', '11', '12'].includes(String(body.grade)) ? String(body.grade) : '12';
    const board = String(body.board || 'CBSE').trim().slice(0, 30) || 'CBSE';
    const stream = String(body.stream || 'Science').trim().slice(0, 30) || 'General';
    const school = String(body.school || '').trim().slice(0, 80);

    if (!name || name.length < 2) return json(res, 400, { error: 'Please enter your full name.' });
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return json(res, 400, { error: 'Please enter a valid email address.' });
    if (password.length < 6) return json(res, 400, { error: 'Password must be at least 6 characters.' });

    const exists = Object.values(db.users).some(u => u.email === email);
    if (exists) return json(res, 409, { error: 'An account with this email already exists. Try signing in.' });

    const id = 'u_' + crypto.randomBytes(8).toString('hex');
    const user = {
      id,
      name,
      email,
      grade,
      board,
      stream,
      school,
      passwordHash: hashPassword(password),
      createdAt: new Date().toISOString(),
    };
    db.users[id] = user;
    const initial = body.initialState && typeof body.initialState === 'object'
      ? { ...emptyState(), ...body.initialState }
      : emptyState();
    db.states[id] = initial;
    const sid = createSession(id);
    saveDB();
    return json(res, 201, { user: publicUser(user), state: db.states[id] }, { 'Set-Cookie': sessionCookie(sid) });
  }

  if (req.method === 'POST' && pathname === '/api/auth/login') {
    const body = await readBody(req);
    const email = String(body.email || '').trim().toLowerCase();
    const password = String(body.password || '');
    const user = Object.values(db.users).find(u => u.email === email);
    if (!user || !verifyPassword(password, user.passwordHash)) {
      return json(res, 401, { error: 'Incorrect email or password.' });
    }
    const sid = createSession(user.id);
    if (!db.states[user.id]) db.states[user.id] = emptyState();
    saveDB();
    return json(res, 200, { user: publicUser(user), state: db.states[user.id] }, { 'Set-Cookie': sessionCookie(sid) });
  }

  if (req.method === 'POST' && pathname === '/api/auth/logout') {
    const sid = parseCookies(req).bb_sid;
    if (sid && db.sessions[sid]) {
      delete db.sessions[sid];
      saveDB();
    }
    return json(res, 200, { ok: true }, { 'Set-Cookie': sessionCookie('', 0) });
  }

  const auth = getSessionUser(req);
  if (!auth) return json(res, 401, { error: 'Not signed in.' });

  if (req.method === 'GET' && pathname === '/api/auth/me') {
    return json(res, 200, {
      user: publicUser(auth.user),
      state: db.states[auth.user.id] || emptyState(),
    });
  }

  if (req.method === 'PUT' && pathname === '/api/auth/profile') {
    const body = await readBody(req);
    const u = auth.user;
    if (body.name && String(body.name).trim().length >= 2) u.name = String(body.name).trim().slice(0, 60);
    if (['10', '11', '12'].includes(String(body.grade))) u.grade = String(body.grade);
    if (body.board) u.board = String(body.board).trim().slice(0, 30);
    if (body.stream) u.stream = String(body.stream).trim().slice(0, 30);
    if (body.school !== undefined) u.school = String(body.school).trim().slice(0, 80);
    saveDB();
    return json(res, 200, { user: publicUser(u) });
  }

  if (req.method === 'GET' && pathname === '/api/state') {
    return json(res, 200, { state: db.states[auth.user.id] || emptyState() });
  }

  if (req.method === 'PUT' && pathname === '/api/state') {
    const body = await readBody(req);
    const next = {
      exams: Array.isArray(body.exams) ? body.exams : [],
      milestones: Array.isArray(body.milestones) ? body.milestones : [],
      chapters: Array.isArray(body.chapters) ? body.chapters : [],
      streak: body.streak && typeof body.streak === 'object' ? body.streak : { count: 0, lastDate: null, history: [] },
      settings: body.settings && typeof body.settings === 'object' ? body.settings : { reminders: false },
    };
    db.states[auth.user.id] = next;
    saveDB();
    return json(res, 200, { ok: true });
  }

  return json(res, 404, { error: 'API route not found.' });
}

function serveStatic(res, pathname) {
  const clean = pathname === '/' ? '/index.html' : pathname;
  const full = path.normalize(path.join(ROOT, clean));
  if (!full.startsWith(ROOT) || full.includes(`${path.sep}data${path.sep}`)) {
    res.writeHead(403);
    return res.end('Forbidden');
  }
  fs.readFile(full, (err, buf) => {
    if (err) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      return res.end('Not found');
    }
    const ext = path.extname(full).toLowerCase();
    res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
    res.end(buf);
  });
}

const server = http.createServer(async (req, res) => {
  try {
    if (req.method === 'OPTIONS') {
      res.writeHead(204, corsHeaders(req));
      return res.end();
    }
    const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
    if (url.pathname.startsWith('/api/')) {
      const origWriteHead = res.writeHead.bind(res);
      res.writeHead = (status, headers = {}) => origWriteHead(status, { ...corsHeaders(req), ...headers });
      await handleApi(req, res, url.pathname);
    } else {
      serveStatic(res, url.pathname);
    }
  } catch (err) {
    json(res, 400, { error: err.message || 'Bad request' }, {}, req);
  }
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`BoardBeat server running at http://localhost:${PORT}`);
});
