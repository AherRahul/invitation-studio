import { caps, corners, day, fact, facts, ornament, P57, page, panel, rule, shape, way, type Design } from './kit';

/** Winter, New Year, autumn and Halloween. */
export const holiday: Design[] = [
  {
    slug: 'pine-and-berry', name: 'Pine and Berry', about: 'Evergreen boughs and red berries around a quiet page.', shape: 'five7',
    for: ['christmas', 'dinner', 'wedding'], themes: ['greenery', 'classic', 'winter'],
    ways: [way('Cream', '#fdf8ec', '#2a3b30', '#c3313b', '#2f5d46', '#3f7a5b'), way('Deep green', '#173529', '#fbf3df', '#e2444c', '#4f8f6d', '#6fae87'), way('Red', '#9d1f2a', '#fff4e2', '#ffd9a0', '#1f4a38', '#2f6a50')],
    facts: facts({ blessing: 'Eat, drink and be merry', title: 'Christmas Party', names: 'at the Andersons’', date: day(2027, 12, 18), time: '6 PM', venue: '41 Chapel Hill\nStowe, Vermont', message: 'Carols at eight, ready or not', rsvp: 'RSVP by December 10' }),
    draw: (k) => ({ bg: page(k), els: [
      ...corners('pine', ['tl', 'br'], 640, 640, P57, [k.a, k.b, k.d], 30), ...corners('pine', ['tr'], 400, 400, P57, [k.a, k.d, k.b], 30), ...corners('pine', ['bl'], 290, 290, P57, [k.a, k.d, k.b], 30),
      fact('blessing', [160, 480, 760, 60], 'cormorant', 50, k.ink, { italic: true }), fact('title', [80, 546, 920, 330], 'playfair', 156, k.ink, { lineHeight: 1 }), fact('names', [140, 880, 800, 66], 'cormorant', 52, k.ink, { italic: true }), rule([450, 966, 180, 4], k.a, 4),
      fact('date', [110, 996, 700, 52], 'marcellus', 37, k.ink), fact('time', [140, 1050, 640, 46], 'marcellus', 34, k.ink), fact('venue', [140, 1102, 560, 96], 'marcellus', 33, k.ink, { lineHeight: 1.35 }), fact('message', [150, 1204, 540, 90], 'cormorant', 38, k.ink, { italic: true }), fact('rsvp', [250, 1316, 340, 70], 'marcellus', 27, k.ink, { lineHeight: 1.3 }),
    ] }),
  },
  {
    slug: 'bauble-row', name: 'Bauble Row', about: 'Six ornaments hanging in a line, none of them matching.', shape: 'seven5', moving: true,
    for: ['christmas', 'business', 'party'], themes: ['ornaments', 'festive', 'modern', 'animated'],
    ways: [way('Classic', '#fbf4e6', '#1f3a2e', '#c3313b', '#2f7a5c', '#d9a441'), way('Midnight', '#14233f', '#fdf5e2', '#d8515a', '#6fa6c9', '#e0b257'), way('Pink', '#ffe6ea', '#6a1f3c', '#e25f86', '#2f8a7d', '#f0a93c')],
    facts: facts({ title: 'Holiday Party', blessing: 'One more thing before the year ends', names: 'The whole Harbor team', date: day(2027, 12, 10), time: '7 PM', venue: 'The Boathouse, Annapolis, Maryland', message: 'Knitwear encouraged', rsvp: 'RSVP by December 3' }),
    draw: (k) => ({ bg: page(k), els: [
      ornament('baubles', 0, 0, 1512, 520, [k.a, k.b, k.d]), fact('blessing', [206, 530, 1100, 62], 'dancing', 54, k.ink), fact('title', [106, 590, 1300, 190], 'playfair', 156, k.ink), fact('names', [306, 784, 900, 50], 'josefin', 38, k.ink, caps(5)),
      fact('date', [256, 852, 1000, 48], 'josefin', 38, k.ink, { bold: true }), fact('time', [306, 902, 900, 42], 'josefin', 34, k.ink), fact('venue', [256, 946, 1000, 42], 'josefin', 32, k.ink), fact('message', [90, 1006, 500, 40], 'josefin', 27, k.ink, { align: 'left' }), fact('rsvp', [922, 1006, 500, 40], 'josefin', 27, k.ink, { align: 'right', bold: true }),
    ] }),
  },
  {
    slug: 'last-countdown', name: 'Last Countdown', about: 'Fireworks over a very large year.', shape: 'five7', moving: true,
    for: ['new-year', 'party'], themes: ['fireworks', 'dark', 'glitter', 'animated'],
    ways: [way('Midnight', '#0f1530', '#f7f0dc', '#f0c667', '#e2698a', '#6fa8ff', '#f0c667'), way('Plum', '#2a0f33', '#fdeee4', '#ffb45c', '#ff6f91', '#b98cff', '#ffd08a'), way('Black', '#111111', '#ffffff', '#ffffff', '#e8c468', '#c7ccd6', '#ffffff')],
    facts: facts({ title: '2028', blessing: 'Ten, nine, eight...', names: 'New Year’s Eve at the Loft', date: day(2027, 12, 31), time: '9 PM until next year', venue: '500 Canal Street, floor 9\nNew York', message: 'Midnight toast on the roof', rsvp: 'RSVP by December 20' }),
    draw: (k) => ({ bg: page(k), effect: 'sparkles', glow: k.a, els: [
      ornament('fireworks', 0, 10, 1080, 690, [k.a, k.b, k.d]), fact('blessing', [120, 700, 840, 80], 'dancing', 68, k.ink), fact('title', [30, 764, 1020, 330], 'bebas', 400, k.soft, { finish: 'glitter', lineHeight: 0.9, letterSpacing: 6 }), fact('names', [100, 1090, 880, 70], 'josefin', 50, k.ink, { bold: true }),
      fact('date', [120, 1184, 840, 52], 'josefin', 39, k.ink), fact('time', [120, 1238, 840, 46], 'josefin', 35, k.ink), fact('venue', [120, 1286, 840, 90], 'josefin', 33, k.ink, { lineHeight: 1.3 }), fact('message', [90, 1408, 500, 44], 'josefin', 29, k.a, { align: 'left' }), fact('rsvp', [590, 1408, 400, 44], 'josefin', 29, k.a, { align: 'right' }),
    ] }),
  },
  {
    slug: 'pumpkin-patch', name: 'Pumpkin Patch', about: 'Three pumpkins and falling leaves for autumn gatherings.', shape: 'five7', moving: true,
    for: ['friendsgiving', 'halloween', 'baby-shower', 'kids-birthday', 'dinner'], themes: ['autumn', 'harvest', 'illustrated', 'animated'],
    ways: [way('Harvest', '#fdf1dc', '#5a2c12', '#e9822c', '#cf6518', '#5b6e35', '#c4552a'), way('Dusk', '#4a2436', '#ffe9cf', '#f0903a', '#d06f22', '#8a9a55', '#ffb45c'), way('Pale', '#eef0e4', '#3b402c', '#f3d9b0', '#e2bf8c', '#6f7f4c', '#b0713a')],
    facts: facts({ blessing: 'Gather round', title: 'Friendsgiving', names: 'at Morgan’s table', date: day(2027, 11, 20), time: '4 PM', venue: '83 Orchard Road\nMilwaukee, Wisconsin', message: 'Turkey is covered. Bring the thing you make best.', rsvp: 'RSVP by November 12' }),
    draw: (k) => ({ bg: page(k), effect: 'petals', glow: k.soft, els: [
      ornament('branch', 60, 90, 440, 140, [k.soft, k.b, k.d]), ornament('branch', 580, 90, 440, 140, [k.soft, k.b, k.d], { flipX: true }), ornament('pumpkin', 60, 1060, 420, 420, [k.a, k.b, k.d]), ornament('pumpkin', 640, 1120, 360, 360, [k.a, k.b, k.d]), ornament('pumpkin', 400, 1200, 300, 300, [k.b, k.a, k.d]),
      fact('blessing', [140, 264, 800, 80], 'dancing', 68, k.ink), fact('title', [40, 344, 1000, 200], 'dmserif', 148, k.ink), fact('names', [140, 540, 800, 70], 'dancing', 60, k.ink), ornament('divider', 320, 636, 440, 44, [k.a, k.soft, k.a]), fact('date', [120, 712, 840, 56], 'josefin', 42, k.ink, { bold: true }), fact('time', [140, 770, 800, 48], 'josefin', 37, k.ink), fact('venue', [140, 824, 800, 96], 'josefin', 35, k.ink, { lineHeight: 1.3 }), fact('message', [120, 946, 840, 54], 'cormorant', 42, k.ink, { italic: true }), fact('rsvp', [140, 1010, 800, 44], 'josefin', 30, k.ink),
    ] }),
  },
  {
    slug: 'after-dark', name: 'After Dark', about: 'A yellow moon, a black sky and one glowing pumpkin.', shape: 'five7',
    for: ['halloween', 'party', 'kids-birthday'], themes: ['spooky', 'dark', 'moon'],
    ways: [way('Black', '#15121c', '#fff0d9', '#f7c948', '#ff7a1f', '#4c2f6b'), way('Purple', '#3a1a5e', '#fff0d9', '#ffd75e', '#ff8a2b', '#1d0c33'), way('Green', '#10291f', '#f1ffe0', '#c9f04d', '#ff8a2b', '#07170f')],
    facts: facts({ blessing: 'Enter if you dare', title: 'Halloween Night', names: 'at number thirteen', date: day(2027, 10, 30), time: 'From nightfall', venue: '13 Raven Street\nSalem, Oregon', message: 'Costumes or no candy', rsvp: 'RSVP to the ghost, 555 0113' }),
    draw: (k) => ({ bg: page(k), els: [
      ornament('stars', 0, 0, 1080, 560, [k.a, k.ink, k.b], { opacity: 0.7 }), shape('ellipse', 270, 80, 540, 540, { fill: k.a }), ornament('clouds', -40, 220, 1160, 420, [k.d, k.d, k.d], { opacity: 0.92 }), panel([0, 1420, 1080, 92], k.d), ornament('pumpkin', 690, 1120, 350, 350, [k.b, '#c9540d', '#6a8a3a']),
      fact('blessing', [140, 640, 800, 74], 'lobster', 60, k.b), fact('title', [50, 710, 980, 330], 'chewy', 172, k.ink, { lineHeight: 0.92 }), fact('names', [90, 1048, 900, 60], 'fredoka', 46, k.a, { align: 'left' }), fact('date', [90, 1130, 620, 56], 'fredoka', 40, k.ink, { align: 'left', bold: true }), fact('time', [90, 1186, 600, 46], 'fredoka', 36, k.ink, { align: 'left' }), fact('venue', [90, 1234, 600, 92], 'fredoka', 34, k.ink, { align: 'left' }), fact('message', [90, 1344, 600, 50], 'lobster', 38, k.b, { align: 'left' }), fact('rsvp', [90, 1444, 900, 46], 'fredoka', 31, k.ink, { align: 'left' }),
    ] }),
  },
  {
    slug: 'little-haunts', name: 'Little Haunts', about: 'A row of small ghosts who are not at all scary.', shape: 'square',
    for: ['halloween', 'kids-birthday', 'first-birthday'], themes: ['spooky', 'cute', 'illustrated'],
    ways: [way('Pumpkin', '#f58a2e', '#2b1a2e', '#ffffff', '#ffd4c4', '#2b1a2e'), way('Lavender', '#cdbcf2', '#2f1d55', '#ffffff', '#ffc4d8', '#2f1d55'), way('Night', '#241b3a', '#fff4df', '#ffffff', '#ffc7b0', '#241b3a')],
    facts: facts({ blessing: 'Boo to you and you', title: 'Tiny Trick or Treat', names: 'under-sixes and their grown-ups', date: day(2027, 10, 29), time: '4 PM to 6 PM', venue: 'Maple Row, the whole street', message: 'Parade at five', rsvp: 'RSVP to Jo, 555 0138' }),
    draw: (k) => ({ bg: page(k), els: [
      ornament('ghost', 60, 120, 250, 300, [k.a, k.b, k.d], { rotation: -8 }), ornament('ghost', 390, 40, 300, 360, [k.a, k.b, k.d]), ornament('ghost', 770, 120, 250, 300, [k.a, k.b, k.d], { rotation: 8, flipX: true }), ornament('stars', 0, 0, 1080, 430, [k.a, k.ink, k.a], { opacity: 0.55 }),
      fact('blessing', [120, 450, 840, 66], 'lobster', 54, k.ink), fact('title', [40, 516, 1000, 170], 'chewy', 132, k.ink), fact('names', [120, 688, 840, 54], 'fredoka', 40, k.ink), fact('date', [120, 776, 840, 54], 'fredoka', 42, k.ink, { bold: true }), fact('time', [120, 830, 840, 48], 'fredoka', 37, k.ink), fact('venue', [120, 878, 840, 48], 'fredoka', 35, k.ink), fact('message', [90, 976, 440, 46], 'fredoka', 32, k.ink, { align: 'left' }), fact('rsvp', [550, 976, 440, 46], 'fredoka', 32, k.ink, { align: 'right' }),
    ] }),
  },
  {
    slug: 'first-snow', name: 'First Snow', about: 'Snowflakes, slow drifts and pale blue air.', shape: 'five7', moving: true,
    for: ['christmas', 'kids-birthday', 'baby-shower', 'party'], themes: ['snow', 'winter', 'soft', 'animated'],
    ways: [way('Ice', '#dcebf7', '#1f4168', '#7aa6cf', '#ffffff', '#5585b5', '#ffffff'), way('Night', '#1a2c50', '#f3f8ff', '#a9cbef', '#ffffff', '#6f9bd0', '#2a4272'), way('Lilac', '#e8e2f7', '#40306d', '#a893dc', '#ffffff', '#7d66bd', '#ffffff')],
    facts: facts({ blessing: 'Baby, it is cold outside', title: 'Snow Day', names: 'Nora is turning three', date: day(2027, 1, 23), time: '10 AM', venue: 'Pinecrest Sledding Hill\nDuluth, Minnesota', message: 'Cocoa and cake in the cabin after', rsvp: 'RSVP to Greta, 555 0121' }),
    draw: (k) => ({ bg: page(k), effect: 'snow', glow: k.b, els: [
      ornament('snowflakes', 0, 0, 1080, 390, [k.a, k.b, k.d]), shape('ellipse', -300, 1210, 1100, 620, { fill: k.soft }), shape('ellipse', 380, 1270, 1100, 560, { fill: k.soft }), ornament('bear', 760, 1080, 260, 260, ['#ffffff', '#e8eef6', '#33445c']),
      fact('blessing', [100, 420, 880, 74], 'dancing', 62, k.ink), fact('title', [40, 496, 1000, 260], 'chewy', 240, k.ink), fact('names', [110, 760, 860, 72], 'fredoka', 56, k.ink, { bold: true }), fact('date', [120, 880, 840, 56], 'fredoka', 43, k.ink, { bold: true }), fact('time', [140, 938, 800, 48], 'fredoka', 38, k.ink), fact('venue', [140, 990, 800, 96], 'fredoka', 36, k.ink), fact('message', [70, 1330, 940, 52], 'dancing', 44, k.ink), fact('rsvp', [70, 1398, 940, 46], 'fredoka', 32, k.ink),
    ] }),
  },
];
