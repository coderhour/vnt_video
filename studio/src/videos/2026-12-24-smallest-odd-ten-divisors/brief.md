# Build brief: 2026-12-24-smallest-odd-ten-divisors

Question `amc_practice_amc8_number_theory_template:c1-184`. Answer **405, choice B (index 1)** = 3^4 × 5. Variant (smallest odd with exactly 9 divisors): **225** = 3^2 × 5^2.
Prompt (verbatim): "What is the smallest odd positive integer with exactly \(10\) positive divisors?" Choices: A 243, B 405, C 675, D 1875, E 19683.
NEAR. Reuse the scenes of `2026-11-19-sixteen-divisors`: prime tiles (3 = amber, 5 = pink; 2 = blue), violet shape cards, divisor pairs table. `sol1-recipe` is that scene unchanged (its first line is now two lines).

## Rules for every scene
- Badge "AMC 8-style · Level 4". No figure in the bank, nothing is to scale. Show only numbers the current line says; numbers >= 48 px; write "leaves r" in words, no "mod".
- Green #21c45d = answer, red #ef4343 = traps, primary #0cc281 = the lap / kept pieces, violet #7b61ff = current step. Chime at the END of the reveal line.
- Pause scenes: PauseCard + Countdown 5 with the question (try1: also the choices) still visible.
- Not before sol1-build L5: 405 as the answer, its tiles 3, 3, 3, 3, 5, or green on B. Not before variant-answer L6: 225.

## Scenes
- **intro** 15 with divisor chips 1, 3, 5, 15; then a mystery box with ten empty chips.
- **question** L3 prompt card, sweep on "odd" and "exactly 10". L4 chips A, B, C; L5 chips D, E.
- **asked** L1 6 with 1, 2, 3, 6. L2 6 stamped "even"; a blue 2 tile crossed out.
- **sol1-recipe** parent scene (24: chips 1, 2, 3, 4, 6, 8, 12, 24; 4 options × 2 options = 8; rule card "add 1 to each count, then multiply").
- **sol1-shapes** L1 slots "= 10". L2 two shape cards "10" and "5 × 2", "2 shapes". L3 card one: one prime, 9 times; card two: one prime 4 times, another once.
- **sol1-build** L1 blue 2 out, tiles 3 and 5 in. L2 card "10": `3^9 = 19,683`, "giant". L3 card "5 × 2": `5^4 = 625`, greyed. L4 `3^4 = 81`, then `81 × 5` with an empty result slot. L5 405, B green.
- **sol2** L2 243: chips 1, 3, 9, 27, 81, 243, count 6, red. L3-L4 pairs table for 405: 1 | 405, 3 | 135, 5 | 81, 9 | 45, 15 | 27; then 7, 11, 13, 17, 19 crossed out. L5 `21 × 21 > 405`, stop; 5 pairs, 10 divisors. L6 "first choice that works".
- **traps** A 243 = `3^5`, 5 + 1 = 6 divisors. C 675 = `3^3 × 5^2`, 4 × 3 = 12 divisors. D 1875 = `5^4 × 3`, 10 divisors, "too big"; L4 the big power moves to the 3. E 19683 = `3^9`, 10 divisors, "far too big".
- **variant** card, "9" violet. **variant-answer** L1 cards "9" and "3 × 3". L2 `3^8 = 6,561`, "giant". L3 two slots, tiles 3 and 5, each twice. L4 `3^2 × 5^2 = 9 × 25` with an empty result slot. L5 both slots ringed, "?". L6 225 green.
- **recap** L1 recipe card. L2 "no 2; big powers to small odd primes". L3 chip "odd, 6 divisors?" then SignOff "Happy hunting!" (never show 45).

## Thumb
Hook "No Evens Allowed!" Figure: mystery box "n = ?" with ten empty divisor chips round it and a crossed-out "2, 4, 6". No tiles, no choice value.
