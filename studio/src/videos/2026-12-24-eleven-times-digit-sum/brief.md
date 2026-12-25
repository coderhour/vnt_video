# Build brief: 2026-12-24-eleven-times-digit-sum

AMC 8-style explainer, question `amc_practice_amc8_mock_test_template:c2-533` (level 4). Answer **1 (choice B, index 1)**: the number 198. Variant (13 ×) answer **3**: 117, 156, 195.
Parent (TWIN): `2026-12-14-nineteen-times-digit-sum` (19 ×). Sibling: `2026-12-24-twelve-times-digit-sum` (12 ×, finds one number).

Bank prompt (verbatim on the card): "How many three-digit numbers are equal to \(11\) times the sum of their digits?"
Choices in order A–E: 0, 1, 2, 3, 9.

## Global rules
- `narration.json` and `verify.py` are the contract: don't change maths. Line numbers are 1-based per scene. Stage above y ≈ 860 (1920×1080).
- Card + choice row A–E up by question L3, stay through try1. Shown == said. Numbers ≥ 48 px, KaTeX ≥ 56 px, one equation per row.
- Reveals: green #21c45d + chime. Traps red #ef4343. Variables a, b, c purple #7b61ff. No figure, no lengths, so no scale concern.

## Not before
- 198 anywhere, "18" as a target, or 297: not before sol1-run L5 (297: sol1-rest L3). Hide future rows of the table; the gap column must not run ahead.
- A tick on B or "1 number": not before sol1-rest L5.
- 89a, b + 10c: not before sol2. Variant: 117 / 156 / 195 not before variant-answer L5; the count 3 not before L6.

## Scenes
- intro (new; no hotel door): three empty digit tiles → "+" → "× 11" → an arrow curving back to the tiles with "?".
- question, asked, try1: parent's layout with 11 for 19. asked L2: 1 + 0 + 0 = 1, 11 × 1 = 11 ≠ 100 ✗. L3: slots "not 0", "0 OK", "0 OK".
- sol1-range: parent's rows. 9 + 9 + 9 = 27; 11 × 9 = 99 "too small"; digit sum ≥ 10; range bar 11 × 10 … 11 × 27.
- sol1-run: table with columns `11 × s | number | digit sum | needed | short by`. L1 row 110: 2, 10, 8. L2 row 121: 4, 11, 7.
  L3: 110 → 121 with +1 on the hundreds-side digit (tens) and +1 on the ones; digit sum +2, tag "no carry". L4: needed +1, so short-by bar shrinks 8, 7.
  Rows 132 … 187 roll past in grey with short by 6, 5, 4, 3, 2, 1 (end of L4). L5: 198, 18, 18, short by 0, green.
- sol1-rest: L1 198 + 11 with the carry shown, row 209: 11, 19, 8. L2 209 + 11 carries too, row 220: 4, 20, 16. L3 rows 231 … 286 roll (15 … 10), 297: 18, 27, 9; the list ends. L4 pause. L5: big "1", B ticks.
- sol2, one row per line: tiles a b c; 100a + 10b + c and a + b + c; 100a + 10b + c = 11a + 11b + 11c; 89a = b + 10c; b + 10c ≤ 9 + 90 = 99; 89 × 2 = 178 ✗ → a = 1;
  10c + b = 89 → tiles [8][9] labelled c, b; L8: the tiles 1, 9, 8.
- traps. A: rows 110, 121, 132 ✗ ✗ ✗ "stopped here". C (L2–L3): 198 and 297 side by side, both digit sum 18; 11 × 18 = 198. D: a = 1, one pair (b, c) = (9, 8).
  E (L5–L6): the nine multiples 110, 121, 132, 143, 154, 165, 176, 187, 198; eight turn grey ✗.
- variant, try2: card "How many three-digit numbers are equal to 13 times the sum of their digits?" No choices.
- variant-answer: rows 100a + 10b + c = 13(a + b + c); 87a = 3b + 12c, then 29a = b + 4c; b + 4c ≤ 9 + 36 = 45 → a = 1, b + 4c = 29; L4 c ≤ 4 → b ≥ 13 ✗, c ≥ 8 → 4c ≥ 32 ✗;
  L5 table c = 5, b = 9 → 195; c = 6, b = 5 → 156; c = 7, b = 1 → 117. L6: big "3".
- recap L1: three-step card (place value → like terms → digits that fit). L2: `<SignOff text="Happy hunting!" />`.

## Thumb
Hook "Does It Come Back?" Figure: three "?" digit tiles, "add" and "× 11" on a loop arrow. No 198, no table, not the parent's hotel door.
