# Brief: 2026-12-24-two-medians-mixed

AMC 8-style, question `amc_practice_amc8_mixed_template:c1-198` (difficulty 4). Answer **9** (choice A, index 0). Variant answer **31**.
Prompt (verbatim): "List A has five numbers with median \(10\). List B has five numbers with median \(20\). The two lists are put together into one list of ten numbers. Which of these could NOT be the median of the ten numbers?"
Choices: 9, 10, 15, 18, 20.
Parent: none (NEAR). Hint `2026-12-14-toss-the-smallest` is a different problem (mean, range).

## Global rules
- `narration.json` and `verify.py` are the contract. "L2" = 1-based line in the scene (`at()` is 0-indexed). Stage above y = 860 of 1920x1080.
- Everything here is a fresh drawing: no scene is reused from another video, except the standard pause card, choice row and sign-off card.
- Before the pause (intro, question, asked, try1): no method, no count, no tick on a choice. Pause cards: `Countdown seconds={5}`.
- Choice row in bank order. The tick and the highlight come only on the reveal line. Traps red #ef4343, correct green #21c45d.
- Numbers at least 48 px. A number appears on the line that says it, never earlier. Badge text: "AMC 8-style".

## Scenes
List A = teal number tiles (#0cc281), list B = purple tiles (#7b61ff). Tiles keep their list colour after mixing. No number line and no scale.
- intro: five blank teal and five blank purple tiles slide into one row of ten blanks. No arrow at the middle, no values.
- question: prompt card. L2 row A, third tile shows 10. L3 row B, third tile shows 20, then the row of ten. L5 choice row.
- asked: L1 ring on the third tile of five. L2 ten slots numbered 1 to 10, slots 5 and 6 ringed, a "halfway" mark between.
- sol1-low: L1-L2 row A in order: tiles 1 and 2 tagged "can be < 10", tiles 3 to 5 tagged "10 or more". L3-L4 same for B: tile 3 = 20, tiles 3 to 5 "20 or more".
- sol1-mix: L1 counter 2 + 2 = 4 at most. L2 those tiles drop into slots 1 to 4. L3 slots 5 and 6 light up "10 or more". L4 a floor bar at 10. L6 reveal 9.
- sol2: ten slots. L2 bracket over slots 5 to 10 "10 or more". L3 bracket under slots 1 to 6 "20 or less". L4 slots 5 and 6 lie in both. L5 the 9 chip bounces off the fence.
- variant: two rows of seven blanks, fourth tiles 12 and 30; choices 12, 21, 25, 31. variant-answer: slots 1 to 14, ring 7 and 8 (L1); 3 + 3 = 6 at most above 30 (L2-L3) in slots 9 to 14; L5 reveal 31.
- recap: ten slots, "at or below the target: too few to reach the middle" (AT or below: 10 itself can be the median with only four numbers below it).

## Traps (one mixed row of ten tiles per choice, slots 5 and 6 ringed)
- B 10 (L2-L3): A 10,10,10,10,10; B 0,0,20,20,20. Slots 3 to 7 are all 10. Tempting: B should pull the middle up.
- C 15 (L4-L5): five 10s and five 20s, slots 5 and 6 = 10 and 20. Looks like the only value; the question asks for the impossible one.
- D 18 (L6-L7): A 10,10,10,18,18; B 18,18,20,20,20. Slots 4 to 7 are all 18.
- E 20 (L8-L9): A 10,10,10,20,20; B five 20s. Slots 5 and 6 = 20.

## Must not be on screen early
9 as the answer before sol1-mix L6. Floor or ceiling before the pause. The 31 chip stays neutral until variant-answer L5.

## Thumb
Hook: "Which Can't Happen?" Figure: five teal and five purple tiles, 10 and 20 on the two middle tiles, all falling into one row with "?". No 9, no other values.
