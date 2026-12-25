# Build brief: 2026-12-24-three-picks-equal-gaps
Question `amc_practice_amc8_mock_test_template:c2-744`, AMC 8-style, level 4. Relation NEAR; nearest by wording 2026-12-22-raffle-highest-minus-lowest (different problem). `2026-12-24-equal-jumps-one-to-hundred` has a similar number-line look (hopping arcs).
Answer **4/21 (choice C, index 2): 16 of 84**. Variant answer **5/33** (numbers 1 to 11: 25 of 165).
Prompt (verbatim): Three different numbers are picked at random from \(1, 2, 3, \ldots, 9\). What is the probability that, in order from smallest to largest, they form an arithmetic sequence?
Choices A to E: 1/7, 1/6, 4/21, 2/9, 8/21.
The numbers in `narration.json` are checked by `verify.py`. Numbers appear when spoken, not earlier.
## Look
A row of nine equal tiles 1 to 9, evenly spaced. A picked set lifts its three tiles, with two arcs between them labelled with the step. Violet for odd tiles and green for even ones, ONLY from sol2 L4.
## Scenes (line numbers are 1-based)
- intro: the row of tiles, three neutral "?" markers above it, two arcs with "?".
- question: the prompt card is up from L1. L2 the row pulses. L3 pill "arithmetic sequence". L4 the choices.
- asked: L1 tiles 2, 5, 8 lift, arcs +3, +3, tick. L2 tiles 1, 2, 4 lift, arcs +1, +2, red cross.
- try1: PauseCard, Countdown 5.
- sol1-total: L2 slots 9, 8, 7, `9 × 8 × 7 = 504`. L3 `3 × 2 × 1 = 6 orders`, `504 ÷ 6 = 84 sets`.
- sol1-steps: a table "step / sets" fills. L2 the window 1, 2, 3 slides to 7, 8, 9; row 1: 7. L3 1, 3, 5 slides to 5, 7, 9; row 2: 5. L4 147, 258, 369 as tile sets; row 3: 3. L5 1, 5, 9; row 4: 1. L6 1, 6, and 11 falling off the end of the row, red. L7 `7 + 5 + 3 + 1 = 16`. L8 `16/84`, both ÷ 4, empty slot. L9 big 4/21, chime at line end. L10 tick on C.
- sol2: L1 only the two end tiles lift. L2 the middle tile rises halfway. L3 ends 2 and 8 give 5 (tick); ends 2 and 7 give 4½, between two tiles (cross). L4 the odd and even colours appear. L5 tiles 1, 3, 5, 7, 9, `5 × 4 ÷ 2 = 10`. L6 tiles 2, 4, 6, 8, `4 × 3 ÷ 2 = 6`. L7 `10 + 6 = 16`. L8 pill.
- traps: one red card per choice, see below.
- variant: a row of eleven tiles 1 to 11.
- try2: PauseCard, Countdown 5.
- variant-answer: L1 `11 × 10 × 9 = 990`, `990 ÷ 6 = 165`. L2 six odd tiles, `6 × 5 ÷ 2 = 15`. L3 five even tiles, `5 × 4 ÷ 2 = 10`. L4 `15 + 10 = 25`, `25/165`, both ÷ 5. L5 big 5/33.
- recap: L1 two ends and the middle rising; L2 both odd / both even; L3 SignOff "Bye for now!".
## Traps
A 1/7 = 12/84: stops after steps 1 and 2 (7 + 5). B 1/6 = 14/84: no natural slip; both solutions found 16. D 2/9: two ninths of 84 is not whole (do not show a decimal). E 8/21 = 32/84: each pair of ends counted in both orders (bank note).
## Not before
No odd or even colours before sol2 L4. No 84, 16 or list of good sets before solution 1 (2, 5, 8 in asked is the one example). 4/21 as the result and the tick on C only from sol1-steps L9 and L10. 5/33 only on variant-answer L5.
## Thumb
Chip "AMC 8 Practice". Hook "Same Gap Twice?" (last word red). Figure: the tiles 1 to 9 with three "?" pins and two arcs. No good set shown.
