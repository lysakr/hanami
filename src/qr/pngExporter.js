// 1024x1024 Japanese Washi-Paper QR Code PNG Exporter
export function downloadQRPng(zone, currentQR, MODULE_STYLES, moduleStyleIdx, showToast) {
    if (!currentQR) return;
    const size = 1024;
    const c = document.createElement('canvas');
    c.width = size; c.height = size;
    const ctx = c.getContext('2d');

    // 1. Handmade Washi Paper Textured Base + Soft Radial Wash
    const bgGrad = ctx.createRadialGradient(size * 0.5, size * 0.45, 90, size * 0.5, size * 0.5, size * 0.75);
    if (zone.id === 'sakura') { bgGrad.addColorStop(0, '#fffbfd'); bgGrad.addColorStop(1, '#fce7f0'); }
    else if (zone.id === 'momiji') { bgGrad.addColorStop(0, '#fffcf9'); bgGrad.addColorStop(1, '#fbe6da'); }
    else if (zone.id === 'koi') { bgGrad.addColorStop(0, '#f9fefe'); bgGrad.addColorStop(1, '#dff4f2'); }
    else { bgGrad.addColorStop(0, '#fafdf9'); bgGrad.addColorStop(1, '#e3f3e5'); }
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, size, size);

    // Subtle Washi fiber texture speckles
    ctx.save();
    for (let i = 0; i < 650; i++) {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(130, 105, 95, 0.045)' : 'rgba(255, 255, 255, 0.28)';
      ctx.fillRect(Math.random() * size, Math.random() * size, 2 + Math.random() * 14, 1.5);
    }
    ctx.restore();

    // 2. Delicate Japanese Seigaiha (Wave) Pattern in Outer Corners Only
    ctx.save();
    ctx.strokeStyle = zone.pngAccent;
    ctx.globalAlpha = 0.11;
    ctx.lineWidth = 2;
    [[60, 60], [size - 60, 60], [60, size - 60], [size - 60, size - 60]].forEach(([cx, cy]) => {
      for (let r = 24; r <= 120; r += 22) {
        ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
      }
    });
    ctx.restore();

    // 3. Refined Double-Line Japanese Frame
    ctx.strokeStyle = zone.pngAccent;
    ctx.lineWidth = 5;
    ctx.strokeRect(34, 34, size - 68, size - 68);
    ctx.globalAlpha = 0.35;
    ctx.lineWidth = 2;
    ctx.strokeRect(48, 48, size - 96, size - 96);
    ctx.globalAlpha = 1;

    // 4. Clean Elevated Ivory Quiet Zone Plate (Guarantees 100% Instant Phone Scan!)
    const n = currentQR.size;
    const qrArea = 656;
    const ox = (size - qrArea) / 2;
    const oy = (size - qrArea) / 2 - 8;
    const cell = qrArea / n;
    const qPad = 48;

    ctx.save();
    ctx.shadowColor = 'rgba(40, 20, 30, 0.08)';
    ctx.shadowBlur = 28;
    ctx.shadowOffsetY = 8;
    ctx.fillStyle = '#ffffff';
    const rx = ox - qPad, ry = oy - qPad, rw = qrArea + qPad * 2, rh = qrArea + qPad * 2, rad = 34;
    ctx.beginPath();
    ctx.moveTo(rx + rad, ry); ctx.lineTo(rx + rw - rad, ry); ctx.quadraticCurveTo(rx + rw, ry, rx + rw, ry + rad);
    ctx.lineTo(rx + rw, ry + rh - rad); ctx.quadraticCurveTo(rx + rw, ry + rh, rx + rw - rad, ry + rh);
    ctx.lineTo(rx + rad, ry + rh); ctx.quadraticCurveTo(rx, ry + rh, rx, ry + rh - rad);
    ctx.lineTo(rx, ry + rad); ctx.quadraticCurveTo(rx, ry, rx + rad, ry);
    ctx.closePath(); ctx.fill();
    ctx.restore();

    // 5. High-Contrast Gradient-Tinted Sculpted QR Modules & Styled Finder Eyes
    const qrGrad = ctx.createLinearGradient(ox, oy, ox + qrArea, oy + qrArea);
    if (zone.id === 'sakura') { qrGrad.addColorStop(0, '#3a1228'); qrGrad.addColorStop(1, '#7a1f4a'); }
    else if (zone.id === 'momiji') { qrGrad.addColorStop(0, '#2c100a'); qrGrad.addColorStop(1, '#7a2514'); }
    else if (zone.id === 'koi') { qrGrad.addColorStop(0, '#0b252e'); qrGrad.addColorStop(1, '#114d56'); }
    else { qrGrad.addColorStop(0, '#102615'); qrGrad.addColorStop(1, '#20522b'); }

    const isFinder = (r, c) =>
      (r < 7 && c < 7) || (r < 7 && c >= n - 7) || (r >= n - 7 && c < 7);

    const style = MODULE_STYLES[moduleStyleIdx].key;
    ctx.fillStyle = qrGrad;

    for (let r = 0; r < n; r++) {
      for (let col = 0; col < n; col++) {
        if (!currentQR.isDark(r, col) || isFinder(r, col)) continue;
        const x = ox + col * cell, y = oy + r * cell;
        if (style === 'dot') {
          ctx.beginPath(); ctx.arc(x + cell * 0.5, y + cell * 0.5, cell * 0.44, 0, Math.PI * 2); ctx.fill();
        } else if (style === 'petal') {
          // Authentic 5-petal sakura blossom module matching the 3D Kelopak altar!
          const cx = x + cell * 0.5, cy = y + cell * 0.5, pr = cell * 0.48;
          ctx.save();
          ctx.translate(cx, cy);
          ctx.rotate(((r + col) % 5) * 0.35);
          for (let p = 0; p < 5; p++) {
            ctx.rotate((Math.PI * 2) / 5);
            ctx.beginPath();
            ctx.ellipse(0, -pr * 0.52, pr * 0.36, pr * 0.52, 0, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.beginPath(); ctx.arc(0, 0, pr * 0.24, 0, Math.PI * 2); ctx.fill();
          ctx.restore();
        } else {
          // Smooth rounded squircle stone module
          const m = cell * 0.06, w = cell - m * 2, rr = cell * 0.28;
          ctx.beginPath();
          ctx.moveTo(x + m + rr, y + m); ctx.lineTo(x + m + w - rr, y + m);
          ctx.quadraticCurveTo(x + m + w, y + m, x + m + w, y + m + rr);
          ctx.lineTo(x + m + w, y + m + w - rr);
          ctx.quadraticCurveTo(x + m + w, y + m + w, x + m + w - rr, y + m + w);
          ctx.lineTo(x + m + rr, y + m + w);
          ctx.quadraticCurveTo(x + m, y + m + w, x + m, y + m + w - rr);
          ctx.lineTo(x + m, y + m + rr);
          ctx.quadraticCurveTo(x + m, y + m, x + m + rr, y + m);
          ctx.fill();
        }
      }
    }

    // Draw Stylized Rounded Finder Eyes (ISO-compliant 7x7 structure!)
    const drawStyledEye = (r0, c0) => {
      const ex = ox + c0 * cell, ey = oy + r0 * cell, es = cell * 7;
      const rOut = cell * 1.4, rMid = cell * 0.9, rIn = cell * 0.65;
      const rrPath = (x, y, w, h, rad) => {
        ctx.beginPath();
        ctx.moveTo(x + rad, y); ctx.lineTo(x + w - rad, y); ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
        ctx.lineTo(x + w, y + h - rad); ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
        ctx.lineTo(x + rad, y + h); ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
        ctx.lineTo(x, y + rad); ctx.quadraticCurveTo(x, y, x + rad, y);
        ctx.closePath();
      };
      ctx.fillStyle = qrGrad; rrPath(ex, ey, es, es, rOut); ctx.fill();
      ctx.fillStyle = '#ffffff'; rrPath(ex + cell, ey + cell, cell * 5, cell * 5, rMid); ctx.fill();
      ctx.fillStyle = zone.pngAccent; rrPath(ex + cell * 2, ey + cell * 2, cell * 3, cell * 3, rIn); ctx.fill();
    };
    drawStyledEye(0, 0);
    drawStyledEye(0, n - 7);
    drawStyledEye(n - 7, 0);

    // 6. Signature Hand-Painted Botanical Corner Art (Strictly Outside Quiet Zone!)
    const drawSakuraFlower = (cx, cy, r, rot, col) => {
      ctx.save(); ctx.translate(cx, cy); ctx.rotate(rot);
      for (let p = 0; p < 5; p++) {
        ctx.rotate((Math.PI * 2) / 5);
        ctx.fillStyle = col;
        ctx.beginPath(); ctx.ellipse(0, -r * 0.56, r * 0.36, r * 0.56, 0, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = '#e04f80'; ctx.beginPath(); ctx.arc(0, 0, r * 0.18, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffe58f'; ctx.beginPath(); ctx.arc(0, 0, r * 0.08, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    };

    const drawMapleLeaf = (cx, cy, r, rot, col) => {
      ctx.save(); ctx.translate(cx, cy); ctx.rotate(rot);
      ctx.fillStyle = col; ctx.beginPath();
      for (let k = 0; k < 5; k++) {
        const a = -Math.PI / 2 + (k - 2) * 0.56;
        const len = k === 2 ? r * 1.15 : (k === 1 || k === 3 ? r * 0.92 : r * 0.6);
        ctx.lineTo(Math.cos(a) * len, Math.sin(a) * len);
        ctx.lineTo(Math.cos(a + 0.27) * (r * 0.26), Math.sin(a + 0.27) * (r * 0.26));
      }
      ctx.closePath(); ctx.fill(); ctx.restore();
    };

    ctx.save();
    if (zone.id === 'sakura') {
      // Painted cherry branch top-left & bottom-right
      ctx.strokeStyle = '#5c332c'; ctx.lineWidth = 7; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(28, 175); ctx.quadraticCurveTo(105, 110, 210, 62); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(108, 114); ctx.quadraticCurveTo(125, 155, 86, 218); ctx.stroke();
      [[72, 94, 30, 0.2, '#ffb7d5'], [128, 72, 24, 0.8, '#ff8fc0'], [182, 58, 22, 1.4, '#ffd6e8'],
       [76, 155, 22, 0.5, '#ff9ec7'], [108, 210, 17, 1.1, '#ffb7d5'],
       [940, 845, 28, 0.4, '#ffb7d5'], [895, 912, 22, 1.2, '#ff8fc0'], [952, 922, 18, 0.9, '#ffd6e8']]
        .forEach(f => drawSakuraFlower(...f));
    } else if (zone.id === 'momiji') {
      ctx.strokeStyle = '#4a2518'; ctx.lineWidth = 6; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(30, 180); ctx.quadraticCurveTo(110, 105, 215, 62); ctx.stroke();
      [[74, 92, 34, -0.4, '#d94826'], [136, 70, 28, 0.3, '#e8590c'], [195, 58, 24, 0.9, '#f08c00'],
       [72, 168, 26, -0.8, '#b8291e'], [945, 855, 32, 0.5, '#d94826'], [892, 916, 25, -0.3, '#f08c00']]
        .forEach(l => drawMapleLeaf(...l));
    } else if (zone.id === 'koi') {
      // Stylized ripples & lotus petals in corners
      ctx.strokeStyle = '#0d9488'; ctx.lineWidth = 3;
      [[92, 92], [932, 902]].forEach(([x, y]) => {
        ctx.globalAlpha = 0.3; ctx.beginPath(); ctx.arc(x, y, 48, 0, Math.PI * 2); ctx.stroke();
        ctx.globalAlpha = 0.18; ctx.beginPath(); ctx.arc(x, y, 72, 0, Math.PI * 2); ctx.stroke();
      });
      ctx.globalAlpha = 1;
      drawSakuraFlower(92, 92, 26, 0.3, '#ff85b8');
      drawSakuraFlower(932, 902, 24, 1.0, '#ff9ec7');
    } else {
      // Sumi-e Bamboo stalks & slender leaves in margins
      ctx.strokeStyle = '#2b7a3d'; ctx.lineWidth = 8; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(74, 240); ctx.lineTo(84, 52); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(950, 780); ctx.lineTo(942, 965); ctx.stroke();
      const leaf = (x, y, ang, len) => {
        ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
        ctx.fillStyle = '#379c4d'; ctx.beginPath(); ctx.ellipse(len * 0.5, 0, len * 0.5, 7, 0, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      };
      leaf(82, 108, -0.45, 58); leaf(82, 114, 0.25, 48); leaf(78, 175, -0.35, 50);
      leaf(946, 860, 2.7, 56); leaf(946, 868, 3.4, 46);
    }
    ctx.restore();

    // 7. Subtle Minimal Brand Watermark + Vermilion Japanese Hanko Seal (Zero Big Labels!)
    ctx.save();
    const wx = size - 82, wy = size - 68;
    // Tiny red Hanko stamp
    ctx.fillStyle = '#c9382b';
    ctx.globalAlpha = 0.85;
    ctx.beginPath(); ctx.roundRect ? ctx.roundRect(wx - 22, wy - 22, 30, 30, 5) : ctx.rect(wx - 22, wy - 22, 30, 30); ctx.fill();
    ctx.fillStyle = '#fff5f2';
    ctx.font = 'bold 17px serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('桜', wx - 7, wy - 6);

    // Subtle low-opacity brand watermark
    ctx.globalAlpha = 0.42;
    ctx.fillStyle = zone.pngDark;
    ctx.font = '700 18px Inter, -apple-system, sans-serif';
    ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
    ctx.fillText('HANAMI', wx - 32, wy - 6);
    ctx.restore();

    const link = document.createElement('a');
    link.download = `hanami-qr-${zone.id}-${style}.png`;
    link.href = c.toDataURL('image/png');
    link.click();
    showToast(`QR ${zone.name} (${MODULE_STYLES[moduleStyleIdx].label.replace('Bentuk: ', '')}) tersimpan`);
  }
