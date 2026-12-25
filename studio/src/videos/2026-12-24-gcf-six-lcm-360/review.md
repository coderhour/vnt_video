# Review: 2026-12-24-gcf-six-lcm-360

Blind solve: 4, choice B. Variant 6. verify.py passes and brute-forces both. No parent leftovers (numbers, letters, labels, name all belong to this question).

1. MUST, sol2-packs L1: 360 is drawn as `2 2 2 × 3 3 × 5`, which reads as 222 × 33 × 5. Fix: a × between all six primes.
2. MUST, sol2-fit L0: `30 × 4 = 120` is on screen 1.4 s before "one hundred twenty" is said. Fix: `30 × 4` first, the result on the word.
3. MUST, sol1-pairs L2-L4 and variant-answer L3: first (and in the variant also second) number of a pair card is shown before it is said. Fix: `?` until the word.
4. MUST, question L1-L2: the highlight makes the text bold, so the "6" jumps from line 2 to line 3 while being read. Fix: fixed line breaks in a wider card.
5. MUST, sol1-pairs / variant cards: "fits" / "over 100" chip touches the brackets of the row above it. Fix: row up, chip down.
6. MUST, sol2-fit L3: "with the five in b" is said while box a still holds the 5. Fix: swap the box names on "swap".
7. NICE, sol2-fit L2: 72 and 90 appear before they are said; pack 4 hovers across the box edge; pack 3 slides over other tiles. Fix: key to words, hover higher, jump.
8. NICE, sol2-packs L0: `6 = 2 × 3` comes 1.5 s early.
9. NICE, sol1-pairs L0: `xy = 60` stood only 1.8 s and the scene starts empty. Fix: repeat it under the splits.
10. NICE, traps: A is the only wrong choice never struck; the equations are not centred under the cards.
11. NICE, variant-answer cards have an empty middle row. Fix: `5 × (3, 28)` rows as in solution 1.
12. NICE, question: choice row left of centre.

## Fixed
1. × between all six prime tiles of 360.
2. `30 × 4` first; `= 120` with the spoken number.
3. Pair cards show `?` until each number is said (solution 1 and variant).
4. Question card 1660 px wide with fixed line breaks: nothing moves when highlighted.
5. Row up, chip down: no contact.
6. Box names swap on "swap", so b holds the 5.
7. `= 72` and `= 90` keyed to the words, pack 4 hovers clear of the box, pack 3 jumps.
8. `6 =` first, `2 × 3` when said.
9. `x × y = 60` stays under the splits during L0.
10. A struck at "order matters"; pairs and equations centred together.
11. `5 × (…)` rows in the variant cards.
12. Choice row centred.
