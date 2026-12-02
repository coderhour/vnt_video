# Build brief: 2026-12-01-coins-jammed-box

AMC 8-style explainer (app-first, `"mp4": "pending"`), question `amc_practice_amc8_geometry_template:c1-820` (difficulty 5).
Answer **5** (choice B, index 1). Variant (box 50 wide × 36 tall, same set-up) answer **13**.
`narration.json` (46 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

Bank prompt (verbatim on the question card): "Two coins with the same radius lie in an \(18\) by \(16\) box, as shown. One coin
touches the left and bottom sides, the other touches the right and top sides, and the coins touch each other. What is the
radius of each coin?"
Choices (in this order, lettered A–E): 4, 5, 6, 8, 9.

Hook pattern: **guess-first question** ("How big are two matching coins jammed corner to corner in this box? Guess first!").
No size claim, no method, no choice ruled out.

## TTS notes
- The letter r is spoken ("nine minus r", "two r", "The r's cancel"). If `--check` hears "are"/"our" so the line reads
  wrong, reword minimally ("nine minus the radius", "two radii") and list the change. Captions show `r` / `2r` italic.
- Sign-off line has no hyphen. "Hi, I'm Vantee." is the shared clip.

## Global rules
- **Full question card AND the A–E choice row on screen by ~8 s**: put the whole prompt card + choice row up at the START
  of the question scene (L1, "Hi, I'm Vantee."), next to the figure; later lines only highlight parts of it.
- Never show 5 as the answer, a ✓ on choice B, "3, 4, 5", the triangle sides 3/4/5 or 6/8/10, the centre segment, the
  box centre point, 9 / 8 half-lengths or any right triangle before the pause (intro, question, asked, try1).
  In the solution, 5 first appears on sol1-triangle L9 ("Five!"); before that only "9 − 4" (no "= 5").
- Never show 13, "5 and 12", or 25 / 18 / 7 of the variant before variant-answer. variant / try2 cards show only the
  variant question (no choices).
- Shown == said: the numbers listed per line are the full set of NEW numbers for that line; nothing else new appears.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. Use `1/2` or `\dfrac`, never `\tfrac`.
  Every equation row must be true as written (no chained false equations); one idea per row.
- Answer reveals (sol1-triangle L9, variant-answer L4): chime at the END of the line, strong motion beat.
- Trap cards use error red `#ef4343`; the correct value uses success `#21c45d`. Coins: soft gold fill `#f5c542` at
  ~35 % opacity with a darker gold stroke, centres as small dark dots (only from sol1 on).

## Figures
### A. Pre-pause figure (OFF-SCALE on purpose) — intro, question, asked, try1
The bank SVG is drawn to scale (r = 5 can be measured off it), so **redraw**. Box **500 px wide × 580 px tall**
(a bit taller than wide, deliberately), coins of radius **159 px** (tangency for these proportions; checked in verify.py:
coin 1 is clear of the top, coin 2 clear of the left wall). Box top-left at (260, 170) → box x 260–760, y 170–750.
- Coin 1 (left+bottom): centre (419, 591), r 159. Coin 2 (right+top): centre (601, 329), r 159. They touch at (510, 460).
- Labels big (64 px): "18" under the bottom side (centred, y ≈ 810), "16" left of the left side (x ≈ 210, centred).
- Measuring the drawn radius against the labels gives ~5.7 (by 18) and ~4.4 (by 16): neither lands nearest 5.
  (Against width+height, 34, it is ~5.0 for ANY sane proportions; 34 is not a labelled length, so this is unavoidable and
  accepted.) Small grey "not to scale" tag under the box.
- The prompt card + choice row go on the right half (x ≈ 860–1860).
### B. Solution figure (TO SCALE, 30 px/unit) — from sol1 on
Box 540 × 480 px (18 × 16), top-left at (300, 230) → x 300–840, y 230–710. r = 150 px.
- Coin 1 centre C1 = (450, 560); coin 2 centre C2 = (690, 380); box centre M = (570, 470) = touching point.
- Half triangle (sol1): C1 → (570, 560) across 120 px (= 9 − r), up to M 90 px (= 8 − r), hypotenuse C1M 150 px (= r).
- Full triangle (sol2): C1 → (690, 560) across 240 px (= 18 − 2r), up to C2 180 px (= 16 − 2r), C1C2 300 px (= 2r).
- Right-angle marks at (570, 560) / (690, 560). Equations go on the right (x ≈ 960–1860).
Crossfade A → B at sol1-center L1 (don't tween: the in-between shapes would be invalid).

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: figure A, big, centred-left; the two coins gently "settle" into their corners (tiny bounce, ends exact). A
"Guess first!" pill fades in on "Guess first". Numbers on screen: 18, 16 (labels). No choices yet.

### question, 5 lines
- L1 ("Hi, I'm Vantee."): figure A shifts left; the prompt card AND the choice row (A 4, B 5, C 6, D 8, E 9) appear on the right.
- L2: highlight "same radius" and "18 by 16 box". Numbers: 18, 16.
- L3: highlight "left and bottom" (coin 1 outline pulses) and "right and top" (coin 2 pulses).
- L4: highlight "touch each other" (the touch point glints) and "What is the radius".
- L5: the choices pulse one by one as read: 4, 5, 6, 8, 9.

### asked, 2 lines
Right panel "What we know" (replaces the prompt card; keep the choice row small under it).
- L1: text row "centre → each wall it touches = r" (no centre dot or gap marks on the figure yet). Numbers: none.
- L2: row "coins touch → centres 2r apart", row "Find r". Numbers: 2 (in 2r).

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`: figure A + choice row still visible, calm.

### sol1-center (chapter "Solution 1: meet in the middle"), 4 lines
- L1: crossfade to figure B. Then the whole box + coins rotate 180° about the box centre (smooth, ~1.2 s): this is a
  rigid rotation, every frame valid.
- L2: after the turn the picture is identical: briefly tint coin 1 teal / coin 2 purple before the turn so the kid sees
  they swapped corners (the teal one ends top-right). Ghost of the start position overlays exactly.
- L3: the touching point gets a bright dot M and a label "centre of the box". (aha beat, small)
- L4: dimension marks from M: horizontal "9" from the left wall to M (with "18 ÷ 2"), vertical "8" from the floor to M
  ("16 ÷ 2"). Numbers: 9, 18, 8, 16.

### sol1-triangle, 10 lines
- L1: dot C1 at coin 1's centre; segment C1→M drawn in purple, label "r". No numbers.
- L2: across leg C1→(570,560) and up leg (570,560)→M drawn; right-angle mark. No numbers.
- L3: across leg labelled `9 − r`; show a small "r" gap from the left wall to C1. Numbers: 9.
- L4: up leg labelled `8 − r`; "r" gap from floor to C1. Numbers: 8.
- L5: row `r + (9 − r) = 9`, with the two r's striking out (cancel animation; the strike marks cancelled terms, the
  equation stays true). Numbers: 9.
- L6: row `(9 − r) − (8 − r) = 1`. Numbers: 9, 8, 1.
- L7: row "short sides differ by 1 → try 3 and 4"; leg labels gain values: across = 4, up = 3. Numbers: 1, 3, 4.
- L8: row `long side = 9 − 4` (do NOT write "= 5" yet). Numbers: 9, 4.
- L9 ("Five!"): `= 5` appears, a big green badge "r = 5", choice B turns green with a ✓. Chime at line end.
- L10: row `3² + 4² = 9 + 16 = 25 = 5²` (build left to right). Numbers: 3, 4, 9, 16, 25, 5.

### sol2 (chapter "Solution 2: test the choices"), 4 lines
Figure B again, half triangle faded out.
- L1: dot C2; segment C1→C2 labelled `2r`. Numbers: 2.
- L2: across leg C1→(690,560) labelled `18 − 2r`, up leg labelled `16 − 2r`, right-angle mark. Numbers: 18, 16, 2.
- L3: a "test r = 5" chip, then labels become 8, 6, 10; row `8² + 6² = 64 + 36 = 100 = 10²` ✓. Numbers: 5, 8, 6, 10, 64, 36, 100.
- L4: "When to use it" pill: "Choices to test, no trick in sight". No numbers.

### traps (chapter "Common traps"), 8 lines
One red trap card per wrong choice (headed by its letter and value), voiced card full opacity, others dimmed. Each card
has a small sketch.
- L1–L2 (A, 4): sketch: two coins stacked in a column against the 16 side, brace "4 radii = 16" (`4 × 4 = 16`).
  L2: row `(18 − 8)² + (16 − 8)² = 10² + 8² = 164`, then `164 > 8² = 64` and a red "don't touch" tag (on figure B-style
  sketch with r = 4: coins drawn apart). Numbers L1: 4, 16. L2: 10, 8, 164, 64.
- L3–L4 (C, 6): row `6² + 4² = 36 + 16 = 52`; L4 row `12² = 144`, `52 < 144`, sketch of the coins overlapping (red
  overlap lens). Numbers L3: 6, 4, 36, 16, 52. L4: 12, 144.
- L5–L6 (D, 8): sketch: each coin as tall as the box (diameter 16 marked). L6: both centres on one level line, gap "2"
  marked between them; text "need 16". Numbers L5: 8, 16. L6: 2, 16.
- L7–L8 (E, 9): row `18 ÷ 2 = 9`, sketch one coin spanning the 18 width. L8: that coin pokes out above the 16-tall box
  (overflow in red), "18 > 16". Numbers L7: 9, 18. L8: 18, 16.
(All trap numbers are checked in verify.py. Stories for 4, 8, 9 are worded "what you'd get if…": the bank has no choice_notes.)

### variant (chapter "Your turn: a bigger box"), 2 lines
Figure: same layout as B (no choices, so no off-scale need), e.g. box 600 × 432 px with coins r = 156 px (13 × 12 px/unit), labels "50" and "36".
L1: labels appear. L2: "r = ?" on coin 1. Numbers: 50, 36.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "A bigger box: the answer"), 5 lines
Variant figure with centre M and half triangle (across 25 − r, up 18 − r, long side r).
- L1: M marked, dimension marks 25 and 18. Numbers: 25, 18.
- L2: rows `r + (25 − r) = 25`, `(25 − r) − (18 − r) = 7`. Numbers: 25, 7 (and 18 inside the row).
- L3: "try 5 and 12" (`12 − 5 = 7`), across = 12, row `r = 25 − 12` (no "= 13" yet). Numbers: 5, 12, 7, 25.
- L4 ("Thirteen!"): `= 13`, green badge "r = 13". Chime at line end. Numbers: 13.
- L5: row `5² + 12² = 25 + 144 = 169 = 13²`. Numbers: 25, 144, 169, 13.

### recap (chapter "Recap"), 3 lines
- L1: card "Touching coins → right triangle between their centres" + mini figure B with the triangle. No numbers.
- L2: card "Write each side with r → Pythagoras". No numbers.
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Stay sharp!" />`.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"Corner to Corner?"**. Figure A (off-scale box, two gold coins, labels 18 and 16,
an "r = ?" tag on one coin). Never 5, no choice row, no triangle.

### Title + thumb pairs (picked #1)
1. Two Coins Jammed in an 18×16 Box: Radius? | AMC 8 Geometry — thumb "Corner to Corner?"
2. Where Do 2 Equal Coins Touch? | AMC 8 Geometry — thumb "Find the Radius"
3. 2 Coins, Corner to Corner: How Big? | AMC 8 Geometry — thumb "Jammed In!"
4. Coins in an 18 by 16 Box: Find the Radius | AMC 8 Geometry — thumb "How Big?"
5. Same-Size Coins Wedged in a Box | AMC 8 Geometry — thumb "Radius = ?"
#1 wins: it carries the problem's numbers and "radius" (a search word) in the hook; #3 says less about what to find.

## meta.json — written at `videos/2026-12-01-coins-jammed-box/meta.json` (add chapters to the description after TTS).
