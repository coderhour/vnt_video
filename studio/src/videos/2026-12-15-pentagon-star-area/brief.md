# Build brief: 2026-12-15-pentagon-star-area

AMC 10-style explainer, question `amc_practice_amc10_mock_test_template:c2-127` (difficulty 5). Answer **2√5 − 4 ≈ 0.472**
(choice D, index 3). Variant (draw the middle pentagon's diagonals: area of the tiny star) answer **13√5 − 29 ≈ 0.069**.
App-first: `meta.json` has `"mp4": "pending"` (do NOT render video.mp4). `narration.json` (58 lines) and `verify.py` are the
contract: don't change maths or meaning (reword only for TTS, list every reworded line). `caption_digits` is on. Line numbers
below are 1-based within each scene (`at()` is 0-indexed). Coordinates are px on the 1920x1080 frame (y down). Stage above
y ~ 860. Figure in the left half (x 60-1000), equation rows on a right panel (x 1040-1880). Use `\dfrac` everywhere
(e.g. `\dfrac{7-3\sqrt5}{2}`), φ as `\varphi`.

Hook pattern: trap-first (choice A = the middle pentagon alone). Sign-off: "Keep exploring!" (`SignOff text="Keep exploring!"`;
spoken line ends "...look for phi in every pentagon you meet!").
Title: "Pentagon of Area 1: How Big Is Its Star? | AMC 10 Geometry". Thumb hook: **"Just the Middle?"** (no word shared with
the title). Runner-up title "The Golden Ratio Hides in This Star | AMC 10 Geometry" lost: it has no "pentagon"/"area" search
words and no number from the problem.

Bank prompt (verbatim on the question card): "A regular pentagon has area \(1\). Its five diagonals are drawn and form a
five-pointed star, made of the small pentagon in the middle and the five triangles at its points. What is the area of the
star?" Choices A-E: (7−3√5)/2, √5−2, (3−√5)/2, 2√5−4, (√5−1)/2.

## Main figure (exact regular pentagon, checked in verify.py)

Centre (560, 465), circumradius 330 px, A at the top, then B, C, D, E clockwise on screen.

| point | screen px | what it is | label side |
|---|---|---|---|
| A | (560.0, 135.0) | top vertex | above |
| B | (873.8, 363.0) | upper-right vertex | right |
| C | (754.0, 732.0) | lower-right vertex | below-right |
| D | (366.0, 732.0) | lower-left vertex | below-left |
| E | (246.2, 363.0) | upper-left vertex | left |
| P | (634.1, 363.0) | AC ∩ BE (on BE, near B) | below-right, inside the middle pentagon, ~ (618, 400) |
| Q | (485.9, 363.0) | AD ∩ BE (on BE, near E) | below-left, inside the middle pentagon, ~ (502, 400) |
| R | (679.9, 504.0) | AC ∩ BD | right, ~ (706, 512) |
| S | (560.0, 591.0) | BD ∩ CE | below (only labelled if needed; not used in narration) |
| T | (440.1, 504.0) | AD ∩ CE | not labelled |

Middle pentagon = P, R, S, T, Q. Point triangle at A = A P Q. Notch at side AB = A B P (the five notches are the triangles
on each side: ABP, BCR, CDS, DET, EAQ). Ears: ABE, ABC, ADE (two sides + one diagonal).
BE is horizontal on screen; that's fine (it really is horizontal for an upright regular pentagon). Nothing accidental to
worry about: every length/angle you see is the true one. Labels ≥ 48 px. P and Q are only 148 px apart: keep their labels
inside the middle pentagon, not on BE.

Colours: star pieces green (#0cc281) family, notches grey/neutral, the trap (middle only) red (#ef4343) in the traps scene
and intro, φ-related lengths purple (#7b61ff).

Lengths with side = 1 (show as brackets/labels along BE in golden-ratio and later): BP = QE = 1/φ, PQ = 1/φ² = (3−√5)/2,
BQ = 1, BE = φ. Along BD: BR = 1/φ, RD = 1.

## Global "never show X before" rules
- Never show 2√5 − 4, ≈0.47, or a tick on choice D before sol1-answer line 1 (the row (4√5−8)/2 appears on line 1; the
  tidy 2√5−4 + "D" chip + chime at the END of line 2).
- The intro may cross out / red-mark choice A (the hook says it's wrong) but shows no other choice as right or wrong.
- Never show φ = (1+√5)/2 or ≈1.618 before golden-ratio line 7. Never show the middle-piece value before golden-ratio line 8.
- Never show (7√5 − 15)/2 (points total) before sol1-points line 6.
- Never show 13√5 − 29 / ≈0.069 before variant-answer line 3.
- No animation sweeps through a numeric readout (no live area counters).

## Scenes

**intro** (chapter "The question", 2 lines, ≤ 8 s). Figure on screen from frame 0: full pentagon with the star drawn.
L1: middle pentagon PRSTQ fills red-tint, a chip "A: \dfrac{7-3\sqrt5}{2}" with a red ✗ ("only the middle"). L2: the five
point triangles pulse/fill green one after another (quick, staggered 0.15 s), middle stays shaded too.

**question** (5 lines). Question card: prompt text top-right, the figure left (pentagon outline first; diagonals draw on L3,
one after another), choices row A-E in KaTeX at ≥ 48 px under the text (fit x ≤ 1880; two rows if needed).
L1 "Hi, I'm Vantee." L2 pentagon outline + "Area = 1" label inside/near. L3 five diagonals self-draw. L4 middle pentagon
light green + five tips light green (star = all green), notches stay white. L5 choices row highlights ("every choice has
√5").

**asked** (2 lines). L1: "whole = 1" tag on the outline; diagonals' pieces flash faintly. L2: green star (keeps), the five
notches greyed with a small "notch" label on one (ABP), e.g. tag "leave out".

**try1** pause card (`hold: 5`, `<Countdown seconds={5}>`), question + figure still visible, comment prompt.

**golden-angles** (chapter "The golden ratio inside", 3 lines). Figure left with A-E labels.
L1: arc at A labelled 108°. L2: shade ear ABE (A, B, E), equal-side ticks on AB and AE, arcs 36° at B and at E. L3: at A
the 108° splits into three 36° arcs (between AB-AC, AC-AD, AD-AE); show "108° = 36° + 36° + 36°" on the right.

**golden-ratio** (9 lines). Diagonal BE drawn bold; P, Q marked on it.
L1: "AB = 1" on side AB, "BE = d" bracket along BE. L2: shade triangle ABQ (A, B, Q); angles 36° at B, 72° at A
(= two of A's 36° arcs, BAQ = BAD), then 72° at Q appears. L3: tick marks BQ = BA; "BQ = 1" bracket from B to Q.
L4: shade triangle ABP (A, B, P), 36° at A and at B; ghost of ear ABE next to it (or side-by-side copy) to show the
match. L5: right panel row `\dfrac{BP}{AB} = \dfrac{AB}{BE}` → `BP = \dfrac1d`; then "QE = 1/d" bracket mirrored on QE.
L6: bracket BE = BQ + QE: row `d = 1 + \dfrac1d`. L7: rows `d^2 = d + 1` → `d = \dfrac{1+\sqrt5}{2} = \varphi \approx 1.618`
(purple φ badge, light chime-free pop). L8: PQ highlighted, row `PQ = 1 - \dfrac1\varphi`. L9: row `\varphi^2=\varphi+1
\Rightarrow 1-\dfrac1\varphi = \dfrac1{\varphi^2}`; final labels along BE: 1/φ | 1/φ² | 1/φ.
(Working for the builder: 1 − 1/φ = (φ−1)/φ and φ − 1 = 1/φ, both verified.)

**sol1-middle** (chapter "Solution 1: middle plus points", 5 lines).
L1: title pill "middle + 5 points". L2: middle pentagon PRSTQ outlined green, PQ labelled "1/φ²", the big side AB labelled
"1". L3: row `\dfrac1{\varphi^2} = \dfrac{3-\sqrt5}{2}`, then "area × (ratio)²". L4: row
`\left(\dfrac{3-\sqrt5}{2}\right)^2 = \dfrac{14-6\sqrt5}{4} = \dfrac{7-3\sqrt5}{2}` (keep the in-between step), middle
fills. L5: chip "choice A = middle only" in red; row `1-\dfrac{7-3\sqrt5}{2} = \dfrac{3\sqrt5-5}{2}` and the ring of
points+notches tinted neutral.

**sol1-points** (6 lines). Zoom/focus on the top: triangles APQ (green) and ABP (grey) side by side, both with apex A.
L1: highlight APQ and ABP. L2: dashed altitude from A down to line BE (A(560,135) to (560,363)): one shared height; bases
PQ and BP bracketed on BE. L3: row `\dfrac{[APQ]}{[ABP]} = \dfrac{PQ}{BP} = \dfrac{1/\varphi^2}{1/\varphi} = \dfrac1\varphi`.
L4: "point : notch = 1 : φ" badge; small bar split 1 | φ. L5: row `1+\varphi = \varphi^2` → points' share `\dfrac1{\varphi^2}`.
L6: row `\dfrac{3\sqrt5-5}{2}\times\dfrac{3-\sqrt5}{2} = \dfrac{14\sqrt5-30}{4} = \dfrac{7\sqrt5-15}{2}` (show the middle
step), all five tips fill green.

**sol1-answer** (2 lines, hold 1.2). L1: row `\dfrac{7-3\sqrt5}{2} + \dfrac{7\sqrt5-15}{2} = \dfrac{4\sqrt5-8}{2}`; whole star
green. L2: big answer `2\sqrt5-4 \approx 0.47`, chip "D", strong reveal beat (shotcraft card), chime at the END of L2.

**sol2-ears** (chapter "Solution 2: whole minus notches", 5 lines). Fresh pentagon, only diagonals AC, AD (and BD on L3).
L1: pill "whole − 5 notches". L2: three pieces coloured: ear ABC, tall ACD, ear ADE. L3: draw BD, mark R = BD ∩ AC.
L4: dashed perpendiculars from B and from D to line AC (feet: from B (873.8,363) and D (366,732) onto line A(560,135)-
C(754,732); compute exactly); brackets BR = 1/φ, RD = 1 on BD; row `\dfrac{[ACD]}{[ABC]} = \dfrac{RD}{BR} = \varphi`.
L5: row `1 = (2+\varphi)\,\text{ear}` → `\text{ear} = \dfrac{1}{2+\varphi}`.

**sol2-notches** (5 lines, hold 1.0). L1: notch ABP (grey) inside ear ABE (outline), apex A shared; brackets BP = 1/φ,
BE = φ on BE. L2: rows `\text{notch} = \dfrac{1}{\varphi^2}\,\text{ear}`, `5\,\text{notches} = \dfrac{5}{\varphi^2(2+\varphi)}`;
the five notches flash. L3: row `\varphi^2(2+\varphi) = (\varphi+1)(\varphi+2) = 4\varphi+3 = 5+2\sqrt5` (all steps), then
`\text{star} = 1-\dfrac{5}{5+2\sqrt5}`. L4: rows `= \dfrac{2\sqrt5}{5+2\sqrt5}\cdot\dfrac{5-2\sqrt5}{5-2\sqrt5} =
\dfrac{10\sqrt5-20}{5} = 2\sqrt5-4` ✓ (green check, small, no second big reveal). L5: two-column card "keep pieces" vs
"throw-away pieces": pick the simpler side.

**traps** (chapter "Common traps", 4 lines). One red trap card per line, figure thumbnail on each:
L1 A = (7−3√5)/2 ≈ 0.146: only the middle pentagon shaded. L2 C = (3−√5)/2 ≈ 0.382: the side ratio PQ/AB (length, show
a bracket), "needs ²" → 0.146. L3 B = √5−2 ≈ 0.236: the five tips shaded, with "point : notch = 1 : φ²  ✗" (the wrong,
squared ratio; true is 1 : φ). L4 E = (√5−1)/2 = 1/φ ≈ 0.618: a length bar labelled 1/φ; a half-line on the pentagon
area bar shows the true star 0.47 is under 0.5 while 0.618 is over. (Sums verified in verify.py: wrong-squared share gives
points = √5−2 exactly.)

**variant** (chapter "Your turn: a variant", 2 lines). L1: middle pentagon's five diagonals draw in (inner pentagon is
small: zoom the figure ×2 around (560, 520) or show an inset). L2: tiny star shaded, "Area = ?".

**try2** pause card (`hold: 5`, `<Countdown seconds={5}>`), variant figure visible.

**variant-answer** (3 lines, hold 1.0). L1: arrows: big pentagon → middle pentagon "× (7−3√5)/2 area", star → tiny star
"same ×". L2: row `(2\sqrt5-4)\times\dfrac{7-3\sqrt5}{2} = (\sqrt5-2)(7-3\sqrt5)`. L3: row
`= 7\sqrt5 - 15 - 14 + 6\sqrt5 = 13\sqrt5 - 29 \approx 0.069`, answer chime at the end of L3.

**recap** (chapter "Recap", 3 lines, hold 2.0). L1: figure with 1/φ | 1/φ² | 1/φ along BE. L2: key-idea card "similar
shapes + shared corner → powers of φ". L3: `<SignOff start={at(scene, 2, 0.1)} text="Keep exploring!" />`.

## Thumb (`<slug>-thumb`, ThumbFrame)
Chip "AMC 10 Practice". Hook 96 px: **"Just the Middle?"** with "Middle" in red. Figure: big pentagon + star (diagonals in
dark navy, thick), middle pentagon filled red with a white "?" ; the five tips outlined green (not filled solid, no number).
"Area = 1" small tag on the pentagon. No answer, no choices, no captions.

## Lines that may trip TTS
"phi" (should sound "fie"; if the check hears something else, reword around it, e.g. "the golden ratio phi"; the caption shows φ),
"A B E", "A P Q", "B R to R D". Numbers like "seven root five minus fifteen, over two" (keep the comma pause).
