# Builder brief: 2026-12-25-fives-nines-add-the-gaps

Question `amc_practice_amc10_number_theory_template:c1-507` (AMC 10, level 4, no bank figure).
Prompt: "What is the sum of all positive integers that cannot be written as \(5a + 9b\) with \(a\) and \(b\) nonnegative integers?"
Choices A 169 / **B 200** (correct_index 1) / C 231 / D 256 / E 465.
Core trick: rows of 5; the multiples of 9 are the first number that works in each column; everything above them is a gap. Column sums 4 + 24 + 60 + 112 = 200.
Variant: 4a + 7b, sum of the gaps = **66**. `verify.py` asserts every number below.
58 lines. `caption_digits` + a `captions` map (if TTS forces a reword, change the key in `captions` too).
APP-FIRST (`"mp4": "pending"`): build scenes + Thumb, do NOT render video.mp4. Replace the `CHAPTERS` line in `videos/<slug>/meta.json` with the chapter lines from tts.py.
Hook pattern: **real-world setup** (as assigned): a ring toss with a 5-point and a 9-point peg. Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="Happy solving!" />`.
Copy the sfx files and `FREESOUND-CREDITS.md` into `public/<slug>/sfx/`.

Title: "Only 5s and 9s: Which Totals Fail? | AMC 10 Number Theory". **Thumb hook: "Can You Hit 13?"**
Pairs considered: (1) the chosen one; (2) "Add Up Every Gap in 5a + 9b | AMC 10 Number Theory" + "Where Do They Stop?"; (3) "5a + 9b: What Can't You Make? | AMC 10 Number Theory" + "Find the Gaps" (nearly the title and thumb of `six-ten-fifteen-gaps`); (4) "The Ring Toss That Can't Score 13 | AMC 10 Number Theory" + "5 or 9 Points"; (5) "16 Impossible Totals | AMC 10 Number Theory" + "Find Them All" (gives the count away).
(1) beat (4), the runner-up, because the title carries the problem's own two numbers and the thumb asks something a viewer can test at once.
Searches: "chicken mcnugget theorem AMC 10", "sum of numbers that cannot be written as 5a + 9b", "AMC 10 number theory": all in the title or first description lines.
Closest existing videos (not duplicates): `2026-12-01-six-ten-fifteen-gaps` (COUNT of gaps, three sizes), `2026-12-22-mystery-coin-last-gap` (last gap, unknown coin), `2026-12-25-next-door-coins-45-gaps` (count to last gap). This one asks for the SUM of the gaps. Bank twin: `c1-597` is the same question told with stamps, so don't make that one too.

Line refs are `scene[line]`, 0-based.

## Global rules
- Outside the choice row, never show 200 or highlight B before `sol1-sum[4]`. Never show 66 before `variant-answer[5]`.
- Don't show the count "16 gaps" or call 31 the last gap before Solution 2. The cell 31 may turn red in `sol1-gaps[3]` like the others.
- Before `sol1-gaps`, the only number marked impossible is 13.
- Colors: works = success green `#21c45d` tint; starter = same + thick primary `#0cc281` outline and bold; gap = red `#ef4343` tint with a small ✗ (colour is not the only cue); not decided yet = white. 5-point ring/peg = purple `#7b61ff`, 9-point = orange.
- "Above" / "down" are screen directions: small numbers at the top, rows grow downward.
- Maths ≥ 48 px, stage above y ≈ 860, rows end before x ≈ 1880. In JS strings double the KaTeX backslashes.

## Figures
**Table T5** (sol1-*, traps): 5 columns × 8 rows, numbers 1–40, row 1 = 1 2 3 4 5, row 8 = 36 37 38 39 40. Cells 110 × 82, x 140–690, y 170–826; cell of n: column (n − 1) mod 5, row floor((n − 1) / 5). Numbers 48 px.
Starters: 36 (col 1, row 8), 27 (col 2, row 6), 18 (col 3, row 4), 9 (col 4, row 2), 5 (col 5, row 1).
Gaps: col 1: 1 6 11 16 21 26 31; col 2: 2 7 12 17 22; col 3: 3 8 13; col 4: 4; col 5: none.
Right panel x 780–1860 for equations.
**Table T4** (variant-answer): 4 columns × 6 rows, numbers 1–24, same cell size, x 140–580, y 170–662. Starters 21 (col 1, row 6), 14 (col 2, row 4), 7 (col 3, row 2), 4 (col 4, row 1). Gaps: col 1: 1 5 9 13 17; col 2: 2 6 10; col 3: 3; col 4: none.
**Ring toss**: two upright pegs on a board with signs "5" (purple) and "9" (orange), rings dropping over them, a scoreboard beside it.

## Scenes
**intro** (≤ 8 s; ring toss on screen from frame 0)
- [0] one ring lands on each peg; signs 5 and 9 pulse on the words.
- [1] scoreboard "13" gets a red ✗. Small working below: 5 + 5 = 10, 5 + 9 = 14.

**question**: full question card from [0], KaTeX 5a + 9b, choice row A 169 · B 200 · C 231 · D 256 · E 465 on the card too.
- [0] Mark sweep "sum" and "cannot". [1] Mark "nonnegative integers", chip "0, 1, 2, 3, …". [2] each choice lights as read. [3] nothing new.

**asked**
- [0] pegs return: "a = how many 5s", "b = how many 9s"; example a = 1, b = 1 → 14; chip "0 is allowed".
- [1] 13 as a red ✗ tile labelled "gap"; goal chip "add up ALL the gaps". Don't list other gaps.

**try1**: pause card, `<Countdown seconds={5}>`, question + choices visible.

**sol1-table** (chapter)
- [0] T5 fills row by row, all white. [1] arrow "+5" from 14 down to 19.
- [2] 14 turns green, then 19, 24, 29, 34, 39 cascade down (example only). [3] fade them back to white; label "starter = first number that works".

**sol1-starters**: right panel lists the nines: 0, 9, 18, 27, 36.
- [0] arrow "+5" goes straight down; arrow "+9" from 9 to 18 changes column.
- [1] 5, 10, 15 turn green, then the rest of column 5; 5 gets the starter outline; badge "no gaps" under column 5.
- [2] 9 gets the outline, the cells below it go green; then 18 the same. [3] 27, then 36 the same.
- [4] panel: "1 nine → col 4, 2 → col 3, 3 → col 2, 4 → col 1" with "0 nines → col 5" above; ring on column 1.
- [5] panel row "5 nines = 45 = nine 5s → col 5 again". 45 is NOT in the table: write it in the panel only.

**sol1-gaps**: cells above each starter turn red as spoken: [0] 4. [1] 3, 8, 13 (13 pulses, mini scoreboard "13 ✗"). [2] 2, 7, 12, 17, 22. [3] 1, 6, 11, 16, 21, 26, 31.

**sol1-sum**: T5 stays; equation rows on the right.
- [0] use column 3: 3, 8, 13 as bars; the 5 extra in 13 slides onto 3, all three become 8. [1] row "sum = middle × how many".
- [2] ring on 8: "3 + 8 + 13 = 8 × 3 = 24"; ring on 12: "2 + 7 + 12 + 17 + 22 = 12 × 5 = 60".
- [3] ring on 16: "1 + 6 + 11 + 16 + 21 + 26 + 31 = 16 × 7 = 112" (longest row: check that it fits, else break before "= 16 × 7").
- [4] "4 + 24 + 60 + 112 = 200", Answer badge **200 · B**, chime at the END of the line.

**sol2-stop** (chapter): number strip 26–41 in one row (100 px tiles, x from 160). Start: all white.
- [0] "all numbers − numbers that work = gaps" as three word boxes. [1] 32–36 go green one at a time, workings under them: 32 = 5 + 27, 33 = 15 + 18, 34 = 25 + 9, 35 = 7 × 5, 36 = 4 × 9.
- [2] bracket "5 in a row"; a "+5" copy of the block lands on 37–41, then an arrow "→ all".
- [3] 31 ringed; column of rows: 31 − 0 = 31, 31 − 9 = 22, 31 − 18 = 13, 31 − 27 = 4.
- [4] each row gets ✗ "not a multiple of 5"; tile 31 turns red, label "last gap". [5] "5 × 9 − 5 − 9 = 31", small note "two sizes with no common factor".

**sol2-sum**: rows stack on the right; on the left a 1–31 strip of dots or a small T5 with greens.
- [0] "1 + 2 + … + 31 = 31 × 16 = 496", 16 marked as the middle.
- [1] "0 nines: 5 + 10 + 15 + 20 + 25 + 30 = 105". [2] "1 nine: 9 + 14 + 19 + 24 + 29 = 95". [3] "2 nines: 18 + 23 + 28 = 69", then "3 nines: 27".
- [4] "105 + 95 + 69 + 27 = 296". [5] "496 − 296 = 200", badge **200 · B**, chime at the END. [6] tip card "Double-check: two ways, same answer".

**traps** (chapter): choice row on top, B green. One red card per line:
- [0] A: "200 − 31 = 169". [1] C: "200 + 31 = 231". [2] D: "16 gaps × 16 = 256" (16 = middle of 1 to 31).
- [3] stays on D: number line 1–31 with the 16 gaps as red dots: 10 below 16 (1 2 3 4 6 7 8 11 12 13), 16 itself, 5 above (17 21 22 26 31); counters "10" and "5".
- [4] E: "1 + 2 + … + 30 = 465", with 5, 9, 10 ticked green as numbers that work.

**variant** (chapter): ring toss with signs 4 and 7. [1] card "Sum of all positive integers that cannot be written as 4a + 7b = ?".

**try2**: pause card, `<Countdown seconds={5}>`, variant card visible. Don't show T4 or the number of columns.

**variant-answer**: T4.
- [0] T4 fills; column 4 goes green from 4. [1] 7, 14, 21 get the starter outline, greens cascade below.
- [2] 3 red; then 2, 6, 10. [3] 1, 5, 9, 13, 17. [4] "2 + 6 + 10 = 6 × 3 = 18", "1 + 5 + 9 + 13 + 17 = 9 × 5 = 45", middles ringed.
- [5] "3 + 18 + 45 = 66", Answer badge **66**, chime at the END.

**recap** (chapter): finished T5 (greens, reds, outlined starters). [0] row width 5 bracketed, starters pulse. [1] red cells pulse, then green ones. [2] `SignOff`. Chapter must last ≥ 10 s.

## TTS notes
"a" in "five a plus nine b" and "a is how many fives" must be the letter name. "five-point ring" is one adjective.

## Thumb (`<slug>-thumb`, ThumbFrame)
Chip "AMC 10 Practice". Hook "Can You / Hit 13?" at 96 px, "13?" in red. Figure: the ring toss, big: two pegs with signs "5" (purple) and "9" (orange), one ring on each, one ring in the air. No table, no scoreboard total, no 200, no choices.
