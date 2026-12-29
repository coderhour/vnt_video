# Build brief: 2026-12-24-gcf-eight-every-pair

Question `amc_practice_amc8_mock_test_template:c2-165` (level 4). Answer **C = 4** (index 2): (8, 240), (16, 120), (24, 80), (40, 48). Variant answer **8**: (2, 420), (4, 210), (6, 140), (10, 84), (12, 70), (14, 60), (20, 42), (28, 30).
TWIN of `2026-12-24-gcf-nine-lcm-270` (same problem with 9 and 270; also splits 30). Reuse its sol1 scenes with 8 and 240. Sibling `2026-12-24-two-digit-gcf-eight` has the same 8 and 240 but a two-digit limit (answer 2): never copy its limit or its struck pairs.
This video's own look is solution 2: prime tiles DEALT onto two trays, not the folded strip.
`narration.json` and `verify.py` are the contract. L0 = first line of a scene. 1920×1080, stage above y ≈ 860, maths ≥ 48 px. Badge "AMC 8-style". Pauses hold 5. Chime at the end of both reveals. No figure, nothing to scale.
Letters a, b, x, y, m, n in violet #7b61ff italic; the common factor in green #0cc281; wrong things in #ef4343.

Prompt (verbatim): "How many pairs of positive integers \((a, b)\) with \(a < b\) have greatest common divisor \(8\) and least common multiple \(240\)?"
Choices: A 2, B 3, C 4, D 6, E 8. The prompt says "greatest common divisor", so on screen write GCD, never GCF.

## Not on screen too early
- 4 as a count, or ✓ on C: not before sol1-pairs L5. No pair cards before their lines. Before the pause: no 30, no solution pair.
- Variant count 8, and its pairs: not before variant-answer L4.

## Scenes
(As built: the clue cards "GCD 8" / "LCM 240" are the figure in question, asked and try1.)
- **intro**: two clue cards, "sharing" and "meeting" (no numbers), blank tile pairs behind.
- **question**: prompt card and choices at L0; L1 marks "a < b"; L2 marks both clues; L3 pulses the choices.
- **asked**: L0, L1 definition chips. L2 cards 16 and 24: "GCD 8" ✓, "LCM 48" ✗.
- **try1**: pause card, question and choices visible.
- **sol1-split**: L0 `a = [8][blank]`, `b = [8][blank]`, then x and y fill the blanks. L1 chip "x and y share no factor bigger than 1". L2 a 3 in both, merges with 8 into 24 on both, ✗. L3 "LCM needs" `[8] [x] [y]`; the red 24s stay until "It needs". L4 `LCM = 8 × x × y`. L5 `8 × xy = 240`, then `xy = 30`.
- **sol1-pairs**: L0 split chips 1×30, 2×15, 3×10, 5×6. L1 faint 6×5 as the flip; "done". L2 `30 = 2 × 3 × 5`, all chips stay. L3 (8, 240), (16, 120). L4 (24, 80), (40, 48), no total. L5 "4 pairs", ✓ C.
- **sol2** (new): trays x and y. L0 tiles 2, 3, 5. L1 tile 2 slides to x, then to y, "2 ways". L2 "2 × 2 × 2 = 8 deals". L3 trays trade contents: (2, 15) and (15, 2) both make 16 and 120. L4 `8 ÷ 2 = 4`. L5 tip card.
- **traps** (red cards): L0 E 8. L1 B 3: primes 2, 3, 5. L2 A 2: only (24, 80), (40, 48). L3 (8, 240), (16, 120) light up. L4 D 6: "6 is too many", then eight factors 1, 2, 3, 5, 6, 10, 15, 30 joined into the four splits.
- **variant**: card "GCD 2, LCM 420, a < b. How many pairs?" **try2**: pause.
- **variant-answer**: L0 `420 ÷ 2 = 210`, `xy = 210`. L1 tiles 2, 3, 5, 7. L2 `2 × 2 × 2 × 2 = 16`. L3 `16 ÷ 2`, no result. L4 "8 pairs" green, then the eight pairs as small cards.
- **recap**: L0 `a = [GCD] × [x]`, `b = [GCD] × [y]`. L1 tiles 2, 3, 5 dealt, each to one tray. L2 `<SignOff start={at(scene, 2, 0.4)} text="Have fun!" />`.

## Traps in one line each
A 2 keeps only two-digit pairs · B 3 counts the primes of 30 · D 6 is more than the four splits · E 8 counts both orders.

## Thumb
Chip "AMC 8 Practice", hook **"Who Fits Both?"**. Figure: clue cards "GCD 8" and "LCM 240" over blank tile pairs running off the edge. No pairs, no count.
