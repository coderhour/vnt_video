# Build brief: 2026-12-24-split-by-own-digits

AMC 8-style explainer, question `amc_practice_amc8_mixed_template:c1-434` (level 4). Answer **23 (choice C, index 2)**. Variant (100 to 120) answer **9**: 100, 102, 108, 110, 111, 112, 114, 117, 120.
Parent: none (NEAR, new scenes).

Bank prompt (verbatim on the card): "How many two-digit numbers can be divided evenly by the sum of their own digits? For example, \(12\) works because \(12 \div 3 = 4\)."
Choices in order A–E: 18, 21, 23, 25, 30.

## Global rules
- `narration.json` and `verify.py` are the contract: don't change maths. Line numbers are 1-based per scene. Stage above y ≈ 860 (1920×1080).
- Card + choice row A–E up by question L4, stay through try1. Shown == said. Numbers ≥ 48 px, KaTeX ≥ 56 px, one equation per row.
- Reveals: green #21c45d + chime. Traps red #ef4343. Digit sum = purple #7b61ff. No figure, so no scale concern.

## Not before
- Any number that works except 12 (the prompt's own example): not before sol1-small. 11 or 22 marked as failing: not before sol1-small L2 / L4 (it rules out D).
- A running total: never show one in Solution 1 (21 is choice B). 23, a tick on C: not before sol1-big L6.
- 9 × tens digit: not before sol2 L1. Variant: works/fails not before variant-answer; the count 9 not before L5.

## Shared visual: the sorting shelf
One row per digit sum (purple tag at the left), number tiles on it; a tile that works turns green, a miss turns grey. The full groups, for the tiles:
1: 10 | 2: 11 20 | 3: 12 21 30 | 4: 13 22 31 40 | 5: 14 23 32 41 50 | 6: 15 24 33 42 51 60 | 7: 16 25 34 43 52 61 70 | 8: 17 26 35 44 53 62 71 80 | 9: 18 27 36 45 54 63 72 81 90
10: 19 28 37 46 55 64 73 82 91 | 11: 29 38 47 56 65 74 83 92 | 12: 39 48 57 66 75 84 93 | 13: 49 58 67 76 85 94 | 14: 59 68 77 86 95 | 15: 69 78 87 96 | 16: 79 88 97 | 17: 89 98 | 18: 99
Show 3–4 rows at a time (tiles ≥ 48 px); finished rows shrink to a side strip with their green tiles.

## Scenes
- intro: tile 12 splits into 1 + 2 = 3, then 12 ÷ 3 into 3 equal piles of 4.
- question, asked: prompt card; asked L1 13: 1 + 3 = 4, 13 ÷ 4 leaves 1 ✗. L2: 90 grey tiles, 10 … 99, unsorted.
- sol1-small: the tiles fly to shelves 1–5 as named. sol1-mid: shelves 6, 7, 8, then 9 (all nine green; tag "digits add to 9 → multiple of 9").
- sol1-big: L1 shelf 10 all grey; note "multiples of 10: 10 … 90, digit sum ≤ 9". L2 shelf 11 all grey; note "11, 22, 33 … 99: twins, even digit sum". L3 shelf 12: 48, 84 green. L4 shelves 13–18 all grey (at most six tiles each). L5 the row of group counts 1 + 1 + 3 + 1 + 1 + 3 + 1 + 1 + 9 + 2.
  L6 "23", C ticks.
- sol2: L1 48 as four ten-rods + 8 ones; each rod = 9 + 1. L2 48 = 4 × 9 + (4 + 8) = 36 + 12. L3 12 ÷ 12 ✓, 36 ÷ 12 ✓. L4 rule card "digit sum divides 9 × tens digit".
  L5–L6 row 10–19: 9 × 1 = 9, digit sums 1 … 10, 1 / 3 / 9 green → 10, 12, 18. L7 row 40–49: 36, digit sums 4 … 13, 4 / 6 / 9 / 12 green → 40, 42, 45, 48. L8 row counts 3 + 4 + 2 + 4 + 2 + 2 + 2 + 3 + 1 = 23.
- traps. D (L1–L2): 11 = 5 × 2 + 1, 22 = 5 × 4 + 2, both ✗. B (L3): shelf 12 missing. A (L4–L5): 10 … 90 and shelf 9 overlapping at 90; 12 outside. E (L6): 12, 15, 18 … 99 = 30 numbers; 15 ÷ 6 ✗.
- variant, try2: card "How many whole numbers from 100 to 120 can be divided evenly by the sum of their own digits?" No choices.
- variant-answer: shelves again, only what is named: 1: 100. 2: 110 (101 grey). 3: 102 111 120. 4: 112 (103 grey). 6: 114 (105 grey). 9: 108 117. The rest grey. L5 "9".
- recap L1: the shelves. L2: `<SignOff text="Keep on counting!" />`.

## Thumb
Hook "Spot the Splitters?" Figure: tile 12 → 1 + 2 = 3 → 3 equal piles, with grey tiles around it. No 11 or 22, no count.
