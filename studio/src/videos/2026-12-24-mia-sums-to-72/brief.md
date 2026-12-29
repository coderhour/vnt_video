# 2026-12-24-mia-sums-to-72 (amc_practice_amc8_number_theory_template:c1-913)
**Answer:** 25, choice C (index 2). The only sums are 23 + 24 + 25 and 4 + 5 + … + 12. **Variant** (total 80): 18, from 14 + 15 + 16 + 17 + 18 only.
**Prompt (verbatim):** Mia writes \(72\) as a sum of two or more consecutive positive integers in every possible way. What is the largest number she uses?
**Choices:** A 12, B 24, C 25, D 36, E 37. No figure.
**Nearest video (NEAR):** 2026-11-17-consecutive-sum-150 asks for the LONGEST run; here we want the largest number. Its middle-number and
pairing animations fit sol2-odd and sol2-even. Lines are scene:line, counted from 0. `captions` in narration.json carries every formula as it should look on screen. Shown == said: no extra numbers.

## Look
Number tiles in a row (rounded squares, 110 px). Middle tile purple #7b61ff, largest tile outlined amber, sums on a row below. Tiles that are not
yet named show "?" or stay blank. No figure to scale, so no ruler issue.

## Not on screen early
- Before sol1-short:2: no 24 (choice chips excepted), no tiles for 72. 
- **25 as a tile or result only from sol1-longer:4.** In sol1-short:3–4 the outer tiles read "1 less" and "1 more"; in sol1-longer:0–3 the top
  tile stays "?". The 23 tile may show from sol1-longer:0, never the 25.
- The run 4 to 12 only from sol2-odd:4. Variant: 14, 15, 17, 18 stay blank until variant-answer:5 (:4 shows 13 as the extra tile).

## Scenes
- intro:0 a big 72 breaks into a row of blank tiles, "?" on the last one.
- question:0 card + choice row; :1 72 and "consecutive positive integers" light up; :2 "two or more", "every possible way"; :3 "largest number", then chips in order.
- asked:0 tiles 7, 8, 9; :1 amber ring on the last tile of a blank row. try1:0 pause, countdown 5.
- sol1-short:0 a short row of tall tiles beside a long row of small ones; :1 two blank tiles "odd" "even", sum "odd", 72 "even", red cross;
  :2 72 ÷ 3 = 24, three equal tiles of 24; :3 one unit moves from the left tile to the right tile, labels "1 less", "1 more"; :4 last tile ringed.
- sol1-longer:0 tile 22 slides in on the left; :1 bracket over the three = 72, then "72 + 22" too much; :2 the row shifts up, the sum bar grows;
  :3 last tile "?" pulses; :4 reveal 25, C green, chime at line end.
- sol2-odd:0 heading "odd count"; :1 count × middle; :2 divisors 1, 3, 9; :3 "1" crossed out, 23 + 24 + 25; :4 72 ÷ 9 = 8, tiles 4 to 12, 8 purple.
- sol2-even:0 arcs pair first and last, moving inward; :1 each arc "odd + even = odd"; :2 pairs × pair sum = 72, 1, 3, 9; :3 9 → 8 pairs → 16
  numbers, last tile "≥ 16" against 9, red cross; :4 3 and 1 crossed out; :5 both sums, 12 and 25 ringed; :6 pill.
- traps:0 A; :1 B; :2 D; :3 E.
- variant:0–1 card with 80. try2:0 pause.
- variant-answer:0 two tiles crossed out; :1 80 ÷ 3 not whole; :2 two arcs of 40, "even, not odd", cross; :3 80 ÷ 5 = 16, two blank tiles each side;
  :4 tile 13 tries to join, cross; :5 reveal 18, then 14 to 18 fill in.
- recap:0 rows of 2, 3, 4 tiles; :1 total ÷ odd count = middle; :2 sign-off "Keep counting on!".

## Traps
- A 12: largest number of the run of nine only. - B 24: the middle of the run of three. - D 36: half of 72, but 36 + 36 repeats a number.
- E 37: 36 + 37 = 73, one too many.

## Thumb
Chip "AMC 8 Practice", hook "Mia's Biggest?". A big 72 with an equals sign and a row of blank tiles joined by plus signs, "?" on the last tile.
Not three or nine tiles (use five with "…"), no 24, 25 or 12.

## As built (Composition.tsx)
- Own blocks (Tiles, Arcs, Brace, Win, EqSplit); nothing imported from another video. Choice row visible from question:0 (before 8 s) and on asked / try1.
- asked: card + choices + tiles 7, 8, 9 and a blank row with "?" on the last tile. sol1-short:3 tiles read "1 less" / 24 / "1 more" with a small unit moving left to right (no 23 / 25).
- sol1-longer: row 22, 23, 24, ? with a "= 72" brace, "72 + 22" too much, a 72 bar plus red "bigger"; reveal 25 + badge + chime.
- sol1-longer:3 the 22 leaves, so the reveal shows only 23, 24, 25. sol2-odd:0–1 five blank tiles, the middle one purple on "middle".
- sol2-even:0–1 six blank tiles, nested arcs with "odd" above each arc's top (no label box), odd / even tags on their words; :3 chip chain 9 -> 8 pairs -> 16 numbers -> last ≥ 16, red "too big"; :4 divisors struck.
- Traps A–E: header chip + tiles; D strikes the two 36 tiles (idea), E shows 36 + 37 = 73. Variant has no choice row. Thumb: 72 = [ ] + [ ] + … + [?], hook "Mia's Biggest?".
