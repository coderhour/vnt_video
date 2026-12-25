# Build brief: 2026-12-24-force-three-or-five

Answer **28** (index 2, choice C). Variant (1 to 40, a multiple of 2 or of 7) answer **18**.
NEAR; nearest `2026-11-29-dodge-three-in-a-row` (same "fewest to be sure" idea, a run of three): nothing reused. Don't call the picker "the dodger" here.

Question `amc_practice_amc8_counting_template:c1-858` (level 4). `narration.json` and `verify.py` are the contract.

Bank prompt (verbatim): "Different whole numbers are chosen from \(1\) to \(50\). What is the fewest numbers that must be chosen to be sure that one of them is a multiple of \(3\) or a multiple of \(5\)?"
Choices in order: \(24\), \(27\), \(28\), \(34\), \(41\)

## Global rules
- 1920×1080, stage above y ≈ 860. px coordinates, y down. Lines below are 1-based within each scene (`at()` is 0-indexed).
- question: full prompt card and the five choice chips on screen by ~8 s; each chip pulses as it is said.
- Pause scenes (hold 5): `<PauseCard>` / `<Countdown seconds={5}>`, question (or variant card) still visible, calm.
- Show only the numbers a line says. Numbers ≥ 48 px, KaTeX rows ≥ 56 px, `\dfrac`. Traps red `#ef4343`, right `#21c45d`, primary `#0cc281`, secondary `#7b61ff`.
- Answer reveals: chime at the end of the line; the one strong motion beat. Last recap line: `<SignOff start={at('recap', 2, 0.1)} …>`.

## Not on screen before
- Any colored multiple on the board, 16, 10, 23, 27 as counts: sol1-count. 28 singled out: sol1-answer L4 (number 28 on the board is only one of the 50 tiles: never light it alone before that).
- Variant's 20, 5, 2, 23, 17: variant-answer; 18: variant-answer L4.

## Shared visual: the number board
Tiles 1–50 in 5 rows of 10, all neutral before the pause. After it: multiples of 3 green, multiples of 5 violet, both split diagonally green/violet, misses stay white with a grey outline. A hand (the picker) and a tray "picks: n". No figure to scale, so nothing off-scale is needed.

## Scenes
- intro: the neutral board, tiles 1–50; the hand hovers, tray "picks: ?".
- question: L2 "1 to 50"; L3 "sure: a multiple of 3 or 5", "fewest = ?"; L4 chips.
- asked: L1 the hand takes tile 3, "lucky!". L2 the tile goes back; card "no matter which".
- sol1-count: L1 the hand takes 1, 2, 4 into the tray. L2 two word labels: "miss" (white tile), "hit" (colored tile). L3 multiples of 3 color in order to 48; "3 × 16 = 48", 16. L4 multiples of 5 to 50; "5 × 10 = 50", 10. L5 15, 30, 45 pulse, split colors. L6 "16 + 10 − 3 = 23". L7 "50 − 23 = 27", the white tiles pulse.
- sol1-answer: L1 all white tiles fly into the tray, counter runs to 27. L2 only colored tiles are left on the board; the hand reaches out. L3 "27 + 1 = ?". L4 a colored tile lands, **28**, chip ✓.
- sol2: the board rearranges into rows of 15 (1–15, 16–30, 31–45) plus the short row 46–50. L1 only the first row. L2 the eight misses light as they are said, "8". L3 the row slides down by 15, colors match. L4 "3 × 8 = 24". L5 short row: 46, 47, 49 white, 48, 50 colored. L6 "24 + 3 = 27", "27 + 1 = 28". L7 "when to pick" card.
- traps: L1 **27** full tray of white tiles, no hit. L2–L3 **24** "23 + 1" with the colored tiles in the tray, red. L4 **34** only the green tiles count, "50 − 16 = 34", the violet ones wrongly white. L5 **41** only the violet ones, "50 − 10 = 40", "+ 1". L6 "enough, but not the fewest".
- variant: neutral board 1–40, "a multiple of 2 or 7".
- variant-answer: L1 colors, 20 and 5; 14 and 28 split. L2 "20 + 5 − 2 = 23", "40 − 23 = 17". L3 "17 + 1 = ?". L4 **18**.
- recap: L1 the white tiles in the tray; L2 one colored tile drops in; L3 sign-off "See you at the next one!".

## Traps in one line
27 = all the misses, no extra pick; 24 = hits plus one; 34 = numbers that aren't multiples of 3; 41 = only multiples of 5, plus one.

## Thumb
Hook "Luck Isn't Enough" (red "Isn't Enough"). Figure: a hand over a tray of neutral number tiles with a "?" counter. No colors on tiles, no counts.
