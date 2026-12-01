# Builder brief: 2026-11-30-touch-point-lines-gap

Question `amc_practice_amc10_geometry_template:c2-041` (AMC 10, level 5). Answer **C = 39/37**.
`verify.py` runs and asserts everything below. `narration.json` has 60 lines. Hook: trap-first (the trap: the three lines meet at the center).
No bank figure: draw it yourself. Note: related to `2026-11-07-incircle-cevians` (same touch-point segments, but that one asks the ratio AP:PD in a 13-14-15 triangle; this one asks a distance in a right triangle via coordinates). It is not a duplicate.

## Figure (maths coordinates, y up; screen mapping X = 160 + 45x, Y = 800 - 45y)
- C (0,0) → (160,800); B (8,0) → (520,800); A (0,15) → (160,125). Right-angle mark at C.
- Incircle: center I (3,3) → (295,665), r = 3 → 135 px.
- D (3,0) → (295,800) on BC; E (0,3) → (160,665) on CA; F (96/17, 75/17) ≈ (5.65, 4.41) → (414,601) on AB.
- G (96/37, 75/37) ≈ (2.59, 2.03) → (277,709). IG ≈ 47 px, so G sits just below-left of I, inside the circle.
  This looks "almost the center" on purpose (it is the trap). For every scene that talks about the gap, add a **zoom inset**
  (about ×5, around I and G) on the right half: I and G as dots, the across leg (15/37) and up leg (36/37) of the little
  right triangle, the slant IG.
- Segments AD, BE, CF in three colours (e.g. primary #0cc281, secondary #7b61ff, a warm orange); G a bold dot.
- Labels at 48 px+, each in its own slot (A top-left of A, B right of B, C below-left of C, D below D, E left of E, F up-right of F, G small offset left, I up-right).
- Checked not to mislead: AD does not pass through I (at x = 3 it is at height 0 = D); G is visibly off I but close.
  The scale is true (45 px per unit on both axes). Equations go on a right panel (x ≥ 700).

## Scenes
- **intro** (figure on from frame 0, all three lines drawn, G and I both dotted): line 0: draw the three lines meeting, put a "?" between G and I.
  Line 1 "They DON'T": zoom pulse on the small gap between G and I (red #ef4343 bracket "how far?"). Never show 39/37.
- **question**: question card (right panel) with the figure; on each line, highlight what is read: line 2 side labels 8 / 15 / 17 appear;
  line 3 D, E, F dots pop; line 4 segments AD, BE, CF draw; line 5 G and I with "?" bracket. Show the 5 choices row: 26/37, 33/37, 39/37, 45/37, 52/37 (\dfrac).
- **asked**: sides 8, 15, 17 glow; then goal chip "IG = ?" with I labelled at the center.
- **try1**: PauseCard, `<Countdown seconds={5}>`, figure + choices visible.
- **sol1-tangents**: on each side mark the two tangent pieces from each corner with matching ticks/colours.
  Line 1: pieces at C labelled x (both), at B "8 − x" (both), at A "15 − x" (both). Line 2: AB highlighted, row
  `(8 − x) + (15 − x) = 17`. Line 3: row `23 − 2x = 17 ⇒ x = 3`. Line 4: labels become 3, 3 (C), 5, 5 (B), 12, 12 (A). CD = 3, DB = 5, CE = 3, EA = 12, AF = 12, FB = 5.
- **sol1-coords**: axes appear (y up). Line 0: C (0,0), B (8,0), A (0,15) labels. Line 1: D (3,0), E (0,3). Line 2: shade square CDIE
  (radii ID and IE drawn, right-angle marks at D and E), side "3". Line 3: I (3,3), r = 3.
- **sol1-lines**: line 0: run/rise on AD (drop 15, across 3) with a small step triangle, "slope = −5". Line 1: row `y = 15 − 5x`.
  Line 2: BE with drop 3 across 8, row `y = 3 − \tfrac38 x` (use \dfrac{3}{8}).
- **sol1-solve**: line 0: `15 − 5x = 3 − \dfrac38 x`. Line 1: in-between row `12 = 5x − \dfrac38 x = \dfrac{37}{8}x`. Line 2: `x = \dfrac{96}{37}`.
  Line 3: `y = 15 − 5·\dfrac{96}{37} = \dfrac{75}{37}`; G gets its coordinate label.
- **sol1-dist**: zoom inset. Line 0: `I = (3,3) = (\dfrac{111}{37}, \dfrac{111}{37})`. Line 1: across leg `\dfrac{15}{37}`, up leg `\dfrac{36}{37}` drawn on the inset.
  Line 2: rows `15 = 3·5, 36 = 3·12` and `(5, 12, 13) × 3 = (15, 36, 39)`. Line 3: Answer reveal `IG = \dfrac{39}{37}` (choice C) with chime at END of line.
- **sol2-weights**: figure only (no axes). Line 0: three weight blobs on A, B, C (empty). Line 1: at D show "5" on DB and "3" on DC,
  a seesaw/balance icon at D. Line 2–3: weights `\dfrac1{12}, \dfrac15, \dfrac13` next to A, B, C. Line 4: `× 60` → 5 (A), 12 (B), 20 (C).
  Line 5: at D: `12 × 5 = 60`, `20 × 3 = 60` green check.
- **sol2-point**: line 0: same checks flash at E (`20 × 3 = 60 = 5 × 12`) and F (`5 × 12 = 60 = 12 × 5`), then all three segments light up through G.
  Line 1: `5 + 12 + 20 = 37`, and the 37 in all five choices highlighted. Line 2: `x = \dfrac{12·8}{37} = \dfrac{96}{37}`, `y = \dfrac{5·15}{37} = \dfrac{75}{37}`
  (A = (0,15), B = (8,0), C = (0,0) shown as a reminder). Line 3: G matches Solution 1 (check). Line 4: tip card.
- **traps**: line 0: red card "G = center?" — AD drawn, ends at D directly below I, I not on it (red X). Line 1: red card: D placed 5 from C (wrong)
  vs 3 (right, the square's side). Line 2: inset, up leg 36/37 highlighted. Line 3: 26/37 and 33/37 struck: `\dfrac{26}{37}, \dfrac{33}{37} < \dfrac{36}{37}`.
  Line 4: across-then-up path drawn: `\dfrac{15}{37} + \dfrac{36}{37} = \dfrac{51}{37}`. Line 5: 52/37 struck: `\dfrac{52}{37} > \dfrac{51}{37}`.
  Line 6: `27² + 36² = 45²` (9 × (3,4,5)) but across gap is 15, not 27 → 45/37 struck. Only 39/37 left, in green.
- **variant**: new 3-4-5 triangle, C (0,0), B (3,0), A (0,4) with its incircle (r = 1, I (1,1)), D (1,0), E (0,1), lines and G (9/11, 8/11).
  Use a bigger scale (e.g. 150 px per unit). Do NOT show G's coordinates before variant-answer.
- **try2**: PauseCard `<Countdown seconds={5}>`.
- **variant-answer**: line 0: `(3 − x) + (4 − x) = 5 ⇒ x = 1`. Line 1: pieces 1 (C), 2 (B), 3 (A), I = (1,1). Line 2: weights
  `\dfrac13, \dfrac12, 1` → ×6 → 2 (A), 3 (B), 6 (C). Line 3: total 11, `G = (\dfrac{9}{11}, \dfrac{8}{11})` (x = 3·3/11, y = 2·4/11).
  Line 4: gaps `\dfrac{2}{11}, \dfrac{3}{11}`, `\sqrt{2^2 + 3^2} = \sqrt{13}` → answer `\dfrac{\sqrt{13}}{11}` (chime at end).
- **recap**: line 0: two chips "Equal tangents → touch points" and "Coordinates or weights → G". Line 1: "weight = 1 / tangent piece".
  Line 2: `<SignOff start={at(scene, 2, 0.1)} text="Now go try the variant again without me!" />`.

## Thumb
Chip "AMC 10 Practice"; hook **"How Far Off?"** at 96 px (doesn't share a word with the title). Figure: the big 8-15-17 triangle
with incircle, the three coloured lines meeting at G, I as a second dot, and a red magnified circle (loupe) around I and G with
a "?" on the gap. No numbers for G, no answer, no choices.

## Title choice
Chosen: "Do 3 Lines Meet at the Incircle Center? | AMC 10 Geometry" (57 chars) + thumb "How Far Off?".
It beat "Three Lines, One Incircle: How Far Off? | AMC 10 Geometry" because it states the trap as a yes/no question that reads on its own in ~40 chars.
