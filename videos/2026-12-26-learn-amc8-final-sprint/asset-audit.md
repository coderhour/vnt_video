# Vantee Learn "AMC 8 final sprint" short: claims check (2026-12-26)

App captures: local dev, vnt b886f47cd, iPhone size (430x932 @3x), fictional family Sarah + Leo, on a scratch copy of the dev
database (`VNT_DEV_DB`) with migrations and `mix vnt.goals.seed_recipes --publish`. Scripts: `tools/screen_demo/seed.exs`, then
`shots/amc8-final-sprint.mjs` (parent), `-page.mjs` (kid start, goal page), `-test.mjs` (mock test). Animated stills, not recordings.

| Claim | Shown with |
|---|---|
| Tap one goal, a plan around the test date | Create "Prepare for AMC 8" → preview "By Jan 22, 2027" (`create`, `preview`; one question, days a week, in between is not shown) |
| Full practice test, 25 problems, 40 minutes | The AMC 8 mock test's intro + question 1 with its timer (`test-intro`, `test-q1`) |
| Easy and medium questions missed most; they add points fastest | "Why this plan" on the preview (`why-mixed`). The app's own reason, not a measured result |
| Last 2 weeks timed, a practice test every week | "Practice tests" phase, "Why this plan" (`phase-timed`, `why-timed`); the preview: "In the last 2 weeks it is timed, with a practice test each week." |
| Last days: missed questions, no new topics | "Last days before the test" phase, "Why this plan" (`phase-last`, `why-last`) |
| AMC 8 is January 21-27, 2027 | vnt `contest_dates.ex` (from the contest's published schedule) |
| Free skill check, 15 minutes, no sign-up | live vantee.ai/math-coach/amc8 and /skill-check/amc8, 2026-12-26 |

**Simulated dates:** "12 days left" and "3 days left" are the real goal page with the dev server's clock (`Vnt.Clock.Override.set/1`) at
Jan 10 and Jan 19, 2027. Leo had not taken the mock test, so his "Getting started" status and the plan cards are outside the crops.
The phase cards are crops of the real page (goal header, phase line, one "Why this plan" line) laid out on separate white cards.
**Flags:** goal plans and goal growth ship on for every family. The quiz app needed `mini_app_ai_sdk` on for the demo family; the code
default is off, so confirm production has it on. The Review notebook ships off, so it is not mentioned.
**Not claimed:** scores, results, price. Not shown: in the last days Vantee also runs one practice test before the test day. The live page
sells a $19.99 AMC 8 pass after a free first stage; the post text says "The first coaching stage is free".
**Shelf life:** the plan shows "4 weeks left"; a family starting after Jan 7 goes straight to timed practice. Post before about Jan 7.
