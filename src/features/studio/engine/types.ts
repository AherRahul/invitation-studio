/**
 * The invitation document. Everything the studio makes - by AI, by the offline designer or by
 * hand - is this plain JSON, which is why every part of a design stays editable.
 */

import { ART } from './art';
import { NATURE } from './nature';
import { THINGS } from './things';

export type Lang = 'en' | 'hi' | 'mr';

/** Details that appear in more than one place. Text layers point at these instead of copying them. */
export const FACT_KEYS = ['blessing', 'title', 'names', 'hosts', 'date', 'time', 'venue', 'message', 'rsvp'] as const;
export type FactKey = (typeof FACT_KEYS)[number];
export type Facts = Record<FactKey, string>;

export const ENTER_ANIMS = ['none', 'fade', 'rise', 'drop', 'zoom', 'slide-left', 'slide-right', 'reveal'] as const;
export const LOOP_ANIMS = ['none', 'float', 'sway', 'pulse', 'spin'] as const;
export interface Anim {
  enter: (typeof ENTER_ANIMS)[number];
  /** Seconds after the scene starts. */
  delay: number;
  duration: number;
  loop: (typeof LOOP_ANIMS)[number];
}

export const ORNAMENTS = [
  'mandala', 'sunburst', 'garland', 'lotus', 'diya', 'paisley', 'floral-corner', 'branch', 'bouquet',
  'arch', 'frame', 'balloons', 'confetti', 'stars', 'hearts', 'rings', 'cake', 'bunting', 'lantern',
  'crescent', 'divider', 'sparkle', ...ART, ...NATURE, ...THINGS,
] as const;
export type OrnamentKind = (typeof ORNAMENTS)[number];

export const PATTERNS = ['none', 'dots', 'buti', 'jaali', 'stripes', 'grain', 'gingham', 'check', 'rays'] as const;
export const EFFECTS = ['none', 'petals', 'confetti', 'sparkles', 'hearts', 'glow', 'snow'] as const;

/** x/y is the top-left of the box before rotation; rotation (degrees) is about the box centre. */
interface BaseEl {
  id: string;
  name: string;
  x: number;
  y: number;
  w: number;
  h: number;
  rotation: number;
  opacity: number;
  locked: boolean;
  hidden: boolean;
  anim: Anim;
}

export interface TextEl extends BaseEl {
  type: 'text';
  text: string;
  /** When set, the text shown comes from project.facts[bind] and `text` is ignored. */
  bind: FactKey | null;
  font: string;
  /** Wanted size. The renderer shrinks it when the words would not fit the box. */
  size: number;
  bold: boolean;
  italic: boolean;
  color: string;
  align: 'left' | 'center' | 'right';
  lineHeight: number;
  letterSpacing: number;
  uppercase: boolean;
  shadow: boolean;
  /** Shiny fills made from the text colour. Missing on older designs, which means plain. */
  finish?: 'plain' | 'foil' | 'glitter';
}

export interface OrnamentEl extends BaseEl {
  type: 'ornament';
  kind: OrnamentKind;
  colors: [string, string, string];
  flipX: boolean;
  flipY: boolean;
}

export interface ShapeEl extends BaseEl {
  type: 'shape';
  shape: 'rect' | 'ellipse' | 'line' | 'dome';
  fill: string | null;
  stroke: string | null;
  strokeWidth: number;
  radius: number;
}

export interface ImageEl extends BaseEl {
  type: 'image';
  /** Empty while a design is still waiting for the person's photo. */
  asset: string;
  fit: 'cover' | 'contain';
  mask: 'none' | 'rounded' | 'circle' | 'arch' | 'dome';
  flipX: boolean;
  /** How far the photo is enlarged inside its frame, and which part shows (-1 to 1 each way). */
  zoom?: number;
  focusX?: number;
  focusY?: number;
}

export type El = TextEl | OrnamentEl | ShapeEl | ImageEl;

export interface Background {
  kind: 'solid' | 'linear' | 'radial';
  colors: [string, string];
  angle: number;
  pattern: (typeof PATTERNS)[number];
  patternColor: string;
  patternOpacity: number;
  /** Uploaded or AI-made picture or clip, drawn over the colours. */
  asset: string | null;
  assetType: 'image' | 'video';
  /** 0..1 veil of colors[0] over the picture so text stays readable. */
  veil: number;
}

export interface Scene {
  id: string;
  name: string;
  /** Seconds. Ignored for the card. */
  duration: number;
  transition: 'none' | 'fade' | 'slide';
  background: Background;
  effect: (typeof EFFECTS)[number];
  effectColor: string;
  elements: El[];
}

export interface Size { w: number; h: number }

/** `inch` is the printed size. 1080 units across 5 inches still prints sharply because export scales the vectors up. */
export const CARD_SIZES = {
  five7: { w: 1080, h: 1512, label: 'Portrait 5 x 7 in', inch: [5, 7] },
  seven5: { w: 1512, h: 1080, label: 'Landscape 7 x 5 in', inch: [7, 5] },
  square: { w: 1080, h: 1080, label: 'Square 5 x 5 in', inch: [5, 5] },
  portrait: { w: 1080, h: 1350, label: 'Phone portrait 4:5', inch: [5, 6.25] },
  story: { w: 1080, h: 1920, label: 'Phone story 9:16', inch: [4.5, 8] },
} as const;
export type CardSize = keyof typeof CARD_SIZES | 'custom';
/** An uploaded design keeps its own shape, so it carries its size with it. */
export const cardSize = (p: Pick<Project, 'cardSize' | 'customSize'>): Size => (p.cardSize === 'custom' ? p.customSize ?? CARD_SIZES.five7 : CARD_SIZES[p.cardSize]);
export const VIDEO_SIZE: Size = { w: 1080, h: 1920 };

export const MUSIC = ['none', 'santoor', 'tanpura', 'celebration', 'musicbox', 'upload'] as const;

export interface Project {
  version: 1;
  id: string;
  name: string;
  brief: string;
  lang: Lang;
  /** Who made the first version - shown to the user, so an offline design is never passed off as AI. */
  madeBy: 'claude' | 'offline' | 'catalog' | 'upload';
  palette: string[];
  /** Suggested description for AI background artwork. */
  artPrompt: string;
  facts: Facts;
  cardSize: CardSize;
  customSize?: Size;
  /** Catalogue design this started from, if any. */
  from?: string;
  card: Scene;
  video: Scene[];
  music: { track: (typeof MUSIC)[number]; asset: string | null; volume: number };
  createdAt: number;
  updatedAt: number;
}

export const uid = () => Math.random().toString(36).slice(2, 10);
export const stillAnim = (): Anim => ({ enter: 'none', delay: 0, duration: 0.8, loop: 'none' });
