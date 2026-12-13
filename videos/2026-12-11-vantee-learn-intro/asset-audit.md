# Vantee Learn page video: claims check (2026-12-11)

Source of every line: vnt spec `vantee-learn-landing` (the page's own copy). No banned words ("AI coach", "unlock", "journey", "unleash").

| Claim (VO / on screen) | Source | Shown with |
|---|---|---|
| Goals: math competition, writing, science test | page goal cards | the page's goal pictures |
| A short check shows current skills, builds a path | page step 01 Discover | current Quiz Challenge question (Question 1 of 10, step bar) + the report's Topics, signed-out AMC 8 short check on local dev, 2026-12-11 (`tools/screen_demo/shots/learn-intro.mjs`) |
| Practice, step-by-step help when stuck | page step 02 Practice | signed-in Quiz Challenge run, demo kid Leo, AMC 8 number theory (`shots/learn-intro.exs` + `learn-intro-kid.mjs`): Question 2 of 5, then the app's review of the missed questions with "Show how to solve it" open and the numbered "Practise the skill · Video" step |
| Path adapts, see progress | page step 03 Improve | the same report's "Points within reach" + "Your personalized AMC 8 preparation path" ("Vantee guides practice, verifies understanding, and adjusts your path as you improve"). This is the signed-out report's card, not a signed-in goal page (Learn has no Goals tab since vnt e20a6eae1) |
| Weekly summary for parents | page "For parents" card; `Vnt.FamilyReports.WeeklyReport` | the page's sample numbers, tagged "Sample" |
| Get started free; Web · iPhone · iPad · Mac · Android | page hero / landing card | type |

Open: the captures are math (AMC 8) only; writing and science goals appear as the page's pictures, not as app screens.
Captures refreshed 2026-12-11 after the Quiz Challenge UI changes (PlatformSeeder.seed_all on dev first; Root flags skill_check + anonymous_trial turned on in dev; demo family `learnintro`). Answers were scripted from vnt's banks: skill check 7 of 10 (3, 6, 8 wrong on purpose), practice 3 of 5.

## App Store previews (2026-12-12): `appstore-ipad.mp4` 1600x1200, `appstore-iphone.mp4` 886x1920
`APP` in Composition.tsx, `tools/app_preview.sh <slug>`. Music + on-screen text, no voice; app screens only (no goal pictures,
no "Sample" weekly card, no price, no Web/Android). iPhone screens: `img/phone/`, `learn-intro*.mjs` with `PHONE=1`
(demo family `learnphone`); different random questions than iPad, and its review has no "Practise the skill · Video" step.
