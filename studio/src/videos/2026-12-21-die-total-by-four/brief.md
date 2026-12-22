# Builder brief: 2026-12-21-die-total-by-four

Question `amc_practice_amc10_counting_template:c5-053` (AMC 10, level 5). Answer **4 (choice B)**. 59 lines.
Choices on screen: A 3, B 4, C 5, D 6, E 8. `verify.py` asserts every number below.
Hook pattern: which is bigger / guess first. Sign-off: `SignOff text="Now go try the variant again without me!"`.

## Global rules
- Never show "4" as the answer, a "B" highlight, or the word "shorter" before `sol1-add` line 5. The intro must NOT hint which game wins.
- The values 6 (hook game average) and 3 / 5 / 8 appear only as choices until the `traps` scene.
- x, y, z values (98/25, 84/25, 86/25) appear ONLY in `traps` line 4 (never in Solution 1: the point is we never solve them).
- Letters: x = rolls left from spot 1, y = from spot 2, z = from spot 3. Colour them consistently: spot 1 / x = secondary `#7b61ff`,
  spot 2 / y = orange `#f59e0b`, spot 3 / z = blue `#3b82f6`, home (spot 0) = primary `#0cc281`.
- KaTeX with `\dfrac`, ≥ 48 px; stage above y ≈ 860.

## Shared figure: the remainder loop
Circle centre (560, 440), radius 230, drawn as a thick grey ring. Four spot discs (r = 62) with big labels:
spot 0 "home" at top (560, 210), spot 1 right (790, 440), spot 2 bottom (560, 670), spot 3 left (330, 440).
Forward = clockwise (0 → 1 → 2 → 3 → 0); small arrowheads on the ring show the direction. A token (white disc with dark rim)
moves step by step from spot to spot along the ring (never a straight tween through the middle; hop spot to spot).
Right panel x 1080–1880 for equations/rows. Equal spacing of spots is true (it is a mod-4 loop), so nothing misleads.

## Scenes
- **intro** (figure from frame 0): two game cards side by side. Left "Game 1: stop at your first 4" with a die showing 4.
  Right "Game 2: stop when the total is a multiple of 4" with a die and a running-total box "total ÷ 4?".
  Line 1: a big "?" between them, "Which lasts longer?" pill. No numbers of rolls anywhere.
- **question**: full question card by ~8 s (prompt text + choice row A 3, B 4, C 5, D 6, E 8). Line 3 (name line): keep the card.
- **asked**: line 0 chip "expected = average over many games". Line 1 roll strip: die 3 → total 3, die 5 → total 8 ✓ (green ring on 8), "2 rolls".
  Line 2 second strip: die 4 → total 4 ✓, "1 roll".
- **try1**: pause card, `<Countdown seconds={5}>`, question still visible.
- **sol1-loop**: line 0 the total number line 0..13 fades into the loop. Line 1 draw the 4 spots labelled 0,1,2,3 and the caption
  "remainder after ÷ 4". Line 2 "home" badge on spot 0; show "13 = 12 + 1" and drop a token on spot 1. Line 3 animate one roll:
  token at spot 1, roll 2 → hops 2 steps to spot 3; then roll 1 → hops to home, home flashes green "stop".
- **sol1-moves**: right panel, a 6-row table face → steps: 1→1, 2→2, 3→3, 4→"full lap" (4 = 0 steps), 5→1, 6→2.
  Line 0 highlight the 4, 5, 6 rows. Line 1 group "1 step: faces 1, 5 → 2/6" and "2 steps: faces 2, 6 → 2/6".
  Line 2 "3 steps: face 3 → 1/6", "full lap: face 4 → 1/6".
- **sol1-spot1**: loop stays left; labels x, y, z appear under spots 1, 2, 3 on lines 0–1. Line 2 token on spot 1, "1 roll" tick.
  Line 3 arrows from spot 1: faces 1,5 → spot 2 (y), faces 2,6 → spot 3 (z). Line 4 face 3 → home (0, green), face 4 → loop back to spot 1 (x).
  Line 5 row: `6x = 6 + x + 2y + 2z` (optional small row above it: `x = 1 + \dfrac{x + 2y + 2z + 0}{6}`).
  Line 6 the lone `x` moves across: `5x = 6 + 2y + 2z` (keep this row; it is equation ① for the rest of Solution 1).
- **sol1-spots23**: line 0 row ② `5y = 6 + x + 2z` (brief arrows from spot 2: 1,5→3; 2,6→home; 3→1; 4→stay).
  Line 1 row ③ `5z = 6 + 2x + y` (arrows from spot 3: 1,5→home; 2,6→1; 3→2; 4→stay). Rows ①②③ stacked on the right.
- **sol1-start**: token on home. Line 0 face 4 → home, "game over after 1 roll". Line 1 arrows 1,5 → spot 1 (x), 2,6 → spot 2 (y), 3 → spot 3 (z).
  Line 2 boxed target: `E = 1 + \dfrac{2x + 2y + z}{6}`; mark the numerator `2x + 2y + z` with a highlight (it is "the piece we need").
- **sol1-add**: rows ①②③ in a column, a "+" and a sum line. Line 1 `5x + 5y + 5z` on the left of the sum row. Line 2 right side
  `18 + 3x + 3y + 4z` (show 6 + 6 + 6 = 18 small). Line 3 subtract: `2x + 2y + z = 18` (the strong aha beat, matches the highlighted
  numerator from sol1-start: pulse both). Line 4 `\dfrac{18}{6} = 3`. Line 5 `E = 1 + 3 = 4`, Answer reveal (chime at END of the line), choice B lit.
- **sol2** (chapter): line 1 a 4×6 table, rows "from spot 0..3", columns faces 1–6, each cell = landing spot, coloured by spot:
  from 0: 1 2 3 0 1 2 · from 1: 2 3 0 1 2 3 · from 2: 3 0 1 2 3 0 · from 3: 0 1 2 3 0 1 (24 cells = 24 arrows).
  Line 2 tally per landing spot: 0 → 6, 1 → 6, 2 → 6, 3 → 6 (count up cell by cell, e.g. the 0-cells flash and a counter ticks to 6).
  Line 3 loop with 4 equal dots-crowds (e.g. 6 little people on each spot), one roll, still 6 each. Line 4 a long strip of many
  rolls with the token's spot coloured; a bar chart "visits" with 4 equal bars (¼ each, no exact counts that suggest a simulation).
  Line 5 the strip split into games at each home landing, a brace "about 4 rolls per game". Line 6 two chips: "fast check: fair share" /
  "show your work: equations".
- **traps**: one red trap card per choice.
  D 6 (lines 0–2): "Game 1: stop at a 4" → chance 1/6 each roll → average 6 rolls. Line 2 loop with spot 1 and face 3 → home in green:
  "more ways to stop → shorter". A 3 (line 3): `\dfrac{2x+2y+z}{6} = 3` with the missing "1 +" in red ("forgot the first roll").
  C 5 and E 8 (lines 4–5): show `x = \dfrac{98}{25} ≈ 3.92`, `y = \dfrac{84}{25}`, `z = \dfrac{86}{25}`, x marked "slowest, under 4".
  Line 5 `E < 1 + 4 = 5` so 5 and 8 are crossed out.
- **variant-q** (chapter): a 4-sided die (d4, faces 1–4), "stop at a multiple of 3", question card, choices not needed.
- **try2**: pause, `<Countdown seconds={5}>`.
- **variant-a**: a 3-spot loop (home top, spots 1, 2 at lower right / lower left, clockwise), face table 1→1, 2→2, 3→full lap, 4→1.
  Line 1 arrows from spot 1: 1,4 → spot 2 (y); 2 → home; 3 → stay (x); row `3x = 4 + 2y` (small row `4x = 4 + x + 2y` first).
  Line 2 arrows from spot 2: 1,4 → home; 2 → spot 1 (x); 3 → stay; row `3y = 4 + x`.
  Line 3 sum `3x + 3y = 8 + x + 2y` → `2x + y = 8`. Line 4 `E = 1 + \dfrac{2x + y}{4} = 1 + 2 = 3` (Answer, chime at line end).
  Line 5 4 arrows into each of 3 spots (3×4 table: from 0: 1 2 0 1 · from 1: 2 0 1 2 · from 2: 0 1 2 0), "3 spots → 3 rolls".
- **recap**: key idea card "Each remainder = a spot. One equation per spot." Line 1 `<SignOff start={at(scene, 1, 0.1)} text="Now go try the variant again without me!" />`.

## Thumb (`<slug>-thumb`, ThumbFrame)
Chip "AMC 10 Practice". Hook (96 px): **"Which Game Is Longer?"** (shares no key word with the title).
Figure: left a big die showing 4; right the 4-spot loop (home spot green at top, token on spot 1). A big "vs" between them.
No numbers of rolls, no answer, no choices.

## Packaging
Title: "Roll a 4, or Total a Multiple of 4? | AMC 10 Probability" (56 chars). Thumb hook: "Which Game Is Longer?".
Pairs considered: (1) "Roll a 4, or Total a Multiple of 4?" / "Which Game Is Longer?" (chosen: matches the guess-first hook and the trap 6);
(2) "Stop at a Multiple of 4: How Many Rolls?" / "Guess the Average!"; (3) "Think It's 6 Rolls? Not Here!" / "Total ÷ 4 = Stop"
(runner-up: lost because "6" plants the trap without the comparison and drops "multiple of 4" search words);
(4) "Running Total Hits a Multiple of 4" / "How Many Rolls?"; (5) "One Die, One Loop: Expected Rolls" / "Stop at Home?".
