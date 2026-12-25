# Builder brief: 2026-12-24-four-more-pencils

Question `amc_practice_amc8_number_theory_template:c1-333` (AMC 8, level 4), NEAR: no parent scenes reused.
Prompt: Mrs. Ruiz has \(84\) erasers and between \(100\) and \(150\) pencils. The greatest number of identical kits she can make, using all of them, is \(12\). If she had \(4\) more pencils, that greatest number would be \(28\). How many pencils does she have?
Choices: A 108, B 112, C 120, D 132, E 144.
Answer 108 = A (index 0). GCF(84, 108) = 12, GCF(84, 112) = 28. Variant answer 162: GCF(90, 162) = 18, GCF(90, 165) = 15.

## Figure (all new)
Two supply boxes: erasers (violet #7b61ff, "84") and pencils (green #0cc281, "?"), and a stack of identical kit bags. Bags show icons only, no per-kit counts before sol1-check.
Main device from sol1 on: a row of number cards. Clue-one cards are green outlined; the +4 row sits exactly below with small "+4" arrows.

## Scenes (lines 0-based)
- intro: pencil box + "4 more" → bag counter flips 12 → 28.
- question: L1 erasers 84; L2 pencils "100 to 150"; L3 "most kits = 12"; L4 "+4 pencils: most kits = 28"; L5 "pencils = ?"; L6 choices one by one.
- asked: L0 bags filling evenly with leftover tray "0"; L1 "greatest kits = GCF(erasers, pencils)"; L2 clue cards "GCF(84, P) = 12" and "GCF(84, P + 4) = 28". try1: pause card, 5 s.
- sol1-list: L0 "P = multiple of 12". L1 number line 100 to 150. L2 cards 108, 120, 132, 144 in turn, same style. L3 grey cards 96 and 156 outside the range.
- sol1-test: L0 "P + 4 = multiple of 28". L1 +4 arrows, cards 112, 124, 136, 148. L2 "28 × 4 = 112" glows, a loose card 140 floats by with no partner. L3 "112 − 4 = ?". L4 reveal 108. L5 badge A.
- sol1-check: L0 84 = 12 × 7, 108 = 12 × 9 (7 erasers and 9 pencils per kit). L1 circle 7 and 9. L2 84 = 28 × 3, 112 = 28 × 4.
- sol2: L0 multiples of 28 marked on a line, wide gaps, next to multiples of 12. L1 range 104 to 154. L2 112, 140. L3 −4 → 108, 136. L4 cross on 136 (12 × 11 = 132, 12 × 12 = 144), tick on 108 = 12 × 9.
- traps: five choice cards with two columns "clue 1", "clue 2 (+4)". L0 B: "after +4" tag. L1-2 E: tick, then 148 cross. L3 C: tick, 124 cross. L4 D: tick, 136 cross.
- variant / try2: stickers 90, cards "150 to 200", "most packs = 18", "+3 cards: 15". variant-sol: L0 162, 180, 198 same style. L1 165, 183, 201. L2 15 × 11 = 165, "165 − 3 = ?". L3 reveal 162; then small check 90 = 18 × 5, 162 = 18 × 9; 90 = 15 × 6, 165 = 15 × 11.
- recap: two clue cards meeting on one number card; SignOff on L2 "Bye for now!".

## Must not be on screen early
108 may appear only as one plain candidate (choice row, lists) before sol1-test L4: no tick, colour or badge. Same for 162 before variant-sol L3.

## Traps
B 112: count after the 4 extra. E 144: largest candidate from clue one. (choice_notes.) C 120 and D 132: fit clue one, fail clue two (no bank note, no slip claimed).

## Thumb
Hook "12 or 28 Kits?" Figure: pencil box with "?" and a "+4" bundle beside it, eraser box "84". No 108, no 112.
