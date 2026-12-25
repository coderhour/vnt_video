# Build brief: 2026-12-24-area-two-ten-rectangles
AMC 8-style, `amc_practice_amc8_number_theory_template:c1-136` (level 4). Answer **7** (choice C, index 2). Variant (area 180): **3**.
Parent: `2026-12-14-perimeter-100-no-factor` (NEAR): only its plain rectangle and turn-sideways move. Close sibling: `2026-12-24-product-420-nothing-shared` (same prime-splitting idea, 420): space them apart, no packets hopping into boxes here; primes slide onto the rectangle's two sides.
Prompt (verbatim): "A rectangle has area \(210\). Its length and width are whole numbers greater than \(1\) with no common factor greater than \(1\). How many different rectangles are possible? A \(6\) by \(35\) rectangle and a \(35\) by \(6\) rectangle count as the same."
Choices A–E: 4, 6, 7, 8, 16.
`narration.json` + `verify.py` are the contract. L = line, 1-based in its scene (`at()` is 0-based). Stage above y ≈ 860 on 1920×1080. Reveal lines: chime at line end. try1 / try2: PauseCard, countdown 5, question card still visible (try1 with choices, variant without).

## Figure (no bank SVG; OFF-scale)
Plain rectangle 600×400 px (3 : 2, which is not the shape of any factor pair), light green fill, "area 210" inside, sides marked "?" and "?". The two rectangles 6 × 35 and 35 × 6 are icons of the same 3 : 2 shape, one turned, tag "same".

## Not on screen before
- Any factor pair except 6 × 35: `sol1-list`. The primes of 210: `sol1-check` L1–L2. The count 8: `sol1-list` L5. 16: `sol2` L3.
- **7 as a result, ✓ on C: `sol1-check` L7** (L6 shows `8 − 1 = ?`). 7 as a side, prime or chip value is fine.
- Variant: primes, blocks, rectangles and 3 as the count only in `variant-answer`; **3 as the count only on L6**, the three rectangles only on L7.

## Scenes
- **intro**: the figure, "area 210", sides "?".
- **question**: L1–L2 card and figure. L3 "greater than 1" and "no common factor" pulse. L4 chips pulse as read. L5 the icon turns, "same".
- **asked**: L1 `length · width = 210`. L2 "only 1 divides both sides", then side 1 struck.
- **sol1-list**: two columns of four rows. L2 1 × 210, 2 × 105, 3 × 70, 5 × 42. L3 grey chips "4 ✗", "8 ✗". L4 6 × 35, 7 × 30, 10 × 21, 14 × 15. L5 "15 × 14 = repeat" greyed, counter 8.
- **sol1-check**: L1 factor tree starts. L2 `210 = 2 · 3 · 5 · 7`. L3 prime 2 goes to one side, the other side has no 2. L4 green tick on every row. L5 row 1 × 210 struck red. L6 `8 − 1 = ?`. L7 `7` green, ✓ on C.
- **sol2**: L1 four prime tiles above the figure. L2 each tile gets two arrows, "length" / "width". L3 `2 · 2 · 2 · 2 = 16`. L4 turning icon, `16 ÷ 2 = 8`. L5 all four tiles on one side, 1 on the other, struck. L6 `8 − 1 = 7`. L7 pill "when the list gets long".
- **traps** (red cards): L1 D row 1 × 210 circled. L2 E `2 · 8 = 16`. L3 A rows 2 × 105, 3 × 70, 5 × 42, 7 × 30. L4 rows 6 × 35, 10 × 21, 14 × 15 flash green. L5–L6 B: 6 × 35 left out, `7 − 1 = 6`, then it returns.
- **variant**: the figure with "area 180", card "sides greater than 1, no common factor greater than 1, a turned rectangle is the same".
- **variant-answer**: L1 `180 = 2 · 2 · 3 · 3 · 5`. L2 the 2s join, the 3s join. L3 blocks 4, 9, 5. L4 `2 · 2 · 2 = 8`, `8 ÷ 2 = 4`, 1 × 180 struck. L5 `4 − 1 = ?`. L6 `3` green. L7 4 × 45, 5 × 36, 9 × 20.
- **recap**: L1 blocks slide whole to one side. L2 "place · halve · no side of 1". L3 `<SignOff start={at(scene, 2, 0.1)} text="Happy measuring!" />`.

## Traps, one line each
A 4 = one side is a single prime · B 6 = leaves out the 6 × 35 example · D 8 = keeps 1 × 210 · E 16 = both orders and 1 × 210.

## Thumb
Chip "AMC 8 Practice", hook **"What Are the Sides?"** (last word red). The figure with "210" inside, sides "?" and "?". No primes, no pairs, no count.
