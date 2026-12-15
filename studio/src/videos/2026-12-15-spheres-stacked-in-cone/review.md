# Review: 2026-12-15-spheres-stacked-in-cone

Verdict: **FIXES 4 MUST + 8 NICE**. Math is correct: I re-solved it without looking first (r1 = 3/2, ratio 1/4, V1 = 9π/2, T = 32π/7;
variant r1 = 4/3, ratio 1/9, S = 36π/5), and verify.py passes. All four trap stories are true as spoken (A: 9π/2; C: 9π/2 ÷ 7/8 = 36π/7;
D: 9π/2 ÷ 3/4 = 6π; E: 2 · 9π/2). Nothing leaks: the pre-pause figure is off-scale (ratio 0.4, which points to E), 3/2, 1/4, 32π/7 and the
variant answer first appear on their own lines, and the reveal captions hold no number before the pause.
Packaging: the intro is 6.9 s, the card and choices are up by about 7.5 s, the title is 59 chars, and the chapters 0:00/1:03/3:05/3:49/4:21/5:19
match timeline.json (each ≥ 10 s). The runtime is 5:41. The "6"/"8" base labels have their baseline at y 846, so they pass y ≤ 860.
The thumb "Think It's 6π?" names trap D (index 3), which is not adjacent to B. There is no choice row, it shares no word with the title,
and it reads at phone size. Near-twins: only the template lines are shared.

1. **MUST** sol1-first L2: the green `Boxed` around `r = 3/2` is shorter than the fraction. Its top border cuts through the "3" and its
   bottom border cuts through the "2" (y 500–650; the fraction spans about 515–665). Fix: `<Boxed x={1120} y={492} w={290} h={196} …/>`.
2. **MUST** sol1-rule L2: "has the shape of the three, four, five triangle" gives no reason (a rule needs its reason). Reword into two lines:
   "The little triangle at the tip shares the cone's tip angle, and it has a right angle." /
   "So it's a three, four, five shape, and the radius plays the three." On screen: flash the shared tip angle (a small arc at the apex in
   both triangles) on "tip angle" and the existing right-angle mark on "right angle". Keep the 3/4/5 labels on the second line.
3. **MUST** sol2 L1: `r = 12/8` appears with no source for 12 and 8. The line also never says why a formula for a triangle gives the
   sphere's radius. Split it:
   L1 "Here's a faster way. Circle one touches all three sides, so it's the slice's incircle." (no numbers);
   L1b "Its radius is area over half perimeter. Area: half of six times four, twelve. Half perimeter: eight."
   Rows: `\text{area} = \dfrac{1}{2}\cdot 6\cdot 4 = 12` and `\dfrac{5+5+6}{2} = 8`. If you prefer not to say 5+5+6, say
   "Half perimeter: sixteen over two, eight." and show `\dfrac{16}{2} = 8`. Then `r = 12/8` follows on the next line, as now.
4. **MUST** recap L2: "the first term over one minus the ratio" (card "3 Total = first ÷ (1 − ratio)") is false as heard. "The ratio" is
   the radius ratio just named, and dividing by 1 − 1/4 is exactly Zeno's trap D. Fix the line: "Find that ratio, cube it for volume,
   then add: the first term over one minus that cube." Card 3: "Total = first ÷ (1 − cube)".
5. NICE sol1-first L2: the voice and the rows skip from `4 − r = 5/3 r` straight to `12 = 8r`. Add the row `12 - 3r = 5r` (at y 360; move
   `12 = 8r` to y 470 and `r = 3/2` with its box down by 110, staying above y 860). Say it: "Times three, twelve minus three r equals five r."
   / "So twelve equals eight r, and r is three over two." Split it into two lines so the caption stays at 2 lines.
6. NICE sol1-second: the `\dfrac{5}{3}x` label (Eq x 330, y 125) appears at the end of L1, but it is first spoken in L3. It also floats
   beside the apex without marking a segment. Start it at `wf(scene, 2, 'five thirds x')`. Draw a thin green segment from the apex to circle 2's
   center at the same moment, so the label names that distance.
7. NICE sol2 L3: the row `1/4 × 4 = 1` derives the height 1 from the ratio, which is backwards (1 comes from 4 − 3). The "4" isn't on the sol2
   figure either. Reword: "Above the slice sits a tiny cone of height four minus three, one. That's a quarter of four: the big cone, shrunk!"
   Rows: `4 - 3 = 1`, then `\dfrac{1}{4}\times 4 = 1` (or `1 = \dfrac{1}{4}\cdot 4`). If that caption reaches 3 lines, split it into two lines.
8. NICE sol2 L4: the "no equation needed" Label starts on the line's last word and its Win ends at L5, so it is on screen for under 1 s.
   Either start it at `w(3, 'so')` or delete it.
9. NICE variant-a: "area 12" (half of 8 × 3) and "Divide by eighty over eighty-one" (= 1 − 1/81) have no source. Change L5 to "Divide by one
   minus one over eighty-one, which is eighty over eighty-one." Then add a new line, "So the total surface area is…", before the reveal line.
   Row: `S = \dfrac{64\pi}{9} \div \left(1 - \dfrac{1}{81}\right)` then `= \dfrac{64\pi}{9} \div \dfrac{80}{81}`.
10. NICE traps L2/L3: the red strike runs through the words "radius ratio" / "volume ratio", which reads as "that concept is wrong". Strike only
   the wrong value (the 1/2 in C, the 1/4 in D). Keep the words unstruck.
11. NICE intro hook: the closing "He's wrong." repeats 2026-12-15-five-digit-mirror's hook ("Linus says … He's wrong."). Use "Zeno stacks
   spheres in a cone forever and gets six pi. Not quite!" (12 words, so it stays under 8 s).
12. NICE colours: red (#ef4343, the trap colour) labels non-trap things: the radius "r" and the right-angle mark in sol1-rule, the "5" sides in
   sol1-slice and variant-a, and "x" in sol1-second. Use VIO or C.ink for them, so that red only ever means "wrong".

## Fixed
1. done: Boxed around r = 3/2 resized (y 602, 290x196, after the 110 px shift).
2. done: sol1-rule split into "shares the cone's tip angle, and it has a right angle" / "So it's a three, four, five shape, and the radius plays the three"; apex arc flashes on "tip angle", right-angle mark pulses.
3. done: sol2 L1 split into incircle line, "area over half perimeter, area twelve", "half perimeter eight, so the radius is twelve over eight"; rows area = 1/2*6*4 = 12 and (5+5+6)/2 = 8.
4. done: recap L2 "first term over one minus that cube", card "Total = first ÷ (1 − cube)".
5. done: row 12 - 3r = 5r added, line split in two.
6. done: 5/3 x label starts on "five thirds x" with a thin green apex-to-center-2 segment.
7. done: "tiny cone of height four minus three, one" then "a quarter of four" lines; rows 4 - 3 = 1, 1/4 x 4 = 1; 4 label added on the figure.
8. done: "no equation needed" starts on "so" (about 2 s on screen).
9. done: variant-a divides by (1 - 1/81) = 80/81 with a new "So the total surface area is…" line; area 12 and half perimeter 9 now derived aloud (also added "Half perimeter: five plus five plus eight").
10. done: strike only on the wrong fraction (1/2 in C, 1/4 in D).
11. done: hook "…six pi. Not quite!" (intro 6.5 s); corrected row appended to hooks.txt.
12. done: red only for wrong (r, right angle, 5 sides, x moved to ink/VIO).
