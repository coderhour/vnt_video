# Builder brief: 2026-12-22-share-three-max

Question `amc_practice_amc10_mock_test_template:c2-099` (AMC 10, level 5). Nonnegative x, y, z, x + y + z = 3,
max of x + xy + 2xyz. Answer **C, 9/2** at (x, y, z) = (3/2, 1, 1/2). Variant: max of x + xy + 4xyz, same
constraint → **25/4** at (5/4, 1, 3/4). All maths in `verify.py` (runs, asserts). 58 lines.
Hook: trap-first (as assigned). Sign-off: "You have got this!" (`SignOff text="You have got this!"`).

Title: `x+y+z=3: How Big Can x+xy+2xyz Get? | AMC 10 Algebra` (52 chars). **Thumb hook: "Think It's 4?"**
(5 pairs considered: "Not 4! Biggest x+xy+2xyz…" / "All Ones?"; "Split 3 Three Ways…" / "Share 3 Wisely"; "Sharing 3 Between
x, y, z…" / "Beat 4?"; "Think It's 4? x+y+z=3…" (too long); chosen: the title states the puzzle in search-friendly
symbols, the thumb carries the trap in different words.)

No geometry figure: this is an algebra video. The recurring "figure" is a **budget bar**: one horizontal bar of length 3
split into three coloured segments x (primary #0cc281), y (secondary #7b61ff), z (amber/orange), with live value labels
under each segment, and the score `x + xy + 2xyz = …` as a big KaTeX row above it. Use exact fractions on screen.

## Global rules
- Line numbers (L0, L1, …, "line 2") are 0-based, matching `at(scene, i, t)`.
- Never show 9/2, (3/2, 1, 1/2) or "3/2" as an x value before sol1-table line 2 ("Try in between…"). The question card's
  choice row shows 9/2 as a choice only (no highlight) until sol2-answer line 1.
- No green/correct highlight on choice C before sol2-answer line 1 ("The answer is C…" is line 1 of sol2-answer; chime at
  the END of that line).
- The budget bar must never show invalid states (negative segment, total ≠ 3). If animating between points, step, don't
  tween through values whose score would pass 9/2 (impossible anyway, but don't show a readout passing through 9/2,
  5 or 16/3 before the reveal; in the warm-ups only show the discrete values 4).
- Speak no decimals. On-screen decimals only as "≈ 4.41" style side notes in the table.
- Stage above y ≈ 860. KaTeX rows one idea each, end before x ≈ 1880; use `\dfrac` for every fraction (≥ 48 px).

## Scenes

**intro** (2 lines, chapter "The question", ≤ 8 s). From frame 0: the score `x + xy + 2xyz` big, under it the
constraint `x + y + z = 3`, and the budget bar split 1 | 1 | 1. L0: plug in → `1 + 1 + 2 = 4`, a big red "4?" chip.
L1: strike "4?" with a red slash, "NOT the biggest" pill.

**question** (4 lines). Full question card by ~8 s: prompt text (KaTeX) + choice row A 4, B 17/4, C 9/2, D 5, E 16/3
(neutral colours). L0 highlights "zero or bigger" and `x + y + z = 3`; L1 highlights `x + xy + 2xyz`; L2 lights each
choice as read. L3 "Hi, I'm Vantee." – nothing new.

**asked** (2 lines). L0: budget bar of 3, three segments labelled x, y, z ("share 3"). L1: the score row with a
"make it BIG" arrow/meter (no number).

**try1** pause: `<Countdown seconds={5}>`, question + choices still visible.

**sol1-tool** (chapter "Solution 1: Fix x, then balance", 5 lines).
- L0: bar 1|1|1, terms `1`, `1·1`, `2·1·1·1` → `1 + 1 + 2 = 4`.
- L1: key tool card: "fixed sum → biggest product when equal".
- L2: three rectangles with the same perimeter (e.g. 16): 7×1 (area 7), 6×2 (12), 4×4 (16, the square, green). Areas
  written inside. Only the square glows.
- L3: bar with z = 0 (z segment gone): score → `x(1 + y)`.
- L4: `x + (1 + y) = 4` → equal factors 2 and 2 → `2 × 2 = 4` (x = 2, y = 1, z = 0 shown on the bar). "4 again" pill.

**sol1-fix** (9 lines).
- L0: x segment gets a lock icon ("frozen"); y and z segments stay live.
- L1: brace over y and z: `y + z = 3 − x`.
- L2: `x + xy + 2xyz = x + x·(y + 2yz)`; box the bracket.
- L3: `y + 2yz = 2 · y · (z + \tfrac12)` (use dfrac); colour factor y purple, factor (z + 1/2) orange.
- L4: `y + (z + 1/2) = 7/2 − x`; show the 1/2 being added: (3 − x) + 1/2.
- L5: tie back to the square card (small rectangle icon, sides y and z + 1/2).
- L6: both factors become `\dfrac{1}{2}(\dfrac72 − x)` (equal bars).
- L7: `2 × \dfrac12 × \dfrac12 = \dfrac12`.
- L8: final boxed row `score ≤ B = x + \dfrac{x}{2}\left(\dfrac72 − x\right)^2`. Keep this B row pinned at the top for
  sol1-table and sol2-gap.

**sol1-table** (4 lines). Table with columns x | B. Fill rows in spoken order:
- L1: x = 1 → 33/8, x = 2 → 17/4 (side note ≈ 4.13, 4.25).
- L2: x = 3/2 → **9/2** (inserted between the two rows; this is the first time 9/2 or 3/2 appears as a value). Small
  primary-colour highlight (not the final answer chime yet).
- L3: x = 5/4 → 565/128 (≈ 4.41), x = 7/4 → 567/128 (≈ 4.43), both a little below 9/2. Optional: a small dot plot of
  B(x) through these 5 points on x ∈ [1, 2], peak at 3/2. If you draw a curve, draw the true B(x) (verify.py's formula)
  and keep its y-axis labels to the table values only.

**sol1-reach** (4 lines). Budget bar now at x = 3/2.
- L0: `y + z = 3/2`.
- L1: `y = z + 1/2` → bar shows y = 1, z = 1/2.
- L2: three term chips: `x = 3/2`, `xy = 3/2`, `2xyz = 2·\dfrac32·1·\dfrac12 = \dfrac32`; sum `= 9/2` (each 3/2 – show the
  three equal chips side by side, the "aha").
- L3: choice row: grey out A (4) and B (17/4) with "too small".

**sol2-gap** (chapter "Solution 2: Prove nothing beats it", 6 lines).
- L0: B row pinned; question mark between the table rows.
- L1: `gap = \dfrac92 − B`.
- L2: small graph of the gap for x ∈ [0, 3] (true function (2x−3)²(4−x)/8, values 9/2 at 0, 0 at 3/2, 9/8 at 3; draw it unlabelled except the touch point):
  touches the x-axis at x = 3/2 and stays above. Mark the touch point.
- L3: `(2x − 3)^2` appears next to the touch point.
- L4: `\dfrac92 − B = \dfrac{(2x − 3)^2(4 − x)}{8}`. Optional in-between row (multiply by 8):
  `36 − 57x + 28x^2 − 4x^3 = (2x−3)^2(4−x)` — show it if space allows (it's what "multiply out and match" means).
- L5: under (2x − 3)² write "≥ 0"; under (4 − x) write "> 0 (x ≤ 3)".

**sol2-answer** (4 lines). L0: `score ≤ 9/2`; red X over D (5) and E (16/3). L1: choice C turns green, Answer badge
`9/2`, chime at end of line. L2–L3: two small cards "Table: fast on test day" / "Gap proof: sure".

**traps** (chapter "Common traps", 6 lines). Trap cards with red borders:
- L0–L1: card A `4`: `(1,1,1): 1 + 1 + 2 = 4`; `z = 0: 2 × 2 = 4`. L1 adds the fix `y = z + 1/2`.
- L2–L3: card B `17/4`: whole-number table on B: x = 0 → 0, x = 1 → 33/8, x = 2 → 17/4, x = 3 → 27/8 (best 17/4);
  L3 an arrow "peak between 1 and 2". Show only x = 1 and 2 if space is tight.
- L4–L5: cards D `5` and E `16/3` with a ceiling line at 9/2 drawn under them ("above the ceiling").

**variant** (chapter "Your turn: a variant", 2 lines). Budget bar of 3 again; score `x + xy + 4xyz` with the **4** in
red/bold. L1: "Largest?".

**try2** pause: `<Countdown seconds={5}>`, the variant still visible.

**variant-sol** (5 lines).
- L0: `y + 4yz = 4 · y · (z + \dfrac14)`.
- L1: `y + (z + 1/4) = 13/4 − x` → `score ≤ x + x\left(\dfrac{13}{4} − x\right)^2` (4 × 1/2 × 1/2 = 1, a side note).
- L2: mini table x = 1 → 1 + 81/16 = 97/16, x = 5/4 → 25/4, x = 3/2 → 3/2 + 3/2·(7/4)² = 3/2 + 147/32 = 195/32 (all
  below 25/4 except 5/4; verify if you add more rows: B2(x) = x + x(13/4 − x)²); bar at y = 1, z = 3/4.
- L3: chips `5/4 + 5/4 + 15/4 = 25/4`, green.
- L4: `\dfrac{25}{4} − B = \dfrac{(4x − 5)^2(4 − x)}{16} ≥ 0`.

**recap** (chapter "Recap", 3 lines). L0: three step chips "Fix one variable" → "Equal factors, fixed sum" → L1 "Best
last variable + squared gap". L2: `<SignOff start={at(scene, 2, 0.1)} text="You have got this!" />`.

## Thumb
`ThumbFrame`, chip "AMC 10 Practice", hook **"Think It's 4?"** (96 px, "4?" in red #ef4343). Figure: the score
`x + xy + 2xyz` huge in KaTeX, and under it the budget bar of 3 split into x | y | z segments (equal 1|1|1 with a red
"= 4?" tag, or unlabelled). Never show 9/2, the 3/2 split or the choice row.
