# Build brief: 2026-12-24-even-digits-by-eight
Question `amc_practice_amc8_number_theory_template:c1-088` (AMC 8, Level 4). Answer **32 (choice C, index 2)**. Variant answer **160**.
Nearest video: `2026-12-21-lionel-uphill-numbers` (same topic: divisible by 8; there the digits rise). Its hundreds tile + ending block idea fits sol1.

Contract: `narration.json` + `verify.py`. Line numbers are 1-based per scene. Shown = said: each new number appears with its line and stays on screen >= 2 s.
try1 / try2: standard pause card, `<Countdown seconds={5}>`, question (try1: with choices) still visible. Never write "mod" on screen.
Colours: primary #0cc281, secondary #7b61ff, traps #ef4343, correct #21c45d. KaTeX rows >= 56 px, one idea per row, never `\tfrac`.
No labelled lengths or areas in this video (digit tiles and rows only), so nothing needs off-scale drawing.

Prompt (verbatim): "How many three-digit numbers have only even digits and are divisible by \(8\)?"
Choices A–E: 8, 16, 32, 40, 60

## Figure
None in the bank. Running visual: a hundreds tile (violet) + a two-digit ending block (green).

## Scenes
- intro: tiles 2 4 8, two stamps "even digits" ✓ and "÷ 8" ✓. question: prompt card on L1 with the choice row; L3 pulses each choice.
- asked: L1 `248 = 31 \times 8`. L2 tiles 2 4 6: "even digits" ✓, "÷ 8" ✗.
- sol1-hundreds: L1 the tiles split. L2 hundreds options 2, 4, 6, 8; 0 ✗. L3 `200 = 25 \times 8`, chips 400, 600, 800 ✓. L4 hundreds tile greys out, ending block glows.
- sol1-endings: chips appear as spoken: 00 (L1), 08 16 24 32 40 48 (L2), 56 64 72 80 88 96 (L3). L4 strike 16, 32, 56, 72, 96. L5 eight chips left; 08 pulses.
- sol1-count: L1 4 hundreds tiles × 8 endings grid, `4 \times 8 = ?`. L2 "32 numbers", choice C ✓.
- sol2: L1–L2 each tile halves: 2 4 8 → 1 2 4. L3 digit row 0 1 2 3 4 doubles to 0 2 4 6 8. L4 "÷ 8 ⇔ half ÷ 4". L5 `100 = 25 \times 4`. L6 endings 00 04 12 20 24 32 40 44. L7 first digit 1 2 3 4, `4 \times 8 = 32`. L8 pill "all even? halve it!".
- traps: L1 A card: one hundreds tile, 8 endings. L2 D card: hundreds 0 in red. L3 B card: endings with a 0 dimmed; 24, 48, 64, 88 stay. L4 `208 = 26 \times 8` ✓. L5 E card: 204, "÷ 4" ✓, "÷ 8" ✗.
- variant card: four tiles, "only even digits, ÷ 8". variant-answer: L1 `1000 = 125 \times 8`. L2 thousands 2 4 6 8 (4). L3 hundreds 0 2 4 6 8 (5). L4 `4 \times 5 = 20`, `20 \times 8 = ?`. L5 "160 numbers".
- recap: hundreds tile drops out, ending block stays; L2 the eight ending chips. SignOff text "Keep exploring!".

## Not before
splitting the tiles before sol1-hundreds L1; "8 endings" before sol1-endings L5; 32 as the COUNT before sol1-count L2 (the chip 32 in the list and the choice row are fine); 160 before variant-answer L5.

## Traps
A 8: one hundreds digit only (bank note). B 16: if endings with a zero were left out, 4 × 4. D 40: hundreds digit 0 allowed (bank note), 5 × 8. E 60: if the test for 4 was used (60 such numbers).

## Thumb
Hook "Even Isn't Enough?". Tiles 2 4 6 beside a big "÷ 8 ?". No endings list, no count.
