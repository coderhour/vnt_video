# Build brief: 2026-12-24-edges-76-inside-13

Answer **192** (index 2, third choice). Variant (11, 68) answer **168**.
NEAR, nothing to reuse (the hints are a drilled cube and a fence).

Question `amc_practice_amc8_geometry_template:c1-492` (level 4). `narration.json` and `verify.py` are the contract.

Bank prompt (verbatim): "The straight line through the inside of a box from one corner to the opposite corner is \(13\) long. The \(12\) edges of the box have a total length of \(76\). What is the surface area of the box?"
Choices in order: \(96\), \(169\), \(192\), \(361\), \(384\)

## Global rules
- 1920×1080, stage above y ≈ 860. px coordinates, y down. Lines below are 1-based within each scene (`at()` is 0-indexed).
- question: full prompt card and the five choice chips on screen by ~8 s; each chip pulses as it is said.
- Pause scenes (hold 5): `<PauseCard>` / `<Countdown seconds={5}>`, question (or variant card) still visible, calm.
- Show only the numbers a line says. Numbers ≥ 48 px, KaTeX rows ≥ 56 px, `\dfrac`. Traps red `#ef4343`, right `#21c45d`, primary `#0cc281`, secondary `#7b61ff`.
- Answer reveals: chime at the end of the line; the one strong motion beat. Last recap line: `<SignOff start={at(scene, 2, 0.1)} …>`.

## Not on screen before
- 19: sol1-clues L2. 361 or 169 as a computed value: sol1-square / sol1-clues L4 (the choice chips are fine). The big square: sol1-square L1.
- 192 as a result: sol1-answer L3. Edges 3, 4, 12: sol2 (12 at L3, 3 and 4 at L5). Variant 17, 168, edges 2, 6, 9: variant-answer only.

## Shared figure: the box (OFF-scale, asserted in verify.py)
From the front top right corner T = (1240, 420): a = (120, −90) (depth), b = (−600, 0), c = (0, 160). Inside line (purple, dashed) from T+b+c to T+a.
The three visible faces get three colors, reused for the rectangles of the big square: ab teal, ac amber, bc purple.

## Scenes
- intro: the box, inside line draws, then the 12 edges light one after another; "surface = ?". No numbers but 12.
- question: L2–L3 line lights corner to corner, label 13. L4 all 12 edges pulse, tag "12 edges: 76 in total", then the faces tint. L5 chips.
- asked: L1 box opens briefly into six faces. L2 labels a, b, c on three edges.
- sol1-clues: L1 edges recolor in three groups of four; L2 row a + b + c = 76/4 = 19. L3 bottom-face diagonal, then the vertical edge, then the inside line. L4 row a² + b² + c² = 13² = 169.
- sol1-square: L1 square 620 × 620 at left, side split a, b, c, label 19 (draw a : b : c = 3 : 4 : 5, not the real 3 : 4 : 12). L2 "19 × 19 = 361". L3 cut lines, nine pieces. L4 the three diagonal squares go grey: a², b², c², "169". L5 the six rectangles color in pairs. L6 they fly onto the six faces of the box (key beat).
- sol1-answer: L1 361 − 169; L2 "surface ="; L3 **192**, chip ✓.
- sol2: L2 rows sum 19, squares 169. L3 "each edge < 13", try 12. L4 144; left over 7 and 25. L5 3 and 4: 9 + 16 = 25. L6 true box 3 × 4 × 12, faces 12, 36, 48. L7 96, ×2 = 192. L8 the 361 − 169 row returns beside the box, "same clues, same surface". L9 "when to pick" card.
- traps: L1 **96** three faces lit, three grey. L2 **169** only the three squares lit. L3 **361** whole square lit. L4 **384** every face with a "×2" ghost.
- variant: generic box, labels 11 and "12 edges: 68".
- variant-answer: L1 17; L2 289 and 121; L3 squares fade out; L4 **168**; L5 box 2 × 6 × 9.
- recap: L1 the nine-piece square; L2 six rectangles ↔ six faces; L3 sign-off "Happy solving!".

## Traps in one line
96 = one of each face; 169 = 13²; 361 = 19², squares not removed; 384 = doubled twice.

## Thumb
Hook "Wrap This Box?" (red "Box?"). Figure: generic box, inside line labelled 13, tag "edges: 76". No big square, no a, b, c lengths, no 19.
