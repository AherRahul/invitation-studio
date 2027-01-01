import { CARD_SIZES, VIDEO_SIZE, uid, type El, type Facts, type Lang, type Project, type Scene, type Size } from '../engine/types';
import { anim, background, ornament, scene, shape, stack, type Block } from './build';
import { NAMELESS, parseBrief, type Occasion } from './brief';
import { fixContrast } from './normalise';

/**
 * Designs without AI: art direction written by hand, laid out by rules. It keeps the studio
 * working with no API key and gives the tests something repeatable.
 */
interface Theme {
  name: string;
  why: string;
  fits: Occasion[];
  layout: 'arch' | 'corners' | 'poster' | 'party' | 'night';
  /** page, page 2, panel, ink, accent, accent 2, leaf */
  c: [string, string, string, string, string, string, string];
  fonts: { en: [string, string]; dev: [string, string] };
  effect: Scene['effect'];
  pattern: Scene['background']['pattern'];
  music: Project['music']['track'];
  art: string;
}

const THEMES: Theme[] = [
  { name: 'Toran at the door', why: 'Marigold strings over a palace arch, the way a home is dressed for a celebration.', fits: ['wedding', 'housewarming', 'puja', 'engagement', 'baby'], layout: 'arch', c: ['#8e1532', '#5c0a22', '#fff4dc', '#6d1029', '#f59b0b', '#ffd35c', '#2f7a45'], fonts: { en: ['vibes', 'marcellus'], dev: ['rozha', 'tiro'] }, effect: 'petals', pattern: 'buti', music: 'santoor', art: 'deep maroon silk texture with faint gold paisley weave, soft vignette' },
  { name: 'Peacock evening', why: 'Peacock blues with gold line work for an evening function.', fits: ['wedding', 'engagement', 'anniversary', 'business', 'puja', 'eid'], layout: 'poster', c: ['#07383f', '#0c5a5e', '#0a474d', '#f8ecc9', '#e3b04b', '#3fb8a5', '#1f8a78'], fonts: { en: ['cinzel', 'cormorant'], dev: ['yatra', 'mukta'] }, effect: 'sparkles', pattern: 'jaali', music: 'tanpura', art: 'abstract peacock feather macro, teal and gold, dark and elegant, soft focus' },
  { name: 'Garden morning', why: 'Fresh leaves and pink blooms on a clear page, light and personal.', fits: ['wedding', 'engagement', 'anniversary', 'baby', 'housewarming', 'graduation', 'eid'], layout: 'corners', c: ['#f3f8f4', '#e2efe6', '#ffffff', '#1f4a3a', '#e2587c', '#f6b5c4', '#4d8b6a'], fonts: { en: ['playfair', 'cormorant'], dev: ['tiro', 'mukta'] }, effect: 'petals', pattern: 'none', music: 'musicbox', art: 'watercolour garden border of blush roses and eucalyptus on white paper, large empty centre' },
  { name: 'Balloon house', why: 'Big round letters, balloons and cake: a child can tell what it is from across the room.', fits: ['birthday', 'baby', 'party'], layout: 'party', c: ['#ffd84d', '#ffc21f', '#ffffff', '#3b1d6e', '#f0447a', '#22a7e0', '#6f42c1'], fonts: { en: ['fredoka', 'fredoka'], dev: ['baloo', 'baloo'] }, effect: 'confetti', pattern: 'dots', music: 'celebration', art: 'cheerful paper-cut party scene, balloons and streamers, sunny yellow, empty middle' },
  { name: 'After dark', why: 'A midnight party poster with loud type and flying confetti.', fits: ['birthday', 'party', 'graduation', 'anniversary', 'business'], layout: 'poster', c: ['#1a1036', '#3a1466', '#2a1650', '#ffffff', '#ff5d8f', '#ffc93c', '#5ce1e6'], fonts: { en: ['abril', 'poppins'], dev: ['rozha', 'mukta'] }, effect: 'confetti', pattern: 'none', music: 'celebration', art: 'neon lit dance floor bokeh, violet and pink, abstract, no people' },
  { name: 'Sky picnic', why: 'Cool sky colours and bunting for a relaxed daytime get-together.', fits: ['birthday', 'baby', 'party', 'graduation', 'housewarming'], layout: 'party', c: ['#bfe6fb', '#e6f6ff', '#ffffff', '#12395b', '#ff7a59', '#ffc845', '#2a9d8f'], fonts: { en: ['fredoka', 'poppins'], dev: ['baloo', 'mukta'] }, effect: 'none', pattern: 'none', music: 'musicbox', art: 'soft cloud sky with tiny kites, gouache illustration, pastel, empty centre' },
  { name: 'Row of lamps', why: 'Dark night, warm lamps: the light does the decorating.', fits: ['diwali', 'puja', 'housewarming', 'wedding'], layout: 'night', c: ['#1c0f3a', '#4a1552', '#2b1550', '#fff0cf', '#f28c28', '#ffd166', '#c2416b'], fonts: { en: ['cinzel', 'marcellus'], dev: ['yatra', 'tiro'] }, effect: 'glow', pattern: 'none', music: 'tanpura', art: 'rows of glowing clay diyas at night, warm bokeh, dark purple background, empty centre' },
  { name: 'Crescent courtyard', why: 'Hanging lanterns and a crescent over a quiet green night.', fits: ['eid'], layout: 'night', c: ['#06332d', '#0d5145', '#0a4239', '#fbf1d3', '#e0b04a', '#ffe39a', '#6fc2a5'], fonts: { en: ['marcellus', 'cormorant'], dev: ['yatra', 'tiro'] }, effect: 'sparkles', pattern: 'jaali', music: 'santoor', art: 'moonlit islamic geometric courtyard, emerald and gold, soft light, empty centre' },
  { name: 'Rangoli bright', why: 'Rani pink and marigold, straight from festival rangoli.', fits: ['diwali', 'puja', 'wedding', 'engagement', 'housewarming'], layout: 'arch', c: ['#c81d6b', '#8d0f56', '#fff7e8', '#8d0f56', '#ff9f1c', '#ffe066', '#1b998b'], fonts: { en: ['playfair', 'poppins'], dev: ['rozha', 'mukta'] }, effect: 'petals', pattern: 'buti', music: 'santoor', art: 'colourful flower rangoli top view, rani pink and marigold, empty centre' },
  { name: 'Letterpress', why: 'Two inks, one border and good type. Nothing competes with the words.', fits: ['business', 'graduation', 'anniversary', 'eid', 'diwali', 'party'], layout: 'corners', c: ['#eef1f8', '#e3e8f4', '#ffffff', '#1c2b5a', '#1c2b5a', '#c8973f', '#6c7fb5'], fonts: { en: ['cinzel', 'cormorant'], dev: ['tiro', 'mukta'] }, effect: 'none', pattern: 'grain', music: 'tanpura', art: 'thick cotton paper texture with subtle blind embossing, cool white' },
];

const FONT_SIZE: Record<string, number> = { vibes: 150, cinzel: 92, playfair: 112, abril: 150, fredoka: 136, marcellus: 108, rozha: 132, yatra: 122, tiro: 112, baloo: 140 };

type Part = 'card' | 'open' | 'middle' | 'details' | 'close';

/**
 * The words for one page. Sizes are what we would like; the renderer shrinks anything that does not
 * fit, so names are asked for very large and simply fill the space they are given.
 */
function blocks(t: Theme, f: Facts, lang: Lang, keys: (keyof Facts)[], part: Part): Block[] {
  const [display, body] = t.fonts[lang === 'en' ? 'en' : 'dev'], [, , , ink, a, b, leaf] = t.c;
  const accent = t.layout === 'poster' || t.layout === 'night' ? b : a, video = part !== 'card';
  // One lone line gets a whole screen; three details share one; a card has to hold everything.
  const k = part === 'middle' ? 2.1 : part === 'details' ? 1.75 : video ? 1.4 : 1;
  const line = (bind: keyof Facts, size: number, h: number, more: Block['more'] = {}, gap = 18): Block => ({ bind, h: h * k, gap, more: { font: body, size: size * k, color: ink, lineHeight: 1.25, ...more } });
  const heroStyle = { font: display, size: FONT_SIZE[display] * (video ? 1.9 : 1.6), color: ink, lineHeight: 1.05, bold: display === 'fredoka' || display === 'baloo' };
  const hero = (bind: 'names' | 'title'): Block => ({ bind, h: video ? (part === 'close' ? 380 : 480) : 290, gap: 14, inset: t.layout === 'arch' && !video ? 50 : 0, more: heroStyle });
  const make: Record<keyof Facts, () => Block> = {
    blessing: () => line('blessing', 34, 50, { font: 'tiro' }),
    title: () => line('title', 46, 74, { uppercase: lang === 'en', letterSpacing: 6, bold: t.layout === 'party' }),
    names: () => hero('names'),
    hosts: () => line('hosts', 38, 60),
    message: () => line('message', 44, 118, { lineHeight: 1.3 }),
    date: () => line('date', 58, 84, { bold: true }),
    time: () => line('time', 48, 64, {}, 4),
    venue: () => line('venue', 48, 124),
    rsvp: () => line('rsvp', 40, 58),
  };
  const out: Block[] = [];
  for (const key of keys) {
    // No name on a festival card: the greeting itself becomes the big line.
    if (!keys.includes('title') && key === 'names' && !f.names) { out.push(hero('title')); continue; }
    // Optional lines vanish when empty; the essentials keep their place so the gap is visible.
    if (!f[key] && !['names', 'date', 'time', 'venue'].includes(key)) continue;
    if (key === 'date' && out.length) out.push({ h: 44, inset: 170, more: {}, divider: [accent, a, leaf] });
    out.push(make[key]());
  }
  return out;
}

/** Art and text area for one page. `part` changes the arrangement so video scenes are not repeats. */
function page(t: Theme, f: Facts, lang: Lang, size: Size, keys: (keyof Facts)[], part: Part): El[] {
  const { w, h } = size, [, , panel, , a, b, leaf] = t.c;
  const art: El[] = [];
  let region = { x: 130, y: h * 0.14, w: w - 260, h: h * 0.72 };
  const col: [string, string, string] = [a, b, leaf];

  if (t.layout === 'arch') {
    const top = part === 'middle' ? h * 0.2 : h * 0.1;
    if (part !== 'middle') {
      art.push(ornament('arch', 60, top, w - 120, h - top - 50, [panel, a, a], { anim: anim('rise', 0) }));
      art.push(ornament('mandala', w / 2 - 330, h * 0.53 - 330, 660, 660, [a, b, a], { opacity: 0.13, anim: anim('fade', 0.2, 'spin') }));
      region = part === 'card' ? { x: 140, y: top + 165, w: w - 280, h: h - top - 165 - 235 } : { x: 135, y: top + 330, w: w - 270, h: h - top - 330 - 270 };
    } else {
      art.push(ornament('mandala', w / 2 - 520, h / 2 - 520, 1040, 1040, [a, b, a], { opacity: 0.5, anim: anim('zoom', 0, 'spin') }));
      art.push(shape('ellipse', w / 2 - 400, h / 2 - 400, 800, 800, { fill: panel, anim: anim('zoom', 0.2) }));
      region = { x: w / 2 - 310, y: h / 2 - 260, w: 620, h: 520 };
    }
    art.push(ornament('garland', -20, -6, w + 40, part === 'card' ? h * 0.17 : h * 0.15, [a, b, leaf], { anim: anim('drop', 0.1) }));
    if (part !== 'middle') for (const x of [84, w - 84 - 150]) art.push(ornament('diya', x, h - 210, 150, 158, [t.c[0], b, a], { anim: anim('fade', 0.8) }));
  } else if (t.layout === 'corners') {
    art.push(ornament('frame', 44, 44, w - 88, h - 88, [a, b, leaf], { anim: anim('fade', 0) }));
    if (t.name !== 'Letterpress') {
      const s = part === 'card' ? 400 : 470, two = part === 'open' || part === 'card' || part === 'close';
      art.push(ornament('floral-corner', 10, 10, s, s, col, { anim: anim('zoom', 0.1) }), ornament('floral-corner', w - s - 10, h - s - 10, s, s, col, { flipX: true, flipY: true, anim: anim('zoom', 0.25) }));
      if (!two) art.push(ornament('floral-corner', w - s * 0.7 - 10, 10, s * 0.7, s * 0.7, col, { flipX: true, anim: anim('zoom', 0.3) }));
    } else art.push(ornament('mandala', w / 2 - 95, h * 0.075, 190, 190, [b, a, b], { anim: anim('zoom', 0.1) }));
    region = part === 'card' ? { x: 130, y: h * 0.2, w: w - 260, h: h * 0.66 } : { x: 125, y: h * 0.25, w: w - 250, h: h * 0.5 };
    if (part === 'middle') art.push(ornament('mandala', w / 2 - 430, h / 2 - 430, 860, 860, [a, b, a], { opacity: 0.13, anim: anim('zoom', 0, 'spin') }));
    if (part === 'details' || part === 'open') art.push(ornament('branch', w / 2 - 190, h * 0.79, 380, 110, [leaf, b, leaf], { anim: anim('fade', 0.5) }));
  } else if (t.layout === 'poster') {
    const night = t.name === 'After dark', R = part === 'middle' ? 1150 : 980;
    const left = part === 'middle' || part === 'close';
    art.push(ornament(night ? 'sunburst' : 'mandala', left ? -R * 0.5 : w - R * 0.52, part === 'details' ? h - R * 0.55 : -R * 0.42, R, R, night ? [a, t.c[1], b] : [a, b, leaf], { opacity: night ? 0.55 : 0.85, anim: anim('zoom', 0, 'spin') }));
    if (night && part !== 'details') art.push(ornament('confetti', 0, 0, w, h * 0.36, [a, b, leaf], { opacity: 0.9, anim: anim('drop', 0.3) }));
    region = part === 'details' ? { x: 90, y: h * 0.1, w: w - 180, h: h * 0.5 } : part === 'card' ? { x: 90, y: h * 0.33, w: w - 180, h: h * 0.61 } : { x: 90, y: h * 0.4, w: w - 180, h: h * 0.5 };
  } else if (t.layout === 'party') {
    const sky = t.name === 'Sky picnic', top = h * (part === 'card' ? 0.27 : 0.3);
    art.push(ornament('bunting', -10, -4, w + 20, h * 0.12, [a, b, leaf], { anim: anim('drop', 0) }));
    if (sky && part !== 'open') art.push(ornament('sparkle', w / 2 - 110, h * 0.1, 220, 200, [b, a, leaf], { anim: anim('zoom', 0.4, 'pulse') }));
    else art.push(ornament('balloons', w / 2 - 260, h * 0.045, 520, top * 1.02, [a, b, leaf], { anim: anim('rise', 0.3, 'float') }));
    // The panel covers the ends of the balloon strings, so they never cross the heading.
    art.push(shape('rect', 70, top, w - 140, h - top - (part === 'open' ? h * 0.2 : 70), { fill: panel, radius: 70, anim: anim('rise', 0.1) }));
    if (part === 'open' || part === 'close') art.push(ornament('cake', w / 2 - 170, h - (part === 'open' ? h * 0.2 : 70) - 330, 340, 330, [a, b, leaf], { anim: anim('zoom', 0.6) }));
    region = { x: 130, y: top + 50, w: w - 260, h: h - top - (part === 'open' ? h * 0.2 + 400 : part === 'close' ? 480 : 170) };
  } else {
    const eid = t.name === 'Crescent courtyard';
    if (eid) {
      art.push(ornament('crescent', w / 2 - 150, h * 0.06, 300, 300, [a, b, b], { anim: anim('zoom', 0.1) }));
      for (const [x, s] of [[70, 1], [250, 0.7], [w - 230, 1], [w - 362, 0.7]]) art.push(ornament('lantern', x, -4, 160 * s, 400 * s, [a, b, a], { anim: anim('drop', 0.2) }));
      region = { x: 100, y: h * (part === 'card' ? 0.32 : 0.27), w: w - 200, h: h * (part === 'card' ? 0.62 : 0.58) };
    } else {
      art.push(ornament('mandala', w / 2 - 470, -470, 940, 940, [a, b, leaf], { opacity: 0.6, anim: anim('zoom', 0, 'spin') }));
      const n = 5, s = 176;
      for (let i = 0; i < n; i++) art.push(ornament('diya', (w - 40 - s) * (i / (n - 1)) + 20, h - 235 + Math.abs(i - 2) * -26 + 20, s, s * 1.05, [a, b, leaf], { anim: anim('fade', 0.3 + i * 0.15) }));
      region = part === 'card' ? { x: 100, y: h * 0.36, w: w - 200, h: h * 0.64 - 270 } : { x: 90, y: h * 0.29, w: w - 180, h: h * 0.71 - 380 };
    }
  }
  const words = stack(region, blocks(t, f, lang, keys, part), 0.6);
  if (t.layout === 'poster') for (const el of words) { if (el.type === 'text') el.align = 'left'; else el.w *= 0.7; el.x = region.x; }
  return [...art, ...words];
}

/** Moves a colour round the wheel, keeping its depth. */
function turnHue(hex: string, by: number): string {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255), hi = Math.max(r, g, b), lo = Math.min(r, g, b), d = hi - lo;
  if (d < 0.02) return hex;
  const l = (hi + lo) / 2, s = d / (1 - Math.abs(2 * l - 1)), h = (hi === r ? ((g - b) / d + 6) % 6 : hi === g ? (b - r) / d + 2 : (r - g) / d + 4) * 60 + by;
  const f = (n: number) => { const k = (n + h / 30) % 12; return Math.round(255 * (l - s * Math.min(l, 1 - l) * Math.max(-1, Math.min(k - 3, 9 - k, 1)))).toString(16).padStart(2, '0'); };
  return `#${f(0)}${f(8)}${f(4)}`;
}

export function offlineDesigns(brief: string, lang: Lang, given: Partial<Facts> = {}, round = 0): Project[] {
  const { occasion, facts } = parseBrief(brief, lang, given), now = Date.now();
  // Only themes that suit the occasion. Lamps on an Eid card would be worse than fewer choices.
  const pool = THEMES.filter((t) => t.fits.includes(occasion));
  // Without a name, a festival or party leads with its greeting instead of an empty name slot.
  const nameless = !facts.names && NAMELESS.includes(occasion);
  const lead = (keys: (keyof Facts)[]) => (nameless ? keys.filter((k) => k !== 'title') : keys);
  return [0, 1, 2].map((i) => {
    const n = round * 3 + i, lap = Math.floor(n / pool.length), base = pool[n % pool.length];
    // A repeated layout returns on a new page colour. Flowers and flames keep theirs: green marigolds look wrong.
    const by = [150, 215, 95][(lap - 1) % 3];
    const t: Theme = lap ? { ...base, c: base.c.map((c, j) => (j === 0 || j === 1 || j === 3 ? turnHue(c, by) : c)) as Theme['c'] } : base;
    const make = (size: Size, name: string, keys: (keyof Facts)[], part: Part) => {
      const made = scene(name, background(t.c[0], t.c[1], { pattern: t.pattern, patternColor: t.c[5], patternOpacity: 0.13, kind: t.layout === 'night' || t.layout === 'arch' ? 'radial' : 'linear' }), page(t, facts, lang, size, lead(keys), part), { effect: part === 'card' ? 'none' : t.effect, effectColor: t.c[5] });
      return lap ? fixContrast(made, t.c) : made;
    };
    return {
      version: 1, id: uid(), name: t.name, brief, lang, madeBy: 'offline', palette: [...new Set(t.c)], artPrompt: t.art, facts: { ...facts }, cardSize: 'portrait',
      card: make(CARD_SIZES.portrait, 'Card', ['blessing', 'title', 'names', 'message', 'hosts', 'date', 'time', 'venue', 'rsvp'], 'card'),
      video: [
        make(VIDEO_SIZE, 'Opening', ['blessing', 'title', 'names'], 'open'),
        make(VIDEO_SIZE, 'Message', ['message', 'hosts'], 'middle'),
        make(VIDEO_SIZE, 'Details', ['date', 'time', 'venue'], 'details'),
        make(VIDEO_SIZE, 'Closing', ['names', 'date', 'rsvp'], 'close'),
      ],
      music: { track: t.music, asset: null, volume: 0.7 }, createdAt: now, updatedAt: now,
    } satisfies Project;
  });
}
