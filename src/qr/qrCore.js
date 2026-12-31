// =========================================================================
// 1. PURE-JS ISO/IEC 18004 QR ENCODER (Byte Mode, ECC M, Ver 1..10)
// =========================================================================
export const QRCore = (function() {
  const EXP = new Uint8Array(512), LOG = new Uint8Array(256);
  let v = 1;
  for (let i = 0; i < 255; i++) {
    EXP[i] = v; LOG[v] = i;
    v <<= 1; if (v & 256) v ^= 285;
  }
  for (let i = 255; i < 512; i++) EXP[i] = EXP[i - 255];

  function gfMul(a, b) { return (a === 0 || b === 0) ? 0 : EXP[LOG[a] + LOG[b]]; }
  function rsPoly(deg) {
    let p = [1];
    for (let i = 0; i < deg; i++) {
      const next = new Array(p.length + 1).fill(0);
      for (let j = 0; j < p.length; j++) {
        next[j] ^= p[j];
        next[j + 1] ^= gfMul(p[j], EXP[i]);
      }
      p = next;
    }
    return p;
  }
  function rsEncode(data, ecLen) {
    const gen = rsPoly(ecLen);
    const res = new Uint8Array(data.length + ecLen);
    res.set(data);
    for (let i = 0; i < data.length; i++) {
      const factor = res[i];
      if (factor !== 0) for (let j = 0; j < gen.length; j++) res[i + j] ^= gfMul(gen[j], factor);
    }
    return res.slice(data.length);
  }

  const VER_M = [
    null,
    [16,  10, 1, 16, 0, 0,  []],
    [28,  16, 1, 28, 0, 0,  [6, 18]],
    [44,  26, 1, 44, 0, 0,  [6, 22]],
    [64,  18, 2, 32, 0, 0,  [6, 26]],
    [86,  24, 2, 43, 0, 0,  [6, 30]],
    [108, 16, 4, 27, 0, 0,  [6, 34]],
    [124, 18, 4, 31, 0, 0,  [6, 22, 38]],
    [154, 22, 2, 38, 2, 39, [6, 24, 42]],
    [182, 22, 3, 36, 2, 37, [6, 26, 46]],
    [216, 26, 4, 43, 1, 44, [6, 28, 50]],
  ];

  function bchFormat(fmt) {
    let d = fmt << 10;
    for (let i = 4; i >= 0; i--) if ((d >> (i + 10)) & 1) d ^= (0x537 << i);
    return ((fmt << 10) | d) ^ 0x5412;
  }
  function bchVersion(ver) {
    let d = ver << 12;
    for (let i = 5; i >= 0; i--) if ((d >> (i + 12)) & 1) d ^= (0x1f25 << i);
    return (ver << 12) | d;
  }

  function encode(text) {
    const safeText = (text && text.trim()) ? text.trim() : 'https://sakura-qr.shrine';
    const bytes = new TextEncoder().encode(safeText);
    let ver = 1;
    while (ver <= 10) {
      const cap = VER_M[ver][0], overhead = ver < 10 ? 2 : 3;
      if (bytes.length + overhead <= cap) break;
      ver++;
    }
    if (ver > 10) ver = 10;
    const [totalData, ecPerBlock, g1B, g1D, g2B, g2D, align] = VER_M[ver];
    const payload = bytes.slice(0, totalData - (ver < 10 ? 2 : 3));

    const bits = [];
    const pushBits = (val, len) => { for (let i = len - 1; i >= 0; i--) bits.push((val >> i) & 1); };
    pushBits(0b0100, 4);
    pushBits(payload.length, ver < 10 ? 8 : 16);
    for (const b of payload) pushBits(b, 8);
    for (let i = 0; i < 4 && bits.length < totalData * 8; i++) bits.push(0);
    while (bits.length % 8 !== 0) bits.push(0);

    const dataCW = new Uint8Array(totalData);
    for (let i = 0; i < bits.length; i += 8) {
      let b = 0; for (let j = 0; j < 8; j++) b = (b << 1) | bits[i + j];
      dataCW[i >> 3] = b;
    }
    const padBytes = [0xEC, 0x11];
    for (let i = bits.length >> 3, p = 0; i < totalData; i++, p ^= 1) dataCW[i] = padBytes[p];

    const dBlocks = [], eBlocks = [];
    let offset = 0;
    for (let i = 0; i < g1B; i++) { const blk = dataCW.slice(offset, offset + g1D); offset += g1D; dBlocks.push(blk); eBlocks.push(rsEncode(blk, ecPerBlock)); }
    for (let i = 0; i < g2B; i++) { const blk = dataCW.slice(offset, offset + g2D); offset += g2D; dBlocks.push(blk); eBlocks.push(rsEncode(blk, ecPerBlock)); }

    const finalCW = [], maxD = Math.max(g1D, g2D);
    for (let i = 0; i < maxD; i++) for (const b of dBlocks) if (i < b.length) finalCW.push(b[i]);
    for (let i = 0; i < ecPerBlock; i++) for (const e of eBlocks) finalCW.push(e[i]);

    const n = ver * 4 + 17;
    const grid = Array.from({ length: n }, () => new Int8Array(n));
    const isFunc = Array.from({ length: n }, () => new Uint8Array(n));
    const setFunc = (r, c, dark) => { if (r >= 0 && r < n && c >= 0 && c < n) { grid[r][c] = dark ? 1 : -1; isFunc[r][c] = 1; } };

    const drawFinder = (r0, c0) => {
      for (let dr = -1; dr <= 7; dr++) for (let dc = -1; dc <= 7; dc++) {
        const r = r0 + dr, c = c0 + dc;
        if (r < 0 || r >= n || c < 0 || c >= n) continue;
        const inBox = dr >= 0 && dr <= 6 && dc >= 0 && dc <= 6;
        setFunc(r, c, inBox && (dr === 0 || dr === 6 || dc === 0 || dc === 6 || (dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4)));
      }
    };
    drawFinder(0, 0); drawFinder(0, n - 7); drawFinder(n - 7, 0);

    for (let i = 8; i < n - 8; i++) { setFunc(6, i, i % 2 === 0); setFunc(i, 6, i % 2 === 0); }
    for (const ar of align) for (const ac of align) {
      if (isFunc[ar][ac]) continue;
      for (let dr = -2; dr <= 2; dr++) for (let dc = -2; dc <= 2; dc++) setFunc(ar + dr, ac + dc, Math.max(Math.abs(dr), Math.abs(dc)) !== 1);
    }
    for (let i = 0; i < 9; i++) { if (!isFunc[8][i]) setFunc(8, i, false); if (!isFunc[i][8]) setFunc(i, 8, false); }
    for (let i = n - 8; i < n; i++) { setFunc(8, i, false); setFunc(i, 8, false); }
    setFunc(n - 8, 8, true);

    if (ver >= 7) {
      const vb = bchVersion(ver);
      for (let i = 0; i < 18; i++) {
        const bit = ((vb >> i) & 1) === 1, a = Math.floor(i / 3), b = n - 11 + (i % 3);
        setFunc(a, b, bit); setFunc(b, a, bit);
      }
    }

    let bitIdx = 0, totalBits = finalCW.length * 8;
    for (let right = n - 1; right >= 1; right -= 2) {
      if (right === 6) right = 5;
      const upward = (((right + 1) & 2) === 0);
      for (let step = 0; step < n; step++) {
        const r = upward ? (n - 1 - step) : step;
        for (let dx = 0; dx < 2; dx++) {
          const c = right - dx;
          if (isFunc[r][c]) continue;
          let dark = false;
          if (bitIdx < totalBits) { dark = ((finalCW[bitIdx >> 3] >> (7 - (bitIdx & 7))) & 1) === 1; bitIdx++; }
          grid[r][c] = dark ? 1 : -1;
        }
      }
    }

    const maskFn = [
      (r, c) => (r + c) % 2 === 0, (r, c) => r % 2 === 0, (r, c) => c % 3 === 0, (r, c) => (r + c) % 3 === 0,
      (r, c) => (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0,
      (r, c) => ((r * c) % 2 + (r * c) % 3) === 0,
      (r, c) => (((r * c) % 2 + (r * c) % 3) % 2) === 0,
      (r, c) => (((r + c) % 2 + (r * c) % 3) % 2) === 0,
    ];

    let bestScore = Infinity, bestGrid = null;
    for (let m = 0; m < 8; m++) {
      const g = grid.map(row => new Int8Array(row));
      for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (!isFunc[r][c] && maskFn[m](r, c)) g[r][c] = -g[r][c];
      const fb = bchFormat((0b00 << 3) | m), fbit = (i) => ((fb >> i) & 1) ? 1 : -1;
      for (let i = 0; i <= 5; i++) g[8][i] = fbit(14 - i);
      g[8][7] = fbit(8); g[8][8] = fbit(7); g[7][8] = fbit(6);
      for (let i = 0; i <= 5; i++) g[5 - i][8] = fbit(5 - i);
      for (let i = 0; i < 8; i++) g[8][n - 1 - i] = fbit(i);
      for (let i = 0; i < 7; i++) g[n - 7 + i][8] = fbit(14 - i);
      g[n - 8][8] = 1;

      let score = 0, darkCount = 0;
      for (let r = 0; r < n; r++) {
        let run = 1;
        for (let c = 0; c < n; c++) {
          if (g[r][c] === 1) darkCount++;
          if (c > 0) { if (g[r][c] === g[r][c - 1]) { run++; if (run === 5) score += 3; else if (run > 5) score += 1; } else run = 1; }
        }
      }
      score += Math.abs(Math.round((darkCount * 100) / (n * n)) - 50) * 2;
      if (score < bestScore) { bestScore = score; bestGrid = g; }
    }
    return { size: n, isDark: (r, c) => bestGrid[r][c] === 1 };
  }
  return { encode };
})();
