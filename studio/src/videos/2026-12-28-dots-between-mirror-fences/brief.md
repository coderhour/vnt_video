# Builder brief: 2026-12-28-dots-between-mirror-fences

Question `amc_practice_amc10_mock_test_template:c1-312` (AMC 10, level 4, no bank figure). App-only repeat, badge "AMC 10-style · Level 4".
Prompt (verbatim): How many points with integer coordinates lie strictly inside the triangle bounded by the lines \(y = \tfrac{1}{3}x\), \(y = 3x\), and \(x + y = 24\)?
Choices (A) 121 (B) 132 (C) 133 (D) 145 (E) 157. Answer **C, 133**. Variant: y = (1/2)x, y = 2x, x + y = 12 → **19**.
Parent: `2026-12-25-trees-inside-three-fences` (y = 2x, x = 3y, x + y = 36). Same park story, scenes and components; copy its `Composition.tsx` and change data.
`narration.json` and `verify.py` are the contract. 57 lines, `caption_digits: true` with `captions` overrides. Lines are 0-based (L0 = first line of the scene).

## What differs from the parent
- The two fences from (0, 0) are mirror images (swap x and y). Both slices hold 60 dots and have area 72. The parent's slices were different (198 / 144 dots).
- Scene `sol1-right` is now **`sol1-mirror`** (4 lines, not 5): no row-by-row count, a flip across y = x instead. `sol2-corners` L2 and `sol2-area` L2 also use the mirror.
- The bottom fence is given as y = (1/3)x, not x = 3y. `sol1-mirror` L0 shows they are the same line.
- Traps: choice D (145, no edge dots taken away) and E (157, half added) are new; the area 144 is NOT a choice here. Order said: B, A, D, E.
- Variant: also a mirror pair; the answer is in 6 lines, with the bottom slice by symmetry.
- LEFTOVERS to hunt in copied code: 36, 35, 595, 198, 144 as a dot count, 253 as the ANSWER, 270, 252, (12, 24), (27, 9), `x = 3y` as a fence label, tag "11 columns", "8 rows", answer letter D, variant 25.

## Not on screen too early
- 133 not before sol1-answer L2 (chime at the END of the line); only the choice row shows it earlier. 19 not before variant-sol L4.
- Totals jump into place, no running counters (they could pass 121, 132, 133, 145 or 157).
- 253 not before sol1-big L4, and always tagged "friendly dots". 60 not before sol1-left L4. Corner coordinates not before sol2-corners. 144 not before sol2-area L3. 132 as a result not before sol2-pick L1.
- No line y = x and no mirror hint before sol1-mirror L1.

## Global rules
- Test dots with whole numbers only (`y < 3*x && x < 3*y && x + y < 24`), never with pixels. Dots exactly on a fence are not trees.
- Colours: park `#0cc281`, fences `#7b61ff`, neutral dots `#c9ced6`, left slice `#3c9cf6`, bottom slice `#f59e0b`, wrong `#ef4343`.
- y grows UP, equal x and y scale. Stage above y ≈ 860, math ≥ 48 px, rows end before x ≈ 1880.
- "Left slice" = on or above y = 3x (touches the y-axis). "Bottom slice" = on or below y = (1/3)x (touches the x-axis). In Solution 1 both slices INCLUDE the dots on their fence.

## Figures
**Park grid**: `X = 150 + 27·x`, `Y = 800 − 27·y`. Axes 0 to 24 (X 150–798, Y 152–800). Equations in the right panel, X 900–1860.
Corners: (0, 0) → (150, 800); (6, 18) → (312, 314); (18, 6) → (636, 638). Dots r 5, fences 3 px behind the dots (nearest non-fence dot to a fence from (0, 0) is 8.5 px away).
Fence labels outside the park: `y = 3x` left of the upper part of the left fence, `y = \tfrac13 x` below the bottom fence, `x + y = 24` right of the third fence.
The triangle really is isosceles (two sides about 19.0, third about 17.0), with no right angle: no angle or equal-side marks.
Big triangle: (0, 0), (24, 0), (0, 24). Friendly dots: x ≥ 1, y ≥ 1, x + y ≤ 23.
Slices as areas: left (0, 0), (0, 24), (6, 18); bottom (0, 0), (24, 0), (18, 6).
**Variant grid**: `X = 150 + 52·x`, `Y = 800 − 52·y`, axes 0 to 12 (X 150–774, Y 176–800). Corners (4, 8) → (358, 384); (8, 4) → (566, 592). Dots r 9.

## Scenes
**intro**: L0: the park from frame 0, big, thick fences, no axes or equations. L1: tree icons pop on a few inside dots, then all inside dots turn green; big "?".

**question**: full card from the scene start (prompt above + choice row), park beside it. L0: each equation lights with its own fence as it is said: bottom, left, third. L1: underline "integer coordinates" and "strictly inside". L2: choices light one by one. L3: name line, no change.

**asked** (park grid with axes): L0: dot (5, 6) → (285, 638) pulses, tag "(5, 6)", dashed guides to 5 and 6. L1: dots on the fences go hollow with red rings, "on a fence: not counted" (don't show how many).

**try1**: PauseCard, question visible, `Countdown seconds={5}`.

**sol1-big**: L0: the big triangle fades in around the park. L1: the two fences from (0, 0) glow; row `x \ge 1,\ y \ge 1`. L2: third fence glows; row `x + y < 24 \Rightarrow x + y \le 23`; friendly dots appear.
L3: columns light left to right, tags `22, 21, …, 1`; the last is column 22. L4: `1 + 2 + \cdots + 22 = \dfrac{22 \times 23}{2} = 253`, "friendly dots".

**sol1-left** (blue): L0: dots with y ≥ 3x turn blue, fence dots too. L1: column 1 with ends "3" and "22", row `22 - 3 + 1 = 20`; then column 2, "6" and "21", `21 - 6 + 1 = 16`.
L2: columns 1 and 2 side by side: bottom arrow "+3", top arrow "−1", so "−4 dots". L3: tags 20, 16, 12, 8, 4 over the columns; column 6 would need y from 18 to 17: "none". L4: `20 + 16 + 12 + 8 + 4 = 60`.

**sol1-mirror** (orange): L0: dots with x ≥ 3y turn orange; row `y = \tfrac13 x \;\Leftrightarrow\; x = 3y`. L1: row `x = 3y \to y = 3x` with x and y trading places, and `x + y = 24 \to y + x = 24`; a light dashed line y = x from (0, 0) to (12, 12) → (474, 476) appears.
L2: a ghost of the blue slice flips across y = x onto the orange dots (cross-fade or flip, dots land exactly on dots); rows y = 1 to 5 get tags 20, 16, 12, 8, 4. L3: row `60`, "mirror image: 60 more".

**sol1-answer**: L0: blue slice tagged `y > x`, orange slice tagged `x > y`, dashed y = x stays. L1: slices slide off left and down; row `253 - 60 - 60 = \,?`. L2: park dots turn green, "?" becomes 133, Answer badge "C) 133", chime at the end.

**sol2-corners** (dots faint): L0: three corners pulse with "?". L1: rows `x + 3x = 24`, `4x = 24`, `x = 6,\ y = 18`; tag (6, 18). L2: `(6, 18) \to (18, 6)`, dashed y = x; tag (18, 6); small check `18 + 6 = 24`. L3: tag (0, 0), checks on all three.

**sol2-area** (areas, dots hidden): L0: big triangle, legs 24 and 24, `\dfrac{24 \times 24}{2} = 288`. L1: left slice, base 24 on the y-axis, dashed height 6 from (0, 18) to (6, 18), `\dfrac{24 \times 6}{2} = 72`.
L2: bottom slice, base 24 on the x-axis, dashed height 6 from (18, 0) to (18, 6), "72". L3: `288 - 72 - 72 = 144`, park filled green, "area 144".

**sol2-edge** (one marker hops fence dot to fence dot, all the way round, never between dots): L0: (0, 0) → (6, 18), stair "1 across, 3 up", tag 6. L1: (6, 18) → (18, 6), "1 across, 1 down", tag 12. L2: (18, 6) → (0, 0), "3 left, 1 down", tag 6. L3: `6 + 12 + 6 = 24`, "edge dots".

**sol2-pick**: L0: `\text{inside} = \text{area} - \dfrac{\text{edge}}{2} + 1`, tag "corners on grid dots". L1: `24 \div 2 = 12` first, then `144 - 12 = 132`, `132 + 1 = 133`, green check, chime at the end. L2: two cards: "Corners on dots: Pick's theorem" / "Corner off the dots: slice and count".

**traps** (choice row on top, current one lit, sums in red): L0 B: `144 - 12 = 132`, "+ 1" missing, dashed. L1 A: `144 - 24 + 1 = 121`, "24, not 12". L2 D: `144 + 1 = 145`, "− 12" missing, dashed. L3 E: `144 + 12 + 1 = 157`, the plus before 12 circled.

**variant**: card "How many points with integer coordinates lie strictly inside the triangle bounded by y = ½x, y = 2x, and x + y = 12?" (KaTeX) with the empty variant triangle: fences only, no dots, no corner tags. **try2**: PauseCard, 5 s, card visible.

**variant-sol**: L0: friendly dots, `10 + 9 + \cdots + 1 = 55`. L1: blue columns 1 (y 2–10), 2 (y 4–9), 3 (y 6–8), `9 + 6 + 3 = 18`. L2: orange mirror slice, rows 9, 6, 3, `18`. L3: `55 - 18 - 18 = \,?`. L4: "?" becomes 19, Answer badge "19", chime at the end.
L5: corners (0, 0), (4, 8), (8, 4); edge dots `4 + 4 + 4 = 12`; area `72 - 24 - 24 = 24`; row `24 - 6 + 1 = 19`.

**recap**: L0: the big triangle, both slices slide off, the park stays. L1: the Pick's theorem row with "corners on grid dots". L2: `<SignOff text="You have got this!" />` from `at(scene, 2, 0.1)`.

## Traps in one line each
A 121: all 24 edge dots taken away · B 132: no plus one · D 145: no edge dots taken away · E 157: half the edge dots added.

## Thumb
Title: "3 Lines, 1 Triangle: How Many Dots Inside? | AMC 10 Geometry". `ThumbFrame`, chip "AMC 10 Practice", hook **"Fenced off?"** ("off?" in `#ef4343`). Figure: the park alone, big, thick purple fences, light green fill, green dots.
No axes, big triangle, slices, mirror line, corner labels, numbers or choice row.

meta.json: replace the "CHAPTERS" line with the chapter list from `tts.py`.


## As built
sol1-left: no +3/-1 arrows on the figure (rows only); columns 3-5 boxed as the tags 20, 16, 12, 8, 4 are said, shown as a row at the right. sol1-mirror: the ghost of the blue slice flips across y = x. Thumb hook "Fenced off?".
Review: choices visible from the question scene start; pause cards show choices and figure (countdown at the right); sol1-answer L0 has rows y >= 3x > x, x >= 3y > y.
