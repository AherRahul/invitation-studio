import type { Recipe } from '../catalog/recipe';
import type { Idea } from './schema';

/** new: waiting for a person. kept: chosen. shelved: chosen and in the catalogue. */
export type DraftStatus = 'new' | 'kept' | 'dropped' | 'shelved';
export interface Draft {
  id: string; at: number; status: DraftStatus; idea: Idea; recipe: Recipe;
  /** Goes up with every change, so pictures of the old version are not reused. */
  version: number;
  /** Whether Claude has looked at the finished picture. */
  looked: boolean;
  /** What Claude changed or disliked, newest last. */
  notes: string[];
  /** Problems found by code. A draft with any cannot go in the catalogue. */
  faults: string[];
  cost: number;
}
export interface Desk { drafts: Draft[]; spent: number }
