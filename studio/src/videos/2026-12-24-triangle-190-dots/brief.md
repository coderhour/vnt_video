# Builder brief: 2026-12-24-triangle-190-dots

Question `amc_practice_amc10_geometry_template:c1-949` (AMC 10, level 4). Triangle (0,0), (n,1), (1,n), n > 1, exactly 190 lattice points strictly inside; find n.
Choices A 19, B 20, C 21, D 28, E 38. Answer **B, 20**. `verify.py` asserts all numbers. 56 lines.
Hook: trap-first (as assigned). Sign-off: "Now go try the variant again without me!".

## The figure (shared by every scene)
Always the SMALL version, n = 6. Maths plane, y UP. Left panel: unit 90 px, origin (0,0) at pixel (180, 800), so px = 180 + 90x, py = 800 − 90y.
Grid dots x, y = 0…7 (pixels 180–810 × 170–800). Right panel for text/equations: x from 900 to 1860. Keep everything above y ≈ 850.
- Corners: O (0,0) → (180,800); P (6,1) → (720,710); Q (1,6) → (270,260). Labels ≥ 48 px, outside the triangle: "(0, 0)", "(n, 1)", "(1, n)".
- 15 inside dots: x ≥ 1, y ≥ 1, x + y ≤ 6. Slanted rows (constant x + y): sum 2 (1,1); sum 3 (1,2),(2,1); sum 4 three; sum 5 four; sum 6 (1,5)…(5,1) five.
- 7 edge dots: O and (1,6),(2,5),(3,4),(4,3),(5,2),(6,1), all on x + y = 7.
- Colours: triangle outline purple #7b61ff with light fill; inside dots green #0cc281; edge dots amber #f59e0b; outside dots grey.
- Put a pill "small version: n = 6" by the figure whenever the grid dots are visible, so nobody counts 15 and expects 190.
- Draw all dots inside the triangle at full size and contrast; draw edges thin (≤ 5 px) with edge dots on top. (1,1) must read as clearly inside.

## Global rules
- Never show n = 20, "20 × 19" or B highlighted before sol1-solve line 5/6 (the plain choice row is fine). The try-value 20 × 20 = 400 appears on line 4.
- Never show the general formula n(n − 1)/2 before sol1-solve line 2; no row counts before sol1-rows line 2.
- Never show 11 as the variant answer before variant-sol line 4 ("11 × 12 = 132" is allowed on line 3).
- Never state a true value of n on the figure other than the "small version: n = 6" pill. No sweeping readout of n or of the dot count.
- Coordinates on screen always as (n, 1); captions for those lines are already set in `narration.json` `captions`.

## Scenes (lines numbered from 0)
**intro** (≤ 8 s). Figure from frame 0: triangle, corner labels, big text "190 dots inside" on the right, "n = ?". No grid dots yet, so no n = 6 pill needed. L0: "19?" in red. L1: red cross on 19, and a faint slanted dashed line just inside the long edge (a hint of "one row"), no count.

**question** (hold 0.6). Full question text on the right: "For an integer n > 1, the triangle with vertices (0, 0), (n, 1) and (1, n) has exactly 190 points with integer coordinates strictly inside it. What is n?" The full card must be up from the start of the scene.
L0 pulse each corner as named. L1 mark "n > 1". L2 mark "190" and "strictly inside". L3 choice row A 19 · B 20 · C 21 · D 28 · E 38. L4 name line, no change.

**asked**. Fade in the grid dots + n = 6 pill. L0: inside dots turn green, edge dots amber with label "edge: don't count". L1: two outlines, small triangle growing in whole steps (n = 3, 4, 5, 6; step, don't tween), label "bigger n → more dots". Right: goal pill "inside dots = 190 → n = ?".

**try1** pause: question + choices + `<Countdown seconds={5}>`.

**sol1-small** (chapter). L0: figure with n = 6 pill, inside dots neutral grey for now. L1: highlight the bottom edge O→P in amber; bracket "6 across", "1 up"; ring P "height 1 only here".
L2: grey out the y = 0 row (label "y = 0: outside"); short up arrows from the edge to the y = 1 dots x = 1…5. L3: mirror: dashed line y = x, left edge highlights, x = 0 column greys out; write `x \ge 1,\; y \ge 1`.

**sol1-rows**. L0: long edge highlights; check rows `6 + 1 = 7`, `1 + 6 = 7`, then `x + y = 7`. L1: chips "x + y = 2, 3, 4, 5, 6".
L2: the sum-2 dot lights green, label "1". L3: next rows light one after another with their dots joined by a thin slanted line, labels 2, 3, 4, 5 (a different tint per row; labels placed outside the triangle at the upper-left end of each row or in a right-side table "sum → dots").
L4: `1 + 2 + 3 + 4 + 5 = 15`. L5: ring the last row: "n = 6" vs "last row: 5 = n − 1" (this kills the trap; hold it).

**sol1-solve** (hold 1). Figure may shrink to the left. L0: `1 + 2 + 3 + \cdots + (n-1)`. L1: the 1–5 staircase of green dots and a purple upside-down copy slide together into a full 5 × 6 dot rectangle; brackets "n − 1 rows", "n in each row".
L2: `\text{inside} = \dfrac{n(n-1)}{2}`. L3: `\dfrac{n(n-1)}{2} = 190` then `n(n-1) = 380`. L4: `20 \times 20 = 400` with "a bit too big". L5: `20 \times 19 = 380` ✓, arrow from 20 to n. L6: Answer badge "B · n = 20", choice B green, chime at line end.

**sol2-area** (chapter). Figure n = 6 with the square (0,0),(6,0),(6,6),(0,6). L0: square outline draws; the three pieces outside the triangle get tints: bottom (0,0),(6,0),(6,1); left (0,0),(0,6),(1,6); corner (6,6),(6,1),(1,6). Side labels "n".
L1: both thin pieces light; `\dfrac n2 + \dfrac n2 = n` (base n, height 1 labels). L2: corner piece lights, legs labelled "n − 1", right-angle mark at (6,6); `\dfrac{(n-1)^2}{2}`.
L3: pieces slide away; rows `n^2 - n - \dfrac{(n-1)^2}{2}` → `= \dfrac{2n^2 - 2n - n^2 + 2n - 1}{2}` → `= \dfrac{n^2-1}{2}` (show the in-between row).

**sol2-edge**. L0: long-edge dots light left to right with x labels 1…6 beneath as "x = 1, …, n"; "n dots". L1: short edges highlight with no dot between the ends ("only 1 up in n steps"); O lights "+1". L2: `\text{edge} = n + 1`.

**sol2-pick** (hold 1). L0: Pick card `\text{area} = \text{inside} + \dfrac{\text{edge}}{2} - 1`; small check in a corner for n = 6: `17.5 = 15 + 3.5 - 1`. L1: `\dfrac{n^2-1}{2} = 190 + \dfrac{n+1}{2} - 1`.
L2: `n^2 - 1 = 380 + (n + 1) - 2`. L3: `n^2 - n = 380`, `n(n-1) = 20 \times 19`, `n = 20` ✓ (soft chime at end). L4: pill "Pick's theorem: good when dots don't line up in neat rows".

**traps** (red-bordered cards, one at a time).
- L0–1 **A 19**: L0 `1 + 2 + \cdots + 19 = 190`, ring the 19, "last row = n − 1". L1 `n = 19:\; 1 + 2 + \cdots + 18 = 171` ✗.
- L2 **C 21**: "edge dots = n + 1 = 20 + 1 = 21" ✗, "asked: n".
- L3 **D 28**: `\dfrac{28 \times 27}{2} = 378` ✗ vs 190.
- L4–5 **E 38**: L4 `38 \times 10 = 380`. L5 "not neighbors" ✗ beside `n(n-1)`; optional `\dfrac{38 \times 37}{2} = 703`.

**variant** (chapter). Same triangle, n = 6 pill. L0 corner labels. L1: inside dots green AND edge dots amber both pulse; card "inside + edge = 67, n = ?".
**try2** pause: variant card + `<Countdown seconds={5}>`.

**variant-sol** (hold 1). L0: O lifts off, `67 - 1 = 66`. L1: rows light 1…5 then the long edge (6 dots at n = 6), label "last row = n". L2: `1 + 2 + \cdots + n = \dfrac{n(n+1)}{2} = 66`.
L3: `n(n+1) = 132 = 11 \times 12`. L4: `n = 11` badge, chime at line end.

**recap** (hold 1.5). L0: figure with coloured rows, card "Count in slanted rows. Check the LAST row." L1: Pick card. L2: `<SignOff start={at(scene, 2, 0.1)} text="Now go try the variant again without me!" />`.

## Thumb (ThumbFrame, chip "AMC 10 Practice")
Hook: **"n = 19?"** (19 in red). Figure: the triangle, big, filled light purple, NO dots drawn (dots would show 15, not 190), "190 dots" written large inside it, corner labels (n, 1) and (1, n). Never 20, no choice row.
The triangle is widest along x + y = 7's side, so centre the text near (2.3, 2.3) in maths units and check that it stays inside; if it does not fit, use a pill with an arrow.

Title + hook pairs considered:
1. "190 Dots Inside: How Big Is It?" + "n = 19?" (chosen: concrete number, clear question, and the hook adds the trap)
2. "A Slanted Triangle Hides 190 Dots" + "n = 19?" (runner-up: no question in the title)
3. "Count 190 Dots Without Counting" + "Find n"
4. "The Last Row Trap: 190 Dots" + "19 or Not?" (gives the trap away)
5. "One Triangle, 190 Dots, One n" + "Think 19?"

## Description
`CHAPTERS` in `videos/<slug>/meta.json` is a placeholder: replace it with the chapter lines from `tts.py`.
