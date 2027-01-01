# English invitation cards: the plan

Written and built 2026-12-31. Everything in "Feature by feature" works; see "Left out" for what does not exist. Scope from here on: **English cards only**. Video, Hindi and Marathi stay in the code behind one switch (`src/features/studio/scope.ts`) and are off.

## What we measured against

We looked at established invitation sites to learn what the whole job covers: browse, customize, download or print, share, collect RSVPs. The table below is that checklist.

The name, designs, artwork, icons and wording are our own.

## Feature by feature

| What people need | Where it is |
|---|---|
| Home: occasions, AI invite, RSVP, delivery, FAQ | `/` |
| Category pages with sub-categories, themes, colour, orientation, photo, animated, sort, paging, search | `/invitations`, `/invitations/[category]` |
| Card page: envelope preview, colourways, save, share, similar | `/card/[slug]` |
| Magic invite (describe it, AI makes it) | `/magic` |
| Upload your own design, any shape | `/upload` |
| Editor: text, stickers, images, undo, zoom, foil and glitter text | `/studio/[id]` |
| Download image, PDF, GIF; print at home | `/finish/[id]` |
| RSVP page: yes / maybe / no, guest count, map, registry, note, deadline, guest limit, who is coming, calendar | `/i/[code]` |
| Guest list, tracking, email invitations, reminders, QR code, link | `/host/[id]` |
| Account with saved designs and favourites | `/login`, `/my` |

Two things worth knowing: big invitation sites have thousands of templates and we have 85 designs in three colorways each, and our PDFs and pictures carry no watermark.

## Left out, and why

| Not built | Reason |
|---|---|
| Premium plan, watermark, checkout | Needs your prices and a payment account. Every design is free for now |
| Professional prints by post | Needs a print partner |
| Mobile apps | The site works on phones; apps are a separate project |
| Greeting cards and group signing | Outside "invitation cards" |
| Magic photo (photo turned into an illustration) | Needs a paid image key to build and judge |

## How it is put together

- **Catalogue:** designs are written in code (`src/features/catalog`) from our own vector art, so every part stays editable and recolours cleanly.
- **Database:** one SQLite file through libSQL. No setup locally; the same code can point at a hosted libSQL database later (`DATABASE_URL`).
- **Accounts:** email and password (scrypt), session in an http-only cookie. Browsing, designing, downloading and replying to an invitation need no account. Publishing an RSVP page does, because someone has to own the guest list.
- **Email:** sent only when `SMTP_URL` is set. Without it, hosts share by link, QR code, WhatsApp, text or their own mail app.
- **Guest privacy:** RSVP pages sit at unguessable addresses and are kept out of search engines. Guests see other names only if the host turns that on, and never see contact details.
