# Review: 2026-12-15-cube-red-blue-edges

Verdict: **FIXES 3 MUST + 7 NICE**. The math is correct. I solved it blind: 2R+M = 3k and 2B+M = 3(8−k), so R−B = 3(k−4) and P = 93/256. For the prism, R−B = 3(k−3) and P = 22/64 = 11/32. `verify.py` OK. Every trap story checks: D forgets the 70 ties, A = 70/256, E = 93+70, B = 92/256.
No leaks before the pause. The cube corners stay as spinning coins and the edges stay grey. "= 93" and the ✓ on C appear only at sol1-count L5. 22 and 11/32 appear only after try2. The hook "Will red edges outnumber blue?" restates the question: it makes no size claim and rules out no choice.
Packaging: intro 6.7 s. Question card and choices are up at question L1 (≈ 7 s). Duration 5:36. Chapters are each ≥ 10 s and match the timeline. JSON is valid. `pinned_comment` is there.
Asked-scene legend: "mixed: counts for neither" ends at x ≈ 1838, which is before 1880. OK.

1. **MUST: thumb / title share the key word "Red".** Title "Coin-Flip Cube Corners: More Red Edges?" and thumb "Red Beats Blue?". Fix: change the Thumb hook to **"Which Color Wins?"** (keep the red/blue word colouring if you like: "Which Color" in red, "Wins?" in blue). It shares no word with the title and leaks no answer.
2. **MUST: sol2 L3, chained false-looking equation.** The `EqSplit` at line 548 renders `tie ⇔ k = 4 (8 choose 4) = 70` with no separator, so it reads as "k = 4·C(8,4) = 70". Fix: make it two rows. Row 1 at (980, 660): `\text{tie} \Leftrightarrow k = 4` (start 'four'). Row 2 at (980, 760): `\dbinom{8}{4} = 70` (parts as now: 'eight', 'seventy'). Keep both above y 860 and check the second row against the tie bar (x 330–630, y ≈ 775): it starts at x 980, so it is clear.
3. **MUST: binomials render below 48 px.** `\binom` uses text style inside KaTeX. Measured at full scale, the 8 and 5 in the sol1-count cards are ≈ 22 px tall (about 31 px font). Fix: `\binom` → `\dbinom` in the four sol1-count cards (lines 493–496), the sol2 tie row (item 2) and the variant-answer L3 row (line 670). Then re-check that each sol1-count card still holds the taller \dbinom above its "= 56" (grow the card height or move "= n" down; stay above y 860).
4. NICE: sol1-rule L1 row, "red corners: k blue corners: 8 − k". KaTeX drops the space, so "k" runs into "blue". Fix: end the first part with `k\quad`, or add `\qquad` before `\text{blue corners: }`.
5. NICE: sol1-example L5 (line 427). "mixed edge: 1 red end" starts on the last word 'one', so it is still faint at line end. Fix: start it at `wf(scene, 4, 'mixed')`.
6. NICE: sol1-rule L6 (line 452). The ✓ starts on the last word 'works' and is only seen during the 0.8 s hold. Fix: start it at `wf(scene, 5, 'one')`. Also check that the sol1-example L6 ✓ (line 429) is ≥ 48 px; on the sheet it reads as a tiny pale tick (try size 72).
7. NICE: sol2 L1. The dashed mirror line (line 537, y1 = 210) runs through the "d" of "swap red ↔ blue" (label at y 160). Fix: set `y1={240}`, or move the label to y 130.
8. NICE: sol2 L4. The "Same answer!" chip text looks under 48 px at half scale. Check it, and raise the chip's font to ≥ 48 px if needed.
9. NICE: sol1-count L2, kid test. "Seven red: eight." has no "where from". Fix the line: "Seven red: pick the one blue corner, eight ways. All eight red: just one." Add the matching caption override "7 red: pick the 1 blue corner, 8 ways. All 8 red: just 1." This needs re-TTS and a `--check`. Keep the 8 on screen as it is said.
10. NICE: packaging. (a) The query test misses "vertices", the bank's word, which a parent may type ("cube vertices red blue probability"). Fix description line 3: "AMC 10 practice problem on random red and blue corners (vertices) of a cube, …". (b) The title frame "Coin-Flip …: …?" echoes the same batch's "4 Dots, Coin-Flip Lines: All Connected?" (coin-drawn-segments). That is acceptable, but space the two apart when publishing. (c) In the same batch, even-red-corners also counts "red ends" at cube corners and uses a colour swap: publish them apart. Its Composition.tsx is not built yet, so I could not compare visuals.

Near-twin check: the cube projection differs from cube-skew-pairs (300/140/90 and 150/70/110) and cube-corner-products. Colours, the edge-ends visual and the wording are not copied from cube-corner-products, cube-neighbor-colors or no-mono-triangle. no-mono-triangle uses a red/blue swap only as a trap. Here the swap is the method, and the wording is different.

## Fixed
1. done: thumb hook "Which Color Wins?" (hooks.txt row appended).
2. done: sol2 L3 tie row split into two rows (k = 4 / dbinom(8,4) = 70).
3. done: all \binom -> \dbinom; sol1-count cards enlarged (h 275, "= n" and label moved down).
4. done: \quad after k in sol1-rule L1.
5. done: sol1-example "mixed edge" starts at 'mixed'.
6. done: sol1-rule ✓ starts at 'one'; both ✓ now 72 px bold.
7. done: mirror line y1 = 240.
8. skipped: Chip font is already 60 (looked small only mid-pop).
9. done: sol1-count L2 reworded + caption override; re-TTS, check passed, words.json redone.
10. done: (a) "(vertices)" in description; chapters re-copied (new timings); (b)(c) publish-spacing notes only.
Also: variant-answer L3 re-laid out (dbinom row beside "15+6+1=22" over "2^6=64") so the taller binomials do not overlap.
