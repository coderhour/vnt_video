# Build brief: 2026-12-24-corners-in-steps-of-thirty
AMC 8-style, Level 4, `amc_practice_amc8_mixed_template:c1-680`. Answer **4** (index 1, choice B). Variant answer **5**.
Nearest video: 2026-11-30-angles-under-170 (NEAR: also "all angles different", but here only five sizes exist). Its walking dot, turn arcs and heading dial (sol2 L1-L3) can be reused. Siblings to space apart: 2026-12-24-polygon-unequal-angles, 2026-12-24-ten-sides-sharp-corners.

Prompt (verbatim): "All the interior angles of a convex polygon are whole-number multiples of \(30^\circ\), and no two of its angles are equal. What is the greatest number of sides it can have?"
Choices: A \(3\), B \(4\), C \(5\), D \(6\), E \(12\)

## Global rules
- Line numbers are 1-based in each scene. Shown == said. `caption_digits` is on.
- Colours: interior arcs violet #7b61ff, turn arcs green #0cc281, wrong red #ef4343.
- Choice chips neutral until the reveal; card and chips on screen from question L1. Pause cards: 5 s countdown, question still visible.
- Reveal lines get the one strong motion beat and a chime at the end of the line.

## Figures (screen px, y down, corners in order; measured in verify.py)
- PRE (before the pause): a blunt 7-gon that is NOT a solution (7 is no choice), dashed outline, tag "not the real shape", no angle numbers:
  (827,780) (1100,780) (1254,583) (1222,316) (973,200) (727,299) (666,566)
- ANS (from sol1-total L6): angles 30, 150, 60, 120 in this order: (560,650) (1118,650) (1360,511) (1081,350)
- VAR (from variant-answer L7): angles 20, 160, 100, 120, 140 in this order: (560,621) (1248,621) (1360,581) (1331,416) (1227,379)
- LAP dial: a circle that fills with one wedge per turn, target 360°.

## Scenes
- intro: PRE from frame 0; loose corner pieces 30°, 60°, 90° drift in, then a "?" piece.
- question: card in, PRE shrinks left. L3 mark "multiples of 30°" and "no two equal"; L4 mark "greatest number of sides"; L5 chips pulse.
- asked: L1 dented mini pentagon crossed out, "every angle < 180°". L2 PRE's corners and sides blink in pairs, "corners = sides".
- sol1-turns: L1 a dot walks along PRE to a corner. L2 LAP dial fills to 360°. L3 one corner: turn + interior = 180°. L4 "180 − multiple of 30 = multiple of 30". L5 "0 < turn < 180". L6 five green wedges 30, 60, 90, 120, 150.
- sol1-total: L1 each wedge gets a "once" tag, "at most 5 sides". L2 all five on the dial, sum 450, overflow "+90" red. L3 "5 sides ✗", the 90 wedge lifts out. L4 "30 + 60 + 120 + 150 = 360", dial exactly full. L5 empty box. L6 REVEAL "4 sides", badge B, then ANS fades in.
- sol2: L2 violet corner pieces 30, 60, 90, 120, 150, "5 sizes". L3 six slots, the sixth would repeat, red. L4 a pentagon cut into 3 triangles, 3 × 180 = 540. L5 "450 < 540" ✗. L6 a four-sided shape cut into 2 triangles, 360; the 90 piece greys out, ANS with its four angles ✓. L7 pill "short list of angles".
- traps: L1 (C) five sizes ticked, "total 450, never checked". L2 (D) a sixth piece 180° lies flat, red. L3 (E) twelve 30° wedges fill the dial; regular 12-gon, all angles marked equal, red. L4 (A) the 30-60-90 triangle. L5 triangle ✓, ANS ✓ with one more side.
- variant: PRE again, "multiples of 20°", "no two equal". try2: pause.
- variant-answer: L1 "180 = 9 × 20", empty dial, wedges in steps of 20. L2 20 + 40 + 60 + 80 + 100 + 120 = 420, overflow red. L3 "6 sides ✗". L4 the 120 lifts out: 300, "60 short". L5 the 100 wedge stretches to 160. L6 total 360, empty box. L7 REVEAL "5 sides", VAR fades in.
- recap: L1 the walking dot and the dial; L2 wedge list; L3 ANS, then SignOff "Happy drawing!".

## Traps
- A 3: stopped at the 30-60-90 triangle. C 5: counted the sizes, never checked the total. D 6: let 180 count. E 12: every turn 30, so all angles equal (bank note).

## Not on screen early
- Turns, 360, the dial, or the full list of sizes (120, 150) before sol1-turns. ANS or a count of 4 before sol1-total L6. VAR or a count of 5 for the variant before variant-answer L7; 160 not before L5.

## Thumb
Hook "Never Repeat?"; chip "AMC 8 Practice"; PRE with a big "?" inside and one loose corner piece "30°". No 30-60-90 triangle (choice A), no four-sided shape, no count.
