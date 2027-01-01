# Invitation Studio

Describe a party in one sentence and get three invitation cards. Change anything on them by hand, then print the card, download it, or send it as a link that counts the replies.

[![How we built Invitation Studio, a 6-minute video](docs/images/video.jpg)](https://youtu.be/GvRCtSnxf9Y)

**[Watch the 6-minute walkthrough](https://youtu.be/GvRCtSnxf9Y)**: one birthday party from first sentence to counted guest list, then how the app is built.

**On this page:** [What it does](#what-it-does) · [Quick start](#quick-start) · [Settings](#settings) · [How it works](#how-it-works) · [Draft new designs with AI](#draft-new-designs-with-ai) · [Tests](#tests) · [Deploying](#deploying) · [Limits](#limits)

## What it does

- **Three ways to start:** pick one of 85 designs, describe the occasion, or upload your own picture.
- **Edit everything:** every word, drawing, photo and color stays editable, on a computer or by touch.
- **Print and download:** one or two cards to a sheet, or PNG, JPG, PDF, GIF and MP4.
- **Collect replies:** a guest page with yes, maybe and no, a headcount, a map, calendar links and a guest list you can export.
- **Works without AI:** with no API key, a sentence is matched with designs from the catalog.

![Three cards made from the sentence "Zoe turns 7 on May 8, 2027 at 2 pm at Elm Park Pavilion. She loves dinosaurs."](docs/images/three-cards.jpg)

| The editor | What a guest sees |
|---|---|
| <img src="docs/images/editor.jpg" alt="The editor with the dinosaur selected" width="640"> | <img src="docs/images/guest-phone.jpg" alt="A card coming out of its envelope on a phone" width="200"> |

![The host's guest list, with three people coming](docs/images/guest-list.jpg)

## Quick start

You need [Node.js](https://nodejs.org) 20.9 or newer.

```bash
git clone https://github.com/AherRahul/invitation-studio.git
cd invitation-studio
npm install
npm run dev
```

Open http://localhost:3400.

There is nothing else to set up. The database is a file that appears in `data/` the first time it is needed. To turn on AI, email or a hosted database, see [Settings](#settings).

## Settings

Every setting is optional. Copy `.env.example` to `.env.local`, fill in what you need, and restart.

| Variable | What it does |
|---|---|
| `ANTHROPIC_API_KEY` | Claude designs cards from a description, and "Ask AI" changes them |
| `CLAUDE_MODEL` | Uses a different Claude model. The default is `claude-opus-5-6` |
| `GEMINI_API_KEY` | AI background artwork |
| `STUDIO_ACCESS_CODE` | People must enter this code to use the paid AI features |
| `SITE_URL` | This site's own address, used for links in emails. With an `https` address, the login cookie is sent over secure connections only |
| `SMTP_URL`, `MAIL_FROM` | Sends invitations, reminders, reply notices and password resets. Needs `SITE_URL` |
| `DATABASE_URL`, `DATABASE_AUTH_TOKEN` | A hosted libSQL database instead of the local file |

The default Claude model needs 30-day data retention on your Anthropic account. If yours doesn't allow that, set `CLAUDE_MODEL`.

`.env.local` is ignored by Git. Never commit a real key.

## How it works

**A card is a list, not a picture.** Each card is one JSON document: a list of layers (text, drawings, photos) plus the facts (names, date, time, place). Text layers point at a fact instead of copying it, so correcting the place once corrects it everywhere.

**One function draws it everywhere.** `drawScene` draws that list for the small previews, the editor, the guest page and every download. What the host edits is what the guest sees.

**Claude writes the list.** It answers in a fixed shape, and the code then checks the answer. Anything off the page is moved back, lines that overlap are pulled apart, and text that is too faint gets a stronger color. If one answer fails, that card can be swapped for a match from the catalog.

```mermaid
flowchart LR
  A[One sentence] --> B{API key set?}
  B -- yes --> C[Claude writes three cards]
  B -- no --> D[Match with the catalog]
  C --> E[Checks and repairs]
  E --> F[Card: layers + facts]
  D --> F
  F --> G[drawScene]
  G --> H[Previews]
  G --> I[Editor]
  G --> J[Guest page]
  G --> K[Print and downloads]
```

### Pages

| Address | What happens there |
|---|---|
| `/`, `/invitations`, `/card/...` | Browse by occasion, search, and filter by color, shape, theme, photo or movement |
| `/magic` | Describe the occasion and get three cards |
| `/upload` | Turn a finished picture into a card |
| `/studio/...` | The editor |
| `/finish/...` | Print or download |
| `/host/...` | Guest list, personal links, QR code, email invitations, reminders, spreadsheet |
| `/i/...` | What a guest sees: envelope, card, details and reply buttons |
| `/my`, `/login` | Your cards, guest lists and saved designs, on every device |

Designing, downloading, printing and replying need no account. Collecting replies does, because someone has to own the guest list.

### Folders

| Folder | What is in it |
|---|---|
| `src/app` | Pages and API routes |
| `src/features/catalog` | The designs, written in code, and the search |
| `src/features/site` | Home, design browser, card page, upload |
| `src/features/studio` | Editor, renderer, artwork, AI instructions and the checks on its answers |
| `src/features/finish` | Printing and every download |
| `src/features/events` | Event setup, host page, guest page, calendar |
| `src/features/account` | Login and "My invitations" |
| `src/features/drafts` | The drafts desk |
| `src/server` | Database, accounts, email and AI calls |
| `tests`, `e2e` | Unit tests and browser tests |

### Built with

Next.js, React, TypeScript, Tailwind CSS, SQLite through libSQL, the Claude API, Vitest and Playwright.

### Privacy and safety

- API keys stay on the server and never reach the browser.
- Passwords are stored as salted scrypt hashes.
- Each guest page has a long random address and is kept out of search engines.
- Guests see who else is coming only if the host turns that on, and never see contact details.

## Draft new designs with AI

The drafts desk is where new catalog designs are made. Open http://localhost:3400/drafts while `npm run dev` is running. It needs `ANTHROPIC_API_KEY`, and each draft has cost us about 25 cents.

1. Choose an occasion, how many cards, and anything in particular you want. Claude draws each idea in three colorways.
2. Claude looks at a picture of each finished card and repairs what it sees.
3. Keep a card, drop it, or ask for a change in plain words. Kept cards can go in the catalog, and can be taken out again.

Designs added to the catalog are saved in `src/features/catalog/drafted.json`, so commit that file. All other drafts stay in `data/`, on your computer only. The desk does not exist in a production build.

To add a design by hand, add an entry to a file in `src/features/catalog`. `npm test` checks its date, fonts and contrast, and that nothing runs off the page.

## Tests

```bash
npm run typecheck
npm test            # designs, dates, guest lists, accounts, privacy and the AI routes
npm run test:e2e    # builds the site, then uses it in Chrome
```

- The browser tests need Google Chrome, plus `ffmpeg` and `ffprobe` on your path.
- Tests use a throwaway database. They never call a paid API or send a real email.
- The browser tests use port 3401. If something is already running there, they test that instead, so stop old servers first.

## Deploying

The app has only been run on our own computers so far, so treat this as a starting point.

```bash
npm run build
npm start           # port 3400
```

Before putting it on a public address:

1. Set `SITE_URL` to the site's `https` address.
2. Set `DATABASE_URL` to a hosted libSQL database if your host clears its disk on each deploy.
3. Set `STUDIO_ACCESS_CODE` if you set an AI key. There is no daily spending limit yet.
4. Arrange backups. Guest lists hold names, emails and phone numbers.

## Limits

- **English cards only.** A video maker and Hindi and Marathi cards are in the code but switched off. Build with `NEXT_PUBLIC_WITH_VIDEO=1` and `NEXT_PUBLIC_WITH_INDIC=1` to turn them on.
- **One server.** Rate limits are kept in memory, so several servers would need a shared store.
- **Email.** Each host can send 30 invitations a day, to protect your sending reputation (`PER_DAY` in `src/server/mail.ts`).
- **Slow phones.** GIFs and clips are made on the person's own device, so an old phone takes longer.

## More to read

- [docs/CARDS-PLAN.md](docs/CARDS-PLAN.md): what is built, what was left out, and why
- [docs/PLAN.md](docs/PLAN.md): the first plan, from when the app also made videos

## License

No license has been chosen yet, so all rights are reserved. Libraries and fonts keep their own licenses.
