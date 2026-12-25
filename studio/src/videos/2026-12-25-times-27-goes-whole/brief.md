# 2026-12-25-times-27-goes-whole: builder brief

question_id: `amc_practice_amc10_number_theory_template:c1-883` (AMC 10, level 4)
Prompt: How many three-digit numbers \(abc\) with three different nonzero digits make \(27 \times 0.\overline{abc}\) an integer?
Choices: A 8, B 12 (correct), C 16, D 24, E 27
Core trick: 0.(abc) repeating = abc/999, 27/999 = 1/37, so abc is a multiple of 37; list them and check digits.
Not a duplicate of `2026-11-17-repeating-37`: that one counts multiples of 27 (fractions with denominator 37), with no digit rule or spins.

Hook pattern: surprise (27 × 0.148148… = 4 exactly; verified).

## Global rules
- 12 (as the answer or a count of winners) never appears before `sol1-check` line 5, except in the choice row. 37 never appears before `sol1-cancel` line 2.
- 481 and 814 are not marked as winners before `sol1-check`. No multiples grid before `sol1-list`.
- A, B, C are digits: colour them the same everywhere (a purple, b green, c orange), also the 1, 4, 8 of 148. Write `\overline{abc}` under the decimal point only; never a bar over a bare three-digit number.
- Write an endless decimal as 0.148148148… with a real "…", or with a bar. Never a cut-off decimal with "=".
- On-screen maths ≥ 48 px, `\dfrac`, stage above y ≈ 860. Each equation row stays when the next arrives.

## Scenes
**intro**: frame 0 already has a big digit tape `0.148148148148…`, its right end fading out, the loops alternately tinted. Line 1: "27 ×" lands in front of it. Line 2: "= 4" pops at the end of the line.

**question**: line 1: full question card, as in the prompt (KaTeX), plus the five choices, by about 8 s. Line 1 underlines "three different nonzero digits"; line 2 underlines `27 × 0.\overline{abc}` and "an integer", with the note "integer = whole number". Line 3: shared name line, card unchanged.

**asked**: line 1: three digit boxes a | b | c filled with 1 | 4 | 8; beside them "a × b × c" crossed out in red. Line 2: `0.\overline{148} = 0.148148148…`, the bar pulses and the loop brackets hop along. Line 3: ticks "all different", "no zero", "27 × 0.148148… = 4 ✓"; then "Winners: 148, … how many in all?".

**try1**: Countdown 5, question and choices visible.

**sol1-fraction**: one stacked subtraction, decimal points aligned.
- L1: the tape 0.148148148… with a "?" where × 27 would go.
- L2: `x = 0.148148…`, then above it `1000x = 148.148148…`; the point visibly hops three places.
- L3: write "−" and `x = 0.148148…` under it; the tails glow in the same colour, then fade together.
- L4: rule, then `999x = 148`. Show the small side note `1000x − x = 999x`.
- L5: `x = \dfrac{148}{999}`.
- L6: morph 1, 4, 8 into a, b, c: `0.\overline{abc} = \dfrac{abc}{999}`, boxed.

**sol1-cancel**: L1 `27 × \dfrac{abc}{999}`. L2 the 999 splits into `27 × 37`; `\cancel` strikes BOTH 27s. L3 `= \dfrac{abc}{37}`. L4 "whole number ⇔ abc is a multiple of 37" boxed (on screen write "exactly when", not ⇔). L5 `148 = 4 × 37`, so `\dfrac{148}{37} = 4`, a thin link to a small `27 × 0.\overline{148} = 4`.

**sol1-list**: the GRID (3 columns, 9 rows, cells ~150 × 72 px, digits 48 px, centred at x ≈ 700; reused in later scenes):
```
111 148 185
222 259 296
333 370 407
444 481 518
555 592 629
666 703 740
777 814 851
888 925 962
999
```
- L1: `3 × 37 = 111`, first cell lands. L2: the rest of row 1 (+37 arrows across), then row 2 with a "+111" arrow down; rows then fill at a steady pace.
- L3: 999 lands alone in row 9; right panel `8 × 3 + 1 = 25`. All 25 cells must be in by the end of the line.

**sol1-check**: running panel on the right.
- L1: column 1 is struck red top to bottom (9 cells), "− 9 repeats". L2: strike 370, then 407, each on its word. L3: strike 703, then 740; "− 4 zeros".
- L4: the 12 remaining cells turn green in a sweep (no number shown yet).
- L5: `25 − 9 − 4 = 12`; Answer badge "B  12" with the chime at the END of the line.

**sol2-spin**: left: a wheel with the digits 1, 4, 8 at 120° steps, clockwise from the top, read clockwise from a pointer at the top; one turn step = the next digit comes to the pointer (148 → 481 → 814 → 148). Right: rows, one per line.
- L1: `27 × 0.148148… = 4`.
- L2: `27 × 1.481481… = 40` (tag "× 10" on both sides).
- L3: the 1 before the point falls away: `27 × 0.481481… = 40 − 27 × 1 = 13`.
- L4: wheel steps once, 481 lands green.
- L5: `27 × 4.814814… = 130`, then `27 × 0.814814… = 130 − 27 × 4 = 22`; wheel steps, 814 lands green. Both rows must be seen, small is fine (≥ 48 px).
- L6: wheel steps back to 148; three arrows close the loop. Side row `220 − 27 × 8 = 4`.
- L7: rule card "whole × 10 − 27 × digit = still whole".

**sol2-count**:
- L1: trio 148 / 481 / 814 as three cards, 148 lifted with its 1 ringed ("smallest digit in front").
- L2: 148, 185 as leaders. L3: 259, 296.
- L4: the grid rows 333 to 999, dimmed, each with a one-word reason: repeat (333, 444, …, 999), zero (370, 407, 703, 740), smaller digit later (481, 518, 592, 629, 814, 851, 925, 962; tint the smaller digit).
- L5: four trio rows: 148 481 814 | 185 851 518 | 259 592 925 | 296 962 629; then `4 × 3 = 12`, a light chime at the end.
- L6: small chip "Use it as a check".

**traps**: one card per choice, red cross, each with its sum.
- A 8 (L1, L2): the green list 148 185 259 296 481 518 592 629, a red "stopped here" line, the 700s row 703 740 777 all struck, then on L2 the missed 814 851 925 962 drop in. `8 + 4 = 12`.
- C 16: `12 + 4 = 16`, the four: 370 407 703 740 with zeros ringed.
- D 24 (L4, L5): `4 × 6 = 24`; the six orders of 1, 4, 8: 148 481 814 green, 184 418 841 red on L5; `5 × 37 = 185, not 184`.
- E 27: `999 ÷ 37 = 27`; note "37 and 74 aren't even three-digit".

**variant**: card "How many two-digit numbers ab with two different nonzero digits make `11 × 0.\overline{ab}` an integer?" No choices, no example.
**try2**: Countdown 5, variant card visible.
**variant-answer**: L1 `100x − x = 99x`, `0.\overline{ab} = \dfrac{ab}{99}`. L2 `11 × \dfrac{ab}{11 × 9} = \dfrac{ab}{9}`, both 11s struck. L3 row 18 27 36 45 54 63 72 81 90 99, tag "10 numbers". L4 strike 90, then 99; `10 − 2 = 8`, chime at the end.

**recap**: L1 `0.\overline{abc} = \dfrac{abc}{999}` and `0.\overline{ab} = \dfrac{ab}{99}`, with "3 digits → 3 nines", "2 digits → 2 nines". L2 three steps: "1 Cancel, 2 List multiples, 3 Check the digits". L3 `<SignOff text="Happy solving!" />`.

## Thumb
Chip "AMC 10 Practice". Hook: **"Exactly 4?"** ("4?" in red). Figure: `27 ×` in front of the digit tape `0.148148148…`, large, the right end fading. No 37, no 999, no fraction, no choices.

Title + hook pairs considered:
1. **Endless Decimal × 27 = Whole Number? | AMC 10 Number Theory + "Exactly 4?"**: chosen; it names the paradox and the thumb shows a real case of it.
2. It Never Ends, So How Is It Whole? | AMC 10 Decimals + "27 Times What?": runner-up; vaguer, has no number in the title.
3. Can You Find Every Loop That 27 Fixes? | AMC 10 Number Theory + "Spot Them All"
4. The 27 Trick for Repeating Decimals | AMC 10 Number Theory + "Forever Stops?"
5. 0.148148… × 27: Guess Before You Multiply | AMC 10 + "Neat or Messy?"
