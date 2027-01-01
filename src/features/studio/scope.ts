/**
 * What the product offers right now. It is focused on English invitation cards; the video maker and
 * the Hindi and Marathi designer are complete but out of sight. Set NEXT_PUBLIC_WITH_VIDEO=1 or
 * NEXT_PUBLIC_WITH_INDIC=1 before building to bring either back.
 */
export const WITH_VIDEO = process.env.NEXT_PUBLIC_WITH_VIDEO === '1';
export const WITH_INDIC = process.env.NEXT_PUBLIC_WITH_INDIC === '1';
