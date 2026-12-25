# Build brief: 2026-12-24-ava-writes-no-spaces
Question `amc_practice_amc8_arithmetic_template:c1-922`. Answer **7** (choice D, index 3). Variant (800th digit) answer **0**.
Prompt: "Ava writes the counting numbers in order with no spaces: \(123456789101112\ldots\) What is the \(2026\)th digit she writes?" Choices: 1, 2, 6, 7, 8.
Parent: `2026-10-31-digit-2026` (TWIN: the same question, same numbers and choices, in another bank file; published). Some lines from its sibling `2026-12-24-digit-2025-after-point`.
New here: Ava, the hook, the "+ 99" step, trap E's story and the variant (parent: 1000th digit; sibling: 650th). Space the three apart.

## Global
Line numbers are 1-based within a scene (`blocks L2`). `caption_digits` is on, with `captions` overrides: keep them. Math at 48 px or more, stage above y = 860.
Right answers green #21c45d, traps red #ef4343, main accent #0cc281, second accent #7b61ff. Full question + A-E chips on screen by about 8 s; each chip pulses
as it is read. try1 / try2: PauseCard + 5 s countdown (hold 5), question still visible (try2: the variant question, no choices). Recap last line: SignOff card.
The chosen chip turns green, with the chime at the END of the line, only on the reveal line. Badge "AMC 8-style · Level 4".
Reuse the parent's digit ribbon and digit-budget bar. Colors: 1-digit block green, 2-digit block violet, 3-digit block amber.

## Scenes
- intro: Ava's hand writes the ribbon `1234567891011…`, a digit counter speeds up; tag "2026th = ?".
- question (parent `question`): L2 ribbon with the name chip "Ava". L3 brackets on 10, 11, 12. L4 tag "2026th digit = ?". L5 chips.
- asked (parent `asked`): L1 spot numbers 10 and 11 under the 1 and 0 of ten. L2 two empty cards "which number?" and "which digit of it?".
- blocks (parent `blocks`, same rows): `9 × 1 = 9`; `99 − 10 + 1 = 90`; `90 × 2 = 180`; `9 + 180 = 189`.
- three-digit: L1 `2026 − 189 = 1837`. L2 `900 × 3 = 2700`, "2700 > 1837". L3 `1837 ÷ 3 = 612 R 1`. L4 "612 full numbers + 1 digit". L5 table place → number: 1 → 100, 2 → 101, "+ 99".
  L6 `612 + 99 = 711`. L7 ribbon zoom `…711 | 7 1 2…`: spots 2023, 2024, 2025 under 711; the first box of 712 is outlined, spot 2026. L8 that 7 turns green, chip D green.
- hundreds (parent `hundreds`): number line of spots, L2 189, jumps of 300: 489, 789, 1089, 1389, 1689, 1989. L3 `1989` tagged "end of 699". L4 faded jump to 2289. L5 `2026 − 1989 = 37`, `37 = 3 × 12 + 1`,
  "700 … 711 = 12 numbers". L6 `712`, first digit.
- traps: big boxes `7 1 2`. L1 A, middle box red. L2 B, last box red. L3 C: "613th → 613?" red. L4 "613 + 99 = 712". L5 E: `80 × 2 = 160` red against `90 × 2 = 180`.
  L6 `9 + 160 = 169`, `2026 − 169 = 1857 = 3 × 619`, `619 + 99 = 718`, last box 8 red.
- variant: ribbon again, tag "800th digit = ?".
- variant-answer: L1 `800 − 189 = 611`. L2 `611 ÷ 3 = 203 R 2`. L3 `203 + 99 = 302`. L4 ribbon `…302 | 3 0 3…`, spots 799, 800, 801 under 303, second box outlined. L5 the 0 turns green.
- recap: L1-2 "subtract → divide → full numbers". L3 "remainder → digit of the next number; 0 → last digit of the last full number"; SignOff.

## Not on screen early
189, 712 or any three-digit block before Solution 1; 712 before three-digit L7; a green 7 or chip D before L8; "800" work or 303 before variant-answer.

## Traps
A 1: middle digit of 712. B 2: last digit of 712. C 6: takes the 613th three-digit number to be 613. E 8: counts 80 two-digit numbers, 20 digits too few, lands on the end of 718.

## Thumb
Chip "AMC 8 Practice". Hook: "No spaces, **no end**". Figure: a hand with a pencil at the end of the ribbon `123456789101112…`, one far box "?". No 7 in the box, no 712.
