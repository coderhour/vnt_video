# Build brief: 2026-12-24-string-with-touching-bs

Question `amc_practice_amc8_counting_template:c1-245` (level 4). Answer **C = 36** (index 2). Variant (six A's, three B's) answer **49**.
Nearest video (NEAR, other method): `2026-12-01-ones-side-by-side`; borrow only its choice row, pause and trap-card layout, not its table or bricks.
`narration.json` and `verify.py` are the contract. L0 = first line of a scene. 1920×1080, stage above y ≈ 860, letters and maths ≥ 48 px.
Badge "AMC 8-style". Pauses hold 5 (`Countdown seconds={5}`). Chime at the end of both reveal lines.

Prompt (verbatim): "Jada writes a string of \(5\) A's and \(3\) B's. How many such strings have at least two B's next to each other?"
Choices: A 20, B 28, C 36, D 40, E 56.

## Look
Letter tiles: A = grey-blue tile, B = violet `#7b61ff` tile. Touching B's get one shared green outline. A gap = a dashed slot between A tiles.
No figure to scale, no lengths.

## Not on screen too early
- 36 as a count, or ✓ on C: not before sol1-answer L1 (L0 shows `56 − 20`, no result). 20 and 56 as counts only from their own lines (choice chips are fine).
- 49: not before variant-answer L4 (L3 shows `84 − 35`).

## Scenes
- **intro**: five A tiles and three B tiles in two loose piles; two B tiles drift side by side, then apart. No count.
- **question**: prompt card and choice row at L0; L1 marks "5 A's and 3 B's"; L2 marks "at least two B's next to each other"; L3 pulses the choices.
- **asked**: L0 a row of 8 empty spots fills with the 8 tiles. L1 exactly `A B B A A B A A`, outline on spots 2–3, ✓. L2 `A A B B B A A A`, outline on the three, ✓.
- **try1**: pause card, question and choices visible.
- **sol1-all**: L0 two bins "B's touch" / "no B's touch". L1 `answer = all − safe`. L2 8 numbered spots, three light up violet. L3 `8 × 7 × 6 = 336`.
  L4 the same three spots with pick numbers 1, 2, 3 in the six orders, `3 × 2 × 1 = 6`. L5 `336 ÷ 6 = 56`, tag "all strings".
- **sol1-safe**: L0 five A tiles spread out. L1 the six dashed gaps light up: first, four in between, last; counter to 6. L2 two B's in one gap flash red ✗.
  L3 three gaps fill with one B each, `6 × 5 × 4 = 120`. L4 `120 ÷ 6 = 20`, tag "safe".
- **sol1-answer**: L0 `56 − 20`. L1 `= 36` big green. L2 ✓ on C.
- **sol2**: L0 the five A's with six gaps again. L1 block `BBB` steps through the gaps (jump gap to gap), counter 1–6, "Case 1: 6". L2 block `BB` in one gap. L3 single `B` tries the
  five other gaps, `6 × 5 = 30`, "Case 2: 30". L4 `6 + 30 = 36`. L5 tip card "Few B's? Use cases."
- **traps** (red cards): L0 A 20 = the safe bin. L1 E 56 = both bins. L2 B 28: 8 spots, two B's, `8 × 7 ÷ 2 = 28`. L3 a third B tile with no spot. L4 D 40: `56 − 40 = 16`, against "20 safe", ✗.
- **variant**: six A tiles, three B tiles, the question. **try2**: pause.
- **variant-answer**: L0 nine spots, `9 × 8 × 7 ÷ 6 = 84`. L1 six A's, seven gaps. L2 `7 × 6 × 5 ÷ 6 = 35`. L3 `84 − 35`. L4 `= 49` green.
- **recap**: L0 `all − no B's touch`. L1 A's with gaps, one B dropping into each of three. L2 `<SignOff start={at(scene, 2, 0.7)} text="See you next time!" />`.

## Traps in one line each
A 20 counts the safe strings · B 28 places only two B's · D 40 leaves 16 safe, not 20 · E 56 ignores the rule.

## Thumb
Chip "AMC 8 Practice", hook **"Side by Side?"**. Figure: a row of 8 tiles face down with two violet B tiles face up next to each other. No numbers, no gaps drawn.
