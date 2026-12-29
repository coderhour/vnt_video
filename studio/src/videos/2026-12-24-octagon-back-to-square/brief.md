# Brief: 2026-12-24-octagon-back-to-square (Composition built)
Question `amc_practice_amc8_geometry_template:c1-516` (Level 4). Answer **4 + 4√2** (choice B, index 1). Variant (octagon side 6) answer **6 + 6√2**.
Prompt (verbatim): "A regular octagon with side length \(4\) is made by cutting four equal triangles off the corners of a square, as shown. What is the side length of the square?"
Choices: A 4 + 2√2, B 4 + 4√2, C 8 + 2√2, D 8 + 4√2, E 4 + 8√2.
Relation: NEAR (no parent scenes to copy; nearest is `2026-11-18-octagon-from-square`: square given, area wanted. Its slide-the-corners animation fits sol2, with side 4 in place of t). Lines are 1-based per scene. Text >= 48 px, KaTeX >= 56 px, stage y < 860.
Every number spoken is on screen at that moment, and nothing else. Badge "AMC 8-style · Level 4". Traps in red #ef4343, correct in green #0cc281.

Colours: legs amber #f59f0a, octagon side violet #7b61ff, slid square green #0cc281.

## Figures
- **Figure Q, OFF-scale** (intro, question, asked, try1, variant, try2, Thumb): square 560 px, x 280-840, y 220-780; straight octagon sides 200 px, legs 180 px (slanted cuts 254.6 px).
  Label "4" (variant "6") only on the right straight side. With it as a ruler the square looks like 11.2, nearest C (verify.py). Slanted cuts get tick marks, no number.
- **Figure S, true scale**, same square: legs 164 px, straight sides 232 px, slanted cuts 232 px. Morph Q to S at sol1-parts L1.
- **Slid square** (sol2): the four corner triangles move, without turning, until their right angles meet at the center (560,500). Side 232 px; its sides are slanted
  (it stands on a corner), corners (560,336) (724,500) (560,664) (396,500), so its diagonals are level and upright, two legs (328 px) long. It lies inside the octagon.

## Never before it is spoken
Leg labels, x, 2√2 except in choices A and C, 4 + 4√2 except as choice B (sol1-answer L2), a tick on B (L3), the slid square (sol2). In the variant: 3√2 before L2, 6 + 6√2 before L4.

## Scenes
- **intro** L1: a full square; four corners snip off along dashed lines. **question** L2-3: the cuts, then the label 4. L4: a "?" along the square's bottom side. L5-6: choices A-C, then D-E pulse.
- **asked** L1: equal tick marks on eight sides. L2: a slanted cut and a straight side glow, then the whole bottom side. **try1**: pause card, countdown 5.
- **sol1-parts** L1: morph to S; the bottom side splits into amber, violet, amber. L2: 4 on the violet part, legs named. L3: right angle mark, then each other angle as "straight line - octagon corner". L4: equal arcs, x on both legs.
- **sol1-leg** L1 "x² + x² = 4² = 16". L2 "2x² = 16", "x² = 8". L3 "√8 = √4 x √2", "x = 2√2".
- **sol1-answer** L1 "2√2 + 4 + 2√2" under the bottom side. L2 "4 + 4√2", chime. L3 tick on B. L4 "√2 < 1½", "side < 4 + 6 = 10".
- **sol2** L1-2: the slide, side 4. L3: its level diagonal glows, amber, "leg + leg". L4 "4√2". L5 "4 + 4√2". L6 pill "need both legs together".
- **variant**: Figure Q with 6. **try2**: same, countdown 5.
- **variant-answer**: Figure S with 6. L1 "x² + x² = 36", "x² = 18". L2 "√18 = √9 x √2 = 3√2". L3 "3√2 + 6 + 3√2". L4 "6 + 6√2", chime.
- **recap** L1 leg, side, leg along the bottom. L2 "2 legs = side x √2". L3 SignOff "Bye for now!".

## Traps (one card per choice, small Figure S)
- A (L1; bank note): one leg missing at the right end. E (L2-3; bank note): leg "4 x √2 = 4√2", longer than the slanted 4, impossible; "4 / √2 = 2√2".
- C (L4): legs 4 and 2√2: "4 + 4 + 2√2". D (L5): "4 + 4 + 2√2 + 2√2", the second 4 crossed out.

## Thumb
Hook "Undo the Cuts" + Figure Q with the label 4 and the four corners dashed. No leg labels, no √2.

## As built
- Figure scale: question/asked/variant use the left figure at x 100-660 (card x 790); try1/try2 a 0.6-scale figure with the card at x 520 and the countdown at x 1600. "Not drawn to scale" note under every off-scale figure.
- Question and solution figures sit at y 170-730. Leg / side labels (and x) are UNDER the bottom side, each below its own bracket; the green "?" is under the green line of the whole square side.
  sol1-answer shows the sum as a row on the right. The answer pill appears when "four plus four root two" starts, the chime at the line end.
- Size check: "√2 < 1½", "4√2 < 4 × 1½ = 6", "side < 4 + 6 = 10". Traps: A bracket with the missing right leg dashed red; E strikes "leg = 4 × √2", C "leg = 4", D the second 4.
