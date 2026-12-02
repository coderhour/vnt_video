# Review: 2026-12-01-extra-side-corners (independent, fresh context)

**Verdict: FIXES, 3 MUST + 4 NICE.** The math is right. I re-solved it blind: 360/n − 360/(n+1) = 360/(n(n+1)) = 4, so
n(n+1) = 90 and n = 9 (C). For the variant, 720/(n(n+2)) = 2, so n(n+2) = 360 and n = 18. `verify.py` passes. Every trap
claim is true as spoken: gap(10) ≈ 3.27 ("about three"), 360/11 ≈ 32.7 ("about thirty-three"), gap(8) = 5,
gap(6) ≈ 8.57 ("more than eight"), gap(12) ≈ 2.31 ("about two"), and the gap strictly decreases.
I found no answer leak before the pause. The fragments are drawn at 126° and 133°, which imply ≈ 6.7 and ≈ 7.7 sides,
and their drawn difference is not a 4° ruler. No 9/10-gon, 140°, 144°, chip C highlight or 18 appears early.
Packaging:
- The card and choice chips are up at 6.6 s and the intro is 6.6 s long.
- The video runs 5:38. All chapters are ≥ 10 s and the description timestamps match the timeline.
- The description has "(Level 5 of 5)" and a pinned_comment is present.
- The title is 59 chars and the thumb ("Corners Widen?") shares no word with it.
- The thumb reads at phone size and shows no answer.

## Fixes

1. **MUST: asked L2, overlap.** In the `Asked` scene, the left fragment's green "?" (≈ x 725, y 575–620) runs into the
   bottom edge of the red "find n (the smaller one)" pill (x 100–740, y 490–582). The top-side tick of each fragment
   also cuts through the "?" and "? + 4°" labels.
   Fix:
   - In `Asked`, move the pair right: `<FragPair cx={1450} cy={625} …>`. The left fragment then sits at x ≈ 1214, clear
     of the pills, and the right one at x ≈ 1686, which ends before x 1830.
   - In `FragPair`, lift the corner labels clear of the ticks: `cl`/`cr` y = `cy - lab * 1.2 - 14`. This is harmless in
     intro, question and variant.

2. **MUST: variant-answer L2→L3, a step that's spoken around but never shown.** The screen goes from "360 × 2 = 720" plus
   the "bottom: n(n+2)" pill straight to `n(n+2) = 720 ÷ 2`. The row that says the fraction equals 2 never appears. Sol2
   showed this row (`\dfrac{360}{n(n+1)} = 4`), and SKILL §6 says to put the in-between row on screen.
   Fix: add `<EqSplit x={1100} y={150} size={60} parts={[[T\`\dfrac{720}{n(n+2)} = 2\`, w(1, 'seven')]]} end={at(scene, 3)} />`
   in `VarAnswer`. The right column is empty during L2–L3, and L4's `? × (? + 2) = 360` takes that slot afterwards.

3. **MUST: variant-answer L4→L5, unexplained jump (kid test).** "Now find a number that, times the number two bigger,
   makes 360." is followed straight by "Eighteen!", with no "where from". In the main question the matching step (90 = 9 × 10)
   works because 9 and 10 were already in the table. 360 has no such anchor.
   Fix: insert a narration line between L4 and L5:
   "Nineteen times nineteen is three hundred sixty-one, just over. So try one less, and one more."
   - Caption: "19 times 19 is 361, just over. So try one less, and one more."
   - Screen: `<Win from={at(scene, 4)} to={at(scene, 5)}><EqSplit x={1100} y={280} size={60} parts={[[T\`19 \times 19 = 361\`, w(4, 'nineteen')]]} /></Win>`.
     It ends before `n = 18` (y 300) pops.
   - Then shift every later `at(scene, k)` / `w(k, …)` / `lineEnd(scene, 4)` index in `VarAnswer` by one.
   - It doesn't name 18 or 20 before "Eighteen!". Re-run tts.py, which adds one new clip.

4. **NICE: sol1-table L4/L5, the result row sits away from its bracket.** Both `45° − 40° = 5° ≠ 4°` and
   `40° − 36° = 4°` sit at y 430, beside the 6/8 rows. Their brackets join rows 8–9 (y ≈ 533–621) and rows 9–10
   (y ≈ 621–709).
   Fix: put the L4 row at `y={545}` and the L5 row at `y={635}`, so each sits beside its own bracket. Both are gone
   before the L8 polygons (y 455–665) appear.

5. **NICE: sol1-flip, the labels cross the wedge outlines.** "inside" straddles the green arc's left edge, and "outside"
   straddles the purple arc edge.
   Fix:
   - Center "inside" fully inside the green wedge at about (515, 525) (`center`).
   - Put "outside" just past the purple arc at about x 770, y 560.
   - Move the "−4°" label down to `y={V[1] + 230}` so it doesn't meet "outside".

6. **NICE: title, too close to a sibling video's.** The title "…How Many Sides? | AMC 8 Polygon…" repeats the hook of
   2026-11-29-angles-from-160-down ("160°, 155°, 150°… How Many Sides? | AMC 8 Polygon Problem"), a video on the same topic.
   Suggested title: "Add One Side, Gain 4°: Find n | AMC 8 Polygon Angles" (50 chars). It shares no word with
   "Corners Widen?" and gives no answer. Update the hooks.txt row to match.

7. **NICE: sol2 L4, the minus reads as a sign.** The row renders as "360(n+1) −360n", with a tight minus that looks unary,
   because the parts split before `- 360n`.
   Fix: split as `[T\`360(n+1) \;-\`, …], [T\`360n\`, w(3, 'minus')]`. Or use one TeX string with the `- 360n` term in
   its own `\textcolor`.

## Fixed
1. done: Asked pair moved to cx 1450, FragPair corner labels lifted 14 px.
2. done: added the 720/(n(n+2)) = 2 row in VarAnswer (ends before L4's row).
3. done: new line "Nineteen times nineteen..." + caption + `19 x 19 = 361` row; later indices shifted; tts check and name_check pass.
4. done: sol1-table result rows at y 445 / 530 (measured against the brackets on the stills, not the review's numbers).
5. done: inside/outside/-4 labels repositioned.
6. done: title now "Add One Side, Gain 4°: Find n | AMC 8 Polygon Angles" (meta.json + hooks.txt).
7. done: sol2 L4 split as `360(n+1) \;-` / `360n`.
Chapters re-copied into meta.json (Recap now 5:24); words.json regenerated; verify.py passes; no sizes under 48.
