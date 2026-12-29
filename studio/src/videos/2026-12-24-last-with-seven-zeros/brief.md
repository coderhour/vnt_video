# Build brief: 2026-12-24-last-with-seven-zeros
AMC 8-style, `amc_practice_amc8_number_theory_template:c1-616` (level 4). Answer **34** (choice C, index 2). Variant (13 zeros): **59**.
Nearest video: `2026-12-21-fifth-power-minus-n` (NEAR, unrelated). Siblings about zeros of n!: `2026-12-24-exactly-five-end-zeros`, `2026-12-24-factorial-five-zeros` (they COUNT the n; this one wants the largest).
Prompt (verbatim): "Here \(n!\) means \(1 \cdot 2 \cdot 3 \cdots n\). What is the largest positive integer \(n\) such that \(n!\) ends in exactly \(7\) zeros?"
Choices A–E: 30, 31, 34, 35, 39.
`narration.json` + `verify.py` are the contract. L = line, 1-based in its scene (`at()` is 0-based). Stage above y ≈ 860 on 1920×1080. The bank has no figure, and nothing before the pauses is drawn to scale.
## Shared visual: the number walk
A path of stones, one per number. A multiple of 5 drops an amber "5" bead into a jar; 25 drops two. The jar's counter = zeros at the end. Main path 1 … 40, variant path 50 … 60.

As built: no path or jar. A strip of cards 5 … 35 with amber dots, and the running count "zeros so far" under it; `sol1-fives` L2 shows the evens and the multiples of 5 up to 20; the variant is three sums (up to 50, 55, 60).

## Not on screen before
- Fives, beads, jar: `sol1-fives` L2. Counter 7: `sol1-fives` L6 (before that only the goal "exactly 7 zeros"). 35 as the jump: `sol1-last` L2.
- 34 as the answer and ✓ on C: `sol1-last` L5 (L4 shows a wall before 35 and "n = ?", with no stone lit). Variant 59: `variant-answer` L4.

## Scenes
- **intro**: a long number `n! = … 0000000` whose front digits keep rolling while seven zeros stay still; n shown as "?".
- **question**: L1 card in. L2 `n! = 1 × 2 × 3 × … × n`. L3 "largest n". L4 "exactly 7 zeros". L5 choice row, chips pulse as read.
- **asked**: L1 `5! = 120`, the 0 glows. L2 "7, not 8", then "LAST n".  **try1**: PauseCard, countdown 5.
- **sol1-fives**: L1 `10 = 2 × 5` → one zero. L2 even stones flash blue (many), then few amber ones. L3 "zeros = fives", jar in. L4 5, 10, 15, 20: jar 4. L5 `25 = 5 × 5`, two beads: jar 6. L6 30: jar 7, tag "first".
- **sol1-last**: L1 "when does it change?". L2 stones 31 to 34 bring nothing (don't light them green), 35 pulses. L3 jar 8, "never drops". L4 red wall in front of 35, "n = ?". L5 stone 34 lights, big **34**, ✓ on C, chime at line end.
- **sol2**: choices as a column 39, 35, 34 (31 and 30 dimmed). L1 cursor on 39. L2 `7 + 1 = 8` ✗. L3 `7 + 1 = 8` ✗. L4 `6 + 1 = 7` ✓. L5 "largest first: stop". L6 pill "Choices close together? Test them".
- **traps** (red cards on the path): L1 A 30, tag "first". L2 B 31, then 32, 33, 34 also at 7. L3 D 35, jar 8. L4 E 25 with its second bead missing. L5 the wrong jar says 7 at 35, wall before 40.
- **variant** / **try2**: card "largest n, n! ends in exactly 13 zeros". Countdown 5.
- **variant-answer**: L1 `10 + 2 = 12` (25 and 50 give extras). L2 55: jar 13. L3 60: jar 14, wall in front of 60, "n = ?". L4 big **59**, chime at line end.
- **recap**: L1 zeros ↔ fives. L2 jar jumps, step back one. L3 25 with two beads. L4 `<SignOff start={at(scene, 3, 0.1)} text="Keep counting!" />`.

## Traps, one line each
A 30 = the first n with 7 zeros (bank note) · B 31 = has 7 zeros too, but not the largest · D 35 = the jump to 8 (bank note) · E 39 = forgot the extra 5 in 25, so 35 to 39 seem to have 7.

## Thumb
Chip "AMC 8 Practice", hook **"Where Does It Stop?"** (last word red). `n! = …0000000` with seven glowing zeros and stones running off to "?". No 30s, no beads, no fives.
