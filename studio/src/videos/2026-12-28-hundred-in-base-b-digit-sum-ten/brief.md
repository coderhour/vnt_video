# Build brief: 2026-12-28-hundred-in-base-b-digit-sum-ten

Question `amc_practice_amc10_number_theory_template:c4-085` (AMC 10, level 4). Answer **B = 7** (index 1): bases 6, 11, 16, 19, 31, 46, 91.
Variant (50, digit sum 6, bases 2 to 50) answer **4**: bases 3, 12, 23, 45.
Parent: `2026-12-15-digit-sum-13-bases` (2026, digit sum 13, answer 5). `narration.json` and `verify.py` are the contract. 58 lines, app only: no mp4.
Lines are 0-indexed (L0 = first line of a scene). 1920x1080, stage above y ~ 860, digits and maths >= 48 px, badge "AMC 10-style · Level 4",
both pauses `Countdown seconds={5}` with the question card visible, chime at the END of each reveal line. The bank has no figure.

Prompt (verbatim): "For how many integers \(b\) with \(2\le b\le100\) do the digits of \(100\), written in base \(b\), add up to \(10\)?"
Choices: A \(6\), B \(7\), C \(8\), D \(10\), E \(12\).

## What differs from the parent
- Number 100, digit sum 10, `100 - 10 = 90` (12 divisors). Bases stop at 100, so there is no "1 digit" zone and no "far too big" line.
- Two digits start at base 11 (`10^2 = 100`). sol1-divisors filters by `b - 1 >= 10`, NOT by the size of digit a.
- Six big bases plus ONE small base. sol1-small has a new line (L3, multiply by b again).
- sol2 shows casting out nines on 248, not on the question's number. Traps, variant and hook (base 16) are new.
- Leftovers to hunt when copying the parent's Composition: 2026, 2013, 13, 45, 46 as a zone edge, 62, 184, 672, 2014, "choice C", variant "100 / 9 / 91".

## Global rules and "not on screen too early"
- **Digits are tiles.** One base-b digit = one rounded box, so 15 in base 20 is ONE tile `[15]`. Same tile style in every scene.
- 90 not before sol1-two L4. Before sol1-divisors L4 the only tile rows of 100 are base 16 (intro).
- Base 6 passing is not shown, coloured or hinted before sol1-small L10.
- "6 bases so far" pill at sol1-divisors L6 stays neutral (no choice A highlight). 7 as the count, choice B and the full set not before sol1-small L12.
- Variant: no ticks or crosses before variant-answer L1; the count 4 not before L4 (no running counter there).
- A cross shows a sum only when the voice says it.

## Scenes
- **intro** (figure from frame 0): L0 big `100`, arrow "base 16", tiles `[6][4]`, small place values 16 and 1 under them, then `6 + 4 = 10` in green. L1 a "?" tile, "other bases?".
- **question**: card with the prompt in KaTeX. L1 marks `2 <= b <= 100`, L2 marks "add up to 10", L3 choices as read. Card fully up by ~8 s.
- **asked**: L0 place strip `... | b^2 | b | 1` with "x b" arrows from each place to the one on its left, note "every digit < b". L1 base 20: one tile `[15]` ticked, next to `[1][5]` struck through. L2 goal card "digit sum = 10, count the bases 2 to 100".
- **try1**: pause card.
- **sol1-two**: L0-L1 base ruler with two labelled zones (tag "not to scale"): `2 ... 10` "3 or more digits", `11 ... 100` "2 digits"; L1 lights the right zone, `10^2 = 100` above the 10/11 edge.
  The left zone's label appears only in sol1-small L0. L2 tiles `[a][c]`, row `100 = a x b + c`. L3 row `a + c = 10`, then `100 - 10 = a x b + c - a - c`. L4 strike both c terms, then `90 = a x b - a`, then `90 = a x (b - 1)`, each its own row.
- **sol1-divisors**: L0 row `90 = 2 x 3 x 3 x 5`. L1 twelve chips as read: 1 2 3 5 6 9 10 15 18 30 45 90. L2 `b - 1 >= 10`; 1 2 3 5 6 9 fade grey, the other six glow.
  L3 rows `a = 90 / (b - 1)`, `c = 10 - a`. L4-L5 table, one row as each base is read, columns `b - 1 | base b | digits`:
  10 | 11 | [9][1] ; 15 | 16 | [6][4] ; 18 | 19 | [5][5] ; 30 | 31 | [3][7] ; 45 | 46 | [2][8] ; 90 | 91 | [1][9]. L6 tick on every row, pill "6 bases so far".
- **sol1-small**: L0 ruler back, left zone `2 ... 10` lit. L1 a row of b dots (draw 6, label only "b"), ONE dot slides out, `b = (b - 1) + 1`.
  L2 b x b square of the same dots, one corner dot apart, `b^2 - 1 = (b - 1) x (b + 1)`; no number 35 or 36. L3 b copies of that square drawn as b small blocks, each with its one extra dot; the b extras line up as a row of b, one dot slides out again.
  Row `b x (multiple + 1) = multiple + b`, then `= multiple + (b - 1) + 1`. L4 place strip, each place tagged "multiple of (b - 1), + 1". L5 a `[3]` tile over a place gives three extra dots.
  L6 `100 = (multiple of b - 1) + digit sum`, then `b - 1 divides 100 - 10 = 90`. L7 chips return, 1 2 3 5 6 9 light, each with its base under it: 2 3 4 6 7 10.
  L8-L11 check rows: base 2 `[1][1][0][0][1][0][0]` 3 cross; base 3 `[1][0][2][0][1]` 4 cross; base 4 `[1][2][1][0]` 4 cross; base 6 `[2][4][4]` 10 tick; base 7 `[2][0][2]` 4 cross; base 10 `[1][0][0]` 1 cross.
  L12 `1 + 6 = 7`, Answer badge **7** on the word "seven", choice B lit on a choice row, chime at the end.
- **sol2**: L0 title "casting out nines (base 10)". L1 `2 + 4 + 8 = 14`; `248 / 9 leaves 5`; `14 / 9 leaves 5`. L2 `10 = 9 + 1`, `100 = 99 + 1`, `1000 = 999 + 1`. L3 "base b: 9 becomes b - 1", `b - 1 divides 90`, twelve chips 2 3 4 6 7 10 11 16 19 31 46 91.
  L4 chip 10 opens: `[1][0][0]`, sum 1, cross, "needed, not enough". L5 ticks on 6 11 16 19 31 46 91, crosses on 2 3 4 7 10, counter 7. L6 tip card "base unknown + digit sum given: use b - 1".
- **traps**: L0 card A 6: the six two-digit bases, then an empty slot for base 6. L1-L2 card C 8: "base 10" with a tile `[10][0]`, L2 the `[10]` tile is struck, "digits 0 to 9 only", real row `[1][0][0]`. L3 card D 10: "10 = digit sum, not the count". L4 card E 12: all twelve chips, no checks.
- **variant**: card "Digit sum of 50 in base b = 6, 2 <= b <= 50. How many bases?"; L1 hint `50 - 6 = 44 = 4 x 11`. **try2**: pause card, variant card visible.
- **variant-answer**: L0 chips 1 2 4 11 22 44, under them bases 2 3 5 12 23 45. L1 base 2 `[1][1][0][0][1][0]` 3 cross, base 5 `[2][0][0]` 2 cross. L2 base 3 `[1][2][1][2]` 6 tick. L3 base 12 `[4][2]`, base 23 `[2][4]`, base 45 `[1][5]`, all tick. L4 Answer badge **4**, chime at the end.
- **recap**: L0 rule card "N and its base-b digit sum: same remainder when divided by b - 1". L1 "short list, then check each". L2 `<SignOff text="Keep exploring!" />`.

## Layout coordinates (suggested, checked for fit)
- Ruler: y = 330, x 260 to 1660, zone edge at x = 700. Zones are not to scale.
- Tiles 84 x 84, gap 12. The longest row (base 2, 7 tiles) is 660 px wide: base label at x = 200, tiles from x = 420, sum at x = 1200, mark at x = 1420.
- Six check rows: y = 170, 280, 390, 500, 610, 720 (row pitch 110). Clear the dot pictures before L7, and slide the rows up or shrink them before the L12 badge.
- Twelve chips: 110 wide, gap 20, total 1540, from x = 190.

## Traps in one line each
A 6: only the two-digit bases, base 6 missed · C 8: base 10 counted with "digits" 10 and 0 (`10 x 10 + 0 = 100`) · D 10: the digit sum itself · E 12: every base with `b - 1` dividing 90, sums never checked.

## Thumb
Chip "AMC 10 Practice", hook **"Find Every Match"** ("Match" red). Figure: big `100`, arrow "base 16", tiles `[6][4]`, a second arrow "base ?" to tiles `[?][?]`. No 7, no base 6, no 90, no choice row.
Title pairs considered: this one; "100 in Base b: Which Digit Sums Hit 10?" / "Is This All?" (over 60 characters with the topic). The chosen title is 53 characters and shares no word with the hook.

## As built
- Narration line sol1-small L12 reworded ("One small one plus six big ones") because "base" was misheard as "vase". Duration 6:59 (recap L1 shortened in review).
- Choice chips appear during question L1 (before being read) so card and choices are up by scene frame 240. Reveals are keyed to `words.json` (`wf` / `sq` helpers, throw when a word is missing).
- Answer badges (7 and 4) pop at the end of their reveal line with the chime; the count 7 is on screen from the word "seven" (`1 + 6 = 7`).
- sol2 shows all twelve candidate chips, with the base 10 detail below them; variant-answer uses two columns of check rows (left: bases 2, 3, 5; right: 12, 23, 45) and the badge top right.
- Thumb: "Find Every Match", 100, base 16 tiles `[6][4]`, then "base ?" with two "?" tiles.
