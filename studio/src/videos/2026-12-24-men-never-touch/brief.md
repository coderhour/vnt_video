# 2026-12-24-men-never-touch
`amc_practice_amc8_counting_template:c1-224`, AMC 8 Level 4. Answer **120** (4th choice, index 3). Variant **720**. NEAR; no video to copy
(chair-row helpers: `2026-12-21-elbow-room-chairs`). Sibling with the alternating rule: `2026-12-24-couples-taking-turns` (keep hooks and thumbs apart).
Prompt: "Four couples, each one man and one woman, sit in a row of eight chairs. Each couple sits together, and no two men sit next to each other. How many seatings are possible?"
Choices: 24, 48, 96, 120, 384.

Common rules: `narration.json` is the contract; line numbers are 1-based within a scene. Shown == said on every line. Answers stay hidden until their own
reveal line (chime at its end, success green `#21c45d`). Trap cards use `#ef4343`. Numbers >= 48 px. No choice letters are spoken.

Look: 8 square chair tiles in a row, numbered 1-8 under them (all tiles equal; the figure has no lengths). A person = round token: man = blue `#2f80ed` with a small "M",
woman = orange `#ff9f1c` with a small "W". A couple = a bracket under its two chairs; the four couples are told apart by ring colours 1-4 on the tokens.

## Scenes
- intro: empty 8-chair row, 8 tokens hovering above it; a pictogram of two men touching with a red cross.
- question: full prompt card from L1, choices from L1; pulse each as it is read on L5. Row small at the top.
- asked: L1 two pictograms: M M (cross), W W (question-neutral, plain "not in the rule"). L2 two couple brackets swap, tag "new seating".
- try1: countdown 5, card still up.
- sol1-blocks: L1 highlight chairs 1 and 2, bracket them. L2 brackets under 3-4, 5-6, 7-8. L3 two block tiles: "M W" and "W M".
- sol1-rule: L1 blocks M W | W M joined, middle W W glows green, tick. L2 W M | M W, middle M M red, cross. L3 arrow "woman-first -> woman-first -> ...".
  L4 M W | M W and W M | W M, ticks.
- sol1-patterns: L1 one example row (2 man-first, 2 woman-first). L2 five mini rows stack up as 0, 1, 2, 3, 4 are said (count of man-first blocks at left):
  WM WM WM WM / MW WM WM WM / MW MW WM WM / MW MW MW WM / MW MW MW MW; then tag "5 patterns".
- sol1-order: L1 counters 4, 3, 2, 1 over the four blocks. L2 `4 x 3 x 2 x 1 = 24`. L3 `5 x 24 = ?`. L4 reveal 120, tick on the choice.
- sol2: L1-L2 men and empty chairs drop on chairs 1-7, chair 8 dashed amber "spare". L3 the spare chair steps through 2 ends and 3 gaps, giving the men's sets
  1 3 5 7, 1 3 5 8, 1 3 6 8, 1 4 6 8, 2 4 6 8 (mini rows, no spoken lists: show them unlabelled). L4 block brackets on one set, one man in each; `24`. L5 women drop
  into the other chair of each bracket. L6 `5 x 24 = 120`. L7 tip card.
- traps: L1 24 = one mini row of the five. L2 48 = the two same-way mini rows. L3 96 = `4 x 24`. L4 the row WM WM WM WM glows as the forgotten one.
  L5 384 = `16 x 24`. L6 16 small direction rows, 11 turn red (contain M M), 5 stay green.
- variant / try2: 10 chairs, 5 couples, "no two WOMEN touching". No choices.
- variant-answer: L1 blocks W M ... then M W .... L2 six mini rows for 0-5. L3 `5 x 4 x 3 x 2 x 1 = 120`. L4 `6 x 120 = ?`. L5 reveal 720.
- recap: L1 card, L2 card, L3 SignOff "See you soon!".

## Traps in one line
24 one pattern only; 48 only the two all-the-same-way patterns; 96 one pattern missed (worded "what you'd get if"); 384 every couple faces either way.

## Not on screen early
"5 patterns" before sol1-patterns L2; any of the five mini rows before the pause; 120 as a result before sol1-order L4; "6 patterns", 120 orders or 720 before variant-answer.

## Thumb
Hook "Don't Seat Him There!"; the 8-chair row with only two men seated apart, the other tokens waiting, a red-crossed M M pictogram. No full valid row, no number of patterns.

## As built
Persons are blue "M" / orange "W" tokens with a couple ring colour (letters on tokens >= 96 px, so in every scene with people; the small pattern dots are solid = man, hollow = woman). sol1-rule shows the two joined-block demos
side by side, both held while the woman-first chain appears under them, and the two "same way" groups. sol2 men step through the five sets (mini rows unlabelled), women drop in at L5.
Traps: 4 cards (24, 48, 96, 384); the 384 card shows the 16 direction rows (11 red with MM marked, 5 green). Variant answer: 6 mini rows, then 6 × 120 = 720.
