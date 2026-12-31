/* Photo loading and positioning. Everything stays in browser memory. */
Studio.photo = (() => {
  const { zoomMin, zoomMax, photoMaxSide, photoMaxBytes } = Studio.LIMITS;
  const TYPES = ['image/jpeg', 'image/png', 'image/webp'];

  async function load(file) {
    // Some Android file managers leave the type empty; decoding below still rejects non-images.
    if (file.type ? !TYPES.includes(file.type) : !/\.(jpe?g|png|webp)$/i.test(file.name)) throw new Error('This file type is not supported. Choose a JPG, PNG or WEBP photo.');
    if (file.size > photoMaxBytes) throw new Error('This photo is larger than 40 MB. Choose a smaller one.');

    const url = URL.createObjectURL(file);
    try {
      const img = new Image();
      img.src = url;
      await img.decode().catch(() => { throw new Error('This photo could not be opened. The file may be damaged.'); });

      // Downscale once, so large camera photos do not slow editing or exhaust memory on phones.
      const ratio = Math.min(1, photoMaxSide / Math.max(img.naturalWidth, img.naturalHeight));
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(img.naturalWidth * ratio));
      canvas.height = Math.max(1, Math.round(img.naturalHeight * ratio));
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Your browser ran out of memory for this photo. Choose a smaller one.');
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      return { image: canvas, width: canvas.width, height: canvas.height };
    } finally {
      URL.revokeObjectURL(url);
    }
  }

  /* Keeps the photo covering the whole circle. */
  function place(photo, zoom, x, y) {
    const z = Math.min(zoomMax, Math.max(zoomMin, zoom));
    if (!photo) return { zoom: z, x: 0, y: 0 };
    const short = Math.min(photo.width, photo.height);
    const maxX = (photo.width / short) * z - 1;
    const maxY = (photo.height / short) * z - 1;
    return { zoom: z, x: Math.min(maxX, Math.max(-maxX, x)), y: Math.min(maxY, Math.max(-maxY, y)) };
  }

  /* Portrait photos usually have the face above the middle, so start there. */
  const initial = (photo) => place(photo, 1, 0, photo ? (photo.height / Math.min(photo.width, photo.height) - 1) * 0.5 : 0);

  return { load, place, initial };
})();
