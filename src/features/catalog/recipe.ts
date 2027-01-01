import { hex, normaliseScene } from '../studio/design/normalise';
import type { AiElement } from '../studio/design/schema';
import { CARD_SIZES, type Background, type Facts, type ImageEl, type OrnamentEl, type OrnamentKind, type Scene, type ShapeEl, type TextEl } from '../studio/engine/types';
import { day, type Design, type Shape, type Way } from './kit';

/**
 * A catalogue design written down as data, which is how the ones drafted by AI are kept.
 * Layers name a colour by its role, never by its value, so one layout works in all three colorways.
 */
export const ROLES = ['page', 'ink', 'a', 'b', 'd', 'soft', 'white', 'black'] as const;
export type Role = (typeof ROLES)[number];

interface Box { x: number; y: number; w: number; h: number; rotation: number; opacity: number }
export type RecipeEl =
  | ({ type: 'text'; bind: keyof Facts | 'none'; text: string; font: string; color: Role } & Box & Pick<TextEl, 'size' | 'bold' | 'italic' | 'align' | 'lineHeight' | 'letterSpacing' | 'uppercase'> & { finish: 'plain' | 'foil' | 'glitter' })
  | ({ type: 'ornament'; kind: OrnamentKind; colors: Role[] } & Box & Pick<OrnamentEl, 'flipX' | 'flipY'>)
  | ({ type: 'shape'; shape: ShapeEl['shape']; fill: Role | 'none'; stroke: Role | 'none'; strokeWidth: number; radius: number } & Box)
  | ({ type: 'photo'; mask: ImageEl['mask'] } & Box);

export interface Recipe {
  slug: string; name: string; about: string; for: string[]; themes: string[]; shape: Shape;
  /** The opening line or message is about one particular person or place, so it is not reused for anyone else. */
  personal: boolean;
  /** Words an event must mention before this card is suggested for it. Empty when it suits any. */
  needs: string[];
  ways: Way[];
  /** `date` is kept as 2027-06-19 and written out here, so the weekday is always right. */
  facts: Facts;
  background: { kind: Background['kind']; colors: Role[]; angle: number; pattern: Background['pattern']; patternColor: Role; patternOpacity: number };
  effect: Scene['effect']; effectColor: Role;
  elements: RecipeEl[];
}

/** Art that visibly keeps going, so the card is worth saving as a GIF. */
const LIVELY: OrnamentKind[] = ['bees', 'candles', 'vinyl', 'disco', 'fireworks', 'butterflies', 'balloons', 'snowflakes', 'toast', 'rocket'];

export function designFrom(r: Recipe): Design {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(r.facts.date);
  return {
    slug: r.slug, name: r.name, about: r.about, for: r.for, themes: r.themes, shape: r.shape, ways: r.ways, personal: r.personal, needs: r.needs,
    photo: r.elements.some((e) => e.type === 'photo'), moving: r.effect !== 'none' || r.elements.some((e) => e.type === 'ornament' && LIVELY.includes(e.kind)),
    facts: { ...r.facts, date: m ? day(+m[1], +m[2], +m[3]) : r.facts.date },
    draw(k) {
      const c = (role: Role | 'none' | undefined) => (role === 'white' ? '#ffffff' : role === 'black' ? '#17161b' : role === 'none' || !role ? 'none' : hex(k[role], '#888888'));
      const still = { enter: 'none', delay: 0, loop: 'none' } as const;
      const elements = r.elements.map((e): AiElement => {
        if (e.type === 'text') return { ...e, ...still, color: c(e.color) };
        if (e.type === 'ornament') return { ...e, ...still, colors: e.colors.map(c) };
        if (e.type === 'shape') return { ...e, ...still, fill: c(e.fill), stroke: c(e.stroke) };
        return { ...e, ...still, type: 'image', asset: '' };
      });
      const b = r.background, s = normaliseScene({ name: r.name, duration: 6, transition: 'none', effect: r.effect, effectColor: c(r.effectColor), background: { ...b, colors: b.colors.map(c), patternColor: c(b.patternColor) }, elements }, CARD_SIZES[r.shape], [k.ink, k.b, k.d, k.a], new Set(['']));
      return { bg: s.background, els: s.elements, effect: s.effect, glow: s.effectColor };
    },
  };
}
