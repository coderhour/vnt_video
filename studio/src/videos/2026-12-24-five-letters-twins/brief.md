# 2026-12-24-five-letters-twins
`amc_practice_amc8_counting_template:c1-683`, AMC 8 Level 4. Answer **12** (2nd choice, index 1). Variant (A A B B C D) **84**. TWIN of `2026-11-17-letters-no-repeat` (A A A B B B C).
Prompt: "How many ways can the letters A, A, B, B, C be arranged in a row so that no two identical letters are next to each other?"
Choices: 6, 12, 18, 24, 30.

Common rules: `narration.json` is the contract; line numbers are 1-based within a scene. Shown == said on every line. Answers stay hidden until their own
reveal line (chime at its end, success green `#21c45d`). Trap cards use `#ef4343`. Numbers >= 48 px. No choice letters are spoken.

Look: the parent's letter tiles (A green, B violet, C amber; D blue in the variant). Five tiles instead of seven, so make them bigger.

## Scenes
- intro, question, asked, try1: as the parent with five tiles; asked L1 shows A A and B B crossed out, L2 the two A tiles swap and the row looks the same.
- aside: L1 C tile parks top-right. L2 three rows starting with A: A A B B, A B A B, A B B A. L3 three rows starting with B: B B A A, B A B A, B A A B; "6 rows".
- zero: L1 highlight A B A B and B A B A. L2-L3 five spot markers (3 gaps + 2 ends), the C steps through them. L4 `2 x 5 = 10`.
- onepair: L1 highlight A B B A and B A A B, touching pair in red. L2 C drops between them: A B C B A, B A C A B; "2 more". L3 A A B B and B B A A, two red pairs each, cross.
  L4 `10 + 2 = ?`. L5 reveal 12, tick on the choice.
- sol2 (NEW, not the parent's wall): L2 `5 x 6 = 30`. L3 glued block "AA" plus C, B, B: 4 pieces. L4 `4 x 3 = 12` (red). L5 glued "BB": 12 (red).
  L6 two overlapping circles "A's touch" and "B's touch", the overlap lit "taken away twice". L7 glued AA, BB and C: `3 x 2 x 1 = 6`. L8 `30 - 12 - 12 + 6 = 12`. L9 tip card.
- traps: L1 30. L2 18 = `30 - 12`. L3 24 = `30 - 6`; a row with one touching pair (A A B C B) still sits in it, red. L4 6 = `30 - 12 - 12`, the overlap of the circles left empty.
  Show the numbers only as they are said; the minus rows may use the circles instead of digits.
- variant, try2: six tiles A A B B C D.
- variant-answer: L1 `6 x 5 x 6 = 180`. L2 `5 x 4 x 3 = 60`. L3 60, `4 x 3 x 2 x 1 = 24`. L4 `180 - 60 - 60 + 24 = ?`. L5 reveal 84.
- recap: L1 card, L2 the two circles again, L3 SignOff "See you next time!".

## Traps in one line
30 ignores the rule; 18 forgets the B's; 24 removes only rows with both pairs touching; 6 never adds the double-removed rows back (worded "what you'd get if").

## Not on screen early
Any valid full row of five letters or the set-aside C before the pause; 12 as a result before onepair L5; 180, 60, 24, 84 before variant-answer.

## Thumb
Hook "Don't Touch Your Twin"; loose tiles A A B B C scattered, the two A's pushing apart. No valid row (a valid row gives the idea away), no number.
