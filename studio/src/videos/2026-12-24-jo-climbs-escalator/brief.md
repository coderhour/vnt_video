# Brief: 2026-12-24-jo-climbs-escalator

Question `amc_practice_amc8_arithmetic_template:c2-039`. Answer **60 steps, choice C (index 2)**. Variant answer **84**.
Parent `2026-11-17-escalator-steps` (two riders, speeds in steps per second, answer 80). Here it is ONE rider, Jo, on two walks, and no
speeds are given: time is measured in **beats** (1 beat = Jo's time for one slow step). Reuse the parent's Figure A (escalator) and Figure B
(step bars), its colors and layouts. Lines are 1-based within each scene.

Prompt (verbatim): "Jo walks up an escalator that moves up. She walks at a steady speed and takes \(30\) steps to reach the top. Another time she
walks up at twice that speed and takes \(40\) steps. The escalator runs at the same speed both times, and Jo climbs one step at a time. If the
escalator were stopped, how many steps would she climb to reach the top?"
Choices A–E: 35, 50, 60, 70, 120. No bank figure.

## Shared visuals
- Slow walk violet `#7b61ff` (parent's Kim), fast walk green `#0cc281` (parent's Lee), escalator's share and x amber `#f59e0b`.
- Figure A: schematic escalator, 8 visible steps, labeled only "steps". Before the pause the riders carry only tally chips (30, 40), no bars.
- Figure B (from sol1-picture L2): two bars of the same total length, 860 px. Slow 30 | 30 (430 | 430 px), fast 40 | 20 (573 | 287 px).

## Not on screen too early
- Pre-pause Figure A is a schematic, off-scale: never 60 steps, no step count equal to a choice, no bar of 30 or 40.
- "beat" not before sol1-times L1; x = 1 not before sol1-solve L3; 60 as a total and ✓ on chip C not before sol1-solve L5.
- Bracket over the bars says "stopped steps" until then.
- Variant: no beats, no bars, no 56 or 84 before variant-answer.

## As built (differs from the plan below)
- The escalator's steps move; riders climb it with counting tallies (fast ride = two thirds of the slow ride's frames).
- `asked` and both pause cards keep the full question (and choices) on screen next to the figure.
- Bars are off-scale (own shares .39 / .52, variant .4 / .6) until the total is spoken, then slide to true scale: a true bar shows the answer.
- sol1-picture colors "your feet" violet. E's two tests stand side by side. Recap 3: "Make your own: 1 beat = 1 step."

## Scenes
- **intro** L1: Jo rides up twice side by side, tallies end at 30 and 40 on "two different step counts".
- **question** L1: card on screen, name line. L2: Mark "30 steps", slow chip. L3: Mark "twice that speed", "40 steps", fast chip. L4: Mark
  "same speed both times". L5: Mark the question. L6: choice chips light as read.
- **asked** L1: escalator grey, "switched off", bracket "? steps". L2: fast ride tag "shorter ride".
- **try1**: pause card, 5 s.
- **sol1-picture** L1–L3: as the parent's sol1-picture L1–L3 (whole climb; feet + escalator; equation card).
- **sol1-times** L1: metronome icon "our own clock". L2: `1 beat = 1 slow step`; 30 steps → 30 beats. L3: `40 ÷ 2 = 20 beats`.
  L4: slow bar `30 | 30x`, tag "x steps per beat". L5: fast bar `40 | 20x`.
- **sol1-solve** L1: `30 + 30x = 40 + 20x`. L2: `30 + 10x = 40`. L3: `10x = 10`, `x = 1`. L4: `30 + 30 × 1`. L5: `= 60`, ✓ chip C, chime at line end.
  L6: `40 + 20 × 1 = 60 ✓`.
- **sol2** (parent's sol2, new numbers) L1: bars side by side, no totals. L2: overhang `40 − 30 = 10 more`. L3: "escalator: 10 fewer".
  L4: `30 − 20 = 10 beats shorter`. L5: `10 steps in 10 beats → 1 per beat`. L6: `30 + 30 = 60`. L7: "when to use" card.
- **traps** L1–L2: A. L3: D. L4: B, violet 30 from the slow bar next to amber 20 from the fast bar, `30 + 20 = 50`. L5–L7: E,
  `120 − 30 = 90`, `90 ÷ 30 = 3`; `120 − 40 = 80`, `80 ÷ 20 = 4`; `3 ≠ 4`.
- **variant** L1: Ravi, steady speed, up arrow on the escalator, 28 steps. L2: twice that speed, 42 steps. L3: "same escalator speed", "?" bracket. No choices. **try2**: pause card, 5 s.
- **variant-answer** L1: 28 beats; `42 ÷ 2 = 21` beats. L2: `42 − 28 = 14`. L3: `28 − 21 = 7`; `14 ÷ 7 = 2` per beat. L4: `28 × 2 = 56`, `56 + 28`.
  L5: `= 84`, chime; small check `42 + 21 × 2 = 84`. Bars: 28 | 56 and 42 | 42.
- **recap** L1–L2: parent's recap cards 1 and 2. L3: metronome card, then SignOff "Make your own clock!".

## Traps
- A 35: the average of 30 and 40, ignores the escalator (bank note). It is even fewer than Jo's own 40 steps.
- D 70: the two step counts added (bank note), but each walk is the whole staircase.
- B 50: what you'd get if you added 30 slow steps to the escalator's 20 steps from the fast ride.
- E 120: tested, not a known slip: the escalator would need 3 steps per beat on one ride and 4 on the other.

## Thumb
Hook "30 Steps, Then 40?". Figure A with Jo twice, chips `30 steps` and `2× speed · 40 steps`, "?" bracket. No 60, no bars, no beats.
