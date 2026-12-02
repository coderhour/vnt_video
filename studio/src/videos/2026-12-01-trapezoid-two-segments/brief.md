# Builder brief: 2026-12-01-trapezoid-two-segments

Question: amc_practice_amc10_geometry_template:c2-053 (AMC 10, level 5). Answer 128 (choice C, index 2). Variant answer 250.
Hook pattern: trap-first (96 = crossing segment x height). Sign-off: "Now go try the variant again without me!"
Title: "Trapezoid 16, 12, Gap 2: Find the Area | AMC 10 Geometry". Thumb hook: "Think It's 96?"
60 lines, "caption_digits": true. verify.py runs and asserts everything below.

## The figure (use in every scene, to scale, no bank SVG)
Maths coords (y up): D(0,0), C(24,0), A(5,8), B(13,8). Short base AB = 8 on TOP, long base DC = 24 at bottom, height 8.
Not isosceles (legs AD and BC differ), diagonals not perpendicular (checked in verify.py).
- Midline (legs' midpoints) at y = 4: from M(2.5,4) to N(18.5,4), length 16. Colour primary green #0cc281.
- P = AC ∩ BD = (9.75, 6). Crossing segment at y = 6: from E(3.75,6) to F(15.75,6), length 12. Colour purple #7b61ff.
  Left piece EP = 6, right piece PF = 6.
- Gap between the two segments: y 4 to 6 = 2 (vertical brace on the right, label "2").
Suggested screen mapping: 45 px/unit, origin D at (120, 780) on screen, screen_y = 780 - 45*y
(D 120,780; C 1200,780; A 345,420; B 705,420; midline y=600; crossing y=510; P 558.75,510). Right panel x > 1260 for equations.
Do NOT label the bases 8/24 or the height 8 until the narration finds them (sol1-bases / sol1-height). Before that, bases are "x" (top) and "y" (bottom), height "h".
Never show 128 before the reveal line.

## Scenes
- intro (1 line): figure from frame 0 with 16 (green) and 12 (purple) labelled, "2" gap brace, "Area = ?". Red trap card "96?" with a red strike on "It's wrong".
- question (6 lines): line 0 name line. Line 1: label A B C D, highlight AB and CD parallel (arrow ticks). Line 2: draw midline, dots at leg midpoints, tick marks for equal halves of each leg, "16". Line 3: draw diagonals AC, BD, dot P; draw crossing segment through P, "12". Line 4: gap brace "2" and "Area = ?". Line 5: choice row (A) 64 (B) 96 (C) 128 (D) 192 (E) 256 (Tex, >= 48 px).
- asked (3 lines): Line 0 pulse the 16 and 12 labels. Line 1 pulse the gap brace 2. Line 2 "bases = ?" "h = ?" question-mark labels on AB, DC and a dashed height.
- try1: pause card, Countdown seconds=5, question+figure visible.
- sol1-midline (4): Line 0 label top base x, bottom base y. Line 1 Tex row \dfrac{x+y}{2}=16. Line 2 row x+y=32. Line 3 row "Area = midline × h = 16·h" (box "need h").
- sol1-cross (8): Line 0 shade triangle APB (small, light green) and CPD (big, light purple). Line 1 row "ratio x : y"; mark AP:PC and BP:PD on the diagonals. Line 2 shade triangle DAB (outline), highlight left piece EP. Line 3 show EP ∥ AB, row \dfrac{DP}{DB}=\dfrac{y}{x+y}. Line 4 row EP=\dfrac{xy}{x+y}. Line 5 outline triangle CAB, highlight PF, row PF=\dfrac{xy}{x+y}. Line 6 row 12=\dfrac{2xy}{x+y}. Line 7 row 12=\dfrac{2xy}{32} -> xy=192.
- sol1-bases (3): list rows: 16·16=256 (red ×, "too big"), 12·20=240 (red ×), 8·24=192 (green ✓). On line 2 label AB = 8, DC = 24 on the figure.
- sol1-height (7): Line 0 "8 : 24 = 1 : 3". Line 1 dashed heights of triangle APB (1 part, from AB down to P) and CPD (3 parts, P down to DC); a 4-part ruler on the right side split into quarters. Line 2 P line at 1/4 mark. Line 3 midline at 2/4 mark. Line 4 brace between them = 1/4 of h. Line 5 row \tfrac14 h = 2 -> h = 8, label height 8. Line 6 row 16 × 8 = 128, answer badge (chime at END of line), answer C.
- sol2 (10): Line 1 animate a horizontal "ruler" (thin orange bar between the legs) sliding down from AB to DC; no numeric readout here (keep the scene about the steady rate; 8 and 24 are already known from sol1 anyway). Line 2 highlight 12 -> 16 with "+4" and gap "2". Line 3 row "grows 2 per unit". Line 4 label h, two half-h braces from midline up to AB and down to DC. Line 5 labels "16 − h" on AB, "16 + h" on DC (each half-h changes length by h). Line 6 row 12=\dfrac{2xy}{x+y}. Line 7 rows \dfrac{2(16-h)(16+h)}{32} then \dfrac{256-h^2}{16}=12 (show both rows: in-between step). Line 8 h^2=64, h=8, 16×8=128. Line 9 small card "bases not nice? use the rate".
- traps (5): red trap cards, each with its product on it:
  - "96 = 12 × 8" (purple crossing segment × height). Line 1: green midline vs purple segment side by side, "midline 16 > 12".
  - "256 = 32 × 8" (x + y = 32, × h, forgot ÷ 2).
  - "192 = 24 × 8" (long base × h) and "= x·y".
  - "64 = 8 × 8" (short base × h).
  Highlight the base used on the figure for each card.
- variant (2): new to-scale trapezoid (NOT the answer's labels): maths coords D(0,0), C(40,0), A(12,10), B(22,10) scaled to fit (e.g. 27 px/unit). Midline at y=5 from x 6 to 31, length 25 (green); P = AC ∩ BD = (17.6, 8); crossing segment at y=8 (1/5 of the height below the top) from x 9.6 to 25.6, length 16 (purple). Gap 3. "Area = ?". Do not label 10, 40 or h yet.
- try2: pause card, Countdown seconds=5.
- variant-answer (5): rows: x+y=50; \dfrac{2xy}{50}=16 -> xy=400 -> 10 and 40 (label bases); "1 : 4" with 5-part ruler, P at 1/5; \tfrac12-\tfrac15=\tfrac{3}{10}, \tfrac{3}{10}h=3, h=10; 25 × 10 = 250 badge (chime at end).
- recap (4): card with the key idea: "Diagonals cut each other in the ratio of the bases" + "Area = midline × height". Line 3: <SignOff start={at(scene,3,0.1)} text="Now go try the variant again without me!" />.

## Thumb (lib/Thumb.tsx ThumbFrame)
Chip "AMC 10 Practice". Hook (96 px, red): "Think It's 96?". Figure big: the main trapezoid with diagonals, green midline labelled 16, purple crossing segment labelled 12, gap brace "2", and "Area?" inside the bottom half. No 128, no bases/height labels, no choice row.
