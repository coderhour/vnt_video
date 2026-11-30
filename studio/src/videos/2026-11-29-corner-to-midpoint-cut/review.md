# Review: 2026-11-29-corner-to-midpoint-cut

Verdict: **FIXES 3 MUST + 6 NICE** (no math errors)

## Checked and clean
- **Math:** I solved it blind and got the same answers. BCD = 36. Triangles PBM and PDA are similar with ratio 1:2, so BP = 1/3 BD. DBM = 18, PBM = 6, so PMCD = 30. Solution 2 also checks: 72 − 18 − 24 = 30. The variant is right: 45 − 2/5·30 = 33. `verify.py` prints OK (30, index 2; variant 33). Each trap story is true as spoken: 36 = BCD; 27 = P at the middle of BD (corner 9); 24 = flipped split (corner 12); 48 = 72 − 24. Every wrong choice is explained.
- **Answer leaks / off-scale:** Before try1 the figure shows only what the bank SVG shows, plus the "Area = 72" label and the BM = MC midpoint ticks. There are no BD thirds ticks, no centre point and no 36/18/6. The off-scale check can't fail here, because PMCD is 5/12 of any such parallelogram. 30 first shows at sol1-corner L6, after the pause. The chips turn green only at the reveal. 33 first shows at variant-answer L5, and the variant cards show no choices.
- **Packaging:** The intro is 231 f = 7.7 s. The question card and choice row are fully in by f 239 (fadeUp 8 from 231), so they are just in time. Chapters fall at 0:00, 1:00, 2:46, 3:40, 4:34, 5:04 and 5:39, each at least 10 s, and match the description. The video is 6:00. The title is 55 chars and ends "| AMC 8 Geometry", with no answer in it. The description has the "(Level 5 of 5)" line and passes the query test (parallelogram, midpoint, diagonal, area). `pinned_comment` is present. The thumb reads at 320 px, shows no answer and shares no key word with the title.
- **Builder's late tweaks, re-stilled:** The try1 choice row (y 560) clears the figure and the countdown. The sol2 "72" label is fine. The ABM label is still crowded (see 5).

## Fixes

1. **MUST: intro hook name and wording** (`narration.json` intro L1, `script.md`, `Composition.tsx` Intro).
   - "Sam" is already the hook name in `2026-11-29-skipped-zero-counts`.
   - "two lines … across" also echoes the same-day near-twin `2026-11-29-midpoint-lines-diagonal` ("two lines cut across the diagonal").
   - New line: **"Lena colors one piece of this parallelogram green. Guess its area!"** "Lena" is not in hooks.txt; it is a plain two-syllable name the voice check hears cleanly. The line has no size claim, no method and no ruled-out choice.
   - Drop the old intro key from the `captions` map. The line has no digits, so it needs no entry.
   - In `Intro`, `w1(scene, 0, 'lines')` will no longer match. Drive the PMCD fill pulse/glow from `w1(scene, 0, 'green')` instead, and remove the AM/BD glow. The "Guess first!" chip can stay on `'guess'`.
   - Re-run tts for this line only, then rebuild `timeline.json` and `words.json`. The intro must stay ≤ 8 s and the card must be in by ~8 s. The new line is shorter than the old one, so both stay inside the limits.
   - hooks.txt needs a one-line update:
     `sed -i 's/^2026-11-29-corner-to-midpoint-cut ;; Sam draws two lines across this parallelogram\. Guess: how big is the shaded piece?/2026-11-29-corner-to-midpoint-cut ;; Lena colors one piece of this parallelogram green. Guess its area!/' /tmp/claude-1000/-home-brad-code-vnt-video/0bca150f-c9e0-4002-847d-c3cb9cbdcbe8/scratchpad/hooks.txt`

2. **MUST: the 24 trap card shows the hypothetical P in the TRUE spot** (traps L5–L6, `Composition.tsx` Traps card k=2).
   - The red dot is drawn at `g2.P`, which is 1/3 of the way from B. The red "2/3" label sits on that short BP piece. The kid sees "2/3" written on a piece that plainly looks like 1/3 of BD.
   - Fix it to match the 27 card's "if P were here" treatment:
     - `const p24 = lerp(g2.B, g2.D, 2/3);`
     - Draw `<Dot p={p24} …>`, plus a red dashed `<Seg a={g2.A} b={p24} dash …>` from `lw(4,'flipped')`.
     - Put the "2/3" Lab at the midpoint of B→p24, offset by `-nB*64`.
     - Add the same `Lab` "if P were here" at `CARD_POS[2][0]+385, CARD_POS[2][1]+46`.
     - At `lw(5,'two')` (or with L6 dimming), optionally add the green true-P dot at `g2.P`, as the 27 card does.

3. **MUST: wording overlap with the same-day near-twin `2026-11-29-shaded-corner-parallelogram`** (`meta.json` title).
   - Its title is "Shaded 6: How Big Is the Parallelogram?". Ours is "Parallelogram Puzzle: How Big Is PMCD?", which shares "How Big Is" and "Parallelogram" side by side in the same feed.
   - New title: **"Midpoint Cut: What's the Area of PMCD? | AMC 8 Geometry"** (54 chars). It still passes the query test, because "parallelogram" is in description line 1. Keep the thumb hook clear of "midpoint", "area" and "PMCD".

4. **NICE: thumb hook overlaps two same-day thumbs** (`Thumb`, `lines` prop).
   - "Shaded" echoes midpoint-lines-diagonal's "How Much Is Shaded?". "Guess…" echoes six-divisors' "Guess It First!".
   - To pair with the new hook, use `['Guess the', <span style={{color: VIO}}>Green</span>, 'Piece!']`. Update the hooks.txt thumb field to match.

5. **NICE: sol2 L2–L5, the ABM / "18" label sits directly under the P label** (they read as "P ABM").
   - Both Labs are at `abmC + (40, 34)`. Change both to `x={abmC[0] + 110} y={abmC[1] + 50 + slide*90}`. That puts them inside ABM, towards B and clear of P.
   - Re-still sol2 L2 and L4.

6. **NICE: sol2 L5, "36" sits inside the ABM/ABP area**, next to the ABM "18" and under the coming APD "24", so it reads as another piece's area.
   - Move it out under side AB: `<Lab x={lerp(A,B,0.5)[0]} y={A[1] + 64} …>ABD = 36</Lab>`.
   - The dashed ABD outline already ties the label to the triangle.

7. **NICE: variant-answer L3–L5, the dashed DM line runs through the "BCD 45" label and the big "33"**.
   - Raise "BCD 45" by about 40 px (y − 40) in the variant scene.
   - Place the reveal "33" at `cen(P,M,C,D)` shifted toward C (e.g. +60, −10) so it clears the dashed DM.

8. **NICE: sol1-cross L1–L5, the "PBM" label touches the BM midpoint tick.**
   - Move the PBM Lab 30 px left (toward P).

9. **NICE: try1 choice row ends about 14 px from the countdown ring** (chip "48" right edge ≈ 1410, ring ≈ 1424).
   - Move `ChoiceRow` in `Pause1` from x 720 to 660. It stays clear of "Area = 72", which is lower, at y ≈ 810–860.

## Fixed
1. done: intro re-voiced "Lena colors a piece of this parallelogram green. Guess its area!" ("one piece" was heard as "one third", so "a piece"); fill pulse keyed to 'green'; intro now 158 f, so the question card and choices are in by f ~170; hooks.txt line updated.
2. done: 24 trap card draws the hypothetical P at 2/3 of BD with the dashed A-P line, "if P were here" label, and the true P green at "two".
3. done: title is now "Midpoint Cut: What's the Area of PMCD? | AMC 8 Geometry".
4. done: thumb hook "Guess the Green Piece!" (hooks.txt updated).
5. done: sol2 ABM / 18 labels moved off the P label (final spot abmC + (85, 22)).
6. done: sol2 "36" is now "ABD = 36" under side AB.
7. done: variant "BCD 45" raised 40 px; the "33" moved toward C and up, clear of the dashed DM.
8. done: sol1-cross PBM label 30 px left.
9. done: try1 ChoiceRow x 720 -> 660.
Also reworded (voice check mismatches): "How do their sizes compare?" -> "lengths"; "Then the corner is half of eighteen" -> "Next, ...". Description chapters re-copied (0:57, 2:45, 3:39, 4:34, 5:05, 5:39); video 6:00.
