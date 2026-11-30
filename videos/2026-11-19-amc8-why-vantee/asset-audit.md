# AMC 8 "why Vantee" — claims check (2026-11-19)

Sources: vnt code (read 2026-11-19). Same rules as ../2026-11-18-brand-film-90s/asset-audit.md: demo family only, no real kids,
no outcome guarantees (Honor Roll line not used), no named competitors ("usual prep" = generic).

| Claim (VO) | Code | Flag / status |
|---|---|---|
| Free 15-min adaptive check, no sign-up | `skill_check_live/`, `priv/skill_checks/amc8.json` (10 q / 15 min, level ±1) | `goal_plans` + `skill_check` (public /math-coach) |
| Slips / rushed / new ideas | report "Points within reach" (Small slips, New ideas to learn), "3 wrong answers came in under 20 seconds" | same |
| Weakest topic first, check per topic, mock every 28 days | `goals/recipe_seeds/amc_bindings.ex` | goals flags |
| Explain more | `quiz_challenge.html` | `quiz_help`, archived |
| Learn the formula: <name> | same | `quiz_video_explainer`, archived 2026-11-19 (66 videos) |
| Watch Vantee explain | same | `quiz_video_explainer` (226 AMC 8 explainers) |
| Teach Vantee | same, after Explain more | `quiz_teach_back` (+`quiz_help`), archived 2026-11-15 |
| Missed q back next day | `goals/fix_it.ex` "You missed these before. Try them again." | archived 2026-11-14 |
| Seconds per question | review rows, report "Time on each question" | shipped |
| Milestone report strongest / improvement / focus next | `milestone_report_dialog.ex` | change `coach-pass-offers` not archived (tasks done) |
| Parent sign-off + cheer | `family_sign_off_dialog.ex`, `family_cheer_card.ex` | `parent_daily_review`, `family_daily_report_enabled` |
| Missed skill → short lesson (predict / explain / try / recap) | `quiz_challenge.html` "Learn this: <title>", `priv/skill_lessons/` (66) | `skill_lessons`; change NOT archived, lesson human review open — user chose to feature it (2026-11-19): must be live before posting |

## Open
- Prod flag state: almost all flags ship OFF per family. Check `/admin/feature-flags` before posting publicly.
- "Missed it? It comes back." is type only (Today "Not yet" -> Tomorrow "Review" cards + the app's line); no capture of the next-day state.
- The film claims lessons (`skill_lessons` not archived): ship them, or cut the lesson line from `help` and re-run tts.py, before posting.

## Captures (re-taken 2026-11-19 after the review redesign, vnt 7df14a23f..4b028e365; `studio/public/<slug>/tex/`, 2x, 1854 px wide)
Real UI from the local vnt dev server (port 4008):
- `/demo/quiz_question_report` (real Quiz Challenge review, real grading, formula links, lessons from the dev DB, real Explain more /
  Teach Vantee model calls; nothing stored). Its sample was pointed at AMC 8 geometry for the capture only (`@bank_file`, `@sample`
  c1-124 wrong 14 s / c1-759 wrong 186 s / c1-082 right 72 s), then restored with `git checkout`.
  New review: opens on Missed, each missed row has the help path 1 See how it's done / 2 Practise the skill / 3 Teach it back
  (Teach Vantee locked until a step is tried; done steps get a check). Files: `review` (kid, fresh), `after-steps` (steps 1–2 done,
  Teach unlocked), `after-teach` (all done, "Taught Vantee this one"), `explain` (the new Explain more panel), `formula`
  ("Video: Pythagorean theorem" modal), `lesson1–2`, `teach` (kid's text typed by us; Vantee's reply + "You explained it!" are real),
  `parent` (parent viewer: the only view that shows seconds per question now — the VO "you can tell" + sub say parents see them).
- The "Watch Vantee explain" modal failed to load the bundle on the dev server, so that beat is our own clip in a "Vantee explains" card.
- `/demo/coach_pass` → Open the report: `milestone` (sample kid "Alex"; cropped to Highlights, no price shown).
- `clip/explainer.mp4`: frames 5250–5700 of our own explainer `2026-11-17-half-circles-right-triangle` (the same question's app video), muted.
- Booth captures reused: `skill-report.jpg`, `leo-practice-test-done.jpg`, `leo-kid-path.jpg`, parent beat = brand film `Parent` (sarah-home, sign-off, cheer).
