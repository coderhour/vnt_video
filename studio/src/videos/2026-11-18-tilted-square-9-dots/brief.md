# Build brief: 2026-11-18-tilted-square-9-dots

AMC 8-style explainer, question `amc_practice_amc8_geometry_template:c1-393` (difficulty 5). Answer **10, choice E**.
`narration.json` (49 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list it).
`caption_digits` is on. Line numbers below are 1-based within each scene. Hook pattern: **surprise** (every square with 9 inside and no side dots has the same area).
Keep the stage above y ≈ 860 (captions). The bank has **no SVG figure**: draw the dot paper yourself with `lib/grid.tsx`
(dot grid, self-drawing polygons, `boxSquare`). Closest reference builds: `2026-10-29-dot-grid-squares` (tilted squares in
upright boxes) and `2026-11-16-tilted-rectangles-grid`.

Choices (letters fixed): A 6, B 7, C 8, D 9, E 10.

## Coordinates
Dot coords `(c, r)`, c = 0…6 left→right, r = 0…6 **bottom→top** (maths style). 7×7 dots, **100 px spacing**:
`screen x = 220 + 100c`, `screen y = 780 − 100r` (grid spans x 220–820, y 180–780). Dots r = 9 px, `C.text` fill; "inside" dots
glow primary green `#0cc281` (r = 13); forbidden side dots red `#ef4343`. Right panel x 940–1860 for KaTeX rows (≥ 56 px,
`\dfrac`, every row ends before x ≈ 1880). "Up" = screen-up.

Shapes (all verified in `verify.py`; corners listed in order, 6 px strokes, light fill):
- **Q, the question square** (side "three across, one up"): (2,1) (5,2) (4,5) (1,4). Edge dots = only the 4 corners.
  Inside dots (9, a 3×3 block): c = 2,3,4 × r = 2,3,4. Its upright box: (1,1)–(5,5), 4×4.
  Corner triangles (legs 3 and 1, outside Q, inside the box): (1,1)(2,1)(1,4); (2,1)(5,1)(5,2); (5,2)(5,5)(4,5); (4,5)(1,5)(1,4).
- **Unit square** (upright 1×1): (2,2) (3,2) (3,3) (2,3). 0 inside.
- **Upright 2×2**: (2,2) (4,2) (4,4) (2,4). Side midpoints (3,2) (4,3) (3,4) (2,3) turn red; 1 inside dot (3,3) (don't stress it).
- **T11** ("one across, one up"): (3,2) (4,3) (3,4) (2,3). Inside: (3,3) → 1.
- **T21** ("two across, one up"): (3,1) (5,2) (4,4) (2,3). Inside: (3,2) (3,3) (4,2) (4,3) → 4.
- **T22** ("two across, two up", NOT allowed): (3,1) (5,3) (3,5) (1,3). Middle dot of the first side (4,2) turns red with a red ✗.
- **V, variant square** ("four across, two up"): (2,0) (6,2) (4,6) (0,4). Side middle dots (4,1) (5,4) (2,5) (1,2) (violet
  `#7b61ff`), 17 inside dots: (1,3) (1,4) (2,1) (2,2) (2,3) (2,4) (3,1) (3,2) (3,3) (3,4) (3,5) (4,2) (4,3) (4,4) (4,5) (5,2) (5,3).
  Its box (0,0)–(6,6), 6×6 (optional, not narrated).
Show each square by stepping corner to corner (self-drawing side by side), never a smooth tween through off-dot states.
Shown == said: every number in the voice is on screen on that line (listed per line below), and nothing else numeric appears.

## Scenes

**intro** (chapter "The question"), frame 0: the 7×7 dot paper with Q drawn and its 9 inside dots glowing green, a tag
"9 inside", the 4 corners ringed ("none on the sides").
- L1: on "ANY square" Q's mirror twin (4,1) (1,2) (2,5) (5,4) (same 9 inside dots) fades in as a violet dashed outline over Q;
  on "SAME area" a tag "same area?" with an "=" between two small Q / twin icons. No area value. Shown: 9. No other numbers.
  Hook pattern = surprise: every square that fits the clues has one area (paid off in sol2 L9).

**question** (no chapter): left = the dot paper with Q fading to a faint dashed "?" outline (the question doesn't give the shape);
right = question card.
- L1 card text "A square has its corners on dots. Dots are 1 unit apart." Tag "1" between two neighbouring dots. Shown: 1.
- L2 "No other dots on its sides. Exactly 9 dots inside." Shown: 9.
- L3 "What is its area?" + the choice row `A 6  B 7  C 8  D 9  E 10` (`Choices`). Shown: 6, 7, 8, 9, 10.
- L4 (name line) nothing new; question card stays.

**asked** (no chapter): Q back on the paper.
- L1 sweep along each side (Mark/highlight), the 4 corner dots pulse; label "dots only at the 4 corners". Shown: 4.
- L2 pills: "inside: 9" (green), "goal: area = ?" (violet). Shown: 9.

**try1** (pause, hold 5): `<Countdown seconds={5}>`, Q + the question card + choices still visible.

**sol1** (chapter "Solution 1: build the square"): clear the paper; build one square at a time in the same grid, leave the
previous one as a faint ghost, a counter on the right "inside: n".
- L1 empty paper. No numbers.
- L2 unit square; counter "inside: 0". Shown: 1 by 1 (label "1 × 1"), 0.
- L3 upright 2×2 square, its 4 side midpoints turn red, red ✗ "dots on sides". Then a curved arrow "tilt". No numbers needed
  (optional label "2 × 2").
- L4 T11, its side's steps drawn as a tiny "1 across, 1 up" staircase on the first side; (3,3) glows; "inside: 1". Shown: 1, 1, 1.
- L5 T21 with "2 across, 1 up" staircase; 4 dots glow; "inside: 4". Shown: 2, 1, 4.
- L6 T22 with "2 across, 2 up"; middle dot (4,2) red, red ✗. Shown: 2, 2.
- L7 Q with "3 across, 1 up" staircase on side (2,1)→(5,2); count the 9 inside dots one by one (1…9 ticking, pop per dot), then a
  green check "our square". Shown: 3, 1, 9 (the ticking counter ends on 9).

**sol1-area** (no chapter): Q stays.
- L1 the upright box (1,1)–(5,5) self-draws; bottom side split "3" + "1" (from (1,1) to (2,1) is 1, (2,1) to (5,1) is 3) and
  row `3 + 1 = 4`. Shown: 3, 1, 4.
- L2 row `4 \times 4 = 16`. Shown: 4, 4, 16.
- L3 the 4 corner triangles shade light red, one after another. Shown: "4" only as the count of shaded triangles (tag "×4").
- L4 one triangle enlarged/highlighted with legs "3" and "1"; row `\dfrac{3 \times 1}{2} = 1.5` (say "one and a half"; show
  `1\tfrac12` or 1.5). Shown: 3, 1, 1.5.
- L5 row `4 \times 1.5 = 6`, then `16 - 6 = 10`; badge **10 · Choice E** + chime at the END of the line. Shown: 4, 1.5, 6, 16, 6, 10.
- L6 highlight side (2,1)→(5,2) with legs 3 and 1 (right triangle (2,1)(5,1)(5,2)); row `\text{area} = \text{side} \times \text{side}
  = 3^2 + 1^2`. Shown: 3, 1.
- L7 row `= 9 + 1 = 10` ✓. Shown: 9, 1, 10.

**sol2** (chapter "Solution 2: Pick's rule"): right panel formula card, left the paper.
- L1 title "Pick's rule". No numbers.
- L2 formula `\text{Area} = \text{inside} + \dfrac{\text{edge}}{2} - 1` (keep it on screen for the rest of the scene). Shown: 2, 1.
- L3 unit square drawn small; its 4 corner dots ring blue (edge), label "inside 0, edge 4". Shown: 1 by 1, 0, 4.
- L4 row `0 + \dfrac{4}{2} - 1 = 1` ✓. Shown: 0, 4, 2, 1, 1.
- L5 back to Q: 9 inside dots green, 4 corner dots ringed blue, labels "inside 9", "edge 4". Shown: 9, 4.
- L6 row `9 + \dfrac{4}{2} - 1`, then `= 9 + 2 - 1 = 10`. Shown: 9, 4, 2, 1, 10.
- L7 zoom on one corner of Q: a small circle around the corner dot, the quarter inside the square (90° wedge) shaded; then all 4
  quarter-wedges slide together into one whole disk: `4 \times \tfrac14 = 1`. Shown: 4 (quarters), 1.
- L8 row `\dfrac{4}{2} = 2` vs `1`, then `2 - 1 = 1` "take one back" (this is the "− 1"; highlight the −1 in the formula).
  Shown: 4, 2, 1.
- L9 stamp "ANY such square → 10" (green). Shown: 10.
- L10 ("Use this way…") small icon pair "hard to measure / easy to count". No numbers.

**traps** (chapter "Common traps"): one red trap card per line, each with its (wrong) row; the true row `9 + 2 − 1 = 10` faint at top.
- L1 card "D 9": row `\text{area} = \text{inside} = 9` struck as a whole (strike the claim, not just the result). Shown: 9.
- L2 card "C 8": row `9 + \dfrac{0}{2} - 1 = 8` (arithmetic true; mark the **0** red: "edge = 0?"). Shown: 8, 9, 0, 2 (the half), 1, 8.
- L3 the 4 corners of Q pulse blue on the edge, the red 0 is replaced by a 4. Shown: 4 (label "4 corners").
- L4 card "B 7": row `9 - 2 = 7`, the "−" red (should be "+"). Shown: 9, 2, 7.
- L5 card "A 6": row `9 - 2 - 1 = 6`, the first "−" red. Shown: 9, 2, 1, 6.
- L6 habit card "Test on a 1 × 1 square first": the unit square icon with four small red ✗s (one per slip: D, C, B, A). No other
  numbers. Shown: 1 (in "1 × 1").

**variant** (chapter "Your turn: dots on the sides"): fresh paper, NO square drawn (don't reveal the shape before the pause).
- L1 card "Corners on dots. Exactly 1 more dot on each side." Shown: 1.
- L2 "17 dots inside. Area = ?" Shown: 17.

**try2** (pause, hold 5): `<Countdown seconds={5}>`, the variant card visible. Nothing that hints 20.

**variant-answer** (no chapter):
- L1 row `\text{edge} = 4 + 4 = 8` with labels "4 corners" + "4 side dots" (small icon of a square with corner + mid dots).
  Shown: 4, 4, 8.
- L2 row `17 + \dfrac{8}{2} - 1`. Shown: 17, 8, 1.
- L3 row `= 17 + 4 - 1 = 20`; badge **20** + chime at the END of the line. Shown: 17, 4, 1, 20.
- L4 draw V on the paper, stepping corner to corner, side middle dots in violet, 17 inside dots glow; staircase "4 across, 2 up"
  on side (2,0)→(6,2), middle dot (4,1). Shown: 4, 2.
- L5 right triangle (2,0)(6,0)(6,2) with legs 4 and 2; row `4^2 + 2^2 = 16 + 4 = 20` ✓. Shown: 4, 2, 16, 4, 20.

**recap** (chapter "Recap"):
- L1 card "Straight sides, corners on dots:" `\text{Area} = \text{inside} + \dfrac{\text{edge}}{2} - 1` with a Q icon. Shown: 2, 1.
- L2 Q's 4 corners ring blue, tag "corners = edge dots". No other numbers.
- L3 `<SignOff start={at(scene, 2, 0.1)} text="Test Pick's rule yourself!" />`.

## Thumb (`Thumb` export, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook 96 px: **"9 Dots Inside. Area?"**. Figure: Q on dot paper, big, the 9 inside dots glowing green.
No box, no triangles, no numbers besides the hook's 9, no answer, no choices, no captions.

## meta.json (step 7)
- **title**: `9 Dots Inside, but the Area Isn't 9 | AMC 8 Geometry` (52 chars)
- **description**:
```
A square has its corners on dots, no other dots on its sides, and exactly 9 dots inside. What is its area?
Free AMC 8 skill check: https://vantee.ai/math-coach

AMC 8 practice problem on the area of a tilted square on dot paper, solved with an enclosing box, the Pythagorean theorem and Pick's rule (Level 5 of 5).
```
  (then 2–3 kid-friendly lines + the chapter lines from tts.py; must not give 10 or "inside + half the edge − 1").
- **pinned_comment**: `A square has its corners on dot paper, no other dots on its sides, and exactly 9 dots inside. What is its area? Comment your answer before you watch the solution!`
- `question_id`: `amc_practice_amc8_geometry_template:c1-393`, `created`: `2026-11-18`.
