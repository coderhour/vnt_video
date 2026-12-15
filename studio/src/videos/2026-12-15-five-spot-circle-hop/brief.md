# Build brief: 2026-12-15-five-spot-circle-hop

AMC 10-style explainer, question `amc_practice_amc10_counting_template:c3-004` (difficulty 5, concept probability).
Answer **28/69** (choice B, index 1). Variant (same circle, steps of 2 or 3 with chance 1/2 each) answer **7/12**.
`narration.json` (48 lines, `caption_digits` on plus a `captions` override map: use those caption strings as written) and
`verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list every reworded line).
`captions` is keyed by the exact raw line text (tags included): if you reword a line for TTS, re-key its `captions` entry.
Line numbers below are 1-based within each scene (`at()` is 0-indexed). Coordinates are px on the 1920×1080 frame (y down).
Stage above y ≈ 860.

Near-twin (same topic only, not the same problem): `2026-12-01-token-ends-at-five` (token on a number line, conditional
expected moves) and `2026-11-01-ant-on-prism` (first-step equations on a prism). Keep visuals different: here the stage
is a CIRCLE of five spots, not a number line or a solid, and the chance labels sit inside the spot disks.

Bank prompt (verbatim on the question card): "Five spots numbered \(0, 1, 2, 3, 4\) are arranged in clockwise order around
a circle. A token starts at spot \(0\). Each turn, it moves \(1\), \(2\), or \(3\) spots clockwise, each with probability
\(\frac{1}{3}\). What is the probability that the token lands on spot \(0\) again (after at least one turn) before it ever
lands on spot \(4\)?"
Choices (in this order, letters A–E): A \(\dfrac{28}{81}\), B \(\dfrac{28}{69}\), C \(\dfrac{10}{23}\), D \(\dfrac{11}{23}\), E \(\dfrac{44}{81}\).

Hook pattern: **guess-first** (asks for a NUMBER guess: "Guess its chance of getting home first!"). No size claim, no
method named, no choice ruled out. Character: **Desmond** (the bank names nobody; the question scene then says "The token").

## Global rules
- **Full question card AND the answer-choice row on screen by ~8 s** (by question L2 at the latest), even though the
  choices are read on L6.
- Never show 28/69, 7/23, 10/23 or 11/23 as RESULTS (or any ✓) before sol1-solve L4–L7. (10/23 and 11/23 are on the choice
  row from the start: that's fine; just no highlight.) Never show "first lap", 28/81 as a sum, or 16/81 before sol2.
- Never show the variant's answer 7/12, or 1/3, 1/2, 2/3 as spot chances, before variant-sol. variant and try2 show only the
  variant question (no choices).
- The pre-pause scenes (intro, question, asked, try1) show NO arrows from spot 3 to spot 1, no "wrap" hint, no P labels.
- Shown == said: numbers per line below are the full set of NEW numbers for that line.
- Every spoken result stays on screen ≥ 2 s.
- Probability notation on screen: P₁, P₂, P₃ (subscripts, purple `#7b61ff`). Fractions with `\dfrac` (never `\tfrac`),
  math ≥ 48 px, KaTeX rows ≥ 56 px. Never chain false equations: one equation per row.
- Home spot 0: success green `#21c45d` ring + small "home" tag. Trap spot 4: error red `#ef4343` ring + "trap" tag.
  Traps cards use `#ef4343`; the correct answer `#21c45d`.
- Answer reveals (sol1-solve L7, variant-sol L6): chime at the END of the line, strong motion beat on the B chip / 7/12 badge.
- Hops are drawn as clockwise arcs OUTSIDE the circle (bulging outward) from spot to spot, so a 3-step hop visibly passes
  over the spots in between. Passed-over spots get a brief dashed outline (not filled) to show "passed, not landed".
  Never animate the token sliding along the rim (that would look like landing on every spot): it HOPS (arc), landing only
  on the target.

## Shared figure: the five-spot circle
Circle center (560, 470), radius 260 (light grey stroke 4 px). Spot k at angle −90° + 72°·k (clockwise on screen):
spot 0 (560, 210), spot 1 (807, 390), spot 2 (713, 680), spot 3 (407, 680), spot 4 (313, 390).
Spots = disks r 46 with the spot number at 48 px. Token = a purple `#7b61ff` coin r 26 sitting on spot 0 at start.
A small "clockwise" arrow arc near the top right of the circle. No lengths or areas anywhere, so there is no
off-scale concern (spots are equally spaced by the problem itself). Reuse this figure (scale 0.8, left side) in every
solution scene; in sol1 the P labels are drawn as small chips beside spots 1, 2, 3.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the circle figure big and centered (scale 1.1). Token on spot 0. Spot 0's green "home" ring/tag and spot 4's
red "trap" ring/tag are on the figure from frame 0 (the hook says "home"). On "hops" the token makes ONE sample hop 0→2
(arc) and back to 0 is NOT shown; it just fades back to 0 at line end. A "Guess first!" pill fades in on "Guess".
Numbers: 5 (show a "5 spots" chip). No choices yet.

### question, 6 lines
Circle slides left (scale 0.85); the full prompt card appears on the right on L1 and the choice row (A–E, five fraction
chips) under it by L2, so both are on screen by ~8 s.
- L2: highlight "Five spots … clockwise" in the prompt; spot numbers 0–4 pulse in order. Numbers: 5, 0, 4.
- L3: token pulses on 0; three ghost arcs from 0 to 1, 2, 3 labelled "1", "2", "3". Numbers: 0, 1, 2, 3.
- L4: each ghost arc gets a "1/3" tag. Numbers: 1/3.
- L5: spot 0 "home" and spot 4 "trap" tags pulse; highlight the last sentence of the prompt. Numbers: 0, 4.
- L6: choice chips light up one by one as read. Numbers: the five choices.

### asked, 1 line
- L1: "home" / "trap" tags bounce once (numbers 0, 4); then, on "passing over", a demo hop: token on spot 1 hops 2 steps to spot 3 (arc), passing over spot 2: spot 2 gets a dashed outline and a
  small grey "passed" tag, spot 3 a solid "landed" tag. Then token returns to 0. (Uses spots 1→3 on purpose: never
  demonstrate a hop over spot 4 or 0 before the pause.) Numbers: none spoken (spot numbers are already on the figure).

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, prompt card + choice row still visible, calm.

### sol1-names (chapter "Solution 1: a chance for every spot"), 2 lines
Figure left (scale 0.8). Right: a "chances" panel.
- L1: chips P₁, P₂, P₃ appear beside spots 1, 2, 3 (each with a "?"). Numbers: 1, 2, 3.
- L2: three arcs 0→1, 0→2, 0→3 (each "1/3"), then the row `answer = (P₁ + P₂ + P₃) / 3`. Numbers: 1, 2, 3.

### sol1-moves, 7 lines
Work from spot 2, then 3, then 1. For each spot, the token sits on it and the three hops play one per clause.
- L1: token on 2. Hop +1 → 3 (lands, neutral). Hop +2 → 4: red flash "trap". Numbers: 2, 3, 4.
- L2: hop +3 from 2: arc passes over 4 (dashed, "passed") and lands on 0: green flash "home". Numbers: 3, 4, 0.
- L3: row `P₂ = (P₃ + 1) / 3` (the "1" in green = home). Numbers: P₂, P₃, 1, 3.
- L4: token on 3. Hop +1 → 4 red "trap"; hop +2 → 0 green "home". Numbers: 3.
- L5: **the aha (strong motion beat)**: hop +3 from 3: a long arc passing over 4 AND 0 (both dashed "passed") and landing
  on 1. Spot 1 flashes purple, a "lands on 1!" tag. Numbers: 3, 4, 0, 1.
- L6: row `P₃ = (1 + P₁) / 3`. Numbers: P₃, 1, P₁, 3.
- L7: token on 1: hops to 2, 3 (neutral) and to 4 (red). Row `P₁ = (P₂ + P₃) / 3`. Numbers: 1, 2, 3, P₁, P₂, P₃.
Keep the three equation rows stacked on the right (they stay for sol1-solve).

### sol1-solve, 7 lines
Equations panel right; figure small at left with P chips.
- L1: highlight the P₃ row, it flies into the P₂ row (substitution beat). Numbers: P₁, P₃, P₂.
- L2: new row `P₂ = (4 + P₁) / 9`. Numbers: 4, 9.
- L3: new row `27 P₁ = 7 + 4 P₁` (both substituted rows glow into P₁'s row). Numbers: 27, 7, 4.
- L4: rows `23 P₁ = 7` and `P₁ = 7/23`; the P₁ chip on spot 1 shows 7/23. Numbers: 23, 7, 7/23.
- L5: rows `P₃ = 10/23`, `P₂ = 11/23`; chips on spots 3 and 2 update. Numbers: 10/23, 11/23.
- L6: row `7 + 11 + 10 = 28`, then row `(28/23) / 3` (no "=" yet). Numbers: 7, 11, 10, 28, 28/23, 3.
- L7: row `28/69`; the B chip turns green with ✓ (strong beat, chime at line end). Numbers: 28/69.

### sol2 (chapter "Solution 2: one lap at a time"), 8 lines
New layout: the circle at left with spot 0 as both "start" and "home". Right: three outcome boxes for the first lap:
"home" (green), "trap" (red), "jump 3 → 1" (purple).
- L1: a faint dashed highlight runs once around the ring (a "lap" outline); the token does NOT move. No numbers.
- L2: the three outcome boxes appear in the order said; the jump box shows the long arc 3 → 1 over 4 and 0. Numbers: 3, 1.
- L3: in the home box, two path rows of MOVE sizes `+2, +3` and `+3, +2` (chips with a "+" so they don't read as spot
  numbers), each with `1/9`. Numbers: 2, 3, 1/9.
- L4: rows `3 paths of 3 turns: 3/27` and `1 path of 4 turns: 1/81` (the paths themselves need not be listed).
  Numbers: 3, 3/27, 4, 1/81.
- L5: the home box total `28/81`. Numbers: 28/81.
- L6: the jump box: row `lands on 3: 16/27`, then `× 1/3`. Numbers: 3, 16/27, 1/3.
- L7: jump box total `16/81`; an arrow from the jump box back to spot 1 with the P₁ chip `7/23`. Numbers: 16/81, 1, 7/23.
- L8: row `28/81 + 16/81 × 7/23`, then a second row `= 28/69` with a green "same answer" badge. Numbers: 28/81, 16/81,
  7/23, 28/69.

### traps (chapter "Common traps"), 4 lines
One red card per wrong choice, headed by letter + value; the voiced card full opacity, the others dimmed. Mini circle on
each card where useful.
- L1 (A, 28/81): mini circle with the 3 → 1 arc ending in a red ✗; tag "first lap only" (callback to sol2's home box
  28/81). Numbers: 28/81, 3, 1.
- L2 (E, 44/81): same arc ending in a green "win?" tag, then the tag is struck. Numbers: 44/81.
- L3 (C, 10/23): P₃ chip on spot 3 = 10/23, tag "from spot 3, not from spot 0". Numbers: 10/23, 3.
- L4 (D, 11/23): P₂ chip = 11/23, then the averaging row `(P₁ + P₂ + P₃) / 3` returns, highlighted. Numbers: 11/23, 3.

### variant (chapter "Your turn: a variant"), 2 lines
The circle again (spot 0 home, spot 4 trap). L1: highlight home and trap. L2: ghost arcs from 0 of sizes 2 and 3, each
"1/2"; card text "Steps of 2 or 3, each 1/2. Chance of getting home first?". Numbers: 5, 0, 4, 2, 3, 1/2.
No choices, no hints, no arcs from 3 to 1.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-sol, 6 lines
Same layout as sol1-moves, but each spot has only two hops.
- L1: token on 2: +2 → 4 red, +3 → 0 green (passing 4). Row `P₂ = 1/2`. Numbers: 2, 3, 1/2.
- L2: token on 3: +2 → 0 green (passing 4), +3 → 1 (passing 4 and 0, purple). Row `P₃ = (1 + P₁) / 2`. Numbers: 3, 2, 1.
- L3: token on 1: +2 → 3, +3 → 4 red. Row `P₁ = P₃ / 2`. Numbers: 1, 2, 3.
- L4: rows `4 P₁ = 1 + P₁`, `P₁ = 1/3`, `P₃ = 2/3`. Numbers: 4, 1, 1/3, 2/3.
- L5: arcs 0→2 and 0→3, row `(1/2 + 2/3) / 2` (no "=" yet). Numbers: 2, 3, 1/2, 2/3.
- L6: green badge `7/12` (chime at line end). Numbers: 7/12.

### recap (chapter "Recap"), 2 lines
- L1: card "Give every spot its own chance. Watch for jumps that skip past both ends." with the 3 → 1 arc on a mini
  circle. No numbers.
- L2: `<SignOff start={at(scene, 1, 0.1)} text="Happy hopping!" />`.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 10 Practice". Hook at 96 px: **"Guess the Odds!"** ("Odds" in green). Figure: the five-spot circle big, spot 0 green
"home", spot 4 red "trap", the purple token on spot 0 with three ghost arcs to spots 1, 2, 3 labelled +1, +2, +3.
NO arc from 3 to 1 or any wrap hint (that's the key idea). No fractions, no choice row, never 28/69.

## Titles (5 title + thumb pairs)
1. "Hop Around 5 Spots: Home Before 4? | AMC 10 Probability" + "Guess the Odds!" ← picked (no title word repeated;
   matches the guess-first hook; "Jump the Trap?" was dropped: it hints at the wrap)
2. "A Token Circles 5 Spots: Home or Trap? | AMC 10 Probability" + "Which Lands First?"
3. "Steps of 1, 2 or 3 Around a Circle | AMC 10 Probability" + "Home Before 4?"
4. "Land on 0 Before 4? A Circle Token Puzzle | AMC 10 Probability" (62 chars, too long) + "Does Jumping Count?"
5. "Five Spots, One Trap: Chance of Getting Home | AMC 10 Probability" (65, too long) + "Over the Trap?"
Picked 1 over 2: it names both target spots (the puzzle in 35 chars) and uses verbs a kid can picture; 2's "Home or Trap?"
overlaps its own thumb idea. Query test: "AMC 10 probability circle token", "random walk circle probability problem",
"first step analysis AMC" → "circle", "token", "probability", "AMC 10" are in the title / first description lines.

## meta.json
See `videos/2026-12-15-five-spot-circle-hop/meta.json` (title, description without chapters, pinned_comment).
