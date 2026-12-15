# Build brief: 2026-12-15-cube-red-blue-edges

AMC 10-style explainer (app-first), question `amc_practice_amc10_mock_test_template:c2-106` (difficulty 5).
Answer **93/256** = **Choice C** (index 2). Variant (triangular prism, 6 corners) answer **11/32**.
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, list every
reworded line). `caption_digits` is on, plus `captions` overrides for fractions/equations. Line numbers below are 1-based
within each scene (`at()` is 0-indexed). Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

Same-topic videos (not twins, keep visuals different): `2026-11-30-cube-corner-products` (numbers on cube corners, edge
products), `2026-12-01-cube-neighbor-colors` (coloring cube faces), `2026-11-30-no-mono-triangle` (red/blue edges of K5).
No video uses edge-end counting on a cube.

Bank prompt (verbatim on the question card): "Each of the \(8\) vertices of a cube is colored red or blue at random, each
color with probability \(\frac12\), independently. An edge is red if both of its ends are red, and blue if both of its ends
are blue. What is the probability that there are more red edges than blue edges?"
Choices (A–E, in this order): \(\dfrac{35}{128}\), \(\dfrac{23}{64}\), \(\dfrac{93}{256}\), \(\dfrac12\), \(\dfrac{163}{256}\).

Hook pattern: **real-world setup** (assigned trap-first was dropped: the bank's tempting traps D = 1/2 and B = 23/64 both sit
next to the answer C). Intro: "Gareth's coin picks the color of every cube corner. Will red edges outnumber blue?" No size
claim, no method, no choice ruled out.

## Colours (hard rule)
- Red corners / red edges: crimson-rose `#d92d5a`. Blue corners / blue edges: `#2f6fe4`. Mixed edges: grey `#9aa3af`, dashed.
- Do NOT use the error red `#ef4343` for the cube; it is only for trap cards. Correct answer: success `#21c45d`.
- Edges drawn 10 px thick, corners 30 px discs (with a thin dark outline), so the colors read at phone size.

## TTS notes
- "k" is the variable (red-corner count). If `--check` hears "okay"/"cay" wrongly, reword minimally ("the number k").
- "three times, k minus four" carries a comma on purpose (= 3(k − 4)). Keep it.
- "Choice A: …" lines are long; keep every number.

## Global rules
- Full question card AND the A–E choice row on screen by ~8 s (question scene L2–L3 at the latest; the card can appear at
  question L1 with the choices row already under it).
- Every spoken result stays on screen ≥ 2 s. Shown == said: numbers per line below are the NEW numbers for that line.
- Pre-pause (intro, question, asked, try1): no corner tally, no "k", no edge counts of any coloring, no tie language,
  no 70, 93 as a count, 186, 4 vs 5 threshold. Corners before the pause are spinning coins (alternating red/blue faces,
  seeded), never settling into a fixed coloring with edges colored.
- Never show the "= 93" on the sum row, or a ✓ on choice C, before sol1-count L5 (the sum row in L3 shows only
  `56 + 28 + 8 + 1`; L5 adds `= 93` and the big \(\dfrac{93}{256}\)).
- Never show 70, 186 or the tie count before sol2 L3.
- Never show 22, 22/64 or 11/32 before variant-answer (L3 shows 22, L5 shows 11/32). variant/try2 cards show only the
  variant question (no choices).
- Answer reveals (sol1-count L5, variant-answer L5): the answer has its own line; chime at the end of the line.
- No chained equations on screen: `5 × 3 = 15` is one row; `56 + 28 + 8 + 1` and `= 93` may share one row only as
  `56 + 28 + 8 + 1 = 93` (no second "=").
- KaTeX rows ≥ 56 px, fractions with `\dfrac` (never `\tfrac`), longest row ends before x ≈ 1880.

## Shared visual: the cube (wireframe, all 12 edges solid, no hidden lines)
Corner (x, y, z) from verify.py (x right, y depth, z up) → screen
`(X0 + 300·x + 150·y, Y0 − 300·z − 110·y)` with (X0, Y0) = (700, 700) at scale 1:
(0,0,0)=(700,700) (1,0,0)=(1000,700) (0,1,0)=(850,590) (1,1,0)=(1150,590)
(0,0,1)=(700,400) (1,0,1)=(1000,400) (0,1,1)=(850,290) (1,1,1)=(1150,290).
All 8 corners are distinct, no edge lies on another (two edges cross in the picture: fine, no corner there). Draw edges
in grey `#c8ced6` when uncolored. Scale/translate the whole group per scene; keep this projection.
Example coloring (sol1-example, verify.py): red = the four top corners (z = 1) + bottom corner (0,0,0); blue = (1,0,0),
(0,1,0), (1,1,0). Red edges: the 4 top edges + vertical (0,0,0)–(0,0,1) = 5. Blue edges: (1,0,0)–(1,1,0) and
(0,1,0)–(1,1,0) = 2. Mixed (dashed grey): (0,0,0)–(1,0,0), (0,0,0)–(0,1,0), and verticals at (1,0,0), (0,1,0), (1,1,0) = 5.

Prism (variant): bottom triangle (620,720), (980,720), (760,620); top = same + (0, −320): (620,400), (980,400),
(760,300); 3 verticals. 6 corners, 9 edges.
Leave it uncolored (grey edges, corners as "?" coins) on the variant/try2 cards.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the cube (scale 1.1, centered), corners as spinning coins flipping red/blue faces (seeded), edges grey. A small
coin icon next to "Gareth" name chip. No numbers. No question card yet.

### question, 7 lines
Cube shrinks to the left (scale 0.7, centered near x ≈ 450); the prompt card fills the right on L1 with the choice row
under it (A–E chips with the five `\dfrac`s) visible from L1 (by ~5 s).
- L2: highlight "8 vertices … red or blue". Numbers: 8.
- L3: highlight "probability 1/2, independently". Numbers: 1/2.
- L4: under the cube, a small legend: two red discs joined by a red edge = "red edge", two blue discs joined by a blue edge =
  "blue edge" (no mixed one yet).
- L5: highlight "more red edges than blue edges".
- L6/L7: each choice chip pulses as it's read (A, B, C on L6; D, E on L7).

### asked, 2 lines
- L1: row "8 flips → \(2^8 = 256\) colorings, all equally likely" with eight small coin icons. Numbers: 8, 2^8, 256.
- L2: legend gains the third pair: red disc + blue disc joined by a dashed grey edge = "mixed: counts for neither".
  Numbers: none.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, prompt card + choice chips still visible, calm.

### sol1-example (chapter "Solution 1: count edge ends"), 6 lines
Cube large on the left (scale 1, as coordinates above). Right panel for rows.
- L1: color the example: the 4 top corners turn red one by one, then (0,0,0) red; the other three blue. Numbers: 4.
- L2: the 4 top edges glow red one by one with tally 1–4, then the vertical (0,0,0)–(0,0,1) glows red: row "red edges: 5".
- L3: the two blue edges glow blue: row "blue edges: 2". Under it "5 red, 2 blue".
- L4: zoom on one red corner, its 3 edges flash (badge "3 edges"); then row `5 × 3 = 15 edge ends`. Draw each red corner's
  3 edge stubs as small arrows ("edge ends") near the corner.
- L5: rows "red edge: 2 red ends", "mixed edge: 1 red end" with a mini red edge (both ends dotted) and a mini mixed edge.
  Numbers: 2, 1.
- L6: the 5 mixed edges turn dashed grey and get counted; rows `5 × 2 = 10` and `10 + 5 = 15 ✓`. Numbers: 5, 10, 5, 15.

### sol1-rule, 6 lines
Cube shrinks top-left (scale 0.5) keeping the example; equation rows center-right. Use `k` in `#d92d5a` (red count).
- L1: row "red corners: k   blue corners: 8 − k". Numbers: 8.
- L2: row `2·(red edges) + (mixed) = 3k` (red tint). Numbers: 2, 3.
- L3: row `2·(blue edges) + (mixed) = 3(8 − k)` (blue tint) under it, aligned.
- L4: the two "(mixed)" terms strike through together; row `2·(red − blue) = 6k − 24`. Numbers: 2, 6, 24.
- L5: row `red − blue = 3(k − 4)` boxed (keep it on screen through sol1-count). Numbers: 3, 4.
- L6: chip `k = 5`, then two rows: `5 − 2 = 3` and `3 × (5 − 4) = 3 × 1` with a ✓. Numbers: 5, 2, 3, 1.

### sol1-count, 5 lines
Boxed rule stays at top. A number line of k = 0…8 (only these integer ticks).
- L1: ticks 5, 6, 7, 8 light up red; label "red wins: k > 4". Numbers: 4, 5, 6, 7, 8.
- L2: four column cards under the ticks: `\binom{8}{5} = 56`, `\binom{8}{6} = 28`, `\binom{8}{7} = 8`, `\binom{8}{8} = 1`
  (each appears as said; the last two labelled "7 red" and "all 8 red").
- L3: row `56 + 28 + 8 + 1` (no total yet).
- L4: row "out of 256 colorings" and a fraction bar with an empty numerator.
- L5: `= 93` appears on the sum row, the big \(\dfrac{93}{256}\) fills the numerator slot, choice chip C gets ✓ (success
  green), chime at line end. Hold.

### sol2 (chapter "Solution 2: swap the colors"), 5 lines
- L1: the example cube on the left; a mirror line; on the right its swapped copy (red ↔ blue corners). Animate the swap.
- L2: edges trade: left "5 red, 2 blue" ↔ right "2 red, 5 blue". Two bars "red wins" and "blue wins" of EQUAL length.
- L3: a third grey bar "tie"; row "tie ⇔ k = 4: \(\binom{8}{4} = 70\)". Numbers: 4, 8, 70.
- L4: rows `256 − 70 = 186` and `186 ÷ 2 = 93` (two rows), "Same answer!" chip. Numbers: 70, 186, 93.
- L5: a "When to use it" card: "color swap = perfect mirror" + "ties easy to count".

### traps (chapter "Common traps"), 5 lines
Trap cards in error red `#ef4343` (one per line, the choice chip and its value):
- L1: card D \(\dfrac12\): "forgot the 70 ties" (the three bars from sol2, tie bar crossed out). Numbers: 1/2, 70.
- L2: card A \(\dfrac{35}{128}\): `= \dfrac{70}{256}`, "the tie chance". Numbers: 35/128, 70/256.
- L3: card E \(\dfrac{163}{256}\): "k ≥ 4 (ties sneak in)", rows `93 + 70 = 163`. Numbers: 4, 70, 163/256.
  (Says 93 and 70 on screen; the voice says "the seventy ties" and "163 out of 256": show `93 + 70 = 163` small.)
- L4: card B \(\dfrac{23}{64}\): `\dfrac{92}{256} = \dfrac{23}{64}`, "left out the all-red cube". Numbers: 92/256, 23/64.
- L5: an all-red cube (small): "12 red edges, 0 blue ✓ counts" in success green. Numbers: 8, 12, 0.

### variant (chapter "Your turn: a variant"), 2 lines
- L1: the prism (coordinates above), corners as "?" coins; badges "6 corners", "3 edges each".
- L2: the variant question card: "Each corner red or blue (coin flip). P(more red edges than blue)?" No choices, no numbers
  beyond 6 and 3.

### try2 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>` with the variant card.

### variant-answer (chapter "The variant: the answer"), 5 lines
- L1: row `red − blue = 3(k − 3)` boxed (prism small on the left). Numbers: 3, 3.
- L2: number line k = 0…6, ticks 4, 5, 6 red. Numbers: 4, 5, 6.
- L3: rows `\binom{6}{4} + \binom{6}{5} + \binom{6}{6}` then `15 + 6 + 1 = 22`, and `2^6 = 64`. Numbers: 15, 6, 1, 22, 64.
- L4: `\dfrac{22}{64}` with a "simplify" arrow, result slot empty.
- L5: `= \dfrac{11}{32}` big, success green, chime at line end.

### recap (chapter "Recap"), 2 lines
- L1: the cube with one corner's 3 edge ends highlighted, and the boxed rule `red − blue = 3(k − 4)`; caption-sized line
  "Same number of edges at every corner → count edge ends".
- L2: `<SignOff start={at(scene, 1, 0.1)} text="Happy coloring!" />` — full sign-off line spoken:
  "Grab a die tonight and flip a coin for each of its corners. Happy coloring!"

## Off-scale check
No lengths, areas or sums are drawn as figures: the only quantitative pictures are bars in sol2 (red wins = blue wins,
tie bar drawn AFTER the pause; any length is fine) and the k number line. Nothing before the pause can act as a ruler.
The cube/prism coordinates have no misleading coincidences (no corner on an edge).

## Title / thumbnail (pick: #1)
1. "Coin-Flip Cube Corners: More Red Edges? | AMC 10 Probability" (60) · thumb "Red Beats Blue?"
2. "Color a Cube's Corners: More Red Edges? | AMC 10 Probability" (60) · thumb "8 Coins, 12 Edges"
3. "Random Red and Blue Corners on a Cube | AMC 10 Probability" · thumb "Who Wins the Edges?"
4. "More Red Edges Than Blue on a Cube? | AMC 10 Probability" · thumb "Flip Every Corner"
5. "Flip a Coin at Each Cube Corner | AMC 10 Probability" · thumb "Red Edges Win?"
Thumb (SKILL §7): chip "AMC 10 Practice", the cube with a random-looking coloring of 5 red / 3 blue corners NOT equal to the
example (e.g. red at (0,0,0), (1,1,0), (1,0,1), (0,1,1), (1,1,1)), edges colored by the rule, hook "Red Beats Blue?". No
fraction, no answer.
