/** Where to go after signing in. Only addresses on this site are followed. */
export const safeNext = (next: string | null | undefined, fallback = '/my') => (next && /^\/(?![/\\])/.test(next) ? next : fallback);
