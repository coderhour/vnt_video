# Build brief: 2026-12-24-ben-shadow-four-to-six
AMC 8-style, `amc_practice_amc8_geometry_template:c1-603` (Level 4). Answer **5** (choice B, index 1). Variant (Mia: 12 ft away, shadow 3 → 7) answer **16**.
NEAR `2026-11-18-lamp-shadow-walk` (asks the lamp's height; here the distance is given and the WALK is asked). Its lamp / person / ray / shadow drawing can be reused with the
coordinates below; change the name, all labels, and drop every "H", "d + 4" and lamp-height label. `2026-11-29-two-lamps-shadows` is not needed.
Prompt (verbatim): "Ben stands on flat ground \(10\) feet from a lamp post, and his shadow is \(4\) feet long. He walks straight away from the post until his shadow is \(6\) feet long. How many feet did he walk?"
Choices: (A) 2, (B) 5, (C) 6, (D) 10, (E) 15.

## Must not be on screen early (lines are 1-based per scene)
- The pair "2 ft shadow ↔ 5 ft distance": not before sol1-ratio L4. 15 as a distance: sol1-find L2. 5 as the walk / ✓ on B: sol1-find L4.
- Variant: "1 ↔ 4" from variant-answer L1, 16 not before L4, 28 not before L5.
- Never label Ben's height or the lamp's height with a number.

## Figure (px, foot of the post = origin, x right, y up)
- OFF-scale (intro … try1): lamp 550 high, Ben 110. Spot 1 x = 400, shadow 100 (tip 500); spot 2 x = 760, shadow 190 (tip 950). Labels 10 (post to spot 1), 4, 6, walk "?".
  Tag "Not drawn to scale". verify.py: rays are straight and every ruler misses 5.
- TRUE (from sol1-shape L1), 48 px = 1 ft: spot 1 x = 480, shadow 192; spot 2 x = 720, shadow 288 (tip 1008). Ben 180 high, lamp 630 high (180 : 450 = 2 : 5).
- Variant OFF-scale: lamp 480, Mia 120; spot 1 x = 360, shadow 120; spot 2 x = 600, shadow 200.
- Lamp and ray amber, Ben and his shadow label green `#0cc281`, distance from the post violet `#7b61ff`, walk arrow dark.

## Scenes
- intro: Ben walks from spot 1 to spot 2, the shadow grows with him, ray attached to his head all the way (shadow = 1/4 of the distance in this drawing).
- question: figure left, card right, choice row by L2. L2 label 10; L3 label 4; L4 he walks, label 6; L5 choices pop, "?" on the walk arrow.
- asked: L1 "?" beside Ben and beside the post, both fade; L2 walk arrow pulses, tag pulses.
- try1: pause card, Countdown 5, question + choices visible.
- sol1-shape: true scale, spot 1 only. L1 ray draws; L2 flat dashed line from his head to the post; L3 low triangle (Ben, shadow) green; L4 high triangle (post part above his head, distance) violet;
  L5 equal angle marks where the ray meets the flat line and the ground.
- sol1-ratio: L1 lock icons on Ben's height and on the post part above his head; L2 "shadow : distance = always the same"; L3 row `4 | 10`; L4 row `2 | 5`.
- sol1-find: ratio blocks: L1 shadow bar 6 = 2 + 2 + 2; L2 distance bar 15 = 5 + 5 + 5; L3 `15 − 10`; L4 **5**, ✓ on B, chime at line end.
- sol2: L2 the extra part of the shadow bar (2) glows; L3 `2 ↔ 5`; L4 the walk arrow gets 5; L5 "Use it when" chip.
- traps: one highlight each on the true figure: A the growth 2, C the shadow 6, D the 10 from the post, E the 15 from the post.
- variant / try2: card + off-scale figure (Mia, other color), no choices.
- variant-answer: `3 ↔ 12`, `1 ↔ 4`; shadow `3 → 7`, `+4`; `4 × 4`; **16**; L5 check `7 × 4 = 28`, `28 − 12 = 16`.
- recap: L1 Ben walks once more with "shadow : distance" fixed; L2 chips "the spot?" / "the walk?"; L3 SignOff "Try it tonight under a street lamp. See you next time!"

## Traps in one line each
A 2: growth of the shadow. C 6: new shadow. D 10: start distance. E 15: end distance.

## Thumb
Chip "AMC 8 Practice", hook **"Growing Shadow?"**: off-scale figure, both spots, labels 4 and 6, "?" on the walk arrow. No 5, no 15.
