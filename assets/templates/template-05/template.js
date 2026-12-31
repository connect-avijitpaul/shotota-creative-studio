/* Template 05: Navy Luxury. Stage light falls on the portrait against deep navy. */
(() => {
  const D = Studio.draw;
  const B = Studio.BRAND;

  Studio.registerTemplate({
    id: 'navy',
    label: 'Navy luxury',
    dark: true,
    backgrounds: [
      { label: 'Navy', from: B.navy, to: '#0A101C' },
      { label: 'Lifted navy', from: '#24324F', to: B.navy },
      { label: 'Navy to red', from: B.navy, to: '#5E0D16' },
    ],
    nameColors: [B.white, '#FFD9CF', B.coral],
    badge: { fill: B.red, text: B.white },
    decor: { shapes: 'Stage light', fireworks: 'Fireworks', ribbons: 'Ribbon' },
    layouts: {
      square: {
        brand: { x: 64, y: 56, h: 72 }, photo: { x: 748, y: 640, r: 262 }, year: { x: 58, y: 402, w: 640 },
        greeting: { x: 64, y: 540, size: 80, lines: ['Happy', 'New Year'] }, name: { x: 64, y: 822, w: 470, size: 56, align: 'left' },
        firework: [[930, 240, 118]], ribbon: [[360, 1130], [560, 900], [840, 1130], [1140, 890]],
      },
      story: {
        brand: { x: 80, y: 190, h: 88 }, photo: { x: 620, y: 1172, r: 334 }, year: { x: 72, y: 640, w: 900 },
        greeting: { x: 80, y: 742, size: 90, lines: ['Happy New Year'] },
        name: { x: 80, y: 1570, w: 920, size: 76, align: 'left' },
        firework: [[165, 960, 105]], ribbon: [[-40, 1530], [330, 1360], [680, 1640], [1130, 1380]],
      },
      cover: {
        brand: { x: 660, y: 50, h: 66 }, photo: { x: 330, y: 312, r: 224 }, year: { x: 654, y: 370, w: 590 },
        greeting: { x: 1290, y: 212, size: 74, lines: ['Happy', 'New', 'Year'] }, name: { x: 660, y: 430, w: 860, size: 52, align: 'left' },
        firework: [[1540, 480, 96]], ribbon: [[-40, 560], [180, 470], [380, 680], [640, 540]],
      },
      portrait: {
        brand: { x: 68, y: 64, h: 78 }, photo: { x: 735, y: 806, r: 284 }, year: { x: 62, y: 482, w: 790 },
        greeting: { x: 68, y: 620, size: 70, lines: ['Happy', 'New Year'] }, name: { x: 68, y: 1120, w: 900, size: 64, align: 'left' },
        firework: [[960, 300, 110]], ribbon: [[-40, 1000], [280, 860], [620, 1190], [1130, 1010]],
      },
    },
    layers: {
      background(ctx, { W, H, background }) {
        ctx.fillStyle = D.linear(ctx, 0, 0, W * 0.4, H, background.from, background.to);
        ctx.fillRect(0, 0, W, H);
      },
      shapes(ctx, { W, H, L, accent }) {
        const { x, y, r } = L.photo;
        const top = -H * 0.1;
        [[-1.5, 0.75, 0.1], [-0.55, 1.1, 0.13], [0.7, 0.8, 0.1]].forEach(([shift, spread, strength]) => {
          const cx = x + shift * r;
          D.polygon(ctx, [[x + shift * r * 0.3 - r * 0.08, top], [x + shift * r * 0.3 + r * 0.08, top], [cx + r * spread, H], [cx - r * spread, H]],
            D.linear(ctx, 0, 0, 0, H, D.alpha(B.white, strength), D.alpha(B.white, 0)));
        });
        ctx.fillStyle = D.radial(ctx, x, y, r * 1.9, D.alpha(accent.main, 0.5), D.alpha(accent.main, 0.16), D.alpha(accent.main, 0));
        ctx.fillRect(0, 0, W, H);
        [1.24, 1.42, 1.64].forEach((k, i) => D.ring(ctx, x, y, r * k, 2, D.alpha(B.white, 0.26 - i * 0.07)));
      },
      fireworks(ctx, { L, accent }) {
        L.firework.forEach(([x, y, r]) => D.firework(ctx, x, y, r, { color: accent.soft, tip: '#FFFFFF', rays: 26, width: r * 0.018, seed: 17 }));
      },
      ribbons(ctx, { L, W, accent }) {
        D.ribbon(ctx, L.ribbon, { width: W * 0.04, turns: 3, phase: 0.6, front: [accent.main, accent.deep], back: ['#FFFFFF', '#C9CFDA'] });
      },
      year(ctx, { L }) {
        const size = D.sizeFor(ctx, '2027', L.year.w, 800);
        const face = D.linear(ctx, 0, L.year.y - size * 0.72, 0, L.year.y, '#FFFFFF', '#FFFFFF', '#AEB7C6', '#E9ECF1');
        D.shadow(ctx, 'rgba(0,0,0,0.45)', size * 0.1, size * 0.04);
        D.text(ctx, '2027', L.year.x, L.year.y, { size, color: face });
      },
      greeting(ctx, { L }) {
        const { x, y, size, lines } = L.greeting;
        D.lines(ctx, lines, x, y, size * 1.14, { size, weight: 600, color: B.white });
      },
    },
  });
})();
