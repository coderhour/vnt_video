# Build brief: 2026-12-24-gcf-nine-lcm-270

Question `amc_practice_amc8_number_theory_template:c1-397` (level 4). Answer **C = 4** (index 2): (9, 270), (18, 135), (27, 90), (45, 54). Variant answer **2**: (5, 180), (20, 45).
NEAR `2026-12-24-gcf-six-lcm-360` (ordered, under 100): its block and pair-card helpers fit sol1; never its numbers, limit bar or swap arrows.
Siblings in this batch, `2026-12-24-two-digit-gcf-eight` and `2026-12-24-both-bigger-than-six`, also split 30. This video's own look: a strip of eight numbers FOLDED with rainbow arcs.
`narration.json` and `verify.py` are the contract. L0 = first line. 1920×1080, stage above y ≈ 860, maths ≥ 48 px. Badge "AMC 8-style". Pauses hold 5. Chime at the end of both reveals.

Prompt (verbatim): "How many pairs of positive integers \(a < b\) have greatest common factor \(9\) and least common multiple \(270\)?"
Choices: A 2, B 3, C 4, D 6, E 8.

## Not on screen too early
- 4 as a count of pairs or splits, or ✓ on C: not before sol1-pairs L5. No pair cards before their lines.
- Variant count 2: not before variant-answer L4; its pairs not before L3.
- Nothing to scale.

## Scenes
- **intro**: two clue cards "GCF" and "LCM" (no numbers) with pairs of blank tiles lining up behind them.
- **question**: prompt card and choices at L0; L1 marks "a < b"; L2 marks "greatest common factor 9" and "least common multiple 270"; L3 pulses the choices.
- **asked**: question card (two lines) and choices stay on top. L0, L1 definition chips, with the try1 figure below until L2. L2 cards 18 and 27: "GCF 9" ✓, "LCM 54" ✗ (not 270).
- **try1**: pause card: question, figure (blocks a < b, clue chips GCF 9 and LCM 270), choices. try2 has the same figure with 5 and 180.
- **sol1-split**: L0 blocks `a = [9][x]`, `b = [9][y]`. L1 chip "x and y share no factor bigger than 1". L2 a 2 in both, 9 and 2 merge into 18 on both, ✗.
  L3 bar `[9] [x] [y]`. L4 `LCM = 9 × x × y`. L5 `9 × xy = 270`, then `xy = 270 ÷ 9 = 30`.
- **sol1-pairs**: L0 split chips 1×30, 2×15, 3×10, 5×6. L1 faint 6×5 appears as the flip of 5×6; "done". L2 `30 = 2 × 3 × 5`, all chips stay. L3 `(9, 270)`, `(18, 135)`.
  L4 `(27, 90)`, `(45, 54)`, no total. L5 "4 pairs", ✓ on C.
- **sol2** (new): L0 blocks 9x, 9y (until the factor row) and heading "multiples of 9 that go into 270". L1 small row "factors of 30: 1, 2, 3, 5, 6, 10, 15, 30", then `× 9`. L2 the strip 9, 18, 27, 45, 54, 90, 135, 270, each as spoken.
  L3 `a × b = 9x × 9y = 9 × 9xy`, with `9xy = LCM`. L4 `a × b = 9 × 270 = 2430`; arcs 9–270, 18–135, 27–90, 45–54 drawn from outside in. L5 each arc gets a tag "GCF 9", "4 pairs". L6 tip card "Like real numbers? Fold the list."
- **traps** (red cards): L0 E 8: `4 × 2`, "a < b: one order". L1 B 3: (9, 270) missing. L2 `270 = 9 × 30`: "GCF 9" ✓, "LCM 270" ✓. L3 A 2: only (27, 90) and (45, 54), "no such limit". L4 D 6: "6 pairs?" over six blank pairs, then the four split chips, under the 8 factors of 30, "only 4 splits".
- **variant**: card "GCF 5, LCM 180, a < b. How many pairs?" with the clue figure. **try2**: pause.
- **variant-answer**: L0 `180 ÷ 5 = 36`, `xy = 36`. L1 chips 1×36, 2×18, 3×12, 4×9, 6×6. L2 2×18 "share a 2", 3×12 "share a 3", 6×6 "share a 6", all struck. L3 `(5, 180)`, `(20, 45)`. L4 "2 pairs" green.
- **recap**: L0 the blocks of sol1-split L0. L1 `x × y = LCM ÷ GCF`, chip "no shared factor". L2 `<SignOff start={at(scene, 2, 0.4)} text="Have fun!" />`.

## Traps in one line each
A 2 keeps only two-digit pairs · B 3 drops (9, 270) · D 6 is more than the four splits · E 8 counts both orders.

## Thumb
Chip "AMC 8 Practice", hook **"Same Two Clues"**. Figure: clue cards "GCF 9" and "LCM 270" over a row of blank tile pairs that runs off the edge. No pairs, no count.
