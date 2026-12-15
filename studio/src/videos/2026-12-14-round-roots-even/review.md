# Review: 2026-12-14-round-roots-even (Opus, independent)

Math: re-solved blind. Group k = k²−k+1 … k²+k (2k numbers); even k = 2,4,6,8 give 4+8+12+16 = 40, k = 10 gives 91–100 = 10, total **50 (C)**.
Traps all true as spoken: leave out ten's group 40; all 20 of ten's group 60; floor even = 5+9+13+17+1 = 45; ceil even = 3+7+11+15+19 = 55;
√8 ≈ 2.83 is nearer 3. Variant (1–50, odd) 2+6+10+8 = **26**. Odd check 2+6+10+14+18 = 50. `verify.py`: all checks pass.
No answer leak: chart is plain until the pause, 50 / ✓ C only on sol1-add L7, 26 only on variant-answer L4. Intro 7.3 s, card + chips up by ~2.6 s,
5:21 long, chapters ≥ 10 s and match the timeline, title 56 chars, description / pinned_comment OK.

## Fixes

1. **MUST: rename the character Mira → Rowan everywhere** ("Mira" is already used in 2026-12-14-coin-over-box-edge, and "Mara" in self-powers-end-six; "Rowan" has 0 hits).
   - `narration.json` intro line + its `captions` key/value: "Rowan takes a hundred square roots and rounds each one. Can you count how many come out even?"
     Better, since it has to be re-voiced anyway (and "Can you count every list…" is already mode-ten-lists' hook): **"Rowan rounds a hundred square roots. How many land on an even number?"** (12 words), caption "Rowan rounds 100 square roots. How many land on an even number?"
   - `Composition.tsx` line 355: pill text `Mira's challenge` → `Rowan's challenge`.
   - `brief.md` lines 17, 18, 56, 153 (Mira → Rowan); `videos/<slug>/script.md` line 5; append a corrected hooks.txt row.
   - Re-voice the intro only (tts.py), re-check name_check/words.json, re-run timeline, re-check the intro still ≤ 8 s.

2. **MUST: sol2-gaps L6, the first odd-group label reads "1", the voice says "two"** (the 1–2 group holds 2 numbers). `Composition.tsx` ~line 584:
   `{[1, 6, 10, 14, 18].map(` → `{[2, 6, 10, 14, 18].map(`. Right now the screen shows 1 + 6 + 10 + 14 + 18 above a row that says 2 + 6 + … = 50.

3. **MUST: thumb hook "No Calculator?" is a duplicate**: 2026-12-14-two-power-tests uses the same thumb hook in this batch, and the near-twin
   2026-11-18-sqrt-closer-above (same topic) opens with "No calculator!", and 2026-11-29-root-past-a-million's thumb is "No Calculator!".
   Replace with **"Nearer 4 or 5?"** (3 words, shares no word with the title, pairs with the √20 → ? chip, no answer). Update brief.md's pair #1 too.

4. **MUST: captions read "3 and a half² is 12 and a quarter"** (caption_digits turns "squared" into ² after "half", which reads as (½)² = ¼, false;
   and L2 of the same scene keeps "squared" in words, so it is also inconsistent). Add `captions` overrides that keep the word "squared":
   - sol1-halfway L5: "3 and a half squared is 12 and a quarter. So 7 to 12 round to 3. 6 numbers, but 3 is odd." (if > 100 chars on 2 lines, use "3½ squared is 12¼. So 7 to 12 round to 3. 6 numbers, but 3 is odd.")
   - sol1-halfway L6: "4 and a half squared is 20 and a quarter. So 13 to 20 round to 4. 8 numbers!"
   - sol1-add L2: "8 and a half squared is 72 and a quarter. So 8's group ends right at 72."
   - sol1-add L3: "Now 10. 9 and a half squared is 90 and a quarter, so 10's group starts at 91."
   - sol2-neighbors L2: "2 and a half squared is 6 and a quarter. And 6 is 2 times 3!"; L3: "3 and a half squared is 12 and a quarter. 12 is 3 times 4!"
   Caption-only change, no re-voice.

5. **MUST (judgment on the 26–28 px hundred-chart cell numbers): acceptable as texture, except two spoken numbers that are ONLY big in the caption**:
   - sol1-add L3 "ten's group starts at 91": 91 appears only as a 28 px cell. Add the same badge style as sol1-halfway, `starts at 91` (green pill, 52 px)
     right of the `(9½)² = 90¼` row at (1260, 670), on the word "ninety-one", L3 only (the ghost row 101–110 takes y ≈ 760–800 under the chart from L4, and the L4 pills sit at x ≈ 770–1100, y ≈ 600–800).
   - variant-answer L2 "Forty-three to fifty is eight numbers": add a violet `43–50 → 7` pill at (70, 540) on "forty-three" (the 5-row chart + ghost row end at y ≈ 500 here).
   Everything else said in sol1/variant already has a ≥ 48 px twin (badges 3–6 → 2, 7–12 → 3, 13–20 → 4, the tables, "91 to 100" on trap A), so the chart's small numbers are fine.

6. NICE: number line (sol1-halfway, asked): the stacked halfway labels' denominators "2" sit on the axis and the violet halfway glow (f2860: labels y ≈ 100–240, axis y ≈ 250).
   Use inline mixed numbers at the tick's top, or lift the labels 30 px (top −30) so the "2" clears the axis.

7. NICE: KaTeX squares use bare parens, `(2\dfrac{1}{2})^2`, so the brackets are half the height of the mixed number (brief asked for `\left(2\dfrac{1}{2}\right)^2`).
   Switch every `(k\dfrac{1}{2})^2` row (sol1-halfway, sol1-add, sol2-neighbors, recap) to `\left(k\dfrac{1}{2}\right)^2`; re-check the right column still ends before x 1880.

8. NICE: sol2-gaps rows render as "for 2 : 6 − 2 = 4" (KaTeX spaces the colon as a relation). Use `\text{for } 2\colon` or put "For 2:" in a Nunito `Label` and only the arithmetic in KaTeX.

9. NICE (near-twin wording): sol2-neighbors L5 "That quarter means no whole number ever lands exactly on a tie." echoes the twin's "the halfway square always ends in a quarter, so no whole number is ever a tie."
   Optional reword (no re-time issue): "That extra quarter means a whole number can never sit right on the halfway mark." Visuals are fully different from the twin (chart + number line, no growing square): OK.

## Fixed
1. done: Mira -> Rowan (narration, caption, pill, brief, script.md, hooks.txt row); hook reworded "Rowan rounds a hundred square roots. How many land on an even number?", re-voiced, name_check ok, words.json rebuilt.
2. done: sol2-gaps first odd label 1 -> 2.
3. done: thumb hook "Nearer 4 or 5?" (brief updated).
4. done: caption overrides keep "squared" (sol1-halfway L5/L6, sol1-add L2/L3, sol2-neighbors L2/L3).
5. done: "starts at 91" pill (sol1-add L3, 9 1/2 row moved beside the 8 1/2 row) and "43-50 -> 7" pill (variant-answer L2).
6. done: halfway labels lifted 30 px, number line moved down 33 px, rows/table shifted to clear it.
7. done: \left( \right) on all (k 1/2)^2 rows; stacked rows re-spaced (sol1-halfway, sol1-add side by side, sol2-neighbors).
8. done: \text{for } n\colon in sol2-gaps.
9. done: sol2-neighbors L5 reworded + caption; "1/4 left over" chip moved to top right (box grew with the larger fractions).
Meta description chapters re-copied. No text sizes under 48 px except the existing 26-28 px chart cells (accepted per review).
