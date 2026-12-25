# 2026-12-24-ten-or-twelve-not-fifteen

Question `amc_practice_amc8_number_theory_template:c1-823` (AMC 8-style, Level 5). Answer **134** (choice B, index 1). Variant answer **50**.
Prompt: "How many whole numbers from \(1\) to \(1000\) are multiples of \(10\) or \(12\) but not multiples of \(15\)?"
Choices A-E: 117, 134, 150, 167, 183.
Parent: `2026-12-14-six-or-ten-sieve` (TWIN). Difference: here the kicked out numbers (x 30, 33 of them) are more than the overlap (x 60, 16).

## Scenes
- intro / question / asked / pause: two equal circles "x 10", "x 12", a red "x 15" stamp; question card and the five choices.
- Solution 1 (Venn): 100 multiples of 10, 83 of 12, 16 of 60, so 183 - 16 = 167 on the list. A multiple of 15 on the list is a multiple of 30
  (a dashed region covering the overlap and part of the x 10 circle): 33 of them. 167 - 33 = 134.
- Solution 2 (two piles): x 10 not x 30 = 100 - 33 = 67; x 12 not x 60 = 83 - 16 = 67; the piles share nothing; 67 + 67 = 134.
- traps, variant, pause, variant answer, recap.

## Traps
- E 183: adds both circles and never removes the overlap.
- D 167: never kicks out the multiples of 15.
- C 150: 183 - 33, so the 16 multiples of 60 are counted twice and taken away once.
- A 117: 183 - 66, takes away all multiples of 15, including ones like 15 and 45 that were never on the list.

## Variant
1 to 500, multiples of 14 or 20 but not 35: 35 + 25 - 3 = 57 on the list; kick out the multiples of 70 (7); 50.
