# Build brief: 2026-12-28-twelve-gon-obtuse-odds

Question `amc_practice_amc10_mixed_template:c4-076` (AMC 10, level 4). Answer **C = 6/11** (index 2; 120 of 220). Variant (regular 9-gon) answer **9/14** (54 of 84).
Parent: `2026-11-29-ten-dot-sharp-triangles` (10 dots, counts ACUTE triangles, answer 20; its variant counts the acute ones on 12 dots).
`narration.json` and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene). 1920x1080, stage above y ~ 860, maths >= 48 px,
badge "AMC 10-style · Level 4", both pauses `Countdown seconds={5}` with the question card visible, chime at the END of each reveal line. The bank has no figure.

Prompt (verbatim): "Three of the \(12\) vertices of a regular \(12\)-sided polygon are chosen at random. What is the probability that they form an obtuse triangle?"
Choices: A \(\frac{2}{11}\), B \(\frac{3}{11}\), C \(\frac{6}{11}\), D \(\frac{8}{11}\), E \(\frac{9}{11}\) (use `\dfrac`).

## What differs from the parent (check for leftovers when copying scenes)
- 12 points, not 10; a polygon is drawn (12 edges), and the circle appears only at sol1-angle L0.
- Step = 30° at the center, 15° per step looked across (parent 36° / 18°). Right = 6 steps, obtuse >= 7 (parent 5 / 6).
- The goal is a probability of OBTUSE, so obtuse is the main count (sol1) and right + acute is the check (sol2). The parent is the other way round.
- Obtuse corners fit in 6 neighbors, 2 from the next 5 (parent 5 neighbors, next 4). The variant does use 5 neighbors and next 4.
- New: probability row, sol2 patterns (2,5,5), (3,4,5), (4,4,4), all trap cards, variant.

## Not on screen too early
- Before sol1: no circle, diameters, arcs, angle readouts or counts. The intro triangle has no kind label.
- 220 not before sol1-total L3. 120 not before sol1-count L2. 6/11 or a tick on C not before sol1-answer L1 (L0 ends on `120/220 = ?`).
- 60 not before sol2 L2, 40 not before sol2 L8.
- Variant: 84 not before variant-answer L0, 54 not before L4, 9/14 not before L5 (L4 ends on `54/84 = ?`). No choices or hints on the variant and try2 cards.
- Shown == said: no extra numbers beyond those listed.

## Figures
Center (560, 470), r = 300, dots r = 12 `#333`; index grows clockwise. Point names are for the builder only, never on screen.
- 12-gon, Pk at -90° + 30°k: P0 (560,170), P1 (710,210), P2 (820,320), P3 (860,470), P4 (820,620), P5 (710,730), P6 (560,770), P7 (410,730), P8 (300,620), P9 (260,470), P10 (300,320), P11 (410,210).
- 9-gon, Qk at -90° + 40°k: Q0 (560,170), Q1 (753,240), Q2 (855,418), Q3 (820,620), Q4 (663,752), Q5 (457,752), Q6 (300,620), Q7 (265,418), Q8 (367,240).
Right half (x 1000-1880) holds the rows. Colors: acute `#21c45d`, right `#7b61ff`, obtuse `#f59e0b`, traps `#ef4343`.
Triangle corners step from dot to dot, never tween around the circle. No lengths are labelled.

## Scenes
- **intro**: the 12-gon from frame 0. On "Pick three corners" neutral triangle P1-P4-P9; on "obtuse" a "?" at its center.
- **question**: polygon slides left. The full prompt card and all five choice chips are up from L0. L1 highlights "regular 12-sided polygon"; L2 "three of the 12 vertices", three dots pulse; L3 "probability" and "obtuse triangle"; L4 pulses A, B, C as read; L5 pulses D, E.
- **asked**: L0 an amber wide-angle icon "> 90°" and a right-angle icon "= 90°" crossed out. L1 row `P = obtuse triangles / all triangles` in words.
- **try1**: PauseCard, prompt and choices visible.
- **sol1-total**: L0 row "all triangles". L1 three slots fill `12 × 11 × 10`. L2 `= 1320`, then triangle P0-P2-P5 with its 6 orders as chips. L3 `1320 ÷ 6 = 220`.
- **sol1-angle**: L0 the circle draws itself through the 12 corners. L1 triangle P0-P4-P7, corner P0 glows, far arc P4 to P7 (not through P0) drawn thick. L2 radii center-P4 and center-P7, wedge, tag "corner = ½ × center angle".
  L3 wedge center-P0-P1 marked `30°`, `360° ÷ 12 = 30°`. L4 `30° ÷ 2 = 15°`, tag "+15° per step". L5 triangle P0-P2-P6: corner P2 looks across P6 to P0 (6 steps), `6 × 15° = 90°`, purple square mark at P2.
- **sol1-gap**: L0 triangle P0-P2-P5 in amber: corner P2 looks across P5 to P0 (7 steps, P6 to P11 between), `7 × 15° = 105°`. L1 the three arcs colored as gaps, `gap + gap + gap = 12`; only the big one is numbered (7).
  L2 `12 − 7 = 5`, "other two add to ≤ 5". L3 a bracket over the 6 neighbors P0-P5.
- **sol1-count**: L0 a clockwise arrow sweeps the big gap P5 to P0 and lands on P0, tag "start", counter ×12. L1 P1-P5 light up, small amber triangles step through the 10 pairs with a counter, `\dfrac{5 × 4}{2} = 10`. L2 `12 × 10 = 120 obtuse`. L3 tag "only one gap ≥ 7 → one start".
- **sol1-answer**: L0 `\dfrac{120}{220} = ?` with "÷ 20" on top and bottom. L1 `= \dfrac{6}{11}`, chip C green with a tick (the strong motion beat).
- **sol2**: L0 row "obtuse = all − right − acute". L1 P0-P2-P6 in purple, the P6 to P0 arc marked 6, side P0-P6 highlighted "diameter". L2 the 6 diameters appear one by one, keep P0-P6 and step the third corner through the other 10 dots, `6 × 10 = 60 right`.
  L3 P0-P4-P7 in green, "every gap ≤ 5", "sum 12". L4 three pattern cards as read: (2,5,5) = P0-P2-P7, (3,4,5) = P0-P3-P7, (4,4,4) = P0-P4-P8. L5 card 1 steps round, `12`.
  L6 card 2 steps round, then shows the mirrored order (5,4,3) = P0-P5-P9, `12 × 2 = 24`. L7 card 3 steps round and lands on itself after 4 steps and after 8, `12 ÷ 3 = 4`. L8 `12 + 24 + 4 = 40 acute`.
  L9 `220 − 60 − 40 = 120`, then `\dfrac{120}{220} = \dfrac{6}{11}` with a tick. L10 pill "a check, or when you need the acute count".
- **traps**: one red card per wrong choice, the voiced one at full opacity. Sums below. L4 stays on card E with P0-P2-P6 and its square mark, `90°`, "not obtuse".
- **variant**: the 9-gon, dots pop in clockwise; L1 the question card. **try2**: PauseCard over it.
- **variant-answer**: L0 `\dfrac{9 × 8 × 7}{6} = 84`. L1 circle draws in, `9 ÷ 2 = 4½ steps`; triangle Q0-Q2-Q4 in amber, arc Q4 to Q0 marked 5. L2 "other two add to ≤ 4", bracket over Q0-Q4. L3 Q0 "start" ×9, Q1-Q4 light up, `\dfrac{4 × 3}{2} = 6`.
  L4 `9 × 6 = 54`, `\dfrac{54}{84} = ?` with "÷ 6". L5 `= \dfrac{9}{14}`.
- **recap**: L0 12-gon with P0-P2-P5 inside a shaded arc of the 6 neighbors P0-P5 (5 steps, less than half; it must not reach P6). L1 the start P0 glows, then P1-P5. L2 `<SignOff start={at(scene, 2, 0.1)} text="Now go try the variant again without me!" />`.

## Traps in one line each
A 2/11: acute, `40/220` · B 3/11: right, `60/220` · D 8/11: `220 − 60 = 160`, `160/220`, acute ones never removed · E 9/11: `60 + 120 = 180`, `180/220`, right counted as obtuse.
The voice says only 60 on D and no counts on E: show those sums as small working under the card.

## Title and Thumb
Title: `3 Corners of a 12-Gon: Obtuse or Not? | AMC 10 Probability`. It beats "Obtuse Triangle Odds in a 12-Gon" because it opens with the picture and asks for a guess.
Thumb: chip "AMC 10 Practice", hook **"How Likely Is Wide?"** ("Wide?" red). Figure: the 12-gon with the neutral triangle P1-P4-P9 and a "?" in the middle. No circle, no counts, no fractions.

## As built (differences from the plan above)
- Voice: sol2 L10 reworded to "Use it as a check, or when the question asks about acute triangles." (pill: "a check, or the acute count").
- sol1-answer: `120/220`, then `(120÷20)/(220÷20) = 6/11` as a second row; variant-answer likewise `54/84`, then `(54÷6)/(84÷6) = 9/14`; variant L0 is the linear `9×8×7÷6 = 84`.
- sol2 cards: card 2 shows the mirror order (5,4,3) in pink; the `12 × 2 = 24` / `12 ÷ 3 = 4` rows sit under the cards.
- Thumb: "How Likely Is Wide?", 12-gon with neutral triangle P1-P4-P9 and a "?".
- After review: try2 uses the try1 layout; variant 9-gon draws from frame 4; sol2 card 3 tag goes ×12 → ×4; an obtuse example triangle stays on the figure in the answer scenes.
