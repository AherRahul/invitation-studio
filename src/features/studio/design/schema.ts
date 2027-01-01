import { z } from 'zod';
import { EFFECTS, ENTER_ANIMS, FACT_KEYS, LOOP_ANIMS, MUSIC, ORNAMENTS, PATTERNS } from '../engine/types';
import { FONTS } from '../engine/fonts';

/**
 * What Claude must return. Every field is required and there are few unions, because structured
 * output limits both. Numbers are free here; the normaliser is what keeps them on the page.
 */
const box = { x: z.number(), y: z.number(), w: z.number(), h: z.number(), rotation: z.number(), opacity: z.number() };
const motion = { enter: z.enum(ENTER_ANIMS), delay: z.number(), loop: z.enum(LOOP_ANIMS) };
const fontId = z.enum(FONTS.map((f) => f.id) as [string, ...string[]]);

export const aiElement = z.union([
  z.object({
    type: z.literal('text'), bind: z.enum([...FACT_KEYS, 'none']), text: z.string(), ...box, ...motion,
    font: fontId, size: z.number(), bold: z.boolean(), italic: z.boolean(), color: z.string(), align: z.enum(['left', 'center', 'right']),
    lineHeight: z.number(), letterSpacing: z.number(), uppercase: z.boolean(), finish: z.enum(['plain', 'foil', 'glitter']),
  }),
  z.object({ type: z.literal('ornament'), kind: z.enum(ORNAMENTS), ...box, ...motion, colors: z.array(z.string()), flipX: z.boolean(), flipY: z.boolean() }),
  z.object({ type: z.literal('shape'), shape: z.enum(['rect', 'ellipse', 'line', 'dome']), ...box, ...motion, fill: z.string(), stroke: z.string(), strokeWidth: z.number(), radius: z.number() }),
  z.object({ type: z.literal('image'), asset: z.string(), mask: z.enum(['none', 'rounded', 'circle', 'arch', 'dome']), ...box, ...motion }),
]);
export type AiElement = z.infer<typeof aiElement>;

export const aiScene = z.object({
  name: z.string(), duration: z.number(), transition: z.enum(['fade', 'slide', 'none']),
  background: z.object({ kind: z.enum(['solid', 'linear', 'radial']), colors: z.array(z.string()), angle: z.number(), pattern: z.enum(PATTERNS), patternColor: z.string(), patternOpacity: z.number() }),
  effect: z.enum(EFFECTS), effectColor: z.string(), elements: z.array(aiElement),
});
export type AiScene = z.infer<typeof aiScene>;

export const aiFacts = z.object(Object.fromEntries(FACT_KEYS.map((k) => [k, z.string()])) as Record<(typeof FACT_KEYS)[number], z.ZodString>);

/** scenes[0] is the card, the rest (when the video maker is on) are the video. One list keeps the schema small. */
export const aiDesign = z.object({
  name: z.string(), palette: z.array(z.string()), facts: aiFacts, artPrompt: z.string(),
  music: z.enum(MUSIC.filter((m) => m !== 'upload' && m !== 'none') as [string, ...string[]]),
  scenes: z.array(aiScene),
});
export type AiDesign = z.infer<typeof aiDesign>;

export const aiRevision = z.object({ summary: z.string(), facts: aiFacts, scenes: z.array(aiScene) });
export type AiRevision = z.infer<typeof aiRevision>;

export const briefInput = z.object({
  brief: z.string().trim().min(3).max(2000), lang: z.enum(['en', 'hi', 'mr']),
  given: z.partialRecord(z.enum(FACT_KEYS), z.string().max(300)).optional(), // people fill in some of these, rarely all
  variant: z.number().int().min(0).max(2), round: z.number().int().min(0).max(50),
});
