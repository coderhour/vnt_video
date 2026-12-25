# Review: 2026-12-24-three-dice-any-triangle (scenes, sound, packaging)
Math: verify.py passes; every on-screen number, chip letter and figure agrees with the narration and the question. No parent leftovers.
1. MUST sol1-weights:7: the 37 and the 72 of the reveal sit in two different columns, with two fraction bars. Fix: "=" and fraction as separate, aligned pieces.
2. NICE variant-answer:3-4: "=" floats above the fraction bars, the two bars are at different heights. Fix: same size, strut on "=".
3. NICE sol2:6: brief asks for "big 1 → 0"; it was missing, so the list looked cut off. Fix: add the row.
4. NICE sol2:9: "same answer!" stays only 1.4 s. Fix: open the "pick this one" card at the second "when".
5. NICE choice chips: fractions touch the chip edges. Fix: more padding; pause dice and trap chip D moved to keep their gaps.
6. NICE equations: trailing "+", "−", "=", "→" stick to one side ("6+ 30+ 20"). Fix: fx() keeps them spaced.
7. NICE sol1-shapes:4: uneven gaps in "fails: 5 + 3 + 1 = 9". Fix: positions.

## Fixed
1. Reveal split into "=", 37 and 72 on one bar, same size as 111/216.
2. "=" with a strut, both fractions at 96 px.
3. "big 1 → 0" row added when the sum line starts.
4. Card opens at the second "when": "same answer!" stays about 2.7 s.
5. Chip padding 18 px; pause dice and chip D moved.
6. fx() handles trailing operators.
7. Terms moved closer.
