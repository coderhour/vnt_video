# Builder brief: 2026-12-24-double-fits-base-three

Question `amc_practice_amc10_number_theory_template:c4-130` (AMC 10, level 4). Answer **550 = choice C**
(A 365, B 549, C 550, D 551, E 1093). `verify.py` asserts every number below. 55 lines.
Hook: "real-world setup" (a scoreboard with only the digits 0, 1, 2). Sign-off: `<SignOff text="Keep that pencil moving!" />` on the last recap line.
Not a duplicate: the other base-3 videos count digits or trailing zeros; none doubles a number.

Title: "Double It in Base 3: Same Length? | AMC 10 Number Theory". Thumb hook: **"Still Fits?"**
Pairs considered: "Double It in Base 3: Same Length?" + "Still Fits?"; "When Doubling Adds a Digit" + "Fits or Spills?";
"n and 2n: Same Digits?" + "One Box Too Many?"; "1 to 2025 in Base 3, Doubled" + "Extra Digit?"; "It's Not 1093" + "Too Many!".
The first beat "Fits or Spills?" because it names the action and the base, and the two-word hook reads at feed size.

## Global rules
- **Base-3 numeral = a row of rounded digit boxes** (purple `#7b61ff` outline) with a "base 3" chip or a subscript 3. Base-10 values are plain
  text beside them ("= 13"). Never leave a bare "111" on screen where it could be read as one hundred eleven.
- **Fits** = green outline + check. **Spills** = the extra leading box in red `#ef4343`. Keep both meanings for the whole video.
- When n is drawn over 2n, right-align the boxes so the extra digit sticks out on the LEFT.
- Never highlight 550 / choice C, and never show the running total 550, before `sol1-table` L8. Chime at the END of that line.
  Intermediate column totals (1, 3, 8, 22, 63, 185) are not needed; leave them off.
- "All ones works, one higher fails" must not appear before `sol1-three` L4. Variant answer 42 only on `variant-sol` L4.
- The voice reads base-3 numerals digit by digit; `captions` in narration.json already turns those lines into numerals (11, 22, 101...).
- KaTeX for formulas, at least 48 px; keep the stage above y = 860. Check that `question` L3 and `sol2-sum` L1 captions fit 2 lines.
- Coordinates below are suggestions on 1920x1080; nothing in this video is a to-scale figure except the number strips, which use equal cells.

## Scenes
**intro** (figure from frame 0): a sports scoreboard, centre (960, 430), about 900x360, with three digit panels showing `[1][1][2]`
and a small chip "digits 0, 1, 2 only". L2: "x 2" slides in; the panels turn into `?` marks, and a dashed fourth panel with "?" appears on the left.
Do not show the doubled value here.

**question**: full prompt card (KaTeX): "For how many integers \(n\) with \(1\le n\le2025\) do \(n\) and \(2n\) have the same number of digits in base \(3\)?"
Up by about 8 s. L3: choice row A 365, B 549, C 550, D 551, E 1093, no highlight. L4: name line.

**asked**:
- L1: place-value header `27 | 9 | 3 | 1`, with "x 3" arrows running right to left.
- L2: left card: `4 = [1][1]` (one 3 + one 1), then `8 = [2][2]` below it (two 3s + two 1s). Green check, "2 digits -> 2 digits".
- L3: right card: `5 = [1][2]`, then `10 = [1][0][1]` below it, leading box red. "2 digits -> 3 digits", red cross.
- L4: goal pill "Count n from 1 to 2025 where n and 2n have the same length"; the 4 card glows.

**try1**: pause card, question + choices visible, `<Countdown seconds={5}>`.

**sol1-three**: a number strip of 18 equal cells for 9 to 26 (cell 88 px, from x = 168 to 1752, y about 420), base-10 value in each cell.
- L1: title "3 digits in base 3". L2: strip draws; `[1][0][0] = 9` over the left end, `[2][2][2] = 26` over the right end.
- L3: `2n \le 26` on the panel below. L4: `n \le 13`; cell 13 gets a marker with `[1][1][1] = 13`. Also show `[1][1][1] x 2 = [2][2][2]`.
- L5: cells 9, 10, 11, 12, 13 turn green one by one, counter 1 to 5; cells 14 to 26 go grey. "5 numbers".

**sol1-rule**: three stacked rows of boxes, using length 4 as the sample.
- L2: "first: `[1][0][0][0]` = 27 = 3^3". L3: "last that works: `[1][1][1][1]` = 40".
- L4: double of 40: `[2][2][2][2]` = 80, "biggest with 4 digits". On "one higher": `[1][1][1][2]` = 41, double 82 = `[1][0][0][0][1]`, leading box red.

**sol1-table**: table with columns `digits | from | to (all ones) | how many`. Rows appear with the voice:
1: 1 to 1, **1** (L1). 2: 3 to 4, **2**, and 3: 9 to 13, **5** (L2). 4: 27 to 40, **14** (L3). 5: 81 to 121, **41** (L4).
6: 243 to 364, **122** (L5). 7: 729 to 1093, **365** (L6). Beside row 4, a side note `40 - 27 + 1 = 14` (last minus first, plus one) so the counts have a "where from";
repeat it for rows 5 to 7: `121 - 81 + 1 = 41`, `364 - 243 + 1 = 122`, `1093 - 729 + 1 = 365`.
- L7: a bar under the table from 729 to 2025: 729 to 1093 green, 1094 to 2025 grey with "2n has 8 digits" (2 x 1094 = 2188, and 8 digits start at 2187).
- L8: `1 + 2 + 5 + 14 + 41 + 122 + 365 = 550`; choice C chip lights green, `Answer` chime at line end.

**sol2-first**:
- L1: big first box showing "1 or 2", the rest of the boxes blank. L2: `[2][?][?]`, doubled top place "at least 4 = 3 + 1", a red box pops out on the left.
- L3: `[1][?][?]` with a question mark.
- L4: nine equal cells in order: 100, 101, 102, 110, 111, 112, 120, 121, 122 (each with a base 3 chip or subscript; base-10 values 9 to 17 small underneath).
- L5: the first five turn green; then 112 to 122 turn red. L6: 111 is centred and outlined; braces "4 before", "4 after". Optional arcs pair
  100-122, 101-121, 102-120, 110-112 (swap every 0 and 2 after the leading 1).
- L7: `\dfrac{9 + 1}{2} = 5`. Read it as (nine plus one) halved, so draw the bar under the whole 9 + 1.

**sol2-sum**:
- L1: seven tiles `1, 3, 9, 27, 81, 243, 729`, labelled "numbers starting with 1", lengths 1 to 7 under them. Small note: 2025 = `[2][2][1][0][0][0][0]`, already past all seven-digit numbers starting with 1.
- L2: `1 + 3 + 9 + 27 + 81 + 243 + 729 = 1093`. L3: `\dfrac{1093 + 7}{2} = \dfrac{1100}{2} = 550`, "same answer" check.
- L4: tip card "Limit cuts through the numbers starting with 1? Go back to the table." (The variant does exactly that.)

**traps**: one red card per choice.
- L1: A 365: the table with only row 7 lit, rows 1 to 6 faded: `1 + 2 + 5 + 14 + 41 + 122` missing.
- L2: E 1093: "largest that works" versus "how many work". L3: `5 = [1][2]`, `10 = [1][0][1]`, red cross, "5 < 1093".
- L4: B 549: `550 - 1`, row 1 of the table crossed out. L5: `1 = [1]`, `2 = [2]`, green check.
- L6: D 551: `550 + 1`, a "0" tile sits left of a line that starts at n = 1; cross out the 0.
Keep a small green reference chip with 550.

**variant**: card "\(1\le n\le100\): how many have \(n\) and \(2n\) the same length in base 3?" No choices.

**try2**: pause card with the variant, `<Countdown seconds={5}>`. Do not mark where 100 falls.

**variant-sol**:
- L1: rows 1 to 4: `1 + 2 + 5 + 14 = 22`. L2: a bar from 81 to 121 in green, `[1][1][1][1][1] = 121` at its end.
- L3: a cut line at 100; the part 101 to 121 goes grey; `100 - 81 + 1 = 20`. L4: `22 + 20 = 42` (chime at line end).

**recap**: L1 card "Fix the length. Find the last n whose double fits." L2: `[1][1][1] x 2 = [2][2][2]`, "all ones", then "add up every length".
L3: SignOff "Keep that pencil moving!".

## Thumb (`<slug>-thumb`, ThumbFrame, chip "AMC 10 Practice")
Hook (96 px): **"Still Fits?"** ("Fits?" in red). Figure: `[1][1][2]` big in purple boxes with a "base 3" chip, an arrow "x 2",
then three empty dashed boxes right-aligned under it with a fourth red dashed "?" box sticking out on the left.
No 550, no choices, no captions.
