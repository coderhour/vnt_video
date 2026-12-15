# Review: 2026-12-14-nine-dot-right-triangles (Opus, independent)

Math: re-solved blind. 36 upright (9 dots × 2 × 2) + 4 at the center + 4 at the side middles + 0 at corners = **44 (C)**;
`verify.py` → `OK: answer 44 (choice C), variant 28`. Variant (8-dot ring): 16 + 8 + 4 = 28. Every trap story is true
as spoken (B 40 = side middles only = "triangles that complete a rectangle"; D 48 = 36 + 4 + 8; E 52 = 36 + 2·8).
No pre-pause leak: intro / question / asked / try1 show only dots, card, chips, Imogen's 36. Intro 6.0 s, choices on
screen at 7.4 s, duration 4:46, chapters ≥ 10 s, title 57 chars, description has "(Level 5 of 5)", pinned_comment present.

## Fixes

1. **MUST: Thumb hook duplicates a published-batch thumb.** `Thumb` says "Think It's 36?", the exact thumb of
   `2026-12-01-nine-dot-segments` (same 9-dot grid, same red 36; hooks.txt line 166). `longest-eleven-even` was already
   changed for this same clash. Fix: `lines={['Only', <span key="u"><span style={{ color: RED }}>36</span>?</span>]}`
   ("Only 36?", 36 red). Shares no word with the title. Update hooks.txt line 357 to match.

2. **MUST: Thumb ghosts draw the reveal.** The three ghost hypotenuses (0,1)–(1,0), (1,0)–(2,1), (1,2)–(2,1) trace 3 sides
   of the tilted square, and the bottom two form exactly the side-middle slanted right triangle (the purple V of
   sol1-slanted L5–L6). Fix in `Thumb`: replace the third ghost `[[2, 0], [2, 1], [1, 0]]` with `[[2, 0], [0, 0], [2, 1]]`
   (a 2×1 upright; hypotenuse (0,0)–(2,1) has slope ½), so no two hypotenuses meet at a square corner on a dot.

3. **MUST: Rule not exactly true / unexplained gap (kid test).** sol1-slanted L1 "A slanted leg cuts across a little
   square, one across and one up." Legs can also slant one across and two up, or corner to corner; the video never rules
   them out, so the kid can't tell 8 slanted triangles is the full list (the twin `isosceles-right-9-dots` does this in
   `sol1-more`). Fix:
   - L1 → "The shortest slanted leg cuts across a little square, one across and one up."
   - New line after L7 (corner dot): "Longer slants, like one across and two up, never get a partner leg here."
     Visual: from (0,0) a purple leg to (1,2), label "1 across, 2 up" (48 px, VIO) at about (720, 600); its perpendicular
     partner dashed grey toward (2,−1) with a red Cross where it leaves the grid (same style as L7). Numbers: 1, 2.
     (True: checked every (±1,±2)/(±2,±1) and (2,2) leg on the 3×3 grid; none has an on-grid perpendicular partner,
     consistent with verify.py's 44.)

4. **MUST: Shown ≠ said, traps L5 (E).** The card shows `8 × 2 = 16` and `36 + 16 = 52`, but the line never says 16 or
   36. Fix line: "Choice E, fifty-two, counts all eight slanted ones twice: thirty-six plus sixteen." Time `16` to
   "sixteen" and the `36 + 16 =` row to "thirty-six", `52` right after.

5. **NICE: ×4 ticks early, sol1-slanted L6.** `sm[3] = b5 + 154`, "four" is at +162 → ×4 shows 8 frames before the word.
   Set `sm[3] = w(5, 'four')` (as L4 already does with `w(3, 'four')`).

6. **NICE: variant-answer L3 wording.** "lost its partner through the center": the lost partner IS the center dot. →
   "A side's middle dot lost the center as a partner. Two times one is two each: eight more."

7. **NICE: orphan label, variant-answer L5–L6.** The tilted square ends at `L(4)` but "4 stay" stays under the bottom dot
   with nothing above it. Give that `Label` `end={L(4)}`, or keep the `SIDEM` Tris until `end`.

8. **NICE: sol1-upright L2.** The column bar starts at "column" (~0.75 s before L3) and is cut at `L(2)`; it is barely seen.
   Set both bars' `end={L(2) + 20}`.

9. **NICE: near-twin wording.** sol1-upright L6 "A triangle has only one square corner, so none of these repeat." is
   almost verbatim from `2026-11-17-right-triangles-two-rows` ("…so none repeat."). → "Each triangle has just one square
   corner, so we never count one twice."

10. **NICE: KaTeX spacing.** Split parts render "8× 2", "4× 4", "1× 4" with a missing space after ×
    (traps E, variant-answer L2, sol2 L5). Put the × with its right operand (`T\`8\``, `T\`\\times 2 =\``) or add `\,`.

11. **NICE: E trap card has no mini figure** (A, B, D do). Add a PE mini grid with the 8 slanted ghosts in red, drawn
    at "slanted".

## Fixed
1. done: Thumb now "Only 36?" (36 red); hooks.txt row appended.
2. done: third thumb ghost is now the 2×1 upright (hypotenuse (0,0)-(2,1)).
3. done: L1 "The shortest slanted leg…"; new line "Longer slants, like one across and two up, never get a partner leg here." with purple (0,0)-(1,2) leg, "1 across, 2 up" label, dashed partner + red cross (sol1-slanted indexes after L6 shifted by one).
4. done: trap E line says "thirty-six plus sixteen"; 16 / 36 + 16 / 52 timed to those words.
5. done: sm[3] = w(5, 'four').
6. done: variant-answer L3 reworded; dashed line and cross re-keyed to "center".
7. done: "4 stay" label ends at L(4).
8. done: column/row bars end at L(2) + 20.
9. done: sol1-upright L6 reworded; chip and arrow re-keyed.
10. done: × kept with right operand (`\times\,N`) in traps E, variant-answer L2, sol2 L5.
11. done: E trap card has a mini grid with the 8 slanted ghosts in red; E rows moved right (x = XB + 300).
Duration 292.7 s (4:53); meta.json chapters re-copied; voice check, name_check, verify.py OK; all stills re-read.
