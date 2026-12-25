# Build brief: 2026-12-24-eleventh-plus-thirty-seventh
Question `amc_practice_amc8_arithmetic_template:c1-136`. Answer **1** (choice A, index 0). Variant (35th digit of 1/11 + 1/27) answer **4**.
Prompt: "What is the \(50\)th digit after the decimal point in \(\frac{1}{11} + \frac{1}{37}\)?" Choices: 1, 3, 6, 7, 9.
Parent: `2026-12-01-seventh-plus-thirteenth` (NEAR). New script; reuse its digit strip, block brackets and column addition. Sibling, same group: `2026-12-24-seventh-plus-third-2026`.

## Global
Line numbers are 1-based within a scene (`sol1-add L2`). `caption_digits` is on, with `captions` overrides: keep them. Math at 48 px or more, stage above y = 860.
Right answers green #21c45d, traps red #ef4343, main accent #0cc281, second accent #7b61ff. Full question + A-E chips on screen by about 8 s; each chip pulses
as it is read. try1 / try2: PauseCard + 5 s countdown (hold 5), question still visible (try2: the variant question, no choices). Recap last line: SignOff card.
The chosen chip turns green, with the chime at the END of the line, only on the reveal line. Badge "AMC 8-style · Level 4".
No figure in the bank, nothing is to scale: only fraction cards, digit strips (one tile per digit, place numbers under them) and equation rows.
Colors: 1/11 row green accent, 1/37 (1/27) row violet, sum row dark. The target place has an amber outline (#f59f0a).

## Scenes
- intro: `1/11 + 1/37` big, then a strip `0. ? ? ? … ?` with a "50th" tag on the last tile. Blank tiles only.
- question: L2 the two fractions. L3 full prompt card, "50th digit" underlined. L4 chips.
- asked: strip of blank tiles; L1 place labels 1, 2, 3 …; L2 jump to a tile labelled 50, "?".
- sol1-decimals: L2 `100 ÷ 11 = 9 R 1`, tiles 0 9 drop into places 1-2. L3 the remainder 1 loops back, strip 09 09 09 …. L4 `37 × 27 = 999`, `1000 ÷ 37`.
  L5 `27 R 1`, tiles 0 2 7 drop into places 1-3, strip 027 027 ….
- sol1-add: L1 brackets of 2 over the top strip, of 3 over the lower; both edges meet at place 6 (line there). L2 the two rows 090909 / 027027 in columns.
  L3 column addition, result 117936 written right to left with its carries. L4 tag "no 7th digit → no carry out", block bracket.
- sol1-land: L1 eight block pills sliding along (×8 counter), `6 × 8 = 48`, ruler tag 48. L2 two blank tiles 49, 50; amber on 50; the block's 2nd tile outlined, not filled in the ninth block.
  L3 tile 50 fills with 1, chip A green.
- sol2: zoom on the columns of places 50 and 51, two rows. L2 9 in the top row, tag "even place". L3 `3 × 16 = 48`. L4 `027`, its 2 drops to place 50. L5 `9 + 2 = 11`, write 1, small 1 flies left.
  L6 place 51 lights up with "?". L7 `0 + 7 (+ 1) = 8`, "no carry". L8 pill.
- traps: L1 C 6 = place 48, end of the 8th block. L2 D 7 = place 51. L3 E 9 = the top row alone. L4-5 B 3: wrong bracket of 5 on the block, `2 + 3 = 5`, `5 × 10 = 50`, fifth tile 3 red;
  then the meeting line at 6.
- variant: `1/11 + 1/27`, "35th digit?".
- variant-answer: L1 `27 × 37 = 999`, strip 037 037. L2 `090909 + 037037 = 127946`. L3 five pills to 30, places 31-35 blank, amber on 35. L4 lands on 4 (green). L5 columns 35 and 36: `0 + 3`, `9 + 7 = 16`, carry 1 → 4.
- recap: L1 two blocks add into one. L2 "place ÷ block length → remainder → digit". L3 "remainder 0 → last digit", then SignOff.

## Not on screen early
Any decimal digit, "block" or "6" as a length before sol1-decimals; the sum 117936 before sol1-add L3; a 1 in tile 50 or chip A lit before sol1-land L3;
37 × 27 used for 1/27, the block 127946 and a marked 4 only in variant-answer (L1, L2, L4).

## Traps
A is right. B 3 thinks the block has 2 + 3 = 5 digits. C 6 stops at place 48. D 7 one place too far. E 9 reads 1/11 alone.

## Thumb
Chip "AMC 8 Practice". Hook: "Jump to the **50th**". Figure: `1/11 + 1/37 = 0. ? ? ? … ?`, last tile glowing. No digits of any decimal, no 1 in the tile.
