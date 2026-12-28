# Build brief: 2026-12-28-one-color-runs-out-three-five

Question `amc_practice_amc10_mock_test_template:c2-107` (AMC 10, level 5). Answer **C = 25/4** (index 2). Variant (2 red, 5 blue) answer **5**.
Parent: `2026-12-21-marbles-left-in-bag` (2 red, 3 white, 4 blue; marbles LEFT). Reuse its bag, marble look, bulb row and table.
`narration.json` and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene). 1920x1080, stage above y ~ 860, maths >= 48 px
(`\dfrac`), badge "AMC 10-style · Level 5", both pauses `Countdown seconds={5}` with the question card visible, chime at the END of each reveal line. The bank has no figure.

Prompt (verbatim): "A bag holds \(3\) red and \(5\) blue marbles. Marbles are drawn one at a time at random, without replacement, and the drawing stops as soon as all the marbles of one color have been drawn. What is the expected number of marbles drawn?"
Choices: A \(\dfrac{86}{15}\), B \(6\), C \(\dfrac{25}{4}\), D \(\dfrac{27}{4}\), E \(\dfrac{15}{2}\).

## Different from the parent
- Two colors only: no white marble, no double counts, no Venn, no inclusion-exclusion. A marble is left exactly when the whole OTHER color came out before it.
- Asks for marbles DRAWN, so the last step is 8 minus the marbles left. Solution 2 (gaps), all traps and the variant are new. Hook is guess-first, not trap-first.

## Marble look and rows
- Red marble crimson `#c0263a` (not the trap red), blue `#2f6fe4`, radius ~34, small white highlight.
- Row of 8: centers x = 540 + 120 k (k = 0..7, so 540 to 1380), y = 380, position numbers 1-8 small and grey above.
- **Row 1: R B R B R B B B.** Last red at position 5, STOP bar at x = 1080 (between 5 and 6), drawn 5, left 3 (B B B). 5 and 3 are not choices.
- **Row 2: B B R B B R B R.** Last blue at position 7, STOP bar at x = 1320, drawn 7, left 1 (R). Only where named below.
- Never use a row that stops after 6: 6 is choice B.

## Not on screen too early
- 25/4 appears only in the plain choice row before sol1-sum L3. Green C, tick and chime only at the end of sol1-sum L3.
- 7/4 not before sol1-sum L1. 5/4 not before sol1-blue L4. 1/2 not before sol1-red L2.
- No trap story, and no "at most 7 draws", before `traps`. No hint in intro/question/asked that counting the leftovers helps.
- Variant: 5/3 not before variant-answer L1, "2 left" not before L3, the answer 5 not before L4 (the "5 blue" label is fine). No choices.
- No decimals anywhere.

## Scenes
- **intro**: from frame 0 the bag with 3 red and 5 blue marbles visible. L0 three marbles of mixed color lift out one by one (R, B, R), no counter. L1 a big "?" over the bag, "average number of draws?".
- **question**: full card up by ~8 s, bag at the left. L1 labels "3 red", "5 blue". L2 one marble lifts out, "not put back". L3 bracket on the reds OR on the blues: "all drawn -> stop". L4 highlight "expected number of marbles drawn". L5 choices A-C, L6 choices D-E, no highlight on any.
- **asked**: L0 "expected = average over many games". L1 row 1 slides out marble by marble. L2 "reds used up!" at position 5, STOP bar, positions 1-5 boxed "drawn: 5", 6-8 dim; small tag "just one possible game".
- **try1**: pause.
- **sol1-plan**: L0 row 1, the box moves from 1-5 to 6-8 "left: 3". L1 `drawn + left = 8` (row 1: `5 + 3 = 8`). L2 a bulb over each marble, 6-8 glow, 1-5 off. L3 `average left = p_1 + p_2 + ... + p_8`.
- **sol1-blue**: one blue with a gold ring. L0 "this blue: left or not?". L1 "all 3 reds before it"; the other four blues fade. L2 the mini row of 4 (ring-blue and 3 reds), four cases, a different marble in the last slot each time; label "each equally likely". L3 the ring-blue-last case ticked, `\dfrac14`. L4 `5 \times \dfrac14 = \dfrac54`, chip "blues left: 5/4".
- **sol1-red**: one red with a gold ring. L0 "all 5 blues before it"; the other two reds fade. L1 mini row of 6 (ring-red last), `\dfrac16`. L2 `3 \times \dfrac16 = \dfrac36 = \dfrac12`, chip "reds left: 1/2".
- **sol1-sum**: L0 rows 1 and 2 stacked (y = 300 and 440): row 1 "3 blue left, 0 red", row 2 "0 blue left, 1 red". L1 `\dfrac54 + \dfrac12 = \dfrac54 + \dfrac24 = \dfrac74` left. L2 `drawn = 8 - \dfrac74`, `8 = \dfrac{32}4`. L3 `\dfrac{32}4 - \dfrac74 = \dfrac{25}4`, C green + chime.
- **sol2-gaps**: L0 three reds at x = 660, 960, 1260 (y = 380) with four dashed boxes, 200 wide, centered at x = 510, 810, 1110, 1410; number them gap 1-4. L1 blues drop in as row 1: 0, 1, 1, 3 (radius 26 so three fit), counts under the boxes. L2 the contents of gaps 2 and 4 trade places (0, 3, 1, 1) and back; "just as likely". L3 `5 \div 4 = \dfrac54` under every gap. L4 gap 4 glows "left in the bag", `\dfrac54`.
- **sol2-flip**: L0 five blues at x = 460, 660, 860, 1060, 1260 (y = 380), six dashed boxes, 110 wide, centered at x = 360, 560, 760, 960, 1160, 1360; the reds drop in as row 2: 0, 0, 1, 0, 1, 1. L1 `3 \div 6 = \dfrac12` once under the row, gap 6 glows "left in the bag". L2 `\dfrac54 + \dfrac12 = \dfrac74`. L3 `8 - \dfrac74 = \dfrac{25}4`, "same answer". L4 takeaway card "one kind scattered among another? count per gap".
- **traps**, one card per choice, wrong value in red: L0 card D. L1-L3 card E; L2 seven draws made, one marble left, "the other color is used up"; L3 `\dfrac{15}2 > 7` with `7 = \dfrac{14}2`. L4-L5 card B; L5 `\dfrac14` for a red struck, `\dfrac16` beside it. L6-L7 card A; L7 one ring-blue and 3 reds counted 1-4.
- **variant**: bag with 2 red, 5 blue, question text. **try2**: pause.
- **variant-answer**: L0 ring-blue and 2 reds, `\dfrac13`. L1 `5 \times \dfrac13 = \dfrac53`. L2 ring-red and 5 blues, `2 \times \dfrac16 = \dfrac26 = \dfrac13`. L3 `\dfrac53 + \dfrac13 = \dfrac63 = 2` left. L4 `7 - 2 = 5`, green + chime.
- **recap**: L0 the bulb row, "average count = each item's chance, added up". L1 `drawn = total - left`. L2 `<SignOff text="You have got this!" />`.

## Traps in one line each
A 86/15: `5 x 1/3 + 3 x 1/5 = 34/15`, `8 - 34/15` · B 6: `8 x 1/4 = 2`, `8 - 2` · D 27/4: `8 - 5/4` (reds forgotten) · E 15/2: `8 - 1/2` (blues forgotten), and more than 7 draws never happens.
A, D and E follow the bank's notes; the story for B is ours, so it stays "what you'd get using...".

## Thumb
Chip "AMC 10 Practice", hook **"How Many Draws?"** ("Draws?" red; shares no key word with the title). Figure: the bag, big, right half, 3 red and 5 blue marbles inside, a "?" over it. No drawn-marble count, no row, no STOP bar, no fraction.

## As built (differences from the plan above)
- The question card and the choices already show from intro L1 (frame ~141), with the bag at the left in intro and question; asked and both pauses repeat the question strip, choices (pause 1) and a bag.
- sol1-sum: row 2 label reads "1 red left" (row 1 "3 blue left"); sums appear in parts, each part when it is spoken.
- sol1-blue: the four cases are BRRR, RBRR, RRBR, RRRB (ring-blue last = the ticked fourth). sol1-red uses row BBRBRBBR (ring-red last, all 5 blues before it).
- traps: two pages, cards D + E (L0-L3), then B + A (L4-L7); A shows numbered marbles 1-4.
- asked: the bag stands at the left from L0 and empties as row 1 slides out.
- sol1-plan L3 reads "average left = the 8 chances, added up" (no p_1 ... p_8). sol1-sum L0 carries the chips "blues left: 5/4" + "reds left: 1/2".
