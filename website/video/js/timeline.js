// Every line of on-screen copy and when it appears. Times are seconds on the
// master clock. The app actions shown behind them live in ./film.js.

export const DURATION = 60;

// Add the real address once the site is on Netlify, then re-render. Empty = no address shown.
export const SITE_URL = '';

/* Copy markup: *asterisks* mark the accent colour, | is a line break. */
export const COPY = [
  { at: [0.4, 4.9], kind: 'headline', layout: 'center', text: 'Glitch your world, *live.*' },
  { at: [2.0, 4.9], kind: 'sub', layout: 'center', text: 'Real-time datamoshing for iPhone and iPad.' },

  { at: [5.6, 12.8], kind: 'eyebrow', layout: 'left', text: 'Live glitch art' },
  { at: [5.7, 9.0], kind: 'caption', layout: 'left', text: 'Point it at your camera or *any video.*' },
  { at: [9.2, 12.8], kind: 'caption', layout: 'left', text: 'Moving parts *smear* into streaks.' },

  { at: [13.2, 23.8], kind: 'eyebrow', layout: 'left', text: 'Glitch styles' },
  { at: [13.3, 16.6], kind: 'caption', layout: 'left', text: '*Seven* glitch styles. Plus Clean.' },
  { at: [16.8, 20.2], kind: 'caption', layout: 'left', text: 'Switch between them *mid-glitch.*' },
  { at: [20.4, 23.8], kind: 'caption', layout: 'left', text: 'Tap *Reset* for a clean frame.' },

  { at: [24.2, 30.8], kind: 'eyebrow', layout: 'left', text: 'Play it' },
  { at: [24.3, 27.4], kind: 'caption', layout: 'left', text: 'Drag the square pad to *steer.*' },
  { at: [27.6, 30.8], kind: 'caption', layout: 'left', text: 'Chunk size: *4 to 32* pixels.' },

  { at: [31.2, 38.8], kind: 'eyebrow', layout: 'left', text: 'Effects' },
  { at: [31.3, 34.9], kind: 'caption', layout: 'left', text: '*Eight* effects|to switch on.' },
  { at: [35.1, 38.8], kind: 'caption', layout: 'left', text: '*Mirror* it.|Recolor it.' },

  { at: [39.2, 44.8], kind: 'eyebrow', layout: 'left', text: '3D view' },
  { at: [39.3, 42.0], kind: 'caption', layout: 'left', text: 'Dots, mesh or *solid.*' },
  { at: [42.2, 44.8], kind: 'caption', layout: 'left', text: 'Or wrap it around a *cube.*' },

  { at: [45.4, 51.8], kind: 'eyebrow', layout: 'bottom', text: 'Record & stream' },
  { at: [45.5, 48.5], kind: 'caption', layout: 'bottom', text: 'Send it *live* over your Wi-Fi.' },
  { at: [48.7, 51.8], kind: 'caption', layout: 'bottom', text: 'Record free. *One purchase* removes the watermark.' },

  { at: [52.4, 55.2], kind: 'headline', layout: 'center', text: 'No account. No ads.|*No subscription.*' },
  { at: [55.6, 60.5], kind: 'brand', layout: 'center', text: 'MoshPit. Glitch your world, live. For iPhone and iPad. Download on the App Store.' },
];

/** Lines that belong in the caption file and transcript (labels are decorative). */
export const CAPTIONS = COPY.filter((line) => line.kind !== 'eyebrow').map((line) => ({
  start: line.at[0],
  end: Math.min(line.at[1], DURATION),
  text: line.text.replace(/\*/g, '').replace(/\|/g, ' '),
}));
