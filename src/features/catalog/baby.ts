import { background, caps, day, fact, facts, ornament, outline, page, panel, photo, rule, way, type Design } from './kit';

/** Showers, reveals, christenings and first birthdays. */
export const baby: Design[] = [
  {
    slug: 'little-bear', name: 'Little Bear', about: 'A round bear peeking over the edge of the card.', shape: 'five7',
    for: ['baby-shower', 'first-birthday', 'kids-birthday'], themes: ['animals', 'cute', 'neutral'],
    ways: [way('Honey', '#fbf0de', '#5b3b24', '#c79468', '#f0d6b8', '#4a3024', '#fffaf2'), way('Sky', '#d7e8f4', '#2c4a63', '#b98a62', '#efd7bc', '#3f2c22', '#f7fbfe'), way('Rose', '#f8dcdc', '#6b3440', '#c2906c', '#f3dcc6', '#4a2f28', '#fff8f7')],
    facts: facts({ blessing: 'Can you bear the wait?', title: 'Baby Shower', message: 'for our little cub on the way', names: 'Hannah & Tom', date: day(2027, 3, 20), time: '2 PM', venue: 'The Reading Room\n18 Birch Avenue, Portland', rsvp: 'RSVP to Kate, 555 0119' }),
    draw: (k) => ({ bg: background(k.page, k.page, { pattern: 'dots', patternColor: k.a, patternOpacity: 0.16 }), els: [
      panel([90, 90, 900, 1040], k.soft, 60), ornament('bear', 190, 930, 700, 700, [k.a, k.b, k.d]),
      fact('blessing', [150, 160, 780, 70], 'dancing', 60, k.ink), fact('title', [140, 240, 800, 260], 'fredoka', 140, k.ink, { bold: true, lineHeight: 0.95 }), fact('message', [150, 512, 780, 54], 'poppins', 34, k.ink), fact('names', [150, 580, 780, 100], 'dancing', 84, k.ink),
      fact('date', [150, 712, 780, 54], 'poppins', 38, k.ink, { bold: true }), fact('time', [150, 768, 780, 46], 'poppins', 34, k.ink), fact('venue', [150, 822, 780, 96], 'poppins', 32, k.ink, { lineHeight: 1.35 }), fact('rsvp', [150, 934, 780, 42], 'poppins', 28, k.ink),
    ] }),
  },
  {
    slug: 'rainbow-wish', name: 'Rainbow Wish', about: 'A soft rainbow resting on two clouds.', shape: 'square',
    for: ['baby-shower', 'first-birthday', 'kids-birthday'], themes: ['rainbow', 'pastel', 'cute'],
    ways: [way('Muted', '#fdf6ee', '#6b4a3a', '#d98a6c', '#e8b98a', '#a9b79a'), way('Bright', '#e8f5fd', '#2d3f7a', '#ff7a8a', '#ffc64d', '#5cc3b0'), way('Lilac', '#f5effb', '#523a78', '#b592dd', '#f3a9c4', '#8fc0e8')],
    facts: facts({ blessing: 'Look who is on the way', title: 'Baby Shower', names: 'for Priya & Daniel', date: day(2027, 5, 15), time: '11 AM', venue: 'Maple House, 5 Orchard Way, Dublin, Ohio', rsvp: 'RSVP by May 5' }),
    draw: (k) => ({ bg: page(k), els: [
      ornament('rainbow', 210, 40, 660, 400, [k.a, k.b, k.d]), ornament('hearts', 60, 60, 960, 330, [k.a, k.b, k.d], { opacity: 0.5 }),
      fact('blessing', [120, 474, 840, 60], 'dancing', 52, k.ink), fact('title', [90, 540, 900, 140], 'fredoka', 118, k.ink, { bold: true }), fact('names', [120, 686, 840, 66], 'dancing', 60, k.ink),
      rule([480, 776, 120, 4], k.a, 6), fact('date', [120, 802, 840, 50], 'poppins', 36, k.ink, { bold: true }), fact('time', [120, 854, 840, 42], 'poppins', 32, k.ink), fact('venue', [120, 900, 840, 44], 'poppins', 28, k.ink), fact('rsvp', [120, 966, 840, 40], 'poppins', 26, k.ink),
    ] }),
  },
  {
    slug: 'over-the-moon', name: 'Over the Moon', about: 'A quiet night sky with a crescent, stars and passing clouds.', shape: 'five7', moving: true,
    for: ['baby-shower', 'gender-reveal', 'first-birthday'], themes: ['night sky', 'stars', 'animated'],
    ways: [way('Night blue', '#1f2c55', '#fdf3d8', '#f8dd8c', '#e2bd5c', '#ffffff', '#3b4d86'), way('Dusk', '#5a4a82', '#fff3ea', '#ffd9a0', '#f3b27a', '#ffe9f0', '#8a73b4'), way('Morning', '#d9e8f7', '#2e4672', '#ffd36e', '#eab04a', '#ffffff', '#ffffff')],
    facts: facts({ blessing: 'We are over the moon', title: 'Baby Shower', names: 'Celebrating Rosie & Mark', date: day(2027, 1, 30), time: '3 PM', venue: '64 Hill View Road\nBoulder, Colorado', message: 'Bring a favorite bedtime book for the shelf', rsvp: 'RSVP by January 18' }),
    draw: (k) => ({ bg: background(k.page, k.page), effect: 'sparkles', glow: k.a, els: [
      ornament('stars', 0, 0, 1080, 640, [k.a, k.d, k.b], { opacity: 0.8 }), ornament('crescent', 340, 110, 400, 400, [k.a, k.b, k.d]), ornament('clouds', -60, 320, 1200, 330, [k.soft, k.soft, k.soft], { opacity: 0.85 }),
      fact('blessing', [120, 660, 840, 70], 'dancing', 62, k.a), fact('title', [100, 734, 880, 160], 'dmserif', 138, k.ink), fact('names', [120, 900, 840, 60], 'josefin', 42, k.ink, { letterSpacing: 2 }), ornament('divider', 340, 978, 400, 40, [k.a, k.b, k.a]),
      fact('date', [120, 1040, 840, 54], 'josefin', 38, k.ink, { bold: true }), fact('time', [120, 1096, 840, 46], 'josefin', 34, k.ink), fact('venue', [120, 1150, 840, 96], 'josefin', 34, k.ink, { lineHeight: 1.35 }), fact('message', [120, 1276, 840, 50], 'cormorant', 38, k.ink, { italic: true }), fact('rsvp', [120, 1360, 840, 42], 'josefin', 28, k.a, caps(4)),
    ] }),
  },
  {
    slug: 'team-pink-team-blue', name: 'Team Pink, Team Blue', about: 'A card split down the middle until the big moment.', shape: 'seven5',
    for: ['gender-reveal', 'baby-shower'], themes: ['pink and blue', 'playful'],
    ways: [way('Pink and blue', '#ffd9e3', '#3f3357', '#f27fa0', '#6fa8e8', '#3f3357', '#cfe4fb'), way('Peach and mint', '#ffe0cf', '#3f3a4a', '#f58d62', '#4fb596', '#3f3a4a', '#cdeee0'), way('Coral and navy', '#ffb6a6', '#1d2a4d', '#ec5a45', '#1d2a4d', '#1d2a4d', '#c7d3ea')],
    facts: facts({ blessing: 'He or she? Come and see', title: 'Gender Reveal', names: 'with Leah & Marcus', date: day(2027, 4, 3), time: '4 PM', venue: '29 Cedar Lane, Franklin, Tennessee', message: 'Wear your guess', rsvp: 'RSVP to Leah, 555 0170' }),
    draw: (k) => ({ bg: page(k), els: [
      panel([756, 0, 756, 1080], k.soft), ornament('balloons', 40, 250, 420, 640, [k.a, '#ffffff', k.a]), ornament('balloons', 1052, 250, 420, 640, [k.b, '#ffffff', k.b], { flipX: true }), ornament('confetti', 0, 0, 1512, 1080, [k.a, k.b, '#ffffff'], { opacity: 0.55 }),
      panel([406, 150, 700, 780], '#ffffff', 40), fact('blessing', [446, 200, 620, 60], 'dancing', 48, k.ink), fact('title', [446, 266, 620, 220], 'fredoka', 112, k.ink, { bold: true, lineHeight: 0.98 }), fact('names', [446, 494, 620, 60], 'dancing', 54, k.ink), rule([696, 580, 120, 4], k.a, 6),
      fact('date', [436, 612, 640, 48], 'poppins', 33, k.ink, { bold: true }), fact('time', [446, 662, 620, 42], 'poppins', 30, k.ink), fact('venue', [446, 708, 620, 42], 'poppins', 26, k.ink), fact('message', [446, 776, 620, 46], 'poppins', 30, k.ink, { bold: true }), fact('rsvp', [446, 842, 620, 38], 'poppins', 24, k.ink),
    ] }),
  },
  {
    slug: 'olive-branch', name: 'Olive Branch', about: 'Plain and gentle: two branches and a small cross.', shape: 'five7',
    for: ['baptism', 'wedding', 'anniversary'], themes: ['greenery', 'minimal', 'faith'],
    ways: [way('Olive', '#fbfaf4', '#3d432f', '#9aa574', '#6f7b4c', '#b3904d'), way('Blue', '#f5f9fc', '#2f4660', '#9dbbd4', '#6a90b3', '#b3904d'), way('Rose', '#fdf6f4', '#5e3a3c', '#e0a9a0', '#b9746f', '#b3904d')],
    facts: facts({ blessing: 'You are invited to the', title: 'Baptism', message: 'of our son', names: 'Theodore James', date: day(2027, 4, 18), time: '10:30 AM', venue: 'Church of the Good Shepherd\nMobile, Alabama', hosts: 'With love, Claire and Matthew', rsvp: 'Lunch afterwards. RSVP by April 8' }),
    draw: (k) => ({ bg: page(k), els: [
      outline([54, 54, 972, 1404], k.a, 2), panel([530, 130, 20, 190], k.d), panel([476, 184, 128, 20], k.d), ornament('branch', 110, 330, 420, 130, [k.a, k.b, k.b], { flipX: true }), ornament('branch', 550, 330, 420, 130, [k.a, k.b, k.b]),
      fact('blessing', [140, 500, 800, 52], 'cormorant', 44, k.ink, { italic: true }), fact('title', [100, 556, 880, 150], 'marcellus', 116, k.ink, caps(10)), fact('message', [140, 712, 800, 52], 'cormorant', 44, k.ink, { italic: true }), fact('names', [100, 772, 880, 160], 'pinyon', 136, k.b),
      fact('date', [120, 964, 840, 54], 'marcellus', 38, k.ink, { letterSpacing: 1 }), fact('time', [140, 1022, 800, 48], 'marcellus', 34, k.ink), fact('venue', [140, 1082, 800, 104], 'cormorant', 42, k.ink, { lineHeight: 1.2 }), fact('hosts', [140, 1240, 800, 50], 'cormorant', 38, k.ink, { italic: true }), fact('rsvp', [140, 1318, 800, 44], 'marcellus', 27, k.ink, { letterSpacing: 1 }),
    ] }),
  },
  {
    slug: 'up-and-away', name: 'Up and Away', about: 'A bunch of balloons climbing through the clouds.', shape: 'five7', moving: true,
    for: ['first-birthday', 'baby-shower', 'gender-reveal', 'kids-birthday'], themes: ['balloons', 'sky', 'animated'],
    ways: [way('Sky', '#cfe8f8', '#1f4468', '#ff8f7a', '#ffd25e', '#5fb7a6', '#ffffff'), way('Sunrise', '#ffe1cf', '#6a2d3c', '#ef6f6c', '#ffb84d', '#7a9fd6', '#fff6ee'), way('Mint', '#d3f0e4', '#1f4b43', '#f58fa8', '#ffd76a', '#6d9fe0', '#ffffff')],
    facts: facts({ blessing: 'Up, up and one!', names: 'Oliver', title: 'First Birthday', date: day(2027, 6, 19), time: '11 AM to 1 PM', venue: 'Riverside Park, picnic lawn\nPittsburgh, Pennsylvania', message: 'Cake at noon, naps to follow', rsvp: 'RSVP to Anna, 555 0133' }),
    draw: (k) => ({ bg: background(k.page, k.soft, { angle: 180 }), els: [
      ornament('clouds', -80, 60, 1240, 800, [k.soft, k.soft, k.soft], { opacity: 0.95 }), ornament('balloons', 250, 50, 580, 700, [k.a, k.b, k.d]),
      fact('blessing', [120, 740, 840, 74], 'dancing', 66, k.ink), fact('names', [80, 814, 920, 200], 'fredoka', 180, k.ink, { bold: true }), fact('title', [120, 1018, 840, 70], 'fredoka', 58, k.ink), fact('date', [120, 1120, 840, 54], 'poppins', 38, k.ink, { bold: true }), fact('time', [120, 1176, 840, 46], 'poppins', 33, k.ink), fact('venue', [120, 1228, 840, 92], 'poppins', 31, k.ink, { lineHeight: 1.35 }), fact('message', [120, 1334, 840, 46], 'poppins', 29, k.ink), fact('rsvp', [120, 1398, 840, 42], 'poppins', 27, k.ink, { bold: true }),
    ] }),
  },
  {
    slug: 'one-whole-year', name: 'One Whole Year', about: 'A number one so big it needs its own paper.', shape: 'square',
    for: ['first-birthday', 'milestone-birthday', 'kids-birthday'], themes: ['bold', 'cake', 'playful'],
    ways: [way('Marigold', '#ffb92e', '#3a2350', '#ffffff', '#ee5d7e', '#3a2350'), way('Bubblegum', '#ff9dbb', '#4a1d4d', '#ffffff', '#ffde59', '#4a1d4d'), way('Pool', '#7fd3e6', '#173a63', '#ffffff', '#ff8a5c', '#173a63')],
    facts: facts({ names: 'Maya', title: '1', message: 'is one whole year old', date: day(2027, 7, 25), time: '3 PM', venue: 'Nana and Pop’s garden, 8 Sycamore Close, Omaha', rsvp: 'RSVP by July 15' }),
    draw: (k) => ({ bg: page(k), els: [
      ornament('confetti', 440, 20, 620, 180, [k.a, k.b, k.d]), ornament('confetti', 440, 936, 620, 130, [k.a, k.b, k.d]), fact('title', [40, 40, 420, 860], 'abril', 960, k.a, { lineHeight: 0.92 }), ornament('cake', 130, 760, 270, 270, [k.b, k.a, k.d]),
      fact('names', [440, 210, 590, 190], 'chewy', 180, k.ink, { align: 'left' }), fact('message', [440, 404, 590, 130], 'fredoka', 58, k.ink, { align: 'left', bold: true, lineHeight: 1.05 }), fact('date', [440, 590, 590, 100], 'poppins', 38, k.ink, { align: 'left', bold: true, lineHeight: 1.2 }), fact('time', [440, 700, 590, 48], 'poppins', 34, k.ink, { align: 'left' }),
      fact('venue', [440, 756, 590, 96], 'poppins', 30, k.ink, { align: 'left', lineHeight: 1.35 }), fact('rsvp', [440, 880, 590, 44], 'poppins', 28, k.ink, { align: 'left', bold: true }),
    ] }),
  },
  {
    slug: 'hello-little-one', name: 'Hello, Little One', about: 'A round photo in a ring of leaves for a new arrival.', shape: 'square', photo: true,
    for: ['baptism', 'first-birthday', 'baby-shower'], themes: ['photo', 'greenery', 'soft'],
    ways: [way('Sage', '#f5f6ef', '#38463a', '#e6b9a2', '#c98a70', '#8ea588'), way('Blush', '#fdf1ee', '#5c3139', '#f0a9ab', '#d47480', '#a3b096'), way('Blue', '#eff5fb', '#29425f', '#a6c6e6', '#6d99c6', '#93ab9c')],
    facts: facts({ blessing: 'Come and meet', names: 'Clara Rose', title: 'Naming Day', date: day(2027, 5, 9), time: '1 PM', venue: 'The Walled Garden, Ann Arbor, Michigan', rsvp: 'RSVP to Beth, 555 0128' }),
    draw: (k) => ({ bg: page(k), els: [
      photo([290, 85, 500, 500], 'circle'), ornament('wreath', 215, 10, 650, 650, [k.a, k.b, k.d]),
      fact('blessing', [140, 676, 800, 42], 'josefin', 30, k.ink, caps(8)), fact('names', [90, 718, 900, 116], 'pinyon', 114, k.b), fact('title', [140, 834, 800, 40], 'josefin', 30, k.ink, caps(8)), fact('date', [100, 890, 880, 42], 'josefin', 33, k.ink, { bold: true }), fact('time', [100, 932, 880, 38], 'josefin', 29, k.ink), fact('venue', [100, 970, 880, 38], 'josefin', 29, k.ink), fact('rsvp', [100, 1016, 880, 36], 'josefin', 25, k.ink),
    ] }),
  },
];
