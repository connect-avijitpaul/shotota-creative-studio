/* Brand, poster formats and limits. Change brand colours here for posters and in style.css :root for the interface. */
window.Studio = { templates: [] };

Studio.BRAND = {
  name: 'THE SHOTOTA ELECTRONICS',
  tagline: 'Ready to serve at your Doorstep',
  logo: 'assets/logos/shotota-logo.png',
  logoIsRound: true, // shape of the white plate behind the logo on dark posters
  red: '#ED1F24',
  deep: '#B5121B',
  coral: '#F26A4B',
  navy: '#101828',
  gray: '#F5F6F8',
  white: '#FFFFFF',
};

Studio.SIZES = [
  { id: 'square', label: 'Square post', w: 1080, h: 1080 },
  { id: 'story', label: 'Story', w: 1080, h: 1920 },
  { id: 'cover', label: 'Facebook cover', w: 1640, h: 624 },
  { id: 'portrait', label: 'Portrait post', w: 1080, h: 1350 },
];

/* Approved colour variations. Only official brand colours are used. */
Studio.ACCENTS = [
  {
    id: 'signature',
    label: 'Signature red',
    main: '#ED1F24',
    deep: '#B5121B',
    soft: '#F26A4B',
  },
  {
    id: 'deep',
    label: 'Deep red',
    main: '#B5121B',
    deep: '#101828',
    soft: '#ED1F24',
  },
  {
    id: 'coral',
    label: 'Coral',
    main: '#F26A4B',
    deep: '#ED1F24',
    soft: '#F26A4B',
  },
];

Studio.FRAMES = [
  { id: 'double', label: 'Red double' },
  { id: 'gradient', label: 'Red and white' },
  { id: 'corporate', label: 'Navy and red' },
  { id: 'white', label: 'Minimal white' },
  { id: 'glow', label: 'Red glow' },
];

Studio.NAME_FONTS = [
  { id: 'jakarta', label: 'Jakarta', family: 'Plus Jakarta Sans', weight: 800 },
  { id: 'manrope', label: 'Manrope', family: 'Manrope', weight: 700 },
  { id: 'inter', label: 'Inter', family: 'Inter', weight: 600 },
];

Studio.LIMITS = {
  zoomMin: 1,
  zoomMax: 4,
  zoomStep: 0.1,
  moveStep: 0.06,
  photoMaxSide: 2000,
  photoMaxBytes: 40 * 1024 * 1024,
};

/* Templates call this from assets/templates/<folder>/template.js. */
Studio.registerTemplate = template => Studio.templates.push(template);
Studio.byId = (list, id) => list.find(item => item.id === id) || list[0];
