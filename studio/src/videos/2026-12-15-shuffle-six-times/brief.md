# Build brief: 2026-12-15-shuffle-six-times

App-first AMC 10-style explainer, question `amc_practice_amc10_counting_template:c2-033` (difficulty 5). Answer **3**
(choice B, index 1). Variant (random rearrangement of 1 to 7, σ¹²(x) = x) answer **5**.
`narration.json` (50 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

**Near-twins: keep visuals different.** `2026-11-30-three-share-a-cycle` (random permutation of 1–9, chance 1, 2, 3 share a
cycle: necklaces, step-by-step "follow the cycle of 1" chance chain, erase trick) and `2026-12-15-random-arrow-loopers`
(random FUNCTION on 1–4, expected loopers: arrow pictures, per-number walk, loops-by-size count). Don't copy their scene
layouts or necklace art. Here the signature visuals are (1) a token walking six steps around a loop with a step counter,
(2) a census table of the 120 rearrangements by loop shape, (3) a bar of "numbers per loop size" stacks.

No bank figure. Nothing is drawn to scale (arrow diagrams only), so no off-scale concern. The pre-pause example
picture returns only 1 number (not a choice value): verify.py checks it.

Bank prompt (verbatim on the question card): "A random rearrangement \(\sigma\) of the numbers \(1,2,3,4,5\) sends each
\(x\) to \(\sigma(x)\), and all \(120\) rearrangements are equally likely. Let \(\sigma^6(x)\) mean applying \(\sigma\) to
\(x\) six times in a row. What is the expected number of values of \(x\) with \(\sigma^6(x)=x\)?"
Choices (in this order): A 2, B 3, C 4, D 5, E 6.

Hook pattern: **direct challenge, plain question to the viewer** ("Which numbers would you expect back in place after Ivor's
shuffle runs six times?"), named character Ivor (not in the bank prompt; he is only the intro's shuffler). No size claim, no method named, no choice ruled out.

## Global rules
- The full question card AND the choice row (A–E) must be on screen by ~8 s (question L1–L2). Keep both visible through
  question L6 and the try1 pause.
- Never show 3 as the answer, a ✓ on chip B, "360", "66" before sol1 L11 ("Three!"). The census numbers appear only on
  their own lines: 24 (L3), 5 ways (L4), 6 (L5), 30 (L6), 54 (L7), 66 (L8), 360 (L9).
- Pre-pause scenes (intro, question, asked, try1) must NOT show loop sizes 1/2/3 highlighted, "divides 6", or any ✓/✗ per
  loop size. The walk scene is where that first appears.
- Never show the variant's answer 5, or the list 1, 2, 3, 4, 6, before variant-answer L2 (the list) / L4 (the answer). The
  variant and try2 cards show only the variant question (no choices).
- Shown == said: numbers per line below are the full set of NEW numbers for that line.
- Every spoken result stays on screen ≥ 2 s.
- Math ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. Use `\dfrac` (never `\tfrac`). No chained false
  equations: `4×3×2×1 = 24` is one row; `66×5 = 330` and `330 + 30 = 360` are separate rows if shown with partials.
- Answer reveals (sol1 L11, variant-answer L4): chime at the END of the line.
- Colours: loops that return / correct = success `#21c45d`; loops that fail and trap cards = error `#ef4343`; σ and arrows in
  secondary `#7b61ff`; the walking token in primary `#0cc281`.
- Thumbnail chip "AMC 10 Practice"; on screen "AMC 10-style".

## Shared visual: arrow diagram
Five round nodes (r ≈ 46, numbers 1–5 at ≥ 56 px) on a regular pentagon, center (520, 470), radius 230, node 1 at top,
clockwise 1, 2, 3, 4, 5. Arrows = curved purple arcs with heads; a fixed point = small self-loop above/outside its node.
Pentagon placement must not suggest a loop: draw arrows only as given.

**Example picture** (asked + intro): σ(1)=1, σ(2)=4, σ(4)=5, σ(5)=3, σ(3)=2. That is a self-loop on 1 and a 4-loop
2→4→5→3→2.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the arrow diagram (example picture) at stage center-left, five nodes in place, arrows drawing in over ~1 s. A big
"× 6" badge to the right with a small shuffle icon; on "back in place", each node gets a faint ghost ring (its start
spot) and a "?" above it. Numbers on screen: 1–5, 6. No answer, no counts.

### question, 6 lines
Diagram shrinks to the left (scale 0.6, center (330, 430)). Prompt card on the right (x 700–1860) appears on L1 with the
full verbatim prompt; the choice row (5 chips, "A 2 · B 3 · C 4 · D 5 · E 6") appears under it by L2, i.e. by ~8 s.
- L2: highlight "random rearrangement σ of 1,2,3,4,5". Numbers: 1–5.
- L3: highlight "all 120 equally likely". Numbers: 120.
- L4: highlight "σ⁶(x)"; next to the diagram a tiny row `σ⁶(x) = σ(σ(σ(σ(σ(σ(x))))))`. Numbers: 6.
- L5: highlight "expected number of values of x with σ⁶(x) = x".
- L6: chips pulse one by one as they're read (no ✓).

### asked, 2 lines
Diagram back to full size, left. Right panel "What we know".
- L1: arrows of the example redraw one by one; the 4-loop gets a light purple halo and the self-loop a light halo (no
  sizes labelled, no ✓/✗). Row: "Each number: one arrow out, one arrow in → loops".
- L2: row "Count the numbers back after 6 steps, then average over all 120". Numbers: 6, 120.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, prompt card + choice row still visible, calm.

### walk (chapter "Six steps around a loop"), 6 lines — the centrepiece
Five small loop rings in a row across the stage (y ≈ 380): sizes 1, 2, 3, 4, 5 (ring of k dots, labelled "loop of k"
underneath). A green token sits on the top dot of each ring with a step counter "step 0/6" under it. Rings animate one at a
time as their line plays; each token hops dot to dot (never a smooth tween through the ring), 6 hops, counter 1…6.
- L1: rings appear, tokens placed. Numbers: 6.
- L2: ring 1 — token hops in place 6 times (pulse), lands home → green ✓. Ring 2 — 6 hops, small "back" flash at steps 2,
  4, 6 → ✓. Numbers: 1, 2, 6.
- L3: ring 3 — 6 hops, lap counter "lap 1", "lap 2" at steps 3 and 6 → ✓. Numbers: 3, 6, 2 (two laps).
- L4: ring 4 — 6 hops, ends 2 dots past start (ghost ring on start) → red ✗, label "1 lap + 2". Ring 5 — ends 1 dot past
  → red ✗, label "1 lap + 1". Numbers: 4, 5, 1, 2.
- L5: row under the rings: "x is back ⇔ its loop size divides 6". Numbers: 6.
- L6: a sixth dashed ring "loop of 6" fades in at the right, greyed, with a struck "needs 6 numbers, we have 5". Numbers: 6, 5.

### sol1 (chapter "Solution 1: sort all 120 shuffles"), 12 lines
Census table, center stage (x 200–1720). Columns: "Loops", "How many", "Numbers back", "Total back". Rows are added line by
line; mini arrow-diagram icons in the "Loops" column (a 5-ring, a 4-ring + dot, "everything else").
- L1: table frame + header; a "120" badge top-right. Numbers: 120.
- L2: two rows appear with red outlines: "a loop of 5", "a loop of 4 + 1". Numbers: 5, 4.
- L3: row 1 "How many": `4×3×2×1 = 24`, with the 5-ring icon: 1 fixed at top, then the other four slots filling in with
  "4", "3", "2", "1" choices. Numbers: 1, 4, 3, 2, 24.
- L4: row 2: the lone dot highlighted, "5 ways". Numbers: 5.
- L5: the 4-ring icon: its smallest number at the top, other three slots fill "3", "2", "1"; `3×2×1 = 6`. Numbers: 3, 2, 1, 6.
- L6: row 2 "How many" = `5×6 = 30`, "Numbers back" = 1; row 1 "Numbers back" = 0. Numbers: 30, 1, 24, 0.
- L7: under the red rows: `24 + 30 = 54` "fail". Numbers: 24, 30, 54.
- L8: row 3 (green outline) "only loops of 1, 2, 3": `120 − 54 = 66`, "Numbers back" = 5. Numbers: 120, 54, 66, 5.
- L9: "Total back" column: `66 × 5`, `30 × 1`, `0`; sum row `= 360`. Numbers: 66, 5, 30, 1, 360.
- L10: `360 ÷ 120 = ?` (the ? stays). Numbers: 360, 120.
- L11 "Three!": the ? becomes 3 (big, green), chip B on a small choice row gets ✓. Chime at END of line. Numbers: 3.
- L12: red rows pulse "fail", green row "work". No new numbers.

### sol2 (chapter "Solution 2: each loop size adds one"), 9 lines
Left: column chart "average numbers held, by loop size" with slots for sizes 1–5 (x axis), each bar fills to height 1 when
earned. Right: equation rows, one per line.
- L1: chart axes appear empty. No numbers.
- L2: row `5 × \dfrac{1}{5} = 1` loop; size-1 bar grows to 1 (1 loop × 1 number). Numbers: 5, 1/5, 1.
- L3: row `\dfrac{1}{5} × \dfrac{1}{4} = \dfrac{1}{20}`, "10 pairs". Numbers: 10, 1/5, 1/4, 1/20.
- L4: row `10 × \dfrac{1}{20} = \dfrac{1}{2}` loop; then `\dfrac{1}{2} × 2 = 1` number; size-2 bar grows to 1. Numbers:
  10, 1/20, 1/2, 2, 1.
- L5: row "10 groups × 2 ways = 20 loops", `\dfrac{1}{60}` each. Numbers: 10, 2, 20, 1/60.
- L6: row `20 × \dfrac{1}{60} = \dfrac{1}{3}`, then `\dfrac{1}{3} × 3 = 1`; size-3 bar grows to 1. Numbers: 20, 1/60,
  1/3, 3, 1.
- L7: general row `(number of k-loops) × (chance of each) = \dfrac{1}{k}` (spoken: "loops times chance … one over the size"),
  then `\dfrac{1}{k} × k = 1`; bars for sizes 4 and 5 grow to 1 too (grey/red tint: they fit, but don't count here). No new
  digits beyond 1.
- L8: sizes 1, 2, 3 bars turn green, the others fade; row `1 + 1 + 1 = 3`. Numbers: 6, 1, 3.
- L9: tip card "Only some loop sizes count → +1 each". No new numbers.

### traps (chapter "Common traps"), 4 lines
Four red trap cards stacked or 2×2, one per line, each with the value chip and its sum:
- L1: card A `1 + 1 = 2` (sizes 1, 2 only; size-3 ring with a ✗ crossed back to ✓, "2 laps"). Numbers: 2, 3 (size), 2 laps.
- L2: card C `1 + 1 + 1 + 1 = 4` with a dashed "loop of 6 ✗" ring. Numbers: 4, 6, 5.
- L3: card D "all 5 back = 5", with the size-4 and size-5 rings showing ✗. Numbers: 5, 4.
- L4: card E `1 + 2 + 3 = 6` ("sizes, not 1 each"). Numbers: 6, 1, 2, 3.

### variant (chapter "Your turn: 1 to 7, twelve times"), 2 lines
Variant card: "σ = random rearrangement of 1, 2, 3, 4, 5, 6, 7. Expected number of x with σ¹²(x) = x?" plus a 7-node
arrow diagram (no loops highlighted). Numbers: 1–7, 12. No choices.

### try2 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, variant card visible.

### variant-answer (chapter "1 to 7: the answer"), 4 lines
- L1: row "x is back ⇔ loop size divides 12". Numbers: 12.
- L2: size chips 1…7 in a row; 1, 2, 3, 4, 6 turn green, 5 and 7 red; a dashed "12" chip struck out ("won't fit").
  Numbers: 7, 1, 2, 3, 4, 6, 12.
- L3: each green chip drops a "+1" into a sum row `1 + 1 + 1 + 1 + 1 = ?`. Numbers: 1.
- L4 "Five!": ? → 5 (green, big). Chime at END. Numbers: 5.

### recap (chapter "Recap"), 2 lines
- L1: two rows: "x is back ⇔ its loop size divides the number of steps" and "each possible loop size adds 1 on average".
- L2: `<SignOff start={at(scene, 1, 0.1)} text="Next time you shuffle a playlist, ask which songs land back in place. Stay curious!" />`

## Thumb (SKILL §7)
`ThumbFrame`, chip "AMC 10 Practice". Hook text (2–5 words, not the title's words): **"Back Where It Started?"**.
Figure: the 5-node arrow diagram (example picture style, but a different arrangement: 1→3→1 swap + 2→5→4→2 loop), a big
"× 6" badge. No answer, no 3, no choice row.

## Title + thumb-hook candidates
1. One Shuffle, 6 Times: Who Returns? | AMC 10 Expected Value · thumb "Back Where It Started?" (58) **← picked**
2. Shuffle 1–5 Six Times: Who's Back? | AMC 10 Probability · thumb "Same Spot Again?" (55)
3. σ⁶(x) = x: How Many on Average? | AMC 10 Permutations · thumb "Loop Back?" (53)
4. Random Shuffle of 1 to 5, Applied 6 Times | AMC 10 Expected Value · thumb "Who Lands Back?" (65, too long)
5. 120 Shuffles, 6 Rounds Each | AMC 10 Permutations · thumb "Spot the Loops" (49)
Picked 1 over 2: the hook reads on its own in ~35 chars, asks the puzzle without a symbol, and "Expected Value" is what a
parent searches; "permutation" is in description line 3 for the query test.
