# Builder brief: 2026-12-25-last-red-card-stop

Question `amc_practice_amc10_mock_test_template:c4-018` (AMC 10, level 4, no bank figure).
Prompt (question card, exact wording): A box holds 4 red cards and 3 blue cards, shuffled into a random order. The cards are turned over one at a time, and the process stops as soon as all 4 red cards have been turned over. What is the expected number of cards turned over?
Choices A 24/5, B 28/5, C 6, D 32/5, E 34/5. Answer **D, 32/5** (6.4). Variant (3 red + 4 blue + 2 green, stop when all reds are out): **15/2**.
Core trick: count the blue cards LEFT at the last red. Each is left with chance 1/5 (it comes after all 4 reds), so 7 - 3/5.

`verify.py` asserts every number below (all 5,040 shuffles). 58 lines. Line numbers (L0...) are 0-based within a scene. `narration.json` has `caption_digits` plus a `captions` map: if a line is reworded, change its key too.
Hook pattern: **real-world setup** (hunting treasure cards in a box), as assigned. Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="See you at the next one!" />`.
Related, not duplicates: `2026-12-25-first-ace-52-cards` (wait for the FIRST ace, equal gaps) and `2026-12-21-marbles-left-in-bag` (first COLOUR used up, inclusion-exclusion). This one waits for the LAST red and gets there by listing the stops, then by leftovers. Do not add a gaps or joker picture here.
App-first (`"mp4": "pending"`): build scenes + Thumb, do NOT render video.mp4. Replace the `CHAPTERS` line in `videos/<slug>/meta.json` with the chapter lines from `tts.py`.

## Look
- Cards: rounded rectangles, plain fill plus a letter so colour is never the only cue: red #ef4343 "R", blue #3b82f6 "B", green #21c45d "G" (variant only). Star card = the blue card with a white star instead of "B". Face-down back: reuse `studio/src/videos/2026-12-22-call-the-card-color/Composition.tsx` (`FaceView`).
- Flipped so far = bright. Left in the box = card at 55% opacity with a dashed purple #7b61ff outline, tag "left in the box".
- **Big row** (asked, sol1-spots, sol2, traps): 7 cards, 130 x 180, centre x = 480 + 160(k-1) for k = 1 to 7 (480 to 1440), y = 320, with place numbers 1 to 7 under them at y = 450 (48 px).
- **The sample shuffle is always R R B R R B B**: last red at place 5, stop at 5, two blues left. It is ONE shuffle, never labelled as the average.
- **The 35-pattern wall** (sol1-count, sol1-avg, sol2-add L3): mini rows of 7 cards, each mini card 22 x 30, card spacing 26 (a row is 178 wide), row pitch 42, first row centre y = 220. Left edges: stop at 4, x = 140 (1 row); stop at 5, x = 440 (4 rows); stop at 6, x = 740 (10 rows); stop at 7, x = 1040 and x = 1270 (10 rows each). The wall ends at y = 613 and x = 1448. Headers "stop at 4", "stop at 5", "stop at 6", "stop at 7" at y = 160 (the last one centred over both columns). Right panel x 1500 to 1880 for counts.
- Generate the rows in code, do not type them: for stop k, the last red sits at place k, places after k are all blue, and the first k-1 places hold 3 reds and k-4 blues in every possible way (lexicographic order).
- Fractions with `\dfrac`, digits at least 48 px. Stage above y = 860.

## Global rules
- Never show 32/5, 6.4, 224/35 or a highlighted D before sol1-avg L4 (the neutral choice row is fine; the D badge waits for L5). Never show 3/5 before sol2-add L1.
- Never show 15/2, 7.5, 1/4 or 8 in variant / try2.
- Before sol2-left L0, do not tag the unflipped cards as "left" and do not count them: that is Solution 2's idea.
- "Patterns" means colour patterns. Each comes from the same number of shuffles (4! × 3! = 144), shown small in sol1-spots L2.

## Scenes
**intro** (chapter "The question", at most 8 s). From frame 0: an open box at left, seven face-down cards fanned out of it. L0: "4 red" chip with four small red cards, "7 cards" chip. L1: one card flips to red, then a counter "flips: ?" appears.

**question** (hold 0.5). Full question card on screen from the scene's frame 0. L0: "4 red cards and 3 blue cards" lights. L1: "one at a time". L2: "as soon as all 4 red cards". L3: "expected number". L4 / L5: choices pulse as read, all neutral.

**asked** (hold 0.3). L0: name line, big row face down. L1: cards flip on their words R, R, B, R, R; a red counter goes 1, 2, 2, 3, 4; at "stop at five cards" a stop bar drops between places 5 and 6 and the tag "5 cards" appears. Places 6 and 7 stay face down, no tag. L2: "expected number = average stop over many shuffles", with three grey mini tags "5", "7", "6", "…". Do not average them.

**try1** pause: question card, choices, `<Countdown seconds={5}>`.

**sol1-spots** (chapter "Solution 1: Where's the last red?", hold 0.5). L0: big row face up, the red at place 5 gets a ring, "last red = stop". L1: places 1 to 3 grey out; place 4 tagged "earliest", place 7 "latest". L2: the four wall headers slide in, empty, plus the small note "each colour pattern: 144 shuffles".

**sol1-count** (hold 0.8). In every mini row the last red has a dark ring and the cards after it are pale.
- L0: the one row RRRRBBB; count "1".
- L1: the red at place 5 fixes, one blue steps through places 1, 2, 3, 4 (jump, no tween), a row lands in the wall each time; count "4".
- L2: a five-place strip with the red ringed at place 6; two blue cards drop into the strip.
- L3: `5 \times 4 = 20`, then `20 \div 2 = 10` with a tiny picture of the two blues trading places ("same pair"); the 10 rows fill in; count "10".
- L4: a six-place strip with the red ringed at place 7; three blues drop in.
- L5: `6 \times 5 \times 4 = 120`, then `120 \div 6 = 20` with "3 blues: 6 orders, same trio"; the 20 rows fill in; count "20". The strips and these sums live below the wall (y 690 to 840).

**sol1-avg** (hold 1). The wall stays. L0: `1 + 4 + 10 + 20 = 35` in the right panel, stacked if needed. L1: the "stop at 7" columns pulse, no number for the average. L2: products under the wall (y = 690) `1\times4 + 4\times5 + 10\times6 + 20\times7`. L3: under it `4 + 20 + 60 + 140 = 224`, each on its word (replace the row above, so it stays at y = 690). L4: `\dfrac{224}{35}` at y = 790, both parts ÷ 7, then `= \dfrac{32}{5}` on "thirty-two over five". L5: Answer badge "D" in the right panel, chime at the END of the line, then `= 6.4`.

**sol2-left** (chapter "Solution 2: Count what's left", hold 0.5). L0: big row; flipped cards 1 to 5 dim, cards 6 and 7 get the dashed "left in the box" look. L1: four red cards ticked "all out". L2: arrow from the last red to the blues at 6 and 7, "after all 4 reds → left"; the blue at place 3 gets "flipped". 

**sol2-star** (hold 0.8). L0: the blue at place 6 gets the star. L1: the other two blues fade out and the five remaining cards close up (R R R R ★, order kept). L2: five slots; the star jumps through all five slots (step, no tween), slot 5 tagged "last". `5` equal cells. L3: only the last cell lights: `\dfrac15`, tag "left".

**sol2-add** (hold 1).
- L0: three blue cards (★, B, B), each with `\dfrac15` and a strip of five little boxes labelled "5 shuffles, on average" with one box filled. Fill box 1, box 2 and box 2, so L2 has a shuffle with two leftovers.
- L1: the three filled boxes pulse: `3 \times \dfrac15 = \dfrac35`, tag "cards left, on average".
- L2: box 2 of the second and third strips ring together, "both count".
- L3: the wall returns (without its sums): `3 + 8 + 10 = 21` as 1 row × 3 left, 4 rows × 2 left, 10 rows × 1 left, (20 rows × 0 left), then `\dfrac{21}{35} = \dfrac35`, green check.
- L4: `7 - \dfrac35 = \dfrac{35}{5} - \dfrac35 = \dfrac{32}{5}`, the result on its words, chime at the end.
- L5: pill "Use it when the leftovers are easier to count".

**traps** (chapter "Common traps", hold 0.8). One red card per choice, earlier ones shrink to the left. L0 **B 28/5**: `7 - 7\times\dfrac15 = \dfrac{28}{5}`, the second 7 ringed. L1: four red cards crossed out of the leftovers, three blues kept. L2 **E 34/5**: `7 - \dfrac15 = \dfrac{34}{5}`, one blue subtracted, two blues greyed "forgotten". L3 **A 24/5**: `4 + \dfrac45 = \dfrac{24}{5}`. L4: `4 + 3\times\dfrac45 = \dfrac{32}{5}` in green beside it. L5 **C 6**: `7 - 1 = 6`, the 1 in red, next to `7 - \dfrac35` in green.

**variant** (chapter "Your turn: a variant", hold 0.3). L0: three piles, 3 red, 4 blue, 2 green, face up, no row yet. L1: "all 3 reds" lights. L2: "expected number of cards turned over?".

**try2** pause: variant card and `<Countdown seconds={5}>`.

**variant-sol** (hold 1). Row of nine cards (110 x 150, centre x = 400 + 140(k-1), y = 290), order **B R G R B B R G B**, labelled "one shuffle": last red at place 7, a green and a blue left. L0: "9 cards"; the last two get the dashed look. L1: keep the green at place 8 plus the three reds, others fade; four slots, last one lit, `\dfrac14`. L2: `6\times\dfrac14 = \dfrac64 = \dfrac32`, with "4 blue + 2 green = 6" on "six cards". L3: `9 - \dfrac32 = \dfrac{15}{2}`, result on its words, then `= 7.5`, chime at the end. L4: small red card `9 - 4\times\dfrac14 = 8`, "greens forgotten".

**recap** (chapter "Recap", hold 1.5). L0: big row, "flipped" side dims, "left" side glows. L1: three blues with `\dfrac15` each, `\dfrac15 + \dfrac15 + \dfrac15 = \dfrac35`, then `7 - \dfrac35 = \dfrac{32}{5}`. L2: SignOff.

## Thumb (`<slug>-thumb`, ThumbFrame, chip "AMC 10 Practice")
Hook (96 px): **"Stop early?"**, "early" in red. Figure: seven big cards in a slight arc, face up R, B, R, R, then three face-down backs, the first back half lifted with a "?". No fractions, no numbers, no choices.
Title: "All 4 Reds Out of 7 Cards: How Long? | AMC 10 Probability" (57 characters).
Pairs considered:
1. "All 4 Reds Out of 7 Cards: How Long?" + "Stop early?" (chosen: the title is the whole puzzle with its numbers, and the thumb asks the thing you wonder while flipping)
2. "4 Red, 3 Blue: When Do You Stop?" + "Think it's 6?" (runner-up: too close to the published "3 Red, 3 Black: When Do You Stop?")
3. "Find All 4 Red Cards" + "Flip all seven?"
4. "Waiting for the Last Red Card" + "Count what's left" (gives the method away)
5. "7 Cards, 4 Treasures" + "One blue left?"
Searches it should match: "AMC 10 expected value problem", "expected number of cards red blue probability", "AMC 10 probability cards".
