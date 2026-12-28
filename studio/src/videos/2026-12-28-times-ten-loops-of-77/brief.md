# Build brief: 2026-12-28-times-ten-loops-of-77

Question `amc_practice_amc10_number_theory_template:c2-030` (AMC 10, level 5). Answer **C = 17** (index 2). Variant (0 to 32, remainder by 33) answer **18**.
Parent: `2026-12-15-shuffle-loops-44` (card shuffle = doubling mod 45). `narration.json` (58 lines) and `verify.py` are the contract.
Lines are 0-indexed (L0 = first line of a scene). 1920x1080, stage above y ~ 860, maths >= 48 px, badge "AMC 10-style · Level 5",
both pauses `Countdown seconds={5}` with the question card visible, chime at the END of each reveal line. The bank has no figure.

Prompt (verbatim): "Each of the numbers \(0,1,\ldots,76\) is sent to the remainder when ten times it is divided by \(77\). Repeating this rule splits the \(77\) numbers into separate closed loops. How many loops are there? (A number that is sent to itself is a loop by itself.)"
Choices: A \(10\), B \(16\), C \(17\), D \(18\), E \(22\).

## What differs from the parent
- No deck, cards, spots, halves, Basil, 44, 45 or doubling rule. The rule is given, so there is no "find the rule" scene.
- Zero IS one of the numbers here and counts as a loop (in the parent it was the trap for D).
- Solution 1 = the parent's grouping idea (its solution 2). Solution 2 (who is home after 1, 2, 3, 6 moves) is new. Traps and variant are new.
- Figure: a grid, not the parent's ring.

## Figure: the number grid (sol1, sol2, traps)
77 discs, 7 rows x 11 columns, number n at column n mod 11, row floor(n / 11): x = 90 + 84·col (90 to 930), y = 170 + 92·row (170 to 722), r = 32.
Numbers on the discs are 40 px labels, drawn over the arrows; every SPOKEN number also shows at >= 48 px in the right panel (x 1010 to 1880).
Column 0 is 0, 11, 22, 33, 44, 55, 66. Multiples of 7 are scattered: 7, 14, 21, 28, 35, 42, 49, 56, 63, 70.
Colours: zero = amber, sevens = secondary `#7b61ff`, elevens = blue `#2f80ed`, the other 60 = primary `#0cc281`. Unsorted discs grey.
Loops in the panel: discs on a small circle with arrows, or two discs with a double arrow. Arrows across the grid only for the loop being traced; fade them after.
Variant grid: 33 discs, 3 rows x 11 columns, same x, y = 250 + 110·row. Column 0 = 0, 11, 22.

## Not on screen too early
- Before sol1: no families, no colours, no factor 7 x 11, no "mod" (write "remainder ÷ 77" everywhere).
- 17 as a count or a tick on C: not before sol1-big L8. L7 shows `1 + 5 + 1 + 10 = ?`. The disc labelled 17 is just a number: never highlight it.
- 1 + 10 + 6 (the numbers taken out) also happens to be 17: never show that sum. Show only `77 - 1 - 10 - 6 = 60`.
- 11 loops not before sol2 L9. Variant: 18 not before variant-answer L4 (L3 shows `3 + 15 = ?`); no colours or 3 x 11 before L0.

## Scenes
- **intro**: frame 0 grey discs drifting along a few unlabelled circles, "77 numbers", "How many loops?". The number of circles is cropped by the frame, so it can't be counted.
- **question**: full prompt card up during L0, choice row by the start of L1 (about 8 s). L1 highlights "0, 1, …, 76". L2 "remainder when ten times it is divided by 77". L3 "separate closed loops". L4 the question and the bracket. L5 each choice as read.
- **asked**: L0 rows `10 x 8 = 80`, `80 - 77 = 3`, arrow 8 -> 3. L1 toy ring of 6 unlabelled dots, start, jump, back.
- **sol1-split**: L0 `77 = 7 x 11`, grid in grey. L1 `10 = 2 x 5`, tag "no 7, no 11". L2 `- 77` tag "still the same family". L3 disc 0 amber with a self-arrow, "0: 1 loop".
  L4 sevens then elevens take their colour, "10 numbers", "6 numbers". L5 `77 - 1 - 10 - 6 = 60`, the rest turn green, tag "no shared factor".
- **sol1-small**: L0 `7 -> 70`, `10 x 70 = 700`. L1 `9 x 77 = 693`, `700 - 693 = 7`, loop closes. L2 pairs 14-63, 21-56. L3 pairs 28-49, 35-42, then "5 loops of 2".
  L4 `10 x 11 = 110`, `110 - 77 = 33`. L5 loop 11 -> 33 -> 22 -> 66 -> 44 -> 55 -> 11, "1 loop of 6".
- **sol1-big**: L0 `1 -> 10 -> 100`, `100 - 77 = 23`. L1 loop 1 -> 10 -> 23 -> 76 -> 67 -> 54 -> 1, "6 numbers". L2 a "x 2" tag on each stop, second ring empty.
  L3 fills it: 2, 20, 46, 75, 57, 31 (small notes `152 - 77 = 75`, `134 - 77 = 57`, `108 - 77 = 31`). L4 tag becomes "x any green number". L5 "6 different stops". L6 `60 ÷ 6 = 10`.
  L7 table zero 1, sevens 5, elevens 1, others 10. L8 big green 17, tick on C.
- **sol2**: table with columns moves | copies | gain | who is home. L0 only the headings and a house icon. L1 row `1 | 10 | 9`. L2 "only 0". L3 row `2 | 100 | 99 = 9 x 11`, "needs a 7".
  L4 grid lights 0 and the ten sevens, `10 ÷ 2 = 5`. L5 row `3 | 1000 | 999 = 27 x 37`, "only 0". L6 row `6 | 1,000,000 | 999,999`. L7 `999,999 = 12,987 x 77`, the whole grid lights.
  L8 "loop length 1, 2, 3 or 6", `77 - 11 = 66`, crosses on 1, 2, 3. L9 `66 ÷ 6 = 11`. L10 `1 + 5 + 11 = 17` (11 = elevens' 1 loop + the green 10). L11 chip "x 10 rule? gains are 9, 99, 999…".
- **traps**: L0 A, only green discs lit. L1 B, disc 0 with its self-arrow left outside, `17 - 1 = 16`. L2 D, zero drawn in both the sevens' and the elevens' box, `17 + 1 = 18`. L3 E, six self-arrows, `1 + 5 + 6 + 10 = 22`. L4 the self-arrows on the elevens break, 11 -> 33.
- **variant**: card "0, 1, …, 32 · ten times it · remainder ÷ 33 · How many loops?", no choices. **try2**: card visible.
- **variant-answer**: L0 `33 = 3 x 11`, `9 = 3 x 3`. L1 discs 0, 11, 22 with self-arrows, "3 loops". L2 `99 = 3 x 33`, all light up. L3 `33 - 3 = 30`, `30 ÷ 2 = 15`, `3 + 15 = ?`. L4 `= 18`.
- **recap**: L0 chips "sort by shared factors", "loop length", "divide". L1 "÷ 39" card (its answer, 9, is not said: don't show it), then `<SignOff text="You have got this!" />`.

## Traps in one line each
A 10: only the family of 60 · B 16: zero left out · D 18: zero counted twice · E 22: the six multiples of 11 as six single loops, `1 + 5 + 6 + 10`.

## Thumb
Title: "77 Numbers, 1 Rule: Count the Loops | AMC 10 Number Theory". It beat "Times 10 Forever: Who Gets Home?" because it names the problem's number and the question.
Chip "AMC 10 Practice", hook **"Where Does 8 Go?"** ("Go?" red). Figure: a big disc 8 with an arrow to a disc "?", tag "x 10, remainder ÷ 77". No 3, no families, no finished loops.

## As built
Grid at x = 110 + 82·col, y = 200 + 88·row (variant: y = 250 + 110·row); self-arrows are drawn left of the disc. Panel x 1010-1880. Question/asked/pause show the question card (y 125) and the choices (y 470).
sol1-big shows the two loops as aligned rows of stops (x2 tags between), the table at L7 replaces them; sol2 table columns moves | copies | gain | home (home cell "0 and 7s" for 11 numbers). Traps use a card on the right (x 990-1880).
After review: choices show with the card; trap cards stay until the next choice's number is said; variant scenes show the chip "x 10, then remainder ÷ 33" instead of "Your turn!"; sol2 L3 cell reads "needs 7".
