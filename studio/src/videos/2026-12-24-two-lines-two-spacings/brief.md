# Build brief: 2026-12-24-two-lines-two-spacings
AMC 8-style, `amc_practice_amc8_geometry_template:c1-317` (Level 4). Answer **20** (choice D, index 3). Variant answer **21**.
No parent (NEAR). Lines are 0-based per scene, as in `at(scene, i)`.

Prompt (verbatim): "The top line has 4 dots 1 unit apart. The bottom line, parallel to it and 4 units below, has 4 dots 2 units apart. How many triangles with all three corners at these dots have area exactly 4?"
Choices, in order: A 8, B 12, C 16, D 20, E 24.

## Figure
Bank SVG, scaled (1 unit = u). Top dots at x = 1.5, 2.5, 3.5, 4.5 (y = 0); bottom dots at x = 0, 2, 4, 6 (y = 4), all times u, y down. Two thin lines, labels
"1" (top gap), "2" (bottom gap), "4" (dashed upright at the right). Call top dots T1..T4 and bottom dots B1..B4 (names in this brief only, not on screen).
To scale is fine: the answer is a count, so no length on the figure measures it.

## Scenes
- **intro**: figure without labels, dots pop in line by line; a bracket on one gap of each line.
- **question**: L0 name clip. L1 labels top "4 dots", "1". L2 bottom "4 dots", "2", dashed "4". L3 prompt card, highlight "area exactly 4". L4 choice chips.
- **asked**: L0 one leaning triangle T1-T2-B4 (area 2, no number shown). L1 tag "area = 4 exactly".
- **try1**: pause, Countdown 5 s, figure and prompt.
- **sol1-base**: L0 T1, T2, T3 joined flat, red strike. L1 triangle T1-T3-B2, its side T1-T3 thick and tagged "base". L2 the third corner steps B1, B2, B3, B4 while the dashed height stays "4".
  L3 `area = ½ × base × 4 = 2 × base`. L4 `2 × base = 4`, `base = 2`.
- **sol1-top**: L0 base T1-T3 with "2", the skipped dot T2 rings. L1 T1-T3, then T2-T4: "2 bases". L2 third corner steps over the four bottom dots, `2 × 4 = 8`.
- **sol1-bottom**: L0 base B1-B2 with "2". L1 B1-B2, B2-B3, B3-B4 in turn: "3 bases". L2 third corner steps over the four top dots, `3 × 4 = 12`.
- **sol1-total**: L0 `8 + 12`, no result. L1 `= 20`, "20 D", chime.
- **sol2**: a table, two rows (top, bottom), columns "how far apart", "pairs", "area". L1 top: 1, 2, 3 apart; 3, 2, 1 pairs. L2 areas 2, 4, 6; the 4 turns green. L3 bottom: 2, 4, 6 apart; 3, 2, 1 pairs. L4 areas 4, 8, 12; the 4 turns green.
  L5 `2 + 3 = 5`, `5 × 4 = 20`.
- **traps**: A (L0), B (L1), C (L2-3, light the third bottom base B3-B4), E (L4-5, triangle T1-T2-B2 with "base 1, area 2").
- **variant**, **try2**: new figure, y gap 6: top dots at x = 0.5, 1.5, 2.5, 3.5, 4.5, 5.5; bottom dots at x = 0, 3, 6. Labels "1", "3", "6", tag "area = 9".
- **variant-answer**: L0 `½ × base × 6 = 3 × base = 9` as two rows, `base = 3`. L1 top bases dots 1-4, 2-5, 3-6. L2 `3 × 3 = 9`. L3 two bottom bases, `2 × 6 = 12`. L4 `9 + 12`. L5 `= 21`, chime.
- **recap**: L0 the figure with the height, arrow to "base". L1 the two lines light one after the other with their gaps. L2 `<SignOff text="See you at the next puzzle!" />`.

## Traps
A 8: top bases only. B 12: bottom bases only. C 16: two bases on both lines (the bottom has three). E 24: neighbors on both lines (top neighbors give area 2).

## Not on screen before
- The word "base" or any base of 2: sol1-base. 8 and 12 as results: sol1-top L2, sol1-bottom L2. 20 as the answer: sol1-total L1 (its chip is fine). 21: variant-answer L5.
- Before the pause: no triangle of area 4.

## Thumb
Chip "AMC 8 Practice", hook **"Mind the Gaps?"** (red "Gaps?"). Figure: the two dotted lines, with one leaning violet triangle T1-T2-B4 (not a winner). No numbers.
