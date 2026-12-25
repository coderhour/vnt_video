# Builder brief: 2026-12-25-lopsided-spinner-abc

Question `amc_practice_amc10_mock_test_template:c2-077` (AMC 10, level 4).

Bank prompt (question card, exact wording): A spinner has three sections labeled A, B, and C. A comes up with probability \(\frac12\), and B and C each come up with probability \(\frac14\). The spinner is spun again and again. What is the expected number of spins until all three letters have appeared?

Choices A 11/2, B 17/3, C 35/6, D 19/3, E 13/2. Answer **D, 19/3**. Variant (slices A A A B C): **23/3**. `verify.py` asserts every number below. 60 lines.
Core trick: collecting letters with UNEQUAL chances: add the stage waits, split by which letter comes.
Hook pattern: trap-first (as assigned; choice A, the equal-sections answer). Sign-off: "You have got this!". App-first: `"mp4": "pending"`, no mp4 render.
Replace the "CHAPTERS" line in `videos/<slug>/meta.json` with the chapter list from `tts.py`.
Related but different: `2026-12-24-roll-one-two-three` (equal chances). Its layout for the waiting-time tool and the stage columns can be reused.

## Look
- One shared `Spinner` component: centre (0, 0), radius R, screen y down, angles clockwise from 12 o'clock.
  A = 0° to 180° (the whole right half), B = 180° to 270° (bottom left), C = 270° to 360° (top left).
  Colours everywhere: A = green #0cc281, B = purple #7b61ff, C = amber #f59e0b. White 6 px gaps between sections.
  Letter centres: A (0.55R, 0), B (−0.42R, 0.42R), C (−0.42R, −0.42R). Arrow pivots at the centre, length 0.8R, drawn over the letters.
- `cut` mode (from sol1-wait on): a dashed white line from (0, 0) to (R, 0) cuts A into two quarters, each labelled A at (0.42R, ∓0.42R). A stays one colour.
- `lucky` mode: lucky quarters in full colour with a glow ring, the others grey at 35% opacity.
- The arrow must always rest in the middle of a quarter (45°, 135° = A; 225° = B; 315° = C), never on a border and never in a section other than the one spoken. Spins are fixed data, no randomness.
- "Collected" tray: three slots A, B, C. Empty = dashed outline, filled = coloured letter tile.
- The spinner letters A, B, C and the answer choices A–E share names: draw spinner letters as coloured tiles, choices as neutral grey round badges.
- Fractions use `\dfrac`, digits at least 48 px. Stage above y = 860.

## Global rules
- Never show 19/3, "6 + 1/3", 6.33 or D highlighted before sol1-add line 2, on its last words. The neutral choice row is fine.
- Never show 23/3 or 15/2, 1/10, 1/6 in variant / try2.
- Every wait is an average: label it "spins on average" the first time in each scene.
- Two cases, two frames: "A first" has a green border, "B or C first" a purple/amber split border. Keep them the same in sol1-a-first, sol1-b-first, sol1-add.

## Scenes (line numbers are 0-based)
**intro** (chapter "The question", at most 8 s). From frame 0: spinner, R = 270, centre (600, 420), plain (not cut). Right side, x = 1000 to 1700.
L0: `\dfrac{11}{2}` + "spins?" big, then a red cross. L1: three equal bars labelled A, B, C with a red "equal?"; on "HALF" the A section pulses and gets the label `\dfrac12`.

**question** (hold 0.5). Full question card from frame 0 of the scene, small spinner beside it (R = 170). L0: letters pulse in turn. L1: `\dfrac12`, `\dfrac14`, `\dfrac14` appear next to their sections. L2: arrow spins once and stops at 135° (A); empty tray appears; highlight "expected number of spins". L3: choice row, all neutral. L4: name line, no change.

**asked**. L0: "expected = average over many games". L1: two sample games as tiles: `A A C A B` (stop) and `B C B A` (stop), with the tray filling; note "repeats are OK". Do not print the number of spins of these games.

**try1** pause: question card, choices, `<Countdown seconds={5}>`.

**sol1-wait** (chapter "Solution 1: Which came first?"). Spinner left (centre (480, 420), R = 260), equations right, one row per line.
L0: the dashed cut draws; the four quarters count up "1, 2, 3, 4" with A, A, B, C. L1: `lucky` = C only, title "Tool: waiting for a lucky quarter". L2: "W = average wait", first term `1` tagged "this spin". L3: arrow loop from "miss, 3/4" back to "start"; add `+ \dfrac34 W`. L4: `W = 1 + \dfrac34 W`, then `W - \dfrac34 W = 1`, then `\dfrac14 W = 1`. L5: `W = 4` "spins on average".
L6: lucky = B and C; second short column: `W = 1 + \dfrac24 W`, then `\dfrac12 W = 1`, then `W = 2`. L7: boxed rule `\text{average wait} = \dfrac{4}{\text{lucky quarters}}`. Keep it in a corner through sol2-chase.

**sol1-a-first** (hold 0.5). Case header "A first (half the time)". Three stage columns, centres x = 380, 960, 1540; each has a small spinner (R = 120) on top, tray at the bottom.
L0: column 1: arrow stops at 45° (A), `1`, A flies into the tray. L1: column 2: lucky = B and C, `\dfrac42 = 2`. L2: column 3: example "B came, C missing", lucky = C, `\dfrac41 = 4`; small note "or C came, B missing: also 4". L3: `1 + 2 + 4 = 7` with the border green.

**sol1-b-first** (hold 0.5). Case header "B or C first (half the time)". Same columns, but column 3 splits in two.
L0: column 1: arrow stops at 225° (B), `1`, B into the tray. L1: column 2: lucky = A, A, C; `\dfrac43`. L2: the three lucky quarters slide out in a row A, A, C; brackets `\dfrac23` over the two A tiles and `\dfrac13` over C.
L3: column 3, two branches: top "A came, need C: `\dfrac41 = 4`", bottom "C came, need A: `\dfrac42 = 2`" (light one quarter, then two quarters). L4: `\dfrac23\cdot 4 + \dfrac13\cdot 2`, then `\dfrac83 + \dfrac23 = \dfrac{10}{3}`. L5: `1 + \dfrac43 + \dfrac{10}{3}`, then `\dfrac33 + \dfrac43 + \dfrac{10}{3} = \dfrac{17}{3}`. L6: B and C tiles swap places; "same 17/3".

**sol1-add** (hold 1). L0: two cards of equal width, "A first: 7" (green) and "B or C first: 17/3", each headed `\dfrac12` "of the games". L1: `7 = \dfrac{21}{3}`; number line from 17/3 to 21/3, ticks at 17/3, 18/3, 19/3, 20/3, 21/3 evenly spaced; label ONLY the two ends, with a "?" at the middle tick. L2: on the final words the middle tick becomes `\dfrac{19}{3}`; under it `\dfrac12\cdot\dfrac{17}{3} + \dfrac12\cdot\dfrac{21}{3} = \dfrac{19}{3}`; Answer badge "D", chime at the END of the line.

**sol2-chase** (chapter "Solution 2: Chase the rare letters", hold 0.5). L0: A dims, B and C glow. L1: `\dfrac42 = 2`. L2: one rare tile fills, `\dfrac41 = 4`, then `2 + 4 = 6` "B and C both in". L3: tray with B, C filled; A slot: first a tick "usually here already", then an empty A slot with "A last? `\dfrac42 = 2` more".

**sol2-last** (hold 1). Left: a path of two steps. Right: the running result.
L0: step 1: spinner, B and C glowing, `\dfrac12`. L1: step 2: example "B is in", tiles A, A, C in a row, C ringed, `\dfrac13`. L2: `\dfrac12\cdot\dfrac13 = \dfrac16` "A is last". L3: `\dfrac16\cdot 2 = \dfrac13`. L4: `6 + \dfrac13 = \dfrac{18}{3} + \dfrac13 = \dfrac{19}{3}`, green check. L5: pill "one common thing, the rest rare".

**traps** (chapter "Common traps", hold 0.5). One card per choice, red border, letter and value; earlier cards stay small.
- L0: `2 + 4 = 6` with "answer > 6" (A sometimes comes last, so a little more than 6). L1: choices as thirds and halves with their sizes: `\dfrac{11}{2} = 5.5`, `\dfrac{17}{3} \approx 5.67`, `\dfrac{35}{6} \approx 5.83`; strike all three.
- L2 **A 11/2**: spinner redrawn with three equal 120° sections, `1 + \dfrac32 + 3 = \dfrac{11}{2}` (three equal sections: 3 lucky, then 2 lucky, then 1).
- L3 **B 17/3**: the two cards of sol1-add with the "A first: 7" card greyed out and tagged "forgotten".
- L4 **C 35/6**: `2 + 4 = 6` where the leading `1` is a dashed red gap, then `\dfrac12\cdot 6 + \dfrac12\cdot\dfrac{17}{3} = \dfrac{35}{6}`.
- L5–6 **E 13/2**: `1 + 1 + 4 = 6`, then `\dfrac12\cdot 7 + \dfrac12\cdot 6 = \dfrac{13}{2}`. L6: after a first B, two spins that break the story: B again ("nothing new"), then C ("A is still missing").

**variant** (chapter "Your turn: a variant"). Spinner with five 72° slices: A 0–72°, 72–144°, 144–216° (all green, white gaps), B 216–288°, C 288–360°. Letter at 0.6R on each slice's mid-angle (36°, 108°, 180°, 252°, 324°). L1: empty tray and the question text.
**try2** pause: variant card and `<Countdown seconds={5}>`.

**variant-sol** (hold 1). L0: note "5 slices, so average wait = 5 ÷ lucky slices", which stays up. L1: `\dfrac52 + \dfrac51 = \dfrac{15}{2}`. L2: "B or C first" `\dfrac25`, then "the other rare one beats A" with tiles A, A, A, C and C ringed `\dfrac14`; `\dfrac25\cdot\dfrac14 = \dfrac{1}{10}`. L3: `\dfrac53` (three lucky slices), `\dfrac{1}{10}\cdot\dfrac53 = \dfrac16`. L4: `\dfrac{15}{2} + \dfrac16 = \dfrac{45}{6} + \dfrac16 = \dfrac{46}{6} = \dfrac{23}{3}` ("23/3" on the words "twenty-three over three"), chime at the end.

**recap** (chapter "Recap", hold 1.5). L0: tray filling in three stages, with the A / C split at stage two. L1: `\dfrac12\cdot 7 + \dfrac12\cdot\dfrac{17}{3} = \dfrac{19}{3}`. L2: `<SignOff start={at(scene, 2, 0.1)} text="You have got this!" />`.

## Thumb (`<slug>-thumb`, ThumbFrame, chip "AMC 10 Practice")
Hook (96 px, "fair" in red): **"Think it's fair?"**. Figure: the spinner, big (A on the whole right half, B and C quarters, not cut), arrow at 135°. No 11/2 (it is in the title), no 19/3, no choice row.
Title: "A Lopsided Spinner: It's Not 11/2! | AMC 10 Expected Value".
Pairs considered: (1) the title above + "Think it's fair?" (chosen: the title names the real trap value, the thumb names the reason for it, and the lopsided figure answers the thumb's question at a glance);
(2) "Half A, Quarter B, Quarter C: Spin!" + "All 3 letters?" (runner-up: shows the setup, but no trap to argue with);
(3) "Spin Until A, B and C Show Up" + "How long?" (too close to the sibling's "Roll Until 1, 2 and 3 Show Up"); (4) "Collect 3 Letters on One Spinner" + "11/2 spins?"; (5) "The Letter That Hogs the Spinner" + "Not 11/2!".
