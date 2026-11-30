// Every line of on-screen copy and when it appears. Times are seconds on the
// master clock. The app actions shown behind them live in ./film.js.

export const DURATION = 60;

// The site's public address, shown on end cards. Re-render after changing it.
export const SITE_URL = 'moshpit-datamosh.netlify.app';

/* Copy markup: *asterisks* mark the accent colour, | is a line break. */
export const COPY = [
  { at: [0.4, 4.4], kind: 'headline', layout: 'center', text: 'Glitch your world, *live.*' },
  { at: [1.6, 4.4], kind: 'sub', layout: 'center', text: 'A real-time datamosh instrument for iPhone and iPad.' },

  { at: [5.0, 7.7], kind: 'eyebrow', layout: 'left', text: 'Inputs' },
  { at: [5.1, 7.7], kind: 'caption', layout: 'left', text: 'Your *camera,* a video|or a web stream.' },

  { at: [8.0, 25.8], kind: 'eyebrow', layout: 'left', text: 'Seven glitch styles' },
  { at: [8.0, 10.35], kind: 'caption', layout: 'left', text: '*Smear*|Movement drags|into streaks.' },
  { at: [10.45, 12.95], kind: 'caption', layout: 'left', text: '*Burst*|Movement lets fresh|picture back in.' },
  { at: [13.05, 15.55], kind: 'caption', layout: 'left', text: '*Pulse Burst*|Bursts fire|on a timer.' },
  { at: [15.65, 18.15], kind: 'caption', layout: 'left', text: '*Push*|Shove the picture|like wind.' },
  { at: [18.25, 20.75], kind: 'caption', layout: 'left', text: '*Blend*|Mix fresh picture|into the smear.' },
  { at: [20.85, 23.35], kind: 'caption', layout: 'left', text: '*Swap Motion*|One video’s movement|drags another.' },
  { at: [23.45, 25.8], kind: 'caption', layout: 'left', text: '*Tunnel*|The picture copies|into spirals.' },

  { at: [26.2, 30.9], kind: 'eyebrow', layout: 'left', text: 'Play it' },
  { at: [26.3, 29.0], kind: 'caption', layout: 'left', text: '*Square pad*|Drag to steer|the glitch.' },
  { at: [29.2, 30.9], kind: 'caption', layout: 'left', text: '*Chunk*|Block size,|4 to 32 pixels.' },

  { at: [31.3, 38.8], kind: 'eyebrow', layout: 'left', text: 'Eight effects' },
  { at: [31.4, 33.2], kind: 'caption', layout: 'left', text: '*Pixel Streaks*|Bright areas melt|into lines.' },
  { at: [33.25, 35.0], kind: 'caption', layout: 'left', text: '*Tracker Dots*|Markers follow|movement.' },
  { at: [35.05, 36.8], kind: 'caption', layout: 'left', text: '*Mesh Warp*|A drifting grid|bends it.' },
  { at: [36.85, 38.8], kind: 'caption', layout: 'left', text: '*Mirror & color*|Add symmetry|and new colors.' },

  { at: [39.2, 44.8], kind: 'eyebrow', layout: 'left', text: '3D view' },
  { at: [39.3, 41.9], kind: 'caption', layout: 'left', text: '*Dots or mesh*|Bright areas push|toward you.' },
  { at: [42.1, 44.8], kind: 'caption', layout: 'left', text: '*Shapes*|Wrap it around|a spinning cube.' },

  { at: [45.4, 51.8], kind: 'eyebrow', layout: 'bottom', text: 'Record & stream' },
  { at: [45.5, 48.5], kind: 'caption', layout: 'bottom', text: '*Stream* it to other screens over your Wi-Fi.' },
  { at: [48.7, 51.8], kind: 'caption', layout: 'bottom', text: '*Record* free with a watermark. Pro exports without it.' },

  { at: [52.0, 54.7], kind: 'headline', layout: 'center', text: 'Tap a *beat.*|Map a *MIDI* knob.|Loop your *moves.*' },
  { at: [54.8, 56.8], kind: 'headline', layout: 'center', text: 'No account. No ads.|*No subscription.*' },
  { at: [56.9, 60.5], kind: 'brand', layout: 'center', text: 'MoshPit. Glitch your world, live. For iPhone and iPad. Download on the App Store.' },
];

/** Lines that belong in the caption file and transcript (labels are decorative). */
export const CAPTIONS = COPY.filter((line) => line.kind !== 'eyebrow').map((line) => ({
  start: line.at[0],
  end: Math.min(line.at[1], DURATION),
  text: line.text.replace(/\*/g, '').replace(/\|/g, ' '),
}));
