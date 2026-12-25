# Builder brief: 2026-12-25-ten-pebbles-split-apart

Question id: `amc_practice_amc10_mock_test_template:c1-981` (AMC 10, level 4, algebra / invariants, no bank figure).

Prompt: "Ten pebbles sit at 0 on a number line. A move picks two pebbles at the same point x and moves one to x-1 and the other to x+1. The moves end with the pebbles at -5, -4, -3, -2, -1, 1, 2, 3, 4, 5. How many moves were made?" Choices A 10 / B 25 / C 45 / **D 55** (correct_index 3) / E 110.

Core trick: each move raises the sum of the squares of the positions by exactly 2, so moves = (total change) / 2.

Contract: `narration.json` + `verify.py` (asserts every number below; it searches every order of play and always gets 55). Variant: seven pebbles at 3 → 0..6 = **14** moves.
Hook pattern: **real-world setup** (assigned; fits: a pile of pebbles on a chalk number line). Sign-off: `SignOff text="See you at the next one!"`.

## Packaging
Title (53 chars): **10 Pebbles, 1 Pile: How Many Splits? | AMC 10 Algebra**. **Thumb hook: "One move each?"** (no word shared with the title).
Pairs considered: (1, chosen) "10 Pebbles, 1 Pile: How Many Splits?" / "One move each?"; (2) "Think 10 Pebbles Need 10 Moves?" / "Any order?";
(3) "10 Pebbles Split, Nobody Saw How" / "Think it's 25?"; (4) "Every Order Takes the Same Moves" / "How many?"; (5) "Count Moves You Can't See" / "Split the pile".
(1) beats (2): it asks the actual question in the title, and the thumb still names the trap (choice A).
Searches it answers: "AMC 10 number line problem", "AMC 10 invariant problem", "sum of squares moves problem".
Thumb design (`<slug>-thumb`, ThumbFrame): chip "AMC 10 Practice"; hook "One move each?" at 96 px, "One" in red #ef4343; figure = the pile of ten at 0 with one pebble leaving left and one leaving right on curved arrows, dashed rings at the ten end points. No 55, no 110, no choices.

## Figure: the pebble line (one helper for every scene)
- Number line: point v at x = 960 + 140·v for v = −5..5 (260 … 1660), line at y = 640, ticks labelled below at y ≈ 700, 48 px, true minus signs.
- Pebbles: circles r = 22, resting on the line. At a point, stack them in two columns: x ± 24, rows at y = 616 − 46·k (k = 0, 1, …). Ten at 0 = 5 rows, top edge y ≈ 410. A single pebble sits centred on its point. Same colour for all pebbles (they are identical); the pair being split turns purple #7b61ff during the hop.
- End state: one pebble on each of −5..−1 and 1..5. Point 0 is EMPTY; show it empty, never fill it. "End" preview = dashed rings at those ten points.
- A move: the two purple pebbles hop at once on arcs, one to v − 1, one to v + 1. Never move one alone, never pass through half-point rests.
- Order for any real animation: split the most crowded point, leftmost on ties. Never show all 55 moves or a move counter before the reveal.
- Where a scene needs the right panel or equation rows, scale the line to spacing 80 px, x = 480 + 80·v (80 … 880), and use x 980 … 1860 for the rows.
- Everything above y ≈ 860. Maths ≥ 48 px.

## Scenes (line numbers from 0)
- **intro**: pile of ten at 0 from frame 0, chalk-style line. Line 0: pile drops a few px and settles. Line 1: two splits at 0, then the dashed end rings appear on "get here". No choices.
- **question** (0–4): full question card at y 90–330 from line 0 (use the bank prompt, with x − 1 and x + 1 in KaTeX), figure below, choices row at y ≈ 780 (neutral). Line 0: highlight "ten pebbles at 0". Line 1: highlight the move sentence; one split at 0 with "x − 1" and "x + 1" labels. Line 2: dashed rings plus the list −5, −4, −3, −2, −1, 1, 2, 3, 4, 5 highlighted; 0 marked "empty". Line 3: highlight the goal. Line 4: name line, nothing new.
- **asked** (0–1): line 0: chip "1 move = one ← and one →" with one split. Line 1: Start picture on the left, End picture on the right, "order: ?" between them.
- **try1**: pause card, `<Countdown seconds={5}>`, question card visible.
- **sol1-hunt** (0–4): small line on the left, two pebbles at 3. Line 0: "find: same change every move". Line 1: they split to 2 and 4. Line 2: rows "before: 3 + 3 = 6", "after: 2 + 4 = 6", stamp "no change". Line 3: heading changes to "square, then add". Line 4: "before: 3² + 3² = 9 + 9 = 18", "after: 2² + 4² = 4 + 16 = 20", "+2" pops at the end.
- **sol1-tiles** (0–6): tile size 60 px. Line 0: two 3 × 3 squares, labelled 9 and 9. Line 1: left one grows to 4 × 4, new tiles green on the words: a column of 3, a row of 3, one corner; "+3 +3 +1 = +7". Line 2: right one loses a row of 3, then the remaining 2 of a column (red, fade to outline), leaving 2 × 2; "−3 −2 = −5". Line 3: "+7 − 5 = +2".
  Line 4: same picture with the side labelled x: "gain: x + x + 1", "loss: x + x − 1", then "(2x + 1) − (2x − 1) = 2" (outline: gained row x, column x, corner 1; the lost row is x and the lost column is x − 1, so 2x − 1). Line 5: chip "every move: +2"; under it "0² + 0² = 0 → (−1)² + 1² = 2". Line 6: "(−3)² = 9 = 3²"; two pebbles at −3 go to −4 and −2: 9 + 9 = 18 → 16 + 4 = 20.
- **sol1-count** (0–3): line 0: pile at 0, "start total: 0". Line 1: end state; arcs join −1 and 1, −2 and 2, … outward, writing 1 + 1 = 2, 4 + 4 = 8, 9 + 9 = 18, 16 + 16 = 32, 25 + 25 = 50 on their words. Line 2: "2 + 8 + 18 + 32 + 50 = 110". Line 3: "110 ÷ 2 = 55 moves", Answer badge, D green, chime at the END. Never add only one side here (1 + 4 + 9 + 16 + 25 = 55 would show the answer early and look like a coincidence).
- **sol2-gate** (0–4): full-size line, end state in place. Gates = dashed vertical bars at half points: x = 960 + 140·(v + ½), i.e. 1590, 1450, 1310, 1170, 1030, from y 380 to 640. "moves here" boxes above points 0..5 at y ≈ 330, empty.
  Line 0: heading "work backwards", arrow from the right end pointing left. Line 1: gate at 1590 draws; a ghost arrow from 4 to 5 passes it. Line 2: ghost pair at 5, a red arrow to a red "6" at x = 1800 (extend the line there). Line 3: ghost at 6 splits further, "farthest point only moves outward". Line 4: red parts fade, box at 5 = 0, one green arrow through the gate, box at 4 = 1.
- **sol2-climb** (0–4): one gate at a time. At each gate, count the pebbles beyond it (glow), then the arrows coming back (purple, from the box on its right), then the arrows going right (green): row "ended past + came back = went right".
  Line 0: gate 1450; arrow directions only. Line 1: 2 + 1 = 3, box at 3. Line 2: gate 1310: 3 + 3 = 6, box at 2. Line 3: gate 1170: 4 + 6 = 10, box at 1. Line 4: gate 1030: 5 + 10 = 15, box at 0. A box fills only on its own spoken number.
- **sol2-total** (0–3): line 0: mirror the boxes to −1..−4: 10, 6, 3, 1 (and 0 at −5). Line 1: "(1 + 3 + 6 + 10) = 20", "20", "15", then "20 + 20 + 15 = 55", badge, chime at END. Line 2: five small dot triangles with 1, 3, 6, 10, 15 dots. Line 3: tip card "Where did the moves happen? → gates. Just the total? → squares".
- **traps** (0–3), one red card at a time: line 0 A: "10 pebbles × 1 = 10", one pebble hopping 0 → 5 in five steps. Line 1 B: "5² = 25", only the pebble at 5 glows. Line 2 C: "10 · 9 ÷ 2 = 45 pairs". Line 3 E: "110 ÷ 2", the 110 struck red, the ÷ 2 green.
- **variant** (0–2): new line with points −1..7, x = 540 + 140·v (400 … 1520), seven pebbles at 3 (stacked in two columns, the top one alone and centred). Line 1: dashed rings on 0..6 (3 included this time). Line 2: goal chip. No choices.
- **try2**: pause card, `<Countdown seconds={5}>`, variant card visible, the pile at 3 outlined.
- **variant-sol** (0–3): line 0: "start: 7 × 3² = 7 × 9 = 63". Line 1: "end: 0 + 1 + 4 + 9 + 16 + 25 + 36 = 91". Line 2: "91 − 63 = 28". Line 3: "28 ÷ 2 = 14 moves", badge, chime at END.
- **recap** (0–2): line 0: one looping split with "+2" each time. Line 1: "moves = total change ÷ change per move". Line 2: `<SignOff start={at('recap', 2, 0.1)} text="See you at the next one!" />`.

## Global rules
- 55 appears only in the neutral choices row before sol1-count line 3; no Answer badge, green D or chime before it.
- Neither "+2" nor the idea of squaring appears before sol1-hunt line 3 (squares) and line 4 (+2).
- 110 as a total only from sol1-count line 2 (choices row aside). 14 only in variant-sol line 3.
- Write negatives with a true minus sign, and squares of negatives with brackets: (−3)², never −3².
- Every number the voice says is on screen at that moment.
- Chapters: The question / Solution 1: a total that climbs by 2 / Solution 2: count at the gates / Common traps / Your turn: a variant / Recap. Put their times at the CHAPTERS line in meta.json.
