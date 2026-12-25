# Build brief: 2026-12-24-crossing-strips-rhombus (AMC 8-style, Level 4, app only)
Question `amc_practice_amc8_geometry_template:c1-346`. **Answer 60 = choice D (index 3).** Variant (side 15, area 180, strip width?): **12**.
No parent (nearest by wording, `2026-11-17-circles-in-circle`, is unrelated): all scenes are new. `narration.json` + `verify.py` are the contract.

Prompt (verbatim): "Two strips, each \(6\) wide, cross as shown. Their overlap, shaded, is a rhombus with side length \(10\). What is the area of
the shaded rhombus?"
Choices: A 36, B 48, C 50, D 60, E 100.

## Figure (units, y up)
Rhombus (0,0), (10,0), (10+o, h), (o, h). Flat strip between y = 0 and y = h, slanted strip between the lines through (0,0)–(o,h) and (10,0)–(10+o,h);
both run well past the overlap. Flat strip light green, slanted strip light violet, overlap grey #d9d9d9.
- **Before the reveal: OFF-SCALE, h = 8.2, o = 5.72** (by the 10 as ruler the area reads 82 → nearest 100; by the 6 it reads 44 → nearest 48; asserted).
- **Morph to true scale (h = 6, o = 8) on sol1-slide L6** ("Sixty square units!"), true from then on.
- Labels: "10" under the bottom side; "6" on a dashed segment straight across the flat strip, outside the overlap; "6" on a dashed segment at a right angle
  across the slanted strip (from (10,0) to the opposite edge). Right-angle marks on both.

## Must not be on screen early
- Before sol1-slide L6: 60, a row `10 × 6 = …` with its result. Before sol1-height L2: a height drawn inside the rhombus.
- Before sol2 L3: 8 and 18. Before variant-answer L4: 12.

## Scenes (line = 1-based)
- **intro** L1: a gift box, two ribbons cross on the lid, the shared patch glows; crossfade to the figure. No numbers.
- **question** L1 prompt card + choice row right, figure left. L2 strips slide in one after the other, both "6" labels. L3 overlap shades, "10".
  L4 overlap pulses. L5 each choice glows as it is read.
- **asked** L1 the 4 sides light up one by one, "10" on each. L2 the dashed "6" sweeps across the flat strip, then the slanted one.
- **try1** pause 5 s, card + choices visible.
- **sol1-height** L1 flat strip's two edges glow, with the rhombus's top and bottom on them. L2 the dashed 6 slides along the strip into the rhombus: label "height 6".
  L3 right-angle mark at the bottom; a red ghost along the slanted side "not this".
- **sol1-slide** L1 cut from (o,h) down to (o,0); triangle (0,0),(o,0),(o,h) turns violet. L2 it slides right by exactly 10. L3 rectangle x from o to 10+o, "6" on its side.
  L4 the top side glows, "10". L5 row `10 × 6`. L6 `= 60`, choice D green, chime at line end, morph to true scale. L7 the whole figure turns so the slanted strip lies
  flat; same "base 10, height 6".
- **sol2** true scale. L1 dashed box x 0–18, y 0–6. L2 left triangle (0,0),(8,0),(8,6) copy pulled out: 10, 6, "?". L3 rows `10² − 6² = 100 − 36 = 64`, `8`.
  L4 `10 + 8 = 18`, `18 × 6 = 108`. The empty corners are (0,0),(8,6),(0,6) (above left) and (10,0),(18,0),(18,6) (below right). L5 they join into an 8 × 6 rectangle,
  `48`. L6 `108 − 48 = 60`. L7 pill "When to use it: you know how far the shape leans".
- **traps** (true-scale figure beside each) L1–L2 (A) `6 × 6 = 36`; the slanted strip turns upright and the overlap becomes a 6 × 6 square. L3 (E) `10 × 10`; a dashed 10 × 10
  square stands behind the rhombus. L4–L5 (C) `10 × 10 ÷ 2`; the two real diagonals drawn, no lengths, label "diagonals", the sides labelled "10". L6 (B) `8 × 6`; the triangle's flat side 8
  red, the real base 10 green.
- **variant** new figure OFF-SCALE (side 15, drawn h 9.5, o 11.61), labels "15", "area 180", "? wide". **try2** pause 5 s.
- **variant-answer** L1 `area = side × height`, height = strip width. L2 `15 × w = 180`. L3 `180 ÷ 15`. L4 `= 12`, chime at line end, morph to h 12, o 9. L5 `10 × 12 = 120`,
  `5 × 12 = 60`, `120 + 60 = 180`.
- **recap** L1 card: two crossing strips, "strip's width = height of the overlap". L2 SignOff with the last line's text.

## Traps in one line each
A 36: 6² (bank note), true only for a right-angle crossing. B 48: 8 × 6, the triangle's flat side as base. C 50: diagonal rule used with the sides. E 100: 10² (bank note).

## Thumb
Chip "AMC 8 Practice", hook **"Size of the PATCH?"** (PATCH in red). Figure: the OFF-SCALE strips, overlap grey, labels 6, 6, 10, purple "?". No height inside the rhombus, no 60.
