# Review: 2026-12-14-trapezoid-diagonal-corner (Opus, fresh)

Verdict: **FIXES 0 MUST + 5 NICE**. The video can ship as it is.

Checked:
- **Math.** Re-solved blind: AC = 20, h = 15·20/25 = 12, EB = 9, DC = 7, area 192 (C). verify.py passes. Every trap story is true as spoken. The variant (50/30) gives 40, 24, 18, 14 and 768.
- **No early answers or leaks.** The off-scale figure measures 228/285/255, so the nearest choices are 240/300/240, never 192. No 20/12/9/7/192 appears before its line, and no 40/24/18/14/768 before variant-answer.
- **Reveal timing (builder's concern).** The 192 reveal (L3+20) and the 768 reveal (L5+24) land while the number is being spoken. Both lines start on the number at frame 0, so neither reveal comes early. The chimes play at line end.
- **Labels the builder flagged.** E (sol1-height L1), 150 (sol2 L5) and 7 / DC = 7 (sol1-top L4) are keyed to their words. They appear late in the line only because the words are spoken late in the line.
- **Packaging.** The intro lasts 7.3 s, and the card and choices are up at 7.3 s. Duration is 5:33, and every chapter lasts at least 22 s. The title is 60 chars. The thumb hook shares no word with the title. The hook (Hamid) is distinct.
- **Near-twins.** equal-sides-angle and trapezoid-square-corner share no scenes and no wording.

## Fixes

1. NICE: sol2 L6 (Composition.tsx `Sol2`, `<Tx x={g.D[0] + 42} y={g.P(9, 8.6)[1]} …>12</Tx>`). The amber "12" label sits on the purple diagonal AC.
   - Fix: move it to `y={g.P(9, 10.6)[1]}` (≈ y 260), keeping x = g.D[0] + 42. That spot is inside triangle ACD, clear of AC (AC passes y ≈ 359 at that x).
2. NICE: sol1-height rows (`SolHeight`). The first `\dfrac` row's denominator "2" almost touches the second row's "25 × h".
   - Fix: move the 2nd row from y 440 to y 470, the 3rd from 630 to 655, and the 4th from 730 to 755. The last row then ends ≈ y 825, still under 860.
3. NICE: sol2 L1. "Fifteen, twenty, twenty-five is the 3-4-5 triangle, times five" uses AC = 20 from Solution 1's Pythagoras, so the "faster way" isn't standalone.
   - Fix: reword the line to "Fifteen and twenty-five are three and five, times five. So A C is four times five, twenty." Then re-TTS this one line and re-key `w1('twenty')`.
4. NICE: sol2 L2, "same shape". The voice claims it but gives no reason.
   - Fix: under the "same shape" chip, add a second soft chip at (RX, 420): "both have a right angle and share angle B". Also flash a small arc at B, at `same`.
   - The chip must be gone by L3, where the 4×3 row sits at y 440 (use `end={L3}`).
5. NICE: traps L4 (B, 150). The row `\text{ABC} = 150` reads as an equation about letters.
   - Fix: use `\text{Area of } ABC = 150`. It fits at 60 px, ends ≈ x 1500.
   - Also nudge the red "missing" label right to `g.P(12.5, 0)[0]` so it clears the dashed red AD.

Optional, not counted: the green dashed height starts at C and cuts through the right-angle mark at C. This shows in sol1-height, sol2, variant-answer and the Thumb (`Fh`). It could start ~40 px below C. Leaving it is fine.

## Fixed
1. done: sol2 "12" label moved inside triangle ACD.
2. done: sol1-height rows moved to 470 / 655 / 755.
3. done: sol2 L1 reworded (standalone 3-5-x5 then AC = 20); re-TTS, voice check and name check pass, words.json rewritten; w1('triangle') cue re-keyed to 'fifteen', 3-4-5 card keyed to 'five' nth 2; chapters in meta.json updated.
4. done (partly): added chip "same angle B, both right" under "same shape" (gone by L3); skipped the arc flash at B.
5. done: "Area of ABC = 150"; "missing" label nudged right to x 12.5.
