# Builder brief: 2026-11-19-triangle-45-60-side

Question `amc_practice_amc8_geometry_template:c1-525`. Triangle ABC, angle B = 45°, angle C = 60°, AC = 8. Find AB.
Answer **C = 4√6** (`correct_index` 2). Variant: angle B = 45°, angle C = 30°, AB = 6, find AC: **6√2**.
`narration.json` + `verify.py` are the contract. Don't change maths or meaning; list any reworded line.
Line numbers are 0-indexed within each scene (L0 = first line). 49 lines. Hook pattern: **guess-first** (intro L0 asks for a
gut guess of AB; it states no size, so it narrows no choice). `caption_digits: true` plus a `captions` map (roots as √, AB not A B).
Say/spell "root two / root three / root six"; on screen always `√2`, `√3`, `√6`, `4\sqrt{6}` etc. (KaTeX, ≥ 48 px).

Prompt on screen: "In triangle ABC, ∠B = 45°, ∠C = 60° and AC = 8. What is AB?"
Choices: A 4√2, B 4√3, C 4√6, D 8√2, E 8√3.

## Global rules
- **Before `try1` ends: no height, no D, no 4√3, no 75°, no 30°.** C highlighted / "4√6" as the result only at `sol1-left` L3
  (after the `<short pause>`; chime at line end). Never show 6√2 or 3√2 before `variant-answer` L2.
- **Off-scale before the pause (required).** The bank SVG is drawn to scale (AB/AC = 1.2247, so measuring AB with the "8"
  ruler gives 9.80 = 4√6). Before `try1` ends, draw the triangle with drawn angles **B ≈ 38°, C ≈ 70°** (labels still
  say 45° and 60°, AC still says 8). Units, maths y up: **B(0,0), C(12.358,0), A(9.622,7.518)** (e.g. 50 px/unit).
  Measured with the 8 ruler, AB reads 12.21 → nearest 8√2 (11.31), not 4√6 (checked in `verify.py`). AC is the only
  labelled length, so no pair/total rulers exist. Asked L2 says the picture is not to scale.
- **After the pause** (`sol1-height` L0 "let's redraw the picture to scale") morph A and C to the true shape and keep it true
  for Solutions 1–2 and the traps. True units: **B(0,0), D(6.928,0), C(10.928,0), A(6.928,6.928)**; mirror point
  **C'(2.928,0)** (C flipped over AD; note C' lies between B and D). AD = BD = 4√3 ≈ 6.93, DC = 4, BC = 4 + 4√3 (never say or show BC).
- **Variant figure before `try2` ends** is off-scale too: drawn angles B ≈ 55°, C ≈ 45° (labels 45°, 30°, AB = 6).
  Units: **B(0,0), C(8.356,0), A(3.441,4.915)**; AC measures 6.95, far from 6√2 = 8.49. In `variant-answer` L0 morph to
  true: **B(0,0), D(4.243,0), C(11.591,0), A(4.243,4.243)** (AD = BD = 3√2, DC = 3√6, AC = 6√2; only AD and AC are said).
- Screen y grows down: B bottom-left, C bottom-right, A on top. The height AD is vertical; D is on BC.
- Colors: left triangle ADB (45-45-90) secondary `#7b61ff`; right triangle ADC (30-60-90) primary `#0cc281`;
  height AD in a warm accent (orange); traps `#ef4343`, correct `#21c45d`. Right-angle square at D whenever AD shows.
  Angle labels 45°, 60°, 30°, 45° each in its own slot (at A, the 45° goes left of AD and the 30° right of AD).

## Scenes (shown == said)

**intro** L0 — off-scale figure from frame 0 with 45° at B, 60° at C, "8" on AC, and a big "?" on AB. Headline may show
"Your guess for AB?". No other numbers.

**question** L0–L2 — full prompt card next to the figure by ~8 s. L0: 45° and 60° arcs pulse. L1: "8" on AC pulses, then
the "?" on AB. L2: choice row 4√2 / 4√3 / 4√6 / 8√2 / 8√3, each lights as said.

**asked** L0 name line only (no wordmark). L1: chips "∠B = 45°", "∠C = 60°", "AC = 8". L2: "AB = ?" chip, plus a small
"not to scale" tag on the figure.

**try1** pause card, `<Countdown seconds={5}>`, off-scale figure + question visible.

**sol1-height**
- L0: morph to the true shape (keep labels 45°, 60°, 8).
- L1: the height draws from A down to BC; right-angle mark; "D" appears at the foot.
- L2: left triangle ADB fills violet, right triangle ADC fills green; labels "ADB" / "ADC" under each.

**sol1-right** (focus on ADC; dim ADB)
- L0: "8" on AC glows; angle marks 60° at C and 90° at D.
- L1: row `180 − 60 − 90 = 30`; "30°" appears at A (right of AD).
- L2: ADC flips over AD (ghost copy swings left) onto A–D–C'; labels: 60° at C', 30° + 30° at A → row `30 + 30 = 60`.
- L3: the big triangle A C' C outlined; all three angles marked 60°; each side labelled "8" (AC' = 8, C'C = 8).
- L4: bottom side C'C = 8 brackets into halves C'D and DC; label "DC = 4" (row `8 ÷ 2 = 4`). Fade the ghost after.
- L5: rows `AD² + 4² = 8²`, `AD² = 64 − 16 = 48`.
- L6: rows `48 = 16 × 3`, `AD = √48 = 4√3`; label "4√3" on AD.

**sol1-left** (focus on ADB)
- L0: 45° at B, 90° at D, then 45° at A (left of AD) appears.
- L1: tick marks on AD and BD (equal sides); label "BD = 4√3".
- L2: rows `AB² = 48 + 48 = 96`, `96 = 16 × 6`.
- L3: row `AB = √96 = 4√6` (the 4√6 lands after the pause tag); "4√6" on AB; choice C glows green; chime at line end.

**sol2** (true figure, both triangles colored)
- L0: two shape cards appear: a small 30-60-90 and a small 45-45-90.
- L1: 30-60-90 card labelled 1 (across 30°), √3 (across 60°), 2 (hypotenuse); then "× 4" → 4, 4√3, 8 matching DC, AD, AC.
- L2: 45-45-90 card labelled 1, 1, √2; row `1² + 1² = 2`.
- L3: row `AD = 8 × √3/2 = 4√3` (use `\dfrac{\sqrt3}{2}`).
- L4: rows `AB = 4√3 × √2`, `√3 × √2 = √6`, `AB = 4√6` (green).
- L5: chip "Pick it when a height makes 30°, 60° or 45° right triangles."

**traps** (one red card per choice, with its working)
- L0: B "4√3": AD highlighted with "4√3", red "that's AD, not AB".
- L1: D "8√2": AC dragged (dashed red) upright as if it were the height, row `8 × √2 = 8√2`.
- L2: the true height AD = 4√3 beside AC = 8; row `4√3 < 8` (4√3 ≈ 6.93 may show small).
- L3: A "4√2": AC drawn as the hypotenuse of a dashed red 45-45-90 sketch; row `8 ÷ √2` (use `\dfrac{8}{\sqrt2}`).
- L4: row `\dfrac{8}{\sqrt2} = 4\sqrt2` and check `4√2 × √2 = 8`.
- L5: the 60° at C circled in the figure, "not 45°".
- L6: E "8√3": AD doubled (red, 2 × AD) as the hypotenuse of ADB, a "30-60-90?" tag struck on ADB.
- L7: row `2 × 4√3 = 8√3` struck through as a whole (strike the result too); chip "45-45-90: × √2, not × 2".
- L8: habit chip "Name each small triangle's angles first."

**variant** — off-scale variant figure (see Global rules): 45° at B, 30° at C, "6" on AB, "?" on AC. L1: "AC = ?" pulses.
No other numbers.

**try2** pause card 5 s.

**variant-answer**
- L0: morph to true; draw the height AD with right-angle mark; ADB violet, angles 45°, 45°, 90°; "6" on AB glows.
- L1: tick marks AD = BD; rows `leg² + leg² = 36`, `leg² = 36 ÷ 2 = 18`.
- L2: rows `18 = 9 × 2`, `√18 = 3√2`; label "AD = 3√2".
- L3: ADC green; 30° at C; chip "30-60-90: side across 30° = half the longest side".
- L4: AD (across from 30° at C) glows; row `AC = 2 × AD`.
- L5: row `AC = 2 × 3√2 = 6√2` (6√2 after the pause tag); "6√2" on AC; chime at line end.

**recap** L0: true figure with height, both triangles colored; rule card "Drop a height, then use each right triangle's side
ratios." L1: the two shape cards: 30-60-90 → 1, √3, 2 and 45-45-90 → 1, 1, √2.
L2: `<SignOff start={at(scene, 2, 0.1)} text="Pick two new angles!" />`.

## Thumb (`Thumb` on `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook (96 px): **"How Long Is AB?"**. Figure: the OFF-SCALE drawing (B 38°, C 70° drawn), big, with
45° and 60° arcs, "8" on AC and a bold "?" on AB. No height, no answer, no choices.

## meta.json
- title: `One Side, Two Angles: How Long Is AB? | AMC 8 Geometry` (55 chars)
- description:
```
Triangle ABC has a 45° angle, a 60° angle and one side of 8. How long is side AB?
Free AMC 8 skill check: https://vantee.ai/math-coach

AMC 8 practice problem on triangle angles and special right triangles, solved by dropping a height and using the Pythagorean theorem. (Level 5 of 5)
Vantee cuts the triangle into two right triangles, works out each one step by step, and then shows a faster side-ratio shortcut.
Plus every wrong choice explained, and a 45° and 30° triangle for you to try.

<chapter lines from tts.py>
```
- pinned_comment: `In triangle ABC, angle B is 45°, angle C is 60° and AC = 8. How long is AB? Comment your answer before you watch the solution!`
- created `2026-11-19`, question_id `amc_practice_amc8_geometry_template:c1-525`, posts [].
