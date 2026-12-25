# Builder brief: 2026-12-25-dodge-the-equal-steps

Question: `amc_practice_amc10_counting_template:c1-629` (AMC 10, level 4)
Prompt: What is the fewest numbers you must choose from 1, 2, 3, ..., 10 to be sure that three of the chosen numbers form an arithmetic sequence?
Choices: A 4, B 5, C 6, D 7, E 8. Core trick: largest set with no three in equal steps (5: 1, 2, 4, 5, 10), then add one.

Answer: 6 (choice C). Variant (1 to 8) answer: 5. Hook pattern: real-world setup (ten numbered tickets), as assigned. Sign-off: "Keep that pencil moving!"

**Title + thumb pairs considered**
1. "10 Tickets: When Are Equal Steps Forced? | AMC 10 Counting" + "Think it's 8?" (CHOSEN)
2. "Arithmetic Sequence You Can't Avoid | AMC 10 Pigeonhole" + "Think it's 8?"
3. "Dodge the Equal Steps, 1 to 10 | AMC 10 Counting" + "How many are safe?"
4. "Pick From 1 to 10: Trio Trouble! | AMC 10 Counting" + "Equal steps?"
5. "Six Tickets Look Safe. Are They? | AMC 10 Counting" + "Spot the trio" (rejected: gives the answer away)
Pair 1 beats pair 2: a concrete picture and a number come first; "arithmetic sequence" and "pigeonhole principle" are in the description for search.

## Global rules
- Never show 6 as the answer (tick, badge, "5 + 1") before sol1-table L8. The 6 on choice C stays as plain as the other choices until then. Tile 6 in the row is fine.
- Never show the set 1, 2, 4, 5, 10 before sol1-build builds it. No example trio in the intro or question scenes except a plain "?".
- Never show 5 as the variant answer before variant-sol L3.
- "ten trios", "six are left" in sol1-table L0 count trios: label them "10 trios", "6 left" with the word, so 6 does not read as the answer.
- Colours all video: chosen tile = green #0cc281; blocked tile = light grey with a small red #ef4343 cross; the equal-step trio that causes the block = purple #7b61ff arcs. Gap chips = orange outline. A block total = purple bracket.
- A trio is always drawn as two arcs of the SAME width above the tiles (first to middle, middle to last), each labelled with its step ("+3"). Never draw arcs of different widths for a trio. When two trios appear on one line, draw them one after the other, fading the first.
- "Blocked" means it completes a trio with the green tiles only.
- Captions use digits (`caption_digits` + the `captions` map in narration.json). Do not edit the spoken lines.
- Stage above y = 860. Text and maths >= 48 px.

## Shared coordinates (1920x1080, y down)
- Row of 10: tile n (1..10) x centre = 285 + 150*(n-1), 120 x 120, y centre = 560, number 64 px. Arcs rise from tile tops (y = 500), height proportional to width: 40 + 0.35*width, so the widest used arc (4 steps, 600 px) peaks at y about 250.
- Halves: same row, dashed vertical cut at x = 960 (midway between tiles 5 and 6). Low half label over x 585, high half label over x 1335, both at y = 700.
- Table (sol1-table): the row moves up to y centre = 330, scale 0.8 about x = 960; arcs above it. Six case cards in a 3 x 2 grid below, each 520 x 130, top-left x = 150, 700, 1250; y = 520, 680. Only one case is worked on the big row at a time.
- Gap figure: numbers sit at true positions on a number line, x = 285 + 150*(n-1), y = 560; a gap chip sits midway between two chosen neighbours at y = 660. Gap rows (sol2-count) are separate strips of cells 90 x 90, equal cells, one digit each, brackets above and below.

## Scenes
**intro** (about 7 s; <= 8 s): ten ticket tiles from frame 0, the full row, all neutral.
L0 tiles bob once left to right. L1 three blank ticket outlines with "?" and two equal arcs above them, label "equal steps". No numbers on them.

**question**: full question card by about 8 s, row of ten small tiles, choice row A 4, B 5, C 6, D 7, E 8.
L0 row lights. L1 highlight "fewest", then "to be sure", then "arithmetic sequence". L2 pulse the five choices in turn, same colour. L3 name line, nothing new.

**asked**: row of 10.
L0 tiles 2, 5, 8 light; arcs 2 to 5 and 5 to 8, each "+3"; label "arithmetic sequence = equal steps". L1 tiles 4 and 7 also light softly (chosen, in between), the trio stays; small tag "any order". L2 "a lucky choice" crossed, "EVERY choice" boxed; the word "equal-step trio" appears under the arcs.

**try1**: pause card, `<Countdown seconds={5}>`, question still visible.

**sol1-build** (chapter Solution 1: Cut the Row in Half): row of 10 neutral; right-hand counter "dodging: n" from L1.
L0 header "Goal: no equal-step trio". L1 tiles 1, 2 green; arcs 1-2-3 (+1); tile 3 blocked. L2 tiles 4, 5 green. L3 arcs 4-5-6 (+1), tile 6 blocked; then arcs 1-4-7 (+3), tile 7 blocked. L4 arcs 2-5-8 (+3), tile 8 blocked; then 1-5-9 (+4), tile 9 blocked. L5 tile 10 green; counter 5; "1, 2, 4, 5, 10 dodges"; "5 is not enough".

**sol1-halves**: row reset to neutral, cut line drops.
L0 the cut and the two half labels. L1 low half: "5? no" then four empty slots. L2 tile 3 pulses, four mini rows flash one by one, each a four-number pick that keeps 3 with its trio underlined: 1 2 3 4 (1 2 3), 1 2 3 5 (1 2 3), 1 3 4 5 (3 4 5), 2 3 4 5 (3 4 5). Then 1, 2, 4, 5 green. L3 tiles 6, 7, 8, 9 get blocked in turn (small cause tags 4-5-6, 1-4-7, 2-5-8, 1-5-9); 10 alone stays open; "need 2 more". L4 the row flips about the cut: 10, 9, 7, 6 green with 5, 4, 3, 2 blocked and only 1 open; tag "4 + 2 fails, 2 + 4 fails"; then "3 + 3".

**sol1-table**: L0 list the ten low trios as chips: 123, 124, 125, 134, 135, 145, 234, 235, 245, 345 (written with commas). Cross 1,2,3 / 1,3,5 / 2,3,4 / 3,4,5. The other six become the case cards. Tag "need three from the high half".
On L1 to L7 the case trio is green on the big row, its blocked tiles grey, the remaining high tiles outlined; a red cross lands on the case card at the end of its last line. Causes to flash:
- L1 1, 4, 5: 6 (4,5,6), 7 (1,4,7), 9 (1,5,9). Left 8, 10 = "only 2".
- L2 1, 2, 4: 6 (2,4,6), 7 (1,4,7). Left 8, 9, 10, arcs +1.
- L3 1, 2, 5: 8 (2,5,8), 9 (1,5,9). Left 6, 7, 10; arcs 2-6-10, +4.
- L4 2, 3, 5: 7 (3,5,7), 8 (2,5,8). Left 6, 9, 10; arcs 3-6-9, +3.
- L5 2, 4, 5: 6 (2,4,6 and 4,5,6), 8 (2,5,8). Left 7, 9, 10; arcs 5-7-9, +2.
- L6 1, 3, 4: 7 (1,4,7). Left 6, 8, 9, 10. Then 6 green: 8 lost (4,6,8, +2), 9 lost (3,6,9, +3).
- L7 only 10 can join 6: "only 2". Then 6 off: 8, 9, 10, arcs +1.
L8 all six cards crossed; "5 can dodge, 6 never can", tick on choice C, badge 6 (chime at the END of the line).

**sol2-gaps** (chapter Solution 2: Look at the Gaps): gap figure on the number line.
L0 five neutral dots drop in order with empty gap chips. L1 the numbers 1, 2, 4, 5, 10 and chips 1, 2, 1, 5 (chip widths follow the real distance). L2 inset: two touching chips "d, d" with equal arcs, "touching gaps must differ". L3 new set 1, 3, 4, 7 with chips 2, 1, 3. L4 purple bracket over chips 2 and 1 "2 + 1 = 3", bracket over chip 3 "3"; arcs 1-4-7 (+3).

**sol2-count**: L0 six dots, five empty chips; "gaps add to at most 10 - 1 = 9". L1 strip of five cells with 1s dropping in cells 1, 3, 5; "1, 1 touching" crossed. L2 strip 1 _ 1 _ 1; "9 - 3 = 6 left for two gaps, each 2 or more". L3 list the possible rows with both brackets:
  1 2 1 2 1 (1+2 = 1+2); 1 3 1 3 1 (1+3 = 1+3); 1 2 1 3 1 (2+1 = 3); 1 3 1 2 1 (3 = 1+2); 1 2 1 4 1 (1+2+1 = 4); 1 4 1 2 1 (4 = 1+2+1).
  The voice's example is the row 1 2 1 4 1: enlarge it.
L4 "9 - 2 = 7 left for three gaps, each 2 or more": 2, 2, 2 or 2, 2, 3. L5 strip 2 1 2 1 2, brackets 2+1 and 2+1. L6 all twelve rows with a 3, 3 columns x 4, the 3 and its touching 1-2 block bracketed: 12123, 12132, 12312, 12321, 13212, 21213, 21231, 21312, 21321, 23121, 31212, 32121 (write them as separated cells, not as five-digit numbers). L7 two cards: "one 1: 9 - 1 = 8 = 2 + 2 + 2 + 2, some 2s touch", "no 1s: at least 5 x 2 = 10 > 9". L8 badge 6 (chime at END). L9 two small "pick this when" cards: "Halves: see every case" / "Gaps: test a set".

**traps** (chapter Common traps): five-choice row on top, C keeps its green tick.
L0 A: tiles 1, 2, 4, 5, "4 can dodge". L1 B: tiles 1, 2, 4, 5, 10, "5 dodge, 5 + 1 = 6". L2 D: tiles 1, 2, 4, 5, 9, 10, "6 + 1 = 7" struck; arcs 1-5-9 (+4) appear on "one, five, nine". L3 E: tiles 1, 2, 4, 5, 7, 8, 10, "7 + 1 = 8" struck; tag "no three in a row", then arcs 1-4-7 (+3) as the missed trio.

**variant** (chapter Your turn: a variant): row of 8, x centre = 435 + 150*(n-1). L0 the row, L1 the question card "Choose from 1 to 8. Fewest to be sure of an equal-step trio?"
**try2**: pause card, `<Countdown seconds={5}>`, variant still visible.
**variant-sol**: L0 tiles 1, 2, 4, 5 green, chips 1, 2, 1. L1 five dots, four empty chips, "at most 8 - 1 = 7"; "at most two 1s". L2 rows with brackets: 1 2 1 2, 2 1 2 1 (1+2 = 1+2 or 2+1 = 2+1), then 1 2 1 3, 1 2 3 1, 1 3 1 2, 1 3 2 1, 2 1 3 1, 3 1 2 1 (the 3 matches its touching 1-2 block). L3 "one 1: 7 - 1 = 6 = 2 + 2 + 2, 2s touch"; "no 1s: 4 x 2 = 8 > 7"; then "4 + 1 = 5" badge (chime at END).

**recap** (chapter Recap): L0 three steps "1. biggest set that dodges  2. prove no bigger one can  3. add 1". L1 the 1, 3, 4, 7 gap figure with 2 + 1 = 3 bracketed. L2 `<SignOff start={at('recap', 2, 0.1)} text="Keep that pencil moving!" />`.

## Thumb
Chip "AMC 10 Practice". Hook "Think it's 8?" with "8" in red. Figure: ONE row of the 10 ticket tiles across the lower half (1280x720: x centre = 100 + 120*i, 104 x 104, y centre = 540); tiles 1, 4, 7 purple with two big equal arcs 1 to 4 and 4 to 7. Other tiles neutral. No green set, no 6 emphasised, no choice row.
