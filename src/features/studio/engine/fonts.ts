/** Fonts on offer. Each Latin face names a Devanagari partner, so mixed text always renders. */
export interface FontDef {
  id: string;
  label: string;
  /** CSS families in order: the browser picks per glyph. */
  stack: string[];
  bold: boolean;
  scripts: 'latin' | 'devanagari' | 'both';
  mood: string;
}

export const FONTS: FontDef[] = [
  { id: 'cormorant', label: 'Cormorant', stack: ['Cormorant Garamond', 'Tiro Devanagari Marathi'], bold: true, scripts: 'latin', mood: 'refined classical serif' },
  { id: 'playfair', label: 'Playfair', stack: ['Playfair Display', 'Rozha One'], bold: true, scripts: 'latin', mood: 'high-contrast formal serif' },
  { id: 'marcellus', label: 'Marcellus', stack: ['Marcellus', 'Tiro Devanagari Marathi'], bold: false, scripts: 'latin', mood: 'calm inscriptional caps' },
  { id: 'cinzel', label: 'Cinzel', stack: ['Cinzel', 'Tiro Devanagari Marathi'], bold: true, scripts: 'latin', mood: 'regal roman capitals' },
  { id: 'vibes', label: 'Great Vibes', stack: ['Great Vibes', 'Kalam'], bold: false, scripts: 'latin', mood: 'flowing calligraphy, names only, never uppercase' },
  { id: 'pinyon', label: 'Pinyon Script', stack: ['Pinyon Script', 'Kalam'], bold: false, scripts: 'latin', mood: 'formal copperplate script, names only, never uppercase' },
  { id: 'dancing', label: 'Dancing Script', stack: ['Dancing Script', 'Kalam'], bold: true, scripts: 'latin', mood: 'lively casual script, never uppercase' },
  { id: 'dmserif', label: 'DM Serif', stack: ['DM Serif Display', 'Rozha One'], bold: false, scripts: 'latin', mood: 'warm modern display serif' },
  { id: 'josefin', label: 'Josefin Sans', stack: ['Josefin Sans', 'Mukta'], bold: true, scripts: 'latin', mood: 'thin geometric 1920s sans' },
  { id: 'bebas', label: 'Bebas Neue', stack: ['Bebas Neue', 'Mukta'], bold: false, scripts: 'latin', mood: 'tall poster capitals, big numbers' },
  { id: 'lobster', label: 'Lobster', stack: ['Lobster', 'Kalam'], bold: false, scripts: 'latin', mood: 'bold retro script, never uppercase' },
  { id: 'chewy', label: 'Chewy', stack: ['Chewy', 'Baloo 2'], bold: false, scripts: 'latin', mood: 'chunky cartoon lettering, children' },
  { id: 'abril', label: 'Abril Fatface', stack: ['Abril Fatface', 'Rozha One'], bold: false, scripts: 'latin', mood: 'bold poster display' },
  { id: 'fredoka', label: 'Fredoka', stack: ['Fredoka', 'Baloo 2'], bold: true, scripts: 'latin', mood: 'round and playful, children' },
  { id: 'poppins', label: 'Poppins', stack: ['Poppins', 'Mukta'], bold: true, scripts: 'both', mood: 'clean modern sans, small details' },
  { id: 'sacramento', label: 'Sacramento', stack: ['Sacramento', 'Kalam'], bold: false, scripts: 'latin', mood: 'thin one-line handwriting, large names only, never uppercase' },
  { id: 'italiana', label: 'Italiana', stack: ['Italiana', 'Tiro Devanagari Marathi'], bold: false, scripts: 'latin', mood: 'slender fashion-magazine serif' },
  { id: 'shrikhand', label: 'Shrikhand', stack: ['Shrikhand', 'Rozha One'], bold: false, scripts: 'latin', mood: 'fat slanted groovy display, never uppercase' },
  { id: 'bangers', label: 'Bangers', stack: ['Bangers', 'Baloo 2'], bold: false, scripts: 'latin', mood: 'comic-book shouting' },
  { id: 'pressstart', label: 'Press Start', stack: ['Press Start 2P', 'Baloo 2'], bold: false, scripts: 'latin', mood: 'arcade pixel letters, a few words at most' },
  { id: 'blackletter', label: 'Blackletter', stack: ['UnifrakturMaguntia', 'Rozha One'], bold: false, scripts: 'latin', mood: 'old newspaper masthead, never uppercase' },
  { id: 'tiro', label: 'Tiro देवनागरी', stack: ['Tiro Devanagari Marathi'], bold: false, scripts: 'both', mood: 'literary Devanagari serif, body and names' },
  { id: 'rozha', label: 'Rozha One रोझा', stack: ['Rozha One'], bold: false, scripts: 'both', mood: 'heavy festive Devanagari display' },
  { id: 'yatra', label: 'Yatra One यात्रा', stack: ['Yatra One'], bold: false, scripts: 'both', mood: 'hand-painted signboard Devanagari' },
  { id: 'baloo', label: 'Baloo 2 बाळू', stack: ['Baloo 2'], bold: true, scripts: 'both', mood: 'friendly rounded Devanagari' },
  { id: 'kalam', label: 'Kalam कलम', stack: ['Kalam'], bold: true, scripts: 'both', mood: 'handwritten Devanagari' },
  { id: 'mukta', label: 'Mukta मुक्ता', stack: ['Mukta'], bold: true, scripts: 'both', mood: 'clean Devanagari sans, small details' },
];

const byId = new Map(FONTS.map((f) => [f.id, f]));
export const fontDef = (id: string): FontDef => byId.get(id) ?? byId.get('poppins')!;

export const cssFont = (id: string, size: number, bold = false, italic = false) =>
  `${italic ? 'italic ' : ''}${bold && fontDef(id).bold ? 700 : 400} ${size}px ${fontDef(id).stack.map((s) => `"${s}"`).join(', ')}, serif`;

/**
 * Canvas does not wait for web fonts: text drawn too early is drawn in a fallback face for good.
 * Always await this before drawing. The sample covers both unicode subsets.
 */
export async function loadFonts(ids: Iterable<string>): Promise<void> {
  const jobs: Promise<unknown>[] = [];
  for (const id of new Set(ids)) {
    for (const bold of fontDef(id).bold ? [false, true] : [false]) {
      for (const family of fontDef(id).stack) {
        // The slanted face is a separate file: without it the browser would borrow another font.
        for (const slant of ['', 'italic ']) jobs.push(document.fonts.load(`${slant}${bold ? 700 : 400} 40px "${family}"`, 'Aa1 अमृता'));
      }
    }
  }
  // One missing file must not block the editor; the stack still has a fallback.
  await Promise.allSettled(jobs);
}
