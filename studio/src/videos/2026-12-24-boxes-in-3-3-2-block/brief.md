# Build brief: 2026-12-24-boxes-in-3-3-2-block
AMC 8-style, Level 4 of 5, question `amc_practice_amc8_mixed_template:c1-911`. Answer **108 (D, index 3)**. Variant answer **180 (4 × 2 × 3 block)**.
Parent: 2026-10-30-staircase-rectangles (NEAR: no shared scenes to copy, only helpers). The bank has no figure. The block is drawn to scale: 3 × 3 × 2 unit cubes, isometric.
Title: 3×3×2 Cubes: How Many Boxes Inside? | AMC 8 Counting
Prompt (verbatim): "A block is \(3\) cubes long, \(3\) cubes wide and \(2\) cubes tall. How many rectangular boxes of any size, made of whole unit cubes, can be found in the block? (A single unit cube counts.)"
Choices: A \(18\), B \(36\), C \(54\), D \(108\), E \(144\)

## Global rules
- `narration.json` and `verify.py` are the contract. Line numbers (L1...) are 1-based within each scene; `at()` is 0-indexed.
  A `captions` map writes fractions and short lists as digits: if you reword a line, update its key.
- Shown == said: a number appears with the line that says it, not earlier. Numbers >= 48 px, KaTeX rows >= 56 px, `\dfrac`, one step per row.
- Prompt card and choice row (A-E, order above) on screen from the question scene and still there on try1. try1/try2: PauseCard + 5 s countdown.
- Chime at the END of each reveal line. Traps in red `#ef4343`, struck when explained; the right choice in green `#21c45d`.
## Must not be on screen early
- Before the pause: no line or spot counts. The example boxes in "asked" are four single highlights (1 cube, 3-long stick, 3 × 3 slab, whole block), no running counter.
- 108 as a result first at sol1 L8 (L7 shows `36 × 3 = ?`). Numbered grid lines first in sol2.
- Variant card without choices; 180 first at variant-answer L5 (L4 shows `10 × 3 × 6 = ?`).
## Scenes
Reuse the isometric cube helpers of `2026-11-29-painted-cube-roll/Composition.tsx` (bare wood `#f3ead8`); length = violet `#7b61ff`, width = amber `#f59e0b`, height = teal `#0cc281`, the chosen box outlined and tinted.
- intro: frame 0 the 3 × 3 × 2 block; a few different boxes glow one after another.
- question: block left, card right. L2 the three sizes as edge labels; L4 one cube glows; L5 pulse the choices.
- asked: L1 the four example boxes; L2 the same 2-cube stick in two different places, "2 boxes".
- sol1: L1 three brackets, one per direction. L2 a 1-long bar steps through 3 spots; L3 a 2-long bar through 2 spots, a 3-long bar in 1 spot, `3 + 2 + 1 = 6`. L4 the same on the width, `6`.
  L5 bottom, top, both: `3`. L6 seen from above, one bar on each edge crosses into a floor rectangle, `6 × 6 = 36`. L7 one floor rectangle lifted into its three heights, `36 × 3 = ?`. L8 `108`, tick D.
- sol2: L1 lines light up on the length edge. L2 four lines, 2 end + 2 inside. L3 a pair brackets a box. L4 `4 × 3 = 12`, one pair picked in both orders. L5 `12 ÷ 2 = 6`, twice.
  L6 three levels, each left out in turn: `3`. L7 `6 × 6 × 3 = 108`. L8 tip card.
- traps: L1 A, `6 × 3 = 18`, width bracket missing. L2 B, `6 × 6 = 36`, flat floor view. L3-L4 C, `3 × 6 × 3 = 54`, three lines on the length, then the fourth line appears. L5-L6 E, `6 × 6 × 4 = 144`, "bottom, top, both".
- variant: block 4 × 2 × 3 with edge labels. variant-answer: L1 `4 + 3 + 2 + 1 = 10`; L2 `2 + 1 = 3`; L3 `3 + 2 + 1 = 6`; L4 product with "?"; L5 `180`.
- recap: L1 three brackets with ×; L2 "3 cubes, 4 lines"; L3 `<SignOff text="Catch you later!" />`.
## Traps in one line each
A 18 = no width choice (bank note); B 36 = no height choice (bank note); C 54 = 3 length lines, not 4 (bank note); E 144 = four height choices.
## Thumb
"Spot Them All": the 3 × 3 × 2 block with one 2 × 2 × 1 box glowing, "?". No counts, no numbered lines.
