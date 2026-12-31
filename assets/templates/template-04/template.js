/* Template 04: Festive Celebration. The portrait is the heart of the firework; the greeting rides on a folded ribbon. */
(() => {
  const D = Studio.draw;
  const B = Studio.BRAND;

  Studio.registerTemplate({
    id: 'festive',
    label: 'Festive celebration',
    dark: false,
    backgrounds: [
      { label: 'Warm glow', inner: '#FFFFFF', outer: '#FDDDD3' },
      { label: 'White', inner: '#FFFFFF', outer: '#FFFFFF' },
      { label: 'Cool gray', inner: '#FFFFFF', outer: '#E2E6EC' },
    ],
    nameColors: [B.navy, B.deep, B.red],
    badge: { fill: B.red, text: B.white },
    decor: { fireworks: 'Fireworks', ribbons: 'Ribbons', shapes: 'Confetti' },
    order: ['background', 'shapes', 'fireworks', 'streamers', 'year', 'photo', 'ribbons', 'greeting', 'brand', 'name'],
    layouts: {
      square: {
        brand: { x: 540, y: 44, h: 62, align: 'center' }, photo: { x: 540, y: 384, r: 174 }, burst: 325,
        fireworks: [[118, 236, 88], [962, 250, 94]], year: { x: 540, y: 806, w: 640 },
        greeting: { x: 540, y: 824, w: 620, h: 88, size: 58 }, name: { x: 160, y: 894, w: 760, size: 54, align: 'center' },
        streamers: [[[-40, 720], [90, 560], [110, 900], [190, 1120]], [[1120, 700], [990, 540], [980, 900], [890, 1120]]],
      },
      story: {
        brand: { x: 540, y: 190, h: 80, align: 'center' }, photo: { x: 540, y: 740, r: 280 }, burst: 505,
        fireworks: [[118, 400, 92], [962, 386, 98]], year: { x: 540, y: 1410, w: 860 },
        greeting: { x: 540, y: 1442, w: 720, h: 116, size: 78 }, name: { x: 100, y: 1550, w: 880, size: 72, align: 'center' },
        streamers: [[[-40, 1180], [120, 960], [110, 1500], [200, 1960]], [[1120, 1160], [960, 940], [970, 1500], [880, 1960]]],
      },
      cover: {
        brand: { x: 90, y: 48, h: 62, align: 'left' }, photo: { x: 1250, y: 312, r: 178 }, burst: 330,
        fireworks: [[880, 128, 78], [1570, 505, 74]], year: { x: 440, y: 392, w: 620 },
        greeting: { x: 440, y: 404, w: 580, h: 80, size: 54 }, name: { x: 90, y: 470, w: 700, size: 46, align: 'center' },
        streamers: [],
      },
      portrait: {
        brand: { x: 540, y: 60, h: 72, align: 'center' }, photo: { x: 540, y: 486, r: 222 }, burst: 415,
        fireworks: [[112, 262, 86], [968, 272, 92]], year: { x: 540, y: 1016, w: 760 },
        greeting: { x: 540, y: 1038, w: 700, h: 100, size: 67 }, name: { x: 120, y: 1122, w: 840, size: 62, align: 'center' },
        streamers: [[[-40, 880], [90, 700], [110, 1100], [190, 1400]], [[1120, 860], [990, 680], [980, 1100], [890, 1400]]],
      },
    },
    layers: {
      background(ctx, { W, H, L, background }) {
        ctx.fillStyle = D.radial(ctx, L.photo.x, L.photo.y, Math.max(W, H) * 0.8, background.inner, background.inner, background.outer);
        ctx.fillRect(0, 0, W, H);
      },
      shapes(ctx, { W, H, L, accent }) {
        const next = D.random(41);
        const colors = [accent.main, accent.soft, B.navy, accent.deep];
        for (let i = 0; i < 110; i += 1) {
          const [x, y, a, s] = [next() * W, next() * H * 0.98, next() * Math.PI, 9 + next() * 9];
          const near = (cx, cy, r) => Math.hypot(x - cx, y - cy) < r;
          const inMargin = x < W * 0.13 || x > W * 0.87 || y < L.photo.y;
          const onBrand = y < L.brand.y + L.brand.h + 24;
          const onYear = Math.abs(x - L.year.x) < L.year.w * 0.56 && y > L.year.y - L.year.w * 0.36;
          if (!inMargin || onBrand || onYear || near(L.photo.x, L.photo.y, L.burst + 20) || L.fireworks.some(([fx, fy, r]) => near(fx, fy, r * 1.25))) continue;
          ctx.save();
          ctx.translate(x, y);
          ctx.rotate(a);
          ctx.fillStyle = colors[i % 4];
          if (i % 3) ctx.fillRect(-s, -s * 0.32, s * 2, s * 0.64);
          else { ctx.beginPath(); ctx.arc(0, 0, s * 0.5, 0, D.TAU); ctx.fill(); }
          ctx.restore();
        }
      },
      fireworks(ctx, { L, accent }) {
        const { x, y, r } = L.photo;
        const ceiling = L.brand.align === 'center' ? L.brand.y + L.brand.h + 40 : -Infinity;
        D.firework(ctx, x, y, L.burst * 0.82, { color: accent.soft, tip: accent.main, rays: 72, inner: (r * 1.12) / (L.burst * 0.82), width: 3, seed: 3, ceiling });
        D.firework(ctx, x, y, L.burst, { color: accent.main, tip: accent.deep, rays: 36, inner: (r * 1.15) / L.burst, width: 3.4, seed: 9, ceiling });
        L.fireworks.forEach(([fx, fy, fr], i) => D.firework(ctx, fx, fy, fr, { color: i ? accent.soft : accent.main, tip: accent.deep, rays: 26, width: 2.6, seed: 21 + i }));
      },
      streamers(ctx, { L, W, H, state, accent }) {
        if (state.hidden.includes('ribbons')) return;
        L.streamers.forEach((curve, i) => D.ribbon(ctx, curve, {
          width: Math.min(W, H) * 0.045, turns: 4, phase: 0.5 + i,
          front: i ? [accent.soft, accent.main] : [accent.main, accent.deep], back: ['#FBC4B5', accent.soft],
        }));
      },
      year(ctx, { L, accent }) {
        const size = D.sizeFor(ctx, '2027', L.year.w, 800);
        const face = D.linear(ctx, 0, L.year.y - size * 0.72, 0, L.year.y, accent.soft, accent.main, accent.deep);
        ctx.save();
        ctx.lineJoin = 'round';
        ctx.lineWidth = size * 0.06;
        ctx.strokeStyle = B.white;
        ctx.font = D.font(800, size);
        ctx.textAlign = 'center';
        D.shadow(ctx, D.alpha(B.deep, 0.28), size * 0.08, size * 0.03);
        ctx.strokeText('2027', L.year.x, L.year.y);
        ctx.restore();
        D.text(ctx, '2027', L.year.x, L.year.y, { size, align: 'center', color: face });
      },
      ribbons(ctx, { L, accent }) {
        const { x, y, w, h } = L.greeting;
        D.banner(ctx, x, y, w, h, { face: D.linear(ctx, x - w / 2, 0, x + w / 2, 0, B.deep, B.red, B.deep), fold: B.navy, tail: accent.id === 'deep' ? B.red : accent.deep });
      },
      greeting(ctx, { L, state }) {
        const { x, y, size } = L.greeting;
        const plain = state.hidden.includes('ribbons');
        D.text(ctx, 'Happy New Year', x, y + size * (plain ? 0.72 : 0.35), { size, align: 'center', color: plain ? B.navy : B.white });
      },
    },
  });
})();
