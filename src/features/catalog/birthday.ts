import { background, caps, day, fact, facts, ornament, outline, page, panel, photo, rule, say, shape, way, type Design } from './kit';

/** Birthdays, from dinosaurs to the big round numbers. */
export const birthday: Design[] = [
  {
    slug: 'dino-stomp', name: 'Dino Stomp', about: 'A friendly long-necked guest with palm leaves overhead.', shape: 'five7',
    for: ['kids-birthday', 'first-birthday'], themes: ['dinosaur', 'animals', 'jungle'],
    ways: [way('Jungle', '#fdf4d9', '#1f4a35', '#5cb270', '#2c7a4c', '#1d3b2a', '#f59a3c'), way('Volcano', '#ffe3cc', '#5b2415', '#ee7b4b', '#b8452a', '#3d1a12', '#3f9c86'), way('Lagoon', '#dcf3f5', '#17455a', '#48a9b8', '#1f6f86', '#12333f', '#ff8b5e')],
    facts: facts({ blessing: 'Stomp, chomp and roar!', names: 'Leo is five', title: 'Birthday party', date: day(2027, 5, 8), time: '10 AM to 12 noon', venue: 'Fern Hollow Playhouse\n240 Creek Road, Tulsa', message: 'Dig for fossils, then dig into cake', rsvp: 'RSVP to Jess, 555 0151' }),
    draw: (k) => ({ bg: page(k), els: [
      ornament('palm', -40, -40, 520, 520, [k.a, k.b, k.b]), ornament('palm', 600, -40, 520, 520, [k.a, k.b, k.b], { flipX: true }), panel([0, 1370, 1080, 142], k.a), ornament('dino', 350, 850, 700, 560, [k.a, k.b, k.d]),
      fact('blessing', [190, 330, 700, 60], 'chewy', 52, k.ink), fact('names', [60, 396, 960, 210], 'chewy', 196, k.ink), fact('title', [140, 612, 800, 70], 'chewy', 62, k.b),
      fact('date', [90, 730, 900, 56], 'fredoka', 44, k.ink, { bold: true }), fact('time', [90, 788, 900, 50], 'fredoka', 38, k.ink), fact('venue', [70, 880, 420, 150], 'fredoka', 36, k.ink, { align: 'left', lineHeight: 1.25 }), fact('message', [70, 1050, 340, 120], 'chewy', 42, k.b, { align: 'left', lineHeight: 1.1 }), fact('rsvp', [70, 1404, 940, 60], 'fredoka', 38, k.d, { bold: true }),
    ] }),
  },
  {
    slug: 'rocket-day', name: 'Rocket Day', about: 'Three, two, one: a rocket leaving a very starry sky.', shape: 'five7', moving: true,
    for: ['kids-birthday'], themes: ['space', 'stars', 'animated'],
    ways: [way('Deep space', '#1b1f4b', '#ffffff', '#ff5d5d', '#ffc93f', '#58c7e8', '#2c3270'), way('Violet', '#40206b', '#ffffff', '#ff7ab6', '#ffd35c', '#7de3d0', '#57308a'), way('Teal', '#0f3d4c', '#ffffff', '#ff8a4c', '#ffe08a', '#8fd8ff', '#1a5669')],
    facts: facts({ blessing: 'Ready for launch', names: 'Max', title: '7th birthday mission', date: day(2027, 3, 6), time: 'Lift-off at 2 PM', venue: 'City Science Center\nHuntsville, Alabama', message: 'Space suits welcome', rsvp: 'Crew list closes March 1: 555 0188' }),
    draw: (k) => ({ bg: background(k.page, k.soft), effect: 'sparkles', glow: k.b, els: [
      ornament('stars', 0, 0, 1080, 740, [k.b, '#ffffff', k.d]), shape('ellipse', -260, 1180, 700, 700, { fill: k.soft }), shape('ellipse', 800, 90, 190, 190, { fill: k.d }), shape('ellipse', 756, 164, 278, 44, { fill: null, stroke: k.b, strokeWidth: 9, }), ornament('rocket', 250, 60, 580, 700, [k.a, k.b, k.d]),
      fact('blessing', [120, 756, 840, 60], 'fredoka', 46, k.b, caps(6)), fact('names', [60, 816, 960, 250], 'chewy', 250, k.ink), fact('title', [100, 1066, 880, 72], 'chewy', 62, k.b), fact('date', [100, 1166, 880, 54], 'fredoka', 42, k.ink, { bold: true }), fact('time', [120, 1222, 840, 46], 'fredoka', 36, k.ink), fact('venue', [120, 1272, 840, 92], 'fredoka', 34, k.ink), fact('message', [120, 1376, 840, 46], 'fredoka', 34, k.b), fact('rsvp', [120, 1426, 840, 42], 'fredoka', 29, k.ink),
    ] }),
  },
  {
    slug: 'under-the-big-top', name: 'Under the Big Top', about: 'Tent stripes, bunting and a proper show ticket.', shape: 'five7',
    for: ['kids-birthday', 'first-birthday', 'party'], themes: ['circus', 'retro', 'stripes'],
    ways: [way('Classic', '#fff4dc', '#5a1720', '#d7372f', '#f4b63c', '#2d6e8e', '#fffaf0'), way('Teal', '#fef5e4', '#143e46', '#1f8a8a', '#f7b84a', '#e4573d', '#fffdf6'), way('Navy', '#fdf3e3', '#1c2a55', '#27418f', '#f0b43a', '#d8483e', '#fffcf4')],
    facts: facts({ blessing: 'Roll up, roll up!', names: 'Ruby', title: 'turns six', date: day(2027, 8, 14), time: 'Doors open at 1 PM', venue: 'The Old Fairground Hall\nSpringfield, Illinois', message: 'Popcorn, face paint and one real juggler', rsvp: 'Save your seat by August 7' }),
    draw: (k) => ({ bg: background(k.page, k.page, { pattern: 'rays', patternColor: k.a, patternOpacity: 1 }), els: [
      ornament('ticket', 90, 220, 900, 1170, [k.soft, k.a, k.b]), ornament('bunting', -20, 20, 1120, 250, [k.a, k.b, k.d]), ornament('sparkle', 180, 330, 110, 110, [k.b, k.b, k.a]), ornament('sparkle', 790, 330, 110, 110, [k.b, k.b, k.a], { flipX: true }),
      fact('blessing', [280, 350, 520, 66], 'lobster', 56, k.d), fact('names', [170, 424, 740, 260], 'abril', 230, k.a, { ...caps(4) }), fact('title', [200, 684, 680, 100], 'lobster', 88, k.ink), ornament('divider', 300, 796, 480, 44, [k.a, k.b, k.a]),
      fact('date', [180, 862, 720, 58], 'poppins', 38, k.ink, { bold: true }), fact('time', [190, 924, 700, 50], 'poppins', 36, k.ink), fact('venue', [190, 988, 700, 104], 'poppins', 34, k.ink, { lineHeight: 1.35 }), fact('message', [190, 1118, 700, 60], 'lobster', 40, k.a), fact('rsvp', [190, 1240, 700, 50], 'poppins', 32, k.ink, { bold: true }),
    ] }),
  },
  {
    slug: 'butterfly-garden', name: 'Butterfly Garden', about: 'Butterflies drifting over a scalloped card.', shape: 'five7', moving: true,
    for: ['kids-birthday', 'baby-shower', 'first-birthday', 'tea'], themes: ['butterflies', 'garden', 'pastel'],
    ways: [way('Lilac', '#e3d6f5', '#4a2c74', '#b07fe0', '#f29ac0', '#f7c35f', '#fffdff'), way('Meadow', '#d6ecd2', '#2a4d33', '#f07f8f', '#f9b44d', '#6aa9e0', '#fdfffa'), way('Peach', '#ffdcca', '#6b3030', '#f0795f', '#f7ae52', '#8f86d8', '#fffcf9')],
    facts: facts({ blessing: 'Flutter over for', names: 'Isabelle’s', title: 'Birthday Party', date: day(2027, 4, 17), time: '2 PM to 4 PM', venue: '15 Larkspur Drive\nCharlotte, North Carolina', message: 'Wings optional, giggles required', rsvp: 'RSVP to Megan\n555 0104' }),
    draw: (k) => ({ bg: page(k), els: [
      ornament('scallop', 60, 60, 960, 1392, [k.soft, k.a, k.b]), ornament('butterflies', 70, 90, 940, 560, [k.a, k.b, k.d]), ornament('floral-corner', 640, 1080, 350, 350, [k.a, k.b, '#79a86f'], { flipX: true, flipY: true }), ornament('floral-corner', 90, 1080, 350, 350, [k.b, k.a, '#79a86f'], { flipY: true }),
      fact('blessing', [180, 560, 720, 66], 'dancing', 58, k.ink), fact('names', [140, 626, 800, 190], 'vibes', 178, k.ink), fact('title', [160, 820, 760, 80], 'josefin', 58, k.ink, caps(8)), fact('date', [170, 930, 740, 52], 'josefin', 37, k.ink, { bold: true }), fact('time', [180, 984, 720, 46], 'josefin', 34, k.ink), fact('venue', [240, 1038, 600, 92], 'josefin', 33, k.ink, { lineHeight: 1.3 }), fact('message', [300, 1156, 480, 100], 'dancing', 38, k.ink), fact('rsvp', [350, 1276, 380, 80], 'josefin', 28, k.ink, { lineHeight: 1.25 }),
    ] }),
  },
  {
    slug: 'crown-party', name: 'Crown Party', about: 'A jewelled crown over glittering lettering.', shape: 'five7',
    for: ['kids-birthday', 'teen-birthday', 'milestone-birthday'], themes: ['royal', 'glitter', 'sparkle'],
    ways: [way('Pink', '#ffe3ec', '#8d2355', '#f2b63d', '#e2568c', '#ffffff', '#c02f6b'), way('Royal blue', '#1f2f7a', '#ffffff', '#f4c652', '#5f7be0', '#ffffff', '#f4c652'), way('Lavender', '#ece3fa', '#50307f', '#e9b84a', '#9a6fd6', '#ffffff', '#7a46bd')],
    facts: facts({ blessing: 'By royal invitation', names: 'Aria', title: 'is turning eight', date: day(2027, 9, 25), time: '3 PM', venue: 'The Castle Rooms\nSalt Lake City, Utah', message: 'Crowns provided at the door', rsvp: 'Reply to Mom, 555 0126' }),
    draw: (k) => ({ bg: background(k.page, k.page, { pattern: 'dots', patternColor: k.b, patternOpacity: 0.22 }), els: [
      ornament('crown', 260, 110, 560, 390, [k.a, k.b, k.d]), ornament('sparkle', 120, 200, 130, 130, [k.a, k.b, k.b]), ornament('sparkle', 830, 380, 130, 130, [k.a, k.b, k.b], { flipX: true }),
      fact('blessing', [140, 530, 800, 56], 'josefin', 38, k.ink, caps(8)), fact('names', [60, 596, 960, 290], 'vibes', 290, k.soft, { finish: 'glitter', lineHeight: 1 }), fact('title', [140, 896, 800, 80], 'dmserif', 66, k.ink), rule([440, 1006, 200, 4], k.a, 5),
      fact('date', [120, 1044, 840, 56], 'josefin', 40, k.ink, { bold: true }), fact('time', [140, 1102, 800, 48], 'josefin', 36, k.ink), fact('venue', [140, 1160, 800, 98], 'josefin', 35, k.ink, { lineHeight: 1.3 }), fact('message', [140, 1286, 800, 50], 'dancing', 44, k.ink), fact('rsvp', [140, 1364, 800, 44], 'josefin', 30, k.ink),
    ] }),
  },
  {
    slug: 'extra-sprinkles', name: 'Extra Sprinkles', about: 'Icing with far too many sprinkles, on purpose.', shape: 'five7',
    for: ['kids-birthday', 'first-birthday', 'teen-birthday'], themes: ['sweet', 'colorful', 'bold'],
    ways: [way('Strawberry', '#ff9ebb', '#4b1836', '#ffe14d', '#5cc8e8', '#ffffff', '#fff5e8'), way('Vanilla', '#fff0cf', '#5b2b1e', '#ff6f91', '#46b8a6', '#ffb02e', '#ffffff'), way('Blueberry', '#7f8ff0', '#1d1a52', '#ffd84d', '#ff86ac', '#ffffff', '#f7f6ff')],
    facts: facts({ blessing: 'Extra sprinkles, please!', names: 'Olive', title: 'is turning four', date: day(2027, 7, 17), time: '11 AM', venue: 'Whisk & Bowl Bakery\n6 Union Street, Portland, Maine', message: 'We bake, we decorate, we eat', rsvp: 'RSVP by July 9' }),
    draw: (k) => ({ bg: page(k), els: [
      ornament('waves', -40, 980, 1160, 640, [k.soft, k.soft, k.soft], {}), ornament('sprinkles', 0, 0, 1080, 470, [k.a, k.b, k.d]),
      fact('blessing', [140, 400, 800, 80], 'dancing', 70, k.ink, { bold: true }), fact('names', [50, 480, 980, 320], 'chewy', 320, k.ink, { lineHeight: 0.95 }), fact('title', [120, 806, 840, 100], 'fredoka', 80, k.ink, { bold: true }),
      fact('date', [120, 1096, 840, 56], 'poppins', 40, k.ink, { bold: true }), fact('time', [140, 1154, 800, 48], 'poppins', 36, k.ink), fact('venue', [140, 1208, 800, 98], 'poppins', 33, k.ink, { lineHeight: 1.35 }), fact('message', [140, 1322, 800, 50], 'dancing', 44, k.ink, { bold: true }), fact('rsvp', [140, 1388, 800, 46], 'poppins', 30, k.ink),
    ] }),
  },
  {
    slug: 'photo-pop', name: 'Photo Pop', about: 'Your photo front and centre with confetti all round.', shape: 'five7', photo: true,
    for: ['kids-birthday', 'adult-birthday', 'milestone-birthday', 'teen-birthday', 'first-birthday'], themes: ['photo', 'confetti', 'modern'],
    ways: [way('Coral', '#ff6f61', '#ffffff', '#ffd93d', '#ffffff', '#2f4858', '#2f4858'), way('Cobalt', '#2c4bd6', '#ffffff', '#ffd23f', '#ff8fa3', '#ffffff', '#152266'), way('Butter', '#ffe08a', '#33283f', '#f0567a', '#3aa6a0', '#33283f', '#33283f')],
    facts: facts({ blessing: 'Guess who has a birthday', names: 'Jordan', title: 'Thirty and thrilled', date: day(2027, 10, 9), time: '8 PM', venue: 'Rooftop at The Alder\nSeattle, Washington', rsvp: 'RSVP: 555 0193' }),
    draw: (k) => ({ bg: page(k), els: [
      ornament('confetti', 0, 0, 1080, 1512, [k.a, k.b, k.d]), shape('ellipse', 206, 116, 700, 700, { fill: k.a }), photo([190, 90, 700, 700], 'circle'), ornament('party-hat', 680, 6, 260, 260, [k.b, k.a, k.d], { rotation: 26 }),
      panel([0, 850, 1080, 662], k.page), fact('blessing', [120, 862, 840, 64], 'dancing', 56, k.ink), fact('names', [50, 922, 980, 230], 'dmserif', 208, k.ink, { lineHeight: 0.95 }), fact('title', [120, 1150, 840, 60], 'poppins', 44, k.ink, { bold: true }), fact('date', [120, 1232, 840, 50], 'poppins', 36, k.ink), fact('time', [120, 1284, 840, 44], 'poppins', 33, k.ink), fact('venue', [120, 1330, 840, 88], 'poppins', 31, k.ink, { lineHeight: 1.3 }), fact('rsvp', [120, 1428, 840, 42], 'poppins', 28, k.ink, { bold: true }),
    ] }),
  },
  {
    slug: 'mirrorball', name: 'Mirrorball', about: 'A turning disco ball throwing light across the room.', shape: 'five7', moving: true,
    for: ['teen-birthday', 'adult-birthday', 'milestone-birthday', 'party', 'new-year'], themes: ['disco', '70s', 'dark', 'animated'],
    ways: [way('Violet', '#2a1458', '#ffffff', '#d3c8ff', '#9a7bf0', '#4b2b94', '#ff7ac8'), way('Hot pink', '#c2185b', '#fff4e8', '#ffd3e4', '#ff8dbb', '#7c0f3c', '#ffd84d'), way('Emerald', '#0b4037', '#fdf6dd', '#cdeee2', '#5fbfa3', '#0d5a4b', '#f6c453')],
    facts: facts({ blessing: 'Dancing shoes on', title: 'Disco Night', names: 'Tasha is 16', date: day(2027, 2, 27), time: '7 PM until late', venue: 'The Skating Hall\n400 River Street, Detroit', message: 'Dress loud', rsvp: 'RSVP to Mel, 555 0177' }),
    draw: (k) => ({ bg: background(k.page, k.page, { pattern: 'rays', patternColor: '#ffffff', patternOpacity: 0.07 }), effect: 'glow', glow: k.soft, els: [
      ornament('disco', 270, 0, 540, 640, [k.a, k.b, k.d]), fact('blessing', [140, 680, 800, 60], 'josefin', 42, k.ink, caps(10)), fact('title', [40, 742, 1000, 220], 'lobster', 190, k.soft), fact('names', [100, 966, 880, 100], 'josefin', 74, k.ink, { bold: true, letterSpacing: 2 }),
      ornament('sparkle', 90, 560, 130, 130, [k.soft, k.a, k.a]), ornament('sparkle', 870, 600, 120, 120, [k.soft, k.a, k.a], { flipX: true }), fact('date', [120, 1100, 840, 56], 'josefin', 42, k.ink, { bold: true }), fact('time', [140, 1160, 800, 48], 'josefin', 37, k.ink), fact('venue', [140, 1216, 800, 98], 'josefin', 35, k.ink, { lineHeight: 1.3 }), fact('message', [140, 1330, 800, 54], 'lobster', 44, k.soft), fact('rsvp', [140, 1398, 800, 42], 'josefin', 30, k.ink),
    ] }),
  },
  {
    slug: 'loud-numbers', name: 'Loud Numbers', about: 'The age, edge to edge. Change the number and it still fits.', shape: 'five7',
    for: ['milestone-birthday', 'adult-birthday', 'anniversary'], themes: ['bold', 'typographic', 'modern'],
    ways: [way('Orange', '#ff6a2b', '#1f1410', '#fff3e6', '#1f1410', '#ffffff'), way('Acid', '#d9f24b', '#1b1f12', '#5d8a12', '#1b1f12', '#ffffff'), way('Electric', '#3d3bf3', '#ffffff', '#ff9ee2', '#ffffff', '#ffffff')],
    facts: facts({ title: '40', names: 'Priya', blessing: 'is not slowing down', date: day(2027, 6, 26), time: '7:30 PM', venue: 'Warehouse 9, 88 Dock Street, Brooklyn', message: 'Food trucks. Loud music. No gifts.', rsvp: 'RSVP 555 0149' }),
    draw: (k) => ({ bg: page(k), els: [
      fact('title', [20, -14, 1040, 940], 'bebas', 1120, k.a, { lineHeight: 0.92 }), fact('names', [60, 800, 960, 210], 'dmserif', 204, k.ink, { lineHeight: 0.95 }), fact('blessing', [60, 1012, 960, 80], 'poppins', 58, k.ink, { bold: true }),
      rule([60, 1112, 960, 6], k.b, 6), fact('date', [60, 1136, 960, 56], 'poppins', 42, k.ink, { align: 'left', bold: true }), fact('time', [60, 1194, 960, 48], 'poppins', 36, k.ink, { align: 'left' }), fact('venue', [60, 1244, 960, 48], 'poppins', 34, k.ink, { align: 'left' }), fact('message', [60, 1340, 960, 50], 'poppins', 36, k.ink, { align: 'left', bold: true }), fact('rsvp', [60, 1396, 960, 46], 'poppins', 32, k.ink, { align: 'left' }),
    ] }),
  },
  {
    slug: 'midnight-confetti', name: 'Midnight Confetti', about: 'Gold flecks falling through a black page.', shape: 'five7', moving: true,
    for: ['adult-birthday', 'milestone-birthday', 'new-year', 'party', 'graduation'], themes: ['glitter', 'dark', 'elegant', 'animated'],
    ways: [way('Gold', '#121214', '#fbf4e2', '#e8c468', '#b58b36', '#ffffff', '#e8c468'), way('Rose gold', '#201318', '#fdeee9', '#eab09b', '#b8735f', '#ffffff', '#eab09b'), way('Silver', '#10182a', '#f1f5fb', '#cdd6e4', '#8392ab', '#ffffff', '#cdd6e4')],
    facts: facts({ blessing: 'Cheers to', title: '50 years', names: 'Marcus Bell', date: day(2027, 12, 4), time: '8 PM', venue: 'The Velvet Room\n17 Grand Avenue, Atlanta', message: 'Black tie, bright shoes', rsvp: 'RSVP by November 20' }),
    draw: (k) => ({ bg: page(k), effect: 'confetti', glow: k.a, els: [
      ornament('sprinkles', 0, 0, 1080, 430, [k.a, k.b, k.a]), fact('blessing', [140, 380, 800, 90], 'dancing', 80, k.ink), fact('title', [50, 470, 980, 330], 'playfair', 270, k.soft, { finish: 'glitter', lineHeight: 1 }), fact('names', [100, 806, 880, 100], 'josefin', 68, k.ink, caps(10)), ornament('divider', 320, 932, 440, 44, [k.a, k.b, k.a]),
      fact('date', [120, 1016, 840, 56], 'josefin', 42, k.ink), fact('time', [140, 1076, 800, 48], 'josefin', 37, k.ink), fact('venue', [140, 1134, 800, 98], 'josefin', 35, k.ink, { lineHeight: 1.3 }), fact('message', [140, 1262, 800, 54], 'dancing', 46, k.a), fact('rsvp', [140, 1360, 800, 44], 'josefin', 29, k.ink, caps(5)),
    ] }),
  },
  {
    slug: 'sunset-seventies', name: 'Sunset Seventies', about: 'Warm bands of sun and lettering from an old record sleeve.', shape: 'five7',
    for: ['adult-birthday', 'milestone-birthday', 'party', 'teen-birthday', 'pool-party', 'bbq'], themes: ['70s', 'retro', 'sunset'],
    ways: [way('Desert', '#fbe9c9', '#6b2a18', '#ffd06b', '#f0853c', '#d1482f'), way('Dusk', '#40224f', '#ffe9d0', '#ffc35b', '#f2726b', '#b23a72'), way('Lagoon', '#e4f1e6', '#17474b', '#f8d469', '#4fb0a5', '#1e7680')],
    facts: facts({ blessing: 'Far out!', names: 'Danny', title: 'is thirty', date: day(2027, 7, 3), time: '6 PM to sunset', venue: 'Echo Beach, lot B\nSan Diego, California', message: 'Bring a blanket and a record', rsvp: 'RSVP to Lou, 555 0162' }),
    draw: (k) => ({ bg: page(k), els: [
      ornament('sun', 20, 1000, 1040, 512, [k.a, k.b, k.d]), fact('blessing', [70, 70, 940, 90], 'lobster', 78, k.d === '#b23a72' ? k.a : k.d), fact('names', [40, 150, 1000, 300], 'lobster', 290, k.ink, { lineHeight: 1 }), fact('title', [70, 450, 940, 150], 'lobster', 130, k.d === '#b23a72' ? k.b : k.d),
      fact('date', [90, 640, 900, 56], 'josefin', 44, k.ink, { bold: true }), fact('time', [90, 698, 900, 48], 'josefin', 38, k.ink), fact('venue', [90, 750, 900, 100], 'josefin', 36, k.ink, { lineHeight: 1.3 }), fact('message', [90, 862, 900, 56], 'lobster', 42, k.ink), fact('rsvp', [90, 924, 900, 46], 'josefin', 32, k.ink, { bold: true }),
    ] }),
  },
  {
    slug: 'daisy-chain', name: 'Daisy Chain', about: 'Chunky daisies on a checkered cloth.', shape: 'square',
    for: ['teen-birthday', 'kids-birthday', 'first-birthday', 'party'], themes: ['daisies', 'retro', '70s', 'check'],
    ways: [way('Pink', '#ffd1df', '#8c1d4f', '#ffffff', '#ffffff', '#ffb52e', '#fff7f2'), way('Green', '#bfe3b4', '#1f5134', '#ffffff', '#ffffff', '#ffb52e', '#fbfff6'), way('Orange', '#ffc48a', '#7a2f12', '#ffffff', '#ffffff', '#f4722b', '#fffaf2')],
    facts: facts({ blessing: 'Groovy, she is', title: 'Thirteen', names: 'Lola’s birthday', date: day(2027, 5, 29), time: '4 PM', venue: '51 Juniper Street, Santa Cruz, California', rsvp: 'RSVP to Dad, 555 0116' }),
    draw: (k) => ({ bg: background(k.page, k.page, { pattern: 'check', patternColor: '#ffffff', patternOpacity: 0.42 }), els: [
      panel([110, 170, 860, 740], k.soft, 70), outline([128, 188, 824, 704], k.d, 4, 56), ornament('daisies', -40, -30, 1160, 250, [k.a, k.b, k.d]), ornament('daisies', -40, 870, 1160, 240, [k.a, k.b, k.d], { flipX: true }),
      fact('blessing', [180, 260, 720, 66], 'lobster', 58, k.ink), fact('title', [150, 326, 780, 210], 'chewy', 196, k.ink), fact('names', [180, 538, 720, 80], 'lobster', 68, k.ink), fact('date', [170, 646, 740, 52], 'fredoka', 40, k.ink, { bold: true }), fact('time', [180, 700, 720, 46], 'fredoka', 36, k.ink), fact('venue', [170, 748, 740, 46], 'fredoka', 32, k.ink), fact('rsvp', [180, 800, 720, 44], 'fredoka', 31, k.ink),
    ] }),
  },
  {
    slug: 'checker-club', name: 'Checker Club', about: 'Big squares, one sticker and very few words.', shape: 'five7',
    for: ['teen-birthday', 'party', 'adult-birthday'], themes: ['check', 'bold', 'modern'],
    ways: [way('Black and cream', '#f6efdd', '#17151a', '#ff5c39', '#17151a', '#f6efdd'), way('Lilac', '#e9dcff', '#2a174f', '#b6f04a', '#8d63e6', '#ffffff'), way('Blue', '#dcecff', '#0f2357', '#ff7ac0', '#2f6df0', '#ffffff')],
    facts: facts({ title: 'Sleepover', names: 'at Kai’s place', date: day(2027, 3, 26), time: 'From 5 PM', venue: '203 Hawthorne Street\nSan Jose, California', message: 'Pizza, movies, zero sleep', rsvp: 'Tell my mom: 555 0135' }),
    draw: (k) => ({ bg: background(k.page, k.page, { pattern: 'check', patternColor: k.b, patternOpacity: 1 }), els: [
      panel([0, 432, 1080, 864], k.page), shape('ellipse', 640, 170, 340, 340, { fill: k.a }), say('You’re in!', [660, 260, 300, 160], 'chewy', 74, k.ink, { rotation: -10 }),
      fact('title', [50, 500, 980, 230], 'chewy', 210, k.ink), fact('names', [70, 730, 940, 90], 'fredoka', 74, k.ink, { bold: true }), fact('date', [70, 856, 940, 58], 'poppins', 42, k.ink, { bold: true }), fact('time', [70, 916, 940, 50], 'poppins', 38, k.ink), fact('venue', [70, 976, 940, 100], 'poppins', 35, k.ink, { lineHeight: 1.35 }), fact('message', [70, 1104, 940, 60], 'chewy', 50, k.ink), fact('rsvp', [70, 1190, 940, 48], 'poppins', 32, k.ink),
    ] }),
  },
];
