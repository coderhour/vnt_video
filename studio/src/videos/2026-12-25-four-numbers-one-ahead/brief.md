# Builder brief: 2026-12-25-four-numbers-one-ahead

Question `amc_practice_amc10_algebra_template:c6-127` (AMC 10, level 4).
Prompt: Real numbers \(a\), \(b\), \(c\) and \(d\) satisfy \(a^2+b^2+c^2+d^2=1\) and \(a+b=c+d+1\). What is the largest possible value of \(a+b+c+d\)?
Choices: A (1+√3)/2, B √2, **C √3** (correct, index 2), D √6, E 1+√3. Variant (squares add to 10, gap 2): **6**, at (2, 2, 1, 1).
Core trick: for a fixed sum, an equal share has the smallest sum of squares, so a = b and c = d; then (T² + 1)/4 ≤ 1.
`verify.py` asserts every number below (brute-force scan of the whole solution set for both questions).
App-first (`"mp4": "pending"`): build scenes + Thumb, do NOT render video.mp4. 60 narration lines.
Hook pattern: **surprise** (as assigned): ½, ½, ½, ½ have squares adding to 1 and a total of 2. It pays off in `asked` L1 (they tie, so they're out) and `traps` L4 (nothing can pass 2).
Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="Happy solving!" />`.

Title: "Squares Add to 1. How Big Can the Sum Get? | AMC 10 Algebra" (59). **Thumb hook: "All Halves? Nope!"**
Pairs considered (title hook → thumb hook):
1. "Squares Add to 1. How Big Can the Sum Get?" → "All Halves? Nope!" (chosen)
2. "Four Numbers, One Budget: Biggest Total?" → "Not 2!"
3. "Four Squares Add to 1: Find the Max Sum" → "Share Evenly?"
4. "Think the Biggest Sum Is 2? Nope!" → "One Pair Ahead"
5. "a + b Is One Ahead: How Big Can It Get?" → "Is It √2?"
Why 1 beats 2: the title states the whole puzzle in plain words, and the thumb adds the first thing a kid tries.

## Global rules
- Line indices count from 0. Colours: a, b and their pair sum in green `#0cc281`; c, d and their pair sum in purple `#7b61ff`; the total T in ink; waste, traps in red `#ef4343`; correct answer `#21c45d`.
- Before `sol1-max` L2, √3 appears only in the neutral choice row. No choice is highlighted, and no green badge appears, before `sol1-max` L4.
- Never print decimals as an answer or beside the choices before `traps`. In `traps` only, small "≈" values are allowed: A 1.37, B 1.41, C 1.73, D 2.45, E 2.73.
- Letters: **T** = a+b+c+d (both solutions). **x** = a+b and **y** = c+d only from `sol2-use` L2 on (never in Solution 1). m and k only in `sol1-even`.
- The variant's 2, 2, 1, 1 and 6 don't appear before `variant-a` (36 and 6 at L2, the numbers at L3); 20 and 40 only on L0 and L1.
- KaTeX `\dfrac`, digits ≥ 48 px, rows end before x ≈ 1880, stage above y ≈ 860. Every "at most" is shown as ≤.
- No smooth slider that passes through the answer.
- Lower-case a, b, c, d are spoken as letter names. If TTS reads "a" as the article, reword, and keep the matching `captions` key in step with the line.

## The two reusable pictures
**Pair bars** (lengths to scale, one row per pair): for the general picture use c+d = 0.8 and a+b = 1.8 units, with NO numbers except the gap "1". The top green bar = same length as the purple bar + a loose block labelled "1". Lengths are only an illustration (these numbers can be negative too).
**Budget bar**: a horizontal bar of length 1, labelled "budget = 1", filled by four AREA costs a², b² (green) and c², d² (purple). It is one bar cut into parts, not four squares. At the winner a = b = (√3+1)/4 ≈ 0.683 and c = d = (√3−1)/4 ≈ 0.183, so the parts are 0.467, 0.467, 0.033, 0.033 of the bar (exactly full).

## Scenes
1. **intro** (≤ 8 s). From frame 0: four square tiles, each marked ½ (equal size). L0: `(\tfrac12)^2 = \tfrac14` on every tile, row `\dfrac14+\dfrac14+\dfrac14+\dfrac14 = 1`. L1: row `\dfrac12+\dfrac12+\dfrac12+\dfrac12 = 2`, the 2 pops.
2. **question**. Full question card up from L0. L1: Mark-sweep `a^2+b^2+c^2+d^2=1`, then `a+b=c+d+1`. L2: Mark "largest", `a+b+c+d = ?`. L4: choice row A `\dfrac{1+\sqrt3}{2}`, B `\sqrt2`, C `\sqrt3`, D `\sqrt6`, E `1+\sqrt3`, popping in the order spoken.
3. **asked**. L0: chips `\dfrac12`, `\sqrt2`, `-1` tagged "allowed kinds of numbers" (each alone, not as a solution). L1: pair bars with the loose block "1"; then the four ½ tiles: `\dfrac12+\dfrac12 = 1` against `\dfrac12+\dfrac12 = 1`, tag "tie", red ✗.
4. **try1**. Pause, hold 5, `<Countdown seconds={5}>`, question and choices visible.
5. **sol1-total** ("Solution 1: share evenly"). L0: `T = a+b+c+d`; both pair bars bracketed as T. L1: the loose block "1" slides off the green bar and waits at the side. L2: `T - 1` over the two bars, now equal. L3: `c+d = \dfrac{T-1}{2}`. L4: block returns: `a+b = \dfrac{T-1}{2} + 1 = \dfrac{T-1}{2}+\dfrac22 = \dfrac{T+1}{2}`.
6. **sol1-even**. L0: empty budget bar, "budget = 1". L1: "sum = 6" with two unknown shares. L2: three rows, on the words: `5^2+1^2=26`, `4^2+2^2=20`, `3^2+3^2=18` (last one ticked). L3: number line, dot m in the middle, one dot k to the right, one k to the left (equal arrows); labels `m+k`, `m-k`. L4: rows `(m+k)^2 = m^2+2mk+k^2`, `(m-k)^2 = m^2-2mk+k^2`; strike BOTH 2mk terms. L5: `= 2m^2 + 2k^2`; 2k² turns red, tag "waste". Tie back to the table: sum 6 has m = 3, so 18 + 2k²: k = 1 gives 20, k = 2 gives 26 (small side note, optional). L6: the two dots meet at m, 2k² fades to 0, tag "even share = cheapest".
7. **sol1-cost**. L0: `\dfrac{T+1}{2}` splits into two equal green parts, `a=b=\dfrac{T+1}{4}`. L1: same in purple, `c=d=\dfrac{T-1}{4}`. L2: `\dfrac{(T+1)^2}{16}` twice plus `\dfrac{(T-1)^2}{16}` twice, then one fraction `\dfrac{2(T+1)^2+2(T-1)^2}{16}`; note `4^2=16`. L3: side rows `(T+1)^2 = T^2+2T+1`, `(T-1)^2 = T^2-2T+1`; strike both 2T terms; `= 2T^2+2`. L4: twice that: `\dfrac{4T^2+4}{16}`, then `= \dfrac{T^2+1}{4}` (divide top and bottom by 4), boxed "cheapest cost".
8. **sol1-max**. L0: `\dfrac{T^2+1}{4} \le 1` beside the budget bar. L1: `T^2+1 \le 4`, `T^2 \le 3`. L2: `T \le \sqrt3`, tag "reached?". L3: `a=b=\dfrac{\sqrt3+1}{4}`, `c=d=\dfrac{\sqrt3-1}{4}`; side row `a+b = \dfrac{\sqrt3+1}{2}`, `c+d=\dfrac{\sqrt3-1}{2}`, difference `= 1` ✓. L4: `\dfrac{(\sqrt3)^2+1}{4} = \dfrac{3+1}{4} = 1`; the budget bar fills with 0.467, 0.467, 0.033, 0.033 (no decimals printed); Answer badge √3, choice C green, chime at the END.
9. **sol2-fact** ("Solution 2: one fact, used twice"). Clear √3 and the badge from the stage. L0: two blank tiles m, n (or "first", "second"). L1: `(m+n)^2 + (m-n)^2`. L2: `= 2(m^2+n^2)`; under it the expansion with +2mn and −2mn struck, tag "same cancelling as before" (this is the reason, keep it visible). L3: `(3+1)^2+(3-1)^2 = 16+4 = 20`, `2(3^2+1^2) = 2\times10 = 20` ✓.
10. **sol2-use**. Pin the fact at the top. L0: `(a+b)^2+(a-b)^2 = 2a^2+2b^2`; `(a-b)^2` tagged "≥ 0" and fades. L1: `(a+b)^2 \le 2a^2+2b^2`. L2: `(c+d)^2 \le 2c^2+2d^2`; chips `x=a+b`, `y=c+d` replace the left sides. L3: `x^2+y^2 \le 2(a^2+b^2+c^2+d^2) = 2\times1 = 2`. L4: pinned fact glows, x and y drop into it; `x-y=1`. L5: `(x+y)^2 + 1^2 = 2(x^2+y^2) \le 2\times2 = 4`, with `x+y = T`. L6: `T^2 \le 3`, `T \le \sqrt3`; then "a = b and c = d: the dropped squares are 0, so ≤ becomes =" ✓, Answer badge √3 (chime at the end). L7: tip card "sums + differences + squares".
11. **traps** ("Common traps"). One card per choice, C stays green in the row. L0, A: `a+b = \dfrac{\sqrt3+1}{2}` lit, `c+d` missing in red. L1, B: `a=b=\dfrac{1}{\sqrt2}`, `c=d=0`; `\dfrac12+\dfrac12+0+0=1` ✓ budget; `a+b=\sqrt2`, `c+d=0`, gap `\sqrt2 \ne 1` ✗. L2, E: `2\times\dfrac{1+\sqrt3}{2} = 1+\sqrt3`, then `(1+\sqrt3) - 1 = \sqrt3` green. L3, D: `\sqrt{2\times3} = \sqrt6`. L4: `T^2 + (x-y)^2 \le 4`, so `T^2 \le 4`, `T \le 2`; a number line with 2 as a wall, D ≈ 2.45 and E ≈ 2.73 beyond it.
12. **variant-q** ("Your turn: a variant"). L0: `a^2+b^2+c^2+d^2 = 10`, `a+b = c+d+2`, the 10 and the 2 pop. L1: `a+b+c+d = ?`.
13. **try2**. Pause, hold 5, `<Countdown seconds={5}>`, the variant visible.
14. **variant-a**. L0: chips `x=a+b`, `y=c+d`; `x^2+y^2 \le 2\times10 = 20`. L1: `T^2+2^2 \le 2\times20 = 40`. L2: `T^2 \le 40-4 = 36`, `T \le 6`. L3: `x+y=6` and `x-y=2` give `x=4`, `y=2`; then 4 → 2, 2 and 2 → 1, 1. L4: `4+4+1+1=10` ✓, `2+2 = 1+1+2` ✓; Answer badge 6 (chime at the end).
15. **recap** ("Recap"). L0: the three rows 26, 20, 18 return, 18 glows. L1: the full budget bar in two even pairs, then a "check it" tick. L2: SignOff.

## Thumb (`<slug>-thumb`, ThumbFrame)
Chip "AMC 10 Practice". Hook on three lines at 96 px: "All" / "Halves?" / "Nope!" ("Nope!" red). Figure, big: a 2 × 2 block of four square tiles a², b² (green), c², d² (purple) with "= 1" beside it, and a red-crossed "½" stamped across the block. Never √3, no choices, no captions.

## Description
Replace the line "CHAPTERS" in `videos/2026-12-25-four-numbers-one-ahead/meta.json` with the chapter lines from tts.py.
