# Builder brief: 2026-12-24-cylinder-in-cone

Question `amc_practice_amc10_geometry_template:c2-010` (AMC 10, level 4). Cone R = 9, H = 12, coaxial cylinder inside with its top circle
on the slant; largest volume. Answer **144π, choice D** (index 3), at r = 6, h = 4. Variant: R = 6, H = 9 → **48π** (r = 4, h = 3).
`verify.py` asserts every number below. Hook pattern: **which is bigger / guess first** (r = 3, h = 8 vs r = 8, h = 4/3;
the short wide one wins, 256π/3 > 72π, resolved in sol1-table line 3).
Sign-off: `<SignOff text="Now go try the variant again without me!" />`.
Closest existing video: `2026-12-01-biggest-cone-in-sphere` (also halves a square for AM-GM). Not a duplicate: different solid, and similar
triangles instead of Pythagoras. Don't copy its look; the AM-GM scene here is about sharing evenly.

Title: "Largest Cylinder in a Cone: Not Halfway! | AMC 10 Geometry". **Thumb hook: "Tall or Wide?"**
Pairs considered (title hook → thumb hook):
1. Largest Cylinder in a Cone: Not Halfway! → Tall or Wide? (chosen)
2. Biggest Cylinder in a Cone? Not 162π! → Half the Cone?
3. Cylinder Inside a Cone: How Big? → Think It's 108π?
4. Tall or Wide? Best Cylinder in a Cone → Which Holds More?
5. Fit a Can in a Cone: Max Volume → Not Halfway!
1 beat 4 because the search words "largest cylinder in a cone" come first, and the thumb still asks the guess.

## Figures (maths coordinates, y up; stage above y ≈ 860 px)
- **Cross-section (main):** cone triangle A(-9,0) B(9,0) T(0,12); center of base O(0,0). A cylinder of radius r is the rectangle
  (-r,0) (r,0) (r,h) (-r,h) with **h = 4(9 − r)/3**. Drive every cylinder from this one formula, so its top corners always lie on the slant:
  r=3→h=8, r=4→20/3, r=4.5→6, r=5→16/3, r=6→4, r=7→8/3, r=8→4/3.
  Same x and y scale always (the slant is 53.13° from the base; it is not an equilateral triangle, don't stretch it to look like one).
- **Right half (sol1):** big right triangle O–B–T (legs 9 and 12). Small triangle P(r,0)–B(9,0)–Q(r,h), right angle at P, shared angle at B.
  **Draw it with r = 5** (h = 16/3): r = 6 would give the answer away and r = 4.5 looks like a midpoint.
- **3D view (intro, question, try1, thumb):** cone = base ellipse (radius 9, squash ≈ 0.28) + two outer slants to the tip, glassy;
  cylinder = two ellipses with the same squash joined by vertical sides, solid fill. Hidden back rims dashed. The top rim must
  visibly touch the slants. In the question scene use r = 5, never r = 6.
- **Variant:** triangle (-6,0) (6,0) (0,9), h = 3(6 − r)/2. Generic drawing r = 3 → h = 4.5; answer r = 4 → h = 3.

Colours: r / width = green `#0cc281`, h / height = purple `#7b61ff`, leftover 9 − r = orange, traps red `#ef4343`, correct `#21c45d`.

## Global rules (never show X before Y)
- No cylinder of radius exactly 6, and no "r = 6" or "h = 4", before sol1-table line 5. No smooth sweep that pauses at 6 earlier.
  In `asked`, step between r = 3, 5 and 8 only, without readouts.
- 144π: only as an un-highlighted choice before sol1-table line 7. The green answer badge + chime only on sol2-max line 4.
- Hook: no volumes and no radii on the two cylinders, only "?". 72π (the tall one's volume) is not linked to it before traps line 1.
- 108 the product (r²(9 − r)) and 108π the wrong choice B are different things: always write the table header `r²(9 − r)`; no π in the table.
- Variant: no r = 4, h = 3 or 48π before their variant-a lines.
- Every spoken number is on screen at that moment (KaTeX, `\dfrac`, ≥ 48 px). Line numbers below count from 0.

## Scenes
1. **intro** (1 line). From frame 0: two equal glass cones side by side, left cylinder r = 3 (tall and thin), right r = 8 (short and wide),
   each with a "?" pill; pulse left on "tall and thin", right on "short and wide". Pill "Which holds more?".
2. **question** (7 lines). The full question card is up from the scene's first frame: text left, 3D figure right (r = 5).
   L0: labels radius 9, height 12 (dashed axis). L1: cylinder rises on the base, shared dashed axis. L2: top rim glows where it meets the slant.
   L3: "largest volume = ?" highlight. L4: chips A 72π, B 108π, C 243π/2. L5: chips D 144π, E 162π. L6: name line, calm.
3. **asked** (2 lines). Cross-section or 3D: L0 step r = 5 → 8 on "wider… shorter", then → 3 on "taller… thinner" (discrete steps along the slant).
   L1: "most volume = ?" pill.
4. **try1** pause, hold 5, `<Countdown seconds={5}>`, question and choices visible.
5. **sol1-slice** (3 lines). L0: a vertical plane through the tip cuts the 3D cone, then cross-fade to the triangle + rectangle (r = 5).
   L1: dim the left half; label r (green, on the base from O to P) and h (purple, side PQ). L2: brace O–B = 9; orange segment P–B labelled `9 − r`.
6. **sol1-similar** (6 lines). L0: shade small triangle P–B–Q orange, outline big O–B–T; pulse the shared corner angle at B in both.
   L1: right-angle marks at P and O; pill "similar". L2: legs 9 and 12, then a little 3-across 4-up step: `12/9 = 4/3`.
   L3: row `h = \dfrac43(9 − r)`. L4: row `V = \pi r^2 h`. L5: the h slot is replaced: `V = \dfrac43\pi \cdot r^2(9 − r)`.
7. **sol1-table** (9 lines). Left: cross-section jumping to each row's cylinder; right: table r | r² | 9 − r | r²(9 − r).
   L0: grey out `\dfrac43\pi` ("fixed"), box `r^2(9 − r)`. L1: row 3: 9 × 6 = 54. L2: row 8: 64 × 1 = 64 (leave gaps for rows 4–7).
   L3: the hook's two cylinders with 54 < 64, tick on the short wide one. L4: row 4: 16 × 5 = 80. Then, at about half of L4, row 5: 25 × 4 = 100.
   L5: row 6: 36 × 3 = 108. L6: row 7: 49 × 2 = 98, down arrow. L7: highlight row 6; `\dfrac43 \cdot 108 = 144`.
   L8: `144π ?` with a question mark (not the final badge); "?" dots between rows 5, 6 and 7.
8. **sol2-idea** (7 lines). L0: bars 2 and 4. L1: the extra 1 slides over: 3 and 3; `2 + 4 = 3 + 3 = 6`, `2·4 = 8 → 3·3 = 9`.
   L2: rule card "Fixed sum → biggest product when all parts are equal" (positive numbers). L3: label AM-GM on the card.
   L4: `r · r · (9 − r)`, then `r + r + (9 − r) = 9 + r` with red "not fixed". L5: each r block splits into r/2 + r/2: write clearly that
   the new product is `\dfrac r2 \cdot \dfrac r2 \cdot (9 − r)` (one half from each r; the two factors ½ are what L2 of sol2-max pays back).
   L6: `\dfrac r2 + \dfrac r2 + (9 − r) = 9`, r and −r cancel; a bar of fixed length 9 cut into three parts.
9. **sol2-max** (6 lines). L0: the length-9 bar settles into 3 | 3 | 3; `3 \cdot 3 \cdot 3 = 27`; row `\dfrac r2 \cdot \dfrac r2 \cdot (9 − r) \le 27`.
   L1: `r = 6: \dfrac62 = 3, 9 − 6 = 3` ✓. L2: `\dfrac r2 \cdot \dfrac r2 = \dfrac{r^2}{4}`, then "× 4" on both sides.
   L3: `r^2(9 − r) \le 4 \cdot 27 = 108`. L4: `V = \dfrac43\pi \cdot 108 = 144\pi`, choice D green, chime at the END of the line,
   3D cone with the r = 6, h = 4 cylinder beside it. L5: chip "Table: find it. Equal parts: prove it."
10. **traps** (7 lines), one red card per wrong choice with its cross-section:
    - A (L0–1): h = ⅔ · 12 = 8 → r = 3 → `π · 3² · 8 = 72π`. L1 returns the tall thin cylinder from the intro.
    - B (L2–3): L2 `108π = \dfrac13 \cdot \text{cone}`; L3 `\dfrac13 π · 9² · 12 = 324π`, `324π ÷ 3 = 108π < 144π`.
    - C (L4–5): r = 9/2 (show `4\tfrac12 = \dfrac92`), h = 6, `π · \dfrac{81}{4} · 6 = \dfrac{243π}{2}`; L5: `V = π · r · r · h` with "r twice, h once".
    - E (L6): `324π ÷ 2 = 162π`, `162π > 144π` "too big".
11. **variant-q** (1 line): new 3D cone, radius 6, height 9, cylinder r = 3, "largest volume = ?".
12. **try2** pause, hold 5, `<Countdown seconds={5}>`, variant visible.
13. **variant-a** (5 lines). L0: right half with small triangle; `\dfrac96 = \dfrac32`, `h = \dfrac32(6 − r)`. L1: `r^2(6 − r)` → `\dfrac r2, \dfrac r2, 6 − r`.
    L2: bar of length 6 cut into 2 | 2 | 2; `\dfrac r2 = 2 → r = 4`. L3: `h = \dfrac32 \cdot 2 = 3`, then in the same line `π · 4² · 3 = π · 16 · 3 = 48π`, chime at end of line.
    L4: two mini figures: `6 = ⅔ · 9`, `4 = ⅔ · 6` (radius) and `4 = ⅓ · 12`, `3 = ⅓ · 9` (height).
14. **recap** (2 lines). L0: bar in three equal parts + "fixed sum → equal parts → biggest product". L1: `<SignOff start={at(scene, 1, 0.1)} …/>`.

## Thumb (`<slug>-thumb`, ThumbFrame)
Chip "AMC 10 Practice"; hook **"Tall or Wide?"** at 96 px ("Tall" purple, "Wide?" green). Figure: the intro's two glass cones, r = 3 and
r = 8 cylinders in solid colour, big, one "?" between them. No r = 6 cylinder, no numbers, no choices, no captions.
