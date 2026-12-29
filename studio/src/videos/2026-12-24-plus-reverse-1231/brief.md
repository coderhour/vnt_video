# Build brief: 2026-12-24-plus-reverse-1231

AMC 8-style explainer, question `amc_practice_amc8_number_theory_template:c1-725` (level 4). Answer **8 (choice C, index 2)**: 269, 368, 467, 566, 665, 764, 863, 962.
Variant (sum 1453) answer **6**: 479, 578, 677, 776, 875, 974.
Parent (TWIN): `2026-11-29-reverse-sum-8778` (four digits, sum 8778). Sibling: `2026-12-21-same-digit-sums` (its variant is the sum 1332).

Bank prompt (verbatim on the card): "How many three-digit numbers give \(1231\) when added to the number formed by reversing their digits?"
Choices in order A–E: 6, 7, 8, 9, 16.

## Global rules
- `narration.json` and `verify.py` are the contract: don't change maths. Line numbers are 1-based per scene. Stage above y ≈ 860 (1920×1080).
- Card + choice row A–E up by question L4, stay through try1. Shown == said. Numbers ≥ 48 px, KaTeX ≥ 56 px, one equation per row.
- Reveals: green #21c45d + chime. Traps red #ef4343. Outer digits purple #7b61ff, middle digit green #0cc281. No figure, so no scale concern.

## Not before
- Any solution number (269 …), "11" for the outer pair: not before sol1-outer L3. Middle digit 6: not before sol1-middle L3. A tick on C or a count: not before sol1-count L5.
- 101 and 20: not before sol2. Variant: 13 and 7 not before variant-answer L1/L2; the count 6 not before L5.

## Scenes
- intro: three empty digit tiles above their mirrored copy, "+", total 1231. A mirror line between them.
- question, asked, try1: parent's layout with three digits. asked L1: 123 → 321. L2: 123 + 321 = 444, then "1231" as the target.
- sol1-outer (parent's column-addition stage, three columns): `a b c` over `c b a`, total 1 2 3 1. L2: tie the ones and hundreds columns, tag "outer pair a + c".
  L3: a + c = 1 or 11. L4: strike 1 with "sum below 300".
- sol1-middle: L1 ones column shows 1, carry 1 over the tens. L2: b + b + 1 ends in 3. L3: 2b ends in 2 → b = 1 or 6. L4: branch b = 1 → total 1131 ✗ "100 short".
  L5: branch b = 6 → 12 + 1 = 13, 3 stays, carry 1 → 11 + 1 = 12 in front → 1231 ✓.
- sol1-count: L1 tiles `a 6 c`, a + c = 11. L2: 9 ↔ 2. L3: pair cards (2, 9), (3, 8), (4, 7), (5, 6). L4: card (2, 9) opens into 269 and 962, the others into two numbers each; "4 × 2". L5: big "8", C ticks.
- sol2, one row per line: a → 100 in the number, 1 in the reverse; 101 × (a + c) and 20 × b; 101(a + c) + 20b = 1231; a + c ends in 1 → 11;
  101 × 11 = 1111, 1231 − 1111 = 120 = 20 × 6; row of first digits 2 … 9 with last digits 9 … 2; "When?" card.
- traps. E (L1–L2): b = 1 and b = 6 columns, 8 + 8, the b = 1 column struck, "1131". D (L3–L4): first digit 1 → last digit 10 ✗. B (L5): 9 − 2 = 7 against eight counted ticks 2 … 9.
  A (L6): pair (2, 9) missing; 269 + 962 = 1231 ✓.
- variant, try2: card "How many three-digit numbers give 1453 when added to their reverse?" No choices.
- variant-answer: L1 a + c = 3 (struck) or 13; L2 101 × 13 = 1313, 1453 − 1313 = 140 = 20 × 7; L3 tiles `a 7 c`, 9 ↔ 4; L4 first digits 4 … 9 with last digits 9 … 4; L5 big "6".
- recap L1: outer total → middle digit → count. L2: `<SignOff text="See you soon!" />`.

## Thumb
Hook "Backwards Buddies?" ("Mirror Math?" belongs to `2026-12-24-plus-reverse-by-13`). Figure: tiles `? ? ?` + mirrored `? ? ?` = 1231. No 6 in the middle, no solution number, no "11".

## As built (Composition.tsx)
- No letters a/b/c on screen: outer tiles purple "?", middle green; rows read "outer pair = 1 or 11", "middle = 1 or 6".
- sol1-middle re-shows `outer pair = 11` (L1–L2) so the result stays ≥ 2 s; the ✓ box starts on "the one carries". The middle-1 branch shows a dashed red 1 in the hundreds slot and "1131", "100 short".
- sol1-count: `? 6 ?` tiles, `11 − 9 = 2`, pairs 2+9 … 5+6, chips 269 / 962 and "2 ways" on the other pairs, `4 × 2 = 8`; C ticks on "numbers".
- After the review: board tiles carry ★ ● ▲ (first, middle, last), not 1/2/3 dots; `asked` shows the board; variant and try2 show the question card with 1453;
  sol1-middle ends with `11 + 1 = 12` and keeps "1131 / 100 short"; sol2 keeps `outer total = 11` and its rows to the end; variant-answer keeps `13 − 9 = 4`.
- sol2: board + "× 100" / "× 1", rows 101 / 20, then 1111, 120, 6 stay through L6; L6 = first digits 2…9 over last digits 9…2, "8 numbers" chip.
- traps order E, D, B, A (2×2 cards). variant-answer: 13 − 9 = 4, first digits 4…9 over 9…4, green badge 6.
- Recap shows the mini board and "outer total → middle digit → count"; SignOff "See you soon!".
- Thumb "Backwards Buddies?" (Buddies in red), tiles `? ? ?` ⇅ `? ? ?`, 1231.
