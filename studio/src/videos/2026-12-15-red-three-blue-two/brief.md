# Builder brief: 2026-12-15-red-three-blue-two

Question `amc_practice_amc10_counting_template:c3-011` (AMC 10, level 5): 3 Red + 3 Blue teams, round robin (15 games, no
ties). In how many of the 2^15 outcomes does every Red team win 3 and every Blue team win 2? Choices 96 / 114 / 120 / 132 / 144.
**Answer 132 (D).** `verify.py` brute-forces all 2^15 outcomes, checks every case count, every Solution 2 number, every trap
sum and the variant (brute force: 24). Duplicate check: closest videos are `2026-11-29-seven-team-loops` (count 3-cycles in a
regular tournament), `2026-12-01-six-teams-no-ties` (points), `2026-11-30-unbeaten-or-winless` (probability): different
problems and tricks. App-first: `"mp4": "pending"`, no mp4. 60 lines.

Hook pattern: **real-world setup** (soccer camp, as assigned). Sign-off: "Keep that pencil moving!" (`SignOff text`).
Title: "Six Teams, 15 Games, One Perfect Table | AMC 10 Counting". **Thumb hook: "How Many Ways?"** (no word shared with title).
Pairs considered: (1) "Red Wins 3, Blue Wins 2: How Many Ways? | AMC 10 Counting" / "Too Neat?"; (2) chosen; (3) "Think It's 120?
Count This Tournament | AMC 10 Counting" / "Red 3 · Blue 2"; (4) "2^15 Tournaments, How Many Fit? | AMC 10 Counting" / "Count Them?";
(5) "Round Robin: Red Wins 3, Blue Wins 2 | AMC 10 Counting" / "How Many Ways?". The chosen one beats (1) because its numbers
(6 teams, 15 games) read alone in ~40 chars and leave the win rule to the thumb's tags; "round-robin tournament" for search is
in description line 1.

## Vocabulary (whole video)
- **Red teams** R1, R2, R3: filled circles `#ef4343`-ish red (use a softer team red, e.g. `#e5484d`, so it is not confused
  with trap red; trap cards keep `#ef4343` + a red border). **Blue teams** B1, B2, B3: filled circles `#3b82f6`. Chips 80 px,
  labels inside 40 px white ("R1"); the team label is ≥ 40 px, any number ≥ 48 px.
- **Inside games** = Red vs Red, Blue vs Blue (drawn as edges inside each triangle). **Cross games** = Red vs Blue (the grid).
- A game result = an arrow from winner to loser (arrowhead at loser), green `#0cc281` for drawn results.
- **Loop** = the triangle's three arrows all run the same way round (each team wins once). **Ladder** = top beats middle and
  bottom, middle beats bottom (top 2 wins, middle 1, bottom 0). Ladders shown with the top team at the triangle's apex.
- **The grid** (the core visual, reuse in many scenes): 3×3 squares, cell 130 px, top-left corner at (1100, 300) → cells span
  x 1100–1490, y 300–690. Red chips left of rows at x = 1030 (row centres y = 365, 495, 625), Blue chips above columns at y = 235
  (column centres x = 1165, 1295, 1425). A **dot** (blue `#3b82f6` disc, 70 px) in cell (Ri, Bj) means **Blue Bj beat Red Ri**.
  Row-count badges right of each row at x ≈ 1560; column-count badges under each column at y ≈ 760. Keep all of it above y 860.
- Left half (x < 900) holds the two group triangles when needed: Red triangle vertices (300, 260) apex, (180, 470), (420, 470);
  Blue triangle vertices (700, 260) apex, (580, 470), (820, 470). (Equilateral-ish: side ≈ 240; no angle is claimed anywhere.)
  In grid scenes the triangles may shrink to 70% and sit stacked (Red y 200–360, Blue y 470–630) so the grid fits on the right.
- Count badges colours: Red-row badge = "inside wins" (red outline), Blue-column badge = "inside losses" (blue outline).

## Never show X before line Y
- **132** highlighted / as a result: not before `sol1-total` L2 (choice D on the question card is fine, unhighlighted). The
  green "D" highlight + chime at the END of `sol1-total` L2.
- Case results **24**, **36**: each only on its own line (`sol1-cases` L2, L4, L5, L7). The total row only on `sol1-total` L1.
- `sol2`: **84** only from `sol2-dots` L3; **78** only from L5; 24/72/36 weights only from `sol2-weights` L4–L6; 132 again at L6.
- **144** sum (84 + 27 + 27 + 6) only on `traps` L5. Variant answer **24** only at the end of `variant-ans` L4.
- No full 15-arrow tournament drawn during intro/question/try (the edges are plain grey lines, no arrows) so nothing hints a count.

## Scenes

**intro** (chapter "The question", ≤ 8 s). Frame 0: a small "soccer camp" pitch strip (green rounded rect, y 140–820) with
the six team chips on a hexagon, Reds on the left half and Blues on the right: R1 (660, 260), R2 (540, 480), R3 (660, 700),
B1 (1260, 260), B2 (1380, 480), B3 (1260, 700). L1: the 15 grey lines (all pairs) draw in quickly. L2: a "3 W" tag pops beside
each Red chip and a "2 W" tag beside each Blue chip; then a "How many ways?" pill top centre. No arrows, no counts.

**question**. L1 "Hi, I'm Vantee." keep the hexagon. L2–L4: question card top (full text, by ≈ 8 s): "3 Red teams and 3 Blue
teams play a round-robin tournament: every two of the 6 teams play once, no ties. In how many of the 2^15 outcomes does every Red
team win 3 games and every Blue team win 2?" On L3 show `15 games → 2^{15}` beside the hexagon (KaTeX). L5–L6: choices row
A 96, B 114, C 120, D 132, E 144 (each appears on its spoken word).

**asked**. L1: highlight "every one of the 15 games gets a winner" (Mark sweep). L2: row `3 × 3 + 3 × 2 = 15` = 15 wins = 15 games
(green check). Red "3 W" and Blue "2 W" tags pulse.

**try1**: pause card, `Countdown seconds={5}`, question + choices still visible.

**sol1-split** (chapter "Solution 1: inside games vs cross games"). Hexagon from intro. L1: the 3 Red–Red lines turn red, the 3
Blue–Blue lines turn blue, labels "inside: 3" under each half. L2: the 9 Red–Blue lines turn purple `#7b61ff`, label
`3 × 3 = 9 cross games`.

**sol1-red**. Focus one Red team (R1) big at left, with its 2 inside games and 3 cross games listed as small slots.
A table with three rows appears line by line:
| inside wins | cross wins needed | losses to Blue |
| 2 | 1 | 2 |   (L2)
| 1 | 2 | 1 |   (L3)
| 0 | 3 | 0 |   (L3)
L3 end: the first and last columns highlight together, pill **"Red: inside wins = losses to Blue"**.

**sol1-blue**. Same for B1 (needs 2 wins; 2 inside + 3 cross games):
| inside losses | inside wins | wins over Red |
| 2 | 0 | 2 |  (L2)
| 1 | 1 | 1 |  (L3)
| 0 | 2 | 0 |  (L3)
L3 end: pill **"Blue: inside losses = wins over Red"**. Keep both pills visible (small, top) for the next scenes.

**sol1-grid**. L1: the grid (coordinates above) draws: Red chips down the left, Blue chips across the top. L2: a legend "● = Blue
beat Red", one example dot drops into (R1, B2); then row badges appear with label "= inside wins". L3: column badges appear with
label "= inside losses". Use an example grid with dots at (R1,B2), (R1,B3), (R2,B3) and badges rows 2,1,0 and columns 0,1,2
(this is a real valid grid: rows and columns each 0/1/2).

**sol1-shapes**. Left: the Red triangle. L1: draw a loop: R1→R2→R3→R1 arrows running round; caption-tag "loop" with a small
rock/paper/scissors icon trio. L2: each team's win count "1" appears by its chip; then the loop flips direction (second loop
ghosts in) with "× 2 loops". L3: a ladder: apex team "top" with arrows to both others, middle → bottom; win counts 2, 1, 0 by the
chips; `3 × 2 = 6 ladders` (3 choices for top, 2 for middle).

**sol1-cases**. Layout: a 2×2 case table on the left (x 80–900) filled one cell per case, the grid on the right showing an
example for the current case.
- L1: Case 1 cell "Red loop × Blue loop: 2 × 2 = 4 inside". Grid badges rows 1,1,1, columns 1,1,1.
- L2: build ONE dot per row, stepping: row R1 picks a column (3 options flash), R2 (2 left), R3 (1 left) → "3 × 2 × 1 = 6 grids";
  cell shows `4 × 6 = 24`.
- L3: Case 2 cell "Red loop × Blue ladder". Badges rows 1,1,1; columns 0,1,2 (B1 = top blue: 0 losses, B2 middle: 1, B3 bottom: 2).
- L4: column B3 picks 2 of the 3 Red rows (3 options flash: {R1,R2}, {R1,R3}, {R2,R3}); the leftover Red row's dot goes to B2.
  `2 × 6 × 3 = 36`.
- L5: Case 3 cell "Red ladder × Blue loop": mirror arrow (transpose animation of the case-2 grid), `6 × 2 × 3 = 36`.
- L6: Case 4 cell "Red ladder × Blue ladder: 6 × 6 = 36 inside". Badges rows 2,1,0 (R1 top), columns 0,1,2.
- L7: column B1 shades grey ("0: empty"); R1 row fills B2 and B3; then R2's one dot is forced into B3 (B3 needs 2). Stamp "forced:
  1 grid", cell `36 × 1 = 36`.

**sol1-total**. L1: `24 + 36 + 36 + 36` (pulled from the four cells). L2: `= 132`, choice D highlights green, chime at line end.

**sol2-dots** (chapter "Solution 2: count the grid first"). Empty grid right. L1: row `Red wins: 3 × 3 = 9`, and `inside Red games: 3`.
L2: `9 − 3 = 6` cross wins for Red, `9 − 6 = 3` for Blue; "3 dots" label. L3: three dots step to spots one by one, then
`\binom{9}{3} = 84` (or "9 choose 3 = 84" written as text). L4: show a full-row grid (R2 row all dots) with a red ✗ "lost 3 cross games: needs 3 wins from 2 inside games", then a full-column grid (B1 column full) with ✗ "Blue team: 3 wins over Red > 2". L5: thumbnails of the 3 full rows +
3 full columns crossed out, `84 − 6 = 78`.
Note for the builder: a full row means that Red team lost all 3 cross games, so it would need 3 inside wins from 2 games.

**sol2-weights**. L1: badge patterns `(1,1,1)` and `(0,1,2)` in some order. L2: `(0,1,2) → 1 ladder`, `(1,1,1) → 2 loops (×2)`.
L3: `3 × 3 × 3 = 27`, `27 − 3 = 24` all-ones-row grids. L4: "columns too: 24"; then `6` grids with both → `6 × 4 = 24`.
L5: `18 + 18 = 36` grids `× 2 = 72`; the rest `78 − 6 − 36 = 36` grids `× 1 = 36` (show this subtraction small; it is the
"where from" for the last 36). L6: `24 + 72 + 36 = 132` (same green as before). L7: small "when?" pill: "cross games easy to picture".

**traps** (chapter "Common traps"). One red-bordered trap card per line, each with its sum:
- L1: A `24 + 36 + 36 = 96` (one 36-case missing, shown as a crossed-out ghost 36).
- L2: B `1 × 1 × 6 + 36 + 36 + 36 = 114` (one loop per group in case 1).
- L3: C `2 × 6 + 36 + 36 + 36 = 120` (2 loop pairs instead of 2 × 2 = 4).
- L4–L5: E: the six full-line grids un-crossed: `84 + 27 + 27 + 6 = 144`. All checked in verify.py.

**variant** (chapter "Your turn: a variant"). Five chips: R1 R2 R3 left, B1 B2 right; 10 grey lines. L2: every chip gets "2 W".
**try2**: pause card, `Countdown seconds={5}`.

**variant-ans**. Grid 3 rows × 2 columns (same cell size, columns at x 1165, 1295).
- L1: pill "Red: inside wins = losses to Blue" (2 cross games: wins 2 − w, losses w).
- L2: the Blue game arrow; Blue winner column badge 1, Blue loser column badge 2.
- L3: Red loop: rows 1,1,1; loser column picks 2 of 3 rows (3 flashes), `2 × 2 × 3 = 12`.
- L4: Red ladder: rows 2,1,0 → top row fills both, middle row goes to the loser column, forced: `6 × 2 = 12`; then `12 + 12 = 24`
  (chime at line end).

**recap** (chapter "Recap", hold 3.5). L1: card: "inside wins ↔ cross losses → a grid with known row and column counts", with the
small grid. L2: `<SignOff start={at(scene, 1, 0.1)} text="Keep that pencil moving!" />`.

## Thumb (`<slug>-thumb`, ThumbFrame)
Chip "AMC 10 Practice". Hook **"How Many Ways?"** at 96 px (dark text). Figure: the intro hexagon big (right 60% of the
frame), 3 red chips + 3 blue chips, 15 grey game lines, a "3 W" tag on each Red and "2 W" on each Blue. No numbers 132 or any
choice, no grid dots, no arrows.
