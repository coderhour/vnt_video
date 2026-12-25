# Builder brief: 2026-12-24-one-digit-then-loop

Question `amc_practice_amc10_number_theory_template:c1-884` (AMC 10-style, level 4). Choices A 19 | B 22 | C 26 | D 29 | E 30. Answer **D, 29** (19 + 7 + 3).
Variant: exactly TWO waiting digits, n < 100 → **11** (12, 28, 36, 44, 52, 60, 68, 75, 76, 84, 92). `verify.py` asserts everything. 57 lines. L0 = first line of a scene.
Hook pattern: real-world setup (one dollar shared by six friends).
Title: "One Digit, Then It Loops Forever | AMC 10 Repeating Decimals". **Thumb hook: "Why Not 1/3?"** (beat the runner-up "Think It's 30?": it asks a question the figure sets up at once, and shares no word with the title).
Other pairs considered: "1/6 Waits, 1/3 Doesn't" + "Spot the Rule?"; "How Many Decimals Wait One Digit?" + "Think It's 19?"; "1/n Below 100: Which Ones Loop Late?" + "0.1666…"; "The Decimal That Starts Late" + "Think It's 30?".
meta.json: replace the line `CHAPTERS` with the chapter lines from tts.py.

## Global rules
- Never show 29, the full list of 29 numbers, a sum 19 + 7 + 3, or a highlighted choice D before `sol1-count` L4. (The plain choices row on the question card is fine.) No running total before then. Family tallies 19, 7, 3 appear only on their own lines.
- In `sol2-*`, no live "left" counter: show 72, 32, 29 only on the line that says them (`sol2-long` L4, `sol2-rest` L1, L2).
- Variant: never show 11 or any qualifying n before `variant-answer`.
- Digit strip = the one recurring visual. Tiles after `0.`: WAITING digit = orange/amber tile labelled "waits"; repeating block = green `#0cc281` tiles with an overline and a loop arrow; stopped decimals = grey tiles with an "ends" stop bar. Same colours everywhere. Use `\dfrac`. Always end repeating strips with "…"; never round (0.1666…, not 0.1667).
- Draw the overline over the shortest block only: 1/6 = 0.1\overline{6}, 1/3 = 0.\overline{3}, 1/12 = 0.08\overline{3}, 1/15 = 0.0\overline{6}, 1/30 = 0.0\overline{3}, 1/7 = 0.\overline{142857}. 1/4 = 0.25, 1/2 = 0.5, 1/5 = 0.2, 1/10 = 0.1.
- Stage stays above y = 860. Captions run up to about 100 characters: check for 3-line captions.

## Scenes
**intro** (figure from frame 0): six simple friend avatars in a row (x 360–1560, y ~230) under a "$1" coin/bill; below, large strip `$1 ÷ 6 = 0.1 6 6 6 6…` (y ~560). L0: the "1" tile lights on "one", the 6 tiles light in a run on "sixes forever". L1: chip "waits 1 digit, then loops" and a "÷ ?" chip pulses.
**question**: full card up by ~8 s: "For how many positive integers n < 100 does the decimal for 1/n repeat forever with exactly one digit before the repeating block (like 1/6 = 0.1\overline{6})?" plus choices row. L0/L1 Mark "n < 100", then "exactly one digit before the repeating block". L2 name line, no wordmark.
**asked**: four strips stacked (y 180, 340, 500, 660), one per line, verdict on the right: L0 1/6 green check; L1 1/3 cross "0 wait"; L2 1/12 tiles 0, 8 amber, 3s green, cross "2 wait"; L3 1/4 = 0.25 grey, stop bar, cross "stops".
**try1**: pause card, question visible, `<Countdown seconds={5}>`.

**sol1-shift** (chapter "Solution 1: Multiply by ten"): L0 strip 1/6 with a "× 10" chip. L1 the decimal point slides one place right past the amber 1: `10/6 = 1.\overline{6}`; loop now touches the point. L2 goal card: "10/n must loop right after the point" with the question "When?".
**sol1-nines**: L0 rows `\dfrac13 = \dfrac39` and `\dfrac17 = \dfrac{142857}{999999}` beside `0.\overline{3}` and `0.\overline{142857}`; block digits coloured on top, nines below. L1 general row `0.\overline{\text{block}} = \dfrac{\text{block}}{99\ldots9}`. L2 circle the last 9: chips "not a multiple of 2", "not a multiple of 5". L3 rule card, arrow →: "loops right away → simplified bottom has no 2s, no 5s". L4 the arrow becomes two-way. L5–L7 example with bottom 7, small panel "why the reverse works":
 L5 column 9, 99, 999, 9999, 99999, 999999, 9999999 with remainders ÷7 = 2, 1, 5, 3, 4, 0, 2; the two 2s (9 and 9999999) glow; note "only 7 possible remainders (0 to 6), endless list → two must match". L6 `9999999 - 9 = 9999990`, tag "7 divides it". L7 split `9999990 = 999999 × 10`, `10 = 2 × 5`, tag "7 has no 2 or 5 → 7 divides 999999". (It is just an example of the general argument: label it "Example: bottom = 7".)
**sol1-cancel**: L0 `\dfrac{10}{n} = \dfrac{2\times5}{n}`. L1 the 2 and the 5 on top each strike AT MOST one matching factor below, with two mini examples: `\dfrac{10}{6}=\dfrac{\cancel2·5}{\cancel2·3} = \dfrac53`, and `\dfrac{10}{12}=\dfrac{\cancel2·5}{\cancel2·2·3} = \dfrac56` where the leftover 2 glows red "2 left: fails". L2 "m = what's left: no 2s, no 5s". L3 strip 1/3 with "n = 3: no 2, no 5 → 0 wait". L4 three family cards side by side: 2m, 5m, 10m (with 2×m, 5×m, 2×5×m under them). L5 in each card a crossed m = 1: 1/2 = 0.5, 1/5 = 0.2, 1/10 = 0.1 "stops".
**sol1-count**: three family columns persist (x ~360, 960, 1560). L0 under 2m: `2m < 100 → m ≤ 49`; m table of 5 rows (1 3 7 9 / 11 13 17 19 / 21 23 27 29 / 31 33 37 39 / 41 43 47 49). L1 "5 × 4 = 20", m = 1 struck, `20 − 1 = 19`. L2 under 5m: `5m < 100 → m ≤ 19`, m = 1 3 7 9 11 13 17 19, `8 − 1 = 7`. L3 under 10m: `10m < 100 → m ≤ 9`, m = 3, 7, 9 (1 struck), `3`. L4 the three tallies travel into `19 + 7 + 3 = 29`, badge "D", chime at END of the line.

**sol2-long** (chapter "Solution 2: Cross out the grid"): grid 10 columns × 10 rows of 1..99, last cell EMPTY (no 100). Cells about 96 × 68, left x 120–1080, y 150–830, digits ~36 px bold; right panel x 1160–1840 holds the reasons. So units digits are columns (1..9, 0).
 L0 grid fills by rows. L1 right panel `n = 2×2×…`, "10 cancels one 2, one stays"; tint multiples of 4. L2 cross them (24), panel `99 ÷ 4 = 24.75 → 24 numbers`. L3 cross 25, 50, 75 in a second colour. L4 panel `99 − 24 − 3 = 72` ("100 is the first number on both lists, and it's off the grid").
**sol2-rest**: same grid state. L0 sweep the four COLUMNS 1, 3, 7, 9. L1 `10 rows × 4 = 40`, `72 − 40 = 32`. L2 cross 2, 5, 10, `32 − 3 = 29`; the 29 survivors glow (compute with verify.py's rule, list: 6 14 15 18 22 26 30 34 35 38 42 45 46 54 55 58 62 65 66 70 74 78 82 85 86 90 94 95 98). L3 card "Pick this one when the list is short".
**traps** (chapter "Common traps"), red cards, three family tiles 2m: 19, 5m: 7, 10m: 3 on top; dim the forgotten ones:
 L0 A = 19: only 2m lit; strip 1/15 = 0.0\overline{6} with check. L1 C = 26: `19 + 7`, 10m dimmed; strip 1/30 = 0.0\overline{3} with check. L2 B = 22: `19 + 3`, 5m dimmed. L3 E = 30: `29 + 1`, a red "n = 2" sneaking in. L4 strip 1/2 = 0.5 grey, stop bar, cross.
**variant** (chapter "Your turn"): card "For how many positive integers n < 100 does 1/n have exactly TWO digits before the repeating block?" No choices, and do not use 1/12 as a sample. **try2**: pause card, `<Countdown seconds={5}>`.
**variant-answer**: L0 `\dfrac{100}{n}`, `100 = 2×2×5×5`. L1 card "exactly two 2s OR exactly two 5s; never three of either". L2 family 4m: m ≤ 24: 1 3 7 9 11 13 17 19 21 23, 1 struck, `10 − 1 = 9`. L3 `4×5×3 = 60` and `25×3 = 75` with checks ("20m" and "25m" labels; next m = 7 is too big). L4 `50×3 = 150` crossed "too big" (100m too), then `9 + 2 = 11`, chime at line end.
**recap** (chapter "Recap"): L0 `60 = 2×2×3×5`: twos 2, fives 1. L1 rule card "digits that wait = the bigger count" with 1/60 = 0.01\overline{6} (0, 1 amber) and 1/6 = 0.1\overline{6} (one 2, no 5s → 1). Keep the condition "if 1/n loops" on the card. L2 `<SignOff start={at('recap', 2, 0.1)} text="Keep that pencil moving!" />`.

## Thumb (`Thumb`, ThumbFrame, 1280×720)
Chip "AMC 10 Practice". Hook "Why Not 1/3?" at 96 px, "1/3" in red `#ef4343`. Figure: two big strips: `1/6 = 0.1 6 6 6…` (amber 1, green 6s, green check) above `1/3 = 0.3 3 3 3…` (red cross). No answer, no choices, no other text.
