# 2026-12-24-seven-more-eight-more (amc_practice_amc8_mock_test_template:c2-482)
Answer **34**, choice C (index 2). Variant (length 17 more, diagonal 18 more: 7, 24, 25) answer **62**.
Parent: none (nearest 2026-12-15-swap-arcs-radius is another topic, NEAR). All scenes new. No bank figure.
Prompt: "A rectangle's length is \(7\) more than its width, and its diagonal is \(8\) more than its width. What is the perimeter of the rectangle?"
Choices: (A) 17 (B) 30 (C) 34 (D) 60 (E) 68

## Global
- Line numbers are 0-based inside each scene. Colours: main shape #0cc281, second colour #7b61ff, traps #ef4343, correct #21c45d. Numbers ≥ 48 px.
- Prompt card and all five choices up by about 8 s. Shown == said. One equation per row. "Not to scale" tag on every pre-pause figure.
- Label every spoken result and keep it up ≥ 2 s. try1 / try2: `<Countdown seconds={5}>` with the question card (try2: variant card, no choices).

## Figure
- Pre-pause (intro to try1, Thumb): rectangle OFF-scale, 640 × 440 px, with its diagonal. Labels in words: "width" (left), "width + 7" (bottom), "width + 8" (diagonal).
  With "7 more" or "8 more" as a ruler the perimeter reads about 76 or 51, never nearest 34 (asserted).
- True shape only from sol1-answer:0: 5 by 12 at 60 px/unit = 720 long × 300 tall, diagonal 13.
## Scenes
- intro:0 rectangle outline with two "clue" tags still blank. question:1 "+ 7" on the length; :2 the diagonal draws, "+ 8"; :3 "perimeter = ?"; :4 chips pulse.
- asked:0 three bars, width / width + 7 / width + 8, lined up at the left; :1 diagonal flashes, then the outside path.
- sol1-setup:0 labels w, w + 7, w + 8; :1 one right triangle fills, right-angle mark; :2 w² + (w + 7)² = (w + 8)²; :3 w² = (w + 8)² − (w + 7)².
- sol1-gap:0 a square of side w + 7 grows by 1; :1 the two strips, each 1 wide: one w + 7 long, one w + 8 long; :2 (w + 7) + (w + 8) = 2w + 15.
- sol1-solve:0 w² = 2w + 15, then w² − 2w = 15; :1 w × (w − 2) = 15 (a w by w square loses 2 columns); :2 5 × 3 = 15, w = 5; :3 arrows "bigger w: more than 15", "smaller w: less than 15".
- sol1-answer:0 5, 12, 13 on the true figure; :1 25 + 144 = 169 = 13²; :2 5 + 12 = 17, 17 × 2 = ?; :3 reveal 34, chip C green.
- sol2:0 title "famous right triangles"; :1 triangle 3, 4, 5, gap 1 ✗; :2 triangle 5, 12, 13, gaps 7 ✓ and 8 ✓; :3 (5 + 12) × 2 = ?; :4 34; :5 text card.
- traps:0 A half path 17; :1 B triangle path 5 + 12 + 13 = 30; :2 the diagonal turns red; :3 D 5 × 12 = 60, inside filled; :4 E 34 × 2 = 68 ✗.
- variant:0/1 off-scale rectangle, "width + 17", "width + 18". variant-answer:0 w² = (w + 17) + (w + 18); :1 w² = 2w + 35, w × (w − 2) = 35; :2 7 × 5 = 35, sides 7 and 24; :3 31 × 2 = ?; :4 reveal 62.
- recap:0 w² + (w + 7)² = (w + 8)²; :1 `<SignOff text="Keep hunting for rectangles!" />`.
## Not on screen before
Letter w and any equation: sol1-setup:0. 5: sol1-solve:2. 12 and 13: sol1-answer:0. 34: sol1-answer:3 (the choices row excepted). 7 and 24 as sides: variant-answer:2. 62: variant-answer:4.
## Traps
A 17 half the perimeter. B 30 the triangle's perimeter. D 60 area. E 68 doubled twice.
## Thumb
Chip "AMC 8 Practice", hook **"How Wide Is It?"**, off-scale rectangle with its diagonal, tags "+7" and "+8", "?" on the width. No side lengths, no 34.
