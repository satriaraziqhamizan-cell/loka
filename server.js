// LOKA — Lingkar Obrolan, Kolaborasi & Aksi
// Server multiplayer: menyajikan game (folder public) dan menyinkronkan pemain lewat Socket.IO.
const path = require('path');
const http = require('http');
const express = require('express');
const { Server } = require('socket.io');

const PORT = process.env.PORT || 3000;
const T = 16, MW = 48, MH = 36;

// Zona harus sama dengan yang ada di public/index.html
const ZONES = [
  { id: 'kafe', x0: 5, y0: 4, x1: 14, y1: 10 },
  { id: 'rapat', x0: 33, y0: 4, x1: 42, y1: 10 },
  { id: 'perpus', x0: 33, y0: 24, x1: 42, y1: 31 },
  { id: 'alun', x0: 19, y0: 13, x1: 29, y1: 21 },
  { id: 'danau', x0: 2, y0: 20, x1: 17, y1: 33 },
];
const zoneAt = (x, y) => {
  const tx = Math.floor(x / T), ty = Math.floor((y - 3) / T);
  for (const z of ZONES) if (tx >= z.x0 && tx <= z.x1 && ty >= z.y0 && ty <= z.y1) return z.id;
  return 'luar';
};

// Batas pilihan karakter: kulit, warna rambut, gaya rambut, baju, celana
const LOOK_MAX = [4, 7, 4, 8, 4];
const BAD = new RegExp('[\\u0000-\\u001f\\u007f-\\u009f\\u00ad\\u200b-\\u200f\\u2028-\\u202e\\u2060-\\u206f\\ufeff]', 'g');
const clean = (t, n) => String(t == null ? '' : t).replace(BAD, '').trim().slice(0, n);
const clamp = (v, a, b) => Math.max(a, Math.min(b, Number.isFinite(+v) ? +v : a));

const app = express();
app.use(express.static(path.join(__dirname, 'public')));
app.get('/healthz', (_req, res) => res.send('ok'));

const server = http.createServer(app);
const io = new Server(server, { maxHttpBufferSize: 4096 });

const players = new Map(); // socket.id -> state

io.on('connection', (socket) => {
  socket.emit('init', [...players.values()]);
  const sent = []; // waktu pesan terakhir, untuk batas spam

  socket.on('st', (p) => {
    if (!p || typeof p !== 'object') return;
    const lk = Array.isArray(p.lk) ? LOOK_MAX.map((m, i) => { const n = p.lk[i] | 0; return n >= 0 && n < m ? n : 0; }) : [0, 0, 0, 0, 0];
    const x = Math.round(clamp(p.x, 0, MW * T)), y = Math.round(clamp(p.y, 0, MH * T));
    const st = {
      id: socket.id,
      n: clean(p.n, 14) || 'Warga',
      lk, x, y,
      d: [0, 1, 2, 3].includes(p.d) ? p.d : 0,
      mv: p.mv ? 1 : 0,
      s: clamp(p.s | 0, 0, 7),
      z: zoneAt(x, y),
    };
    players.set(socket.id, st);
    socket.broadcast.volatile.emit('st', st);
  });

  socket.on('chat', (m) => {
    const me = players.get(socket.id);
    if (!me || !m) return;
    const now = Date.now();
    while (sent.length && now - sent[0] > 5000) sent.shift();
    if (sent.length >= 6) { socket.emit('pelan'); return; }
    sent.push(now);
    const t = clean(m.t, 120);
    if (!t) return;
    // Di Ruang Rapat, pesan selalu khusus untuk yang ada di dalam
    const c = me.z === 'rapat' ? 'r' : (m.c === 'a' ? 'a' : 'n');
    for (const [id, o] of players) {
      if (id === socket.id) continue;
      let ok;
      if (c === 'r') ok = o.z === 'rapat';
      else if (c === 'a') ok = true;
      else ok = o.z !== 'rapat' && ((me.z !== 'luar' && me.z === o.z) || Math.hypot(o.x - me.x, o.y - me.y) <= 9 * T);
      if (ok) io.to(id).emit('chat', { id: socket.id, t, c });
    }
  });

  socket.on('emo', (m) => {
    if (!players.has(socket.id) || !m) return;
    socket.broadcast.emit('emo', { id: socket.id, k: clamp(m.k | 0, 0, 4) });
  });

  socket.on('disconnect', () => {
    if (players.delete(socket.id)) io.emit('left', socket.id);
  });
});

server.listen(PORT, () => console.log(`LOKA jalan di http://localhost:${PORT}`));
