# Build brief: 2026-12-24-three-face-diagonals

Answer **49** (index 1, second choice). Variant (√17, √65, √80) answer **81**.
NEAR, nothing to reuse (the row's hint, spider-room-path, is an unfolding problem). `2026-12-15-tetrahedron-in-a-box` (AMC 10) uses the same three face-diagonal equations for a volume: look there for a box figure, with other numbers.

Question `amc_practice_amc8_geometry_template:c1-485` (level 4). `narration.json` and `verify.py` are the contract.

Bank prompt (verbatim): "Three faces of a box meet at one corner. The diagonals of these faces have lengths \(\sqrt{13}\), \(\sqrt{40}\) and \(\sqrt{45}\). Let \(d\) be the length of the straight line through the inside from one corner of the box to the opposite corner. What is \(d^2\)?"
Choices in order: \(45\), \(49\), \(58\), \(98\), \(121\)

## Global rules
- 1920×1080, stage above y ≈ 860. px coordinates, y down. Lines below are 1-based within each scene (`at()` is 0-indexed).
- question: full prompt card and the five choice chips on screen by ~8 s; each chip pulses as it is said.
- Pause scenes (hold 5): `<PauseCard>` / `<Countdown seconds={5}>`, question (or variant card) still visible, calm.
- Show only the numbers a line says. Numbers ≥ 48 px, KaTeX rows ≥ 56 px, `\dfrac`. Traps red `#ef4343`, right `#21c45d`, primary `#0cc281`, secondary `#7b61ff`.
- Answer reveals: chime at the end of the line; the one strong motion beat. Last recap line: `<SignOff start={at(scene, 2, 0.1)} …>`.

## Not on screen before
- 98, "÷ 2": sol1-add. 49 as a result (✓, row, chip): sol1-add L5. Edge values 2, 3, 6: sol2 L4–L5. d = 7: sol2 L6.
- d² = a² + b² + c²: sol1-inside L3. Letters a, b, c: sol1-faces L1. 162: variant-answer L1; 81: variant-answer L4.

## Shared figure: the box (OFF-scale, asserted in verify.py)
Shared corner T = front top right, at (1060, 300) for the full-size figure. Edge vectors from T: a = (260, −190) (depth), b = (−420, 0), c = (0, 340).
Front face = b, c; top face = a, b; right face = a, c: all three visible, light tints; hidden edges dashed grey.
Face diagonals: top, from T+a to T+b (√13); right, from T+a to T+c (√40); front, from T+b to T+c (√45). Inside line d (purple, dashed):
from T+b+c (front bottom left) to T+a (back top right). Never draw the true 2 : 3 : 6 box before sol2.

## Scenes
- intro: box with the three face diagonals drawing on, then the line inside with "?". No numbers.
- question: L2 T pulses, three faces tint; L3 labels √13, √40, √45 on their diagonals; L4 line d draws; L5 "d² = ?", chips.
- asked: L1 the 12 edges flash with "?"; L2 "want: d²".
- sol1-faces: L1 labels a, b, c on the edges at T. L2 the top face lifts out flat, right triangle shaded. L3 row a² + b² = 13. L4 rows a² + c² = 40, b² + c² = 45 with their faces lit.
- sol1-inside: L1 the BOTTOM face (equal to the top one) tints; its diagonal from T+b+c to T+a+c, label a² + b². L2 the vertical edge c from T+a+c up to T+a; the right triangle with d as longest side fills. L3 row d² = a² + b² + c².
- sol1-add: L1 the three rows stack and add: total 98. L2 the left side becomes 2a² + 2b² + 2c² (each letter lights in two rows). L3 "÷ 2" on both sides. L4 "d² =" . L5 **49**, chip ✓.
- sol2: L2 rows 45 and 40 subtract, c² cancels: b² − a² = 5. L3 b² + a² = 13 beside it. L4 9 and 4, b = 3, a = 2. L5 c² = 40 − 4 = 36, c = 6. L6 the true box 2 × 3 × 6 (drawn to scale now), 4 + 9 + 36 = 49, d = 7. L7 "when to pick" card.
- traps (chips turn red one by one): L1 **45**: front-face diagonal √45 beside d. L2 the triangle √45, a, d: 45 + 4 = 49. L3–L4 **58**: 13 + 45, edge b lit in both faces, "b² twice, 9 too many". L5 **98**: "forgot to halve". L6 **121**: bar longer than the 98 bar.
- variant: same generic box, labels √17, √65, √80.
- variant-answer: L1 sum 162; L2 ÷ 2; L4 **81**; L5 edges 1, 4, 8 and 1 + 16 + 64 = 81, d = 9.
- recap: L1 three rows with doubled letters; L2 "half the total = d²"; L3 sign-off "See you next time!".

## Traps in one line
45 = longest face diagonal squared; 58 = two faces only; 98 = not halved; 121 = larger even than the doubled total.

## Thumb
Hook "What's Inside?" (red "Inside?"). Figure: the generic box with √13, √40, √45 and a purple inside line marked "?". No 98, no 49, no edge lengths.
