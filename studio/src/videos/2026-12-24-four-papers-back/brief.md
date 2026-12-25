# Build brief: 2026-12-24-four-papers-back
Question `amc_practice_amc8_mock_test_template:c3-152`. Answer **9** (choice A, index 0). Variant (5 students, exactly 2 get their own) answer **20**.
No real parent (`2026-12-15-gift-swap-no-trades` is a harder cousin; `2026-11-18-one-back-in-seat` and `2026-12-24-four-hats-in-a-box` are siblings).
Borrow the arrows from gift-swap; choice row, TrapCard, table from `2026-11-29-ann-gets-most`. `narration.json` and `verify.py` are the contract.
Lines are 1-based within a scene.

Prompt (verbatim on the card): "Four students each hand in a paper. The teacher hands the four papers back, one to each student, so that nobody gets their own
paper. In how many ways can this be done?" Choices A–E: 9, 12, 14, 16, 18.

## Rules
- Students Ivy, Jon, Kai, Lea (our names, first shown in `asked`), one colour each; a paper has its owner's colour and name. Full names, never initials.
- A student holding their own paper = amber "lucky" ring. Before the pause: a shuffled stack of four papers face down, no assignment shown.

## Scenes
- **intro**: four students, papers flying back face down, "?" on each. **question**: card + choices from L2; L3 lights "nobody gets their own paper"; L4 choices pulse.
- **asked**: L1 names appear, "1 paper each". L2 "0 lucky students allowed".
- **try1**: PauseCard, countdown 5.
- **sol1-ivy**: table with columns Ivy, Jon, Kai, Lea (who gets which paper). L1 Ivy's own paper struck, three options. L2 Ivy ← Jon's; Jon ← Ivy's / Kai's / Lea's branches.
- **sol1-cases**: rows Ivy, Jon, Kai, Lea get: L1 Jon's, Ivy's, Lea's, Kai's. L2 Jon's, Kai's, Lea's, Ivy's. L3 Jon's, Lea's, Ivy's, Kai's. L4 "3 ways".
- **sol1-total**: L1 the block of 3 rows copied with Jon ↔ Kai switched. L2 third block; `3 × 3 = ?`. L3 `9`, choice A green, chime.
- **sol2-all**: L1 empty "all ways" box. L2 slots 4, 3, 2, 1, `4 × 3 × 2 × 1 = 24`.
- **sol2-sort**: table "lucky students | ways": 4: 1 (L1); 3: 0 (L2, last paper glows with its owner); 2: `3 + 2 + 1 = 6` (L3, a trade arrow); 1: `4 × 2 = 8` (L4–5, circle arrows both ways).
- **sol2-total**: L1 `24 − 1 − 6 − 8 = ?`. L2 `9 ✓`, the row "0 lucky: 9". L3 pill "When to use it".
- **traps** (TrapCard by value): L1–2 18 = `3 × 3 × 2 × 1`, Jon lucky. L3 16 = `24 − 8`. L4 14 = `8 + 6`. L5–7 12: two drawings of the same double trade merge;
  `6 loops + 6 trades = 12` struck, `6 loops + 3 trades`.
- **variant**: five students (1–5), papers face down. **try2**: countdown 5.
- **variant-answer**: L1 `4 + 3 + 2 + 1 = 10 pairs`. L2 two lucky rings, three left. L3 arrows Ivy ← Jon's, Kai ← Ivy's, Jon ← Kai's. L4 the reverse circle, "2 ways". L5 `10 × 2 = ?`. L6 `20`, chime.
- **recap**: L1 Ivy's branch. L2 three equal blocks. L3 `<SignOff>` text "See you next time!".

## Never on screen before
9 (except in the choice row): before sol1-total L3. Any hand-back: before Solution 1. 24: before sol2-all L2. 20: before variant-answer L6.

## Thumb
Four students and four face-down papers with "?". Hook: **"Whose Paper?"**. No finished hand-back, never 9.
