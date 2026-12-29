# Build brief: 2026-12-24-one-more-zero-steps

Question `amc_practice_amc8_number_theory_template:c1-663`. Answer **16** (choice B, index 1). Variant (exactly two more zeros, n up to 200) answer **7**.
Parent: `2026-11-07-factorial-zeros-double` (NEAR: same tool, fives in n!, other question). Number line with hops: `2026-12-24-factorial-zero-counts-100`.
`narration.json` and `verify.py` are the contract. Line numbers are 1-based within a scene (`at()` is 0-based). Numbers at least 48 px, stage above y = 860.
Card, choices, pause, trap-card, variant and sign-off layouts: as in the parent. Each spoken number is on screen when it is said. Answer chime at the END of the reveal line.

Prompt (verbatim): "Here \(n!\) means \(1 \times 2 \times \cdots \times n\). For how many positive integers \(n\) from \(1\) to \(100\) does \(n!\) end in exactly one more zero than \((n-1)!\)?"
Choices: A 4, B 16, C 18, D 20, E 24.

## Not on screen too early
- Before the pause: only `4! = 24` and `5! = 120`. No multiples of 5, no 25.
- 16 or a tick on B not before sol1-list L6 (L5 shows `20 − 4 =`). Variant's 7 not before variant-answer L5 (L4 shows `8 − 1 =`).

## Scenes
- **intro** (1): staircase of cards `n!` with blurred tails, one card gains a "0". No values.
- **question** (5): L2 mark the definition of n!. L3 mark "1 to 100". L4 mark "exactly one more zero" and `(n−1)!`. L5 chips.
- **asked** (2): L1 `4! = 24`, "0 zeros". L2 `5! = 120`, "1 zero", tick on 5.
- **sol1-fives** (4): L1 `n! = (n−1)! × n`. L2 `10 = 2 × 5`. L3 tall stack of 2s, short stack of 5s. L4 "n brings exactly one 5?".
- **sol1-list** (6): L1 `100 ÷ 5 = 20`, four rows of five chips: 5–25, 30–50, 55–75, 80–100. L2 `25 = 5 × 5`. L3 `24! → 4 zeros`, `25! → 6 zeros`, "+2", 25 turns red. L4 50, 75, 100 turn red. L5 `20 − 4 =`. L6 `= 16`, B ticked.
- **sol2** (6): the same chips as four blocks. L2 block 1: 5 10 15 20 green, 25 red. L3 "4". L4 block 2: 30 35 40 45 green, 50 red. L5 `4 × 4 = 16`. L6 pill.
- **traps** (6): L1 A 4: only 25 50 75 100. L2 D 20: every multiple of 5. L3–L4 C 18: takes out only 25 and 50; `75 = 3 × 25`, `100 = 4 × 25`. L5–L6 E 24: `20 + 4`, which is the zeros of 100!.
- **variant** (2): "1 to 200", "exactly TWO more zeros". **try2**: pause.
- **variant-answer** (5): L1 multiples of 25. L2 `200 ÷ 25 = 8`, chips 25 … 200. L3 `125 = 5 × 5 × 5`, red. L4 250 beyond the end mark, `8 − 1 =`. L5 `= 7`.
- **recap** (3): L1 "new zeros = fives in n". L2 "multiples of 5, minus multiples of 25". L3 SignOff "Bye for now!".

## Thumb
Chip "AMC 8 Practice", hook **"One More Zero?"**, `n! = …0` with one glowing extra 0. No fives, no 16, no board of multiples.

## As built
- Thumb hook is "What makes a new 0?" (not the title's words); figure `n!` / `(n−1)!` with one glowing extra 0, no fives or answer.
- sol1-fives L4 is just the question line (no token). sol1-list: right column: 25 = 5×5 stays while 24!/25! come in below, then multiples of 25, then `20 − 4 = 16`; choices row appears at L6 with B ticked.
- sol2: chips from frame 0, the four row cards arrive on "blocks", a "4 work" pill per row; variant-answer: chip row 25…200, end mark, 250 beyond it.
- variant L1 also shows "n from 1 to 200". recap L2 is two chips: "count the multiples of 5", then "take out the multiples of 25".
