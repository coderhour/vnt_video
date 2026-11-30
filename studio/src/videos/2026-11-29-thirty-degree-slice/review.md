# Review: 2026-11-29-thirty-degree-slice (independent, SKILL §8)

**Verdict: FIXES 0 MUST + 6 NICE.** The video can ship as it is. The NICE items are small layout and clarity fixes.

## What I checked
- **Math.** I re-solved it without looking: BE = 6·tan30° = 2√3, AE = AF = 4√3 and ∠EAF = 30°. Height from F = 2√3, so the
  area is ½·4√3·2√3 = **12 (B)**. Solution 1 also checks out: 36 − 2·6√3 − (24 − 12√3) = 12, with ECF = (6−2√3)²/2 = 24 − 12√3.
  Variant with side 9: BE = 3√3, AE = 6√3, height 3√3, area ½·54 = **27**. `verify.py` passes. Every trap story is true
  as spoken: D 24 = 4√3·2√3 (no ½), E 48 = 4√3·4√3, C 18 = half the square (ours is 12/36 = ⅓), A 6 = ½·2√3·2√3.
  The rules are exactly true: "longest side is twice the short leg" and "when two sides meet at 30°, the height is half of one of them".
- **Leaks / off-scale.** Before the pause the figure is drawn at 37°. Measured against the side labelled 6, the drawn
  triangle is 7.8, which is nearest 6, not 12. The drawn ∠EAF is 16°, and no other ruler is on screen. Nothing on screen
  shows 12, 2√3, 4√3, a height or a ✓ before sol1-answer L3. "= 36 − 24" appears at L2 without its result. 54 first shows at
  variant-answer L3 and 27 at L4. The reveal captions end in "…", and the answers come in their own lines.
- **The morph** (builder's question), rendered at sol1-plan frames 0/6/12/18/24/32/44. The scene cut already moves and
  enlarges the figure (try1: 340 px on the right → 440 px on the left). The angle change (frames 10–36) then plays during
  "Welcome back!", so it reads as "here's the figure again", not as a different problem. It doesn't confuse, and nothing
  before the pause points at the answer. A tag would make it explicit (item 4).
- **Packaging.** Intro 6.3 s. The full question card and the A–E chips are up at 6.3 s and stay through try1. The hook
  "Ever cut a pizza slice…" is unlike every other hook in hooks.txt, claims no size, rules out no choice and names no
  method. The title is 58 chars, starts with the hook, ends "| AMC 8 Geometry" and doesn't give the answer. The thumb "How Big a Slice?" shares
  no word with the title, reads at phone size and uses the off-scale figure, with no 12 and no choices. The description
  follows §7, ends its line 4 with "(Level 5 of 5)", and has 7 chapters, the shortest 22 s. pinned_comment is present,
  duration 5:50.
- **Visual.** No caption is over 2 lines, nothing on the stage is below y ≈ 860, and all math is ≥ 48 px. The longest
  row (sol1-corners L4) ends at x ≈ 1866.

## Fix list

1. **NICE: sol1-legs L4 and variant-answer L1 (Composition.tsx `Legs`, `VarAnswer`).** The purple side label beside BC
   sits on the same baseline as the working row to its right. Read across, it gives "2√3 = 2√3" (legs L4: the label
   is at (670, 631), the `= 2√3` row at x 740, y 570) and "3√3  AE = 2 × 3√3 = 6√3" (variant L1: the label at (710, 631),
   the row at x 800, y 610).
   Fix: in `Legs`, move the three L4 rows to x = 820 and up: `BE = 6/√3` y 150, `= 6√3/3` y 310, `= 2√3` y 470.
   In `VarAnswer`, use `VX = 880` for the L1 window only (the rows fit: the longest ends ≈ 1400).

2. **NICE: the upper "30°" label (∠DAF) touches side AD in every true-scale scene** (sol1-plan, sol1-answer, sol2,
   variant, try2). In `Arcs30`, `lr = max(0.4·S, 175)` puts the label centre about 45 px right of AD, so its left edge sits on the line.
   Fix: `const lr = g.th === 30 ? g.S * 0.5 : Math.max(g.S * 0.4, 175);` For S = 440 the label centre moves to (187, 557),
   clear of AD (x 130) and of AF (x ≈ 253 at that y). In sol2 it still clears the middle "30°" at (300, 600).

3. **NICE: sol2 L3–L6 and variant-answer L2–L4.** The "height" label, then the "2√3" / "3√3" label at
   `(hh[0] + 85, hh[1])` (≈ 561, 410 in sol2), lies across edge FE (x ≈ 527 at that y) and pokes out of the square.
   Fix: put it outside BC at `(E[0] + 95, hh[1] - 20)` with `a="start"`, and add a thin MUTED leader `Seg` from
   `mid(F, H)` to `(E[0] + 85, hh[1] - 20)`. The E label at y ≈ 493 stays clear.

4. **NICE: sol1-plan L1, the off-scale → true-scale morph.** The morph is not announced. Add a small muted tag so an
   attentive kid knows why the slice just got wider:
   `<Label x={350} y={215} start={8} end={at(scene, 0) + 100} size={48} color={MUTED}>drawn to scale</Label>`
   It is centred over the figure (top label D/F at y ≈ 290). No narration change is needed.

5. **NICE: sol1-legs L2–L3, a kid jump.** The voice never says the short leg is 1 and the longest is 2. The "2" and
   "1" labels appear silently, and then L3 says "two squared minus one squared". The Pythagorean step isn't named either.
   Re-voice L3 (and keep `captions` in sync):
   "Say the short leg is one, so the longest is two. Then two squared minus one squared is three."
   → caption "Say the short leg is 1, so the longest is 2. Then 2² − 1² = 3."
   Add a new L4: "So the long leg is root three: root three times the short leg."
   → caption "So the long leg is √3: √3 times the short leg."
   Keep the "1" label on 'one' and the "2" on 'two' of the new L3, and move the `long = √3 × short` row and the √3 label
   to the new L4. This adds ~3 s (5:53).

6. **NICE: traps L2.** The amber "24" in the base × height rectangle sits on line AF. Move it into the part of the
   rectangle outside the triangle: `<Tx x={1190} y={560} …>24</Tx>`. AF is at x ≈ 1245 at that y and edge A2F at
   y ≈ 471, so it clears both.
   Optional: sol1-legs L2's side picture omits the three 60° marks the brief asked for. Adding small "60°" labels at the
   equilateral triangle's three corners would make "half of an equilateral triangle" something the kid can see.

## Fixed
1. Legs L4 rows moved to x 820 (y 150/310/470), VarAnswer L1 window uses x 880: done.
2. Upper 30° label (DAF) moved out to 0.5·S at true scale (upper arc only, so the sol2 lower 30° keeps clear of the 4√3 label): done.
3. Sol2 / variant-answer "height" and 2√3 / 3√3 labels moved outside BC with a muted leader (x = E+22; label ends before the "when to use" box): done.
4. "drawn to scale" tag on sol1-plan: done.
5. Legs L3 re-voiced and a new L4 added (captions in sync, labels 1 / 2 keyed to "is one" / "is two", √3 and long row on new L4); chapters re-copied into meta.json: done. Video is now 5:56.
6. Traps L2 "24" moved to (1190, 560): done. Optional 60° marks on the equilateral picture: skipped (optional).
