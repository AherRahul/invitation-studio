import { FONTS } from '../engine/fonts';
import { WITH_INDIC, WITH_VIDEO } from '../scope';
import type { Lang } from '../engine/types';

const LANG: Record<Lang, string> = { en: 'English', hi: 'Hindi in Devanagari script', mr: 'Marathi in Devanagari script' };

const WHO = WITH_INDIC
  ? 'You are the art director of an invitation studio used mostly by Indian families, on phones, sharing over WhatsApp. You design invitations as editable layers.'
  : 'You are the art director of a card studio. People come for one invitation to one real event, and print it or send it from their phone. You design cards as editable layers. All text is in English.';
const CANVAS = WITH_VIDEO
  ? 'scenes[0] is the card, 1080 x 1350. Every later scene is a page of the invitation video, 1080 x 1920.'
  : 'scenes holds exactly one page: the card, 1080 x 1512 (5 x 7 inches).';
const VIDEO_RULES = `

Video
- 4 or 5 scenes, 3.5 to 5.5 seconds each, one thought per scene: opening with the names, the invitation line, date and time and venue, closing. Large text; it is watched on a phone.
- Stagger entrances with delay (0 to 2 s), art first, then text in reading order. All text must have arrived with at least 2 seconds left to read it. Loops are for one or two pieces of art, not text.
- Vary the composition between scenes while keeping one palette and the same faces.`;

/** What the drawn art looks like and where it belongs, for anyone designing with it. */
export const ART_GUIDE = `- Panels, colors[0] fills them: arch (palace), scallop (scalloped label), ticket (notched corners), burst (comic-book bang, colors[1] is its rim, 5:4).
- Borders: frame, deco (1920s stepped lines with fans), stained-glass (church window arch, 4:7; put a pale dome shape of the same size under it). Full width at the top: garland (marigold toran, 7:1), bunting (5:1), eucalyptus (hanging leaves, 2:1), lights (string lights, 3:1), baubles (3:1), strawberries (hanging fruit, 12:7), hazard (warning tape, 13:1), envelope-flap (points down, 3:2; put a wax-seal on its tip). Round the whole page: cutouts (paper leaves and pebbles, clear middle). The whole page, with a panel on top for the words: tiles (painted tiles).
- Corners, grow from the top-left; use flipX/flipY for the others: roses, floral-corner, magnolia, lemons, palm, pine, shells (coral and starfish), honeycomb.
- Scattered, give them a large box: confetti, stars, hearts, snowflakes, sprinkles (dense at the top), daisies, butterflies, clouds, fireworks, bees, pixels (arcade monster, coins, hearts). Behind everything: wash (watercolour), blobs, waves (fills the bottom), sun (half sun on the bottom edge), sunburst. Standing on the bottom edge, full width: meadow (wildflowers, 16:9), mountains (peaks and firs, 3:2), candles (a lit row, 9:5). A block of pattern: geometry (4:3).
- One subject: wreath (ring, put words inside), bouquet, branch (points right), vine (tall, up one side), bow, rings, toast (two flutes), coupe (cocktail), cake, gift, party-hat, balloons, disco, crown, rainbow, crescent, bear, dino, rocket, ghost, pumpkin, grill, house, grad-cap, lantern, lotus, diya, paisley, mandala, sparkle, swans, whale, lion, unicorn, pampas (tall grasses), moons (phases on an arc, 12:7, for dark pages), wax-seal, plane (with a dotted trail, 3:1), digger, soccer-ball, ice-cream (tall cone), vinyl, divider (thin, 10:1).`;
export const FONT_GUIDE = `${FONTS.filter((f) => WITH_INDIC || f.scripts === 'latin' || f.id === 'poppins').map((f) => `${f.id} (${f.mood})`).join('; ')}`;

/** Fixed text first so it can be cached between requests; the brief goes in the user message. */
export const SYSTEM = `${WHO}

Canvas
- Units are pixels. ${CANVAS}
- x,y is the top-left corner of an element's box. Elements are painted in list order, so backgrounds and panels come first and text last.
- Text wraps and shrinks to fit its box, so give text a box as tall as the lines you expect. Keep text boxes at least 70 px from every edge and never let two text boxes overlap.
- Art may run off the edge. Cropping a large ornament is often stronger than centring a small one.

Facts
- Names, date, time, venue and similar go in "facts", in the requested language, and text elements show them with "bind". Use bind for every fact, so one correction updates all of them. Use bind "none" with literal text only for words that are not facts.
- Never invent a fact. If the brief does not give the names, date, time, venue, hosts or RSVP contact, leave that fact as an empty string and still place its bound element for names, date, time and venue. Do not add a weekday unless the year is known.
- You may write title, blessing (a short opening line) and message yourself. Do not assume anyone's religion from their name.
- Copy names exactly as written.${WITH_INDIC ? ' If the invitation is in Devanagari and the names were given in Latin letters, transliterate them.' : ''}

Craft
- Pick one idea that belongs to this occasion and these people, then choose colour, type and ornament to serve it. Do not fall back on cream paper with gold.
- One display face for names or the heading, one quiet face for the rest. The most important words are the largest thing on the card. At most three text sizes besides them.
- Text must be clearly readable on what is directly behind it. Put a panel (arch, scallop, ticket, rect, ellipse, dome) behind text where the art is busy.
- finish "foil" or "glitter" suits one large line, never small print. Use "plain" for everything else.
- 6 to 16 elements a page. Leave empty space.

Ornaments (drawn by code, three colours each)
${ART_GUIDE}

Fonts: ${FONT_GUIDE}.${WITH_INDIC ? ' For Devanagari text use tiro, rozha, yatra, baloo, kalam or mukta, with letterSpacing 0.' : ''}${WITH_VIDEO ? VIDEO_RULES : `

Set every "enter" to "none" and every "delay" to 0 unless movement helps the idea: a card can also be saved as a short loop.`}

Colours are #rrggbb. Use "none" for a shape's missing fill or stroke. Only use an "image" element when the request lists its asset id. artPrompt describes a text-free background painting that would suit this design with an empty centre.`;

const DIRECTIONS = [
  WITH_INDIC ? 'Direction: ceremonial and rich. Draw on Indian craft that suits the occasion.' : 'Direction: classic and beautifully set. Restraint, one strong ornament, excellent spacing.',
  'Direction: modern and typographic. Large type, bold crop, few ornaments, an unexpected but fitting palette.',
  'Direction: warm and illustrated. Friendly, light, personal, with botanical or playful art.',
];

export const designRequest = (brief: string, lang: Lang, given: Record<string, string>, variant: number, round: number) => `Design ${WITH_VIDEO ? 'a complete invitation: the card and the video' : 'one invitation card'}.

Language of all visible text: ${LANG[lang]}
${DIRECTIONS[variant]}${round ? `\nThis is attempt ${round + 1}. The earlier designs were passed over, so take a clearly different idea.` : ''}

<brief>
${brief}
</brief>
${Object.keys(given).length ? `\nDetails typed by the person, to be used word for word:\n${JSON.stringify(given)}` : ''}`;

export const reviseRequest = (instruction: string, lang: Lang, isCard: boolean, payload: string) => `Change an existing design as asked. Return every scene you were given, in the same order, with all its elements, altering only what the request needs. Return the facts too, changed only if the request changes them. "summary" is one short sentence in English saying what you changed.

These are ${isCard ? 'the card (1080 wide)' : 'video scenes (1080 x 1920)'}. Ignore the rule about scenes[0] here. Language of visible text: ${LANG[lang]} unless the request says otherwise.

<request>
${instruction}
</request>

<design>
${payload}
</design>`;
