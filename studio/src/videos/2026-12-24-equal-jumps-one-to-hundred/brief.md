# Build brief: 2026-12-24-equal-jumps-one-to-hundred
Question `amc_practice_amc8_mock_test_template:c2-747`, AMC 8-style, level 4. Relation NEAR; nearest: 2026-11-29-step-lists-to-100 (lists that ADD to 100, a different question; its number-line style can be reused, no numbers).
Answer **5 (choice B, index 1): steps 1, 3, 9, 11, 33**. Variant answer **6 (from 4 to 60, at least 4 terms: steps 1, 2, 4, 7, 8, 14)**.
Prompt (verbatim): An increasing arithmetic sequence of whole numbers starts at \(1\), ends at \(100\), and has at least 3 terms. How many such sequences are there?
Choices A to E: 4, 5, 6, 9, 11.
The numbers in `narration.json` are checked by `verify.py`. Numbers appear when spoken, not earlier.
## Look
A number line with posts 1 and 100 and hopping arcs. Arcs for a step are drawn equal; steps with many jumps show the first few arcs, "…", and the last one. Steps are factor cards.
## Scenes (line numbers are 1-based)
- intro: posts 1 and 100, one frog-like dot at 1, an arc with "?" and no landing point.
- question: L2 post 1 pulses. L3 post 100 pulses, equal arcs labelled "same step". L4 pill "arithmetic sequence", pill "at least 3 terms". L5 choices A 4, B 5, C 6, D 9, E 11. The prompt card is up from L1.
- asked: L1 the dot hops with a blank step. L2 step 2: 1, 3, 5, …, 99, 101, jumping over 100 with a red mark.
- try1: PauseCard, Countdown 5.
- sol1-climb: L1 bracket `100 − 1 = 99` "climb". L2 `step + step + … = 99`. L3 "step divides 99". L4 cards 1 × 99, 3 × 33, 9 × 11. L5 a small strip 1 to 11 where 2, 4, 5, 6, 7, 8, 10 go grey.
- sol1-terms: L1 pill "at least 3 terms". L2 one arc 1 to 100, "2 terms", card 99 struck. L3 1, 34, 67, 100, "4 terms", card 33 green. L4 cards 1, 3, 9, 11, 33 green. L5 slot "?". L6 big 5. L7 choice B tick.
- sol2: L2 three dots, two arcs. L3 `jumps × step = 99`. L4 cards for jumps 3, 9, 11, 33, 99 green, 1 struck. L5 "5 sequences". L6 pill.
- traps: C 6: the list 1, 100 with one arc. A 4: 1, 2, 3, …, 100 dashed "missed". D 9: the factors of 100 (1, 2, 4, 5, 10, 20, 25, 50, 100), next line `100 − 1 = 99`. E 11: the card "step 11" stamped "a step, not the count".
- variant: posts 4 and 60, pill "at least 4 terms".
- try2: PauseCard, Countdown 5.
- variant-answer: L1 `60 − 4 = 56`, four dots with three arcs. L2 cards 1 × 56, 2 × 28, 4 × 14, 7 × 8. L3 small 3, 5, 6 go grey, 7 and 8 side by side. L4 56 and 28 struck with "1 jump", "2 jumps". L5 1, 2, 4, 7, 8, 14 green, 14 with "4 jumps". L6 slot "?". L7 big 6.
- recap: L1 bracket "climb" with step arcs; L2 "terms = jumps + 1"; L3 SignOff "Happy jumping!".
## Traps
C 6: keeps step 99 (bank note). A 4: leaves out step 1 (bank note). D 9: factors of 100 instead of 99. E 11: gives a step.
## Not before
No 99 as the climb and no working step (1, 3, 9, 11, 33) before sol1-climb; 99 as a term of the step-2 list may show in asked L2. 5 as a count and the tick on B only from sol1-terms L6. The variant's 6 only on variant-answer L7.
## Thumb
Chip "AMC 8 Practice". Hook "Will It Land?" (last word red). Figure: posts 1 and 100, equal arcs fading into a "?" before 100. No step, no count.
