# Build brief: 2026-12-24-exactly-five-tile-rectangles

Question `amc_practice_amc8_number_theory_template:c1-998` (difficulty 4), badge "AMC 8-style · Level 4". NEAR: no parent scene is reused.
`narration.json` and `verify.py` are the contract. Line numbers (L1…) are 1-based within a scene.
**Answer 36 (Choice C, index 2). Variant answer 12.**
Prompt (verbatim): "Nina can arrange all of her square tiles into exactly \(5\) different solid rectangles. (A \(2 \times 3\) and a \(3 \times 2\) rectangle count as the same.) What is the smallest number of tiles she could have?"
Choices A–E: 24, 30, 36, 48, 60.

## Visual system
Real tile rectangles made of equal squares (teal `#0cc281`, white gaps), label "a × b" with the shorter side first. A counter chip "rectangles: n".
Long rows (1 × 24, 1 × 36…) drawn at a small tile size, always the exact number of tiles.

## Must not be on screen early
- Before the pause: only the 6-tile example (1 × 6, 2 × 3) and the 2 × 3 = 3 × 2 turn. No 6 × 6, no word "square = rectangle", no factor pairs of a choice.
- "36" as a result / ✓ on C: only from sol1-answer L2. In sol1-pairs L6–L7 the choice chip C may be outlined, but head the list "next choice".
- Variant 12: only at variant-answer L4 (L3 shows "? tiles", 1 / 2 / 3 rows with no row lengths).

## Scenes
- intro: a loose pile of tiles (NOT countable, partly off screen) snapping between two rectangle outlines, "exactly 5?".
- question: full prompt + choices from L1. L4: 2 × 3 turns into 3 × 2, "same". 
- asked: L1 a ring shape with a hole, red ✗ "not solid"; L2 6 tiles as 1 × 6 and 2 × 3.
- sol1-pairs: L1 rows × columns = tiles. L3–L4 list for 24: 1×24, 2×12, 3×8, 4×6, counter 4, red. L5 list for 30: 1×30, 2×15, 3×10, 5×6, counter 4, red. L6 build 1×36, 2×18, 3×12, 4×9 and 6×6 one by one; L7 6×6 glows, "5 rows ✗", counter 5, green.
- sol1-answer: L1 "smallest = ?", L2 36, C green. L3 number line up to 36 with "?" between the choices.
- sol1-why: L1 6 × 6 = 36; L2 shorter side chips 1 2 3 4 5; L3 "2, 3, 4, 5 all divide it → 60 or more", 60 > 36.
- sol2: L2 5 pairs → 10 factors; with a square → 9. L4 9 = 3 × 3 → 2² × 3² = 36. L5 10 = 5 × 2 → 2⁴ × 3 = 48. L6 2⁸ = 256.
- traps: red cards A (24: 4 rectangles), B (30: 4 rectangles, 4 rows ✗), D (48: 5 rectangles, "not the smallest"; the 6×6 shown crossed out as the slip), E (60: 6 rectangles, 1–6 rows).
- variant: card "exactly 3 rectangles, fewest tiles?" No choices.
- variant-answer: L1 3 × 3 = 9; L2 table 9 → 2, 10 → 2, 11 → 1; L3 three row outlines; L4 12 with 1×12, 2×6, 3×4.
- recap: L1 "rectangle = factor pair", L2 a square with ✓, L3 SignOff "Bye for now!"

## Thumb
Hook "Same tiles, new shape?" with 6 tiles as 1 × 6 and 2 × 3. No 6 × 6, no 36.
