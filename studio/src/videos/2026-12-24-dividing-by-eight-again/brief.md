# Build brief: 2026-12-24-dividing-by-eight-again
AMC 8-style, question `amc_practice_amc8_number_theory_template:c1-652` (Level 4). Answer **7** (choice B, index 1). Variant (27^k into 30!) answer **4**.
Nearest: `2026-11-18-threes-in-100-to-200` (NEAR: its block towers in layers, `Towers` / `LChip`, fit sol1-layers).
Sibling `2026-12-24-twelves-from-one-to-twenty` uses recipe cards and trays: keep this one different (packs of three, peeling rows).
Prompt (verbatim): "Here \(n!\) means \(1 \times 2 \times \cdots \times n\). What is the largest whole number \(k\) such that \(8^k\) divides \(25!\)?"
Choices A-E: 6, 7, 8, 11, 22. The bank has no figure. Line numbers are 1-based inside each scene.

## Must not be on screen early
- Before sol1 L3: no 8 = 2 x 2 x 2, no twos highlighted, no counts.
- 7 as a result, the tick on B and the finished packs only at sol1-share L3; L2 shows "22 / 3 = ?". No "22 = 3 x 7 + 1" before L3.
- Variant: 4 and the finished packs only at variant-answer L5 (L4 ends "14 / 3 = ?").

## Scenes
- intro: strip 1 x 2 x 3 x ... x 25 with the label "25!", then "/ 8 / 8 / 8 ... ?".
- question: prompt card; L2 pulses n!; L3 pulses 8^k and 25!; L4 choice row.
- asked: L1 25! = 1 x 2 x 3 x ... x 25. L2 8^k = 8 x 8 x ... x 8 (k of them).
- try1: countdown 5 s, question visible.
- sol1: number tiles 1 to 25. L1 rings on 8, 16, 24. L2 tiles 2 and 4 slide together: 2 x 4 = 8. L3 8 = 2 x 2 x 2, price tag "one 8 = three 2s". L4 counter "2s: ?".
- sol1-layers: tower of blocks over each even tile. L1 layer 1: 12 (2, 4, ..., 24). L2 layer 2: 6 (4, 8, 12, 16, 20, 24). L3 layer 3: 3 (8, 16, 24).
  L4 layer 4: 1 (16); 32 struck out, "32 > 25". L5 12 + 6 + 3 + 1 = 22.
- sol1-share: L1 the 22 blocks flow toward empty packs of three. L2 22 / 3 = ?. L3 seven full packs and one spare block, k = 7, tick on B, chime at the end.
  L4 the spare block shakes in a pack with two empty slots.
- sol2: peeling rows. L1 row 1 to 25, the odd tiles fade. L2 2, 4, ..., 24 each drop a 2 and turn into 1, 2, ..., 12 (counter +12).
  L3 row 1 to 12: 2, 4, 6, 8, 10, 12 drop a 2 -> 1 to 6 (+6), odd ones fade. L4 row 1 to 6: 2, 4, 6 -> 1, 2, 3 (+3). L5 row 1, 2, 3: 2 -> 1 (+1).
  L6 12 + 6 + 3 + 1 = 22. L7 7 x 3 = 21 fits in 22; 8 x 3 = 24 doesn't (red). L8 halving chain 25 -> 12 -> 6 -> 3 -> 1.
- traps: A 6 = (12 + 6) / 3, layers 3 and 4 greyed out. C 8 = 22 / 3 rounded up, the eighth pack holds one block. D 11 = 22 / 2, a pack of two reads "4".
  E 22 = the blocks not packed at all.
- variant / try2: card "27^k divides 30!, largest k?".
- variant-answer: L1 27 = 3 x 3 x 3. L2 layers 10 (3, 6, ..., 30), 3 (9, 18, 27), 1 (27). L3 81 struck out. L4 10 + 3 + 1 = 14, then 14 / 3 = ?. L5 four packs and two spare blocks, k = 4, chime.
- recap: L1 8 -> 2 x 2 x 2 and the towers; L2 22 / 3 -> 7, spare block greyed. Sign-off text "Happy factoring!".

## Thumb
Hook "Then you're stuck?" (last word red). Figure: "25!" as a big block with an 8-shaped cutter beside it. No twos, no packs, no 7, no 22.
