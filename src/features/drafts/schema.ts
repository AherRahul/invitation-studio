import { z } from 'zod';
import { GROUPS } from '../catalog/occasions';
import { ROLES } from '../catalog/recipe';
import { aiFacts } from '../studio/design/schema';
import { FONTS } from '../studio/engine/fonts';
import { EFFECTS, FACT_KEYS, ORNAMENTS, PATTERNS } from '../studio/engine/types';

/** What Claude must return when it drafts for the catalogue. The checks in faults.ts come after this. */
const role = z.enum(ROLES), paint = z.enum([...ROLES, 'none']);
const occasion = z.enum(GROUPS.flatMap((g) => g.items.map((o) => o.id)) as [string, ...string[]]);
const shape = z.enum(['five7', 'seven5', 'square']);
const box = { x: z.number(), y: z.number(), w: z.number(), h: z.number(), rotation: z.number(), opacity: z.number() };

const element = z.union([
  z.object({
    type: z.literal('text'), bind: z.enum([...FACT_KEYS, 'none']), text: z.string(), ...box, font: z.enum(FONTS.filter((f) => f.scripts === 'latin' || f.id === 'poppins').map((f) => f.id) as [string, ...string[]]),
    size: z.number(), bold: z.boolean(), italic: z.boolean(), color: role, align: z.enum(['left', 'center', 'right']), lineHeight: z.number(), letterSpacing: z.number(), uppercase: z.boolean(), finish: z.enum(['plain', 'foil', 'glitter']),
  }),
  z.object({ type: z.literal('ornament'), kind: z.enum(ORNAMENTS), ...box, colors: z.array(role), flipX: z.boolean(), flipY: z.boolean() }),
  z.object({ type: z.literal('shape'), shape: z.enum(['rect', 'ellipse', 'line', 'dome']), ...box, fill: paint, stroke: paint, strokeWidth: z.number(), radius: z.number() }),
  z.object({ type: z.literal('photo'), mask: z.enum(['none', 'rounded', 'circle', 'arch', 'dome']), ...box }),
]);

export const aiRecipe = z.object({
  name: z.string(), about: z.string(), for: z.array(occasion), themes: z.array(z.string()), shape,
  personal: z.boolean(), needs: z.array(z.string()),
  ways: z.array(z.object({ name: z.string(), page: z.string(), ink: z.string(), a: z.string(), b: z.string(), d: z.string(), soft: z.string() })),
  facts: aiFacts,
  background: z.object({ kind: z.enum(['solid', 'linear', 'radial']), colors: z.array(role), angle: z.number(), pattern: z.enum(PATTERNS), patternColor: role, patternOpacity: z.number() }),
  effect: z.enum(EFFECTS), effectColor: role, elements: z.array(element),
});
export type AiRecipe = z.infer<typeof aiRecipe>;

/** One line of thinking per card before anything is drawn, so a batch does not come back as six versions of one card. */
export const idea = z.object({ name: z.string().max(60), occasion, shape, idea: z.string().max(600), layout: z.string().max(600), art: z.string().max(600), people: z.string().max(80), place: z.string().max(120) });
export type Idea = z.infer<typeof idea>;
export const aiIdeas = z.object({ ideas: z.array(z.object({ name: z.string(), occasion, shape, idea: z.string(), layout: z.string(), art: z.string(), people: z.string(), place: z.string() })) });

/** The answer after Claude has seen its own card. `changed` is the whole corrected recipe, or null when nothing needs doing. */
export const aiLook = z.object({ verdict: z.enum(['good', 'fixed', 'drop']), notes: z.array(z.string()), changed: z.union([aiRecipe, z.null()]) });
