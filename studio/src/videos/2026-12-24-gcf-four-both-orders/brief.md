# Build brief: 2026-12-24-gcf-four-both-orders

Question `amc_practice_amc8_number_theory_template:c1-404` (level 4). Answer **C = 8** (index 2): (4, 240), (12, 80), (16, 60), (20, 48) and their swaps. Variant answer **4**: (10, 720), (80, 90) and swaps.
NEAR `2026-11-18-product-3600-gcf-30` (it splits a product, not an LCM). Closest layouts: `2026-12-24-gcf-six-lcm-360` (also splits 60, but with a limit of 100: never its limit bar or numbers) and `2026-12-24-gcf-eight-every-pair` (a < b: trays x and y).
`narration.json` and `verify.py` are the contract. L0 = first line of a scene. 1920×1080, stage above y ≈ 860, maths ≥ 48 px. Badge "AMC 8-style". Pauses hold 5. Chime at the end of both reveals. No figure, nothing to scale.
Letters a, b, x, y, m, n in violet #7b61ff italic; the common factor in green #0cc281; wrong things in #ef4343.

Prompt (verbatim): "How many ordered pairs \((a, b)\) of positive integers have greatest common factor \(4\) and least common multiple \(240\)?"
Choices: A 4, B 6, C 8, D 12, E 16.

## Not on screen too early
- 8 as a count, or ✓ on C: not before sol1-packs L5. Before the pause: no 60, no solution pair.
- Variant count 4: not before variant-answer L4; its pairs not before L3.

## Scenes
- **intro**: two number cards swap places again and again; two blank clue cards.
- **question**: prompt card and choices at L0; L1 marks "ordered pairs"; L2 marks both clues; L3 pulses the choices.
- **asked**: L0, L1 definition chips. L2 cards a and b swap: "a new pair". No numbers.
- **try1**: pause card, question and choices visible.
- **sol1-split**: L0 `a = [4][x]`, `b = [4][y]`. L1 rule chip. L2 a 3 in both, merges with 4 into 12 on both, ✗. L3 bar `[4] [x] [y]`. L4 `LCM = 4 × x × y`. L5 `4 × xy = 240`, then `xy = 60`.
- **sol1-packs**: L0 tiles 2, 2, 3, 5. L1 the 2s try to split over trays x and y, red "share a 2", then snap together. L2 packs [4], [3], [5]. L3 each pack slides x or y, "2 ways" under each. L4 `2 × 2 × 2`, no result. L5 "8 ordered pairs", ✓ C. L6 all packs cross over: (a, b) becomes (b, a).
- **sol2**: L1 chips 1×60, 2×30, 3×20, 4×15, 5×12, 6×10. L2 faint 10×6 as the flip. L3 2×30 and 6×10 struck, "share a 2". L4 (4, 240), (12, 80). L5 (16, 60), (20, 48). L6 a swap arrow on each, `4 × 2 = 8`. L7 tip card.
- **traps** (red cards): L0 A 4: one order. L1 B 6: the six chips, no checks. L2 D 12: `6 × 2`. L3 cards 8 and 120: "GCF 8" ✗. L4 E 16: packs 2, 2, 3, 5, `2 × 2 × 2 × 2`. L5 a 2 on both trays, red; the 2s snap together.
- **variant**: card "GCF 10, LCM 720. How many ordered pairs?" (positive whole numbers). **try2**: pause.
- **variant-answer**: L0 `720 ÷ 10 = 72`, `xy = 72`. L1 `72 = 8 × 9`, tiles 2, 2, 2 and 3, 3 snapping into packs. L2 two packs, "2 ways" each. L3 (10, 720), (80, 90) and swaps, no total. L4 "4 ordered pairs" green.
- **recap**: L0 `÷ 4` on both numbers. L1 the three packs. L2 `<SignOff start={at(scene, 2, 0.4)} text="See you at the next puzzle!" />`.

## Traps in one line each
A 4 one order only · B 6 all splits, one order, no checks · D 12 all splits, both orders, no checks · E 16 the two 2s as separate packs.

## Thumb
Chip "AMC 8 Practice", hook **"Swap Them. New Pair?"**. Figure: cards "a" and "b" with a swap arrow under clue cards "GCF 4", "LCM 240". No pairs, no count.

## As built (differences from the plan)
- question: extra line "positive integers = positive whole numbers" (the voice says whole numbers, the card is verbatim). asked: question card and choices stay up above the definitions and the swap.
- Packs: 4 blue, 3 amber, 5 pink (green is only the common factor 4).
- sol1-split L2 ("GCF too big") stays up until L3 "needs". sol1-packs L6 shows a = 12, b = 80, then a = 80, b = 12.
- traps: C is not a trap; the 16 stays on screen through L5.
- sol2 L7 reworded for the voice check ("each pair for yourself").
- After review: E replaces D on "sixteen" (not at the line start); the 4 ends in tray x; variant packs 8 and 9 sit side by side in the middle.
