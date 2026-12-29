# 2026-12-24-light-hides-its-number
`amc_practice_amc8_number_theory_template:c1-368`, AMC 8 Level 4. Answer **3** (3rd choice, index 2; n = 9, 18, 36). Variant (16 s, meet at 48 s) **5** (3, 6, 12, 24, 48).
NEAR; no video to copy. `2026-11-17-lights-blink-42` has blinking lights on a time line, but a different question.
Prompt: "Two lights blink together now and next blink together in 36 seconds. One light blinks every 12 seconds. The other blinks every n seconds, where n is a whole number. How many values of n are possible?"
Choices: 1, 2, 3, 4, 9.

Common rules: `narration.json` is the contract; line numbers are 1-based within a scene. Shown == said on every line. Answers stay hidden until their own
reveal line (chime at its end, success green `#21c45d`). Trap cards use `#ef4343`. Numbers >= 48 px. No choice letters are spoken.

Look: two lamps at the left, first light green `#0cc281`, mystery light violet `#7b61ff` with an "n" tag; each has a time line to the right (0 = "now" to 36), dots where it blinks.
The scale is true to the seconds only after the pause.

## Scenes
- intro: both lamps flash together once; a "?" tag over the violet lamp.
- question: prompt card and choices from L1. L2 "now" and "36 s" as two flags on a plain bar (no ticks between). L3 tags "every 12 s" and "every n s". L4 pulse the choices.
- asked: L1 the stretch between the flags labelled "never together". L2 goal chip "how many n?".
- try1: countdown 5, card still up.
- sol1-divisors: L1 violet dots at now and 36. L2 equal arcs landing on 36 (draw them unlabelled). L3 pairs 1 36 / 2 18 / 3 12. L4 pairs 4 9 / 6 6, "9 divisors".
- sol1-test: L1 green dots at 12, 24, 36. L2 chips 1, 2, 3, 4, 6, 12 light up, a red clash flash at 12. L3 the six chips cross out. L4 violet dots at 9, 18, 27, 36: no clash at 12 or 24, tick.
  L5 18: dots 18, 36, tick; 36: one dot, tick. L6 "n: ?" L7 reveal 3, tick on the choice.
- sol2: L1 `36 = 2 x 2 x 3 x 3` as prime tiles. L2 `12 = 2 x 2 x 3`; the second 3 of 36 has no partner. L3 `LCM(12, n) = 36`. L4 both 3 tiles slide to n: "multiple of 9".
  L5 `36 = 9 x 4`, then `9 x 1`, `9 x 2`, `9 x 4` (the 2-tiles are optional). L6 9, 18, 36, "3 values". L7 tip card.
- traps: L1 9 = all nine divisor chips. L2 4 = the three good chips plus 12, clash at 12. L3 2 = chips 9 and 18, the missing 36 slides in. L4 1 = chip 9 alone, then the rest of the list.
- variant / try2: flags "now" and "48 s", tags "every 16 s", "every n s". No choices, no ticks.
- variant-answer: L1 ten divisor chips. L2 cross out 1, 2, 4, 8, 16. L3 3, 6, 12, 24, 48 stay; green dots at 16, 32 with no violet dot on them. L4 "n: ?". L5 reveal 5.
- recap: L1 card, L2 card, L3 SignOff "Stay bright!".

## Traps in one line
9 counts every divisor untested; 4 keeps 12, which meets at 12 seconds; 2 leaves out 36 itself; 1 stops at the first value (last two worded "what you'd get if").

## Not on screen early
Dots at 12 and 24, any divisor list or the word "divisor" before the pause; "3 values" before sol1-test L7; 32, 48's divisors and 5 before variant-answer.

## Thumb
Hook "Blink Together Again?"; two lamps glowing, tags "12 s" and "? s", flag "36 s". No list of numbers, no dots at 12 and 24.

## As built
Own scenes (no parent code). Divisor chips sit in a fixed 9-slot row; sol1-test uses two time lines (green 12 s, violet n) plus the chip row; sol1-divisors draws four equal "n" arcs (jumps of 9, no dots) then pair arcs over the chips;
sol2 uses prime tiles (copies of the two 3s slide to the n row); traps show only the chips each trap names; variant-answer reuses the time lines at T = 48 with dashed empty rings at 16 and 32.
Thumb hook is "Flash Together Again?" (lamps, "12 s" / "? s", bar from now to 36 s).
After review: sol2 shows "n = 3 × 3 × ?" and "1, 2, 4 divide 4"; both lights have a time line under their dots; variant-answer L3 shows the lines from its start ("no violet blink here"); trap chips are centred.
