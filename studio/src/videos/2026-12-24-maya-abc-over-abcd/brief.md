# Build brief: 2026-12-24-maya-abc-over-abcd

App-only AMC 8-style explainer, `amc_practice_amc8_mock_test_template:c2-735` (Level 4). NEAR: new script and scenes; `2026-11-18-beads-no-three` is unrelated.
Answer **27 (choice C, index 2)**. Variant answer **16**. Lines are 0-based.

Prompt (verbatim): "Maya writes ABCABCABC… in one row. Right under it she writes ABCDABCDABCD…, so each position has one letter in each row. In the first 100 positions, how many positions have the same letter in both rows?"
Choices: A 24, B 25, C 27, D 28, E 33.

## Figure
Two rows of letter tiles, position numbers above. A green #0cc281, B violet #7b61ff, C orange #f5a524, D grey. A match = one frame round both tiles (after the pause only).
Top ABCABCABCABC, bottom ABCDABCDABCD for positions 1-12.

## Scenes
- intro: both rows scroll in, letters white (no colours), fading off to the right.
- question: L1 top row, 9 tiles then "..."; L2 bottom row, 8 tiles then "..."; L3 "positions 1 to 100, same letter = ?"; L4 choices one by one.
- asked: L0 position 1 lit, tick; L1 position 4 lit, cross. Nothing else marked.
- try1 / try2: PauseCard, 5 s, question card still visible.
- sol1-block: L0 brackets of 3 on top, of 4 below; L1 both brackets end at 12, a line drops after 12; L2 frames at 1, 2, 3; L3 positions 4-8 light one by one, crosses; L4 positions 9-12, crosses; L5 block of 12 shrinks to a bar with 3 green cells first.
- sol1-count: L0 eight bars, "8 x 12 = 96"; L1 "8 x 3 = 24"; L2 four loose positions 97 98 99 100; L3 their letters A/A, B/B, C/C, A/D: tick, tick, tick, cross.
- sol1-answer: L0 "24 + 3 = [ ]"; L1 27; L2 choice C ticks.
- sol2: L0 only the A tiles stay coloured; L1 top A at 1, 4, 7; L2 bottom A at 1, 5, 9; L3 number line 1, 13, 25, ..., 97; L4 1 + 0 x 12 = 1 ... 1 + 8 x 12 = 97, "9 positions"; L5 the frame slides one right to B, one more to C (last ones 98 and 99, inside 100); L6 "3 x 9 = 27", D greyed; L7 "When to use it" pill.
- traps: L0 A eight bars, the four loose tiles missing; L1 B only 97 kept; L2 D position 100 A over D, red; L3 E "100 ÷ 3" rounded down; L4 positions 4-6, A/D, B/A, C/B, three crosses.
- variant: rows ABABAB... and ABCABC.... variant-answer: L0 line after 6; L1 positions 1-6: A/A, B/B framed, A/C, B/A, A/B, B/C crossed; L2 "7 x 6 = 42", "7 x 2 = 14"; L3 positions 43-45 tick, tick, cross, "14 + 2 = [ ]"; L4 16.
- recap: L0 the block line; L1 bars plus loose tiles; L2 SignOff "Have fun!".

## Not on screen before
Match frames other than position 1 before sol1-block L2 (so the drawn rows before the pause carry no colours); 27 (outside the choice row) before sol1-answer L1; variant 16 before variant-answer L4.

## Traps (all bank notes)
A 24: leftovers left out. B 25: one leftover match only. D 28: all four leftovers. E 33: 100 ÷ 3 rounded down.

## Thumb
Hook "Same Letter Again?". Figure: the two rows, about 7 tiles each, one colour, a magnifying glass over position 5 (B over A). No frames, no counts, no block line.

## As built
Match frames (navy) appear from sol1-block L2 on; tiles are grey before it, letter-coloured after. sol1-block uses dashed groups of 3/4 instead of brackets and a 12-cell bar (no shrink animation). sol2 L5 leaves static frames on B and C (no slide). Traps: header chips struck A/B/D/E. Line "Those are 1 plus 0 times 12…" was reworded for the voice ("times twelve").
