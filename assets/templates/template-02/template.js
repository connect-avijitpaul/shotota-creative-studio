/* Template 02: Modern Red. The employee's portrait stands in for the zero of 2027. */
(() => {
  const D = Studio.draw;
  const B = Studio.BRAND;

  Studio.registerTemplate({
    id: 'modern-red',
    label: 'Modern red',
    dark: true,
    backgrounds: [
      { label: 'Brand gradient', stops: [B.deep, B.red, B.coral] },
      { label: 'Solid red', stops: [B.red, B.red] },
      { label: 'Deep red', stops: ['#8E0D15', B.deep, B.deep] },
    ],
    nameColors: [B.white, '#FFE1D9', B.navy],
    badge: { fill: B.white, text: B.deep },
    decor: { shapes: 'Angled planes', fireworks: 'Fireworks', ribbons: 'Ribbon' },
    layouts: {
      square: {
        brand: { x: 64, y: 52, h: 72 }, digit: 452, photo: { x: 562, y: 334, r: 160 },
        digits: [['2', 208, 494], ['2', 208, 850], ['7', 562, 850]],
        greeting: { x: 772, y: 646, size: 84 }, name: { x: 64, y: 896, w: 920, size: 56, align: 'left' },
        firework: [[905, 330, 128]], ribbon: [[700, 1130], [820, 860], [980, 1090], [1130, 840]],
      },
      story: {
        brand: { x: 80, y: 190, h: 88 }, digit: 640, photo: { x: 778, y: 640, r: 228 },
        digits: [['2', 280, 868], ['2', 280, 1374], ['7', 790, 1374]],
        greeting: { x: 80, y: 1530, size: 110, oneLine: true }, name: { x: 80, y: 1610, w: 920, size: 74, align: 'left' },
        firework: [[930, 350, 100]], ribbon: [[560, 1980], [740, 1640], [940, 1930], [1140, 1620]],
      },
      cover: {
        brand: { x: 90, y: 46, h: 66 }, digit: 372, photo: { x: 492, y: 308, r: 134 },
        digits: [['2', 208, 440], ['2', 778, 440], ['7', 1030, 440]],
        greeting: { x: 1220, y: 242, size: 84 }, name: { x: 90, y: 476, w: 1000, size: 48, align: 'left' },
        firework: [[1530, 122, 82]], ribbon: [[1300, 700], [1420, 500], [1540, 690], [1720, 460]],
      },
      portrait: {
        brand: { x: 68, y: 62, h: 78 }, digit: 560, photo: { x: 690, y: 412, r: 198 },
        digits: [['2', 246, 610], ['2', 246, 1050], ['7', 690, 1050]],
        greeting: { x: 924, y: 1050, size: 118, vertical: true }, name: { x: 68, y: 1120, w: 920, size: 64, align: 'left' },
        firework: [[965, 175, 78]], ribbon: [[640, 1410], [780, 1120], [960, 1380], [1140, 1090]],
      },
    },
    layers: {
      background(ctx, { W, H, background }) {
        ctx.fillStyle = D.linear(ctx, 0, 0, W, H, ...background.stops);
        ctx.fillRect(0, 0, W, H);
      },
      shapes(ctx, { W, H, accent }) {
        const s = Math.max(W, H);
        D.polygon(ctx, [[W * 0.52, 0], [W, 0], [W, H * 0.62]], D.alpha(accent.soft, 0.34));
        D.polygon(ctx, [[W * 0.74, 0], [W, 0], [W, H * 0.34]], D.alpha(B.white, 0.1));
        D.polygon(ctx, [[0, H * 0.46], [0, H], [W * 0.6, H]], D.alpha(accent.deep, 0.42));
        D.polygon(ctx, [[0, H * 0.78], [0, H], [W * 0.3, H]], D.alpha(B.navy, 0.2));
        ctx.strokeStyle = D.alpha(B.white, 0.2);
        ctx.lineWidth = 2;
        [0, 1, 2].forEach((i) => {
          ctx.beginPath();
          ctx.moveTo(W * 0.52 - s * 0.022 * (i + 1), 0);
          ctx.lineTo(W, H * 0.62 + s * 0.022 * (i + 1) * (H * 0.62) / (W * 0.48));
          ctx.stroke();
        });
      },
      fireworks(ctx, { L }) {
        L.firework.forEach(([x, y, r]) => D.firework(ctx, x, y, r, { color: '#FFFFFF', rays: 28, width: r * 0.018, seed: 5 }));
      },
      ribbons(ctx, { L, W }) {
        D.ribbon(ctx, L.ribbon, { width: W * 0.045, turns: 3, phase: 0.5, front: ['#FFFFFF', '#E9C9C6'], back: [B.navy, '#26344F'] });
      },
      year(ctx, { L }) {
        ctx.save();
        D.shadow(ctx, D.alpha(B.navy, 0.28), L.digit * 0.06, L.digit * 0.025);
        L.digits.forEach(([digit, x, y]) => D.text(ctx, digit, x, y, { size: L.digit, align: 'center', color: B.white }));
        ctx.restore();
      },
      greeting(ctx, { L }) {
        const { x, y, size, oneLine, vertical } = L.greeting;
        const style = { size, color: B.white };
        if (vertical) {
          ctx.translate(x, y);
          ctx.rotate(-Math.PI / 2);
          D.text(ctx, 'Happy New Year', 0, size * 0.72, { ...style, size: Math.min(size, D.sizeFor(ctx, 'Happy New Year', 720, 800)) });
        } else D.lines(ctx, oneLine ? ['Happy New Year'] : ['Happy', 'New', 'Year'], x, y, size * 1.18, style);
      },
    },
  });
})();
