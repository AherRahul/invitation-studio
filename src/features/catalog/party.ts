import { background, day, fact, facts, ornament, outline, page, panel, photo, rule, shape, way, type Design } from './kit';

/** Dinners, drinks, new homes, graduations, summer parties and work events. */
export const party: Design[] = [
  {
    slug: 'spritz-oclock', name: 'Spritz O’Clock', about: 'One tall coupe with a slice of orange on the rim.', shape: 'five7',
    for: ['cocktail', 'dinner', 'adult-birthday', 'party', 'bridal-shower'], themes: ['drinks', 'modern', 'summer'],
    ways: [way('Apricot', '#fff0df', '#6a2a1c', '#ffb48a', '#ff7a3d', '#7a3b2e', '#ffd9ba'), way('Olive', '#eef0dd', '#33401f', '#d5de8e', '#8fa33a', '#3e4c25', '#d7dfb4'), way('Noir', '#1c1a22', '#fdf0dd', '#f29a6b', '#ffb45c', '#f3dcc2', '#352f3d')],
    facts: facts({ title: 'Cocktail Hour', blessing: 'It is five somewhere', names: 'at Nina and Paul’s', date: day(2027, 6, 11), time: '5 PM to 8 PM', venue: '14 Terrace Street, apartment 6\nNew Orleans, Louisiana', message: 'Small plates, tall drinks', rsvp: 'Text Nina, 555 0111' }),
    draw: (k) => ({ bg: page(k), els: [
      shape('ellipse', 190, 80, 700, 700, { fill: k.soft }), ornament('coupe', 230, 130, 620, 700, [k.a, k.b, k.d]), fact('blessing', [120, 850, 840, 66], 'dancing', 56, k.ink), fact('title', [40, 916, 1000, 170], 'dmserif', 144, k.ink), fact('names', [120, 1086, 840, 60], 'dancing', 52, k.ink),
      fact('date', [100, 1174, 880, 54], 'josefin', 40, k.ink, { bold: true }), fact('time', [120, 1230, 840, 46], 'josefin', 36, k.ink), fact('venue', [120, 1280, 840, 92], 'josefin', 33, k.ink, { lineHeight: 1.3 }), fact('message', [90, 1406, 450, 44], 'josefin', 29, k.ink, { align: 'left' }), fact('rsvp', [540, 1406, 450, 44], 'josefin', 29, k.ink, { align: 'right' }),
    ] }),
  },
  {
    slug: 'bold-blocks', name: 'Bold Blocks', about: 'Circles, quarters and bars arranged like a gallery poster.', shape: 'five7',
    for: ['party', 'business', 'dinner', 'adult-birthday', 'graduation'], themes: ['geometric', 'modern', 'art'],
    ways: [way('Primary', '#f7f1e3', '#1d1d1f', '#e4432d', '#f3b52f', '#2256a8'), way('Olive and rose', '#f4eee6', '#2b2a24', '#d98a94', '#7a8240', '#c55a3b'), way('Mint', '#eef6f1', '#16302d', '#28a08a', '#ffb26b', '#1f4a73')],
    facts: facts({ title: 'Studio Party', names: 'Ten years of Form & Field', date: day(2027, 9, 10), time: '6 PM', venue: 'Unit 4, Foundry Lane, Minneapolis', message: 'Prints on the wall, records on the player', rsvp: 'RSVP by September 1' }),
    draw: (k) => ({ bg: page(k), els: [
      panel([0, 0, 540, 420], k.a), shape('ellipse', 60, 0, 420, 420, { fill: k.b }), panel([540, 0, 540, 420], k.d), shape('dome', 600, 90, 420, 330, { fill: k.page }), panel([0, 420, 270, 420], k.d), panel([270, 420, 270, 420], k.b), shape('ellipse', 540, 420, 420, 420, { fill: k.a }), panel([960, 420, 120, 420], k.ink), panel([60, 480, 150, 20], k.page), panel([60, 540, 150, 20], k.page), panel([60, 600, 150, 20], k.page), panel([60, 660, 150, 20], k.page), panel([60, 720, 150, 20], k.page), shape('ellipse', 330, 555, 150, 150, { fill: k.page }),
      fact('title', [60, 870, 960, 180], 'dmserif', 150, k.ink, { align: 'left' }), fact('names', [66, 1050, 950, 62], 'poppins', 44, k.ink, { align: 'left', bold: true }), fact('date', [66, 1160, 950, 52], 'poppins', 38, k.ink, { align: 'left' }), fact('time', [66, 1212, 950, 48], 'poppins', 36, k.ink, { align: 'left' }), fact('venue', [66, 1262, 950, 48], 'poppins', 34, k.ink, { align: 'left' }), fact('message', [66, 1346, 950, 44], 'poppins', 30, k.ink, { align: 'left' }), fact('rsvp', [66, 1396, 950, 44], 'poppins', 30, k.ink, { align: 'left', bold: true }),
    ] }),
  },
  {
    slug: 'long-table', name: 'Long Table', about: 'String lights over a dark evening and a handwritten menu mood.', shape: 'five7', moving: true,
    for: ['dinner', 'party', 'housewarming', 'anniversary', 'friendsgiving'], themes: ['lights', 'evening', 'warm', 'animated'],
    ways: [way('Night green', '#1d3530', '#f7efdc', '#ffd27a', '#fff0c2', '#a9927a', '#294841'), way('Wine', '#46182a', '#fbeadd', '#ffc873', '#fff0c2', '#b98f84', '#5d2439'), way('Ink', '#1f2230', '#f4efe4', '#ffcf85', '#fff0c2', '#8e8a94', '#2d3143')],
    facts: facts({ blessing: 'Pull up a chair', title: 'Supper Outside', names: 'Rachel and Omar are cooking', date: day(2027, 8, 28), time: '7 PM', venue: '9 Walnut Court\nTucson, Arizona', message: 'Slow lamb, good bread, too much dessert', rsvp: 'Tell us what you do not eat: 555 0184' }),
    draw: (k) => ({ bg: background(k.soft, k.page, { angle: 180 }), effect: 'glow', glow: k.a, els: [
      ornament('lights', -30, -10, 1140, 430, [k.a, k.b, k.d]), fact('blessing', [120, 480, 840, 90], 'dancing', 78, k.a), fact('title', [60, 576, 960, 300], 'cormorant', 178, k.ink, { lineHeight: 0.9 }), fact('names', [120, 884, 840, 60], 'cormorant', 48, k.ink, { italic: true }), rule([440, 976, 200, 4], k.a),
      fact('date', [120, 1016, 840, 56], 'marcellus', 42, k.ink), fact('time', [120, 1074, 840, 48], 'marcellus', 37, k.ink), fact('venue', [120, 1128, 840, 100], 'marcellus', 35, k.ink, { lineHeight: 1.35 }), fact('message', [120, 1264, 840, 56], 'cormorant', 42, k.a, { italic: true }), fact('rsvp', [120, 1360, 840, 46], 'marcellus', 29, k.ink),
    ] }),
  },
  {
    slug: 'new-keys', name: 'New Keys', about: 'A little house with a heart in the gable and the lights on.', shape: 'five7',
    for: ['housewarming', 'party', 'open-house'], themes: ['home', 'cosy', 'illustrated'],
    ways: [way('Terracotta', '#e8f1ee', '#2c4149', '#f5d6b0', '#c2543f', '#31505f', '#9cc5a1'), way('Mustard', '#fbf0da', '#3d3324', '#ffffff', '#d99a2b', '#54622f', '#c6cf9a'), way('Blue', '#fce9e4', '#1f3557', '#ffffff', '#2f5d9b', '#d8594c', '#b7d3a8')],
    facts: facts({ blessing: 'Boxes gone, coffee on', title: 'Housewarming', names: 'at the Okafors’', date: day(2027, 5, 16), time: 'Drop in from 3 PM', venue: '118 Magnolia Street\nRaleigh, North Carolina', message: 'No gifts. Bring a story about your first home.', rsvp: 'RSVP to Ada, 555 0129' }),
    draw: (k) => ({ bg: page(k), els: [
      ornament('clouds', -20, 20, 1120, 330, ['#ffffff', '#ffffff', '#ffffff']), shape('ellipse', -260, 700, 1600, 420, { fill: k.soft }), panel([0, 890, 1080, 622], k.page), shape('ellipse', -260, 740, 1600, 330, { fill: k.soft }), ornament('house', 260, 150, 560, 620, [k.a, k.b, k.d]), ornament('bouquet', 120, 640, 160, 160, [k.b, '#ffffff', k.d]), ornament('bouquet', 800, 640, 160, 160, [k.b, '#ffffff', k.d]),
      fact('blessing', [120, 800, 840, 66], 'dancing', 58, k.ink), fact('title', [40, 864, 1000, 160], 'dmserif', 136, k.ink), fact('names', [120, 1020, 840, 50], 'poppins', 38, k.ink, { bold: true }),
      fact('date', [120, 1116, 840, 54], 'poppins', 39, k.ink, { bold: true }), fact('time', [120, 1172, 840, 46], 'poppins', 34, k.ink), fact('venue', [120, 1222, 840, 94], 'poppins', 32, k.ink, { lineHeight: 1.35 }), fact('message', [100, 1338, 880, 46], 'poppins', 29, k.ink), fact('rsvp', [120, 1400, 840, 44], 'poppins', 30, k.ink, { bold: true }),
    ] }),
  },
  {
    slug: 'cap-toss', name: 'Cap Toss', about: 'A cap mid-air with the class year in tall numerals.', shape: 'five7',
    for: ['graduation'], themes: ['graduation', 'bold', 'modern'],
    ways: [way('Navy and gold', '#fbf6ea', '#1c2a4a', '#22304f', '#161f36', '#d29b2f'), way('Maroon', '#fdf3ee', '#571627', '#7b1e36', '#4a1020', '#d29b2f'), way('Night', '#151b2e', '#f6f0df', '#2f3d66', '#3c4c7c', '#e6b84f')],
    facts: facts({ title: 'Class of 2027', names: 'Naomi did it', message: 'Come and throw something in the air with us', date: day(2027, 6, 13), time: '2 PM', venue: 'The Lawn Club\nMadison, Connecticut', hosts: 'Proudly hosted by her parents', rsvp: 'RSVP by June 1' }),
    draw: (k) => ({ bg: page(k), els: [
      ornament('confetti', 0, 0, 1080, 560, [k.d, k.a, k.b]), ornament('grad-cap', 220, 90, 640, 460, [k.a, k.b, k.d], { rotation: -9 }),
      fact('title', [50, 566, 980, 250], 'bebas', 236, k.ink, { lineHeight: 0.95 }), fact('names', [80, 816, 920, 130], 'dancing', 116, k.d === '#d29b2f' ? '#9a6a0c' : k.d, { bold: true }), fact('message', [120, 950, 840, 54], 'poppins', 32, k.ink), rule([440, 1034, 200, 4], k.d, 5),
      fact('date', [120, 1070, 840, 56], 'poppins', 41, k.ink, { bold: true }), fact('time', [120, 1128, 840, 48], 'poppins', 36, k.ink), fact('venue', [120, 1182, 840, 98], 'poppins', 33, k.ink, { lineHeight: 1.35 }), fact('hosts', [120, 1310, 840, 46], 'poppins', 29, k.ink), fact('rsvp', [120, 1366, 840, 46], 'poppins', 30, k.ink, { bold: true }),
    ] }),
  },
  {
    slug: 'proud-portrait', name: 'Proud Portrait', about: 'A tall graduation photo with the name running up the side.', shape: 'five7', photo: true,
    for: ['graduation', 'milestone-birthday', 'save-the-date'], themes: ['photo', 'modern', 'minimal'],
    ways: [way('White', '#ffffff', '#1d1f26', '#d9b45a', '#1d1f26', '#d9b45a'), way('Green', '#1f3b31', '#f7f3e6', '#e0be6b', '#f7f3e6', '#e0be6b'), way('Blue', '#dfe8f5', '#1c3158', '#c4952f', '#1c3158', '#c4952f')],
    facts: facts({ title: 'Graduate', names: 'Elijah Brooks', message: 'Bachelor of Science, 2027', date: day(2027, 5, 21), time: 'Open house from 1 PM', venue: '72 Poplar Street\nBaton Rouge, Louisiana', rsvp: 'RSVP 555 0158' }),
    draw: (k) => ({ bg: page(k), els: [
      photo([230, 60, 790, 900]), outline([206, 84, 790, 900], k.a, 4), fact('title', [-395, 470, 1040, 150], 'bebas', 150, k.ink, { rotation: -90, letterSpacing: 14, uppercase: true }),
      fact('names', [70, 1010, 940, 140], 'dmserif', 118, k.ink, { align: 'left' }), fact('message', [74, 1150, 940, 50], 'josefin', 36, k.ink, { align: 'left', letterSpacing: 2 }), rule([74, 1226, 140, 4], k.a, 5),
      fact('date', [74, 1256, 600, 50], 'josefin', 36, k.ink, { align: 'left', bold: true }), fact('time', [74, 1306, 600, 46], 'josefin', 33, k.ink, { align: 'left' }), fact('venue', [74, 1356, 600, 90], 'josefin', 32, k.ink, { align: 'left', lineHeight: 1.3 }), fact('rsvp', [650, 1400, 360, 46], 'josefin', 30, k.ink, { align: 'right', bold: true }),
    ] }),
  },
  {
    slug: 'deep-end', name: 'Deep End', about: 'Rolling waves, a hot sun and a very relaxed dress code.', shape: 'five7', moving: true,
    for: ['pool-party', 'kids-birthday', 'party', 'teen-birthday'], themes: ['summer', 'water', 'sun', 'animated'],
    ways: [way('Pool', '#ffe9b8', '#0d3f5e', '#7fd6e8', '#3fb3d6', '#1f86b8', '#ff7a4d'), way('Coral', '#fff0dc', '#0f4a4a', '#8fe0cf', '#45bfae', '#17877f', '#ff6f7d'), way('Dusk', '#ffc2a1', '#2c1b57', '#a48af0', '#7a5fe0', '#4a34a8', '#ffe27a')],
    facts: facts({ blessing: 'Everybody in!', title: 'Pool Party', names: 'for Sam’s 11th birthday', date: day(2027, 7, 31), time: '1 PM to 5 PM', venue: 'Lakeside Swim Club, Orlando, Florida', message: 'Towels, goggles, sunscreen', rsvp: 'RSVP to Ines, 555 0146' }),
    draw: (k) => ({ bg: page(k), els: [
      shape('ellipse', 650, 70, 320, 320, { fill: k.soft }), ornament('waves', 0, 760, 1080, 752, [k.a, k.b, k.d]),
      fact('blessing', [80, 130, 560, 100], 'lobster', 78, k.ink, { align: 'left' }), fact('title', [70, 222, 960, 470], 'chewy', 256, k.ink, { align: 'left', lineHeight: 0.9 }), fact('names', [80, 700, 920, 66], 'fredoka', 52, k.ink, { align: 'left', bold: true }),
      fact('date', [80, 960, 920, 62], 'fredoka', 48, k.ink, { align: 'left', bold: true }), fact('time', [80, 1022, 920, 54], 'fredoka', 42, k.ink, { align: 'left' }), fact('venue', [80, 1210, 920, 56], 'fredoka', 40, '#ffffff', { align: 'left', bold: true }), fact('message', [80, 1320, 920, 50], 'fredoka', 37, '#ffffff', { align: 'left' }), fact('rsvp', [80, 1376, 920, 50], 'fredoka', 37, '#ffffff', { align: 'left' }),
    ] }),
  },
  {
    slug: 'smoke-and-gingham', name: 'Smoke and Gingham', about: 'A hot grill on a picnic cloth.', shape: 'five7', moving: true,
    for: ['bbq', 'party', 'adult-birthday', 'housewarming', 'baby-shower'], themes: ['picnic', 'summer', 'check', 'animated'],
    ways: [way('Red', '#fffaf3', '#44201a', '#d63a2f', '#f0a93c', '#3a2a28', '#ffffff'), way('Blue', '#f8fbff', '#1c3357', '#2f6fc0', '#f3b04a', '#26303f', '#ffffff'), way('Green', '#fbfcf5', '#2b3d22', '#5c8c3a', '#f0a93c', '#32382b', '#ffffff')],
    facts: facts({ blessing: 'Come hungry', title: 'Backyard BBQ', names: 'hosted by the Rivera family', date: day(2027, 7, 4), time: 'Grill lit at 4 PM', venue: '35 Hickory Lane\nKansas City, Missouri', message: 'Bring a side and a lawn chair', rsvp: 'RSVP to Tony, 555 0132' }),
    draw: (k) => ({ bg: background(k.page, k.page, { pattern: 'gingham', patternColor: k.a, patternOpacity: 0.42 }), els: [
      panel([108, 108, 864, 1296], k.soft, 30), outline([130, 130, 820, 1252], k.a, 4, 18), ornament('grill', 330, 170, 420, 440, [k.a, k.b, k.d]),
      fact('blessing', [180, 630, 720, 70], 'lobster', 60, k.a), fact('title', [150, 690, 780, 320], 'bebas', 176, k.ink, { lineHeight: 0.9 }), fact('names', [180, 1000, 720, 50], 'poppins', 35, k.ink, { bold: true }),
      fact('date', [170, 1078, 740, 54], 'poppins', 39, k.ink, { bold: true }), fact('time', [180, 1132, 720, 46], 'poppins', 34, k.ink), fact('venue', [180, 1180, 720, 90], 'poppins', 32, k.ink, { lineHeight: 1.3 }), fact('message', [180, 1282, 720, 46], 'lobster', 34, k.a), fact('rsvp', [180, 1330, 720, 40], 'poppins', 27, k.ink),
    ] }),
  },
  {
    slug: 'palm-break', name: 'Palm Break', about: 'Fronds in four corners and big easy lettering.', shape: 'seven5',
    for: ['pool-party', 'party', 'cocktail', 'adult-birthday', 'bridal-shower'], themes: ['tropical', 'summer', 'jungle'],
    ways: [way('Coral', '#ff8566', '#fffaf0', '#0f5a4c', '#1f7f68', '#0a4338'), way('Shell', '#fdeee3', '#12443c', '#2f8f6b', '#1f6f54', '#58b48b'), way('Midnight', '#10243a', '#ffeccf', '#1f8a74', '#17685c', '#39b08f')],
    facts: facts({ blessing: 'Out of office', title: 'Tropical Night', names: 'Julian’s birthday', date: day(2027, 8, 6), time: '8 PM', venue: 'Pier 5 Rooftop, Miami, Florida', message: 'Bright shirts only', rsvp: 'RSVP by August 1' }),
    draw: (k) => ({ bg: page(k), els: [
      ornament('palm', -60, -60, 560, 560, [k.a, k.b, k.d]), ornament('palm', 1012, -60, 560, 560, [k.a, k.b, k.d], { flipX: true }), ornament('palm', -60, 580, 560, 560, [k.b, k.a, k.d], { flipY: true }), ornament('palm', 1012, 580, 560, 560, [k.b, k.a, k.d], { flipX: true, flipY: true }),
      fact('blessing', [406, 160, 700, 76], 'dancing', 66, k.ink, { bold: true }), fact('title', [286, 240, 940, 330], 'lobster', 190, k.ink, { lineHeight: 0.95 }), fact('names', [406, 596, 700, 58], 'josefin', 44, k.ink, { bold: true }), rule([686, 668, 140, 5], k.ink, 5), fact('date', [386, 690, 740, 52], 'josefin', 39, k.ink, { bold: true }), fact('time', [406, 744, 700, 46], 'josefin', 35, k.ink), fact('venue', [406, 790, 700, 48], 'josefin', 33, k.ink), fact('message', [456, 862, 600, 46], 'dancing', 40, k.ink, { bold: true }), fact('rsvp', [456, 916, 600, 40], 'josefin', 28, k.ink, { bold: true }),
    ] }),
  },
  {
    slug: 'straight-to-business', name: 'Straight to Business', about: 'A calm grid for launches, talks and offsites.', shape: 'seven5',
    for: ['business', 'open-house', 'graduation'], themes: ['minimal', 'modern', 'corporate'],
    ways: [way('Ink and lime', '#14181f', '#f6f7f4', '#c6f24e', '#c6f24e', '#2a313c'), way('White and blue', '#ffffff', '#101c36', '#2f5bff', '#2f5bff', '#e5eaf6'), way('Sand', '#f3ebdf', '#2b221a', '#d3562c', '#b0431d', '#e2d5c2')],
    facts: facts({ blessing: 'You are invited', title: 'Fall Product Launch', names: 'Northwind Labs', date: day(2027, 10, 14), time: '9:30 AM to 1 PM', venue: 'Hall B, Conference Center, San Francisco', message: 'Demos, two short talks, lunch', rsvp: 'Reserve a seat by October 1' }),
    draw: (k) => ({ bg: page(k), els: [
      panel([1072, 0, 440, 1080], k.d), shape('ellipse', 1072, 0, 440, 440, { fill: k.a }), shape('dome', 1072, 640, 440, 440, { fill: k.a }), panel([1072, 440, 220, 200], k.ink), fact('names', [90, 90, 900, 50], 'poppins', 36, k.ink, { align: 'left', bold: true }), fact('blessing', [90, 262, 900, 46], 'poppins', 34, k.b, { align: 'left' }),
      fact('title', [84, 312, 940, 330], 'poppins', 128, k.ink, { align: 'left', bold: true, lineHeight: 1.05, letterSpacing: -2 }), rule([92, 700, 900, 4], k.d, 4), fact('date', [90, 736, 920, 50], 'poppins', 36, k.ink, { align: 'left', bold: true }), fact('time', [90, 788, 900, 46], 'poppins', 33, k.ink, { align: 'left' }), fact('venue', [90, 836, 920, 46], 'poppins', 31, k.ink, { align: 'left' }), fact('message', [90, 920, 520, 44], 'poppins', 28, k.ink, { align: 'left' }), fact('rsvp', [90, 964, 900, 44], 'poppins', 28, k.b, { align: 'left', bold: true }),
    ] }),
  },
  {
    slug: 'doors-open', name: 'Doors Open', about: 'A shop-front awning for openings, sales and open houses.', shape: 'square',
    for: ['open-house', 'business', 'housewarming'], themes: ['shop', 'stripes', 'friendly'],
    ways: [way('Green', '#fbf5e6', '#1f4437', '#2f7a5c', '#ffffff', '#e0a63a'), way('Pink', '#fff3f0', '#6b2140', '#e0608a', '#ffffff', '#6b2140'), way('Blue', '#f3f7fc', '#1b335c', '#2f66b5', '#ffffff', '#f0a93c')],
    facts: facts({ blessing: 'The paint is dry', title: 'Grand Opening', names: 'Poppy & Rye Bakery', date: day(2027, 4, 2), time: 'Doors at 8 AM', venue: '27 Market Street, Burlington, Vermont', message: 'First fifty loaves are on us', rsvp: 'No RSVP needed. Just show up.' }),
    draw: (k) => ({ bg: page(k), els: [
      ...Array.from({ length: 9 }, (_, i) => panel([i * 120, 0, 120, 190], i % 2 ? k.b : k.a)), ...Array.from({ length: 9 }, (_, i) => shape('ellipse', i * 120, 130, 120, 120, { fill: i % 2 ? k.b : k.a })), rule([0, 8, 1080, 16], k.ink, 16),
      fact('blessing', [120, 296, 840, 62], 'dancing', 54, k.ink), fact('title', [50, 356, 980, 180], 'dmserif', 142, k.ink), fact('names', [120, 536, 840, 66], 'lobster', 54, k.a), ornament('divider', 340, 622, 400, 40, [k.d, k.a, k.d]), fact('date', [120, 686, 840, 54], 'poppins', 40, k.ink, { bold: true }), fact('time', [120, 742, 840, 46], 'poppins', 35, k.ink), fact('venue', [100, 790, 880, 46], 'poppins', 32, k.ink), fact('message', [120, 870, 840, 54], 'lobster', 42, k.a), fact('rsvp', [120, 940, 840, 44], 'poppins', 29, k.ink),
    ] }),
  },
  {
    slug: 'just-because', name: 'Just Because', about: 'Loose shapes and one friendly line. Works for almost anything.', shape: 'square',
    for: ['party', 'dinner', 'tea', 'bbq', 'friendsgiving', 'baby-shower', 'housewarming'], themes: ['abstract', 'soft', 'modern'],
    ways: [way('Earth', '#f8efe4', '#49301f', '#e9b190', '#c9794e', '#a9b18b'), way('Candy', '#fff5fa', '#4c2358', '#ffb3cf', '#ffd76e', '#a5b8ff'), way('Sea', '#f1f9f8', '#17434a', '#9fd9d2', '#ffc08a', '#5aa9b8')],
    facts: facts({ blessing: 'No occasion', title: 'Come Over', names: 'Love, Fern and Theo', date: day(2027, 9, 4), time: 'Any time after 4', venue: '60 Linden Avenue, Ithaca, New York', rsvp: 'Say yes: 555 0109' }),
    draw: (k) => ({ bg: page(k), els: [
      ornament('blobs', 0, 0, 1080, 1080, [k.a, k.b, k.d]), fact('blessing', [160, 280, 760, 66], 'dancing', 58, k.ink), fact('title', [70, 346, 940, 220], 'dmserif', 180, k.ink), fact('date', [190, 600, 700, 52], 'josefin', 40, k.ink, { bold: true }), fact('time', [190, 654, 700, 46], 'josefin', 36, k.ink), fact('venue', [180, 702, 720, 46], 'josefin', 33, k.ink), fact('names', [240, 780, 600, 70], 'dancing', 58, k.ink), fact('rsvp', [300, 860, 480, 42], 'josefin', 30, k.ink),
    ] }),
  },
];
