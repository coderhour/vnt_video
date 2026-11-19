# Build brief: 2026-11-16-square-in-semicircle

AMC 8-style practice explainer (skill `.claude/skills/math-explainer/SKILL.md`, steps 4–8).
Question: `amc_practice_amc8_geometry_template:c1-760` (`python3 .claude/skills/math-explainer/scripts/pick_question.py --show amc_practice_amc8_geometry_template:c1-760`).
Answer: **B, 25π/2 − 20**. `narration.json` (53 lines) and `verify.py` are the contract: do not change maths or meaning
(reword only when TTS mishears, and list every reworded line). Line numbers below are 1-based within each scene.
Reference builds: `2026-10-29-triangle-in-square` (geometry + equation rows on a right panel).
Hook pattern: trap-first (the tempting 5 × 5 square, choice A).

Likely TTS reword spots: "two h all squared" / "two x all squared" (pyth L1, mirror-solve L1, variant-answer L2) — if
misheard, "the square of two h" is an OK reword. "h" may be heard as "age" — reword to "call half the side h, the letter h" only if flagged.

## Colours (one per quantity, whole video, figure AND KaTeX)
- **radius / hypotenuse 5 (and 10)** = violet `C.violet` #7b61ff (the radius segment, its "5" label, the diagonal in Solution 2).
- **half side h** = blue #3c83f6 (the bottom leg of the triangle, every `h` in KaTeX).
- **full side 2h / x** = amber #f59f0a (the square's right side as the triangle's tall leg, every `2h`, `x`, `2x`).
- **square area 20 / 80** = primary green `C.primary` #0cc281 (fill tint on the square when its area is found).
- **shaded region** = the bank's grey #d9d9d9 (keep a dark-mode token); half circle outline ink.
- Traps red `C.error` #ef4343; correct answer success green.

## Figure S: the half circle (base = bank SVG; maths coords, y up, 1 unit = 90 px)
Maths coords: O = (0, 0), radius 5. Square corners (±√5, 0), (±√5, 2√5) ≈ (±2.236, 0), (±2.236, 4.472).
Screen px (stage left, O at (560, 700), U = 90): half circle from (110, 700) to (1010, 700), top of arc (560, 250).
Square: bottom-left (358.8, 700), bottom-right (761.2, 700), top-right (761.2, 297.5), top-left (358.8, 297.5).
Shaded = half circle minus square (bank: grey half disc, white square on top, black 3 px outlines). O dot r 6 px,
label "O" 48 px below O. Radius label "5" 48 px under the left half of the diameter at about (335, 750) (as in the bank).
Right panel x 1100–1880 holds equation rows (KaTeX ≥ 56 px, `\dfrac`), rows from y 200, 110 px apart.
Never show "20", "2√5" or the side length before pyth/area say them. Do NOT draw the 5 × 5 square to scale except in traps.

- **intro** L1 (frame 0: Figure S already on screen, with the radius label 5): a dashed red ghost 5 × 5 square
  (maths (±2.5, 0)–(±2.5, 5) → screen x 335 / 785, top y 250) draws itself over the real square on "five by five", with a red
  chip `5 × 5 ?`; on "It's not!" a red ✗ stamp on the ghost, ghost fades. (Its top corners poke out past the arc: that's fine, it's the trap.)
- **question** L1–L3: question card (prompt text, 48 px) on the right panel; figure stays. L3 the five choices row
  (KaTeX chips A–E, ≥ 48 px): A `\frac{25}{2}\pi - 25`, B `\frac{25}{2}\pi - 20`, C `\frac{25}{2}\pi - 16`, D `25\pi - 25`, E `25\pi - 20`
  (use `\dfrac`). L4 name line: nothing new. Full question + choices on screen by ~8 s.
- **asked** L1 the shaded region pulses; row `\text{shaded} = \text{half circle} - \text{square}`. L2 "half circle" gets a green
  check tag "from the radius", "square" gets a red "?" tag. Hold.
- **try1** pause card, `<Countdown seconds={5}>`, figure + choices still visible.

## Solution 1 (half, triangle, pyth, area) — Figure S on the left, rows on the right
- **half** L1 a faint full circle (dashed) completes below the diameter; row `\text{circle} = \pi \times r \times r`.
  L2 row `\pi \times 5 \times 5 = 25\pi`; then row `\text{half} = \dfrac{25}{2}\pi`; the dashed lower half fades. Keep `\dfrac{25}{2}\pi` as a small chip top-right for the rest of the solution.
- **triangle** L1 a small dot runs along the arc with a violet "5" tag that stays the same (from O). L2 violet segment O → top-right
  corner (560, 700)→(761.2, 297.5), label "5" at its middle (offset up-left). L3 the square's right side (761.2, 700)→(761.2, 297.5)
  highlights amber; the triangle O–(761.2, 700)–(761.2, 297.5) fills pale violet; right-angle mark at (761.2, 700).
  L4 the top-left corner and top-right corner glow together; a dashed vertical mirror line through O (x = 560); two equal tick marks
  on the bottom halves (358.8→560 and 560→761.2). L5 blue label `h` under the segment O → (761.2, 700); amber label `2h` beside
  the right side; also a small `h` on the left half so "half the side" reads.
- **pyth** rows: L1 `h^2 + (2h)^2 = 5^2`. L2 `(2h)^2 = 2h \times 2h = 4h^2`. L3 `h^2 + 4h^2 = 5h^2` and `5^2 = 25`.
  L4 `5h^2 = 25` → `h^2 = 5` (the ÷5 shown as a small "÷ 5" on both sides). Box `h^2 = 5`.
- **area** L1 row `\text{square} = 2h \times 2h = 4h^2`. L2 row `4 \times 5 = 20`; the square fills green tint, a green `20` in its middle (≥ 72 px) on "twenty".
  L3 small note "side not needed, only h²" (48 px). L4 row `\text{shaded} = \dfrac{25}{2}\pi - 20`; after the `<short pause>`, choice B chip
  turns success green with ✓ and a soft chime at the END of the line (Answer component). This is the strong motion beat.

## Figure M: the mirror (mirror, mirror-solve) — maths coords y up, 1 unit = 58 px, O at screen (560, 450)
Full circle radius 290 px (y 160–740). Rectangle corners (±√5, ±2√5) → screen x 430.3 / 689.7, y 190.6 / 709.4.
- **mirror** L1 Figure S (rescaled to this layout: upper half only, diameter at y 450) and a mirror copy flips down from the
  diameter (scaleY −1 → 1 tween about the diameter). L2 the lower half circle completes the circle; the square + its mirror
  outline as one tall amber rectangle (the diameter stays as a thin dashed line). L3 labels `x` (width, along the top edge) and `2x`
  (height, right edge), amber. L4 the four corners pulse (dots on the circle); O dot pulses, label "center O". L5 violet diagonal
  from (430.3, 709.4) to (689.7, 190.6) through O; label "5" on each half (on "Five plus five"), then a single `10` (violet) on "ten"; row `5 + 5 = 10`.
  (The 1-by-2 rectangle's diagonals are not perpendicular; draw just this one diagonal.)
- **mirror-solve** L1 row `x^2 + (2x)^2 = 10^2`; the right triangle (bottom-left, bottom-right, top-right corners) fills pale violet.
  L2 rows `x^2 + 4x^2 = 5x^2` and `5x^2 = 100`. L3 `x^2 = 20`, then `\text{square} = x^2 = 20` (green 20) and the top square tints green.
  L4 pill "half circle? → mirror it into a full circle".

## traps (Figure S small on the left; one trap card per choice on the right, red header with the choice chip)
- L1 card A `\dfrac{25}{2}\pi - 25`; ghost 5 × 5 square (red dashed, as in intro) on Figure S; row `5 \times 5 = 25`.
- L2 on the ghost's top-right corner (785, 250): labels "5 up" (amber) and "2½ across" (blue) on its legs from O; row `5 \div 2 = 2\tfrac12`
  (write `2\tfrac{1}{2}` large enough, ≥ 48 px).
- L3 "5 up" re-glows, then violet dashed segment O → (785, 250) extends beyond the arc; a red ring where the corner sits outside the arc; tag "more than 5".
  Do NOT write √31.25 or 5.59 (not said).
- L4 card C `\dfrac{25}{2}\pi - 16`; a right triangle with sides labelled 3, 4, 5 (small diagram).
- L5 the 5 lands on the radius; row `4 \times 4 = 16`.
- L6 on Figure S: red dashed rectangle (maths (±3, 0)–(±3, 4) → screen x 290 / 830, top y 340, corners exactly on the arc);
  labels "6 wide" (row `3 \times 2 = 6`) and "4 tall"; red tag "not a square".
- L7 card D `25\pi - 25`: tags "full circle 25π" and "5 × 5 = 25" (red).
- L8 card E `25\pi - 20`: green tag "square 20 ✓", red tag "full circle 25π"; the lower half of a dashed circle appears then a red ✗ on it, "only half".
- L9 habit pill "corner on a circle → draw the radius" (Figure S with the violet radius drawn).

## variant (Figure S relabelled "10" instead of "5"; same drawing)
- **variant** L1 Figure S with the label `10` (violet). L2 question "Shaded area = ?" (no choices). **try2** pause card,
  `<Countdown seconds={5}>`.
- **variant-answer** rows: L1 `\pi \times 10 \times 10 = 100\pi`, `\text{half} = 50\pi`. L2 triangle h / 2h / 10 drawn on the figure,
  row `h^2 + (2h)^2 = 10^2`. L3 `5h^2 = 100`, `h^2 = 20`. L4 `4h^2 = 4 \times 20 = 80` (square tints green, `80` inside).
  L5 after the `<short pause>`: answer badge `50\pi - 80` (success green, chime at end of line). L6 row
  `20 \times 4 = 80` with a small "radius × 2 → area × 4" tag. Never show 80 before L4.

## recap
L1 Figure S with the violet radius to the corner, big text "corner on a circle = one radius from the center".
L2 the right triangle fills; pill "radius → right triangle → Pythagoras". L3 `<SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />`.

## Thumb (`Thumb` export on `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice"; hook 96 px, red: **"Is it 5 × 5?"**; Figure S big (shaded grey, square, O, radius label 5) with the
red dashed 5 × 5 ghost square poking out of the arc and a red "?" on it. Never 20, never the answer, no choices, no captions.

## Chapters (expected)
The question 0:00 · Solution 1: a right triangle · Solution 2: the mirror trick · Common traps · Your turn: radius ten ·
Radius ten: the answer · Recap. (Each ≥ 10 s; "Your turn" covers variant + try2.)

## meta.json text
- **title** (58 chars): `AMC 8 Practice: Square Inside a Semicircle — Is It 5 by 5?`
- **description** (line 1, then 2–3 kid lines, then the chapter lines from tts.py):
  ```
  AMC 8 practice problem on a square inscribed in a semicircle, solved with the Pythagorean theorem and a mirror trick. (Level 5 of 5)
  A square sits in a half circle of radius 5, with its top corners on the arc. How big is the square, and what area is left over?
  Vantee draws one radius, finds a hidden right triangle, then flips the picture into a full circle for a second solution.
  Plus the traps behind every wrong choice, and a radius-10 challenge for you to try.
  ```
- **pinned_comment**: `A square sits inside a half circle with radius 5. Its bottom side is on the diameter and its two top corners are on the arc. What is the area of the shaded region? Comment your answer before you watch the solution!`
- `"created": "2026-11-16"`, `"question_id": "amc_practice_amc8_geometry_template:c1-760"`, `"posts": []`.
