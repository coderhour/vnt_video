# Build brief: 2026-12-24-googol-by-seven

Question `amc_practice_amc8_mixed_template:c1-332`. Answer **4, choice D (index 3)**. Variant (10^50 divided by 13): **9**.
Prompt (verbatim): "What is the remainder when \(10^{100}\) is divided by \(7\)?" Choices: A 1, B 2, C 3, D 4, E 6.
NEAR. Borrow from `2026-12-21-seventy-digit-sum`: bead strip / lap (its threes strip has the same 3, 2, 6, 4, 5, 1), question card. New here: long division layout.

## Rules for every scene
- Badge "AMC 8-style · Level 4". No figure in the bank, nothing is to scale. Show only numbers the current line says; numbers >= 48 px; write "leaves r" in words, no "mod".
- Green #21c45d = answer, red #ef4343 = traps, primary #0cc281 = the lap / kept pieces, violet #7b61ff = current step. Chime at the END of the reveal line.
- Pause scenes: PauseCard + Countdown 5 with the question (try1: also the choices) still visible.
- Not before sol1-laps L3: 4 as the answer, green on D. Not before sol1-divide: any remainder. Not before variant-answer: the ÷13 beads; 9 as the answer only on L5.

## Scenes
- **intro** `1` followed by a ribbon of 100 zeros in rows of 20; seven small friend icons; "?" left over.
- **question** L2 `10^{100}` with brace "100 tens"; L3 prompt card, "÷ 7"; L4 chips A-E pulse in order.
- **asked** L1 the zeros ribbon, label "googol". L2 seven boxes 0 to 6.
- **sol1-divide** left: long division of 1000000... by 7; right: six empty beads in a ring (the lap).
  L2 `10 = 7 + 3`, bead 1 = 3. L3 next zero drops: 30 = 28 + 2, bead 2 = 2. L4 rule tag "last remainder × 10, take out 7s".
  L5 20 = 14 + 6 (bead 6), 60 = 56 + 4 (bead 4). L6 40 = 35 + 5 (bead 5), 50 = 49 + 1 (bead 1). L7 10 again: arrow from bead six back to bead one, "6 zeros per lap".
- **sol1-laps** L1 `100 = 16 × 6 + 4` with 96 zeros greyed. L2 pointer steps 3, 2, 6, then "?" on bead four. L3 bead four = 4, D green. L4 step labels 1 to 6 appear beside the beads: step 4 = 4 "just luck", step 1 = 3. L5 10,000. L6 `7 × 1,428 = 9,996`, 4 left.
- **sol2** L1 999,999. L2 `7 × 142,857 = 999,999`; 1,000,000 leaves 1. L3 `n × 1,000,000 = n × 999,999 + n`, first piece tagged "all sevens".
  L4 a six-zero block slides off the ribbon. L5 counter 16 blocks, 96 zeros; 10,000 remains, leaves 4. L6 "when to use" pill.
- **traps** one red card each: C 3 = step one; B 2 = step two; E 6 = step three; A 1 = step six (needs 100 to be a multiple of 6, but 100 leaves 4). L5 habit card: "steps left over".
- **variant** card `10^{50} ÷ 13`, remainder? **variant-answer** beads 10, 9, 12, 3, 4, 1 with 100 = 91 + 9, 90 = 78 + 12, then 120, 30, 40; `50 = 48 + 2`; pointer on bead two; 9 green on L5.
- **recap** L1 rule card, L2 "skip full laps", L3 SignOff "See you at the next giant number!".

## Thumb
Hook "100 Zeros!" Figure: `10^{100}` large with "÷ 7" and the zeros ribbon behind it. No beads, no remainder, no choices.

## As built (differs from the plan above)
- **question** card and choices are up from the first frame of the scene; the brace "100 tens" sits under 10 × 10 × … × 10.
- **sol1-divide** the staircase shows no quotient (the voice says "watch only the remainders"); a note beside it says so ("We skip the answer on top: only remainders count"); the split of the current step sits inside the ring.
- **sol1-laps** the ring starts empty and fills 3, 2, 6, "?", 4, so the answer isn't on screen early; 5 and 1 come back with the step labels. The zeros are 16 groups of six, then the last four.
- **sol2** zeros laid out as 1 0000 + 16 groups of six, chopped from the end.
- **traps** four cards with the lap in a row: red ring = where the trap stops, green ring = step 4.
- Captions: numbers as digits with commas (`captions` in narration.json).
- After the review: **sol1-laps** row = `16 × 6 = 96`, `100 − 96 = 4`; **variant-answer** `50 − 48 = 2`, the pointer reaches bead two only on "Nine!"; **recap** lines 1 and 2 share one card.
