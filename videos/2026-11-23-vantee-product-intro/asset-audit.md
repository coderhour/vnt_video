# Homepage product video — asset audit and claims check (2026-11-23)

## Sources
- **Scenes 2–6: one continuous real run** on local dev, fictional demo family key `product` (Sarah + Leo; no real user data):
  `mix run tools/screen_demo/seed.exs OUT.json product` → `tools/screen_demo/shots/product-intro.exs OUT.json` (adds Leo's daily
  "Read for 10 minutes", 1 gem, created by Sarah) → `cd vnt/assets && node tools/screen_demo/shots/product-intro.mjs OUT.json DIR [parent|checkin|plan]`
  (iOS-app User-Agent so "Entertainment Apps" / "Entertainment app controls" render as on the iPad).
- **Numbers line up across scenes:** 24 gems on the parent screen → check-in +1 → 25 → plan 30 min Entertainment Apps at 4:00 PM
  = 6 gems at the Balanced rule (1 gem = 5 min), 45 min left to exchange of the 45 min weekday limit → after: 30/45 min.
  Gems are charged when the screen time starts ("Starting will consume 6 gems"), so the balance still reads 25 right after planning.
- **Parent sign-off (spec rule 4):** the check-in credited the gem right away (balance 24 → 25 with no parent step), so no sign-off is shown.
- **Scene 7:** booth captures `public/2026-11-06-vantee-intro/tex/leo-explain.jpg` (quiz review explanation) and `writing-report.jpg` (Writing Skill Check).
- Voice Sulafat; "Vantee" passed name_check in all 3 lines (one re-rolled 3x: "T"→"S"). Music: brand film piano bed. SFX: CC0 music-box (gem), CC0 piano note (time's up).

## Open issues (need the Vantee team)
1. **No genuine iOS restriction footage (spec scene 6 + the "restricted-app state" in scene 2; rule 2).** Apple's Screen Time shield is
   not a web screen and can't be captured here; per the spec it is not drawn or faked. Scene 6 shows the planned window as a clock
   plus the app's own "When time is up, your planned screen time ends." Drop a screen recording of the shield on a supported iPad as
   `studio/public/2026-11-23-vantee-product-intro/restriction.mp4` and set `RESTRICTION = true` in `Composition.tsx`, then re-render.
2. **Scene 1** is the speech-bubble treatment (no family footage/illustration exists), like the brand film.
3. **Feature flags:** the run had `daily_schedule`, `daily_plan`, `screen_policy` on for the demo family. Check production before publishing.
4. Spec's "Math Competition Coach" glimpse is the quiz-review explanation screen (the coach's own landing page is marketing, not product UI).

## Overview scene (added on request, 2026-11-23)
After the hook, a three-step overview (new VO, not in the spec's approved copy): "Here's how Vantee works. You set the limits. Kids earn gems
by completing challenges. Then they plan their screen time." Cards use the app's own 3D icons (`vnt/priv/static/images/screen_planner/step_wrap_up.png`,
`gem_win2x.png`, `screen_planner/step_plan.png`) and the demo's real numbers (45 min / school day, +1 gem, Entertainment Apps 30 min = 6 gems).
They are an illustration, not a product screen. Detail scenes carry matching STEP 1 / 2 / 3 kickers. Length is now 77.4 s (over the spec's 60–67 s; the user accepted).

## 9:16 cut (added 2026-11-27)
`video-portrait.mp4` (1080x1920, 77.5 s): same timeline and audio; `Portrait = Video` (film.tsx lays each scene out for portrait),
the overview's three cards stack. Render: `npx remotion render src/index.ts 2026-11-23-vantee-product-intro-portrait …` + render.sh's loudnorm line.
No burned captions (the .srt still applies); add `--props='{"captions":true}'` for a muted-autoplay cut.
