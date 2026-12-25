# Build brief: 2026-12-24-skip-squares-and-before

Question `amc_practice_amc8_mixed_template:c2-004` (AMC 8, level 4). NEAR: no parent scenes reused.
Answer **119 = D (index 3)**. Variant answer **65 (50th number of the same list)**. `narration.json` and `verify.py` are the contract.
Lines are 0-based (L0 = first line of the scene). Stage above y ≈ 860, maths ≥ 48 px, badge "AMC 8-style". Pauses hold 5. Chime at the end of both reveals. The bank has no figure.

Prompt (verbatim): "Ana writes the counting numbers in order, but she skips every perfect square and every number that is \(1\) less than a perfect square. Her list begins \(2, 5, 6, 7, 10, 11, 12, 13, \ldots\) What is the \(100\)th number in her list?"
Choices: A 109, B 110, C 118, D 119, E 122

## Key visuals (new)
Number strip: written = green #0cc281 tile, perfect square = violet #7b61ff landmark post, one less than a square = grey struck tile. Dot square for the odd sums: each new odd number is an L of dots in a new shade.

## Scenes
- **intro**: strip 1 to 10; 1, 4, 9 turn into posts, 3 and 8 get struck.
- **question**: L1 posts 1, 4, 9. L2 3 and 8 struck. L3 list 2, 5, 6, 7, 10, 11, 12, 13. L4 "100th = ?". L5 choices one by one.
- **asked**: L0 posts 1, 4, 9, 16, then 3, 8, 15 struck.
- **try1**: pause card, question and choices visible.
- **sol1-gaps**: L1 gap 1 to 4: tile 2, count 1. L2 gap 4 to 9: 5, 6, 7, count 3. L3 gap 9 to 16: 10 to 14, count 5.
- **sol1-odd**: L0 counts 1, 3, 5. L1 jump arrows between posts +3, +5, +7, +9; inside one jump the 2 skipped tiles pulse. L2 `3 - 2, 5 - 2, 7 - 2, 9 - 2` → 1, 3, 5, 7.
- **sol1-add**: L0 `1 + 3 = 4`, `4 + 5 = 9`, `9 + 7 = 16`. L1 dot square grows 1, 4, 9, 16 by L shapes. L2 `10 \times 10 = 100`, "10 gaps".
- **sol1-answer**: L0 posts `1^2` (gap 1) and `10^2 = 100`, `11^2 = 121` (gap 10). L1 121 a post, 120 struck, "?" before them. L2 119. L3 badge D.
- **sol2**: L0 squares 1 to 100, "10". L1 3, 8, 15, …, 99, "9". L2 0 outside the strip, crossed. L3 `10 + 9 = 19 missing`. L4 strip 101 to 120 with 120 struck; `100 + 19 = ?`. L5 119.
- **traps** (red cards): L0 A squares wrongly kept. L1 B numbers before squares wrongly kept. L2 C "place 99". L3 E "place 101" (120 and 121 are skipped).
- **variant / try2**: same strip, "50th = ?". **variant-answer**: L0 `7 \times 7 = 49`. L1 post 64, 63 struck. L2 "?" after 64. L3 65.
- **recap**: L0 posts with the gap counts 1, 3, 5, 7. L1 dot square, then SignOff "See you soon!".

## Not on screen early
119 (except in the choices) before sol1-answer L2; the odd counts before sol1-gaps; 65 before variant-answer L3.

## Traps in one line each
A 109 skips only the numbers before squares · B 110 skips only the squares · C 118 is place 99 · E 122 is place 101.

## Thumb
Hook **"Squares Are Off Limits"**. Figure: strip 1 to 10 with posts 1, 4, 9 and struck 3, 8. No 100, 119 or gap counts.
