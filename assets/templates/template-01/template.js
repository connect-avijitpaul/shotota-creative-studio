/* Template 01: Premium Corporate. White page, navy and red diagonals, solid 3D year. */
(() => {
  const D = Studio.draw;
  const B = Studio.BRAND;

  /* Band running from x on the top edge down to the right edge, which it meets at y = reach. */
  const band = (ctx, { x, reach }, W, H, offset, width, fill) => {
    const lean = ((W - x) / reach) * H;
    D.polygon(ctx, [[x + offset, 0], [x + offset + width, 0], [x + offset + width + lean, H], [x + offset + lean, H]], fill);
  };

  Studio.registerTemplate({
    id: 'corporate',
    label: 'Premium corporate',
    dark: false,
    backgrounds: [
      { label: 'White', from: '#FFFFFF', to: '#FFFFFF' },
      { label: 'Soft gray', from: '#F5F6F8', to: '#F5F6F8' },
      { label: 'White to gray', from: '#FFFFFF', to: '#E6E9EE' },
    ],
    nameColors: [B.navy, B.red, B.deep],
    badge: { fill: B.navy, text: B.white },
    decor: { shapes: 'Diagonal bands', fireworks: 'Fireworks', ribbons: 'Ribbon' },
    layouts: {
      square: {
        brand: { x: 64, y: 58, h: 70 }, photo: { x: 784, y: 366, r: 212 },
        greeting: { x: 64, y: 372, size: 92 }, year: { x: 60, y: 838, w: 930 },
        name: { x: 64, y: 888, w: 740, size: 60, align: 'left' },
        band: { x: 690, reach: 540 }, firework: [[455, 240, 72], [955, 955, 78]],
        ribbon: [[-40, 570], [280, 430], [560, 710], [1120, 530]],
      },
      story: {
        brand: { x: 80, y: 196, h: 84 }, photo: { x: 655, y: 700, r: 318 },
        greeting: { x: 80, y: 1168, size: 118 }, year: { x: 74, y: 1590, w: 915 },
        name: { x: 80, y: 1655, w: 920, size: 72, align: 'left' },
        band: { x: 720, reach: 900 }, firework: [[205, 450, 115], [905, 1185, 100]],
        ribbon: [[-40, 1030], [300, 820], [640, 1230], [1120, 950]],
      },
      cover: {
        brand: { x: 90, y: 48, h: 64 }, photo: { x: 1330, y: 306, r: 212 },
        greeting: { x: 90, y: 204, size: 60, oneLine: true }, year: { x: 86, y: 432, w: 700 },
        name: { x: 90, y: 466, w: 800, size: 46, align: 'left' },
        band: { x: 1120, reach: 1010 }, firework: [[905, 140, 82], [1560, 505, 74]],
        ribbon: [[850, 500], [1010, 330], [1150, 650], [1700, 440]],
      },
      portrait: {
        brand: { x: 68, y: 66, h: 74 }, photo: { x: 735, y: 424, r: 252 },
        greeting: { x: 68, y: 796, size: 98, oneLine: true }, year: { x: 64, y: 1110, w: 930 },
        name: { x: 68, y: 1160, w: 780, size: 62, align: 'left' },
        band: { x: 730, reach: 660 }, firework: [[245, 380, 115], [960, 1225, 78]],
        ribbon: [[-40, 660], [260, 480], [600, 830], [1120, 610]],
      },
    },
    layers: {
      background(ctx, { W, H, background }) {
        ctx.fillStyle = D.linear(ctx, 0, 0, 0, H, background.from, background.to);
        ctx.fillRect(0, 0, W, H);
      },
      fireworks(ctx, { L, accent }) {
        L.firework.forEach(([x, y, r], i) => D.firework(ctx, x, y, r, { color: i ? accent.soft : accent.main, tip: B.navy, rays: 20, width: r * 0.02, seed: 11 + i }));
      },
      shapes(ctx, { W, H, L, accent }) {
        const u = W * 0.02;
        const { x, reach } = L.band;
        band(ctx, L.band, W, H, 0, W, D.linear(ctx, x, 0, W, reach, B.navy, '#1D2A44'));
        for (let i = 1; i < 7; i += 1) band(ctx, L.band, W, H, u * 3.2 * i, u * 0.09, D.alpha(B.white, 0.13));
        band(ctx, L.band, W, H, -u * 3, u * 2.1, accent.main);
        band(ctx, L.band, W, H, -u * 4.4, u * 0.5, accent.soft);
        ctx.fillStyle = D.linear(ctx, 0, 0, W, 0, B.deep, B.red, B.coral);
        ctx.fillRect(0, H - 14, W, 14);
      },
      ribbons(ctx, { L, W, accent }) {
        D.ribbon(ctx, L.ribbon, { width: W * 0.05, turns: 3, phase: 0.7, front: [accent.main, accent.deep], back: [B.navy, '#26344F'] });
      },
      year(ctx, { L, accent }) {
        const size = D.sizeFor(ctx, '2027', L.year.w, 800);
        const face = D.linear(ctx, 0, L.year.y - size * 0.72, 0, L.year.y, accent.main, accent.main, accent.deep);
        D.extruded(ctx, '2027', L.year.x, L.year.y, size, { depth: Math.round(size * 0.045), face, side: B.navy });
      },
      greeting(ctx, { L }) {
        const { x, y, size, oneLine } = L.greeting;
        D.lines(ctx, oneLine ? ['Happy New Year'] : ['Happy', 'New Year'], x, y, size * 1.04, { size, color: B.navy });
      },
    },
  });
})();
