// Data dunia yang dipakai bersama oleh game (browser) dan server.
(function (root) {
  const MW = 80, MH = 60, T = 16;
  // Zona: bangunan dulu (interior), lalu area luar.
  const ZONES = [
    { id: 'kafe', n: 'Kafe Senja', x0: 13, y0: 8, x1: 22, y1: 13, inside: true },
    { id: 'rapat', n: 'Ruang Rapat', x0: 53, y0: 8, x1: 62, y1: 13, inside: true },
    { id: 'perpus', n: 'Perpustakaan', x0: 53, y0: 44, x1: 62, y1: 50, inside: true },
    { id: 'alun', n: 'Alun-alun', x0: 33, y0: 23, x1: 47, y1: 35 },
    { id: 'pasar', n: 'Pasar', x0: 28, y0: 42, x1: 47, y1: 52 },
    { id: 'lapangan', n: 'Lapangan', x0: 51, y0: 21, x1: 66, y1: 35 },
    { id: 'taman', n: 'Taman', x0: 25, y0: 21, x1: 31, y1: 33 },
    { id: 'sawah', n: 'Sawah', x0: 2, y0: 21, x1: 23, y1: 32 },
    { id: 'danau', n: 'Danau', x0: 2, y0: 34, x1: 23, y1: 56 },
    { id: 'pantai', n: 'Pantai', x0: 67, y0: 0, x1: 79, y1: 59 },
  ];
  const zoneAt = (x, y) => {
    const tx = Math.floor(x / T), ty = Math.floor((y - 3) / T);
    for (const z of ZONES) if (tx >= z.x0 && tx <= z.x1 && ty >= z.y0 && ty <= z.y1) return z.id;
    return 'luar';
  };
  const api = { MW, MH, T, ZONES, zoneAt };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.LOKA = api;
})(this);
