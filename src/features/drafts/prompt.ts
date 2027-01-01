import { ART_GUIDE, FONT_GUIDE } from '../studio/design/prompt';
import type { AiRecipe, Idea } from './schema';

/** Fixed text, so it is cached between requests. What changes goes in the user message. */
export const DRAFT_SYSTEM = `You are the art director of a card studio. You design invitation cards for our catalogue. Someone browsing picks one, swaps in their own details, then prints it or sends it. All text is English, for guests in the United States.

A card is a recipe: layers on a page, painted in list order, so backgrounds and panels come first and words last.

Page
- Units are pixels. five7 is 1080 x 1512 (portrait, use it most), seven5 is 1512 x 1080 (landscape), square is 1080 x 1080.
- x,y is the top-left corner of a layer's box. rotation is in degrees about the box's centre. opacity is 0 to 1.
- Art may run off the edge, and cropping a large piece is often stronger than centring a small one. Words stay at least 70 px inside.

Colour
- Layers never name a colour value. They name a role: page (the paper), ink (the lettering), a, b, d (the art's three colours, a the strongest), soft (a quiet panel tint), white, black.
- ways holds exactly three colorways, each with a short name and six #rrggbb values. The same layout is printed in all three, so they must look like three different cards: vary the paper, not only the accents, and make at least one dark or strongly coloured.
- ink must read clearly on page (7:1 or better), and on whatever panel you put words on. The art must stand out from the paper in every colorway.

Words
- Names, date, time, venue and the rest go in facts, and text layers show them with bind. Always show names, date, time and venue, and leave no shown fact empty. Use bind "none" with literal text only for words that belong to the design for everyone who uses it.
- The details are a sample. Invent ordinary, varied first names from many backgrounds, never famous people. Invent a venue and a real American town that suits the design. facts.date is written 2027-06-19: pick a Saturday or a day that fits, in the right season, in 2027 or early 2028. Phone numbers are 555 01 and two digits.
- title says what the occasion is ("are getting married", "is turning five"). blessing is a short opening line. message is one extra line. rsvp says how to reply. Leave out what the card does not need.
- Write like a witty friend, not a greeting card. Specific beats sweet. No "magical", "special day" or "celebrate love". At most one exclamation mark. Use a plain hyphen, never a long dash.
- personal is true when the blessing or message would be wrong on someone else's card. needs lists words an event must mention for the design to suit it at all, such as ["surprise"] or ["snow", "winter"]; leave it empty for a design that suits anyone with that occasion.

Craft
- One clear idea, seen from across a room. Do not fall back on cream paper with gold.
- One display face for the names or heading and one quiet face for the rest, with at most three sizes besides the largest. Nothing under 27 px.
- Text shrinks to fit its box and is centred in it from top to bottom. Make each box as tall as its lines need (lines x size x lineHeight), and wide enough for two names of ten letters each.
- Script faces have long tails: leave 45 px under them before the next line, never set them in capitals and give them no letter spacing.
- Keep words clear of art. Corner art up to about 600 px leaves the middle free. If words must cross art, put a panel behind them.
- Group what belongs together (date with time, venue on its own) with clear gaps between groups. No large dead areas unless the emptiness is the idea.
- finish "foil" or "glitter" suits one large line. letterSpacing 4 to 8 suits small capitals only.
- 7 to 16 layers. Name the card in two or three plain words. about is one sentence saying what is pictured. themes are three or four single lower-case words people would search for.

Ornaments (drawn by code, three colours each, given as roles)
${ART_GUIDE}

Fonts: ${FONT_GUIDE}.`;

const list = (names: string[]) => names.map((n) => `- ${n}`).join('\n');

export const ideasRequest = (count: number, occasions: string, note: string, have: string[], names: string[]) => `Propose ${count} new card${count === 1 ? '' : 's'} for these occasions: ${occasions}.
${note ? `\nWhat we are looking for:\n<note>\n${note}\n</note>\n` : ''}
Each must differ from the others and from everything we already have in idea, layout, colour and lettering. Include at most one with a photo space and mostly five7. Only use art from the list you know; it is all we can draw, and simple shapes, big type and patterns count too.
For each, "idea" is the concept in a sentence or two, "layout" is where things sit and how big, "art" names the ornaments, fonts and palettes, "people" is the sample name or names to print, and "place" is the sample venue and town. No two cards share a name or a town, and these names are used already: ${names.join(', ')}.

We already have:
${list(have)}`;

export const drawRequest = (i: Idea) => `Design this card.

Name: ${i.name}
Occasion: ${i.occasion} (put it first in "for", then up to three others where the words as printed are still true: a birthday card is not a housewarming card)
Shape: ${i.shape}
Idea: ${i.idea}
Layout: ${i.layout}
Art: ${i.art}
Sample names: ${i.people}
Sample place: ${i.place}

If the plan has a weakness, improve on it.`;

export const lookRequest = (recipe: AiRecipe, faults: string[], note: string) => `This picture is your card as it prints, in its three colorways side by side.

${note ? `The person choosing cards for the catalogue asks for this change:\n<request>\n${note}\n</request>\nMake it, keep everything else as it is, and answer with verdict "fixed".` : `Look at it as a customer deciding whether to pay for it. Check: words touching or crossing art, panels' edges or each other; script tails running into the next line; words too small, too faint or too close to an edge; art cut off awkwardly or in the wrong place; empty or lopsided areas; a colorway that is muddy or loses the art.
- "good": nothing would make a customer hesitate. Set changed to null.
- "fixed": return the whole recipe with every fault repaired. Move and resize boldly rather than nudging. Do not change what already works.
- "drop": the idea itself does not work on the page. Set changed to null.`}
notes lists what you saw and changed, one short plain sentence each, at most four.${faults.length ? `\n\nOur own checks also found:\n${list(faults)}` : ''}

<recipe>
${JSON.stringify(recipe)}
</recipe>`;
