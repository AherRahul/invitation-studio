import type { Metadata, Viewport } from 'next';
import '@fontsource-variable/bricolage-grotesque';
import '@fontsource-variable/figtree';
// Invitation faces. The browser downloads only the ones a design uses.
import '@fontsource/cormorant-garamond/400.css';
import '@fontsource/cormorant-garamond/400-italic.css';
import '@fontsource/cormorant-garamond/700.css';
import '@fontsource/playfair-display/400.css';
import '@fontsource/playfair-display/400-italic.css';
import '@fontsource/playfair-display/700.css';
import '@fontsource/marcellus/400.css';
import '@fontsource/cinzel/400.css';
import '@fontsource/cinzel/700.css';
import '@fontsource/great-vibes/400.css';
import '@fontsource/abril-fatface/400.css';
import '@fontsource/pinyon-script/400.css';
import '@fontsource/dancing-script/400.css';
import '@fontsource/dancing-script/700.css';
import '@fontsource/dm-serif-display/400.css';
import '@fontsource/dm-serif-display/400-italic.css';
import '@fontsource/josefin-sans/400.css';
import '@fontsource/josefin-sans/400-italic.css';
import '@fontsource/josefin-sans/700.css';
import '@fontsource/bebas-neue/400.css';
import '@fontsource/lobster/400.css';
import '@fontsource/chewy/400.css';
import '@fontsource/fredoka/400.css';
import '@fontsource/fredoka/700.css';
import '@fontsource/poppins/400.css';
import '@fontsource/poppins/700.css';
import '@fontsource/sacramento/400.css';
import '@fontsource/italiana/400.css';
import '@fontsource/shrikhand/400.css';
import '@fontsource/bangers/400.css';
import '@fontsource/press-start-2p/400.css';
import '@fontsource/unifrakturmaguntia/400.css';
import '@fontsource/tiro-devanagari-marathi/400.css';
import '@fontsource/rozha-one/400.css';
import '@fontsource/yatra-one/400.css';
import '@fontsource/baloo-2/400.css';
import '@fontsource/baloo-2/700.css';
import '@fontsource/kalam/400.css';
import '@fontsource/kalam/700.css';
import '@fontsource/mukta/400.css';
import '@fontsource/mukta/700.css';
import { SITE } from '@/features/site/site';
import './globals.css';

export const metadata: Metadata = {
  title: { default: `${SITE}: invitation cards you can change completely`, template: `%s | ${SITE}` },
  description: 'Choose an invitation card, change anything on it, then print it or send a link that collects replies.',
};
export const viewport: Viewport = { themeColor: '#21132f' };

export default function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body>{children}</body></html>;
}
