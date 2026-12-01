# Build brief: 2026-11-30-odd-even-dominoes

AMC 10-style explainer (app-first, no full render: meta.json has `"mp4": "pending"`), question
`amc_practice_amc10_counting_template:c3-012` (difficulty 5). Answer **63** (choice D, index 3).
Variant: same rules on 1-10: answer **26** (not a main-question choice).
`narration.json` (59 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, list
every reworded line). Line numbers below are 1-based within each scene (`at()` is 0-indexed). Coordinates are px on
1920x1080 (y down). Stage above y ~ 860. `caption_digits: true`.

Bank prompt (verbatim on the question card): "How many subsets of \(\{1, 2, 3, \ldots, 12\}\) contain no two consecutive
integers and have the same number of odd integers as even integers? (The empty set counts.)" Choices A-E: 58, 61, 62, 63, 68.

Hook pattern: **surprise** (as assigned): "Six numbers from 1 to 12, no neighbors, three odd, three even: exactly ONE
way" (true: only {1,3,5,8,10,12}, verify.py). Do NOT show that set in the intro (it is revealed in cases L5).
Full question card + choice chips up on question L1 (~6-7 s).
Related earlier videos (not duplicates): `2026-11-17-subsets-no-neighbors` (Fibonacci count, no parity),
`2026-11-30-no-neighbor-even-sums` (squeeze trick). This one's trick is dominoes + "no E right before O".

## Global rules
- Never show 63 or a check on D before two-each L10. Chime at the END of two-each L10, glue L7 (softer, "36 again")
  and variant-answer L7. Never show 26 before variant-answer L7; variant/try2 show only the variant question (no choices).
- Pre-pause scenes (intro..try1) show only number tiles (no dominoes, no O/E marks).
- Shown == said: every spoken number is on screen when said (12, 6, 3, 2, 7, 1, 0, 5, 30, 25, 15, 4, 10, 20, 36, 63,
  90, 60, 54, 58, 61, 62, 68, 16, 9, 26). The "perfect squares" pattern is NOT in the script: don't show it.
- Colours: odd numbers / O marks = secondary `#7b61ff`; even numbers / E marks = amber `#f5a524`; blank mark = light
  grey dashed box; banned "E→O" = red `#ef4343` bar/arrow; correct `#21c45d`; picked tiles get a solid fill in their colour.
- Letter marks are drawn as rounded 84x84 cards with a 56 px bold "O" / "E" (never use the digit 0 for O: Nunito "O" is
  rounder; add a small "odd"/"even" legend at top right in every scene that has marks).
- Fractions with `\dfrac`, >= 56 px.

## Shared figure A: number tiles (pre-pause)
Tiles 1-12 in one row, tile n centre x = 180 + 141*(n-1) (1 -> 180, 12 -> 1731), y = 330, tile 110x110, numbers 56 px.
Plain white tiles, grey outline, no parity colour yet.

## Shared figure B: dominoes (Solution 1 on)
Six dominoes, domino i (i = 1..6) centre x = 260 + 280*(i-1) (260, 540, 820, 1100, 1380, 1660), y = 300.
Each domino = rounded frame 220x116 holding two tiles 100x100: odd tile (2i-1) at cx-55, even tile (2i) at cx+55,
numbers 56 px, odd tile tinted purple 15%, even tile amber 15%. 60 px gap between dominoes (so E of domino i and O of
domino i+1 sit visibly close: that IS the clash; good, not misleading).
Mark row: one 84x84 mark card under each domino at (cx, 470).
When a scene needs the gaps for blanks, use Figure C instead.

## Shared figure C: letter strings + gaps (two-each, glue, variant-answer)
A letter string = letter cards 84x84 at pitch 110; gap slots = small grey carets/rounded slots 40 wide drawn in the
spaces before, between and after letters (5 gaps for 4 letters). A blank dropped into a gap = a grey dashed card
sliding down into that slot (the string then re-spaces to 6 cards).

## Scenes

### intro (chapter "The question" at 0:00), 2 lines
Frame 0: Figure A. L1: as words land, "no neighbors" shows a small red bar between tiles 5 and 6 (fades), then "3 odd,
3 even" as two counters "odd: 3", "even: 3" at (700, 560) and (1220, 560). L2: a big "?" set of six empty slots
(6 dashed squares at y 560, x 560..1360) and a stamp "exactly 1 way" (green, scale-in) at (960, 720). No set shown.

### question, 4 lines
Tiles shrink to y 150 (80 px tiles, 48 px numbers). Question card at (960, 450), chips A-E at y 760.
L1: highlight "no two consecutive". L2: highlight "same number of odd ... as even", then "(The empty set counts.)".
L3-L4: chips A, B, C then D, E pulse in turn.

### asked, 3 lines
Figure A back at y 330. L1 ("Hi, I'm Vantee."): nothing new. L2: tiles 2 and 7 fill green, green check, tags
"1 odd, 1 even" at (960, 520) and "not neighbors". L3: reset; tiles 2 and 3 red with a red bar between them + red X,
label "neighbors"; then tiles 1 and 3 red + red X, label "2 odds, 0 evens".

### try1 (pause, hold 5)
Question card + chips + `<Countdown seconds={5}>`.

### dominoes (chapter "Solution 1: odd-even dominoes"), 7 lines
L1: Figure A tiles slide into Figure B (pairs close up, domino frames draw around 1-2, 3-4, ..., 11-12, left to right).
L2: frame of domino 1 pulses; small caption under it "take at most 1".
L3: under domino 1 an "O" card (purple) appears while tile 1 fills; then reset and an "E" card while tile 2 fills; then a
dashed blank card. Keep the three mark types as a legend at top right ("O = odd, E = even, blank = none").
L4: zoom/highlight tiles 2 and 3 (across the domino-1/domino-2 gap).
L5: E card under domino 1, O card under domino 2, a red bar between tiles 2 and 3, and a red "E → O banned" card at
(960, 640). Keep this red rule card pinned at top-right for the rest of Solution 1 (small: "no E right before O").
L6: three quick green-check examples in a row at y 640 (replace the red card, which moves to the corner):
"O O: 1, 3 ✓" (gap shown), "E E: 2, 4 ✓", "O E: 1, 4 ✓". Each highlights its two tiles in Figure B as it is said.
L7: "# O = # E" in 56 px under the marks.

### cases, 7 lines
Figure B stays at top (shrunk: y 220). Case cards stack on the right panel x 1250-1880 as they are found
("0 O's: 1", "3 O's: 1", "1 O: 25"); keep panel text >= 48 px.
L1: mark row shows six blank cards; label "string of 6 marks"; four case chips "0 O", "1 O", "2 O", "3 O" at y 420.
L2: all six blank: case card "0 O's → { } : 1".
L3: all six mark cards turn filled (no blanks), label "3 O + 3 E".
L4: try "E O O O E E"-style wrong string briefly with a red flash on the E→O spot, then cards rearrange to O O O E E E.
L5: tiles 1, 3, 5, 8, 10, 12 fill; set "{1, 3, 5, 8, 10, 12}" at y 560; case card "3 O's: 1". Callback badge "the one
way from the start!".
L6: one O card hops across the 6 domino slots ("6"), then one E across the remaining slots ("5") → "6 × 5 = 30".
L7: the 5 bad positions: E/O pair shown sliding across domino pairs (1,2), (2,3), ..., (5,6) with a red bar, counter
"×5" (slide one pair, faint ghosts). Row "30 − 5 = 25". Case card "1 O: 25".

### two-each, 10 lines
Left area: Figure C. L1: label "2 O + 2 E + 2 blanks".
L2: six orders listed as letter strings in a 2x3 grid (x 200-1150, y 200-640, each string 4 cards at pitch 95, cards
76 px, letters >= 48 px): OOEE, OEOE, OEEO, EOOE, EEOO, EOEO (in this order; EOEO last, bottom right).
L3: on OOEE, the 5 gap slots appear (before, 3 between, after) with a "5 gaps" label.
L4: OOEE outlined green ("safe": no E before O).
L5: demo on OOEE: two blanks dropped in the same gap (×5 ghosts), then in two different gaps; rows "same gap: 5",
"different gaps: 5×4/2 = 10" (`\dfrac{5\times4}{2}`), "= 15" next to OOEE.
L6: the four one-switch orders (OEOE, OEEO, EOOE, EEOO) get their single E→O spot marked with a red caret; one blank
slides into each red spot (turns it grey/OK).
L7: the second blank shown in the 5 gaps of one example (×5), label "5 each" → "4 × 5 = 20".
L8: EOEO: two red carets, both blanks drop into them: "1 way".
L9: right panel row "15 + 20 + 1 = 36".
L10: right panel case list completed: "1 + 25 + 36 + 1" then (END of line) "= 63", chip D turns green with check; chime at
line end.

### glue (chapter "Solution 2: glue the bad pair"), 8 lines
L1: header "count all − bad" at top.
L2: six empty domino slots; two get O cards ("pick 2 of 6 = 15"), then two of the four left get E cards ("2 of 4 = 6").
Show `\dbinom{6}{2}` only if spoken as "pick two of six"; plain "15" and "6" labels are fine.
L3: "15 × 6 = 90 strings".
L4: an E card and an O card snap together into one wide tile with a glue outline (red border, "E O" on it).
L5: five things in a row: [EO] tile, O, E, blank, blank. Counters "tile: 5 spots", "O: 4", "E: 3" → "5 × 4 × 3 = 60".
L6: a string "E O E O _ _"-type with two tiles, both highlighted, "counted twice"; then "2 tiles + 2 blanks: 6".
L7: rows "60 − 6 = 54 bad", "90 − 54 = 36" with green check (soft chime at END of line).
L8: card "when: the banned pattern is one short block" (no numbers).

### traps (chapter "Common traps"), 4 lines
Trap cards, one per line, red header with choice letter + value, sum row below (all >= 48 px):
- L1 E 68: "1 + 30 + 36 + 1 = 68" with the 30 struck red and "should be 25".
- L2 C 62: "25 + 36 + 1 = 62", a missing "1 (empty set)" slot glowing red, plus the quote "(The empty set counts.)".
- L3 B 61: "25 + 36 = 61", missing slots "{ }" and "{1, 3, 5, 8, 10, 12}" glowing red.
- L4 A 58: "1 + 20 + 36 + 1 = 58" with "30 − 5 − 5 = 20" (the 5 bad strings taken away twice).
  (verify.py: 63 − 5 = 58.)

### variant (chapter "Your turn: one to ten"), 2 lines
Variant card: "Subsets of {1, 2, ..., 10}: no two consecutive, #odd = #even (empty set counts). How many?"
Figure B variant with 5 dominoes (centres x = 400 + 280*(i-1), y 300), no marks.

### try2 (pause, hold 5)
Variant card + `<Countdown seconds={5}>`. No answer, no choices.

### variant-answer (chapter "One to ten: the answer"), 7 lines
Right panel case list builds as in cases.
L1: 5 dominoes (as variant); "0 O's: 1".
L2: "5 × 4 = 20", "20 − 4 = 16" (4 E→O spots slide with ×4 counter).
L3: label "4 letters + 1 blank".
L4: OOEE with 5 gap slots, blank in any: "5".
L5: OEOE, OEEO, EOOE, EEOO each with the blank forced into its red caret: "4".
L6: EOEO with two red carets and only one blank: red X "out"; "5 + 4 = 9"; then "3 of each: 6 letters > 5 dominoes" red X.
L7: "1 + 16 + 9" then at END "= 26" green; chime at line end.

### recap (chapter "Recap"), 3 lines
L1: Figure B (6 dominoes) with the rule card "no E right before O" in large type (green frame).
L2: two small cards: "case by case" and "count all − glue the bad".
L3: `<SignOff start={at(scene, 2, 0.1)} text="Happy solving!" />`.

## Thumb (`<slug>-thumb`, ThumbFrame)
Chip "AMC 10 Practice". Hook (96 px, red): **"Think It's 68?"** (the bank's E trap: forgetting the five E-before-O
strings). Shares no key word with the title "1 to 12, No Neighbors, Odds = Evens | AMC 10 Counting".
Figure: Figure B big (six dominoes 1-2 ... 11-12, odd tiles purple, even tiles amber), with tiles 2 and 3 joined by a
red bar (the clash). No marks, no 63, no choices, no captions.

## Packaging notes
Title picked from 5 pairs: (1) "1 to 12, No Neighbors, Odds = Evens" / "Think It's 68?" (chosen: concrete numbers from
the problem, the parent's search words "AMC 10 Counting"); (2) "Odds = Evens, No Neighbors: How Many?" / "Pair Them Up?"
(runner-up: vaguer, no number); (3) "No Neighbors, Odds = Evens: How Many Subsets?" (63 chars, too long); (4) "Only ONE
Way to Pick Six?" / "6 Numbers, 1 Way" (hook is a side fact, not the question); (5) "The Domino Trick for No-Neighbor
Subsets" / "E Before O?" (gives the method away, weaker click).
Chapter lines in meta.json description are the placeholder line "CHAPTERS": replace with tts.py's chapter list.
