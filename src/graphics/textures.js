import * as THREE from 'three';

// =========================================================================
// 2. PROCEDURAL REALISTIC PBR & ALPHA-CUTOUT BOTANICAL TEXTURES
// =========================================================================
function makeTex(size, drawFn, repX = 1, repY = 1, alpha = false, isData = false) {
  const c = document.createElement('canvas');
  c.width = size; c.height = size;
  drawFn(c.getContext('2d'), size);
  const t = new THREE.CanvasTexture(c);
  if (!alpha) { t.wrapS = THREE.RepeatWrapping; t.wrapT = THREE.RepeatWrapping; t.repeat.set(repX, repY); }
  if (!isData) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.magFilter = THREE.LinearFilter;
  return t;
}

// Lush Painterly Alpha-Cutout Cherry Blossom Canopy Cluster (76 layered 5-petal flowers!)
function createBlossomSprigTexture(palette) {
  return makeTex(512, (ctx, s) => {
    ctx.clearRect(0, 0, s, s);
    // Soft painterly inner canopy volume (eliminates sparse stick look!)
    const bgGrad = ctx.createRadialGradient(s * 0.5, s * 0.5, s * 0.04, s * 0.5, s * 0.5, s * 0.44);
    bgGrad.addColorStop(0, palette[1] + 'cc');
    bgGrad.addColorStop(0.62, palette[2] + '88');
    bgGrad.addColorStop(1, palette[0] + '00');
    ctx.fillStyle = bgGrad;
    ctx.beginPath(); ctx.arc(s * 0.5, s * 0.5, s * 0.44, 0, Math.PI * 2); ctx.fill();

    // Delicate cherry twigs hidden inside cluster
    ctx.strokeStyle = 'rgba(72, 42, 36, 0.72)'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(s * 0.5, s * 0.88); ctx.quadraticCurveTo(s * 0.42, s * 0.54, s * 0.25, s * 0.28); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(s * 0.49, s * 0.68); ctx.quadraticCurveTo(s * 0.64, s * 0.46, s * 0.78, s * 0.30); ctx.stroke();

    // 76 layered 5-petal blossoms (back shadowed layer -> bright sunlit front layer)
    for (let i = 0; i < 76; i++) {
      const layer = i / 76;
      const ang = (i * 2.39996) + (Math.random() - 0.5) * 0.45; // golden-angle phyllotaxis!
      const dist = Math.sqrt(layer) * (s * 0.39);
      const cx = s * 0.5 + Math.cos(ang) * dist;
      const cy = s * 0.49 + Math.sin(ang) * dist * 0.90;
      const r = 15 + Math.random() * 16;
      const col = palette[Math.floor((layer * 0.6 + Math.random() * 0.4) * palette.length) % palette.length];
      const rot = Math.random() * Math.PI * 2;

      ctx.save(); ctx.translate(cx, cy); ctx.rotate(rot);
      for (let p = 0; p < 5; p++) {
        ctx.rotate((Math.PI * 2) / 5);
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.ellipse(0, -r * 0.55, r * 0.42, r * 0.60, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      // Subtle petal notch + warm stamen center on foreground flowers
      if (i % 2 === 0) {
        ctx.fillStyle = 'rgba(218, 66, 118, 0.75)';
        ctx.beginPath(); ctx.arc(0, 0, r * 0.20, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#fff0b3';
        ctx.beginPath(); ctx.arc(0, 0, r * 0.09, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    }
  }, 1, 1, true);
}

// Lush Painterly Alpha-Cutout Kyoto Momiji Maple Leaf Cluster (64 serrated 7-lobe leaves!)
const mapleSprigTex = makeTex(512, (ctx, s) => {
  ctx.clearRect(0, 0, s, s);
  const colors = ['#9b1c1c', '#c92a2a', '#e03131', '#e8590c', '#f08c00', '#fcc419'];
  const bgGrad = ctx.createRadialGradient(s * 0.5, s * 0.5, s * 0.05, s * 0.5, s * 0.5, s * 0.42);
  bgGrad.addColorStop(0, 'rgba(180, 36, 28, 0.72)');
  bgGrad.addColorStop(0.65, 'rgba(220, 72, 24, 0.35)');
  bgGrad.addColorStop(1, 'rgba(220, 72, 24, 0)');
  ctx.fillStyle = bgGrad;
  ctx.beginPath(); ctx.arc(s * 0.5, s * 0.5, s * 0.42, 0, Math.PI * 2); ctx.fill();

  for (let i = 0; i < 64; i++) {
    const t = i / 64;
    const ang = i * 2.39996 + (Math.random() - 0.5) * 0.4;
    const dist = Math.sqrt(t) * (s * 0.38);
    const cx = s * 0.5 + Math.cos(ang) * dist;
    const cy = s * 0.5 + Math.sin(ang) * dist * 0.92;
    const r = 17 + Math.random() * 16;
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(Math.random() * Math.PI * 2);
    ctx.fillStyle = colors[Math.floor((t * 0.7 + Math.random() * 0.3) * colors.length) % colors.length];
    ctx.beginPath();
    for (let k = 0; k < 7; k++) {
      const a = -Math.PI / 2 + (k - 3) * 0.46;
      const len = k === 3 ? r * 1.18 : (k === 2 || k === 4 ? r * 0.96 : (k === 1 || k === 5 ? r * 0.72 : r * 0.48));
      ctx.lineTo(Math.cos(a) * len, Math.sin(a) * len);
      ctx.lineTo(Math.cos(a + 0.23) * (r * 0.26), Math.sin(a + 0.23) * (r * 0.26));
    }
    ctx.closePath(); ctx.fill();
    ctx.restore();
  }
}, 1, 1, true);

// Crisp Alpha-Cutout Kyoto Bamboo Leaf Fan Cluster (52 slender lance leaves)
const bambooSprigTex = makeTex(512, (ctx, s) => {
  ctx.clearRect(0, 0, s, s);
  const greens = ['#1f6f35', '#2b8a3e', '#37b24d', '#51cf66', '#69db7c', '#2f9e44'];
  for (let i = 0; i < 52; i++) {
    const ang = i * 2.39996;
    const dist = Math.sqrt(i / 52) * (s * 0.34);
    const cx = s * 0.5 + Math.cos(ang) * dist;
    const cy = s * 0.5 + Math.sin(ang) * dist;
    ctx.save(); ctx.translate(cx, cy); ctx.rotate((Math.random() - 0.5) * 2.6);
    ctx.fillStyle = greens[i % greens.length];
    ctx.beginPath();
    ctx.moveTo(0, -34 - Math.random() * 14);
    ctx.quadraticCurveTo(9, 0, 0, 30 + Math.random() * 12);
    ctx.quadraticCurveTo(-9, 0, 0, -34 - Math.random() * 14);
    ctx.fill();
    ctx.restore();
  }
}, 1, 1, true);

const sakuraSpringTex = createBlossomSprigTexture(['#c2185b', '#e6397a', '#ff5c97', '#ff8fb8', '#ffcce0']);
const sakuraSummerTex = createBlossomSprigTexture(['#14532d', '#1b7a3d', '#2b9e4b', '#4cc95e', '#8ce99a']);
const sakuraAutumnTex = createBlossomSprigTexture(['#9b1c1c', '#d9261c', '#f05a1a', '#ff8c1a', '#ffd43b']);
const SEASON_TEX = [sakuraSpringTex, sakuraSummerTex, sakuraAutumnTex];

// Architectural PBR Textures + Bump Maps
const stoneColorTex = makeTex(512, (ctx, s) => {
  ctx.fillStyle = '#6c6660'; ctx.fillRect(0, 0, s, s);
  const rows = 4, cols = 4, rh = s / rows, cw = s / cols;
  for (let r = 0; r < rows; r++) {
    const off = (r % 2) * (cw * 0.5);
    for (let c = -1; c <= cols; c++) {
      const x = c * cw + off + 3, y = r * rh + 3;
      const v = 160 + Math.floor(Math.random() * 34);
      ctx.fillStyle = `rgb(${v + 4},${v},${v - 5})`;
      ctx.fillRect(x, y, cw - 6, rh - 6);
      for (let k = 0; k < 32; k++) {
        const g = v - 24 + Math.floor(Math.random() * 38);
        ctx.fillStyle = `rgba(${g},${g},${g},0.38)`;
        ctx.fillRect(x + Math.random() * (cw - 8), y + Math.random() * (rh - 8), 4, 4);
      }
    }
  }
  ctx.fillStyle = 'rgba(72, 118, 64, 0.36)';
  for (let i = 0; i < 85; i++) ctx.fillRect(Math.random() * s, Math.floor(Math.random() * rows) * rh, 8, 4);
}, 10, 10);

const stoneBumpTex = makeTex(512, (ctx, s) => {
  ctx.fillStyle = '#181818'; ctx.fillRect(0, 0, s, s);
  const rows = 4, cols = 4, rh = s / rows, cw = s / cols;
  for (let r = 0; r < rows; r++) {
    const off = (r % 2) * (cw * 0.5);
    for (let c = -1; c <= cols; c++) { ctx.fillStyle = '#e2e2e2'; ctx.fillRect(c * cw + off + 4, r * rh + 4, cw - 8, rh - 8); }
  }
}, 10, 10, false, true);

const roofColorTex = makeTex(512, (ctx, s) => {
  ctx.fillStyle = '#1e2430'; ctx.fillRect(0, 0, s, s);
  const cols = 10, rows = 8, cw = s / cols, rh = s / rows;
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const x = c * cw, y = r * rh;
    const g = ctx.createLinearGradient(x, y, x + cw, y);
    g.addColorStop(0, '#161b24'); g.addColorStop(0.48, '#3d465b'); g.addColorStop(1, '#141820');
    ctx.fillStyle = g; ctx.fillRect(x + 1, y + 1, cw - 2, rh - 2);
    ctx.strokeStyle = '#58647d'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(x + cw / 2, y + rh - 2, cw * 0.42, 0, Math.PI, true); ctx.stroke();
  }
}, 5, 3);

const roofBumpTex = makeTex(512, (ctx, s) => {
  ctx.fillStyle = '#222'; ctx.fillRect(0, 0, s, s);
  const cols = 10, rows = 8, cw = s / cols, rh = s / rows;
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const x = c * cw, y = r * rh;
    const g = ctx.createLinearGradient(x, y, x + cw, y);
    g.addColorStop(0, '#333'); g.addColorStop(0.5, '#f0f0f0'); g.addColorStop(1, '#333');
    ctx.fillStyle = g; ctx.fillRect(x + 1, y + 2, cw - 2, rh - 3);
  }
}, 5, 3, false, true);

// Subtle vertical cedar wood grain (NO harsh horizontal zebra stripes!)
const woodTex = makeTex(512, (ctx, s) => {
  ctx.fillStyle = '#543326'; ctx.fillRect(0, 0, s, s);
  for (let i = 0; i < 220; i++) {
    ctx.fillStyle = Math.random() > 0.5 ? 'rgba(30,15,10,0.20)' : 'rgba(130,86,64,0.16)';
    ctx.fillRect(Math.random() * s, 0, 1.5 + Math.random() * 3.5, s);
  }
}, 2, 2);

// Smooth Kyoto Vermilion Lacquer Texture (subtle vertical grain, rich glossy urushi red!)
const vermilionTex = makeTex(512, (ctx, s) => {
  const grad = ctx.createLinearGradient(0, 0, s, 0);
  grad.addColorStop(0, '#a31610'); grad.addColorStop(0.5, '#d62218'); grad.addColorStop(1, '#a31610');
  ctx.fillStyle = grad; ctx.fillRect(0, 0, s, s);
  for (let i = 0; i < 140; i++) {
    ctx.fillStyle = Math.random() > 0.5 ? 'rgba(85, 8, 6, 0.16)' : 'rgba(255, 82, 56, 0.12)';
    ctx.fillRect(Math.random() * s, 0, 1 + Math.random() * 2.5, s);
  }
}, 2, 1);

const barkTex = makeTex(512, (ctx, s) => {
  ctx.fillStyle = '#3b2621'; ctx.fillRect(0, 0, s, s);
  for (let i = 0; i < 320; i++) {
    ctx.fillStyle = Math.random() > 0.45 ? 'rgba(22,12,10,0.44)' : 'rgba(98,68,60,0.30)';
    ctx.fillRect(Math.random() * s, Math.random() * s, 2 + Math.random() * 4, 18 + Math.random() * 42);
  }
  // Horizontal cherry-bark lenticels
  ctx.fillStyle = 'rgba(148, 114, 102, 0.36)';
  for (let i = 0; i < 64; i++) ctx.fillRect(Math.random() * s, Math.random() * s, 14 + Math.random() * 24, 2);
}, 2, 4);

const shojiTex = makeTex(512, (ctx, s) => {
  const grad = ctx.createRadialGradient(s / 2, s / 2, 20, s / 2, s / 2, s * 0.72);
  grad.addColorStop(0, '#fff9e6'); grad.addColorStop(1, '#edd09a');
  ctx.fillStyle = grad; ctx.fillRect(0, 0, s, s);
  ctx.fillStyle = '#3e241b';
  for (let x = 0; x <= s; x += 32) ctx.fillRect(x - 2, 0, 4, s);
  for (let y = 0; y <= s; y += 42) ctx.fillRect(0, y - 2, s, 4);
  ctx.strokeStyle = '#2a1610'; ctx.lineWidth = 10; ctx.strokeRect(0, 0, s, s);
}, 1, 1);

const plasterTex = makeTex(512, (ctx, s) => {
  ctx.fillStyle = '#f4eee3'; ctx.fillRect(0, 0, s, s);
  for (let i = 0; i < 420; i++) {
    const v = 228 + Math.floor(Math.random() * 22);
    ctx.fillStyle = `rgba(${v},${v - 5},${v - 11},0.50)`;
    ctx.fillRect(Math.random() * s, Math.random() * s, 4, 4);
  }
  ctx.fillStyle = '#3f261d';
  ctx.fillRect(0, 0, s, 10); ctx.fillRect(0, s - 10, s, 10);
  ctx.fillRect(0, 0, 10, s); ctx.fillRect(s - 10, 0, 10, s);
}, 2, 1);

// Rich Kyoto Moss Garden Texture (velvety layered moss + dappled light + fallen sakura petals!)
const grassTex = makeTex(512, (ctx, s) => {
  ctx.fillStyle = '#1f4d26'; ctx.fillRect(0, 0, s, s);
  for (let i = 0; i < 110; i++) {
    const x = Math.random() * s, y = Math.random() * s, r = 22 + Math.random() * 58;
    const g = ctx.createRadialGradient(x, y, 2, x, y, r);
    const shade = Math.random() > 0.45 ? 'rgba(62, 128, 52, 0.44)' : 'rgba(18, 48, 24, 0.52)';
    g.addColorStop(0, shade); g.addColorStop(1, 'rgba(31,77,38,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  }
  for (let i = 0; i < 1400; i++) {
    const g = 68 + Math.floor(Math.random() * 72);
    ctx.fillStyle = `rgba(${Math.floor(g * 0.46)}, ${g}, ${Math.floor(g * 0.34)}, 0.52)`;
    ctx.fillRect(Math.random() * s, Math.random() * s, 2.5, 5);
  }
  // Vibrant fallen sakura petals dotting the deep emerald moss
  for (let i = 0; i < 110; i++) {
    ctx.fillStyle = Math.random() > 0.35 ? 'rgba(255, 130, 178, 0.78)' : 'rgba(255, 200, 224, 0.75)';
    ctx.beginPath();
    ctx.ellipse(Math.random() * s, Math.random() * s, 3.6, 2.2, Math.random() * Math.PI, 0, Math.PI * 2);
    ctx.fill();
  }
}, 16, 16);

const ishigakiTex = makeTex(512, (ctx, s) => {
  ctx.fillStyle = '#3e3b38'; ctx.fillRect(0, 0, s, s);
  for (let r = 0; r < 6; r++) {
    const y = r * (s / 6); let x = (r % 2) * -22;
    while (x < s) {
      const w = 36 + Math.floor(Math.random() * 34), v = 104 + Math.floor(Math.random() * 44);
      ctx.fillStyle = `rgb(${v + 4},${v},${v - 4})`;
      ctx.fillRect(x + 2, y + 2, w - 4, s / 6 - 4); x += w;
    }
  }
  ctx.fillStyle = 'rgba(66, 112, 58, 0.30)';
  for (let i = 0; i < 55; i++) ctx.fillRect(Math.random() * s, Math.random() * s, 10, 4);
}, 3, 1.5);

const zenSandTex = makeTex(256, (ctx, s) => {
  ctx.fillStyle = '#efe9e0'; ctx.fillRect(0, 0, s, s);
  ctx.strokeStyle = 'rgba(155, 145, 132, 0.42)'; ctx.lineWidth = 3;
  for (let y = 6; y < s; y += 12) {
    ctx.beginPath();
    for (let x = 0; x <= s; x += 16) ctx.lineTo(x, y + Math.sin(x * 0.05) * 2.5);
    ctx.stroke();
  }
}, 2, 2);

// Authentic ribbed Japanese Chochin paper lantern texture (warm bamboo ribs!)
function createChochinTex(topHex, midHex, botHex) {
  return makeTex(256, (ctx, s) => {
    const g = ctx.createLinearGradient(0, 0, 0, s);
    g.addColorStop(0, topHex); g.addColorStop(0.5, midHex); g.addColorStop(1, botHex);
    ctx.fillStyle = g; ctx.fillRect(0, 0, s, s);
    for (let y = 12; y < s; y += 16) {
      ctx.fillStyle = 'rgba(72, 32, 22, 0.24)'; ctx.fillRect(0, y, s, 2.5);
      ctx.fillStyle = 'rgba(255, 248, 224, 0.20)'; ctx.fillRect(0, y + 2.5, s, 2);
    }
    // Soft inner candle core bloom
    const c = ctx.createRadialGradient(s * 0.5, s * 0.5, 10, s * 0.5, s * 0.5, s * 0.45);
    c.addColorStop(0, 'rgba(255,250,220,0.48)'); c.addColorStop(1, 'rgba(255,200,120,0)');
    ctx.fillStyle = c; ctx.fillRect(0, 0, s, s);
  }, 1, 1);
}
const chochinRedTex  = createChochinTex('#a82020', '#ef4444', '#9a1c1c');
const chochinPinkTex = createChochinTex('#d65b8c', '#ffadc9', '#c94c7e');
const chochinGoldTex = createChochinTex('#d98218', '#ffe484', '#cc7214');

// Soft radial light halo sprite texture (for lanterns & fireflies)
const glowSpriteTex = makeTex(128, (ctx, s) => {
  const g = ctx.createRadialGradient(s/2, s/2, 2, s/2, s/2, s/2);
  g.addColorStop(0, 'rgba(255, 240, 195, 0.92)');
  g.addColorStop(0.28, 'rgba(255, 195, 110, 0.42)');
  g.addColorStop(0.65, 'rgba(255, 145, 70, 0.12)');
  g.addColorStop(1, 'rgba(255, 120, 40, 0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, s, s);
}, 1, 1, true);

// Granite mossy stone texture for torii pedestals & stone lanterns (kills flat plastic grey!)
const graniteTex = makeTex(256, (ctx, s) => {
  ctx.fillStyle = '#6f6c66'; ctx.fillRect(0, 0, s, s);
  for (let i = 0; i < 1600; i++) {
    const v = 78 + Math.floor(Math.random() * 88);
    ctx.fillStyle = `rgba(${v+3},${v},${v-4},0.42)`;
    ctx.fillRect(Math.random()*s, Math.random()*s, 2+Math.random()*3, 2+Math.random()*3);
  }
  // Natural moss patches
  for (let i = 0; i < 24; i++) {
    const x = Math.random()*s, y = s*0.45 + Math.random()*s*0.55, r = 12+Math.random()*28;
    const g = ctx.createRadialGradient(x, y, 2, x, y, r);
    g.addColorStop(0, 'rgba(64, 108, 54, 0.50)'); g.addColorStop(1, 'rgba(64, 108, 54, 0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI*2); ctx.fill();
  }
}, 1, 1);

// Painterly drifting cloud sprite texture
const cloudTex = makeTex(256, (ctx, s) => {
  ctx.clearRect(0, 0, s, s);
  const puffs = [[0.32,0.56,0.22],[0.48,0.44,0.28],[0.66,0.54,0.24],[0.20,0.62,0.16],[0.78,0.62,0.15]];
  puffs.forEach(([px, py, pr]) => {
    const g = ctx.createRadialGradient(px*s, (py-0.05)*s, 4, px*s, py*s, pr*s);
    g.addColorStop(0, 'rgba(255,255,255,0.88)');
    g.addColorStop(0.55, 'rgba(244,240,252,0.52)');
    g.addColorStop(1, 'rgba(244,240,252,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(px*s, py*s, pr*s, 0, Math.PI*2); ctx.fill();
  });
}, 1, 1, true);

// Realistic Segmented Kyoto Bamboo Culm Texture (vertical fibers + pale nodal rings!)
const bambooCulmTex = makeTex(256, (ctx, s) => {
  const g = ctx.createLinearGradient(0, 0, s, 0);
  g.addColorStop(0, '#2a6b35'); g.addColorStop(0.35, '#4aa854'); g.addColorStop(0.65, '#3b8c44'); g.addColorStop(1, '#265e2f');
  ctx.fillStyle = g; ctx.fillRect(0, 0, s, s);
  // Fine vertical plant fibers
  for (let i = 0; i < 140; i++) {
    ctx.fillStyle = Math.random() > 0.5 ? 'rgba(20,58,24,0.22)' : 'rgba(155,225,130,0.18)';
    ctx.fillRect(Math.random() * s, 0, 1 + Math.random() * 2, s);
  }
  // Authentic horizontal bamboo node rings (ruas)
  [0.25, 0.50, 0.75, 0.98].forEach(ny => {
    const y = ny * s;
    ctx.fillStyle = 'rgba(28, 52, 24, 0.65)'; ctx.fillRect(0, y - 4, s, 3);
    ctx.fillStyle = 'rgba(222, 232, 168, 0.85)'; ctx.fillRect(0, y - 1, s, 4);
    ctx.fillStyle = 'rgba(34, 72, 32, 0.48)'; ctx.fillRect(0, y + 3, s, 3);
  });
}, 1, 3);

const bambooBumpTex = makeTex(256, (ctx, s) => {
  ctx.fillStyle = '#808080'; ctx.fillRect(0, 0, s, s);
  [0.25, 0.50, 0.75, 0.98].forEach(ny => {
    const y = ny * s;
    ctx.fillStyle = '#252525'; ctx.fillRect(0, y - 4, s, 3);
    ctx.fillStyle = '#f2f2f2'; ctx.fillRect(0, y - 1, s, 4);
    ctx.fillStyle = '#404040'; ctx.fillRect(0, y + 3, s, 3);
  });
}, 1, 3, false, true);

// Recessed River Pebble Pond Bed Texture (visible through shimmering emerald pond!)
const pebbleBedTex = makeTex(512, (ctx, s) => {
  ctx.fillStyle = '#0c2b2c'; ctx.fillRect(0, 0, s, s);
  const colors = ['#1b4342', '#265350', '#163536', '#2e594f', '#3c6358', '#1f3e3b'];
  for (let i = 0; i < 420; i++) {
    ctx.fillStyle = colors[i % colors.length];
    ctx.beginPath();
    ctx.ellipse(Math.random()*s, Math.random()*s, 6+Math.random()*14, 5+Math.random()*11, Math.random()*Math.PI, 0, Math.PI*2);
    ctx.fill();
  }
}, 3, 3);

// Animated Pond Water Caustics Texture
const waterCausticTex = makeTex(256, (ctx, s) => {
  ctx.fillStyle = '#0f766e'; ctx.fillRect(0, 0, s, s);
  for (let i = 0; i < 36; i++) {
    const x = Math.random() * s, y = Math.random() * s, r = 14 + Math.random() * 26;
    ctx.strokeStyle = 'rgba(153, 246, 228, 0.24)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke();
  }
}, 3, 3);

export {
  makeTex,
  createBlossomSprigTexture,
  mapleSprigTex,
  bambooSprigTex,
  sakuraSpringTex,
  sakuraSummerTex,
  sakuraAutumnTex,
  SEASON_TEX,
  stoneColorTex,
  stoneBumpTex,
  roofColorTex,
  roofBumpTex,
  woodTex,
  vermilionTex,
  barkTex,
  shojiTex,
  plasterTex,
  grassTex,
  ishigakiTex,
  zenSandTex,
  createChochinTex,
  chochinRedTex,
  chochinPinkTex,
  chochinGoldTex,
  glowSpriteTex,
  graniteTex,
  cloudTex,
  bambooCulmTex,
  bambooBumpTex,
  pebbleBedTex,
  waterCausticTex
};
