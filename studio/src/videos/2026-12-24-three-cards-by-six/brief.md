# Build brief: 2026-12-24-three-cards-by-six
AMC 8-style, `amc_practice_amc8_mock_test_template:c2-889` (level 4). Answer **24** (choice D, index 3). Variant (multiples of 15): **8**.
Parent: `2026-11-30-base-six-by-35` (NEAR, topic only): new visuals; ordinary base-ten digits, no place-value flips.
Prompt (verbatim): "A three-digit number uses three different digits, all chosen from \(1, 2, 3, 4, 5, 6\). How many such numbers are multiples of \(6\)?"
Choices A–E: 12, 16, 20, 24, 36.
`narration.json` + `verify.py` are the contract. L = line, 1-based in its scene (`at()` is 0-based). Stage above y ≈ 860 on 1920×1080. No bank figure, nothing to scale. Digits are cards 1–6; three empty slots. Reveal lines: chime at line end. try1 / try2: PauseCard, countdown 5, question card still visible (try1 with choices, variant without).

## Not on screen before
- Digit sums, sets, groups by remainder, card colours that show the groups or the evens: `sol1-sets` / `sol2`. Before the pause all six cards are the same colour.
- **24 as a result, ✓ on D: `sol1-ends` L5** (L4 shows `12 · 2 = ?`). Groups: `sol2` L2.
- Variant: ending 5, pairs and 8 as the count only in `variant-answer`; **8 only on L4** (L3 shows `4 · 2 = ?`).

## Scenes
- **intro**: six cards 1–6 above three empty slots, tag "multiple of 6".
- **question**: L1–L2 card. L3 the six cards pulse in order. L4 "multiples of 6" pulses. L5 chips pulse as read.
- **asked**: L1 slots `132 = 6 · 22` ✓. L2 cards swap to `312` ✓. L3 `222` ✗ "repeat".
- **sol1-sets**: L1 `6 = 2 · 3`. L2 "digit sum = multiple of 3". L3 `1 + 2 + 3 = 6`, `4 + 5 + 6 = 15`. L4 four columns 6, 9, 12, 15, tag "smallest digit first". L5 {1,2,3} in column 6, {4,5,6} in column 15. L6 {1,2,6}, {1,3,5}, {2,3,4}. L7 {1,5,6}, {2,4,6}, {3,4,5}. L8 under column 9: `3 + 4 + 5 = 12` too big; under column 12: `4 + 5 + 6 = 15` too big; counter 8.
- **sol1-ends**: L1 even digits in all sets turn green; set {1,2,3}: ending 2, front 1 3 / 3 1. L2 badges 1 on {1,2,3}, 2 on {4,5,6}. L3 badges 2, 0, 2 and 1, 3, 1 in the order read. L4 `1 + 2 + 2 + 0 + 2 + 1 + 3 + 1 = 12`, then `12 · 2 = ?`. L5 `24` green, ✓ on D.
- **sol2**: L2 three trays: {1,4} "leaves 1", {2,5} "leaves 2", {3,6} "leaves 0". L3 `1 + 4 = 5`. L4 "needs another card from this tray: none left"; trays 2 and 3 flash the same tag. L5 one card out of each tray. L6 last slot 2 / 4 / 6, its tray closes. L7 `2 · 2 = 4`, `4 · 2 = 8`. L8 `3 · 8 = 24`. L9 pill "too many sets to list".
- **traps** (red cards): L1 A 132 kept, 312 greyed. L2 B `8 · 2 = 16`. L3 {2,4,6} badge 3, {1,3,5} badge 0. L4 C "a third of the evens?" L5 slots filled from the end `3 · 5 · 4 = 60`, `60 ÷ 3 = 20` struck; bar of 60 with 24 lit. L6 E `222`, repeat circled.
- **variant**: the six cards, slots, tag "multiple of 15", "three different digits".
- **variant-answer**: L1 `15 = 3 · 5`, last slot 5. L2 tray {2,5} closes, trays {1,4} and {3,6} stay. L3 `2 · 2 = 4`, `4 · 2 = ?`. L4 `8` green.
- **recap**: L1 `6 = 2 · 3`: "last digit" under 2, "digit sum" under 3. L2 `<SignOff start={at(scene, 1, 0.1)} text="Happy building!" />`.

## Traps, one line each
A 12 = even endings only, no swap · B 16 = 8 sets × 2, one ending each · C 20 = a third of 60 even numbers · E 36 = digits may repeat.

## Thumb
Chip "AMC 8 Practice", hook **"Build a Six?"** (last word red). Six plain digit cards over three empty slots. No sums, no trays, no coloured evens, no count.
