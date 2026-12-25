# Builder brief: 2026-12-25-center-one-third-up

Question `amc_practice_amc10_geometry_template:c1-350` (AMC 10, level 4).
Prompt: In triangle ABC, AB = 13, BC = 14, and CA = 15. The bisector of angle A meets BC at D, and I is the incenter. What is ID?
Choices: A √65/3, B √65/2, C √65, D 3√65/2, E 2√65. Answer **√65/2, choice B** (index 1).
Core trick: the incenter splits bisector AD in the ratio (AB + AC) : BC = 2 : 1, so ID = AD/3 (or: tiny right triangle from I to the touch point, legs 4 and 1/2).
Variant: AB = 12, BC = 9, CA = 15 → share 9/36 = 1/4, AD = 4√10, **ID = √10**. The share changes on purpose, so "always one third" fails. `verify.py` asserts every number below.
Hook pattern: **guess first** (as assigned): "How many times longer is the top piece?" Paid off (twice) in `sol1-share` line 6.
Sign-off: `<SignOff text="Keep exploring!" />`.

Title: "13-14-15 Triangle: Where's the Incenter? | AMC 10 Geometry" (58). **Thumb hook: "Not Halfway!"**
Pairs considered (title hook → thumb hook):
1. "13-14-15 Triangle: Where's the Incenter?" → "Not Halfway!" (chosen)
2. "How Low Does the Incenter Sit?" → "Twice? Three Times?"
3. "Think ID Is √65? Check Which Piece!" → "Wrong Piece!"
4. "Incenter on the Bisector: Find ID" → "Guess the Split"
5. "One Bisector, Two Pieces: How Long?" → "Top or Bottom?"
Why 1 beats 2: it carries both things people search for ("13-14-15 triangle", "incenter"), and the thumb adds a true claim the title leaves open.

**Related videos, don't copy their scenes:** `2026-11-12-angle-bisector-theorem` (formula), `2026-12-25-bisector-to-the-circle`, `2026-12-01-touch-point-triangle` (same triangle, other question).

## Figures (maths coordinates, y up, true to scale)
- **Main**: B(0, 0), C(14, 0), A(5, 12), D(6.5, 0), I(6, 4), H(5, 0), T(6, 0). Incircle: center I, radius 4. About 55 px per unit (770 × 660 px), left side; equation panel right.
  Touch points on the other sides: on BA at (30/13, 72/13) ≈ (2.308, 5.538), on CA at (9.2, 6.4).
- AD leans only slightly (1.5 across, 12 down). That is the true shape: don't exaggerate it, and don't let it look vertical (in Solution 1 the dashed height AH next to it shows the lean).
- **H, T and D are crowded** (x = 5, 6, 6.5). H (and AH) is drawn only in `sol1-foot` … `sol1-length`; T only in `sol2-*`. Never both.
  Zoom insets, each with its frame marked on the main figure:
  - `sol1-length`: triangle A H D is tall and thin, so show it as a separate panel sketch tagged "not to scale", legs 12 and 3/2.
  - `sol2-*`: true-scale zoom on x 5..7.5, y -0.5..4.5 (about 130 px per unit): I(6, 4), T(6, 0), D(6.5, 0), right-angle mark at T.
- **Variant**: B(0, 0), C(9, 0), A(0, 12), D(4, 0), I(3, 3), incircle radius 3. About 55 px per unit.
- Label slots: A above, B left, C right, D below BC (slightly right), I to the right of its point, H below (slightly left), T below in the inset.
  13 outside AB, 15 outside CA, 14 on a dimension bracket below BC, under the letters.

Colours: top piece AI purple `#7b61ff`, bottom piece ID green `#0cc281`; the three area pieces in three light fills (BIC green tint); circle orange thin line; traps red `#ef4343`; correct answer `#21c45d`.

## Global rules
- Before `sol1-share` line 3 show no 1/3, 2 : 1, "twice" or tick marks on AD. The intro shows only "× ?" beside the top piece.
- Before `sol1-length` line 4, √65/2 appears only in the choice row, with no highlight.
- AD's length shows "?" until `sol1-length` line 3. BD shows "?" until `sol1-d` line 4 (6.5 or 6½ nowhere earlier). The height 12 appears first in `sol1-foot` line 1.
- The radius shows "r" until `sol2-radius` line 5 (4 nowhere earlier as a length); TD shows "?" until `sol2-touch` line 3.
- At the start of `sol2-radius`, fade ID's value, the 1/3 and AD's value from the figure. ID returns to "?".
- "Shares" means parts of AREA in `sol1-share` (42) and parts of area, then of BC, in `sol1-d` (28). Clear the 42 row before the 28 row, and tag each row with what is shared.
- In the variant, show none of 36, 1/4, 4, 160, 4√10, √10 before their `variant-a` line.
- Every spoken number is on screen at that moment, KaTeX with `\dfrac`, ≥ 48 px. Rows end before x ≈ 1880; stage above y ≈ 860.
- Line indices below count from 0.

## Scenes
1. **intro**. Main figure from frame 0 (triangle, circle, AD, I; letters, no numbers). Line 0: I pulses, the two pieces take their colours. Line 1: top piece glows, "× ?" beside it.
2. **question**. Full question card up from line 0, with the figure. Line 1: 13, 14, 15 pop on their words. Line 2: AD draws, D, I pulse; ID glows with "ID = ?". Lines 3–4: choice row A √65/3, B √65/2, C √65, D 3√65/2, E 2√65 on the words.
3. **asked**. Line 0: equal arcs at A on both sides of AD. Line 1: the circle draws, three touch points pulse, I glows as its center on AD. Line 2: ID thick green, AI faded.
4. **try1**. Pause card, hold 5, `<Countdown seconds={5}>`; figure with 13, 14, 15 and the choices stay visible.
5. **sol1-share** ("Solution 1: count the shares"). Line 0: IA, IB, IC cut the triangle into three fills (hide ID). Line 1: three radii with right-angle marks, each labelled r.
   Line 2: a bar of equal cells: 13, 14 and 15 cells in the three fills, each fill's base side glowing in turn. Line 3: `13 + 14 + 15 = 42`, then `\dfrac{14}{42} = \dfrac13`; piece BIC glows.
   Line 4: base BC glows once for BIC and once for ABC; dashed horizontal lines at the height of I and at the height of A, `height of I = 1/3 of the height of A` (don't print 4 or 12).
   Line 5: a dot walks from D up to I and stops at the lower dashed line; a third dashed line at two thirds of the height, so the three equal steps along DA can be seen.
   Line 6: `ID = \dfrac13 AD`; three equal ticks on AD, one green and two purple; "× ?" becomes "× 2".
6. **sol1-foot**. Remove the fills and the circle. Line 0: AD labelled "?"; dashed AH draws, right-angle mark, letter H. Line 1: triangle ABH shaded, 5, 12, 13; then ACH shaded, 9, 12, 15. Line 2: `5 + 9 = 14` on BC; 12 on AH glows.
7. **sol1-d**. AH fades to a thin line. Line 0: two equal perpendiculars from D to AB and to AC, right-angle marks and equal ticks (feet at (0.962, 2.308) and (11.3, 3.6); length 6, don't print it).
   Line 1: shade ABD (13 shares) and ACD (15 shares); show `area = \tfrac12 \cdot side \cdot same distance`. Line 2: the perpendiculars fade, the shared height AH glows; the 13 and 15 shares slide down onto BD and DC.
   Line 3: `13 + 15 = 28`, `\dfrac{14}{28} = \dfrac12`. Line 4: `BD = 13 \cdot \dfrac12 = \dfrac{13}{2} = 6\tfrac12`.
8. **sol1-length**. Line 0: `HD = 6\tfrac12 - 5 = 1\tfrac12 = \dfrac32`; sketch of AHD with legs 12 and 3/2. Line 1: `AD^2 = 12^2 + (\tfrac32)^2 = 144 + \dfrac94`.
   Line 2: `= \dfrac{576}{4} + \dfrac94 = \dfrac{585}{4}`, `585 = 9 \cdot 65`. Line 3: `AD = \dfrac{\sqrt{9 \cdot 65}}{2} = \dfrac{3\sqrt{65}}{2}`.
   Line 4: `ID = \dfrac13 \cdot \dfrac{3\sqrt{65}}{2} = \dfrac{\sqrt{65}}{2}`; Answer badge, choice B green. Chime at the END of the line.
9. **sol2-radius** ("Solution 2: one tiny triangle"). Line 0: main figure with the circle; AI fades back, tag "no AD needed". Line 1: T and IT draw, right-angle mark. Line 2: zoom inset with triangle ITD, legs "r" and "?".
   Line 3: whole triangle shaded, height 12 dashed beside the figure at x = -1.2 (so H isn't needed; drop faint guide lines to it); `\dfrac{14 \cdot 12}{2} = 84`.
   Line 4: the three pieces shaded, r on each; `\dfrac{42 \cdot r}{2} = 21r`. Line 5: `21r = 84`, `r = 4`; 4 on IT.
10. **sol2-touch**. Line 0: all three touch points; x on both paths at B, y on both at C, z on both at A, one colour per letter. Line 1: AB and BC glow; `(x + z) + (x + y) = 13 + 14`, `2x + y + z = 27`.
    Line 2: CA glows; `y + z = 15`, `2x = 27 - 15 = 12`, `x = 6`; 6 on BT. Line 3: small reminder `BD = 6\tfrac12`; `TD = 6\tfrac12 - 6 = \dfrac12`; inset leg becomes 1/2.
    Line 4: `ID^2 = 4^2 + (\tfrac12)^2 = 16 + \dfrac14 = \dfrac{65}{4}`. Line 5: `ID = \dfrac{\sqrt{65}}{2}`; Answer badge (chime at the end). Line 6: side note "Friendly radius? Use the touch point."
11. **traps** ("Common traps"). Left: main figure with AD in three equal parts. One red card per choice: D `AD = \dfrac{3\sqrt{65}}{2}` (whole line glows); C `AI = \sqrt{65}` (top piece glows);
    A `\dfrac13 \cdot AI = \dfrac{\sqrt{65}}{3}` with a green row `\dfrac13 \cdot AD` under it; E `\sqrt{65} > \sqrt{64} = 8`, so `2\sqrt{65} > 16 > 15`, a 2√65 bar next to side CA (it is longer).
12. **variant-q** ("Your turn: a variant"). Variant figure with circle. Line 0: 12, 9, 15 on their words (no right-angle mark). Line 1: AD, D, I; ID glows "?".
13. **try2**. Pause card, hold 5, `<Countdown seconds={5}>`, variant figure still visible.
14. **variant-a**. Line 0: `12 + 9 + 15 = 36`, `\dfrac{9}{36} = \dfrac14`, "1/3" struck out in red; four equal ticks on AD, one green. Line 1: `9^2 + 12^2 = 15^2` (81 + 144 = 225), right-angle mark at B.
    Line 2: `12 + 15 = 27` shares on BC, `\dfrac{9}{27} = \dfrac13`, `BD = 12 \cdot \dfrac13 = 4`. Line 3: triangle ABD shaded; `AD^2 = 12^2 + 4^2 = 144 + 16 = 160 = 16 \cdot 10`.
    Line 4: `AD = 4\sqrt{10}`, `ID = \dfrac14 \cdot 4\sqrt{10} = \sqrt{10}`; Answer badge (chime at the end).
15. **recap** ("Recap"). Main figure with the green and purple pieces. Line 0: `\dfrac{ID}{AD} = \dfrac{BC}{AB + BC + CA}`, bottom side BC glows, then the perimeter. Line 1: `\dfrac{14}{42} = \dfrac13`; three ticks on AD. Line 2: `<SignOff start={at(scene, 2, 0.1)} … />`.

## Thumb (`<slug>-thumb`, ThumbFrame)
Chip "AMC 10 Practice", hook **"Not Halfway!"** at 96 px ("Halfway!" in red). Figure, big: the main triangle with 13, 14, 15, the orange circle, AD with the purple and green pieces, dot I, and a large "?" beside ID.
No ticks, no 1/3, no 4, no 6½, no √65, no choices, no captions.

## Description
Replace the line "CHAPTERS" in `videos/2026-12-25-center-one-third-up/meta.json` with the chapter lines from tts.py.
