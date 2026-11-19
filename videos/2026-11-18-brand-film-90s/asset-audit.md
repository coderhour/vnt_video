# Vantee brand films — asset audit and claims check (2026-11-18)

Brief: `/tmp/video_script/01–05` (90 s brand film, 45 s onboarding, 25 s trailer + production spec). Built in the shared
Remotion studio instead of HyperFrames (the repo already has Remotion, the booth video's components and its captures).

| Film | Slug | Primary | Secondary | Length |
|---|---|---|---|---|
| A brand film | `2026-11-18-brand-film-90s` | `video.mp4` 1920×1080 | `video-portrait.mp4` 1080×1920 | ~100 s (natural VO pace; the brief says not to speed VO up to fit 90 s) |
| B onboarding | `2026-11-18-onboarding-45s` | `video-portrait.mp4` 1080×1920 | `video.mp4` 1920×1080 | ~45 s |
| C trailer | `2026-11-18-brand-trailer-25s` | `video-portrait.mp4` 1080×1920 (+ `video-portrait-captions.mp4`, burned-in captions for muted autoplay) | `video.mp4` 1920×1080 | ~28 s |

Each has `captions.srt` (`python3 tools/srt.py <slug>`). Portrait and landscape are laid out separately from the same scenes
(`studio/src/videos/2026-11-18-brand-film-90s/film.tsx`, `v` branch), not cropped. No CTA buttons are baked in; Skip / Get started belong in the player UI.

Render: `.claude/skills/math-explainer/scripts/render.sh <slug> 3` (landscape) and
`npx remotion render src/index.ts <slug>-portrait …` + the same loudnorm line (portrait; `--props='{"captions":true}'` for burned captions).

## Sources

- **Product screens:** real 2x captures of the fictional demo family on the test env (parent Sarah, kids Leo / Mia, friend family Priya / Ava),
  reused from the booth video (`studio/public/2026-11-06-vantee-intro/tex/`, see its `design-spec.md`). No real user data.
- **Rebuilt from the app's own markup + freshly compiled app.css** (states never captured; same method as the booth's `card-*.png`),
  `studio/public/2026-11-18-brand-film-90s/img/`:
  - `card-signoff.png` — `lib/vnt_web/components/family_sign_off_dialog.ex` (cheers from `lib/vnt/family_reports/parent_review_reaction.ex`). Its main button is **"Send"**; "Sign off" is the button on the Family Daily Report that opens it.
  - `card-cheer.png` — `lib/vnt_web/components/family_cheer_card.ex` ("A message from Sarah", "Your hard work got noticed.").
  - `card-gem-rule.png` — `lib/vnt_web/components/screen_setup.ex` `gem_rules/1` (code defaults: 1 gem = 10 min, "Gem rewards add time within the daily screen time limit, not beyond it.").
  - Avatars match the captures (Sarah `072-fruit.svg`, Leo `008-egg.svg`). Leo's "3/3 completed" is demo data. Working HTML: session scratchpad `cards/` (not kept).
- **Brand:** `Vantee_Logo_2x.png`, `Vantee_avatar_point2x.png`, landing watercolors, Baloo 2 / Nunito, green `#0cc281` / `#05472f`, violet `#7b61ff` (vnt `DESIGN.md`).
- **Voice:** Gemini TTS voice **Sulafat** (narrator, not the tutor voice Achird), style "warm and grounded parent-to-parent tone… not an announcer".
  "Vantee" is said in 9 lines (the scripts need it), so every one was checked with `name_check.py` and re-rolled until it passed twice in a row (4 re-rolls in film A: "Fanti", and "Vancy"-like second syllables);
  the shared "Hi, I'm Vantee." clip doesn't fit a narrator.
- **Music:** Mixkit "Piano Reflections" (Ahjay Stelino, calm solo piano), Mixkit Free License — `studio/public/brand/music/piano-reflections.mp3`, at 0.16 under the voice.

## Substitutions (no footage exists)

| Brief asks for | Used instead |
|---|---|
| Family footage (A01, B01, C01, A10 return) | Speech bubbles "Time for homework?" / "Just a minute!" with a clock moving on — no faces, no blame |
| Avatar walking a path between parent and kid (A02, B02, C02) | To-do list folding into path nodes; the mascot walks it |
| Tutor writing a lesson (A04) | Abstract handwritten steps becoming step cards, kicker **"OUR VISION"** |
| Kid dragging Math Challenge to 4:00 PM (A05, B04) | The real My plan as captured (steps · free time · learning time, "Looks good") — no drag state was captured |
| Hint while stuck (A06, B05) | "Start challenge" on the real path → the real quiz review "Explain more" steps (after answering) → "Challenge completed! +1 gem" |
| Siblings co-working (A09) | Real Team Story flow: share code → friend's join preview → the three chapters with Vantee's illustrations |

## Feature-flag status (from the vnt code; production rows can't be read from the repo)

Flags fall back to defaults in `vnt/config/config.exs`; only `screen_policy` is on by default. **These films assume the flags below
are on in production, as the booth video (published 2026-11-07) did.** Check `/admin/feature-flags` before using the films publicly.

| Scene | Screen | Gate |
|---|---|---|
| Goals | goal entry "Who is this for?" / ideas, kid goal page + path | `goal_plans`, `daily_plan`, `daily_schedule` |
| Plan | `/my_day` My plan, "Looks good" | `daily_plan`, `daily_schedule` |
| Plan adjusts | "Ready to aim higher?" / Level up (also: weekly re-tune, "This goal is stuck" offers) | goals flags |
| Challenge | quiz review "Explain more" | `quiz_help` |
| Parent | Family today; sign-off dialog; kid's cheer card | goals flags; `parent_daily_review` |
| Rewards | +1 gem, gem exchange rule, redeem reward | gems/rewards: unflagged; screen time: `screen_policy` (default on) |
| Together | Team Story share / join / chapters | unflagged (writing coach needs `writing_check`) |

## Claims check

- **Human expertise** is framed as **"Our vision"** on screen; human-authored coaches are not shipped (`/tutors` is homework tools).
- **AI never does the work:** the clue bubble has no answer control; "Explain more" appears after the kid answers. On screen: "The thinking stays theirs."
- **Screen time:** shown only as the parent's gem rule, with the app's own line "within the daily screen time limit, not beyond it". No device locks or app lists
  (the iOS Screen Time bridge isn't in this repo, so it is not shown).
- **Parent sign-off** is a daily note the kid sees next time they open Vantee — not live supervision, no push.
- **Adjusts:** weekly re-tune is rule-based (lighter / more), plus aim-higher and stuck-goal offers; the VO says "Vantee can adjust", not "AI adapts in real time".
- **Team Story:** the friend is from another family with their parent's OK (booth data); VO says "a sibling or friend".
- **Offline goals** ("Piano practice", "Chores" pills, film A VO): shipped template-gallery seeds — `piano_practice_station.ex` ("Daily Piano Practice"),
  `offline_challenges.ex` (Laundry Basket Captain, make the bed, dishes). Pills are text, not UI.
- **Opening positioning** (film A): "After school is where families struggle most." / "Vantee helps kids follow through on everyday challenges."
- No testimonials, no outcome guarantees, no real children.

## Open

- Prod flag state (above).
- Real family footage, if licensed later, can replace the bubble scenes (`ReminderLoop` in `film.tsx`).
- A real capture of a kid moving a challenge in My plan would make A05 / B04 match the script exactly.
