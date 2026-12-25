# Build brief: 2026-12-24-exactly-five-end-zeros

`amc_practice_amc8_number_theory_template:c1-655` (Level 4). Answer **0** = choice A (correct_index 0). Variant answer **5**.
NEAR of `2026-11-29-skipped-zero-counts` (which zero counts are skipped); the fives picture and some lines are shared. Row 907 (`c1-615`) is the SAME question in the bank: give the two videos different hooks, titles and variants. `narration.json` + `verify.py` are the contract.

Prompt (verbatim): "Here \(n!\) means \(1 \times 2 \times \cdots \times n\). For how many positive integers \(n\) does \(n!\) end in exactly \(5\) zeros?"
Choices, in order: (A) \(0\) (B) \(1\) (C) \(4\) (D) \(5\) (E) \(6\)

## Global rules
- Badge "AMC 8-style · Level 4". Question card + the five choice chips on screen from the question scene. Numbers ≥ 48 px.
- Numbers appear when spoken, not before. Traps red #ef4343, answer green #21c45d. Strong beat + chime only on the two reveal lines.
- All drawings are new (no parent scene to copy). Line numbers are 1-based within a scene.
- Never before sol1-jump L2: the jump 4 → 6, or anything hinting that five is skipped. "0" as the answer first at sol1-jump L6. Variant: no 50–54 list before variant-answer L3.
- Keep "0 = the count of n" (big green) visually different from the zeros at the end of a number (amber).

## Scenes
- intro: factorial tiles 1!, 2!, 3! … sliding by, tail zeros as amber "0" beads, a slot "exactly 5".
- question: L3 n! = 1 × 2 × 3 × … × n. L4 "exactly 5 zeros". L5 choice chips.
- asked: L1 6! = 720, its last 0 amber. L2 bracket "only at the very end", 5 empty beads.
- try1 / try2: pause card, 5 s countdown, question visible.
- sol1-fives: L1 10 = 2 × 5. L2 pile of 2s, short pile of 5s. L3 staircase over n: 5! 1, 10! 2, 15! 3, 20! 4. L4 flat steps between. L5 flat step 20–24 at height 4.
- sol1-jump: L1 25 = 5 × 5, two five-beads. L2 the staircase jumps 4 → 6, level 5 stays an empty dashed line. L3 one-way arrow up.
  L4 left part "too few", right part "too many". L5 empty dashed line pulses. L6 reveal 0, chip A green.
- sol2: L1 24! = 620,448,401,733,239,439,360,000 ("24 digits"). L2 highlight 936 and 0000. L3 936 × 25 = 23,400. L4 the 00 turns amber; digits to the left greyed "thousands".
  L5 4 + 2 = 6 beads; 25! = 15,511,210,043,330,985,984,000,000. L6 text.
- traps: red cards in the order D (two lines; L2 shows 25 ÷ 5 = 5 and 25, 26, 27, 28, 29), E, C, B.
- variant: "exactly 12 zeros".
- variant-answer: L1 49!: 5, 10, …, 45 (9 multiples) + 1 extra = 10. L2 50 = 2 × 5 × 5, 10 → 12. L3 step at height 12 from 50 to 54, next step at 55. L4 list 50, 51, 52, 53, 54. L5 reveal 5.
- recap: L1–2 staircase with the jumps at 25, 50, 75. L3 SignOff "See you at the next one!".

## Traps
B 1: only 25! imagined. C 4: zeros of 24!. D 5: the zero count itself, or n = 25–29 with 25 giving one five. E 6: zeros of 25!.

## Thumb
Hook "Which ones fit?". "n! = …00000" with five amber beads and "?". No staircase, no 24 or 25.
