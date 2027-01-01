/** The catalogue's shelves. A group page shows everything on its shelf; an occasion page narrows it. */
export interface Occasion { id: string; label: string; intro: string }
export interface Group { id: string; label: string; short: string; intro: string; tint: string; ink: string; items: Occasion[] }

export const GROUPS: Group[] = [
  { id: 'weddings', label: 'Wedding invitations', short: 'Weddings', intro: 'From the first save the date to the silver anniversary.', tint: '#f6dfd3', ink: '#5a2c22', items: [
    { id: 'wedding', label: 'Wedding', intro: 'Formal script, loose florals or nothing but type.' },
    { id: 'save-the-date', label: 'Save the date', intro: 'The date, the names and the town. That is all it needs.' },
    { id: 'engagement', label: 'Engagement party', intro: 'You said yes. Now tell everyone where to bring the champagne.' },
    { id: 'bridal-shower', label: 'Bridal shower', intro: 'Bows, lemons and flowers for the afternoon before the big one.' },
    { id: 'anniversary', label: 'Anniversary', intro: 'For one year, twenty-five or sixty.' },
  ] },
  { id: 'birthdays', label: 'Birthday invitations', short: 'Birthdays', intro: 'Dinosaurs, disco balls and very large numbers.', tint: '#ffd8a8', ink: '#5b2a08', items: [
    { id: 'kids-birthday', label: 'Kids', intro: 'Rockets, dinosaurs, crowns and a lot of sprinkles.' },
    { id: 'first-birthday', label: 'First birthday', intro: 'One candle. Many photos.' },
    { id: 'teen-birthday', label: 'Teen', intro: 'Checks, daisies and nothing babyish.' },
    { id: 'adult-birthday', label: 'Grown-ups', intro: 'Loud, quiet, retro or black tie.' },
    { id: 'milestone-birthday', label: 'Milestone', intro: '30, 40, 50 and up, with the number doing the talking.' },
  ] },
  { id: 'baby', label: 'Baby invitations', short: 'Baby', intro: 'Showers, reveals, christenings and hello-to-the-world parties.', tint: '#cfe5f5', ink: '#1d3f5e', items: [
    { id: 'baby-shower', label: 'Baby shower', intro: 'Bears, rainbows and a moon to jump over.' },
    { id: 'gender-reveal', label: 'Gender reveal', intro: 'Keep them guessing until the last second.' },
    { id: 'baptism', label: 'Baptism and naming', intro: 'Gentle, simple cards for a small big day.' },
  ] },
  { id: 'parties', label: 'Party invitations', short: 'Parties', intro: 'Dinners, pool days, new keys and no reason at all.', tint: '#d5ead0', ink: '#1f4527', items: [
    { id: 'party', label: 'Any party', intro: 'Start here when it does not need a name.' },
    { id: 'dinner', label: 'Dinner party', intro: 'For long tables and second helpings.' },
    { id: 'cocktail', label: 'Cocktails', intro: 'Small plates, tall drinks.' },
    { id: 'housewarming', label: 'Housewarming', intro: 'The boxes are mostly gone.' },
    { id: 'graduation', label: 'Graduation', intro: 'Caps in the air.' },
    { id: 'pool-party', label: 'Pool and beach', intro: 'Towels, sunscreen, everybody in.' },
    { id: 'bbq', label: 'Barbecue', intro: 'Come hungry.' },
    { id: 'tea', label: 'Tea party', intro: 'Ribbons, scallops and small sandwiches.' },
  ] },
  { id: 'holidays', label: 'Holiday invitations', short: 'Holidays', intro: 'From falling leaves to the last ten seconds of the year.', tint: '#f3cfd0', ink: '#6a1620', items: [
    { id: 'christmas', label: 'Christmas and winter', intro: 'Pine, berries, baubles and first snow.' },
    { id: 'new-year', label: 'New Year', intro: 'Ten, nine, eight.' },
    { id: 'halloween', label: 'Halloween', intro: 'Spooky for grown-ups, or not at all scary.' },
    { id: 'friendsgiving', label: 'Friendsgiving', intro: 'Everyone brings the thing they make best.' },
  ] },
  { id: 'work', label: 'Business invitations', short: 'Business', intro: 'Launches, openings and offsites that people will turn up to.', tint: '#dcd6f0', ink: '#33245f', items: [
    { id: 'business', label: 'Business event', intro: 'Clear, calm and easy to read on a phone.' },
    { id: 'open-house', label: 'Openings and open houses', intro: 'Doors open, everyone welcome.' },
  ] },
];

export interface Shelf { id: string; label: string; intro: string; tint: string; ink: string; group: Group; ids: string[] }
/** Finds a group or an occasion by the last part of its address. */
export function shelfOf(id: string): Shelf | null {
  for (const g of GROUPS) {
    if (g.id === id) return { id, label: g.label, intro: g.intro, tint: g.tint, ink: g.ink, group: g, ids: g.items.map((o) => o.id) };
    const o = g.items.find((x) => x.id === id);
    if (o) return { id, label: `${o.label} invitations`, intro: o.intro, tint: g.tint, ink: g.ink, group: g, ids: [id] };
  }
  return null;
}
export const occasionLabel = (id: string) => GROUPS.flatMap((g) => g.items).find((o) => o.id === id)?.label ?? id;
