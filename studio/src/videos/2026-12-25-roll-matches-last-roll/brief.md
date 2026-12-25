# Builder brief: 2026-12-25-roll-matches-last-roll

Question `amc_practice_amc10_counting_template:c5-077` (AMC 10, level 4, no figure in the bank).
Prompt (question card, exact wording): A fair six-sided die is rolled again and again until some roll shows the same number as the roll just before it. What is the expected sum of all the rolls, including the last one?
Choices A 7, B 21, C 49/2, D 28, E 42. Answer **C, 49/2**. Variant (spinner 2, 5, 8, 9; same rule): **30**.
Core trick: after any roll the future looks the same, so one letter T = average total still to come; 6T = 21 + 5T gives T = 21, then add the first roll (3.5). Check: 7 rolls x 3.5.
`verify.py` asserts every number below. Hook pattern: **trap-first** (as assigned). Sign-off: "Now go try the variant again without me!".
Related, not a duplicate: `2026-12-25-roll-until-repeat` (a number seen ANY time before, counts rolls) and `2026-12-25-spin-until-smaller`.
App-first: `"mp4": "pending"`, no mp4 render. Replace the "CHAPTERS" line in `videos/<slug>/meta.json` with the chapter list from `tts.py`.

## Look
- A `Die` with pips: copy or import the one in `studio/src/videos/2026-12-15-seven-vs-six-and-eight/kit.tsx`.
- Colours: matching pair / "stop" = green #0cc281; "still to come" (T, average tiles) = purple #7b61ff; the first roll that we set aside = amber #f59e0b; other dice neutral white.
- "First roll" parking spot: an amber dashed box, 150 x 150, centre (1740, 170), label "first roll". It stays on screen from sol1-games L1 to sol1-answer.
- `\dfrac` for all fractions, digits at least 48 px, stage above y = 860. Narration `captions` are already digit versions.

## Global rules
- 49/2, 24.5 or C highlighted never appears before sol1-answer L1/L2. The neutral choice row is fine.
- The intro's 21 is a red "tempting" tag. Do not say what is missing there (no first-roll highlight before sol1-games).
- Never show 7 rolls or W = 6 before sol2-rolls L5. Never show 24, 6 or 30 for the spinner in variant / try2.
- Every sum or average carries its unit: "points" for sums (21, T, 3.5), "rolls" for counts (W, 6, 7).
- Example rolls are the fixed data below, never random. Dice in a row are in time order, left to right.

## Scenes (line numbers are 0-based)
**intro** (chapter "The question", at most 8 s). From frame 0: dice 4, 6, 1, 1 at x = 510, 810, 1110, 1410, y = 400, size 220. L0: red tag "21?" above the row, struck at "wrong". L1: a green ring around the two 1s, "stop"; below, "average total = ?". Never show this row's own sum (12).

**question** (hold 0.5). Full card visible from frame 0 of the scene. L0: a die rolls. L1: highlight "same number as the roll just before it", two matching dice beside it. L2: highlight "expected sum of all the rolls" and "including the last one". L3: choices A 7, B 21, C `\dfrac{49}{2}`, D 28, E 42, each pulsing as it is read, all neutral. L4: name line, no change.

**asked**. L0: "expected sum = average total over many games". L1: row 1, y = 340, dice size 100, step 130, first centre x = 420: **3, 3**, the pair ringed green, then `3 + 3 = 6`. L2: row 2, y = 580: **5, 1, 5, 2, 2**. At "two fives, but not in a row" mark both 5s with a grey dotted arc over the 1, tag "not in a row"; then ring 2, 2 and show `5 + 1 + 5 + 2 + 2 = 15`. Do not average the two games.

**try1** pause: question card, choices, `<Countdown seconds={5}>`.

**sol1-games** (chapter "Solution 1: One letter"). L0: one die (4) lands, an empty slot before it: "nothing to match". L1: a copy of the die slides to the amber "first roll" box and shows "?" there (its value will not matter); the 4 stays at the left as "just rolled". L2: a fan of six branches from the 4 (centre (260, 480)) to six next-roll dice 1 to 6 in a column, centres x = 760, y = 180 + 120(k-1), size 95; label "6 typical games". L3: dice light in turn, a counter at the right ends on `1 + 2 + 3 + 4 + 5 + 6 = 21` points. L4: branch 4 turns green with "stop"; the five others get a purple arrow "goes on".

**sol1-same**. This is the "why one letter is allowed" step, so give it room. L0: the purple arrows of 1, 2, 3, 5, 6 get "+ ?". L1: six purple tiles (110 x 110, a small die face in each), row at y = 200; legend "tile = average total still to come after that number". They look different in shade until L4. L2: equation row 1, y = 430: `6 x [4] = 21 + [1] + [2] + [3] + [5] + [6]` with tiles for the brackets; under it a small copy of the fan: "4 stops, so no [4] on the right". L3: a [4] tile flies to BOTH sides; row 2, y = 640: `7 x [4] = 21 + [1] + [2] + [3] + [4] + [5] + [6]`; keep row 1 visible. L4: the tile on the left flips [4] to [1] to [6] to [2] while the right side stays still; then all six tiles take the same purple: "all equal".

**sol1-solve**. L0: each tile turns into the letter T, "T = average total still to come after any roll". L1: the fan returns small at the left; `6T = 21 + 5T`, with "21" tied to the six next rolls and "5T" to the five purple arrows. L2: `6T - 5T = 21`, then `T = 21` points. L3: red tag "21?" from the intro returns beside it, then the amber "first roll" box pulses.

**sol1-answer** (hold 1). L0: `\dfrac{1+2+3+4+5+6}{6} = \dfrac{21}{6} = 3.5` in amber, tied to the box. L1: `21 + 3.5 = 24.5`, "first roll" under 3.5 and "still to come" under 21. L2: `24.5 = \dfrac{49}{2}` at the spoken fraction; Answer badge "C", chime at the END of the line.

**sol2-rolls** (chapter "Solution 2: Count the rolls"). L0: a row of blank dice with tick marks, "count ROLLS". L1: "just rolled" die 4, six faces, the 4 ringed, `\dfrac16` (match) and `\dfrac56` (no match). L2: `W = \text{average rolls still to come}`. L3: "1 roll for sure" and "\dfrac56 of the time: W more" as two blocks. L4: `W = 1 + \dfrac56 W`, then `W - \dfrac56 W = 1`, then `\dfrac16 W = 1`. L5: `W = 6` rolls, then `1 + 6 = 7` rolls, with the amber "first roll" under the 1. Seven blank dice in a row, first one amber, tag "on average".

**sol2-sum** (hold 1). L0: a die in the air, "fair: 3.5 on average". L1: dice 4, 6, 1, 1 roll out one at a time; the tag "last roll" lands on the final 1 only after it has landed. L2: `7 \times 3.5 = 24.5 = \dfrac{49}{2}`, green check, chime. L3: pill "Use it when the average number of rolls is quick to find".

**traps** (chapter "Common traps"). One red card per choice, letter and value; earlier cards stay small. L0 **A 7**: seven blank dice, "7 rolls, not points". L1 **B 21**: amber first die crossed out, `21 + \;?`; at "still adds" the die comes back with `+ 3.5`. L2 **D 28**: `8 \times 3.5 = 28` against `7 \times 3.5`, the eighth die red. L3 **E 42**: seven dice all showing 6, `7 \times 6 = 42` against `7 \times 3.5`.

**variant** (chapter "Your turn: a variant"). Spinner with four EQUAL slices (90 degrees each), clockwise from the top 2, 5, 8, 9, radius 280, centre (520, 450); neutral slice colours, no slice larger. L1: two slots "just before" and "now" with "=" and "stop". L2: "expected sum of all spins = ?".

**try2** pause: variant card and `<Countdown seconds={5}>`. The line hints at the first spin; show only an empty amber dashed box, no number.

**variant-sol** (hold 1). L0: fan of four branches from a "?" tile (any number), next spins 2, 5, 8, 9, `2 + 5 + 8 + 9 = 24`. L1: "1 stops, 3 go on" (do not pick which branch stops; just count them), `4T = 24 + 3T`. L2: `T = 24`; amber box pulses. L3: `\dfrac{24}{4} = 6` in the amber box. L4: `24 + 6 = 30` at the spoken "thirty", chime at the end. Small footnote after the chime: `5 \text{ spins} \times 6 = 30`.

**recap** (chapter "Recap", hold 1.5). L0: `6T = 21 + 5T` with the fan. L1: `21 + 3.5 = \dfrac{49}{2}`, the 3.5 amber "first roll". L2: `<SignOff start={at(scene, 2, 0.1)} text="Now go try the variant again without me!" />`.

## Thumb (`<slug>-thumb`, ThumbFrame, chip "AMC 10 Practice")
Hook (96 px, last word red): **"Twins? Game Over"**. Figure: dice 4, 6, 1, 1 in a row, big, green ring around the two 1s. No sum, no 21, no choice row.
Title: "2 Rolls in a Row Match: Expected Sum? | AMC 10 Probability" (58 characters).
Pairs considered:
1. "2 Rolls in a Row Match: Expected Sum?" + "Twins? Game Over" (chosen: the title is the whole puzzle in search words, and the thumb shows the stop rule at a glance)
2. "Same Roll Twice, Game Over: Average Sum?" + "Stop at Twins" (runner-up: livelier, but it misses "expected" and reads as any repeat, not back to back)
3. "This Dice Game Could Go On Forever" + "Add It Up?"
4. "21 or 24.5? The Dice Game Total" + "Until Twins Land"
5. "Roll, Roll, Match, Stop: What Total?" + "4, 6, 1, 1..."
Searches it should match: "AMC 10 expected value dice problem", "expected sum of dice rolls until same number twice in a row".
