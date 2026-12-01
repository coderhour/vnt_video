# Build brief: 2026-12-01-chairs-beside-someone

AMC 10-style explainer (app-first, no full render: meta.json has `"mp4": "pending"`), question
`amc_practice_amc10_counting_template:c5-067` (difficulty 5). Answer **65** (choice C, index 2).
Variant: 10 chairs, choose 4: answer **13** (not a main-question choice).
`narration.json` (59 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, list
every reworded line). Line numbers below are 1-based within each scene (`at()` is 0-indexed). Coordinates are px on
1920x1080 (y down). Stage above y ~ 860. `caption_digits: true`.

Bank prompt (verbatim on the question card): "Fifteen chairs stand in a row. In how many ways can \(6\) of the chairs be
chosen for people to sit in so that every empty chair is next to at least one chosen chair?" Choices A-E: 5, 35, 65, 95, 266.

Hook pattern: **surprise** (as assigned): 18 chairs, 6 people, every empty chair beside someone: exactly ONE way
(verify.py: `brute(18, 6) == 1`). The intro shows the 18-chair row but NOT the one valid seating (that is revealed in
Solution 2, full L3). Full question card + chips up on question L1 (~6 s).
Related earlier videos (not duplicates): `2026-11-16-friends-sit-together`, `2026-11-15-kids-next-to-adults`. This one's
trick is "empty blocks with size limits" + "start full, take away" (stars and bars minus bad cases).
Sign-off: `<SignOff start={at(recap, 2, 0.1)} text="See you at the next one!" />`.

## Global rules
- Never show 65 or a check on C before cases L13. Chime at the END of cases L13, full L11 (softer, "65 again") and
  variant-answer L5. Never show 13 before variant-answer L5; variant/try2 show only the variant question (no choices).
- Shown == said: every spoken number is on screen when said (18, 6, 1, 15, 9, 7, 5, 2, 0, 3, 10, 8, 30, 20, 65, 12, 84,
  14, 35, 95, 266, 4, 13 ...).
- Colours: chosen chair = primary green `#0cc281` filled rounded square with a small white person glyph (circle head +
  rounded body); empty chair = white with grey `#9aa0a6` outline; a "lonely" empty chair (breaks the rule) = red
  `#ef4343` outline + red fill 15% + small red "!" ; block brackets = secondary `#7b61ff` (inside blocks) and amber
  `#f5a524` (end blocks); "removed" chair (Solution 2) = dashed grey ghost with a red minus; correct `#21c45d`.
- `\dfrac` / `\binom` at >= 56 px (C(5,2) shown as `\binom{5}{2}` or "5C2"; use `\binom`).

## Shared figure A: the 15-chair row
Chair i (i = 1..15) centre x = 120 + 120*(i-1) (1 -> 120, 15 -> 1800), y = 330, chair = rounded square 96x96.
Small chair numbers are NOT drawn (they'd add numbers nobody says). Block brackets: a purple/amber curly bracket under
the empty chairs of a block at y = 410, with the block size (0/1/2) in 52 px under it at y = 470. A size-0 block = a
small purple tick mark between the two adjacent chosen chairs with "0" under it.

## Shared figure B: 18-chair row (intro, Solution 2)
Chair i (1..18) centre x = 105 + 100*(i-1) (105..1805), y = 330, chair 84x84.
The one full seating: chosen chairs 2, 5, 8, 11, 14, 17 (E C E E C E E C E E C E E C E E C E).

## Shared figure C: block slots (cases, Solution 2, variant)
Seven slot boxes in a row standing for the blocks: end slots (amber, cap label "max 1") at x = 260 and 1660, five
inside slots (purple, cap label "max 2") at x = 493, 727, 960, 1193, 1427; slot = 150x120 rounded box at y = 600, holding its size as a 64 px number (or for Solution 2, up to 2 chair
icons per slot). Small green chosen-chair icons (48 px) sit in the 6 seams between slots (x midway), so the slots
read as "blocks between chosen chairs".

## Scenes

### intro (chapter "The question" at 0:00), 2 lines
Frame 0: Figure B, all 18 chairs empty, label "18 chairs" at (960, 200) and six green person tokens in a tray at
(960, 560) labelled "6 people". L1: a soft rule chip "every empty chair beside someone" at (960, 680).
L2: a big stamp "exactly 1 way" (green, scale-in) at (960, 790). Do NOT place the tokens on chairs (no seating shown).

### question, 5 lines
Figure A (15 chairs, all empty) shrinks to y 150 (64 px chairs, x = 120 + 120*(i-1) still fits). Question card at
(960, 450), chips A-E at y 760. L1: highlight "Fifteen chairs". L2: highlight "6 of the chairs be chosen". L3: highlight
"every empty chair is next to at least one chosen chair". L4-L5: chips A, B, C then D, E pulse in turn.

### asked, 3 lines
Figure A back at y 330. L1 ("Hi, I'm Vantee."): nothing new. L2: chairs 1, 4, 7, 10, 12, 15 turn green (chosen) one by
one, tags "6 chosen" and "9 empty" at (700, 560) and (1220, 560). L3: each empty chair gets a small green arrow to its
chosen neighbour (all valid: this seating is good, green check at (960, 680)). Then reset and show a BAD seating, chosen
3, 5, 7, 9, 12, 14: chair 1 turns red with "!" and label "nobody beside it" at (200, 470); red X.

### try1 (pause, hold 5)
Question card + chips + `<Countdown seconds={5}>`.

### blocks (chapter "Solution 1: blocks of empty chairs"), 7 lines
Seating on Figure A: chosen 2, 5, 7, 10, 12, 15 (E C E E C E C E E C E C E E C; valid, blocks 1,2,1,2,1,2,0).
L1: the empty chairs get a faint tint grouping them.
L2: brackets draw under the 7 blocks, left to right: end blocks amber (left: chair 1; right: the size-0 block after
chair 15, drawn as a tick at x = 1860), inside blocks purple. Counter "7 blocks = 2 ends + 5 inside" at (960, 560).
L3: zoom/highlight the inside block chairs 3-4: arrows chair 3 -> chair 2 and chair 4 -> chair 5. Label "inside: up to 2".
L4: a separate mini-row at y 640 (x 660..1260, 96 px chairs, pitch 120): C E E E C. The middle E turns red with "!".
Label "3: middle chair is lonely".
L5: mini-row replaced by: E E C (left end). The outer E turns red "!"; label "end: up to 1".
L6: mini-row replaced by "C C" (two chosen side by side) with a purple tick and "0" between them. Label "0 is fine".
L7: the size labels under the 7 brackets on Figure A appear: 1 2 1 2 1 2 0 -> collapse into Figure C slots with these
numbers (the row is set by the sizes). Keep the caps "max 1" / "max 2" on the slots for the rest of Solution 1.

### cases, 13 lines
Figure C at y 600 (slots), with the sum check "total = 9" at (960, 780). A case tracker at top (y 120): three pills
"Case 1: both ends chosen", "Case 2: one end empty", "Case 3: both ends empty", the active one filled.
L1: tracker appears. L2: case 1 pill fills; both end slots show 0 (amber, greyed); inside slots fill 2,2,2,2,2 ghosted.
"9" chip at (960, 780). L3: "5 x 2 = 10" row at (800, 240), then "10 - 9 = 1 short" under it at (800, 320).
L4: one inside slot drops to 1 and slides through the 5 inside slots (stepping slot to slot, ghosts + x5 counter);
result "5 ways". A running ledger sits at top-right (x 1560-1880, y 200-460; never near the captions):
"Case 1: 5".
L5: case 2 pill; left end slot -> 1 (then a "x2" badge: "left or right" with the right end flashing 1 too).
L6: "inside: 8 = 10 - 2" row.
L7: two sub-panels: "one block 0" -> a 0 stepping through 5 slots, "5"; then "two blocks 1" -> `\binom{5}{2} = 10`, with
two example slot fills shown (e.g. 1,2,1,2,2 and 2,2,1,1,2).
L8: "(5 + 10) x 2 = 30" row; ledger "Case 2: 30".
L9: case 3 pill; both end slots 1; "inside: 7 = 10 - 3".
L10: "three 1s": `\binom{5}{3} = 10` with example 1,1,2,1,2.
L11: "a 0 and a 1": "5 x 4 = 20" (5 places for the 0, then 4 left for the 1), example 0,2,1,2,2; "10 + 20 = 30"; ledger
"Case 3: 30".
L12: a slot showing "-3" with red X: "a block holds only 2".
L13: ledger sum "5 + 30 + 30 = 65", chip C lights green + check; chime at END of line.

### full (chapter "Solution 2: start full, take away"), 12 lines
L1: Figure B (18 chairs) returns, all empty. L2: Figure C slots fill to max with chair icons: ends 1 each, inside 2 each;
"1 + 2+2+2+2+2 + 1 = 12" row at (960, 780).
L3: the full seating lands on Figure B: chairs 2, 5, 8, 11, 14, 17 turn green; "12 + 6 = 18"; stamp "only 1 way"
(callback to the intro).
L4: "18 - 15 = 3": three empty chair icons lift out of slots (example: one from slot 2, two from slot 4) and fade, to
show "remove 3".
L5: stars and bars strip at y 640: 3 stars and 6 bars, bars mark the 7 blocks ("| " drawn as purple bars, stars red
minus-chairs). Example strip: `| * | | * * | | |`
(one removed from block 2, two from block 4: a legal removal, matching L4's lifted chairs - use blocks 2 and 4 there too).
L6: "9 spots, choose 3": `\binom{9}{3} = 84`.
L7: left end slot (holds 1) shows "-2" in red.
L8: "left end loses 2, then 1 more from any of 7 blocks: 7" (a third star steps through the 7 slots, x7 counter; the
step onto the left end itself is allowed: it is still bad).
L9: right end too: "7 + 7 = 14".
L10: an inside slot shows "-3" red: "5 bad" (one per inside slot, stepping 5 slots). Small note "no overlap (needs 4+
chairs)" is NOT said: don't show it.
L11: "84 - 14 - 5 = 65"; chip C green; soft chime at END.
L12: tip card: "Every block has a limit? Start full, count what you remove."

### traps (chapter "Common traps"), 5 lines
Five trap cards (red header, the wrong choice big) in a row or 2+3 grid, each appearing on its line; C stays green.
L1: card "A: 5 = case 1 only" (sum shown: 5). L2: "B: 35 = 5 + 30" (case 3 missing; ghosted "+ 30" struck).
L3: "D: 95 = 5 + 30 + 2 x 30" (the "2 x" circled red; note "both ends empty: 1 choice, not 2").
L4: "E: 266 = end block allowed 2"; L5: mini-row E E C at the left end with the outer E red "!".
(266 = count when every block, ends included, may hold 0-2: verify.py `brute(15, 6, end_cap=2)`.)

### variant (chapter "Your turn: ten chairs"), 2 lines
10-chair row: chair i centre x = 285 + 150*(i-1) (285..1635), y = 330, 110 px. All empty. Card: "10 chairs, choose 4,
every empty chair next to a chosen chair. How many ways?" at (960, 600). No choices.

### try2 (pause, hold 5)
Variant card + `<Countdown seconds={5}>`.

### variant-answer (chapter "Ten chairs: the answer"), 5 lines
L1: Figure C variant: 5 slots (ends amber max 1 at x 400 and 1520, inside purple max 2 at x 680, 960, 1240), 4 green
chosen icons in the seams. L2: slots fill full: "1 + 3 x 2 + 1 = 8", "8 + 4 = 12 chairs"; optionally the full
12-chair seating E C E E C E E C E E C E (chosen 2, 5, 8, 11). L3: "12 - 10 = 2: remove 2".
L4: strip "* * | | | |" style: 2 stars 4 bars; `\binom{6}{2} = 15`. L5: two end slots each show "-2" red: "2 bad";
"15 - 2 = 13"; green "13" badge; chime at END.

### recap (chapter "Recap"), 3 lines
L1: Figure C (15-chair version) with caps "max 1 | max 2 x5 | max 1" and the line "seating rule -> block limits".
L2: two tiles side by side: "cases: 5 + 30 + 30" and "start full: 84 - 14 - 5". L3: SignOff "See you at the next one!".

## Thumb (`<slug>-thumb`, ThumbFrame)
Chip "AMC 10 Practice". Hook (96 px): **"Every Seat Covered?"** (shares no word with the title: title says "Chairs"/
"Way"/"How Many"). Figure: a big row of 15 chairs (Figure A scaled up, ~110 px chairs) with the 6 chosen chairs green
(chosen 2, 5, 7, 10, 12, 15 from the blocks scene) and small arrows from empty chairs to their neighbours; one empty
chair at the far left drawn with a red "?" (not "!": it is a question, not a broken seating). No 65, no choices.
