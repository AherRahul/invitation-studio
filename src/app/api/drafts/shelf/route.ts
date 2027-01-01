import { needDesk, shelve } from '@/server/drafts';
import { guard, handle, ok } from '@/server/guard';

/** Puts the kept drafts in the catalogue. */
export const POST = (req: Request) => handle(async () => { needDesk(); guard(req, 'draft-shelf', 60); return ok(await shelve()); });
