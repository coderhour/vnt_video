# Build brief: 2026-12-24-squash-power-digits

Question `amc_practice_amc8_number_theory_template:c1-042` (level 4). Answer **7** (third choice, index 2). Variant answer **8**.
Parent: none (NEAR; the nearest videos by wording are different problems). Star visual: a "digit press" that squashes a number tile into its digit sum, plus a three-stop loop.
`narration.json` and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene). 1920x1080, y down, stage above y = 860, maths >= 48 px.
Badge "AMC 8-style". Pauses hold 5 (`Countdown seconds={5}`). SFX: chime at the END of both reveal lines, soft tick on both pauses.
Show each number when it is spoken, never before.

Prompt (verbatim): "Start with \(7^{2026}\). Add up its digits, then add up the digits of that sum, and keep going until one digit is left. What is that digit?"
Choices, in order: 1, 4, 7, 8, 9. Show them as chips; the script calls them by value, never by letter.

## Not on screen too early
- The base 7 is part of the question, so it is fine on screen; never present 7 as the result, or tick its chip, before sol1-answer L2.
- Before the pause: no loop, no remainders, no digit chain for a power of 7, no digits of the giant number (its real digit sum would be a hint; draw blank tiles).
- Variant answer 8 as a result: not before variant-answer L3 (the tile 8 = 2 cubed in L0 is just a list entry; don't highlight it).

## Scenes
- **intro**: a ribbon of blank digit tiles runs off both sides, tag "over 1700 digits" (it has 1713), under a big press.
- **question**: L1 prompt card, 7^2026. L2 press: digits, plus signs, a shorter tile. L3 smaller again, then one "?" tile. L4 chips one by one.
- **asked**: L0 `86`, `8 + 6 = 14`. L1 `1 + 4 = 5`, "stop".
- **try1**: pause card.
- **sol1-play**: L0 giant ribbon slides away. L1 `7^1 = 7`. L2 `49`, `4 + 9 = 13`, `1 + 3 = 4`. L3 `343`, `3 + 4 + 3 = 10`, then 1. L4 `2401`, `2 + 4 + 0 + 1 = 7`. Results 7, 4, 1, 7 stack in a column.
- **sol1-why**: L0 loop 7, 4, 1; `10 = 9 + 1`, `100 = 99 + 1`. L1 343 as 3 hundreds, 4 tens, 3 ones; the nines lift off, leaving 3, 4 and 3. L2 "same remainder after dividing by 9". L3 arrows "times 7" round the loop, back to 7.
- **sol1-answer**: L0 `2026 = 3 . 675 + 1`. L1 loop spins, then one step onto its first stop, "?" there. L2 `7` big, chip ticked.
- **sol2**: L0 `343 = 9 . 38 + 1`. L1 block [7 7 7] with tag "remainder 1". L2 675 blocks (draw a few and "..."), plus one single 7. L3 `1 . 1 . 1 ... . 7`, remainder 7. L4 digits 1 to 9, only 7 lit. L5 tip card.
- **traps** (red cards): L0 1: the single 7 forgotten. L1 4: second stop of the loop, 7^2. L2 9: the ones digit, ribbon "...9". L3 9: "multiple of 9 needs threes", only sevens in the product. L4 8: not on the loop.
- **variant**: `2^75`, press, "?". **try2**: pause.
- **variant-answer**: L0 tiles 2, 4, 8, 16 to 7, 32 to 5, 64 to 1. L1 128 to 2, loop of six stops 2, 4, 8, 7, 5, 1. L2 `75 = 6 . 12 + 3`, step 1, 2, 3 round the loop. L3 `8` big.
- **recap**: L0 press with the "same remainder" tag. L1 loop. L2 `<SignOff start={at(scene, 2, 0.1)} text="Until next time!" />`.

## Traps in one line each
1 forgets the extra 7 (same as 7^2025) | 4 uses 7^2 (bank note) | 8 never in the loop (no slip known) | 9 the ones digit of the giant number.

## Thumb
Chip "AMC 8 Practice", hook **"Down to One Digit?"**. Figure: 7^2026 going into the press, a "?" tile coming out. No loop, no remainders.
