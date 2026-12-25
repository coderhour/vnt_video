# Build brief: 2026-12-24-sum-36-gcf-four

Question `amc_practice_amc8_number_theory_template:c1-414` (level 4). Answer **B = 3** (index 1): (4, 32) → 32, (8, 28) → 56, (16, 20) → 80. Variant answer **4**: (3, 42) → 42, (6, 39) → 78, (12, 33) → 132, (21, 24) → 168.
NEAR `2026-11-19-lcm-gcf-squared`. Closest layout: `2026-12-24-sum-84-gcf-12` (sum + GCF, largest LCM): its x + y blocks fit sol1; never its numbers or its rectangles. Own look: a rod of 9 cells that is cut in two, then an LCM shelf.
`narration.json` and `verify.py` are the contract. L0 = first line of a scene. 1920×1080, stage above y ≈ 860, maths ≥ 48 px. Badge "AMC 8-style". Pauses hold 5. Chime at the end of both reveals. No figure, nothing to scale.
Letters a, b, x, y, m, n in violet #7b61ff italic; the common factor in green #0cc281; wrong things in #ef4343.

Prompt (verbatim): "Two positive integers have sum \(36\) and greatest common factor \(4\). How many different values can their least common multiple have?"
Choices: A 2, B 3, C 4, D 5, E 8.

## Not on screen too early
- 3 as a count, or ✓ on B: not before sol1-list L6. Before the pause: no 9, no pairs, no LCM values.
- Variant count 4: not before variant-answer L5; its LCMs not before L3.

## Scenes
- **intro**: two "?" cards with a plus and "= 36"; an empty shelf labelled LCM.
- **question**: prompt card and choices at L0; L1 marks "sum 36"; L2 marks "GCF 4"; L3 marks "different values", choices pulse.
- **asked**: L0, L1 definition chips. L2 three empty steps "pairs → LCMs → count the different ones" (no fixed number of slots).
- **try1**: pause card, question and choices visible.
- **sol1-split**: L0 `[4][x]`, `[4][y]`. L1 `4 × (x + y) = 36`, then `x + y = 9`. L2 rule chip "no shared factor bigger than 1". L3 `LCM = 4 × x × y`.
- **sol1-list**: rod of 9 cells. L0 cuts 1|8, 2|7, 3|6, 4|5 as four rows; "then they flip". L1 row 3|6 struck, "share a 3". L2 (4, 32), LCM 32. L3 (8, 28), LCM 56. L4 (16, 20), LCM 80. L5 the shelf 32, 56, 80, "no repeats". L6 "3 values", ✓ B.
- **sol2**: L1 table rows 4 + 32, 8 + 28, 12 + 24, 16 + 20, a faint 20 + 16 as the flip. L2 row 12 + 24: "GCF 12", struck. L3 "GCF 4" on the rest; `LCM = a × b ÷ GCF`. L4 `16 × 20 = 320`, `320 ÷ 4 = 80`. L5 32 and 56 fill in, "3 values". L6 tip card.
- **traps** (red cards): L0 C 4: all four rods. L1 cards 12 and 24, "GCF 12" ✗. L2 E 8: four rods in both orders. L3 (4, 32) and (32, 4): same LCM 32. L4 D 5: the four rods plus 0|9, the 0 struck. L5 A 2: (4, 32) missing. L6 `32 = 4 × 8`, "GCF 4" ✓, it returns.
- **variant**: card "Sum 45, GCF 3. How many different LCMs?" **try2**: pause.
- **variant-answer**: L0 `45 ÷ 3 = 15`, `x + y = 15`. L1 3|12, 6|9 ("share a 3"), 5|10 ("share a 5"), struck. L2 1|14, 2|13, 4|11, 7|8. L3 LCMs 42, 78, 132, 168. L5 "4 values" green.
- **recap**: L0 blocks of sol1-split L0. L1 a rod cut in two, a struck row. L2 `<SignOff start={at(scene, 2, 0.6)} text="See you soon!" />`.

## Traps in one line each
A 2 drops (4, 32) · C 4 keeps 3 + 6 · D 5 every split plus 0 + 9 · E 8 all splits in both orders.

## Thumb
Chip "AMC 8 Practice", hook **"Same Sum, New LCM"**. Figure: "? + ? = 36" with a tag "GCF 4" and a blank LCM shelf. No pairs, no LCM values.
