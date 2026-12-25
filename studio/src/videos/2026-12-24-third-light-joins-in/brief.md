# Build brief: 2026-12-24-third-light-joins-in

App-only AMC 8-style explainer, question `amc_practice_amc8_number_theory_template:c1-375` (Level 4). NEAR: new script and new scenes; nearest video `2026-11-17-lights-blink-42`. Its light and timeline drawings can be reused with new numbers. Different problem: here the meeting time is given and a third light is added.
Answer **8 (choice C, index 2)**. Variant answer **5**. `narration.json` + `verify.py` are the contract.
Lines per scene: intro 1 / question 7 / asked 2 / try1 1 / sol1-test 5 / sol1-list 5 / sol2 5 / traps 5 / variant 4 / try2 1 / variant-answer 5 / recap 3. L1 = first line of a scene.

Prompt (verbatim on the question card): "Two lights blink every \(8\) and \(20\) seconds. Both blink at time \(0\), and next blink together at \(40\) seconds. A third light is added that blinks every \(n\) seconds and also blinks at time \(0\), where \(n\) is a whole number from \(1\) to \(50\). For how many values of \(n\) do all three lights still next blink together at \(40\) seconds?"
Choices: A 4, B 6, C 8, D 9, E 40.

## Global
- Question card and the 5 choices on screen from question L1. Shown == said. Maths at least 48 px, `\dfrac`, one equation per row, no chained false equations.
- The answer number appears only on its reveal line (chime at the line's end), except in the choice row; the line before it ends in an empty box. Same for the variant.
- No "Vantee" wordmark except `<SignOff>` on the last recap line. Traps red #ef4343, correct green #21c45d.
- try1 / try2: `<PauseCard>`, countdown 5, question (or variant card) still visible.

## Figure
Timeline 0 to 50 s with a row per light: light 1 (every 8), light 2 (every 20), light 3 (every n, purple). Before the pause the timeline is a sketch: only 0 and 40 are labelled, light 3's row shows "?" and no blink marks after 0.

## Not on screen before
Any blink of light 3 after 0 before sol1-test L3; "n divides 40" before sol1-test L5; divisor pairs before sol1-list L1; a count of the divisors before sol1-list L5 (light 1's own "every 8 s" label is fine). Variant: divisors of 50 before variant-answer L2, 5 as the count before L5.

## Scenes
- intro: two lamps blink together, a third dark lamp slides in.
- question: L2 "every 8 s", "every 20 s"; L3 marks at 0 and 40, "together"; L4 third lamp "every n s"; L5 "n: 1 to 50"; L6 "still 40 s?"; L7 choices pulse.
- asked: L1 0 to 40 bracket "first time all three"; L2 "how many values of n?".
- sol1-test: L1 lights 1 and 2: marks 8, 16, 24, 32, 40 and 20, 40; first shared mark 40; L2 circle 40 on row 3; L3 n = 5: 5, 10, 15 ... 40 green; L4 n = 6: ... 36, 42 hops over 40, red; L5 pill "n divides 40".
- sol1-list: L1 pairs 1 x 40, 2 x 20, 4 x 10, 5 x 8 one by one; L2 3, 6, 7 crossed, then 8 points back to the pair 5 x 8; L3 n = 41 to 50, first blink past 40, red; L4 four pairs, "values = [ ]"; L5 fills 8, choice C ticks.
- sol2: L1 40 = 2 x 2 x 2 x 5; L2 four boxes for 0, 1, 2, 3 twos; L3 two boxes "with 5 / without 5"; L4 4 x 2 = 8, grid 1 2 4 8 / 5 10 20 40; L5 "When to use it" pill.
- traps: L1 A: 1, 2, 4, 8; L2 B: 1, 2, 4, 5, 10, 20; L3 only the mark at 40 matters; L4 D: the four pairs, a ninth slot stays empty; L5 E: 1 ... 40 with 6 crossed.
- variant: new card, "every 10 s", "every 25 s", "together at 50 s", "n: 1 to 40" (40 emphasised). variant-answer: L1 "n divides 50"; L2 1 x 50, 2 x 25, 5 x 10, "6"; L3 3, 4, 6, 7 crossed, "8 x 8 = 64 > 50"; L4 50 crossed out, "6 - 1 = [ ]"; L5 5.
- recap: L1 row 3 hits the meeting mark; L2 pairs, then range bracket; L3 SignOff "Keep on blinking!".

## Traps (one line each)
A 4: divisors of 8 only (bank note). B 6: divisors of 20 only (bank note). D 9: no natural slip, shown to fail (four full pairs). E 40: every n up to 40 (ours).

## Thumb
Hook "Still in Step?". Figure: three lamps, two lit and the third with "n ?". No timeline marks, no divisor list.
