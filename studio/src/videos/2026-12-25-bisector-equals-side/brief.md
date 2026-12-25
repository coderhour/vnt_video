# Builder brief: 2026-12-25-bisector-equals-side

Question `amc_practice_amc10_geometry_template:c1-341` (AMC 10, level 4).
Prompt: In triangle ABC, AB = 12 and AC = 16. The bisector of angle A meets BC at D, and AD = 12. What is BC?
Choices A 12, B 13, C 14, D 15, E 16. **Answer 14 (C)**: BD = 6, DC = 8.
Core trick: AB = AD makes ABD isosceles; bisector ratio 3:4 + one height (or: fold B over AD, similar triangles, DC² = 4 · 16).
Variant: AB = AD = 24, AC = 27 → **17** (8 + 9). Twist: the answer isn't halfway between the sides.
Related, not a duplicate: `2026-12-25-bisector-to-the-circle` (all three sides given, chord to the circle).
APP-FIRST: `meta.json` has `"mp4": "pending"`. Do NOT render video.mp4.
`verify.py` asserts every number below. Hook pattern: **surprise** (as assigned).
Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="See you at the next one!" />`.
Four captions are overridden in `narration.json` (`captions`); if you reword such a line, reword its key too.
Replace the `CHAPTERS` line in `videos/<slug>/meta.json` with the chapter lines from tts.py.

Title: "The 12-12-16 Bisector Puzzle: Find BC | AMC 10 Geometry". **Thumb hook: "No Number Here?"**
Pairs considered: (1) the chosen one; (2) "Sides 12 and 16, Bisector 12: What Is BC? | AMC 10 Geometry" + "Missing Side?"; (3) "Can You Find BC From One Line? | AMC 10 Geometry" + "Just One Clue"; (4) "It Looks Easy: Find the Bottom Side | AMC 10 Geometry" + "12, 12, 16"; (5) "The Paper Fold Trick for This Triangle | AMC 10 Geometry" + "Fold It".
(1) beat (2): the pattern 12-12-16 is quicker to read on a phone; the hook points at the empty side in the figure.

Line refs are `scene[line]`, 0-based.

## Figure (to scale; maths units × 50, y up)
A (290, 199), B (140, 780), C (840, 780), D (440, 780), M (290, 780), E (702.5, 634.8). Text and equations go in the panel x 960–1860.
- Labels: "12" left of AB's middle, "16" right of AC's middle, "12" on AD's right side. Names A above, B left of, C right of the corner, D and M below BC (y ≈ 830). Everything ≥ 48 px.
- **Angle DEC is 104.5° and angle B is 75.5°: neither is a right angle.** Right-angle mark only at M.
- Colours: triangle ABD teal tint, triangle ADC blue tint; equal sides AB and AD get one tick mark; "purple" angles purple `#7b61ff`, "orange" angles orange, exactly as the voice says. So don't use purple or orange for anything else.

## Global rules
- **BC has no number and no ruler before `sol1-answer[0]`.** The plain choice row is fine, with nothing highlighted.
- **Never write "14k"** or show BD = 6 / DC = 8 before `sol1-answer[0]`. "6k", "8k", "6 : 8" are fine from `sol1-height[2]` on.
- Never show M or the height before `sol1-height[1]`, or E and the fold before `sol2-fold[0]`. No hint of AB = AD before `asked[3]`.
- In sol2, restart with a clean figure: BD and DC unlabelled again, and no 6 or 8 until the lines that find them.
- Never show the variant's 8, 9 or 17 before `variant-a[1]`, `[2]`, `[3]`.
- Stage above y ≈ 860, rows end before x ≈ 1880, KaTeX backslashes doubled in JS strings.

## Scenes
**intro** (≤ 8 s). Frame 0: the full figure with 12, 16, 12.
- line 0: BC pulses, a bracket under it with "?". line 1: AD glows.

**question**: full card (text + choice row) in the panel from line 0.
- line 0: AB then AC light with their numbers. line 1: AD draws again, the two halves of angle A get equal arcs, "12" lights. line 2: BC with "?"; each choice lights as read.

**asked**
- line 0: name line, nothing new. line 1: the two arcs at A pulse, tag "equal angles". line 2: tag "BD = DC?" with "not promised" under BC (no ✗ and no lengths). line 3: tick marks on AB and AD, tag "AB = AD = 12".

**try1** (pause): `<Countdown seconds={5}>`, figure, question and choices visible.

**sol1-ratio** (chapter)
- line 0: tint triangles ABD and ADC; panel "area ABD : area ADC".
- line 1: from D, dashed perpendiculars to AB and AC, both tagged "h" with right-angle marks (each foot is 10.5 units from A along its side). AD flashes as a mirror line.
- line 2: (½ · 12 · h) : (½ · 16 · h) = 12 : 16 = 3 : 4.
- line 3: hide those; dashed vertical from A to BC, tagged only "same height" (fade it out at the end of the line; no M yet), BD and DC light as bases.
- line 4: BD : DC = 3 : 4, boxed.

**sol1-height**
- line 0: tick marks on AB and AD, triangle ABD lit, tag "isosceles". line 1: the height drops from A, right-angle mark at M, BM and MD get equal double ticks.
- line 2: "3k" under BM and under MD; panel BD = 6k. line 3: 3 : 4 = 6 : 8, "8k" under DC.

**sol1-pythag**: height tagged H (small h was used before).
- line 0: right triangles ABM and AMC outline in turn. line 1: H² = 12² − (3k)² = 144 − 9k².
- line 2: bracket M to C: 3k + 8k = 11k. line 3: H² = 16² − (11k)² = 256 − 121k².
- line 4: 144 − 9k² = 256 − 121k². line 5: in-between row 121k² − 9k² = 256 − 144, then 112k² = 112.
- line 6: k² = 1, then k = 1 (tag "k > 0").

**sol1-answer**: BD = 6 · 1 = 6 and DC = 8 · 1 = 8 land under the pieces; 6 + 8 = 14; "14" fills the bracket under BC; chip **14 · C**, light confetti, chime at the END of the line.

**sol2-fold** (chapter)
- line 0: a copy of triangle ABD flips over line AD (3D-style: scale the distance to line AD from 1 to −1, about 1.2 s); leave the original as a faint outline.
- line 1: B's corner travels to AC and AB's copy lies on AC; the arcs at A overlap. line 2: E named; AE tagged 12, EC tagged 4 with 16 − 12 = 4. DE stays drawn.

**sol2-angles** (put 12 on both AB and AD again)
- line 0: tick marks on AB and AD; purple arcs at B (angle ABD) and D (angle ADB). line 1: the arc at B travels with the fold to E (angle AED).
- line 2: orange arc at D (angle ADC); panel "purple + orange = 180°". line 3: orange arc at E (angle DEC), the same row again; "orange = orange".

**sol2-similar**: triangle DEC also drawn alone in the panel, turned to match the big one (E ↔ D, D ↔ A, C ↔ C), next to a small copy of ADC.
- line 0: DEC then ADC light. line 1: orange arcs, then an arc at C in both; "2 equal angles → same shape".
- line 2: DC = x; x (small) and 16 (big) light, both across from orange. line 3: EC = 4 (small) and DC = x (big) light.
- line 4: \dfrac{4}{x} = \dfrac{x}{16}, x² = 4 · 16 = 64, x = 8.

**sol2-answer**
- line 0: 8 = ½ · 16. line 1: DE = ½ · 12 = 6; the fold plays back, DE returns to BD, "6" under BD. line 2: BC = 6 + 8 = 14.
- line 3: tag "bisector length formula", AD² = AB · AC − BD · DC, each product lighting as it is said. line 4: 12 · 16 − 6 · 8 = 192 − 48 = 144 = 12² ✓.
- line 5: two tip cards: "bisector = a side → fold", "any bisector → ratio".

**traps** (chapter): choice row on top from the first frame, C green.
- line 0, A 12: 6 + 6 = 12, D drawn as a middle, ✗. line 1, E 16: 8 + 8 = 16 ✗; equal arcs at A ✓, then "6 ≠ 8" under BC.
- line 2: hinge: A fixed, AB = 12 and AC = 16 as rigid sticks turned by equal half angles on both sides of a vertical bisector. For half angle t: AD = (384 / 28) · cos t, BC = √(400 − 384 · cos 2t). Show a small gauge for BC and AD. Let it swing from t = 26.5° to 31.4°.
- line 3: stop at BC = 13 (t = 26.5°, AD ≈ 12.3 "> 12"), BC = 15 (t = 31.4°, AD ≈ 11.7 "< 12"), then rest on BC = 14 (t = 29.0°, AD = 12 ✓). Voice says no decimals.
- line 4: (12 + 16) ÷ 2 = 14, tag "luck!".

**variant-q** (chapter): new figure, to scale (× 25): A (240, 188), B (140, 780), C (565, 780), D (340, 780), later E (529, 714). Labels 24, 27, 24, BC "?". No choice row.

**try2** (pause): `<Countdown seconds={5}>`, variant figure and question visible, no hints drawn.

**variant-a**: triangle DEC is small, so show it enlarged in an inset with the labels.
- line 0: fold, E lands, AE = 24, EC = 27 − 24 = 3. line 1: \dfrac{3}{x} = \dfrac{x}{27}, x² = 81, x = DC = 9.
- line 2: 9 = ⅓ · 27, so BD = DE = ⅓ · 24 = 8. line 3: 8 + 9 = 17, chime at the END; small note "halfway: (24 + 27) ÷ 2 = 25.5 ✗".

**recap** (chapter)
- line 0: first figure, BD : DC = AB : AC. line 1: tick marks on AB and AD, then a quick fold. line 2: SignOff.

## Thumb
`ThumbFrame` chip "AMC 10 Practice", hook "No Number" / "**Here?**" (second line red, 96 px).
Figure, big and to scale: triangle ABC with AD, equal arcs at A, labels 12, 16, 12, and a red "?" bracket under BC. No tick marks, height, E, fold, answer or choice row.
