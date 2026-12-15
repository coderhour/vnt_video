# Review: 2026-12-15-orthocenter-aoh-area (Opus, independent)

Math: re-solved blind. OM = √(26² − 24²) = 10, A = (10, 34), H = (10, 34·14/34) = (10, 14), AH = 20 = 2·OM,
[AOH] = ½·20·10 = **100 (B)**. The triangle is acute (all dot products positive). Variant: OM = 8, A = (8, 23), H = (8, 7), AH = 16,
½·16·8 = **64**, also acute. verify.py: ALL OK. Off-scale pre-pause figure (px measured): AH 276, O across 181 → 187–203 by any label,
nearest D (200), so it points away from 100. All trap stories are true as spoken. No answer leak found (100 badge and ✓ come at sol1-area
L3 line end; "= 100" on "one hundred"; 64 only on variant-answer L5; the variant/try2 cards are text only).
Packaging OK: question + choices at 6.4 s, intro 6.4 s, title 52 chars, chapters 0:00/1:10/2:57/3:47/4:16/4:40/5:10 match
timeline.json (each ≥ 10 s), "(Level 5 of 5)" present, pinned_comment present, 5:30 long. The thumb reads at phone size and shows no answer.

## Fixes

1. **MUST, sol1-area L3 (Composition.tsx l.548–549)**: the 100 `Badge` + `Confetti` at (1640, 440) cover the "×10" of the
   `Area = ½ × 20 × 10` row (row runs x 1000→~1585, y ~290–440). Move the rows up and the badge down-right: `EqSplit` row 1 `y={230}`,
   row 2 (`= 100`) `y={360}`, Badge + Confetti `x={1700} y={470}` (circle x 1580–1820, y 350–590: clear of row 1, which ends above y ~380,
   of "= 100" (x ≤ 1220) and of the chips at y 620). Re-check frame 5330.
2. **MUST, traps L3 (D, l.663–665)**: choice D is never struck out (A, C and E are). Add
   `<Strike x={690} y={273} w={282} start={w(2, 'forgets')} end={L[3]} />`.
3. **MUST, traps L2 (C, l.657)**: the C strike starts on `w(1, 'a')`, which is the "A" of "A H" at frame 199 of 224, so it shows for
   less than 1 s, mostly during the crossfade. Start it on `w(1, 'instead')` (frame 167), like A's strike on "but".
4. **MUST, variant-answer L4 (l.734 / l.741)**: the two violet "8" labels sit almost on top of each other ((354, 606) for OM and
   (366, 604) for "8 across"): it reads as a smeared "ꞔ8" next to O. Move the OM label to the left of OM, inside triangle OMB:
   `p={[306, 606]}`; keep the across "8" at (366, 604).
5. **MUST, hooks.txt clashes (intro L1)**: "What's your gut number…" is also the hook of `2026-12-15-dodecagon-squared-diagonals`
   (hooks.txt l.88–93), and the name **Priya** is also used by `2026-12-15-graph-meets-inverse` (l.91, "Priya's range for k…",
   thumb "Where's Priya's Slip?"). This video's row (l.87) was logged first, so the orchestrator can choose which video changes. If this one
   changes: new intro line (12 words, no size claim, no method, no ruled-out choice): **"Leona's triangle hides two special points. How
   big is the shaded piece?"** ("Leona" is not in hooks.txt; "How big is the gold center?" exists, so keep "shaded piece"). Then update the
   name tag (l.354, `Leona's triangle`), the gut chip (l.355, e.g. `How big?` on word 'big'), the hooks.txt row, and re-voice intro L1.
6. **MUST, asked L2 (Fig1, l.338–339)**: the builder asked about this, and yes, it is too busy. The OA "26" (706, 360) sits on the amber AOH fill, and the OC
   "26" (700, 566) touches the O label and the dashed altitudes beside H. Fix: drop the two new radius tags. Recolour the existing
   OB "26" violet (as now), and add one chip under the choices: `<Chip x={580} y={700} start={rad} color={VIO} soft size={52}>OA = OB = OC = 26</Chip>`
   (y 700 is clear of the choice row at ~560–650 and above 860). Keep the three faint violet radii.
7. **NICE, sol2 L3–L6 (l.606)**: the "H" label at (690, 612) sits right on the blue C–H segment and its tick marks (CH passes
   (690, 614)). Move it to `[712, 592]` (between BH's extension, y≈551 at x=705, and CH, y≈629).
8. **NICE, sol1-a L2**: the brief asks for "A (10, 34)" when A lands. The point appears unlabelled (no "A" at all until sol1-h).
   Add `<Tg p={[770, 394]} start={w(1, 'right')}>A (10, 34)</Tg>`.
9. **NICE, near-twin wording (2026-11-30-orthocenter-corner-sum)**: asked L1 almost copies the twin ("An altitude drops from a corner
   to the opposite side, meeting it at a right angle. All three altitudes meet at H."). Recap L1 also almost copies the twin's recap L2 ("a corner's
   distance to H is twice the circumcenter's distance to the opposite side"). Reword, e.g. asked L1: "Each altitude falls from a corner
   and hits the far side square. H is where all three cross." Recap L1: "Here's the big rule: from any corner, the trip to H is double O's drop to the far side."
   (It's true in every triangle, so the rule stays exact.)
   Visuals are distinct (parallelogram + antipode P, not the twin's medial copy). Publish the two apart.
10. **NICE, sol2**: SKILL §3.6 ends Solution 2 with "when would you pick this one?". It's missing. Optional: add to L6 a short "Pick this
    when there's no grid handy." only if the timing allows (the video is 5:30, so there's room).

## Fixed
1. done: rows up (y 230 / 360), Badge + Confetti at (1700, 470); checked on late frame.
2. done: D strike on 'forgets'.
3. done: C strike starts on 'instead'.
4. done: OM "8" label moved to (306, 606).
5. done: kept Priya; intro L1 now "Priya's triangle hides two special points. How big is the shaded piece?" (chip "How big?" on 'big'); appended corrected hooks.txt row; re-voiced, words.json rebuilt.
6. done: dropped the two radius tags, added chip "OA = OB = OC = 26" at (580, 700).
7. done: sol2 H label to (712, 592).
8. skipped: "A (10, 34)" tag already present on 'right' in sol1-a (at 810, 350).
9. done: asked L1 and recap L1 reworded (recap cues re-keyed to "double" / "o's").
10. skipped: optional, no extra line added.
Duration 328.8 s (5:28); meta.json chapters re-copied.
