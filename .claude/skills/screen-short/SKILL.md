---
name: screen-short
description: Make a vertical ~25–45 s marketing short for the Vantee screen control series (14 shorts, e.g. "Five More Minutes", "I Earned Those Gems", "Friday Is Different") — a family moment, then the real Vantee screens that solve it, captured from the vnt app with a fictional demo family. Use when the user asks for a screen control / screen time short, the next short in that series, or a product short built on real app captures.
---

# Screen time short ("Screen Time, Planned")

One short = one family moment + the real feature that answers it, **1080×1920, 30 fps, ~25–45 s**, short only (no long video).
**Reference (the pilot, short #1): `studio/src/videos/2026-11-23-screen-five-more-minutes/short/`** (narration.json + Short.tsx).
Copy its structure. Scenes and layout come from the brand film's library (`studio/src/videos/2026-11-18-brand-film-90s/film.tsx`,
`makeFilm(defs, true)`: headline + visual per scene, word captions, "Get started free at vantee.ai" pill on the last scene).

## The series (order = publish order)

| # | Slug end | Moment | Feature to show (verify in `/home/brad/code/vnt/openspec/specs` + `changes/` first) |
|---|---|---|---|
| 1 | five-more-minutes ✅ pilot | "Five more minutes." | Parent limit once; Home chip `used/limit min`; kid plans; "Remaining … 5 min" |
| 8 | friday-is-different | "But it's the weekend!" | Weekday vs weekend limit (default 45 / 120 with no setup) |
| 11 | timer-isnt-the-bad-guy | The end-of-time fight | Entertainment Apps window opens/closes on schedule (iPad only; the iOS block screen is NOT in the web app: mock or ask) |
| 12 | i-planned-it-myself | Kid owns the plan | Plan my screen time: free slot, gem cost, Add to plan |
| 3 | i-earned-those-gems | "Can I use my gems?" | Gem rule: fun time costs gems, charged at start |
| 13 | i-didnt-use-it-all | Stops early | Unused whole gems come back after the item's time |
| 7 | i-was-trying-to-learn-that | Fun time's gone, lesson unfinished | Learning sources/sites (parent-tagged) never count against fun time |
| 14 | homework-isnt-fun-time | School site homework | Site tagged "Homework & Learning" = learning time |
| 4 | can-i-use-this-website | Science-project site | Parent adds it to Allowed websites; kid opens it in Vantee Browser |
| 6 | can-i-play-before-homework | "I'll do it later" | Must-dos-first toggle (on-screen must-dos only) |
| 2 | i-just-wanted-one-video | Sidetracked by the feed | Vantee YouTube plays only parent-approved channels/playlists (no feed). Never show YouTube's own UI/logo |
| 5 | what-did-they-do-today | "What did they do online?" | Parent report per site / app, labelled "inside Vantee only" |
| 9 | look-what-i-made | Origami frog | Brand piece: learning video → iPad down → made a thing |
| 10 | one-math-mistake-fixed | AMC 8 percent change | Cross-sell to Math Coach; keep screen control to one beat |

Slug: `videos/<YYYY-MM-DD>-screen-<slug end>/`. Claims must match what the screen shows (the chip is *used/limit*, not "remaining").

## Steps

1. **Claims check.** Read the feature's spec/change in vnt; write the 4–6 scene beats; each spoken claim must be visible in a capture.
2. **Capture** (real app; the iPad app is a webview of the site, so web = iPad):
   - vnt dev server: `cd /home/brad/code/vnt && mix phx.server` (port 4008; `mix ecto.migrate` first if it says pending migrations).
   - Demo family: `mix run /home/brad/code/vnt_video/tools/screen_demo/seed.exs <scratchpad>/demo.json` (idempotent; Sarah + Leo, 45/120 limits,
     balanced gem rule, 24 gems, one learning + one fun site and YouTube source). Extend the seed for the short's state
     (more sites, must-dos toggle, a used sitting…), never with real user data.
   - Shots: add a block to `tools/screen_demo/capture.mjs` (drives the real UI with Playwright: 1180×820 @2x, `#dev-pill` hidden),
     then `cd /home/brad/code/vnt/assets && node …/capture.mjs <demo.json> <out>`. Look at every PNG; copy the used ones to
     `studio/public/<slug>/img/`. Things that need time to pass (a used day, gems refunded) → seed the state, don't fake the UI.
3. **Narration** `studio/src/videos/<slug>/short/narration.json`: copy the pilot's header (voice Sulafat, parent-to-parent style,
   `tempo` 1.08, `line_gap` 0.1, `scene_tail` 0.25, `caption_digits`). Aim for 22–28 s. Shape:
   `hook` (the family's own words) → `intro` (**what Vantee is, said once, early**: "Vantee is a family app where kids plan their own
   screen time." or a variant fitting the short) → 2–3 feature beats → a payoff → `end` (comment question).
   Use `"captions"` overrides when digits fight the on-screen words ("five more minutes").
   `python3 .claude/skills/math-explainer/scripts/tts.py <slug>/short --check` (`GOOGLE_API_KEY` must be in the environment).
4. **"Vantee" pronunciation.** Say the name only in the intro line. tts.py re-rolls any new line containing "Vantee" until
   `name_check` passes 3 runs in a row (`NAME_VOTES`, VAN-tee: /æ/, /v/, /t/) and the transcript matches the line, so a WAV that exists has passed. Still run
   `python3 .claude/skills/math-explainer/scripts/name_check.py <slug>/short` twice (a single miss is check-model noise; a repeat is real:
   delete the WAV and rerun tts.py) and ask the user to listen to that line once.
5. **Short.tsx** `studio/src/videos/<slug>/short/Short.tsx` — the message is "Vantee is a screen time app", never "a video tool":
   - Header: `SeriesTag` = the Vantee.ai lockup + "Screen Time, **Planned**" (Planned green), top left on every frame, like the AMC
     shorts' (the user wants the brand and the URL on every frame). `makeFilm(defs, true, '', <SeriesTag />, { src: MUSIC, volume: 0.07 })`
     (no CTA pill: the end card has it).
   - Every screen inside `IPad` (real capture, `cam` keys = real zoom onto the control the line names, `hl` rings in capture px).
   - Hook: bubbles that pop with `SFX.click` and a moving clock; a payoff with motion (the pilot's `CountRing`) followed by the real screen as proof.
   - `end`: `EndCard` = comment question + card (BrandMark, "Screen time your kid plans, within the limits you set", "iPhone · iPad · Web",
     official App Store badge `brand/app-store-badge.svg`) + "Get started free at vantee.ai" pill.
   - `export const ShortCover` (1080×1920): SeriesTag, the hook in big quotes, a one-line answer, one readable real screen in the iPad
     frame, BrandMark + App Store badge. Only what the app really shows; no outcome promises ("ends the fights").
   Shared pieces live in the pilot `Short.tsx` (SeriesTag, IPad, EndCard): import them, don't copy.
   Check stills: `VNT_ONLY=<slug> npx remotion still src/index.ts <slug>-short out.jpg --frame=N < /dev/null` from `studio/` (without `< /dev/null`
   a missing id waits on a prompt forever), one per scene, plus `<slug>-short-cover`.
6. **Render** `.claude/skills/math-explainer/scripts/render.sh <slug> - short` → `videos/<slug>/short.mp4`; cover:
   `VNT_ONLY=<slug> npx remotion still src/index.ts <slug>-short-cover ../videos/<slug>/short-cover.jpg --image-format=jpeg --jpeg-quality=92 < /dev/null`.
   The site shows the cover next to the short (set it as the Shorts / TikTok cover by hand).
7. **meta.json**: copy the pilot's (`"folder": "Screen Time, Planned"`). `short.title` names the moment + "screen time"; the description
   says what Vantee is, has the App Store link `https://apps.apple.com/app/id6783626914` and `https://vantee.ai`, and the comment question.
   No claims beyond the captures.

## Not yet

- Publishing: the site's "Publish short" publishes a short-only entry on its own (`youtube.short_only`), on the main channel,
  with no playlist (no question_id / contest).
