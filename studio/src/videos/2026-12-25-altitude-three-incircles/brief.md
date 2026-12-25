# Builder brief: 2026-12-25-altitude-three-incircles

Question id: `amc_practice_amc10_geometry_template:c1-091` (AMC 10, level 4)
Prompt: In right triangle ABC, ∠C = 90° and CD is the altitude to AB. The circles inscribed in △ACD and △BCD have radii 6 and 8. What is the radius of the circle inscribed in △ABC?
Choices: A 7, **B 10 (correct)**, C 12, D 14, E 20. Variant (whole 17, one piece 8): **15**.
Core trick: the two pieces and the whole are similar with hypotenuses AC, BC, AB, so the inradii obey 6² + 8² = r².

`verify.py` asserts every number below. Line refs = `scene[i]`, 0-based. Hook pattern: **trap-first**, as assigned.
Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="You have got this!" />`.
App-first (`"mp4": "pending"`): do NOT render video.mp4. Replace `CHAPTERS` in meta.json with the lines tts.py prints.
Related video, not a duplicate: `2026-11-30-altitude-twin-incircles` has the same figure but asks for the distance between the centers (corner squares). Its figure helpers may be reused.

## Title + thumb pairs considered
1. **"Incircle Radii 6 and 8: It's Not 14! | AMC 10 Geometry" + "Just Add?"** (chosen)
2. "Two Small Circles, One Big One | AMC 10 Geometry" + "6 + 8 = ?"
3. "One Altitude, Three Incircles | AMC 10 Geometry" + "How Big?"
4. "Circles 6 and 8 Hide a Bigger One | AMC 10 Geometry" + "Is It 14?"
5. "Can You Add Circle Sizes? | AMC 10 Geometry" + "Think It's 14?"
Chosen over #4 because it carries the search word "incircle" and names the trap; the thumb asks about the same mistake in different words.

## Global rules
- Never show r = 10, 10², 100 or highlight choice B before `sol1-pyth[4]`. Until then the big circle is labelled "?" (`asked` on: "r = ?").
- No side lengths (18, 24, 30, 32, 40, 50) before `sol3-build`. No "similar" before `sol1-angles[3]`.
- In the variant, never show 15 or 225 before `variant-sol[2]`/`[3]`: the other piece's circle is "?".
- Everything is to scale. Don't write "not to scale", don't draw a ruler or a unit grid.
- Colours: left piece ACD + its circle primary `#0cc281`; right piece BCD + its circle secondary `#7b61ff`; whole triangle ink `#333`, big circle DASHED ink with no fill (it overlaps both small circles). Small circles: light tint fill. Traps `#ef4343`, correct `#21c45d`.
- Maths in KaTeX, `\dfrac`, ≥ 48 px. Stage above y ≈ 860. `<Countdown seconds={5}>` on both pause cards.

## Figure (maths plane, y up, equal axes; one helper P in every scene)
- D (0, 0), A (−18, 0), B (32, 0), C (0, 24). Right angle at C (30-40-50). Right-angle marks at C and at D.
- Circle in ACD: center (−6, 6), radius 6. Circle in BCD: center (8, 8), radius 8. Circle in ABC: center (2, 10), radius 10; it touches AB at (2, 0), AC at (−6, 16), BC at (8, 18). It crosses CD: correct.
- P(x, y) = (410 + 17x, 700 − 17y): A at (104, 700), B at (954, 700), C at (410, 292). Right panel x 1010–1880.
- Labels "6" and "8" sit on a drawn radius of each small circle. Use the vertical radii down to AB (at x = −6 and x = 8); the big circle's "?" goes on its radius to BC, center (2, 10) → (8, 18), clear of the others.

## Lined-up copies (`sol1-angles[4]` to `sol1-pyth`, `sol2`)
- Same orientation: hypotenuse at the bottom, short leg on the left, right angle on top. Left to right: piece ACD (bottom A–C), piece BCD (bottom C–B), whole (bottom A–B).
- Vertices (left, right, top): ACD = A, C, D; BCD = C, B, D; ABC = A, B, C.
- With s = 10 px/unit, bottoms are 300, 400, 500 px and heights 144, 192, 240 px. Put bottom-left corners at (180, 620), (620, 620), (1160, 620). In each copy the top is above the point 0.36 of the way along the bottom, and the circle has center 0.4 along the bottom, 0.2 × bottom up, radius 0.2 × bottom.
- The pieces must FLIP as well as turn (they are mirror images of the whole): animate a flip (scaleX through 0), then a turn. The colours stay with the pieces.

## Scenes
- **intro**: frame 0 = the full figure, all three circles, "6", "8", "?". [0] red "? = 6 + 8 = 14" slams in on the panel, then a red strike on "Nope". [1] dashed circle pulses.
- **question**: figure left; the full question card + choice row A–E from the scene's first frame. [0] name line, no wordmark. [1] sweep the right angle at C, then CD with its right-angle mark at D. [2] left circle + "6", then right circle + "8". [3] dashed circle + "?".
- **asked**: [0] right-angle mark at D, tint the two pieces and slide them apart by about 1 unit, then back. [1] "6" and "8" tick, dashed circle glows and its three touch points on AC, BC and AB pop.
- **try1**: pause card, question and figure still visible.
- **sol1-angles**: [0] single arc at A, outlines of ACD and of ABC flash in turn. [1] right-angle marks at D and C; the third angles (at C in ACD, at B in ABC) get double arcs. [2] at B the double arc for BCD and ABC, right angles at D and C, then the single arc at C in BCD. [3] panel "same angles → similar". [4] the lined-up copies, each with its arcs (single left, double right).
- **sol1-scale**: [0] small demo in the panel: a triangle with its circle grows ×2, radius "1" → "2". Replace it with the copies on [1], bottoms glowing. [2] left copy: right angle "D" on top, bottom "AC". [3] middle bottom "BC", right bottom "AB". [4] row "AC : BC : AB = 6 : 8 : r", each radius label linked to its bottom.
- **sol1-pyth**: main figure back. [0] AC in green, BC in purple, AB in ink, tags "leg", "leg", "hypotenuse". [1] "AC² + BC² = AB²". [2] "(6k)² + (8k)² = (rk)²", then "36k² + 64k² = r²k²" is NOT yet spoken, so show "6²k² + 8²k² = r²k²" and strike k² in ALL three terms. [3] "6² + 8² = r²". [4] "36 + 64 = 100", "r = 10", badge B, the big circle's "?" becomes 10; chime at the end of the line.
- **sol2**: [0] the two tinted pieces fill ABC: "left + right = whole". [1] a triangle tiled by 4 half-size copies (join the midpoints of its sides), "× 2 wide, × 2 tall → 4 times the area". [2] "area ∝ radius²" written in words: "area grows like radius × radius". [3] "36 shares" in ACD ("6 × 6"), "64 shares" in BCD ("8 × 8"). [4] "36 + 64 = 100 = 10 × 10", big circle labelled 10, chime at the end.
- **sol3-shape**: [0] "AC : BC = 6 : 8 = 3 : 4". [1] three small copies tagged "3-4-5". [2] a large 3-4-5 triangle: right angle (0, 0), (3, 0), (0, 4), ~130 px/unit, circle center (1, 1), radius 1 with "1?". [3] shaded 1 × 1 square at the right angle; legs split as 1 + 2 and 1 + 3. [4] equal marks: 2 and 2 at (3, 0), 3 and 3 at (0, 4); long side "2 + 3 = 5 ✓" (touch point (1.8, 1.6)).
- **sol3-build**: main figure. [0] ACD: AD 18, CD 24, AC 30, "6 × (3, 4, 5)". [1] BCD: CD 24, DB 32, BC 40, "8 × (3, 4, 5)". Show the pieces slightly apart, each with its own CD label. [2] they snap together, one "24" on CD. [3] under AB "18 + 32 = 50 = 10 × 5", big circle 10. [4] two pills: "speed → square the radii", "check → build it".
- **traps** (figure left, one card at a time on the right, in this order):
  [0] "whole = 100 shares". [1] D: "6 + 8 = 14", "14² = 196 > 100". [2] AC and BC unfold into one straight line (grey ghost), then back to the right angle; keep the D card. [3] A: "(6 + 8) ÷ 2 = 7", "7 < 8", flash the right piece inside the whole. [4] C: "24 ÷ 2 = 12"; red circle center (0, 12), radius 12, touching AB at D and reaching C. It crosses the legs at (−11.52, 8.64) and (11.52, 15.36): shade red the parts outside the triangle. [5] E: "2 × 10 = 20", horizontal diameter of the big circle from (−8, 10) to (12, 10); clip nothing, it stays inside the triangle.
- **variant**: new triangle, D (0, 0), A (−64/3, 0), B (75, 0), C (0, 40). Whole circle center (7, 17), radius 17; left piece center (−8, 8), radius 8; right piece center (15, 15), radius 15, labelled "?". About 8.5 px/unit. Question card on the right: "An altitude cuts a right triangle into two pieces. The inscribed circles of the whole triangle and one piece have radii 17 and 8. What is the radius in the other piece?" [1] pulse 17, then 8. [2] pulse "?".
- **try2**: pause card, card + figure visible.
- **variant-sol**: [0] "□ + □ = 17²". [1] "8² + r² = 17²". [2] "r² = 289 − 64 = 225". [3] "15 × 15 = 225", "r = 15", badge, chime at the end of the line. [4] red card "17 − 8 = 9 ✗".
- **recap**: first figure with its three circles, 6, 8, 10. [0] pieces tint in turn. [1] "small² + small² = big²" under it. [2] SignOff.

## Thumb (`ThumbFrame`, chip "AMC 10 Practice")
Hook "Just" / "**Add?**" ("Add?" in red). Right: the first figure, big (about 12.5 px/unit, 625 px wide), green circle with a large "6", purple circle with a large "8" (numbers at the outer side of each circle, clear of the dashed line), bold dashed big circle with a red "?" near its top. No 10, no 14, no choices, no vertex letters.
