# 2026-12-24-couples-taking-turns
`amc_practice_amc8_mock_test_template:c2-325`, AMC 8 Level 4. Answer **48** (2nd choice, index 1). Variant **240**. NEAR; nearest video
`2026-11-18-couples-alternate-row` has the OPPOSITE partner rule (partners apart): don't reuse its scenes. Sibling: `2026-12-24-men-never-touch` (same chair-row look).
Prompt: "Four couples sit in a row of 8 chairs. Each couple is one man and one woman. Each couple sits side by side, and men and women alternate along the row. How many seatings are possible?"
Choices: 24, 48, 96, 384, 1152.

Common rules: `narration.json` is the contract; line numbers are 1-based within a scene. Shown == said on every line. Answers stay hidden until their own
reveal line (chime at its end, success green `#21c45d`). Trap cards use `#ef4343`. Numbers >= 48 px. No choice letters are spoken.

Look: 8 square chair tiles in a row, numbered 1-8 under them (all tiles equal; the figure has no lengths). A person = round token: man = blue `#2f80ed` with a small "M",
woman = orange `#ff9f1c` with a small "W". A couple = a bracket under its two chairs; the four couples are told apart by ring colours 1-4 on the tokens.

## Scenes
- intro: empty 8-chair row, two blank rule cards flip over: "partners together", "take turns".
- question: full prompt card and choices from L1; pulse each choice on L5.
- asked: L1 pictograms M M and W W, both crossed out. L2 two couple brackets swap, tag "new seating".
- try1: countdown 5, card still up.
- sol1-pairs: L1 bracket chairs 1-2. L2 chair 3 looks left (full), so bracket 3-4. L3 brackets 5-6, 7-8.
- sol1-pattern: L1 row M W M W M W M W fills, brackets read "M W". L2 second row W M W M W M W M. L3 flip one bracket in row 1: a W W / M M contact flashes red, flips back; tag "2 patterns".
- sol1-order: L1 counters 4, 3, 2, 1 over the brackets. L2 `4 x 3 x 2 x 1 = 24`. L3 `2 x 24 = ?`. L4 reveal 48, tick on the choice.
- sol2: new empty row. L2 counter 8 on chair 1, 1 on chair 2. L3 counter 3 on chair 3 (the three waiting people of that gender glow). L4 1 on chair 4, 2 on chair 5,
  1 on chair 7 (chairs 6 and 8 are partners: small partner arrows, no number). L5 `8 x 3 x 2 x 1 = 48`. L6 tip card.
- traps: L1-L2 24: only the man-first row, then the woman-first row slides in. L3 96 = `24 x 2 x 2`, the two "x 2" tagged "who starts" and "flip". L4 the two tags merge into one.
  L5 384 = `16 x 24`. L6 16 small direction rows, 14 turn red. L7 1152: brackets break, partners drift apart. L8 `24 x 24 x 2 = 1152`.
- variant / try2: 10 chairs, 5 couples, both rule cards. No choices.
- variant-answer: L1 two mini rows. L2 `5 x 4 x 3 x 2 x 1 = 120`. L3 `2 x 120 = ?`. L4 reveal 240.
- recap: L1, L2 cards, L3 SignOff "Happy walking!".

## Traps in one line
24 one starting gender only; 96 the same doubling done twice (worded "what you'd get if"); 384 every couple faces either way; 1152 alternating but partners split up (worded "what you'd get if").

## Not on screen early
Any filled alternating row or chair-pair brackets before the pause; "2 patterns" before sol1-pattern L3; 48 as a result before sol1-order L4; 120 or 240 before variant-answer.

## Thumb
Hook "Take Your Seats!"; the 8-chair row, two couples (ring colours) hovering above it, the other chairs empty with "?". No full row, no number.
