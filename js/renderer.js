/* Composes a poster from separate layers. Preview, thumbnails and export all go through render(). */
Studio.renderer = (() => {
  const D = Studio.draw;
  const B = Studio.BRAND;
  const DEFAULT_ORDER = ['background', 'fireworks', 'shapes', 'ribbons', 'year', 'photo', 'greeting', 'brand', 'name'];
  let logo = null;

  const shared = {
    photo(ctx, { state, L }) {
      const { x, y, r } = L.photo;
      ctx.save();
      ctx.beginPath();
      ctx.arc(x, y, r, 0, D.TAU);
      ctx.clip();
      if (state.photo) {
        const { image, width, height } = state.photo;
        const s = ((2 * r) / Math.min(width, height)) * state.zoom;
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(image, x + state.x * r - (width * s) / 2, y + state.y * r - (height * s) / 2, width * s, height * s);
      } else D.silhouette(ctx, x, y, r);
      ctx.restore();
      ctx.save();
      D.frames[state.frame](ctx, x, y, r);
      ctx.restore();
    },
    brand: (ctx, { L, template }) => D.brand(ctx, logo, L.brand, template.dark),
    name(ctx, { state, L, template, name, id, fontStyle, nameColor }) {
      if (!name) return;
      D.nameBlock(ctx, { ...L.name, align: state.nameAlign || L.name.align }, {
        name, id, fontStyle, color: nameColor,
        muted: template.dark ? D.alpha(B.white, 0.82) : D.alpha(B.navy, 0.72),
        badge: template.badge,
        scale: state.nameSize / 100,
      });
    },
  };

  /* placeholder: show "Your Name" while the field is empty. Never set for export. */
  function render(canvas, state, { scale = 1, placeholder = false } = {}) {
    const size = Studio.byId(Studio.SIZES, state.size);
    const template = Studio.byId(Studio.templates, state.template);
    const w = Math.round(size.w * scale);
    const h = Math.round(size.h * scale);
    if (canvas.width !== w) canvas.width = w;
    if (canvas.height !== h) canvas.height = h;
    const ctx = canvas.getContext('2d');
    const scene = {
      W: size.w, H: size.h, size: size.id, state, template, logo,
      name: state.name.trim().replace(/\s+/g, ' ') || (placeholder ? 'Your Name' : ''),
      id: state.employeeId.trim(),
      fontStyle: Studio.byId(Studio.NAME_FONTS, state.nameFont),
      nameColor: template.nameColors[state.nameColor],
      L: template.layouts[size.id],
      accent: Studio.byId(Studio.ACCENTS, state.accent),
      background: template.backgrounds[state.background],
    };
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    ctx.fillStyle = B.white; // solid base for JPG
    ctx.fillRect(0, 0, size.w, size.h);
    (template.order || DEFAULT_ORDER).forEach((layer) => {
      const draw = template.layers[layer] || shared[layer];
      if (!draw || (layer in template.decor && state.hidden.includes(layer))) return;
      ctx.save();
      draw(ctx, scene);
      ctx.restore();
    });
  }

  /* Loads fonts and the logo. Falls back to the embedded logo copy when the file cannot be used. */
  let ready = null;
  function prepare() {
    ready = ready || (async () => {
      const wanted = ['Plus Jakarta Sans', 'Manrope', 'Inter'].map((f) => document.fonts.load(`700 40px "${f}"`));
      wanted.push(document.fonts.load('400 40px "Kaushan Script"'));
      wanted.push(document.fonts.load('700 40px "Noto Sans Bengali"', 'বাংলা'));
      const loaded = await Promise.all(wanted);
      if (loaded.some((faces) => !faces.length)) throw new Error('fonts');
      try {
        const img = new Image();
        img.src = B.logo;
        await img.decode();
        const test = document.createElement('canvas');
        test.width = test.height = 1;
        const ctx = test.getContext('2d');
        ctx.drawImage(img, 0, 0, 1, 1);
        ctx.getImageData(0, 0, 1, 1); // throws when opened from disk, where browsers block exporting local images
        logo = img;
      } catch {
        logo = new Image();
        logo.src = B.logoEmbedded;
        await logo.decode();
      }
    })();
    ready.catch(() => { ready = null; }); // allow a retry after a network failure
    return ready;
  }

  return { render, prepare, layout: (state) => Studio.byId(Studio.templates, state.template).layouts[state.size] };
})();
