# Builder brief: 2026-12-25-fibonacci-quilt-squares

Question `amc_practice_amc10_mock_test_template:c2-037` (AMC 10, level 4)
Prompt: The Fibonacci numbers are \(F_1=F_2=1\) and \(F_{n+2}=F_{n+1}+F_n\) for \(n\ge1\). What is the units digit of \(F_1^2+F_2^2+\cdots+F_{100}^2\)?
Core trick: the squares tile a rectangle, so the sum is F₁₀₀ × F₁₀₁; then read the last digit of each side (multiple of 5 and odd, or the 60-loop).
Choices (A) 1 (B) 3 (C) 5 (D) 6 (E) 9. Answer **C, 5**. Variant: stop at F₅₀² → **0**.
`verify.py` asserts every number and coordinate below. 53 lines. `caption_digits: true` plus `captions` overrides. Line numbers are 0-based (L0 = first line).
Hook pattern: **real-world setup** (a quilter cuts Fibonacci patches; sewing them is Solution 1). Sign-off `SignOff text="Keep stitching ideas together!"` on recap L2
(the suggested "Keep that pencil moving!" is already used by about 50 siblings).
Duplicate check: `2026-12-15-when-89-divides` (divisibility by 89 in another recurrence), `2026-12-25-fibonacci-stairs-gcd` (GCD) and
`2026-12-25-fibonacci-zeros-every-fourth` (divisible by 3, not 9) are different questions. No other video sums Fibonacci squares.

## Packaging
Title: "100 Fibonacci Squares: Last Digit? | AMC 10 Number Theory" (57). Thumb hook: **"How Does It End?"** ("End?" in red).
Pairs considered: (1) chosen; (2) "The 100-Patch Quilt: Last Digit? | AMC 10 Number Theory" / "Add Them All?"; (3) "Can You Add 100 Fibonacci Squares? | AMC 10 Sequences" / "Ends in What?";
(4) "1² + 1² + 2² + 3² + 5²… to 100 Terms | AMC 10 Fibonacci" / "Last Digit?"; (5) "The Quilt Trick for Fibonacci Squares | AMC 10 Algebra" / "Sew It!" (gives the method).
(1) beat (2): "Fibonacci squares" is what people search for; "quilt" alone says nothing about the maths.
**Thumb** (`ThumbFrame`, chip "AMC 10 Practice"): figure = five SEPARATE patches, sides 1, 1, 2, 3, 5 at 62 px per unit, in two rows with ≥ 24 px gaps: top row 1, 1, 2, 3 (434 px + gaps), bottom row the 5 (310 px)
with "… ×100" beside it. Label each with its area as a square (`1^2, 1^2, 2^2, 3^2, 5^2`) wherever it fits (≥ 40 px, else above it). Never joined (the rectangle is the key insight), no answer, no choice row.

## Global rules
- **Never show the patches touching, or any rectangle or product, before `sol1-sew`.** In intro, question, asked and try1 they lie apart in a row.
- Never show the final 5 as the answer before `sol1-odd` L4 (chime at the END of that line). The choice row is the only exception. Never single out choice C earlier.
- Do not write F₁₀₀'s real digits anywhere. Do not show 0 as the variant's answer before `variant-sol` L3.
- **Place vs value**: place = purple `#7b61ff` round tag above; value = dark text in a square tile below. Subscripts of F are purple.
- Patch colours, fixed for the whole video, by side: 1 `#0cc281`, 1 `#7dd3a8`, 2 `#7b61ff`, 3 `#f59e0b`, 5 `#38bdf8`, 8 `#f472b6`, 13 `#a3a3a3`; fills at about 35 %, solid outline, dashed "stitch" line just inside.
- Multiples of five = green `#0cc281` ring; even = blue-grey tile, odd = white tile. Traps `#ef4343`, correct `#21c45d`.
- Stage above y ≈ 860, maths ≥ 48 px, one idea per row, rows end before x ≈ 1880.

## Recurring widgets
**PatchRow**: separate squares, 60 px per unit, bottoms on y = 760, sides 1, 1, 2, 3, 5, 8; left edges x = 240, 340, 440, 600, 820, 1160 (the 8 ends at x = 1640). 40 px gaps. Side number under each (y ≈ 800).
**Quilt** (unit coordinates, lower-left corner x, y, then side; y up): 1 (0, 0), 1 (1, 0), 2 (0, 1), 3 (−3, 0), 5 (−3, −5), 8 (2, −5), 13 (−3, 3). `verify.py` checks this tiles exactly.
- First six = x from −3 to 10, y from −5 to 3: 13 wide, 8 tall. Scale 60: screen x = 140 + 60(x + 3), y = 200 + 60(3 − y) → x 140–920, y 200–680. Formulas in the right panel, x 1000–1860.
- All seven = 13 wide, 21 tall, y from −5 to 16. Scale 30: screen x = 300 + 30(x + 3), y = 180 + 30(16 − y) → x 300–690, y 180–810.
- A patch slides in from outside and snaps on; it never crosses a sewn one. Side labels sit outside the current rectangle.
**DigitGrid** (last digits, 4 rows of 15): cells 106 px wide with step 112, first left edge x = 120, last right edge x = 1794; row tops y = 200, 350, 500, 650, height 130; place tag 28 px on top, digit 56 px.
Rows: `112358314594370` (places 1–15), `774156178538190` (16–30), `998752796516730` (31–45), `336954932572910` (46–60).

## Scenes
**intro**: PatchRow sides 1, 1, 2, 3, 5 on screen from frame 0. L0: each side label pops as it is said. L1: "× 100 patches" chip (100, not a drawing of 100 patches); then "total area = ? ? ? … ?" with only the last box ringed.

**question**: full card up from the scene start: rule `F_1=F_2=1,\ F_{n+2}=F_{n+1}+F_n`, "What is the units digit of `F_1^2+F_2^2+\cdots+F_{100}^2`?" and the choice row. L1: list 1, 1, 2, 3, 5, 8 under the rule, each new tile with arrows from the two before it. L2: the sum is swept by a highlight.

**asked**: L0: tiles with place tags 1…6, "…", a "?" tile with tag 100; then `1^2+1^2+2^2+3^2+\cdots`. L1: "total = ■■■…■?" with the last box ringed, tag "units digit". L2: a tiny patch "1 cm" and a huge patch running off the screen, "> 300 light years", tag "not to scale".

**try1**: PauseCard, question visible, `Countdown seconds={5}`.

**sol1-sew** (Quilt, scale 60; right panel = running sum):
- L0: PatchRow, sides 1–8, areas `1^2 … 8^2` written inside. L1: the two 1s join, "1 × 2"; the 2 snaps on top (on its long side, lit), "2 × 3".
- L2: "2 × 3" labels lit; then 3 on the left → "3 × 5", 5 below → "5 × 8", 8 on the right → "8 × 13", each long side lit just before its patch lands. L3: outer outline of the 13-wide, 8-tall rectangle, labels 8 and 13.
- L4: `1+1+4+9+25+64=104`, each term lights its patch. L5: `8\times13=104`, both 104s linked, check mark.

**sol1-why** (Quilt, scale tweens 60 → 30 before the 13 arrives):
- L0: top side lit, "13"; the 13 patch (side labelled 13) snaps on above it. L1: right side bracketed in two parts, 8 and 13: `8+13=21`.
- L2: right panel `\text{new long side}=F_n+F_{n+1}=F_{n+2}`, with chip "same rule as the list". L3: schematic rectangle labelled F₁₀₀ (short) and F₁₀₁ (long), "not to scale", ratio about 1 : 1.62; `F_1^2+\cdots+F_{100}^2=F_{100}\times F_{101}`. Strong beat. L4: "last digit of F₁₀₀ × F₁₀₁ = ?".

**sol1-five** (list tiles, places 1–15: 1, 1, 2, 3, 5, 8, 13, 21, 34, 55, 89, 144, 233, 377, 610):
- L0: green rings on places 5, 10, 15. L1: list shrinks to the top; below, six slots: a green tile "multiple of 5" and a tile `x`. L2: next slots fill: `x`, `2x`, `3x`, `5x`, so the row reads [×5], x, x, 2x, 3x, 5x; under the second x show `x+\text{(multiple of 5)}` with the bracket faded.
- L3 (why ignore): small example `8 \div 5` remainder 3, `8+10=18`, `18\div5` remainder 3. L4: the 5x slot gets the green ring, loop arrow back to the first slot, "5 places".
- L5: `100=5\times20` → `F_{100}`: green chip "multiple of 5 → ends in 0 or 5".

**sol1-odd** (list places 1–9 with odd/even tiles):
- L0: tiles recolour O, O, E, O, O, E (then O, O, E). L1: `odd+odd=even`, `odd+even=odd`; ring places 3, 6, 9. L2: `100=3\times33+1`, `101=3\times33+2`; the rectangle's two sides get "odd" chips.
- L3: area chip "odd × odd = odd" plus the green "multiple of 5" chip. L4: "ends in 0 or 5" with the 0 struck (tag "even"), then Answer badge "C) 5", chime at the end.

**sol2-loop** (DigitGrid): L0: empty grid; a mini rectangle F₁₀₀ × F₁₀₁ in the corner above it (y < 180). L1: places 1–6 filled (1, 1, 2, 3, 5, 8); `5+8=13`, the 1 fades, 3 drops into place 7.
L2: the rest fills row by row; ring place 60 = 0; cells "61, 62" = 1, 1 shown just under row 4 (y ≈ 795–850) or as a pill, green. L3: arrow from them to places 1 and 2, chip "loop = 60 places".

**sol2-end**: L0: `100-60=40`; grid row 3, 10th cell (place 40) ringed: 5; "F₁₀₀ ends in 5". L1: `101-60=41`, next cell: 1; "F₁₀₁ ends in 1". L2: `5\times1=5`, green check, soft chime at the end.
L3: two cards: "Loop of 60: works for any place" / "Fives and odds: try it first, quicker".

**traps** (choice row on top, current one lit, the red cross at the end of its line): L0 A: rectangle, long side lit, "F₁₀₁ ends in 1", "one side ≠ area". L1 D: `5+1=6` in red next to `5\times1=5` in green. L2 E: "9 = biggest digit" with a "just a guess" tag; beside it the running totals 1, 2, 6, 15, 40, 104 with their last digits lit (they jump around).
L3 B: "multiple of 5 ends in 0 or 5"; 3 and 9 both struck.

**variant**: L0: PatchRow and chip "50 patches". L1: `F_1^2+F_2^2+\cdots+F_{50}^2`, "last digit = ?". **try2**: PauseCard, 5 s, card visible.

**variant-sol**: L0: rectangle (not to scale) with sides F₅₀, F₅₁. L1: `50=5\times10`, green chip "multiple of 5" on F₅₀. L2: `51=3\times17`, chip "even" on F₅₁, contrast note "last time: odd". L3: `5\times2=10` under the chips, "multiple of 10", Answer badge "0", chime at the end.

**recap**: L0: sewn quilt (scale 40, first six patches) and `F_1^2+\cdots+F_n^2=F_n\times F_{n+1}`. L1: last-digit boxes on both sides, arrows into the area's last-digit box. L2: SignOff from `at(scene, 2, 0.1)`.

meta.json: replace the "CHAPTERS" line with the chapter list from `tts.py`.
