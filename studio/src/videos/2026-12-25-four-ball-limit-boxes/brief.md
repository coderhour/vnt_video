# Builder brief: 2026-12-25-four-ball-limit-boxes

Question `amc_practice_amc10_counting_template:c2-046` (AMC 10, level 4). Answer **28 (choice A)**. Variant (8 balls, at most 3 per box) answer **12**.

Prompt: Ten identical balls are put into \(4\) boxes numbered \(1\) to \(4\). Each box gets at most \(4\) balls, and box \(1\) gets more balls than box \(2\). In how many ways can this be done?

Choices: A 28, B 34, C 40, D 56, E 68. No figure in the bank.
Core trick: count all capped ways (68), remove the ties of boxes 1 and 2 (12), halve the rest by swapping (28). The cap is handled by sharing the 6 EMPTY spaces.
Hook pattern: **trap-first** (as assigned), trap = 34; the "small word" is "more" (paid off in traps L0). Contract: `narration.json` + `verify.py` (asserts every number below).
Related, not duplicates: `2026-12-24-ann-tops-ben-candies` (3 kids, no limit; its table and swap scenes are a good base), `2026-12-25-ann-more-books-than-ben` (different books), `2026-11-16-candies-one-to-five` (a limit, no comparison).
Line numbers are 0-based (L0 = first line).

## Global figures
- **Boxes**: four tall open-top boxes, inner 110 x 400, bottoms at y = 700, centres x = 180, 380, 640, 840 (the wider gap between 2 and 3 separates the teams). Numbers "1"-"4", 52 px, at (cx, 760).
- **Spaces**: 4 per box, one column, centres y = 650, 550, 450, 350 (bottom up), dashed circles r = 42. **Balls**: discs r = 42, #7b61ff, all alike, no numbers on them. Balls always fill from the bottom. (Variant: 3 spaces, y = 650, 550, 450, box 300 high.)
- Boxes 1 and 2 have a #0cc281 outline, boxes 3 and 4 a neutral grey one, from sol1-teams on. Before that all four are the same.
- Loose balls: two rows of 5 at (180 + 90i, 130) and (180 + 90i, 225), i = 0..4. With the full prompt card up, shrink boxes and pile together beside it.
- Maths panel on the right, x 1000-1860, >= 48 px. Stage above y = 860.
- A ball moves from the pile to its space; never show one ball in two places (total on stage is always 10, or 8 in the variant).
- Amber = tie. Red #ef4343 only for traps and bad ways, #21c45d for correct answers.

## Never show X before Y
- 28 as a result, or choice A lit: not before sol1-rest L7. The table's running total is never shown; before that 28 is one plain chip among five.
- No filled boxes, team split, "tie" label or "16 spaces / 6 empty" in intro, question or try1. asked shows only its own example.
- 34 is the intro's trap; "68 / 2" not before traps L0.
- 84: at the END of sol2-empties L4. 16 bad: L7. 68 as a result: L8. 12 ties: end of sol2-swap L3. 56: L4. "/ 2": L6.
- Variant: 35 at ans L1, 31 at L2, 7 and 24 at L4, 12 only at L5.

## Scenes
- **intro** (frame 0 = ten loose balls above four empty boxes). Big "34" on the right, red strike on "It's wrong"; a "?" chip on "one small word". <= 8 s.
- **question**: full prompt card at once. Mark as spoken: L0 "Ten identical balls", "4 boxes"; L1 "at most 4 balls", "box 1 gets more balls than box 2"; L2 "In how many ways". L3 choice chips as read. L4 name line, no new visual.
- **asked**: L0 two balls trade places in the pile, tag "same". L1 boxes fill to 4, 1, 2, 3 as spoken; panel `4 + 1 + 2 + 3 = 10`, `4 > 1` with a check. L2 a loose extra ball outline hovers over the full box 1 and bounces off, tag "5: too many" (outline only, so the count stays 10); then a separate small box icon with no balls, tag "0 is okay".
- **try1**: PauseCard, `<Countdown seconds={5}>`, question visible.
- **sol1-teams**: L0 brackets under boxes 1+2 "first team" and 3+4 "other team"; outline colours come in. L1 other team fills to 4 and 4, `4 + 4 = 8`, "8 at most"; `10 - 8 = 2`, tag "at least 2". L2 table header slides in: "first team | box 1 ahead | other team | ways", row labels 2, 3, 4, 5, 6, 7, 8.
  Table: header y = 110, rows y = 200 + 80i, i = 0..6; columns x = 1040, 1290, 1580, 1800. Cells 48 px. Middle columns show counts; the splits themselves show on the boxes, with small chips ("3-0", "2-1") beside the brackets.
- **sol1-start**: L0 boxes 1, 2 = 2, 0; row 2 "box 1 ahead" = 1. L1 boxes 3, 4 = 4, 4; cell 1, ways `1 x 1 = 1`. L2 chips 3-0, 2-1 (boxes step through both); cell 2. L3 chips 4-3, 3-4; cell 2, tag "no rule here". L4 a 2 x 2 mini grid joins each first-team chip to each other-team chip; `2 x 2 = 4`.
- **sol1-rest** (one row per line; step the boxes, chips stay listed):
  L0 row 4: 4-0, 3-1; chip 2-2 amber "tie", struck; cell 2. L1 other 6: 4-2, 3-3, 2-4; `2 x 3 = 6`.
  L2 row 5: 4-1, 3-2; other 5: 4-1, 3-2, 2-3, 1-4; `2 x 4 = 8`. L3 row 6: 4-2; other 4: 4-0, 3-1, 2-2, 1-3, 0-4; `1 x 5 = 5` (ties are fine in the other team).
  L4 row 7: 4-3; other 3: 3-0, 2-1, 1-2, 0-3; `1 x 4 = 4`. L5 row 8: 4-4 amber "tie"; ways 0 (other-team cell 3 = 2-0, 1-1, 0-2, or a dash).
  L6 ways cells light in turn; `1 + 4 + 6 + 8 + 5 + 4 (+ 0)` at the bottom of the panel. L7 `= 28`, chip A green, chime at END.
- **sol2-empties**: L0 rule chip "box 1 > box 2" slides to a corner, dims, "parked". L1 all 16 dashed spaces pulse, `4 x 4 = 16`; the 4, 1, 2, 3 example drops in; the 6 empty spaces glow (0 + 3 + 2 + 1); `16 - 10 = 6`.
  L2 the 6 empties fly to a row on the right as dashed circles, with 3 upright bars; tag "know the empties, know the balls". L3 row of 9 spots matching the example: `| o o o | o o | o` (piles 0, 3, 2, 1, labelled box 1-4); "9 spots"; small tag "stars and bars".
  L4 `\dfrac{9 \times 8 \times 7}{3 \times 2 \times 1} = 84`, side note "divide by 6: the order we pick the 3 spots doesn't matter".
  L5 a box with 5 empties stacked past its 4 spaces, red. L6 that box keeps 5; the last empty visits each of the four boxes in turn, including the same one (6 there), counter 1, 2, 3, 4. L7 the red mark hops over boxes 1-4, `4 x 4 = 16`; note `5 + 5 = 10 > 6`. L8 `84 - 16 = 68`, tag "all ways that fit".
- **sol2-swap**: L0 rule chip returns, lit; amber "=" between boxes 1 and 2. L1-L2 small tie table "each | left | ways": 1, 8, 1; 2, 6, 3; 3, 4, 5; 4, 2, 3, one row as spoken, boxes 1 and 2 at that height. Splits listed small: 4-4; 4-2, 3-3, 2-4; 4-0, 3-1, 2-2, 1-3, 0-4; 2-0, 1-1, 0-2. These are the same splits as solution 1's other team.
  L3 row "0, 10" struck, note "8 at most"; `1 + 3 + 5 + 3 = 12`. L4 `68 - 12 = 56`.
  L5 AHA, strong motion beat: boxes 4, 1, 2, 3 -> balls of boxes 1 and 2 trade -> 1, 4, 2, 3; boxes 3 and 4 don't move. Two equal bars "box 1 ahead" / "box 2 ahead". L6 `56 \div 2 = 28`, check. L7 "when to use it" pill.
- **traps** (red cards, sums on each): L0 B `68 \div 2 = 34`, amber "12 ties inside"; the word "more" lit in the prompt snippet (pays off the intro). L1 C `28 + 12 = 40`. L2 D `68 - 12 = 56`, dashed "÷ 2" missing. L3 E `68`, rule chip struck.
- **variant**: 8 loose balls, four empty 3-space boxes, full text from L0; "at most 3" marked in L0, "box 1 more than box 2" in L1.
- **try2**: PauseCard, `<Countdown seconds={5}>`, variant text visible.
- **variant-ans**: L0 `4 x 3 = 12`, `12 - 8 = 4`. L1 7 spots, `\dfrac{7 \times 6 \times 5}{3 \times 2 \times 1} = 35`. L2 one box shown with 4 empties past its 3 spaces, hopping over the four boxes; `35 - 4 = 31`. L3 header "ties"; rows each/left/ways 1, 6, 1; 2, 4, 3; 3, 2, 3 with splits 3-3; 3-1, 2-2, 1-3; 2-0, 1-1, 0-2 (small note: 0 each would leave 8, and two boxes hold 6). L4 `1 + 3 + 3 = 7`, `31 - 7 = 24`, `24 \div 2 = ?`. L5 `12`, chime at END.
- **recap**: L0 three chips "count all" -> "take out ties" -> "halve". L1 the 4-1 / 1-4 swap again. L2 `<SignOff start={at(scene, 2, 0.1)} text="You have got this!" />`.

## Thumb (ThumbFrame, chip "AMC 10 Practice")
Hook **"Keep #1 Ahead"** ("Ahead" in red). Figure: four big boxes numbered 1-4 with a ">" between 1 and 2, all empty, ten loose balls above. No filled boxes, no numbers from the choices, no "16" or "6 empty".

## Title / thumb pairs considered
1. **"10 Balls, 4 Boxes: Can You Count the Ways? | AMC 10 Counting" + "Keep #1 Ahead"** (chosen, challenge)
2. "10 Balls, 4 Boxes, No Box Over 4 | AMC 10 Counting" + "Keep #1 Ahead"
3. "Box 1 Beats Box 2: How Many Ways? | AMC 10 Counting" + "Only 4 Fit"
4. "How Many Ways? Count Again Before You Answer | AMC 10 Counting" + "Room for 4"
5. "It Looks Easy: 10 Balls in 4 Boxes | AMC 10 Counting" + "Who Gets More?"
#1 beats #2: it asks the viewer for something and the numbers come first; the thumb then adds the rule the title leaves out.
Query test: "AMC 10 counting balls in boxes", "identical balls into boxes with a limit", "stars and bars with a maximum" are covered by the title and the first description lines.
