# Builder brief: 2026-12-24-paths-never-meet

Question `amc_practice_amc10_counting_template:c1-315` (AMC 10, level 4). Answer **175 (choice B)**.
Prompt: Ann walks from (0,1) to (3,4) and Bo walks from (1,0) to (4,3). Each step moves 1 unit right or 1 unit up. In how many
ways can they choose their two paths so that the paths have no point in common?
Choices: A 150, B 175, C 200, D 225, E 400. Variant: Ann (0,1) → (2,3), Bo (1,0) → (3,2) → **20**. `verify.py` asserts every number below.
58 lines. Hook pattern: **surprise** (as assigned): "To count paths that never meet, count paths that must meet."
Sign-off: `<SignOff text="See you at the next one!" />` on the last recap line. **Thumb hook: "Think it's 225?"**
TTS: a transcript "Anne" / "Beau" is the same sound; if `--check` flags it, use "the first walker" / "the second walker" in that line.

## Global rules
- Maths coordinates, y UP. 5×5 dots, x, y = 0..4. Origin pixel (260, 780), spacing 130 → (4,4) at (780, 260). Pixel = (260 + 130x, 780 − 130y).
  Right panel x 1000–1880. Stage stays above y ≈ 860. Axis numbers 0–4 on both axes.
- Colours: **Ann = purple #7b61ff, Bo = orange**, fixed for the whole video, with name tags at the start and finish dots. Green only for
  safe / correct, red only for a shared dot, a banned move or a wrong choice. Paths run along grid lines only, dot to dot.
- Never show **175** as a result before sol1-count line 5 (only as an unmarked choice). Never show **225** as a result before sol1-count line 4.
  Never show **20** as the variant's answer before variant-sol line 4 (20 as "paths each" in the main problem is fine);
  the main table's sum and the two-step table's squares must not be on screen during `variant` / `try2`.
- Every number the voice says is on screen at that moment (spoken "zero, one" = (0,1)).

## Sample paths (all asserted)
- GOOD (no shared dot): Ann U R U R U R = (0,1)(0,2)(1,2)(1,3)(2,3)(2,4)(3,4). Bo R U R U R U = (1,0)(2,0)(2,1)(3,1)(3,2)(4,2)(4,3).
- MEET (shares only (2,2)): Ann U R R U U R = (0,1)(0,2)(1,2)(2,2)(2,3)(2,4)(3,4). Bo R U U R R U = (1,0)(2,0)(2,1)(2,2)(3,2)(4,2)(4,3).
- CROSSED (MEET after the swap at (2,2)): Ann U R R R R U = (0,1)(0,2)(1,2)(2,2)(3,2)(4,2)(4,3). Bo R U U U U R = (1,0)(2,0)(2,1)(2,2)(2,3)(2,4)(3,4).
- MEET TWICE (shares (2,2) and (3,3)): Ann U R R U R U = (0,1)(0,2)(1,2)(2,2)(2,3)(3,3)(3,4). Bo R U U R U R = (1,0)(2,0)(2,1)(2,2)(3,2)(3,3)(4,3).

## Scenes
**intro** (chapter "The question", figure from frame 0): grid + four tagged endpoints. L1: GOOD draws on "never meet"; on "MUST meet" it fades and
CROSSED draws, with a pulse at (2,2). L2: back to GOOD.

**question** (6): question card on the right (KaTeX, "no point in common" bold), full card up by line 2. L2: pulse (0,1) → (3,4) purple.
L3: pulse (1,0) → (4,3) orange. L4: arrows → and ↑. L5: GOOD draws. L6: choice row 150 · 175 · 200 · 225 · 400, no highlight.

**asked** (2): L1: GOOD with a green check, then MEET with a red ring on (2,2) and a red ✕. L2: small zoom of two crossing grid lines: the crossing
is a dot. Keep "no shared dot" on the panel.

**try1**: `<Countdown seconds={5}>`, card + grid visible.

**sol1-total** (chapter "Solution 1: Swap the tails", 5): L2: Ann's path as six tiles "3 → and 3 ↑"; the same for Bo.
L3: `\binom{6}{3} = \dfrac{6·5·4}{3·2·1} = 20` with tags "Ann: 20", "Bo: 20". L4: "20 × 20 = 400 pairs". L5: "400 − (pairs that meet) = ?".

**sol1-swap** (5) — the key animation: L1: MEET drawn; red ring at (2,2), tag "first shared dot". L2: scissors/cut mark at (2,2); heads stay solid,
the two tails after (2,2) lift slightly and exchange COLOURS (Ann's tail becomes orange, Bo's purple); the lines themselves do not move.
L3: CROSSED: finish tags change, "Ann → (4,3)", "Bo → (3,4)". L4: the tails trade back, then forward again (double arrow ⇄); then flash MEET TWICE with (2,2) ringed as
"first" and (3,3) small and grey, to show which one is used. L5: panel: card "meeting pair" ⇄ card "crossed pair that meets", "one to one".

**sol1-must** (5): CROSSED on the grid, two tokens walk in step. L2: draw the slanted rows x + y = 1, 2, …, 7 as dashed lines; the tokens hop
row by row. L3: tokens at the start: "gap +1" (Ann left of Bo), then at the finish: "gap −1" (Ann right of Bo). gap = Bo's x − Ann's x.
L4: two mini cards: "→ → or ↑ ↑: gap stays" / "one → , one ↑: gap changes by 1". L5: a strip of the gap per row for CROSSED: **1, 2, 1, 0, −1, −2, −1**; the 0 lights red
together with the dot (2,2) as both tokens stand on it.

**sol1-count** (5): L1: "meeting pairs = crossed pairs". L2: (0,1) → (4,3) purple, "4 → 2 ↑", `\binom{6}{2} = \dfrac{6·5}{2} = 15`.
L3: (1,0) → (3,4) orange, "2 → 4 ↑", `\binom{6}{2} = 15`. L4: "15 × 15 = 225 pairs meet". L5: "400 − 225 = 175"; 175 + answer badge "B · 175" land on
the spoken number, chime at line end.

**sol2-table** (chapter "Solution 2: Meet in the middle", 7): grid left, tables right. Row = Ann's x (purple), column = Bo's x (orange).
L1: tokens on (0,1) and (1,0). L2: four mini grids of the first move: Ann ↑ Bo ↑ (x 0, 1) ✓; Ann ↑ Bo → (0, 2) ✓; Ann → Bo → (1, 2) ✓; Ann → Bo ↑ both on (1,1) red ✕.
L3: table 1 appears. L4: arrows show the rule: a box gets itself, its left, its above and its above-left neighbour from the previous table
(blank = not safe = 0). L5: box (1,2) of table 2: highlight table 1's (1,2), (0,2), (0,1): "1 + 1 + 1 = 3", then fill table 2.
L6: box (1,3) of table 3: highlight table 2's (1,2)=3, (1,3)=2, (0,2)=2, (0,3)=1: "3 + 2 + 2 + 1 = 8", then fill table 3.
L7: table 3 alone, large; on the grid the five halfway dots on x + y = 4 light up: (0,4)(1,3)(2,2)(3,1)(4,0).
```
Table 1 (1 step)      Table 2 (2 steps)       Table 3 (3 steps, halfway)
Bo:   1  2            Bo:   1  2  3           Bo:   1  2  3  4
Ann 0 1  1            Ann 0 1  2  1           Ann 0 1  3  3  1
Ann 1    1            Ann 1    3  2           Ann 1    6  8  3
                      Ann 2       1           Ann 2       6  3
                                              Ann 3          1
```
Two tables at a time at most (old one ~90 px cells, new one ~100 px); digits ≥ 48 px.

**sol2-fold** (5): L1: fold line x + y = 4 from (0,4) to (4,0); the upper-right half folds onto the lower-left: (3,4) lands on (0,1) (purple on purple), (4,3) on (1,0)
(orange on orange). Halfway dots do not move. L2: one spot, Ann (1,3) and Bo (3,1): "8 ways in, 8 ways out". L3: "8 × 8 = 8²"; all ten boxes
get a small ². L4: row sums, one by one: `1+9+9+1 = 20`, `36+64+9 = 109`, `36+9 = 45`, `1 = 1`, then "20 + 109 + 45 + 1 = 175"; soft chime.
L5: two small cards "swap tails: fast" / "table: a check on a small grid".

**traps** (chapter "Common traps", 4), one red card per line, in this order:
- D 225: "15 × 15 = 225 pairs that MEET", MEET drawn small.
- E 400: "20 × 20 = 400, every pair".
- C 200: "400 ÷ 2 = 200", next to "225 of 400 meet: more than half".
- A 150: "400 − 250 = 150", with "250" struck in red and "only 225 meet".

**variant** (chapter "Your turn: a variant", 2): a NEW 4×4-dot grid (0..3), Ann (0,1) → (2,3), Bo (1,0) → (3,2). Card "no point in common: how many?".
**try2**: `<Countdown seconds={5}>`, variant card and grid visible, no counts.
**variant-sol** (5): L1: "2 → 2 ↑: `\binom{4}{2} = 6`", "6 × 6 = 36". L2: crossed finishes: (0,1) → (3,2) "3 → 1 ↑", (1,0) → (2,3) "1 → 3 ↑".
L3: "`\binom{4}{1} = 4` each", "4 × 4 = 16 pairs meet". L4: "36 − 16 = 20", chime at line end. L5: table 2 from above with squares: "1 + 4 + 1 + 9 + 4 + 1 = 20" (two steps is halfway here).

**recap** (chapter "Recap", 3): L1: "all pairs − pairs that meet". L2: MEET ⇄ CROSSED mini animation, "swap at the first shared dot". L3: `SignOff`.

## Thumb (`lib/Thumb.tsx` ThumbFrame, 1280×720)
Chip "AMC 10 Practice". Hook "Think it's 225?" at 96 px, "225" in red. Figure on the right: the dot grid with GOOD, both paths thick, purple and
orange, big endpoint dots. No 175, no choices.

## Title / thumb pairs considered
1. "Two Walkers Who Never Meet | AMC 10 Grid Path Counting" + "Think it's 225?" (chosen: a puzzle that reads in 26 characters, the thumb names the real trap)
2. "Count Two Paths That Never Meet | AMC 10 Counting" + "Think it's 225?" (runner-up: loses the search words "grid path" and the characters)
3. "Swap Their Tails, Solve the Puzzle | AMC 10 Counting" + "Never Touch?" (gives the method away)
4. "400 Pairs of Paths: Which Never Meet? | AMC 10 Counting" + "Half of Them?" (reads like a list question)
5. "Ann and Bo Must Not Meet | AMC 10 Counting" + "No Shared Dot!" (names mean nothing in a feed)
