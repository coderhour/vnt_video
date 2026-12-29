# 2026-12-24-odd-twelve-factors (amc_practice_amc8_mixed_template:c1-382)
**Answer:** 315 = 3^2 x 5 x 7, choice B (index 1). **Variant** (smallest ODD with exactly EIGHT factors): 105 = 3 x 5 x 7.
**Nearest layout:** 2026-11-19-sixteen-divisors (NEAR: same tiles, shape cards and pair table; the new idea is "odd = no twos").

**Prompt (verbatim):** What is the smallest odd whole number that has exactly \(12\) positive factors?
**Choices:** A 225, B 315, C 405, D 675, E 945

Colours as in 2026-11-19-sixteen-divisors: prime tiles 2 blue, 3 amber, 5 pink, 7 teal; shape cards and plus-one numbers violet #7b61ff; winner and pairs green; traps red.
No bank figure and nothing measurable, so there is nothing to draw off-scale. Stage above y = 860. Show numbers only when they are said.
Line numbers count from 0 within each scene.
The word on screen is "factors", never "divisors".

## Not on screen early
- 315 as a result, lit choice B, or "= 315" next to 9 x 35: sol1-compare:2 (315 shows unlit in the choice row).
- 3^2 x 5 x 7 or its tiles: sol1-build:4. "No twos": sol1-build:0. Shape cards: sol1-shapes:1.
- Variant 105: variant-answer:5; 3 x 5 x 7 has "= ?" until then. Recap: never show the teaser's answer.

## Scenes (scene:line; "sixteen" = 2026-11-19-sixteen-divisors)
- intro:0 a "60" tile with a ring of twelve factor chips (1, 2, 3, 4, 5, 6, 10, 12, 15, 20, 30, 60), then a "?" tile tagged "odd" with twelve empty chips.
- question = sixteen Question: :0 name; :1 "AMC 8-style" pill, marks on "smallest", "odd", "exactly 12"; :2 chips A, B, C pulse; :3 D, E.
- asked: :0 15 with chips 1, 3, 5, 15; :1 two goal chips "12 factors" and "odd"; the 60 tile gets a red "even". try1:0 pause card, countdown 5.
- sol1-recipe (sixteen Recipe with 45): :0 45; :1 chips 1, 3, 5, 9, 15, 45, "6"; :2 tiles 3 3 5; :3 "0, 1 or 2 = 3 options", "in / out = 2 options";
  :4 3 x 2 = 6, rule card, stays top right.
- sol1-shapes (four cards): :0 boxes multiply to 12; :1 12 = 2 x 2 x 3, the three tiles group into cards 12, 6 x 2, 4 x 3, 3 x 2 x 2 as they are said, "4 shapes".
- sol1-build (cards on top, one value slot each): :0 the blue 2 tile is struck and slides off, tiles 3, 5, 7 stay, tag "big powers on small primes";
  :1 note "shape number = power + 1", 3^11, "over 170,000", red "giant"; :2 3^5 x 5 = 243 x 5 = 1,215; :3 3^3 x 5^2 = 27 x 25 = 675;
  :4 3^2 x 5 x 7 = 9 x 35, value slot stays "?".
- sol1-compare: :0 3^11, 1,215, 675 and "?" in card order; :1 sort smallest first, "?" in front; :2 REVEAL 315, green ring, badge B, chime at the end of the line.
- sol2 (sixteen pair table, twice): :0 choice row, tag "odd factors only"; :1 225: 1 x 225, 3 x 75, 5 x 45, 9 x 25; :2 15 x 15 as ONE chip, 7, 11, 13 crossed, "4 pairs + 1 = 9, not 12";
  :3 315: 1 x 315, 3 x 105, 5 x 63; :4 7 x 45, 9 x 35, 15 x 21, 11, 13, 17 crossed; :5 19 x 19 > 315 "stop", 6 pairs, 12 factors; :6 arrow stops at B, "first that works".
- traps (red cards): :0 A 225 = 3^2 x 5^2, 3 x 3 = 9; :1 C 405 = 3^4 x 5, 5 x 2 = 10; :2 D 675 = 3^3 x 5^2, "12 factors" tick, tag 4 x 3, "too big";
  :3 E 945 = 3^3 x 5 x 7, 4 x 2 x 2 = 16; :4 the 60 tile with a red "even", the word "odd" in the prompt underlined.
- variant:0 card "smallest ODD number, exactly 8 factors". No choices. try2:0 pause card.
- variant-answer: :0 cards 8, 4 x 2, 2 x 2 x 2; :1 3^7 > 2,000; :2 3^3 x 5 = 135; :3 3 x 5 x 7 = ?; :4 other rows dim; :5 REVEAL 105, chime.
- recap: :0 "12 = 3 x 2 x 2" with a prime under each number; :1 tag "odd: start at 3"; :2 chip "odd, 18 factors?", SignOff "Happy hunting!".

## Traps
- A 225: 9 factors. C 405: 10 factors. E 945: 16 factors.
- D 675: right count (shape 4 x 3), but not the smallest. Extra: 60 has 12 factors, but it is even.

**Thumb:** chip "AMC 8 Practice", hook "Odd, but how small?" (last word red), a "?" box with a ring of twelve "?" chips; no primes, no choices, no 60.

## As built (code layout)
Files: `Composition.tsx` (SCENES, Thumb), `parts.tsx` (words.json timing `wf`/`lend`, shared pieces), `s1.tsx`, `s2.tsx`.
- intro: two rings side by side (60 with its twelve factor chips; "?" tile tagged "odd" with twelve dashed empty chips).
- sol1-recipe: "3 x 2" shows at "three", "= 6" at "six"; exponent digits 0, 1, 2 under the threes, "in / out" under the 5; "2 + 1 = 3", "1 + 1 = 2" at "add one".
- sol2: choice A's table (4 pairs, 15 x 15 "counts once", 7/11/13 crossed, "4 pairs + 1 = 9", "9 factors") then choice B's (6 pairs, 11/13/17 crossed, 19 x 19 > 315 "stop"); :6 shows "A ✗ → B ✓".
- sol1-recipe:0 counts 1 to 14 one by one until "using". sol1-build: the 2 tile is struck at "no twos" and stays by 3, 5, 7; from :1 the shape in work is bright, the others dim.
- traps: chips A, C, E are struck when the count is said to be wrong, D not (right count, too big); a chip and its working leave together 24 frames into the next line, then the next chip comes.
- variant-answer:3 shows "3 different primes" until 3 x 5 x 7 is said.
- recap: 12 = 3 x 2 x 2 with tiles 3, 5, 7 under it; the sign-off card starts just before "Happy hunting".
- Thumb: "Odd, but / how small?" on 2 lines, "?" box with a ring of twelve "?" chips.
