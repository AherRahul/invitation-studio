import { background, caps, corners, day, dome, fact, facts, ornament, outline, P57, page, panel, photo, rule, say, shape, way, type Design } from './kit';

/** Weddings and everything around them. All layouts, art and wording are our own. */
export const wedding: Design[] = [
  {
    slug: 'garden-wreath', name: 'Garden Wreath', about: 'A full ring of roses and leaves with the names in copperplate script.', shape: 'five7',
    for: ['wedding', 'engagement', 'bridal-shower', 'anniversary'], themes: ['floral', 'elegant', 'garden'],
    ways: [way('Blush', '#fffaf6', '#5b3440', '#f1b3bb', '#c95f79', '#7f9a78'), way('Dusty blue', '#f7fafc', '#2b3f5c', '#a9c0dc', '#5f80ad', '#8a9d8a'), way('Terracotta', '#fcf4e8', '#5a2f1f', '#eda27c', '#bf5a35', '#8a8f5c')],
    facts: facts({ blessing: 'Together with their families', title: 'Wedding celebration', names: 'Emma & Noah', message: 'request the pleasure of your company', date: day(2027, 6, 12), time: 'Four in the afternoon', venue: 'Willow Creek Gardens\nNapa, California', rsvp: 'Kindly reply by May 1' }),
    draw: (k) => ({ bg: page(k), els: [
      ornament('wreath', 100, 70, 880, 880, [k.a, k.b, k.d]),
      fact('blessing', [320, 330, 440, 70], 'marcellus', 24, k.ink, caps(3)), fact('names', [280, 405, 520, 260], 'pinyon', 138, k.b, { lineHeight: 0.95 }), fact('title', [320, 672, 440, 44], 'marcellus', 24, k.ink, caps(3)),
      fact('message', [140, 975, 800, 60], 'cormorant', 42, k.ink, { italic: true }), fact('date', [100, 1062, 880, 64], 'marcellus', 44, k.ink, caps(3)), fact('time', [140, 1134, 800, 52], 'cormorant', 40, k.ink),
      fact('venue', [140, 1212, 800, 116], 'cormorant', 42, k.ink, { lineHeight: 1.25 }), fact('rsvp', [140, 1378, 800, 46], 'marcellus', 26, k.b, caps(4)),
    ] }),
  },
  {
    slug: 'quiet-deco', name: 'Quiet Deco', about: 'Stepped lines and corner fans from old cinema fronts, lettered in foil.', shape: 'five7',
    for: ['wedding', 'anniversary', 'new-year', 'cocktail', 'engagement'], themes: ['art deco', 'elegant', 'foil'],
    ways: [way('Black and gold', '#14131a', '#f3e9d2', '#d8b25a', '#a98a45', '#f3e9d2'), way('Emerald', '#0f3a33', '#f4ecd8', '#dfbd6e', '#7fa08c', '#f4ecd8'), way('Ivory', '#fbf7ec', '#2c2a33', '#a97e2f', '#cdb27a', '#2c2a33')],
    facts: facts({ blessing: 'Please join us', names: 'Olivia & James', message: 'as they say their vows', title: 'Dinner and dancing to follow', date: day(2027, 10, 16), time: '6 PM', venue: 'The Harbor Room\n12 Pier Street, Boston', rsvp: 'Reply by September 10' }),
    draw: (k) => ({ bg: page(k), els: [
      ornament('deco', 28, 28, 1024, 1456, [k.a, k.b, k.d]),
      fact('blessing', [190, 316, 700, 46], 'josefin', 30, k.ink, caps(10)), fact('names', [130, 398, 820, 300], 'josefin', 116, k.a, { ...caps(12), lineHeight: 1.18, finish: 'foil' }), fact('message', [190, 722, 700, 56], 'cormorant', 44, k.ink, { italic: true }),
      ornament('divider', 340, 806, 400, 40, [k.a, k.b, k.a]), fact('date', [130, 878, 820, 60], 'josefin', 42, k.a, { ...caps(4), finish: 'foil' }), fact('time', [190, 948, 700, 50], 'josefin', 34, k.ink, caps(6)),
      fact('venue', [190, 1004, 700, 96], 'josefin', 33, k.ink, { lineHeight: 1.35, letterSpacing: 2 }), fact('title', [190, 1108, 700, 42], 'cormorant', 34, k.ink, { italic: true }), fact('rsvp', [190, 1156, 700, 38], 'josefin', 24, k.a, caps(6)),
    ] }),
  },
  {
    slug: 'sunlit-archway', name: 'Sunlit Archway', about: 'A tall soft arch with roses gathered at its feet.', shape: 'five7',
    for: ['wedding', 'bridal-shower', 'engagement', 'baptism'], themes: ['boho', 'floral', 'modern'],
    ways: [way('Sand', '#efe0cf', '#5a3a2c', '#e9a98a', '#b9583f', '#8f9870', '#fffaf2'), way('Sage', '#cfdacb', '#2f4638', '#f2c9bb', '#c97b6b', '#6d8a6c', '#fbfcf7'), way('Mauve', '#dccbd8', '#4a2d48', '#d79ab8', '#8d4a78', '#8b9a86', '#fdf8fb')],
    facts: facts({ blessing: 'With joyful hearts', names: 'Sophie & Liam', message: 'invite you to share in their wedding day', date: day(2027, 5, 22), time: '3:30 PM', venue: 'The Orchard House\nAsheville, North Carolina', rsvp: 'RSVP by April 15' }),
    draw: (k) => ({ bg: page(k), els: [
      dome([130, 110, 820, 1420], k.soft), dome([154, 134, 772, 1420], null, k.a, 3),
      fact('blessing', [270, 300, 540, 46], 'josefin', 28, k.ink, caps(7)), fact('names', [200, 372, 680, 300], 'vibes', 150, k.b, { lineHeight: 1 }), fact('message', [230, 694, 620, 104], 'cormorant', 42, k.ink, { italic: true }),
      fact('date', [190, 830, 700, 56], 'josefin', 36, k.ink, { ...caps(4), bold: true }), fact('time', [230, 892, 620, 46], 'josefin', 32, k.ink, caps(4)), fact('venue', [230, 956, 620, 100], 'cormorant', 40, k.ink), fact('rsvp', [270, 1076, 540, 40], 'josefin', 25, k.b, caps(5)),
      ...corners('roses', ['bl', 'br'], 560, 560, P57, [k.a, k.b, k.d], 50),
    ] }),
  },
  {
    slug: 'eucalyptus-fall', name: 'Eucalyptus Fall', about: 'Silver-green leaves spill from the top edge over plain type.', shape: 'five7',
    for: ['wedding', 'anniversary', 'engagement', 'baptism', 'dinner'], themes: ['greenery', 'minimal', 'elegant'],
    ways: [way('Silver green', '#ffffff', '#2f4238', '#b9cdb9', '#86a68c', '#5f8069'), way('Night', '#1d2b2a', '#f1f4ec', '#8fae9c', '#5f8573', '#c3d3c0'), way('Olive', '#faf7ee', '#3e4227', '#bcbf88', '#91975b', '#6c7340')],
    facts: facts({ blessing: 'Join us for the wedding of', names: 'Grace & Henry', date: day(2027, 9, 18), time: 'at half past four', venue: 'Stonebridge Farm\n48 Mill Lane, Hudson, New York', message: 'Supper under the trees afterwards', rsvp: 'RSVP by August 20' }),
    draw: (k) => ({ bg: page(k), els: [
      ornament('eucalyptus', -20, -10, 1120, 640, [k.a, k.b, k.d]),
      fact('blessing', [140, 604, 800, 48], 'marcellus', 30, k.ink, caps(6)), fact('names', [100, 672, 880, 190], 'cormorant', 150, k.ink, { lineHeight: 1 }), rule([460, 900, 160, 4], k.d),
      fact('date', [120, 940, 840, 60], 'marcellus', 42, k.ink, caps(3)), fact('time', [140, 1006, 800, 50], 'cormorant', 42, k.ink, { italic: true }), fact('venue', [140, 1084, 800, 116], 'marcellus', 36, k.ink, { lineHeight: 1.4 }),
      fact('message', [140, 1230, 800, 54], 'cormorant', 42, k.ink, { italic: true }), fact('rsvp', [140, 1352, 800, 44], 'marcellus', 26, k.ink, caps(6)),
    ] }),
  },
  {
    slug: 'under-the-arch', name: 'Under the Arch', about: 'Your photo in a tall arch above wide-set lettering.', shape: 'five7', photo: true,
    for: ['save-the-date', 'engagement', 'wedding', 'anniversary'], themes: ['photo', 'modern', 'minimal'],
    ways: [way('Paper', '#faf6ef', '#33302b', '#c2a57b', '#8d7449', '#c2a57b'), way('Clay', '#c86f4e', '#fff5ea', '#f6d5b5', '#fff5ea', '#7f3b24'), way('Forest', '#22392f', '#f3efe2', '#c9b483', '#e8dcb8', '#8fa793')],
    facts: facts({ title: 'Save the date', names: 'Mia & Lucas', date: day(2027, 8, 21), venue: 'Charleston, South Carolina', message: 'Formal invitation to follow' }),
    draw: (k) => ({ bg: page(k), els: [
      dome([212, 72, 656, 880], null, k.a, 3), photo([240, 100, 600, 824], 'dome'), ornament('sparkle', 806, 96, 120, 120, [k.a, k.a, k.a]), ornament('sparkle', 160, 800, 90, 90, [k.a, k.a, k.a]),
      fact('title', [100, 985, 880, 60], 'josefin', 42, k.b, caps(16)), fact('names', [80, 1056, 920, 170], 'dmserif', 128, k.ink), fact('date', [100, 1246, 880, 54], 'josefin', 36, k.ink, caps(4)), fact('venue', [100, 1304, 880, 50], 'josefin', 32, k.ink, { letterSpacing: 2 }), fact('message', [140, 1388, 800, 46], 'cormorant', 34, k.b, { italic: true }),
    ] }),
  },
  {
    slug: 'letterpress-lines', name: 'Letterpress Lines', about: 'Nothing but good type, two fine rules and a very large ampersand.', shape: 'five7',
    for: ['wedding', 'anniversary', 'business', 'dinner'], themes: ['minimal', 'classic', 'typographic'],
    ways: [way('Navy on cream', '#fbf6ea', '#1f2f52', '#e4d9be', '#b08a4a', '#1f2f52'), way('Burgundy', '#fbf3ef', '#6b1f33', '#eddcd4', '#a8566a', '#6b1f33'), way('White on ink', '#1b1c22', '#f6f4ee', '#34363f', '#c9b27c', '#f6f4ee')],
    facts: facts({ blessing: 'Mr. and Mrs. Robert Hale\nask you to join them at the marriage of their daughter', names: 'Charlotte & William', date: day(2027, 4, 24), time: 'at five in the evening', venue: 'Saint Andrew Chapel\nSavannah, Georgia', message: 'Dinner follows at the Old Mill', rsvp: 'The favor of a reply is asked by March 20' }),
    draw: (k) => ({ bg: page(k), els: [
      say('&', [140, 330, 800, 760], 'playfair', 780, k.a, { italic: true, lineHeight: 1 }), outline([50, 50, 980, 1412], k.ink, 5), outline([68, 68, 944, 1376], k.ink, 2),
      fact('blessing', [150, 170, 780, 140], 'cormorant', 40, k.ink, { italic: true, lineHeight: 1.25 }), fact('names', [110, 420, 860, 420], 'playfair', 136, k.ink, { lineHeight: 1.12 }),
      fact('date', [130, 940, 820, 60], 'playfair', 44, k.ink), fact('time', [150, 1006, 780, 50], 'cormorant', 40, k.ink, { italic: true }), fact('venue', [150, 1086, 780, 110], 'playfair', 38, k.ink, { lineHeight: 1.35 }), fact('message', [150, 1216, 780, 50], 'cormorant', 38, k.ink, { italic: true }), fact('rsvp', [150, 1334, 780, 44], 'cormorant', 32, k.ink),
    ] }),
  },
  {
    slug: 'evening-garden', name: 'Evening Garden', about: 'Roses in the dark with names in warm foil.', shape: 'five7',
    for: ['wedding', 'engagement', 'anniversary'], themes: ['floral', 'dark', 'foil', 'romantic'],
    ways: [way('Midnight', '#1a2340', '#f3ead9', '#e7a7a5', '#b4525f', '#6d8a83', '#e4bd6d'), way('Plum', '#35162f', '#f8e9e2', '#f0a987', '#c25b5b', '#7d8f6f', '#e9c177'), way('Pine', '#142e28', '#f4efdf', '#f0d3c0', '#d08d77', '#6f9880', '#dcb765')],
    facts: facts({ blessing: 'Under the stars', names: 'Ava & Ethan', message: 'will be married, and would love you there', date: day(2027, 7, 10), time: '7 PM', venue: 'Rosewood Terrace\nPortland, Oregon', rsvp: 'Reply by June 5' }),
    draw: (k) => ({ bg: background(k.page, k.page, { pattern: 'grain', patternColor: '#ffffff', patternOpacity: 0.05 }), els: [
      ...corners('roses', ['tr', 'bl'], 640, 640, P57, [k.a, k.b, k.d], 40), outline([60, 60, 960, 1392], k.soft, 2),
      fact('blessing', [140, 500, 800, 48], 'marcellus', 30, k.ink, caps(9)), fact('names', [80, 560, 920, 230], 'vibes', 190, k.soft, { finish: 'foil', lineHeight: 1 }), fact('message', [190, 806, 700, 100], 'cormorant', 42, k.ink, { italic: true }),
      fact('date', [300, 960, 660, 56], 'marcellus', 36, k.soft, { align: 'right', ...caps(1) }), fact('time', [300, 1020, 660, 46], 'marcellus', 34, k.ink, { align: 'right' }), fact('venue', [360, 1086, 600, 110], 'cormorant', 42, k.ink, { align: 'right', lineHeight: 1.25 }), fact('rsvp', [460, 1350, 500, 40], 'marcellus', 26, k.soft, { align: 'right', ...caps(4) }),
    ] }),
  },
  {
    slug: 'big-day', name: 'Big Day', about: 'Three huge words that no one can miss.', shape: 'five7',
    for: ['save-the-date', 'graduation', 'party'], themes: ['modern', 'typographic', 'bold'],
    ways: [way('Tomato', '#f7ead8', '#d8412f', '#f3b63f', '#d8412f', '#1f2b46'), way('Cobalt', '#e9eefb', '#2446c9', '#ff8fb0', '#2446c9', '#101d52'), way('Olive', '#eef0dc', '#4f5b22', '#f2a36b', '#4f5b22', '#2f3614')],
    facts: facts({ names: 'Chloe & Daniel are getting married', date: day(2027, 11, 6), venue: 'Austin, Texas', message: 'Details on the way' }),
    draw: (k) => ({ bg: page(k), els: [
      shape('ellipse', 610, 430, 390, 390, { fill: k.a }), say('SAVE', [60, 70, 960, 340], 'bebas', 440, k.ink, { align: 'left', lineHeight: 0.9 }), say('THE', [60, 420, 960, 340], 'bebas', 440, k.ink, { align: 'left', lineHeight: 0.9 }), say('DATE', [60, 770, 960, 340], 'bebas', 440, k.ink, { align: 'left', lineHeight: 0.9 }),
      rule([70, 1140, 940, 6], k.d, 6), fact('names', [70, 1164, 940, 72], 'dmserif', 54, k.d, { align: 'left' }), fact('date', [70, 1244, 940, 56], 'poppins', 38, k.d, { align: 'left', bold: true }), fact('venue', [70, 1302, 940, 50], 'poppins', 34, k.d, { align: 'left' }), fact('message', [70, 1384, 940, 46], 'poppins', 28, k.ink, { align: 'left' }),
    ] }),
  },
  {
    slug: 'linked-rings', name: 'Linked Rings', about: 'Two rings, one line of news and plenty of white space.', shape: 'seven5',
    for: ['engagement', 'wedding', 'anniversary'], themes: ['modern', 'minimal', 'romantic'],
    ways: [way('Champagne', '#f8f1e6', '#443528', '#d9b46c', '#c0944a', '#8fb4c4', '#efe2cb'), way('Rose', '#fbeeee', '#5c2c3a', '#dc9a92', '#bd6d6a', '#9fc0cf', '#f3d9d7'), way('Slate', '#27313d', '#f2eee6', '#e2c17c', '#c9a154', '#a9cfdd', '#323e4c')],
    facts: facts({ blessing: 'We said yes', title: 'Engagement party', names: 'Isla & Benjamin', date: day(2027, 3, 13), time: '7 PM', venue: 'The Glasshouse, 9 Fern Street, Chicago', message: 'Drinks, music and one long toast', rsvp: 'RSVP by March 1' }),
    draw: (k) => ({ bg: page(k), els: [
      panel([0, 0, 640, 1080], k.soft), ornament('rings', 90, 270, 470, 470, [k.a, k.b, k.d]), ornament('sparkle', 90, 170, 110, 110, [k.a, k.b, k.a]), ornament('sparkle', 470, 770, 90, 90, [k.a, k.b, k.a]),
      fact('blessing', [710, 150, 730, 60], 'dancing', 56, k.b, { align: 'left' }), fact('title', [710, 226, 730, 48], 'josefin', 32, k.ink, { align: 'left', ...caps(8) }), fact('names', [710, 292, 740, 270], 'dmserif', 118, k.ink, { align: 'left', lineHeight: 1.05 }),
      rule([712, 602, 120, 4], k.a, 4), fact('date', [710, 640, 740, 54], 'josefin', 38, k.ink, { align: 'left', bold: true }), fact('time', [710, 696, 730, 46], 'josefin', 34, k.ink, { align: 'left' }), fact('venue', [710, 748, 730, 92], 'josefin', 34, k.ink, { align: 'left', lineHeight: 1.3 }),
      fact('message', [710, 862, 730, 50], 'cormorant', 40, k.ink, { align: 'left', italic: true }), fact('rsvp', [710, 934, 730, 40], 'josefin', 26, k.b, { align: 'left', ...caps(4) }),
    ] }),
  },
  {
    slug: 'raise-a-glass', name: 'Raise a Glass', about: 'Two bubbling flutes meeting mid-toast.', shape: 'five7', moving: true,
    for: ['engagement', 'anniversary', 'new-year', 'cocktail', 'bridal-shower'], themes: ['celebration', 'gold', 'animated'],
    ways: [way('Champagne', '#fdf6e6', '#4d3a1e', '#f5d98c', '#d59f36', '#8f6c30'), way('Pink fizz', '#ffeef0', '#6d2338', '#ffb3b8', '#e2607a', '#8d3a50'), way('Night', '#17182b', '#f8efd9', '#f1cf80', '#e0ad4c', '#f1e3bd')],
    facts: facts({ blessing: 'Pop, fizz, clink', title: 'Engagement drinks', names: 'Ella & Jack', date: day(2027, 2, 13), time: '6:30 PM', venue: 'The Copper Bar\n210 Main Street, Denver', message: 'Come and toast the happy couple', rsvp: 'Text 555 0142 by February 5' }),
    draw: (k) => ({ bg: page(k), effect: 'sparkles', glow: k.b, els: [
      ornament('toast', 240, 90, 600, 600, [k.a, k.b, k.d]), fact('blessing', [140, 720, 800, 80], 'dancing', 72, k.b), fact('names', [80, 808, 920, 160], 'dmserif', 128, k.ink), fact('title', [120, 976, 840, 52], 'josefin', 38, k.ink, caps(10)),
      ornament('divider', 340, 1040, 400, 36, [k.b, k.a, k.b]), fact('date', [100, 1094, 880, 54], 'josefin', 38, k.ink, { bold: true }), fact('time', [140, 1150, 800, 46], 'josefin', 34, k.ink), fact('venue', [140, 1204, 800, 96], 'josefin', 34, k.ink, { lineHeight: 1.35 }),
      fact('message', [140, 1318, 800, 50], 'cormorant', 40, k.ink, { italic: true }), fact('rsvp', [140, 1384, 800, 40], 'josefin', 26, k.d, { letterSpacing: 1 }),
    ] }),
  },
  {
    slug: 'tied-with-a-bow', name: 'Tied with a Bow', about: 'A scalloped label finished with a satin ribbon.', shape: 'five7',
    for: ['bridal-shower', 'baby-shower', 'adult-birthday', 'tea'], themes: ['sweet', 'classic', 'ribbon'],
    ways: [way('Pink', '#f6c6cf', '#7a2741', '#e98aa2', '#c95478', '#ffffff', '#fffafa'), way('Powder blue', '#c3d9ec', '#24456b', '#86afd6', '#5583b4', '#ffffff', '#fbfdff'), way('Cherry', '#c02638', '#8d1626', '#d63d4d', '#97162a', '#ffffff', '#fff8f2')],
    facts: facts({ blessing: 'Please join us for a', title: 'Bridal Shower', message: 'to celebrate the bride-to-be', names: 'Amelia Hart', date: day(2027, 4, 10), time: '1 PM to 4 PM', venue: 'The Conservatory\n31 Park Row, Richmond', hosts: 'With love from Nora and June', rsvp: 'RSVP to Nora, 555 0167' }),
    draw: (k) => ({ bg: background(k.page, k.page, { pattern: 'stripes', patternColor: k.d, patternOpacity: 0.28 }), els: [
      ornament('scallop', 70, 150, 940, 1290, [k.soft, k.a, k.b]), ornament('bow', 340, 30, 400, 330, [k.a, k.b, k.b]),
      fact('blessing', [220, 400, 640, 56], 'cormorant', 44, k.ink, { italic: true }), fact('title', [180, 462, 720, 230], 'playfair', 112, k.b, { lineHeight: 1.02 }), fact('message', [200, 706, 680, 54], 'cormorant', 42, k.ink, { italic: true }), fact('names', [170, 768, 740, 130], 'vibes', 118, k.ink),
      fact('date', [180, 926, 720, 54], 'playfair', 38, k.ink), fact('time', [200, 982, 680, 48], 'playfair', 34, k.ink), fact('venue', [200, 1042, 680, 96], 'cormorant', 40, k.ink, { lineHeight: 1.2 }), fact('hosts', [200, 1160, 680, 48], 'cormorant', 36, k.b, { italic: true }), fact('rsvp', [200, 1218, 680, 42], 'playfair', 28, k.ink),
    ] }),
  },
  {
    slug: 'lemon-grove', name: 'Lemon Grove', about: 'Fat lemons and white blossom in two corners.', shape: 'five7',
    for: ['bridal-shower', 'dinner', 'adult-birthday', 'pool-party', 'engagement'], themes: ['summer', 'fruit', 'fresh'],
    ways: [way('Lemon', '#fffef5', '#27482f', '#ffd23c', '#3d7a4b', '#5c9c62'), way('Orange', '#fff8ef', '#3a3c22', '#ff9a3c', '#5c7a34', '#7d9a4a'), way('Blue tile', '#e4f0fa', '#1e3f73', '#ffd84d', '#2e6b57', '#4f9279')],
    facts: facts({ blessing: 'Life gave us lemons', title: 'Garden Lunch', names: 'for Harper', message: 'Long table, cold drinks, no speeches', date: day(2027, 6, 5), time: '12 noon', venue: 'Our backyard\n77 Alder Road, Sacramento', rsvp: 'Let us know by May 28' }),
    draw: (k) => ({ bg: page(k), els: [
      ...corners('lemons', ['tl', 'br'], 700, 700, P57, [k.a, k.b, k.d], 30),
      fact('blessing', [360, 440, 620, 70], 'dancing', 60, k.b, { align: 'right' }), fact('title', [100, 560, 880, 260], 'dmserif', 160, k.ink, { lineHeight: 0.95 }), fact('names', [140, 822, 800, 90], 'dancing', 78, k.b),
      fact('date', [90, 960, 640, 54], 'josefin', 36, k.ink, { align: 'left', bold: true }), fact('time', [90, 1016, 600, 46], 'josefin', 34, k.ink, { align: 'left' }), fact('venue', [90, 1072, 560, 100], 'josefin', 34, k.ink, { align: 'left', lineHeight: 1.35 }), fact('message', [90, 1200, 430, 104], 'cormorant', 40, k.ink, { align: 'left', italic: true, lineHeight: 1.15 }), fact('rsvp', [90, 1330, 380, 76], 'josefin', 28, k.b, { align: 'left', lineHeight: 1.3 }),
    ] }),
  },
  {
    slug: 'years-in-bloom', name: 'Years in Bloom', about: 'The number of years, as large as it deserves, between climbing flowers.', shape: 'five7',
    for: ['anniversary', 'milestone-birthday'], themes: ['floral', 'foil', 'elegant'],
    ways: [way('Silver', '#f4f6f8', '#364452', '#c4b1d4', '#7d6a97', '#8ba08f', '#7c8a98'), way('Gold', '#fffaf0', '#4a371a', '#f3c1ae', '#cf7a68', '#90a07b', '#b8862f'), way('Ruby', '#fdf3f1', '#5e1423', '#ee9aa0', '#b3213b', '#7f9576', '#b3213b')],
    facts: facts({ blessing: 'Celebrating', title: '25', message: 'years of marriage', names: 'Helen & Peter', date: day(2027, 8, 7), time: '5 PM', venue: 'Lakeview Hall\nMadison, Wisconsin', hosts: 'Hosted by their children', rsvp: 'RSVP by July 20' }),
    draw: (k) => ({ bg: page(k), els: [
      ornament('vine', 10, 30, 210, 1452, [k.a, k.b, k.d]), ornament('vine', 860, 30, 210, 1452, [k.a, k.b, k.d], { flipX: true }),
      fact('blessing', [230, 150, 620, 56], 'marcellus', 36, k.ink, caps(10)), fact('title', [200, 214, 680, 430], 'playfair', 440, k.soft, { finish: 'foil', lineHeight: 0.95 }), fact('message', [230, 662, 620, 64], 'cormorant', 54, k.ink, { italic: true }), fact('names', [215, 744, 650, 210], 'pinyon', 124, k.ink, { lineHeight: 0.95 }),
      fact('date', [225, 990, 630, 52], 'marcellus', 36, k.ink), fact('time', [230, 1044, 620, 46], 'marcellus', 34, k.ink), fact('venue', [230, 1104, 620, 100], 'cormorant', 42, k.ink, { lineHeight: 1.2 }), fact('hosts', [230, 1236, 620, 48], 'cormorant', 36, k.ink, { italic: true }), fact('rsvp', [230, 1300, 620, 42], 'marcellus', 26, k.soft, caps(4)),
    ] }),
  },
  {
    slug: 'golden-hour', name: 'Golden Hour', about: 'One full photo with the news set quietly on top.', shape: 'seven5', photo: true,
    for: ['save-the-date', 'engagement', 'wedding'], themes: ['photo', 'modern', 'romantic'],
    ways: [way('Cream', '#fff8ea', '#3e2e22', '#c99a54', '#a3743a', '#fff8ea', '#fff8ea'), way('Ink', '#1e2430', '#f7f2e7', '#e0b978', '#e0b978', '#f7f2e7', '#1e2430'), way('Rose', '#fbe6e2', '#612c36', '#cc7f79', '#a64f57', '#fbe6e2', '#fbe6e2')],
    facts: facts({ title: 'Save our date', names: 'Zoe & Aaron', date: day(2028, 6, 17), venue: 'Santa Fe, New Mexico', message: 'Invitation to follow' }),
    draw: (k) => ({ bg: page(k), els: [
      photo([0, 0, 1512, 1080]), panel([70, 590, 760, 420], k.soft, 0, { opacity: 0.94 }), outline([88, 608, 724, 384], k.a, 2),
      fact('title', [120, 634, 660, 42], 'josefin', 30, k.b, caps(10)), fact('names', [110, 682, 680, 130], 'playfair', 96, k.ink, { italic: true }), fact('date', [120, 824, 660, 48], 'josefin', 34, k.ink, { letterSpacing: 1 }), fact('venue', [120, 874, 660, 44], 'josefin', 32, k.ink), fact('message', [120, 930, 660, 40], 'cormorant', 32, k.b, { italic: true }),
    ] }),
  },
  {
    slug: 'soft-wash', name: 'Soft Wash', about: 'Pools of watercolour drying behind a formal script.', shape: 'seven5',
    for: ['wedding', 'bridal-shower', 'baptism', 'anniversary', 'baby-shower'], themes: ['watercolour', 'romantic', 'pastel'],
    ways: [way('Peach and pink', '#fffdfb', '#5b3038', '#ffc9a8', '#f6a5b4', '#ffe0b8'), way('Sea', '#fbfeff', '#1f4457', '#a8dbe6', '#9cc3ee', '#c9ecd9'), way('Lilac', '#fefcff', '#43305f', '#d9c0f0', '#b9b6f0', '#f6cbe0')],
    facts: facts({ blessing: 'You are warmly invited to the wedding of', names: 'Lily & Samuel', date: day(2027, 5, 1), time: '2 PM', venue: 'Bluebell Hall, Lexington, Kentucky', message: 'Reception on the lawn until late', rsvp: 'Please reply by April 2' }),
    draw: (k) => ({ bg: page(k), els: [
      ornament('wash', -60, -60, 1632, 1200, [k.a, k.b, k.d]), panel([170, 130, 1172, 820], '#ffffff', 26, { opacity: 0.66 }),
      fact('blessing', [250, 210, 1012, 52], 'cormorant', 44, k.ink, { italic: true }), fact('names', [200, 276, 1112, 230], 'pinyon', 186, k.ink, { lineHeight: 1 }), fact('date', [250, 540, 1012, 60], 'marcellus', 46, k.ink, caps(3)), fact('time', [250, 606, 1012, 50], 'marcellus', 38, k.ink),
      fact('venue', [250, 672, 1012, 56], 'cormorant', 46, k.ink), fact('message', [250, 734, 1012, 50], 'cormorant', 40, k.ink, { italic: true }), fact('rsvp', [250, 834, 1012, 42], 'marcellus', 27, k.ink, caps(5)),
    ] }),
  },
];
