// LOKA — Lingkar Obrolan, Kolaborasi & Aksi
// Game klien: peta pixel, karakter, misi, chat, dan sinkronisasi lewat Socket.IO.
'use strict';
(() => {
const $ = s => document.querySelector(s);
const esc = v => String(v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const BAD = new RegExp('[\\u0000-\\u001f\\u007f-\\u009f\\u00ad\\u200b-\\u200f\\u2028-\\u202e\\u2060-\\u206f\\ufeff]', 'g');
const clean = (t, n) => String(t == null ? '' : t).replace(BAD, '').trim().slice(0, n);
const { MW, MH, T, ZONES, zoneAt } = window.LOKA;
const ZN = { luar: 'LOKA' }; for (const z of ZONES) ZN[z.id] = z.n;
const INSIDE = new Set(ZONES.filter(z => z.inside).map(z => z.id));
const params = new URLSearchParams(location.search);

/* ---------- simpan ---------- */
const SKEY = 'loka.v1';
let S = { name: '', look: [0, 1, 0, 3, 0], done: {}, cr: [], kopi: 0, fish: 0 };
try { const v = JSON.parse(localStorage.getItem(SKEY) || 'null'); if (v && typeof v === 'object') S = Object.assign(S, v); } catch (e) {}
if (!Array.isArray(S.cr)) S.cr = []; if (!S.done || typeof S.done !== 'object') S.done = {};
const save = () => { try { localStorage.setItem(SKEY, JSON.stringify(S)); } catch (e) {} };

/* ---------- palet ---------- */
const SK = ['#f6d3b3', '#e2ad86', '#c4875a', '#8a5536'];
const HC = ['#2a1f22', '#5b3826', '#9c5530', '#dba640', '#e9e4da', '#cf4a76', '#3f6fd6'];
const HS = ['Pendek', 'Panjang', 'Kuncir', 'Hijab'];
const SH = ['#e8584a', '#f2a33a', '#4cae66', '#3d8bd4', '#8f5cd6', '#f1efe8', '#34344a', '#ff83ad'];
const PA = ['#2f3e6b', '#5a4130', '#26262e', '#7c818d'];
const validLook = l => { const L = [SK, HC, HS, SH, PA]; if (!Array.isArray(l)) return [0, 0, 0, 0, 0]; return L.map((a, i) => { const n = l[i] | 0; return n >= 0 && n < a.length ? n : 0; }); };
S.look = validLook(S.look);
const hh = (x, y, k) => { let n = (x * 374761393 + y * 668265263 + k * 1442695041) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); n ^= n >>> 16; return (n >>> 0) / 4294967296; };
function shade(hex, a) { const n = parseInt(hex.slice(1), 16); const r = n >> 16, g = n >> 8 & 255, b = n & 255; const f = a < 0 ? 1 + a : 1, ad = a > 0 ? a * 255 : 0; return `rgb(${Math.min(255, Math.round(r * f + ad))},${Math.min(255, Math.round(g * f + ad))},${Math.min(255, Math.round(b * f + ad))})`; }

/* ======================================================================
   PETA
   ====================================================================== */
const G = 0, FL = 1, PT = 2, STN = 3, WA = 4, SA = 5, WD = 6, CA = 7, LB = 8, BR = 9, FD = 11, PD = 12;
const TR = 1, BU = 2, RO = 3, FE = 4, WT = 5, WF = 6, TA = 7, CH = 8, SHF = 9, PL = 10, CO = 11, FO = 12, LA = 13, BE = 14, WB = 15, MAT = 16, WIN = 18, BOX = 19, SG = 20,
  WX = 21, WXW = 22, DOOR = 23, DOORC = 24, HSE = 25, ST = 26, GP = 27, PALM = 28, GZ = 29, RD = 30, LIL = 31;
const SOLID = new Set([TR, BU, RO, FE, WT, WF, TA, SHF, PL, CO, FO, LA, BE, WB, WIN, BOX, SG, WX, WXW, DOORC, HSE, ST, GP, PALM, GZ]);
const gr = new Uint8Array(MW * MH), ob = new Uint8Array(MW * MH);
const I = (x, y) => y * MW + x, inb = (x, y) => x >= 0 && y >= 0 && x < MW && y < MH;
const setG = (x0, y0, x1, y1, v) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (inb(x, y)) gr[I(x, y)] = v; };
const setO = (x0, y0, x1, y1, v) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (inb(x, y)) ob[I(x, y)] = v; };

for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) if (hh(x, y, 1) < .05) gr[I(x, y)] = FL;
/* pantai & laut */
setG(67, 0, 71, MH - 1, SA); setG(72, 0, MW - 1, MH - 1, WA);
/* danau */
for (let y = 33; y < 58; y++) for (let x = 1; x < 25; x++) { const dx = (x - 12) / 8.5, dy = (y - 45) / 7, d = dx * dx + dy * dy; if (d < 1) gr[I(x, y)] = WA; else if (d < 1.45) gr[I(x, y)] = SA; }
/* sawah: petak padi dengan pematang */
for (let y = 22; y <= 32; y++) for (let x = 3; x <= 22; x++) gr[I(x, y)] = ((x - 3) % 5 === 0 || (y - 22) % 5 === 0) ? G : PD;
/* taman bunga */
for (let y = 21; y <= 33; y++) for (let x = 25; x <= 31; x++) if (hh(x, y, 4) < .75) gr[I(x, y)] = FL;
/* alun-alun, lapangan, pasar */
setG(33, 23, 47, 35, STN);
setG(52, 23, 65, 33, FD);
setG(28, 42, 47, 52, PT);
/* jalan */
setG(4, 18, 67, 19, PT); setG(39, 20, 40, 22, PT); setG(39, 36, 40, 41, PT); setG(23, 38, 67, 39, PT);
setG(17, 15, 18, 17, PT); setG(57, 15, 58, 17, PT); setG(48, 28, 51, 29, PT);
setG(64, 40, 65, 53, PT); setG(57, 52, 65, 53, PT);
setG(23, 34, 24, 37, PT); setG(12, 34, 24, 35, PT);
setG(7, 12, 7, 17, PT); setG(30, 13, 30, 17, PT); setG(45, 13, 45, 17, PT);
setG(12, 36, 13, 41, BR);

/* bangunan */
const BLD = [];
function bld(x0, y0, x1, y1, fl, zone, roof, name) {
  setG(x0, y0, x1, y1, fl);
  setO(x0, y0, x1, y0, WT); setO(x0, y0 + 1, x1, y0 + 1, WF);
  setO(x0, y0 + 1, x0, y1 - 1, WT); setO(x1, y0 + 1, x1, y1 - 1, WT);
  setO(x0, y1, x1, y1, WX);
  const dx = Math.floor((x0 + x1) / 2);
  for (let x = x0 + 2; x <= x1 - 2; x += 3) if (x !== dx && x !== dx + 1) ob[I(x, y1)] = WXW;
  ob[I(dx, y1)] = DOOR; ob[I(dx + 1, y1)] = DOOR;
  BLD.push({ x0, y0, x1, y1, zone, roof, name, a: 1, door: dx });
}
function house(x0, y0, x1, y1, roof) {
  setO(x0, y0, x1, y1 - 1, HSE); setO(x0, y1, x1, y1, WX);
  const dx = Math.floor((x0 + x1) / 2); ob[I(dx, y1)] = DOORC; ob[I(x0 + 1, y1)] = WXW; ob[I(x1 - 1, y1)] = WXW;
  BLD.push({ x0, y0, x1, y1, zone: null, roof, name: '', a: 1, house: 1 });
}
bld(12, 6, 23, 14, WD, 'kafe', '#c4553b', 'Kafe Senja');
bld(52, 6, 63, 14, CA, 'rapat', '#3f5f9e', 'Ruang Rapat · khusus');
bld(52, 42, 63, 51, LB, 'perpus', '#3f7d47', 'Perpustakaan');
house(4, 6, 10, 11, '#8a5a9e'); house(27, 7, 33, 12, '#d08a2e'); house(42, 7, 48, 12, '#b8483a');
/* isi kafe */
setO(13, 9, 17, 9, CO); for (const x of [14, 16, 19, 21]) ob[I(x, 7)] = WIN;
for (const [x, y] of [[19, 10], [19, 12], [14, 12]]) { ob[I(x, y)] = TA; ob[I(x - 1, y)] = CH; ob[I(x + 1, y)] = CH; }
ob[I(22, 8)] = PL; ob[I(22, 13)] = PL; ob[I(21, 8)] = BOX;
/* isi ruang rapat */
setO(55, 10, 60, 11, TA); setO(55, 9, 60, 9, CH); setO(55, 12, 60, 12, CH); setO(54, 10, 54, 11, CH); setO(61, 10, 61, 11, CH);
setO(56, 7, 59, 7, WB); ob[I(54, 7)] = WIN; ob[I(61, 7)] = WIN;
for (const [x, y] of [[53, 8], [62, 8], [53, 13], [62, 13]]) ob[I(x, y)] = PL;
/* isi perpustakaan */
setO(54, 44, 61, 44, SHF); setO(54, 46, 55, 46, SHF); setO(60, 46, 61, 46, SHF); setO(56, 48, 58, 48, CO);
ob[I(54, 50)] = TA; ob[I(53, 50)] = CH; ob[I(55, 50)] = CH; ob[I(62, 44)] = PL; ob[I(62, 50)] = PL; ob[I(53, 44)] = PL;
ob[I(55, 43)] = WIN; ob[I(60, 43)] = WIN;
/* alun-alun */
setO(39, 28, 40, 29, FO);
for (const [x, y] of [[35, 25], [45, 25], [35, 33], [45, 33]]) ob[I(x, y)] = BE;
for (const [x, y] of [[33, 23], [47, 23], [33, 35], [47, 35], [28, 42], [47, 42], [8, 17], [24, 17], [50, 17], [64, 17], [26, 40], [50, 40], [62, 40]]) ob[I(x, y)] = LA;
ob[I(38, 21)] = SG;
/* lapangan */
for (const [x, y] of [[52, 26], [52, 30], [65, 26], [65, 30]]) ob[I(x, y)] = GP;
for (const x of [54, 57, 60, 63]) ob[I(x, 34)] = BE;
/* pasar */
const STALLS = [[30, 44, '#e8584a'], [34, 44, '#4cae66'], [43, 44, '#3d8bd4'], [30, 49, '#f2a33a'], [34, 49, '#8f5cd6'], [43, 49, '#e8584a']];
for (const [x, y] of STALLS) setO(x, y, x + 2, y, ST);
/* taman: gazebo */
setO(27, 27, 29, 28, GZ);
/* pohon pinggir */
for (let y = 0; y < MH; y++) for (let x = 0; x < 67; x++) if (x < 2 || y < 2 || y >= MH - 2) ob[I(x, y)] = TR;
/* pohon kelapa, alang-alang, teratai */
for (let y = 2; y < MH - 2; y++) { if (hh(70, y, 9) < .22 && !ob[I(69, y)] && gr[I(69, y)] === SA && gr[I(69, y - 1)] === SA) ob[I(hh(y, 3, 3) < .5 ? 68 : 70, y)] = PALM; }
for (let y = 0; y < MH; y++) for (let x = 0; x < 25; x++) {
  const i = I(x, y);
  if (gr[i] === SA && !ob[i] && hh(x, y, 12) < .2) { const nearW = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => inb(x + a, y + b) && gr[I(x + a, y + b)] === WA); if (nearW) ob[i] = RD; }
  if (gr[i] === WA && hh(x, y, 13) < .07) ob[i] = LIL;
}
/* pohon & semak acak */
const free3 = (x, y) => { for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const a = x + dx, b = y + dy; if (!inb(a, b)) return false; const g = gr[I(a, b)]; if (g !== G && g !== FL) return false; if (ob[I(a, b)]) return false; } return true; };
{ let placed = 0; for (let k = 0; k < 12000 && placed < 165; k++) { const x = 2 + (hh(k, 3, 11) * (MW - 4) | 0), y = 2 + (hh(k, 7, 13) * (MH - 4) | 0); if (Math.abs(x - 40) < 4 && Math.abs(y - 36) < 4) continue; if (x >= 25 && x <= 31 && y >= 21 && y <= 33 && hh(k, 2, 2) < .7) continue; if (!free3(x, y)) continue; const r = hh(k, 1, 17); ob[I(x, y)] = r < .64 ? TR : r < .87 ? BU : RO; placed++; } }

/* NPC */
const NPCS = [
  { id: 'lurah', n: 'Pak Lurah', tx: 40, ty: 32, lk: [1, 4, 0, 2, 3, 1] },
  { id: 'sari', n: 'Mbak Sari', tx: 15, ty: 8, lk: [0, 5, 3, 1, 3, 0] },
  { id: 'ratna', n: 'Bu Ratna', tx: 57, ty: 47, lk: [2, 0, 1, 4, 0, 2] },
  { id: 'udin', n: 'Pak Udin', tx: 13, ty: 41, lk: [3, 1, 0, 3, 1, 3] },
  { id: 'dewi', n: 'Bu Dewi', tx: 35, ty: 43, lk: [1, 6, 3, 2, 1, 0] },
  { id: 'bayu', n: 'Mas Bayu', tx: 44, ty: 48, lk: [2, 0, 2, 6, 3, 0] },
  { id: 'tani', n: 'Pak Tani', tx: 13, ty: 27, lk: [2, 1, 0, 5, 1, 3] },
];
for (const n of NPCS) { n.x = n.tx * T + 8; n.y = n.ty * T + 12; n.d = 0; n.d0 = 0; }
const NP = Object.fromEntries(NPCS.map(n => [n.id, n]));
const npcT = new Set(NPCS.map(n => I(n.tx, n.ty)));
const CAT = { id: 'oyen', n: 'Oyen', cat: true, x: 36 * T + 8, y: 30 * T + 12, d: 0 };

const solidT = (tx, ty) => { if (!inb(tx, ty)) return true; const i = I(tx, ty); if (gr[i] === WA || gr[i] === PD) return true; if (SOLID.has(ob[i])) return true; return npcT.has(i); };
const DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1]];
function bfs(sx, sy) { const prev = new Int32Array(MW * MH).fill(-1); const s = I(sx, sy); prev[s] = s; const q = [s]; let h = 0; while (h < q.length) { const c = q[h++], x = c % MW, y = c / MW | 0; for (const [dx, dy] of DIRS) { const nx = x + dx, ny = y + dy; if (!inb(nx, ny)) continue; const ni = I(nx, ny); if (prev[ni] !== -1 || solidT(nx, ny)) continue; prev[ni] = c; q.push(ni); } } return prev; }
function findPath(sx, sy, gx, gy) { if (!inb(gx, gy) || solidT(gx, gy)) return null; const prev = bfs(sx, sy); const g = I(gx, gy); if (prev[g] === -1) return null; const p = []; let c = g; const s = I(sx, sy); while (c !== s) { p.push([c % MW, c / MW | 0]); c = prev[c]; } return p.reverse(); }

/* kristal */
const SPAWN = [40, 34];
const REACH = bfs(SPAWN[0], SPAWN[1]);
const nearestReach = (x, y) => { let best = null, bd = 1e9; for (let i = 0; i < MW * MH; i++) { if (REACH[i] === -1 || ob[i] === MAT || ob[i] === DOOR) continue; const a = i % MW, b = i / MW | 0; const d = (a - x) ** 2 + (b - y) ** 2; if (d < bd) { bd = d; best = [a, b]; } } return best; };
const CRY = [[25, 9], [67, 30], [70, 52], [6, 34], [36, 56]].map(([x, y], id) => { const p = nearestReach(x, y); return { id, x: p[0] * T + 8, y: p[1] * T + 12 }; });

/* ======================================================================
   SPRITE
   ====================================================================== */
const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const R = (c, x, y, w, h, col) => { c.fillStyle = col; c.fillRect(x, y, w, h); };
const blobOn = (g, cx, cy, r, col) => { g.fillStyle = col; for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r + r * .6) g.fillRect(cx + x, cy + y, 1, 1); };
const SPR = new Map();
function sprite(lk, d, f) {
  const key = lk.join('.') + '|' + d + '|' + f; let o = SPR.get(key); if (o) return o;
  const raw = mk(16, 20), g = raw.getContext('2d');
  const sk = SK[lk[0]], hc = HC[lk[1]], hs = lk[2], sh = SH[lk[3]], pa = PA[lk[4]], hat = lk[5] | 0;
  const mir = d === 3, side = d >= 2;
  const r = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(mir ? 16 - x - w : x, y, w, h); };
  const shD = shade(sh, -.25), skD = shade(sk, -.12), hcL = shade(hc, .18), paD = shade(pa, -.3), shoe = '#3a2a24', eye = '#2a1f22';
  if (!side) {
    const a = f === 1 ? 1 : 0, b = f === 2 ? 1 : 0;
    r(5, 15, 2, 3 - a, pa); r(5, 18 - a, 2, 1, shoe); r(9, 15, 2, 3 - b, pa); r(9, 18 - b, 2, 1, shoe);
    r(4, 10, 8, 4, sh); r(10, 10, 2, 4, shD); r(4, 14, 8, 1, paD);
    r(3, 10, 1, 2, sh); r(3, 12, 1, 2, sk); r(12, 10, 1, 2, shD); r(12, 12, 1, 2, skD);
    r(4, 2, 8, 8, sk); r(4, 9, 8, 1, skD);
    if (d === 0) {
      r(6, 6, 1, 2, eye); r(9, 6, 1, 2, eye); r(5, 8, 1, 1, '#ee9f8a'); r(10, 8, 1, 1, '#ee9f8a');
      if (hs === 3) { r(5, 1, 6, 1, hc); r(4, 2, 8, 3, hc); r(3, 3, 2, 7, hc); r(11, 3, 2, 7, hc); r(4, 9, 8, 1, hc); r(3, 10, 10, 2, hc); r(5, 2, 3, 1, hcL); }
      else { r(5, 1, 6, 1, hc); r(4, 2, 8, 3, hc); r(4, 5, 1, 2, hc); r(11, 5, 1, 2, hc); r(6, 2, 2, 1, hcL);
        if (hs === 1) { r(3, 3, 2, 9, hc); r(11, 3, 2, 9, hc); }
        if (hs === 2) { r(12, 3, 2, 5, hc); r(12, 3, 1, 1, '#e8584a'); } }
    } else {
      if (hs === 3) { r(5, 1, 6, 1, hc); r(3, 2, 10, 8, hc); r(3, 10, 10, 2, hc); r(5, 2, 3, 1, hcL); }
      else { r(5, 1, 6, 1, hc); r(4, 2, 8, 7, hc); r(6, 2, 2, 1, hcL);
        if (hs === 1) r(3, 3, 10, 9, hc);
        if (hs === 2) { r(7, 8, 2, 4, hc); r(7, 8, 2, 1, '#e8584a'); } }
    }
  } else {
    if (f === 0) { r(6, 15, 4, 3, pa); r(6, 18, 4, 1, shoe); }
    else { const n = f === 1 ? 5 : 9, fa = f === 1 ? 9 : 5; r(fa, 15, 2, 3, paD); r(fa, 18, 2, 1, shoe); r(n, 15, 2, 3, pa); r(n - 1, 18, 3, 1, shoe); }
    r(5, 10, 6, 4, sh); r(9, 10, 2, 4, shD); r(5, 14, 6, 1, paD);
    const ax = f === 1 ? 5 : f === 2 ? 9 : 7; r(ax, 10, 2, 3, shD); r(ax, 13, 2, 1, sk);
    r(4, 2, 8, 8, sk); r(4, 9, 8, 1, skD); r(3, 6, 1, 1, sk); r(5, 6, 1, 2, eye);
    if (hs === 3) { r(5, 1, 6, 1, hc); r(4, 2, 8, 3, hc); r(8, 5, 4, 5, hc); r(4, 9, 8, 1, hc); r(4, 10, 8, 2, hc); r(5, 2, 3, 1, hcL); }
    else { r(5, 1, 6, 1, hc); r(4, 2, 8, 2, hc); r(4, 4, 2, 1, hc); r(8, 4, 4, 3, hc); r(6, 2, 2, 1, hcL);
      if (hs === 1) r(9, 4, 3, 7, hc);
      if (hs === 2) { r(12, 3, 2, 5, hc); r(12, 3, 1, 1, '#e8584a'); } }
  }
  if (hat === 1) { r(4, 0, 8, 3, '#1d1a21'); r(4, 0, 8, 1, '#36323d'); }
  if (hat === 3) { r(5, 0, 6, 1, '#ecc96e'); r(3, 1, 10, 1, '#e0b85a'); r(1, 2, 14, 1, '#c99a3e'); r(2, 3, 12, 1, '#8a6426'); }
  if (hat === 2 && d !== 1) { if (side) r(4, 5, 3, 1, eye); else { r(5, 5, 3, 1, eye); r(8, 5, 3, 1, eye); } }
  const src = g.getImageData(0, 0, 16, 20).data;
  o = mk(18, 22); const og = o.getContext('2d'), im = og.createImageData(18, 22), dd = im.data;
  const A = (x, y) => x >= 0 && y >= 0 && x < 16 && y < 20 && src[(y * 16 + x) * 4 + 3] > 0;
  for (let y = 0; y < 22; y++) for (let x = 0; x < 18; x++) { const sx = x - 1, sy = y - 1, j = (y * 18 + x) * 4;
    if (A(sx, sy)) { const k = (sy * 16 + sx) * 4; dd[j] = src[k]; dd[j + 1] = src[k + 1]; dd[j + 2] = src[k + 2]; dd[j + 3] = 255; }
    else if (A(sx - 1, sy) || A(sx + 1, sy) || A(sx, sy - 1) || A(sx, sy + 1)) { dd[j] = 26; dd[j + 1] = 20; dd[j + 2] = 38; dd[j + 3] = 255; } }
  og.putImageData(im, 0, 0); SPR.set(key, o); return o;
}
function mkTree(v) {
  const c = mk(32, 44), g = c.getContext('2d');
  R(g, 13, 28, 6, 14, '#6e4527'); R(g, 13, 28, 2, 14, '#8a5a33'); R(g, 11, 40, 10, 2, '#5a3820'); R(g, 10, 41, 3, 1, '#5a3820'); R(g, 19, 41, 3, 1, '#5a3820');
  const C = [['#22583f', '#2d7a49', '#3a9656', '#6cc06a'], ['#1d5229', '#2c7535', '#3d9240', '#64b955'], ['#2f5a24', '#4a7f2c', '#69a53a', '#a2d05a']][v];
  blobOn(g, 16, 17, 14, C[0]); blobOn(g, 16, 17, 13, C[1]); blobOn(g, 14, 14, 9, C[2]); blobOn(g, 20, 19, 5, C[2]); blobOn(g, 11, 11, 4, C[3]); blobOn(g, 19, 9, 2, C[3]);
  for (let k = 0; k < 16; k++) { const x = 4 + (hh(k, v, 3) * 24 | 0), y = 18 + (hh(k, v, 5) * 11 | 0); if ((x - 16) ** 2 + (y - 17) ** 2 < 150) R(g, x, y, 1, 1, C[0]); }
  if (v === 2) for (let k = 0; k < 6; k++) { const x = 6 + (hh(k, 9, 3) * 20 | 0), y = 8 + (hh(k, 9, 5) * 16 | 0); R(g, x, y, 2, 2, '#f08a2c'); R(g, x, y, 1, 1, '#ffc46a'); }
  return c;
}
const TREEC = [mkTree(0), mkTree(1), mkTree(2)];
const PALMC = (() => { const c = mk(34, 52), g = c.getContext('2d');
  for (let i = 0; i < 26; i++) { const x = 16 + Math.round(Math.sin(i / 9) * 4), y = 50 - i; R(g, x, y, 4, 1, i % 4 === 0 ? '#7d5530' : '#a8794a'); R(g, x, y, 1, 1, '#c9965c'); }
  const fr = (ang, len, col) => { for (let k = 0; k < len; k++) { const x = 19 + Math.round(Math.cos(ang) * k), y = 14 + Math.round(Math.sin(ang) * k + k * k * .03); R(g, x - 1, y, 3, 2, col); } };
  for (const [a, l] of [[-2.9, 15], [-2.2, 13], [-1.5, 10], [-.9, 13], [-.25, 15], [.5, 12], [2.6, 12]]) fr(a, l, '#2c7535');
  for (const [a, l] of [[-2.8, 12], [-1.4, 8], [-.35, 12], [2.5, 9]]) fr(a, l, '#4da64a');
  R(g, 16, 15, 3, 3, '#6b4a2a'); R(g, 20, 16, 3, 3, '#6b4a2a'); R(g, 17, 15, 1, 1, '#9c7448');
  return c; })();
const LAMPC = (() => { const c = mk(10, 30), g = c.getContext('2d'); R(g, 4, 8, 2, 20, '#3a3a48'); R(g, 3, 27, 4, 3, '#2a2a36'); R(g, 2, 1, 6, 7, '#2a2a36'); R(g, 3, 2, 4, 5, '#ffe58a'); R(g, 4, 3, 1, 2, '#fff6c8'); R(g, 1, 0, 8, 1, '#3a3a48'); return c; })();
function mkRoof(b) {
  const w = (b.x1 - b.x0 + 1) * T + 8, h = (b.y1 - b.y0 + 1) * T, c = mk(w, h), g = c.getContext('2d');
  const base = b.roof, dk = shade(base, -.22), dk2 = shade(base, -.4), lt = shade(base, .14);
  R(g, 0, 0, w, h, base);
  for (let ry = 3, row = 0; ry < h - 5; ry += 4, row++) { R(g, 0, ry + 3, w, 1, dk); for (let rx = (row % 2) * 4; rx < w; rx += 8) R(g, rx, ry, 1, 3, dk); }
  for (let y = 0; y < h; y++) { const t = Math.max(0, (y - h * .45) / (h * .55)); if (t > 0) { g.fillStyle = `rgba(0,0,0,${(t * .18).toFixed(3)})`; g.fillRect(0, y, w, 1); } }
  R(g, 0, 0, w, 3, lt); R(g, 0, 3, w, 1, dk2);
  R(g, 0, 0, 2, h, dk); R(g, w - 2, 0, 2, h, dk);
  R(g, 0, h - 4, w, 4, dk2); R(g, 0, h - 5, w, 1, lt);
  if (b.zone === 'kafe') { R(g, w - 30, -2 + 4, 8, 12, '#7a6a62'); R(g, w - 31, 4, 10, 2, '#5a4e48'); }
  return c;
}
for (const b of BLD) b.can = mkRoof(b);
const STALLC = STALLS.map(([, , col]) => { const c = mk(52, 42), g = c.getContext('2d');
  R(g, 1, 10, 2, 32, '#6b4a2f'); R(g, 49, 10, 2, 32, '#6b4a2f');
  for (let x = 0; x < 52; x += 6) { R(g, x, 0, 3, 12, col); R(g, x + 3, 0, 3, 12, '#f6f0df'); }
  for (let x = 0; x < 52; x += 6) { R(g, x + 1, 12, 4, 2, col); R(g, x + 2, 14, 2, 1, col); }
  R(g, 0, 0, 52, 2, shade(col, -.3)); return c; });
const GAZC = (() => { const c = mk(56, 30), g = c.getContext('2d');
  for (let y = 0; y < 24; y++) { const half = 6 + y * 1.1; R(g, 28 - half, y, half * 2, 1, y % 4 === 3 ? '#7a3b2e' : '#a5503c'); }
  R(g, 22, 0, 12, 2, '#d0703f'); R(g, 1, 24, 54, 3, '#6b3226'); return c; })();

/* ======================================================================
   PETA STATIS
   ====================================================================== */
const sc = mk(MW * T, MH * T), s = sc.getContext('2d');
const BOOK = ['#c0392b', '#2e86c1', '#27ae60', '#f39c12', '#8e44ad', '#e8e3d0'];
const isG = (x, y) => inb(x, y) && (gr[I(x, y)] === G || gr[I(x, y)] === FL);
function dGround(x, y) {
  const X = x * T, Y = y * T, g = gr[I(x, y)];
  if (g === G || g === FL) {
    R(s, X, Y, T, T, '#5aa646'); for (let k = 0; k < 7; k++) R(s, X + (hh(x, y, k + 10) * 15 | 0), Y + (hh(x, y, k + 30) * 14 | 0), 1, 2, k % 3 ? '#4c933b' : '#72bd57');
    if (g === FL) for (let k = 0; k < 3; k++) { const px = X + 2 + (hh(x, y, k + 50) * 11 | 0), py = Y + 2 + (hh(x, y, k + 60) * 11 | 0), col = ['#fff6e8', '#ff86b0', '#ffd84a', '#a9d6ff', '#ff7a5c'][hh(x, y, k + 70) * 5 | 0]; R(s, px - 1, py, 3, 1, col); R(s, px, py - 1, 1, 3, col); R(s, px, py, 1, 1, '#e8a321'); }
  } else if (g === PT) {
    R(s, X, Y, T, T, '#d6ae74'); for (let k = 0; k < 6; k++) R(s, X + (hh(x, y, k + 10) * 15 | 0), Y + (hh(x, y, k + 20) * 15 | 0), k % 2 ? 2 : 1, 1, k % 2 ? '#c39a60' : '#e6c690');
    const tuft = side => { for (let i = 0; i < 16; i++) if (hh(x, y, i + side * 20) > .55) { const v = hh(x, y, i + side * 40) > .7 ? 2 : 1; if (side === 0) R(s, X + i, Y, 1, v, '#5aa646'); if (side === 1) R(s, X + i, Y + 16 - v, 1, v, '#5aa646'); if (side === 2) R(s, X, Y + i, v, 1, '#5aa646'); if (side === 3) R(s, X + 16 - v, Y + i, v, 1, '#5aa646'); } };
    if (isG(x, y - 1)) tuft(0); if (isG(x, y + 1)) tuft(1); if (isG(x - 1, y)) tuft(2); if (isG(x + 1, y)) tuft(3);
  } else if (g === STN) {
    R(s, X, Y, T, T, '#bdb6a6'); for (let r = 0; r < 2; r++) { const ry = Y + r * 8, off = ((y * 2 + r) % 2) * 4; R(s, X, ry + 7, T, 1, '#a39b8a'); R(s, X + ((off + 7) % 16), ry, 1, 7, '#a39b8a'); R(s, X + ((off + 15) % 16), ry, 1, 7, '#a39b8a'); R(s, X + ((off + 8) % 16), ry, 3, 1, '#d0cabd'); }
  } else if (g === WA) {
    const sea = x >= 72; R(s, X, Y, T, T, sea ? (x > 75 ? '#2f6fb6' : '#3a82c9') : '#3b86cf');
    for (let k = 0; k < 4; k++) R(s, X + (hh(x, y, k) * 13 | 0), Y + (hh(x, y, k + 9) * 15 | 0), 3, 1, sea ? '#2a66a8' : '#3479bf');
    const nw = (a, b) => inb(a, b) && gr[I(a, b)] !== WA && gr[I(a, b)] !== BR;
    if (nw(x, y - 1)) { R(s, X, Y, T, 2, '#8fd2f2'); R(s, X, Y + 2, T, 1, '#62aee6'); } if (nw(x, y + 1)) R(s, X, Y + 15, T, 1, '#62aee6'); if (nw(x - 1, y)) R(s, X, Y, 1, T, '#8fd2f2'); if (nw(x + 1, y)) R(s, X + 15, Y, 1, T, '#8fd2f2');
  } else if (g === SA) { R(s, X, Y, T, T, '#e7cf94'); for (let k = 0; k < 6; k++) R(s, X + (hh(x, y, k) * 15 | 0), Y + (hh(x, y, k + 7) * 15 | 0), 1, 1, k % 2 ? '#d4b979' : '#f3e2b2'); if (x >= 67 && hh(x, y, 33) < .06) { R(s, X + 6, Y + 7, 3, 2, '#f3a6b8'); R(s, X + 7, Y + 6, 1, 1, '#f7c6d2'); } }
  else if (g === WD) { for (let r = 0; r < 4; r++) { R(s, X, Y + r * 4, T, 4, (y * 4 + r) % 2 ? '#b0753f' : '#a66d38'); R(s, X, Y + r * 4 + 3, T, 1, '#86552b'); R(s, X + (hh(x, y, r) * 16 | 0), Y + r * 4, 1, 3, '#86552b'); } }
  else if (g === CA) { R(s, X, Y, T, T, '#55478f'); if ((x + y) % 2) { R(s, X + 7, Y + 5, 2, 6, '#6556a6'); R(s, X + 5, Y + 7, 6, 2, '#6556a6'); } }
  else if (g === LB) { R(s, X, Y, T, T, (x + y) % 2 ? '#7b5844' : '#86624d'); R(s, X, Y, T, 1, '#93705a'); }
  else if (g === BR) { R(s, X, Y, T, T, '#a97b4b'); for (let i = 0; i < 4; i++) { R(s, X + i * 4 + 3, Y, 1, T, '#7c5532'); R(s, X + i * 4 + 1, Y + 2, 1, 1, '#5a3c22'); R(s, X + i * 4 + 1, Y + 13, 1, 1, '#5a3c22'); } }
  else if (g === FD) { R(s, X, Y, T, T, ((x >> 1) % 2) ? '#5fae4a' : '#69b953'); for (let k = 0; k < 4; k++) R(s, X + (hh(x, y, k + 5) * 15 | 0), Y + (hh(x, y, k + 6) * 15 | 0), 1, 1, '#7ccc63'); }
  else if (g === PD) { R(s, X, Y, T, T, '#6e9f4a'); R(s, X + (hh(x, y, 1) * 10 | 0), Y + 3 + (hh(x, y, 2) * 10 | 0), 4, 1, '#8cc2c9');
    for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) { const px = X + 2 + c * 4, py = Y + 2 + r * 5; R(s, px, py, 1, 4, '#4f8a2e'); R(s, px - 1, py + 1, 1, 2, '#5f9c36'); R(s, px + 1, py, 1, 2, '#8fc95a'); } }
}
function dObj(x, y) {
  const X = x * T, Y = y * T, o = ob[I(x, y)], at = (a, b) => inb(a, b) ? ob[I(a, b)] : 0;
  const facade = () => { R(s, X, Y, T, T, '#e8d6b5'); R(s, X, Y, T, 3, '#bfa983'); R(s, X, Y + 13, T, 3, '#8d8577'); R(s, X, Y + 12, T, 1, '#a69d8c'); if (x % 2 === 0) R(s, X, Y + 3, 1, 9, '#cdb995'); };
  switch (o) {
    case WT: R(s, X, Y, T, T, '#5d3a2b'); R(s, X, Y, T, 2, '#7d5240'); R(s, X, Y + 14, T, 2, '#3e2419'); break;
    case WF: case WIN: case WB: R(s, X, Y, T, T, '#efe3c9'); R(s, X, Y, T, 3, '#d9c7a4'); R(s, X, Y + 12, T, 4, '#8b5b36'); R(s, X, Y + 12, T, 1, '#a8744a');
      if (o === WIN) { R(s, X + 3, Y + 3, 10, 8, '#6b4a2f'); R(s, X + 4, Y + 4, 8, 6, '#9fd6f0'); R(s, X + 4, Y + 4, 3, 2, '#d7f1fb'); R(s, X + 7, Y + 4, 1, 6, '#6b4a2f'); }
      if (o === WB) { R(s, X, Y + 2, T, 10, '#8b8f99'); R(s, X, Y + 3, T, 8, '#f7f7f2'); const k = x % 4; R(s, X + 2 + k, Y + 5, 6, 1, ['#3d8bd4', '#e8584a', '#4cae66', '#333'][k]); R(s, X + 3, Y + 8, 8 - k, 1, '#777'); }
      break;
    case WX: facade(); break;
    case WXW: facade(); R(s, X + 3, Y + 3, 10, 8, '#6b4a2f'); R(s, X + 4, Y + 4, 8, 6, '#2c3d5a'); R(s, X + 4, Y + 4, 3, 2, '#5a7aa6'); R(s, X + 7, Y + 4, 1, 6, '#6b4a2f'); R(s, X + 3, Y + 11, 10, 2, '#9c5a36'); R(s, X + 4, Y + 10, 1, 1, '#ff83ad'); R(s, X + 7, Y + 10, 1, 1, '#ffd84a'); R(s, X + 10, Y + 10, 1, 1, '#ff83ad'); break;
    case DOOR: { const L = at(x - 1, y) !== DOOR; R(s, X, Y, T, 4, 'rgba(0,0,0,.25)'); if (L) R(s, X, Y, 2, T, '#6b4a2f'); else R(s, X + 14, Y, 2, T, '#6b4a2f'); R(s, X, Y, T, 2, '#6b4a2f'); break; }
    case DOORC: facade(); R(s, X + 3, Y + 1, 10, 15, '#6b4a2f'); R(s, X + 4, Y + 2, 8, 14, '#8a5a36'); R(s, X + 7, Y + 2, 1, 14, '#6b4a2f'); R(s, X + 10, Y + 9, 1, 1, '#ffcf4a'); break;
    case HSE: R(s, X, Y, T, T, '#6d5a48'); break;
    case TA: { const l = at(x - 1, y) === TA, rr = at(x + 1, y) === TA, u = at(x, y - 1) === TA, d = at(x, y + 1) === TA; const x0 = l ? 0 : 1, x1 = rr ? 16 : 15, y0 = u ? 0 : 2, y1 = d ? 16 : 12;
      R(s, X + x0, Y + y0, x1 - x0, y1 - y0, '#9a673a'); if (!u) R(s, X + x0, Y + y0, x1 - x0, 1, '#b9834f'); if (!l) R(s, X + x0, Y + y0, 1, y1 - y0, '#7a4e2a'); if (!rr) R(s, X + x1 - 1, Y + y0, 1, y1 - y0, '#7a4e2a');
      if (!d) { R(s, X + x0, Y + y1, x1 - x0, 2, '#6e4524'); if (!l) R(s, X + x0 + 1, Y + y1 + 2, 2, 2, '#4a2e18'); if (!rr) R(s, X + x1 - 3, Y + y1 + 2, 2, 2, '#4a2e18'); }
      if (!l && !rr && !u && !d) { R(s, X + 4, Y + 5, 3, 3, '#f4f1ea'); R(s, X + 5, Y + 6, 1, 1, '#6b3f22'); R(s, X + 9, Y + 6, 3, 2, '#e7b35a'); }
      else if (hh(x, y, 5) < .45) { R(s, X + 5, Y + 5, 5, 5, '#f4f1ea'); R(s, X + 6, Y + 7, 3, 1, '#999'); }
      break; }
    case CH: { const col = gr[I(x, y)] === CA ? '#3c4a8f' : gr[I(x, y)] === LB ? '#2f6a3a' : '#c8663a'; R(s, X + 4, Y + 5, 8, 8, col); R(s, X + 4, Y + 5, 8, 2, shade(col, .2)); R(s, X + 5, Y + 13, 1, 2, '#4a2e18'); R(s, X + 10, Y + 13, 1, 2, '#4a2e18'); break; }
    case SHF: R(s, X, Y, T, T, '#6b4226'); for (const ry of [Y + 1, Y + 9]) { R(s, X + 1, ry, 14, 6, '#3b2414'); let bx = X + 1, k = 0; while (bx < X + 15) { const w = 1 + (hh(x, bx, ry) * 2 | 0), h = 4 + (hh(bx, y, ry) * 2 | 0); R(s, bx, ry + 6 - h, Math.min(w, X + 15 - bx), h, BOOK[(hh(x + k, ry, 7) * 6) | 0]); bx += w + (hh(k, x, ry) > .8 ? 1 : 0); k++; } } break;
    case PL: R(s, X + 5, Y + 10, 6, 5, '#b5562e'); R(s, X + 5, Y + 10, 6, 1, '#d0703f'); R(s, X + 4, Y + 4, 8, 6, '#3f8f3a'); R(s, X + 6, Y + 2, 4, 3, '#3f8f3a'); R(s, X + 3, Y + 6, 2, 3, '#3f8f3a'); R(s, X + 11, Y + 6, 2, 3, '#3f8f3a'); R(s, X + 6, Y + 4, 2, 2, '#5fb24e'); R(s, X + 9, Y + 6, 2, 2, '#5fb24e'); break;
    case CO: R(s, X, Y + 2, T, 10, '#a36a3d'); R(s, X, Y + 2, T, 2, '#c08552'); R(s, X, Y + 12, T, 4, '#6d4325');
      if (x === 13 && y === 9) { R(s, X + 3, Y - 5, 10, 9, '#555b66'); R(s, X + 4, Y - 4, 8, 3, '#8a919c'); R(s, X + 6, Y + 1, 4, 2, '#2d2d33'); R(s, X + 10, Y - 3, 1, 1, '#ef6a5a'); }
      else if (gr[I(x, y)] === LB) { R(s, X + 3, Y + 4, 6, 3, '#2e86c1'); R(s, X + 4, Y + 3, 6, 2, '#c0392b'); }
      else if (hh(x, y, 3) < .7) { R(s, X + 5, Y + 4, 4, 4, '#f4f1ea'); R(s, X + 9, Y + 5, 1, 2, '#f4f1ea'); R(s, X + 6, Y + 4, 2, 1, '#6b3f22'); }
      break;
    case FO: if (at(x - 1, y) !== FO && at(x, y - 1) !== FO) { for (let py = 0; py < 32; py++) for (let px = 0; px < 32; px++) { const dx = px - 15.5, dy = (py - 16) * 1.12, dd = Math.sqrt(dx * dx + dy * dy); let col = null; if (dd < 15.5) col = '#8f887b'; if (dd < 14) col = '#aaa395'; if (dd < 12.2) col = '#4a96dc'; if (dd < 11 && (px * 3 + py) % 11 === 0) col = '#7cc0f0'; if (col) R(s, X + px, Y + py, 1, 1, col); }
      R(s, X + 13, Y + 9, 6, 11, '#c9c2b4'); R(s, X + 13, Y + 9, 2, 11, '#ddd7ca'); R(s, X + 10, Y + 7, 12, 3, '#bdb6a6'); R(s, X + 11, Y + 6, 10, 1, '#d6d0c3'); R(s, X + 14, Y + 4, 4, 3, '#7cc0f0'); } break;
    case BE: R(s, X + 1, Y + 5, 14, 2, '#a5703d'); R(s, X + 1, Y + 8, 14, 2, '#a5703d'); R(s, X + 1, Y + 11, 14, 2, '#93612f'); R(s, X + 2, Y + 13, 2, 2, '#4a2e18'); R(s, X + 12, Y + 13, 2, 2, '#4a2e18'); break;
    case FE: { const h = at(x - 1, y) === FE || at(x + 1, y) === FE; if (h) { R(s, X, Y + 6, T, 2, '#b98a55'); R(s, X, Y + 10, T, 2, '#b98a55'); } else R(s, X + 7, Y, 2, T, '#b98a55'); R(s, X + 7, Y + 3, 2, 11, '#8d6236'); R(s, X + 7, Y + 3, 2, 1, '#c9a06a'); break; }
    case RO: R(s, X + 3, Y + 6, 10, 7, '#8e8d96'); R(s, X + 5, Y + 4, 7, 3, '#8e8d96'); R(s, X + 5, Y + 5, 4, 2, '#b4b3bb'); R(s, X + 3, Y + 12, 10, 1, '#5e5d66'); break;
    case BU: R(s, X + 2, Y + 5, 12, 9, '#3c8a38'); R(s, X + 4, Y + 3, 8, 2, '#3c8a38'); R(s, X + 1, Y + 7, 1, 5, '#3c8a38'); R(s, X + 14, Y + 7, 1, 5, '#3c8a38'); R(s, X + 4, Y + 5, 3, 2, '#58ad4b'); R(s, X + 9, Y + 7, 2, 2, '#58ad4b'); R(s, X + 2, Y + 13, 12, 1, '#2a6a28'); if (hh(x, y, 2) < .45) { R(s, X + 6, Y + 9, 1, 1, '#e8584a'); R(s, X + 10, Y + 10, 1, 1, '#e8584a'); R(s, X + 4, Y + 8, 1, 1, '#e8584a'); } break;
    case MAT: R(s, X + 1, Y + 3, 14, 10, '#9c4136'); for (const k of [5, 8, 11]) R(s, X + 2, Y + k, 12, 1, '#c2604f'); break;
    case BOX: R(s, X + 2, Y + 3, 12, 11, '#b07a42'); R(s, X + 2, Y + 3, 12, 1, '#d09a5e'); R(s, X + 2, Y + 8, 12, 1, '#7d5530'); R(s, X + 7, Y + 3, 1, 11, '#7d5530'); break;
    case SG: R(s, X + 7, Y + 8, 2, 8, '#7d5530'); R(s, X + 1, Y + 2, 14, 7, '#b07a42'); R(s, X + 2, Y + 3, 12, 5, '#c99258'); R(s, X + 3, Y + 5, 10, 1, '#6d4325'); break;
    case ST: { R(s, X, Y + 3, T, 9, '#a36a3d'); R(s, X, Y + 3, T, 2, '#c08552'); R(s, X, Y + 12, T, 4, '#7a4a2a'); const F = ['#e8584a', '#ffd84a', '#7cc04a', '#f08a2c', '#8f3b6b']; for (let k = 0; k < 4; k++) { const c = F[(hh(x, y, k) * 5) | 0]; R(s, X + 2 + k * 3, Y + 5 + (k % 2), 3, 3, c); R(s, X + 2 + k * 3, Y + 5 + (k % 2), 1, 1, '#fff6c8'); } break; }
    case GP: R(s, X + 6, Y + 2, 3, 13, '#f4f1ea'); R(s, X + 6, Y + 14, 3, 1, '#9a9a9a'); break;
    case GZ: R(s, X, Y + 2, T, 14, '#b07a42'); for (let k = 0; k < 4; k++) R(s, X, Y + 4 + k * 3, T, 1, '#8d6236'); break;
    case RD: for (let k = 0; k < 3; k++) { const px = X + 3 + k * 4 + (hh(x, y, k) * 2 | 0); R(s, px, Y + 4 + k, 1, 10 - k, '#4f8a2e'); R(s, px, Y + 3 + k, 1, 2, '#8a5a36'); } break;
    case LIL: R(s, X + 4, Y + 6, 8, 5, '#3f9a4a'); R(s, X + 5, Y + 5, 6, 1, '#3f9a4a'); R(s, X + 8, Y + 6, 1, 3, '#3b86cf'); if (hh(x, y, 4) < .5) { R(s, X + 6, Y + 6, 2, 2, '#ff9fc0'); R(s, X + 6, Y + 6, 1, 1, '#fff'); } break;
    case TR: case PALM: s.fillStyle = 'rgba(0,0,0,.2)'; s.fillRect(X + 1, Y + 12, 14, 3); s.fillRect(X + 3, Y + 11, 10, 5); break;
    case LA: s.fillStyle = 'rgba(0,0,0,.2)'; s.fillRect(X + 4, Y + 12, 8, 3); break;
  }
}
for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) dGround(x, y);
/* garis lapangan & gawang */
{ const x0 = 52 * T + 4, y0 = 23 * T + 4, x1 = 66 * T - 4, y1 = 34 * T - 4, mx = (x0 + x1) >> 1, my = (y0 + y1) >> 1, wl = '#f2f6ea';
  R(s, x0, y0, x1 - x0, 1, wl); R(s, x0, y1, x1 - x0, 1, wl); R(s, x0, y0, 1, y1 - y0, wl); R(s, x1, y0, 1, y1 - y0 + 1, wl); R(s, mx, y0, 1, y1 - y0, wl);
  for (let a = 0; a < 64; a++) { const t = a / 64 * Math.PI * 2; R(s, Math.round(mx + Math.cos(t) * 22), Math.round(my + Math.sin(t) * 22), 1, 1, wl); }
  R(s, x0, my - 30, 22, 1, wl); R(s, x0, my + 30, 22, 1, wl); R(s, x0 + 22, my - 30, 1, 60, wl); R(s, x1 - 22, my - 30, 22, 1, wl); R(s, x1 - 22, my + 30, 22, 1, wl); R(s, x1 - 22, my - 30, 1, 60, wl);
  for (const gx of [52 * T + 7, 65 * T + 7]) for (let yy = 26 * T + 4; yy < 31 * T + 4; yy += 3) R(s, gx - 3, yy, 9, 1, 'rgba(255,255,255,.45)'); }
for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) if (ob[I(x, y)]) dObj(x, y);
const TREES = [], LAMPS = [], PALMS = [], LIGHTS = [];
for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) { const o = ob[I(x, y)];
  if (o === TR) TREES.push({ x: x * T + 8, y: (y + 1) * T - 2, v: hh(x, y, 21) < .45 ? 0 : hh(x, y, 22) < .8 ? 1 : 2 });
  if (o === PALM) PALMS.push({ x: x * T + 8, y: (y + 1) * T - 2 });
  if (o === LA) { LAMPS.push({ x: x * T + 8, y: (y + 1) * T - 2 }); LIGHTS.push({ x: x * T + 8, y: y * T - 8, r: 58, w: 1 }); }
  if (o === WXW || o === DOOR) LIGHTS.push({ x: x * T + 8, y: y * T + 10, r: 26, w: .7 }); }
const STALLE = STALLS.map(([x, y], i) => ({ x: x * T - 2, y: (y - 1) * T - 23, k: y * T + 13, i }));
const GAZE = { x: 27 * T - 4, y: 26 * T - 16, k: 29 * T };
const LABELS = [...BLD.filter(b => b.name).map(b => ({ t: b.name, x: (b.x0 + b.x1 + 1) / 2 * T, y: (b.y0 - 1) * T + 6 })),
  { t: 'Pasar', x: 38 * T, y: 42 * T - 2 }, { t: 'Lapangan', x: 59 * T, y: 23 * T - 2 }, { t: 'Sawah', x: 13 * T, y: 22 * T - 2 }, { t: 'Taman', x: 28 * T + 8, y: 22 * T }, { t: 'Pantai', x: 69 * T + 8, y: 21 * T }, { t: 'Dermaga', x: 13 * T, y: 36 * T }];
const SIGNS = [{ t: 'Selamat datang di LOKA', x: 38 * T + 8, y: 21 * T + 2 }];

/* peta mini */
const mini = $('#mini'); mini.width = MW * 2; mini.height = MH * 2; const mc = mini.getContext('2d');
const miniBase = mk(MW * 2, MH * 2);
{ const m = miniBase.getContext('2d'); const GC = { 0: '#5aa646', 1: '#5aa646', 2: '#d6ae74', 3: '#bdb6a6', 4: '#3b86cf', 5: '#e7cf94', 6: '#b0753f', 7: '#6556a6', 8: '#86624d', 9: '#a97b4b', 11: '#69b953', 12: '#7cae4a' };
  for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) { const o = ob[I(x, y)]; let c = GC[gr[I(x, y)]] || '#5aa646'; if (o === TR || o === BU || o === PALM) c = '#2c6e33'; else if (o === ST || o === GZ) c = '#a36a3d'; else if (o === FO) c = '#4a96dc'; R(m, x * 2, y * 2, 2, 2, c); }
  for (const b of BLD) R(m, b.x0 * 2, b.y0 * 2, (b.x1 - b.x0 + 1) * 2, (b.y1 - b.y0 + 1) * 2, b.roof); }

/* ======================================================================
   STATUS
   ====================================================================== */
const me = { x: SPAWN[0] * T + 8, y: SPAWN[1] * T + 12, d: 1, anim: 0, mv: false, z: 'alun', bub: null, emo: null };
const others = new Map();
let started = false, path = null, pendingTalk = null, dlg = null, chan = 'n', clickFx = null;
const fs = { on: false, a: 0, w: .2, sp: 2, t: 0, p: 0, cool: 0 };
const parts = [], smoke = [];
const EMO = ['♥', '!', '?', '♪', 'zZ'];
const Q = [
  { id: 'm1', n: 'Sapa Pak Lurah', d: 'Temui Pak Lurah di alun-alun, di depan air mancur.' },
  { id: 'm2', n: 'Kristal yang hilang', d: 'Cari 5 kristal biru yang tercecer di penjuru LOKA, lalu serahkan ke Pak Lurah.', p: () => `${Math.min(5, S.cr.length)}/5` },
  { id: 'm3', n: 'Antar kopi', d: 'Ambil kopi dari Mbak Sari di Kafe Senja (barat laut), antar ke Bu Ratna di Perpustakaan (tenggara).' },
  { id: 'm4', n: 'Kuis Bu Ratna', d: 'Jawab 3 pertanyaan Bu Ratna tentang Indonesia.' },
  { id: 'm5', n: 'Mancing di danau', d: 'Bantu Pak Udin menangkap 3 ikan di dermaga danau (barat daya).', p: () => `${Math.min(3, S.fish)}/3` },
  { id: 'm6', n: 'Rapat bareng', d: 'Masuk ke Ruang Rapat (timur laut) bersama minimal 1 teman.', multi: 1 },
  { id: 'm7', n: 'Sapa teman', d: 'Kirim pesan chat saat ada teman di dekatmu.', multi: 1 },
];
const doneCount = () => Q.filter(q => S.done[q.id]).length;

/* ---------- UI kecil ---------- */
function toast(t, cls) { const el = document.createElement('div'); el.className = 'toast box ' + (cls || ''); el.textContent = t; const box = $('#toasts'); box.appendChild(el); while (box.children.length > 3) box.firstChild.remove(); setTimeout(() => el.remove(), 3400); }
const CHN = { n: 'Sekitar', a: 'Semua', r: 'Rapat' };
function addLog(c, name, text) { const p = document.createElement('p'); const t = document.createElement('span'); t.className = 'ch ' + c; t.textContent = CHN[c]; const b = document.createElement('b'); b.textContent = name + ': '; p.append(t, b, document.createTextNode(text)); const lg = $('#log'); lg.appendChild(p); while (lg.children.length > 120) lg.firstChild.remove(); lg.scrollTop = lg.scrollHeight;
  const f = document.createElement('p'); f.append(b.cloneNode(true), document.createTextNode(text)); const fl = $('#float'); fl.appendChild(f); while (fl.children.length > 4) fl.firstChild.remove(); setTimeout(() => f.remove(), 9000); }
function sys(text) { const p = document.createElement('p'); p.className = 'sys'; p.textContent = text; const lg = $('#log'); lg.appendChild(p); lg.scrollTop = lg.scrollHeight; }
function renderQ() { const tg = target(); const n = doneCount(); $('#qc').textContent = n + '/7'; $('#st').textContent = `★ ${n}/7 misi`;
  $('#ql').innerHTML = Q.map(q => { const ok = !!S.done[q.id]; return `<li class="${ok ? 'ok' : ''} ${tg && tg.id === q.id ? 'cur' : ''}"><span class="ic">${ok ? '★' : '○'}</span><span class="qn">${q.n}${q.p && !ok ? `<span class="pr">${q.p()}</span>` : ''}${q.multi ? '<span class="tag">bareng teman</span>' : ''}</span><span class="qd">${q.d}</span></li>`; }).join(''); }
function renderPlayers() { const rows = [`<li><span class="dot" style="background:${SH[S.look[3]]}"></span><span>${esc(S.name || 'Kamu')} (kamu)</span><span class="z">★${doneCount()} · ${ZN[me.z]}</span></li>`];
  for (const e of others.values()) rows.push(`<li><span class="dot" style="background:${SH[e.lk[3]]}"></span><span>${esc(e.n)}</span><span class="z">★${e.s} · ${esc(ZN[e.z] || 'LOKA')}</span></li>`);
  $('#pl').innerHTML = rows.join(''); $('#pc').textContent = String(1 + others.size);
  if (sock && sock.connected) { $('#net').textContent = `Online: ${1 + others.size}`; $('#net').classList.add('on'); } }
function chanUI() { const b = $('#chs'); if (me.z === 'rapat') b.innerHTML = '<button type="button" class="on" disabled>Ruang Rapat · khusus</button>'; else b.innerHTML = ['n', 'a'].map(c => `<button type="button" data-c="${c}" class="${chan === c ? 'on' : ''}">${c === 'n' ? 'Sekitar' : 'Semua'}</button>`).join(''); }
$('#chs').addEventListener('click', e => { const b = e.target.closest('button[data-c]'); if (!b) return; chan = b.dataset.c; chanUI(); });

/* ---------- target misi ---------- */
function target() {
  if (!S.done.m1) return { id: 'm1', x: NP.lurah.x, y: NP.lurah.y };
  if (!S.done.m3) { const n = S.kopi === 1 ? NP.ratna : NP.sari; return { id: 'm3', x: n.x, y: n.y }; }
  if (!S.done.m4) return { id: 'm4', x: NP.ratna.x, y: NP.ratna.y };
  if (!S.done.m2) { if (S.cr.length >= 5) return { id: 'm2', x: NP.lurah.x, y: NP.lurah.y }; let b = null, bd = 1e12; for (const c of CRY) { if (S.cr.includes(c.id)) continue; const d = (c.x - me.x) ** 2 + (c.y - me.y) ** 2; if (d < bd) { bd = d; b = c; } } return b ? { id: 'm2', x: b.x, y: b.y } : null; }
  if (!S.done.m5) return { id: 'm5', x: NP.udin.x, y: NP.udin.y };
  if (!S.done.m6) return { id: 'm6', x: 58 * T, y: 13 * T + 8 };
  return null;
}
function complete(id) { if (S.done[id]) return; S.done[id] = 1; save(); const q = Q.find(q => q.id === id); toast(`Misi selesai: ${q.n} ★`, 'gold'); confetti(me.x, me.y - 12); renderQ(); renderPlayers(); pushPresence(true); if (doneCount() === 7) setTimeout(() => toast('Semua misi selesai! Kamu warga teladan LOKA.', 'gold'), 1200); }
function confetti(x, y) { const C = ['#ffcf4a', '#ef6a5a', '#6cc35a', '#3d8bd4', '#ff83ad', '#fff']; for (let i = 0; i < 34; i++) { const a = Math.random() * Math.PI * 2, v = 30 + Math.random() * 60; parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 50, c: C[i % C.length], l: 1 + Math.random() * .6 }); } }

/* ---------- dialog ---------- */
const pick = a => a[Math.random() * a.length | 0];
function say(n, steps) { dlg = { n, steps: steps.map(x => typeof x === 'string' ? { t: x } : x), i: 0, c: 0 }; showStep(); }
function showStep() { const st = dlg.steps[dlg.i]; $('#dlg').hidden = false; $('#dn').textContent = dlg.n.n;
  const pc = $('#pt').getContext('2d'); pc.clearRect(0, 0, 18, 22); if (dlg.n.cat) drawCat(pc, 9, 20, 0); else pc.drawImage(sprite(dlg.n.lk, 0, 0), 0, 0);
  dlg.c = 0; $('#dt').textContent = ''; if (st.f) st.f(); optUI(false); }
function optUI(done) { const st = dlg.steps[dlg.i], box = $('#do'); box.innerHTML = '';
  if (st.o) { if (!done) return; st.o.forEach(([l, fn], i) => { const b = document.createElement('button'); b.className = 'btn' + (i ? ' alt' : ''); b.textContent = `${i + 1}. ${l}`; b.onclick = () => fn(); box.appendChild(b); }); const f = box.querySelector('button'); if (f && !touch) f.focus({ preventScroll: true }); }
  else { const b = document.createElement('button'); b.className = 'btn'; b.textContent = dlg.i < dlg.steps.length - 1 ? 'Lanjut ▸' : 'Tutup'; b.onclick = advance; box.appendChild(b); } }
function advance() { if (!dlg) return; const st = dlg.steps[dlg.i]; if (dlg.c < st.t.length) { dlg.c = st.t.length; $('#dt').textContent = st.t; optUI(true); return; } if (st.o) return; dlg.i++; if (dlg.i >= dlg.steps.length) closeDlg(); else showStep(); }
function chooseOpt(k) { if (!dlg) return; const st = dlg.steps[dlg.i]; if (!st.o || dlg.c < st.t.length) { advance(); return; } if (st.o[k]) st.o[k][1](); }
function closeDlg() { if (dlg && !dlg.n.cat) dlg.n.d = dlg.n.d0; dlg = null; $('#dlg').hidden = true; }
$('#dt').addEventListener('click', advance);
const faceTo = n => { const dx = me.x - n.x, dy = me.y - n.y; return Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 2 : 3) : (dy < 0 ? 1 : 0); };
const QZ = [['Candi Borobudur terletak di provinsi…', ['Jawa Tengah', 'Jawa Timur', 'DI Yogyakarta', 'Bali'], 0], ['Alat musik angklung berasal dari…', ['Sumatera Barat', 'Jawa Barat', 'Sulawesi Selatan', 'Maluku'], 1], ['Danau Toba berada di provinsi…', ['Riau', 'Jambi', 'Sumatera Utara', 'Aceh'], 2]];
function quiz(n, k) { if (k >= QZ.length) return say(n, [{ t: 'Tiga-tiganya benar! Hebat sekali.', f: () => complete('m4') }]); const [q, a, c] = QZ[k];
  say(n, [{ t: `Pertanyaan ${k + 1}: ${q}`, o: a.map((x, i) => [x, () => { if (i === c) { toast('Benar!'); quiz(n, k + 1); } else say(n, [{ t: 'Hmm, kurang tepat. Coba lagi ya!', o: [['Ulangi', () => quiz(n, k)]] }]); }]) }]); }
function talkTo(n) {
  if (n.cat) return say(n, [pick(['Meong~', 'Purrr… Oyen menggosokkan kepalanya ke kakimu.', 'Oyen menguap lebar, lalu tidur lagi.', 'Meong! (Oyen sepertinya lapar.)'])]);
  n.d = faceTo(n); const nm = S.name;
  if (n.id === 'lurah') {
    if (!S.done.m1) return say(n, [`Selamat datang di LOKA, ${nm}! Saya Pak Lurah.`, 'Di sini ada kafe, ruang rapat, perpustakaan, pasar, lapangan, sawah, danau, sampai pantai di ujung timur. Jelajahi saja!', { t: 'Oh ya, 5 kristal biru kita tercecer di penjuru LOKA. Kalau ketemu, bawa ke saya ya! Mbak Sari di Kafe Senja juga sedang butuh bantuan.', f: () => complete('m1') }]);
    if (!S.done.m2) { if (S.cr.length >= 5) return say(n, [{ t: 'Wah, lengkap 5 kristal! LOKA bercahaya lagi. Terima kasih banyak!', f: () => complete('m2') }]); return say(n, [`Baru ${S.cr.length} dari 5 kristal. Coba cari di dekat rumah warga, pantai, danau, dan ujung selatan.`]); }
    return say(n, [pick(['Ruang Rapat itu ruang khusus: chat di dalamnya hanya sampai ke yang ada di dalam.', 'Ajak temanmu lewat tombol "Ajak teman", biar LOKA makin ramai.', 'Pak Udin di dermaga selalu senang ditemani mancing.', 'Malam hari lampu-lampu LOKA menyala. Coba main waktu malam!'])]);
  }
  if (n.id === 'sari') {
    if (S.kopi === 0) return say(n, ['Halo! Selamat datang di Kafe Senja.', { t: 'Bu Ratna di Perpustakaan pesan kopi susu, tapi saya lagi repot. Bisa tolong antarkan?', o: [['Siap, saya antar!', () => { S.kopi = 1; save(); renderQ(); toast('Kamu membawa kopi susu'); say(n, ['Terima kasih! Perpustakaan ada di tenggara. Ikuti jalan besar ke timur, lalu turun ke selatan. Pintunya menghadap ke selatan.']); }], ['Nanti dulu', closeDlg]] }]);
    if (S.kopi === 1) return say(n, ['Kopinya jangan sampai dingin ya. Perpustakaan ada di tenggara, pintunya menghadap ke selatan.']);
    return say(n, ['Makasih sudah bantu! Mampir lagi kapan-kapan ya.']);
  }
  if (n.id === 'ratna') {
    if (S.kopi === 1) return say(n, ['Wah, kopi susu dari Mbak Sari! Pas sekali, Ibu lagi ngantuk.', { t: 'Terima kasih ya. Sebagai gantinya, mau ikut kuis kecil tentang Indonesia?', f: () => { S.kopi = 2; save(); complete('m3'); }, o: [['Ayo!', () => quiz(n, 0)], ['Nanti saja', closeDlg]] }]);
    if (!S.done.m3) return say(n, ['Sstt… ini perpustakaan.', 'Aduh, Ibu ngantuk sekali. Andai ada kopi dari Kafe Senja…']);
    if (!S.done.m4) return say(n, [{ t: 'Siap ikut kuis? Ada 3 pertanyaan.', o: [['Siap!', () => quiz(n, 0)], ['Nanti', closeDlg]] }]);
    return say(n, ['Kamu pintar! Silakan baca-baca buku di sini.']);
  }
  if (n.id === 'udin') {
    if (!S.done.m5) return say(n, [{ t: `Ikan di danau ini licin sekali. Bantu Bapak tangkap ${3 - Math.min(3, S.fish)} ekor lagi?`, o: [['Ayo mancing', () => { closeDlg(); openFish(); }], ['Nanti', closeDlg]] }]);
    return say(n, ['Mantap! Nanti malam kita bakar ikan bareng.']);
  }
  if (n.id === 'dewi') return say(n, [pick(['Mampir, mampir! Ada rambutan, salak, dan duku segar dari kebun.', 'Kalau capek, istirahat di gazebo taman sebelah barat alun-alun.', 'Pasar paling ramai waktu pagi. Datang lagi besok ya!'])]);
  if (n.id === 'bayu') return say(n, [pick(['Lapangan di timur alun-alun bisa dipakai main bareng teman.', 'Pantai di ujung timur paling enak waktu sore.', 'Es kelapa muda, segar! Sayang belum bisa dibeli, hehe.'])]);
  if (n.id === 'tani') return say(n, [pick(['Padi di sini sebentar lagi panen. Jalan di pematang saja ya.', 'Sawah ini diairi dari danau di sebelah selatan.', 'Kalau malam, banyak kunang-kunang di sekitar sawah.'])]);
}

/* ---------- mancing ---------- */
function newZone() { fs.w = Math.max(.1, .24 - S.fish * .05); fs.a = .06 + Math.random() * (.88 - fs.w); fs.sp = 2 + S.fish * .7; $('#fz').style.left = fs.a * 100 + '%'; $('#fz').style.width = fs.w * 100 + '%'; }
function openFish() { fs.on = true; fs.t = 0; newZone(); $('#fish').hidden = false; $('#fcnt').textContent = `Ikan: ${S.fish}/3`; $('#fres').textContent = 'Tekan Tarik saat penanda putih ada di zona hijau.'; }
function closeFish() { fs.on = false; $('#fish').hidden = true; }
function pull() { if (!fs.on || fs.cool > 0) return; if (fs.p >= fs.a && fs.p <= fs.a + fs.w) { S.fish++; save(); renderQ(); $('#fcnt').textContent = `Ikan: ${S.fish}/3`;
    if (S.fish >= 3) { $('#fres').textContent = 'Dapat! Tiga ikan terkumpul.'; fs.cool = 5; setTimeout(() => { closeFish(); complete('m5'); say(NP.udin, ['Mantap! Tangkapan bagus. Nanti malam kita bakar ikan bareng.']); }, 900); }
    else { $('#fres').textContent = `Dapat ikan! Tinggal ${3 - S.fish} lagi.`; newZone(); } }
  else { $('#fres').textContent = 'Yah, ikannya lepas. Coba lagi!'; fs.cool = .5; } }
$('#fpull').onclick = pull; $('#fx').onclick = closeFish;

/* ======================================================================
   JARINGAN (Socket.IO)
   ====================================================================== */
let sock = null, lastSent = 0, pState = '';
const setNet = (t, on) => { $('#net').textContent = t; $('#net').classList.toggle('on', !!on); };
function pushPresence(force) { if (!sock || !sock.connected || !started) return; const now = performance.now(); if (!force && now - lastSent < 80) return;
  const p = { n: S.name, lk: S.look, x: Math.round(me.x), y: Math.round(me.y), d: me.d, mv: me.mv ? 1 : 0, s: doneCount() };
  const k = JSON.stringify(p); if (k === pState && !force) return; pState = k; lastSent = now; sock.emit('st', p); }
const nearE = e => { if (me.z === 'rapat' || e.z === 'rapat') return me.z === e.z; if (me.z !== 'luar' && me.z === e.z) return true; return Math.hypot(e.rx - me.x, e.ry - me.y) <= 9 * T; };
function applyPeer(p) { let e = others.get(p.id); if (!e) { e = { peer: p.id, rx: +p.x || 0, ry: +p.y || 0, anim: 0, bub: null, emo: null }; others.set(p.id, e); }
  e.tx = Math.max(0, Math.min(MW * T, +p.x || 0)); e.ty = Math.max(0, Math.min(MH * T, +p.y || 0)); e.d = [0, 1, 2, 3].includes(p.d) ? p.d : 0; e.mv = !!p.mv; e.n = clean(p.n, 14) || 'Warga'; e.lk = validLook(p.lk); e.z = Object.prototype.hasOwnProperty.call(ZN, p.z) ? p.z : 'luar'; e.s = Math.max(0, Math.min(7, p.s | 0)); return e; }
function sendChat(raw) { const t = clean(raw, 120); if (!t) return; const c = me.z === 'rapat' ? 'r' : chan; const on = sock && sock.connected;
  if (on) sock.emit('chat', { t, c });
  addLog(c, S.name, t); me.bub = { t, until: performance.now() + 6500 };
  for (const e of others.values()) if (me.z === 'rapat' ? e.z === 'rapat' : (nearE(e) && (Math.hypot(e.rx - me.x, e.ry - me.y) <= 6 * T || (me.z !== 'luar' && e.z === me.z)))) { complete('m7'); break; }
  if (!on || !others.size) sys('Belum ada teman online. Pesan ini hanya terlihat olehmu.'); }
function emote(k) { me.emo = { k: EMO[k], until: performance.now() + 2500 }; if (sock && sock.connected) sock.emit('emo', { k }); }
(function net() {
  if (typeof io !== 'function') { setNet('Mode solo'); sys('Server LOKA belum tersambung, jadi kamu main sendiri dulu.'); return; }
  sock = io({ transports: ['websocket', 'polling'] }); setNet('Menghubungkan…');
  sock.on('connect', () => { setNet('Online: ' + (1 + others.size), true); sys('Terhubung ke server LOKA.'); pState = ''; pushPresence(true); });
  sock.on('disconnect', () => { setNet('Menyambung ulang…'); others.clear(); renderPlayers(); });
  sock.on('init', list => { others.clear(); if (Array.isArray(list)) for (const p of list) if (p && p.id && p.id !== sock.id) applyPeer(p); renderPlayers(); });
  sock.on('st', p => { if (!p || !p.id || p.id === sock.id) return; const fresh = !others.has(p.id); const e = applyPeer(p); if (fresh) { sys(`${e.n} masuk LOKA`); toast(`${e.n} masuk LOKA`); renderPlayers(); } });
  sock.on('left', id => { const e = others.get(id); if (e) { others.delete(id); sys(`${e.n} keluar`); renderPlayers(); } });
  sock.on('chat', m => { if (!m) return; const e = others.get(m.id); if (!e) return; const c = ['n', 'a', 'r'].includes(m.c) ? m.c : 'n'; const t = clean(m.t, 120); if (!t) return; addLog(c, e.n, t); e.bub = { t, until: performance.now() + 6500 }; });
  sock.on('emo', m => { const e = m && others.get(m.id); if (e) e.emo = { k: EMO[m.k | 0] || '!', until: performance.now() + 2500 }; });
  sock.on('pelan', () => toast('Pelan-pelan, pesanmu terlalu cepat'));
})();
$('#bAjak').onclick = async () => { try { await navigator.clipboard.writeText(location.origin); toast('Link LOKA disalin. Kirim ke temanmu!', 'gold'); } catch (e) { toast('Bagikan link ini: ' + location.origin); } };

/* ======================================================================
   INPUT
   ====================================================================== */
const keys = new Set();
const uiBlock = () => !started || !!dlg || fs.on || !$('#start').hidden;
addEventListener('keydown', e => { const tag = e.target && e.target.tagName;
  if (tag === 'INPUT') { if (e.key === 'Escape') e.target.blur(); return; }
  if (!$('#start').hidden) return;
  if (dlg) { if ([' ', 'e', 'E', 'Enter'].includes(e.key)) { e.preventDefault(); if (tag === 'BUTTON' && e.key !== 'e' && e.key !== 'E') return; advance(); } else if (/^[1-4]$/.test(e.key)) chooseOpt(+e.key - 1); else if (e.key === 'Escape') closeDlg(); return; }
  if (fs.on) { if ([' ', 'e', 'E'].includes(e.key)) { e.preventDefault(); pull(); } else if (e.key === 'Escape') closeFish(); return; }
  if (!started) return; const k = e.key.toLowerCase();
  if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'w', 'a', 's', 'd'].includes(k)) { keys.add(k); e.preventDefault(); }
  else if (k === 'e' || k === ' ') { e.preventDefault(); interact(); }
  else if (k === 'enter') { e.preventDefault(); openSide(); $('#ci').focus(); }
  else if (/^[1-5]$/.test(k)) emote(+k - 1); });
addEventListener('keyup', e => keys.delete(e.key.toLowerCase()));
addEventListener('blur', () => keys.clear());
$('#cf').addEventListener('submit', e => { e.preventDefault(); sendChat($('#ci').value); $('#ci').value = ''; if (!touch) $('#ci').blur(); });
const side = $('#side');
function openSide() { side.classList.add('open'); }
$('#bMisi').onclick = () => { openSide(); $('#ql').scrollIntoView({ block: 'nearest' }); };
$('#bChat').onclick = () => { openSide(); $('#log').scrollTop = 1e6; };
$('#sx').onclick = () => side.classList.remove('open');
$('#bKar').onclick = () => { $('#start').hidden = false; $('#nm').value = S.name; drawSw(); };
const touch = matchMedia('(pointer:coarse)').matches;
if (touch) { $('#pad').hidden = false; $('#abtn').hidden = false; document.body.classList.add('touch'); }
const pad = $('#pad'), knob = $('#knob'); let joy = { x: 0, y: 0, id: null };
function mvJoy(e) { const r = pad.getBoundingClientRect(); let dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2); const L = Math.hypot(dx, dy), m = 44; if (L > m) { dx *= m / L; dy *= m / L; } knob.style.transform = `translate(${dx}px,${dy}px)`; joy.x = Math.abs(dx) > 9 ? dx / m : 0; joy.y = Math.abs(dy) > 9 ? dy / m : 0; }
pad.addEventListener('pointerdown', e => { joy.id = e.pointerId; try { pad.setPointerCapture(e.pointerId); } catch (_) {} mvJoy(e); });
pad.addEventListener('pointermove', e => { if (e.pointerId === joy.id) mvJoy(e); });
const endJ = e => { if (e.pointerId === joy.id) { joy = { x: 0, y: 0, id: null }; knob.style.transform = ''; } };
pad.addEventListener('pointerup', endJ); pad.addEventListener('pointercancel', endJ);
$('#abtn').onclick = () => { if (dlg) advance(); else if (fs.on) pull(); else interact(); };
const ALL = () => [...NPCS, CAT];
function nearNpc() { let b = null, bd = 40; for (const n of ALL()) { const d = Math.hypot(n.x - me.x, n.y - me.y); if (d < bd) { bd = d; b = n; } } return b; }
function interact() { if (uiBlock()) return; const n = nearNpc(); if (n) { path = null; talkTo(n); } }
const tileOf = (x, y) => [Math.floor(x / T), Math.floor((y - 3) / T)];
let OX = 0, OY = 0, SC = 3, dpr = 1, VW = 0, VH = 0;
const cv = $('#cv'), cx = cv.getContext('2d');
cv.addEventListener('pointerdown', e => { if (uiBlock()) return; const r = cv.getBoundingClientRect(); const wx = ((e.clientX - r.left) * dpr - OX) / SC, wy = ((e.clientY - r.top) * dpr - OY) / SC;
  let tg = null; for (const n of ALL()) if (Math.abs(wx - n.x) < 11 && wy > n.y - 24 && wy < n.y + 4) tg = n;
  const [sx, sy] = tileOf(me.x, me.y);
  if (tg) { if (Math.hypot(tg.x - me.x, tg.y - me.y) < 40) { talkTo(tg); return; }
    const tx = Math.floor(tg.x / T), ty = Math.floor(tg.y / T); let best = null;
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) { if (!dx && !dy) continue; const a = tx + dx, b = ty + dy; if (solidT(a, b) || Math.hypot(dx, dy) > 2.3) continue; const p = findPath(sx, sy, a, b); if (p && (!best || p.length < best.length)) best = p; }
    if (best) { path = best; pendingTalk = tg; } return; }
  const tx = Math.floor(wx / T), ty = Math.floor(wy / T); let p = findPath(sx, sy, tx, ty);
  if (!p) { outer: for (let rad = 1; rad <= 2; rad++) for (let dy = -rad; dy <= rad; dy++) for (let dx = -rad; dx <= rad; dx++) { p = findPath(sx, sy, tx + dx, ty + dy); if (p) break outer; } }
  if (p) { path = p; pendingTalk = null; clickFx = { x: wx, y: wy, t: performance.now() }; } });

/* ---------- karakter ---------- */
function sw(el, arr, idx, txt) { el.innerHTML = arr.map((c, i) => txt ? `<button type="button" data-i="${i}" class="${S.look[idx] === i ? 'on' : ''}">${c}</button>` : `<button type="button" data-i="${i}" aria-label="Pilihan ${i + 1}" style="background:${c}" class="${S.look[idx] === i ? 'on' : ''}"></button>`).join('');
  el.onclick = e => { const b = e.target.closest('button'); if (!b) return; S.look[idx] = +b.dataset.i; sw(el, arr, idx, txt); }; }
function drawSw() { sw($('#oSk'), SK, 0); sw($('#oHs'), HS, 2, 1); sw($('#oHc'), HC, 1); sw($('#oSh'), SH, 3); sw($('#oPa'), PA, 4); }
drawSw(); $('#nm').value = S.name;
$('#nm').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); $('#go').click(); } });
$('#go').onclick = () => { S.name = clean($('#nm').value, 14) || ('Warga' + (100 + Math.random() * 900 | 0)); $('#nm').value = S.name; save();
  const first = !started; started = true; $('#start').hidden = true; pState = ''; updZone(true); renderQ(); renderPlayers(); pushPresence(true);
  if (first) toast(S.done.m1 ? `Selamat datang kembali, ${S.name}!` : 'Temui Pak Lurah di depan air mancur untuk misi pertama'); cv.focus({ preventScroll: true }); };
const pv = $('#pv').getContext('2d');

/* ======================================================================
   UPDATE
   ====================================================================== */
function updZone(force) { const z = zoneAt(me.x, me.y); if (z === me.z && !force) return; me.z = z;
  $('#zn').innerHTML = esc(ZN[z]) + (z === 'rapat' ? '<i>Khusus</i>' : ''); chanUI();
  if (z === 'rapat' && !force) toast('Ruang Rapat: chat di sini hanya sampai ke yang ada di dalam');
  renderPlayers(); pushPresence(true); }
const hit = (x, y) => { const b = (px, py) => solidT(Math.floor(px / T), Math.floor(py / T)); return b(x - 5, y - 5) || b(x + 4, y - 5) || b(x - 5, y - 1) || b(x + 4, y - 1); };
let tick = 0, smokeT = 0;
function update(dt, t) {
  for (let i = parts.length - 1; i >= 0; i--) { const p = parts[i]; p.vy += 140 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.l -= dt; if (p.l <= 0) parts.splice(i, 1); }
  smokeT -= dt; if (smokeT < 0) { smokeT = .35; const kb = BLD.find(b => b.zone === 'kafe'); smoke.push({ x: (kb.x1 + 1) * T - 22 + Math.random() * 3, y: (kb.y0 - 1) * T + 2, l: 2.4 }); }
  for (let i = smoke.length - 1; i >= 0; i--) { const p = smoke[i]; p.y -= 9 * dt; p.x += Math.sin(t + i) * 4 * dt + 3 * dt; p.l -= dt; if (p.l <= 0) smoke.splice(i, 1); }
  for (const b of BLD) { const tgt = b.zone && me.z === b.zone ? 0 : 1; b.a += (tgt - b.a) * Math.min(1, dt * 8); }
  for (const e of others.values()) { const k = Math.min(1, dt * 10); if (Math.hypot(e.tx - e.rx, e.ty - e.ry) > 80) { e.rx = e.tx; e.ry = e.ty; } else { e.rx += (e.tx - e.rx) * k; e.ry += (e.ty - e.ry) * k; } e.anim = e.mv ? e.anim + dt * 8 : 0; }
  if (fs.on) { fs.t += dt; fs.cool = Math.max(0, fs.cool - dt); fs.p = (Math.sin(fs.t * fs.sp) + 1) / 2; $('#fm').style.left = `calc(${fs.p * 100}% - 2px)`; }
  if (dlg) { const st = dlg.steps[dlg.i]; if (dlg.c < st.t.length) { dlg.c = Math.min(st.t.length, dlg.c + dt * 55); $('#dt').textContent = st.t.slice(0, dlg.c | 0); if (dlg.c >= st.t.length) optUI(true); } }
  if (!started) return;
  let ix = 0, iy = 0;
  if (!uiBlock()) { if (keys.has('arrowleft') || keys.has('a')) ix -= 1; if (keys.has('arrowright') || keys.has('d')) ix += 1; if (keys.has('arrowup') || keys.has('w')) iy -= 1; if (keys.has('arrowdown') || keys.has('s')) iy += 1; ix += joy.x; iy += joy.y; }
  let sp = 82;
  if (ix || iy) { path = null; pendingTalk = null; }
  else if (path && !uiBlock()) { const [tx, ty] = path[0]; const gx = tx * T + 8, gy = ty * T + 12, dx = gx - me.x, dy = gy - me.y, dd = Math.hypot(dx, dy);
    if (dd < 1.5) { me.x = gx; me.y = gy; path.shift(); if (!path.length) { path = null; if (pendingTalk) { const n = pendingTalk; pendingTalk = null; me.d = Math.abs(n.x - me.x) > Math.abs(n.y - me.y) ? (n.x < me.x ? 2 : 3) : (n.y < me.y ? 1 : 0); talkTo(n); } } }
    else { ix = dx; iy = dy; sp = Math.min(sp, dd / dt); } }
  const L = Math.hypot(ix, iy); let moved = false;
  if (L > 0) { const vx = ix / L * sp * Math.min(1, L), vy = iy / L * sp * Math.min(1, L);
    me.d = Math.abs(ix) > Math.abs(iy) ? (ix < 0 ? 2 : 3) : (iy < 0 ? 1 : 0);
    const nx = me.x + vx * dt; if (!hit(nx, me.y)) { me.x = nx; moved = true; }
    const ny = me.y + vy * dt; if (!hit(me.x, ny)) { me.y = ny; moved = true; }
    if (!moved && path) { path = null; pendingTalk = null; } }
  me.mv = moved; me.anim = moved ? me.anim + dt * 8 : 0;
  updZone(false);
  for (const c of CRY) { if (S.cr.includes(c.id)) continue; if (Math.hypot(c.x - me.x, c.y - me.y) < 11) { S.cr.push(c.id); save(); renderQ(); confetti(c.x, c.y - 6); toast(S.cr.length >= 5 ? '5 kristal terkumpul! Bawa ke Pak Lurah.' : `Kristal ${S.cr.length}/5 ditemukan`, 'gold'); } }
  tick += dt; if (tick > .7) { tick = 0;
    if (!S.done.m6 && me.z === 'rapat') for (const e of others.values()) if (e.z === 'rapat') { complete('m6'); break; }
    renderQ(); renderPlayers(); }
  pushPresence(false);
}

/* ======================================================================
   GAMBAR
   ====================================================================== */
const dark = mk(1, 1), dc = dark.getContext('2d');
function resize() { dpr = Math.min(window.devicePixelRatio || 1, 2); const w = cv.clientWidth, h = cv.clientHeight; cv.width = Math.max(1, Math.round(w * dpr)); cv.height = Math.max(1, Math.round(h * dpr)); dark.width = cv.width; dark.height = cv.height; SC = Math.max(2, Math.round(Math.min(cv.width, cv.height) / (T * 13))); VW = cv.width / SC; VH = cv.height / SC; }
const ro = new ResizeObserver(resize); ro.observe(cv); resize();
function drawChar(c, x, y, lk, d, f) { x = Math.round(x); y = Math.round(y); c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(x - 4, y - 2, 9, 2); c.fillRect(x - 5, y - 1, 11, 1); c.drawImage(sprite(lk, d, f), x - 9, y - 21); }
function drawCat(c, x, y, t) { const X = Math.round(x) - 6, Y = Math.round(y) - 9, o = '#f0953a', dk = '#c96d1f'; if (t) R(c, X + 1, Y + 8, 10, 1, 'rgba(0,0,0,.25)');
  R(c, X + 2, Y + 4, 8, 4, o); R(c, X + 7, Y + 1, 5, 5, o); R(c, X + 7, Y, 1, 1, o); R(c, X + 11, Y, 1, 1, o); R(c, X + 8, Y + 3, 1, 1, '#2a1f22'); R(c, X + 10, Y + 3, 1, 1, '#2a1f22'); R(c, X + 9, Y + 4, 1, 1, '#ff9fb0');
  R(c, X + 4, Y + 4, 1, 3, dk); R(c, X + 6, Y + 4, 1, 3, dk); R(c, X + 3, Y + 8, 1, 1, dk); R(c, X + 8, Y + 8, 1, 1, dk); const tw = Math.sin(t * 3) > 0 ? 0 : 1; R(c, X, Y + 2 + tw, 2, 2, o); R(c, X + 1, Y + 4, 1, 2, o); }
function drawCrystal(c, x, y, t, id) { const b = Math.round(Math.sin(t * 3 + id) * 1.5); x = Math.round(x); y = Math.round(y); c.fillStyle = 'rgba(0,0,0,.22)'; c.fillRect(x - 3, y - 1, 7, 2);
  const W = [1, 3, 5, 7, 5, 3, 1]; W.forEach((w, i) => { const yy = y - 12 + i + b; R(c, x - (w >> 1), yy, (w >> 1) + 1, 1, '#7ff0ff'); R(c, x + 1, yy, w >> 1, 1, '#2fb4e0'); }); R(c, x - 1, y - 10 + b, 1, 2, '#f0feff');
  if ((t * 1.3 + id * .7) % 2.2 < .25) { R(c, x + 4, y - 15 + b, 1, 3, '#fff'); R(c, x + 3, y - 14 + b, 3, 1, '#fff'); } }
function rrect(x, y, w, h, r) { cx.beginPath(); if (cx.roundRect) cx.roundRect(x, y, w, h, r); else cx.rect(x, y, w, h); }
function label(text, x, y, bg, fg, size) { cx.font = `600 ${Math.round(size * dpr)}px 'Pixelify Sans',sans-serif`; const w = cx.measureText(text).width + 10 * dpr, h = (size + 6) * dpr; cx.fillStyle = bg; rrect(x - w / 2, y - h, w, h, 4 * dpr); cx.fill(); cx.fillStyle = fg; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillText(text, x, y - h / 2 + dpr); return h; }
function bubble(text, x, y) { const fz = 13 * dpr; cx.font = `600 ${fz}px 'Pixelify Sans',sans-serif`; const maxW = 170 * dpr, words = text.split(/\s+/), lines = []; let cur = '';
  for (const w of words) { const tst = cur ? cur + ' ' + w : w; if (cx.measureText(tst).width > maxW && cur) { lines.push(cur); cur = w; } else cur = tst; } if (cur) lines.push(cur);
  if (lines.length > 3) { lines.length = 3; lines[2] = lines[2].slice(0, Math.max(0, lines[2].length - 1)) + '…'; }
  const lh = fz * 1.2, w = Math.min(maxW, Math.max(...lines.map(l => cx.measureText(l).width))) + 14 * dpr, h = lines.length * lh + 10 * dpr, bx = x - w / 2, by = y - h - 6 * dpr;
  cx.fillStyle = '#fffbea'; cx.strokeStyle = '#1a1426'; cx.lineWidth = 2 * dpr; rrect(bx, by, w, h, 6 * dpr); cx.fill(); cx.stroke();
  cx.beginPath(); cx.moveTo(x - 5 * dpr, by + h - 1); cx.lineTo(x, by + h + 6 * dpr); cx.lineTo(x + 5 * dpr, by + h - 1); cx.closePath(); cx.fill(); cx.stroke(); cx.fillRect(x - 4 * dpr, by + h - 3 * dpr, 8 * dpr, 3 * dpr);
  cx.fillStyle = '#1a1426'; cx.textAlign = 'center'; cx.textBaseline = 'top'; lines.forEach((l, i) => cx.fillText(l, x, by + 5 * dpr + i * lh)); return h + 6 * dpr; }
function npcMark(n) { if (n.cat) return ''; const id = n.id;
  if (id === 'lurah') return !S.done.m1 ? '!' : (!S.done.m2 && S.cr.length >= 5 ? '?' : '');
  if (id === 'sari') return S.kopi === 0 ? '!' : '';
  if (id === 'ratna') return S.kopi === 1 ? '?' : (S.done.m3 && !S.done.m4 ? '!' : '');
  if (id === 'udin') return !S.done.m5 ? '!' : ''; return ''; }
/* siang-malam mengikuti jam pemain (bisa diatur ?jam=20 untuk mencoba) */
function nightLevel() { const f = parseFloat(params.get('jam')); const d = new Date(); const h = Number.isFinite(f) ? f : d.getHours() + d.getMinutes() / 60;
  if (h >= 6 && h < 17) return 0; if (h >= 17 && h < 19) return (h - 17) / 2 * .72; if (h >= 19 || h < 5) return .72; return (6 - h) * .72; }
function sunset() { const f = parseFloat(params.get('jam')); const d = new Date(); const h = Number.isFinite(f) ? f : d.getHours() + d.getMinutes() / 60; return h >= 16 && h < 18.5 ? Math.sin((h - 16) / 2.5 * Math.PI) : 0; }
const FIREFLY = Array.from({ length: 34 }, (_, i) => { const zones = [[4, 22, 22, 32], [3, 35, 22, 55], [25, 21, 31, 33]]; const z = zones[i % 3]; return { x: (z[0] + hh(i, 1, 1) * (z[2] - z[0])) * T, y: (z[1] + hh(i, 2, 2) * (z[3] - z[1])) * T, p: hh(i, 3, 3) * 6 }; });
const BUTTER = Array.from({ length: 10 }, (_, i) => ({ x: (25 + hh(i, 5, 1) * 7) * T, y: (21 + hh(i, 6, 2) * 12) * T, p: hh(i, 7, 3) * 6, c: ['#ffd84a', '#ff83ad', '#f6f0df', '#9fd6ff'][i % 4] }));
const FR = [1, 0, 2, 0];
let camX = 0, camY = 0, camInit = false;
function draw(t, dt) {
  const W = MW * T, H = MH * T; let fx, fy; if (started) { fx = me.x; fy = me.y - 8; } else { fx = 40 * T + Math.sin(t * .12) * 160; fy = 30 * T + Math.cos(t * .09) * 90; }
  const tx = W <= VW ? (W - VW) / 2 : Math.max(0, Math.min(W - VW, fx - VW / 2)), ty = H <= VH ? (H - VH) / 2 : Math.max(0, Math.min(H - VH, fy - VH / 2));
  if (!camInit || !started) { camX = tx; camY = ty; camInit = started; } else { const k = Math.min(1, dt * 9); camX += (tx - camX) * k; camY += (ty - camY) * k; }
  OX = Math.round(-camX * SC); OY = Math.round(-camY * SC);
  cx.setTransform(1, 0, 0, 1, 0, 0); cx.fillStyle = '#0b0a18'; cx.fillRect(0, 0, cv.width, cv.height); cx.imageSmoothingEnabled = false;
  cx.setTransform(SC, 0, 0, SC, OX, OY); cx.drawImage(sc, 0, 0);
  const x0 = Math.max(0, Math.floor(camX / T) - 1), x1 = Math.min(MW - 1, Math.ceil((camX + VW) / T) + 1), y0 = Math.max(0, Math.floor(camY / T) - 1), y1 = Math.min(MH - 1, Math.ceil((camY + VH) / T) + 3);
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (gr[I(x, y)] === WA) {
    const ph = (t * .8 + hh(x, y, 9) * 6) % 5; if (ph < 3) R(cx, x * T + (hh(x, y, 8) * 10 | 0) + Math.floor(ph), y * T + 3 + (hh(x, y, 7) * 11 | 0), 3, 1, '#8cc8f2');
    if (x === 72) { const o = Math.round(Math.sin(t * 1.6 + y * .6) * 2.5 + 2.5); R(cx, x * T, y * T, o + 2, T, 'rgba(255,255,255,.55)'); R(cx, x * T + o + 2, y * T + ((t * 8 + y * 3) % 16 | 0), 2, 2, 'rgba(255,255,255,.7)'); } }
  for (let k = 0; k < 6; k++) { const ph = (t * 1.4 + k / 6) % 1, sd = k % 2 ? 1 : -1; R(cx, 40 * T + Math.round(sd * ph * (5 + k)), 28 * T + 5 + Math.round(-Math.sin(ph * Math.PI) * 6 + ph * 8), 1, 1, '#d8f1ff'); }
  if (clickFx) { const a = (performance.now() - clickFx.t) / 500; if (a > 1) clickFx = null; else { cx.strokeStyle = `rgba(255,207,74,${1 - a})`; cx.lineWidth = 1; cx.strokeRect(Math.round(clickFx.x) - 3 - a * 3, Math.round(clickFx.y) - 2 - a * 2, 6 + a * 6, 4 + a * 4); } }
  const E = [], vis = (x, y, m) => x > camX - (m || 24) && x < camX + VW + (m || 24) && y > camY - 4 && y < camY + VH + 60;
  for (const o of TREES) if (vis(o.x, o.y)) E.push([o.y, 0, o]);
  for (const o of PALMS) if (vis(o.x, o.y)) E.push([o.y, 7, o]);
  for (const o of LAMPS) if (vis(o.x, o.y)) E.push([o.y, 1, o]);
  for (const c of CRY) if (!S.cr.includes(c.id)) E.push([c.y, 2, c]);
  for (const n of NPCS) E.push([n.y, 3, n]);
  E.push([CAT.y, 4, CAT]);
  for (const e of others.values()) E.push([e.ry, 5, e]);
  if (started) E.push([me.y + .1, 6, me]);
  for (const b of BLD) if (vis((b.x0 + b.x1) / 2 * T, b.y1 * T, 260)) E.push([b.y1 * T, 8, b]);
  for (const st of STALLE) E.push([st.k, 9, st]);
  E.push([GAZE.k, 10, GAZE]);
  E.sort((a, b) => a[0] - b[0]);
  for (const [, k, o] of E) {
    if (k === 0) cx.drawImage(TREEC[o.v], o.x - 16, o.y - 42);
    else if (k === 7) cx.drawImage(PALMC, o.x - 19, o.y - 50);
    else if (k === 1) cx.drawImage(LAMPC, o.x - 5, o.y - 30);
    else if (k === 2) drawCrystal(cx, o.x, o.y, t, o.id);
    else if (k === 3) drawChar(cx, o.x, o.y, o.lk, o.d, 0);
    else if (k === 4) drawCat(cx, o.x, o.y, t);
    else if (k === 5) drawChar(cx, o.rx, o.ry, o.lk, o.d, o.mv ? FR[Math.floor(o.anim) % 4] : 0);
    else if (k === 6) drawChar(cx, me.x, me.y, S.look, me.d, me.mv ? FR[Math.floor(me.anim) % 4] : 0);
    else if (k === 8) { if (o.a > .02) { cx.globalAlpha = o.a; cx.drawImage(o.can, o.x0 * T - 4, (o.y0 - 1) * T); cx.globalAlpha = 1; } }
    else if (k === 9) cx.drawImage(STALLC[o.i], o.x, o.y);
    else if (k === 10) cx.drawImage(GAZC, o.x, o.y);
  }
  for (const p of smoke) { cx.fillStyle = `rgba(230,230,235,${Math.min(.6, p.l / 3)})`; const sz = p.l > 1.6 ? 2 : 3; cx.fillRect(Math.round(p.x), Math.round(p.y), sz, sz); }
  for (const p of parts) R(cx, Math.round(p.x), Math.round(p.y), 1, 1, p.c);
  const night = nightLevel();
  if (night < .3) for (const b of BUTTER) { const x = b.x + Math.sin(t * .7 + b.p) * 26, y = b.y + Math.sin(t * 1.1 + b.p * 2) * 14 - 6, fl = Math.sin(t * 18 + b.p) > 0; R(cx, Math.round(x) - (fl ? 2 : 1), Math.round(y), fl ? 2 : 1, 2, b.c); R(cx, Math.round(x) + 1, Math.round(y), fl ? 2 : 1, 2, b.c); R(cx, Math.round(x), Math.round(y), 1, 2, '#2a1f22'); }

  /* layar */
  cx.setTransform(1, 0, 0, 1, 0, 0);
  const sx = x => x * SC + OX, sy = y => y * SC + OY;
  /* malam & senja */
  const glow = sunset(); if (glow > 0) { cx.fillStyle = `rgba(255,130,60,${(glow * .13).toFixed(3)})`; cx.fillRect(0, 0, cv.width, cv.height); }
  if (night > 0) {
    const inside = INSIDE.has(me.z); const lvl = inside ? night * .35 : night;
    dc.globalCompositeOperation = 'source-over'; dc.clearRect(0, 0, dark.width, dark.height); dc.fillStyle = `rgba(12,14,44,${lvl.toFixed(3)})`; dc.fillRect(0, 0, dark.width, dark.height);
    dc.globalCompositeOperation = 'destination-out';
    const hole = (x, y, r, w) => { const X = sx(x), Y = sy(y), Rr = r * SC; if (X < -Rr || Y < -Rr || X > cv.width + Rr || Y > cv.height + Rr) return; const g = dc.createRadialGradient(X, Y, 0, X, Y, Rr); g.addColorStop(0, `rgba(0,0,0,${w})`); g.addColorStop(1, 'rgba(0,0,0,0)'); dc.fillStyle = g; dc.fillRect(X - Rr, Y - Rr, Rr * 2, Rr * 2); };
    for (const L of LIGHTS) hole(L.x, L.y, L.r, L.w);
    if (started) hole(me.x, me.y - 8, 40, .55);
    cx.drawImage(dark, 0, 0);
    cx.globalCompositeOperation = 'lighter';
    for (const L of LIGHTS) { if (L.w < 1) continue; const X = sx(L.x), Y = sy(L.y), Rr = 30 * SC; if (X < -Rr || Y < -Rr || X > cv.width + Rr || Y > cv.height + Rr) continue; const g = cx.createRadialGradient(X, Y, 0, X, Y, Rr); g.addColorStop(0, `rgba(255,190,90,${(night * .35).toFixed(3)})`); g.addColorStop(1, 'rgba(255,190,90,0)'); cx.fillStyle = g; cx.fillRect(X - Rr, Y - Rr, Rr * 2, Rr * 2); }
    if (!inside) for (const f of FIREFLY) { const x = f.x + Math.sin(t * .6 + f.p) * 18, y = f.y + Math.cos(t * .45 + f.p * 1.7) * 12, a = (Math.sin(t * 3 + f.p * 4) + 1) / 2 * night * 1.4; if (a < .1) continue; const X = sx(x), Y = sy(y); cx.fillStyle = `rgba(200,255,120,${Math.min(1, a).toFixed(3)})`; cx.fillRect(X - SC / 2, Y - SC / 2, SC, SC); cx.fillStyle = `rgba(200,255,120,${(a * .25).toFixed(3)})`; cx.fillRect(X - SC * 1.5, Y - SC * 1.5, SC * 3, SC * 3); }
    cx.globalCompositeOperation = 'source-over';
  }
  for (const L of LABELS) label(L.t, sx(L.x), sy(L.y), '#3a2412', '#ffcf4a', 12);
  for (const L of SIGNS) label(L.t, sx(L.x), sy(L.y) - 2 * dpr, 'rgba(14,12,32,.8)', '#f6f0df', 11);
  const now = performance.now();
  const tag = (x, y, name, col, extra) => { let top = sy(y - 23); const h = label(name, sx(x), top, 'rgba(14,12,32,.78)', col, 12); top -= h + 3 * dpr;
    if (extra.mark) { const b = Math.sin(t * 5) * 2 * dpr; top -= label(extra.mark, sx(x), top + b, '#ffcf4a', '#1a1426', 13) + 3 * dpr; }
    if (extra.emo && extra.emo.until > now) top -= label(extra.emo.k, sx(x), top, '#fffbea', '#c43c5c', 15) + 3 * dpr;
    if (extra.bub && extra.bub.until > now) bubble(extra.bub.t, sx(x), top + 6 * dpr); };
  for (const n of NPCS) { const nz = zoneAt(n.x, n.y); if (INSIDE.has(nz) && nz !== me.z && !npcMark(n)) continue; tag(n.x, n.y, n.n, '#ffe3a3', { mark: npcMark(n) }); }
  tag(CAT.x, CAT.y + 6, 'Oyen', '#ffe3a3', {});
  for (const e of others.values()) { if (INSIDE.has(e.z) && e.z !== me.z) continue; tag(e.rx, e.ry, e.n, '#ffffff', { emo: e.emo, bub: e.bub }); }
  if (started) { tag(me.x, me.y, S.name, '#ffcf4a', { emo: me.emo, bub: me.bub });
    const n = !uiBlock() && nearNpc(); if (n) label((touch ? 'A' : 'E') + ' · Bicara dengan ' + n.n, sx(me.x), sy(me.y) + 24 * dpr, '#ffcf4a', '#1a1426', 12);
    const tg = target(); if (tg) { const px = sx(tg.x), py = sy(tg.y - 10), m = 30 * dpr; if (px < m || py < m || px > cv.width - m || py > cv.height - m) { const ex = Math.max(m, Math.min(cv.width - m, px)), ey = Math.max(m, Math.min(cv.height - m, py)), ang = Math.atan2(py - cv.height / 2, px - cv.width / 2), z = (10 + Math.sin(t * 6) * 2) * dpr;
      cx.save(); cx.translate(ex, ey); cx.rotate(ang); cx.fillStyle = '#ffcf4a'; cx.strokeStyle = '#1a1426'; cx.lineWidth = 2 * dpr; cx.beginPath(); cx.moveTo(z, 0); cx.lineTo(-z * .7, -z * .75); cx.lineTo(-z * .7, z * .75); cx.closePath(); cx.fill(); cx.stroke(); cx.restore(); } } }
  /* peta mini */
  mc.drawImage(miniBase, 0, 0);
  for (const c of CRY) if (!S.cr.includes(c.id)) R(mc, Math.floor(c.x / 8), Math.floor(c.y / 8), 1, 1, '#7ff0ff');
  for (const e of others.values()) R(mc, Math.floor(e.rx / 8) - 1, Math.floor(e.ry / 8) - 1, 3, 3, '#ffffff');
  if (started) { R(mc, Math.floor(me.x / 8) - 1, Math.floor(me.y / 8) - 1, 3, 3, '#ffcf4a'); const tg = target(); if (tg && Math.floor(t * 3) % 2) R(mc, Math.floor(tg.x / 8) - 1, Math.floor(tg.y / 8) - 1, 3, 3, '#ef6a5a'); }
  mc.strokeStyle = 'rgba(255,255,255,.55)'; mc.lineWidth = 1; mc.strokeRect(camX / 8 + .5, camY / 8 + .5, VW / 8, VH / 8);
  if (!$('#start').hidden) { pv.clearRect(0, 0, 18, 22); const dd = [0, 3, 1, 2][Math.floor(t / 1.4) % 4]; pv.drawImage(sprite(S.look, dd, FR[Math.floor(t * 6) % 4]), 0, 0); }
}
let last = performance.now();
function loop(now) { const dt = Math.min(.05, (now - last) / 1000); last = now; const t = now / 1000; try { update(dt, t); draw(t, dt); } catch (err) { console.error(err); } requestAnimationFrame(loop); }
chanUI(); renderQ(); renderPlayers(); requestAnimationFrame(loop);
if (params.has('debug')) window.__loka = { sc, REACH, CRY, NPCS, I, me, solidT, MW, MH };
})();
