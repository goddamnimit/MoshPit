// Kinetic typography. Every word is a DOM element whose opacity, offset and blur
// are set from the master clock on each frame; no CSS animation is involved.
import { COPY, SITE_URL } from './timeline.js';
import { easeIn, easeOut, span } from './util.js';

const MOTION = {
  headline: { stagger: 0.17, rise: 0.95 },
  caption: { stagger: 0.075, rise: 0.75 },
  sub: { stagger: 0.035, rise: 0.8 },
  eyebrow: { stagger: 0, rise: 0.6 },
  brand: { stagger: 0.22, rise: 0.95 },
};
const EXIT = 0.5;

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

/** Turn "one *gentle* step|at a time." into lines of word spans. */
function buildWords(block, text) {
  const units = [];
  for (const lineText of text.split('|')) {
    const line = el('span', 'copy__line');
    let emphasised = false;
    for (const part of lineText.split('*')) {
      for (const word of part.split(' ').filter(Boolean)) {
        const unit = el('span', emphasised ? 'copy__word is-em' : 'copy__word', word);
        line.append(unit, ' ');
        units.push(unit);
      }
      emphasised = !emphasised;
    }
    block.append(line);
  }
  return units;
}

function buildBrand(block) {
  const icon = el('img', 'brand__icon');
  icon.src = new URL('../../img/icon.png', import.meta.url).href;
  icon.alt = '';
  const units = [
    icon,
    el('div', 'brand__mark', 'MoshPit'),
    el('div', 'brand__line', 'Glitch your world, live. For iPhone and iPad.'),
    el('div', 'brand__store', 'Download on the App Store'),
    el('div', 'brand__url', SITE_URL),
  ];
  block.append(...units);
  return units;
}

export function createType(layer) {
  const entries = COPY.map((line) => {
    const block = el('div', `copy copy--${line.kind} copy--${line.layout}`);
    let units;
    if (line.kind === 'brand') {
      units = buildBrand(block);
    } else if (line.kind === 'eyebrow') {
      units = [el('span', 'eyebrow', line.text)];
      block.append(units[0]);
    } else {
      units = buildWords(block, line.text);
    }
    block.style.visibility = 'hidden';
    layer.append(block);
    return { ...line, block, units, shown: false };
  });

  function update(t) {
    for (const entry of entries) {
      const [t0, t1] = entry.at;
      const shown = t >= t0 && t <= t1;
      if (shown !== entry.shown) {
        entry.block.style.visibility = shown ? 'visible' : 'hidden';
        entry.shown = shown;
      }
      if (!shown) continue;
      // Feature captions (several lines) arrive quickly so there is time to read them.
      const quick = entry.text.includes('|');
      const { stagger, rise } = quick ? { stagger: 0.035, rise: 0.45 } : MOTION[entry.kind];
      const leaving = easeIn(span(t, t1 - (quick ? 0.2 : EXIT), t1));
      entry.units.forEach((unit, i) => {
        const begin = t0 + i * stagger;
        const arriving = easeOut(span(t, begin, begin + rise));
        const blur = (1 - arriving) * 14 + leaving * 8;
        unit.style.opacity = (arriving * (1 - leaving)).toFixed(3);
        unit.style.transform = `translate3d(0, ${((1 - arriving) * 26 - leaving * 10).toFixed(2)}px, 0)`;
        unit.style.filter = blur > 0.05 ? `blur(${blur.toFixed(2)}px)` : 'none';
        // The words arrive with their colour channels apart, then lock together.
        const split = (1 - arriving) * 22 + leaving * 14;
        unit.style.textShadow = split > 0.3 && entry.kind !== 'brand'
          ? `${split.toFixed(1)}px 0 rgba(255,59,89,0.7), ${(-split).toFixed(1)}px 0 rgba(47,230,210,0.6)`
          : 'none';
      });
    }
  }

  return { update };
}
