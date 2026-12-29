# 2026-12-24-n-in-five-misses (amc_practice_amc8_arithmetic_template:c1-181)
**Answer:** 22, choice B (index 1): n = 3 to 24. **Variant** (1/4 < n/(n+3) < 4/5): 10 (n = 2 to 11).
**Parent:** none; nearest by wording is 2026-11-16-unit-fractions-sixth (NEAR, a different problem). All scenes are new.

**Prompt (verbatim):** How many whole numbers \(n\) make \(\frac{1}{3} < \frac{n}{n+5} < \frac{5}{6}\) true?
**Choices:** A 21, B 22, C 23, D 24, E 25

Colours: works green #0cc281, cards / variant violet #7b61ff, fails / traps red #ef4343. Fractions, roots and powers as real maths; no "!" right after a number.
No bank figure. Lines are written scene:line, counted from 0. Pause scenes: PauseCard over the question card, countdown 5.

## Not on screen early
- Before the pause: five red "miss" balls and a green stack labelled "n" with no countable balls; no number line.
- n > 2 1/2: sol1-left:4. n < 25: sol1-right:1. The tiles 3 to 24: sol1-count:0. 22 or lit B: sol1-count:2 (on :1 only "24 - 3 + 1 = ?").
- Variant: 2 at variant-answer:1, 11 at :3, "11 - 2 + 1 = ?" at :4, 10 at :5.

## Scenes
- intro:0 a hoop, five balls bouncing off (red), a green stack "n in".
- question: :0 name; :1 prompt card; :2 the double rule large, left half then right half marked; :3 choices A to E.
- asked: :0 row "n in + 5 miss = n + 5 shots"; :1 the fraction n/(n+5) with tags "more than 1/3" and "less than 5/6"; :2 goal pill "how many n?", "equal does not count".
- sol1-left: :0 the double rule splits into two cards; :1 left card lit; :2 "x 3(n + 5)" on both sides, note "positive"; :3 n + 5 < 3n, then 5 < 2n; :4 n > 2 1/2, tile 3 green.
- sol1-right: :0 right card, "x 6(n + 5)"; :1 6n < 5n + 25, then n < 25; :2 25/30 = 5/6, tile 25 red.
- sol1-count: :0 tile strip 2 to 25, 3 to 24 green, 2 and 25 red; :1 "24 - 3 + 1 = ?"; :2 REVEAL 22, badge B, chime.
- sol2: :0 the balls again, ins row over misses row; :1 1 in : 2 miss, "1/3"; :2 5 misses, ins mark at 2 1/2, "n > 2 1/2"; :3 5 in : 1 miss, "5/6", 5 x 5 = 25; :4 n < 25, strip 3 to 24, 22; :5 "When?" card n/(n + fixed number).
- traps: one red card per choice. :0 C, tile 2 slips into the strip, 23; :1 2/6 = 1/3, 2/7 smaller; :2 D, tile 24 circled "largest, not how many"; :3 A, 24 - 3 = 21, "+ 1 forgotten"; :4 E, "n < 25" with 25 circled.
- variant: :0 three red misses, prompt; :1 1/4 < n/(n+3) < 4/5. No choices.
- variant-answer: :0 1 in : 3 miss; :1 n > 1, tile 2; :2 4 in : 1 miss, 4 x 3 = 12; :3 n < 12, tile 11; :4 11 - 2 + 1 = ?; :5 REVEAL 10, chime.
- recap: :0 card "split, clear, two limits"; :1 card "test the limits"; :2 SignOff "See you next time!".

## Traps
- A 21: 24 - 3 without the plus one. C 23: lets in n = 2 (bank note). D 24: the largest n, not how many (bank note). E 25: answers with the limit of the right rule.

**Thumb:** chip "AMC 8 Practice", hook "Where does n stop?", figure: n/(n+5) between two fence posts marked 1/3 and 5/6. No 3, 22, 24 or 25.

## As built
- intro: five red balls bounce off a hoop, green "n in" bar. Question/asked/pauses: card + choices + figure (n-in bar, five red balls, "not drawn to scale"); asked also shows the bracket "n + 5 shots in all" and the fraction with tags in a right column.
- sol1-left/right: the full double rule splits into two cards (left green, right violet; the other dims); the work is stacked rows (left-aligned) and the result sits at the right ("n > 2 1/2" + tile 3; "25/30 = 5/6" + red tile 25).
- sol1-count: tiles 2 to 25 (3 to 24 appear as spoken), the count row, badge 22 + chime. sol2: ins row over misses row (balls); L4 strip 3 to 24, "22" dot; L5 "When?" card.
- traps: one red card, header chip per choice (C 23 / D 24 / A 21 / E 25), shared tile strip (tile 2 drops in and is struck; ring on 24; tile 25 dashed ring).
- variant-answer: same ball rows, dots 2 and 11 stay on screen, "11 - 2 + 1 = ?", badge 10 + chime.
- review: variant card shows its rule from frame 0 (underlined as spoken); sol2 L0 rows show from the start; n > 2 1/2 and 5 x 5 = 25 stay until "less than"; variant-answer keeps the ball rows, with n > 1 over n < 12 at the right; intro shots hit the front of the rim.
