/* Interface: connects controls to the design store and keeps every view in sync with it. */
(() => {
  const { store, renderer, photo, exporter } = Studio;
  const { zoomStep, moveStep } = Studio.LIMITS;
  const $ = (id) => document.getElementById(id);
  const poster = $('poster');
  const isMobile = () => matchMedia('(max-width: 900px)').matches;

  /* ---------- Messages ---------- */

  let toastTimer;
  function toast(message, isError = false) {
    const el = $('toast');
    el.textContent = message;
    el.className = `toast show${isError ? ' error' : ''}`;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 5000);
  }

  function setNameError(message) {
    $('name-error').textContent = message;
    $('name').setAttribute('aria-invalid', String(Boolean(message)));
  }
  function setPhotoError(message) {
    $('photo-error').textContent = message;
    $('upload').classList.toggle('invalid', Boolean(message));
  }

  /* Shows what is missing next to its field. Returns true when the card can be downloaded. */
  function checkReady() {
    const problem = exporter.validate(store.get());
    if (!problem) return true;
    document.querySelectorAll('dialog[open]').forEach((d) => d.close());
    const isName = problem.field === 'name';
    const section = $(isName ? 'section-details' : 'section-photo');
    const input = $(isName ? 'name' : 'photo-input');
    section.open = true;
    (isName ? setNameError : setPhotoError)(problem.message);
    section.scrollIntoView({ block: 'start' });
    input.focus({ preventScroll: true, focusVisible: true });
    return false;
  }

  /* ---------- Option groups ---------- */

  /* Builds a radio group. `face` returns the visible part of each option. */
  function options(container, list, { value, label, face, onPick }) {
    container.replaceChildren(...list.map((item, i) => {
      const el = document.createElement('label');
      el.className = 'option';
      const input = document.createElement('input');
      input.type = 'radio';
      input.name = container.id;
      input.value = value(item, i);
      input.setAttribute('aria-label', label(item, i));
      input.addEventListener('change', () => onPick(item, i));
      el.title = label(item, i);
      el.append(input, ...face(item, i));
      return el;
    }));
  }
  function select(container, value) {
    container.querySelectorAll('input').forEach((input) => { input.checked = input.value === String(value); });
  }
  const make = (tag, content = '', style = '') => {
    const el = document.createElement(tag);
    el.textContent = content;
    el.style.cssText = style;
    return el;
  };
  const icon = (id) => {
    const span = document.createElement('span');
    span.innerHTML = `<svg><use href="#i-${id}"/></svg>`;
    return span;
  };

  function buildFixedOptions() {
    options($('sizes'), Studio.SIZES, {
      value: (s) => s.id,
      label: (s) => `${s.label}, ${s.w} by ${s.h} pixels`,
      face: (s) => {
        const span = make('span');
        const k = 15 / Math.max(s.w, s.h);
        const text = make('b', isMobile() ? s.label.split(' ').find((w) => !['post', 'Facebook'].includes(w)).replace(/^./, (c) => c.toUpperCase()) : s.label, 'font-weight:inherit');
        span.append(make('i', '', `width:${s.w * k}px;height:${s.h * k}px`), text);
        return [span];
      },
      onPick: (s) => store.update({ size: s.id }),
    });
    options($('templates'), Studio.templates, {
      value: (t) => t.id, label: (t) => t.label,
      face: (t) => [make('canvas'), make('b', t.label)],
      // Each template has its own backgrounds, colours and decoration, so those return to the template's defaults.
      onPick: (t) => store.update({ template: t.id, background: 0, nameColor: 0, hidden: [] }),
    });
    options($('frames'), Studio.FRAMES, {
      value: (f) => f.id, label: (f) => f.label,
      face: (f) => [make('canvas'), make('b', f.label)],
      onPick: (f) => store.update({ frame: f.id }),
    });
    options($('accents'), Studio.ACCENTS, {
      value: (a) => a.id, label: (a) => a.label,
      face: (a) => [make('span', '', `background:linear-gradient(90deg, ${a.main} 60%, ${a.deep} 60% 85%, ${a.soft} 85%)`), make('b', a.label)],
      onPick: (a) => store.update({ accent: a.id }),
    });
    options($('fonts'), Studio.NAME_FONTS, {
      value: (f) => f.id, label: (f) => f.label,
      face: (f) => [make('span', f.label, `font-family:"${f.family}";font-weight:${f.weight}`)],
      onPick: (f) => store.update({ nameFont: f.id }),
    });
    options($('aligns'), ['left', 'center', 'right'], {
      value: (a) => a, label: (a) => `Align ${a}`,
      face: (a) => [icon(`align-${a}`)],
      onPick: (a) => store.update({ nameAlign: a }),
    });
  }

  /* Backgrounds, name colours and decoration depend on the template. */
  let builtFor = null;
  function buildTemplateOptions(template) {
    if (builtFor === template.id) return;
    builtFor = template.id;
    const paint = (b) => {
      const stops = b.stops || (b.color ? [b.color, b.color] : [b.from || b.inner, b.to || b.outer]);
      return `linear-gradient(135deg, ${stops.join(', ')})`;
    };
    options($('backgrounds'), template.backgrounds, {
      value: (b, i) => i, label: (b) => b.label,
      face: (b) => [make('span', '', `background:${paint(b)}`), make('b', b.label)],
      onPick: (b, i) => store.update({ background: i }),
    });
    options($('name-colors'), template.nameColors, {
      value: (c, i) => i, label: (c, i) => `Name color ${i + 1}`,
      face: (c) => [make('span', '', `background:${c}`)],
      onPick: (c, i) => store.update({ nameColor: i }),
    });
    $('decor').replaceChildren(...Object.entries(template.decor).map(([layer, label]) => {
      const row = make('label');
      row.className = 'switch';
      const input = document.createElement('input');
      input.type = 'checkbox';
      input.setAttribute('role', 'switch');
      input.value = layer;
      input.addEventListener('change', () => {
        const hidden = store.get().hidden.filter((l) => l !== layer);
        store.update({ hidden: input.checked ? hidden : [...hidden, layer] });
      });
      row.append(make('span', label), input);
      return row;
    }));
  }

  /* ---------- Rendering ---------- */

  let framePending = false;
  let thumbTimer;
  function draw() {
    if (framePending) return;
    framePending = true;
    requestAnimationFrame(() => {
      framePending = false;
      renderer.render(poster, store.get(), { placeholder: true });
    });
    clearTimeout(thumbTimer);
    thumbTimer = setTimeout(drawThumbs, 250);
  }

  function drawThumbs() {
    const state = store.get();
    $('templates').querySelectorAll('canvas').forEach((canvas, i) => {
      const template = Studio.templates[i];
      const own = template.id === state.template ? {} : { background: 0, nameColor: 0, hidden: [] };
      renderer.render(canvas, { ...state, ...own, template: template.id, size: 'square' }, { scale: 0.28, placeholder: true });
    });
    $('frames').querySelectorAll('canvas').forEach((canvas, i) => {
      canvas.width = canvas.height = 180;
      const ctx = canvas.getContext('2d');
      const r = 66;
      ctx.beginPath();
      ctx.arc(90, 90, r, 0, Studio.draw.TAU);
      ctx.save();
      ctx.clip();
      Studio.draw.silhouette(ctx, 90, 90, r);
      ctx.restore();
      Studio.draw.frames[Studio.FRAMES[i].id](ctx, 90, 90, r);
    });
  }

  function sync(state) {
    const template = Studio.byId(Studio.templates, state.template);
    const size = Studio.byId(Studio.SIZES, state.size);
    buildTemplateOptions(template);

    if ($('name').value !== state.name) $('name').value = state.name;
    if ($('employee-id').value !== state.employeeId) $('employee-id').value = state.employeeId;
    if (state.name.trim()) setNameError('');
    if (state.photo) setPhotoError('');

    $('zoom').value = state.zoom;
    $('photo-controls').disabled = !state.photo;
    $('upload-title').textContent = state.photo ? 'Change photo' : 'Upload your photo';
    $('name-size').value = state.nameSize;
    $('name-size-value').textContent = `${state.nameSize}%`;

    select($('sizes'), state.size);
    select($('templates'), state.template);
    select($('frames'), state.frame);
    select($('accents'), state.accent);
    select($('fonts'), state.nameFont);
    select($('aligns'), state.nameAlign || template.layouts[state.size].name.align);
    select($('backgrounds'), state.background);
    select($('name-colors'), state.nameColor);
    $('decor').querySelectorAll('input').forEach((input) => { input.checked = !state.hidden.includes(input.value); });

    $('undo').disabled = !store.canUndo();
    $('redo').disabled = !store.canRedo();
    $('size-note').textContent = `${size.w} × ${size.h} pixels`;
    poster.className = state.photo ? '' : poster.className.replace('can-grab', '');
    draw();
  }

  /* ---------- Photo ---------- */

  async function usePhoto(file) {
    if (!file) return;
    setPhotoError('');
    $('upload-title').textContent = 'Opening photo';
    try {
      const loaded = await photo.load(file);
      store.update({ photo: loaded, ...photo.initial(loaded) });
    } catch (error) {
      sync(store.get());
      setPhotoError(error.message);
      if (isMobile()) toast(error.message, true);
    }
  }

  function movePhoto({ dx = 0, dy = 0, zoom }, mergeKey) {
    const s = store.get();
    if (!s.photo) return;
    const z = zoom === undefined ? s.zoom : zoom;
    // Scale the offset with the zoom so the point in the middle of the circle stays put.
    const k = Math.min(Studio.LIMITS.zoomMax, Math.max(1, z)) / s.zoom;
    store.update(photo.place(s.photo, z, s.x * k + dx, s.y * k + dy), mergeKey);
  }

  const photoActions = {
    'zoom-in': () => movePhoto({ zoom: store.get().zoom + zoomStep }, 'zoom'),
    'zoom-out': () => movePhoto({ zoom: store.get().zoom - zoomStep }, 'zoom'),
    left: () => movePhoto({ dx: -moveStep }, 'nudge'),
    right: () => movePhoto({ dx: moveStep }, 'nudge'),
    up: () => movePhoto({ dy: -moveStep }, 'nudge'),
    down: () => movePhoto({ dy: moveStep }, 'nudge'),
    fit: () => { const s = store.get(); store.update(photo.place(s.photo, 1, 0, 0)); },
    reset: () => store.update(photo.initial(store.get().photo)),
  };

  /* Pointer position relative to the photo circle, measured in frame radii. */
  function toCircle(event) {
    const box = poster.getBoundingClientRect();
    const k = Studio.byId(Studio.SIZES, store.get().size).w / box.width;
    const { x, y, r } = renderer.layout(store.get()).photo;
    return { x: ((event.clientX - box.left) * k - x) / r, y: ((event.clientY - box.top) * k - y) / r };
  }
  const inCircle = (p) => Math.hypot(p.x, p.y) <= 1.1;

  function bindCanvas() {
    const pointers = new Map();
    let gesture = 0;
    const spread = () => {
      const [a, b] = [...pointers.values()];
      return Math.hypot(a.x - b.x, a.y - b.y);
    };

    poster.addEventListener('pointerdown', (event) => {
      const p = toCircle(event);
      if (!store.get().photo || (!pointers.size && !inCircle(p))) return;
      poster.setPointerCapture(event.pointerId);
      pointers.set(event.pointerId, p);
      if (pointers.size === 1) gesture += 1;
      poster.classList.add('grabbing');
    });
    poster.addEventListener('pointermove', (event) => {
      const p = toCircle(event);
      const before = pointers.get(event.pointerId);
      if (!before) {
        poster.classList.toggle('can-grab', Boolean(store.get().photo) && inCircle(p));
        poster.classList.toggle('can-upload', !store.get().photo && inCircle(p));
        return;
      }
      const oldSpread = pointers.size === 2 ? spread() : 0;
      pointers.set(event.pointerId, p);
      const share = pointers.size; // with two fingers each one contributes half of the movement
      movePhoto({
        dx: (p.x - before.x) / share,
        dy: (p.y - before.y) / share,
        zoom: oldSpread ? store.get().zoom * (spread() / oldSpread) : undefined,
      }, `drag-${gesture}`);
    });
    const end = (event) => {
      pointers.delete(event.pointerId);
      if (!pointers.size) poster.classList.remove('grabbing');
    };
    poster.addEventListener('pointerup', end);
    poster.addEventListener('pointercancel', end);

    poster.addEventListener('click', (event) => {
      if (!store.get().photo && inCircle(toCircle(event))) $('photo-input').click();
    });
    poster.addEventListener('wheel', (event) => {
      if (!store.get().photo || !inCircle(toCircle(event))) return;
      event.preventDefault();
      movePhoto({ zoom: store.get().zoom * Math.exp(-event.deltaY * 0.0015) }, 'zoom');
    }, { passive: false });
    poster.addEventListener('keydown', (event) => {
      const action = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down', '+': 'zoom-in', '=': 'zoom-in', '-': 'zoom-out' }[event.key];
      if (!action || event.ctrlKey || event.metaKey || !store.get().photo) return;
      event.preventDefault();
      photoActions[action]();
    });

    // Dropping a photo anywhere in the studio works, and never navigates away from the design.
    const highlight = (on) => { $('canvas-area').classList.toggle('dragging', on); $('upload').classList.toggle('dragging', on); };
    addEventListener('dragover', (event) => { event.preventDefault(); highlight(true); });
    addEventListener('dragleave', (event) => { if (!event.relatedTarget) highlight(false); });
    addEventListener('drop', (event) => {
      event.preventDefault();
      highlight(false);
      if (!$('studio').hidden) usePhoto(event.dataTransfer.files[0]);
    });
  }

  /* ---------- Dialogs and export ---------- */

  function openWithCard(dialog) {
    renderer.render(dialog.querySelector('canvas'), store.get(), { placeholder: dialog.id === 'preview-dialog' });
    dialog.showModal();
  }

  function openExport() {
    if (!checkReady()) return;
    const state = store.get();
    const size = Studio.byId(Studio.SIZES, state.size);
    $('export-size').textContent = `${size.label}, ${size.w} × ${size.h} pixels`;
    $('export-name').textContent = exporter.fileName(state.name, 'png').replace(/\.png$/, '');
    $('export-status').textContent = '';
    openWithCard($('export-dialog'));
  }

  async function runExport(ext) {
    if (!checkReady()) return;
    const buttons = document.querySelectorAll('[data-export]');
    const status = $('export-status');
    buttons.forEach((b) => { b.disabled = true; });
    status.className = 'export-status';
    status.textContent = `Preparing your ${ext.toUpperCase()}`;
    try {
      await exporter.download(store.get(), ext);
      status.textContent = `${ext.toUpperCase()} downloaded. Check your downloads folder.`;
    } catch {
      status.className = 'export-status error';
      status.textContent = 'The download could not be created. Close other tabs to free memory, then try again.';
    } finally {
      buttons.forEach((b) => { b.disabled = false; });
    }
  }

  function bindControls() {
    $('photo-input').addEventListener('change', (event) => {
      usePhoto(event.target.files[0]);
      event.target.value = ''; // lets the same file be chosen again
    });
    $('zoom').addEventListener('input', (event) => movePhoto({ zoom: Number(event.target.value) }, 'zoom'));
    document.querySelectorAll('[data-photo]').forEach((b) => b.addEventListener('click', photoActions[b.dataset.photo]));

    $('name').addEventListener('input', (event) => store.update({ name: event.target.value }, 'name'));
    $('employee-id').addEventListener('input', (event) => store.update({ employeeId: event.target.value }, 'id'));
    $('name-size').addEventListener('input', (event) => store.update({ nameSize: Number(event.target.value) }, 'name-size'));

    $('undo').addEventListener('click', store.undo);
    $('redo').addEventListener('click', store.redo);
    $('reset').addEventListener('click', () => $('reset-dialog').showModal());
    $('reset-confirm').addEventListener('click', () => {
      store.reset();
      setNameError('');
      setPhotoError('');
      $('reset-dialog').close();
      toast('Design reset.');
    });
    $('preview').addEventListener('click', () => openWithCard($('preview-dialog')));
    $('download').addEventListener('click', openExport);
    document.querySelectorAll('[data-export]').forEach((b) => b.addEventListener('click', () => runExport(b.dataset.export)));
    document.querySelectorAll('dialog').forEach((dialog) => dialog.addEventListener('click', (event) => {
      if (event.target === dialog || event.target.closest('[data-close]')) dialog.close();
    }));

    addEventListener('keydown', (event) => {
      if (!(event.ctrlKey || event.metaKey) || $('studio').hidden || document.querySelector('dialog[open]')) return;
      const key = event.key.toLowerCase();
      if (key === 'z' || key === 'y') {
        event.preventDefault();
        (key === 'y' || event.shiftKey ? store.redo : store.undo)();
      }
    });
  }

  /* ---------- Views ---------- */

  function show(view) {
    $('landing').hidden = view !== 'landing';
    $('studio').hidden = view !== 'studio';
    scrollTo(0, 0);
  }

  function drawSamples() {
    document.querySelectorAll('[data-sample]').forEach((canvas) => {
      const [template, size] = canvas.dataset.sample.split(' ');
      renderer.render(canvas, { ...store.get(), template, size }, { placeholder: true });
    });
  }

  async function init() {
    store.init();
    buildFixedOptions();
    bindControls();
    bindCanvas();
    if (isMobile()) document.querySelectorAll('[data-collapse-mobile]').forEach((d) => { d.open = false; });
    // The studio is a history entry, so the phone's back button returns to the welcome page instead of leaving.
    $('start').addEventListener('click', () => { history.pushState({ view: 'studio' }, ''); show('studio'); });
    $('home').addEventListener('click', () => { history.replaceState(null, ''); show('landing'); });
    addEventListener('popstate', (event) => show(event.state && event.state.view === 'studio' ? 'studio' : 'landing'));
    try {
      await renderer.prepare();
    } catch {
      toast('Some fonts did not load. Check your connection and reload the page.', true);
      return;
    }
    drawSamples();
    store.subscribe(sync);
    sync(store.get());
  }

  init();
})();
