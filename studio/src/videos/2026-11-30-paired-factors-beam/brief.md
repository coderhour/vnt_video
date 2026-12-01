# Brief: 2026-11-30-paired-factors-beam  (amc_practice_amc10_mixed_template:c4-095, answer D = 24)

60 lines. Contract: narration.json + verify.py (do not change maths or meaning). Hook pattern: real-world setup (a roller coaster track = the W-shaped graph; a level beam = the line y = k). Sign-off: "See you at the next one!" (SignOff text same).
Thumb hook (chosen): **"Think It's 25?"** ("25" in error red #ef4343 = choice E, the k = 9 trap).
Title: "(x+1)(x+3)(x+5)(x+7) = k: How Many k? | AMC 10 Algebra" (54 chars; shares no word with the thumb).
Title + thumb pairs considered:
 (1) (x+1)(x+3)(x+5)(x+7) = k: How Many k? | AMC 10 Algebra / Think It's 25?
 (2) Four Brackets Equal k: Four Real Roots? | AMC 10 Algebra / Think It's 25?
 (3) Not 25! Four Brackets, Four Roots | AMC 10 Algebra / Pair Them Up? (spends the trap, gives the method)
 (4) A Level Beam on a Coaster Graph | AMC 10 Quartic / Hit It 4 Times? (metaphor, weak search words)
 (5) Four Real Solutions: How Many k? | AMC 10 Algebra / Four Crossings?
Picked (1): the exact equation is what someone pastes into search, and it reads as the puzzle in 37 chars; (2) runner-up but "four brackets" is vaguer than the equation itself.
Query test: "(x+1)(x+3)(x+5)(x+7)=k", "AMC 10 four real solutions", "quartic equation pair factors substitution": title + description lines 1 and 4 cover them.
meta.json description has a literal `CHAPTERS` line: replace it with tts.py's chapter list. `"mp4": "pending"` (app-first, no full render).

## Maths in one place (all asserted in verify.py)
Outer pair (x+1)(x+7) = x² + 8x + 7, inner pair (x+3)(x+5) = x² + 8x + 15. u = x² + 8x + 11 (halfway, 11 = (7+15)/2) → pairs = u − 4, u + 4 → u² − 16 = k.
u = (x + 4)² − 5 ≥ −5: u > −5 → 2 x's, u = −5 → 1 x (x = −4), u < −5 → none.
Four x's ⇔ two different u's, both > −5 ⇔ k + 16 > 0 and √(k+16) < 5 ⇔ −16 < k < 9 ⇔ k = −15 … 8 → 15 + 1 + 8 = 24.
Graph: t = x + 4 → (t−3)(t−1)(t+1)(t+3) = (t² − 1)(t² − 9). Hump t = 0: 9. Dips at t² = 5 (x = −4 ± √5 ≈ −6.24, −1.76): −16.
Crossings: k > 9 → 2; k = 9 → 3; −16 < k < 9 → 4; k = −16 → 2; k < −16 → 0.
Variant: (x+1)(x+3)(x+7)(x+9) = k. Pairs x² + 10x + 9, x² + 10x + 21; u = x² + 10x + 15 = (x+5)² − 10; u² − 36 = k; −36 < k < 64 → k = −35 … 63 → **99**. Hump value at x = −5 is 64, dips −36.

## Colours
Outer pair primary #0cc281, inner pair secondary #7b61ff, u (shared quadratic) amber #f5a524, traps #ef4343, success #21c45d. Track (graph) dark #333, beam = thick horizontal bar in #7b61ff (semi-opaque, like a wooden plank), crossing dots green.

## Core figures
A. **Coaster graph** of f(x) = (x+1)(x+3)(x+5)(x+7) (left/centre panel). Mapping: px = 160 + (x + 8)·112.5, py = 420 − y·14 (x-range −8…0 → px 160…1060; y = 0 at py 420, y = 9 at py 294, y = −16 at py 644). Draw the curve only where |y| ≤ 24 (x ∈ [−7.36, −0.64]; ends at py 84). Ground = x-axis at py 420 (brown/grey "ground" band). Zeros at px 272, 497, 722, 947 (x = −7, −5, −3, −1). Dips at (px 358, py 644) and (px 862, py 644); hump at (px 610, py 294). Axis of symmetry x = −4 at px 610 (dashed, only from sol2 L1). Vertical and horizontal scales differ (14 vs 112.5 px/unit) — normal for a graph; don't draw any angle or slope marks. Small coaster-car icon may ride the track in the intro only.
B. **u number line** (right panel): u from −10 to 10 at px 1000…1800 (40 px/unit), y ≈ 560; tick labels −5, 0, 5 (≥ 48 px). Forbidden zone u < −5 shaded red; boundary −5 a red post.
C. **Equation rows** (right panel x 1000–1880, one idea per row, ≥ 56 px KaTeX).
Keep everything above y ≈ 860.

**No leaks:** don't label 9 (choice A!) or −16 (choice B's number) on the graph before sol2; no tick labels on the y-axis before sol2. Before sol1-count L6, never show 24 or a count strip total. The answer chip appears only on sol1-count L7.

## Scenes
**intro** (L0–L1, ≤ 8 s): figure A from frame 0 (no numbers on it), a coaster car rides the track left→right during L0. L1: the beam (horizontal bar) slides down from above the hump to between hump and dips (cut, no readout); 4 crossing dots pop green one by one. No numbers.
**question**: L1–L2 question card at top (by ~8 s): "For how many integers k does (x+1)(x+3)(x+5)(x+7) = k have four different real solutions?" with the equation in KaTeX ≥ 56 px; graph stays small to the side or underneath. L3 choices row: 9 · 16 · 23 · 24 · 25 (A–E), ≥ 48 px.
**asked**: L0 Mark sweep on "integers k" + side note "k can be negative". L1 Mark on "four different real solutions"; graph beam with 4 dots, small labels "not 3, not 2".
**try1** (pause, hold 5, Countdown seconds={5}): question card + choices visible.

**sol1-pair**: big equation (x+1)(x+3)(x+5)(x+7) = k at top centre.
 - L0: a "×××" explosion ghost (messy expansion) fades out; then brackets get colour slots.
 - L1: outer brackets (x+1), (x+7) glow green, an arc connects them above; row: (x+1)(x+7) = x² + 8x + 7.
 - L2: inner brackets (x+3), (x+5) glow purple, arc below; row: (x+3)(x+5) = x² + 8x + 15.
 - L3: Mark sweep on "x² + 8x" in BOTH rows (amber); the 7 and 15 circled.
 - L4: number line chip 7 —— 11 —— 15 with "+4" arcs both sides; row: u = x² + 8x + 11 (amber box).
 - L5: rows morph: x² + 8x + 7 → u − 4, x² + 8x + 15 → u + 4; equation becomes (u − 4)(u + 4) = k.
**sol1-u**:
 - L0: row u² + 4u − 4u − 16, with +4u and −4u struck by one `\cancel` each (strike both). L1: row u² − 16 = k (box).
 - L2: question tag "one u → how many x?". L3: rows x² + 8x + 16 = (x + 4)², then u = (x + 4)² − 5.
 - L4: figure B appears: red zone u < −5; label "(x+4)² ≥ 0 → u ≥ −5".
 - L5: a dot at u = −2 (right of −5): two arrows down to "x = −4 ± √3" written as "2 values of x" (just "2 x's" chip, no formulas needed). L6: dot slides to −5 (step, not tween through labels): "1 x: x = −4"; then a dot in the red zone: "0 x".
**sol1-count**:
 - L0: goal pill "2 different u's, both > −5 → 4 x's".
 - L1: row u² = k + 16 → u = ±√(k + 16); on figure B two mirrored dots at ±r around 0 (r = √(k+16)), drawn at r = 3 (generic).
 - L2: row k + 16 > 0 → k > −16; show the dots merging at 0 when r = 0 (cut) with ✗ "only one u".
 - L3: right dot green ✓ "always > −5"; left dot moves toward the red post (step r = 3 → 4 → 5; at 5 it sits ON the post, red ✗).
 - L4: rows √(k + 16) < 5, k + 16 < 25.
 - L5: row −16 < k < 9 → strip of integer chips −15 … 8 appears (24 chips, small, one row or two rows), endpoints labelled −15 and 8; NO total yet.
 - L6: chips group-colour: 15 negatives (purple), 0 (grey), 8 positives (green); row 15 + 1 + 8 = 24.
 - L7: Answer reveal "24 — D" (Answer, chime at the END of the line).

**sol2**: figure A large (left), rows right.
 - L0: zeros dotted on the ground at x = −7, −5, −3, −1 with labels (≥ 48 px).
 - L1: gaps "2" between zeros, dashed mirror line x = −4 (px 610); a mirror-flip shimmer; row t = x + 4; relabel zeros t = −3, −1, 1, 3 (x labels fade).
 - L2: row (t − 3)(t − 1)(t + 1)(t + 3) = k.  L3: row (t² − 1)(t² − 9) (outer/inner arcs as in sol1 colours).
 - L4: hump point (610, 294) labelled "9"; row (−1)(−9) = 9.
**sol2-beam**:
 - L0: the two brackets t² − 1 and t² − 9 shown as two dots on a mini number line, 8 apart (bracket "8").
 - L1: mini line slides the pair: products shown at a few stops (e.g. (−1)(7) = −7, (−3)(5) = −15, (−4)(4) = −16, (−5)(3) = −15) — step between stops, lowest one green: (−4)(4) = −16.
 - L2: row t² = 5; both dips labelled "−16" at (358, 644), (862, 644); dashed level −16.
 - L3: beam at y = 12 (py 252): 2 crossing dots; label "k > 9: 2".  L4: beam at 9 touching hump: 3 dots (hump dot amber "touch"): "k = 9: 3".
 - L5: beam at y = 0 then y = −10 (step): 4 dots each: "−16 < k < 9: 4" (green band shading between py 294 and 644).
 - L6: beam at −16 touches both dips: 2 dots "k = −16: 2"; beam at −19: none "0".
 - L7: chip strip −15 … 8 again, "24 integers" green.  L8: pill "evenly spaced factors → mirror graph".

**traps**: one red card per wrong choice (title "Choice X: n"), stacked or swapped per line; small graph thumbnail on each for context.
 - L0 Card A "9": chips 0 … 8 (9 chips) lit, the 15 negative chips −15 … −1 shown dashed-grey then turning green with "these work too!" (k = −10 beam with 4 dots on the mini graph).
 - L1 Card B "16": the dip depth arrow "−16" on the graph, label "a height, not a count".
 - L2 Card C "23": row 8 − (−15) = 23. L3: fence-post picture: chips −15 … 8 with both ends highlighted; row 23 + 1 = 24 (green).
 - L4 Card E "25": row 24 + 1 = 25 (the +1 = "k = 9"). L5: mini graph with beam at 9: 3 dots (hump dot = two merged), "3 solutions, not 4" ✗.
**variant**: L0 equation (x+1)(x+3)(x+7)(x+9) = k big; L1 question line "how many integers k → 4 different real solutions?". (No graph numbers; may show a mini W graph without labels.)
**try2** (pause, hold 5, Countdown seconds={5}): variant equation visible.
**variant-answer**: rows: L0 (x+1)(x+9) = x² + 10x + 9, (x+3)(x+7) = x² + 10x + 21 (green/purple arcs). L1 u = x² + 10x + 15; (u − 6)(u + 6) = u² − 36. L2 u = (x + 5)² − 10 ≥ −10 (number line with red zone below −10). L3 rows −36 < k < 64 → k = −35 … 63 → 99 (green box, soft chime at end of line).
**recap**: L0 card "Pair the factors so both pairs share one quadratic" with the coloured arcs over (x+1)(x+3)(x+5)(x+7). L1 "one new letter: u² − 16 = k". L2 `<SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />`.

## Thumb (ThumbFrame, 1280×720)
Chip "AMC 10 Practice". Hook "Think It's 25?" (96 px, "25" red). Figure: the W graph (figure A shape, large, right 60%), a purple beam across it at about y = 3 with 4 green crossing dots, and the equation (x+1)(x+3)(x+5)(x+7) = k as one KaTeX line above the graph (≥ 56 px). No y-axis numbers (no 9, no −16), no answer, no choices.
