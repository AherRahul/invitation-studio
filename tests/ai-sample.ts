import type { AiDesign } from '@/features/studio/design/schema';

/** A believable model answer, with the kinds of mistakes the normaliser has to absorb. */
const motion = { enter: 'rise', delay: 0.3, loop: 'none' } as const;
const place = (x: number, y: number, w: number, h: number) => ({ x, y, w, h, rotation: 0, opacity: 1 });
const words = (bind: 'names' | 'date' | 'venue' | 'time', y: number, size: number) => ({ type: 'text', bind, text: '', ...place(120, y, 840, 160), ...motion, font: 'playfair', size, bold: false, italic: false, color: '#123c2e', align: 'center', lineHeight: 1.2, letterSpacing: 0, uppercase: false, finish: 'foil' }) as const;
const page = (name: string) => ({
  name, duration: 4, transition: 'fade', effect: 'petals', effectColor: '#e2587c',
  background: { kind: 'linear', colors: ['#dff3e4', '#bfe3cc'], angle: 180, pattern: 'none', patternColor: '#ffffff', patternOpacity: 0 },
  elements: [{ type: 'ornament', kind: 'bouquet', ...place(290, 60, 500, 500), ...motion, colors: ['#e2587c', '#f6b5c4', '#4d8b6a'], flipX: false, flipY: false }, words('names', 600, 130), words('date', 700, 60), words('time', 880, 50), words('venue', 1050, 50)],
}) as const;

export const sample = {
  name: 'Banyan courtyard', palette: ['#dff3e4', '#123c2e', '#e2587c', '#f6b5c4', '#4d8b6a'], artPrompt: 'banyan leaves at dawn', music: 'santoor',
  facts: { blessing: '', title: 'The Wedding Of', names: 'Priya & Arjun', hosts: '', date: '14 February 2027', time: '', venue: 'Royal Gardens, Pune', message: 'Join us', rsvp: '' },
  scenes: [page('Card'), page('Opening'), page('Details')],
} as unknown as AiDesign;
