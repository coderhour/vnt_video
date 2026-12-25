# 2026-12-24-seven-among-twelve-divisors (amc_practice_amc8_mock_test_template:c2-793)
**Answer:** 84, choice C (index 2); 84 = 2² × 3 × 7
**Variant:** 100 = 2² × 5² (smallest multiple of 5 with exactly 9 divisors)
**Parent:** 2026-12-24-multiple-of-seven-divisors (TWIN: the same question with other choices). Reuse its scenes asked, try1, sol1-recipe, sol1-shapes, sol1-build and sol1-compare unchanged; its brief.md says what each one shows. New here: intro, choice row, sol2, traps, variant.

**Prompt (verbatim):** What is the smallest positive multiple of \(7\) that has exactly \(12\) positive divisors?
**Choices:** A \(60\), B \(72\), C \(84\), D \(90\), E \(126\)

References are scene:line, lines counted from 0. Numbers on screen at 48 px or more.
The required prime (7, then 5) in violet #7b61ff, other primes green #0cc281. No measured figure.

## Scenes
- intro:0 twelve empty divisor slots, a violet 7 in one of them, tag "how small?".
- question: :1 "multiple of 7" and "exactly 12" highlighted; :2-:3 the choices light up: 60, 72, 84, then 90, 126.
- asked, try1, sol1-recipe, sol1-shapes, sol1-build: parent, unchanged.
- sol1-compare: parent; :1 REVEAL 84, C chip, chime.
- sol2 (new): :0 violet 7 × a box "?"; :1 the box's divisors in one row, a second row with each one × 7, "× 2"; :2 12 ÷ 2 = 6, "box needs 6 divisors";
  :3 a strip 1 to 11 with divisor counts 1, 2, 2, 3, 2, 4, 2, 4, 3, 4, 2, then 12 with 1, 2, 3, 4, 6, 12; :4 49: 3 divisors ✗, 98 > 84 ✗; :5 7 × 12 = 84.
- traps (new): :0 five choice chips, each with "12 divisors ✓"; :1 60 ÷ 7 ✗; :2 72 = 7 × 10 + 2 ✗, 90 = 7 × 12 + 6 ✗; :3 126 = 2 × 3² × 7; :4 beside it 2² × 3 × 7, "smaller ✓".
- variant:0 card "multiple of 5, exactly 9 divisors, smallest?". try2:0 pause, countdown 5.
- variant-answer: :0 rows 9 and 3 × 3; :1 5⁸ "giant"; :2 two slots, each squared, a violet 5 in one; :3 2² × 5² = 4 × 25; :4 rows compared; :5 REVEAL 100, chime.
- recap: :0-:1 parent; :2 "3, 9 divisors: ?", SignOff "Happy hunting!". Don't show that number (36).

## Traps
- A 60: the smallest number with 12 divisors, but not a multiple of 7. B 72 and D 90: 12 divisors each, not multiples of 7.
- E 126 = 2 × 3² × 7: a multiple of 7 with 12 divisors, but it squares the 3 in place of the 2 (bank note).

## Not on screen early
- Any shape before sol1-shapes; that all five choices have 12 divisors before traps:0; 84 (outside the choices) before sol1-compare:1; 2² × 5² before variant-answer:3; 100 before variant-answer:5.

## Thumb
Hook "Save Seven a Seat"; chip "AMC 8 Practice"; twelve divisor slots in two rows of six, one filled with a violet 7, the others "?". No 84, none of the other choices.
