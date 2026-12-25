# Build brief: 2026-12-24-even-digits-by-nine
Question `amc_practice_amc8_mock_test_template:c2-406` (AMC 8, Level 4). Answer **10 (choice C, index 2)**. Variant answer **11**.
Nearest video: `2026-12-21-lionel-uphill-numbers` (same topic only: digits + divisibility; its test is for 8, ours is a digit sum). Nothing to reuse but stock scenes.

Contract: `narration.json` + `verify.py`. Line numbers are 1-based per scene. Shown = said: each new number appears with its line and stays on screen >= 2 s.
try1 / try2: standard pause card, `<Countdown seconds={5}>`, question (try1: with choices) still visible. Never write "mod" on screen.
Colours: primary #0cc281, secondary #7b61ff, traps #ef4343, correct #21c45d. KaTeX rows >= 56 px, one idea per row, never `\tfrac`.
No labelled lengths or areas in this video (digit tiles and rows only), so nothing needs off-scale drawing.

Prompt (verbatim): "How many three-digit whole numbers are divisible by \(9\) and have only even digits?"
Choices A–E: 8, 9, 10, 12, 15

## Figure
None in the bank. Running visual: three digit tiles + a round "sum" badge.

## Scenes
- intro: three empty tiles, chip "even digits only", badge "÷ 9". question: prompt card on L1 with the choice row; L3 pulses each choice.
- asked: L1 tiles 0 2 4 6 8; 0 bounces off the first place. L2 tiles 2 2 8, "÷ 9" ✗.
- sol1-sum: L1 "digit sum = multiple of 9". L2 `8 + 8 + 8 = 24`. L3 chips 9, 18, 27; 27 ✗. L4 "even + even + even = even", 9 ✗, 18 glows.
- sol1-sets: tree by largest digit. L2 8 → rest 10 → {8,2}, {6,4}. L3 6 → rest 12 → {6,6}. L4 `4 + 4 + 4 = 12` ✗ stop. L5 three set cards {2,8,8}, {4,6,8}, {6,6,6}.
- sol1-count: L1 card 1 fans out 288, 828, 882, tag 3 (these numbers may show unspoken). L2 card 2: `3 \times 2 \times 1 = 6`. L3 card 3: 1. L4 `3 + 6 + 1 = ?`. L5 "10 numbers", choice C ✓.
- sol2: four rows, first digit 2, 4, 6, 8; rest 16, 14, 12, 10; pairs as chips; count bars 1, 2, 3, 4 grow into a staircase. L6 `1 + 2 + 3 + 4 = 10`.
- traps: L1 B card, set {6,6,6} crossed out, `3 + 6 = 9`. L2 D card, 666 shown three times, two copies struck. L3 A card: first two set cards, `3 + 6 = 9`. L4 E card: `3 + 6 + 1`.
- variant card: "divisible by 9, only odd digits". variant-answer: L1 `9 + 9 + 9 = 27`, chips 9 and 27 kept, 18 not shown. L2 {9,9,9} → 1. L3 9 + 0 + 0 ✗. L4 cards {7,1,1}, {5,3,1}, {3,3,3}. L5 `1 + 1 + 1 = 3` ✗ stop. L6 tags 3, 6, 1, then + 1. L7 "11 numbers".
- recap: sum badge, then set cards; "even or odd?" stamp. SignOff text "See you at the next one!".

## Not before
18 as THE sum before sol1-sum L4; any set card before sol1-sets L2; 10 as the count before sol1-count L5 (choice row excepted); 11 and the odd sets before variant-answer.

## Traps
A 8: too small, two sets already give 9. B 9: forgot 666. D 12: counted 666 three times. E 15: too big, the three sets give only 3, 6 and 1. (Bank has no notes: keep "if you".)

## Thumb
Hook "Who Makes The Cut?". Tiles `? ? ?` with chips 0 2 4 6 8 around them and a big "÷ 9". Never the sum 18, a digit set, or the count.
