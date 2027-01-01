import type { Facts, Lang, Project } from '../engine/types';

/**
 * Best-effort reading of a brief without AI. It only lifts what is written: anything it cannot
 * find stays empty and shows up on the "still missing" list.
 */
export const OCCASIONS = ['wedding', 'engagement', 'anniversary', 'birthday', 'baby', 'housewarming', 'diwali', 'eid', 'puja', 'graduation', 'business', 'party'] as const;
export type Occasion = (typeof OCCASIONS)[number];

const WORDS: [Occasion, RegExp][] = [
  ['engagement', /engage|ring ceremony|sagai|roka|साखरपुडा|सगाई/i],
  ['anniversary', /anniversary|सालगिरह|लग्नाचा वाढदिवस/i],
  ['wedding', /wedding|marriage|\b(?:get|gets|getting|be|being) married|\bmarry(?:ing)?\b|\bmarries\b|t(?:ie|ying) the knot|nuptials|weds|shaadi|shadi|vivah|sangeet|haldi|mehn?di|reception|nikah|लग्न|विवाह|शादी|संगीत/i],
  ['birthday', /birth ?day|\bturn(?:s|ing)? (?:\d|one\b|two\b|three\b|four\b|five\b|six\b|seven\b|eight\b|nine\b|ten\b|(?:thir|four|fif|six|seven|eigh|nine)teen|(?:twen|thir|for|fif|six|seven|eigh|nine)ty)|वाढदिवस|जन्मदिन/i],
  ['baby', /baby|naming|namkaran|barsa|cradle|annaprashan|बारसे|नामकरण|बारसं/i],
  ['housewarming', /house ?warming|gr[iu]ha? ?pravesh|new home|गृहप्रवेश|गृह प्रवेश/i],
  ['diwali', /diwali|deepavali|दिवाळी|दिवाली/i],
  ['eid', /\beid\b|iftar|ramadan|ईद/i],
  ['puja', /puja|pooja|satyanarayan|ganesh|ganpati|navratri|katha|पूजा|गणपती|गणेश/i],
  ['graduation', /graduat|convocation|farewell/i],
  ['business', /launch|opening|inaugurat|conference|seminar|corporate|उद्घाटन/i],
];
export const findOccasion = (s: string): Occasion => WORDS.find(([, re]) => re.test(s))?.[0] ?? 'party';

export const findLang = (s: string): Lang | null =>
  /marathi|मराठी|आणि|आहे|वाढदिवस|लग्न/i.test(s) ? 'mr' : /hindi|हिंदी|हिन्दी|[\u0900-\u097F]/i.test(s) ? 'hi' : null;

const MONTHS = 'jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|june?|july?|aug(?:ust)?|sep(?:t(?:ember)?)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?';
const DATE = new RegExp(`\\b(\\d{1,2})(?:st|nd|rd|th)?\\s+(?:of\\s+)?(${MONTHS})\\b,?(?:\\s+(\\d{4}))?|\\b(${MONTHS})\\s+(\\d{1,2})(?:st|nd|rd|th)?\\b,?(?:\\s+(\\d{4}))?|\\b(\\d{1,2})[/.-](\\d{1,2})[/.-](\\d{4})\\b`, 'i');
const TIME = /\b(\d{1,2})(?:[:.](\d{2}))?\s*(am|pm)\b(\s+onwards)?|\b([01]?\d|2[0-3]):([0-5]\d)\b/i;
/** Hindi and Marathi month names, in calendar order. The optional sign is the dot some keyboards add to फ. */
const DEVA_MONTHS = ['जनवरी|जानेवारी', 'फ\u093C?रवरी|फेब्रुवारी', 'मार्च', 'अप्रैल|एप्रिल', 'मई|मे', 'जून', 'जुलाई|जुलै', 'अगस्त|ऑगस्ट', 'सितंबर|सितम्बर|सप्टेंबर|सप्टेम्बर', 'अक्टूबर|अक्तूबर|ऑक्टोबर', 'नवंबर|नवम्बर|नोव्हेंबर', 'दिसंबर|दिसम्बर|डिसेंबर'];
const DEVA_DAY = 'सुबह|सकाळी|दोपहर|दुपारी|शाम|सायंकाळी|सायं|संध्याकाळी|रात्री|रात';
const DEVA = '\u0900-\u097F';
/**
 * Rewrites Devanagari digits, dates and clock times the way the patterns here expect them:
 * "२१ मार्च २०२७, शाम 7 बजे" becomes "21 mar 2027, 7:00 pm". Everything else is left alone.
 */
export function plain(s: string): string {
  s = s.normalize('NFC').replace(/[०-९]/g, (d) => String(d.charCodeAt(0) - 0x966));
  DEVA_MONTHS.forEach((names, i) => { s = s.replace(new RegExp(`(\\d{1,2})\\s+(?:${names})(?:ला)?(?![${DEVA}])`, 'g'), `$1 ${'janfebmaraprmayjunjulaugsepoctnovdec'.slice(i * 3, i * 3 + 3)}`); });
  const clock = (part: string, h: string, m = '00') => {
    const n = Number(h), morning = /सुबह|सकाळी/.test(part) || (/दोपहर|दुपारी/.test(part) && n === 11) || (/रात/.test(part) && (n === 12 || n < 5));
    return `${h}:${m} ${morning ? 'am' : 'pm'}`;
  };
  // Without a part of the day "7 बजे" could be either, so it is left for the person to fill in.
  return s.replace(new RegExp(`(${DEVA_DAY})\\s*(?:के\\s*|को\\s*)?(\\d{1,2})(?:[:.](\\d{2}))?(?!\\d)\\s*(?:बजे|वाजता|वा\\.?(?![${DEVA}]))?`, 'g'), (_, p, h, m) => `${clock(p, h, m)} `)
    .replace(new RegExp(`(\\d{1,2})(?:[:.](\\d{2}))?\\s*(?:बजे|वाजता)\\s*(${DEVA_DAY})(?![${DEVA}])`, 'g'), (_, h, m, p) => clock(p, h, m));
}
const LOCALE: Record<Lang, string> = { en: 'en-US', hi: 'hi-IN', mr: 'mr-IN' };

function readDate(s: string, lang: Lang): string {
  const m = DATE.exec(s);
  if (!m) return '';
  // 5/9/2027 means May in the United States and September elsewhere; the browser says which.
  const flip = !!m[8] && Number(m[7]) <= 12 && (Number(m[8]) > 12 || (typeof navigator !== 'undefined' && /-US$/i.test(navigator.language ?? '')));
  const day = Number(m[1] ?? m[5] ?? (flip ? m[8] : m[7]));
  const month = m[8] ? Number(flip ? m[7] : m[8]) - 1 : 'janfebmaraprmayjunjulaugsepoctnovdec'.indexOf((m[2] ?? m[4]).slice(0, 3).toLowerCase()) / 3;
  const year = m[3] ?? m[6] ?? m[9];
  const d = new Date(Number(year ?? 2028), month, day);
  if (d.getDate() !== day || d.getMonth() !== month) return ''; // 31 February and friends
  // A weekday is only right when the year is known, so it is never guessed.
  return new Intl.DateTimeFormat(LOCALE[lang], { day: 'numeric', month: 'long', ...(year ? { year: 'numeric', weekday: 'long' } : {}) } as Intl.DateTimeFormatOptions).format(d);
}

/** Marathi dates come out in Devanagari digits, so the time and the count match them. */
const mrDigits = (s: string) => s.replace(/\d/g, (d) => '०१२३४५६७८९'[Number(d)]);

function readTime(s: string, lang: Lang): string {
  const m = TIME.exec(s);
  if (!m) return '';
  let hour = Number(m[1] ?? m[5]);
  const min = m[2] ?? m[6] ?? '00';
  if (m[3]) hour = (hour % 12) + (m[3].toLowerCase() === 'pm' ? 12 : 0);
  const h12 = hour % 12 || 12, clock = min === '00' ? `${h12}` : `${h12}:${min}`;
  if (lang === 'en') return `${clock} ${hour < 12 ? 'AM' : 'PM'}${m[4] ? ' onwards' : ''}`;
  const part = hour < 12 ? (lang === 'mr' ? 'सकाळी' : 'सुबह') : hour < 16 ? (lang === 'mr' ? 'दुपारी' : 'दोपहर') : hour < 20 ? (lang === 'mr' ? 'संध्याकाळी' : 'शाम') : lang === 'mr' ? 'रात्री' : 'रात';
  return `${part} ${lang === 'mr' ? mrDigits(clock) : clock} ${lang === 'mr' ? 'वाजता' : 'बजे'}`;
}

const NAME = "[A-Z][a-z']+(?: [A-Z][a-z]+)?";
const NOT_NAMES_DEVA = /^(?:हम|हमार|मेर|आम|माझ|या|त्या|मुला|मुली|बेटे|बेटी|बाळा|नाती|नातवा|पोते|पोती)/;
const NOT_NAMES = /^(The|Our|My|A|An|Join|Please|Create|Make|Birthday|Wedding|Invite|Invitation|Hindi|Marathi|English|Baby|Engagement|Diwali|Eid|Puja|Party|He|She|They|We|It|His|Her|Their|This|Come|Celebrate|Surprise|Dad|Mom|Mum|Grandma|Grandpa)\b/;
function readNames(s: string): string {
  const family = new RegExp(`(${NAME}) [Ff]amily`).exec(s) ?? /([\u0900-\u097F]+ (?:परिवार|कुटुंब))/.exec(s);
  const pair = new RegExp(`(${NAME})\\s+(?:and|&|weds|with)\\s+(${NAME})`).exec(s);
  if (pair && !NOT_NAMES.test(pair[1]) && !NOT_NAMES.test(pair[2])) return `${pair[1]} & ${pair[2]}`;
  const isName = (n: string) => n.length > 1 && findOccasion(n) === 'party' && !NOT_NAMES_DEVA.test(n);
  // Marathi joins "of" to the name (रोहनचा), Hindi writes it apart (रोहन का).
  const deva = /([\u0900-\u097F]+)\s+(?:आणि|और|व|&)\s+([\u0900-\u097F]+)/.exec(s), second = deva?.[2].replace(/(?:चा|ची|चे|च्या)$/, '');
  if (deva && isName(deva[1]) && second && isName(second)) return `${deva[1]} & ${second}`;
  if (family) return /[A-Za-z]/.test(family[1]) ? `The ${family[1].replace(/^(?:The|the) /, '')} Family` : family[1];
  for (const re of [new RegExp(`(${NAME})\\s+(?:turns|is turning|will be|is)\\s+(?:\\d|one\\b|two\\b|three\\b|four\\b|five\\b|six\\b|seven\\b|eight\\b|nine\\b|ten\\b)`, 'g'), new RegExp(`(${NAME})(?:'s|’s)`, 'g'), new RegExp(`(?:son|daughter|baby|dad|father|mom|mum|mother|husband|wife|brother|sister|friend|partner|grandma|grandpa|niece|nephew|named|for|of)\\s+(${NAME})`, 'g')])
    for (const m of s.matchAll(re)) { const n = m[1].replace(/'s$/, ''); if (!NOT_NAMES.test(n)) return n; }
  const one = /([\u0900-\u097F]+?)(?:\s+(?:का|की|के|यांचा|यांची|यांचे)|चा|ची|चे|च्या)\s+(?=\d|पहला|पहली|पहिला|पहिली|जन्मदिन|वाढदिवस|नामकरण|बारसे|बारसं|मुंडन)/.exec(s);
  return one && isName(one[1]) ? one[1] : '';
}

function readVenue(s: string): string {
  const m = /(?:\bvenue\s*:?\s*|\bat\s+|@\s*)(?:the\s+)?((?:\d+[A-Za-z]?\s+(?![AaPp][Mm]\b)[A-Z][a-z]|our (?:house|home|place|apartment|garden|backyard)\b|[A-Z\u0900-\u097F])[^.\n;]*)/.exec(s)
    ?? /(?:स्थळ|स्थान|ठिकाण)\s*[:-]?\s*([^.।\n;]+)/.exec(s)
    // "... 7 बजे रॉयल गार्डन, पुणे में": the place sits between the date or time and the word for "in".
    ?? /\|(?:\s*(?:को|रोजी))?[\s,]*([A-Za-z\u0900-\u097F][^.।\n;|]*?)\s+(?:येथे|में|मध्ये)(?![\u0900-\u097F])/.exec(s.replace(DATE, '|').replace(TIME, '|'));
  if (!m) return '';
  // Stop where the date, time or an instruction begins.
  return m[1].split(/\s+(?:on|from|at|in (?:hindi|marathi|english)|with|theme)\s+|\s+(?:in (?:hindi|marathi|english))$/i)[0].replace(DATE, '').replace(TIME, '').replace(/[\s,]+$/, '').replace(/^our /, 'Our ').slice(0, 90);
}

/** "5th birthday", "turns 5", "25th anniversary": the number is the news, so it belongs in the heading. */
function readNth(s: string, occasion: Occasion, lang: Lang): string {
  if (occasion !== 'birthday' && occasion !== 'anniversary') return '';
  const n = Number(/(\d{1,3})(?:st|nd|rd|th)?\s+(?:wedding\s+)?(?:birthday|anniversary)|turn(?:s|ing)\s+(\d{1,3})|(\d{1,3})\s*(?:वा|वां|वाँ|वीं)/i.exec(s)?.slice(1).find(Boolean) ?? /\bfirst (?:birthday|anniversary)|(?:पहला|पहली|पहिला) (?:जन्मदिन|सालगिरह|वाढदिवस)/i.test(s));
  if (!n) return '';
  const b = occasion === 'birthday';
  if (lang === 'mr') return `${mrDigits(String(n))} वा ${b ? 'वाढदिवस' : 'लग्नाचा वाढदिवस'}`;
  if (lang === 'hi') return b ? `${n}वाँ जन्मदिन` : `${n}वीं सालगिरह`;
  const end = n % 100 > 10 && n % 100 < 14 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] ?? 'th';
  return `${n}${end} ${b ? 'Birthday' : 'Anniversary'}`;
}

type Copy = { title: string; message: string; blessing?: string };
const COPY: Record<Occasion, Record<Lang, Copy>> = {
  wedding: { en: { title: 'The Wedding Of', message: 'Your presence and blessings will make our day complete' }, hi: { title: 'शुभ विवाह', message: 'आपकी उपस्थिति और आशीर्वाद हमारे लिए अनमोल है' }, mr: { title: 'शुभ विवाह', message: 'आपली उपस्थिती आणि आशीर्वाद आमच्यासाठी मोलाचे आहेत' } },
  engagement: { en: { title: 'The Engagement Of', message: 'Join us as we celebrate the promise of forever' }, hi: { title: 'सगाई समारोह', message: 'इस शुभ अवसर पर आप सादर आमंत्रित हैं' }, mr: { title: 'साखरपुडा', message: 'या शुभ प्रसंगी आपण सहपरिवार उपस्थित राहावे' } },
  anniversary: { en: { title: 'Wedding Anniversary', message: 'Come celebrate the years, and the love, with us' }, hi: { title: 'शादी की सालगिरह', message: 'हमारी खुशियों में शामिल होने के लिए सादर आमंत्रण' }, mr: { title: 'लग्नाचा वाढदिवस', message: 'आमच्या आनंदात सहभागी होण्यासाठी आग्रहाचे निमंत्रण' } },
  birthday: { en: { title: 'Birthday Party', message: 'Come for the cake, stay for the fun' }, hi: { title: 'जन्मदिन की पार्टी', message: 'केक, मस्ती और ढेर सारी खुशियाँ - ज़रूर आइए' }, mr: { title: 'वाढदिवसाचे निमंत्रण', message: 'केक, धमाल आणि खूप सारा आनंद - नक्की या' } },
  baby: { en: { title: 'A Little Celebration For', message: 'Join us to bless our little one' }, hi: { title: 'नामकरण समारोह', message: 'हमारे नन्हे मेहमान को आशीर्वाद देने पधारें' }, mr: { title: 'बारशाचे निमंत्रण', message: 'आमच्या बाळाला आशीर्वाद देण्यासाठी नक्की या' } },
  housewarming: { en: { title: 'Housewarming', message: 'Our new home is waiting to welcome you' }, hi: { title: 'गृह प्रवेश', message: 'हमारे नए घर में आपका स्वागत है' }, mr: { title: 'गृहप्रवेश', message: 'आमच्या नव्या घरी आपले स्वागत आहे' } },
  diwali: { en: { title: 'Diwali Celebration', message: 'An evening of lights, sweets and good company' }, hi: { title: 'दीपावली मिलन', message: 'रोशनी, मिठास और अपनों का साथ' }, mr: { title: 'दिवाळी स्नेहमेळावा', message: 'दिवे, फराळ आणि आपल्या माणसांची साथ' } },
  eid: { en: { title: 'Eid Mubarak', message: 'Join us for an evening of food, family and gratitude' }, hi: { title: 'ईद मुबारक', message: 'दावत में आप सादर आमंत्रित हैं' }, mr: { title: 'ईद मुबारक', message: 'मेजवानीसाठी आपले सहर्ष स्वागत' } },
  puja: { en: { title: 'Puja Invitation', message: 'Please join us for darshan and prasad' }, hi: { title: 'पूजा निमंत्रण', message: 'दर्शन और प्रसाद के लिए सपरिवार पधारें' }, mr: { title: 'पूजेचे निमंत्रण', message: 'दर्शन व महाप्रसादासाठी सहकुटुंब यावे' } },
  graduation: { en: { title: 'Graduation Party', message: 'The hard part is done. Come celebrate' }, hi: { title: 'सफलता का जश्न', message: 'इस खास मौके पर ज़रूर आइए' }, mr: { title: 'यशाचा सोहळा', message: 'या खास क्षणी नक्की या' } },
  business: { en: { title: 'You Are Invited', message: 'We look forward to welcoming you' }, hi: { title: 'सादर आमंत्रण', message: 'आपका स्वागत करने के लिए हम उत्सुक हैं' }, mr: { title: 'सस्नेह निमंत्रण', message: 'आपल्या स्वागतासाठी आम्ही उत्सुक आहोत' } },
  party: { en: { title: 'You Are Invited', message: 'Good food, good music, better company' }, hi: { title: 'आप आमंत्रित हैं', message: 'खाना, संगीत और ढेर सारी मस्ती' }, mr: { title: 'आग्रहाचे निमंत्रण', message: 'जेवण, संगीत आणि भरपूर मजा' } },
};

export function parseBrief(written: string, lang: Lang, given: Partial<Facts> = {}): { occasion: Occasion; facts: Facts } {
  const brief = plain(written);
  const occasion = findOccasion(brief), copy = COPY[occasion][lang], nth = readNth(brief, occasion, lang);
  const facts: Facts = {
    // A religious opening line is only used when the brief itself points to one.
    blessing: /ganesh|ganpati|puja|pooja|gr[iu]ha? ?pravesh|गणे|गणप|पूजा|गृह ?प्रवेश/i.test(brief) ? '॥ श्री गणेशाय नमः ॥' : '',
    title: nth || copy.title, names: readNames(brief), hosts: '', date: readDate(brief, lang), time: readTime(brief, lang),
    venue: readVenue(brief), message: copy.message, rsvp: '',
  };
  // Typed details always win over anything read from the sentence.
  for (const [k, v] of Object.entries(given)) if (v?.trim()) facts[k as keyof Facts] = v.trim();
  return { occasion, facts };
}

export const ESSENTIAL: (keyof Facts)[] = ['names', 'date', 'time', 'venue'];
/** Essentials this design shows a place for but nobody has filled in. */
export const missingFacts = (p: Pick<Project, 'facts' | 'card' | 'video'>) => {
  const shown = new Set([p.card, ...p.video].flatMap((s) => s.elements.flatMap((e) => (e.type === 'text' && !e.hidden && e.bind ? [e.bind] : []))));
  return ESSENTIAL.filter((k) => shown.has(k) && !p.facts[k].trim());
};
/** Occasions that make sense without anyone's name on them. */
export const NAMELESS: Occasion[] = ['diwali', 'eid', 'puja', 'housewarming', 'business', 'party', 'graduation'];
