# Builder brief: 2026-12-22-one-seventh-two-digit-block

Question `amc_practice_amc10_mixed_template:c1-226` (AMC 10-style, level 4). Answer **B, 7** (bases 6, 13, 20, 27, 34, 41, 48).
Variant: 1/11, bases 2..60, two-digit block → **5** (10, 21, 32, 43, 54). `verify.py` asserts all of it. 59 lines.
Hook pattern: real-world setup (six-fingered alien writing in base six).
Title: "1/7 Repeats in Pairs: Which Bases? | AMC 10 Number Bases". **Thumb hook: "Think It's 14?"** (shares no word with the title).

## Global rules
- Never show "7 bases", "seven bases", the full list 6, 13, ..., 48 or a highlighted choice B before `sol1-list` line 3 ("That's seven bases. The answer is B, seven!"). In `sol1-list` reveal list items one per spoken number (line 1 multiples of 7 = 7, 14, ..., 49; line 2 b = 6, 13, ...) and keep NO running counter on screen until line 3.
- No counter or count label in `sol2-table` either until line 7 ("Seven bases again").
- Variant: never show 5 or the list 10, 21, ... before `variant-answer`.
- Notation on screen: base-b numerals with subscript, e.g. `0.\overline{05}_{6}`, `0.\overline{142857}_{10}`. Repeating blocks get an overline AND a rounded bracket/box per block in the "digit strip" visuals (each block a coloured tile: primary `#0cc281` for a 2-digit block, secondary `#7b61ff` for a 1-digit block, grey for others).
- Spoken "b squared minus one" = `b^2 - 1`; "seven divides X" = `7 \mid X` with a small note "7 divides" under the first use (kids may not know `\mid`). Use `\dfrac` everywhere.

## Scenes
**intro** (figure from frame 0): a cartoon alien hand with 6 fingers (simple flat shapes, top-left ~x 160–560, y 150–600), and centre-right a big digit strip `1/7 = 0.05 05 05 05...` with a "base 6" chip. L0: the four "05" tiles light up one by one as "zero five, zero five, forever" is said. L1: a "?" chip next to "base 6" pulses ("Which other bases?"), plus faint chips "base 2 ... base 50".
**question**: full question card (KaTeX `\dfrac17`, "bases b from 2 to 50", "repeating block exactly two digits") by ~8 s, choices row A 6 | B 7 | C 8 | D 13 | E 14 under it. L2 "Hi, I'm Vantee." — no wordmark (static logo only).
**asked**: L0 highlight (Mark) "b from 2 to 50" and "1/7 in base b". L1 Mark "exactly two digits"; show three small strips: 1-digit block (crossed), 2-digit (check), 6-digit (crossed). L2 the base-ten strip `0.\overline{142857}` with one 6-digit tile bracketed "6 digits".
**try1**: pause card, question still visible, `<Countdown seconds={5}>`.

**sol1-trick** (chapter "Solution 1: The 99 trick"): equation rows on the right, left panel the base-ten digit strip.
L0 `0.\overline{12} = \dfrac{12}{99}`. L1 rows `x = 0.121212...` and `100x = 12.121212...` aligned so the tails line up vertically. L2 subtraction bar, tails fade/strike, `99x = 12`. L3 `99 = 10^2 - 1` then an arrow to `b^2 - 1` (base b).
**sol1-base**: L0 `\dfrac17 = \dfrac{\text{whole number}}{b^2-1}`. L1 `7 \mid b^2 - 1` (boxed, green). L2 `6^2 - 1 = 35 = 7 \times 5`. L3 `\dfrac17 = \dfrac{5}{35} = 0.\overline{05}_6`, the "05" tile lights (two digits: 0 and 5).
**sol1-one**: L0 a purple 1-digit tile strip. L1 `0.\overline{3} = \dfrac39`, `9 = 10 - 1`. L2 `7 \mid b - 1 \Rightarrow` 1-digit block (purple). L3 a two-row condition card: `7 \mid b^2-1` ✓ and `7 \nmid b-1` (red "NOT" mark on the second).
**sol1-factor**: L0 `b^2 - 1 = (b-1)(b+1)` with the two factors in separate coloured boxes. L1 small "7 is prime" chip; arrow from 7 to both boxes. L2 cross out the `(b-1)` box, the `(b+1)` box glows green → `7 \mid b+1`.
**sol1-list**: a number line 0..50 (x 160→1760, y ~520, ticks every 1, labels every 7). L0 dots pop on 7, 14, 21, 28, 35, 42, 49 as each is said (label row "b + 1"). L1 each dot gets an arrow one step left to 6, 13, 20, 27, 34, 41, 48 (label row "b") as each is said. L2 a ghost dot at 55 beyond the 50 end-wall, red "past 50" tag. L3 count chip "7 bases", choice B highlight, chime at END of the line.

**sol2-divide** (chapter "Solution 2: Long division remainders"): a base-6 long-division layout (left half) with a remainder column, and a digit strip on top.
L0 the rule card "remainder × b, then ÷ 7". L1 row `1 \times 6 = 6 = 0\times7 + 6` → digit 0, remainder 6. L2 row `6 \times 6 = 36 = 5 \times 7 + 1` → digit 5, remainder 1. L3 remainder 1 circles back (curved arrow to the start), strip shows `0.\overline{05}_6`. L4 rule card: "block length = steps to get back to remainder 1".
**sol2-table**: L0 `1 \to b` arrow labelled "remainder of b ÷ 7". L1 `\to b^2` "remainder of b² ÷ 7". L2 a 7-row table: r = 0..6 | r² | r² ÷ 7 remainder: 0|0|0, 1|1|1, 2|4|4, 3|9|2, 4|16|2, 5|25|4, 6|36|1. Rows fill on lines 3–6:
L3 row r=0 grey: "7 divides b: 1/7 ends" with example `\dfrac17 = 0.1_7`. L4 row r=1 purple: "1 step → 1-digit block". L5 row r=6 green: `6^2 = 36 = 5\times7 + 1` "2 steps". L6 rows 2–5 grey "longer blocks" (r² remainders 4, 2, 2, 4 — none is 1, and r itself is not 1). L7 the r=6 row glows; chip "b leaves remainder 6 → 7 bases". L8 the "when to pick" card: "Block length for every base at once".
**traps** (chapter "Common traps"): one red card per choice, each with its count shown:
- L0–L2 E = 14: two lists side by side, green `6, 13, 20, 27, 34, 41, 48` (7) + purple `8, 15, 22, 29, 36, 43, 50` (7) = 14; L1 `\dfrac17 = 0.\overline{1}_8` purple 1-digit tile; L2 cross out the purple list.
- L3 D = 13: "7 + 7 − 1 = 13", one purple item faded as "missed"; red "still mixes in 1-digit bases".
- L4–L5 A = 6: the green list with 48 dimmed (6 items); L5 `48 + 1 = 49 = 7 \times 7`, 48 restored with a check.
- L6 C = 8: green list + a ghost "55" with red "> 50".
**variant** (chapter "Your turn"): question card "1/11 in base b, b from 2 to 60, exactly 2-digit block?" choice-free. **try2** pause card `<Countdown seconds={5}>`, variant card visible.
**variant-answer**: L0 `11 \mid b + 1`. L1 number line 0..60: dots at 11, 22, 33, 44, 55 → arrows to 10, 21, 32, 43, 54; ghost 65 red. L2 `\dfrac1{11} = 0.\overline{09}_{10}` green tile. L3 "5 bases" chip, chime at line end.
**recap** (chapter "Recap"): L0 rule card: "1/p, p prime: 2-digit block ⇔ `p \mid b^2-1` and `p \nmid b-1`". L1 a small 7-slot remainder wheel with slot 6 green, slot 1 purple, slot 0 grey. L2 `<SignOff start={at('recap', 2, 0.1)} text="Keep that pencil moving!" />`.

## Thumb (`Thumb`, ThumbFrame, 1280×720)
Chip "AMC 10 Practice". Hook "Think It's 14?" at 96 px with "14" in red `#ef4343`. Figure: big `\dfrac17 =` and a base-6 digit strip `0.05 05 05...` with the "05" blocks as green tiles, a "base 6" chip, and a "base b = ?" chip. No answer (never 7), no choice row, no captions.
