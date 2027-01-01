import { describe, expect, it } from 'vitest';
import { parseBrief, missingFacts } from '@/features/studio/design/brief';
import { offlineDesigns } from '@/features/studio/design/offline';
import { applyRevision, contrast, normaliseScene } from '@/features/studio/design/normalise';
import { background, resizeScene, scene, text } from '@/features/studio/design/build';
import type { AiScene } from '@/features/studio/design/schema';
import { layoutText, wrapLines } from '@/features/studio/engine/text';
import { poseAt } from '@/features/studio/engine/motion';
import { drawScene, sceneAt, textOf, type DrawEnv } from '@/features/studio/engine/render';
import { CARD_SIZES, FACT_KEYS, VIDEO_SIZE, type Facts, type Scene, type TextEl } from '@/features/studio/engine/types';

const width = (s: string, font: string) => s.length * Number(/(\d+(?:\.\d+)?)px/.exec(font)![1]) * 0.55;
const texts = (s: Scene) => s.elements.filter((e): e is TextEl => e.type === 'text');

describe('reading a brief', () => {
  it('lifts names, date, time and venue', () => {
    const { occasion, facts } = parseBrief('Wedding of Priya and Arjun on 14 February 2027 at 7:30 pm at Royal Gardens, Pune', 'en');
    expect(occasion).toBe('wedding');
    expect(facts).toMatchObject({ names: 'Priya & Arjun', time: '7:30 PM', venue: 'Royal Gardens, Pune' });
    expect(facts.date).toBe('Sunday, February 14, 2027');
  });
  it('never guesses a weekday without a year, and reports what is missing', () => {
    const { facts } = parseBrief("Aarav's birthday party on 5 March", 'en');
    expect(facts.names).toBe('Aarav');
    expect(facts.date).toBe('March 5');
    expect(missingFacts(offlineDesigns("Aarav's birthday party on 5 March", 'en')[0])).toEqual(['time', 'venue']);
  });
  it('rejects impossible dates and reads numeric dates day first', () => {
    expect(parseBrief('party on 31 February 2027', 'en').facts.date).toBe('');
    expect(parseBrief('party on 04/11/2027', 'en').facts.date).toContain('November');
  });
  it('does not add a religious line unless the brief points to one', () => {
    expect(parseBrief('Wedding of Sara and John', 'en').facts.blessing).toBe('');
  });
  it('keeps the number in a birthday heading and the word family in a name', () => {
    expect(parseBrief("Aarav's 5th birthday", 'en').facts.title).toBe('5th Birthday');
    // Street addresses, and people named by who they are.
    expect(parseBrief('A surprise party for my dad Michael on May 8, 2027, 7 pm at 9 Elm Road, Buffalo. He turns 50', 'en')).toMatchObject({ occasion: 'birthday', facts: { names: 'Michael', time: '7 PM', venue: '9 Elm Road, Buffalo' } });
    expect(parseBrief('Party at 7 PM on May 8', 'en').facts.venue).toBe('');
    expect(parseBrief('We have been married 25 years: anniversary dinner at our house, 9 Elm Road on May 8', 'en')).toMatchObject({ occasion: 'anniversary', facts: { names: '', venue: 'Our house, 9 Elm Road' } });
    expect(parseBrief('25th wedding anniversary of Asha and Ravi', 'en').facts).toMatchObject({ title: '25th Anniversary', names: 'Asha & Ravi' });
    expect(parseBrief('Eid dinner for Khan family', 'en').facts.names).toBe('The Khan Family');
    expect(parseBrief('Birthday party on 5 March', 'en').facts.title).toBe('Birthday Party');
  });
  it.each([
    ['प्रिया और अर्जुन की शादी 14 फरवरी 2027 को शाम 7 बजे रॉयल गार्डन, पुणे में', 'hi', 'प्रिया & अर्जुन', /14 फ़?रवरी 2027/, 'शाम 7 बजे', 'रॉयल गार्डन, पुणे'],
    ['मीरा आणि रोहनचा साखरपुडा २१ मार्च २०२७ रोजी सकाळी ११ वाजता शुभम हॉल, पुणे येथे', 'mr', 'मीरा & रोहन', /२१ मार्च,? २०२७/, 'सकाळी ११ वाजता', 'शुभम हॉल, पुणे'],
    ['आमच्या आरवचा ५ वा वाढदिवस ९ मे २०२७ दुपारी १२:३० वाजता. स्थळ: लिटल स्टार्स हॉल, नाशिक', 'mr', 'आरव', /९ मे,? २०२७/, 'दुपारी १२:३० वाजता', 'लिटल स्टार्स हॉल, नाशिक'],
    ['हमारे बेटे कबीर का पहला जन्मदिन 3 अक्टूबर 2027, 8 बजे रात', 'hi', 'कबीर', /3 अक्[तट]ू?बर 2027|3 अक्तूबर 2027/, 'रात 8 बजे', ''],
  ] as const)('reads a brief written in Hindi or Marathi: %s', (brief, lang, names, date, time, venue) => {
    const { facts } = parseBrief(brief, lang);
    expect(facts).toMatchObject({ names, time, venue });
    expect(facts.date.normalize('NFC')).toMatch(date);
  });
  it('leaves a clock time without a part of the day for the person to fill in, and never takes ordinary words for names', () => {
    expect(parseBrief('प्रिया और अर्जुन की शादी 14 फरवरी 2027, 7 बजे', 'hi').facts.time).toBe('');
    expect(parseBrief('हमारी शादी और रिसेप्शन 14 फरवरी 2027', 'hi').facts.names).toBe('');
    expect(parseBrief('माझ्या मुलीचा वाढदिवस', 'mr').facts.names).toBe('');
    expect(parseBrief('गांव में 14 में से 3 लोग', 'hi').facts.date).toBe('');
  });
  it('reads who a birthday is for and how old they will be', () => {
    expect(parseBrief('Zoe turns 7 on May 9, 2027 at 2 pm at Elm Park Pavilion', 'en').facts).toMatchObject({ names: 'Zoe', date: 'Sunday, May 9, 2027', time: '2 PM', venue: 'Elm Park Pavilion' });
  });
  it('lets typed details win', () => {
    expect(parseBrief('Wedding of Priya and Arjun', 'en', { names: 'Priyanka & Arjun' }).facts.names).toBe('Priyanka & Arjun');
  });
});

describe('offline designs', () => {
  const briefs = ['Wedding of Priya and Arjun on 14 February 2027 at 7 pm at Royal Gardens', "Aarav's 5th birthday", 'Griha pravesh', 'Diwali party', 'Eid dinner', 'Office opening'];
  it('gives three different designs with text on the page and readable', () => {
    for (const b of briefs) for (const round of [0, 1, 2]) {
      const set = offlineDesigns(b, 'en', {}, round);
      expect(new Set(set.map((p) => p.name)).size).toBe(3);
      for (const p of set) for (const [s, size] of [[p.card, CARD_SIZES.portrait], ...p.video.map((v) => [v, VIDEO_SIZE])] as [Scene, { w: number; h: number }][]) for (const t of texts(s)) {
        expect(t.x, `${p.name}/${s.name}/${t.name}`).toBeGreaterThanOrEqual(40);
        expect(t.y).toBeGreaterThanOrEqual(40);
        expect(t.x + t.w).toBeLessThanOrEqual(size.w - 40);
        expect(t.y + t.h).toBeLessThanOrEqual(size.h - 40);
      }
    }
  });
});

describe('choosing a theme', () => {
  it('never puts lamps or a toran on an Eid card, in any round', () => {
    for (const r of [0, 1, 2, 3]) for (const p of offlineDesigns('Eid dinner', 'en', {}, r)) for (const s of [p.card, ...p.video]) expect(s.elements.some((e) => e.type === 'ornament' && ['diya', 'garland'].includes(e.kind))).toBe(false);
  });
  it('does not ask a festival card for names', () => {
    const p = offlineDesigns('Diwali party', 'en')[0];
    expect(missingFacts(p)).toEqual(['date', 'time', 'venue']);
    expect(p.video[0].elements.some((e) => e.type === 'text' && e.bind === 'title')).toBe(true);
  });
});

describe('text layout', () => {
  const el = { type: 'text', font: 'poppins', size: 100, w: 400, h: 120, lineHeight: 1.2, letterSpacing: 10, uppercase: false, bold: false, italic: false } as TextEl;
  it('shrinks until everything fits the box', () => {
    const l = layoutText(el, 'A very long venue name that needs several lines', width);
    expect(l.size).toBeLessThan(100);
    expect(l.height).toBeLessThanOrEqual(121);
  });
  it('drops letter spacing for Devanagari only', () => {
    expect(layoutText(el, 'शुभ', width).spacing).toBe(0);
    expect(layoutText(el, 'ab', width).spacing).toBe(10);
  });
  it('wraps on spaces and keeps typed line breaks', () => {
    expect(wrapLines('aa bb\ncc', 2, (s) => s.length)).toEqual(['aa', 'bb', 'cc']);
  });
});

const ai = (elements: object[], colors = ['#101010', '#101010']): AiScene => ({ name: 's', duration: 99, transition: 'fade', effect: 'none', effectColor: '#fff', background: { kind: 'solid', colors, angle: 0, pattern: 'none', patternColor: '#ffffff', patternOpacity: 9 }, elements: elements as AiScene['elements'] });
const aiText = (o: object) => ({ type: 'text', bind: 'none', text: 'Hi', x: 100, y: 100, w: 500, h: 100, rotation: 0, opacity: 1, enter: 'fade', delay: 0, loop: 'none', font: 'poppins', size: 50, bold: false, italic: false, color: '#111111', align: 'center', letterSpacing: 0, uppercase: false, ...o });

describe('making AI output safe', () => {
  it('pulls text onto the page, repairs contrast and clamps numbers', () => {
    const s = normaliseScene(ai([aiText({ x: 5000, y: -400, w: 3000 })]), CARD_SIZES.portrait, ['#101010', '#ffcc00']);
    const [t] = texts(s);
    expect(t.x).toBeGreaterThanOrEqual(48); expect(t.x + t.w).toBeLessThanOrEqual(1032); expect(t.y).toBe(48);
    expect(t.color).toBe('#ffcc00');
    expect(s.duration).toBe(12); expect(s.background.patternOpacity).toBe(0.4);
  });
  it('judges contrast against the panel behind the text, not the page', () => {
    const panel = { type: 'shape', shape: 'rect', x: 0, y: 0, w: 1080, h: 600, rotation: 0, opacity: 1, enter: 'none', delay: 0, loop: 'none', fill: '#ffffff', stroke: 'none', strokeWidth: 0, radius: 0 };
    const [t] = texts(normaliseScene(ai([panel, aiText({ color: '#ffffff' })]), CARD_SIZES.portrait, ['#7a0025']));
    expect(contrast(t.color, '#ffffff')).toBeGreaterThan(4.5);
  });
  it('separates overlapping text', () => {
    const [a, b] = texts(normaliseScene(ai([aiText({ h: 200 }), aiText({ y: 180, h: 200 })]), CARD_SIZES.portrait, ['#fff']));
    expect(a.y + a.h).toBeLessThanOrEqual(b.y);
  });
  it('drops pictures it made up and keeps scene identity in a revision', () => {
    const old = offlineDesigns('party', 'en')[0].card;
    const img = { type: 'image', asset: 'nope', mask: 'none', x: 0, y: 0, w: 100, h: 100, rotation: 0, opacity: 1, enter: 'none', delay: 0, loop: 'none' };
    const [s] = applyRevision([old], [ai([img, aiText({})])], CARD_SIZES.portrait, ['#fff']);
    expect(s.id).toBe(old.id); expect(s.elements).toHaveLength(1);
    expect(() => applyRevision([old], [], CARD_SIZES.portrait, [])).toThrow();
  });
});

describe('time and size', () => {
  it('finds the scene for a moment, including the last instant', () => {
    const v = offlineDesigns('party', 'en')[0].video;
    expect(sceneAt(v, 0).index).toBe(0); expect(sceneAt(v, 4.5).index).toBe(1); expect(sceneAt(v, 999).index).toBe(3);
  });
  it('treats a still as fully arrived', () => {
    expect(poseAt({ enter: 'rise', delay: 3, duration: 1, loop: 'sway' }, null)).toMatchObject({ alpha: 1, dy: 0, rot: 0 });
    expect(poseAt({ enter: 'rise', delay: 3, duration: 1, loop: 'none' }, 1).alpha).toBe(0);
  });
  it('keeps text on the page when the card changes shape', () => {
    for (const p of offlineDesigns('Wedding of A and B', 'en')) for (const to of [CARD_SIZES.square, CARD_SIZES.seven5, CARD_SIZES.five7]) for (const t of texts(resizeScene(p.card, CARD_SIZES.portrait, to))) {
      expect(t.x).toBeGreaterThanOrEqual(0); expect(t.x + t.w).toBeLessThanOrEqual(to.w + 1);
      expect(t.y).toBeGreaterThanOrEqual(0); expect(t.y + t.h).toBeLessThanOrEqual(to.h + 1);
    }
  });
  it('shows the shared fact for bound text', () => {
    const p = offlineDesigns('Wedding of Priya and Arjun', 'en')[0];
    const all = [p.card, ...p.video].flatMap(texts).filter((t) => t.bind === 'names');
    expect(all.length).toBeGreaterThan(1);
    expect(all.every((t) => textOf(t, { ...p.facts, names: 'New' }) === 'New')).toBe(true);
  });
});

describe('a detail nobody filled in', () => {
  // Stands in for the canvas and keeps the words it was asked to write.
  const written = (placeholders: DrawEnv['placeholders']) => {
    const words: string[] = [], fake: unknown = new Proxy(() => fake, { get: (_, k) => (k === 'fillText' ? (w: string) => words.push(w) : k === 'measureText' ? () => ({ width: 10 }) : k === Symbol.toPrimitive ? () => 1 : fake), set: () => true });
    const s = scene('Card', background('#ffffff'), [text('', 48, 48, 900, 80, { bind: 'rsvp' })]);
    drawScene(fake as CanvasRenderingContext2D, s, CARD_SIZES.five7, null, { facts: Object.fromEntries(FACT_KEYS.map((k) => [k, ''])) as Facts, asset: () => null, placeholders });
    return words.join(' ');
  };
  it('is hinted at in the editor and never shown to a guest', () => {
    expect(written(true)).toContain('+ rsvp');
    expect(written('photo')).toBe(''); expect(written(false)).toBe('');
  });
});
