# Builder brief: 2026-12-25-squares-keep-their-tail

Question id: `amc_practice_amc10_mixed_template:c4-114` (AMC 10, level 4)

Prompt: A positive integer n is called self-ending if n^2 ends in the digits of n. For example, 25 is self-ending because 25^2 = 625. What is the sum of all self-ending numbers less than 1000?
Choices: A 1001 · B 1038 · C 1102 · D 1113 · E 1114. Answer **E = 1114** (1, 5, 6, 25, 76, 376, 625).

Core trick: n^2 ends in n exactly when n(n-1) ends in enough zeros (automorphic numbers); neighbors share no factor, so all the 2s and all the 5s each go into one of them.

`verify.py` asserts everything (brute force, both solutions, traps, variant = 9376). 60 lines, no scene or audio made yet.
Hook pattern: **which is bigger / guess first** ("Over fifty, or under ten?"), paid off in sol1-sum L1. Sign-off: "Now go try the variant again without me!".
Chapters: The question / Solution 1: Digit by Digit / Solution 2: Check the Neighbors / Common traps / Your turn: a variant / Recap. (L1 = the first line of a scene.)

Title: "25² Ends in 25. What Else Does That? | AMC 10 Number Theory" · **Thumb hook: "Same Tail?"**
Pairs considered: "Squares That End in Themselves"/"How Many?"; "Only 625? Keep Looking!"/"Same Tail?"; "The Self-Ending Number Hunt"/"Find All of Them"; "It's Not 1001!"/"One Is Missing";
chosen "25² Ends in 25. What Else Does That?"/"Same Tail?". It beats "Squares That End in Themselves" because it gives a checkable example and then asks the puzzle's own question. Title and hook share no word.

## Global rules
- 25 and 625 = 25² are given in the question, so they may show from frame 0. But don't list 625 as a self-ending NUMBER before sol1-three L2.
- Never show 76 before sol1-six L5, 376 before sol1-three L4, the total 1114 as a result (or highlight E) before sol1-sum L3. The plain choice row may show the choices.
- Never show how many numbers there are (no fixed row of 7 empty slots) before sol1-sum L1. The list tray grows as numbers are found.
- Variant: no 9 as the front digit and no 9376 before variant-answer L4.
- Colours: matching ending digits ("tail") = purple #7b61ff, in the number AND in its square; the unknown digit d / h / t = amber; survivors = green; red only for wrong or crossed-out things.
- Write endings with their zeros: `00`, `01`, `000`, `001`, always with a leading "…" (`…01`), so they never look like the number 1.
- In square expansions, dim the pieces that can't reach the digits we look at; don't delete them. `=` only between truly equal things; for "last digit of", write the words "last digit of".
- KaTeX >= 48 px, one idea per row, rows end before x = 1880. Stage above y = 860. Captions come from the `captions` map in narration.json: reword a line → change its key too.

## Shared figure A: the ending tree (sol1-ones to sol1-sum, small in recap)
Three columns, grows left to right; node = rounded box 170 × 90, digits 60 px.
Column 1 "1 digit", x centre 230; column 2 "2 digits", x 560; column 3 "3 digits", x 890. Rows y = 270, 410, 550, 690:
`…0 → …00 → …000` / `…1 → …01 → …001` / `…5 → …25 → …625` / `…6 → …76 → …376`.
Rows 1 and 2 in grey after their first node (row 2's first node is the number 1, green). Rows 3 and 4 green. New digit = amber when it appears, then purple.
A node appears only when its digit is found; before that show `?` in front (`…?5`). Working goes on the right panel, x 1030–1860.
In sol1-five to sol1-three the tree may shrink to 0.8, anchored top left.

## Shared figure B: neighbors number strip (sol2)
Two touching tiles, left `n − 1`, right `n`, each 260 × 140, × between them, product below. Purple zeros at the end of the product. A tile holding the 5s gets an amber tag (`×5`, `×25`, `×125`), one holding the 2s a green tag (`×2`, `×4`, `×8`).

## List tray (from sol1-ones L4)
Bottom row y 770–840: "Our list:" then chips 1, 5, 6, then 25, 76, then 625, 376 as found. No empty slots.

## Scenes
**intro** (<= 8 s): frame 0 already shows `25² = 625`, huge, centred. L1: the 25 and the last two digits of 625 turn purple together. L2: two big guess cards "over 50" and "under 10", with "less than 1000" above them. Highlight neither.

**question**: full question card on L1, with the example `25² = 625` in it. L1 highlight "ends in the digits of n". L2 highlight "sum of all" and "less than 1000". L3 hold. L4 choices A, B, C pop in as read; L5 D, E.
**asked**: L1 `12² = 144`, 12 beside the last two digits 44, red cross. L2 three plain headings "1 digit", "2 digits", "3 digits", and "add them ALL".
**try1**: pause card, countdown 5 (= hold), question + choices visible.

**sol1-ones** (chapter): L1 "1 to 999" strip fades; three digit slots `□ □ □`, the right one lights up first. L2 column sum `…3 × …3 = …9`: only the last digits lit, in neutral ink.
L3 grid of ten: `0→0, 1→1, 2→4, 3→9, 4→16, 5→25, 6→36, 7→49, 8→64, 9→81`, ones digit lit; 0, 1, 5, 6 turn green, the rest fade. L4 these four become column 1 of figure A; chips 1, 5, 6 enter the list tray; 0 keeps a grey tag "ending only".
**sol1-five**: L1 column 2 opens: `…?0, …?1, …?5, …?6`. L2 right panel, row 5 active: number `d 5` = `10d + 5`; `(10d + 5)² = 100d² + 100d + 25`, term by term (show where the middle comes from: `2 · 10d · 5`).
L3 brace "whole hundreds" under the first two terms, 25 turns purple; node `…25`, chip 25.
**sol1-six**: L1 `(10d + 6)² = 100d² + 120d + 36`, dim `100d²`. L2 rewrite in tens: `120d = 12d` tens, `36 = 3` tens `+ 6`; split `12d = 10d + 2d` and dim the 10d tens (whole hundreds). L3 "tens digit = last digit of 12d + 3 = last digit of 2d + 3".
L4 `2d + 3 = d + (d + 3)`: the first d lines up with the wanted digit d, box `d + 3` amber, "must end in 0". L5 `d + 3 = 10 → d = 7`; `76² = 5776` with both 76s purple; node `…76`, chip 76. Chime not used here.
**sol1-two-left**: L1 `(10d + 1)² = 100d² + 20d + 1`; "last digit of 2d must be d": `2d = d + d`, so the extra d ends in 0 → `d = 0`. Node `…01`. L2 `(10d)² = 100d²` ends in `00` → node `…00`. L3 column 2 complete: 00 and 01 grey, 25 and 76 green.
**sol1-three**: L1 column 3 opens: `…?00, …?01, …?25, …?76`. L2 `(100h + 25)² = 10000h² + 5000h + 625`, brace "whole thousands", 625 purple; `h = 6`; node and chip 625.
L3 `(100h + 76)² = 10000h² + 15200h + 5776`; in hundreds: `15200h = 152h` hundreds, 5776 has a 7 there; "hundreds digit = last digit of 152h + 7 = last digit of 2h + 7". L4 `2h + 7 = h + (h + 7)`, `h + 7 = 10 → h = 3`; node and chip 376; small check `376² = 141376`.
L5 `(100h)² = 10000h²` ends in 000, `(100h + 1)² = 10000h² + 200h + 1` → hundreds digit = last digit of 2h → `h = 0` in both; nodes `…000`, `…001` grey.
**sol1-sum**: L1 list tray moves to the centre; counter "7 numbers"; the intro's "under 10" card with a check. L2 pairs slide together: `5 + 6 = 11`, `25 + 76 = 101`, `376 + 625 = 1001`, and the single 1. L3 `11 + 101 + 1001 + 1 = 1114`; choice E green, chime at the line end.

**sol2-idea** (chapter): L1 column subtraction `625 − 25 = 600`, tails cancel to purple zeros. L2 `n² − n = n(n − 1)`, then figure B with `n − 1` and `n`. L3 tiles `24 × 25 = 600`, two purple zeros under "2 digits". L4 "3 digits → n(n − 1) is a multiple of 1000", then `1000 = 8 × 125`.
**sol2-split**: L1 multiples of 2 as every second mark, multiples of 5 as every fifth mark on a short number line; neighbors never land on two marks of the same colour (mark 0–10). L2 figure B: tag `×125` on one tile, `×8` on the other, then swap them ("either way round").
L3 both tags on one tile → "multiple of 1000", red cross. Small note: "n − 1 and n are between 99 and 999".
**sol2-check**: L1 seven chips 125, 250, 375, 500, 625, 750, 875; 250, 500, 750 fade ("neighbors are odd, so no 8"). L2 rows for the four odd ones with both neighbors: `124 · 125 · 126`, `374 · 375 · 376`, `624 · 625 · 626`, `874 · 875 · 876`. Do not mark any yet.
L3 376 = 8 × 47 and 624 = 8 × 78 turn green, the other six cross out; tiles `375 × 376 → n = 376` and `624 × 625 → n = 625`. L4 two mini rows: `24 × 25 = 600`, `75 × 76 = 5700`, then `4 × 5 = 20`, `5 × 6 = 30`; n is the right tile each time.
L5 `0 × 1 = 0`; the seven chips again. L6 two small cards "Digit by digit: no tricks" / "Neighbors: less algebra".

**traps** (chapter): four cards, red headers, the list of seven on each with the forgotten numbers struck. L1 A `376 + 625 = 1001`. L2 B `1114 − 76 = 1038`. L3 C `1114 − (1 + 5 + 6) = 1114 − 12 = 1102`. L4 D `1114 − 1 = 1113`, and `1² = 1` with a green check.

**variant** (chapter): card "Exactly one four-digit number is self-ending. Which one?" L2 slots `□ □ □ □`, the last three get a purple bracket "must already work".
**try2**: pause, countdown 5, variant card and slots visible; no candidates filled in.
**variant-answer**: L1 two rows `t 625`, `t 376`; small grey note "`…000` and `…001` force t = 0, as before". L2 `(1000t + 625)² = 1000000t² + 1250000t + 390625`; first two pieces "whole ten-thousands"; the 0 in 390**0**625 lit; `t = 0 → 0625`, red cross "not four digits".
L3 `(1000t + 376)² = 1000000t² + 752000t + 141376`; in thousands: `752t + 141` → "last digit of 2t + 1". L4 `2t + 1 = t + (t + 1)`, `t + 1 = 10 → t = 9`; 9376 green + chime; small check `9376² = 87909376`, tail purple.
**recap**: L1 figure A small, rows 3 and 4 lighting left to right. L2 figure B with `375 × 376 = 141000`, "3 digits → 3 zeros". L3 `<SignOff text="Now go try the variant again without me!" />`.

## Voice watch
Single letters d, h, t: if `--check` flags one, write "the digit d". "n squared minus n" is always on screen as `n² − n`. Keep "zero", never "oh".

## Thumb (`<slug>-thumb`, ThumbFrame)
Chip "AMC 10 Practice". Hook "Same / Tail?" ("Tail?" in red, 96 px or more). Figure, right half: big `25² = 625` (150 px, both 25s purple), below it `□□² = …□□` in the same size with purple empty boxes and a "?" over them. No 76, 376, 1114, no choice row.
