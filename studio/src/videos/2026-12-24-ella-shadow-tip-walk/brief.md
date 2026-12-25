# Build brief: 2026-12-24-ella-shadow-tip-walk
Answer **8** = choice C (index 2). Variant **12 feet**. Question `amc_practice_amc8_mock_test_template:c2-934`, level 4.
Parent (NEAR): `2026-11-18-lamp-shadow-walk` (reuse its lamp, walker, ray and shadow drawing; all numbers are new).
Prompt: "A lamp sits on top of a post \(4.8\) m tall. Ella is \(1.2\) m tall. On flat ground, she walks \(6\) m in a straight line directly away from the post. How many meters does the tip of her shadow move?"
Choices: A 2, B 6, C 8, D 9, E 24.

## Figure before the pause: OFF-scale (checked in verify.py)
Night street, flat ground. Post 480 px, Ella 200 px, walk arrow 300 px labelled 6 m, first position 200 px from the post.
The shadow and tip dot obey the drawn ray, so the tip slides about 514 px; measured against the 6 m arrow that is about 10.3 m, nearest choice 9, not 8.
Labels: 4.8 m, 1.2 m, 6 m. No length on the shadow or the tip's slide, and no starting distance.

## Rules
Captions use digits. Line numbers are 1-based inside each scene. Numbers >= 48 px. Big triangle violet #7b61ff, Ella's triangle green #0cc281, tip dot red.
Not before sol1-walk L3: 8 as the tip's move (the choice row is fine). Not before sol1-parts: equal parts on the ground, "4 times".
Not before sol1-walk L1: +2 per part. Not before variant-answer: six parts, 2; 12 not before its L5.

## Scenes
- intro: Ella walks, her shadow follows, the tip dot pulses.
- question: L2 post 4.8 m, lamp on. L3 Ella 1.2 m, walk arrow 6 m. L4 tip dot pulses with "?". L5 choice row.
- asked: L1 ray from the lamp past her head to the tip dot. L2 "start: ?" tag under her first position.
- try1: pause card, question visible.
- sol1-ray: redraw TO SCALE (heights 4.8 and 1.2). L1 ray; L2 big triangle outlined, small one filled; L3 right-angle marks and the shared angle at the tip.
- sol1-parts: L1 four Ella-tall blocks stack up the post, "4 x 1.2 = 4.8". L2 four shadow-long pieces laid from the post to the tip. L3 the ground
  side cut into 4 equal parts, last one "shadow", first three "her distance". L4 she slides to and fro and the four parts stretch, staying equal.
- sol1-walk: L1 the three distance parts get +2 each, "6 / 3 = 2". L2 all four parts get +2, "4 x 2 =". L3 big **8**, "8 m", choice C green (strong beat).
- sol1-check: ground ruler. L1 Ella at 3, parts of 1, tip at 4. L2 Ella at 9, parts of 3, tip at 12, "12 - 4 = 8".
- sol2: L1 flat dashed line from her head to the post. L2 four Ella-tall blocks on the post, the top 3 beside the upper triangle. L3 "1 Ella is 1/3 of 3 Ellas", "shadow = 1/3 of her
  distance". L4 "+6" and "1/3 x 6 = 2". L5 bars "6 + 2 = 8". L6 pill "how much does the shadow grow?".
- traps: letter + value cards in the spoken order B, A, E, E, D.
  B 6: Ella's own walk. A 2: only the shadow's growth. E 24: 6 x 4, but 4 compares ground side to shadow, not to her distance.
  D 9: would need +3 of shadow, it grows 1/3 of 6 = 2.
- variant / try2: new street, off-scale: post 480 px (30 ft), Omar 170 px (5 ft) starting 160 px from the post, walk arrow 240 px (10 ft). No choices.
- variant-answer (to scale): L1 "30 = 6 x 5", ground side in 6 parts. L2 one part "shadow", five "his distance". L3 "10 / 5 = 2". L4 "6 x 2 =". L5 **12 ft**.
- recap: L1 both triangles glow; L2 the ground bar with the shadow part shaded, stretching; L3 SignOff "Enjoy the walk!".

## Thumb
Hook "How Far, Tip?". The off-scale street with the lamp, Ella, a long shadow and a red dot with "?". No 8, no parts, no flat helper line.
