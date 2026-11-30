# Math coach "between lessons" — claims check (2026-11-27)

Framing rule: complementary, never "replace your tutor" (Vantee also sells to tutors: vnt `/tutors`, `add-vantee-for-tutors-entry`).
Every "a weekly lesson can't" line is a limit of time or reach (one hour a week, not there when they're stuck, sees only the
lesson's problems, progress talks now and then), never "Vantee teaches better". No named competitors, no outcome guarantees.

Vantee claims: same sources as ../2026-11-19-amc8-why-vantee/asset-audit.md, re-checked against vnt HEAD (2026-11-26 23:27):
`quiz_challenge.html`, `fix_it.ex`, `family_sign_off_dialog.ex`, `milestone_report_dialog.ex` unchanged since the 11-19 captures (4b028e365).

| Claim (VO) | Source | Status |
|---|---|---|
| Free 15-min adaptive skill check, no sign-up | `skill_check_live/`, `priv/skill_checks/amc8.json` | shipped (public /math-coach) |
| Slips / rushed / new ideas | skill check report | shipped |
| Weakest topic first, check per topic, mock every 4 weeks | `goals/recipe_seeds/amc_bindings.ex` | goals flags |
| Video explainer, Explain more | `quiz_challenge.html` | `quiz_video_explainer`, `quiz_help` (archived) — VO says "a video explainer": only the hardest questions have one |
| Formula behind it, in a short video | same, "Learn the formula" | archived 2026-11-19 |
| Teach it back | same | `quiz_teach_back` archived 2026-11-15 |
| Missed question back next day | `goals/fix_it.ex` | archived 2026-11-14 |
| Seconds per answer | parent review view | shipped; VO "so you can tell" + sub say parents see them (kid view doesn't) |
| Milestone report strongest / improvement / focus next | `milestone_report_dialog.ex` | `coach-pass-offers` not archived (tasks done) |
| Sign off + cheer | `family_sign_off_dialog.ex`, `family_cheer_card.ex` | `parent_daily_review`, `family_daily_report_enabled` |

Left out on purpose: skill lessons (`skill-lessons` change still open, 2 tasks), "adjusts the plan", pricing ("first stage free").

## Captures
All reused from `public/2026-11-19-amc8-why-vantee/tex/` + booth (`public/2026-11-06-vantee-intro/tex/`); scene views (Check, Path,
Tomorrow, Record, Player) imported from that film's Composition.tsx. New: the week strip (hook) and the comparison card (type only).

## Open
- Prod flag state: most flags ship OFF per family. Check `/admin/feature-flags` before posting publicly.
- "Missed it? It comes back." is type only (no capture of the next-day state), as in the 11-19 film.
- The review captures (help scene) still show "Lesson: …" chips under "Practise the skill" (skill lessons are on in the dev DB).
  The VO doesn't mention lessons; if they don't ship before posting, recapture `review` / `after-teach` with `skill_lessons` off.
