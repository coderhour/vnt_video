# Build brief: 2026-12-24-two-new-sibling-counts
AMC 8-style, `amc_practice_amc8_mixed_template:c1-259` (level 4). Answer **2** (choice B, index 1): the new students have 1 and 2 siblings. Variant (pets) answer **8**: 2 and 4.
Nearest: `2026-12-21-flip-to-a-quadratic-in-a` (unrelated, NEAR). New visuals: a bar graph.
Lines are 1-based per scene. Line numbers follow `narration.json`; `verify.py` holds the maths. `caption_digits` on. Badge "AMC 8-style · Level 4".
One equation per row, numbers ≥ 48 px. Reveals: own line, chime at line end. Traps red `#ef4343`, correct green `#21c45d`.
question L1 shows the full prompt card + choice row; choice chips pulse as said. try1 / try2: pause card, 5 s, question still visible.

Prompt (verbatim): "The bar graph shows how many siblings each of \(18\) students has. Two more students join, each with \(0\) to \(4\) siblings. Now the mean for all \(20\) students is exactly \(2\), and \(1\) is the only mode. What is the product of the two new students' numbers of siblings?"
Choices, in order: A 0, B 2, C 3, D 4, E 6.

Figure (bank SVG, true to its axis): bars for 0, 1, 2, 3, 4 siblings with heights 2, 5, 4, 4, 3. Axes "Number of siblings" / "Students".

## Must not be on screen early
- Before the pause: the graph only, two floating "?" squares. No 37, 40, no pair, no sum of 3.
- The pair (1, 2) as the winner not before sol1-pairs L4; product 2 and the tick on B only at L6.
- Variant: 14, 20, pairs not before variant-answer; 8 only at L6.

## Scenes
- **intro**: graph plus two "?" squares hovering above it.
- **question**: L2 graph pulses; L3 squares tagged "0 to 4"; L4 chips "mean 2", "only mode 1"; L5 choices.
- **asked**: L1 bars pulse left to right with counts 2, 5, 4, 4, 3; L2 "most often, no tie"; L3 `? × ?`.
- **sol1-total**: L1 `20 × 2 = 40`; L2-3 rows `5 × 1 = 5`, `4 × 2 = 8`, `4 × 3 = 12`, `3 × 4 = 12`; L4 `5 + 8 + 12 + 12 = 37`; L5 `40 − 37 = 3`.
- **sol1-pairs**: L1 cards "0 + 3", "1 + 2"; L2 squares drop on bars 0 and 3: bar 3 ties bar 1 at 5; L3 red "2 modes"; L4 squares lift off, drop on 1 and 2: heights 6 and 5;
  L5 `1 × 2 = ?`; L6 `= 2`, B ticks.
- **sol2**: a balance line at 2. L2 `2 × 2 = 4` and `5 × 1 = 5` below; L3 "9 below"; L4 `4 × 1 = 4`, `3 × 2 = 6` above; L5 "10 above", "1 too high", new pair "1 below";
  L6 the two pair cards with their distances (0: −2, 3: +1; 1: −1, 2: 0); L7 card 1 + 2 ticks, pill.
- **variant / try2**: dot plot or tiles 0, 1, 1, 2, 2, 2, 3, 3 plus two "?"; chips "mean 2", "only mode 2", "0 to 4 pets".
- **variant-answer**: L1 `10 × 2 = 20`, `20 − 14 = 6`; L2 cards "2 + 4", "3 + 3"; L3 3 + 3: four 3s, three 2s, red; L4 2 + 4: four 2s, green; L5 `2 × 4 = ?`; L6 `= 8`.
- **recap**: L1 mean → total → sum of the new ones; L2 pair cards, mode picks; L3 sign-off "Catch you later!".

## Traps
C 3: added instead of multiplied (L1). A 0 = 0 × 3: ties the mode (L2). D 4 = 1 × 4 or 2 × 2: they add to 5 and 4 (L3). E 6 = 2 × 3: adds to 5 (L4).

## Thumb
Chip "AMC 8 Practice", hook **"Who Just Joined?"** (red "Joined?"). Figure: the bar graph with two "?" squares floating beside it, on no bar. No pair, no 2 highlighted.
