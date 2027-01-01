import { background, caps, corners, day, fact, facts, ornament, outline, P57, page, panel, photo, rule, say, shape, tilt, way, type Design } from './kit';

/** Birthdays built round one big idea: a whale, a digger, a row of candles, side A of a record. */
export const birthdayScenes: Design[] = [
  {
    slug: 'whale-of-a-time', name: 'Whale of a Time', about: 'A cheerful whale spouting above the waves.', shape: 'five7',
    for: ['kids-birthday', 'first-birthday', 'pool-party', 'baby-shower'], themes: ['ocean', 'animals', 'summer'],
    ways: [way('Ocean', '#dff2f7', '#163a56', '#4a8fd0', '#7cc6ea', '#2a6ca8'), way('Sunset', '#ffe1cf', '#4c2342', '#e8735a', '#f7b267', '#a8436a'), way('Night swim', '#1d2a52', '#f3f0ff', '#8fa8f0', '#5470c8', '#2f4391', '#141c3a')],
    facts: facts({ blessing: 'Come and make a splash', names: 'Finley', title: 'is turning three', date: day(2027, 7, 10), time: '10 AM to noon', venue: 'Bayside Splash Park\nVirginia Beach, Virginia', message: 'Swimsuits on, towels in the bag', rsvp: 'RSVP to Carla, 555 0113' }),
    draw: (k) => ({ bg: page(k), els: [
      ornament('whale', 220, 690, 660, 510, [k.a, k.b, k.soft === '#141c3a' ? k.soft : k.ink]), ornament('waves', 0, 1090, 1080, 422, [k.b, k.d, k.d]),
      fact('blessing', [140, 70, 800, 60], 'fredoka', 46, k.ink), fact('names', [40, 126, 1000, 220], 'chewy', 214, k.ink, { lineHeight: 0.95 }), fact('title', [120, 390, 840, 80], 'chewy', 66, k.ink),
      fact('date', [120, 484, 840, 56], 'fredoka', 42, k.ink, { bold: true }), fact('time', [140, 540, 800, 48], 'fredoka', 36, k.ink), fact('venue', [140, 590, 800, 96], 'fredoka', 34, k.ink, { lineHeight: 1.25 }), fact('message', [120, 1326, 840, 56], 'fredoka', 40, '#ffffff', { bold: true }), fact('rsvp', [120, 1390, 840, 48], 'fredoka', 34, '#ffffff'),
    ] }),
  },
  {
    slug: 'little-wild-one', name: 'Little Wild One', about: 'A lion in a party hat, under a roof of palms.', shape: 'five7',
    for: ['first-birthday', 'kids-birthday', 'baby-shower'], themes: ['safari', 'animals', 'jungle'],
    ways: [way('Savanna', '#fff3da', '#4a2412', '#f7c56b', '#d9772f', '#5f8f4e', '#e8604c'), way('Jungle', '#1f4a3a', '#fff6df', '#f9cf7c', '#e08a3a', '#4f9a6a', '#ff8b6b'), way('Dusty pink', '#fbe1dc', '#5a2a35', '#f8cf94', '#d98a5a', '#7fa08a', '#c65a78')],
    facts: facts({ blessing: 'Hear us roar', names: 'Arlo', title: 'is one, and a wild one', date: day(2027, 4, 24), time: '11 AM, right after his nap', venue: 'The Garden Room\nSan Antonio, Texas', message: 'Animal noises encouraged', rsvp: 'RSVP to Bea, 555 0181' }),
    draw: (k) => ({ bg: page(k), els: [
      ornament('palm', -40, -40, 500, 500, [k.d, k.d, k.d]), ornament('palm', 620, -40, 500, 500, [k.d, k.d, k.d], { flipX: true }), ornament('lion', 230, 170, 620, 620, [k.a, k.b, '#4a2412']), ornament('party-hat', 440, 34, 200, 230, [k.soft, '#ffffff', k.a]),
      fact('blessing', [190, 800, 700, 56], 'fredoka', 44, k.ink, caps(4)), fact('names', [40, 852, 1000, 220], 'chewy', 226, k.ink, { lineHeight: 0.95 }), fact('title', [100, 1076, 880, 76], 'chewy', 62, k.ink),
      fact('date', [120, 1168, 840, 54], 'fredoka', 40, k.ink, { bold: true }), fact('time', [120, 1222, 840, 46], 'fredoka', 34, k.ink), fact('venue', [120, 1270, 840, 88], 'fredoka', 33, k.ink, { lineHeight: 1.22 }), fact('message', [120, 1368, 840, 48], 'chewy', 38, k.ink), fact('rsvp', [120, 1420, 840, 42], 'fredoka', 31, k.ink),
    ] }),
  },
  {
    slug: 'dig-this', name: 'Dig This', about: 'A big digger, warning tape and a heap of dirt.', shape: 'five7',
    for: ['kids-birthday'], themes: ['construction', 'trucks', 'bold'],
    ways: [way('Site yellow', '#fff6dc', '#26262b', '#ffc02e', '#a06a3c', '#26262b'), way('Orange', '#e3f0f5', '#1d2f45', '#ff7f32', '#8b6a4c', '#1d2f45'), way('Green', '#f3f6e2', '#23331f', '#6db13f', '#94683d', '#23331f')],
    facts: facts({ blessing: 'Caution: party ahead', names: 'Mason', title: 'is four. Can you dig it?', date: day(2027, 5, 22), time: 'Shift starts at 2 PM', venue: 'Tractor Barn, 88 County Road, Omaha, Nebraska', message: 'Hard hats provided', rsvp: 'Tell the foreman: 555 0172' }),
    draw: (k) => ({ bg: page(k), els: [
      ornament('hazard', 0, 0, 1080, 84, [k.a, k.d, k.d]), panel([0, 1290, 1080, 222], k.b), ornament('hazard', 0, 1428, 1080, 84, [k.a, k.d, k.d]), ornament('digger', 120, 770, 860, 560, [k.a, k.b, '#2b2b30']),
      fact('blessing', [120, 120, 840, 56], 'poppins', 40, k.ink, { bold: true, ...caps(5) }), fact('names', [40, 176, 1000, 270], 'bangers', 280, k.ink, { lineHeight: 0.95, letterSpacing: 6 }), fact('title', [80, 450, 920, 84], 'bangers', 72, k.ink, { letterSpacing: 2 }),
      fact('date', [90, 556, 900, 56], 'poppins', 40, k.ink, { bold: true }), fact('time', [90, 612, 900, 48], 'poppins', 35, k.ink), fact('venue', [90, 662, 900, 48], 'poppins', 33, k.ink), fact('message', [90, 716, 900, 48], 'poppins', 33, k.ink, { bold: true }), fact('rsvp', [90, 1348, 900, 56], 'poppins', 38, '#ffffff', { bold: true }),
    ] }),
  },
  {
    slug: 'unicorn-dreams', name: 'Unicorn Dreams', about: 'A sleepy unicorn with flowers at her horn, resting on clouds.', shape: 'five7',
    for: ['kids-birthday', 'first-birthday', 'baby-shower'], themes: ['unicorn', 'glitter', 'pastel', 'sparkle'],
    ways: [way('Candy', '#fbd9ea', '#6b2a5e', '#f07fb2', '#f3bf49', '#8fb4f0', '#b83a86'), way('Mint', '#d4f0e6', '#234f55', '#f59ac0', '#f3bf49', '#6cc3b6', '#1f7f7c'), way('Twilight', '#3a2a6b', '#fff3fb', '#f59ad0', '#ffd66e', '#9fb0ff', '#ffd66e')],
    facts: facts({ blessing: 'Once upon a birthday', names: 'Poppy', title: 'turns five', date: day(2027, 6, 5), time: '3 PM', venue: 'Cloud Nine Studio\nBoulder, Colorado', message: 'Glitter will happen', rsvp: 'RSVP to Dana, 555 0158' }),
    draw: (k) => ({ bg: page(k), els: [
      ornament('stars', 40, 40, 1000, 560, ['#ffffff', k.b, '#ffffff']), ornament('clouds', -80, 330, 1240, 460, ['#ffffff', '#ffffff', '#ffffff'], { opacity: 0.75 }), ornament('unicorn', 240, 50, 600, 690, [k.a, k.b, k.d]),
      fact('blessing', [140, 762, 800, 66], 'dancing', 56, k.ink), fact('names', [40, 826, 1000, 240], 'shrikhand', 216, k.soft, { finish: 'glitter', lineHeight: 1 }), fact('title', [140, 1070, 800, 76], 'dancing', 68, k.ink, { bold: true }),
      fact('date', [120, 1164, 840, 54], 'fredoka', 40, k.ink, { bold: true }), fact('time', [140, 1218, 800, 46], 'fredoka', 35, k.ink), fact('venue', [140, 1264, 800, 88], 'fredoka', 33, k.ink, { lineHeight: 1.22 }), fact('message', [140, 1366, 800, 50], 'dancing', 42, k.ink, { bold: true }), fact('rsvp', [140, 1420, 800, 42], 'fredoka', 30, k.ink),
    ] }),
  },
  {
    slug: 'kick-off', name: 'Kick Off', about: 'A mown pitch, white lines and the ball on the spot.', shape: 'five7',
    for: ['kids-birthday', 'teen-birthday', 'party'], themes: ['sports', 'soccer', 'bold'],
    ways: [way('Pitch', '#1f7a3f', '#ffffff', '#ffffff', '#1d1d22', '#ffe14d'), way('Away blue', '#2447a8', '#ffffff', '#ffffff', '#14204a', '#ffd23f'), way('Floodlit', '#17332b', '#ffffff', '#ffffff', '#101815', '#b8f04a')],
    facts: facts({ blessing: 'Birthday kick-off', names: 'Diego', title: 'is ten this season', date: day(2027, 9, 11), time: 'Warm up at 1 PM, cake at full time', venue: 'Eastside Sports Fields, pitch 3\nSacramento, California', message: 'Bring boots and shin pads', rsvp: 'Join the squad: 555 0144' }),
    draw: (k) => ({ bg: background(k.page, k.page, { pattern: 'stripes', patternColor: '#ffffff', patternOpacity: 0.07 }), els: [
      outline([46, 46, 988, 1420], '#ffffff', 7), outline([230, 46, 620, 300], '#ffffff', 7), shape('ellipse', 330, 150, 420, 420, { fill: null, stroke: '#ffffff', strokeWidth: 7 }), ornament('soccer-ball', 380, 200, 320, 320, [k.a, k.b, k.b]),
      fact('blessing', [120, 606, 840, 62], 'poppins', 42, k.d, { bold: true, ...caps(6) }), fact('names', [70, 664, 940, 300], 'bebas', 330, k.ink, { lineHeight: 0.92, letterSpacing: 4 }), fact('title', [120, 968, 840, 84], 'bebas', 80, k.d, { letterSpacing: 3 }),
      fact('date', [100, 1080, 880, 56], 'poppins', 40, k.ink, { bold: true }), fact('time', [100, 1138, 880, 48], 'poppins', 34, k.ink), fact('venue', [100, 1190, 880, 98], 'poppins', 33, k.ink, { lineHeight: 1.35 }), fact('message', [100, 1302, 880, 50], 'poppins', 34, k.d, { bold: true }), fact('rsvp', [100, 1364, 880, 48], 'poppins', 33, k.ink, { bold: true }),
    ] }),
  },
  {
    slug: 'level-up', name: 'Level Up', about: 'Pixel monsters, coins and arcade lettering.', shape: 'five7',
    for: ['teen-birthday', 'kids-birthday', 'party'], themes: ['gaming', 'retro', 'dark'],
    ways: [way('Arcade', '#17142e', '#ffffff', '#8be04e', '#ff5d8f', '#ffd23f', '#2c2658'), way('Handheld', '#c9d99a', '#22361f', '#3f6b33', '#7a9a3f', '#22361f', '#b3c67f'), way('Grape', '#4b2a8c', '#ffffff', '#6fe3e1', '#ff8ac6', '#ffe066', '#3a1f70')],
    facts: facts({ blessing: 'Player 2 wanted', names: 'Ethan', title: 'Level 12 unlocked', date: day(2027, 10, 23), time: 'Press start at 4 PM', venue: 'Token Arcade, 5 Canal Street\nColumbus, Ohio', message: 'Free play until 8. Pizza is the final boss.', rsvp: 'Join the game: 555 0190' }),
    draw: (k) => ({ bg: background(k.page, k.page, { pattern: 'dots', patternColor: k.ink, patternOpacity: 0.06 }), els: [
      ornament('pixels', 50, 70, 980, 520, [k.a, k.b, k.d]), ...Array.from({ length: 12 }, (_, i) => panel([i * 90, 1422, 90, 90], i % 2 ? k.soft : k.a)),
      fact('blessing', [80, 620, 920, 50], 'pressstart', 30, k.d), fact('names', [40, 690, 1000, 170], 'pressstart', 150, k.ink, { lineHeight: 1.1 }), fact('title', [60, 870, 960, 64], 'pressstart', 44, k.a),
      fact('date', [80, 976, 920, 56], 'poppins', 41, k.ink, { bold: true }), fact('time', [80, 1036, 920, 50], 'poppins', 36, k.ink), fact('venue', [80, 1090, 920, 100], 'poppins', 34, k.ink, { lineHeight: 1.35 }), fact('message', [80, 1210, 920, 52], 'poppins', 35, k.d, { bold: true }), fact('rsvp', [80, 1310, 920, 50], 'pressstart', 27, k.ink),
    ] }),
  },
  {
    slug: 'two-scoops', name: 'Two Scoops', about: 'A tall cone with sprinkles, a cherry and a few drips.', shape: 'square',
    for: ['kids-birthday', 'first-birthday', 'pool-party', 'party'], themes: ['sweet', 'summer', 'pastel'],
    ways: [way('Strawberry mint', '#fff3e4', '#6b2340', '#ff9ebb', '#a8e0cf', '#e23c4f', '#ffd9e4'), way('Blueberry', '#dfe9ff', '#26305f', '#8fa4f2', '#fff2cf', '#e8486a', '#c6d4fb'), way('Mango', '#e6f6ee', '#1f4a3f', '#ffb347', '#ff8a80', '#c92f45', '#cdebdc')],
    facts: facts({ blessing: 'Two is twice as sweet', names: 'Mila', title: 'gets a second scoop', date: day(2027, 8, 7), time: '2 PM', venue: 'Fenton’s Corner Parlor\nMilwaukee, Wisconsin', message: 'All the toppings', rsvp: 'RSVP: 555 0121' }),
    draw: (k) => ({ bg: page(k), els: [
      shape('ellipse', 590, 150, 620, 620, { fill: k.soft }), ornament('ice-cream', 640, 60, 430, 960, [k.a, k.b, k.d]),
      fact('blessing', [70, 104, 580, 60], 'dancing', 52, k.ink, { align: 'left', bold: true }), fact('names', [64, 170, 600, 240], 'shrikhand', 220, k.ink, { align: 'left', lineHeight: 1 }), fact('title', [70, 414, 580, 70], 'fredoka', 54, k.ink, { align: 'left', bold: true }),
      fact('date', [70, 540, 560, 54], 'fredoka', 37, k.ink, { align: 'left', bold: true }), fact('time', [70, 596, 560, 48], 'fredoka', 36, k.ink, { align: 'left' }), fact('venue', [70, 650, 560, 100], 'fredoka', 34, k.ink, { align: 'left', lineHeight: 1.28 }), fact('message', [70, 800, 580, 60], 'dancing', 48, k.ink, { align: 'left', bold: true }), fact('rsvp', [70, 910, 580, 48], 'fredoka', 34, k.ink, { align: 'left' }),
    ] }),
  },
  {
    slug: 'happy-bee-day', name: 'Happy Bee-day', about: 'Busy bees on their way back to the honeycomb.', shape: 'five7', moving: true,
    for: ['first-birthday', 'kids-birthday', 'baby-shower', 'gender-reveal'], themes: ['bees', 'garden', 'animated', 'sweet'],
    ways: [way('Honey', '#fff8e2', '#4a3115', '#ffd35a', '#f0a52b', '#c9771a'), way('Meadow', '#e2f1dc', '#28402a', '#ffd84d', '#f2b632', '#b5761c'), way('Blush', '#fde6e2', '#5a2b34', '#ffd27a', '#ee9f56', '#b8652f')],
    facts: facts({ blessing: 'What will it bee? Cake.', names: 'Beatrix', title: 'Our little honey is one', date: day(2027, 5, 1), time: '10:30 AM', venue: 'Clover Community Garden\nLexington, Kentucky', message: 'Wear something yellow', rsvp: 'Buzz us by April 20: 555 0107' }),
    draw: (k) => ({ bg: page(k), els: [
      ...corners('honeycomb', ['tl', 'br'], 560, 560, P57, [k.a, k.b, k.d], 30), ornament('bees', 300, 90, 760, 560, ['#ffcf3f', '#cfe8f5', '#3a2a1c']),
      fact('blessing', [180, 610, 720, 66], 'dancing', 54, k.ink, { bold: true }), fact('names', [50, 676, 980, 220], 'chewy', 214, k.ink, { lineHeight: 0.95 }), fact('title', [120, 900, 840, 76], 'fredoka', 56, k.ink, { bold: true }),
      fact('date', [170, 1000, 740, 54], 'fredoka', 39, k.ink, { bold: true }), fact('time', [210, 1056, 660, 46], 'fredoka', 35, k.ink), fact('venue', [230, 1112, 620, 92], 'fredoka', 34, k.ink, { lineHeight: 1.25 }), fact('message', [280, 1226, 520, 54], 'dancing', 44, k.ink, { bold: true }), fact('rsvp', [330, 1310, 420, 84], 'fredoka', 31, k.ink, { lineHeight: 1.25 }),
    ] }),
  },
  {
    slug: 'berry-sweet', name: 'Berry Sweet', about: 'Strawberries hanging over a picnic cloth.', shape: 'five7',
    for: ['first-birthday', 'kids-birthday', 'teen-birthday', 'bridal-shower', 'tea'], themes: ['fruit', 'sweet', 'summer', 'check'],
    ways: [way('Strawberry', '#ffe3e6', '#7a1b2e', '#e83c50', '#ffd35a', '#5c9c50', '#fffaf6'), way('Butter', '#fff0c4', '#6b2a1c', '#ea4b45', '#ffc93f', '#6a9a48', '#fffdf4'), way('Mint', '#d3ecdd', '#1f4a3a', '#e8506a', '#ffd76a', '#3f8a5c', '#fcfffb')],
    facts: facts({ blessing: 'A berry special birthday', names: 'Sadie', title: 'is turning one', date: day(2027, 6, 12), time: '11 AM', venue: 'Miller’s Berry Farm\nHood River, Oregon', message: 'Pick a basket, stay for shortcake', rsvp: 'RSVP to June, 555 0165' }),
    draw: (k) => ({ bg: background(k.page, k.page, { pattern: 'gingham', patternColor: k.a, patternOpacity: 0.13 }), els: [
      panel([80, 260, 920, 1160], k.soft, 46), outline([102, 282, 876, 1116], k.a, 4, 32), ornament('strawberries', -20, -16, 1120, 660, [k.a, k.b, k.d]),
      fact('blessing', [170, 560, 740, 70], 'dancing', 56, k.ink, { bold: true }), fact('names', [120, 634, 840, 240], 'shrikhand', 210, k.a, { lineHeight: 1 }), fact('title', [170, 880, 740, 76], 'fredoka', 58, k.ink, { bold: true }),
      fact('date', [140, 984, 800, 54], 'fredoka', 40, k.ink, { bold: true }), fact('time', [170, 1040, 740, 46], 'fredoka', 35, k.ink), fact('venue', [170, 1092, 740, 92], 'fredoka', 34, k.ink, { lineHeight: 1.25 }), fact('message', [150, 1206, 780, 56], 'dancing', 44, k.ink, { bold: true }), fact('rsvp', [170, 1306, 740, 46], 'fredoka', 32, k.ink),
    ] }),
  },
  {
    slug: 'make-a-wish', name: 'Make a Wish', about: 'A whole row of candles, lit and waiting.', shape: 'five7', moving: true,
    for: ['adult-birthday', 'milestone-birthday', 'teen-birthday', 'kids-birthday'], themes: ['candles', 'dark', 'animated', 'elegant'],
    ways: [way('Plum', '#3a1738', '#fff1e2', '#ff7a8a', '#5cc8e8', '#ffd35a'), way('Ink', '#14202e', '#f7f2e6', '#e9c46a', '#f4f1e8', '#7fa6c9'), way('Butter', '#ffe9ad', '#4a2430', '#e8506a', '#3f8fa8', '#f59a3c')],
    facts: facts({ blessing: 'We need help with the candles', names: 'Renata', title: 'has another birthday', date: day(2027, 11, 20), time: '7 PM', venue: 'Bar Lumen, 14 Quarry Street\nPhiladelphia, Pennsylvania', message: 'Deep breath, everyone', rsvp: 'RSVP to Paul, 555 0136' }),
    draw: (k) => ({ bg: page(k), els: [
      ornament('candles', 0, 900, 1080, 612, [k.a, k.b, k.d]),
      fact('blessing', [120, 116, 840, 60], 'cormorant', 48, k.ink, { italic: true }), fact('names', [40, 184, 1000, 250], 'dmserif', 224, k.ink, { lineHeight: 0.98 }), fact('title', [120, 440, 840, 72], 'dmserif', 58, k.ink), rule([480, 548, 120, 4], k.d, 4),
      fact('date', [120, 584, 840, 56], 'josefin', 41, k.ink, { bold: true }), fact('time', [140, 642, 800, 48], 'josefin', 36, k.ink), fact('venue', [140, 694, 800, 98], 'josefin', 34, k.ink, { lineHeight: 1.32 }), fact('message', [240, 806, 600, 54], 'cormorant', 42, k.ink, { italic: true }), fact('rsvp', [240, 864, 600, 42], 'josefin', 30, k.ink),
    ] }),
  },
  {
    slug: 'side-a', name: 'Side A', about: 'A record on the turntable and three stripes from the sleeve.', shape: 'seven5', moving: true,
    for: ['milestone-birthday', 'adult-birthday', 'party', 'teen-birthday'], themes: ['music', 'retro', '70s', 'animated'],
    ways: [way('Tangerine', '#fbe7c8', '#4a1f14', '#f0853c', '#d1482f', '#1c1a20', '#f2b84b'), way('Teal', '#e6efe4', '#16383d', '#2f8f8c', '#e0a23c', '#16262b', '#d8583e'), way('Late night', '#2b1a3f', '#fbeee0', '#f2726b', '#8d4fc0', '#120d1c', '#ffc35b')],
    facts: facts({ blessing: 'Now playing', title: 'Forty years of hits', names: 'Dominic', date: day(2027, 3, 20), time: 'Needle drops at 8 PM', venue: 'The Listening Room\nMemphis, Tennessee', message: 'Bring one record you love', rsvp: 'RSVP: 555 0159' }),
    draw: (k) => ({ bg: page(k), els: [
      panel([0, 936, 1512, 48], k.soft), panel([0, 984, 1512, 48], k.a), panel([0, 1032, 1512, 48], k.b), ornament('vinyl', 780, 96, 850, 850, [k.a, k.b, k.d]),
      fact('blessing', [90, 92, 640, 54], 'josefin', 36, k.ink, { align: 'left', ...caps(8) }), fact('names', [84, 150, 690, 220], 'shrikhand', 162, k.ink, { align: 'left', lineHeight: 1 }), fact('title', [90, 376, 660, 80], 'lobster', 66, k.ink, { align: 'left' }),
      fact('date', [90, 510, 650, 54], 'josefin', 39, k.ink, { align: 'left', bold: true }), fact('time', [90, 566, 650, 48], 'josefin', 35, k.ink, { align: 'left' }), fact('venue', [90, 620, 650, 98], 'josefin', 35, k.ink, { align: 'left', lineHeight: 1.3 }), fact('message', [90, 746, 640, 56], 'lobster', 42, k.ink, { align: 'left' }), fact('rsvp', [90, 826, 640, 44], 'josefin', 32, k.ink, { align: 'left', bold: true }),
    ] }),
  },
  {
    slug: 'then-and-now', name: 'Then and Now', about: 'Two instant photos side by side, with the years between them.', shape: 'five7', photo: true,
    for: ['milestone-birthday', 'adult-birthday', 'anniversary', 'graduation'], themes: ['photo', 'retro', 'warm'],
    ways: [way('Butterscotch', '#f3c778', '#4a2a14', '#c8502f', '#8a4a1f', '#fffdf6', '#fffdf6'), way('Teal', '#1f5a5c', '#fdf3df', '#f2b84b', '#f2b84b', '#fffdf6', '#fffdf6'), way('Rose', '#efc9c4', '#5a2436', '#b03a56', '#b03a56', '#fffdf6', '#fffdf6')],
    facts: facts({ blessing: 'Look who’s', title: 'Sixty', names: 'Robert Ellison', date: day(2027, 2, 20), time: '5 PM', venue: 'The Veterans Hall\nDuluth, Minnesota', message: 'Bring a story and an old photo', rsvp: 'RSVP to Karen, 555 0148' }),
    draw: (k) => ({ bg: background(k.page, k.page, { pattern: 'grain', patternColor: k.ink, patternOpacity: 0.05 }), els: [
      ...tilt([panel([70, 96, 480, 580], k.soft, 6), photo([98, 124, 424, 424]), say('then', [98, 562, 424, 92], 'dancing', 66, '#3a2a22', { bold: true })], -6),
      ...tilt([panel([528, 172, 480, 580], k.soft, 6), photo([556, 200, 424, 424]), say('now', [556, 638, 424, 92], 'dancing', 66, '#3a2a22', { bold: true })], 5),
      fact('blessing', [140, 806, 800, 70], 'dancing', 60, k.ink, { bold: true }), fact('title', [40, 868, 1000, 220], 'shrikhand', 210, k.a, { lineHeight: 1 }), fact('names', [100, 1092, 880, 80], 'dmserif', 66, k.ink),
      fact('date', [120, 1192, 840, 54], 'poppins', 37, k.ink, { bold: true }), fact('time', [120, 1246, 840, 46], 'poppins', 33, k.ink), fact('venue', [120, 1292, 840, 88], 'poppins', 31, k.ink, { lineHeight: 1.3 }), fact('message', [90, 1384, 900, 46], 'dancing', 38, k.ink, { bold: true }), fact('rsvp', [120, 1432, 840, 40], 'poppins', 27, k.ink),
    ] }),
  },
  {
    slug: 'act-natural', name: 'Act Natural', about: 'One very large “Shh!” for the party they must not hear about.', shape: 'five7',
    for: ['adult-birthday', 'milestone-birthday', 'teen-birthday', 'party'], themes: ['surprise', 'bold', 'typographic', 'modern'],
    ways: [way('Pink and red', '#ffb3c7', '#8c1330', '#e3263f', '#e3263f', '#ffffff'), way('Yellow', '#ffd83d', '#1c1a1f', '#d7263d', '#1c1a1f', '#ffffff'), way('Violet', '#5a3fd6', '#ffffff', '#c9f24b', '#c9f24b', '#ffffff')],
    facts: facts({ title: 'It’s a surprise party', names: 'for Dana', date: day(2027, 4, 9), time: 'Be hiding by 6:45 PM', venue: '620 Maple Avenue, apartment 4\nBuffalo, New York', message: 'Park around the corner. Say nothing.', rsvp: 'Reply to Sam and only Sam: 555 0127' }),
    draw: (k) => ({ bg: page(k), els: [
      say('Shh!', [10, 30, 1060, 700], 'shrikhand', 520, k.a, { rotation: -7, lineHeight: 1 }),
      fact('title', [66, 764, 950, 110], 'dmserif', 98, k.ink, { align: 'left' }), fact('names', [66, 872, 950, 110], 'dmserif', 98, k.ink, { align: 'left' }), rule([70, 1010, 940, 6], k.ink, 6),
      fact('date', [70, 1042, 940, 58], 'poppins', 42, k.ink, { align: 'left', bold: true }), fact('time', [70, 1102, 940, 52], 'poppins', 38, k.ink, { align: 'left', bold: true }), fact('venue', [70, 1158, 940, 104], 'poppins', 35, k.ink, { align: 'left', lineHeight: 1.38 }), fact('message', [70, 1296, 940, 52], 'poppins', 36, k.ink, { align: 'left' }), fact('rsvp', [70, 1374, 940, 50], 'poppins', 33, k.ink, { align: 'left', bold: true }),
    ] }),
  },
  {
    slug: 'kapow', name: 'Kapow', about: 'A comic-book bang with room for a very loud name.', shape: 'five7',
    for: ['kids-birthday', 'teen-birthday', 'party'], themes: ['superhero', 'comic', 'bold', 'colorful'],
    ways: [way('Classic', '#2f7fe0', '#1b1a22', '#ffe14d', '#ff4d3d', '#1b1a22', '#ffffff'), way('Pink power', '#ff5fa2', '#2a1038', '#ffffff', '#7a4be0', '#2a1038', '#fff3b8'), way('Green', '#38b46a', '#14231a', '#fff36b', '#ff8a2a', '#14231a', '#ffffff')],
    facts: facts({ blessing: 'Calling all heroes', names: 'Theo', title: 'is seven!', date: day(2027, 3, 27), time: 'Zero hour: 1 PM', venue: 'Community Center, main hall\nTopeka, Kansas', message: 'Capes welcome, masks optional', rsvp: 'Signal us at 555 0110' }),
    draw: (k) => ({ bg: background(k.page, k.page, { pattern: 'rays', patternColor: '#ffffff', patternOpacity: 0.24 }), els: [
      ornament('burst', 0, 60, 1080, 850, [k.a, k.b, k.d]), panel([84, 944, 940, 490], k.d), panel([64, 924, 940, 490], k.soft, 0, { stroke: k.d, strokeWidth: 9 }),
      fact('blessing', [250, 272, 580, 70], 'bangers', 58, k.ink, { letterSpacing: 2, rotation: -4 }), fact('names', [190, 340, 700, 270], 'bangers', 290, k.ink, { lineHeight: 0.95, letterSpacing: 4, rotation: -4 }), fact('title', [270, 606, 560, 96], 'bangers', 88, k.ink, { letterSpacing: 2, rotation: -4 }),
      fact('date', [100, 960, 868, 64], 'bangers', 56, k.ink, { letterSpacing: 2 }), fact('time', [100, 1030, 868, 54], 'poppins', 39, k.ink, { bold: true }), fact('venue', [100, 1090, 868, 106], 'poppins', 35, k.ink, { lineHeight: 1.35 }), fact('message', [100, 1212, 868, 60], 'bangers', 46, k.ink, { letterSpacing: 1.5 }), fact('rsvp', [100, 1300, 868, 54], 'poppins', 36, k.ink, { bold: true }),
    ] }),
  },
  {
    slug: 'paper-garden', name: 'Paper Garden', about: 'Leaves and pebbles scissored from bright painted paper.', shape: 'five7',
    for: ['adult-birthday', 'milestone-birthday', 'dinner', 'party', 'bridal-shower', 'anniversary'], themes: ['modern', 'colorful', 'garden', 'art'],
    ways: [way('Riviera', '#fdf6e8', '#1c2a52', '#e4572e', '#2a63c4', '#f2b632'), way('Olive grove', '#f3efe0', '#3a3320', '#6d7f35', '#d98a6c', '#c9a13b'), way('After dinner', '#2a1f3d', '#fbf0e2', '#ff8a6b', '#4fb0a5', '#f4c95d')],
    facts: facts({ blessing: 'Come for lunch, stay for dinner', names: 'Colette', title: 'is fifty-five', date: day(2027, 9, 18), time: '1 PM until the wine runs out', venue: 'Our garden, 31 Royal Lane\nNew Orleans, Louisiana', message: 'No gifts, just you', rsvp: 'RSVP to Henri, 555 0154' }),
    draw: (k) => ({ bg: page(k), els: [
      ornament('cutouts', 0, 0, 1080, 1512, [k.a, k.b, k.d]),
      fact('blessing', [230, 440, 620, 56], 'cormorant', 44, k.ink, { italic: true }), fact('names', [170, 500, 740, 210], 'dmserif', 186, k.ink, { lineHeight: 1 }), fact('title', [230, 716, 620, 72], 'dmserif', 56, k.ink), rule([480, 818, 120, 5], k.a, 5),
      fact('date', [220, 850, 640, 52], 'josefin', 35, k.ink, { bold: true }), fact('time', [230, 904, 620, 46], 'josefin', 32, k.ink), fact('venue', [230, 954, 620, 96], 'josefin', 32, k.ink, { lineHeight: 1.32 }), fact('message', [260, 1068, 560, 52], 'cormorant', 40, k.ink, { italic: true }), fact('rsvp', [270, 1130, 540, 42], 'josefin', 28, k.ink, { bold: true }),
    ] }),
  },
];
