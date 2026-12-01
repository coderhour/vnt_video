# Builder brief: 2026-12-01-mirror-triangle-light

Question: amc_practice_amc10_geometry_template:c2-044. Answer **13** (choice C, index 2). Choices A 7, B 12, C 13, D 14, E 16.
`verify.py` asserts everything below (exact simulation of the reflections == lattice crossing count, traps, variant, figure distances).
Hook pattern: trap-first (as assigned). Sign-off: "You have got this!" (SignOff text="You have got this!").
NOTE: the choice letter C and vertex C clash. On screen always pair choices with their values ("B · 12"), and never say "choice C" (the script doesn't).

## Shared geometry (one coordinate system for the whole video)
Lattice basis: AB = (1,0), AC = (1/2, sqrt3/2). Screen: px(a,b) = (200 + 180*(a + b/2), 790 - 155.88*b)  (unit U = 180, y up).
- A = px(0,0) = (200,790), B = px(1,0) = (380,790), C = px(0,1) = (290,634).
- D = 5/8 AB + 3/8 AC = px(5/8,3/8) = (346,732) (on BC, 3/8 of the way from B to C).
- End corner E = px(5,3) = (1370,322). The straight path is A -> E. It lies inside the parallelogram A, px(5,0)=(1100,790), px(0,3)=(470,322), E.
- Grid inside that parallelogram: lines a = 0..5 (parallel to AC, colour 1, e.g. secondary #7b61ff), lines b = 0..3 (parallel to AB, colour 2, e.g. amber/orange), lines a+b = 1..7 (parallel to BC, colour 3, e.g. teal/primary #0cc281 darker). Drawn thin (2–3 px), grid-corner dots r <= 6, path stroke <= 6 px: the nearest grid corner is only ~22 px from the path (verify.py), so a fat stroke would look like it passes through one. It does NOT pass through any.
- The 13 crossings in order along the path (t = fraction of the trip, screen point, family):
  1/8 (346,732) BC-family [= D] · 1/5 (434,696) AC-fam · 1/4 (492,673) BC · 1/3 (590,634) AB-fam · 3/8 (639,615) BC · 2/5 (668,603) AC · 1/2 (785,556) BC · 3/5 (902,509) AC · 5/8 (931,498) BC · 2/3 (980,478) AB · 3/4 (1078,439) BC · 4/5 (1136,416) AC · 7/8 (1224,381) BC.  (Counts: AC-fam 4, AB-fam 2, BC-fam 7.)
- Corner labels in the grid (for the "every grid corner is a copy of a corner" line): corner (i,j) has label 'ABC'[(i+2j) mod 3]. E = (5,3) is a copy of **C** (don't say it in narration for the main problem; fine as a small label). Variant end (5,2) is a copy of **A**.
- For the small "real triangle" views (intro/question/asked), use the bank figure: big equilateral ABC (A bottom-left, B bottom-right, C top) with ray A -> D, D 3/8 of the way from B to C; tick BC into 8 equal parts with BD = 3 parts, DC = 5 parts. Right panel for text at x >= 1100 in those scenes. Stage above y ≈ 860.
- Optional (nice in intro/thumb): the real zigzag inside ABC. Bounce points (side, fraction from first-named vertex): BC 3/8, AB 2/5, CA 3/4, AB 2/3, BC 1/8, AB 4/5, CA 1/2, BC 1/5, AB 7/8, BC 1/3, CA 1/4, BC 3/5, AB 5/8, then arrives at C. ("CA 3/4" = 3/4 of the way from C to A.) Draw only the first 2–3 segments in the intro so the count isn't shown.

## Scenes
**intro** (chapter "The question", ≤ 8 s): figure on screen from frame 0: triangle ABC as mirrors (thick light-blue/silver sides), ray A -> D glowing, then the first 2 reflected segments drawn (D -> AB at 2/5 -> CA at 3/4). L0: red trap chip "12?" with a strike-through on "It's wrong". L1: ray glows/pulses.

**question**: full question card on the right (prompt text + choice row "A 7 · B 12 · C 13 · D 14 · E 16"), figure left by ~8 s. L1 "Hi, I'm Vantee." no visual change. L2 mirror sides shimmer. L3 ray A->D draws. L4 BC tick marks: 3 parts B->D, 5 parts D->C, label "BD : DC = 3 : 5". L5 small angle-in = angle-out marks at D (equal arcs on both sides of the normal; schematic only). L6 corners pulse. L7 "count D ✓, not the stop ✗" chips. L8 choice row highlights each choice as spoken.

**asked**: L0 zigzag concept: highlight "until it first reaches a corner". L1 "Count: bounce at D = 1" chip; "stop at corner = 0" chip.

**try1**: PauseCard, question visible, Countdown seconds={5}.

**sol1-unfold** (chapter "Solution 1: Unfold the mirrors"): switch to the grid coordinate system (U = 180). Start with only ABC + ray A->D.
- L0 messy zigzag (the real bounce path, faded) then fade it out.
- L1 mirror icon/caption "mirror = window to a copy".
- L2 reflect ABC across BC: copy A'BC with A' = px(1,1) = (470,634) flips in (rotate-about-BC flip animation). The ray continues STRAIGHT from D into the copy (extend the line toward E, just inside the copy).
- L3 show the real bounced segment D -> (point on AB at 2/5 from A, = px(2/5,0) = (272,790)) in ghost colour, and its mirror image = the straight continuation inside the copy; draw a dashed fold line BC between them.
- L4 "bounce = crossing a line" label on D.
- L5 keep flipping: grow the triangle grid over the parallelogram (copies appear one by one along the path, then the rest fade in). Grid lines coloured by family from here on.
- L6 the full straight path A -> E draws (do NOT show E's label "5,3" yet, no counter).
- L7 label a few grid corners with A/B/C using the (i+2j) mod 3 rule (e.g. corners (0,0) A, (1,0) B, (0,1) C, (1,1) A, (2,0) C, (2,1) B).

**sol1-aim**: 
- L1 big triangle A, px(8,0), px(0,8) is too tall for the frame: instead show the scaled triangle partially: draw from A the long sides along AB to px(8,0) = (1640,790) and along AC (clipped at the frame top), and the big BC side = line a+b = 8 (only its segment from px(8,0) to px(5,3) and a bit beyond, clip above y = 120). Or scale the whole figure down for this scene (fine as long as px(8,0) and px(5,3) are visible).
- L2 ray A -> D extended, D marked (it stays on the same line).
- L3 tick the big side into 8 small steps (between grid corners (8,0),(7,1),(6,2),(5,3),(4,4)…).
- L4 three steps from the B end: (8,0)->(7,1)->(6,2)->(5,3): hop a dot along them, landing on E.
- L5 show the path to E as "5 steps along AB" (arrow A -> px(5,0)) then "3 along AC" (arrow px(5,0) -> E); TeX "8D = 5\,\vec{AB} + 3\,\vec{AC}" optional, at ≥ 48 px.
- L6 tick marks on the path at fifths (t = k/5, the AC-family crossings, colour 1) labelled "AB steps whole".
- L7 tick marks at thirds (t = 1/3, 2/3, AB-family crossings, colour 2): no tick coincides until E. E gets a corner badge "first corner".

**sol1-count**: path A -> E on the grid. L0 caption-side label "crossing = bounce". L1 first crossing D at (346,732) highlighted + counter "1". L2–L3 a light dot travels A -> E; each crossing point (list above, in order) pops a small marker in its family colour and the counter ticks 1 … 13 (soft tick SFX). The counter ends at 13 right BEFORE the dot reaches E (finish the run by the end of L3). L4 E circled with "stop, not a bounce" (grey). L5 Answer reveal: "13 bounces" (success green), chime at END of the line.

**sol2** (chapter "Solution 2: Three families of lines"): same grid, path drawn, crossing markers cleared.
- L1 the three families light up one at a time in their colours (legend: "∥ AC", "∥ AB", "∥ BC").
- L2–L3 only AC-family lines bright; markers on the 4 interior crossings; line a=5 through E flagged "passes through the end". Row "5 − 1 = 4".
- L4 AB-family: 2 markers; b=3 through E. Row "3 − 1 = 2".
- L5–L6 BC-family: 7 markers; a+b = 8 through E. Row "5 + 3 = 8, 8 − 1 = 7".
- L7 a zoom-in on two nearby crossings (e.g. t=3/5 (902,509) and 5/8 (931,498)) showing they are separate points.
- L8 Row "4 + 2 + 7 = 13" with Answer chip.
- L9 small "big numbers → count by family" note.

**traps** (chapter "Common traps"): four red trap cards, each with value + sum:
- "B · 12" = 13 − 1 (forgot D). 
- "D · 14" = 13 + 1 (counted the stop).
- "A · 7" = only ∥BC lines (show the 7 BC-family markers alone).
- "E · 16" = 5 + 3 + 8 (end corner counted once per family): show E with three family lines through it, then L4 "1 corner = 1 stop, not 3 bounces" with the three lines collapsing to one stop mark.

**variant** (chapter "Your turn: a variant"): triangle ABC with D' on BC, BD':D'C = 2:5 (BC in 7 ticks, D' = 5/7 AB + 2/7 AC = px(5/7,2/7) = (354,746)). Question card text: "BD : DC = 2 : 5. Bounces? (count D, not the stop)".
**try2**: PauseCard seconds={5}.
**variant-sol**: grid parallelogram A, px(5,0), px(0,2), px(5,2) = (1280,478). Path A -> px(5,2). L0 arrows 5 along AB + 2 along AC. L1 "5, 2: no common factor". L2 rows "5 − 1 = 4", "2 − 1 = 1", "7 − 1 = 6", "4 + 1 + 6 = 11", Answer chip 11 (chime at end of line). L3 the end corner labelled "A" (copy of A; (5+4) mod 3 = 0) with a little home icon.

**recap** (chapter "Recap"): L0 key idea card "Flip the shape, not the light." L1 "bounces = line crossings · count each family, then add". L2 `<SignOff start={at(scene, 2, 0.1)} text="You have got this!" />`.

## Thumb (Thumb export, ThumbFrame)
- Chip "AMC 10 Practice".
- Hook (96 px): **"How Many Bounces?"** (does not share a word with the title "Light in a Mirror Triangle: It's Not 12! | AMC 10 Geometry").
- Figure: big mirror triangle ABC (silver sides), D on BC with 3:5 tick split, glowing ray from A to D plus the first 3 bounce segments (D -> AB 2/5 -> CA 3/4 -> AB 2/3) fading out, with a small "?" near the zigzag. Never show 13 or the full path / grid count.

## Title choice (5 pairs considered)
1. "Light in a Mirror Triangle: It's Not 12! | AMC 10 Geometry" / "How Many Bounces?"  ← chosen
2. "Think It's 12 Bounces? Mirror Triangle | AMC 10 Geometry" / "Flip the Room?"
3. "Laser in a Triangle of Mirrors: Not 12! | AMC 10 Geometry" / "Where Does It Stop?"
4. "Mirror Triangle: 12 Bounces Is a Trap | AMC 10 Geometry" / "Unfold the Light?"
5. "A Light Ray Bouncing in a Triangle | AMC 10 Geometry" / "Think It's 12?"
#1 beat #2: it leads with the concrete picture (light + mirror triangle) and the trap number while leaving "bounces" free for the thumb, so title and thumb don't repeat each other.
Query test: "AMC 10 light reflection triangle", "mirror triangle bounces problem", "light bouncing in equilateral triangle" → light / mirror / triangle in title, bounces / reflecting / equilateral in description lines 1 and 4.
