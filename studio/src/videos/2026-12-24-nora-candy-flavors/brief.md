# Cherry, Lime, Lemon: Two of Two Flavors
Question `amc_practice_amc8_counting_template:c1-865` (Level 4). Answer **12 (choice D, index 3)**. Variant answer **15**. Parent: none (NEAR; sibling 2026-12-24-two-colors-twice has equal piles, so keep the look different: wrapped candies in a bag, not card columns).
Prompt: A bag has 5 cherry, 7 lime and 9 lemon candies. Without looking, what is the fewest candies Nora must take to be sure she has at least 2 candies of each of two flavors?
Choices: (A) 5 (B) 10 (C) 11 (D) 12 (E) 13
`narration.json` and `verify.py` are the contract. Shown == said: a line's numbers appear with that line, not before. Rows are KaTeX, >= 56 px; other numbers >= 48 px. Chime at the END of each reveal line.
Shared pieces: PauseCard with Countdown 5, trap cards (red border, one per wrong choice), SignOff on the last line.
Line numbers are 1-based inside each scene; `at()` counts from 0.
## Main visual: candy bag + three rows of wrapped candies
Cherry #e0533d, lime #0cc281, lemon #f5b700, mint (variant) #5bc8d6. Rows are horizontal, one icon per candy, all icons the same size.
- intro: a hand reaching into a closed paper bag.
- question: full card + choices up at L1; bag labels 5 cherry, 7 lime, 9 lemon.
- asked: L1 hand 2 cherry + 2 lime, check; then 3 lime + 6 lemon, check. L2 hand 4 lime + 1 cherry, x. L3 pill "Works for EVERY grab".
- sol1-worst: L2 "one flavor: any number", "other two: 1 at most". L3 three empty lanes. L4 lane 1: 5 + 1 + 1 = 7.
  L5 lane 2: 7 + 1 + 1 = 9. L6 lane 3: 9 + 1 + 1 = 11, highlighted "biggest".
- sol1-plus1: L1 a wrapped "?" candy, two mini panels: cherry, lime. L2 each second flavor reaches 2. L3 pill "Biggest failing grab: 11".
  L4 11 + 1 = ?. L5 12, choice D green.
- sol2: twelve gray candies split into two trays. L1 tray "most common flavor". L2 "at most 9", 12 - 9 = 3, other tray "at least 3".
  L3 three candies fall into two flavor cups, one cup gets 2. L4 checks on that cup and on the first tray. L5 11 - 9 = 2, one in each cup, x.
  L6 pill "Test one number".
- traps, cards A 5, B 10, C 11, E 13. L1 2 + 2 + 1 = 5. L2 five lemons. L3 9 + 1 = 10, second flavor has 1. L4 9 + 1 + 1 = 11.
  L5 9 + 2 + 2 = 13. L6 one of the two second candies is struck out.
- variant / try2: bag labels 6 cherry, 8 lime, 11 lemon, 3 mint.
- variant-answer: L1 lemon row of 11. L2 three single candies, 11 + 3 = 14. L3 14 + 1 = ?. L4 15.
- recap: L1 rule card, L2 one long row and short rows of one, L3 SignOff.
## Traps
A 5: two of each of two flavors plus one. B 10: a second flavor, but one candy of it. C 11: biggest failing grab. E 13: waits for both other flavors.
## Not on screen before
Lanes or the hand 9, 1, 1: not before sol1-worst L6. 12 (outside the choices): not before sol1-plus1 L5. 14 / 15: not before variant-answer L2 / L4.
## Thumb
Hook "Which Flavor?" Figure: open candy bag with the three candy colors and a "?" candy. No counted row, no numbers.
Counts are drawn true to number; nothing on screen is a length to measure, so no figure can act as a ruler.
## As built (Composition.tsx)
Wrapped-candy icons (`Candy`), one row per grab; bag = paper bag with the true counts of candies inside. intro: arm into an empty bag + "?".
asked: question card + choices on top, three hands (2+2, 3+6, 4+1) with ✓ ✓ ✗. sol1-worst: three lanes, one wild flavor each, equation to the right (5+1+1=7, 7+1+1=9, 9+1+1=11).
sol1-plus1: the 11-candy grab (lemons struck out), "+1 ?" candy, cherry / lime panels reach 2. sol2: 12 grey candies, tray "most common flavor" (7 then 9 lemon) + rest tray,
three leftover candies drop into lime / cherry cups (2+ ✓), then 11 - 9 = 2 fails. traps: four cards, each a row of candies + equation + chip.
Variant: same bag with 28 candies; answer lane 11 + 1 + 1 + 1 = 14, then 14 + 1 = 15. Thumb: "Which Flavor?", bag + three candies + "?" candy.
After review: each flavor also has its own mark (cherry white dot, lime spokes, lemon two stripes, mint ring); lanes are named in words; `asked` shows the bag and its tags; recap row = 9 lemon, 1 cherry, 1 lime.
Trap cards: chip + equation on top, candies in the middle, verdict chip below. Thumb bag holds 4 / 6 / 8 (the other one of each flavor is outside it).
