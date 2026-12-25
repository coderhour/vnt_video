# Build brief: 2026-12-24-factor-friends-of-ninety
AMC 8-style, `amc_practice_amc8_counting_template:c1-375` (level 4). Answer **66** (choice D, index 3). Variant (1 to 140, with 140): **92**.
Parent: `2026-12-01-yara-raffle-tickets` (NEAR): borrow its number grid for blocks of 30 and its fraction bars. No squares step, no raffle tickets.
Prompt (verbatim): "How many whole numbers from \(1\) to \(90\) share a common factor greater than \(1\) with \(90\)?"
Choices A–E: 24, 45, 63, 66, 93.
`narration.json` + `verify.py` are the contract. L = line, 1-based in its scene (`at()` is 0-based). Stage above y ≈ 860 on 1920×1080. No bank figure, nothing drawn to scale. Reveal lines: chime at line end. **try1 / try2**: PauseCard, countdown 5, question card still visible (try1 with choices, variant without).

## Not on screen before
- `2 · 3 · 3 · 5`: `sol1-flip` L1. "Count the opposite": `sol1-flip` L4. 24 as a count: `sol1-block` L4. **66 as a result, ✓ on D: `sol1-answer` L2** (L1 shows `90 − 24 = ?`).
- 45, 30, 18 and the overlaps 15, 9, 6: `traps` (45 and 30 as "still left" counts in `sol2`).
- Variant: primes, 70, 56, 48 and 92 only in `variant-answer`, each on its own line.

## Scenes
- **intro**: big card `90` as team captain, a loose crowd of plain number cards (6, 7, 15, 22, 49), none marked in or out. "How many?" tag.
- **question**: L1 card, L2 range "1 to 90", L3 "common factor greater than 1" pulses, L4 choice row pulses as read.
- **asked**: L1 `15 = 5 · 3`, `90 = 5 · 18`, shared 5 green, ✓. L2 `7` and `90`, shared "only 1", grey ✗.
- **sol1-flip**: L1 factor tree of 90. L2 three tags "multiple of 2 / 3 / 5". L3 card `6` pulled by tags 2 and 3 at once. L4 bar of 90 split into "shares a prime: ?" and "shares none: count these".
- **sol1-block**: L1 grid 1–30, evens, then multiples of 3, then of 5 struck out in three colours. L2 survivors 1, 7, 11, 13, 17, 19, 23, 29 glow, counter 8.
  L3 grid slides down 30, same pattern in 31–60. L4 three blocks stacked, `3 × 8 = 24`.
- **sol1-answer**: L1 `90 − 24 = ?`. L2 `66` green, ✓ on D.
- **sol2**: bar of 90 shrinking: L2 `90 → 45`, L3 `45 → 30` (`\dfrac{2}{3}`), L4 `30 → 24` (`\dfrac{4}{5}`), L5 `90 − 24 = 66`, L6 pill.
- **traps** (red cards): L1 A the "shares none" part of the bar. L2 B evens only; 3, 5, 9, 15 flash as missing. L3 E `45 + 30 + 18 = 93`. L4 `93 > 90`, card 6 in two groups.
  L5 C `93 − ? − ? − ? = 63`, the three pairwise overlaps glow. L6 they fill in: `93 − 15 − 9 − 6 = 63` (labels: multiples of 6, 10, 15). L7 cards 30, 60, 90 in the middle of a three-circle Venn, `+3 −3 = 0`. L8 `63 + 3 = 66`.
- **variant**: card "from 1 to 140, share a common factor greater than 1 with 140".
- **variant-answer**: L1 `140 = 2 · 2 · 5 · 7`. L2 `140 → 70`. L3 `70 → 56 → 48`. L4 `140 − 48 = ?`. L5 `92` green.
- **recap**: L1 bar "all − opposite". L2 the two 3s of 90 merge into one tag. L3 `<SignOff start={at(scene, 2, 0.1)} text="Happy factor hunting!" />`.

## Traps, one line each
A 24 = shares no prime (the opposite) · B 45 = evens only · C 63 = 30, 60, 90 not added back · E 93 = three groups added, overlaps kept.

## Thumb
Chip "AMC 8 Practice", hook **"Who Joins the Team?"** (last word red). Big captain card 90 with 6, 7, 15, 22, 49 around it, unmarked. No primes, no counts, no 24 or 45.
