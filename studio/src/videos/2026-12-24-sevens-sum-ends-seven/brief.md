# Build brief: 2026-12-24-sevens-sum-ends-seven

Answer **2025** (index 1, choice B). Variant (3¹ + 3² + … + 3ⁿ ends in 9; 2030, 2031, 2032, 2033, 2034) answer **2031**.
NEAR; nearest `2026-11-17-units-digit-self-powers` (sum of self-powers): nothing reused. New here: the digit of the RUNNING TOTAL is what repeats.

Question `amc_practice_amc8_number_theory_template:c1-506` (level 4). `narration.json` and `verify.py` are the contract.

Bank prompt (verbatim): "The units digit of \(7^1 + 7^2 + 7^3 + \cdots + 7^n\) is \(7\). Which of these could \(n\) be?"
Choices in order: \(2024\), \(2025\), \(2026\), \(2027\), \(2028\)

## Global rules
- 1920×1080, stage above y ≈ 860. px coordinates, y down. Lines below are 1-based within each scene (`at()` is 0-indexed).
- question: full prompt card and the five choice chips on screen by ~8 s; each chip pulses as it is said.
- Pause scenes (hold 5): `<PauseCard>` / `<Countdown seconds={5}>`, question (or variant card) still visible, calm.
- Show only the numbers a line says. Numbers ≥ 48 px, KaTeX rows ≥ 56 px, `\dfrac`. Traps red `#ef4343`, right `#21c45d`, primary `#0cc281`, secondary `#7b61ff`.
- Answer reveals: chime at the end of the line; the one strong motion beat. Last recap line: `<SignOff start={at('recap', 2, 0.1)} …>`.
- Years-looking numbers have no comma: 2024, never 2,024. No "mod" on screen.

## Not on screen before
- 7, 9, 3, 1 as a cycle: sol1-powers. 7, 6, 9, 0: sol1-totals. "1 more than a multiple of 4": sol1-totals L5. 2025 singled out: sol1-answer L2.
- Variant's cycles: variant-answer L1–L2. 2031 singled out: variant-answer L4.

## Shared visual: a four-seat lap
A ring with four seats (step 1 top, clockwise). Each seat has an outer tag (last digit of the power, green) and an inner tag (last digit of the running total, violet). A runner hops one seat per added power, with a counter "n = …". No figure to scale, so nothing off-scale is needed.

## Scenes
- intro: a tall pile of tiles 7¹, 7², 7³, … running off the top of the screen, and a display "…?" for the last digit.
- question: L2 "7¹ + 7² + 7³ + ⋯"; L3 "+ 7ⁿ", then "units digit = 7"; L4 "n = ?"; L5 chips.
- asked: L1 a long number with its last digit boxed ("units digit"), then an n-counter over the row of terms. L2 all digits but the last fade out.
- sol1-powers: L1 pill "only last digits matter". L2 "7¹ → 7", "7 × 7 = 49 → 9". L3 "9 × 7 = 63 → 3", "3 × 7 = 21 → 1". L4 "1 × 7 = 7"; the four digits sit down as the outer tags of the ring.
- sol1-totals: the runner hops with the voice. L1 seat 1, inner tag 7. L2 "7 + 9 = 16 → 6" seat 2; "6 + 3 = 9" seat 3. L3 "9 + 1 = 10 → 0" seat 4, flash "fresh start". L4 a second lap runs fast with the same tags. L5 seat 1 glows: "n = multiple of 4, plus 1".
- sol1-answer: L1 "4 × 506 = 2024", runner on seat 4, then one hop (seat 1). L2 **2025**, chip ✓.
- sol2: a row of last digits 7 | 9 3 1 7 | 9 3 1 7 | …. L1 the first 7 moves to a side box, "the rest must end in 0". L2 one group of four boxed, "9 + 3 + 1 + 7 = 20"; the box slides one place, same total. L3 groups fly off from the back. L4 what could be left at the front: 9; 9 3; 9 3 1. L5 "9", "12", "13", each last digit crossed. L6 "n − 1 = multiple of 4"; chips minus 1: 2023, 2024, 2025, 2026, 2027, only 2024 ticked. L7 "when to pick" card.
- traps: the ring; the runner lands per choice. L1–L2 **2024** seat 4, total 0. L3 **2026** seat 2, 6. L4 **2027** seat 3, 9. L5 **2028** seat 4, 0.
- variant: "3¹ + 3² + ⋯ + 3ⁿ", "units digit = 9", five chips.
- variant-answer: L1 a new ring, outer tags 3, 9, 7, 1. L2 inner tags 3, 2, 9, 0; seat 3 glows. L3 "2028 = 4 × 507", three hops. L4 **2031**.
- recap: L1 the ring with inner tags only; L2 the runner stops on a seat; L3 sign-off "Keep exploring!".

## Traps in one line
2024 = stopped at the multiple of 4 (total ends in 0); 2026 → 6; 2027 → 9; 2028 → 0 again. (The last three have no natural slip: show where they land.)

## Thumb
Hook "Only the Last Digit" (red "Last Digit"). Figure: "7¹ + 7² + ⋯ + 7ⁿ = ▯▯▯…7" with the 7 boxed. No ring, no year numbers.
