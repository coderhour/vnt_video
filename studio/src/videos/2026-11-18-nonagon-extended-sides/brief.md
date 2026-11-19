# Builder brief: 2026-11-18-nonagon-extended-sides

Question: `amc_practice_amc8_mixed_template:c1-667` (AMC 8-style, difficulty 5). Answer **60°, choice B** (`correct_index` 1).
Verified by `python3 verify.py` (coordinates + every solution number, trap value and the variant).
Hook pattern: guess first ("Guess the angle at P!").

## Base figure (from the bank SVG, viewBox 0 0 260 211; scale it up, keep proportions)

Regular nonagon, vertices (A at bottom-left, going counterclockwise on screen):
A (81.2,176.6), B (131.5,176.6), C (170.0,144.2), D (178.8,94.7), E (153.6,51.2), F (106.4,34.0),
G (59.1,51.2), H (34.0,94.7), I (42.7,144.2). P (226.0,176.6).
Dashed extensions: B→P (horizontal along the bottom) and D→P. Labels as in the bank SVG.
P, B, A are collinear; P, D, E are collinear. C lies INSIDE triangle BPD (shape PBCD caves in at C).

Off-scale note: the figure is a regular polygon, so it cannot be drawn off-scale without being wrong; keep
it accurate. Before the first pause do NOT draw the diagonal BD, triangle BPD, any angle arc or any
number at P, and no 140/40 labels. The variant's 10-gon (before try2) likewise: no angle labels at all.

## Scenes (shown == said; every number listed must be on screen on that line)

**intro** (1 line, 14 words; figure on screen from frame 0, full question text on screen by ~8 s at the
latest, starting with the question scene): figure with the two dashed lines drawing out from B and D to P,
a pulsing "?" at P. Text: "Guess the angle!" No numbers.

**question**: the ENTIRE prompt text + the choice row + the figure appear at the START of this scene
(full question on screen by ~8 s). The lines below only highlight parts; they are not a line-by-line reveal.
1. Prompt text: "ABCDEFGHI is a regular 9-sided polygon." Tick marks on all 9 sides (equal).
2. "Side AB is extended past B, and side ED is extended past D. The two lines meet at P." Highlight AB→P, ED→P.
3. "What is the measure, in degrees, of angle BPD?" + choice row: A 40, B 60, C 80, D 100, E 140.
4. "Hi, I'm Vantee." (shared name clip; no on-screen change needed).

**asked**: chips "9 equal sides", "9 equal angles", "AB and ED stretched → meet at P"; line 2: goal chip
"angle BPD = ?" with the angle at P highlighted (shaded wedge, no number).

**try1** pause 5 s, `<Countdown seconds={5}>`.

**corner** (Solution 1)
1. Corner B shaded with "?". 
2. Diagonals from A to C, D, E, F, G, H (6 lines) → 7 triangles tinted; text "9 − 2 = 7 triangles".
3. "7 × 180° = 1260°".
4. "1260° ÷ 9 = 140°"; label every corner 140° (or at least B, C, D).
5. At B: angle ABC = 140° arc; straight line A–B–P marked "180°".
6. "∠PBC = 180° − 140° = 40°", arc at B between BP and BC labelled 40°.
7. Same at D: arc between DC and DP, "∠CDP = 40°".

**triangle**
1. Draw diagonal BD; tint triangle BCD.
2. Tick marks on CB and CD (equal); label "isosceles".
3. Arc at C "140°" (tag: "a corner of the shape"); "180° − 140° = 40°" (left for the two base angles).
4. "40° ÷ 2 = 20°": arcs ∠CBD = 20°, ∠CDB = 20°.
5. "∠PBD = 40° + 20° = 60°" at B, then "∠PDB = 60°" at D.
6. Tint triangle BPD: "180° − 60° − 60° = 60°" at P.
7. All three 60° labels + "equilateral"; tick marks BP = BD = DP; choice B (60) highlighted green.

**walk** (Solution 2): a small robot/arrow walker on the nonagon.
1. Walker appears at A.
2. Walker goes all the way around; a turn meter fills a full circle "360°".
3. "360° ÷ 9 = 40°" per turn; show the turn at a corner as the angle between "straight ahead" (dashed
   continuation) and the new side (this is the same 40° outside angle as ∠PBC).
4. Walker A→B→C→D→E, a "40°" tag popping at B, C, D; "3 × 40° = 120°". Draw start heading arrow (along AB)
   and end heading arrow (along DE).
5. Shortcut path in a second color: A→B→P (straight), one turn at P, P→D→E.
6. Same start/end heading arrows; "turn at P = 120°".
7. At P: the 120° turn (between ray B→P continued past P and ray P→D) and the corner "180° − 120° = 60°".
8. Card: "Stretched sides? Count the turns between them." (no numbers).

**traps** (choice row on screen, each wrong choice gets a red strike as discussed)
1. A 40: highlight arc ∠PBC = 40° at B (not at P).
2. C 80: "40° + 40° = 80°" with arcs at B and D. Strike C.
3. D 100: walker turns at only two corners; "180° − 2 × 40° = 100°" struck through as a whole (equation AND
   result struck).
4. E 140: tint shape PBCD; "angles add to 360°".
5. Wrong row: "360° − 40° − 40° − 140° = 140°" in red (strike the whole row, result included).
6. Show C caves in: the angle of PBCD at C is the reflex one (the part outside the nonagon's corner):
   "360° − 140° = 220°", reflex arc at C.
7. Right row: "360° − 40° − 40° − 220° = 60°" in green.

**variant** (new figure, regular decagon, accurate, NO angle labels):
A (82.8,181.3), B (129.2,181.3), C (166.7,154.1), D (181.0,110.0), E (166.7,65.9), F (129.2,38.7),
G (82.8,38.7), H (45.3,65.9), I (31.0,110.0), J (45.3,154.1), P (204.2,181.3) (same box as the base figure).
Dashed AB→P past B, ED→P past D.
1. Text "ABCDEFGHIJ is a regular 10-sided polygon."
2. "AB extended past B, ED extended past D, meet at P. ∠BPD = ?"
**try2** pause 5 s, `<Countdown seconds={5}>`. Nothing about 72 / 36 before this point.

**variant-answer**
1. "360° ÷ 10 = 36°" per turn.
2. tags 36° at B, C, D; "3 × 36° = 108°".
3. "180° − 108° = 72°" at P.
4. "180° − 36° = 144°" at a corner (C).
5. Triangle BCD: "(180° − 144°) ÷ 2 = 18°" at B and D.
6. "36° + 18° = 54°" at B and at D; "180° − 54° − 54° = 72°" at P.

**recap**
1. Card: "Walk from one stretched side to the other. Add up the turns."
2. "If the total < 180°: angle = 180° − total." (exactly as said; do not drop the "< 180°" condition)
3. `<SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />`

## Thumb (`lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice"; hook "How Sharp Is P?" (96 px); the nonagon figure big, dashed lines to P, a bold
"?" at P. No numbers, no 60, no "equilateral", no triangle BPD drawn.

## meta.json text
- title: `Two Stretched Sides: How Sharp Is P? | AMC 8 Polygon Angles` (59 chars)
- description:
```
Stretch two sides of a regular nine-sided polygon until they meet. How big is the angle where they cross?
Free AMC 8 skill check: https://vantee.ai/math-coach

AMC 8 practice problem on the angles of a regular polygon (nonagon), solved with interior and exterior angles, an isosceles triangle, and by adding up turns as you walk the sides. (Level 5 of 5)
Find each corner of a 9-sided shape, then see two ways to get the angle at P.
We also cover four common traps, including a shape that caves in, and a 10-sided variant for you to try.

<chapter lines from tts.py>
```
- pinned_comment: `In a regular 9-sided polygon ABCDEFGHI, sides AB and ED are stretched until they meet at P. What is angle BPD? Comment your answer before you watch the solution!`
- question_id: `amc_practice_amc8_mixed_template:c1-667`
