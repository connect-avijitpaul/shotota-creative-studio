/* Canvas drawing primitives shared by all templates. No image assets are used apart from the logo and photo. */
Studio.draw = (() => {
  const B = Studio.BRAND;
  const TAU = Math.PI * 2;
  const DISPLAY = 'Plus Jakarta Sans';

  const alpha = (hex, a) => {
    const n = parseInt(hex.slice(1), 16);
    return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`;
  };
  const font = (weight, size, family = DISPLAY) => `${weight} ${size}px "${family}", "Noto Sans Bengali", sans-serif`;

  /* Fixed sequence, so preview and export always match. */
  const random = (seed) => () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };

  function linear(ctx, x0, y0, x1, y1, ...colors) {
    const g = ctx.createLinearGradient(x0, y0, x1, y1);
    colors.forEach((c, i) => g.addColorStop(i / (colors.length - 1), c));
    return g;
  }

  function radial(ctx, x, y, r, ...colors) {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    colors.forEach((c, i) => g.addColorStop(i / (colors.length - 1), c));
    return g;
  }

  /* Canvas shadows ignore the current transform, so scale them by hand for thumbnails. */
  function shadow(ctx, color, blur, dy = 0) {
    const { a, b } = ctx.getTransform();
    const k = Math.hypot(a, b);
    ctx.shadowColor = color;
    ctx.shadowBlur = blur * k;
    ctx.shadowOffsetY = dy * k;
  }

  function polygon(ctx, points, fill) {
    ctx.beginPath();
    points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
  }

  function ring(ctx, x, y, r, width, stroke, from = 0, to = TAU) {
    ctx.beginPath();
    ctx.arc(x, y, r, from, to);
    ctx.lineWidth = width;
    ctx.strokeStyle = stroke;
    ctx.stroke();
  }

  function text(ctx, value, x, y, { size, weight = 800, family, align = 'left', color = B.navy }) {
    ctx.font = font(weight, size, family);
    ctx.textAlign = align;
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = color;
    ctx.fillText(value, x, y);
  }

  const lines = (ctx, list, x, y, leading, style) => list.forEach((line, i) => text(ctx, line, x, y + i * leading, style));

  function widthOf(ctx, value, weight, size, family) {
    ctx.font = font(weight, size, family);
    return ctx.measureText(value).width;
  }

  /* Font size at which the text is exactly `width` wide. */
  const sizeFor = (ctx, value, width, weight, family) => (100 * width) / widthOf(ctx, value, weight, 100, family);

  /* Solid lettering: the side is stacked behind the face. */
  function extruded(ctx, value, x, y, size, { align = 'left', depth, face, side, weight = 800 }) {
    ctx.save();
    ctx.lineJoin = 'round';
    shadow(ctx, alpha(B.navy, 0.22), depth * 1.6, depth * 0.7);
    text(ctx, value, x + depth, y + depth, { size, weight, align, color: side });
    ctx.shadowColor = 'transparent';
    for (let d = depth; d > 0; d -= 1) text(ctx, value, x + d, y + d, { size, weight, align, color: side });
    text(ctx, value, x, y, { size, weight, align, color: face });
    ctx.restore();
  }

  function firework(ctx, x, y, r, { color, tip = color, rays = 24, inner = 0.28, width = 2.5, seed = 7, ceiling = -Infinity }) {
    const next = random(seed);
    ctx.save();
    ctx.translate(x, y);
    ctx.lineCap = 'round';
    for (let i = 0; i < rays; i += 1) {
      const a = (i / rays) * TAU - Math.PI / 2;
      const from = r * inner;
      const [c, s] = [Math.cos(a), Math.sin(a)];
      // Rays that would cross the ceiling (the company lockup) are shortened to stay below it.
      const room = s < 0 ? (y - ceiling) / -s : Infinity;
      const reach = Math.min(r, room) * (i % 2 ? 0.74 : 1) * (0.94 + next() * 0.06);
      if (reach <= from) { continue; }
      ctx.beginPath();
      ctx.moveTo(c * from, s * from);
      ctx.lineTo(c * reach, s * reach);
      ctx.lineWidth = width;
      ctx.strokeStyle = linear(ctx, c * from, s * from, c * reach, s * reach, alpha(color, 0), color);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(c * (reach + width * 4), s * (reach + width * 4), width * (i % 2 ? 1.1 : 1.7), 0, TAU);
      ctx.fillStyle = i % 2 ? color : tip;
      ctx.fill();
    }
    ctx.restore();
  }

  /* A strip that turns over along a cubic curve [p0, p1, p2, p3]. Front and back get different colours. */
  function ribbon(ctx, [p0, p1, p2, p3], { width, turns = 2, phase = 0.6, front, back }) {
    const STEPS = 180;
    const at = (t, i) => {
      const u = 1 - t;
      return u * u * u * p0[i] + 3 * u * u * t * p1[i] + 3 * u * t * t * p2[i] + t * t * t * p3[i];
    };
    const pieces = [];
    let piece = null;
    for (let i = 0; i <= STEPS; i += 1) {
      const t = i / STEPS;
      const angle = phase + t * turns * Math.PI;
      const half = (width / 2) * Math.sin(angle);
      const lean = width * 0.3 * Math.cos(angle);
      const isFront = half >= 0;
      const point = { x: at(t, 0), y: at(t, 1), half, lean };
      if (!piece || piece.isFront !== isFront) {
        if (piece) piece.points.push(point);
        piece = { isFront, points: piece ? [piece.points[piece.points.length - 2], point] : [point] };
        pieces.push(piece);
      } else piece.points.push(point);
    }
    pieces.sort((a, b) => a.isFront - b.isFront).forEach(({ isFront, points }) => {
      const first = points[0];
      const last = points[points.length - 1];
      const [c0, c1] = isFront ? front : back;
      ctx.beginPath();
      points.forEach((p) => ctx.lineTo(p.x + p.lean, p.y - p.half));
      points.slice().reverse().forEach((p) => ctx.lineTo(p.x - p.lean, p.y + p.half));
      ctx.closePath();
      ctx.fillStyle = linear(ctx, first.x, first.y, last.x + 0.01, last.y, c1, c0, c1);
      ctx.fill();
    });
  }

  /* Folded banner with swallow tails, centred on x and y. */
  function banner(ctx, x, y, w, h, { face, fold, tail }) {
    const half = w / 2;
    const drop = h * 0.24;
    const reach = h * 1.05;
    [-1, 1].forEach((s) => {
      const edge = x + s * half;
      polygon(ctx, [
        [edge - s * h * 0.55, y - h / 2 + drop], [edge + s * reach, y - h / 2 + drop],
        [edge + s * (reach - h * 0.38), y + drop], [edge + s * reach, y + h / 2 + drop],
        [edge - s * h * 0.55, y + h / 2 + drop],
      ], tail);
      polygon(ctx, [[edge, y + h / 2], [edge - s * h * 0.55, y + h / 2], [edge - s * h * 0.55, y + h / 2 + drop]], fold);
    });
    ctx.fillStyle = face;
    ctx.fillRect(x - half, y - h / 2, w, h);
  }

  /* Five circular frame styles. r is the photo radius; frames sit on its edge and grow outwards. */
  const frames = {
    double(ctx, x, y, r) {
      ring(ctx, x, y, r * 1.05, r * 0.13, B.white);
      ring(ctx, x, y, r * 1.012, r * 0.03, B.deep);
      ring(ctx, x, y, r * 1.085, r * 0.05, B.red);
    },
    gradient(ctx, x, y, r) {
      ring(ctx, x, y, r * 1.055, r * 0.12, linear(ctx, x - r, y - r, x + r, y + r, B.deep, B.red, B.white, B.red, B.deep));
      ring(ctx, x, y, r * 1.005, r * 0.018, B.white);
      ring(ctx, x, y, r * 1.115, r * 0.014, B.red);
    },
    corporate(ctx, x, y, r) {
      ring(ctx, x, y, r * 1.06, r * 0.15, B.white);
      ring(ctx, x, y, r * 1.02, r * 0.05, B.navy);
      ring(ctx, x, y, r * 1.095, r * 0.05, B.navy, Math.PI * 0.8, Math.PI * 1.7);
      ring(ctx, x, y, r * 1.095, r * 0.05, B.red, Math.PI * 1.74, Math.PI * 2.76);
    },
    white(ctx, x, y, r) {
      ctx.save();
      shadow(ctx, alpha(B.navy, 0.3), r * 0.12, r * 0.03);
      ring(ctx, x, y, r * 1.03, r * 0.07, B.white);
      ctx.restore();
      ring(ctx, x, y, r * 1.03, r * 0.07, B.white);
    },
    glow(ctx, x, y, r) {
      ctx.save();
      shadow(ctx, B.red, r * 0.24);
      ring(ctx, x, y, r * 1.05, r * 0.04, B.red);
      ring(ctx, x, y, r * 1.05, r * 0.04, B.red);
      ctx.restore();
      ring(ctx, x, y, r * 1.015, r * 0.035, B.white);
      ring(ctx, x, y, r * 1.05, r * 0.045, B.red);
    },
  };

  /* Locked company lockup: logo, name, tagline. The logo keeps its own colours and proportions. */
  function brand(ctx, logo, { x, y, h, align = 'left' }, dark) {
    const ratio = (logo.naturalWidth || logo.width) / (logo.naturalHeight || logo.height);
    const logoW = Math.min(h * 1.28 * ratio, h * 3);
    const logoH = logoW / ratio;
    const gap = h * 0.24;
    const nameSize = h * 0.36;
    const nameW = widthOf(ctx, B.name, 800, nameSize);
    const total = logoW + gap + nameW;
    const left = align === 'center' ? x - total / 2 : align === 'right' ? x - total : x;
    if (dark) {
      // A white plate keeps the logo legible without recolouring it.
      const pad = h * 0.05;
      ctx.fillStyle = B.white;
      ctx.beginPath();
      if (B.logoIsRound) ctx.arc(left + logoW / 2, y + h / 2, logoW / 2 + pad, 0, TAU);
      else ctx.rect(left - pad, y + (h - logoH) / 2 - pad, logoW + pad * 2, logoH + pad * 2);
      ctx.fill();
    }
    ctx.drawImage(logo, left, y + (h - logoH) / 2, logoW, logoH);
    const tx = left + logoW + gap;
    text(ctx, B.name, tx, y + h * 0.45, { size: nameSize, color: dark ? B.white : B.navy });
    text(ctx, B.tagline, tx, y + h * 0.86, { size: h * 0.27, weight: 500, color: dark ? alpha(B.white, 0.86) : alpha(B.navy, 0.78) });
  }

  /* Older Safari has no ctx.roundRect. */
  function roundRect(ctx, x, y, w, h, r) {
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  /* Second approved lockup: logo, rule, and the company name on two lines in red and navy. */
  function brandStacked(ctx, logo, { x, y, h }) {
    const w = Math.min(h * (logo.naturalWidth / logo.naturalHeight), h * 2);
    const logoH = w * (logo.naturalHeight / logo.naturalWidth);
    ctx.drawImage(logo, x, y + (h - logoH) / 2, w, logoH);
    ctx.fillStyle = B.navy;
    ctx.fillRect(x + w + h * 0.17, y + h * 0.06, h * 0.022, h * 0.88);
    const [first, second] = [B.name.slice(0, B.name.lastIndexOf(' ')), B.name.slice(B.name.lastIndexOf(' ') + 1)];
    const tx = x + w + h * 0.36;
    text(ctx, first, tx, y + h * 0.46, { size: h * 0.35, color: B.deep });
    text(ctx, second, tx, y + h * 0.82, { size: h * 0.35, color: B.navy });
  }

  /* Shrinks a long name to its column, then breaks it over two lines rather than letting it get tiny. */
  function fitName(ctx, value, maxWidth, size, { weight, family }) {
    const oneLine = Math.min(size, sizeFor(ctx, value, maxWidth, weight, family));
    const words = value.split(' ');
    if (oneLine >= size * 0.66 || words.length < 2) return { rows: [value], size: oneLine };
    let best = null;
    for (let i = 1; i < words.length; i += 1) {
      const rows = [words.slice(0, i).join(' '), words.slice(i).join(' ')];
      const fit = Math.min(size * 0.66, ...rows.map((row) => sizeFor(ctx, row, maxWidth, weight, family)));
      if (!best || fit > best.size) best = { rows, size: fit };
    }
    return best;
  }

  function nameBlock(ctx, { x, y, w, size, align }, { name, id, fontStyle, color, muted, badge, scale }) {
    const ax = align === 'center' ? x + w / 2 : align === 'right' ? x + w : x;
    const small = size * 0.42;
    text(ctx, 'Warm wishes from', ax, y + small, { size: small, weight: 500, align, color: muted });

    const fit = fitName(ctx, name, w, size * scale, fontStyle);
    const leading = fit.size * 1.16;
    let baseline = y + small + size * (fit.rows.length > 1 ? 0.86 : 1.18);
    fit.rows.forEach((row, i) => {
      text(ctx, row, ax, baseline + i * leading, { size: fit.size, weight: fontStyle.weight, family: fontStyle.family, align, color });
    });
    baseline += (fit.rows.length - 1) * leading;

    if (!id) return;
    const label = `ID ${id}`;
    const idSize = Math.min(size * 0.4, sizeFor(ctx, label, w - size * 0.6, 700));
    const bw = widthOf(ctx, label, 700, idSize) + size * 0.5;
    const bh = size * 0.66;
    const bx = align === 'center' ? ax - bw / 2 : align === 'right' ? ax - bw : ax;
    const by = baseline + size * 0.36;
    ctx.fillStyle = badge.fill;
    ctx.beginPath();
    ctx.rect(bx, by, bw, bh);
    ctx.fill();
    text(ctx, label, bx + bw / 2, by + bh / 2 + idSize * 0.36, { size: idSize, weight: 700, align: 'center', color: badge.text });
  }

  function silhouette(ctx, x, y, r) {
    ctx.fillStyle = linear(ctx, x, y - r, x, y + r, '#EEF0F4', '#DCE0E7');
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
    ctx.fillStyle = '#B4BCC9';
    ctx.beginPath();
    ctx.arc(x, y - r * 0.2, r * 0.34, 0, TAU);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(x, y + r * 0.92, r * 0.66, r * 0.64, 0, 0, TAU);
    ctx.fill();
  }

  return {
    TAU, alpha, font, random, linear, radial, shadow, polygon, ring, text, lines, sizeFor, widthOf,
    extruded, firework, ribbon, banner, frames, brand, brandStacked, roundRect, fitName, nameBlock, silhouette,
  };
})();
