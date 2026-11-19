# Build brief: 2026-11-18-squares-in-triangle

AMC 8-style explainer, question `amc_practice_amc8_geometry_template:c1-616` (difficulty 5). Answer **14, choice B**.
`narration.json` (50 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list it).
`caption_digits` is on (captions show digits; the voice reads words). Line numbers below are 1-based within each scene. Hook pattern: **surprise** (infinitely many squares never reach the top).
Choices (letters fixed): A 12, B 14, C 15, D 16, E 24.
Stage above y ≈ 860 (captions). Screen y grows down; below, figure coordinates are in **triangle units with y UP**
(B = (0,0), C = (16,0)); map with one scale factor + a flip.

## Colors (one meaning each, whole video)
- triangle outline: text `#333333`; base/height labels `16` dark.
- square 1 (bottom) primary green `#0cc281`, square 2 violet `#7b61ff`, square 3 amber `#f59f0a` (fill at ~35%, solid stroke).
- "width at this height" = a horizontal blue `#3c83f6` segment across the triangle with its length label above it.
- leftover / "smaller copy" triangle = violet dashed outline. Gap above the stack = light grey hatch `#9aa3ad`.
- traps red `#ef4343`; correct answer success green `#21c45d`.

## Figure M (main triangle), true scale — use ONLY from `width` onward (after the pause)
Base is the bank's SVG (`viewBox 0 0 230 230`, base 30→200, apex (115,30), squares exactly to scale). In units:
- B (0,0), C (16,0), A (8,16) (A above the middle, as in the bank figure).
- square 1: x 4→12, y 0→8. square 2: x 6→10, y 8→12. square 3: x 7→9, y 12→14. Gap: y 14→16 (tip triangle above square 3).
- Suggested scale 36 px/unit: triangle 576 px wide × 576 tall, left part of the stage (B at x ≈ 140, y ≈ 800; A at y ≈ 224),
  equation rows on a right panel x ≈ 880–1860.
- Height ruler: a vertical tick ruler at the left of the triangle (0…16, ticks at 0, 6, 8, 10, 12, 14, 16 labelled only
  when spoken).

## Figure M-off (OFF-SCALE) — intro, question, asked, try1 (everything before the first pause)
The true-scale figure lets a kid measure 14 out of 16. Before the pause draw it off-scale: triangle **640 px wide × 480 px
tall** (labels still say 16 and 16), A above the middle. Squares that still touch both sides in THIS drawing
(px from the base, y up): square 1 bottom 0, side 274.3; square 2 bottom 274.3, side 117.6; square 3 bottom 391.8,
side 50.4 (stack 442 px of 480). Centered squares. Labels A, B, C, `BC = 16` under the base, a dashed height line with `16`.
In Figure M-off (everything before the first pause), never label any square's side or the stack height.

## Scenes

### intro (1 line) — chapter "The question" at 0:00
Figure M-off on screen from frame 0, three squares already drawn. On line 1 ("forever … never reach the top"): add ghost
squares 4, 5, 6… popping in one after another above square 3 (each one touching the sides, faint, shrinking; use the
off-scale rule side_{k+1} = side_k × 480/1120 = × 3/7 with the px numbers above), and a small pulsing red-dotted line at A
with the word `top` — the ghosts never reach it. No numbers spoken, none shown besides 16/16. Must be ≤ 8 s.

### question (6 lines)
Ghosts fade; figure M-off moves left, question card on the right (full prompt text by ~8 s). Highlight each part as read:
- L2: BC and `16` under it, and the height `16` (dashed line A → foot on BC).
- L3: square 1 glows; L4: squares 2 and 3 glow in turn. L5: the four top corners on AB/AC get dots, AB and AC glow.
- L6: choices row `(A) 12  (B) 14  (C) 15  (D) 16  (E) 24`.

### asked (1 line)
Arrows: each square's top corners pinned to the slanted sides; a `?` on each square's side; a row `? + ? + ? = stack`.

### try1 (pause, hold 5) — Countdown seconds={5}, figure M-off + choices still visible.

### width (4 lines) — chapter "Solution 1: guess and check"; switch to Figure M (true scale) with a short morph/crossfade from M-off (no squares labelled during it)
- L1: blue width segment appears at the base.
- L2: base segment labelled `16` at height 0; a dot at A labelled `0` at height `16`.
- L3: the segment slides UP in whole-unit steps (discrete, a few steps), shrinking; panel row
  `width = 16 − height` and side note `16 over 16 up → 1 narrower per unit up`.
- L4: square 1 outline placeholder (no size) with its top edge and the width segment highlighted together:
  `side = width at its top`.

### guess (4 lines)
Draw each guessed square sitting centered on BC (these are wrong guesses, drawn in red, one at a time, each replaced):
- L1: `try 6`.
- L2: square x 5→11, y 0→6; width segment at height 6 spans x 3→13; row `16 − 6 = 10`; gaps between the corners and
  sides marked; `10 > 6 ✗ too wide`. (Corners off the sides is the point; show it as a red ✗ state.)
- L3: square x 3→13, y 0→10; width at height 10 spans x 5→11; row `16 − 10 = 6`; the poking-out corners in red;
  `6 < 10 ✗`.
- L4: square 1 x 4→12, y 0→8 in green; width at 8 spans exactly x 4→12; row `16 − 8 = 8 ✓`. Label side `8`.

### stack (6 lines)
- L1: width segment at height 8 (= top of square 1), label `8`.
- L2: row `½ of 8 = 4`.
- L3: square 2 (x 6→10, y 8→12) drops in; rows `8 + 4 = 12`, `16 − 12 = 4 ✓`; label `4`.
- L4: width at 12, label `4`; row `½ of 4 = 2`.
- L5: square 3 (x 7→9, y 12→14); rows `12 + 2 = 14`, `16 − 14 = 2 ✓`; label `2`.
- L6: big row `8 + 4 + 2 = 14`, Answer badge `14` (choice B) with the chime at the END of the line; a bracket along the
  left ruler from 0 to 14.

### copies (4 lines) — chapter "Solution 2: shrinking copies"
- L1: everything above square 1's top (y 8→16) outlined violet dashed: triangle (4,8), (12,8), (8,16).
- L2: its base labelled `8`, its height `16 − 8 = 8`.
- L3: the big triangle `16 × 16` and the small one `8 × 8` side by side (small one = big one scaled ½ — animate a ghost
  copy of the big triangle shrinking onto it). Text `same shape, half the size`.
- L4: square 2 = square 1 scaled ½ in that copy, square 3 = square 2 scaled ½; row `8 → 4 → 2` with `÷2` arrows.

### gap (5 lines)
- L1: grey hatch over the space above the current stack.
- L2: height-left counter on the ruler: `16` (no squares), `8` (after square 1), `4` (after 2), `2` (after 3), each
  appearing as the square drops in; the gap y 14→16 hatched at the end.
- L3: row `16 − 2 = 14` ✓ (no new badge, just a green check).
- L4: (the hook payoff) ghost squares 4, 5, 6… (sides 1, ½, ¼, at y 14→15, 15→15.5, 15.5→15.75) drop in, gap counter
  shows `1`, `½`, `¼` as the voice says "one, a half, a quarter", then `…`; the gap never reaches 0. No other numbers.
- L5: small "when?" card: `leftover triangle = smaller copy → one step gives every square`.

### traps (6 lines) — chapter "Common traps"
Four red trap cards (each shows its sum), one per line, figure M on the left with the matching picture:
- L2: `(A) 12 = 8 + 4` — only squares 1 and 2 drawn; `stopped after 2 squares`.
- L3: `(C) 15 = 8 + 4 + 2 + 1` — a 4th square (x 7.5→8.5, y 14→15) in red, row `½ of 2 = 1`; `only 3 squares`.
- L4: `(D) 16 = the height` — ruler to 16, the gap y 14→16 marked `gap`.
- L5: `(E) 24 = 8 + 8 + 8` — three 8-wide squares stacked in red, poking far out of the triangle.
- L6: habit card `After each square: how wide is it up there?`

### variant (2 lines) — chapter "Your turn: a wider triangle"
Figure V-off (OFF-SCALE, it must not be measurable): triangle **640 px wide × 440 px tall** labelled base `54`, height `27`,
A above the middle. Squares touching the sides in this drawing (px from base): bottom 0 side 260.7; bottom 260.7 side
106.2; bottom 367.0 side 43.3. No side labels. L2: `How tall is the stack?`

### try2 (pause, hold 5) — Countdown seconds={5}, Figure V-off visible. Never show 18/6/2/26 before this ends.

### variant-answer (7 lines) — chapter "Wider triangle: the answer"; Figure V true scale
Units: B (0,0), C (54,0), A (27,27). Squares: x 18→36, y 0→18; x 24→30, y 18→24; x 26→28, y 24→26. Scale ~11.5 px/unit
(621 × 310 px). Right-panel rows:
- L1: `54 over 27 up → 2 narrower per unit up`, `width = 54 − 2 × height`.
- L2: red guess square side 20 (x 17→37, y 0→20); rows `2 × 20 = 40`, `54 − 40 = 14`, `14 < 20 ✗`.
- L3: green square 1; rows `2 × 18 = 36`, `54 − 36 = 18 ✓`.
- L4: leftover triangle (18,18), (36,18), (27,27) violet dashed; labels `18` wide, `27 − 18 = 9` tall.
- L5: `54 × 27 → 18 × 9`, `same shape, ⅓ the size` (ghost big triangle shrinking onto it).
- L6: squares 2 and 3 drop in; row `18 → 6 → 2` with `÷3` arrows.
- L7: big row `18 + 6 + 2 = 26`, Answer badge `26`, chime at the end of the line.

### recap (2 lines) — chapter "Recap" (≈ 11–13 s with hold 2: keep the hold, it keeps the chapter ≥ 10 s)
- L1: card: `Wedged square = width at its top` and `the triangle above is a smaller copy → repeat`, with Figure M small.
- L2: `<SignOff start={at(scene, 1, 0.1)} text="See you at the next one!" />`.

## Thumb (`Thumb` export, `lib/Thumb.tsx` ThumbFrame)
Chip `AMC 8 Practice`; hook (96 px) **"How tall is this stack?"**; the figure big: triangle with the three colored
squares, labels `16` (base) and `16` (height), and a `?` bracket beside the stack. Draw it off-scale like Figure M-off
(no measurable answer). Never 14, no captions, no choices.

## meta.json text (step 7)
- **title**: `Stack Squares Forever, Never Reach the Top? | AMC 8 Geometry` (58 chars)
- **description**:
```
Three squares are stacked inside a triangle with base 16 and height 16. How tall is the stack?
Free AMC 8 skill check: https://vantee.ai/math-coach

AMC 8 practice problem on squares inscribed in a triangle, solved with guess and check on the triangle's width and similar triangles (Level 5 of 5).
Vantee solves it two ways, shows the slip behind every wrong choice, and gives you a wider triangle to try.

<chapter lines from tts.py>
```
- **pinned_comment**: `Three squares are stacked inside a triangle with base 16 and height 16, each one's top corners touching the slanted sides. How tall is the stack? Comment your answer before you watch the solution!`
- `question_id`: `amc_practice_amc8_geometry_template:c1-616`
