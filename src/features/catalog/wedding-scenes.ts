import { background, caps, corners, day, dome, fact, facts, ornament, outline, P57, page, panel, photo, rule, say, shape, tilt, way, type Design } from './kit';

/** Weddings with a place or a story in them: meadows, mountains, the coast, a newspaper, a boarding pass. */
export const weddingScenes: Design[] = [
  {
    slug: 'wildflower-meadow', name: 'Wildflower Meadow', about: 'Poppies, daisies and long grass growing up from the foot of the card.', shape: 'five7',
    for: ['wedding', 'bridal-shower', 'engagement', 'anniversary', 'tea'], themes: ['floral', 'garden', 'summer', 'rustic'],
    ways: [way('Summer', '#fffdf6', '#2f3f2c', '#e8604c', '#5b78c7', '#6f9457'), way('Dusk', '#232a4a', '#f7ecdf', '#f29ab0', '#f2c46b', '#6f9a86'), way('Honey', '#fff3d9', '#54371c', '#ef9a3a', '#e6b52c', '#8a9450')],
    facts: facts({ blessing: 'Out where the wild things bloom', names: 'Nora & Finn', title: 'are getting married', date: day(2027, 6, 19), time: '4 PM, shoes optional', venue: 'Hollow Hill Farm\nWoodstock, Vermont', rsvp: 'RSVP by May 10' }),
    draw: (k) => ({ bg: page(k), els: [
      ornament('meadow', -20, 880, 1120, 640, [k.a, k.b, k.d]),
      fact('blessing', [140, 116, 800, 56], 'cormorant', 44, k.ink, { italic: true }), fact('names', [50, 176, 980, 270], 'sacramento', 240, k.ink, { lineHeight: 1 }), fact('title', [140, 450, 800, 48], 'marcellus', 34, k.ink, caps(8)),
      rule([480, 534, 120, 4], k.a, 4), fact('date', [120, 570, 840, 58], 'marcellus', 42, k.ink), fact('time', [140, 632, 800, 50], 'cormorant', 40, k.ink, { italic: true }), fact('venue', [140, 698, 800, 110], 'marcellus', 36, k.ink, { lineHeight: 1.35 }), fact('rsvp', [240, 834, 600, 44], 'marcellus', 27, k.ink, caps(5)),
    ] }),
  },
  {
    slug: 'painted-tiles', name: 'Painted Tiles', about: 'A border of hand-painted tiles from a sunny courtyard.', shape: 'five7',
    for: ['wedding', 'dinner', 'engagement', 'anniversary', 'bridal-shower'], themes: ['mediterranean', 'summer', 'pattern', 'elegant'],
    ways: [way('Cobalt', '#fdfaf1', '#1c3f8f', '#2456b8', '#f3b52f', '#fbf8ee'), way('Terracotta', '#fdf5ea', '#7a3018', '#c2562f', '#2f7f79', '#fbf0e0'), way('Olive', '#fbf9ee', '#454d22', '#6e7a34', '#e39a3a', '#f8f4e2')],
    facts: facts({ blessing: 'Under the lemon trees', names: 'Lucia & Mateo', message: 'will marry, and then there will be pasta', date: day(2027, 9, 4), time: '5:30 PM', venue: 'Villa Serena\nSanta Barbara, California', rsvp: 'Reply by July 30' }),
    draw: (k) => ({ bg: page(k), els: [
      ornament('tiles', 0, 0, 1080, 1512, [k.a, k.b, k.d]), outline([163, 165, 754, 1182], k.a, 4),
      fact('blessing', [210, 260, 660, 48], 'josefin', 32, k.ink, caps(7)), fact('names', [195, 340, 690, 340], 'italiana', 158, k.ink, { lineHeight: 1.02 }), fact('message', [230, 706, 620, 104], 'cormorant', 42, k.ink, { italic: true, lineHeight: 1.15 }),
      ornament('divider', 340, 834, 400, 44, [k.a, k.b, k.a]), fact('date', [200, 906, 680, 54], 'josefin', 37, k.ink, { bold: true }), fact('time', [220, 964, 640, 48], 'josefin', 34, k.ink), fact('venue', [220, 1034, 640, 104], 'josefin', 34, k.ink, { lineHeight: 1.4 }), fact('rsvp', [220, 1210, 640, 44], 'josefin', 27, k.ink, caps(5)),
    ] }),
  },
  {
    slug: 'above-the-treeline', name: 'Above the Treeline', about: 'Snowy peaks at first light with a dark row of firs below.', shape: 'five7',
    for: ['wedding', 'save-the-date', 'engagement', 'anniversary'], themes: ['mountains', 'outdoors', 'modern', 'rustic'],
    ways: [way('First light', '#f6cdb8', '#3c2f4f', '#b9a4c4', '#8a7fa6', '#33304f', '#fff0dc'), way('Clear day', '#cfe4f2', '#17384a', '#a9bfd6', '#6f93a8', '#1f4045', '#f7fbfd'), way('Moonlit', '#131c3a', '#f2efe2', '#5c6f9c', '#3a4d7a', '#0c1228', '#33457a')],
    facts: facts({ title: 'Meet us at the top', names: 'Hazel & Owen', message: 'are tying the knot in the mountains', date: day(2027, 9, 25), time: '3 PM', venue: 'Timberline Lodge Meadow\nEstes Park, Colorado', rsvp: 'RSVP by August 14 and pack a sweater' }),
    draw: (k) => ({ bg: background(k.page, k.soft), els: [
      shape('ellipse', 706, 690, 240, 240, { fill: k.page === '#131c3a' ? '#f4ecd0' : '#fff8e4' }), ornament('mountains', 0, 780, 1080, 732, [k.a, k.b, k.d]),
      fact('title', [140, 104, 800, 46], 'josefin', 32, k.ink, caps(9)), fact('names', [50, 162, 980, 190], 'italiana', 164, k.ink, { lineHeight: 1 }), fact('message', [140, 356, 800, 56], 'cormorant', 44, k.ink, { italic: true }),
      fact('date', [120, 446, 840, 54], 'josefin', 38, k.ink, { bold: true }), fact('time', [140, 502, 800, 46], 'josefin', 34, k.ink), fact('venue', [140, 554, 800, 98], 'josefin', 33, k.ink, { lineHeight: 1.35 }), fact('rsvp', [120, 1434, 840, 44], 'josefin', 29, '#ffffff', { letterSpacing: 2 }),
    ] }),
  },
  {
    slug: 'sealed-with-wax', name: 'Sealed with Wax', about: 'The back of a lined envelope, closed with a wax seal and a sprig.', shape: 'five7',
    for: ['save-the-date', 'wedding', 'engagement', 'anniversary'], themes: ['classic', 'elegant', 'romantic'],
    ways: [way('Forest', '#f9f4e8', '#24392f', '#24493c', '#c9b483', '#6d8a6c', '#9c1f33'), way('Dusty rose', '#fdf5f2', '#5b2c38', '#d9a3a5', '#fbe9e4', '#8d9c80', '#a8743c'), way('Ink', '#f3f4f6', '#1d2740', '#1f2b4d', '#aab6d3', '#7d8fa0', '#b98a3e')],
    facts: facts({ title: 'Save the date', names: 'Clara & Julian', date: day(2027, 10, 2), venue: 'Newport, Rhode Island', message: 'A proper invitation is on its way' }),
    draw: (k) => ({ bg: background(k.page, k.page, { pattern: 'grain', patternColor: k.ink, patternOpacity: 0.04 }), els: [
      ornament('envelope-flap', 0, 0, 1080, 720, [k.a, k.b, k.b]), ornament('wax-seal', 350, 480, 380, 380, [k.soft, k.page, k.d]),
      fact('title', [140, 910, 800, 56], 'marcellus', 42, k.ink, caps(12)), fact('names', [50, 966, 980, 210], 'vibes', 172, k.ink, { lineHeight: 1 }), fact('date', [100, 1218, 880, 58], 'marcellus', 40, k.ink, { letterSpacing: 1 }), fact('venue', [140, 1278, 800, 50], 'marcellus', 34, k.ink), fact('message', [140, 1374, 800, 50], 'cormorant', 38, k.ink, { italic: true }),
    ] }),
  },
  {
    slug: 'written-in-the-stars', name: 'Written in the Stars', about: 'The moon from new to full, on an arc over names in foil.', shape: 'five7',
    for: ['wedding', 'engagement', 'anniversary', 'new-year', 'cocktail'], themes: ['celestial', 'stars', 'foil', 'dark'],
    ways: [way('Midnight', '#141b38', '#f1ead8', '#f6e6b8', '#d8b25a', '#f6e6b8', '#e4bd6d'), way('Aubergine', '#2d1636', '#f6e7e3', '#fbe0cf', '#d99a7c', '#fbe0cf', '#eab09b'), way('Parchment', '#f6eedb', '#2c2a4a', '#fffaf0', '#8a6a2a', '#a97e2f', '#8a6a2a')],
    facts: facts({ blessing: 'By the light of the moon', names: 'Selene & Jude', message: 'invite you to an evening wedding', date: day(2027, 8, 14), time: '8 PM, as the stars come out', venue: 'The Old Observatory\nFlagstaff, Arizona', rsvp: 'RSVP by July 12' }),
    draw: (k) => ({ bg: page(k), els: [
      ornament('stars', 70, 70, 940, 330, [k.b, k.d, k.b], { opacity: 0.7 }), outline([44, 44, 992, 1424], k.b, 3, 26), outline([60, 60, 960, 1392], k.b, 1.5, 16), ornament('moons', 60, 100, 960, 560, [k.a, k.b, k.d]),
      fact('blessing', [250, 620, 580, 46], 'marcellus', 30, k.ink, caps(6)), fact('names', [120, 676, 840, 230], 'cinzel', 112, k.soft, { finish: 'foil', lineHeight: 1.12 }), fact('message', [160, 916, 760, 56], 'cormorant', 44, k.ink, { italic: true }), ornament('divider', 340, 996, 400, 40, [k.b, k.d, k.b]),
      fact('date', [130, 1064, 820, 56], 'marcellus', 40, k.ink), fact('time', [140, 1122, 800, 50], 'cormorant', 40, k.ink, { italic: true }), fact('venue', [140, 1186, 800, 104], 'marcellus', 34, k.ink, { lineHeight: 1.4 }), fact('rsvp', [140, 1346, 800, 42], 'marcellus', 26, k.b, caps(6)),
    ] }),
  },
  {
    slug: 'magnolia-morning', name: 'Magnolia Morning', about: 'Two magnolia branches in full bloom reaching for each other.', shape: 'five7',
    for: ['wedding', 'bridal-shower', 'baptism', 'anniversary', 'tea'], themes: ['floral', 'spring', 'elegant', 'garden'],
    ways: [way('Blush', '#fffaf8', '#4a2f38', '#fbe3e4', '#d77f95', '#5f8069'), way('Green leaf', '#20382f', '#f6efe0', '#fbf3e4', '#dba98a', '#7fa08c'), way('Sky', '#e6f0f7', '#26405c', '#fdf6fb', '#c58fbe', '#5d8a86')],
    facts: facts({ blessing: 'Please join us as', names: 'Julia & Marcus', message: 'say I do', date: day(2028, 4, 8), time: '11 in the morning', venue: 'Magnolia House Gardens\nCharleston, South Carolina', rsvp: 'RSVP by March 4' }),
    draw: (k) => ({ bg: page(k), els: [
      ...corners('magnolia', ['tl', 'br'], 600, 600, P57, [k.a, k.b, k.d], 24),
      fact('blessing', [240, 526, 600, 52], 'cormorant', 44, k.ink, { italic: true }), fact('names', [60, 590, 960, 180], 'italiana', 158, k.ink, { lineHeight: 1 }), fact('message', [240, 772, 600, 60], 'cormorant', 50, k.ink, { italic: true }),
      fact('date', [170, 872, 740, 54], 'marcellus', 38, k.ink, { letterSpacing: 1 }), fact('time', [220, 930, 640, 48], 'marcellus', 33, k.ink), fact('venue', [240, 992, 600, 104], 'marcellus', 33, k.ink, { lineHeight: 1.4 }), fact('rsvp', [290, 1122, 500, 42], 'marcellus', 25, k.ink, caps(5)),
    ] }),
  },
  {
    slug: 'two-seats-together', name: 'Two Seats Together', about: 'A boarding pass for a wedding worth travelling to.', shape: 'seven5',
    for: ['save-the-date', 'wedding', 'engagement'], themes: ['travel', 'modern', 'playful'],
    ways: [way('Sky', '#bfe0f2', '#1c3a5c', '#ffffff', '#2c6fb0', '#e8604c', '#ffffff'), way('Coral', '#ffc9b8', '#5a2430', '#ffffff', '#e2604f', '#2f7f86', '#fffaf5'), way('Night flight', '#1b2748', '#22305a', '#fdf3da', '#c9973c', '#d8503e', '#fdf8ea')],
    facts: facts({ title: 'Save the date', names: 'Priya & Daniel', date: day(2027, 11, 13), venue: 'Tulum, Mexico', message: 'Check your passport. Details to follow.' }),
    draw: (k) => { const white = k.soft; return { bg: page(k), els: [
      panel([70, 140, 1372, 800], white, 44), panel([70, 140, 1372, 170], k.b, 44), panel([70, 230, 1372, 80], k.b), shape('ellipse', 1062, 104, 72, 72, { fill: k.page }), shape('ellipse', 1062, 904, 72, 72, { fill: k.page }), panel([1095, 326, 6, 562], k.page),
      ornament('plane', 130, 330, 900, 300, [k.b, k.ink, k.d]),
      say('Boarding pass', [130, 178, 700, 100], 'bebas', 88, white, { align: 'left', letterSpacing: 4 }), fact('names', [130, 626, 900, 130], 'dmserif', 106, k.ink, { align: 'left' }),
      say('Departs', [130, 774, 420, 32], 'poppins', 23, k.b, { align: 'left', ...caps(3) }), fact('date', [130, 806, 520, 46], 'poppins', 30, k.ink, { align: 'left', bold: true }), say('Destination', [690, 774, 340, 32], 'poppins', 23, k.b, { align: 'left', ...caps(3) }), fact('venue', [690, 806, 340, 46], 'poppins', 30, k.ink, { align: 'left', bold: true }), fact('message', [130, 866, 900, 42], 'poppins', 26, k.ink, { align: 'left' }),
      fact('title', [1126, 182, 290, 92], 'bebas', 54, white), say('Seats', [1136, 356, 270, 32], 'poppins', 23, k.b, caps(3)), say('1A + 1B', [1126, 388, 290, 100], 'bebas', 92, k.ink), fact('names', [1132, 516, 278, 90], 'dmserif', 38, k.ink), fact('date', [1132, 622, 278, 84], 'poppins', 25, k.ink, { lineHeight: 1.4 }), ornament('hearts', 1150, 730, 240, 150, [k.d, k.b, k.d]),
    ] }; },
  },
  {
    slug: 'photo-booth', name: 'Photo Booth', about: 'Three snaps on one strip, the way the machine prints them.', shape: 'five7', photo: true,
    for: ['save-the-date', 'engagement', 'wedding', 'anniversary', 'adult-birthday'], themes: ['photo', 'retro', 'playful'],
    ways: [way('Cherry', '#d43a3f', '#fff6e8', '#ffd35a', '#fff6e8', '#2b1a1c', '#fffdf7'), way('Black and white', '#f4f1ea', '#1c1b1f', '#1c1b1f', '#1c1b1f', '#8a8580', '#1c1b1f'), way('Sage', '#b7c9b1', '#26392c', '#f6efdc', '#26392c', '#5f7f63', '#fffdf5')],
    facts: facts({ title: 'Save the date', names: 'Ivy & Theo', date: day(2027, 7, 24), venue: 'Portland, Maine', message: 'Four flashes, one yes' }),
    draw: (k) => ({ bg: background(k.page, k.page, { pattern: 'dots', patternColor: k.ink, patternOpacity: 0.09 }), els: [
      ...tilt([panel([90, 86, 410, 1340], k.soft, 10), photo([122, 118, 346, 392]), photo([122, 534, 346, 392]), photo([122, 950, 346, 392]), ornament('hearts', 215, 1354, 160, 60, [k.page, k.page, k.page])], -3.5),
      fact('title', [560, 200, 470, 220], 'bebas', 130, k.a, { align: 'left', lineHeight: 0.95 }), fact('names', [560, 460, 480, 380], 'dmserif', 150, k.ink, { align: 'left', lineHeight: 1 }), rule([564, 880, 130, 6], k.a, 6),
      fact('date', [560, 920, 470, 110], 'poppins', 38, k.ink, { align: 'left', bold: true, lineHeight: 1.35 }), fact('venue', [560, 1040, 470, 54], 'poppins', 35, k.ink, { align: 'left' }), fact('message', [560, 1320, 470, 60], 'dancing', 46, k.ink, { align: 'left' }),
    ] }),
  },
  {
    slug: 'chapel-window', name: 'Chapel Window', about: 'Coloured glass and lead round a tall church arch.', shape: 'five7',
    for: ['wedding', 'baptism', 'anniversary'], themes: ['classic', 'church', 'colorful'],
    ways: [way('Jewel', '#262338', '#2f2540', '#b3213b', '#2456b8', '#e6a72e', '#fffaf0'), way('Rose', '#efe0da', '#5b2c38', '#d2788c', '#7f9fb8', '#efc27a', '#fffdfa'), way('Sea', '#d7e6e4', '#1f4148', '#2f8f8c', '#3f6fae', '#f0b45a', '#fdfefb')],
    facts: facts({ blessing: 'Together with their parents', names: 'Theresa & Paul', message: 'ask you to share in their wedding day', date: day(2027, 5, 15), time: '2 in the afternoon', venue: 'Saint Cecilia Church\nSt. Louis, Missouri', rsvp: 'Reply by April 17' }),
    draw: (k) => ({ bg: page(k), els: [
      dome([146, 62, 788, 1390], k.soft), ornament('stained-glass', 140, 56, 800, 1400, [k.a, k.b, k.d]),
      fact('blessing', [255, 376, 570, 44], 'marcellus', 27, k.ink, caps(3)), fact('names', [240, 432, 600, 270], 'pinyon', 136, k.a, { lineHeight: 0.95 }), fact('message', [270, 716, 540, 100], 'cormorant', 40, k.ink, { italic: true, lineHeight: 1.15 }),
      rule([480, 846, 120, 4], k.d, 4), fact('date', [245, 884, 590, 52], 'marcellus', 34, k.ink), fact('time', [255, 940, 570, 48], 'cormorant', 40, k.ink, { italic: true }), fact('venue', [255, 1006, 570, 104], 'marcellus', 33, k.ink, { lineHeight: 1.4 }), fact('rsvp', [255, 1230, 570, 42], 'marcellus', 25, k.ink, caps(5)),
    ] }),
  },
  {
    slug: 'dried-grasses', name: 'Dried Grasses', about: 'Feathery pampas in front of a low, warm sun.', shape: 'five7',
    for: ['wedding', 'engagement', 'bridal-shower', 'adult-birthday'], themes: ['boho', 'rustic', 'modern', 'fall'],
    ways: [way('Sand', '#f6ecdf', '#4f3526', '#d9b48a', '#c08a62', '#8f7a52', '#eac7a0'), way('Rust', '#8f3d24', '#fff0de', '#f0cfa4', '#dfa06c', '#e2c08c', '#b9582f'), way('Mauve', '#efe3e6', '#4d2f3f', '#d8b3b4', '#b98592', '#8b7a76', '#dcb8bf')],
    facts: facts({ names: 'Willow & James', blessing: 'are making it official', date: day(2027, 10, 9), time: 'Vows at 4, supper at 6', venue: 'Desert Rose Ranch\nJoshua Tree, California', message: 'Bring a layer for the bonfire', rsvp: 'RSVP by September 1' }),
    draw: (k) => ({ bg: page(k), els: [
      shape('ellipse', 470, 620, 700, 700, { fill: k.soft }), ornament('pampas', 380, 600, 780, 930, [k.a, k.b, k.d]),
      fact('names', [80, 100, 920, 330], 'cormorant', 178, k.ink, { align: 'left', lineHeight: 0.92 }), fact('blessing', [84, 462, 900, 60], 'dancing', 54, k.ink, { align: 'left' }),
      fact('date', [84, 560, 760, 54], 'josefin', 38, k.ink, { align: 'left', bold: true }), fact('time', [84, 618, 560, 48], 'josefin', 34, k.ink, { align: 'left' }), fact('venue', [84, 690, 420, 150], 'josefin', 34, k.ink, { align: 'left', lineHeight: 1.35 }), fact('message', [84, 1180, 330, 110], 'cormorant', 40, k.ink, { align: 'left', italic: true, lineHeight: 1.15 }), fact('rsvp', [84, 1340, 330, 84], 'josefin', 28, k.ink, { align: 'left', lineHeight: 1.35 }),
    ] }),
  },
  {
    slug: 'two-swans', name: 'Two Swans', about: 'A pair of swans whose necks make a heart.', shape: 'square',
    for: ['wedding', 'anniversary', 'engagement', 'bridal-shower'], themes: ['romantic', 'animals', 'classic'],
    ways: [way('Lake', '#cfe3ea', '#1f4457', '#ffffff', '#ef8b3a', '#6fa0b8'), way('Blush', '#f6d5d3', '#66283a', '#ffffff', '#e0703f', '#cf8f95'), way('Moonlight', '#1c2947', '#f3ecdc', '#fbf8ef', '#f0a04b', '#6b83b5')],
    facts: facts({ names: 'Margot & Elias', title: 'found each other, and are keeping it that way', date: day(2027, 5, 8), time: '1 PM', venue: 'Boathouse on the Lake, Chicago', rsvp: 'RSVP by April 9' }),
    draw: (k) => ({ bg: page(k), els: [
      ornament('swans', 170, 70, 740, 440, [k.a, k.b, k.d]),
      fact('names', [70, 512, 940, 170], 'pinyon', 148, k.ink, { lineHeight: 1 }), fact('title', [120, 724, 840, 54], 'cormorant', 42, k.ink, { italic: true }), fact('date', [120, 796, 840, 52], 'marcellus', 38, k.ink), fact('time', [140, 850, 800, 46], 'marcellus', 33, k.ink), fact('venue', [120, 898, 840, 48], 'marcellus', 33, k.ink), fact('rsvp', [140, 978, 800, 40], 'marcellus', 25, k.ink, caps(5)),
    ] }),
  },
  {
    slug: 'by-the-shore', name: 'By the Shore', about: 'Coral, a starfish and scallop shells above a line of surf.', shape: 'five7',
    for: ['wedding', 'pool-party', 'save-the-date', 'bridal-shower', 'engagement'], themes: ['beach', 'summer', 'coastal'],
    ways: [way('Coral', '#fff6ee', '#24505a', '#f7b7a0', '#f0785a', '#ff9c86', '#8fd0cf'), way('Seafoam', '#eaf6f1', '#1d4c50', '#f3d2b8', '#e79a74', '#5faea2', '#7cc4b8'), way('Deep blue', '#17324f', '#fdf3e4', '#f6cdb4', '#f09a78', '#e8746a', '#2f6c8f')],
    facts: facts({ title: 'Sand in our shoes', names: 'Skye & Noel', message: 'are getting married at the water’s edge', date: day(2027, 7, 31), time: '5 PM, before high tide', venue: 'Driftwood Beach\nJekyll Island, Georgia', rsvp: 'RSVP by June 26' }),
    draw: (k) => ({ bg: page(k), els: [
      ornament('waves', 0, 1300, 1080, 212, [k.soft, '#ffffff', k.soft]), ornament('shells', -20, -20, 700, 700, [k.a, k.b, k.d]),
      fact('title', [560, 210, 440, 160], 'dancing', 66, k.ink, { align: 'right', lineHeight: 1.05 }), fact('names', [60, 616, 960, 220], 'vibes', 190, k.ink, { lineHeight: 1 }), fact('message', [140, 878, 800, 56], 'cormorant', 44, k.ink, { italic: true }),
      fact('date', [120, 958, 840, 54], 'josefin', 38, k.ink, { bold: true }), fact('time', [140, 1014, 800, 48], 'josefin', 34, k.ink), fact('venue', [140, 1070, 800, 100], 'josefin', 34, k.ink, { lineHeight: 1.35 }), fact('rsvp', [140, 1206, 800, 42], 'josefin', 27, k.ink, caps(4)),
    ] }),
  },
  {
    slug: 'shapes-of-us', name: 'Shapes of Us', about: 'Plain circles and squares that turn out to fit.', shape: 'five7',
    for: ['wedding', 'save-the-date', 'engagement', 'business', 'party'], themes: ['modern', 'geometric', 'bold', 'colorful'],
    ways: [way('Primary', '#fbf4e6', '#1f2440', '#e4572e', '#2a4a9c', '#f2b632'), way('Garden', '#f6f3e8', '#1f3b30', '#2f7a57', '#f09a8a', '#e2b33c'), way('Berry', '#fdf1f0', '#4a1536', '#c22f63', '#f29a6c', '#6b4aa0')],
    facts: facts({ title: 'We’re getting married', names: 'Ada & Miles', date: day(2027, 8, 28), time: '4:30 PM', venue: 'The Printworks\nMinneapolis, Minnesota', message: 'Dinner, dancing, very good chairs', rsvp: 'RSVP by August 1' }),
    draw: (k) => ({ bg: page(k), els: [
      ornament('geometry', 0, 0, 1080, 810, [k.a, k.b, k.d]),
      fact('title', [70, 862, 940, 50], 'poppins', 36, k.ink, { align: 'left', bold: true }), fact('names', [66, 912, 950, 190], 'dmserif', 176, k.ink, { align: 'left', lineHeight: 1 }), rule([70, 1130, 940, 6], k.ink, 5),
      fact('date', [70, 1162, 470, 100], 'poppins', 35, k.ink, { align: 'left', bold: true, lineHeight: 1.35 }), fact('time', [70, 1266, 470, 48], 'poppins', 34, k.ink, { align: 'left' }), fact('venue', [570, 1162, 450, 100], 'poppins', 34, k.ink, { align: 'left', lineHeight: 1.4 }), fact('message', [570, 1266, 450, 90], 'poppins', 29, k.ink, { align: 'left', lineHeight: 1.35 }), fact('rsvp', [70, 1396, 940, 44], 'poppins', 30, k.ink, { align: 'left', bold: true }),
    ] }),
  },
  {
    slug: 'winter-vows', name: 'Winter Vows', about: 'Pine boughs, red berries and slow snow over foil script.', shape: 'five7', moving: true,
    for: ['wedding', 'engagement', 'christmas', 'anniversary'], themes: ['winter', 'snow', 'foil', 'animated'],
    ways: [way('Evergreen', '#12342c', '#f6f1e2', '#c9363f', '#2f6a52', '#1f5341', '#e4c27a'), way('White', '#f7fafb', '#22423a', '#c9363f', '#4c8168', '#2f6350', '#a97e2f'), way('Frost', '#1f3a5c', '#f0f5fb', '#dbe7f5', '#5d86ad', '#3f678f', '#dbe3ef')],
    facts: facts({ blessing: 'Baby, it’s cold outside', names: 'Holly & Grant', message: 'are getting married by the fire', date: day(2027, 12, 11), time: '4 PM, just before dark', venue: 'Birchwood Lodge\nStowe, Vermont', rsvp: 'RSVP by November 6' }),
    draw: (k) => ({ bg: page(k), effect: 'snow', glow: k.page === '#f7fafb' ? '#cfe0e8' : '#ffffff', els: [
      ...corners('pine', ['tl', 'tr'], 640, 640, P57, [k.a, k.b, k.d], 30), ornament('waves', 0, 1330, 1080, 182, k.page === '#f7fafb' ? ['#dfeaf0', '#e9f1f5', '#ffffff'] : ['#c9d9e4', '#e3edf3', '#ffffff']),
      fact('blessing', [200, 540, 680, 60], 'cormorant', 46, k.ink, { italic: true }), fact('names', [50, 592, 980, 230], 'vibes', 196, k.soft, { finish: 'foil', lineHeight: 1 }), fact('message', [140, 860, 800, 56], 'cormorant', 44, k.ink, { italic: true }),
      fact('date', [120, 940, 840, 56], 'marcellus', 40, k.ink), fact('time', [140, 1000, 800, 50], 'marcellus', 34, k.ink), fact('venue', [140, 1062, 800, 104], 'marcellus', 35, k.ink, { lineHeight: 1.4 }), fact('rsvp', [140, 1212, 800, 44], 'marcellus', 27, k.soft, caps(6)),
    ] }),
  },
  {
    slug: 'front-page', name: 'Front Page', about: 'The wedding as headline news, with your photo above the fold.', shape: 'five7', photo: true,
    for: ['wedding', 'save-the-date', 'engagement', 'anniversary', 'milestone-birthday'], themes: ['photo', 'retro', 'typographic', 'playful'],
    ways: [way('Newsprint', '#f4efe2', '#1d1b1a', '#1d1b1a', '#1d1b1a', '#1d1b1a', '#e6dfcd'), way('Pink pages', '#fbe0d3', '#3a1a22', '#3a1a22', '#3a1a22', '#3a1a22', '#f4c8b6'), way('Late edition', '#1d1f26', '#f3eedf', '#f3eedf', '#f3eedf', '#f3eedf', '#2e313b')],
    facts: facts({ names: 'Nina & Theo to Wed', title: 'Families delighted. Cake expected.', date: day(2027, 6, 5), time: 'Ceremony at 3 PM', venue: 'City Hall, then The Press Club\nBaltimore, Maryland', message: 'Two people have had one very good idea. Sources say there will be vows, a long lunch and a band that knows all the words.', rsvp: 'Send your reply to the editors by May 8' }),
    draw: (k) => ({ bg: background(k.page, k.page, { pattern: 'grain', patternColor: k.ink, patternOpacity: 0.05 }), els: [
      say('The Good News', [60, 56, 960, 150], 'blackletter', 142, k.ink), rule([60, 214, 960, 8], k.ink, 7), fact('date', [60, 230, 600, 42], 'cormorant', 32, k.ink, { align: 'left', bold: true }), say('Price: one reply', [660, 230, 360, 42], 'cormorant', 32, k.ink, { align: 'right', italic: true }), rule([60, 278, 960, 4], k.ink, 3),
      fact('names', [60, 300, 960, 170], 'abril', 112, k.ink, { lineHeight: 1 }), fact('title', [60, 472, 960, 60], 'playfair', 42, k.ink, { italic: true }), photo([60, 560, 580, 640]),
      fact('message', [672, 556, 348, 420], 'cormorant', 36, k.ink, { align: 'left', lineHeight: 1.22 }), rule([672, 990, 348, 4], k.ink, 3), fact('time', [672, 1006, 348, 84], 'playfair', 34, k.ink, { align: 'left', bold: true, lineHeight: 1.2 }), fact('venue', [672, 1096, 348, 110], 'cormorant', 31, k.ink, { align: 'left', bold: true, lineHeight: 1.15 }),
      rule([60, 1232, 960, 4], k.ink, 3), panel([60, 1260, 960, 186], k.soft), outline([74, 1274, 932, 158], k.ink, 2), say('Classified', [90, 1290, 900, 50], 'abril', 40, k.ink), fact('rsvp', [90, 1346, 900, 60], 'cormorant', 40, k.ink, { italic: true }),
    ] }),
  },
];
