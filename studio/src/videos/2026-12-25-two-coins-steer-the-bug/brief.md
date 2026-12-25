# Builder brief: 2026-12-25-two-coins-steer-the-bug

Question id: `amc_practice_amc10_mock_test_template:c2-081` (AMC 10, level 4, no figure in the bank)
Prompt: A bug starts at the origin of a grid. Each second it moves one unit north, south, east, or west, each with probability 1/4, independently. What is the probability that the bug is back at the origin after 8 seconds?
Choices: A 35/512, B 1225/16384, C 175/2048, D 1225/8192, E 35/128. Answer **B = 1225/16384**. Variant answer **1/16**.
Core trick: the 2D random walk is two independent coin flips, one per diagonal (u = x + y, v = x − y), so the chance is (70/256)².

Hook pattern: "surprise" (as assigned): after 8 random steps, home is the single most likely spot (4900 of 65536 routes; the next best spots, (±1, ±1), get 3920 each).
59 lines. App-first: no mp4 (`"mp4": "pending"`). `verify.py` asserts every number. Near relative, not a duplicate: `2026-12-22-cube-bug-back-home` (counts routes on a cube).

## Global rules
- 1225/16384 and 4900/65536 only appear as results from `sol1-total` L1–L2 on. Before that 1225/16384 is just one of five plain chips (`question` L4). Chip B turns green at `sol1-total` L2.
- 4900 never before `sol1-total` L0. The route heat map in `intro` and `sol2-home` L6 carries NO numbers.
- Blue / orange coins, diagonals and half moves never appear before `sol2-coins` L0. In Solution 1 no diagonal lines at all.
- 1/16 never before `variant-answer` L4.
- Colors: Solution 1: north-south pairs purple `#7b61ff`, east-west pairs teal `#0ea5e9`. Solution 2: blue diagonal `#3b82f6`, orange diagonal `#f59e0b`. Green `#0cc281` = answer, red `#ef4343` = trap cards only.
- North is up on screen (smaller y), east is right. Always show a small N/E/S/W compass next to the grid.
- Home = a small house icon at the origin. The bug moves along whole unit steps, dot to dot; in Solution 2 it may stop at the middle of a unit square (a half move), and that is said aloud.
- Fractions in `\dfrac`, digits at least 48 px; stage above y = 860; chime at the END of the answer lines. L0 = first line of a scene, as in `at(scene, i)`.

## Shared drawings
- `Grid`: dot grid, x and y from −3 to 3, unit 100 px, origin at screen (480, 470): (x, y) → (480 + 100x, 470 − 100y). Equal units both ways, so diagonals are truly 45°.
- `Bug(route)`: example loop H1 = E N N W W S S E: (1,0) (1,1) (1,2) (0,2) (−1,2) (−1,1) (−1,0) (0,0). It only visits home at the end.
- `Strip(route)`: eight cards 100 × 120 for seconds 1–8, each an arrow plus its letter N/E/S/W.
- `Heat`: dots tinted by the chance of ending there after 8 steps (darkness ∝ C(8,(8+x+y)/2)·C(8,(8+x−y)/2)); only points with x + y even are reachable, the others stay plain grey. No labels.
  Home is darkest: be sure the step to (±1, ±1) is visible (4900 vs 3920).

## Scenes
**intro** (chapter "The question", 2). Frame 0: grid, house, bug at home. L0: the bug runs H1's first 5 steps, then a "?" over it. L1: `Heat` fades in, a ring pulses on home. No numbers.

**question** (7). Full card up from the scene's first frame, exact bank text, grid with house and bug beside it. L0: marks "origin", then "one unit north, south, east, or west" with four arrows from the origin.
L1: marks `\dfrac14` and "independently"; `\dfrac14` on each arrow. L2: marks "back at the origin" and "8 seconds". L3–L6: chips A, B, C, then D and E, one row at y about 760, each on its words. In this scene draw the grid only from −2 to 2 (bottom row y = 670), so it clears the chips.

**asked** (3). L0: name line. L1: bug at (1, 1) with four fresh arrows, each `\dfrac14`; it moves, and the same four arrows appear again. L2: route N S E E N W W S: it is home after second 2 (grey tick "home early, that's fine"),
and home again after second 8 (ring). Counter "second 1…8".

**try1** pause, `hold: 5`, `<Countdown seconds={5}>`, question and choices visible.

**sol1-balance** (chapter "Solution 1: Sort the Routes", 4). L0: `Strip` with eight blanks, "4 choices" under each, `4^8`. L1: `4^8 = 65536`. L2: H1 in the strip; link one N to one S (purple), then E to W (teal).
L3: all four links; "8 moves = 4 pairs"; an empty table with columns "north-south pairs", "east-west pairs", "routes home" and rows 0+4, 1+3, 2+2, 3+1, 4+0.

**sol1-cases** (10). Table on the right (rows fill as each number is said), strip and working on the left.
- L0 row 0+4, strip E E E E W W W W. L1: pick four seconds (four slots light one after another), `8 \times 7 \times 6 \times 5 = 1680`. L2: "same four, 24 orders" with `4 \times 3 \times 2 \times 1 = 24`, then `\dfrac{1680}{24} = 70` into the table.
- L3 row 1+3: N takes one of 8 slots, S one of the 7 left, `8 \times 7 = 56`. L4: `\dfrac{6 \times 5 \times 4}{6} = 20` with "3 easts, 6 orders", the other three slots become W. L5: `56 \times 20 = 1120` into the table.
- L6 row 2+2: four purple slots light, 70. L7: `\dfrac{4 \times 3}{2} = 6` for N/S, then the same for E/W in teal. L8: `70 \times 6 \times 6 = 2520`.
- L9: the small grid turns a quarter turn (compass labels too: N-S becomes E-W); rows 3+1 and 4+0 fill with 1120 and 70, thin links to rows 1+3 and 0+4.

**sol1-total** (4). L0: `70 + 1120 + 2520 + 1120 + 70 = 4900`. L1: `\dfrac{4900}{65536}`. L2: "÷ 4" on top and bottom, `= \dfrac{1225}{16384}`, chip B green, chime at the line END (one strong beat).
L3: `4900 = 70 \times 70` with a purple "?".

**sol2-coins** (chapter "Solution 2: Two Hidden Coins", 5). Grid zoomed: origin and its four neighbors, unit 260 px, so half-square centers (±½, ±½) are visible. Blue line y = x and orange line y = −x through the origin.
- L0: solid grey arrow (0,0) → (1,0). L1: blue arrow (0,0) → (½, ½), then orange arrow (½, ½) → (1, 0); they form a right-angled roof over the grey arrow. Label "½ diagonal" on each.
- L2: the other three steps, each as blue then orange: N (0,0) → (½, ½) → (0, 1); S (0,0) → (−½, −½) → (0, −1); W (0,0) → (−½, −½) → (−1, 0). Slide one at a time.
- L3: blue coin with sides "NE ↗" / "SW ↙", orange coin with sides "NW ↖" / "SE ↘".
- L4: 2 × 2 table: NE+SE = east, NE+NW = north, SW+SE = south, SW+NW = west; each `\dfrac12 \times \dfrac12 = \dfrac14`.

**sol2-home** (8). L0: grid with the two diagonals through home; a bug pushed along blue, then orange pushes: they never bring it back to home. L1: blue tally "4 NE, 4 SW", orange tally "4 NW, 4 SE", the bug at home.
(H1 as coins: blue + + + − − − − +, orange SE NW NW NW NW SE SE SE; use it for the tallies.) L2: eight blue coins, `2^8 = 256`, `70` with a mini copy of the "pick 4 of 8" working from `sol1-cases`.
L3: `\dfrac{70}{256} = \dfrac{35}{128}` ("÷ 2"). L4: the same in orange, "×" between. L5: `\dfrac{35}{128} \times \dfrac{35}{128} = \dfrac{1225}{16384}`, check next to Solution 1's result, chime at the END.
L6: `Heat` again, tilted axes along the two diagonals; bars for one coin (1, 8, 28, 56, 70, 56, 28, 8, 1 for 0–8 heads, middle bar highlighted), ring on home. L7: pill "N, S, E, W equally likely → two coins".

**traps** (chapter "Common traps", 4). One red card at a time, its chip with the value at the top left (the voice says the letter; the chip shows the fraction).
- E (L0): `\dfrac{70}{256} = \dfrac{35}{128}`; blue balanced ✓, orange not (bug on the orange diagonal at (−1, 1), away from home).
- D (L1): `2 \times \dfrac{1225}{16384} = \dfrac{1225}{8192}`, the "2 ×" struck out in red; "blue AND orange → multiply".
- C (L2): `\dfrac{70}{256} \times \dfrac{20}{64} = \dfrac{175}{2048}`; orange row of 6 coins with two empty places, "8 flips each".
- A (L3): `\dfrac{70}{256} \times \dfrac14 = \dfrac{35}{512}`; below, `\dfrac14 = \dfrac{64}{256} < \dfrac{70}{256}`.

**variant** (chapter "Your turn: a variant", 2). Grid, house at (0, 0), flag at (2, 0), "4 steps". No example route.
**try2** pause, `hold: 5`, `<Countdown seconds={5}>`, grid and question visible, the two coins shown blank.

**variant-answer** (5). L0: two grey steps (0,0) → (1,0) → (2,0), each split into its roof: 2 NE and 2 SE. L1: four blue coins, `3 - 1 = 2`, NE NE NE SW. L2: the SW slides through the four places (4 rows), `2^4 = 16`, `\dfrac{4}{16} = \dfrac14`.
L3: four orange coins SE SE SE NW, `\dfrac14`. L4: `\dfrac14 \times \dfrac14 = \dfrac{1}{16}` green, chime at the END; small side note "check: 16 of 256 routes ✓".

**recap** (chapter "Recap", 3). L0: grid with the four arrows, the two diagonals with their coins. L1: "one coin, then multiply" with `\left(\dfrac{35}{128}\right)^2`. L2: `<SignOff start={at('recap', 2, 0.1)} text="Keep that pencil moving!" />`.

## Title and Thumb
Pairs considered (title hook / thumb hook):
1. "8 Random Steps: Is the Bug Home?" / "Lost for Good?" (chosen)
2. "This Bug Has Two Secret Coins" / "Which Way Next?"
3. "Think It's 35/128? Half the Work!" / "Only One Coin?"
4. "A Lost Bug's Most Likely Spot" / "Guess Where!"
5. "65,536 Routes: How Many Go Home?" / "Don't List Them"
1 beats 2 because it states the actual puzzle in 32 characters and doesn't give away the coin trick.

`Thumb` (`ThumbFrame`): chip "AMC 10 Practice". Hook 96 px "Lost for Good?" ("Lost" in red). Figure: big dot grid with the house at the origin, the bug at (2, 1) after the trail (0,0) → (0,1) → (1,1) → (1,2) → (2,2) → (2,1), and four grey
arrows around the bug. No numbers, no fractions, no diagonals, no coins.
