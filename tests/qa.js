/* End-to-end check in a real browser. Needs Node and Playwright; the site itself needs neither.
   Run: node tests/qa.js [folder for screenshots] */
const { chromium } = require('playwright');
const http = require('http');
const fs = require('fs');
const path = require('path');
const assert = require('assert');

const root = path.join(__dirname, '..');
const out = process.argv[2] || fs.mkdtempSync(path.join(require('os').tmpdir(), 'shotota-'));
const mime = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.woff2': 'font/woff2' };
// Served under a sub-path, as GitHub Pages does.
const server = http.createServer((req, res) => {
  const file = path.join(root, decodeURIComponent(req.url.split('?')[0]).replace(/^\/repo\//, '/').replace(/\/$/, '/index.html'));
  if (!req.url.startsWith('/repo/') || !fs.existsSync(file)) { res.writeHead(404).end(); return; }
  res.writeHead(200, { 'content-type': mime[path.extname(file)] || 'text/plain' }).end(fs.readFileSync(file));
});
const pass = (m) => console.log('ok  ', m);

function imageSize(buffer) {
  if (buffer[0] === 0x89) return { type: 'png', w: buffer.readUInt32BE(16), h: buffer.readUInt32BE(20) };
  assert.equal(buffer.readUInt16BE(0), 0xffd8);
  for (let i = 2; ;) {
    if (buffer[i + 1] >= 0xc0 && buffer[i + 1] <= 0xc2) return { type: 'jpg', h: buffer.readUInt16BE(i + 5), w: buffer.readUInt16BE(i + 7) };
    i += 2 + buffer.readUInt16BE(i + 2);
  }
}

(async () => {
  await new Promise((r) => server.listen(0, r));
  const url = `http://localhost:${server.address().port}/repo/`;
  const browser = await chromium.launch();
  const problems = [];
  const open = async (options, address = url) => {
    const page = await (await browser.newContext({ acceptDownloads: true, ...options })).newPage();
    page.on('pageerror', (e) => problems.push(e.message));
    page.on('console', (m) => m.type() === 'error' && problems.push(m.text()));
    page.on('response', (r) => r.status() >= 400 && problems.push(`${r.status()} ${r.url()}`));
    await page.goto(address);
    await page.waitForFunction(() => document.getElementById('size-note').textContent);
    return page;
  };
  const page = await open({ viewport: { width: 1440, height: 900 } });
  const get = (p = page) => p.evaluate(() => { const { photo, ...s } = Studio.store.get(); return { ...s, hasPhoto: Boolean(photo) }; });
  const shot = (name, p = page) => p.screenshot({ path: path.join(out, `${name}.png`) });
  const pick = (group, value, p = page) => p.locator(`#${group} input[value="${value}"]`).check({ force: true });

  await shot('landing');
  await page.click('#start');
  assert(await page.isVisible('#studio'));
  pass('landing page opens the studio');
  await page.waitForTimeout(500);
  await shot('studio-empty');

  // Validation
  const NAME_ERROR = 'Please enter your name before downloading your greeting card.';
  await page.click('#download');
  assert.equal(await page.textContent('#name-error'), NAME_ERROR);
  assert(!(await page.isVisible('#export-dialog')));
  await shot('validation');
  await page.fill('#name', '    ');
  await page.click('#download');
  assert.equal(await page.textContent('#name-error'), NAME_ERROR);
  await page.fill('#name', '  Rahim Uddin ');
  await page.click('#download');
  assert.match(await page.textContent('#photo-error'), /upload your photo/);
  pass('empty and blank names, then a missing photo, block the download');

  // Uploads: ordinary photographs, no transparency needed
  const photos = await page.evaluate(() => ['image/jpeg', 'image/png', 'image/webp'].map((type, i) => {
    const c = document.createElement('canvas');
    [c.width, c.height] = [[3000, 4000], [900, 600], [800, 800]][i];
    const x = c.getContext('2d');
    x.fillStyle = '#7f9c8d'; x.fillRect(0, 0, c.width, c.height);
    x.fillStyle = '#c99a77'; x.beginPath(); x.ellipse(c.width / 2, c.height * 0.4, c.width * 0.17, c.width * 0.22, 0, 0, 7); x.fill();
    x.fillStyle = '#274060'; x.beginPath(); x.ellipse(c.width / 2, c.height, c.width * 0.42, c.height * 0.36, 0, 0, 7); x.fill();
    return c.toDataURL(type, 0.9).split(',')[1];
  }));
  const file = (i) => ({ name: `photo.${['jpg', 'png', 'webp'][i]}`, mimeType: ['image/jpeg', 'image/png', 'image/webp'][i], buffer: Buffer.from(photos[i], 'base64') });
  for (const i of [2, 1, 0]) {
    await page.evaluate(() => { window.last = Studio.store.get().photo; });
    await page.setInputFiles('#photo-input', file(i));
    await page.waitForFunction(() => Studio.store.get().photo !== window.last);
  }
  assert.equal(await page.evaluate(() => Studio.store.get().photo.height), 2000);
  pass('JPG, PNG and WEBP upload; large photos are reduced');
  await page.setInputFiles('#photo-input', { name: 'a.gif', mimeType: 'image/gif', buffer: Buffer.from('GIF89a') });
  await page.waitForFunction(() => /not supported/.test(document.getElementById('photo-error').textContent));
  await page.setInputFiles('#photo-input', { name: 'a.jpg', mimeType: 'image/jpeg', buffer: Buffer.from('broken') });
  await page.waitForFunction(() => /could not be opened/.test(document.getElementById('photo-error').textContent));
  assert((await get()).hasPhoto);
  pass('unsupported and damaged files are explained and keep the current photo');

  // Photo controls
  for (const [action, check] of [
    ['zoom-in', (a, b) => b.zoom > a.zoom], ['zoom-in', (a, b) => b.zoom > a.zoom], ['left', (a, b) => b.x < a.x], ['right', (a, b) => b.x > a.x],
    ['up', (a, b) => b.y < a.y], ['down', (a, b) => b.y > a.y], ['zoom-out', (a, b) => b.zoom < a.zoom],
    ['fit', (a, b) => b.zoom === 1 && b.y === 0], ['reset', (a, b) => b.zoom === 1 && b.y > 0],
  ]) {
    const a = await get();
    await page.click(`[data-photo="${action}"]`);
    assert(check(a, await get()), action);
  }
  const circle = (p = page) => p.evaluate(() => {
    const b = document.getElementById('poster').getBoundingClientRect();
    const { x, y, r } = Studio.renderer.layout(Studio.store.get()).photo;
    const k = b.width / document.getElementById('poster').width;
    return { x: b.left + x * k, y: b.top + y * k, r: r * k };
  });
  const c = await circle();
  await page.mouse.move(c.x, c.y);
  await page.mouse.wheel(0, -400);
  await page.waitForFunction(() => Studio.store.get().zoom > 1);
  const a = await get();
  await page.mouse.down(); await page.mouse.move(c.x + c.r * 0.3, c.y + c.r * 0.2, { steps: 5 }); await page.mouse.up();
  const b = await get();
  assert(Math.abs(b.x - a.x - 0.3) < 0.03 && Math.abs(b.y - a.y - 0.2) < 0.03);
  await page.click('#undo');
  assert.equal((await get()).x, a.x);
  await page.click('#redo');
  assert.equal((await get()).x, b.x);
  pass('buttons, wheel and drag move the photo; a drag is one undo step');

  // Clipping: a photo made of one colour never appears outside the circle, in any template, size or frame
  const leaks = await page.evaluate(() => {
    const green = document.createElement('canvas');
    green.width = 500; green.height = 700;
    const g = green.getContext('2d'); g.fillStyle = '#00ff00'; g.fillRect(0, 0, 500, 700);
    const bad = [];
    for (const t of Studio.templates) for (const s of Studio.SIZES) for (const f of Studio.FRAMES) {
      const k = document.createElement('canvas');
      const state = { ...Studio.store.get(), photo: { image: green, width: 500, height: 700 }, zoom: 3, x: 1, y: 1, template: t.id, size: s.id, frame: f.id };
      Studio.renderer.render(k, state, { scale: 0.25 });
      const p = t.layouts[s.id].photo;
      const d = k.getContext('2d').getImageData(0, 0, k.width, k.height).data;
      let inside = 0;
      for (let y = 0; y < k.height; y += 1) for (let x = 0; x < k.width; x += 1) {
        const i = (y * k.width + x) * 4;
        if (d[i + 1] < 200 || d[i] > 90 || d[i + 2] > 90) continue;
        inside += 1;
        if (Math.hypot(x + 0.5 - p.x / 4, y + 0.5 - p.y / 4) > p.r / 4 + 1) { bad.push([t.id, s.id, f.id]); y = k.height; break; }
      }
      if (inside < 500) bad.push(['no photo', t.id, s.id, f.id]);
      if (p.x - p.r < 0 || p.x + p.r > s.w || p.y - p.r < 0 || p.y + p.r > s.h) bad.push(['off card', t.id, s.id]);
    }
    return bad;
  });
  assert.deepEqual(leaks, []);
  pass('the photo stays inside the circle in all templates, sizes and frames');

  // Details, switching, preservation
  await page.fill('#employee-id', 'SE-1024');
  const hash = () => page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(() => {
    const p = document.getElementById('poster');
    const d = p.getContext('2d').getImageData(0, 0, p.width, p.height).data;
    let h = 0; for (let i = 0; i < d.length; i += 4) h = (h * 31 + d[i] * 3 + d[i + 1] * 5 + d[i + 2]) | 0;
    done(h);
  }))));
  const withId = await hash();
  await page.fill('#employee-id', '');
  const withoutId = await hash();
  assert.notEqual(withId, withoutId);
  await page.fill('#employee-id', '   ');
  assert.equal(await hash(), withoutId);
  await page.fill('#employee-id', 'SE-1024');
  pass('the ID badge shows only when an ID is entered');

  const kept = await get();
  const templates = await page.evaluate(() => Studio.templates.map((t) => t.id));
  assert(templates.length >= 5);
  const seen = new Set();
  for (const id of [...templates].reverse()) {
    await pick('templates', id);
    seen.add(await hash());
    const s = await get();
    assert(s.hasPhoto && s.name === kept.name && s.employeeId === kept.employeeId && s.x === kept.x && s.zoom === kept.zoom);
    for (const input of await page.locator('#decor input').all()) {
      const before = await hash();
      await input.click();
      assert.notEqual(await hash(), before, `${id} decoration`);
      await input.click();
      assert.equal(await hash(), before);
    }
    for (const group of ['backgrounds', 'accents', 'name-colors', 'aligns', 'fonts', 'frames']) {
      const before = await hash();
      const values = await page.locator(`#${group} input`).evaluateAll((l) => [l.find((i) => !i.checked).value, l.find((i) => i.checked).value]);
      await pick(group, values[0]);
      assert.notEqual(await hash(), before, `${id} ${group}`);
      await pick(group, values[1]);
      assert.equal(await hash(), before, `${id} ${group} back`);
    }
    const before = await hash();
    await page.locator('#name-size').fill('80');
    assert.notEqual(await hash(), before, `${id} name size`);
    await page.locator('#name-size').fill('100');
  }
  assert.equal(seen.size, templates.length);
  pass('every template and design control changes the card; photo and details are preserved');
  await page.waitForTimeout(400);
  await shot('studio');

  // Export: exact sizes, right type, same pixels as the preview
  for (const [size, w, h] of [['square', 1080, 1080], ['story', 1080, 1920], ['cover', 1640, 624], ['portrait', 1080, 1350]]) {
    await pick('sizes', size);
    await page.click('#download');
    for (const ext of ['png', 'jpg']) {
      const [download] = await Promise.all([page.waitForEvent('download'), page.click(`[data-export="${ext}"]`)]);
      assert.equal(download.suggestedFilename(), `SHOTOTA_NEW_YEAR_2027_RAHIM_UDDIN.${ext}`);
      const target = path.join(out, `${size}.${ext}`);
      await download.saveAs(target);
      assert.deepEqual(imageSize(fs.readFileSync(target)), { type: ext, w, h });
      if (ext === 'png') {
        const diff = await page.evaluate(async (data) => {
          const img = new Image(); img.src = `data:image/png;base64,${data}`; await img.decode();
          const k = document.createElement('canvas'); k.width = img.width; k.height = img.height;
          const x = k.getContext('2d'); x.drawImage(img, 0, 0);
          const p = document.getElementById('poster');
          const [m, n] = [x, p.getContext('2d')].map((q) => q.getImageData(0, 0, k.width, k.height).data);
          let d = 0; for (let i = 0; i < m.length; i += 1) d = Math.max(d, Math.abs(m[i] - n[i]));
          return d;
        }, fs.readFileSync(target).toString('base64'));
        assert(diff <= 2, `preview and export differ by ${diff}`);
      }
      await page.waitForSelector(`[data-export="${ext}"]:not(:disabled)`);
    }
    if (size === 'square') await shot('export');
    await page.click('#export-dialog .dialog-close');
  }
  pass('PNG and JPG download at the exact size and match the preview');

  // Bengali and long names
  assert.equal(await page.evaluate(() => Studio.exporter.fileName(' মোঃ আব্দুর রহিম ', 'png')), 'SHOTOTA_NEW_YEAR_2027_মোঃ_আব্দুর_রহিম.png');
  assert.equal(await page.evaluate(() => Studio.exporter.fileName('../<A/B>:*?', 'jpg')), 'SHOTOTA_NEW_YEAR_2027_A_B.jpg');
  assert.equal(await page.evaluate(() => document.fonts.check('700 40px "Noto Sans Bengali"', 'বাংলা')), true);
  await pick('sizes', 'square');
  await page.fill('#name', 'মোঃ আব্দুর রহিম');
  await page.locator('#poster').screenshot({ path: path.join(out, 'bengali.png') });
  await page.fill('#name', 'Mohammad Abdullah Al Mamun Chowdhury Rahman');
  await page.locator('#poster').screenshot({ path: path.join(out, 'long.png') });
  await page.fill('#name', '<img src=x onerror=alert(1)>');
  pass('Bengali, long and hostile names');

  // Preview, keyboard, reset
  await page.click('#preview');
  assert(await page.isVisible('#preview-dialog canvas'));
  await page.keyboard.press('Escape');
  await page.focus('#poster');
  const before = await get();
  await page.keyboard.press('ArrowLeft');
  assert((await get()).x < before.x);
  await page.keyboard.press('Control+z');
  assert.equal((await get()).x, before.x);
  await page.click('#reset');
  await page.click('#reset-dialog [data-close]');
  assert((await get()).hasPhoto);
  await page.click('#reset');
  await page.click('#reset-confirm');
  const fresh = await get();
  assert(!fresh.hasPhoto && fresh.name === '' && (await page.isDisabled('#undo')));
  pass('preview, keyboard, and reset with confirmation');

  // Phone: layout, touch drag and pinch
  const phone = await open({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await shot('phone-landing', phone);
  await phone.tap('#start');
  await phone.tap('#download');
  assert.equal(await phone.textContent('#name-error'), NAME_ERROR);
  await phone.waitForTimeout(300);
  await shot('phone-validation', phone);
  await phone.fill('#name', 'Nusrat Jahan');
  await phone.setInputFiles('#photo-input', file(0));
  await phone.waitForFunction(() => Studio.store.get().photo);
  await phone.evaluate(() => scrollTo(0, 0));
  const t = await circle(phone);
  const cdp = await phone.context().newCDPSession(phone);
  const touch = (type, points) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: points.map(([x, y], id) => ({ x, y, id })) });
  await touch('touchStart', [[t.x - 15, t.y], [t.x + 15, t.y]]);
  await touch('touchMove', [[t.x - 30, t.y], [t.x + 30, t.y]]);
  await touch('touchEnd', []);
  const pinched = await get(phone);
  assert(pinched.zoom > 1.7, `pinch ${pinched.zoom}`);
  await touch('touchStart', [[t.x, t.y]]);
  await touch('touchMove', [[t.x + 12, t.y]]);
  await touch('touchEnd', []);
  assert((await get(phone)).x > pinched.x);
  await phone.waitForTimeout(500);
  await shot('phone-studio', phone);
  await phone.tap('#download');
  await shot('phone-export', phone);
  for (const width of [320, 390, 768, 1024, 1280]) {
    await phone.setViewportSize({ width, height: 800 });
    assert(await phone.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `sideways scroll at ${width}`);
  }
  pass('phone layout, touch drag and pinch; no sideways scroll from 320 to 1280 pixels');

  // Opened straight from disk
  const disk = await open({}, `file://${root}/index.html`);
  await disk.click('#start');
  await disk.fill('#name', 'Disk Test');
  await disk.setInputFiles('#photo-input', file(1));
  await disk.waitForFunction(() => Studio.store.get().photo);
  await disk.click('#download');
  const [local] = await Promise.all([disk.waitForEvent('download'), disk.click('[data-export="png"]')]);
  assert.equal(imageSize(fs.readFileSync(await local.path())).w, 1080);
  pass('works when index.html is opened from disk');

  // No emoji in the source
  const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.name === '.git' ? [] : e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]));
  walk(root).filter((f) => /\.(html|css|js|md)$/.test(f)).forEach((f) => assert(!/\p{Extended_Pictographic}/u.test(fs.readFileSync(f, 'utf8').replace(/[©®]/g, '')), `emoji in ${f}`));
  pass('no emoji');

  assert.deepEqual(problems, []);
  pass('no console errors or missing files');
  console.log(`\nAll checks passed. Screenshots and exports: ${out}`);
  await browser.close();
  server.close();
})().catch((e) => { console.error(e); process.exit(1); });
