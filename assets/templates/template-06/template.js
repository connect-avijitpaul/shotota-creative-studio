/* Template 06: Signature. Brush lettering, angled bands, skyline with the National Martyrs' Memorial, and a red wave. */
(() => {
  const D = Studio.draw;
  const B = Studio.BRAND;
  const SCRIPT = 'Kaushan Script';
  const YELLOW = '#FFE81A'; // highlight for the closing wish only

  /* Tapered brush stroke along a curve. */
  function stroke(ctx, [x0, y0], [cx, cy], [x1, y1], thick, fill) {
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.quadraticCurveTo(cx, cy - thick / 2, x1, y1);
    ctx.quadraticCurveTo(cx, cy + thick * 1.5, x0, y0);
    ctx.fillStyle = fill;
    ctx.fill();
  }

  /* Three short rays that open from a point. */
  function sparks(ctx, x, y, size, angle, fill) {
    [-0.5, 0, 0.5].forEach((turn, i) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(angle + turn);
      const far = size * (i === 1 ? 1.15 : 0.95);
      D.polygon(ctx, [[size * 0.35, -size * 0.03], [far, -size * 0.1], [far, size * 0.1], [size * 0.35, size * 0.03]], fill);
      ctx.restore();
    });
  }

  function branch(ctx, points, leaves, size, color) {
    const [p0, p1, p2] = points;
    const at = (t, i) => (1 - t) ** 2 * p0[i] + 2 * (1 - t) * t * p1[i] + t * t * p2[i];
    ctx.beginPath();
    ctx.moveTo(...p0);
    ctx.quadraticCurveTo(...p1, ...p2);
    ctx.lineWidth = size * 0.07;
    ctx.strokeStyle = D.alpha(color, 0.5);
    ctx.stroke();
    for (let i = 0; i < leaves; i += 1) {
      const t = 0.12 + (0.88 * i) / (leaves - 1);
      const heading = Math.atan2(at(Math.min(1, t + 0.02), 1) - at(t - 0.02, 1), at(Math.min(1, t + 0.02), 0) - at(t - 0.02, 0));
      const s = size * (1.05 - t * 0.35);
      ctx.save();
      ctx.translate(at(t, 0), at(t, 1));
      ctx.rotate(heading + (i === leaves - 1 ? 0 : i % 2 ? 0.85 : -0.85));
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(s * 0.4, -s * 0.42, s, 0);
      ctx.quadraticCurveTo(s * 0.4, s * 0.42, 0, 0);
      ctx.fillStyle = D.linear(ctx, 0, 0, s, 0, D.alpha(color, 0.6), D.alpha(color, 0.28));
      ctx.fill();
      ctx.restore();
    }
  }

  function tree(ctx, x, base, size, color, seed) {
    const next = D.random(seed);
    ctx.fillStyle = color;
    ctx.fillRect(x - size * 0.035, base - size * 0.6, size * 0.07, size * 0.7);
    ctx.beginPath();
    for (let i = 0; i < 46; i += 1) {
      const a = next() * D.TAU;
      const d = Math.sqrt(next()) * size * 0.4;
      const r = size * (0.05 + next() * 0.06);
      const [cx, cy] = [x + Math.cos(a) * d, base - size * 0.72 + Math.sin(a) * d * 0.8];
      ctx.moveTo(cx + r, cy);
      ctx.arc(cx, cy, r, 0, D.TAU);
    }
    ctx.fill();
  }

  /* Seven tapering planes rising to one point, as in the memorial at Savar. */
  function memorial(ctx, x, base, h, accent) {
    const PLANES = 7;
    for (let i = 0; i < PLANES; i += 1) {
      const k = 1 - i / PLANES;
      const [w, top] = [h * 0.62 * k, h * (0.5 + 0.5 * (i / (PLANES - 1)) ** 0.8)];
      ctx.beginPath();
      ctx.moveTo(x, base - top);
      ctx.quadraticCurveTo(x + w * 0.16, base - top * 0.3, x + w, base);
      ctx.lineTo(x - w, base);
      ctx.quadraticCurveTo(x - w * 0.16, base - top * 0.3, x, base - top);
      ctx.fillStyle = i % 2 ? '#FBD9D6' : D.linear(ctx, 0, base - h, 0, base, accent.deep, accent.main);
      ctx.fill();
    }
  }

  function skyline(ctx, { L, accent, W }) {
    const { base, height, memorialX, right } = L.sky;
    const next = D.random(23);
    [0.6, 1].forEach((row) => {
      let x = -10;
      while (x < right) {
        const w = height * (0.13 + next() * 0.16);
        const rise = 0.35 + 0.65 * Math.min(1, x / right + 0.15);
        const h = height * (row === 1 ? 0.28 + next() * 0.4 : 0.5 + next() * 0.5) * rise;
        const tone = D.alpha(accent.main, row === 1 ? 0.24 : 0.12);
        ctx.fillStyle = D.linear(ctx, 0, base - h, 0, base, tone, D.alpha(accent.main, 0.05));
        ctx.fillRect(x, base - h, w, h + 60);
        if (next() > 0.68) {
          ctx.fillRect(x + w * 0.25, base - h - w * 0.28, w * 0.5, w * 0.28);
          ctx.fillRect(x + w * 0.47, base - h - w * 0.85, w * 0.06, w * 0.57);
        }
        x += w * (1.02 + next() * 0.35);
      }
    });
    memorial(ctx, memorialX, base + 12, height * 0.98, accent);
    const step = height * 0.2;
    for (let x = memorialX - height * 0.95, i = 0; x < memorialX + height * 1.3; x += step, i += 1) {
      if (Math.abs(x - memorialX) > height * 0.36) tree(ctx, x, base + 26, height * (0.24 + (i % 3) * 0.05), D.alpha(accent.deep, 0.8), 31 + i);
    }
    tree(ctx, Math.min(W * 0.03, 40), base + 26, height * 0.78, accent.main, 77);
  }

  function wavePath(ctx, W, H, left, right, shift) {
    const d = left - right;
    ctx.beginPath();
    ctx.moveTo(0, left + shift);
    ctx.bezierCurveTo(W * 0.2, left - d * 0.15 + shift, W * 0.3, left + d * 0.3 + shift, W * 0.52, left - d * 0.25 + shift);
    ctx.bezierCurveTo(W * 0.7, left - d * 0.75 + shift, W * 0.84, right - d * 0.22 + shift, W, right + shift);
    ctx.lineTo(W, H);
    ctx.lineTo(0, H);
    ctx.closePath();
  }

  Studio.registerTemplate({
    id: 'signature',
    label: 'Shotota signature',
    dark: false,
    backgrounds: [
      { label: 'Rose white', from: '#FFFFFF', to: '#FCE4E2' },
      { label: 'White', from: '#FFFFFF', to: '#FFFFFF' },
      { label: 'Soft gray', from: '#FFFFFF', to: '#E6E9EE' },
    ],
    nameColors: [B.white, YELLOW, '#FFD9CF'],
    decor: { leaves: 'Leaves', skyline: 'City skyline', strokes: 'Brush strokes' },
    order: ['background', 'leaves', 'bands', 'skyline', 'waves', 'orbit', 'photo', 'lettering', 'message', 'closing', 'brand', 'name'],
    layouts: {
      square: {
        brand: { x: 72, y: 52, h: 112 }, photo: { x: 798, y: 388, r: 232 }, plate: { x: 818, y: 652, w: 350, h: 84 },
        bands: { x: 690, reach: 700 }, lettering: { x: 272, y: 214, s: 0.86 }, message: { x: 286, y: 730, size: 32 },
        sky: { base: 978, height: 150, memorialX: 285, right: 740 }, wave: { left: 1004, right: 838 }, closing: { x: 818, y: 948, s: 0.95 }, name: { align: 'center' }, leaf: 30,
      },
      story: {
        brand: { x: 80, y: 176, h: 128 }, photo: { x: 700, y: 606, r: 306 }, plate: { x: 720, y: 952, w: 470, h: 108 },
        bands: { x: 760, reach: 1020 }, lettering: { x: 344, y: 1016, s: 1.12 }, message: { x: 330, y: 1630, size: 34 },
        sky: { base: 1806, height: 90, memorialX: 215, right: 560 }, wave: { left: 1826, right: 1610 }, closing: { x: 806, y: 1764, s: 0.95 }, name: { align: 'center' }, leaf: 44,
      },
      cover: {
        brand: { x: 84, y: 34, h: 92 }, photo: { x: 1320, y: 268, r: 196 }, plate: { x: 1332, y: 498, w: 360, h: 76 },
        bands: { x: 1220, reach: 700 }, lettering: { x: 330, y: 138, s: 0.86 }, message: { x: 820, y: 232, size: 32 },
        sky: { base: 584, height: 118, memorialX: 700, right: 1100 }, wave: { left: 596, right: 560 }, closing: { x: 820, y: 400, s: 0.86, plain: true }, name: { align: 'center' }, leaf: 24,
      },
      portrait: {
        brand: { x: 72, y: 66, h: 118 }, photo: { x: 786, y: 478, r: 246 }, plate: { x: 806, y: 760, w: 372, h: 90 },
        bands: { x: 700, reach: 860 }, lettering: { x: 280, y: 330, s: 0.87 }, message: { x: 298, y: 880, size: 33 },
        sky: { base: 1210, height: 210, memorialX: 300, right: 760 }, wave: { left: 1240, right: 1050 }, closing: { x: 812, y: 1184, s: 0.98 }, name: { align: 'center' }, leaf: 34,
      },
    },
    layers: {
      background(ctx, { W, H, background }) {
        ctx.fillStyle = D.linear(ctx, 0, 0, W * 0.3, H, background.from, background.from, background.to);
        ctx.fillRect(0, 0, W, H);
      },
      leaves(ctx, { L, accent }) {
        const u = L.leaf;
        branch(ctx, [[-u * 0.4, u * 2.1], [u * 1.6, u * 1.7], [u * 3.6, -u * 0.2]], 9, u, accent.main);
        branch(ctx, [[-u * 0.4, u * 3.5], [u * 0.8, u * 3.9], [u * 1.7, u * 5.5]], 7, u * 0.92, accent.main);
      },
      bands(ctx, { W, L, accent }) {
        const { x, reach } = L.bands;
        const u = W * 0.001 * Math.min(1.1, 1080 / W + 0.2);
        const slope = -0.56;
        const band = (offset, width, fill) => D.polygon(ctx, [
          [x + offset * u, 0], [x + (offset + width) * u, 0], [x + (offset + width) * u + slope * reach, reach], [x + offset * u + slope * reach, reach],
        ], fill);
        ctx.beginPath(); // keeps the bands to the corner behind the photo
        ctx.moveTo(x - 400 * u, 0);
        ctx.lineTo(W, 0);
        ctx.lineTo(W, reach);
        ctx.lineTo(L.photo.x, L.photo.y);
        ctx.lineTo(x + slope * L.photo.y * 0.45, L.photo.y * 0.45);
        ctx.clip();
        band(40, 1400, D.linear(ctx, x, 0, W, reach, accent.main, accent.deep, accent.deep));
        band(40, 105, accent.main);
        band(145, 62, accent.deep);
        band(207, 120, B.navy);
        band(327, 46, D.linear(ctx, 0, 0, 0, reach * 0.5, accent.soft, accent.main));
        D.polygon(ctx, [[W, reach * 0.72], [W, reach], [W - 260 * u, reach], [L.photo.x + L.photo.r * 0.6, L.photo.y + L.photo.r]], B.navy);
      },
      skyline,
      waves(ctx, { W, H, L, accent }) {
        const { left, right } = L.wave;
        const lift = (left - right) * 0.42;
        wavePath(ctx, W, H, left - lift * 0.1, right - lift * 1.5, 0);
        ctx.fillStyle = D.linear(ctx, W * 0.4, 0, W, 0, D.alpha(accent.main, 0), D.alpha(accent.main, 0.1));
        ctx.fill();
        wavePath(ctx, W, H, left, right - lift * 0.55, -6);
        ctx.fillStyle = D.linear(ctx, 0, 0, W, 0, accent.main, accent.main, accent.soft);
        ctx.fill();
        wavePath(ctx, W, H, left, right, 14);
        ctx.fillStyle = D.linear(ctx, 0, right, W * 0.25, H, accent.main, B.deep, '#8E0D15');
        ctx.fill();
        const top = left + (H - left) * 0.45;
        ctx.beginPath();
        ctx.moveTo(0, H);
        ctx.quadraticCurveTo(W * 0.2, top + 10, W * 0.46, top - (left - right) * 0.3);
        ctx.quadraticCurveTo(W * 0.3, H - 10, W * 0.24, H);
        ctx.closePath();
        ctx.fillStyle = D.linear(ctx, 0, 0, W * 0.46, 0, accent.main, D.alpha(accent.main, 0));
        ctx.fill();
      },
      /* Loose rings that sweep around the photo, outside the chosen frame. */
      orbit(ctx, { L, accent }) {
        const { x, y, r } = L.photo;
        ctx.lineCap = 'round';
        D.ring(ctx, x, y, r * 1.12, r * 0.13, B.white);
        D.ring(ctx, x - r * 0.03, y + r * 0.01, r * 1.19, r * 0.018, accent.main, Math.PI * 0.72, Math.PI * 1.32);
        D.ring(ctx, x + r * 0.02, y - r * 0.03, r * 1.17, r * 0.022, B.white, Math.PI * 1.3, Math.PI * 1.85);
      },
      lettering(ctx, { L, accent, state }) {
        const strokes = !state.hidden.includes('strokes');
        ctx.translate(L.lettering.x, L.lettering.y);
        ctx.scale(L.lettering.s, L.lettering.s);
        ctx.rotate(-0.085);
        const script = (value, x, y, size, color) => {
          D.text(ctx, value, x, y, { size, weight: 400, family: SCRIPT, align: 'center', color });
          ctx.lineJoin = 'round'; // a same-colour outline gives the script a fuller brush weight
          ctx.lineWidth = size * 0.035;
          ctx.strokeStyle = color;
          ctx.strokeText(value, x, y);
        };
        script('Happy', 12, 112, 138, B.navy);
        script('New Year', 0, 240, 138, D.linear(ctx, 0, 130, 0, 262, accent.main, accent.main, accent.deep));
        if (strokes) {
          sparks(ctx, -142, 98, 76, Math.PI * 1.16, accent.main);
          stroke(ctx, [-130, 276], [60, 248], [226, 266], 9, accent.soft);
        }
        ctx.save();
        ctx.transform(1, 0, -0.14, 1, 60, 0);
        const size = D.sizeFor(ctx, '2027', 458, 800);
        const face = D.linear(ctx, -230, 330, 230, 400, accent.deep, accent.main, accent.main, accent.soft);
        D.extruded(ctx, '2027', 0, 440, size, { align: 'center', depth: 9, face, side: '#7A0A11' });
        ctx.font = D.font(800, size);
        ctx.textAlign = 'center';
        ctx.lineJoin = 'round';
        ctx.lineWidth = 2;
        ctx.strokeStyle = D.alpha('#FFD9CF', 0.75);
        ctx.strokeText('2027', 0, 440); // bevel edge
        ctx.restore();
        if (strokes) stroke(ctx, [-250, 494], [30, 452], [262, 462], 13, D.linear(ctx, -250, 0, 262, 0, accent.main, accent.soft));
      },
      message(ctx, { L, accent, state }) {
        const { x, y, size } = L.message;
        ['May this New Year bring', 'new hope, greater success', 'and continued growth for all.'].forEach((line, i) => {
          ctx.save();
          ctx.translate(x, y + i * size * 1.34);
          ctx.transform(1, 0, -0.18, 1, 0, 0);
          D.text(ctx, line, 0, 0, { size, weight: 600, align: 'center', color: B.navy });
          ctx.restore();
        });
        if (!state.hidden.includes('strokes')) stroke(ctx, [x - size * 4, y + size * 3.45], [x, y + size * 3.38], [x + size * 4, y + size * 3.45], 4, accent.main);
      },
      closing(ctx, { L, accent, state }) {
        const { x, y, s, plain } = L.closing;
        ctx.translate(x, y);
        ctx.scale(s, s);
        ctx.rotate(-0.07);
        const script = (value, dy, size, color) => D.text(ctx, value, 0, dy, { size, weight: 400, family: SCRIPT, align: 'center', color });
        script('Wishing You a Year Full of', 0, 39, plain ? B.navy : B.white);
        script('Happiness & Success', 66, 57, plain ? accent.main : YELLOW);
        if (state.hidden.includes('strokes')) return;
        sparks(ctx, 214, -4, 40, -Math.PI * 0.22, plain ? accent.main : YELLOW);
        stroke(ctx, [-120, 100], [60, 82], [220, 86], 7, plain ? accent.soft : YELLOW);
      },
      brand(ctx, { L, logo }) {
        D.brandStacked(ctx, logo, L.brand);
      },
      name(ctx, { L, name, id, fontStyle, nameColor, state, accent }) {
        const { x, y, w, h } = L.plate;
        ctx.translate(x, y);
        ctx.rotate(-0.055);
        const slant = h * 0.18;
        [[-1, accent.main], [1, accent.soft]].forEach(([side, color]) => {
          const cx = side * (w / 2 + h * 0.3);
          D.polygon(ctx, [[cx - h * 0.09 + slant / 2, -h * 0.3], [cx + h * 0.11 + slant / 2, -h * 0.3], [cx + h * 0.09 - slant / 2, h * 0.3], [cx - h * 0.11 - slant / 2, h * 0.3]], color);
        });
        ctx.save();
        ctx.transform(1, 0, -0.18, 1, 0, 0);
        D.shadow(ctx, D.alpha(B.navy, 0.35), h * 0.2, h * 0.06);
        ctx.fillStyle = B.navy;
        ctx.beginPath();
        D.roundRect(ctx, -w / 2, -h / 2, w, h, h * 0.13);
        ctx.fill();
        ctx.restore();
        if (!state.hidden.includes('strokes')) stroke(ctx, [-w * 0.52, h * 0.82], [0, h * 0.5], [w * 0.4, h * 0.62], h * 0.09, accent.main);

        if (name) {
          const align = state.nameAlign || 'center';
          const inner = w - h * 0.6;
          const ax = align === 'left' ? -inner / 2 : align === 'right' ? inner / 2 : 0;
          const fit = D.fitName(ctx, name, inner, h * 0.58 * Math.min(1.15, state.nameSize / 100), fontStyle);
          const leading = fit.size * 1.12;
          fit.rows.forEach((row, i) => D.text(ctx, row, ax, fit.size * 0.35 + (i - (fit.rows.length - 1) / 2) * leading, { size: fit.size, weight: fontStyle.weight, family: fontStyle.family, align, color: nameColor }));
        }
        if (id) {
          const label = `ID ${id}`;
          const size = Math.min(h * 0.29, D.sizeFor(ctx, label, w * 0.9, 700));
          const bw = D.widthOf(ctx, label, 700, size) + h * 0.4;
          const top = h * 0.72;
          ctx.fillStyle = accent.main;
          ctx.beginPath();
          D.roundRect(ctx, -bw / 2, top, bw, h * 0.48, h * 0.08);
          ctx.fill();
          D.text(ctx, label, 0, top + h * 0.24 + size * 0.36, { size, weight: 700, align: 'center', color: B.white });
        }
      },
    },
  });
})();
