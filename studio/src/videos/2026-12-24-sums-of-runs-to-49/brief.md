# Brief: 2026-12-24-sums-of-runs-to-49

Question `amc_practice_amc8_mock_test_template:c2-838`. Answer **43, choice C (index 2)** (49 − 6). Variant answer **192** (200 − 8).
Parent `2026-10-30-consecutive-sums` (TWIN: the same question for 1 to 50, answer 44). **44 is now a wrong choice.**
Lines are 1-based within each scene.

Prompt (verbatim): "How many whole numbers from \(1\) to \(49\) can be written as a sum of two or more consecutive positive whole
numbers?" Choices A–E: 41, 42, 43, 44, 45. No bank figure.

## The board
The parent's board has 50 cells; ours has **49** (rows of 10, last row 41–49, no cell 50). New cells lit per run length:
- 2: every odd number 3…49 (24 cells) · 3: 6, 12, 18, 24, 30, 36, 42, 48 (8) · 4: 10, 14, 22, 26, 34, 38, 46 (**7**, the parent had 8)
- 5: 20, 40 · 6: none · 7: 28 · 8: 44 · 9: none (only 45) · 10: none (55 is off the board)
- Dark at the end: 1, 2, 4, 8, 16, 32.

## Not on screen too early
- Never a running total of lit cells (24 + 8 + 7 + … gives the answer away). Only the "new" count spoken on that line.
- 49 − 6 at board2 L5; 43 and ✓ on chip C at board2 L6. Before that 43 is only the choice chip and a plain board cell.
- The words "powers of 2" not before rule L2. Variant: 128, 8 and 192 only in variant-answer.

## Scenes
- **intro** L1 (new): loose number tiles 1–9; 4 and 5 slide together, "4 + 5".
- **question** L1: full card + choice row by frame 240. L2 mark "from 1 to 49". L3 mark "two or more consecutive positive". L4 chips pulse as said.
- **asked** (parent `asked`) L1: tiles 4, 5, 6 side by side. L2: a lone 5 crossed out. L3: 0 and −1 crossed out.
- **try1**: pause card, 5 s countdown.
- **board** (parent `board`) L1: empty 49-cell board. L2: 1 + 2 = 3, 2 + 3 = 5. L3: odd + even = odd. L4: odd cells light, "24". L5: "8 new".
  L6: 10, 14, … "7 new". L7: 15…45, only 20 and 40 new. L8: nothing new.
- **board2** (parent `board2`) L1: 1 + … + 7 = 28. L2: 2 + … + 9 = 44. L3: 45 already lit; 55 past the edge. L4: the six dark cells pulse.
  L5: 49 − 6. L6: 43, ✓ on chip C, chime at line end.
- **blocks** (parent `blocks`, without its last line) L1: the six numbers 1, 2, 4, 8, 16, 32, "Why can't a run make these?". L2–L4: stacks 4, 5, 6 level out to 5, 5, 5; 3 × 5 = 15. L5–L6: stacks 2, 3, 4, 5; pairs
  2 + 5 and 3 + 4, both 7. L7: odd + even = odd; 2 pairs of 7: 2 × 7 = 14.
- **rule** (parent `rule`, shorter) L1: two cards, "odd length" and "odd pair sum". L2: 2, 4, 8, 16, 32 as products of 2s, and 1 as "no 2s"; "only odd factor: 1".
  L3: "odd factor > 1 → build a run"; 6 = 2 × 3, 10 = 2 × 5, 12 = 4 × 3, 28 = 4 × 7. L4: 18 = 3 × 6 → 5 + 6 + 7. L5: 44 = 4 × 11, a run starting at −1, crossed out. L6–L7: pairs 2 + 9, 3 + 8,
  4 + 7, 5 + 6. L8: 49 − 6 = 43. L9: "when to use" note.
- **traps**: one card per line, small board with the cells concerned marked.
- **variant** L1: "1 to 200". **try2**: pause card, 5 s.
- **variant-answer** L1: 1, 2, 4, 8, 16, 32, 64 appear one by one. L2: 128; small note "256 is past 200"; 200 − 8. L3: 192, chime.
- **recap** L1: total − fails. L2: SignOff "Happy stacking!".

## Traps
- D 44: 1 left out of the fails (bank note): 49 − 5. E 45: what you'd get if you forgot 1 and 2: 49 − 4.
- B 42: what you'd get if you crossed out 64 as well: 49 − 7. A 41: what you'd get if you stopped at runs of 6, missing 28 and 44.

## Thumb
Hook "Can You Make 14?", loose number tiles 1–9 and an empty "14" frame. No board, no dark cells, no choices, no 43.
