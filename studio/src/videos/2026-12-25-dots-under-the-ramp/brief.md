# Builder brief: 2026-12-25-dots-under-the-ramp

Question `amc_practice_amc10_mixed_template:c1-448` (AMC 10, level 4, no bank figure).
Prompt: How many points \((x,y)\) with integer coordinates satisfy \(1 \le x \le 99\) and \(1 \le y < \tfrac{37x}{100}\)?
Choices (A) 1764 (B) 1782 (C) 1800 (D) 1818 (E) 1850. Answer **B, 1782**. Variant: \(1 \le x \le 19\), \(1 \le y < \tfrac{12x}{20}\) → **103**.
Core trick: these are the lattice points under the diagonal of a 100 by 37 rectangle; no dots on the diagonal, so half of 99 × 36 by a half turn.
`verify.py` asserts every number below. 55 lines, `caption_digits: true`, with `captions` overrides. Line numbers are 0-based (L0 = first line of the scene).
Hook pattern: **guess first** (as assigned); the guess is paid off in sol1-turn L5. Sign-off: `SignOff text="You have got this!"` on recap L2.
Left out on purpose: Pick's theorem (area 1850, boundary 138, inside 1782) also works, but it needs a formula the video would have to prove.

## Packaging
Title: "How Many Dots Fit Under the Ramp? | AMC 10 Lattice Points" (57). Thumb hook: **"Which side wins?"**
Pairs considered: (1) chosen; (2) "More Dots Below or Above? | AMC 10 Lattice Points" / "Not 1850!" (runner-up); (3) "99 Columns, One Ramp | AMC 10 Counting" /
"Count them all?" (no trap); (4) "Turn It Upside Down! | AMC 10 Lattice Points" / "Think it's 1850?" (gives the method away); (5) "The Column Everyone
Forgets | AMC 10 Counting" / "Not 1764!" (an invented claim about viewers).
(1) beat (2): the title asks the counting question without ruling out a choice, and the thumb adds a guess of its own.
**Thumb** (`ThumbFrame`, chip "AMC 10 Practice"): hook "Which side wins?" at 96 px, "wins?" in `#ef4343`. Figure, big, right side: the tiny 5 × 3 rectangle, its thick purple
diagonal, its 8 inside dots large and ALL one neutral colour, a "?" above the ramp and a "?" below it. No 1782, no "tie", no choice row.

## Global rules
- Never show 1782 as a result before sol1-answer L1 (chime at the END of that line); the choice row on the question card is the only exception. No running counter
  passes through a choice value (1764, 1782, 1800, 1818, 1850): totals jump into place. 1764 first appears as a total in sol2-total L1.
- Never show "tie", "4 | 4" or the two colours as equal before sol1-turn L4–L5. Never show 103, 209, 206 or the three ramp dots before variant-sol.
- Dots on the big grid are neutral grey until sol1-turn L5. Colour each dot by the whole number test `100*y < 37*x`, never by pixels or floats.
- Colours: under the ramp `#0cc281`, above `#3c9cf6`, ramp `#7b61ff`, neutral `#c9ced6`, trap / wrong / on the ramp `#ef4343`.
- y grows UP in every figure, with equal x and y scale. Stage above y ≈ 860, math ≥ 48 px, rows end before x ≈ 1880. Use `\dfrac{37x}{100}`.
- On the big grid some dots LOOK as if they sit on the ramp: (27, 10) is 0.01 above it, under 1 px. That is why sol1-check L1 has a zoom inset. Keep the ramp line thin (3 px)
  and draw it behind the dots. Don't point at any near dot before that scene.

## Figures
**Wide grid**: `X = 210 + 15·x`, `Y = 800 − 15·y`. Rectangle (0,0)–(100,37) = X 210–1710, Y 245–800. Dots r 3.5 (highlighted 6). Text goes in the band y 100–225.
**Panel grid**: `X = 120 + 10·x`, `Y = 780 − 10·y`. Rectangle = X 120–1120, Y 410–780. Dots r 2.5 (highlighted column 4). Rows go in the panel x 1180–1860, or above it.
**Tiny ramp** (5 × 3): `X = 180 + 150·x`, `Y = 780 − 150·y`. Rectangle = X 180–930, Y 330–780. Inside dots x 1–4, y 1–2, r 16. Below: (2,1), (3,1), (4,1), (4,2). Above: (1,1), (1,2),
(2,2), (3,2). The nearest dot centre is about 26 px from the ramp, so every side is easy to see. Centre of the half turn: (2.5, 1.5).
**Variant grid** (20 × 12): `X = 160 + 48·x`, `Y = 780 − 48·y`. Rectangle = X 160–1120, Y 204–780. Inside dots r 8 (ramp dots 14). Dots ON the ramp: (5,3), (10,6), (15,9).
If the chapter pill or logo touches a figure, shift the whole figure.

## Scenes
**intro** (L0): wide grid with all inside dots (x 1–99, y 1–36) and the ramp from frame 0. "below" pulses the region under the ramp, "above" the region over it (light tint only);
a big "?" in each region. "Guess now!" pill.

**question**: full card up from the scene start: "How many points (x, y) with integer coordinates satisfy 1 ≤ x ≤ 99 and 1 ≤ y < 37x/100?" in Tex, plus the choice row.
L1 underlines "integer coordinates", L2 `1 \le x \le 99`, L3 `1 \le y < \dfrac{37x}{100}`.

**asked** (wide grid, no rectangle yet): L0: axes, dots, then the ramp draws with label `y = \dfrac{37x}{100}`. L1: column x = 10 lights; inset zoom of that column (x 8–12, y 0–5): ramp height tag `3.7`,
dots 1, 2, 3 green, dot 4 grey above the ramp. Row "x = 10: 3 dots". L2: tint the region under the ramp, above the ground line y = 0; labels "x = 1" and "x = 99" at the ends.

**try1**: PauseCard, question visible, `Countdown seconds={5}`.

**sol1-box** (wide grid): L0: the ramp extends to (100, 37); row `x = 100:\ y = \dfrac{37 \times 100}{100} = 37`. L1: rectangle draws, side labels 100 and 37. L2: dots on the edges fade out, inside dots stay;
small note "under the ramp → y is less than 37, so y ≤ 36" (this is why every wanted dot is inside). L3: brackets "x: 1 to 99" along the bottom, "y: 1 to 36" along the side.
L4: row `99 \times 36 = 3564`, "dots inside".

**sol1-turn** (tiny ramp): L0: tiny ramp draws, side labels 5 and 3, 8 neutral dots; "tiny ramp". L1: a see-through tracing (rectangle, ramp, dots) lifts and rotates 180° about the centre,
while the figure below stays still. The tracing carries a small arrow or "UP" tag so the turn is visible. L2: it lands: rectangle, ramp and dots flash as they match in turn.
L3: colour the below dots green and the above dots blue on the original, replay the turn: green lands on blue spots, blue on green spots; arc arrows (2,1) ↔ (3,2) and (4,1) ↔ (1,2).
L4: counters "below 4", "above 4". L5: cut to the wide grid, both sides coloured, "It's a tie!" badge (the strong beat for the hook's guess).

**sol1-check** (wide grid): L0: ramp glows, "ON the ramp?" with a dashed ring. L1: zoom inset around (27, 10), magnified so the gap is visible: row `\dfrac{37 \times 27}{100} = 9.99`, dot (27, 10) at 10 just above the ramp.
Mark the inset "not to scale" if the gap is exaggerated. L2: row `y = \dfrac{37x}{100}` must be whole, so "100 divides 37 × x". L3: `100 = 2 \times 2 \times 5 \times 5`, `37` tagged "prime", no 2 or 5 in it.
L4: all four factors slide onto x: "x = 100, 200, 300, …", struck by `x \le 99`.

**sol1-answer** (wide grid, two colours): L0: "on the ramp: 0", the two halves drift slightly apart. L1: `3564 \div 2 = 1782`, Answer badge "B) 1782", chime at the end.

**sol2-heights** (panel grid): L0: a column highlight sweeps x = 1, 2, 3… and stops by L1. L1: column 30, `\dfrac{37 \times 30}{100} = 11.1`, "11 dots". L2: column 70, `\dfrac{37 \times 70}{100} = 25.9`, "25 dots".
L3: `11 + 25 = 36`, "luck?".

**sol2-pairs** (columns 30 and 70 as two tall bars in the panel): L0: `30 + 70 = 100`, so `\dfrac{37 \times 30}{100} + \dfrac{37 \times 70}{100} = \dfrac{37 \times 100}{100}`, i.e. `11.1 + 25.9 = 37`.
L1: "not whole" tags; the bits 0.1 and 0.9 snap off the tops of the bars in red. L2: `0 < \text{each bit} < 1`, so the sum is between 0 and 2, and whole (37 minus whole dots): `0.1 + 0.9 = 1`.
L3: `37 - 1 = 36`, "columns x and 100 − x: 36 dots".

**sol2-total** (panel grid): L0: arcs join 1–99, 2–98, …, 49–51 (draw these three, plus faint ones between). L1: `49 \times 36 = 1764`. L2: column 50 alone, `\dfrac{37 \times 50}{100} = 18.5`, "18 dots".
L3: `1764 + 18 = 1782`, green check, chime at the end. L4: two cards: "Turn the grid: you can draw the rectangle" / "Pair the columns: you have a list to add".

**traps** (choice row on top, current one lit; sums in red): L0 A: `49 \times 36 = 1764`, column 50 hollow. L1 C: `50 \times 36 = 1800`, column 50 real count 18, not 36.
L2 D: `1782 + 36 = 1818`, column x = 100 lights in red with y 1–36, "x stops at 99". L3 E: `\dfrac{100 \times 37}{2} = 1850`, the triangle filled as an area, "area ≠ dots".

**variant**: card "How many points (x, y) with integer coordinates satisfy 1 ≤ x ≤ 19 and 1 ≤ y < 12x/20?" L0 underlines the x rule, L1 the y rule. Card only, no figure (the figure shows the surprise).
**try2**: PauseCard, 5 s, card visible.

**variant-sol** (variant grid, rows in the panel): L0: rectangle 20 by 12, dots neutral, `19 \times 11 = 209`. L1: "209 is odd"; ramp glows. "Can't split evenly": the two sides match, so an odd total needs a dot on the ramp.
L2: `\dfrac{12x}{20} = \dfrac{3x}{5}`; (5,3), (10,6), (15,9) turn red as five, ten, fifteen are said. L3: `209 - 3 = 206`, the red dots leave. L4: `206 \div 2 = 103`, both sides coloured, Answer badge "103", chime at the end.

**recap**: L0: tiny ramp, one last half turn, colours swap. L1: two steps: "1. take out dots ON the diagonal", "2. halve the rest". L2: SignOff card from `at(scene, 2, 0.1)`.

meta.json: replace the "CHAPTERS" line with the chapter list from `tts.py`.
