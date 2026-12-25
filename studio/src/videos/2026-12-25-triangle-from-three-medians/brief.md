# Builder brief: 2026-12-25-triangle-from-three-medians

Question `amc_practice_amc10_mock_test_template:c2-084` (AMC 10, level 4)
Prompt: A triangle has medians of lengths 10, 17, and 21. What is the area of the triangle?
Choices: A 84, B 98, **C 112** (correct), D 126, E 168.
Core trick: the three medians form a triangle with 3/4 of the area; the 10-17-21 triangle has area 84, so 84 × 4/3 = 112.
`verify.py` asserts every number below (variant: 80). Line refs = `scene[i]`, 0-based.
Hook pattern: **trap-first**, as assigned. Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="You have got this!" />`.

Title + thumb pairs considered:
1. **"Triangle With Medians 10, 17, 21: Area? | AMC 10 Geometry" + "Think It's 84?"** (chosen)
2. "Medians Are Not Sides! | AMC 10 Triangle Area" + "Think It's 84?"
3. "10, 17, 21: Flip One Piece! | AMC 10 Geometry" + "Not 84?"
4. "Only the Medians? Find the Area! | AMC 10 Geometry" + "No Sides Given"
5. "Three Medians, One Hidden Triangle | AMC 10 Geometry" + "Build It!"
Chosen over #2: it carries the problem's numbers and the searched words "triangle medians area" without giving away the trap, which the thumb hints at.

## Global rules
- Never show 112, or 4/3, before `sol1-answer`: 4/3 on [1], 112 and the badge C on [2]. (Choices row excepted.)
- Never show 84 as the area of the original triangle. In `intro` it is a struck-out red "84"; next `sol1-height[3]`, always tagged "sides 10, 17, 21".
- Never show the 3/4 rule before `sol2-area[3]`, nor 1/3 of the area before `sol1-third[1]`.
- Never label a side of ABC with a length: none is given, and they are not whole numbers.
- No right-angle marks except at the foot of the height in `sol1-height`, `traps[3]` and `variant-sol`.
- Median colours everywhere, moved copies included: 10 = amber `#f59f0a`, 17 = violet `#7b61ff`, 21 = blue `#3c83f6`. Triangle outline ink, traps red `#ef4343`, answer green `#21c45d`.
- Lengths written on a full median sit beside it with a chip ("AD = 10"), so they are not read as the length of one part.
- KaTeX with `\dfrac`, ≥ 48 px; point letters ≥ 48 px, clear of the lines. Stage above y ≈ 860. `<Countdown seconds={5}>` on both pause cards.

## Figure (true to scale, y up, one unit = one length unit)
A (16.414, 9.111), B (0, 0), C (24.585, 0). Midpoints D (12.293, 0) of BC, E (20.500, 4.556) of AC, F (8.207, 4.556) of AB.
G (13.667, 3.037). P (10.919, −3.037) = G turned a half turn about D. H (32.793, 4.556). M (22.543, 2.278), on both AC and DH.
AD = 10, BE = 21, CF = 17 exactly. No two medians are perpendicular and no angle in the figure is within 5° of 90° (checked).
Best computed in code from the exact values, as verify.py's `build(10, 21, 17)`.
- Map A (all scenes to `sol1-scale`, and `sol1-answer`): screen = (80 + 40x, 600 − 40y). ABC spans x 80–1063, y 236–600; P is at (517, 721). Right panel x 1130–1880.
- Map B (`sol2-*`): screen = (80 + 34x, 640 − 34y). ABC spans x 80–916, H is at (1195, 485). Right panel x 1270–1880: short rows only.
- 10-17-21 triangle (`sol1-height`): base 21 along the bottom from (0, 0) to (21, 0), top (6, 8); left side 10, right side 17, foot of the height (6, 0). Screen = (120 + 44x, 640 − 44y).

## Scenes
- **intro**: frame 0 has ABC with its three coloured medians and chips 10, 17, 21. [0] big "84?" pops, then is struck in red. [1] the three sides of ABC flash with a red "not these!" while the median chips pulse. No point letters yet.
- **question**: full question card and choices A–E on the right from the scene's first frame, figure left. [0] name line, no wordmark. [1] sweep "medians of lengths 10, 17, 21"; [2] sweep "area".
- **asked**: [0] only median 10 is lit, with equal ticks on the two halves of BC; then the other two medians with ticks (one, two and three strokes per side). [1] medians pulse, sides get "?" chips, interior shades lightly: "area = ?".
- **try1**: pause card, question and figure visible.
- **sol1-center**: [0] letters pop: A, B, C, then D, E, F with the ticks. [1] G pops; on AD, AG and GD get "long" / "short". [2] draw DE, arrows on DE and AB, "DE = ½ AB". [3] shade triangles GDE and GAB in two tints; matching sides light in pairs: GD–GA, GE–GB. [4] AD as a bar of three equal parts: "long = 2/3", "short = 1/3".
- **sol1-third**: [0] shade GBC; dashed heights from A and from G to the line BC, the height from G one third as tall (3.037 against 9.111, no numbers). The foot of A's height is (16.414, 0), of G's (13.667, 0): dashed grey, clearly not medians. [1] "area of GBC = 1/3 of ABC".
- **sol1-flip** (the aha, one strong motion beat): [0] cut GBC along GD, leave GBD, ROTATE triangle GDC by 180° about D (a true rotation, not a mirror flip; a ghost stays behind). [1] C lands on B, G lands on P; labels B and P. [2] outline G-B-P bold, "still 1/3 of ABC". [3] BG blue, "2/3 of 21". [4] ghost GC and BP both violet, "2/3 of 17". [5] GD and DP both amber, "1/3 + 1/3 = 2/3", "2/3 of 10".
- **sol1-scale**: [0] triangle GBP beside an outline copy scaled by 3/2 in the right panel, sides 10, 17, 21; the arrow from big to small says "× 2/3". (Draw BOTH in the right panel at the same 20 px a unit, so the copy really looks 3/2 as big: sides 21 → 420 px and 14 → 280 px. Turn both, no mirroring, so side 21 is at the bottom, 10 on the left, 17 on the right.) [1] "2/3 × 2/3 = 4/9", "area of GBP = 4/9 of the big one".
- **sol1-height**: [0] 10-17-21 triangle, dashed height with "?". [1] slide in two right triangles, 6-8-10 (left) and 8-15-17 (right), drawn apart. [2] they join along the side 8; base "6 + 15 = 21". [3] "½ × 21 × 8 = 84", tag "sides 10, 17, 21".
- **sol1-answer**: figure back with GBP outlined. [0] "GBP = 4/9 of 84", "ABC = 3 × GBP". [1] "3 × 4/9 = 4/3". [2] "4/3 × 84 = 112", badge C, chime at the end of the line.
- **sol2-build** (map B, sol1 shading gone; start with ABC, D, E, F and medians, no G, no P): [0] small target sketch of the 10-17-21 triangle on the right. [1] FE drawn, arrows on FE and BC, "FE = ½ BC". [2] FE extends past E to H, equal ticks on FE and EH. [3] shade BDHE; BE slides parallel to itself onto DH, blue "21". [4] swap the shading to AFCH, its diagonals AC and FH with ticks; FC slides onto AH, violet "17". [5] AD amber "10"; outline A-D-H bold, "area 84".
- **sol2-area**: fade the slid copies. [0] shade DCHE lightly. [1] diagonals DH and CE cross at M, ticks; AC as four equal parts: AE = 2 of them, EM = 1. [2] shade ADC, "1/2", then ADM, "3/4 × 1/2 = 3/8", note "same height from D". [3] ticks DM = MH, shade AMH in a second tint, "3/8 + 3/8 = 6/8 = 3/4". [4] bar of four quarters, three filled = 84, each 28; the fourth fills: "4 × 28 = 112 ✓". [5] two pills: "remember 3/4 → build it" / "forgot it → flip a piece".
- **traps** (one card at a time on the right, small figure left): [0] A: "84 = area with SIDES 10, 17, 21", "= 3/4 of ours". [1] D: "84 × 3/2 = 126", 3/2 struck, "4/3". [2] on median AD: "long part × 3/2 = whole median", chip "length, not area". [3] E: "21 × 8 = 168", with "½" missing, in red, on the 10-17-21 triangle with its height 8. [4] B: "3/4 × 98 = 73.5 < 74", "not 84".
- **variant**: card with the question and three loose sticks 10, 13, 13. Do NOT join them into a triangle yet.
- **try2**: pause card, card and sticks visible.
- **variant-sol**: [0] sticks join: base (0, 0) to (10, 0), top (5, 12), sides 13; the height lands at (5, 0), "5 | 5". Screen about 40 px a unit. [1] "5, 12, 13", height 12. [2] "½ × 10 × 12 = 60", tag "3/4 of the area". [3] four-quarter bar: 20 each, "4 × 20 = 80", green badge, chime at the end of the line.
- **recap**: ABC with triangle ADH (map B). [0] "median triangle = 3/4 of the area". [1] "area = 4/3 × median triangle". [2] SignOff.

## Thumb (`ThumbFrame`, chip "AMC 10 Practice")
Hook "Think It's **84**?" (96 px, 84 in red). Figure big on the right: triangle ABC with its three thick coloured medians, labels 10, 17, 21. No point letters, no 112, no choices, no flipped piece.
