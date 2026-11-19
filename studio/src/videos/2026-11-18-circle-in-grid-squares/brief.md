# Build brief: 2026-11-18-circle-in-grid-squares

AMC 8-style explainer, question `amc_practice_amc8_geometry_template:c1-815` (difficulty 5). Answer **32, choice B**.
Variant answer **16**: the variant's count is first shown at `variant-answer` L4 ("20 not inside" only on L5). The earlier r² = 16 of the main question is unrelated and fine.
`narration.json` (47 lines) and `verify.py` are the contract. Don't change the maths or the meaning. Reword a line only for TTS,
and list every reworded line. `caption_digits` is on (captions show digits; the voice reads words), with `captions` overrides in `narration.json` for lone "one" and "squared" lines. Keep them.
Line numbers are 1-based within each scene. Coordinates are px on the 1920x1080 frame (y down). Keep the stage above y ~ 860.
Hook pattern: **which is bigger / guess first** ("more squares inside, or not?"). Payoff in `sol1-count` L5: it's a tie, 32 vs 32.

Choices (letters fixed): **A 28, B 32, C 36, D 52, E 60**.
Question card text: "A circle is drawn in an 8 by 8 grid of unit squares, touching all four sides of the grid.
How many of the 64 small squares lie completely inside the circle?"

## The figure (base = the bank's SVG: 8x8 grid, circle touching all four sides)
Maths coords (unit = 1, y UP): circle center O = (0,0), radius 4, grid from -4 to 4 both ways. A unit square is named by its cells.
Frame layout, **80 px per unit**, figure on the LEFT:
- O = (540, 480). **Px = 540 + 80·x, Py = 480 − 80·y.** Grid outline 220..860 x 160..800, circle r = 320 px.
- Grid lines thin `#333333` 1.5 px, outer square 3 px, circle 4 px primary `#0cc281`. Center dot O small (r 6) only from sol1 L2 on.
- Right panel (x ~ 940–1880) holds rows / sums, one idea per row, KaTeX ≥ 48 px.
- "Far corner" of a square in the upper-right quarter = its top-right corner (maths). For other quarters it is the corner away from O.
- **Upper-right quarter** = x 0..4, y 0..4 = px x 540..860, y 160..480. Most sol1 work happens here; zoom is optional but if you
  zoom (e.g. 2x on the quarter), keep the dot-from-O distances honest and the "across / up" labels matching.

### Colors (one meaning each, whole video; fills at ~35%)
- **completely inside** = success `#21c45d` fill.
- **cut by the circle** (partly in) = amber `#f59e0b` fill.
- **fully outside** = grey `#9ca3af` fill.
- far-corner dots: green dot = inside (sum ≤ 16), red `#ef4343` dot = outside (sum > 16). Legs "across" / "up" as dashed `#7b61ff` lines.
- Answer = `#21c45d`. Trap cards = `#ef4343` border + ✗. Text `#333333`.
- Never stack more than two tints on one cell.

### Key cell sets (maths coords of the far corner (a,b) in the upper-right quarter; a,b = 1..4; sum = a² + b²)
```
b\a   1    2    3    4
 4   17   20   25   32     -> row of 0 inside
 3   10   13   18   25     -> 2 inside (a = 1, 2)
 2    5    8   13   20     -> 3 inside (a = 1, 2, 3)
 1    2    5   10   17     -> 3 inside (a = 1, 2, 3)
```
Inside (sum ≤ 16): 8 cells per quarter. Mirror into the 4 quarters for 32. Grid rows top to bottom: **0, 4, 6, 6, 6, 6, 4, 0**.
Cut squares: 28 total (7 per quarter: the 8 cells with sum > 16 minus the corner cell (4,4)). Fully outside: only the 4 grid-corner cells.
No corner lies exactly ON the circle (verify.py checks), so "completely inside" is never ambiguous.

## Scenes

**intro** (chapter "The question"; 1 line, figure on screen from frame 0)
- L1 the figure big and plain. Two big pill buttons (line: "...or not? Pick a side.") appear to the right: "inside" (green outline) and "not inside" (grey outline),
  with a "?" between them / a balance-scale icon. "64 squares" chip above. Shown: 64. Do NOT shade any cells yet (no counts).

**question** (no chapter) — full question card must be up by ~8 s (start of L1 at latest; poster time ~1 s into L3).
- L1 question card on the right; the grid gets side tags "8" under the bottom edge and "8" beside the left edge. Shown: 8.
- L2 the four touch points (0,4), (4,0), (0,−4), (−4,0) = px (540,160), (860,480), (540,800), (220,480) pop with small dots.
- L3 Mark-sweep "completely inside" on the card; "64" appears in the card text. Shown: 64.
- L4 choices row A–E: 28, 32, 36, 52, 60 (KaTeX ≥ 48 px).
- L5 name line, nothing new.

**asked** (no chapter)
- L1 one example green cell fully inside, e.g. far corner (1,1) = cell px x 540..620, y 400..480. Tag "in ✓".
- L2 one amber cut cell that is nearly all inside, e.g. far corner (4,1) = cell px x 780..860, y 400..480 (circle clips its top-right
  corner). Tag "cut ✗". A tiny zoom bubble on its corner showing the bit outside is nice.
- L3 a diameter from (220,480) to (860,480) labelled "8", then a radius O → (860,480) labelled "r = 4" (r = 8 ÷ 2). Shown: 8, 4.

**try1** pause card `<Countdown seconds={5}>`, question + figure + choices visible. No answer.

**sol1** (chapter "Solution 1: test the far corners")
- L1 the 4 quarters get thin dividing lines through O (x = 0 and y = 0); the upper-right quarter glows, the other three dim to 40%.
- L2 O dot + label "center"; quarter tag "4 × 4". Shown: 4, 4.
- L3 pick the cell x 1..2, y 2..3 (px x 620..700, y 240..320; far corner (2,3) = px (700, 240)).
  Animate: from O, a faint line to each of the 4 corners of that cell; the far corner (700, 240) line is longest and highlighted.
  Text "far corner = farthest point". Shown: no numbers.
- L4 row "far corner inside ⇒ whole square inside" (with a small circle-and-square icon). Shown: none.
- L5 same cell: dashed legs from O: across 2 (O → (700,480)) labelled "2", up 3 ((700,480) → (700,240)) labelled "3". Shown: 2, 3.
- L6 row `d^2 = 2^2 + 3^2 = 4 + 9 = 13`; the dashed hypotenuse O → (700,240) labelled "d". Shown: 2, 3, 4, 9, 13.
- L7 row `r^2 = 4 \times 4 = 16`, then `13 \le 16` and the far-corner dot turns green, the cell fills green "in ✓". Shown: 4, 16, 13.

**sol1-count** (no chapter)
- L1 cell with far corner (3,3) (px x 700..780, y 240..320): legs "3", "3"; row `3^2 + 3^2 = 9 + 9 = 18 > 16`; dot red, cell amber "out ✗".
  Shown: 3, 3, 9, 18, 16.
- L2 sweep all 16 far corners of the quarter, row by row from the row next to O upward: each corner dot shows its sum (2, 5, 10, 17 /
  5, 8, 13, 20 / 10, 13, 18, 25) and turns green or red; inside cells fill green as they pass. Row-count chips at the right end of
  each quarter row: "3", "3", "2". Sums are small labels (≥ 36 px is OK for the 16 corner sums if 48 doesn't fit; the chips and
  rows stay ≥ 48). Shown: 3, 3, 2 (+ the corner sums).
- L3 top quarter row (y 3..4): sums 17, 20, 25, 32 appear red, chip "0"; highlight the 17 corner (1,4) = px (620,160) with
  "17 > 16". Shown: 0, 17, 16.
- L4 row `3 + 3 + 2 = 8`; then the green quarter pattern copies into the other three quarters one by one (rotate/mirror, ×4 counter
  "×1 … ×4"); row `8 \times 4 = 32`. Answer badge **B · 32** + chime at the END of the line (strong motion beat #1).
  Don't show "32" before the word "thirty-two". Shown: 3, 3, 2, 8, 4, 32, B.
- L5 hook payoff: the intro's two pills come back: "inside 32" (green) vs "not inside 64 − 32 = 32" (all non-green cells tint grey),
  balance icon levels out, big "TIE!". Shown: 64, 32, 32.

**sol2** (chapter "Solution 2: slice into rows"; clear the fills, full grid, all 8 rows)
- L1 the 8 grid rows get faint alternating stripes. A count column appears at the right of the grid (x ~ 900), one slot per row.
- L2 top row (y 3..4) highlights; its top edge labelled "4 up"; corner (1,4) px (620,160) dot red "1² + 4² = 17". Count slot "0".
  Shown: 4, 17, 0. (The circle DOES cross this row; the point is no square fits whole.)
- L3 second row (y 2..3); bracket "3 up" from O's level to the row's top edge (y = 3, px 240). Shown: 3.
- L4 corner (2,3) px (700,240) "13" green, corner (3,3) px (780,240) "18" red; the 2 cells x 0..2 and their mirror x −2..0 fill
  green (2 each side), slot "4". Across-labels 2 and 3 on the legs. Shown: 2, 13, 3, 18, 2, 4.
- L5 third row (y 1..2), top edges "2 up": corner (3,2) px (780,320) "13" green, (4,2) px (860,320) "20" red; 3 each side fill, slot "6".
  Shown: 2, 3, 13, 4, 20, 6.
- L6 fourth row (y 0..1), top edges "1 up": corner (3,1) px (780,400) "10" green, (4,1) px (860,400) "17" red; slot "6".
  Shown: 1, 3, 10, 4, 17, 6. (Spoken "three across" / "four across" = the 3 and 4 shown as across-labels on the legs.)
- L7 bottom half fills as the mirror image (flip animation about y = 0); count column reads 0, 4, 6, 6, 6, 6, 4, 0; row
  `0 + 4 + 6 + 6 + 6 + 6 + 4 + 0 = 32`. Shown: all those + 32. (After the reveal, fine.)
- L8 small tag "rows → staircase" with the green region's stepped outline traced. Shown: none.

**traps** (chapter "Common traps"; one red-bordered card per choice on the right, the grid on the left re-shaded per card)
- L1 card **A 28**: all 28 cut cells amber, the 32 inside cells faint green. The amber cells appear one quarter at a time with
  a "7" chip per quarter, then row `7 \times 4 = 28`. Text "cut through → pokes out ✗". Shown: 28, 7, 4.
- L2 card **C 36**: the middle 6x6 block outlined (cells x −3..3, y −3..3 = px 300..780 x 240..720); row `6 \times 6 = 36`. Shown: 6, 6, 36.
- L3 the block's 4 corner cells (far corners (±3,±3)) flash red with "3² + 3² = 18 > 16". Shown: 3, 3, 18, 16.
- L4 card **D 52**: dots at each cell's CENTER, green where the center is inside; the 52 such cells shaded; the extra ones
  (beyond the 32; don't label their count) amber with one example far corner red, e.g. cell x 3..4, y 0..1: center (3.5, 0.5) inside, far corner (4,1) outside.
  Shown: 52 (example: "center in, corner out" text, no new numbers needed).
- L5 card **E 60**: every cell with any part inside shaded (green + amber); the 4 grid-corner cells grey; row `64 - 4 = 60`. Shown: 64, 4, 60.
- L6 habit card: "Completely inside? Test the FAR corner." with the far-corner icon.

**variant** (chapter "Your turn: a smaller grid")
- L1 new figure: 6x6 grid, circle touching all four sides (same center, 80 px/unit: grid 300..780 x 240..720, r = 240). Tag "6 × 6".
  Shown: 6.
- L2 prompt card "How many of the 36 squares are completely inside? Tie again?" with the two pills (inside / not inside). Shown: 36.
  No 16, no 20.

**try2** pause card `<Countdown seconds={5}>`, variant figure + prompt visible.

**variant-answer** (no chapter)
- L1 radius "3" (6 ÷ 2) and row `r^2 = 3^2 = 9`. Shown: 6, 3, 9.
- L2 upper-right quarter (3x3) glows; far corner (2,2) legs "2", "2"; row `2^2 + 2^2 = 4 + 4 = 8 < 9`, dot green. Shown: 2, 2, 4, 8, 9.
- L3 far corner (1,3) legs "1", "3"; row `1^2 + 3^2 = 1 + 9 = 10 > 9`, red; the cells with far corners (1,3), (2,3), (3,1), (3,2), (3,3) grey "out",
  the 2x2 block (far corners a, b ≤ 2) fills green, tag "2 × 2". Shown: 1, 3, 1, 9, 10, 2, 2.
- L4 row `2 \times 2 = 4` per quarter; copy into 4 quarters; row `4 \times 4 = 16`; badge **16** + chime at END of line. Shown: 2, 2, 4, 4, 4, 16.
- L5 pills: "inside 16" vs "not inside 36 − 16 = 20"; scale tips toward "not inside", tag "no tie". Shown: 36, 16, 20.

**recap** (chapter "Recap")
- L1 card: a square + circle icon with the far corner dot: "Completely inside ⇔ corner farthest from the center is inside".
- L2 card: the 8x8 figure with one green quarter and "×4": "Matching parts: count one, multiply". Shown: 4 (the ×4).
- L3 `<SignOff start={at(scene, 2, 0.1)} text="Go draw a circle!" />`.

## Thumb (`Thumb` export, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook 96 px: **"Inside or Out?"** (or "More Inside the Circle?"). Figure: the 8x8 grid with the circle, big,
NO shaded cells (no answer, no counts), maybe a "?" on the center. No choices, no captions.

## meta.json (step 7)
- **title**: `More Squares Inside the Circle, or Out? | AMC 8 Geometry` (57 chars)
- **description**:
```
A circle touches all four sides of an 8 by 8 grid. How many of the 64 small squares lie completely inside it?
Free AMC 8 skill check: https://vantee.ai/math-coach

AMC 8 practice problem on a circle inside a square grid, solved with symmetry, the Pythagorean theorem and counting by rows (Level 5 of 5).
```
  (then 2–3 kid-friendly lines + the chapter lines from tts.py; must not give 32 or the "tie").
- **pinned_comment**: `A circle touches all four sides of an 8 by 8 grid. How many of the 64 small squares are completely inside the circle? Comment your answer before you watch the solution!`
- `question_id`: `amc_practice_amc8_geometry_template:c1-815`, `created`: `2026-11-18`.
