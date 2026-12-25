# Builder brief: 2026-12-25-factorials-to-odd-zeros

Question `amc_practice_amc10_number_theory_template:c1-665` (AMC 10, level 4).
Prompt: Here n! means 1 × 2 × ... × n. For how many integers n from 1 to 125 does n! end in an odd number of zeros?
Core trick: the zero count of n! is constant on blocks of five; each 25 adds 6 zeros (even), so the odd/even pattern repeats, plus the lone 125.

Answer **51 (choice B)**. Variant (n from 1 to 57) answer **23**. Choices: A 50, B 51, C 55, D 60, E 63.
Hook pattern: **real-world setup** (a printer types one factorial a day). Contract: `narration.json` + `verify.py`.
Line numbers are 0-based (L0 = first line). Captions use digits (`caption_digits: true`) with overrides in `captions`.

## Global look
- Fives = purple #7b61ff. Odd count = primary #0cc281 fill. Even count = light grey. 125 = amber. Traps = red #ef4343.
- Maths >= 48 px, stage above y = 860, everything within x 120-1800. Use `\dfrac`.
- Careful with "!" next to numbers: on screen it always means factorial. Never write "51!" or "skips 5!" as an exclamation in on-screen text.
- **Step chart** (sol1-fives, sol1-jump): x = 160 + 50n for n = 0..32, y = 760 - 80·count for count = 0..7. Axis labels "n" (5, 10, 15, 20, 25, 30) and "zeros".
  Draw one DOT per integer n joined by a flat bar inside its step; no sloped or vertical line between steps (n is a whole number). First step has 4 dots (n = 1-4), the rest 5.
  Points: n=1-4 → y 760; 5-9 → 680; 10-14 → 600; 15-19 → 520; 20-24 → 440; 25-29 → **280** (count 6; leave the count-5 level, y 360, visibly empty); 30-32 → 200.
- **Step board** (sol1-list, sol1-last, sol2, traps, variant-sol): 5 × 5 tiles, tile 180 × 100, step 196 × 116, top-left centre (220, 230), last centre (1004, 694).
  Each tile: count big (52 px), n range small under it (30 px). Tile k (0-24): range 5k to 5k+4, but the FIRST tile reads "1-4".
  Counts by row: 0 1 2 3 4 / 6 7 8 9 10 / 12 13 14 15 16 / 18 19 20 21 22 / 24 25 26 27 28. Odd tiles are always columns 2 and 4.
  The single tile for 125 sits at centre (220, 806), 180 × 88, amber border. Right panel x 1180-1800 for sums.

## Never show X before Y
- 51 as a result or a highlighted choice: not before sol1-last L3. No running total of odd numbers other than 50 at sol1-list L6.
- Counts 5 → 6: the count-25-29 step must not appear before sol1-jump L2 (L0 asks "is 5 next?").
- Odd tiles stay grey until sol1-list L4. The 125 tile: not before sol1-last L0. Its count 31: not before L2.
- "+6" or "pattern repeats": not before sol2-six L3 / L5. Variant 23 and "20 + 3": not before variant-sol L4.

## Scenes
- **intro** (frame 0 = printer already on screen; whole scene <= 8 s): printer with a paper strip of pages, "Day 1: 1", "Day 2: 2", "Day 3: 6", "Day 4: 24", "Day 5: 120",
  strip fading out toward "Day 125: 125!". L1: "odd number of zeros?" pill; the final 0 of 120 glows.
- **question**: full prompt card up from L0: "n! means 1 × 2 × ... × n. For how many integers n from 1 to 125 does n! end in an odd number of zeros?" L1 Mark sweep as read. L2 chips A-E as read.
- **asked**: L0 `n! = 1\times2\times3\times\cdots\times n`. L1 `5! = 120`, the 0 glows, "1 zero: odd", green check on n = 5. L2 `10! = 3{,}628{,}800`, only the last two 0s glow, "2 zeros: even", grey cross on n = 10.
- **try1**: pause card, `<Countdown seconds={5}>`, question and choices visible.
- **sol1-fives**: L0 `10 = 2\times5`. L1 `10! = 1\cdot2\cdot3\cdots10`: twos chips from 2, 4, 6, 8, 10 (1+2+1+3+1 = 8 twos), fives chips from 5, 10 (2 fives); two pairs join into 10s, spare twos fade.
  L2 step chart appears, dots n = 1-4 at 0, "0 zeros: even". L3 dot n = 5 pops up at 1, purple "+1 five". L4 dots 6-9 at the same level. L5 dots 10-24 fill in, purple ticks at 10, 15, 20 ("+1 five" each), brace "5 numbers" on one step.
- **sol1-jump**: same chart. L0 levels 0-4 pulse in turn, "5?" dashed at y 360 over n = 25-29. L1 `25 = 5\times5`, two purple chips. L2 dots 25-29 land at count 6, dashed "5?" is struck out (**aha beat 1**), then 30-32 at 7.
  L3 side list: `50 = 2\times5\times5`, `75 = 3\times5\times5`, `100 = 4\times5\times5`, each "+2".
- **sol1-list**: step board. L0 empty tiles with n ranges. L1 rows 1 and 2 fill as read. L2 rows 3-5: first tile fills as spoken, the rest of that row follows. L3 last tile pulses, "120-124".
  L4-L5 odd tiles turn green as spoken (1, 3, 7, 9, 13, 15, 19, 21, 25, 27), then "10 odd steps" at right. L6 `10\times5 = 50`.
- **sol1-last**: L0 tile "125" drops in, "?" as count. L1 `125 = 5\times5\times5`, three chips. L2 `28+3 = 31`, tile turns green. L3 `50+1 = 51`, choice B green, chime at END of the line.
- **sol2-six**: number line from n to n+25 (x 200 to 1700, 60 px per number). Use the example n = 7 → 32: ticks for 8..32, multiples of 5 are 10, 15, 20, 25, 30.
  L0 board shrinks to a blank strip, "odd or even?". L1 arrow "+25" from 7 to 32, tag "below 125". L2 the five multiples glow with one chip each, 25 gets a second chip. L3 `5+1 = 6` (example check: 7! has 1 zero, 32! has 7).
  L4 `\text{odd}+6 = \text{odd}`, `\text{even}+6 = \text{even}` (**aha beat 2**). L5 a 5-tile O/E strip "E O E O E" copies itself down into 5 identical rows.
- **sol2-count**: the 5 identical rows, tiles show only E / O. L0 row 1: counts 1 and 3 with ranges 5-9 and 15-19 turn green, `5+5 = 10`. L1 `5\times10 = 50`, "up to 124". L2 the 125 tile. L3 row "multiples of 5: 25". L4 rows "multiples of 25: 5", "multiples of 125: 1", then `25+5+1 = 31`, odd.
  L5 `50+1 = 51`, choice B, chime; then the tip "Long range? Find the repeat."
- **traps** (red cards, sum on each): L0 A: `10\times5 = 50`, the 125 tile faded out. L1 C: `11\times5 = 55`, tile "125-129" with 126-129 struck out as "out of range".
  L2 D: a wrong ladder of counts 0, 1, 2, 3, 4, 5, 6, ..., 24 with "25 → only +1" in red. L3 odd ones 1, 3, 5, ..., 23, `12\times5 = 60`. L4 E: "n = 1, 3, 5, ..., 125: 63 odd values" struck, then `3! = 6`, "n = 3 is odd, but 3! ends in 0 zeros (even)".
- **variant**: card "For how many integers n from 1 to 57 does n! end in an odd number of zeros?", "57" marked as changed.
- **try2**: pause card, `<Countdown seconds={5}>`, variant visible.
- **variant-sol**: step board rows 1-2 only, plus a third row with tiles "50-54" and "55-57". L0 odd tiles green, `10+10 = 20`. L1 `50 = 2\times5\times5`, `10+2 = 12`, tile grey. L2 `12+1 = 13`, tile green.
  L3 inside the tile: 55, 56, 57 green, 58 and 59 struck out. L4 `20+3 = 23`, chime at END.
- **recap**: L0 mini step chart, "Count in steps of 5". L1 "25 → +2, 125 → +3" and "Where does the last step end?". L2 `<SignOff start={at(scene, 2, 0.1)} text="Happy solving!" />`.

## Thumb (ThumbFrame, chip "AMC 10 Practice")
Hook **"Where Did 5 Go?"** ("5" in red). Figure: a staircase of five blocks labelled 1, 2, 3, 4, 6 with a dashed red empty level between 4 and 6; under it "n!" and "zeros". No 51, no choice row.

## Title / thumb pairs considered
1. **"125 Factorials: Odd Zeros or Even? | AMC 10 Number Theory" + "Where Did 5 Go?"** (chosen)
2. "Factorials That End in Odd Zeros | AMC 10 Number Theory" + "1, 2, 3, 4, 6?"
3. "Don't Forget Number 125! Zeros in n! | AMC 10 Factorials" + "Think It's 50?"
4. "How Many Zeros? Odd Ones Only | AMC 10 Number Theory" + "Not Every Step"
5. "The Zero Count Skips Numbers | AMC 10 Number Theory" + "4, Then 6?"
#1 beats #2: it leads with the number from the problem and asks a question, and the thumb adds a second puzzle instead of a bare list.
Query test: "AMC 10 trailing zeros factorial", "how many zeros at the end of a factorial", "AMC 10 number theory factorials": key words are in the title or the first description lines.
