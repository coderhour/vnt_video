# Builder brief: 2026-12-25-twelve-k-over-2024

Question `amc_practice_amc10_algebra_template:c2-020` (AMC 10, level 4, no bank figure).
Prompt: What is the value of \(\displaystyle\sum_{k=1}^{2023}\left\lfloor\frac{12k}{2024}\right\rfloor\)? (Here \(\lfloor y\rfloor\) is the greatest integer less than or equal to \(y\).)
Choices A 11122, B 11127, **C 11128**, D 11129, E 11133. Answer **11128 (C)**. Variant: \(\sum_{k=1}^{19}\lfloor 15k/20\rfloor\) = **135**.
Core trick: pair k with 2024 - k; two floors add to 11, or 12 when 12k/2024 is whole.
Contract: `narration.json` (58 lines, `caption_digits: true` + `captions` overrides whose keys equal the line text) and `verify.py` (asserts every number below). Do not change the maths.
APP-FIRST: `"mp4": "pending"`. Do NOT render video.mp4. Replace the `CHAPTERS` line in `videos/<slug>/meta.json` after step 4.
Hook pattern: **guess first** (as assigned: is more or less than 1000 lost?), paid off in `sol1-guess`.
Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="You have got this!" />`. Line refs are `scene[line]`, 0-based.
Relative, not a duplicate: `2026-12-25-dots-under-the-ramp` counts dots strictly under a line that hits no dot; here the whole-number terms are the point.

## Packaging
Title: "Round Down 2,023 Fractions, Then Add | AMC 10 Floor Function". Thumb hook: **"How much is lost?"**
Pairs considered: (1) chosen; (2) "2,023 Floors, One Total | AMC 10 Floor Function" + "Add them all?"; (3) "Can You Add 2,023 Rounded Fractions? | AMC 10 Algebra" + "No calculator?"; (4) "11 or 12? The Floor Sum Puzzle | AMC 10 Algebra" + "Which pair?" (gives the method away); (5) "The Pair That Breaks the Pattern | AMC 10 Floor Sum" + "Spot the odd one" (same).
(1) beat (2): it says what to do in plain words, holds "floor function", and the thumb asks the intro's own guess.
**Thumb** (`ThumbFrame`, chip "AMC 10 Practice"): hook "How much is lost?" at 96 px, "lost?" in `#ef4343`. Figure: the sum \(\sum_{k=1}^{2023}\lfloor\frac{12k}{2024}\rfloor = \;?\) very large, floor brackets in purple. No pairs, no staircase, no 11 / 12 / 1010 / 11128, no choices.

## Global rules
- Colours: fractions and k ink; floors purple `#7b61ff`; leftover bits amber `#f59f0a`; whole-number terms (506, 1012, 1518) green `#0cc281`; red `#ef4343` only on trap cards.
- **Never highlight choice C or show 11128 (outside the plain choices row) before `sol1-count[3]`.**
- Never show 1010 before `sol1-count[1]`, or the answer to the guess before `sol1-guess[0]`.
- Never mark 506, 1012 or 1518 as special before `sol1-whole[4]`. Never say or show "every pair makes 11" without the words "with leftover bits".
- **Variant: never show 7½, 7 or 135 early:** middle value from `variant-a[3]`, 135 only at `variant-a[5]`. Never show the multiples 4, 8, 12, 16 as special before `variant-a[1]`.
- Real floor brackets `\left\lfloor … \right\rfloor`, never square brackets. `\dfrac` everywhere, maths ≥ 48 px, rows end before x ≈ 1880, stage above y ≈ 860. KaTeX in JS strings needs doubled backslashes.
- In general rows use = only for exact values; decimals get ≈.

## Scenes
**intro** (≤ 8 s). Frame 0: the full sum, large, centred. [0] a strip under it: ⌊12·1/2024⌋ + ⌊12·2/2024⌋ + … + ⌊12·2023/2024⌋, count tag "2023 fractions". [1] two pills: "lost: more than 1000?" / "lost: less than 1000?".

**question**: full question card from the first frame (sum, floor note, choices A–E row). [0] mark 12k/2024, then its floor brackets. [1] mark k = 1 below and 2023 above the sigma. [2] "= ?" pulses. [3] name line: nothing new.

**asked**: [0] big ⌊ y ⌋ with label "floor of y = greatest whole number ≤ y". [1] number line 0 to 3, dot at 12·200/2024 = 2400/2024 ≈ 1.19; it steps left to 1; "⌊2400/2024⌋ = 1".

**try1** (pause): `<Countdown seconds={5}>`, sum + choices visible.

**sol1-pair**: a row of k tiles 1, 2, 3, … , 2021, 2022, 2023 (y ≈ 300). [0] arc 1–2023, then arc 2–2022. Do NOT draw the middle tile. [1] "1 + 2023 = 2024", "2 + 2022 = 2024", then "k + (2024 − k) = 2024". [2] row: 12k/2024 + 12(2024 − k)/2024 = (12 · 2024)/2024 = 12.

**sol1-bits** (the aha beat): two stacks of unit blocks, one unit = 40 px tall, common base y ≈ 800, stacks 220 px wide at x ≈ 300 and x ≈ 700.
- [0] labels k = 200 and k = 1824 under the bases; fractions 2400/2024 and 21888/2024 above.
- [1] left: 1 purple block + an amber bit 0.19 unit tall; right: 10 purple blocks + an amber bit 0.81 unit tall (true to scale). Readouts "≈ 1.19", "≈ 10.81".
- [2] both amber bits slide to the right panel (x ≈ 1200) and stack into exactly one full amber block: "bit + bit = 1". Side row: "1 + 10 + bits = 12".
- [3] the amber block fades and falls: "lost: 1"; row "⌊ ⌋ + ⌊ ⌋ = 1 + 10 = 11 = 12 − 1".
- [4] general card: "pair with leftover bits: floors add up to 11".

**sol1-whole**: [0] a stack with no amber bit, "nothing lost". [1] 12k/2024 = 3k/506, with ÷4 on top and bottom. [2] 506 = 2 · 11 · 23, "no 3". [3] "3k/506 whole → k = 506 × something". [4] number line 0 to 2024 (x 160 to 1760): green dots at 506, 1012, 1518, spaced exactly in quarters; 2024 is an open end labelled "not in the sum". [5] arc 506–1518; "3 · 506/506 = 3", "3 · 1518/506 = 9"; "3 + 9 = 12". [6] dot 1012 with "3 · 1012/506 = 6" and tag "middle, no partner".

**sol1-count**: ledger on three rows. [0] "2023 − 1 = 2022 terms", "2022 ÷ 2 = 1011 pairs". [1] "1 pair × 12 = 12"; "1010 pairs × 11 = 11110". [2] rows gather: 11110 + 12 + 6 (6 tagged "middle"). [3] = **11128**, chip C, light confetti, chime at the END of the line.

**sol1-guess**: the two pills from the intro return. [0] "1010 pairs × 1 lost". [1] "lost 1010 > 1000"; "more than 1000" pill gets the tick. Small check row: "before rounding 12138, after 11128".

**sol2-stairs / sol2-starts** (one figure, kept through both): maths coordinates, y up. X(k) = 160 + 0.55k px (k = 0 → 160, 2024 → 1273), base y = 800, one unit of height = 50 px (top 11 → y = 250). Column k covers k to k + 1, so layer v is a bar from X(start) to X(2024), length exactly 2024 − start. Thin dashed ramp y = 12k/2024 for reference, from (0, 0) to (2024, 12) (y = 200).
Starts, v = 1…11: 169, 338, 506, 675, 844, 1012, 1181, 1350, 1518, 1687, 1856. Right panel x 1340–1880.
- stairs[0] three sample columns light up (k = 200 → 1, k = 700 → 4, k = 1824 → 10), label "height = floor". stairs[1] the whole staircase fills left to right, axis labels 0 and 11. stairs[2] horizontal cuts, 11 long bars in alternating tints. stairs[3] bottom bar glows; panel "12k/2024 = 1 at k = 2024/12 = 168⅔", "first whole k: 169".
- starts[0] bars 2 and 3; panel "337⅓ → 338", "506 → 506". starts[1] brackets of three; the starts list fills in three rows (169, 338, 506 / 675, 844, 1012 / 1181, 1350, 1518 / 1687, 1856) with "+506" arrows between rows; the next would be 2024, "outside". starts[2] on bar 1: "2024 − 169 = 1855" and "k = 169 to 2023". starts[3] "11 · 2024 = 22264". starts[4] "sum of starts = 11136". starts[5] "22264 − 11136 = 11128", tick. starts[6] two tip cards: "partners add up nicely → pair", "they don't → slice".

**traps**: ledger "1010 × 11 + 12 + 6 = 11128" small at the top; one card per choice, struck red after its line.
- [0] A: 11110 + 12 = 11122, "middle 6 missing" (11128 − 6).
- [1] B: 1011 × 11 + 6 = 11121 + 6 = 11127, "506 and 1518 make 12".
- [2] D: 11121 + 1 + 1 + 6 = 11129, "+1 for 506, +1 for 1518". [3] arc joins the two numbers: "one pair → only one +1".
- [4] E: 1011 × 11 + 12 = 11121 + 12 = 11133, "middle is 6, not 12".

**variant-q**: new card, sum of ⌊15k/20⌋ for k = 1 to 19, "= ?".
**try2** (pause): `<Countdown seconds={5}>`, variant card visible.
**variant-a**: tiles k = 1…19 in one row (80 px pitch, x 240 to 1680). [0] "15k/20 + 15(20 − k)/20 = 15", "with bits: 14". [1] "15k/20 = 3k/4"; tiles 4, 8, 12, 16 green. [2] arcs 4–16 (3 + 12 = 15) and 8–12 (6 + 9 = 15); "18 ÷ 2 = 9 pairs". [3] tile 10: "150/20 = 7½ → 7". [4] "7 × 14 + 2 × 15 + 7 = 98 + 30 + 7". [5] **135**, chime at the END.

**recap**: [0] "fractions add to N → floors add to N − 1". [1] "both whole → N" and "check the middle term" with a green dot between two arcs. [2] `SignOff`. The chapter must last ≥ 10 s (raise the hold if not).
