# Builder brief: 2026-12-28-dots-inside-mirror-lines

Question `amc_practice_amc10_algebra_template:c1-294` (AMC 10, level 4, no bank figure). Badge "AMC 10-style · Level 4".
Prompt (verbatim): "The lines \(y = 2x\), \(y = \frac{x}{2}\) and \(x + y = 30\) bound a triangle. How many points with integer coordinates lie strictly inside it?"
Choices (A) 121 (B) 130 (C) 136 (D) 150 (E) 166. Answer **C, 136** (index 2). Variant: y = 3x, y = x/3, x + y = 16 → **57**.
Parent: `2026-12-25-trees-inside-three-fences` (TWIN: same scenes, figures and components; copy its Composition.tsx and change it as below).
`verify.py` asserts every number below. `caption_digits: true` with `captions` overrides. Lines are 0-based (L0 = first line of a scene).
Sign-off: `SignOff text="Happy solving!"` on recap L2.

## What differs from the parent
- Second fence is `y = x/2` (label it that way, not `x = 3y`), third is `x + y = 30`. Every number, corner, dot test, choice and trap changes.
- The triangle is symmetric in the line y = x. So `sol1-right` is replaced by **`sol1-twin`**: the bottom slice is the mirror image of the left one, no second count. Same idea in sol2-corners L2, sol2-area L2, variant-sol L2.
- Left slice, bottom slice and park all have area 150. All three fences have 10 hops.
- Trap order is D, E, A, B with new stories (E adds the half, B is new). The parent's "forgot the plus one" would give 135, which is NOT a choice here: don't draw that card.
- Leftovers to hunt for: 34, 36, 35, 595, 198, 144, 253, 270, 252, 18, (12, 24), (27, 9), `x = 3y`, "+3 / −4 dots", variant 12 / 25 / 55 / `x = 2y`.

## Packaging
Title: "3 Lines Trap Some Dots. How Many? | AMC 10 Geometry". Thumb hook: **"Fill this park"** (last word `#ef4343`).
Pairs considered: (1) chosen; (2) "3 Lines, 1 Triangle. How Many Dots? | AMC 10 Geometry" / "Fill this park" (runner-up: that title was listed for the parent);
(3) "Can You Count Every Dot in This Triangle? | AMC 10" / "Trees everywhere"; (4) "The Edge-Dot Trap: 3 Lines, 1 Park | AMC 10 Geometry" / "Who counts?"; (5) "2 Slopes, 1 Mirror: Count the Dots | AMC 10" / "Fill this park".
(1) beat (2) because the lines *do* something, and (5) gives the twin away.
**Thumb** (`ThumbFrame`, chip "AMC 10 Practice"): hook at 96 px. Figure, big, right side: the park alone (three thick purple fences, light green fill, green dots inside). No axes, big triangle, slices, mirror line, corner labels, numbers or choice row.

## Global rules / not on screen too early
- 136 never as a result before sol1-answer L2 (chime at the END of that line); only the choice row on the question card may show it. 57 not before variant-sol L4.
- No running counter may pass through 121, 130, 136, 150 or 166: totals jump into place. 150 first appears as an area in sol2-area L1.
- Corner coordinates not before sol2-corners; 406 and 135 not before their lines. No mirror line y = x before sol1-twin L1.
- Test dots with whole numbers only (`y < 2*x && x < 2*y && x + y < 30`), never with pixels. Dots exactly on a fence are not trees.
- Colours: park `#0cc281`, fences `#7b61ff`, neutral dots `#c9ced6`, left slice `#3c9cf6`, bottom slice `#f59e0b`, trap / wrong `#ef4343`.
- y grows UP, equal x and y scale. Stage above y ≈ 860, math ≥ 48 px (`\dfrac` for fractions), rows end before x ≈ 1880.
- Both slices INCLUDE the dots on their own fence. Both pauses keep the question visible, `Countdown seconds={5}`.

## Figures
**Park grid** (as reviewed; pixel positions below were for the older 21 px grid): `X = 150 + 20·x`, `Y = 765 − 20·y`. Axes 0 to 30 (X 150–780, Y 170–800). Equations in the right panel, X 900–1860.
Corners: (0,0) → (150, 800); (10,20) → (360, 380); (20,10) → (570, 590). Sides 10√5, 10√2, 10√5 (about 22.4, 14.1, 22.4): it IS isosceles, no right angle; draw no angle marks.
Dots r 4, fences 3 px, behind the dots (the nearest inside dot to a slanted fence is 9.4 px from it).
Fence labels outside the park: `y = 2x` left of the upper part of the left fence, `y = \dfrac{x}{2}` below the bottom fence, `x + y = 30` up and right of the third fence.
Big triangle: (0,0), (30,0), (0,30). Friendly dots: x ≥ 1, y ≥ 1, x + y ≤ 29. Left slice as an area: (0,0), (0,30), (10,20). Bottom slice as an area: (0,0), (30,0), (20,10).
**Variant grid**: `X = 150 + 39·x`, `Y = 800 − 39·y`, axes 0 to 16 (X 150–774, Y 176–800). Corners (4,12) → (306, 332); (12,4) → (618, 644). Dots r 8.
If the chapter pill or logo touches a figure, shift the whole figure.

## Scenes
**intro**: L0 the park from frame 0, big and centred, thick fences, no axes or equations. L1 tree icons pop on a few inside dots, then all inside dots turn green; big "?".

**question**: full card (verbatim prompt) from the scene start, choice row, park figure beside it. L0 each equation lights with its own fence. L1 underline "integer coordinates" and "strictly inside". L2 choices light one by one.

**asked** (park grid with axes): L0 dot (5, 6) pulses, tag "(5, 6)", dashed guides. L1 dots on the fences ring red and go hollow, "on a fence: not counted" (no number of them).

**try1**: PauseCard.

**sol1-big**: L0 the big triangle fades in around the park. L1 the two fences from (0, 0) glow; `x \ge 1,\ y \ge 1`. L2 third fence glows; `x + y < 30 \Rightarrow x + y \le 29`; friendly dots appear.
L3 columns light left to right, tags `28, 27, …, 1`; the last is column 28. L4 `1 + 2 + \cdots + 28 = \dfrac{28 \times 29}{2} = 406`, "friendly dots".

**sol1-left**: L0 dots with y ≥ 2x turn blue. L1 column 1 with ends "2" and "28", `28 - 2 + 1 = 27`; column 2, "4" and "27", `27 - 4 + 1 = 24`. L2 bottom arrow "+2", top arrow "−1", "−3 dots".
L3 `27 + 24 + 21 + \cdots + 3`, tag "9 columns"; column 10 would need y from 20 to 19: "none". L4 `3 \times (1 + 2 + \cdots + 9) = 3 \times 45 = 135`.

**sol1-twin** (new; blue slice stays lit): L0 dots with x ≥ 2y turn orange; rows `y = \dfrac{x}{2}`, then `2y = x`. L1 rows `y = 2x \;\leftrightarrow\; x = 2y` with x and y trading places, `x + y = 30 \;\leftrightarrow\; y + x = 30`; dashed grey mirror line y = x from (0,0) to (15,15).
L2 blue column 1 flashes with orange row 1, then column 2 with row 2 (each pair together). Mirror by a fade from slice to slice, never by dots sliding between grid points.
L3 row y = 1 lights with ends "2" and "28", `28 - 2 + 1 = 27`, beside column 1. L4 orange tag "135", blue tag "135".

**sol1-answer**: L0 blue tagged `y > x`, orange tagged `x > y`, dashed y = x between them. L1 the slices slide off left and down; `406 - 135 - 135 = \,?`. L2 park dots turn green, "?" becomes 136, Answer badge "C) 136", chime at the end.

**sol2-corners** (dots faint): L0 the three corners pulse with "?". L1 rows `x + 2x = 30`, `3x = 30`, `x = 10,\ y = 20`; tag (10, 20). L2 the mirror line flashes, tag (20, 10), rows `x = 20,\ y = 10` and the check `10 = \dfrac{20}{2},\ 20 + 10 = 30`. L3 tag (0, 0), checks on all three.

**sol2-area** (dots hidden): L0 big triangle, legs "30" and "30", `\dfrac{30 \times 30}{2} = 450`. L1 left slice blue, base 30 on the y-axis, dashed height 10 from (0, 20) to (10, 20), `\dfrac{30 \times 10}{2} = 150`.
L2 bottom slice orange, base 30 on the x-axis, dashed height 10 from (20, 0) to (20, 10), `150`. L3 `450 - 150 - 150 = 150`, park green, "150" written in each of the three pieces (equal AREAS; they are not all the same shape, so never overlay the park on a slice).

**sol2-edge** (one marker hops fence dot to fence dot, never between dots): L0 (0,0) → (10,20), stair "1 across, 2 up", tag 10. L1 (10,20) → (20,10), "1 across, 1 down", tag 10. L2 (20,10) → (0,0), "2 left, 1 down", tag 10.
L3 `10 + 10 + 10 = 30`, "edge dots" (each corner counted once, as the end of one fence).

**sol2-pick**: L0 `\text{inside} = \text{area} - \dfrac{\text{edge}}{2} + 1`, tag "corners on grid dots". L1 `30 \div 2 = 15` first, then `150 - 15 = 135`, `135 + 1 = 136`, green check, chime at the end. This 135 matching the slice count is a coincidence: don't link them.
L2 two cards: "Corners on dots: Pick's theorem" / "Corner off the dots: slice and count".

**traps** (choice row on top, current one lit; sums in red): L0 D `\text{area} = 150`, a unit square next to a dot. L1 E `150 + 15 + 1 = 166`, "+ should be −". L2 A `150 - 30 + 1 = 121`, "30, not 15".
L3 B `150 - 10 - 10 = 130`, park with only two fences lit, the third dashed; chips "third fence", "half", "+ 1" marked missing.

**variant**: card "The lines y = 3x, y = x/3 and x + y = 16 bound a triangle. How many points with integer coordinates lie strictly inside it?" with the empty variant triangle (fences only, no dots, no corner tags). **try2**: PauseCard, card visible.

**variant-sol**: L0 friendly dots, `14 + 13 + \cdots + 1 = 105`. L1 blue columns 1 (y 3–14), 2 (y 6–13), 3 (y 9–12), `12 + 8 + 4 = 24`. L2 orange rows 1 (x 3–14), 2 (x 6–13), 3 (x 9–12), `24`, dashed y = x.
L3 `105 - 24 - 24 = \,?`. L4 "?" becomes 57, Answer badge "57", chime at the end. L5 corners (0, 0), (4, 12), (12, 4); edge dots `4 + 8 + 4 = 16`; area `128 - 32 - 32 = 64`; `64 - 8 + 1 = 57`.

**recap**: L0 the big triangle, both slices slide off, the park stays. L1 the Pick's theorem row with "corners on grid dots". L2 SignOff from `at(scene, 2, 0.1)`.

meta.json: replace the "CHAPTERS" line with the chapter list from `tts.py`.

## Build notes (as built)
- Scenes as above; question-card choice row is visible from the scene start and lights with each spoken choice. Reveals are keyed to `words.json` (`wf` throws on a missing phrase).
- Traps card B shows a mini park (two fences lit, third dashed) plus "no third fence / no half / no + 1". Traps E/A/B rows are written `166 = 150 + 15 + 1`, `121 = 150 - 30 + 1`, `130 = 150 - 10 - 10`.
- Pick rows end at the line-1 chime (`lineEnd`); answer badges (136, 57) chime at the end of their line.
- After review: pause cards show choices + park with a smaller countdown at the right; recap L0 has `park = big triangle − extras`.
