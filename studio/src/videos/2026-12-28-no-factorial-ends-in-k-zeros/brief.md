# Build brief: 2026-12-28-no-factorial-ends-in-k-zeros

Question `amc_practice_amc10_mock_test_template:c1-536` (level 4). Answer **C = 19** (index 2). Variant (k from 1 to 150) answer **28**.
Parent (TWIN): `2026-11-29-skipped-zero-counts` (whole numbers 0 to 50, answer 9). Reuse its odometer, count board, hop arrows and fives rows.
`narration.json` and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene). 1920x1080, stage above y ~ 860, maths >= 48 px
(board cell labels are the one exception, see below), badge "AMC 10-style · Level 4", both pauses `Countdown seconds={5}` with the question card visible,
chime at the END of each reveal line (sol1-count L3, variant-answer L5). The bank has no figure; nothing here is a length or an area.

Prompt (verbatim): "For how many integers \(k\) with \(1 \le k \le 100\) is there no positive integer \(n\) such that \(n!\) ends in exactly \(k\) zeros?"
Choices: A \(16\), B \(17\), C \(19\), D \(20\), E \(24\).

## What differs from the parent
- Range is k = 1 to 100: the board starts at **1, not 0**. There is no cell 0, and "0 counts as missing" is NOT a trap here. No "Sam".
- Three multiples of 125 matter (125, 250, 375), and the count reaches 100 at 405! (parent: 50 at 205!). The skips are counted by formula (16 + 3), not listed aloud.
- Solution 2 is 100 - 81 (parent: 51 - 42, with the count 0 added). All five trap stories are new. Choices, badge and contest are AMC 10.
- The parent's variant (0 to 100) also gives 19, so it is NOT used; the variant here is 1 to 150.

## Figure: count board
100 cells, k = 1 to 100, 5 rows of 20, left to right then down. Cell 80 x 80, x 160 to 1760, y 300 to 700 (cell k: col = (k-1) % 20, row = floor((k-1) / 20)).
Cell labels ~34 px; any number being spoken also appears at >= 48 px in a row or hop label. Reached = light green; skipped = red outline + light red fill.
Skipped cells and the n that skips them: 5 (25), 11 (50), 17 (75), 23 (100), 29 30 (125), 36 (150), 42 (175), 48 (200), 54 (225),
60 61 (250), 67 (275), 73 (300), 79 (325), 85 (350), 91 92 (375), 98 (400).
Rows end at 20, 40, 60, 80, 100, so the pair 60 | 61 breaks across two rows: give each pair one shared tag so it reads as a pair.
Hop arrows go on a separate zoomed number line (y ~ 780) that shows only the counts near the hop, never across board rows.

## Not on screen too early
- Before the pause: board all grey, no factor 5, no 25 or 125, no hops, no value of any factorial.
- 19, a tick on C and any skipped-count total: not before sol1-count L3 (L2 shows `16 + 3 = ?`). L0 shows 16 and L1 shows 3 only.
- The other skipped cells (36 to 98, except those spoken) turn red only in sol1-count L0 and L1. Do not print a running counter.
- 81 not before sol2 L3. 100 - 81 = 19 not before sol2 L4.
- Variant: 122 not before variant-answer L3, 28 not before L5 (L4 shows `150 - 122 = ?`). Nothing but the question on the variant and try2 cards.

## Scenes
- **intro**: L0 odometer card: `n!`, arrow, a long number ending in glowing zeros, pill "zeros: ?". From frame 0. No fives.
- **question**: card and choice row both up from the START of the scene. L1 `n! = 1 x 2 x 3 x ... x n`. L2 marks `1 <= k <= 100`. L3 marks "no positive integer n" and "exactly k zeros". L4 chips pulse as read.
- **asked**: L0 funnel: every n -> count the end zeros of n! -> basket "collected counts". L1 grey board, tag "never collected?".
- **try1**: prompt card and choice row, countdown.
- **sol1-fives**: L0 `10 = 2 x 5`. L1 many 2 tokens, few 5 tokens, "zeros = number of 5s". L2 `5! -> 1`, `10! -> 2`, `20! -> 4`; cells 1, 2, 4 green.
- **sol1-jump**: L0 `25 = 5 x 5`, two tokens. L1 `24! -> 4`, `25! -> 6`, hop over 5, cell 5 red (strong beat). L2 hop 10 -> 12, label `50!`, cell 11 red. L3 cells 17 (`75!`) and 23 (`100!`) red.
- **sol1-125**: L0 `125 = 5 x 5 x 5`, three tokens. L1 hop 28 -> 31, cells 29 and 30 red together. L2 card "first 5: count up by one / each extra 5: skips a number", shown with 25 (one extra) and 125 (two extra).
- **sol1-stop**: L0 flag on cell 100. L1 `500 / 5 = 100`, "plus extra 5s: too far"; then `400!`. L2 three rows: multiples of 5: 80, of 25: 16, of 125: 3.
  L3 show 125 sitting on all three lists (three fives), then `80 + 16 + 3 = 99`. L4 `405! -> 100`, one-step hop 99 -> 100, green "no skip".
- **sol1-count**: L0 the 16 multiples 25, 50, ..., 400 as chips, one red mark each, `16`. L1 chips 125, 250, 375 get a second mark, `+ 3`. L2 `16 + 3 = ?`. L3 `= 19`, tick on C, chime.
- **sol2**: fresh grey board. L0 "count what DOES show up, then subtract". L1 step graph n -> zeros, up only at multiples of 5. L2 `405! -> 100`, line of multiples 5, 10, ..., 405.
  L3 `405 / 5 = 81`, reached cells sweep green. L4 `100 - 81 = 19`, the grey cells left flash red. L5 `4! = 24 -> 0 zeros`, a 0 cell outside the board's left edge, tagged "not in 1 to 100". L6 pill "big range? count what shows up".
- **traps**: one red card per wrong choice, two lines each, in the order A, B, D, E (sums below).
- **variant**: L0 "bigger range". L1 the question with `1 <= k <= 150`. **try2**: same card, countdown.
- **variant-answer**: L0 `600!`. L1 `120 + 24 + 4 = 148`. L2 `605! -> 149`, `610! -> 150`. L3 `610 / 5 = 122`. L4 `150 - 122 = ?`. L5 `= 28`, chime. L6 `24 + 4 = 28`, the four extras labelled 125, 250, 375, 500.
- **recap**: L0 card "5s add zeros, each extra 5 skips a number". L1 "count the extra 5s, or subtract what shows up". L2 `<SignOff start={at(scene, 2, 0.1)} text="Keep that pencil moving!" />`.

## Traps
- A 16: one skip for each multiple of 25 up to 400. Misses the second skip at 125, 250 and 375 (`16 + 3 = 19`). The only story from the bank.
- B 17: `16 + 1`, the extra skip given to 125 only. 250 and 375 need it too (`17 + 2 = 19`).
- D 20: stops at 400! (99 zeros), so 100 looks missing: `19 + 1`. But 405! ends in exactly 100 zeros.
- E 24: `20 + 4 = 24` zeros at the end of 100!. Mixes up k = 100 with n = 100.

## Voice and captions
`caption_digits` is on, with a `captions` map where a lone "one" or "zero" sits next to digits. On screen write `25!`, but never put "!" straight after a plain number (it would read as a factorial).

## Thumb
Chip "AMC 10 Practice", hook **"Missing Endings?"** ("Endings?" red). Figure: the odometer `n! = ...000` big, zeros glowing, over a faded all-grey board with one big "?".
No red cells, no 5s, no 19, no choices. Title shares no key word with it.

## As built (differs from the plan above)
- Board y = 290 (cells 74 px on an 80 px pitch); in `asked` it is smaller (pitch 72) so it fits under the question card, choices and funnel. Zoomed number lines sit at y = 765 (windows 1-12, 14-25, 25-36, 94-101).
- sol1-fives: board only from L2 (cells 1, 2, 4 green; 3 stays grey). sol1-125 L2 is a full card (first 5 / each extra 5, with 25 and 125 rows), board and line gone.
- sol1-stop: board with the STOP flag on cell 100 in L0 only; L1-L4 are equation rows, three "125" chips, and the 99 -> 100 hop. sol1-count: choice row on top, board, 16 chips (two rows) with red dots, pair rings (250 pair tagged "250!" at both row ends).
- sol2: board L0, step graph + rows L1-L2, board again L3-L6 (green sweep, red flash, a dashed 0 cell left of the board).
- Narration reword: traps L7 "a number of zeros" -> "the number of zeros".
- Review pass: `asked` board pitch is 68 px; the sol1-fives chip is under the board; 500 row and "test 400!" stacked at the left; stairs carry their counts. See review.md.
