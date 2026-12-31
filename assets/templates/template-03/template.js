/* Template 03: Elegant Minimal. Thin numerals open around the portrait; everything else is space. */
(() => {
  const D = Studio.draw;
  const B = Studio.BRAND;

  Studio.registerTemplate({
    id: 'minimal',
    label: 'Elegant minimal',
    dark: false,
    backgrounds: [
      { label: 'White', color: '#FFFFFF' },
      { label: 'Soft gray', color: '#F5F6F8' },
      { label: 'Blush', color: '#FEF4F1' },
    ],
    nameColors: [B.navy, B.red, B.deep],
    badge: { fill: B.deep, text: B.white },
    decor: { shapes: 'Fine arcs', ribbons: 'Slim ribbon' },
    layouts: {
      square: {
        photo: { x: 540, y: 318, r: 180 }, digit: 228, digits: [['20', 168, 400], ['27', 902, 400]],
        greeting: { x: 540, y: 688, size: 88 }, name: { x: 140, y: 740, w: 800, size: 58, align: 'center' },
        brand: { x: 540, y: 960, h: 60, align: 'center' }, ribbon: [[-30, 590], [330, 500], [700, 640], [1110, 520]],
      },
      story: {
        photo: { x: 540, y: 800, r: 272 }, digit: 430, digits: [['20', 330, 470], ['27', 760, 1440]],
        greeting: { x: 540, y: 1548, size: 92 }, name: { x: 100, y: 1590, w: 880, size: 62, align: 'center' },
        brand: { x: 540, y: 1800, h: 66, align: 'center' }, ribbon: [[-30, 1230], [300, 1080], [760, 1310], [1110, 1110]],
      },
      cover: {
        photo: { x: 600, y: 302, r: 170 }, digit: 250, digits: [['20', 236, 391], ['27', 964, 391]],
        greeting: { x: 1180, y: 214, size: 54, align: 'left' }, name: { x: 1180, y: 254, w: 390, size: 48, align: 'left' },
        brand: { x: 1180, y: 486, h: 48, align: 'left' }, ribbon: [[-30, 545], [360, 470], [740, 615], [1130, 520]],
      },
      portrait: {
        photo: { x: 540, y: 340, r: 228 }, digit: 370, digits: [['20', 312, 900], ['27', 768, 900]],
        greeting: { x: 540, y: 1012, size: 84 }, name: { x: 100, y: 1046, w: 880, size: 56, align: 'center' },
        brand: { x: 540, y: 1246, h: 60, align: 'center' }, ribbon: [[-30, 620], [330, 510], [700, 690], [1110, 540]],
      },
    },
    layers: {
      background(ctx, { W, H, background }) {
        ctx.fillStyle = background.color;
        ctx.fillRect(0, 0, W, H);
      },
      shapes(ctx, { L, accent }) {
        const { x, y, r } = L.photo;
        D.ring(ctx, x, y, r * 1.24, 2, D.alpha(accent.main, 0.55), Math.PI * 1.12, Math.PI * 1.88);
        D.ring(ctx, x, y, r * 1.24, 2, D.alpha(accent.main, 0.55), Math.PI * 0.12, Math.PI * 0.88);
        D.ring(ctx, x, y, r * 1.32, 2, D.alpha(B.navy, 0.2), Math.PI * 1.2, Math.PI * 1.8);
      },
      ribbons(ctx, { L, accent }) {
        D.ribbon(ctx, L.ribbon, { width: 24, turns: 3, phase: 0.9, front: [accent.main, accent.deep], back: [accent.soft, accent.main] });
      },
      year(ctx, { L }) {
        L.digits.forEach(([pair, x, y]) => D.text(ctx, pair, x, y, { size: L.digit, weight: 200, align: 'center', color: B.navy }));
      },
      greeting(ctx, { L }) {
        const { x, y, size, align = 'center' } = L.greeting;
        D.text(ctx, 'Happy New Year', x, y, { size, weight: 300, align, color: B.navy });
      },
    },
  });
})();
