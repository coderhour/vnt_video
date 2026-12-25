# Builder brief: 2026-12-25-every-other-corner

Question `amc_practice_amc10_geometry_template:c5-127` (AMC 10, level 4).
Prompt: Convex hexagon ABCDEF has AB=DE, BC=EF and CD=FA, and each of these pairs of opposite sides is parallel. Triangle ACE has side lengths
7, 8 and 9. What is the area of the hexagon? A 12√5, B 18√5, C 24√5, D 36√5, E 48√5. **Answer: 24√5, choice C** (index 2).
Core trick: opposite sides parallel and equal → triangle ACE is exactly half the hexagon (each outer flap, turned in, fills part of it).
Variant: triangle **BDF** = 13, 14, 15 (the other "every other corner" triangle) → **168**.
`verify.py` checks 2000 random such hexagons plus every number and figure point here. 57 lines; `caption_digits` + `captions` are set (if a line is reworded
for TTS, move its `captions` key too). Line numbers L1, L2… are 1-based per scene; `at()` is 0-indexed.
App-first (`"mp4": "pending"`): build scenes + Thumb, do NOT render video.mp4. Replace the `CHAPTERS` line in meta.json with the tts.py chapter lines.
Hook pattern: **which is bigger / guess first** (triangle or flaps; pays off in sol1-fill L7: a TIE).
Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="You have got this!" />`.
Not a duplicate: every made video's bank prompt and the 12-24 / 12-25 briefs were searched for hexagon / centre / parallelogram problems; none uses this one.

## Packaging (5 title + thumb-hook pairs)
1. **"7-8-9 Triangle in a Hexagon: What Area? | AMC 10 Geometry" + "Too Little Info?"** (chosen)
2. "Every Other Corner: Find the Area | AMC 10 Hexagon Problem" + "7, 8, 9… and?"
3. "Can You Find This Hexagon's Area? | AMC 10 Geometry" + "Only Three Numbers?"
4. "A Hexagon With No Side Lengths | AMC 10 Geometry" + "7, 8, 9: Enough?"
5. "The Three Flaps Puzzle: What Area? | AMC 10 Geometry" + "Flaps or Middle?"
1 beats 2 because the numbers come first and "triangle in a hexagon" is what people search; the thumb adds the doubt (no hexagon side is known).
**Thumb** (`ThumbFrame`, chip "AMC 10 Practice"): hook "Too Little Info?" at 96 px, "Info?" in red `#ef4343`. MAIN figure, big: solid hexagon, dashed triangle,
labels 7, 8, 9. No P, no turned flaps, no slice, no height, no answer, no choices.

## Figure (to scale, screen px, y down; same shape as the bank SVG)
- **MAIN** (76 px/unit): A (240, 672), B (635.2, 786.6), C (848, 672), D (787.2, 276.8), E (392, 162.2), F (179.2, 276.8). AC = 8 (level), CE = 9, EA = 7.
  Midpoints: AC (544, 672), CE (620, 417.1), EA (316, 417.1). P (452.8, 557.4). Height foot N (392, 672), its crossing with FD: G (392, 276.8).
  Corner letters outside the hexagon (keep B's above y = 850). Labels 8, 9, 7 beside their dashed sides, inside the triangle in the question scenes;
  move them clear of the lines through P in sol1.
  The hexagon's own sides are 5.41, 3.18, 5.26 long: AB and CD are nearly equal by accident. Never label or tick them as equal, and never show these numbers.
- **VARIANT** (40 px/unit): A (160, 320), B (200, 660), C (520, 800), D (760, 660), E (720, 320), F (400, 180). BD = 14 (level), DF = 15, FB = 13.
  Flaps ABF, BCD, DEF. Midpoints: BD (480, 660), DF (580, 420), FB (300, 420). The flaps meet at (440, 520), unlabelled.
Figure left (x < 960), rows and cards on the right panel x 1010–1880, stage above y ≈ 860, maths and labels ≥ 48 px.

## Global rules
- Side-pair colours: AB & DE purple `#7b61ff`, BC & EF orange, CD & FA green `#0cc281`. Triangle pale green fill, flaps pale purple fill, traps red `#ef4343`,
  correct `#21c45d`.
- Before sol1-turn L2: no P, no line inside the triangle, no centre, no hint that the areas are equal.
- "Tie" / "equal areas" / "×2" first at sol1-fill L7. 12√5 as a result first at sol1-heron L5, 24√5 first at sol1-heron L6 (the neutral choice row is the only exception).
- Slice FD, h, k only from sol2-slice. Never show 5.2 or 1.5 for h and k: they depend on the hexagon, only h + k is fixed.
- Variant: no 84 or 168 before variant-answer L4 / L5; no turned flaps on variant / try2.

## Scenes
**intro** (≤ 8 s). MAIN from frame 0, hexagon + dashed triangle, no numbers. L1 pulse the triangle on "triangle", then the three flaps together.
Two cards right: "triangle" / "three flaps" with a "?" between. L2 both cards wobble once. Don't show a "tie" card.

**question**. Full question card right (bank prompt), up by L1. L1 corners A–F pulse in order. L2 the three side pairs flash in their colours, pair by pair, arrow marks for "parallel".
L3 triangle glows, 7 on EA, 8 on AC, 9 on CE; hexagon fill + "area = ?". L4–L5 choices light up neutrally as read. L6 name line, calm.

**asked**. L1 pair colours stay on, chips "AB ∥ DE", "BC ∥ EF", "CD ∥ FA"; on "convex" a small side sketch: a dented hexagon crossed out next to a convex one.
L2 "?" on all six sides, then the flaps pulse with "+ ?".

**try1**. `<Countdown seconds={5}>`, question, choices and figure visible.

**sol1-turn**. L1 flap ABC lifts (ghost stays), dot at the middle of AC; it turns 180° about that dot (rotation, not a mirror flip). L2 B's copy lands on P, label P.
L3 outline parallelogram ABCP, AC is its dashed cut, both halves same fill. L4 PC turns purple with AB, arrow marks. L5 DE flashes purple; row `PC \parallel AB \parallel DE`, `PC = AB = DE`.

**sol1-fill**. L1 outline CDEP with PC and DE bold; draw EP. L2 CE cuts it; flap CDE makes its half turn about the middle of CE onto triangle CPE. L3 AP orange with BC, then EF orange;
row `AP = BC = EF` with the parallel sign. L4 outline EFAP, flap EFA makes its half turn about the middle of EA onto triangle EPA. L5 the three dashed lines pulse, P glows.
L6 the three twins (three tints) fill triangle ACE. L7 the intro cards return with "=" between them, chip "TIE!"; row `\text{hexagon} = 2 \times \text{triangle}`. The aha beat.

**sol1-heron**. MAIN clean, triangle bold with 7, 8, 9. L1 row `\text{hexagon} = 2 \times \text{triangle}` stays on top.
L2 card "Heron: `\sqrt{s(s-a)(s-b)(s-c)}`, s = half the perimeter", then `7 + 8 + 9 = 24`, `s = 24 \div 2 = 12`.
L3 `12 - 7 = 5`, `12 - 8 = 4`, `12 - 9 = 3`. L4 `\sqrt{12 \cdot 5 \cdot 4 \cdot 3} = \sqrt{720}`. L5 `720 = 144 \cdot 5`, `\sqrt{720} = 12\sqrt5`, tag the triangle.
L6 `2 \times 12\sqrt5 = 24\sqrt5`, boxed, check on C, chime at the END of the line.

**sol2-slice**. Clean MAIN: hide P and the triangle's sides CE, EA (keep AC as a line). L1 draw F→D. L2 CD and FA green, fill ACDF. L3 FD and AC highlighted, "8" on both.
L4 cap DEF and cap ABC filled in one tint, matching pair colours + FD = AC; chip "congruent". L5 bracket heights at the left of the figure (x ≈ 110): h between y 276.8 and 672,
k between 162.2 and 276.8 and between 672 and 786.6. L6 rows `8h`, then `2 \cdot \tfrac12 \cdot 8k = 8k`. L7 row `8h + 8k = 8(h + k)`; draw E→N with G marked,
"k" on EG, "h" on GN.

**sol2-height**. Triangle ACE back with 7, 8, 9; slice faded. L1 E→N solid, right angle at N, "x" on AN, "8 − x" on NC.
L2 rows `7^2 - x^2 = 9^2 - (8-x)^2` then `49 - x^2 = 81 - (8-x)^2` (both sides are the height squared: tag it).
L3 `49 - x^2 = 81 - 64 + 16x - x^2` (strike both `x^2`), `32 = 16x`, `x = 2`. L4 `49 - 4 = 45`, `\sqrt{45} = 3\sqrt5` on E–N (`45 = 9 \cdot 5`).
L5 `8 \times 3\sqrt5 = 24\sqrt5`, chime at the END. L6 two tip cards: "handy base → slice" / "only the triangle's area → Heron".

**traps** (chip row A–E, the current one turns red; MAIN). L1 only the triangle filled, flaps hollow "?": `12\sqrt5`. L2 `12\sqrt5 + 6\sqrt5 = 18\sqrt5`, the `6` in red.
L3 `12\sqrt5 + 2 \cdot 12\sqrt5 = 36\sqrt5`, the `2 ·` struck. L4 `12\sqrt5 + 3 \cdot 12\sqrt5 = 48\sqrt5`, the `3 ·` struck; then the three twins fill the triangle once.
Voice words B, D and E as "what you'd get if": keep any on-screen note in that form too.

**variant**. VARIANT figure, solid hexagon. L1 side pairs flash in colours. L2 dashed triangle BDF drawn, 14 on BD, 15 on DF, 13 on FB; "area = ?".
**try2**. `<Countdown seconds={5}>`, figure, numbers and question visible.

**variant-answer**. L1 the three flaps make half turns about their midpoints and fill BDF; row `\text{hexagon} = 2 \times \text{triangle}`.
L2 `13 + 14 + 15 = 42`, `42 \div 2 = 21`. L3 `21 - 13 = 8`, `21 - 14 = 7`, `21 - 15 = 6`. L4 `21 \cdot 8 \cdot 7 \cdot 6 = 7056`, `\sqrt{7056} = 84`.
L5 `2 \times 84 = 168`, boxed, chime at the END.

**recap**. L1 mini MAIN, pair colours, A–C–E joined. L2 the twins fill it; card "convex + opposite sides parallel and equal → triangle = ½ hexagon". L3 SignOff.
