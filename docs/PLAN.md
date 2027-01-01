# AI Invitation Studio - research and plan

Written 2026-12-31. Prices and model names below were read on that day; check them again before launch.

## 1. What we are building

Describe an occasion in a sentence. Get a set of invitation cards and a short invitation video. Change anything by hand. Send it on WhatsApp.

The promise that has to hold is **no template lock-in**: the AI produces ordinary editable layers, not a filled-in template and not a flat picture.

## 2. What the research found

### The market

| Product | How it works | Price seen | What it leaves open |
|---|---|---|---|
| [invite4u](https://invite4u.xyz/) | Invite is a web page with a link, RSVP, Hindi + English | Rs 99 per invite | No AI mentioned, no card or video file mentioned |
| [My Invitations](https://myinvitations.io/housewarming/video/) | Pick a video template, fill in details | From Rs 249 | No AI mentioned, design is the template's |
| [Selfanimate](https://www.selfanimate.com/) | Pick a template, replace text and photos | Mostly Rs 999 per wedding video | Watermarked preview, un-watermarked version editable for 72 hours |
| [InviteCrafter](https://invitecrafter.com/) | Card and video templates, 8 languages and styles | Not on the page | No AI mentioned, caricature videos take 2-3 days |
| [FlexClip](https://www.flexclip.com/tools/ai-invitation-maker/) | Text to image card, text to video | Not on the page | Site languages listed do not include any Indian language |

These are the vendors' own pages, so treat them as claims. Canva refused the fetch and DesiEvite could not be opened, so neither is assessed here.

**The gap:** of the pages read, the Indian products have the right languages and occasions but sell fixed templates; the AI product generates, but does not list Indian languages. Nobody read here shows card + video from one brief with shared details.

### Things that decide the design

1. **Never let an image model write the names.** Newer models render Devanagari better, but sources still advise checking it, and advise putting exact copy in separate text layers ([CapCut guide](https://www.capcut.com/create/ai-image-text-rendering-works-in-2026), [developer test](https://dev.to/alanwest/openai-just-shipped-an-image-model-that-thinks-before-it-draws-free-tier-gets-it-day-one-576n)). A wrong name on a wedding card is the worst bug this product can have. Image AI paints artwork only.
2. **Video can be rendered in the browser.** WebCodecs plus [Mediabunny](https://mediabunny.dev/guide/quick-start) writes a real H.264 + AAC MP4 with no render server. Firefox lacks AAC encoding, which `@mediabunny/aac-encoder` covers.
3. **Veo on the Gemini API is gone.** The Veo 3.1 preview IDs were shut down on 2026-10-22 ([docs](https://aistudio.google.com/docs/video)). The replacement is `gemini-omni-1.2-flash`, 3-15 s clips, 9:16 supported.
4. **WhatsApp.** Sources commonly report about 60 s and 16 MB for Status and 100 MB for chat video, with no official Status spec found. Target: under 30 s, under 16 MB, MP4 H.264.

### Cost of one invitation (list prices)

| Step | Model | Approx cost |
|---|---|---|
| 3 design concepts | `claude-opus-5-6`, $4 / $20 per 1M tokens | Estimate $0.25-0.50, to be measured |
| Background artwork | `gemini-nano-banana-3`, 2K | $0.05 each |
| Moving background, 6 s at 720p | `gemini-omni-1.2-flash` | about $0.42 each |
| MP4 and PNG export | The user's own browser | 0 |

So generated video clips are the expensive part, and are always an explicit extra, never automatic.

## 3. Decisions

| Decision | Choice | Why |
|---|---|---|
| Output of the AI | A layered document (JSON), validated by schema | This is what makes "no lock-in" true |
| Rendering | One function, `drawScene(ctx, scene, t)`, used by editor, thumbnail, PNG and MP4 | What you edit is exactly what you send. Konva and Fabric were considered: both manage a live object tree, while video needs a pure function of time |
| Facts | Names, date, time, venue live once; text layers bind to them | Correct the venue once and it changes on the card and in every video scene |
| Missing facts | Shown as a checklist, never invented | See finding 1 |
| Decoration | Drawn in code (mandala, toran, diya, arch, florals...) | Recolourable, sharp at any size, animatable, no licence question |
| Music | Synthesised in the browser, or your own upload | No music licence risk |
| No API key | A built-in offline designer still produces designs | The app is usable and testable at zero cost; the UI says which one made the design |
| Storage | IndexedDB in the browser | No accounts or server database in v1 |

## 4. Architecture

```
brief -> /api/design (Claude, structured output) --+
      -> offline designer (no key) ----------------+-> normalise -> Project
                                                                     |
                       editor <-> store (undo/redo) <-> IndexedDB ---+
                          |
                    drawScene(ctx, scene, t)
                    |            |          |
                 preview        PNG        MP4 (Mediabunny) -> share sheet
```

- `src/features/studio/engine` - pure: types, renderer, ornaments, motion, text layout
- `src/features/studio/design` - brief parser, offline designer, AI schema and normaliser
- `src/features/studio/editor` - canvas, panels, scene strip
- `src/features/studio/export` - PNG, MP4, music, sharing
- `src/app/api` - Claude and Gemini calls; keys stay on the server

## 5. Scope

**v1 (this build):** brief to 3 concepts, each with card + video; English, Hindi, Marathi; full editor; ask-AI-to-change; AI artwork and AI clips; photo, video and music upload; PNG and MP4 export; WhatsApp share.

**Next:** guest list with one personalised card per guest; hosted invite link with RSVP and map; accounts, payment, cloud storage; more scripts (Gujarati, Tamil, Bengali...); print PDF with bleed.

**Not proven yet:** the Claude and Gemini routes are tested against stand-ins, not the live services, because no key was available when this was built. Design quality, speed and cost with real keys still need a look, and so do Safari, Firefox and a real phone.

## 6. Risks

| Risk | Handling |
|---|---|
| AI places text badly | Normaliser clamps to the page, fits text to its box and separates overlaps |
| Public deployment burns the API budget | Per-IP rate limit and optional access code. In-memory only, so a real launch needs accounts and a shared store |
| Devanagari breaks when letter-spaced | Letter spacing is forced to 0 for Devanagari text |
| Phones show full-range video with the wrong contrast | The standard-range software encoder is used wherever the browser has it |
| Old browser cannot encode | Detected before export, with a clear message; PNG still works |
