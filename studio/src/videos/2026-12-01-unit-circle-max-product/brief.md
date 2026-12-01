# Brief: 2026-12-01-unit-circle-max-product  (amc_practice_amc10_mixed_template:c2-017)

Answer: C, 3√6 (score² max = 54 at x = 1/4). Variant: max |z³ − 3z + 2| = 3√3 (score² max 27 at x = −1/2).
59 lines. Hook: real-world setup (a bug walking a unit circle). Sign-off: "Keep that pencil moving!".
verify.py runs and asserts everything below (numeric max, factorings, distance formulas, table, 54 − f identity, AM-GM sums, traps, variant).

## The figure (used in most scenes)
Maths plane, y up. Unit circle centred at origin O. Scale 1 unit = 170 px, origin at screen (700, 470).
So point "1" at (870, 470), point "−2" at (360, 470), circle radius 170 px. Draw the real axis from x = −2.4 to 1.6 with tick
labels −2, −1, 0, 1 (≥ 48 px), a faint imaginary axis. Mark point 1 (green dot, label "1") and point −2 (purple #7b61ff dot,
label "−2") only from scene s1-dist on. The bug = small round dot/bug icon on the circle.
Generic bug position (before the reveal): angle 115° → (cos, sin) = (−0.423, 0.906). Do NOT park the bug at x = 1/4
(angle 75.5°) before s1-table line 3, and never show a live numeric score readout while the bug moves (it would pass 3√6 /
√48 / √50). Use a "score = ?" tag only.
Equations live in a right panel (x ≥ 1080, rows ending before x ≈ 1880); stage above y ≈ 860.

## Scenes
- **intro** (chapter The question): figure up at frame 0: circle + bug walking slowly (seeded, smooth) along the arc from
  angle 200° to 115°; tag "score = ?" beside the bug. L2: a soft pulse ring on the circle.
- **question**: question card on the right: "|z| = 1. Largest possible value of |z³ + 3z² − 4| ?" (KaTeX), by ~8 s.
  L3–L4: choice row A 4√3, B 5√2, C 3√6, D 3√7, E 8 (no highlight). L5 "Hi, I'm Vantee." no visual change.
- **asked**: L1 highlight the circle (radius label "1" on a radius from O to the bug) and Mark-sweep "|z| = 1".
  L2 Mark-sweep the expression |z³+3z²−4|; label it "score".
- **try1**: PauseCard, Countdown seconds={5}, question card still visible.
- **s1-factor** (chapter Solution 1): right panel rows. L1: "z = 1: 1 + 3 − 4 = 0" with a green check.
  L2: "z³ + 3z² − 4 = (z − 1)(z² + 4z + 4)" (show the quotient row; optional small division box).
  L3: "z² + 4z + 4 = (z + 2)²" then full row "z³+3z²−4 = (z − 1)(z + 2)²" boxed.
- **s1-dist**: L1 row "|ab| = |a|·|b|". L2 row "score = |z − 1| · |z + 2|²". L3: on the figure draw segment bug→1 (green,
  labelled |z − 1|) and segment bug→−2 (purple, labelled |z + 2|), colour-matching the factors in the row.
- **s1-x**: L1: label the bug "x + iy", drop a dashed vertical to the real axis at x; row "x² + y² = 1".
  L2: row "|z − 1|² = (x − 1)² + y² = 2 − 2x" (show middle step; under it small grey "x² + y² = 1 → …"). 
  L3: row "|z + 2|² = (x + 2)² + y² = 5 + 4x". L4–L5: big row "score² = (2 − 2x)(5 + 4x)²" (boxed).
  L6: highlight the x-range on the real axis from −1 to 1 (thick green bar), text "−1 ≤ x ≤ 1".
- **s1-table**: table x | score²: rows appear as spoken: −1 → 4; 0 → 50; 1/2 → 49; 1 → 0. L3: new row x = 1/4 →
  "3/2 · 36 = 54" (show (2 − 2·¼) = 3/2 and (5 + 4·¼)² = 6² = 36). On the figure move the bug STEP-wise to each x as its row
  appears (x = −1 → (−1,0); 0 → (0,1); 1/2 → (0.5,0.866); 1 → (1,0); 1/4 → (0.25, 0.968)). Highlight the 54 row green.
- **s1-proof**: L1 row "54 − (2 − 2x)(5 + 4x)²". L2 row "= 2(4x − 1)²(x + 2)". L3: under-brace (4x − 1)² "≥ 0",
  (x + 2) "> 0 since x ≥ −1". L4 row "score² ≤ 54, equal at x = 1/4". L5 "score = √54". L6 Answer reveal: "√54 = 3√6"
  → Answer chip C (chime at END of line). Confetti ok.
- **s2-amgm** (chapter Solution 2): L1 title "AM-GM". L2 example: three bars of equal total length 15: 1, 5, 9 (product 45) vs 5, 5, 5 (product 125); avoid sums giving 48, 50, 54, 63 or 64 (squares of choices).
  L3: three chips: (2 − 2x), (5 + 4x), (5 + 4x).
  L4: their sum "12 + 6x" in red ("x left over").
- **s2-balance**: L1 first chip becomes "4(2 − 2x) = 8 − 8x". L2 row "(8 − 8x) + (5 + 4x) + (5 + 4x) = 18" with the
  −8x and +4x +4x cancelling (strike all three x-terms). L3–L4 row "(8 − 8x)(5 + 4x)² ≤ 6·6·6 = 216", equality
  "8 − 8x = 5 + 4x → x = 1/4". L5 row "score² ≤ 216 / 4 = 54 → 3√6". L6 "when to use" card: "Pieces tuned to a fixed sum".
- **traps** (chapter Common traps): one red trap card per choice, each with its square shown (no new values for C):
  E: "1 + 3 + 4 = 8" (sizes |z³| = 1, |3z²| = 3, |−4| = 4). L2: three arrows from origin all pointing left. L3: "z³ = −1 and
  z² = −1 → impossible" (red X).
  B: "z = i: i³ + 3i² − 4 = −7 − i", "|−7 − i| = √50 = 5√2"; L5 point at table row x = 0 → 50 < 54.
  A: "4√3 = √48 < √54" (reached somewhere, not max). D: "3√7 = √63 > √54" (never reached). Small bar of squares on a
  number line 48, 50, 54 (green), 63, 64 from the traps scene on is fine.
- **variant** (chapter Your turn): card "|z| = 1. Largest |z³ − 3z + 2| ?" + hint "z = 1: 1 − 3 + 2 = 0".
- **try2**: PauseCard Countdown seconds={5}.
- **variant-sol**: rows "z³ − 3z + 2 = (z − 1)²(z + 2)"; "score² = (2 − 2x)²(5 + 4x)"; "(2 − 2x) + (2 − 2x) + (5 + 4x) = 9"
  (x terms strike out); "≤ 3·3·3 = 27 at x = −1/2"; answer "√27 = 3√3" (chime at end). Figure bug at (−0.5, 0.866).
- **recap** (chapter Recap): two rule cards: "Every distance → one letter x" and "Balance factors → biggest product".
  L3: <SignOff start={at(scene, 2, 0.1)} text="Keep that pencil moving!" />.

## Thumb (lib/Thumb.tsx ThumbFrame)
Chip "AMC 10 Practice". Hook (96 px, "8" in red #ef4343): "Think It's 8?" (shares no word with the title).
Figure: big unit circle with the bug on it at angle 115° and the two distance segments to points 1 (green) and −2 (purple),
plus "|z³ + 3z² − 4|" in KaTeX above the circle. No answer, no choice row.

## Title choice
Title: "|z| = 1: How Big Can z³+3z²−4 Get? | AMC 10 Complex Numbers" (59 chars) + thumb "Think It's 8?".
Considered: "Triangle Inequality Says 8. Wrong!" / "Bug on a Circle: Max of |z³+3z²−4|" / "Is the Max Really 8?" /
"Unit Circle Max: One Root Cracks It". Chosen because it carries the searchable problem itself (|z| = 1, the cubic) and
lets the thumb carry the trap; the triangle-inequality runner-up spent the title on the trap and lacked the problem words.
