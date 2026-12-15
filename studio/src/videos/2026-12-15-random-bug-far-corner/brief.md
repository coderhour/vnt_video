# Build brief: 2026-12-15-random-bug-far-corner

AMC 10-style explainer, question `amc_practice_amc10_mock_test_template:c2-043` (difficulty 5). Answer **10** (third
choice, index 2). Variant (random bug on an octahedron, to the opposite corner) answer **6**.
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

**Near-twins (keep visuals different):** `2026-10-30-ant-on-cube` (AMC 8: same cube, chance of reaching the far corner in
3 steps; it drew colored paths on the cube and a 3-2-1 product) and `2026-12-15-tesseract-bug-chase` (same "group by
distance, one equation per group" method on a 4D cube). Here the signature visual is the **layer ladder** (below), not paths.

Bank prompt (verbatim on the question card): "A bug is on one vertex of a cube. Each minute it crawls along an edge chosen
at random, with each of the three edges at its vertex equally likely, to a neighboring vertex. What is the expected number
of minutes until the bug first reaches the vertex opposite its starting vertex (three edges away)?"
Choices (in this order): 7, 9, 10, 12, 14.

Hook pattern: **real-world setup** ("Ezekiel's stopwatch is running. His bug has no clue where the far corner is!").
Trap-first was assigned but NOT used: the bank's most tempting trap is 9 (the wait from two edges away), the choice right
next to the answer 10, so naming it would narrow the answer. The hook makes no size claim and names no method.

## LETTER RULE
The start corner is never lettered (it's "the start"); only the far corner is **G**. Choice chips are shown **without
letters A–E** (values only), and the narration never says "choice C"; the reveal highlights the **10** chip by value.
Unknowns: `E_1, E_2, E_3` (KaTeX subscripts, ≥ 56 px rows), and in Solution 2 `T` and `S`; variant `W`.

## TTS notes
- "E one / E two / E three" must sound like letter E + number. If `--check` hears "ee", "he" or "eon", reword minimally
  ("E sub one") and list the change. Same for "T" ("tee", not "tea" is fine), "S" ("ess") and "W" ("double you"); if "W"
  mangles, use "the wait W" once and keep the rest. No line starts with a bare letter; keep it that way.
- "G" alone ("lands on G") may come out as "gee": fine.

## Global rules
- Full question card AND the choice row (7, 9, 10, 12, 14) on screen by ~8 s: both appear at question L1 ("Hi, I'm Vantee.").
- Never show 10, a ✓ on the 10 chip, "E₃ = 10" or "9 + 1 = 10" before sol1-solve L6. Never show E₁ = 7 / E₂ = 9 before
  sol1-solve L4, T = 2 before sol2 L4, S = 7 before sol2 L6.
- Pre-pause scenes (intro, question, asked, try1): no distance numbers on corners, no layer ladder, no fractions 1/3, 2/3.
- Never show the variant's answer 6, W = 5, or the octahedron's equations before variant-answer.
- Shown == said: the numbers listed per line are the full set of NEW numbers for that line. Every spoken result stays on
  screen ≥ 2 s. Numbers ≥ 48 px; use `\dfrac` (never `\tfrac`) for 1/3, 2/3, 1/2, 1/4. One equation per row; never chain
  false equations (write `3E_1 = 3 + 2E_1 + 4` and `E_1 = 7` as two rows).
- Answer reveals (sol1-solve L6, variant-answer L5): strong motion beat + chime at the END of the line.
- Traps in error red `#ef4343`; correct values success `#21c45d`.
- No figure lengths exist in this problem, so there is no off-scale concern. Draw the cube as an oblique cube (below);
  don't add any measurement.

## Shared figure: the cube
Corner (x,y,z) ∈ {0,1}³, start = (0,0,0), G = (1,1,1). Screen position (big version, scale 1):
`P = (700 + 300x + 160z, 640 − 300y − 120z)`, so start = (700,640) bottom-front-left and G = (1160,220) top-back-right.
Draw all 12 edges; the three edges at the hidden back-bottom-left corner (0,0,1) are dashed light grey.
Corners are 26 px dots. Start: dark ring `#333` + label "start". G: green `#21c45d` star-dot + label "G".
The bug: a small cartoon bug sprite (or a rounded body + 6 legs in `#7b61ff`) that hops corner to corner along edges
(never through faces; move dot to dot with a short tween ALONG the edge).
Distance colors (from sol1-layers on): distance 1 = teal `#0cc281`, distance 2 = violet `#7b61ff`, distance 3 (start) = dark `#333`.
Distance of corner (x,y,z) from G = number of zero coordinates.

## Signature visual: the layer ladder (sol1-moves onward)
Right half (x 1000–1860): four columns left→right: `3` (start, 1 dot), `2` (3 dots), `1` (3 dots), `G` (1 green dot),
columns at x = 1060, 1320, 1580, 1800, dots stacked vertically around y = 430 (gap 110). Column headers "distance 3 / 2 / 1 / 0".
Arrows between neighbouring columns carry the chance label (one-step chances), added only when spoken:
3→2 `3/3`, 2→1 `2/3`, 2→3 `1/3`, 1→G `1/3`, 1→2 `2/3`. Forward arrows teal above, backward arrows red-orange below.
The cube shrinks to the left half (scale 0.6, centered x ≈ 480) and stays, layer-colored.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the cube big, center stage, bug on the start corner, the far corner glowing green (no label yet), and a running stopwatch chip ("⏱" with ticking hand, no digits) top-right.
The bug hops randomly 3–4 times during the line (random-looking but scripted: start → (1,0,0) → (1,1,0) → (1,0,0) → (1,0,1)),
never reaching G. Numbers: none.

### question, 5 lines
L1: cube slides left (scale 0.7, center x ≈ 470); the full prompt card appears on the right AND the five value chips under it
(7, 9, 10, 12, 14), all by L1's end (~8 s). L2: highlight "one vertex of a cube"; bug pulses on the start.
L3: highlight "three edges at its vertex equally likely"; the three edges at the start flash (no `1/3` tags: unsaid). Numbers: 3.
L4: highlight "expected number of minutes" and "opposite… (three edges away)"; a dotted 3-edge route start→G flashes once.
Numbers: 3. L5: each chip pops as its value is said. Numbers: 7, 9, 10, 12, 14.

### asked, 2 lines
L1: "Expected = average" pill; a mini tally of 4 made-up trip lengths would add unsaid numbers, so instead show a stack of
faint "trip" cards with "⏱ ?" fanning out ("many, many trips"). No numbers.
L2: the G corner pulses; label "G" appears; small "trip ends here" flag. No numbers.

### try1 (pause, hold 5)
`<PauseCard>` + `<Countdown seconds={5}>`, prompt card + chips visible.

### sol1-layers (chapter "Solution 1: sort by distance"), 3 lines
Cube center-left (scale 0.8). L1: "8 corners" badge; corners pulse. Numbers: 8.
L2: color the 3 neighbours of G teal with "1" tags, the 3 next ones violet with "2", the start dark with "3", each group as
it's said. Numbers: 3, 1, 3, 2, 3.
L3: (aha beat) cycle the dots: the three teal corners swap places with each other (each dot slides along a curved arc to the
next teal corner), and the three violet ones do the same, then all settle; colors never change. Pill: "same distance → same wait".
No numbers.

### sol1-moves, 2 lines
Cube shrinks left; the layer ladder appears on the right (columns + dots, no arrows yet).
L1: from one violet corner on the cube, its 3 edges flash: 2 teal (to distance 1), 1 dark (to the start); on the ladder the
arrows 2→1 "2 of 3" and 2→3 "1 of 3" appear (text, not fractions). The 3→2 arrow comes in sol1-eq L2. Numbers: 2, 1.
L2: from one teal corner: 1 edge to G (green), 2 back to violet; ladder arrows 1→G "1 of 3", 1→2 "2 of 3". Numbers: 1, 2.

### sol1-eq, 4 lines
Equation panel under the ladder (y 600–840), rows appear one per line:
- L1: labels `E_1`, `E_2`, `E_3` appear above the ladder columns 1, 2, 3. Numbers: 1, 2, 3 (subscripts).
- L2: arrow 3→2 (no label: unsaid); row `E_3 = 1 + E_2` (the "1" tagged "1 minute"). Numbers: 1, 2, 3.
- L3: row `E_2 = 1 + \dfrac{2}{3}E_1 + \dfrac{1}{3}E_3`, the two fraction terms colored like their arrows. Numbers: 2, 1, 2/3, 1/3, 3.
- L4: row `E_1 = 1 + \dfrac{2}{3}E_2` (nothing for G: the trip ends there). Numbers: 1, 2/3, 2.

### sol1-solve, 6 lines
Keep the three rows at the top (scale 0.8), work below.
- L1: `1 + E_2` flies from row 1 into the `E_3` slot of row 2; then a new row `E_2 = E_1 + 2` (purple box). Numbers: 1, 2, 3, 2.
- L2: `E_1 + 2` flies into row 3: `E_1 = 1 + \dfrac{2}{3}(E_1 + 2)`. Numbers: 1, 2/3, 2.
- L3: `3E_1 = 3 + 2E_1 + 4`. Numbers: 3, 3, 2, 4.
- L4: `E_1 = 7` (column 1 of the ladder gets a "7" badge); then `E_2 = 7 + 2 = 9`, column 2 badge "9". Numbers: 2, 7, 9.
- L5: `E_3 = 9 + 1` (no result yet). Numbers: 3, 9, 1.
- L6: `= 10` completes it, column 3 badge "10", the **10** chip turns green with ✓ (strong beat, chime at line end). Numbers: 10.

### sol2 (chapter "Solution 2: one layer at a time"), 8 lines
Ladder only (cube hidden), full width, WITHOUT the 7/9/10 badges and E-labels from Solution 1 (S = 7 must not be on screen
before L6); three "crossing" brackets above the gaps 3→2, 2→1, 1→G.
- L1: bracket 3→2 shows "1 min" (green). Numbers: 1.
- L2: bracket 2→1 shows "T". Badge "each try: 1 min". Numbers: 2, 1, 1.
- L3: animate a bug on the ladder: from column 2 it slips back to 3 (red arrow, "1 time in 3"), returns (+1 min), tries again.
  Numbers: 1, 3, 1.
- L4: row `T = 1 + \dfrac{1}{3}(1 + T)`, then row `T = 2`; bracket 2→1 becomes "2 min". Numbers: 1, 1/3, 1, 2.
- L5: bracket 1→G shows "S"; bug slips from 1 back to 2 ("2 times in 3"), returns along bracket "T", tries again. Numbers: 1, 2, 3.
- L6: row `S = 1 + \dfrac{2}{3}(2 + S)`, then (on "multiply by three") row `S = 7`; bracket 1→G "7 min". Numbers: 1, 2/3, 2, 3, 7.
- L7: brackets add: `1 + 2 + 7 = 10` and the 10 badge glows again (no chime). Numbers: 1, 2, 7, 10.
- L8: "When to use it" pill: "the walk moves layer by layer → one unknown per crossing". No numbers.

### traps (chapter "Common traps"), 5 lines
One red card per wrong value, the voiced card full opacity, others dimmed; the ladder (small, top) with its badges 7/9/10.
- L1 (7): card "7 = wait from 1 edge away"; the ladder's column-1 badge "7" and the bracket 1→G pulse. Numbers: 7, 1.
- L2 (9): card "9 = wait from 2 edges away"; column-2 badge pulses; the 3→2 "1 min" bracket flashes red "skipped". Numbers: 9, 2.
- L3 (12): card "12 = if every slip went all the way back to the start"; on the ladder the 1→2 back arrow is redrawn
  (red, dashed) to land on column 3. Numbers: 12.
- L4: the dashed arrow is struck and the true 1→2 arrow returns green; tag "a slip lands 2 edges away". Numbers: 1, 2.
- L5 (14): card "14: too many"; two green checks "Solution 1: 10", "Solution 2: 10". Numbers: 14, 10.

### variant (chapter "Your turn: a bug on an octahedron"), 2 lines
Octahedron (two square pyramids base to base): top N = (960,170), bottom F = (960,690), middle square corners in ring order
M1 (760,430) → M2 (1060,480) → M3 (1160,430) → M4 (860,380) → back to M1 (square edges M1M2, M2M3, M3M4, M4M1; M1M3 and
M2M4 are NOT edges). M4 is the back corner: the edges M3M4, M4M1, N–M4, F–M4 are dashed light grey. Each middle corner
joins N and F. Bug on N, the far
corner = bottom (green, "?"). L1: the two pyramids pull apart slightly then join ("glued base to base"). Numbers: 2.
L2: N's 4 edges flash. "average wait?" chip. Numbers: 4. No choices, no hints, no layer labels.

### try2 (pause, hold 5)
PauseCard over the variant figure. Countdown 5.

### variant-answer (chapter "Octahedron: the answer"), 5 lines
A small 3-column ladder: start (1 dot) → middle ring (4 dots) → far corner (green).
- L1: arrow start→middle "4 of 4", bracket "1 min". Numbers: 4, 1.
- L2: from one middle corner: 1 edge down (green), 2 sideways (grey loop arrow on the middle column), 1 back up (red). Numbers: none new
  (spoken "one", "two", "one": show the counts 1, 2, 1 on the arrows).
- L3: row `W = 1 + \dfrac{1}{2}W + \dfrac{1}{4}(1 + W)`. Numbers: 1, 1/2, 1/4, 1.
- L4: row `4W = 5 + 3W`, then `W = 5`; "+ first minute" tag. Numbers: 4, 5, 3, 5.
- L5: row `1 + 5 = 6` and green badge "6 minutes" (chime at line end). Numbers: 1, 5, 6.

### recap (chapter "Recap"), 3 lines
- L1: card "Group the corners by distance: same distance → same wait" with the layer-colored cube small. No numbers.
- L2: card "One equation per group: 1 minute + the average wait from where you land". Numbers: 1.
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Happy crawling!" />`.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 10 Practice". Hook at 96 px: **"Lost on a Cube?"**. Figure: the cube big with the bug on the start corner, a dotted
wiggly trail looping over a few edges, G green with a stopwatch "?" badge. Never 10, no choice row, no equations, no ladder.

## Title + thumb-hook candidates
1. **Random Bug, Far Corner: How Long? | AMC 10 Probability** (54) + "Lost on a Cube?" ← picked
2. Random Walk on a Cube: Expected Time | AMC 10 Probability (57) + "No Map, No Plan"
3. Bug Crawls a Cube at Random: Minutes? | AMC 10 Probability (58) + "When Does It Arrive?"
4. 3 Edges Away, Random Turns: How Long? | AMC 10 Probability (58) + "Lost on a Cube?"
5. Cube Bug's Average Trip Across | AMC 10 Probability (51) + "Which Way Now?"
Pick 1 over 2: the hook reads as a story at feed size ("random bug", "how long?"); 2 leads with jargon. Search words
"random", "cube" (thumb), "expected" sit in description line 1/3.

## meta.json
Written at `videos/2026-12-15-random-bug-far-corner/meta.json` (builder adds chapter lines to the description).
