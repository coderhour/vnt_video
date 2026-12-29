# Build brief: 2026-12-24-prime-plus-prime-prime

Question `amc_practice_amc8_number_theory_template:c1-950` (level 4). Answer **8** (index 2, third choice). Variant answer **2**.
Nearest by wording: `2026-12-14-two-clue-digits` (different problem). Topic cousin: `2026-12-24-twin-prime-pair-sums` (same "middle is a multiple of 6" idea): publish far apart. New scenes.
`narration.json` and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene). 1920x1080, y down, stage above y ~ 860, maths >= 48 px,
badge "AMC 8-style", both pauses `Countdown seconds={5}`, chime at the END of each reveal line. No bank figure; nothing to scale.

Prompt (verbatim): "Three prime numbers \(a < b < c\) satisfy \(a + b = c\) and \(c < 80\). How many such groups of three primes are there?"
Choices, in order: 6, 7, 8, 9, 10.

**Letter collision:** a, b, c are the primes. The choices are five value chips WITHOUT letters, everywhere.

## Not on screen too early
- "a = 2" not before sol1-two L3, "twin" not before L4. No working group (like 2 + 3 = 5) before the pause.
- No counter of pairs that reaches 8 before sol1-list L6: marked arcs only, no number. 8 (or a tick on its chip) lands on L6.
- Variant: 2 as the count not before variant-answer L5 (the prime 2 may show from L0).

## Scenes
- **intro**: `prime + prime = prime` with three "?" tiles.
- **question**: L0 prompt card and value chips come up. L1 three tiles a < b < c. L2 `a + b = c`, `c < 80`. L3 chips pulse as read.
- **asked**: L0 "prime: exactly two factors", 1 struck. L1 `3 + 7 = 10`, cross on 10.
- **try1**: prompt card, chips, countdown.
- **sol1-two**: L0 number tiles, 2 green "even", the rest violet "odd". L1 `odd + odd = even`. L2 c tile "even?" cross. L3 a tile flips to 2. L4 `c = b + 2`, "twin primes".
- **sol1-list**: the 22 primes come up on a grid as read (L0-L2): 2 3 5 7 11 13 17 19 / 23 29 31 37 41 43 47 / 53 59 61 67 71 73 79. L3-L5 green arcs join each pair as read
  (3-5, 5-7, 11-13, 17-19, 29-31, 41-43, 59-61, 71-73; 5 is in two pairs, so draw one arc above and one below). L6 `8`, chip green, confetti.
- **sol2**: L0 tiles `? | middle | ?`. L1 "even"; three tiles in a row, "one is a multiple of 3". L2 middle = "multiple of 6". L3 the row 6, 12, 18, ..., 78 (13 tiles).
  L4 the six failing tiles go grey: 24, 36, 48, 54, 66, 78. L5 under each: 25, 35, 49, 55, 65, 77 (each lights up as read). L6 `7 + 1 = 8`, tile pair 3, 5. L7 "for big primes".
- **traps**: L0 `7`: `2 + 3 = 5` ticked. L1 `6`: `2 + 59 = 61`, `2 + 71 = 73` greyed. L2 `9`: 77, 79. L3 `77 = 7 x 11`, cross. L4 `10`: 57, 59; `57 = 3 x 19`, cross.
- **variant**: `a + b = c`, "c is between 80 and 120". **try2**: same card.
- **variant-answer**: row 84, 90, 96, 102, 108, 114. L0 first three up. L1 85, 91, 95 under them, `91 = 7 x 13`, grey. L2 101, 103 tick. L3 107, 109 tick. L4 114, 115 grey; 120 comes up and is crossed (121 is past the limit). L5 `2`.
- **recap**: L0 "2 is the only even prime". L1 `2 + twin = twin`. L2 `<SignOff start={at(scene, 2, 0.6)} text="See you next time!" />`.

## Traps in one line each
6: leaves out the two pairs with the largest sums (bank note). 7: leaves out 3 and 5 (bank note). 9: lets in 77, 79. 10: lets in 57, 59 as well.

## Thumb
Chip "AMC 8 Practice", hook **"Can You Find Every Trio?"** ("Trio?" red); figure: `? + ? = ?` on three tiles with an "all primes, below 80" tag. No 2, no twins, no counts.

## As built
Scenes follow the plan; differences: sol1-two L0 shows the primes 2..19 (2 green "even", the rest "all the rest: odd") and a<b<c tiles carry odd/even chips in L1-L2; sol1-list is a 3-row grid (8/7/7) with arcs above (5-7 below);
sol2 uses two rows of 13 tiles with a right-hand column (13 middles, 6 fail, neighbours, `7 + 1 = 8`); variant-answer shows 7 tiles (84..120) with neighbours stacked under 102 and 108.
Thumb hook "Can You Find Every Trio?" (shares no word with the title) over `? + ? = ?` and an "all primes, below 80" tag.
Traps: the ✗ sits inside the 77 / 57 tile; 79 and 59 (prime) keep the normal border. Duration 5:26.
