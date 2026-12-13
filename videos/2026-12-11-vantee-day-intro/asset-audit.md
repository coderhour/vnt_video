# Vantee Day page video: claims check (2026-12-11)

Copy from vnt spec `vantee-day-landing`; never "unlock". Captures: real Day host (`day.localhost:4008`, vnt HEAD 41065ff0d,
2026-12-11), fictional family Sarah + Leo (`dayintro4`), made by `tools/screen_demo/shots/day-intro.{exs,mjs}` after `seed.exs`.

| Claim (VO / on screen) | Source | Shown with |
|---|---|---|
| Parent picks what comes first | spec `day-onboarding-presets` | "What should Vantee solve first?" (3 picked) |
| Homework is a must-do; apps open after must-dos | spec `day-unlock-bedtime` (must_dos_first) | Homework before screens → Check and start |
| Daily screen time limit, 5-minute warning | preset "Put screens away on time" | its Check and start page |
| Kid plans the afternoon, Homework marked "Do first" | spec `day-planner`, `day-unlock-bedtime` | Plan with Vantee → saved agenda |
| Selected apps open within your limits, warning, apps close | kid card "Here's how your afternoons work now" | real capture |
| 14-day free trial, iPhone and iPad | page hero | type |

Notes for the product:
- Plan with Vantee put Homework (the "Do first" item, routine time 16:30) last at 3:40 PM after reading and piano.
  Moving it to 2:40 PM in step 3 gave "An activity no longer fits at that time", so the video shows Vantee's own order;
  the VO says only that it is marked "Do first".
- The kid header shows the gem count (24) and "Want to earn more gems?"; the VO doesn't mention gems (the page doesn't).
- No device footage of an app actually closing (Screen Time shield); the "apps close" beat is the app's own text.

## App Store previews (2026-12-12): `appstore-ipad.mp4` 1600x1200, `appstore-iphone.mp4` 886x1920
`APP` in Composition.tsx, `tools/app_preview.sh <slug>`. Music + on-screen text, no voice; app screens only (no page
pictures, no "14-day free trial"). iPhone screens: `img/phone/`, `day-intro.mjs` with `PHONE=1` (family `dayphone2`),
captured on a Saturday: Saturday was added to that family's routines in the dev DB, so the agenda reads Saturday,
12:15–1:10 PM, Homework first; 120 min (weekend) screen time.
