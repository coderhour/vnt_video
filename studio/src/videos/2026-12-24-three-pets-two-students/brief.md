# Build brief: 2026-12-24-three-pets-two-students

Question `amc_practice_amc8_mock_test_template:c2-712`. Answer **26/105, choice D** (index 3). Variant: **exactly 4 pets, 1/7**.
NEAR `2026-12-01-divisor-pairs-720` (unrelated in content; new scenes needed).
Prompt (verbatim, LaTeX as plain text): "The dot plot shows how many pets each of 15 students has. Two different students are chosen at random. What is the probability that the two students have exactly 3 pets in all?"
Choices: A 13/105, B 1/5, C 52/225, D 26/105, E 1/3. Lines are 1-based inside a scene. `narration.json` and `verify.py` are the contract.
Badge everywhere "AMC 8-style". Try1 / try2: question card, countdown 5 s, choices only on try1.

## Figure
The bank's own dot plot: axis "Number of pets", columns 0, 1, 2, 3 with 4, 6, 3, 2 dots (15 in all). Keep it exact; it is the data.
Colours when used: 0 and 3 = green `#0cc281`, 1 and 2 = violet `#7b61ff`.

## Must not be on screen early
- `26/105` as the answer and the green chip D: sol1-good L6. On L5 show `(8 + 18) / 105`, not 26.
- Which columns pair up (0–3, 1–2): from sol1-good L1. Before the pause the columns are all grey.
- `1/7`: variant-answer L5 (only `15/105` on L4).

## Scenes
- **intro**: 15 student dots, two are lifted by a random spinner, "3 pets?".
- **question**: L2 the dot plot. L3 two different dots pulse. L4 prompt. L5 chips A, B, C. L6 chips D, E.
- **asked**: L1 count labels 4, 6, 3, 2 above the columns, in step with the voice. L2 card `pets + pets = 3`.
- **sol1-total**: L2 `15 × 14 = 210`. L3 "Ana, Ben" and "Ben, Ana" merge; `210 ÷ 2 = 105`.
- **sol1-good**: L1 `0 + 3`, `1 + 2`, columns coloured. L2 4 × 2 grid of lines joining column 0 to column 3. L3 `4 × 2 = 8`.
  L4 6 × 3 lines joining column 1 to column 2, `6 × 3 = 18`. L5 `(8 + 18) / 105`. L6 `26/105`, tick on D.
- **sol2**: a two-step tree. L2 branch 0 then 3: `4/15 × 2/14`. L3 `8/210`. L4 branch 3 then 0: `8/210`. L5 branches 1 then 2 and 2 then 1: `18/210` each.
  L6 `8 + 8 + 18 + 18 = 52`, `52/210`. L7 `26/105`. L8 "when to use it" pill.
- **traps**: L1 C, the same dot is picked twice. L2 `15 × 15 = 225` crossed, `15 × 14`. L3 A, `26/210 = 13/105`.
  L4 "both orders" on the bottom, "one order" on the top. L5 B, number tiles 0 1 2 3. L6 the 10 pairs 00 01 02 03 11 12 13 22 23 33,
  with 03 and 12 lit, `2/10 = 1/5`. L7 E, the doubles drop out, 6 pairs, `2/6 = 1/3`. L8 the dot plot again: column 1 has 6 dots, column 3 has 2.
- **variant**: same dot plot, "exactly 4 pets". **variant-answer**: L1 `0 + 4` crossed (no column 4), `1 + 3`, `2 + 2`. L2 `6 × 2 = 12`.
  L3 the three dots of column 2, each left out once: 3 pairs. L4 `15/105`, `÷ 15`. L5 `1/7`.
- **recap**: L1 `good pairs / all pairs`. L2 two columns: multiply; one column: pairs inside. L3 `<SignOff text="See you at the next one!" />`.

## Traps in one line each
A: 26 over the 210 ordered picks. B: 10 pairs of pet numbers treated as equally likely. C: the same student picked twice. E: like B without doubles.

## Thumb
Hook **"Pick Any 2"**. Figure: the dot plot, two dots circled with "?" (circle two dots of column 1, not a pair that adds to 3). No fraction.
