# Builder brief: 2026-12-25-polygon-angles-that-stop

Question: `amc_practice_amc10_mixed_template:c1-906` (AMC 10, level 4).
Prompt: For how many whole numbers \(n\) from \(3\) to \(100\) is each interior angle of a regular polygon with \(n\) sides a whole number or a terminating decimal number of degrees (such as \(157.5\))?
Choices: A 19, B 22, C 28, D 29, E 30. Answer **29, choice D** (index 3).
Core trick: angle = 180 - 360/n; 360/n stops iff n has only primes 2, 3, 5 with at most two 3s (360 = 2^3·3^2·5).
Variant: 84-foot ribbon, n equal pieces, n from 1 to 20, length 84/n stops → **14**. `verify.py` asserts every number below.
Hook pattern: **surprise** (7 sides never stops, 96 sides does). Sign-off: `<SignOff text="Happy solving!" />`.

Title: "96 Sides Is Neat, 7 Is Messy. Why? | AMC 10 Polygon Angles" (58). **Thumb hook: "Does It Stop?"**
Pairs considered (title hook → thumb hook):
1. "96 Sides Is Neat, 7 Is Messy. Why?" → "Does It Stop?" (chosen)
2. "Which Polygon Angles Run Forever?" → "7 Sides: Uh-Oh"
3. "Regular Polygons: Think It's 28?" → "Don't Skip One!"
4. "3 to 100 Sides: Whose Angle Stops?" → "128.571428…"
5. "Polygon Angles: Think It's Only 19?" → "Whole Only?"
Why 1 beats 2: two concrete numbers make a true puzzle, and the thumb adds the decimal question without repeating a word.

Related videos, don't copy their scenes: `2026-12-24-decimal-tape-two-apart` (printer tape), `2026-12-24-fractions-sum-999-stop`, `2026-12-24-angles-climb-by-four`.
meta.json: replace the line `CHAPTERS` with the chapter lines from tts.py.

## Global rules
- Line numbers count from 0 (L0 = the first line of the scene).
- Colours: factor 2 purple `#7b61ff` tile, factor 5 amber tile, factor 3 green `#0cc281` tile, any stuck prime red `#ef4343`. "Stops" = a small green end bar after the last digit; "runs forever" = digits fade out with "…" in grey. Correct answer `#21c45d`.
- Decimals that repeat are cut, never rounded, and always end in "…": 360/7 = 51.428571…, angle 128.571428…, 360/27 = 13.333….
- No 29, no highlight on D and no running total before `sol1-count` L5 (the plain choices row is fine; the numeral 29 is also not in any list). 13, 10 and 6 only on their own lines.
- Variant: no 14 as a total, no 8 / 4 / 2 counts and no list before their `variant-answer` line. (14 also appears as a value of n on L4: draw it as a plain chip, not a badge.)
- Every polygon is regular and to scale: vertices at `center + R(cos, sin)` of equal steps of 360°/n. The 96-gon looks like a circle: keep its "96 sides" label on it at all times.
- KaTeX `\dfrac`, digits ≥ 48 px, rows end before x ≈ 1880, stage above y ≈ 860. Captions with digits are set in `captions` of narration.json; if a line is reworded, change its key there too.

## Data
- Friendly (only 2s and 5s, up to 100), 15: 1 2 4 5 8 10 16 20 25 32 40 50 64 80 100.
- No 3s, 13: the same without 1 and 2.
- One 3, 10: friendly 1 2 4 5 8 10 16 20 25 32 → n = 3 6 12 15 24 30 48 60 75 96.
- Two 3s, 6: friendly 1 2 4 5 8 10 → n = 9 18 36 45 72 90.
- Chains: 1: 1 2 4 8 16 32 64 (7) | 3: 3 6 12 24 48 96 (6) | 5: 5 10 20 40 80 (5) | 9: 9 18 36 72 (4) | 15: 15 30 60 (3) | 25: 25 50 100 (3) | 45: 45 90 (2) | 75: 75 (1). Total 31.
- The 10 counted n whose angle is a decimal: 16, 25, 32, 48, 50, 64, 75, 80, 96, 100.

## Scenes
1. **intro**. From frame 0: left, a regular 7-gon (center (520, 400), R 260), one inside corner shaded; right, a 96-gon (center (1400, 400), R 260), labels "7 sides", "96 sides" under them.
   L0: `128.571428…°` types out under the 7-gon, digits running off. L1: `176.25°` with a green end bar under the 96-gon.
2. **question**. Full question card (the prompt word for word) from L0, small 7-gon beside it. L0 mark "n sides", "3 to 100". L1 mark "interior angle", "whole number or a terminating decimal". L2 mark 157.5 with the end bar. L3 choices A to E pop on their words. L4 name line, no wordmark.
3. **asked**. L0: pentagon, equal tick marks on all sides, then equal arcs in all corners; arrow "inside" to one arc. L1: two example chips: `157.5` "stops, counts" and `60` "whole, counts"; goal chip "count the n that stop, 3 to 100".
4. **try1**. Pause card, hold 5, `<Countdown seconds={5}>`, question and choices visible.
5. **sol1-walk** (chapter "Solution 1: Count the threes"). Regular pentagon (center (560, 430), R 280) as a generic picture: write "n sides", no angle numbers on it. Panel on the right.
   L0: a dot walks counterclockwise from a bottom corner, each side extended past its corner as a dashed ray, turn arc between the ray and the next side. The dot turns only AT the corner.
   L1: the five turn wedges slide to one point and close exactly into a full circle, label `360°`. L2: `\text{turn} = \dfrac{360}{n}`.
   L3: zoom on one corner: inside angle and turn side by side on the straight extended side, `180°`. L4: `\text{angle} = 180 - \dfrac{360}{n}`.
   L5: two rows from the question's example, `180 - 22.5 = 157.5` (both with end bars), and `180 - 51.428571… = 128.571428…`; then box `\dfrac{360}{n}`.
6. **sol1-stop**. L0: `\dfrac{?}{10}, \dfrac{?}{100}, \dfrac{?}{1000}, …`, example `0.7 = \dfrac{7}{10}`. L1: factor tiles 10 = 2·5, 100 = 2·2·5·5, 1000 = 2·2·2·5·5·5.
   L2: "1. simplify  2. look at the bottom" checklist, tile chips "2 and 5 only → stops" (small note: "bottom 1 = whole number, stops too"). L3: chip "any other prime → runs forever".
   L4: `\dfrac{360}{16} = \dfrac{45}{2}`, then the why: `\dfrac{45 \times 5}{2 \times 5} = \dfrac{225}{10} = 22.5` with the end bar. L5: `\dfrac{360}{7} = 51.428571…`, red 7 tile that can't cancel.
7. **sol1-recipe**. L0: 360 splits into six tiles 2 2 2 3 3 5, pinned on top of a fraction bar. L1: under the bar, extra 2 and 5 tiles stay unmatched with a green check. L2: the two 3 tiles on top glow; two 3s below cancel with them, pair by pair.
   L3: `\dfrac{360}{27}`: below 3 3 3, two pairs strike out, the third 3 turns red; `= \dfrac{40}{3} = 13.333…`. L4: recipe card "n = 2s and 5s, any number × at most two 3s".
8. **sol1-count**. L0: the 15 friendly chips fill one row in order (two rows if needed). L1: chip 1 pulses, counter "15 friendly". L2: row "no 3s": chips 1 and 2 strike out in grey, badge 13.
   L3: row "one 3": friendly chips up to 32 with ×3 → the 10 products; note `3 × 33 = 99`; badge 10. L4: row "two 3s": friendly up to 10 with ×9 → 6 products; note `9 × 11 = 99`; badge 6.
   L5: `13 + 10 + 6 = 29`, choice D turns green. Chime at the END of the line.
9. **sol2-double** ("Solution 2: Doubling chains"). L0: square, then the regular octagon from it; turn arcs 90° → 45° (labels fine, same arc cut in two), `\dfrac{360}{2n} = \text{half of } \dfrac{360}{n}`.
   L1: `22.5 ÷ 2 = 22.5 × 5 ÷ 10 = 11.25` (end bars), then `11.25 × 2 = 22.5`: "÷10 only moves the point". L2: linked chips n ↔ 2n, both green bar or both grey "…".
10. **sol2-chains**. L0: example `72 → 36 → 18 → 9`, arrows labelled "÷2", ending on an odd start; arrows flip to "×2". L1: the 8 odd starts drop into a left column. L2: chain 1 grows by doubling to 64 (ghost 128 crossed out as too big), count 7 on the right.
    L3: the other 7 chains grow top to bottom (3, 5, 9, 15, 25, 45, 75), counts 6 5 4 3 3 2 1 pop on the words. Eight rows, about 90 px each from y 110. L4: `7+6+5+4+3+3+2+1 = 31`, then 1 and 2 strike out, `31 - 2 = 29` and a check. L5: two small cards "threes = why", "chains = check".
11. **traps**. One red card per choice, "what you'd get if…". L0: 28 = `29 - 1`, triangle with three 60° corners, "n = 3 counts". L1: 30 = `29 + 1`, two dots joined by one doubled segment, "n = 2: not a polygon".
    L2: 19 = `29 - 10`, the ten left-out n (Data list) in small grey chips, `157.5` with the end bar. L3: 22 = `19 + 3`, chips 120, 180, 360 with "> 100".
12. **variant**. A long ribbon bar labelled `84 ft`, cut marks. L0: `n` pieces, `1 ≤ n ≤ 20`. L1: one piece glows, "?" ft, chip "whole or stops: how many n?". Don't show 84/n yet.
13. **try2**. Pause card, hold 5, `<Countdown seconds={5}>`, ribbon and the question visible.
14. **variant-answer**. L0: `\dfrac{84}{n}`, 84 → tiles 2 2 3 7. L1: recipe card "2s and 5s, any number × at most one 3 × at most one 7". L2: chips 1 2 4 5 8 10 16 20, count 8. L3: chips 3 6 12 15, count 4 (18 greyed: two 3s). L4: chips 7 14, count 2.
    L5: `3 × 7 = 21 > 20` struck out, then `8 + 4 + 2 = 14`, Answer badge, chime at the end.
15. **recap**. L0: checklist "1. Simplify  2. Look at the bottom". L1: tiles 2, 5 → end bar; a red tile "other prime" → "…". L2: `<SignOff start={at(scene, 2, 0.1)} text="Happy solving!" />`.

## Thumb (`<slug>-thumb`, ThumbFrame)
Chip "AMC 10 Practice", hook **"Does It Stop?"** at 96 px on two lines ("Stop?" in red). Figure, big: the regular 7-gon with one inside corner shaded and `128.571428…°` running off the right edge. No 29, no choices, no captions.
