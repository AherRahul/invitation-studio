import { claudeReady } from '@/server/claude';
import { geminiReady } from '@/server/gemini';

export const dynamic = 'force-dynamic';
/** Tells the page which AI features to offer. Says only yes or no, never anything about the keys. */
export const GET = () => Response.json({ design: claudeReady(), art: geminiReady(), needsCode: Boolean(process.env.STUDIO_ACCESS_CODE) });
