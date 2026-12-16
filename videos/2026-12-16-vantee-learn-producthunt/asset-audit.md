# Vantee Learn Product Hunt demo: claims check (2026-12-16)

Every app screen is an existing real capture (hard-linked into `studio/public/<slug>/img/`); no new captures were made.
CTA "Get started free" + "Web · iPhone · iPad · Mac · Android" = the current `/vantee-learn` page (vnt `learn_page.ex`, checked after per-product billing 078ce641e).

| Beat | Claim (VO / on screen) | Shown with (source) |
|---|---|---|
| Hook | AMC 8; a stack of tests isn't a plan | Learn page hero picture `learn.webp` (12-11 learn-intro) |
| Goal | Goal = AMC 8 prep, by a date, target score | Learn page goal cards, then the real plan header "AMC 8 prep · By Jan 22, 2027 · Target 18+ · Created by you" (`plan-home.png` = 12-11 math-video-game `progress.png`). No goal-setting form capture exists, so the result of setting a goal is shown, not the form. |
| Assessment | Short check, 10 questions, 15 min, adapts | `check.png` ("Short check: 10 questions, 15 minutes", "Questions get easier or harder as your kid answers"; 12-01 math-amc8-start), a question + the report's Topics (12-11 learn-intro) |
| Path | One topic at a time, 15 min a day, 3 days a week | the report's "Your personalized AMC 8 preparation path" ("15 minutes a day, 3 days a week") + Build my AMC 8 plan, then "Leo's path" (`path.png`, 12-01 math-plan-workbook) |
| Practice | The idea, how to solve it, a short skill video; missed questions come back next day | review with "Show how to solve it" + "Practise the skill · Video" (12-11 learn-intro), "How it works" card "Try the tricky ones again" (`how.png`, 12-01 math-amc8-start) |
| Progress | Short check every 2 weeks, path adjusts; weekly parent summary | the real plan card "How Vantee will know: Short checks on each topic show which skills are ready and which still need work" (`plan-home.png`, zoomed so the 18/18+ score bar stays out of frame); `how.png` "Check progress: A short check every 2 weeks…" backs the "every two weeks" line; weekly card = the Learn page's own sample, tagged "Sample" |

Known seams: the check/report captures come from the signed-out 10-question run, the goal header and path from a signed-in
plan started from a 25-question mock ("AMC 8 mock test ✓ Done" is visible on the path). The narration names no score, so
nothing contradicts; the header's score bar (starting 18 of 25 = goal 18+) is cropped out on purpose.
Also: the report says "Start with Percent problems, Data and statistics" while the path opens on "Number theory · Current"; captures show Nov 6, 2026 dates and "11 weeks left".
