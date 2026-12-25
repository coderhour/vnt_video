# Build brief: 2026-12-24-at-least-double-cards

Question `amc_practice_amc8_counting_template:c1-986`. Answer **5/9, choice D** (index 3). Variant: **12 cards, 6/11**.
NEAR `2026-11-19-cards-sum-multiple-3` (numbered cards, drawing from a box; its remainder groups are not used here).
Prompt (verbatim, LaTeX as plain text): "Ten cards are numbered 1 to 10. Two cards are drawn at random without replacement. What is the probability that the larger number is at least twice the smaller number?"
Choices: A 1/3, B 4/9, C 1/2, D 5/9, E 2/3. Lines are 1-based inside a scene. `narration.json` and `verify.py` are the contract.
Badge everywhere "AMC 8-style". Try1 / try2: question card, countdown 5 s, choices only on try1.

## Key visual
A staircase table: rows = smaller card 1 to 6, columns = larger card 2 to 10; the cells that work are green `#0cc281`, the failing ones grey.
Good row lengths 9, 7, 5, 3, 1. Row 6 is empty. The same table read by columns is Solution 2 (heights 1, 1, 2, 2, 3, 3, 4, 4, 5).

## Must not be on screen early
- `5/9` and the green chip D: sol1-add L3 (only `25/45` on L2). `25`: sol1-add L1. The staircase: from sol1-list only, never in intro, question, asked or try1.
- `6/11`: variant-answer L7 (only `36/66` on L6).

## Scenes
- **intro**: ten cards 1–10 face up in a row; two blank cards lift out with "at least ×2?". Draw no real pair.
- **question**: L2 cards 1–10. L3 two cards slide out and stay out. L4 prompt. L5 chips A–E.
- **asked**: L1 cards 3 and 8, `2 × 3 = 6`, 8 past 6, tick. L2 cards 6 and 9, `2 × 6 = 12`, 9 short of 12, cross.
- **sol1-total**: L2 `10 × 9 = 90`. L3 (3, 8) and (8, 3) merge into one pair. L4 `90 ÷ 2 = 45`.
- **sol1-list**: L1 table frame, smaller card highlighted violet `#7b61ff`. L2 row 1, columns 2–10, "9". L3 row 2, columns 4–10, "7".
  L4 row 3, columns 6–10, "5". L5 row 4 (8, 9, 10) "3", then row 5 (10) "1". L6 row 6 "needs 12", crossed; "list done".
- **sol1-add**: L1 `9 + 7 + 5 + 3 + 1 = 25`. L2 `25/45`, `÷ 5`. L3 `5/9`, tick on D.
- **sol2**: same table, column highlight. L1 "smaller ≤ half of larger". L2 columns 2 and 3 (1 each). L3 columns 4 and 5 (2 each).
  L4 columns 6, 7 (3 each), 8, 9 (4 each), 10 (5). L5 `20 + 5 = 25`. L6 "when to use it" pill.
- **traps**: L1 B `4/9`, "more than twice". L2 pairs (1,2) (2,4) (3,6) (4,8) (5,10) glow in the table, one by one, then fade.
  L3 `25 − 5 = 20`, `20/45 = 4/9`, and they come back. L4 C: `45 ÷ 2 = 22.5` pairs, crossed. L5 A: `15/45 = 1/3`, "at least 3 times".
  L6 E: `30/45 = 2/3`, "list has 25".
- **variant**: cards 1–12. **variant-answer**: L1 `12 × 11 = 132`, `÷ 2 = 66`. L2 rows 11, 9. L3 rows 3 to 6: 7, 5, 3, 1.
  L4 row 7 "needs 14", crossed. L5 `11 + 9 + 7 + 5 + 3 + 1 = 36`. L6 `36/66`, `÷ 6`. L7 `6/11`.
- **recap**: L1 fix → count → add card. L2 `<SignOff text="See you next time!" />`.

## Traps in one line each
A: at least 3 times (15 pairs). B: more than twice (20 pairs). C: 22.5 pairs, impossible. E: 30 pairs, no natural slip; the list stops at 25.

## Thumb
Hook **"Twice as Big?"**. Figure: two large cards, "4" and "?", on a fan of card backs. No fraction, no staircase, not an exact-double pair.
