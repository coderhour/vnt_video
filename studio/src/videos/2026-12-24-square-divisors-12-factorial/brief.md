# Brief: 2026-12-24-square-divisors-12-factorial (script only; Composition not built yet)
Question `amc_practice_amc8_mock_test_template:c2-182` (Level 5). Answer **36** (choice C, index 2). Variant (15!) answer **96**.
Prompt (verbatim): "How many positive perfect squares divide \(12!\)? (Here \(12! = 1 \cdot 2 \cdot 3 \cdots 12\).)"
Choices: A 24, B 30, C 36, D 48, E 72. No figure in the bank. Parent `2026-11-16-square-divisors-9-factorial` (TWIN: 9!, answer 12).
Lines are 1-based per scene. Text ≥ 48 px, KaTeX ≥ 56 px, stage above y = 860.

## Colours (parent's, plus 11)
2 = blue #3c83f6, 3 = violet #7b61ff, 5 = amber #f59f0a, 7 = teal #14b8a6, **11 = pink #ec4899** (13 in the variant = grey #8b8b8b).
Chosen dot = filled, not chosen = outline. Traps red, answer green #21c45d.

## Geometry (changed from the parent)
- Figure A, factor strip: **12 tiles**, 124 × 100, x-left = 130 + 140k, y 150; prime dots (44 px) stacked below from y 290, step 50.
  Dots: 4 = 2·2, 6 = 2·3, 8 = 2·2·2, 9 = 3·3, 10 = 2·5, 12 = 2·2·3; 2, 3, 5, 7, 11 one each; 1 none.
- Figure B, prime columns: **5 columns** (2s, 3s, 5s, 7s, 11s), bottom y 760, step 52 (10 dots high), x = 180, 350, 520, 690, 860.
  Heights 10, 5, 2, 1, 1. Right panel x 1010–1860. The bracket jumps 0 → 2 → 4 …, never tweens.

## Never before it is spoken
36 (except as choice C; also not next to "6 × 6" in sol1-even), ✓ on C, "6 × 3 × 2 =". Never show 12! as a full number, or its count of all divisors.
Drop the parent's "160 divisors" hook and its `sol1-hook` scene. Variant: never 96 before variant-answer L5.

## Scenes
- **intro** L1: question card + choices from frame 0; row 1 × 2 × 3 × ⋯ × 12 builds.
- **question** L2 callout "12! = twelve factorial"; L3 "12! = 1 × 2 × 3 × ⋯ × 12"; L4 mark "perfect squares"; L5 pulse the choices.
- **asked** (parent L2–L3): L1 "4 = 2 × 2" dot square. L2 chip 4 ✓✓ counts; chip 10 = 2 × 5, "divides ✓ square ✗".
- **try1** pause card, countdown 5.
- **sol1-primes**: L1 12 tiles. L2 dots under 4, 6, 8, 9 (and the single primes). L3 dots under 10, 12. L4 blue tags 1 2 1 3.
  L5 tags 1 (10) and 2 (12); "1 + 2 + 1 + 3 + 1 + 2 = 10". L6 violet tags 1 1 2 1 → "five 3s". L7 amber under 5 and 10, teal 7, pink 11;
  the 12 tiles fade out as all dots drop into Figure B with "ten 2s · five 3s · two 5s · one 7 · one 11".
- **sol1-even**: the parent's scene, unchanged (6 × 6 = (2·3) × (2·3)); do not write its product.
- **sol1-choose**: L1 title. L2 chips 0 2 4 6 8 10 → "6 choices". L3 0 2 4 → "3 choices". L4 5s: 0 2 → "2 choices" (new).
  L5 ghost second 7 ✗ and second 11 ✗, "1 choice" each. L6 "6 × 3 × 2". L7 "= 36", C ✓, chime at line end.
- **sol2** (end is new; no pair list of 72): L1 "? × ? = square divisor". L2 two copies of five 2s fill the 10-dot column.
  L3 two copies of two 3s = 4 of 5 ✓; three each = 6 ✗. L4 two copies of one 5 ✓; 7 and 11 ✗.
  L5 row 1 2 4 8 16 32. L6 rows "× 3": 3 6 12 24 48 96 and "× 9": 9 18 36 72 144 288 (the 36 here is a root: no highlight), "3 × 6 = 18".
  L7 a second copy of the table slides behind it, tag "× 5"; "18 + 18 = 36 ✓". L8 "when to use it" card.
- **traps** (one card per choice)
  - A 24 (L1–2): one 2 per even number (2, 4, 6, 8, 10, 12) = six 2s, chips 0 2 4 6, 4 × 3 × 2.
  - B 30 (L3): chip 0 crossed out for the 2s, 5 × 3 × 2; but 9 = 3 × 3 is a square with no 2s.
  - D 48 (L4): six 3s allowed, 6 × 4 × 2; only five exist.
  - E 72 (L5–6): 3s chips 0 1 2 3 4 5, 6 × 6 × 2; then 1, 3, 5 go red "odd".
- **variant** L1: "How many perfect squares divide 15!?", 1 × 2 × ⋯ × 15. **try2** same, countdown 5.
- **variant-answer**: L1 tiles 13, 14 = 2 × 7, 15 = 3 × 5 drop dots into the columns (heights 11, 6, 3, 2, 1, 1; six columns, 11 dots at step 46).
  L2 2s chips 0–10 even "6", 3s chips 0 2 4 6 "4". L3 5s "2", 7s "2", 11 and 13 "1". L4 "6 × 4 × 2 × 2". L5 96, chime.
- **recap**: the parent's three beats; SignOff "Go find hidden squares!".

## Thumb
Hook "Hiding in 12!" + the 12 factors in a row with one empty "? × ?" square tile. No prime columns, no 36, no choices.
