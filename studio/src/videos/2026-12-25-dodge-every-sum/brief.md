# Builder brief: 2026-12-25-dodge-every-sum

Question `amc_practice_amc10_counting_template:c1-623` (AMC 10, level 4, no bank figure). On-screen text, exact:
"What is the fewest numbers you must choose from 1, 2, 3, ..., 15 to be sure that three different chosen numbers a, b, c satisfy a + b = c?"
Choices A 8, **B 9 (correct)**, C 10, D 11, E 16. Variant (1 to 20): **12**.
Core trick: largest set in which no two members add to a third (8 through 15), then add one.
Hook pattern: surprise (as assigned). APP-FIRST: `"mp4": "pending"`, do NOT render video.mp4. 57 narration lines. `verify.py` asserts every number below.

**Title + thumb pairs considered**
1. "1 to 15: Can You Dodge a + b = c? | AMC 10 Counting" + "1 + 2 = Caught!" (CHOSEN)
2. "15 Numbers: When Is a + b = c Forced? | AMC 10 Counting" + "Think it's 8?"
3. "Hold 8 Numbers, Dodge Every Sum? | AMC 10 Pigeonhole" + "One more?"
4. "Which Numbers Never Add Up? | AMC 10 Counting" + "Big or small?"
5. "Two Numbers Make a Third: Escape! | AMC 10 Counting" + "Stuck at 3?"
Pair 1 beats pair 2: the thumb shows the rule in one glance, and it stays away from 8, which sits one step from the answer.

## Global rules
- Never mark 9 as the answer (no tick on B, no "8 + 1") before sol1-any L4. The tile numbered 9 is an ordinary tile. "Eight can dodge" appears from sol1-dodge L5, "nothing longer can" only from sol1-any L4.
- Never show 12 as the variant answer before variant-sol L5; "11 numbers" only from variant-sol L2.
- Chosen number = filled green tile #0cc281 with white digits. Not chosen = white tile, grey outline. Copy (slide) = purple disc #7b61ff. Caught sum = red #ef4343 outline on its tiles plus a "caught" label; colour is never the only cue.
- A sum is drawn as a row "8 + 9 = 17" and, on the tile row, as rings on the tiles it uses. No nested arcs over the row (seven of them tangle).
- 5 + 5 = 10 is never "caught": the numbers must be different.
- "Box" = a rounded outline holding a pair; say "pair" / "box" on screen as in the voice.
- Stage above y = 860, digits and maths >= 48 px.

## Shared coordinates (1920x1080, y down)
- Row of 15: tile i (1..15) centre x = 176 + 112*(i - 1) (176 to 1744), 100 x 100, centre y = 440.
- Copy track under it (sol2): same x, centre y = 600, 15 faint slots; copy discs diameter 88.
- Seven boxes (sol1): box j (0..6) centre x = 240 + 240*j (240 to 1680), 220 x 120, centre y = 620; the two number slots at centre x -52 and +52, 96 px wide.
- Row of 20 (variant): tile i centre x = 124 + 88*(i - 1) (124 to 1796), 80 x 80, centre y = 440, digits 48 px; copy track centre y = 580, discs diameter 72.
- Equation row / counters: centre y = 760. Titles: y = 200 to 300.

## Scenes
**intro** (<= 8 s): 15-row on screen from frame 0, none chosen. L0 tiles 1, 2, 3 turn green, then red rings, row "1 + 2 = 3", "caught". L1 they clear; many tiles flicker as plain grey "?" (all 15 the same), text "How many can escape?". Do not pick out 8 to 15 here.

**question**: full card up by about 8 s with the choice row A 8, B 9, C 10, D 11, E 16. L0 highlight "1, 2, 3, ..., 15". L1 highlight "fewest", "to be sure", "three different", "a + b = c" as spoken. L2 pulse the five choices in turn, same colour. L3 nothing new.

**asked**: 15-row. L0 tiles 3, 5, 8 green, row "3 + 5 = 8". L1 row "5 + 5 = 10" struck through with "same number twice". L2 left: 1, 2, 3 with "bad luck"; right: "EVERY choice gets caught" boxed.

**try1**: pause card, `<Countdown seconds={5}>`, question visible.

**sol1-dodge** (chapter Solution 1: Dodge, Then Pair Up): 15-row.
L0 title "Worst case: dodge every sum". L1 tiles 1 and 2 green, a red cross on 3, "1 + 2 = 3"; then clear. L2 tiles turn green one by one 15, 14, 13, ... 8, timed to finish on "eight". L3 rings on 8 and 9, row "8 + 9 = 17". L4 a marker for 17 lands off the right end of the row (x = 1850, beside tile 15, label "17 > 15"), text "every other pair adds to more". L5 counter "8 numbers dodge", then "8 is not enough".

**sol1-odds**: L0 tiles switch to 1, 3, 5, 7, 9, 11, 13, 15; row "odd + odd = even"; counter "8 numbers". L1 tiles clear; text "Any 9 numbers?" (a question, no tick).

**sol1-pairs**: L0 tile 15 green with a "biggest" tag; the other 14 stay white; heading "pairs that add to 15". L1 the tiles fly into the seven boxes: (1,14) (2,13) (3,12) (4,11) (5,10) (6,9) (7,8), left to right. L2 counter "7 pairs", beside it 8 green tokens waiting. L3 tokens fill slots 8, 9, 10, 11, 12, 13, 14 (one per box, label "for example"), then the eighth, 3, lands in box (3,12): red ring, row "3 + 12 = 15", "caught". Note line: "8 numbers > 7 pairs".

**sol1-any**: L0 "biggest" tag moves to 14 (15 greyed out, not chosen); heading "pairs that add to 14". L1 boxes (1,13) (2,12) (3,11) (4,10) (5,9) (6,8) and a single-slot box (7), note "7 + 7 needs two 7s". L2 tokens fill 13, 12, 11, 10, 9, 8 and 7, then the eighth, 3, lands in (3,11): "3 + 11 = 14", "caught". L3 small table "biggest 15: 7 boxes, 14: 7, 13: 6, 12: 6, 11: 5" with "always 7 or fewer". L4 rows "8 can dodge" and "any 9 are caught", then answer badge on choice B (chime at the END of the line).

**sol2-slide** (chapter Solution 2: The Slide): 15-row plus copy track.
L0 tiles 7 to 15 green. L1 tile 7 lifts up to y = 300 with tag "smallest: 7"; counter "8 left". L2 purple copies appear on 8 to 15 and all slide left by exactly 7 tiles together into the copy track at 1 to 8, label "- 7". L3 column 8 glows: green tile above, purple disc below, a thin link from the disc back to tile 15. L4 rows "15 - 7 = 8", then "7 + 8 = 15".

**sol2-why**: general picture, no specific set: 15 numbered empty spots and plain counters, 8 green "chosen", 8 purple "copies".
L0 counter "8 + 8 = 16 markers". L1 the left end of the track marked "1 or higher", row "bigger - smallest >= 1". L2 markers drop onto the spots, 15 fill up and the 16th must double up on one; "16 > 15". Label the picture "at best, one each". L3 green+green on one spot crossed out, purple+purple crossed out, green+purple ticked. L4 row "chosen = bigger chosen - smallest". L5 row becomes "smallest + chosen = bigger chosen", "9 are always caught". L6 two cards: "Pairs: see which numbers clash" / "Slide: no leftover middle number".

**traps** (chapter Common traps): five-choice row on top, B green with a tick throughout, one card per choice.
L0 A: tiles 8 to 15, "8 can dodge", "+ 1". L1 C: tiles 7 to 15, "9 numbers, + 1 = 10". L2 red rings on 7, 8, 15, "7 + 8 = 15". L3 D: tiles 6 to 15, "10 numbers, + 1 = 11", red rings on 6, 7, 13, "6 + 7 = 13". L4 E: the full row, "only 15 numbers", 16 struck out.

**variant** (chapter Your turn: a variant): 20-row, card "Choose from 1 to 20. Fewest to be sure that a + b = c for three different chosen numbers?" 20 pops on L0, "fewest" on L1, "three different" on L2.
**try2**: pause card, `<Countdown seconds={5}>`, variant visible.
**variant-sol**: L0 tiles 20 down to 11 green, "10 numbers". L1 tile 10 turns green, "10 + 11 = 21", "21 > 20"; small note "10 + 10 = 20 uses 10 twice: doesn't count". L2 "11 numbers dodge" (small extra note, on screen only here: "9 too? 9 + 10 = 19, caught"). L3 heading "any 12"; clear the tiles, one counter aside "smallest", 11 green + 11 purple counters. L4 "11 + 11 = 22 > 20". L5 "11 + 1 = 12" (chime at END).

**recap** (chapter Recap): L0 steps "1. longest dodge  2. prove it's the limit  3. add 1". L1 the seven filled boxes with the eighth token doubling up. L2 `<SignOff start={at('recap', 2, 0.1)} text="Keep that pencil moving!" />`.

## Thumb
Chip "AMC 10 Practice". Hook "1 + 2 = Caught!" with "Caught!" in red. Figure: big tiles 1, 2, 3 in green with red rings in front of a faded row of the white tiles 4 to 15. No choice row, no 8 or 9 picked out.
