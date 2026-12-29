# Build brief: 2026-12-24-one-two-three-all-used

AMC 8-style, Level 4, `amc_practice_amc8_counting_template:c1-130`. Answer **150 (choice C, index 2)**. Variant answer **36 (four-digit numbers from 7, 8, 9, all used)**.
Bank prompt (verbatim on the card): "How many five-digit numbers use only the digits \(1\), \(2\) and \(3\), with each of these digits used at least once?"
Choices A-E: 93, 147, 150, 153, 243.
No parent: written new. Same idea in `2026-12-21-seven-digit-code` (sol2), but that one also bans equal neighbours; no numbers shared. L numbers are 1-based within a scene.

## Global rules
- Question card (verbatim prompt) and the choice row A-E on screen from the start of `question` and through try1.
- Shown = said: per line show only the numbers spoken in it, plus the standing figure. One equation per row, KaTeX >= 56 px, other numbers >= 48 px.
- Traps in red #ef4343, right counts in green #21c45d, primary #0cc281, secondary #7b61ff. Badge "AMC 8-style · Level 4".
- Pause scenes: `Countdown seconds={5}`. Sign-off: `SignOff`. Tiles are all the same size (no lengths carry meaning).
- The answer appears first in its own reveal line (green tick on its chip, chime at the line's end); same for the variant.

## Figure
Five empty square tiles in a row; digit colours 1 = #0cc281, 2 = #7b61ff, 3 = orange. Three key chips 1, 2, 3 above.

## Scenes
- intro: five empty tiles, the chips 1, 2, 3 hop above them.
- question L2-L4: card + choices; chips pulse, then "at least once", then the choice chips one by one.
- asked: L1 tiles fill 1 2 3 3 1, green tick, chips 1, 2, 3 all lit. L2 tiles 1 1 2 2 1, chip 3 stays grey, red cross.
- sol1-all: L2 each tile shows "3 choices"; row 3 × 3 × 3 × 3 × 3 = 243. L3 the box "all numbers" (243) gets a minus slot.
- sol1-miss: L1-L2 chip 3 crossed out, each tile "2 choices"; row 2 × 2 × 2 × 2 × 2 = 32 (held into L3). L3 three overlapping circles "no 1", "no 2", "no 3";
  "32 in each circle" beside them (never inside a region: the part in one circle only holds 30), row 3 × 32 = 96. L4 row 243 − 96 = 147 with a "?".
- sol1-back: L1 tile row 11111, its pill travels into the overlap of "no 2" and "no 3" (those two circles thick). L2 badge "taken away 2 times". L3 22222 and 33333
  land in the other two overlaps, their two circles thick; the centre stays empty. L4 copies of the three pills leave the circles, "put back once each", row 147 + 3. L5 = 150.
- sol2: L2 1, 2, 3 on three spots, two empty grey "extra" spots. L3 two pattern cards, "3 + 1 + 1" and "2 + 2 + 1" (coloured dots).
- sol2-three: L1 11123, "which digit is the triple: 3 ways" (stays). L2 singles 2 then 3 drop in: 5 × 4 = 20. L3 the 1s fill the rest (12131), 3 × 20 = 60.
- sol2-pairs: L1 11223, "which digit is single: 3 ways". L2 "its spot: 5 ways", then four tiles left. L3 (4 × 3) / 2 = 6 above the six ways to pick two of four
  tiles, "smaller pair: 6 ways"; the three factors stay listed on the left. L4 3 × 5 × 6 = 90, then 60 + 90 = 150. L5 pill "few repeat patterns".
- traps: one card per letter. A 96 − 3 = 93 (the union of the circles); B took away the 3 groups, "+ 3" never put back; D "+ 6" struck, "+ 3", 11111 out twice,
  back just once; E "each digit used" struck.
- variant: four tiles, chips 7, 8, 9, no choices.
- variant-answer: L1 81; L2 2 × 2 × 2 × 2 = 16, 3 × 16 = 48; L3 7777, 8888, 9999 return; L4 81 − 48 = 33, 33 + 3; L5 36.
- recap: card "count all → take away the misses → put back what left twice".

## Not on screen early
No circles, no "243 − …", no repeat patterns before try1 ends. 150 as a result only from sol1-back L5; 36 only at variant-answer L5.

## Traps
A 93 = numbers that miss a digit. B 147 = never adds the 3 back (own reading). D 153 = adds 6 (bank note). E 243 = ignores "at least once" (bank note).

## Thumb
Hook "Nobody Left Out?" Figure: chips 1, 2, 3 above five empty tiles, "?" in the tiles. No circles, no 243.
