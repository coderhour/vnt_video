# Builder brief: 2026-11-19-two-incircles-rectangle

Question `amc_practice_amc8_geometry_template:c1-825` (bank figure: 16 by 12 rectangle, diagonal from bottom-left to
top-right, one incircle in each triangle). Answer **C = 4**. Variant: 15 by 8 rectangle, answer **7**.
`narration.json` + `verify.py` are the contract. Don't change maths or meaning; list any reworded line.
Line numbers are 0-indexed within each scene (L0 = first line). 49 lines. Hook pattern: **curiosity** (intro L0: "You can
find this gap without knowing how big either circle is", paid off in `sol3` L0–L1). It narrows no choice.
`caption_digits: true` is set.

Prompt on screen: "A 16 by 12 rectangle is cut along a diagonal into two right triangles. In each triangle, a circle is
drawn touching all three sides, as shown. How far apart are the two points where the circles touch the diagonal?"
Choices: A 0, B 2, C 4, D 6, E 8 (KaTeX or Nunito ≥ 48 px).

## Global rules
- **Before `try1` ends: no 4, no radius value, no 20, no piece lengths.** `r = 4` first appears as working at `sol1-tangents` L3;
  "4" as the P–Q gap and C highlighted only at `sol1-tangents` L7.
  Never show 7, r = 3, 12/5 pieces of the variant before `variant-answer` L0.
- **Off-scale before the pause (required).** The bank SVG is drawn to scale (192 × 144 px, r = 48), so measuring it gives
  exactly 4. Before `try1` ends, draw the rectangle **16 wide × 14 tall** (ratio 8:7, e.g. 560 × 490 px) with the labels
  still saying 16 (bottom) and 12 (right). Draw the TRUE incircles of that drawn shape so the circles really touch
  all sides (`verify.py` prints these): in drawn units, maths y up, A(0,0) B(16,0) C(16,14) D(0,14),
  r = 4.370, lower center (11.630, 4.370), upper center (4.370, 9.630), P = (8.753, 7.659), Q = (7.247, 6.341).
  Measured with the "16" label the gap reads 2.0, with the "12" label 1.71: nearest choice B, never C (checked in verify.py).
- **After the pause** (`sol1-setup` L0 "let's redraw the picture to scale") morph the rectangle to true 16 × 12 and keep it
  true scale for Solutions 1–3 and the traps.
- **Variant figure before `try2` ends** is off-scale too: drawn **15 wide × 11 tall**, labels 15 and 8. Drawn units:
  r = 3.699, lower center (11.301, 3.699), upper center (3.699, 7.301), P = (9.113, 6.683), Q = (5.887, 4.317)
  (measured gap ≈ 4.0 / 2.9, far from 7). In `variant-answer` morph to true 15 × 8.
- Screen y grows down. Corners: **A bottom-left, B bottom-right, C top-right, D top-left**; the diagonal runs A → C.
  Lower triangle ABC (right angle at B) holds the lower circle, which touches the diagonal at **P**; upper triangle ADC
  (right angle at D) holds the upper circle, touching at **Q**. P is nearer C, Q is nearer A.
- Colors: lower circle + its pieces primary `#0cc281`; upper circle + its pieces secondary `#7b61ff`; traps `#ef4343`;
  the P–Q gap bracket in a warm accent (orange or `#333333`). Labels ≥ 48 px, each in its own slot (P and Q are close:
  on the true-scale figure they are 4 units apart along the diagonal; put P's label on the lower-right side of the
  diagonal and Q's on the upper-left side).

## True-scale coordinates (units, maths y up; pick e.g. 40 px/unit → 640 × 480 px)
A(0,0), B(16,0), C(16,12), D(0,12). Diagonal AC = 20. Midpoint M(8,6).
Lower circle: center O1(12,4), r 4; touches AB at T1(12,0), BC at T2(16,4), AC at P(9.6,7.2).
Upper circle: center O2(4,8), r 4; touches AD at T3(0,8), DC at T4(4,12), AC at Q(6.4,4.8).
Distances along AC from A: Q at 8, M at 10, P at 12. Circles don't touch each other (centers ≈ 8.94 apart).
(Check: these diagonals/lines are fine; no accidental perpendiculars to worry about besides the true ones at T1–T4.)

Variant true scale: A(0,0), B(15,0), C(15,8), D(0,8); diagonal 17; r 3; O1(12,3), O2(3,5);
T1(12,0), T2(15,3), P at 12 from A = (10.588, 5.647); T3(0,5), T4(3,8), Q at 5 from A = (4.412, 2.353).

## Scenes (what must be on screen; shown == said)

**intro** L0 — off-scale figure from frame 0, both circles, P and Q dots on the diagonal (no letters yet) and a small "?"
bracket between them along the diagonal. Nothing else; the hook text may appear as a short headline. No numbers but 16/12 labels.

**question** L0–L3 — full prompt card next to the figure by ~8 s (L0 starts ≈ 3 s). L0: labels 16 and 12 pulse. L1: the
circles pulse. L2: the two touch points pulse. L3: choice row 0 / 2 / 4 / 6 / 8, each lights as said.

**asked** L0 name line (just Vantee's line; no extra wordmark). L1: corner letters A B C D pop in at the corners, then P
(lower circle's touch point) and Q (upper circle's). L2: the P–Q segment along the diagonal highlights with "PQ = ?".

**try1** pause card, `<Countdown seconds={5}>`, off-scale figure + question still visible.

**sol1-setup**
- L0: morph to true scale 16 × 12 (circles r 4 at O1, O2; keep the letters).
- L1: diagonal highlights; equation row `16² + 12² = 400`, then `√400 = 20`; label "20" on the diagonal.
- L2: zoom/focus on corner B; draw radii O1T1 and O1T2 with right-angle marks at T1 and T2.
- L3: shade the square B–T1–O1–T2; label its sides "r" (two of them).
- L4: highlight segment A→T1 along the bottom, label "16 − r" (show it as 16 minus the r piece T1B).
- L5: highlight segment C→T2 down the right side, label "12 − r".

**sol1-tangents**
- L0: rule card: "From a corner, the two distances to the circle's touch points are equal." Show it at A: AT1 and AP flash together.
- L1: copy "16 − r" from AT1 onto AP (the label slides/arcs from the bottom side to the diagonal piece A→P); then
  "12 − r" from CT2 onto CP. Diagonal now shows A—(16 − r)—P—(12 − r)—C.
- L2: equation row `(16 − r) + (12 − r) = 20`.
- L3: rows `28 − 2r = 20`, `2r = 8`, `r = 4`. (First moment the radius value appears.)
- L4: diagonal labels become `AP = 16 − 4 = 12` and `CP = 12 − 4 = 8`.
- L5: switch focus to the upper triangle (violet); ghost of the lower triangle half-turns onto it; corner square at D
  (D–T3–O2–T4) with "r = 4".
- L6: highlight edge AD going up from A, label "12"; highlight A→T3, then slide to A→Q: `AQ = 12 − 4 = 8`.
- L7: diagonal now shows A—8—Q—(?)—P, the "?" becoming "4" on the beat; rows `AP = 12`, `AQ = 8`, `PQ = 12 − 8 = 4`; the 4 appears on the beat after
  "<short pause>"; choice C glows green, chime at line end.

**sol2** (true scale)
- L0: center point of the rectangle (8,6) marked; the whole figure (rectangle + circles + labels) rotates 180° around it.
- L1: after the turn the picture coincides with itself; triangles swap colors briefly (lower ↔ upper), circles swap.
- L2: arrows A → C and P → Q (ghost trail). Labels: "AP = 12" and "CQ = 12".
- L3: midpoint M on the diagonal with "10" on each half (A–M and M–C); then "2" bracket M→P and "2" bracket Q→M.
- L4: row `2 + 2 = 4`.
- L5: text chip: "Pick it when a half turn fits the picture onto itself."

**sol3**
- L0: show `AP = 16 − r` and `AQ = 12 − r` stacked (r unknown again: grey out "r = 4").
- L1: row `PQ = (16 − r) − (12 − r) = 16 − 12 = 4`, with BOTH r's struck (the struck row stays true as written).
- L2: rule card: "Any rectangle cut this way: gap = long side − short side."

**traps** (each card shows the choice in red with its sum)
- L0: choice A "0": flip the lower triangle over the diagonal as a dashed ghost — it does NOT land on the upper triangle
  (ghost corner B' lands at about (4.48, 15.36), above the rectangle: leave headroom). The flipped circle would touch AC at P too. Label "if AC were a mirror".
- L1: small inset: a square with its diagonal, where the flip DOES land exactly (both touch points coincide). Labels 16 ≠ 12.
- L2: choice B "2": bracket M→P labelled "12 − 10 = 2"; then the missing Q→M "2" flashes.
- L3: choice D "6": ghost points 3 from M on each side (dashed, red, crossed out) vs real points 2 away. Show "3 + 3 = 6" crossed out and "2 + 2 = 4".
- L4: choice E "8": segment A→Q highlighted "AQ = 8", red "not PQ".
- L5: "r = 4" next to "PQ = 16 − 12 = 4" with a "coincidence" tag.

**variant** — off-scale 15 × 11 drawing (see Global rules), labels 15 and 8, two circles, P and Q, "PQ = ?". L1: P–Q segment pulses.
No numbers other than 15 and 8.

**try2** pause card 5 s.

**variant-answer**
- L0: morph to true 15 × 8. Row `PQ = 15 − 8 = 7` (7 after the pause tag; chime at line end).
- L1: `8² + 15² = 289`, `√289 = 17`, label "17" on the diagonal.
- L2: `(15 − r) + (8 − r) = 17`, `23 − 2r = 17`, `2r = 6`, `r = 3`.
- L3: `AP = 15 − 3 = 12`, `AQ = 8 − 3 = 5`, `PQ = 12 − 5 = 7`.
- L4: chip "r = 3, PQ = 7 → not equal".

**recap** L0: rule card from sol1-tangents (equal corner distances) with the true-scale figure, equal pieces in matching colors.
L1: diagonal labels A—8—Q—4—P—8—C. L2: `<SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />`.

## Thumb (`Thumb` on `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook (96 px): **"How Far Apart?"**. Figure: the OFF-SCALE 16 × 14 drawing (so the thumb can't be measured
for the answer), big, both circles, P and Q dots with a bold "?" bracket between them along the diagonal, labels 16 and 12.
No answer, no choices, no radius.

## meta.json
- title: `Two Circles, One Diagonal: How Far Apart? | AMC 8 Geometry` (58 chars)
- description:
```
A 16 by 12 rectangle, a diagonal, and a circle in each half: how far apart are the spots where the circles touch the diagonal?
Free AMC 8 skill check: https://vantee.ai/math-coach

AMC 8 practice problem on circles inside right triangles, solved with equal tangent lengths, a half-turn symmetry and the Pythagorean theorem. (Level 5 of 5)
Vantee draws the corner squares, follows the touch points along each side, and then shows a faster way that skips the radius.
Plus every wrong choice explained, and a 15 by 8 rectangle for you to try.

<chapter lines from tts.py>
```
- pinned_comment: `A 16 by 12 rectangle is cut along a diagonal, and each triangle gets a circle touching all three sides. How far apart are the two points where the circles touch the diagonal? Comment your answer before you watch the solution!`
- created `2026-11-19`, question_id `amc_practice_amc8_geometry_template:c1-825`, posts [].
