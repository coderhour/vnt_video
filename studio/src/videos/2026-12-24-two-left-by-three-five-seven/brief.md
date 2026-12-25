# Build brief: 2026-12-24-two-left-by-three-five-seven

Answer **737** (index 3, choice D). Variant (smallest positive multiple of 7 leaving 1 by 3, 4 and 5) answer **301**.
NEAR; nearest `2026-11-16-three-remainders` (three different remainders, largest three-digit number): nothing reused. Borrowed look allowed: list tiles.

Question `amc_practice_amc8_number_theory_template:c1-593` (level 4). `narration.json` and `verify.py` are the contract.

Bank prompt (verbatim): "What is the smallest positive multiple of \(11\) that leaves a remainder of \(2\) when divided by \(3\), by \(5\) and by \(7\)?"
Choices in order: \(107\), \(317\), \(632\), \(737\), \(1157\)

## Global rules
- 1920×1080, stage above y ≈ 860. px coordinates, y down. Lines below are 1-based within each scene (`at()` is 0-indexed).
- question: full prompt card and the five choice chips on screen by ~8 s; each chip pulses as it is said.
- Pause scenes (hold 5): `<PauseCard>` / `<Countdown seconds={5}>`, question (or variant card) still visible, calm.
- Show only the numbers a line says. Numbers ≥ 48 px, KaTeX rows ≥ 56 px, `\dfrac`. Traps red `#ef4343`, right `#21c45d`, primary `#0cc281`, secondary `#7b61ff`.
- Answer reveals: chime at the end of the line; the one strong motion beat. Last recap line: `<SignOff start={at('recap', 2, 0.1)} …>`.
- No "mod", no "≡". Write "÷ 11 leaves 8". 1157 without a comma.

## Not on screen before
- 105: sol1-list L2. The list 2, 107, 212: sol1-list L3 (107 is also a choice chip: don't light the chip). Remainder 0: sol1-climb L4. 735: sol1-climb L6. 737 singled out, 11 × 67: sol1-climb L7 / sol2 L7.
- Variant: 60: variant-answer L2; 300: L5; 301: L6; 7 × 43: L7.

## Shared visual: the staircase
Steps going up to the right, one per list number, labelled "2", "+105", "+105", …; under each step a round badge = remainder when divided by 11. Badge 0 is green, the others grey. No figure to scale, so nothing off-scale is needed.

## Scenes
- intro: a dot pile goes through gates 3, 5, 7; each time two dots stay behind. A fourth gate 11 slides in, "?".
- question: L2 "multiple of 11, smallest"; L3 three gate cards "÷ 3 leaves 2", "÷ 5 leaves 2", "÷ 7 leaves 2"; L4 chips.
- asked: L1 17 dots: 15 in rows of 5, 2 left over. L2 the four cards; the 11 card says "leaves 0".
- sol1-list: L1 "number − 2" = multiple of 3, 5, 7. L2 "3 × 5 × 7 = 105" (small note: different primes). L3 tiles 2, 107, 212, … L4 empty badges under the tiles.
- sol1-climb: L1 "105 = 99 + 6", 99 = 11 × 9 fades, "+6" stays. L2 badges 2, 8, then "14 − 11 = 3". L3 badges 9, 4, 10, 5, one per word. L4 "5 + 6 = 11", badge 0 green. L5 the seven hops counted 1–7. L6 "7 × 105 = 735", then "735 + 2 = ?". L7 **737**, chip ✓.
- sol2: L1 chips minus 2: 105, 315, 630, 735, 1155 with "= 105 × 1, 3, 6, 7, 11". L2 three gate cards all ticked. L3 "first − middle + last". L4 "100 = 99 + 1", "10 = 11 − 1". L5 a three-digit number a b c: "a × 99 + b × 11" fades, "a − b + c" stays. L6 rows "1 − 0 + 7 = 8", "3 − 1 + 7 = 9", "6 − 3 + 2 = 5", crosses. L7 "7 − 3 + 7 = 11", tick, "11 × 67".
- traps: L1 **107** the staircase stopped at the second step, badge 8. L2 **317**, **632** steps with badges 9 and 5. L3 **1157** "3 × 5 × 7 × 11 + 2". L4 "÷ 11 leaves 2".
- variant: gate cards "÷ 3, ÷ 4, ÷ 5 leaves 1" and "multiple of 7".
- variant-answer: L1 "number − 1" = multiple of 3, 4, 5. L2 "3 × 4 × 5 = 60". L3 tiles 1, 61, 121. L4 "60 = 56 + 4". L5 badges 1, 5, 2, 6, 3, 0 and "5 × 60 = 300". L6 **301**. L7 "7 × 43 = 301".
- recap: L1 the two leftover dots lifted away; L2 the staircase, green badge; L3 sign-off "Stay curious!".

## Traps in one line
107 = the first list number after 2, eleven never checked; 317, 632 = on the list, leave 9 and 5; 1157 = 3 × 5 × 7 × 11 + 2.

## Thumb
Hook "Who Leaves 2 Behind?" (red "2 Behind"). Figure: gates 3, 5, 7 with two dots left at each and a closed gate 11 with "?". No 105, no staircase, no choices.
