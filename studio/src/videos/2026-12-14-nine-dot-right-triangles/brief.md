# Build brief: 2026-12-14-nine-dot-right-triangles

App-first AMC 8-style explainer, question `amc_practice_amc8_counting_template:c1-570` (difficulty 5). Answer **44**
(third choice, **C**, `correct_index` 2). Variant (3×3 grid with the center dot removed, 8 dots) answer **28**.
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

**Near-twins (keep visuals different, space them when publishing):** `2026-11-19-isosceles-right-9-dots` (same 9 dots,
equal-leg right triangles only; 44 is a choice there too), `2026-12-14-tic-tac-toe-triangles` (same 9 dots, area 1, this
batch), `2026-11-17-right-triangles-two-rows` / `2026-11-29-eight-dot-right-triangles` (right triangles on 2 rows of dots),
`2026-12-14-twelve-gon-right-triangles`. Not twins: different grid / different condition. Here the look is: legs colored by
TYPE (upright legs teal `#0cc281`, slanted legs purple `#7b61ff`), and solution 2 shows rectangles, not triangles.

Bank prompt (verbatim on the question card): "The figure shows 9 points in a 3 by 3 square grid. How many right triangles
have all three vertices among these points?"
Choices (in this order): A 36, B 40, C 44, D 48, E 52.

Hook pattern: **trap-first** (assigned). The bank's most tempting trap is A = 36 (upright only), which is NOT adjacent to
the answer C, so trap-first is allowed. The hook names no method, makes no size claim beyond "36 is not all of them".
Character: **Imogen** (assigned name Kaia was swapped: "Kai" is already a hook character in hooks.txt, a sound-alike).

## TTS notes
- "three by three" is spoken; on screen write `3 × 3`. "Choice C" etc. never start a line with a bare letter (they don't).
- "up left and up right" (sol1-slanted L5) must keep both directions; if a word drops, reword to "up and to the left, and
  up and to the right" and list it.

## Global rules
- Never show 44, a ✓ on the 44 chip, or a "+ 4 + 4" total before sol1-slanted L9. The slanted legs must NOT be drawn
  before sol1-upright L7 ("a leg can also run on a slant"). Pre-pause scenes (intro, question, asked, try1) show only the
  bare dots, the question card, the choice row and (intro) Imogen's "36" tally: no triangles at all, no slanted lines.
- Never show the variant's answer 28, or 16 / 8 for the variant, before variant-answer. variant / try2 show only the ring of
  8 dots and the question (no choices).
- Shown == said: numbers listed per line are the full set of NEW numbers for that line; nothing else new appears.
- Math/numbers ≥ 48 px, KaTeX rows ≥ 56 px, use `1/2` or `\dfrac` only (never `\tfrac`). One equation per row, never chained.
- Answer reveals (sol1-slanted L9, variant-answer L6): chime at the END of the line; strong motion beat on the 44 chip.
- Trap cards use error red `#ef4343`; the correct count uses success `#21c45d`.
- Full question card AND the choice row must be on screen by ~8 s (question L1–L3).
- Never animate a triangle through an invalid state: corners jump dot to dot (`Slide` + ghosts + ×n counter for repeats).

## Shared figure: the dot grid (`DotGrid`)
9 dots, equally spaced (this IS the question: the grid must be square and even; there are no labelled lengths, so the
off-scale rule does not apply). Default: center (560, 470), spacing 220 → x ∈ {340, 560, 780}, y ∈ {250, 470, 690}, dots
r = 14, color `#333333`. Name dots by (col, row) with row 0 = BOTTOM (so "up" on screen = y decreasing).
- corners: (0,0) (2,0) (0,2) (2,2); side middles: (1,0) bottom, (0,1) left, (2,1) right, (1,2) top; center (1,1).
- Upright legs teal `#0cc281`, slanted legs purple `#7b61ff`, 8 px strokes; square-corner mark = small square (28 px) at
  the right angle, rotated with the legs for slanted ones. Triangles get a 15 % fill of the leg color.
- Right side of the stage (x ≈ 1050–1860) holds equation rows / tallies.
Variant ring: same grid without the center dot (a faint dashed circle where it was, removed on variant L1).

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the 9-dot grid big and centered. A name tag "Imogen" (top right) with a notepad card showing a tally "36" in red
handwriting style, and a big red "?" stamping in on "What did her list skip?". Numbers: 36.

### question, 4 lines
Grid slides left to its default spot (on L1). The prompt card (verbatim) appears at right on L1.
- L1: dots pulse once, row by row; small `3 × 3` tag and "1 unit" bracket between two neighbors. Numbers: 3, 1 (and 9 on the
  card).
- L2: highlight "right triangles" and "all three vertices" in the card.
- L3: the choice row slides in under the card, chips appear as said: A 36, B 40, C 44, D 48, E 52.
- L4 ("Hi, I'm Vantee."): no change.

### asked, 2 lines
- L1: a little corner icon (square mark) + "90°" chip. Numbers: 90.
- L2: a pill "tilted ones count too" (text only, no tilted triangle drawn). No numbers.

### try1 (pause, hold 5)
PauseCard + `<Countdown seconds={5}>`, grid + question + choices still visible, calm.

### sol1-upright (chapter "Solution 1: upright legs, then slanted"), 7 lines
- L1: draw a small upright triangle (0,0)-(1,0)-(0,1) with its corner square mark; label its two sides "leg" (teal).
  No numbers.
- L2: label "upright: row leg + column leg" (teal). The triangle fades.
- L3: highlight the center dot (1,1) as an example square corner; its row neighbors (0,1), (2,1) glow teal, its column
  neighbors (1,0), (1,2) glow teal. Small rows: "row: 2 others", "column: 2 others". Numbers: 2, 2.
- L4: from (1,1), cycle the 4 upright triangles one at a time (ghosts stay), row `2 × 2 = 4`. Numbers: 2, 4.
- L5: every dot gets a small teal "4" badge (stagger quickly through all 9), row `9 × 4 = 36`. Numbers: 9, 4, 36.
- L6: a note "1 square corner per triangle → no repeats". Numbers: 1.
- L7: Imogen's notepad "36" pops back in the corner, then a purple diagonal dashes once across a small square
  ((0,0)→(1,1)) on "on a slant". Numbers: 36.

### sol1-slanted, 9 lines
Upright badges fade; tally at right: `upright: 36` stays.
- L1: highlight one little square (bottom-left cell) and draw its diagonal purple; label "1 across, 1 up". Numbers: 1, 1.
- L2: two purple legs from one point leaning opposite ways (a V shape) with the square mark. No numbers.
- L3: center dot highlighted; 4 purple dashed rays to the 4 corners. Numbers: 4.
- L4: step through the 4 center triangles one at a time (bottom corners, right corners, top corners, left corners), ghosts
  stay, ×n counter to 4. Then quickly show the two OPPOSITE corners with the center: a straight line, red tag "a line, not a
  triangle" (no number). Tally row `center: 4`. Numbers: 4.
- L5: bottom middle (1,0) highlighted; purple legs to (0,1) and (2,1). No numbers.
- L6: that triangle with its square mark; then `Slide` it around to the other 3 side middles (it's the 4 halves of the
  tilted square through the side middles; don't name that yet). Tally row `side middles: 4`. Numbers: 4.
- L7: corner dot (0,0) highlighted; faint purple arrows inward ((1,1), (2,1), (1,2)) with grey "no partner" X marks
  where their perpendicular partner would leave the grid. Tally row `corners: 0`. Numbers: 0.
- L8: row `36 + 4 + 4`. Numbers: 36, 4, 4.
- L9: `= 44`, the 44 chip turns green with ✓ (strong beat, chime at end). Numbers: 44.

### sol2 (chapter "Solution 2: corners of rectangles"), 8 lines
New look: rectangles drawn as outlines in amber `#f5a623`, triangles inside them. Grid a bit smaller for this scene so an
off-grid point fits on stage: center (560, 400), spacing 180 → x ∈ {380, 560, 740}, y ∈ {220, 400, 580}.
- L1: a 1×2 rectangle (0,0)-(2,0)-(2,1)-(0,1); one corner fades out, the other three make a right triangle (filled).
  No numbers.
- L2: cycle the 4 "drop one corner" triangles of that rectangle quickly, row `1 rectangle → 4 triangles`. Numbers: 1, 4.
- L3: column choices highlighted as pairs of columns (3 pairs), then row pairs (3 pairs). Numbers: 3, 2, 3, 2.
- L4: `Slide` one amber rectangle through all 9 upright rectangles (ghosts, ×9 counter); rows `3 × 3 = 9` and
  `9 × 4 = 36`. Numbers: 3, 9, 4, 36.
- L5: the tilted square (1,0)-(2,1)-(1,2)-(0,1) in amber; row `1 × 4 = 4`. Numbers: 1, 4.
- L6: the center triangle (0,0)-(1,1)-(2,0): its 4th corner (1,−1) drawn as a dashed amber point BELOW the grid
  at (560, 760), dashed rectangle outline to it, red "off the grid" tag. Then the 4 center triangles
  flash; row `+ 4`. Numbers: 4.
- L7: rows `36 + 4 + 4` and `= 44` (two rows). Numbers: 36, 4, 44.
- L8: "When to use it" pill: "rectangles easier to spot than triangles". No numbers.

### traps (chapter "Common traps"), 5 lines
One red trap card per wrong choice, headed by its letter + value; the voiced card full opacity, others dimmed.
- L1 (A 36): mini grid with teal upright ghosts only, row `9 × 4 = 36`, tag "slanted ones missed". Numbers: 36.
- L2 (B 40): row `36 + 4 = 40`, the center's 4 triangles flash red "forgotten". Numbers: 36, 4, 40.
- L3 (B, second story): reshow sol2 L6's dashed off-grid corner with the tag "rectangles only". No new numbers
  (the line says none).
- L4 (D 48): row `36 + 4 + 8 = 48`, the side-middle triangle drawn twice (doubled outline, "×2"). Numbers: 36, 4, 8, 48.
- L5 (E 52): rows `8 × 2 = 16` and `36 + 16 = 52`. Numbers: 8, 2, 16, 36, 52. (verify.py: 52 = 36 + 2·8.)

### variant (chapter "Your turn"), 2 lines
- L1: grid big and centered; the center dot shrinks away (dashed ghost circle stays a beat, then fades). Numbers: 8 (badge
  "8 dots").
- L2: question card: "How many right triangles have all three corners among these 8 dots?" No choices, no hints.

### try2 (pause, hold 5)
PauseCard + Countdown 5 over the variant card.

### variant-answer, 6 lines
- L1: corner (0,0) highlighted; its 2 row partners and 2 column partners glow teal. Numbers: 2, 2.
- L2: 4 teal "4" badges on the corners; row `4 × 4 = 16`. Numbers: 4, 16.
- L3: bottom middle (1,0): row partners glow, the column partner through the old center is struck (dashed grey), only (1,2)
  glows; rows `2 × 1 = 2` and `4 × 2 = 8`. Numbers: 2, 1, 4, 8.
- L4: the 4 center triangles appear red-struck (ghosts) and vanish; the 4 side-middle slanted triangles (tilted square)
  stay purple. Numbers: 4.
- L5: row `16 + 8 + 4`. Numbers: 16, 8, 4.
- L6: `= 28` green badge, chime at end. Numbers: 28.

### recap (chapter "Recap"), 2 lines
- L1: card "Sort right triangles by their legs: upright first, then slanted." with a teal leg icon and a purple leg icon.
  No numbers.
- L2: `<SignOff start={at(scene, 1, 0.1)} text="Hunt for slanted corners. Have a great week!" />`.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"Think It's 36?"** ("36" in red `#ef4343`). Figure: the 9-dot grid big (right
half), with 3 teal upright right triangles drawn faintly as ghosts and one big purple "?" over the grid. Never 44, never a
slanted triangle (that's the reveal), no choice row.

## Titles (5 title + thumb pairs)
1. `Right Triangles on a 3×3 Grid: How Many? | AMC 8 Counting` (57) + "Think It's 36?" **← picked**
2. `Imogen Found 36 Right Triangles. Did She? | AMC 8 Counting` (58) + "Find the Rest"
3. `Right Triangles in 9 Dots: Is It 36? | AMC 8 Counting` (53) + "Count Every Corner"
4. `Square Corners on a 3×3 Grid: Count Them | AMC 8 Counting` (57) + "Only 36?"
5. `9 Dots, One Square Corner: How Many Triangles? | AMC 8 Counting` (63, too long) + "Spot Them All?"
Why 1 beat 3: it carries the search words "right triangles" + "3×3 grid" in the first 30 chars, and the trap goes on the
thumb instead of repeating "36" in both.

## meta.json
Already written at `videos/2026-12-14-nine-dot-right-triangles/meta.json`; the builder adds the chapter lines from tts.py
to the description (after the kid lines).
