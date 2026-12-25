# Builder brief: 2026-12-24-both-teams-led

AMC 10-style, level 4, `amc_practice_amc10_counting_template:c1-307`. **Answer C = 42.** Choices A 14, B 28, C 42, D 56, E 70. Variant (end at (4, 3)): **21**.
58 lines. Hook pattern: real-world setup (a 4–4 soccer game where each team led = a path that visits both sides of y = x).
Sign-off: `<SignOff text="See you at the next one!">`. Chip "AMC 10-style". App-first: `mp4: pending`, do NOT render an mp4.
Replace the `CHAPTERS` line in `videos/<slug>/meta.json` with the chapter list from tts.py. Re-run `verify.py` after any reword
(it checks the maths, ≤ 60 lines, ≤ 100 characters per line; if you reword a line that has a `captions` entry, change that key too).
Relatives, useful as code bases: `2026-11-19-paths-under-diagonal` (table), `2026-12-22-tracks-crossed-twice` (two-sided tint, coloured paths). Do not copy their maths.
Not a duplicate: tracks-crossed-twice counts "at least 2 crossings" by cutting at a crossing and multiplying; here it is "visits both sides", total minus two groups that can't overlap.

## Figure (one component for the whole video)
Lattice dots (x, y), 0 ≤ x, y ≤ 4, **y UP**, equal units (about 150 px, so 600 × 600 px, bottom-left (0,0), whole stage above y ≈ 860).
Axis numbers 0–4 (≥ 36 px); axis names "Green goals →" (x) and "Purple goals ↑" (y) only in intro, asked and sol2-half.
Grey unit streets between neighbouring dots. Dashed dark line y = x from (0,0) to (4,4), labelled "y = x".
Region below the line: faint GREEN tint. Region above: faint PURPLE tint. A path segment takes the colour of its side (right-below = green `#0cc281`, above = purple `#7b61ff`).
Each unit step has one side only: a step touches the line only at its end. Paths always advance dot to dot, never by a diagonal tween.
Red is only for misses / traps.

Example paths (R right, U up; all checked in verify.py):
- GOOD `RRUUUURR`: (0,0)(1,0)(2,0)(2,1)(2,2)(2,3)(2,4)(3,4)(4,4). Green until (2,2), then purple. Visits both sides.
- LOW `RRURUURU`: (0,0)(1,0)(2,0)(2,1)(3,1)(3,2)(3,3)(4,3)(4,4). Never above (touches at (3,3)). All green.
- HIGH `UURURRUR`: the exact mirror of LOW: (0,0)(0,1)(0,2)(1,2)(1,3)(2,3)(3,3)(3,4)(4,4). Never below. All purple.

## Never show early
- **42** only as unmarked choice C until `sol1-answer` L4 (line 27). **28** as a result not before `sol1-answer` L3. **14** not before `sol1-table` L4.
- **70** not before `sol1-all` L4: L3 shows the fraction with "= ?". Never show 70 − 14 = 56 inside Solution 1 (it is trap D).
- In `sol1-answer` L4 show "70 − 28 = ?" and reveal 42 on the word.
- Solution 2: 7, 28, 7 each on its own line; the row "7 + 28 + 7" and "= 42" only on `sol2-middle` L4.
- Variant: 35, 14, 21 only in `variant-sol`, each on its own line. Pause cards show no paths, tints or counts beyond the plain figure.
- Never use the counts of extended tables (no dot beyond (4,4)).

## Scenes (L1 = first line of the scene)
**intro**: from frame 0, a scoreboard "GREEN 4 – 4 PURPLE" on the right and the grid on the left. L1 the scoreboard replays GOOD goal by goal (1–0, 2–0, 2–1, 2–2, 2–3, 2–4, 3–4, 4–4)
while the walker draws the same path; an "ahead" badge flashes green, then purple. L2 big "?" "scoring orders". No totals.
The full question card must be up as `question` L1 starts (≤ 10 s).

**question**: grid left, card right with the full prompt from L1; choices row A–E below the card from L1.
L1 (0,0) and (4,4) pulse with labels. L2 arrows "→ 1 unit", "↑ 1 unit". L3 the region above y = x tints purple, "at least one point above" marked in the card. L4 region below tints green, "at least one point below" marked. L5 choices pulse in turn.

**asked**: L1 small name moment, no wordmark. L2 "→ = goal for Green", "↑ = goal for Purple" chips, one step of each drawn. L3 three labels on the figure, one per clause: "Green ahead" (below), "Purple ahead" (above), "tie" (line).
L4 GOOD drawn in both colours with ✓; beside it small LOW with ✕ "only one side".

**try1**: `<Countdown seconds={5}>`, plain grid with the line, question and choices visible.

**sol1-all**: right panel. L1 two words "good paths" → "opposite: paths that miss a side". L2 eight empty step boxes 1–8; four of them fill with ↑ (positions of GOOD: 3, 4, 5, 6), the others →. L3 `\dfrac{8\cdot7\cdot6\cdot5}{4\cdot3\cdot2\cdot1}`; top row = "picks", bottom = "same 4 picks, other order". L4 "= 70", parked as "All paths: 70".

**sol1-miss**: two mini grids. L1 first LOW, title "never above"; then HIGH, title "never below". L2 a red dashed walker tries to stay on y = x (diagonal, with "?"). L3 from (0,0) the only two steps → (1,0) and ↑ (0,1), both land off the line; the two group circles are drawn side by side, NOT overlapping, "no path in both".

**sol1-table**: big grid, dots above the line show ✕ or grey "0" (blocked). Numbers in tags ≥ 48 px on dots, y ≤ x:
| y | x = 0 | 1 | 2 | 3 | 4 |
|---|---|---|---|---|---|
| 4 | | | | | 14 |
| 3 | | | | 5 | 14 |
| 2 | | | 2 | 5 | 9 |
| 1 | | 1 | 2 | 3 | 4 |
| 0 | 1 | 1 | 1 | 1 | 1 |
L1 LOW ghosted, "1" on (0,0). L2 mini rule: arrows into one dot from the left and from below, "left + below"; the dots above turn blocked. L3 fill row 0, then row 1 number by number on the words. L4 row 2: 2, 2 + 3 = 5, 5 + 4 = 9; row 3: 5, 5 + 9 = 14 (show the small sums). L5 arrow (4,3) → (4,4), copies 14; panel "never above: 14".

**sol1-answer**: L1 LOW flips over y = x into HIGH (a reflection of the whole picture, green ↔ purple; label R → U, U → R). L2 panel "never below: 14". L3 "14 + 14 = 28 miss a side". L4 "70 − 28 = 42", `Answer` badge "C · 42", chime at line end (the one strong beat).

**sol2-half**: L1 GOOD walks 4 steps and stops, stamp "halftime". L2 the five dots (0,4), (1,3), (2,2), (3,1), (4,0) light up, joined by a faint dotted band (it is the anti-diagonal, "4 goals"). L3 path RRRRUUUU, tag "0" at (4,0). L4 its mirror UUUURRRR, tag "0" at (0,4).

**sol2-side**: focus (3,1). L1 four words "RRRU, RRUR, RURR, URRR" as arrow strips, "4 ways in". L2 "RUUU, URUU, UURU, UUUR", "4 ways out"; "4 × 4 = 16". A small icon shows symmetry (half-turn swaps in and out). L3 (3,1) ringed green "already below ✓"; "miss = never above".
L4 first URRR marked "goes above" (it passes (0,1)) and the other three marked "stays below"; then UUUR marked "goes above" (it passes (3,4)), the other three "stays below". L5 "3 × 3 = 9", then "16 − 9 = 7", tag 7 at (3,1). L6 tag 7 at (1,3).

**sol2-middle**: focus (2,2). L1 six words "RRUU, RURU, RUUR, URRU, URUR, UURR"; "6 × 6 = 36". L2 RRUU and RURU marked "never above", "2 × 2 = 4". L3 UURR and URUR marked "never below", "2 × 2 = 4"; "36 − 8 = 28", tag 28 at (2,2). (RUUR and URRU visit both sides already.)
L4 row "7 + 28 + 7 = 42", chime at line end. L5 two small cards: "subtract from 70: fast", "halftime: a check".

**traps**: four red cards, one per line, mini figure beside each. L1 A "14 = never above" (LOW). L2 B "14 + 14 = 28 = the misses" (LOW + HIGH, a bin icon). L3 D "70 − 14 = 56", HIGH still inside, "never below not removed". L4 E "70 = every path".

**variant**: NEW grid, x 0–4, y 0–3, finish (4,3), line y = x drawn from (0,0) to (3,3) (it goes on past the grid, not to the finish). Card with the full variant question: "A path goes from (0,0) to (4,3), each step 1 right or 1 up. How many paths have at least one point above y = x and at least one point below it?" L1 scoreboard "4 – 3". L2 the two sides tint in turn. L3 "miss above? miss below?" with two empty check boxes.
**try2**: `<Countdown seconds={5}>`, variant grid and card visible.
**variant-sol**: L1 seven boxes, three ↑, "\dfrac{7\cdot6\cdot5}{3\cdot2\cdot1} = 35". L2 (4,3) ringed on the green side, "never below: 0". L3 the Solution 1 table returns, (4,3) = 14 ringed. L4 "35 − 14 = 21", chime at line end.

**recap**: L1 "both sides = all − misses", row "70 − 14 − 14 = 42". L2 the two separate circles, "can one path miss both ways?" "no". L3 SignOff.

## Thumb (`ThumbFrame`, 1280×720)
Chip "AMC 10 Practice". Hook at 96 px, two lines: "Not" / "56!" with 56 in red. Figure big on the right: 4 × 4 grid, dashed y = x, green tint below, purple tint above, GOOD drawn thick in green then purple, start and finish dots. No other numbers, no 42.

## Title + thumb pairs considered
1. "4–4, and Both Teams Led: How? | AMC 10 Grid Paths" + "Not 56!" (chosen: a real story in three words plus the search topic; the thumb adds the trap)
2. "Visit Both Sides of y = x: How Many? | AMC 10 Counting" + "Not 56!" (runner-up: exact, but no story to click on)
3. "70 Paths: Which Ones Switch Sides? | AMC 10 Counting" + "Over and Under?" (too close to tracks-crossed-twice)
4. "Each Team Led, Then It Tied 4–4 | AMC 10 Counting" + "How Many Orders?" (suggests a fixed order of events)
5. "Subtract Twice or Once? | AMC 10 Grid Paths" + "70 − 14?" (gives the method away)
