# Build brief: 2026-11-18-folded-square-paper

AMC 8-style explainer, question `amc_practice_amc8_geometry_template:c1-940` (difficulty 5). Answer **16, choice A**.
`narration.json` (49 lines, ~770 words, ~6:40) and `verify.py` are the contract: don't change maths or meaning (reword only for
TTS, and list every reworded line). `caption_digits` is on (number words become digits in captions).
Hook pattern: **trap-first** (32 is the trap; its story is told in traps L1: forgetting the one over two).
Line numbers below are 1-based within each scene. Frame px 1920×1080 (y down); keep the stage above y ≈ 860.

Choices (letters fixed, chips ≥ 56 px): A `16`, B `32`, C `36`, D `64`, E `72`.

## Coordinates (units; math y-up, convert y_screen = top + (H − y)·k)
Flat paper: square **A(0,0), B(12,0), C(12,12), D(0,12)**, centre **O(6,6)**. Diagonals AC (y = x) and BD (x + y = 12).
- Fold 1 is along **BD** (C lands on A) → triangle **ABD**. Fold 2 is along **AO** (part of AC; D lands on B) → triangle **ABO**.
- Folded triangle **ABO**: long side AB on y = 0 (length 12), right angle at O, legs OA = OB (half diagonals), base angles 45°.
- Cut in the folded triangle: the line **y = 4** (2 below O, 4 above AB). Inside the paper it runs **(4,4) → (8,4)** (length 4).
  The bank SVG (22 px/unit: triangle (0,0),(264,0),(132,−132)) draws the cut line from x = 44 to 220, i.e. 2 units PAST each
  leg. Keep that look (a scissor line longer than the paper is fine), but make the part inside the paper bold (error/accent colour) and
  the overhang thin/dashed, so nobody reads the cut as 8 long. Dashed height O(6,6) → (6,4), labelled `2`. Long side labelled `12`.
- Little triangle (snipped tip): O(6,6), (4,4), (8,4). Halves: O,(6,4),(4,4) and O,(6,4),(8,4), each with legs 2 and 2.
- Unfold 1 (reflect across y = x, flap OAB copies onto OAD; shape = triangle ABD): cut segments (4,4)→(8,4) and (4,4)→(4,8).
- Unfold 2 (reflect across x + y = 12; shape = full square): add (8,4)→(8,8) and (4,8)→(8,8).
- Inner square (the answer piece): **(4,4), (8,4), (8,8), (4,8)**, side 4. Frame = square minus it.
- Unfolding must be a real flap rotation (scaleX/3D flip about the fold line, or a mirrored copy sliding out of the fold); never show
  the cut segments in places they aren't (no smooth tween of the segments themselves).
- Suggested scale: 44 px/unit for the folded triangle (528 px long side); 40 px/unit for the full square (480 px).

## Colours (one meaning each)
paper = light cream/white with dark outline; fold lines = thin dashed grey; cut = secondary violet `#7b61ff` (red is reserved
for traps); small square / little triangle = primary green tint `#0cc281`; frame = neutral
grey tint; answer / correct = `#21c45d`; traps = `#ef4343`.

## Scenes (what must be drawn / highlighted, and every number the screen shows per line; shown == said)

**intro** (chapter "The question"; 1 line, 13 words, ≤ 8 s). Figure from frame 0: the flat square folding into the triangle is
too slow, so show the folded triangle ABO big and centred with the cut line; on "snip once" the cut line draws across.
On "Thirty-two" a red chip `32?` pops beside it with a small wobble/strike *only of a question mark tag*, not a full answer card.
Numbers: 32 only (no 12, no 2 labels needed yet; if the figure shows them that's OK since the question card follows at once, but no 16).

**question** (no chapter). Full question card up at the START of L1 (name line): figure left, text right (≥ 48 px):
"A 12 by 12 square of paper is folded in half along one diagonal, and then in half again along the other diagonal, to make the
triangle shown. Point O is the center of the square. A straight cut is made through all the layers, parallel to the long side and
2 from O. After unfolding, what is the area of the smaller piece?"
- L1 name line, no extra visual.
- L2 a small inset (top-left of figure area) plays the fold: square → fold along BD → triangle ABD. Mark "12 by 12". Numbers: 12, 12.
- L3 inset: ABD folds along AO → ABO (it lands on the main figure). Label O. Mark "other diagonal", "center". No numbers.
- L4 cut line draws; label `2` on the dashed height; Mark "parallel to the long side" and "2 from O". Numbers: 2.
- L5 choice row A–E. Numbers: 16, 32, 36, 64, 72. Choice row stays until try1 ends.

**asked** (no chapter). Question card shrinks to top.
- L1 right-angle box at O (pulse) with a tag "diagonals cross at a square corner". No numbers.
- L2 long side AB glows, label `12`, tag "edge of the paper". Numbers: 12.
- L3 tag "Area of smaller piece = ?". No numbers.

**try1** pause card `<Countdown seconds={5}>` (hold 5), question card + figure + choices visible.

**sol1** (chapter "Solution 1: unfold it"). Folded triangle left-centre; flat-square diagram right.
- L1 no numbers.
- L2 on the right, the full square with both diagonals; the four quarters OAB, OBC, OCD, ODA light up in turn (4 soft tints),
  tag "4 quarters", each tip on O. Numbers: 4.
- L3 each quarter's outer edge (a square side) highlights in its quarter's tint. No numbers.
- L4 in each quarter, its cut segment draws parallel to that side, 2 from O (the four sides of the inner square, each with a tiny
  `2` tick from O). Numbers: 2. (This is the "where it lands" preview; the next scene shows it by actually unfolding.)

**sol1-open** (no chapter). One big figure, centred.
- L1 start from folded ABO with the cut; flap rotates out about OA → triangle ABD; the cut is now an L: (4,4)→(8,4) + (4,4)→(4,8).
- L2 second flap about BD → full square; inner square (4,4)-(8,8) completes and fills green; the 4 small triangles of it flash
  along the diagonal fold lines (they're joined). No numbers.
- L3 from O, arrows to two opposite sides, each `2`; across bracket `2 + 2 = 4`. Numbers: 2, 2, 4.
- L4 frame fills grey; tags "small square" and "frame". No numbers.
- L5 `4 \times 4 = 16` → answer badge `16` + choice A chip success green; chime at the END of the line (strong motion beat). Numbers: 4, 4, 16, A.
- L6 `12 \times 12 = 144` with the outer square's sides labelled 12. Numbers: 12, 12, 144.
- L7 `144 - 16 = 128` on the frame; tag "16 < 128 ✓". Numbers: 144, 16, 128.

**sol2** (chapter "Solution 2: count the layers"). Folded triangle ABO big (44 px/unit), rows at right.
- L1 the little triangle O,(4,4),(8,4) fills green. No numbers.
- L2 at A (and B): ghost of the paper's square corner (right-angle box) with the diagonal AO splitting it; row `90^\circ \div 2 = 45^\circ`;
  base angles at A and B marked 45°. Numbers: 90, 2, 45.
- L3 the cut and AB both pulse (parallel arrows); the little triangle's corners at (4,4) and (8,4) get matching 45° marks. Numbers: 45.
- L4 dashed line O → (6,4) draws, splitting the little triangle in two. No numbers.
- L5 zoom one half: right-angle box at (6,4), 45° at (4,4), both legs labelled `2`. Numbers: 45, 2, 2.
- L6 rows `\text{base} = 2 + 2 = 4`, `\text{height} = 2`. Numbers: 2, 2, 4, 2.
- L7 row `\dfrac12 \times 4 \times 2 = 4`. Numbers: 1/2, 4, 2, 4.
- L8 layer counter as mini icons: one sheet `1` → after fold 1 `2` → after fold 2 `4` (stacked icons offset by a clear gap, not
  inset outlines). Numbers: 2, 4 (the `1` start icon is fine as an unspoken starting state; if you prefer strict shown==said, label it
  just "sheet").
- L9 row `4 \times 4 = 16` (layers × each), "16 again ✓", chime at end. Numbers: 4, 4, 16.
- L10 tip card: "one layer's area × number of layers". No numbers.

**traps** (chapter "Common traps"). One red card per choice (chip left, working right, mini figure).
- L1 card B: little triangle with a red full rectangle 4 × 2 around it (shows the missing half); row `4 \times 2 \times 4 = 32`
  with "forgot ½" tag. Numbers: 32, 1/2 (as "½" in the tag), 4, 2, 4. (Don't show the 8; the line doesn't say it.)
- L2 card C: the whole folded triangle shaded red, "before any cut". Numbers: 36.
- L3 height from O to AB dashed, labelled `6 = 12 ÷ 2`; row `\dfrac12 \times 12 \times 6 = 36`. Numbers: 6, 12, 1/2, 12, 6, 36.
- L4 card D: a red cut drawn 2 above AB (y = 2), with `2` measured from the long side, and `6 - 2 = 4` from O. Numbers: 64, 2, 6, 2, 4.
- L5 mini unfolded square with inner square (2,2)-(10,10) red, `4 + 4 = 8`, `8 \times 8 = 64`. Numbers: 4, 4, 8, 8, 8, 64.
- L6 card E: square split down the middle in half, red; `144 \div 2 = 72`, tag "cut splits it evenly?". Numbers: 72, 144.
- L7 habit card: "Where is each length measured from?" + "Keep the ½". Numbers: 1/2.

**variant** (chapter "Your turn: a bigger sheet"). Card (≥ 56 px): "A 16 by 16 square is folded the same way. The cut is parallel to
the long side, 3 from the long side. What is the area of the smaller piece?" Figure: folded triangle with long side `16`, cut drawn
with `3` measured UP from the long side (no `5`, no O-distance). Numbers: 16, 16 (L1), 3 (L2). No choices.

**try2** pause card `<Countdown seconds={5}>` (hold 5), variant card visible.

**variant-answer** (chapter "Sixteen by sixteen: the answer"). Folded triangle O(8,8), long side 0..16 on y = 0; cut at y = 3.
- L1 dashed O → long side `8 = 16 ÷ 2`; then `8 - 3 = 5` from O. Numbers: 16, 8, 8, 3, 5.
- L2 unfold (quick, both flaps) → inner square (3,3)-(13,13) green; `5 + 5 = 10`. Numbers: 5, 5, 10.
- L3 `10 \times 10 = 100`, answer badge success green, chime at END of line. Numbers: 10, 10, 100.
- L4 `16 \times 16 = 256`. Numbers: 16, 16, 256.
- L5 `256 - 100 = 156` on the frame, "100 < 156 ✓". Numbers: 256, 100, 156.

**recap** (chapter "Recap").
- L1 mini animation: two bits on either side of a dashed fold line open into one piece. No numbers.
- L2 rule card: folded triangle with a cut parallel to the long side at distance `d` from O → unfolded square of side `2d`. No numbers (letter d only).
- L3 `<SignOff start={at(scene, 2, 0.1)} text="Happy folding!" />`.

## Never on screen early
- 16 / the inner square's area only from sol1-open L5. The finished inner square outline may appear in sol1 L4 / sol1-open L2 but
  with no side length or area until L3 / L5.
- Variant answer 100 only from variant-answer L3; no 5 / 10 before variant-answer L1 / L2.
- No animation passing through a choice value.

## Thumb (`<slug>-thumb`, `ThumbFrame`)
Chip "AMC 8 Practice". Hook (96 px, red): **"The 32 Trap"** ("Think it's …" is already used on many videos). Figure: the folded triangle ABO big on the right with the violet cut
line and labels `12`, `2`, `O` (a faint ghost of the flat square behind it with its two dashed diagonals is optional). Never the inner
square, never 16, no choices, no captions.

## meta.json text
- **title** (65 chars): `Fold Twice, Snip Once: The 32 Trap | AMC 8 Geometry Paper Folding`
- **description**:
  ```
  Fold a 12 by 12 square along both diagonals, make one straight cut, and unfold. How big is the smaller piece?
  Free AMC 8 skill check: https://vantee.ai/math-coach

  AMC 8 practice problem on paper folding and area, solved by unfolding the cut and by counting layers. (Level 5 of 5)
  We open the paper step by step, check the answer a second way without unfolding, look at every wrong choice, and finish with a "your turn" on a 16 by 16 sheet.

  <chapter lines from tts.py>
  ```
- **pinned_comment**: `A 12 by 12 square of paper is folded in half along one diagonal, then in half again along the other. One straight cut through all the layers runs parallel to the long side, 2 from the center O. After unfolding, what is the area of the smaller piece? Comment your answer before you watch the solution!`
- `question_id`: `amc_practice_amc8_geometry_template:c1-940`, `created`: `2026-11-18`, `posts`: [].
