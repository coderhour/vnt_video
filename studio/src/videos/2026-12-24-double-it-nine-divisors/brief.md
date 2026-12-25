# Build brief: 2026-12-24-double-it-nine-divisors
AMC 8-style (Level 4), `amc_practice_amc8_number_theory_template:c1-170`. Answer **18** (choice B, index 1). Variant answer **20**.
Nearest (NEAR): `2026-12-22-third-plus-fifth-divisor` (AMC 10). Closer relative for drawing: `2026-12-14-triple-six-to-nine` (exponent recipe). Script is new.
Prompt (verbatim): "A positive integer n is a multiple of 6 and has exactly 6 positive divisors. The number 2n has exactly 9 positive divisors. What is n?"
Choices: A 12, B 18, C 24, D 36, E 72. Lines are 1-based within the scene.

## Global rules
- Prime 2 = `#7b61ff` violet tiles, prime 3 = `#0cc281` green tiles, prime 5 (variant) = green too, prime 7 (example) = grey-blue.
- Keep both candidates as products (`2² × 3`, `2 × 3²`) until sol1-test L5. No 12, 18, 24 or 36 as a value before that, apart from the choices row.
- 18 (outside the choices row) and ✓ on B: not before sol1-test L5. 20: not before variant-answer L6; never write 20, 50, 100 or 250 as values before it.
- Traps `#ef4343`, correct `#21c45d`. Exponents in KaTeX.

## Scenes
- **intro**: a card "n" with badge "6 divisors"; it flips to "2n" with badge "9 divisors".
- **question**: prompt card + choices. L2 highlight "multiple of 6". L3 highlight "6 positive divisors", then "2n … 9". L4 chips A–E.
- **asked**: L1 6 with its divisors 1, 2, 3, 6. L2 three empty check boxes: "multiple of 6", "n: 6 divisors", "2n: 9 divisors".
- **try1**: pause card, question visible, Countdown 5.
- **sol1-rule**: L1 `28 = 2² × 7`. L2 grid: rows "no 2 / one 2 / both 2s", columns "no 7 / one 7"; cells fill 1, 7, 2, 14, 4, 28. L3 `(2 + 1) × (1 + 1) = 6`, rule card "add 1 to each exponent, multiply".
- **sol1-list**: L1 n card with a violet 2 tile and a green 3 tile. L2 a third grey tile "p" tries to join: `2 × 2 × 2 = 8`, ✗. L3 `6 = 3 × 2`. L4 "one squared, one single". L5 two candidate cards side by side: `2² × 3` and `2 × 3²` drawn as tiles.
- **sol1-test** (key visual): L1 one extra violet 2 tile drops into each card. L2 left card → `2³ × 3`, `4 × 2 = 8` ✗. L3 right card → `2² × 3²`, `3 × 3 = 9` ✓.
  L4 the extra tile leaves again: `n = 2 × 3² = 2 × 9 = ?`. L5 **18**, ✓ on B, chime.
- **sol2**: L1 "2n: 9 divisors". L2 tiles 2 and 3 inside 2n; "9 = ? × ?". L3 `9 = 3 × 3` → "both squared". L4 `2² × 3² = 36`, `36 ÷ 2 = 18`. L5 list 1, 2, 3, 6, 9, 18 with a counter to 6. L6 tip card.
- **traps**: L1 card A: 12 with "6 divisors ✓". L2 same card: 24 → "8 divisors ✗" (1, 2, 3, 4, 6, 8, 12, 24). L3 card C. L4 card D labelled "2n". L5 card E "12 divisors".
- **variant / try2**: card "n: multiple of 10, 6 divisors · 5n: 9 divisors · n = ?". Countdown 5.
- **variant-answer**: L1 tiles 2 and 5. L2 candidates `2 × 5²`, `2² × 5` (this order). L3 first → `2 × 5³`, `2 × 4 = 8` ✗. L4 second → `2² × 5²`, `3 × 3 = 9` ✓. L5 `n = 2² × 5 = ?`. L6 **20**, chime.
- **recap**: L1 "list → test each one". L2 rule card. L3 SignOff "Happy number hunting!".

## Traps in one line each
A 12: passes "6 divisors", but 24 has 8. C 24: 12 doubled, has 8 divisors. D 36: this is 2n. E 72: 12 divisors.

## Thumb
Chip "AMC 8 Practice", hook **"Which Number Fits?"** ("Fits?" in red). Two big cards: "n: 6 divisors" → arrow "×2" → "2n: 9 divisors". No prime tiles, no candidates, no 12, 18 or 36.
Title: "Double It: 6 Divisors Become 9. What Is n? | AMC 8 Divisors".
