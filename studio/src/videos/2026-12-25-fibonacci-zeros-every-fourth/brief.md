# Builder brief: 2026-12-25-fibonacci-zeros-every-fourth

Question id: `amc_practice_amc10_number_theory_template:c4-057` (AMC 10, level 4)
Prompt: The Fibonacci numbers are \(F_1=F_2=1\) and \(F_{n+2}=F_{n+1}+F_n\). For how many integers \(n\) with \(1\le n\le1000\) is \(F_n\) divisible by \(3\) but not by \(9\)?
Choices: (A) 83 (B) 125 (C) 166 (D) **167, correct** (E) 250. Variant: first 100, multiples of 2 but not of 4 = 33 − 16 = **17**.
Core trick: Fibonacci remainders loop: 3 divides every 4th term, 9 divides every 12th term, so 250 − 83.
`verify.py` asserts every number below. `caption_digits: true` plus `captions` overrides. Line numbers are 0-based (L0 = first line).
Hook pattern: **surprise** (a 209-digit number tested with remainders under 9), paid off in `sol2-block` L5. Sign-off `SignOff text="Keep that pencil moving!"` on recap L2.
Duplicate check: `2026-12-15-when-89-divides` (another recurrence, one divisor), `2026-12-15-five-or-thirteen` (at least one of two divisors) and
`2026-12-25-fibonacci-stairs-gcd` (a GCD) share the remainder loop, but none counts "3 but not 9" or uses the block-times-8 idea.

## Packaging
Title: "Fibonacci: Divisible by 3 but Not 9? | AMC 10 Number Theory" (59). Thumb hook: **"How Many Pass?"** (neutral: it never names or rules out a wrong choice).
Pairs considered: (1) chosen; (2) "1,000 Fibonacci Numbers: 3 Yes, 9 No | AMC 10 Number Theory" / "How Many Pass?"; (3) "Testing a 209-Digit Fibonacci Number | AMC 10 Problem" / "Without writing it!";
(4) "Which Fibonacci Numbers Skip 9? | AMC 10 Number Theory" / "Find the loop!" (gives the method); (5) "Fibonacci Remainders Go in Circles | AMC 10 Problem" / "How many zeros?".
(1) beat (2): it uses the words people search ("divisible by 3", "Fibonacci") and reads as a question on its own.
**Thumb** (`ThumbFrame`, chip "AMC 10 Practice"): hook "How Many Pass?" at 96 px, "Pass?" in `#ef4343`. Figure, big: value tiles 1, 1, 2, 3, 5, 8 in a row, the 3 tile green and largest;
under them two chips "÷ 3" with a green check and "÷ 9" with a red cross. Never 167, 83 or 250, no choice row.

## Global rules
- Never show 167 before `sol1-count` L3 (chime at the END of that line). The choice row on the question card is the only exception.
- Never show "every 4th" / "places 4, 8" before `sol1-three` L4, or "every 12th" as a fact before `sol1-nine` L6 (L3 shows it with a "?").
- Never show 166 before `sol2-block` L2 (except as a choice), or 17 / 33 / 16 before `variant-sol` L3–L4.
- **Place, value and remainder must never look alike.** Place = small round grey tag above the cell; real Fibonacci value = square white tile, dark text; remainder = round-cornered tinted cell.
  Every remainder row has its label at the left or above: "remainder ÷ 3", "remainder ÷ 9".
- Colours: counts (multiple of 3, not of 9) = green `#0cc281`; multiple of 9 = orange `#f59e0b`; traps `#ef4343`; correct `#21c45d`. In the ÷ 3 row all zeros are purple `#7b61ff` (3 divides it, 9 not tested yet).
- Remainder cells fill one at a time, on the spoken number. Never fill ahead of the voice.
- Stage above y ≈ 860, math ≥ 48 px (place tags may be 34 px), one idea per row, rows end before x ≈ 1880.

## Recurring widget: Loop row
12 cells, 120 px wide, centres x = 270 + 125k (k = 0…11), place tag 75 px above the cell. Row 1 = places 1–12 at y = 380; row 2 = places 13–24 at y = 620; row label above the left end of the row.
- ÷ 9 row 1: 1, 1, 2, 3, 5, 8, 4, 3, 7, 1, 8, 0
- ÷ 9 row 2: 8, 8, 7, 6, 4, 1, 5, 6, 2, 8, 1, 0
- ÷ 3 row (one row, places 1–10): 1, 1, 2, 0, 2, 2, 1, 0, 1, 1

## Scenes
**intro**: from frame 0, a wide tile tagged "place 1000", filled with a wall of blurred digits (unreadable, not real digits). L0: chip "209 digits". L1: small tinted cells 0…8 line up below with "÷ 9 ?" next to the tile. No verdict yet.

**question**: full card from the scene start: rule `F_1=F_2=1,\ F_{n+2}=F_{n+1}+F_n`, "For how many n from 1 to 1000 is Fₙ divisible by 3 but not by 9?", choice row.
L1: under the rule, tiles 1, 1, 2, 3, 5, 8, each new one with arrows from the two before it. L2: underline "divisible by 3" green and "not by 9" orange.

**asked**: two cards. L0: tile 3, "3 ÷ 3" check, "3 ÷ 9" cross, stamp "counts" green. L1: tile 144, `144 = 9 \times 16`, stamp "out" orange (do not show its place). L2: number line of places 1, 2, 3, …, 1000 under both.

**try1**: PauseCard, question visible, `Countdown seconds={5}`.

**sol1-idea**: L0: tiles 13, 21, 34, 55 shrink into remainder cells 1, 0, 1, 1 (÷ 3). L1: `21 = 3\times7`, remainder 0, chip "0 = multiple of 3".
L2: rule strip "add the last two; 3 or more → −3". L3: 4 dots, a group of three slides away, 1 dot stays: `4 - 3 = 1`.

**sol1-three** (÷ 3 row): L0: cells 1, 1, then `1+1=2`. L1: `1+2=3,\ 3-3=0`, cell 4 fills purple; real value tile "3" above it. L2: 2, 2, 1, 0, then 1, 1; small working for each under the row (`2+0=2`, `0+2=2`, `2+2=4\to1`, `2+1=3\to0`, `1+0=1`, `0+1=1`).
L3: bracket the first and second "1, 1", loop arrow "8 places". L4: ring places 4 and 8, then a strip 4, 8, 12, 16, … "every 4th number".

**sol1-nine** (÷ 9 rows): L0: rule strip changes to "9 or more → −9". L1: 1, 1, 2, 3, 5, 8, then `5+8=13 \to 4`. L2: 3, 7, 1, 8, 0 with working `8+4=12\to3`, `4+3=7`, `3+7=10\to1`, `7+1=8`, `1+8=9\to0`; cell 12 orange, real value tile "144" above it.
L3: "every 12th place?" with the question mark. L4: row 2 fills on the words. L5: two extra cells 1, 1 in a third row under cells 1 and 2 (y = 800, small), loop arrow "24 places"; ring both zeros. L6: "every 12th number" confirmed.

**sol1-count**: L0: `1000 \div 4 = 250`. L1: `1000 \div 12 = 83` remainder 4. L2: nested boxes: large purple box "multiples of 3: 250", orange box inside "multiples of 9: 83" (schematic, orange about one third of the area).
L3: the orange box slides out, the remaining region turns green; `250 - 83 = 167`; Answer badge "D) 167", chime at the end.

**sol2-copy** (÷ 9 rows, row 1 full, row 2 empty): L0: ring the 0 at place 12. L1: cells 13, 14 = 8, 8; arrows down from cells 1, 2 with "× 8". L2: "× 8" arrows for all columns, row 2 fills; show two workings: `8\times2=16 \to 7`, `8\times3=24 \to 6`.
L3: cells 4 and 8 of both rows green (3, 3 and 6, 6), cell 12 of both rows orange (0, 0), all others stay plain; chip "8 = 2·2·2, 9 = 3·3". L4: rows squash into identical 12-cell bars stacked down, "block 1, 2, 3, …".

**sol2-block** (one 12-cell bar on top): L0: ring places 4, 8, 12. L1: tag the bar "block 1", remainders 3, 3, 0 in them (block 2 has 6, 6, 0, so never call 3, 3, 0 the remainders of every block); 4 and 8 green with a check, 12 orange with a cross. L2: the bar repeats, checks and crosses only, "2 per block"; `83 \times 2 = 166`.
L3: long strip: "83 blocks" ending at place 996, then four loose cells 997, 998, 999, 1000. `83 \times 12 = 996`. L4: tag the loose cells 1st–4th, 1000 lights green like place 4 in the bar.
L5: the intro's giant tile returns, tag "place 1000": "÷ 3" check, "÷ 9" cross. L6: `166 + 1 = 167`, green check, soft chime at the end. L7: chip "Check the leftovers!".

**traps** (choice row on top, current one lit red): L0 E: `250`, the nested boxes with the orange box still inside. L1 A: only the orange box, `83`. L2 C: `83\times2=166`, the four loose cells with 1000 ringed red.
L3 B: `1000\div8=125`, `250-125=125`. L4: tile 21 tagged place 8, `21 = 9\times2+3`, stamp "stays in".

**variant**: card "First 100 Fibonacci numbers: how many are multiples of 2, but not of 4?" with tiles 1, 1, 2, 3, 5, 8 (no colouring). **try2**: PauseCard, 5 s, card visible.

**variant-sol**: L0: ÷ 2 row 1, 1, 0 | 1, 1; "every 3rd number". L1: ÷ 4 row 1, 1, 2, 3, 1, 0 | 1, 1. L2: "every 6th number". L3: `100\div3 = 33` remainder 1 and `100\div6 = 16` remainder 4; label them "even numbers" and "multiples of 4". L4: `33-16=17`, Answer badge "17", chime at the end.

**recap**: L0: the ÷ 9 loop as a ring of 24 cells, zeros at 12 and 24 (opposite each other). L1: the two zeros pulse, then `250 - 83` in small. L2: SignOff from `at(scene, 2, 0.1)`.

meta.json: replace the "CHAPTERS" line with the chapter list from `tts.py`.
