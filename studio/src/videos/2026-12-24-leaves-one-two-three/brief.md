# Build brief: 2026-12-24-leaves-one-two-three
AMC 8-style, question `amc_practice_amc8_number_theory_template:c1-583` (Level 4). Answer **16** (choice B, index 1). Variant answer **5**.
Nearest by wording `2026-11-15-exactly-two-of-2-3-5` (NEAR, different maths).
Prompt (verbatim): "How many whole numbers from \(1\) to \(1000\) leave a remainder of \(1\) when divided by \(3\), a remainder of \(2\) when divided by \(4\), and a remainder of \(3\) when divided by \(5\)?"
Choices A-E: 15, 16, 17, 33, 50. The bank has no figure. Line numbers are 1-based inside each scene.

## Must not be on screen early
- Before sol1: no empty "2 more" slots in the groups, no +2, no 60, no 58.
- sol1-count L3 shows "10 + 6" with no sum; 16 only at L4. Variant: no +3, 84 or 81 before variant-answer; no 5 before L5.

## Scenes
- intro: three division cards: "/ 3 leaves 1", "/ 4 leaves 2", "/ 5 leaves 3", dots dropping in as leftovers.
- question: prompt card (L3-L4 are one sentence); L5 choice row.
- asked: 13 against the three cards: tick on 3 and on 5 (L1), cross on 4 (L2).
- try1: countdown 5 s, question visible.
- sol1-gap: per card the last group as slots: 1 of 3 full, 2 of 4 full, 3 of 5 full; the two empty slots glow, "+2". L4 all fill at once (the aha).
- sol1-sixty: L1 "N + 2" with 3, 4, 5. L2 3 x 4 x 5 = 60. L3 60k - 2, every last group two short. L4 60 - 2 = 58.
- sol1-count: L1 N up to 1000, N + 2 up to 1002. L2 60, 120, 180, ..., 960. L3 600 + 360, "10 + 6". L4 16, tick on B.
- sol2: sieve rows. L2 "ends in 3 or 8", "even", "ends in 8". L3 8, 18, 28, 38 with remainders 0, 2, 0, 2. L4 18, 38, 58 with remainders 0, 2, 1.
  L5 20 x 3 = 60. L6 58 + 15 x 60 = 958, 1018 past the wall. L7 1 + 15 = 16.
- traps: A 15 arrows, start dot greyed. C 1018 past the wall. D (L3-L4) 28, 58, 88, ... and 28 = 7 x 4. E 18, 38, 58, ... with the "/ 3" card crossed out.
- variant / try2: cards "/ 4 leaves 1", "/ 6 leaves 3", "/ 7 leaves 4", "1 to 500".
- variant-answer: L1 three empty slots each, "+3". L2 4, 6 -> 12, 12 x 7 = 84. L3 84 - 3 = 81. L4 165, 249, 333, 417, 501 crossed. L5 5.
- recap: groups filling up. Sign-off text "See you soon!".

## Thumb
Hook "One rule fits all?" (last word red). Figure: the three division cards with their leftover dots only, no empty slots, no +2.

## As built
Three compact `RuleCard`s ("÷ d leaves r", slots + dots) are the figure in every scene that has one. sol1-gap: empty slots + "+2" per card, all fill green at "every". sol1-sixty: rows + the three cards on the right (full, then 2 short). sol1-count: text rows only. sol2: chips for the rules (grey, violet when used), number tiles with remainders (8/18/28/38, then 18/38/58), then the 20 x 3 = 60 and 958 rows. traps: one panel per choice (dot row for A and C with a wall at 1000; sequence for D and E). variant-answer line 4 is voiced "one hundred sixty-five ..." (the check heard "165"). Thumb: "One rule fits all?" with the three cards.
