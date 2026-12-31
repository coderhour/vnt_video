# Build brief: 2026-12-24-race-bibs-digits-five
AMC 8-style, `amc_practice_amc8_number_theory_template:c1-679` (level 4). Answer **21** (choice C, index 2). Variant (1 to 1000, digits add to 8): **45**.
Parent: `2026-12-14-digits-add-ten` (TWIN, app only). Reuse NumCard, NumChip, ChoiceRow, Marble, Divider, Jar, Chart, Triple, Badge. Closest sibling: `2026-12-24-digits-add-five-under-500` (same rows, but it stops at 500 and removes one).
Prompt (verbatim): "How many whole numbers from \(1\) to \(1000\) have digits that add up to \(5\)?"
Choices A–E: 15, 20, 21, 35, 56.
`narration.json` + `verify.py` are the contract. L = line, 1-based in its scene (`at()` is 0-based). Stage above y ≈ 860 on 1920×1080. No bank figure, nothing drawn to scale. Bar heights are true counts, shown only after the pause. Reveal lines: chime at line end. **try1 / try2**: PauseCard, countdown 5, question card still visible (try1 with choices, variant without).

## Not on screen before
- Row counts 6, 5, 4, 3, 2, 1: `sol1-small` L3 / `sol1-rows`. **21 as a result, ✓ on C: `sol1-total` L2** (L1 shows `6 + 5 + 4 + 3 + 2 + 1 = ?`).
- "Zeros in front", jars, 7 spots: `sol2`. No Ansel, 19, 208, 901 (parent's story), no overflow jars.
- Variant: 10 spots and 45 only in `variant-answer`.

## Scenes (parent scene → change)
- **intro** (new): runners pass with blank bibs, a finish banner "1 … 1000", tag "digits make 5?". No bib that counts.
- **question**: L1 card, L2 "1 to 1000" pulses, L3 "add up to 5" pulses, L4 choice row pulses as read.
- **asked**: L1 bibs `32` (3 + 2 = 5) and `104` (1 + 0 + 4 = 5). L2 bib `1000`, `1 + 0 + 0 + 0 = 1`, struck out. L3 tags "1, 2 or 3 digits".
- **sol1-small** (Small): L1 empty row chart, x = hundreds digit. L2 chips 5, 14, 23, 32, 41, 50 over column "none". L3 bar height 6.
- **sol1-rows** (Rows): L1 tiles `? □ □`, "share what's left". L2 hundreds 1, "add to 4": 104, 113, 122, 131, 140, bar 5. L3 hundreds 2, "add to 3": 203, 212, 221, 230, bar 4, "−1" arrow.
  L4 bars 3, 2, 1 with chip `500` on the last. L5 column 6 struck out.
- **sol1-total** (Total): L1 bar labels lift into the sum with `= ?`. L2 `21` green, ✓ on C.
- **sol2** (Sol2): L2 `41 → 041`, `0 + 4 + 1 = 5`. L3 three jars, 5 marbles (0 / 4 / 1). L4 unrolled row, two dividers (the first at the very front: the hundreds jar is empty).
  L5 `5 + 2 = 7`. L6 divider 1 "7 choices", divider 2 "6 choices", swap → "÷ 2". L7 `\dfrac{7 \times 6}{2} = 21`. L8 fullest jar: 5 marbles, `5 ≤ 9` ✓. L9 pill.
- **traps** (red cards): L1 A a row of 6 spots, `\dfrac{6 \times 5}{2} = 15`. L2 5 marbles + 2 dividers on 7 spots. L3 B the list with `5` missing. L4 D 7 spots with 3 dividers, tag 35. L5 three jars, two walls glow, third divider falls off.
  L6 E four jars, 8 spots, 3 dividers, tag 56. L7 bib `1004` past the banner at 1000.
- **variant**: card "1 to 1000, digits add up to 8".
- **variant-answer** (VarAnswer): L1 `8 + 2 = 10` spots. L2 bib 1000 struck; jar of 8, `8 ≤ 9` ✓. L3 `\dfrac{10 \times 9}{2} = ?`. L4 `45` green.
- **recap**: L1 `□ □ □` and jars. L2 bib 1000 checked alone. L3 runners pass, then `<SignOff start={at(scene, 2, 0.1)} text="Enjoy the run!" />`.

## Traps, one line each
A 15 = six spots instead of seven · B 20 = one number missed (like 5) · D 35 = three dividers among seven spots · E 56 = four jars (8 spots, 3 dividers).

## Thumb
Chip "AMC 8 Practice", hook **"Which Bibs Count?"** (last word red). Bibs 32, 47, 104, 250 on runners, unmarked. No jars, no lone 5 bib (trap B), no counts.

## As built
Cues are keyed to `words.json` (`wf` / `sq`, they throw if a phrase is missing). `asked` also shows the question card and the choice row. New: `Runner` (blank bib in intro / recap, numbered in the Thumb). `sol1-rows` also lists 302, 311, 320 and 401, 410; the 500 chip sits on the last bar; column 6 is a dashed red ghost. `sol2` L8 is a green jar `5 ≤ 9 ✓`. `traps` L7 shows bibs 1000 | 1004 either side of a red post. Chart columns 0–5 at x = 960 + 130k.
After review: the question card also stands in `sol1-small` L1 (until "sorted") and `variant-answer` L1; confetti is masked off the maths (`Burst`).
