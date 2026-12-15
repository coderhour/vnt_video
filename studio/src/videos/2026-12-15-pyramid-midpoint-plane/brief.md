# Build brief: 2026-12-15-pyramid-midpoint-plane

AMC 10-style explainer, question `amc_practice_amc10_mock_test_template:c2-126` (difficulty 5). Answer **9/23**
(choice D, index 3). Variant (third point 1/4 of the way from A up to V) answer **1** (two equal halves).
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

Near-twin check: nearest by wording `2026-12-01-sphere-touches-cube-top` is a different problem (sphere through 3 cube
points). Same topic family (3D cuts) as `2026-11-30-eight-corner-cuts` and `2026-11-30-cube-diagonal-slice`: keep visuals
different (pyramid, not cube; no cube-corner imagery).

Bank prompt (verbatim on the question card): "A pyramid has square base \(ABCD\) and top point \(V\). A plane passes
through the midpoints of \(\overline{AB}\), \(\overline{BC}\) and \(\overline{VA}\), and cuts the pyramid into two pieces.
What is the ratio of the volume of the smaller piece to the volume of the larger piece?"
Choices (in this order): A `\dfrac{5}{27}`, B `\dfrac{7}{25}`, C `\dfrac{9}{32}`, D `\dfrac{9}{23}`, E `\dfrac{7}{9}`.

Hook pattern: **trap-first** with Jonah's 5/27 (choice A, not adjacent to the answer D). It rules out only A, makes no size
claim and names no method.

## Global rules
- **Full question card AND the choice row on screen by ~8 s**: the card (prompt + 5 chips) is fully up at the START of the
  `question` scene, before it is read.
- Never show 9/23, a ✓ on chip D, "23", "9 blocks", or the pentagon cut section before sol1-vol L9.
- Before the pause (intro, question, asked, try1): show ONLY the points M, N, K and a faint translucent triangle MNK.
  No Q, no T, no X/Y, no extended line, no full cut section, no lengths, no "32 blocks". (Q's spot would give away
  the 3/4; T is a discovery of sol2.)
- Never show the variant's answer 1 / "16 and 16" / "equal halves", or Q at the midpoint, before variant-answer L5
  (Q at the midpoint may appear from variant-answer L2, 18 from L2, 16 from L3).
- Shown == said: the numbers listed per line are the NEW numbers for that line; nothing else new appears.
- Every spoken result stays on screen ≥ 2 s. Math ≥ 48 px; fractions with `\dfrac` (never `\tfrac`); longest row ends
  before x ≈ 1880. Never write a chained false equation (write `32 × 9/8 × 3/4 = 27` as one row).
- Answer reveals (sol1-vol L9, variant-answer L5): chime at the END of the line.
- Colours: D-side piece primary `#0cc281` (tint), B-side piece secondary `#7b61ff` (tint), cut plane translucent amber,
  traps red `#ef4343`, correct `#21c45d`. Point labels (letters) 48 px.

## 3D figure (shared): right square pyramid, side 2, height 1.8, D in front
Projected vertices (from verify.py; reuse exactly):
A (616, 605), B (987, 524), C (1184, 675), D (813, 756), V (900, 295),
M (801, 565) mid AB, N (1085, 600) mid BC, K (758, 450) mid VA, T (1042, 485) mid VC,
Q (878, 410) on VD, 3/4 of the way from D, X (517, 529), Y (1369, 635).
B is the hidden back corner: edges BA, BC, BV dashed. X–M–N–Y are collinear (the floor line).
Cut section (after the pause only): pentagon M N T Q K. Extended triangle: X Y Q.
Scale the whole figure as needed (e.g. ×0.8 about (900, 520) when a text panel sits on the right), keep proportions.
In sol1/sol2 put the figure on the left ~55 % and equation rows on the right (x ≥ 1150).

## Flat face VAD (sol1-q, variant-answer)
D' (500, 760), A' (900, 760), X' (1100, 760) (base line extended: AX = half of AD), V' (700, 340),
K' (800, 550) mid V'A', W' (600, 550) mid V'D', Q' (650, 445) = 3/4 of the way from D' to V'. X'–K'–Q' collinear.
Variant: K2' (850, 655) at 1/4 up V'A' from A', W2' (550, 655) at 1/4 up V'D', Q2' = W' (600, 550) midpoint of V'D'.
X'–K2'–Q2' collinear. Draw this panel on the left (shift x by −100 if needed); the 3D figure shrinks to a thumbnail top-right.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the 3D pyramid (no cut yet) with M, N, K dots and a translucent amber triangle MNK; a red handwritten-style tag
"Jonah: 5/27" beside it. On "It's a trap!" the tag gets a red wobble/stamp "trap!". Numbers: 5/27.

### question, 6 lines
Figure shrinks left; full prompt card + choice row (A–E chips) on the right, all visible from L1.
- L1: highlight "square base ABCD", "top point V"; vertex labels pulse. Numbers: 10 (AMC 10-style only, in the card heading).
- L2: highlight the three midpoints in the prompt; the three dots pulse (no letters yet: M, N, K are named in `asked` L1).
- L3: highlight "smaller piece … larger piece".
- L4: chips A, B, C pulse as read. Numbers: 5/27, 7/25, 9/32.
- L5: chips D, E pulse. Numbers: 9/23, 7/9.
- L6 ("Hi, I'm Vantee."): nothing new.

### asked, 1 line
Labels M, N, K appear on the figure. Corner D gets a small green "D piece" tag, corner B a purple "B piece" tag (tags only,
no shading of the pieces, no cut section). Goal row: "smaller : larger = ?".

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`; figure (as in `asked`) + question card + chips visible.

### sol1-extend (chapter "Solution 1: Stretch the cut, then trim"), 3 lines
- L1: label "2" on sides AB and BC. Then the floor line through M, N draws out in both directions (dashed past the
  square). Numbers: 2.
- L2: labels MB = 1, BN = 1; a 45° mark at M. The line reaches X; label AX = 1. Numbers: 1, 45°, 1.
- L3: the line reaches Y; label CY = 1; brackets DX = 3, DY = 3 (row `DX = DY = 3`). Numbers: 1, 3.

### sol1-q, 5 lines
- L1: amber dot "Q?" slides into place on VD (only now). Numbers: none.
- L2: switch to the flat face VAD panel; draw line X'→K'→Q' in amber. Numbers: none.
- L3: draw K'W' parallel to A'D' (green); W' marked as midpoint of V'D' (tick marks); label K'W' = 1, A'D' = 2.
  Numbers: 1, 2 (AD = 2 is "half of AD" context).
- L4: shade triangles Q'K'W' (small) and Q'X'D' (big) in two tints; rows `KW : XD = 1 : 3` and `QW = \dfrac{1}{3} QD`.
  Numbers: 1, 3, 1/3.
- L5: rows `WD = \dfrac{2}{3} QD` and `WD = \dfrac{1}{2} VD`, then `QD = \dfrac{3}{4} VD` (green). Back on the 3D thumbnail,
  Q gets its final label. Numbers: 2/3, 1/2, 3/4.

### sol1-vol, 9 lines
Back to the big 3D figure (left), rows on the right.
- L1: a badge "whole pyramid = 32 blocks". Numbers: 32.
- L2: draw tetrahedron QXDY (green translucent, edges QX, QY, QD, XY); shade floor triangle XDY; row
  `\dfrac{1}{2} × 3 × 3 = \dfrac{9}{2}`. Numbers: 1/2, 3, 3, 9/2.
- L3: row `square = 4`; height marker on Q with `\dfrac{3}{4}` of V's height. Numbers: 4, 3/4.
- L4: row `\dfrac{9/2}{4} = \dfrac{9}{8}` (write as `\dfrac{9}{2} ÷ 4 = \dfrac{9}{8}`), then `32 × \dfrac{9}{8} × \dfrac{3}{4} = 27`.
  Note "volume = \dfrac{1}{3} × base × height" first. Numbers: 1/3, 32, 9/8, 3/4, 27.
- L5: the two corner tetrahedra flash red-orange: at X = K X A M (base X A M), at Y = T Y C N (T is NOT labelled yet; just
  the small shape). Row `base XAM = \dfrac{1}{2}`, height `\dfrac{1}{2}`. Numbers: 1/2, 1/2.
- L6: row `32 × \dfrac{1}{8} × \dfrac{1}{2} = 2`; the corner at Y gets a "2" tag. Numbers: 32, 1/8, 1/2, 2, 2.
- L7: rows `27 − 2 − 2 = 23` (green, D piece) and `32 − 23 = 9` (purple, B piece). The pentagon cut section M N T Q K now
  appears; the D piece tints green, the B piece purple. Numbers: 27, 2, 23, 32, 9.
- L8: row `smaller : larger = 9 : 23` is NOT shown yet (that would be the answer); show `\dfrac{\text{smaller}}{\text{larger}} = ?`.
- L9: `= \dfrac{9}{23}`; chip D turns green with ✓ (strong motion beat), chime at line end. Numbers: 9/23.

### sol2 (chapter "Solution 2: Split along the diagonal"), 8 lines
- L1: triangle V A C (dashed purple diagonal plane) appears; the pyramid splits slightly apart into front half VABC and
  back half VACD (exploded view, ~40 px), each tagged "16". Numbers: 16.
- L2: highlight MN and AC as parallel (arrow marks); point T appears on VC (tick marks: midpoint), K highlighted too.
  No numbers.
- L3: a side card: "Tip piece = product of the edge fractions" with a small tetra icon. No numbers.
- L4: front half: tip piece V B K T shaded; edge tags VK = 1/2, VT = 1/2, VB = 1; row `16 × \dfrac{1}{4} = 4`.
  Numbers: 16, 1/4, 4 (the 1/2 tags: "half of two edges").
- L5: the rest (B M N T K) shaded; split into two equal tetrahedra (diagonal MT across parallelogram MNTK); rows
  `T B M N = 2`, `2 + 2 = 4`, `4 + 4 = 8`. Numbers: 2, 8 (4 from L4).
- L6: back half: tip V K T Q shaded; edge tags 1/2, 1/2, 1/4. Numbers: 1/2, 1/2, 1/4.
- L7: rows `\dfrac{1}{2} × \dfrac{1}{2} × \dfrac{1}{4} = \dfrac{1}{16}`, `16 × \dfrac{1}{16} = 1`, `8 + 1 = 9`, `9 : 23`.
  Numbers: 16, 1/16, 1, 8, 9, 23.
- L8: "When to use it" pill: "cut parallel to a diagonal → split along that diagonal first". No numbers.

### traps (chapter "Common traps"), 4 lines
One red trap card per wrong choice, headed by its value; voiced card full opacity, others dimmed.
- L1 (5/27): tetrahedron 27 vs the rest 5 (corners not removed): `32 − 27 = 5`, `\dfrac{5}{27}`. Numbers: 27, 5, 5/27.
- L2 (7/25): `27 − 2 = 25`, `32 − 25 = 7`, `\dfrac{7}{25}`. Numbers: 25, 7, 7/25 (2 and 27 shown as working).
- L3 (9/32): `\dfrac{9}{32}` = small ÷ whole (bars: 9 vs 32, then 9 vs 23). Numbers: 9/32.
- L4 (7/9): flat face with Q at the midpoint (red, wrong), `32 × \dfrac{9}{8} × \dfrac{1}{2} = 18`, `18 − 2 − 2 = 14`,
  `32 − 14 = 18`, `\dfrac{14}{18} = \dfrac{7}{9}`; then the true Q (3/4 up, green) slides above it on "Q sits higher".
  Numbers: 7/9, 14, 18.

### variant (chapter "Your turn: a variant"), 2 lines
3D pyramid, M and N as before, the new third point on VA at 1/4 of the way up from A (projected K2 (687, 527)), translucent
triangle M N K2. Card: "Plane through the midpoints of AB, BC and the point 1/4 of the way from A to V. smaller : larger = ?".
Numbers: 1/4. No choices, no hints, no Q.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "The variant: the answer"), 5 lines
- L1: flat face (variant coords): X' unchanged (tag "DX = 3"); parallel line K2'W2' with `\dfrac{3}{4} × 2 = \dfrac{3}{2}`,
  row `\dfrac{3}{2} = \dfrac{1}{2} XD`. Numbers: 3, 3/2, 1/2 (3/4, 2 shown as working).
- L2: line X'→K2'→Q2' drawn; Q2' at the midpoint of V'D'. Rows `QW = \dfrac{1}{2} QD`, `QD = \dfrac{1}{2} VD`, then
  `32 × \dfrac{9}{8} × \dfrac{1}{2} = 18`. Numbers: 1/2, 32, 9/8, 18.
- L3: corners (3D: K2 (687, 527), T2 (1113, 580) at 1/4 up VC, Q2 (857, 525)): `32 × \dfrac{1}{8} × \dfrac{1}{4} = 1`;
  `18 − 1 − 1 = 16`. Numbers: 1, 1/4, 18, 16.
- L4: `32 − 16 = 16`, `\dfrac{\text{smaller}}{\text{larger}} = ?`. Numbers: 16.
- L5: `= 1`, green badge "equal halves", chime at line end. Numbers: 1.

### recap (chapter "Recap", hold 1.2), 2 lines
- L1: card "Stretch the cut into one simple tetrahedron, then trim the corners that poke out" with the 3D figure (QXDY
  green, two corners red). No numbers.
- L2: `<SignOff start={at(scene, 1, 0.1)} text="Slice with care, and see you at the next puzzle!" />`.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 10 Practice". Hook at 96 px: **"5/27? Look Again"** ("5/27?" in red). Figure: the 3D pyramid big, M, N, K dots
and the translucent amber triangle MNK only (no cut section, no Q, no tinted pieces). Never 9/23, no choice row.

## Titles (5 pairs; picked #1)
1. `A Plane Through 3 Midpoints Cuts a Pyramid | AMC 10 Geometry` (60) + "5/27? Look Again"  ← picked: has the
   searched words "plane", "cuts", "pyramid", "midpoints"; the thumb carries the trap.
2. `Pyramid Sliced Through 3 Midpoints | AMC 10 Geometry` (52) + "Smaller ÷ Larger?" (runner-up: no "plane", weaker query match)
3. `Slice a Pyramid at 3 Midpoints: What Ratio? | AMC 10 Geometry` (61, too long)
4. `One Plane, Two Pyramid Pieces: Ratio? | AMC 10 Geometry` (55) + "Jonah Says 5/27"
5. `Is This Pyramid Cut Really 5/27? | AMC 10 Geometry` (50) + "Two Pieces. Ratio?"
Query test: "AMC 10 pyramid volume problem", "plane cuts pyramid volume ratio": title + description line 1 have pyramid,
plane, cut, volume ratio.
