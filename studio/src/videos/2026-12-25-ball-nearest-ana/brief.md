# Builder brief: 2026-12-25-ball-nearest-ana

Question `amc_practice_amc10_counting_template:c1-926` (AMC 10, level 4, bank figure: the square with A, B, C, D, M and "4").
Prompt: Ana, Ben and Cal stand in square field \(ABCD\) with side length \(4\): Ana at corner \(A\), Ben at corner \(B\), and Cal at \(M\), the midpoint of side \(CD\), as shown. A ball lands at a random point in the field. What is the probability that the ball is closer to Ana than to Ben and also closer to Ana than to Cal?
Choices (A) 3/16 (B) 1/4 (C) 5/16 (D) 1/3 (E) 3/8. Answer **B, 1/4**. Variant: Cal at corner C → **3/8**.
Core trick: two creases (perpendicular bisectors) cut the square; the A-M crease passes through the center of the left half, so a half turn swaps Ana's and Cal's pieces.
`verify.py` asserts every number below. `caption_digits: true`, with `captions` overrides. Line numbers are 0-based (L0 = first line of the scene).
Hook pattern: **real-world setup** (as assigned). Sign-off: `SignOff text="See you at the next one!"` on recap L2.
Related, not duplicates: `2026-12-14-closer-to-center` (AMC 8: center against five rivals, corner triangles cut off) and `2026-12-15-closest-corner` (13-14-15 triangle, circumcenter). New here: the slanted
crease found from "1 across, 2 up", and the half-turn solution.

## Packaging
Title: "3 Friends, 1 Ball: Is Ana Closest? | AMC 10 Probability" (55). Thumb hook: **"Who gets it?"**
Pairs considered: (1) chosen; (2) "1/4 or 1/3? Where Will the Ball Land? | AMC 10 Probability" / "Fair shares?" (runner-up); (3) "Can Ana Beat Ben AND Cal? | AMC 10 Probability" / "Whose ball?";
(4) "The Fold Trick for Closest-Point Problems | AMC 10" / "One crease"; (5) "It Looks Like Equal Shares: Is It? | AMC 10 Probability" / "Split 3 ways?".
(1) beat (2): people and a ball are a picture anyone gets at once, and (2) puts the answer in the title.
**Thumb** (`ThumbFrame`, chip "AMC 10 Practice"): lines "Who", "gets it?" at 96 px, "it?" in `#ef4343`. Figure, big: the plain light green square, three people pins (purple Ana bottom left, blue Ben bottom right,
orange Cal top middle) and one red ball at (2.1, 1.6) with a short drop trail. No creases, no shading, no distances, no numbers, no choice row. (That spot is almost the same distance, about 2.5, from all three, so it gives nothing away.)

## Global rules
- Never show 1/4 or 4/16 as a result before sol1-area L5 (chime at the END of that line); the choice row on the question card is the only exception. Never show the variant's 3/8 before var-sol L4.
- No crease, center dot or shaded piece before sol1-ben. Don't show the left half as a rectangle with Ana and Cal at its opposite corners before sol2-spin L1.
- Creases are dashed lines; draw them only INSIDE the square. The A-to-M joining line is solid and thin, so it is never mistaken for a crease.
- Colours: Ana / her piece `#7b61ff` (fill 25%), Ben `#3c9cf6`, Cal `#f59e0b`, field light green tint, creases `#333333`, result `#0cc281`, trap / wrong `#ef4343`.
- y grows UP in the figure, equal x and y scale. Stage above y ≈ 860, math ≥ 48 px, rows end before x ≈ 1880. All fractions `\dfrac`.
- Say and show "crease"; the tag "perpendicular bisector" may appear once, small but ≥ 48 px, on sol1-cal L1.

## Figure (same in every scene)
`X = 190 + 135·x`, `Y = 780 − 135·y`. A (190, 780), B (730, 780), C (730, 240), D (190, 240), M (460, 240). Equations go in the right panel, X 860–1860.
Labels: A and B below their corners, C and D above theirs, M above the top side with Cal; "4" centred below side AB. Names next to the pins, outside the square.
Crease 1 (Ana-Ben): x = 2, (460, 780) → (460, 240). It ends exactly at M: that is true, not a drawing slip.
Joining line A→M: (190, 780) → (460, 240). Its middle P = (1, 2) → (325, 510).
Crease 2 (Ana-Cal): through P, 1 down for every 2 across. Ends (0, 2.5) → (190, 442.5) and (4, 0.5) → (730, 712.5); it crosses crease 1 at (2, 1.5) → (460, 577.5).
Right-angle mark at P between A→M and crease 2. Crease 2 is NOT the line to a corner and not at 45°.
Ana's piece: (0,0), (2,0), (2,1.5), (0,2.5) → (190,780), (460,780), (460,577.5), (190,442.5). Cal's part of the left half: (0,2.5), (2,1.5), (2,4), (0,4).
Ben-Cal crease (only for traps L3): mirror of crease 2, from (2, 1.5) to (4, 2.5) → (460, 577.5) to (730, 442.5).
Variant: Cal at C (730, 240). Crease D→B: (190, 240) → (730, 780). Ana's piece: (0,0), (2,0), (2,2), (0,4) → (190,780), (460,780), (460,510), (190,240).

## Scenes
**intro** (≤ 8 s): L0: the field with three people pins from frame 0; a ball falls in with a shadow and bounces at (2.1, 1.6). L1: Ana's pin pulses, big "?" over the ball.

**question**: the full prompt text on a card from the scene start, choice row under it, figure beside it. L0: the sides draw, "4". L1: Ana, Ben, Cal pins light one by one; tick marks on DM and MC. L2: ball drops at a
random-looking point. L3: underline "closer to Ana than to Ben" and "closer to Ana than to Cal". L4: choices light one by one. L5: small name tag only.

**asked**: L0: two race cards "Ana vs Ben", "Ana vs Cal". L1: underline "both"; row `\text{probability} = \dfrac{\text{Ana's area}}{\text{field area}}`.

**try1**: PauseCard, question visible, `Countdown seconds={5}`.

**sol1-ben**: L0: the left half folds over the right half (A lands on B). Unfold. L1: crease 1 dashed; a test dot on it at (2, 3) with two equal segments to A and B. L2: tag "Ana closer" left, "Ben closer" right.
L3: left half stays tinted purple, right half greys out.

**sol1-cal** (left half tinted): L0: joining line A→M, a small arrow A to M ("fold A onto M"). L1: P pops at the middle, crease 2 draws through it across the whole square, right-angle mark, tag "perpendicular bisector".
L2: stair from A to M "2 across, 4 up"; then stair A to P "1 across, 2 up". L3: a copy of the A→P arrow turns a quarter turn clockwise about P and lies on the crease: "2 across, 1 down" (from P to (3, 1), px (595, 645)).
L4: one small step under the crease, "1 across, ½ down"; tag "height 2" at P.

**sol1-ends**: L0: dot at (0, 2.5), tag `2\tfrac12`; dot at (2, 1.5), tag `1\tfrac12`; rows `2 + \dfrac12 = 2\dfrac12`, `2 - \dfrac12 = 1\dfrac12`. L1: segment A to (0, 2.5) glows, `2\dfrac12`.
L2: right triangle (0, 2.5), (0, 4), (2, 4): legs `1\dfrac12` and `2`, hypotenuse to M; row `2^2 + 1.5^2 = 6.25 = 2.5^2`; check mark "tie".

**sol1-area**: L0: arrows into the lower side of crease 2, then the left side of crease 1. L1: the trapezoid fills purple. L2: width 2 along the bottom, left side `2\dfrac12`, right side `1\dfrac12`.
L3: row `\dfrac{2\frac12 + 1\frac12}{2} = 2`, then `2 \times 2 = 4`; a level line at height 2 through P: the tip above it turns about P into the gap below it, making a 2 by 2 square.
L4: row `4 \times 4 = 16`. L5: row `\dfrac{4}{16} = \dfrac14`, Answer badge "B) 1/4", chime at the end.

**sol2-spin**: L0: right half fades; left half alone. L1: Ana at (0, 0) and Cal at (2, 4) ring, tag "opposite corners". L2: a pin at P; L2 end to L3: the whole rectangle with both coloured pieces (Ana purple, Cal orange) and a
faint fixed outline under it turns 180° about P. L3: it lands on the outline, purple on top now; the names swapped.

**sol2-half**: L0: replay the last part of the spin with crease 2 and the pin glowing; the crease lands on itself, purple lands on orange. L1: the two pieces side by side with "=" between them, tag "Ana = half of the left half". L2: row `\dfrac12 \times \dfrac12 = \dfrac14`, green check, chime at the end.
L3: two cards: "Opposite corners of a rectangle: spin" / "Anything else: fold and measure".

**traps** (choice row on top, current one lit; sums in red): L0 E: only crease 2, everything below it red-tinted, Ben greyed with "?". L1: heights `2\dfrac12` and `\dfrac12`, average `1\dfrac12`, row `4 \times 1\dfrac12 = 6`, `\dfrac{6}{16} = \dfrac38`.
L2 D: `\dfrac13 + \dfrac13 + \dfrac13`, crossed out. L3: the true map with three colours: Ana's piece `\dfrac14`, its mirror for Ben (2,0), (4,0), (4,2.5), (2,1.5) `\dfrac14`, and Cal's (0,4), (4,4), (4,2.5), (2,1.5), (0,2.5) `\dfrac12`.
L4 C: 2 by 2½ rectangle over Ana's piece, the extra corner red; `2 \times 2\dfrac12 = 5`, `\dfrac{5}{16}`. L5 A: 2 by 1½ rectangle, the missing tip red; `2 \times 1\dfrac12 = 3`, `\dfrac{3}{16}`. L6: the slanted edge glows, average height 2.

**variant**: L0: Cal's pin slides from M to C along the top side. L1: card "What is the probability that the ball is closer to Ana than to Ben and also closer to Ana than to Cal?" with the new figure (no creases).
**try2**: PauseCard, 5 s, card visible.

**var-sol**: L0: crease 1, left half tinted. L1: crease D→B, faint joining line A→C crossing it at a right angle in the center. L2: Ana's piece fills; sides "4" and "2". L3: row `\dfrac{4 + 2}{2} = 3`, then `3 \times 2 = 6`.
L4: row `\dfrac{6}{16} = \dfrac38`, Answer badge "3/8", chime at the end. L5: left half outlined, corner C ringed outside it, small crossed-out spin icon.

**recap**: L0: original figure, both creases draw again, Ana's piece fills. L1: row `\dfrac{\text{piece}}{\text{whole}}`. L2: SignOff card from `at(scene, 2, 0.1)`.

meta.json: replace the "CHAPTERS" line with the chapter list from `tts.py`.
