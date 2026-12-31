/* Validation, exact-size rendering and download. */
Studio.exporter = (() => {
  const NAME_MESSAGE = 'Please enter your name before downloading your greeting card.';
  const PHOTO_MESSAGE = 'Please upload your photo before downloading your greeting card.';

  function validate(state) {
    if (!state.name.trim()) return { field: 'name', message: NAME_MESSAGE };
    if (!state.photo) return { field: 'photo', message: PHOTO_MESSAGE };
    return null;
  }

  /* Keeps letters, combining marks and digits of any script, so Bengali names survive. */
  function fileName(name, ext) {
    const safe = name.trim().replace(/[^\p{L}\p{M}\p{N}]+/gu, '_').replace(/^_+|_+$/g, '').toUpperCase();
    return `SHOTOTA_NEW_YEAR_2027_${safe || 'EMPLOYEE'}.${ext}`;
  }

  async function download(state, ext) {
    await Studio.renderer.prepare();
    const canvas = document.createElement('canvas');
    Studio.renderer.render(canvas, state);
    const type = ext === 'png' ? 'image/png' : 'image/jpeg';
    const blob = await new Promise((done) => canvas.toBlob(done, type, 0.95));
    canvas.width = canvas.height = 0; // frees the bitmap at once on iOS
    if (!blob) throw new Error('empty export');

    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = fileName(state.name, ext);
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(link.href), 60000);
  }

  return { validate, fileName, download };
})();
