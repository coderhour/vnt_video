# Build brief: 2026-12-24-towers-three-four-five

Question `amc_practice_amc8_number_theory_template:c1-507`. Answer **0, choice A (index 0)**. Variant (units digit of 2^(4^3) + 9^(7^2)): **5**.
Prompt (verbatim): "What is the units digit of \(3^{(4^5)} + 4^{(5^6)} + 5^{(6^7)}\)?" Choices: A 0, B 2, C 4, D 6, E 8.
NEAR. The last-digit wheels of `2026-11-17-units-digit-self-powers` can be borrowed; the towers and solution 2 are new.

## Rules for every scene
- Badge "AMC 8-style · Level 4". No figure in the bank, nothing is to scale. Show only numbers the current line says; numbers >= 48 px; write "leaves r" in words, no "mod".
- Green #21c45d = answer, red #ef4343 = traps, primary #0cc281 = the lap / kept pieces, violet #7b61ff = current step. Chime at the END of the reveal line.
- Pause scenes: PauseCard + Countdown 5 with the question (try1: also the choices) still visible.
- Not before sol1-add L3: 0 as the answer, green on A. Not before sol1-three: any last digit of a tower. Not before variant-answer L5: 5 as the variant answer.

## Shared visual
Three block towers side by side (base block, exponent block, top block): 3/4/5 amber, 4/5/6 violet, 5/6/7 teal, "+" between them, an empty "ends in" slot under each.

## Scenes
- **intro** blocks 3, 4, 5, 6, 7 fly in and stack into the three towers.
- **question** L2 first tower lights; L3 second, then third; L4 prompt card, chips A-E pulse in order.
- **asked** L1 "units digit = ones place". L2 `4^5 = 1,024` at the top of tower one. L3 `3 × 3 × ... × 3`, brace "1,024 threes"; tag "smallest tower".
- **sol1-three** L2 wheel 3, 9, 7, 1 beside 3, 9, 27, 81. L3 arrow 1 → 3, "every 4". L4 `4^5` tagged "multiple of 4", pointer on 1, slot one = 1.
- **sol1-four** L1 wheel 4, 6 beside 4, 16, 64, "odd → 4". L2 `5^6` tagged "odd", slot two = 4. L3 `5 × 5 = 25`, slot three = 5.
- **sol1-add** L1 `1 + 4 + 5 = 10`. L2 the 1 of 10 moves to the tens place, ones slot "?". L3 0, A green.
- **sol2** new slots "÷ 5 leaves". L2 `81 × 81 × ... × 81`, leaves 1. L3 `5^6` tagged "odd"; `16 × ... × 16 × 4`. L4 each 16 leaves 1, so it leaves 4. L5 5s, leaves 0; `1 + 4 + 0 = 5`, "no leftover". L6 odd + even + odd = even. L7 "even" and "multiple of 5" cards meet: ends in 0. L8 "when to use" pill.
- **traps** L1-L2 B 2: top `5 × 6 = 30` in red instead of `5^6`, slot two = 6, `1 + 6 + 5 = 12`. L3 C 4: middle tower alone. L4 D 6: middle tower faded, `1 + 5`. L5-L6 E 8: wheel pointer on 9 (step 2), `9 + 4 + 5 = 18`; correct step 4 in green.
- **variant** two towers 2/4/3 and 9/7/2. **variant-answer** L1 wheel 2, 4, 8, 6. L2 pointer on step 4, slot 6. L3 wheel 9, 1, `7^2` "odd", slot 9. L4 `6 + 9 = 15`, "?". L5 5 green.
- **recap** L1 rule card. L2 the 3, 9, 7, 1 wheel with a pointer, "find its spot". L3 SignOff "Keep climbing!".

## Thumb
Hook "Which Digit Lands Last?" Figure: the three block towers with "+" signs and one "?" box. No wheels, no last digits, no choices.
