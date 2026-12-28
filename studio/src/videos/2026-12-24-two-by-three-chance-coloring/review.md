# Review: 2026-12-24-two-by-three-chance-coloring

`verify.py` passes: 2/27 (B), variant 2/243. No parent leftovers, no leaks; every board, pair list, chip letter and trap product checked true.

1. MUST · traps L7 · "Then six pairs would work there" has no 6 on screen until the correction at the end of the line. Fix: "6 of 9 pairs are fine inside" from "six pairs" until "beside it".
2. MUST · sol1-first L3 · the six first columns pop in after "ways" and are complete only ~0.6 s before the scene ends. Fix: build them during "three times two is six".
3. MUST · captions · "3 times / 3, 9 equally likely" and "a chance of 2 over / 3." read wrong. Fix: caption overrides (voice unchanged).
4. NICE · sol1-first L3 · the "3" and its swatches vanish just before "3 × 2". Fix: keep them beside the "2".
5. NICE · sol1-first L1 · small board in the corner of an empty scene. Fix: big centered board for the first line.
6. NICE · variant L1 · big empty gap under "Your turn!". Fix: question card on "same rule".
7. NICE · equations · "3= 54", "=6" are squeezed at the equals sign. Fix: KaTeX spacing.
8. NICE · sol1-next L3–L4 · swatches touch the highlight ring; try1 board almost touches the caption; thumb die almost touches the board. Fix: small moves.

## Fixed

1. "6 of 9 pairs are fine inside" shows from "six pairs" to "beside it".
2. The six columns build from "three times two" and stay ~2 s.
3. Three caption overrides, number phrases kept on one line; audio, words.json and chapter times unchanged.
4. "3" and "2" with their swatches both stay; the equation moved right.
5. First line has a big centered board.
6. Question card appears on "same rule".
7. Spacing around "=" fixed in sol1, sol2 and variant-answer.
8. Swatches, try1 board and thumb die moved clear.
