# Review: 2026-12-14-square-in-quarter-circle

Verdict: FIXES 3 MUST + 5 NICE. Math is correct. Blind re-solve: P = (a, 0), Q = (0, b), so Rt = (a+b, a) and
T = (b, a+b). Both are on the arc, so a = b = x, (2x)² + x² = 100, x² = 20, square = 2x² = 40, answer B 25π − 40. The
variant gives 100π − 160. verify.py: ALL CHECKS PASS. Pre-pause off-scale rulers read A/C, never B. Trap stories hold:
E is the whole circle; D uses 25π − x²; A has diagonal 10, so x = 5 and the corner (10, 5) gives 125 > 100; C has
x = 4, so the corner (8, 4) gives 80 < 100. The question card and choices are up by 6.9 s, intro 5.8 s, runtime 5:12,
every chapter ≥ 10 s. Near-twin (square-in-semicircle): no copied scenes or wording.

1. **MUST: packaging leak, the "which is bigger" hook.** If the square wins (shaded < square), the square must be over
   25π/2 ≈ 39.3. That rules out C and D next to the answer. Change the whole "contest" thread:
   - narration.json intro L1 → `"Alma's square leans in a quarter circle. How much is shaded?"` (11 words; distinct
     from hooks.txt; update line 217 there).
   - Intro visuals: drop the "Guess first!" pill and the alternating shaded/square pulses. Keep the "Alma's square" pill
     and arrow. Keep the "the shaded part" pill with one gentle pulse of the shading on "shaded".
   - sol1-answer: replace L4–L6 (the "And the question we started with?…", "So the shaded part is just over thirty-eight.",
     "The square wins…") with ONE line that keeps the math as a check:
     `"As a check, twenty-five pi is just over seventy-eight, so just over thirty-eight is shaded."`
     On screen: drop the "Which is bigger?" card, the bars and the crown. Show two rows on the right panel:
     `25π → just over 78` (on "seventy-eight"), then `shaded → just over 38` (on "thirty-eight"), both ≥ 56 px.
   - Re-voice the two changed lines only, then regenerate the chapter lines in the meta description (Solution 2 onward
     shift by about −8 s).
2. **MUST: the title and thumb sell the comparison too.**
   - meta.json title → `Tilted Square, Radius 10: Shaded Area? | AMC 8 Geometry` (55 chars).
   - Thumb hook "Pick a Side!" → **"What's Left Over?"** (shares no word with the title; not in hooks.txt). In the thumb
     figure, remove the purple "?" inside the square and the purple square outline (plain dark outline). Keep the one
     "?" in the shaded part.
   - Description line 1 → `A square sits in a quarter circle of radius 10, one corner on each straight edge and two
     on the arc. What is the area of the shaded region?` (drop "Which is bigger, the square or the shaded leftover").
   - brief.md "Hook pattern" / thumb sections: update to match (records only).
3. **MUST: traps L1 (E), the ghost full circle.** The dashed circle around O (r = 420) runs below y ≈ 860 through the
   Vantee logo and the caption box (seen at the line-end still). Fix: draw only the part above the floor, i.e. the
   ghost arcs from (940, 830) over the top to (100, 830) (the upper half circle). Then add a small full-circle icon in
   the trap card next to `π × 10² = 100π` (r ≈ 50 px, one quadrant filled `#cfeee0`, rest dashed red), so "whole circle
   vs a quarter" still reads.
4. **NICE: sol1-equal L3 and sol2 L4, the green "x" / "1" leg labels.** The labels at F.x + 34…50 (≈ x 930–946) sit right
   on the arc stroke, and the sol2 "1" is pale. Move both to the inside of the leg: `x = g.F[0] - 40`, same y. Make
   the sol2 "1" solid GRN at full opacity. (The builder's sol1-equal L3 labels are otherwise right: "2x" on the floor,
   "10" on the radius, "radius = 10" chip.)
5. **NICE: sol2 L3, the ½ tags (builder's unverified spot).** They read correctly (4 tags, `\dfrac{1}{2}` 56 px, and the
   rows `4 cells − 4 × ½ cell`, `square = 2 cells` are right). But the tags cover most of each triangle. The top-left tag
   overlaps the arc, and the bottom-left one crowds the "O" label. Push each tag further out along its slide direction
   (`c.d * 42 * s` → offset the label by `c.d * 90`) so the tags sit beside the triangles. Keep the bottom tags above
   y 860 by placing them beside the triangle (x offset) instead of below it.
6. **NICE: traps L4 (A), where 50 comes from.** "square = 50" appears with no reason given (it isn't said either).
   Reword L4 (same meaning, adds the "where from"): `"Choice A, minus fifty, makes the square's diagonal a full
   radius, ten. Half of ten squared is fifty."` Show `square = 10² ÷ 2 = 50` on "fifty".
7. **NICE: sol1-equal L2 wording.** "Their triangles share the long leg" suggests one shared segment. They are two
   different legs of equal length. → `"Their triangles have the same long leg, x plus y. So the short legs match too:
   x equals y!"`
8. **NICE: sol2 L1, the "no square roots" claim.** Solution 1 never took a square root either (it stopped at x² = 20),
   so "faster way, with no square roots at all" is a false contrast. → `"Here's a faster way: just count little squares.
   Draw a grid of x by x squares."`

Checked and fine: off-scale Figure P on every pre-pause frame and on the thumb (1.2 vertical stretch); no x/y/grid
before the pause; ✓ on B only at sol1-answer L3; the variant card has no choices; 160 and 100π − 160 appear only
in variant-answer. sol1-pyth L4 "square = 40" and the "40" in the square land on "forty". Captions stay within 2 lines.
pinned_comment is present and meta.json is valid.

## Fixed
1. done: intro hook now "This square leans in a quarter circle. How much is shaded?" ("Alma" misheard by TTS, name dropped); no Guess-first pill or alternating pulses; sol1-answer L4-L6 replaced by one check line, rows `25π → just over 78`, `shaded → just over 38`, bars/crown/card removed; hooks.txt row appended.
2. done: meta title, description line 1 + chapters, thumb "What's Left Over?" (plain outline, one "?"), brief.md note.
3. done: trap E ghost is the upper half only, plus a small full-circle icon (one quadrant filled).
4. done: sol1-equal L3 / L1-2 and sol2 "1" labels moved inside the leg (x - 40); sol2 "1" solid green.
5. done: sol2 half tags pushed beside the triangles (bottom ones raised above the caption).
6. done: traps L4 reworded, `square = 10² ÷ 2 = 50` on the second "fifty".
7. done: sol1-equal L2 reworded.
8. done: sol2 L1 reworded.
Duration 305.7 s (5:06). Voice check, name_check, words.json, stills of all scenes re-read.
