# Builder brief: 2026-12-25-three-boxes-smallest-first

Question `amc_practice_amc10_mock_test_template:c2-117` (AMC 10, level 4). Answer **966 (choice B)**. Variant (balls 1-6, no empty box, only min A < min B) answer **270**.

Prompt: Balls numbered 1 to 8 are put into three boxes labeled A, B and C. Every box gets at least one ball, and the smallest number in box A is less than the smallest number in box B, which is less than the smallest number in box C. In how many ways can this be done?

Choices: A 301, B 966, C 1932, D 5796, E 6561. No figure in the bank.
Core trick: the smallest-number order picks exactly 1 of the 3! labelings, so count no-empty-box fillings (3^8 - 3*2^8 + 3 = 5796) and divide by 6. Second way: a table built one ball at a time.
Hook pattern: **trap-first** (as assigned), trap = 5796. Contract: `narration.json` + `verify.py` (asserts every number below).
Related, not a duplicate: `2026-11-30-no-neighbor-groups` (its core is shrinking a no-neighbors rule by one; it has no order rule).
Line numbers are 0-based (L0 = first line).

## Global figures
- **Balls**: disc r = 36, white number 40 px bold. All balls #7b61ff. A ball that is the smallest in its box gets a thick #0cc281 ring ("smallest" ring).
- **Ball row**: centres (120 + 100i, 230), i = 0..7, numbers 1 to 8 left to right.
- **Boxes**: three equal open-top boxes, 270 x 300, centres (220, 560), (520, 560), (820, 560), all the same neutral colour. Letter A / B / C, 56 px, at (cx, 375).
  Slots (3 x 3, hold all 8 balls): x = cx - 84, cx, cx + 84; y = 476, 560, 644. Fill left to right, top row first, numbers ascending.
- **Example split** used everywhere: {1, 3, 6}, {2, 8}, {4, 5, 7}; smallest 1, 2, 4 (not 1, 2, 3, so nobody thinks that is forced).
- Maths panel on the right, x 1020-1860, >= 48 px. Stage above y = 860.
- A ball travels from the row to its slot and leaves a faint outline. Never show one ball in two places.
- Red #ef4343 for traps only, #21c45d for correct answers.

## Never show X before Y
- 966 as a result, or a highlighted choice B: not before sol1-divide L5. Before that it is one plain chip among five.
- 5796 appears in the intro as the trap. As a computed result: not before sol1-empty L6. 5793 not before sol1-empty L3.
- "÷ 6" or "1 in 6": not before sol1-divide L3 / L4. No hint of dividing or of "ball 1 goes in A" in intro, question, asked or try1.
- Table cells appear only on the line that says them (sol2-table L1 on); 301 and 966 in the table not before sol2-fill L3 / L4.
- Variant: 540 not before variant-ans L1; "÷ 2" not before L3; 270 not before L4 (its END).

## Scenes
- **intro** (frame 0 = ball row and three empty boxes A, B, C). L0 big "5796" on the right. L1 red strike through it, a "?" chip. Whole scene <= 8 s.
- **question**: full prompt card up at once, row and boxes smaller beside it. L0-L3 Mark each phrase as spoken: "three boxes labeled A, B and C", "at least one ball", "smallest number in box A is less than ... box B", then "less than ... box C" and "how many ways". L4-L5 choice chips as read. L6 name line, no new visual.
- **asked**: L0 balls 1, 3, 6 drop into A, then 2, 8 into B. L1 4, 5, 7 drop into C; on "which box" two balls in C swap slots and swap back, tag "same way". L2 smallest rings on 1, 2, 4; panel `1 < 2 < 4` with a check.
- **try1**: pause card, `<Countdown seconds={5}>`, question visible.
- **sol1-free**: L0 boxes empty again; rule chip "smallest: A < B < C" slides to a "parked" corner at the top right and dims. "At least one ball" chip stays lit. L1 one ball hovers with three arrows to A, B, C, "3 choices"; then `3^8 = 6561`, tag "all ways".
- **sol1-empty**: L0 a filling with A empty: {} , {1, 4, 5, 8}, {2, 3, 6, 7}; the empty box blinks. L1 A gets a lid; one ball with two arrows; `2^8 = 256`. L2 the lid hops A, B, C; `3 \times 256 = 768`. L3 `6561 - 768 = 5793`.
  L4 all eight balls pour into A; B and C both blink "empty". L5 two "-1" tokens land on that picture (from "B empty" and "C empty"), then a "+1" token cancels one; tag "out once". L6 small cards "all in A", "all in B", "all in C", each "+1"; `5793 + 3 = 5796`, tag "no empty box". Don't mark 5796 as final.
- **sol1-divide**: L0 parked rule chip comes back lit. Boxes lose their letters; the example split sits in three unlabeled trays (same places).
  L1 `3 \times 2 \times 1 = 6`. The six labelings appear one by one as rows on the panel: ABC, ACB, BAC, BCA, CAB, CBA (letters given to the groups with smallest 1, 2, 4, in that order).
  L2 smallest rings on 1, 2, 4; "?" beside each row. L3 only the row ABC stays lit (check), the other five dim; the letters A, B, C land on the trays with smallest 1, 2, 4. L4 a second split {1, 2, 5, 7}, {3, 8}, {4, 6} (smallest 1, 3, 4) shows the same "1 of 6"; tag "every split: 1 in 6".
  L5 `5796 \div 6 = 966`, choice B chip green, chime at END of the line. Main aha = L3.
- **sol2-start**: L0 empty lettered boxes, full ball row. L1 rule as an arrow A -> B -> C, "start in this order". L2 ball 1 drops into A with the smallest ring. L3 ball 2 hovers: a solid arrow to A, "join"; a dashed arrow to B, "start next"; C crossed lightly, "not yet".
- **sol2-table** (table on the right panel; boxes stay on the left, small moves only): header at y = 110, rows at y = 190 + 76(n - 1), n = 1..8; columns at x = 1090 "balls", 1300 "1 box", 1530 "2 boxes", 1770 "3 boxes" ("boxes started"). Cells 48 px. The working for the current cell sits at y = 805.
  L0 header and row numbers 1-8. L1 "1 box" column fills with 1s. L2 arrow down inside the 2-box column, "x 2" (picture: ball with solid arrows to A and B). L3 diagonal arrow from the 1-box cell above, "+ 1".
  L4 row 1 shows 0 in the 2-box column; then rows 2-7: 1, 3, 7, 15, 31, 63, one per spoken number (working `2\times0+1`, `2\times1+1`, `2\times3+1`, ... flashes at y = 805). Row 8, 2 boxes = 127 is not spoken: leave that cell as a dash.
- **sol2-fill**: L0 arrow down in the 3-box column, "x 3" (ball with solid arrows to A, B, C). L1 diagonal arrow from the 2-box cell above, "+". L2 rows 1-2 show 0; row 3 = `3\times0+1 = 1`; row 4 = `3\times1+3 = 6`, both source cells lit.
  L3 row 5 `3\times6+7 = 25`, row 6 `3\times25+15 = 90`, row 7 `3\times90+31 = 301`. L4 row 8 `3\times301+63 = 966`, cell green, chime at END. L5 two cards: "1: powers" / "2: build it up".
- **traps** (red cards, sums on each): L0 D `6561 - 768 + 3 = 5796`, missing "÷ 6" as a dashed box. L1 E `3^8 = 6561`, both rule chips crossed out. L2 C `5796 \div 3 = 1932`, beside `3\times2\times1 = 6`, the 3 circled. L3 A table row 7 with 301 lit, row 8 below it, "one more ball".
- **variant**: balls 1-6 in the row, three empty boxes. L0 "no box empty" chip. L1 chip "smallest: A < B" between A and B; C has no chip. L2 "How many ways?". Full text on screen from L0.
- **try2**: pause card, `<Countdown seconds={5}>`, variant question visible.
- **variant-ans**: L0 `3^6 = 729`. L1 `3\times2^6 = 192`, `729 - 192 + 3 = 540`. L2 A = {2, 5}, B = {1, 6}, C = {3, 4}; the contents of A and B trade places. L3 the pair as two cards: smallest 2 > 1 (cross) and smallest 1 < 2 (check), "1 in 2"; `\div 2`. L4 `540 \div 2 = 270`, chime at END.
- **recap**: L0 rule chip "A < B < C" is lifted off, `5796`. L1 `5796 \div 6 = 966` and `540 \div 2 = 270`, tags "shuffle 3 boxes: 6", "shuffle 2 boxes: 2". L2 `<SignOff start={at(scene, 2, 0.1)} text="Keep exploring!" />`.

## Thumb (ThumbFrame, chip "AMC 10 Practice")
Hook **"Smallest Goes First"** ("First" in red). Figure: the row of balls 1-8 above three big empty boxes A, B, C with "<" signs between the boxes. No ball in a box (ball 1 in A is the key step of solution 2), no numbers from the choices, no equation.

## Title / thumb pairs considered
1. **"8 Balls, 3 Boxes, One Picky Rule | AMC 10 Counting" + "Smallest Goes First"** (chosen)
2. "The Smallest-Ball Rule: How Many Ways? | AMC 10 Counting" + "Sort Them Out"
3. "8 Balls Into Boxes A, B and C | AMC 10 Counting" + "Mind the Order"
4. "966 or 5796? 8 Balls in 3 Boxes | AMC 10 Counting" + "Who Goes Where?"
5. "Can You Fill 3 Boxes the Picky Way? | AMC 10 Counting" + "Empty Is Out"
#1 beats #2: the title gives the whole object in seven words and leaves "which rule?" open, and the thumb answers it with the boxes in view.
Query test: "AMC 10 counting balls in boxes", "numbered balls into boxes no box empty", "inclusion exclusion counting problem" are covered by the title and the first description lines.
