/** Reads a pasted guest list: one person per line, with email and phone anywhere on the line. */
export interface Person { name: string; email: string; phone: string }
const EMAIL = /[^\s<>,;"']+@[^\s<>,;"']+\.[^\s<>,;"']+/, PHONE = /\+?\d[\d\s().-]{6,}\d/;

export function readPeople(text: string): Person[] {
  return text.split(/\r?\n/).flatMap((raw) => {
    // Address books write "Shah, Dev". Turned round, it no longer looks like two people.
    const row = raw.replace(/"([^"]*)"/g, (_, s: string) => { const [last, first, ...more] = s.split(',').map((x) => x.trim()); return first && !more.length ? `${first} ${last}` : s.replace(/[,;]/g, ' '); });
    // A list copied from an email's "To" box comes as one long line.
    const many = (row.match(new RegExp(EMAIL, 'g')) ?? []).length > 1 ? row.split(/[;,](?=\s*(?:"|[^,;]*?@|[^,;]*?<))/) : [row];
    return many.map((line) => {
      const email = EMAIL.exec(line)?.[0].toLowerCase() ?? '', rest = line.replace(EMAIL, ' '), phone = PHONE.exec(rest)?.[0].trim() ?? '';
      const name = rest.replace(phone, ' ').replace(/[<>"\t;,|]+/g, ' ').replace(/^\s*(?:[-*]|\d+[.)])\s+/, '').replace(/\s+/g, ' ').trim();
      return { name: (name || email.split('@')[0].replace(/[._]+/g, ' ')).slice(0, 80), email, phone };
    }).filter((p) => p.name);
  });
}
