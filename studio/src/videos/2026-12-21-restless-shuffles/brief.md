# Builder brief: 2026-12-21-restless-shuffles

Question `amc_practice_amc10_mock_test_template:c2-139` (AMC 10, level 5). Answer **33 = choice C**. Variant answer **136**.
60 narration lines. `verify.py` asserts everything below (including the table layout). Hook pattern: trap-first (45).
Related older video: `2026-12-01-commuting-shuffles` (all 24 shuffles, answer 120). This one adds "move every number";
reuse its arrow-picture helpers/look if handy, but the method here is the "where does 1 go?" chain + a 9x9 table.

**Thumb hook (chosen):** "Is It 45?" (red, 96 px). Title: "No Number Stays Put: Which Pairs Commute? | AMC 10 Counting".
Title + thumb pairs considered: (1) "No Number Stays Put: Which Pairs Commute?" / "Is It 45?" (chosen); (2) "Think It's 45? Commuting
Shuffles" / "No Fixed Points"; (3) "Nine Restless Shuffles…" / "Is It 45?" (62 chars, too long); (4) "Every Number Moves: How Many
Pairs Commute?" / "9 × 5 = 45?" (61, too long); (5) "No Number Stays Put: Which Shuffles Commute?" (62). #1 beat #2: it keeps
the puzzle's own rule in the title and leaves the trap number to the thumb, so they don't repeat words.

## Notation and figure conventions (all scenes)
- Arrow picture of a shuffle on 4 numbers: dots labelled 1, 2, 3, 4 at the corners of a square: **1 top-left, 2 top-right,
  3 bottom-right, 4 bottom-left** (e.g. centre (0,0), corners at (±150, ±150) in a local frame; labels ≥ 48 px).
  Arrow a → b means "the shuffle sends a to b". The loop 1→2→3→4→1 is then the square's perimeter, clockwise.
  A swap = a two-headed (or paired curved) arrow between two dots. Diagonal swaps (1↔3, 2↔4) cross at the centre; that is fine
  (they are swaps, nothing about perpendicularity is claimed).
- Colours: double swaps = secondary purple `#7b61ff`; loops (4-cycles) = primary green `#0cc281`; tau's mapping steps = text dark;
  traps red `#ef4343`; correct green `#21c45d`.
- On-screen notation: σ, τ in KaTeX; σ(τ(x)) = τ(σ(x)). Shuffles as one-line rows "1→2, 2→1, 3→4, 4→3" or as cycle text
  "1→2→3→4→1" (avoid (12)(34) cycle notation; kids don't know it).
- "Loop" always means a 4-cycle (in the variant, "five-loop" / "three-loop"). Never call a fixed point a "loop".

## Global "never before" rules
- Never show 33 (or a lit-cell total of 33, or a running sum reaching 33) before sol1-total line 1 ("Fifteen plus eighteen is thirty-three").
  The answer chip/chime lands on sol1-total line 1 (end of line).
- Never show 136 before variant-a line 6.
- In sol1-swaps, don't show the per-branch partner counts before their lines; don't show the "5" before line 5.
- The intro shows 45 as the TRAP only (red, struck through on line 0's "It's wrong!"), never 33.

## Scenes

### intro (chapter "The question") — 2 lines, ≤ 8 s
Figure from frame 0: left, the arrow picture of the double swap 1↔2, 3↔4 (purple); right, the loop 1→2→3→4→1 (green). Between/above:
big "9 × 5 = 45?" in red.
- L0 "The tempting answer is forty-five. It's wrong!": red strike through "45" at "wrong".
- L1 "Not every shuffle gets five partners…": a "5 partners" tag pops under the double swap (ok, green tick) and a "5 partners?" tag under
  the loop gets a red ✗. (Do NOT show "3" under the loop yet — just the ✗.)

### question — 7 lines (full question card by ~8 s)
Question card text (KaTeX): "How many ordered pairs (σ, τ) of one-to-one functions from {1,2,3,4} to itself satisfy σ(τ(x)) = τ(σ(x)) for
every x, with σ(x) ≠ x and τ(x) ≠ x for every x?" + choice row (A) 15 (B) 27 (C) 33 (D) 39 (E) 45.
- L1 "Each one is a shuffle": small example shuffle as arrows (e.g. 1→3, 3→2, 2→4, 4→1 — any non-identity is fine).
- L3: highlight σ(τ(x)) = τ(σ(x)) (Mark sweep).
- L4 "both must move every number": highlight σ(x) ≠ x and τ(x) ≠ x.
- L5: choice row highlights each choice as read ("Choice A: …").
- L6 "Hi, I'm Vantee.": no extra visual needed.

### asked — 1 line
Three goal chips: "σ and τ move every number", "order matters: (σ, τ) ≠ (τ, σ)", "τ then σ = σ then τ (they commute)".

### try1 (pause, hold 5) — `<Countdown seconds={5}>`, question card stays visible (smaller).

### sol1-shapes (chapter "Solution 1: where does 1 go?") — 6 lines
- L0: four dots in the square layout; draw the example arrows.
- L1 "No number may point to itself": show a self-arrow (tiny loop on a dot) crossed out in red.
- L2: double swap 1↔2, 3↔4 (purple).
- L3 "partner can be two, three or four": three small arrow pictures appear one by one: 1↔2 & 3↔4, 1↔3 & 2↔4, 1↔4 & 2↔3; label "3 double swaps".
- L4 "one loop through all four… six loops": six small loop pictures (green), in this order: 1→3→2→4, 1→4→2→3, 1→2→3→4, 1→4→3→2,
  1→2→4→3, 1→3→4→2 (all start at 1); label "6 loops". Optional: show "1 → _ → _ → _ : 3 × 2 × 1 = 6".
- L5: "3 + 6 = 9" row.

### sol1-loop — 7 lines
Big loop picture 1→2→3→4→1 (green). Right panel: the rule row "τ(σ(x)) = σ(τ(x))".
- L1 "Sigma sends one to two": highlight arrow 1→2.
- L2: row "τ(2) = σ(τ(1))", x = 1 substituted (show σ(1) = 2 in the in-between row: τ(σ(1)) = σ(τ(1)) → τ(2) = σ(τ(1))).
- L3 "Then three, then four": chain of rows τ(1) → τ(2) → τ(3) → τ(4), each arrow labelled "σ"; light up one by one.
- L4 "Tau of one can't be one": a slot "τ(1) = ?" with 1 crossed red; options 2, 3, 4; "≤ 3 partners".
- L5 "done once, twice or three times": three small pictures of τ = the loop turned 1, 2, 3 steps: 1→2,2→3,3→4,4→1 /
  1→3,2→4,3→1,4→2 (this one IS a double swap: draw it as two diagonal swaps, purple) / 1→4,2→1,3→2,4→3. Each with τ(1) = 2, 3, 4 tag.
- L6: "6 loops × 3 = 18" row; keep "18" visible into sol1-total.

### sol1-swaps — 6 lines
Big double-swap picture σ: 1↔2, 3↔4 (purple). Build a tree with three branches by τ(1).
- L0: row "τ(2) = σ(τ(1))" (same rule, x = 1).
- L1–L2 branch τ(1)=2: then τ(2)=1; L2: τ(3)=3 crossed red ("stays put"), τ(3)=4 ✓, τ(4)=3 → leaf "1 partner" (τ = 1↔2, 3↔4, i.e. σ itself).
- L3 branch τ(1)=3: τ(2)=4; two leaves τ(3)=1 → τ(4)=2 (τ = 1↔3, 2↔4) and τ(3)=2 → τ(4)=1 (τ = 1→3→2→4→1); "2 partners".
- L4 branch τ(1)=4: τ(2)=3; leaves τ(3)=1 → τ(4)=2 (τ = 1→4→2→3→1) and τ(3)=2 → τ(4)=1 (τ = 1↔4, 2↔3); "2 partners".
  (τ(4) = σ(τ(3)) always.) Show each leaf's mini arrow picture: purple for the 3 double swaps, green for the 2 loops.
- L5: "1 + 2 + 2 = 5" row. Label the five: "3 double swaps + 2 loops" (needed later for trap B).

### sol1-total — 2 lines
- L0: "3 × 5 = 15" (purple) and "+ 18" (green).
- L1: "15 + 18 = 33"; Answer chip "33 (C)" with chime at the END of the line; choice C highlighted.

### sol2 (chapter "Solution 2: the 9 by 9 table") — 9 lines
9×9 grid, rows = σ, columns = τ, same order both ways: D1 = 1↔2 & 3↔4, D2 = 1↔3 & 2↔4, D3 = 1↔4 & 2↔3, then
L1 = 1→3→2→4, L2 = 1→4→2→3, L3 = 1→2→3→4, L4 = 1→4→3→2, L5 = 1→2→4→3, L6 = 1→3→4→2.
Row/column headers = tiny arrow pictures (purple D, green L) or short labels. Grid lines separate the 3 | 6 groups. Cells start dark/empty.
Lit cells (verified in verify.py):
- D rows: row D_r lights columns D1, D2, D3 and its two loops: D1 → L1, L2; D2 → L3, L4; D3 → L5, L6.
- L rows: L_i lights itself, its backward partner (L1↔L2, L3↔L4, L5↔L6) and one double swap: L1, L2 → D1; L3, L4 → D2; L5, L6 → D3.
- L0: draw empty grid. L1: group labels "double swaps" / "loops".
- L2: light the top-left 3×3 block (9 cells) in purple; tag "9".
- L3: small aside: loop 1→2→3→4 turned three times = 1→4→3→2 (arrows reversed).
- L4: light the 12 cells of the bottom-right block (2×2 diagonal mini-blocks) in green; tag "12".
- L5: light the 6 cells in loop rows × double-swap columns; tag "6".
- L6: mirror animation across the main diagonal: the 6 cells reflect into double-swap rows × loop columns; tag "6".
- L7: "9 + 12 + 6 + 6 = 33" row (33 is already revealed, fine).
- L8: diagonal line drawn, table shown symmetric.
Total lit = 33. Don't show a running lit-cell counter passing through other choice values in a way that reads as an answer
(running tags 9, 21, 27, 33 are fine here since 33 is revealed, but keep tags per block, not a running total).

### traps (chapter "Common traps") — 6 lines
Trap cards (red), each with its sum:
- L0 E: "9 × 5 = 45" ✗; note "loops have 3, not 5".
- L1–L2 D: "3 × 7 + 18 = 21 + 18 = 39" ✗; on L2 show the two extra τ: 1↔2 only (3, 4 stay) and 3↔4 only (1, 2 stay), with the
  still numbers circled red.
- L3–L4 B: "3 × 3 + 18 = 9 + 18 = 27" ✗; on L4 show the two loop partners of the double swap (1→3→2→4, 1→4→2→3) greyed as "missed".
- L5 A: "3 × 5 = 15" ✗ "loops as σ forgotten".
- Keep 33 (C) as a small green chip in a corner.

### variant-q (chapter "Your turn: a variant") — 2 lines
Card: "Same question with {1, 2, 3, 4, 5}: how many ordered pairs (σ, τ), both moving every number, commute?" No choices.
### try2 (pause, hold 5) — `<Countdown seconds={5}>`.
### variant-a — 7 lines
Five dots on a regular pentagon (1 at top, clockwise).
- L0: two shape pictures: five-loop 1→2→3→4→5→1 (green) and three-loop 1→2→3→1 + swap 4↔5 (purple loop + swap).
- L1: "4 × 3 × 2 × 1 = 24" five-loops.
- L2: "τ(1) ∈ {2, 3, 4, 5} → 4 partners each".
- L3: "C(5,2) = 10 swap pairs × 2 directions = 20" (or "10 × 2 = 20").
- L4: the three-loop can't map onto the pair (3 dots vs 2 dots); tau = turn the triangle (0, 1, 2 steps) × keep/flip the pair.
- L5: the 2 partners of σ = (1→2→3→1, 4↔5): τ = 1→2, 2→3, 3→1, 4↔5 (σ itself) and τ = 1→3, 3→2, 2→1, 4↔5 (the loop backward,
  same swap). Turn by 0 or keep the pair is crossed out (leaves numbers still). "2 partners each".
- L6: "24 × 4 + 20 × 2 = 96 + 40 = 136"; chip "136" at the end of the line (chime).

### recap (chapter "Recap") — 3 lines
- L0: three-step card: "1. Sort by shape  2. List partners  3. Keep the ones that move every number".
- L1: small chain "τ(1) → τ(2) → τ(3) → τ(4)".
- L2: `<SignOff start={at(scene, 2, 0.1)} text="You have got this!" />`.

## Thumb (`<slug>-thumb`, ThumbFrame)
Chip "AMC 10 Practice". Hook "Is It 45?" (96 px, "45" in red). Figure: the 4-dot square with the green loop 1→2→3→4→1 on the left and
the purple double swap 1↔2, 3↔4 on the right, big, with a "σ τ = τ σ ?" KaTeX tag above. No 33, no choice row, no captions.

## Captions
`caption_digits: true` is set. If a caption still wraps to 3 lines, add a `captions` override (see `2026-12-01-commuting-shuffles`).
