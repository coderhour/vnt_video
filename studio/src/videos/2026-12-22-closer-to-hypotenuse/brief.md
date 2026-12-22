# Builder brief: 2026-12-22-closer-to-hypotenuse

Question `amc_practice_amc10_counting_template:c1-935` (AMC 10, level 4): right triangle ABC, legs CA = 3, CB = 4, hypotenuse AB = 5; random point inside; P(closer to side AB than to either other side)?
Choices A 1/4, B 1/3, **C 5/12** (correct), D 1/2, E 7/12. `verify.py` asserts every number below (brute force + exact).
56 lines (~6:20). Hook pattern: **real-world setup** (raindrop in a triangular garden with three fences). Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="See you at the next one!" />`.
Thumb hook (chosen with the title): **"Which Side Wins?"**. Title: "Closer to the Hypotenuse? | AMC 10 Geometric Probability" (56 chars).
Title pairs considered: (1) "Closer to the Hypotenuse? | AMC 10 Geometric Probability" / "Which Side Wins?" (chosen: hook reads alone, "geometric probability" + "hypotenuse" are the search words); (2) "Random Point Closest to the Hypotenuse? | AMC 10 Probability" / "Not 1/3!" (runner-up: 60 chars, loses "geometric"); (3) "Nearest the Long Side: Is It 1/3? | AMC 10 Probability" / "Fair Split?"; (4) "3-4-5 Triangle: Which Side Is Closest? | AMC 10 Probability" / "Nearest Fence?"; (5) "Raindrop in a Triangle: Nearest Side? | AMC 10 Probability" / "Guess the Odds".
meta.json description ends with the placeholder line `CHAPTERS`: replace it with the chapter lines from `tts.py`.

## Figure (math coords, y up; to scale; reuse in every scene, same as the bank figure's orientation)
C = (0,0) bottom-left with right-angle mark, B = (4,0) bottom-right, A = (0,3) top-left. Side labels 3 (CA, left), 4 (CB, bottom), 5 (AB).
Suggested screen mapping (140 px/unit, figure on the left): screen = (260 + 140·mx, 760 − 140·my).
- C (260,760), B (820,760), A (260,340).
- Incenter I = (1,1) → (400,620); incircle radius r = 1 → 140 px.
- Tangent points: on CA (0,1) → (260,620); on CB (1,0) → (400,760); on AB (1.6,1.8) → (484,508). (AF = 2, FB = 3 along AB.)
- Bisector of A: A → (1.5,0) → (470,760), passes through I. Bisector of B: B → (0,4/3) → (260,573). Bisector of C: C → (12/7,12/7) → (500,520), passes through I. Draw creases only from the corner to I in sol1 (solid), full length only as faint dashed extension if needed.
- Fold demo point (sol1-fold L3): P0 = (0.45, 2.1) → (323,466), equal distances 0.45 to AC and to AB (draw both perpendicular ticks, equal-length marks). Step-off point (L4): P1 = (0.75, 2.0) → (365,480): distance to AB 0.35 (green, shorter), to AC 0.75 (grey).
- Centroid (traps only): G = (4/3, 1) → (447,620). Midpoints: AB (2,1.5) → (540,550); BC (2,0) → (540,760); CA (0,1.5) → (260,550).
- Checked: nothing misleading. Note I and G are at the SAME height (y = 1) and only 47 px apart: in `traps` L4–L5 draw G in red with its three lines, and show I as a small grey ghost dot so the two clearly differ; show G's distances to the sides (4/3, 1, 4/5, all different) as three red ticks of visibly different lengths (no numbers needed).
- Equations / slices bar go in a right panel x ≈ 960–1880. Labels A, B, C, I ≥ 48 px, outside the lines.
- Colours: AB slice primary #0cc281; CB slice secondary #7b61ff; CA slice amber (#f5a524); traps #ef4343; correct #21c45d.

## Global rules
- Never show 5/12 highlighted (or the region's area 5/2) before `sol1-answer` L1–L2; answer badge "C · 5/12" only on `sol1-answer` L3 (chime at END of the line, one confetti beat). The 5/12 chip in the choice row is fine.
- Never show r = 1 before `sol1-r` L6 (the circle itself can be drawn from `sol1-region` L4; label it "r" only).
- Never shade the three slices before `sol2-slices` L2. In sol1, shade ONLY triangle ABI (green) from `sol1-region` L3.
- Variant: never show 2/5 or r = 2 before `variant-sol` L2 / L3.
- Every spoken expression on screen at that moment as KaTeX ≥ 48 px with `\dfrac`: `\dfrac{3\cdot4}{2}=6`, `3-r`, `4-r`, `(3-r)+(4-r)=5`, `7-2r=5`, `r=1`, `\dfrac{5\cdot1}{2}=\dfrac52`, `\dfrac{5/2}{6}=\dfrac{5}{12}`, `\dfrac{5}{5+4+3}=\dfrac{5}{12}`.
- Stage above y ≈ 860 (captions).

## Scenes
- **intro** (L0–L1): from frame 0, the triangle drawn as a garden (green fill, three fence lines with posts), a raindrop falling to a random spot (seeded) at about (1.6,1.0) → (484,620) (not on any crease). L1: three dashed distance lines from the drop to the three fences, the AB one pulsing, "?" by it. No numbers.
- **question** (L0–L5): morph into the clean bank figure with labels 3, 4, 5 and right-angle mark; full question card on the right by L1 (~8 s). L2: highlight "closer to side AB than to either other side". L3–L4: choice row A 1/4, B 1/3, C 5/12, D 1/2, E 7/12 (KaTeX ≥ 48 px). L5 name line: no visual change.
- **asked** (L0–L2): L0 "random point = area" chip; L1 `\dfrac{3\cdot4}{2}=6` appears, whole triangle lightly tinted; L2 goal row `P=\dfrac{\text{area nearest }AB}{6}`.
- **try1** pause card, `<Countdown seconds={5}>`, question + figure visible.
- **sol1-fold** (L0–L3): L0 dim side BC, highlight AB and AC at corner A. L1 animate a fold: side AC swings onto AB about the bisector line A→I (stop the crease at I, dashed extension to (1.5,0) faint); label "angle bisector". L2 point P0 on crease, two perpendicular ticks, equal-length marks. L3 P0 slides to P1: the AB tick turns green and shrinks, AC tick grey and longer; tag "AB nearer".
- **sol1-region** (L0–L3): L0 same fold at B: crease B→I (secondary colour). L1 tint the AB side of both creases (each half-plane briefly), overlap shown. L2 shade triangle ABI green, label I. L3 three equal perpendicular ticks from I to all three sides, then draw the incircle (r label only).
- **sol1-r** (L0–L5): L0 perpendicular from I to AB marked "r" = height of ABI (base AB = 5 highlighted). L1 zoom/highlight corner C: square C–(0,1)–I–(1,0) outlined, sides "r". L2 show the two tangent segments from A (A to (0,1) and A to (484,508)) with equal tick marks. L3 label them `3-r` (both); then from B: B to (1,0) and B to (484,508) both `4-r`. L4 AB split at (484,508) into `3-r` + `4-r` = 5 row. L5 `7-2r=5` → `r=1`.
- **sol1-answer** (L0–L2): L0 `\dfrac{5\cdot1}{2}=\dfrac52` next to the green triangle. L1 `\dfrac{5/2}{6}=\dfrac{5}{12}`. L2 answer badge C · 5/12, chime at end.
- **sol2-slices** (L0–L4): L0 all three creases A→I, B→I, C→I. L1 shade three slices: ABI green, BCI purple, CAI amber. L2 bases highlighted in matching colours. L3 three r ticks from I, all equal. L4 a bar of 12 equal blocks on the right: 5 green, 4 purple, 3 amber, labelled 5, 4, 3.
- **sol2-answer** (L0–L3): L0 `\dfrac{5}{5+4+3}=\dfrac{5}{12}`. L1 small "no r needed!" pill. L2–L3 rule card `P=\dfrac{\text{that side}}{\text{perimeter}}`.
- **traps** (L0–L5): each a red trap card with its sum: L0 E 7/12 = shade CAI + BCI red-outlined, card `\dfrac{4+3}{12}=\dfrac{7}{12}` "the part NOT nearest AB". L1 A 1/4: amber slice, `\dfrac{3}{12}=\dfrac14`, "nearest CA". L2 B 1/3: purple slice, `\dfrac{4}{12}=\dfrac13`, "nearest CB". L3 new red lines from each corner to the middle of the opposite side (midpoints above), meeting at G; triangle ABG shaded red, card "3 equal slices → 1/3". L4 G's three distance ticks visibly unequal, I as grey ghost dot. L5 D 1/2: card `\dfrac{5}{12}<\dfrac{6}{12}=\dfrac12`. End: checkmark on C · 5/12.
- **variant** (L0–L1): new right triangle, legs 5 (vertical) and 12 (horizontal), hypotenuse 13, drawn to scale (e.g. 55 px/unit: C (260,760), B (920,760), A (260,485)). L1 highlight the 12 leg (the bottom one) and "closest to it?".
- **try2** pause card (`hold` 5, `<Countdown seconds={5}>`), variant still visible.
- **variant-sol** (L0–L5): L0 `5+12+13=30`. L1 `\dfrac{12}{30}=\dfrac25`, slice on the 12 leg shaded green (tip at incenter (2,2) in math coords with the 12 leg along y = 0). L2 `(5-r)+(12-r)=13` → `r=2`, incircle drawn. L3 `\dfrac{12\cdot2}{2}=12`. L4 `\dfrac{5\cdot12}{2}=30`. L5 `\dfrac{12}{30}=\dfrac25` green, chime at end.
- **recap** (L0–L2): L0 the 3-4-5 figure with three slices and the incenter, card "Split at the incenter". L1 `P=\dfrac{\text{side}}{\text{perimeter}}`. L2 SignOff.

## Thumb (`<slug>-thumb`, ThumbFrame)
Chip "AMC 10 Practice". Hook 96 px: **"Which Side Wins?"** (no word shared with the title). Figure: the 3-4-5 right triangle big (labels 3, 4, 5, right-angle mark), one raindrop/dot inside at about (1.6,1.0), three dashed distance lines to the sides in three colours, a "?" near AB. No slices, no incenter, no 5/12, no choices.
