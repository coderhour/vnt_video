# Build brief: 2026-12-24-friend-leaves-mean-age
AMC 8-style, `amc_practice_amc8_mixed_template:c1-201` (level 4). Answer **7** friends (choice B, index 1); the two ages are 17 and 5. Variant (means 20, 18, 21, gap 24): **9** hikers (ages 36 and 12).
Nearest by wording `2026-12-22-cube-corners-spread-out` is unrelated (NEAR). For mean visuals see `2026-12-14-drop-any-number` (TileRow, Chip, TrapCard look).
Prompt (verbatim): "A group of friends has a mean age of \(11\). If one friend leaves, the mean age of the others is \(10\). If a different friend leaves instead, the mean age of the others is \(12\). These two friends' ages differ by \(12\) years. How many friends are in the group?"
Choices A–E: 6, 7, 8, 12, 13.
`narration.json` + `verify.py` are the contract. L = line, 1-based in its scene (`at()` is 0-based). Stage above y ≈ 860 on 1920×1080.

## Core figure: a crowd that can't be counted
Before both pauses (and until the reveals) draw the friends as a row that fades into a "…" with a "?" badge: NEVER a countable row, never 7, 6 or 5 heads in full view.
First friend (leaves → mean 10) = violet #7b61ff; second friend (leaves → mean 12) = amber; the others = green. No ages or "older / younger" tags on them before `sol2`.

## Not on screen before
- "2 years per person": `sol1-gap` L1. 6 others: L4. **7 / ✓ on B: `sol1-gap` L6** (L5 shows `6 + 1 = ?`). Ages 17 and 5: `sol2` L7. 77, 60, 72: `sol2` L8–L9.
- Variant: "3 years" at `variant-answer` L1, 8 others at L2, 9 at L4.

## Scenes
- **intro**: friends' row (cropped by "…"), one waves and walks off; a mean dial ticks down, no numbers.
- **question**: L1 card in. L2 mean chip 11. L3 violet friend steps out, chip 10. L4 violet returns, amber steps out, chip 12. L5 chip "ages differ by 12". L6 choice row pulses.
- **asked**: L1 uneven age bars level out to one height, tag "fair share" (no numbers, bars cropped). L2 violet comes back before amber leaves.  **try1**: PauseCard, countdown 5.
- **sol1-compare**: two panels. L1 left "violet missing", right "amber missing". L2 bracket "the others: same number" under both. L3 left: equal bars of height 10 fading into "…". L4 right: equal bars of height 12.
- **sol1-gap**: L1 on the right panel each bar shows its extra 2 on top, `total gap = 2 × others`. L2 "why?" over the gap. L3 one full group bar minus violet, minus amber: `gap = 12`.
  L4 `2 × others = 12`, `others = 6`. L5 `6 + 1 = ?`. L6 **7 friends**, ✓ on B, chime at line end; now the full row of 7 may be shown.
- **sol2**: L1 level line at 11. L2 violet out: 10 for each of the others, "−1 each". L3 `violet = 11 + (1 for each of the others)`. L4 amber out: 12, "+1 each". L5 `amber = 11 − (1 for each of the others)`.
  L6 number line centred on 11, two equal arrows, whole gap 12, each arrow 6. L7 17 and 5 land; `6 others + 1 = 7`. L8 `7 × 11 = 77`, `77 − 17 = 60 = 6 × 10`. L9 `77 − 5 = 72 = 6 × 12`. L10 pill "Need the ages? Use this one".
- **traps** (red cards): L1 A: 6 others, the one who left glows outside. L2 D: "12 years" ≠ "12 friends". L3 E: `1 × 12 = 12` others, `12 + 1 = 13`. L4 `12 − 10 = 2` per person. L5 C: 7 others, `2 × 7 = 14`, not 12.
- **variant** / **try2**: hikers on a trail, row fading into "…". L1 chips 20, 18. L2 chip 21. L3 "differ by 24". Countdown 5.
- **variant-answer**: L1 `21 − 18 = 3`. L2 `3 × 8 = 24`, 8 others. L3 `8 + 1 = ?`. L4 **9 hikers**, chime at line end; check chip `36 − 12 = 24` may follow.
- **recap**: L1 mean → total → compare. L2 the missing friend rejoins, "+1". L3 `<SignOff start={at(scene, 2, 0.1)} text="Enjoy your meal!" />`.

## Traps, one line each
A 6 = only the others (also: gap taken as 2n) · C 8 → gap 14 · D 12 = the age gap · E 13 = 1 year per person, then + 1.

## Thumb
Chip "AMC 8 Practice", hook **"Who Just Left?"** (last word red). A cropped friends' row with one dotted empty outline and mean chips "11 → 10". Not 6 or 7 countable heads, no ages.

## As built (differs from the plan above)
- Whoever is away is a dashed outline in their colour; the crowd shows 4 heads (the last one fading), then "…" and "?".
- `sol1-gap` L1 bars, L3 full-total bar over the two leftover totals (pieces tagged "not to scale"), L4 the six others, L6 the row of 7.
- `sol2` L8 replaces the bars by the check rows; the number line stays. `variant-answer` has no 36/12 check chip.
- `traps` L3-L4: bars of 10 with the wrong +1, then the true +2; chips turn red at the line start.
