# Review: 2026-12-24-three-lights-blink-pairs

`verify.py` passes (70 = C, variant 27). Every number, label, tick, link and chip on screen checked against the question and the narration. No answer leaks, no parent leftovers.

1. MUST traps L4 (B): the tag shows "1 too many" about 3 s before it is spoken. Fix: "taken away 4 times" at its words, ": 1 too many" at "One time too many".
2. MUST traps L3 (D): "it must go three times. The question says exactly two." can be heard as "two times, not three", and the green pill says only "exactly two". Fix: say "The question wants exactly two lights."; pill "exactly two lights".
3. NICE sol1-lcm L1: the stage is empty for about 1.4 s between "find the" (board leaves) and "four" (first chip). Fix: keep the board until "four".
4. NICE sol2 column heads: "4 s + 5 s" reads as a sum (9 s). Fix: "4 s & 5 s".
5. NICE variant-answer L6: "36 − 9 = 27" is up for just under 2 s. Fix: scene hold 0.8 → 1.0.
6. NICE asked: the light card ends about 6 px above the caption box, the "time 0" and "we count" pills about 18 px. Fix: card font 56 → 52, pills and strike 20 px higher.
7. NICE intro, sol1-lcm L3: the "2 of 3?" and "every 60 seconds" pills end about 10 and 8 px above the caption box. Fix: move both 17 px up; end the gold "60" box 15 px higher to keep its gap to the pill.

## Fixed
1. Tag split; ": 1 too many" appears on "One time too many".
2. Line reworded and re-voiced (voice check ok), caption and pill changed, chapter times in meta.json updated.
3. Board stays until "four".
4. Heads are "4 s & 5 s", "4 s & 6 s", "5 s & 6 s".
5. Hold 1.0: the row is up for 2.2 s.
6. Card now 28 px above the caption box, pills 38 px; the gap to the choices is unchanged. The card in the other scenes ends at least 50 px above the caption.
7. Pills now end 27 px and 24 px above the caption box; 28 px between the gold box and its pill.
