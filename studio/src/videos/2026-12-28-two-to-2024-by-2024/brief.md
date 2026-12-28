# Build brief: 2026-12-28-two-to-2024-by-2024

Question `amc_practice_amc10_number_theory_template:c4-073` (AMC 10, level 4). Answer **E = 1864** (index 4). Variant (2^1000 ÷ 2024) answer **1024**.
Parent: `2026-12-24-power-hundred-mod-1001` (2^100 ÷ 1001): same loop wheels, jump line and trap table.
`narration.json` and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene). 1920x1080, stage above y ~ 860, maths >= 48 px,
badge "AMC 10-style · Level 4", both pauses `Countdown seconds={5}` with the question card visible, chime at the END of each reveal line. The bank has no figure.

Prompt (verbatim): "What is the remainder when \(2^{2024}\) is divided by \(2024\)?"
Choices: A \(16\), B \(24\), C \(93\), D \(1288\), E \(1864\).

## What differs from the parent
- 2024 = 8 · 11 · 23. 8 is NOT a prime: say "pieces that share no factors", never "three primes".
- The 8 clue is not a loop back to 1: doubling goes 2, 4, 0, 0, 0… and stays at 0. Draw it as a path into a "0" node with a self-arrow.
- Loops are 10 steps (÷11) and 11 steps (÷23). Matching starts from 23 (1, 24, 47, 70, 93), then jumps by 253.
- Solution 2 is new: 2^11 leaves 24, then the powers of 24 make a ten-step loop. No squaring ladder.
- New hook (odd or even, paid off at trap C), traps and variant. Parent leftovers to grep for: 1001, 7 and 13 as divisors, 77, 562, 947, 443, 53, 155, "31 digits", 2^{90}.

## Global rules
- On screen use "÷11 → 5" chips and "→ leaves 24". No \equiv, no "mod". Never write 2^{11} = 24; write "2^{11} = 2048 → leaves 24".
- Colour per divisor, everywhere: 8 = teal #0cc281, 11 = purple #7b61ff, 23 = amber #f59e0b (dark text on it). Red #ef4343 only for a fail, green #21c45d only for pass/answer, always with ✗ / ✓.

## Not on screen too early
- 1864 only in the neutral choice row until s1-jump L5. No tick or colour on E before that. The jump cards after 93 stay BLANK until then.
- Clue values 0, 5, 1 only from s1-eight L1, s1-eleven L2, s1-twentythree L2. "?" before.
- Intro: "odd or even?" stays unanswered until traps L4.
- 1024 not before variant-sol L4 (its last card stays blank in L3). 12 not before variant-sol L1.

## Figures
**A, loop wheel** (as the parent): center (620, 480), radius 250, node r = 46, step 1 at the top, clockwise, "×2" arrows, small step numbers at radius 325.
Step k of n: x = 620 + 250·sin(2π(k−1)/n), y = 480 − 250·cos(2π(k−1)/n). Right panel x 1060 to 1840. Finished chips dock top right, y ≈ 110.
- ÷11, 10 nodes: 2, 4, 8, 5, 10, 9, 7, 3, 6, 1
- ÷23, 11 nodes: 2, 4, 8, 16, 9, 18, 13, 3, 6, 12, 1 (neighbour gap 141 px, no overlap)
- powers of 24 (solution 2), 10 nodes, "×24" arrows, radius 270, node r = 60 (gap 167 px): 24, 576, 1680, 1864, 208, 944, 392, 1312, 1128, 760, then back to 24
**B, ÷8 path**: 2 → 4 → 0, with a self-arrow "×2" on 0. Side row `8 = 1 × 8 + 0`.
**C, jump line** (as the parent): 8 cards, centers x = 190 + 220·j (j = 0..7), y ≈ 430, 180 × 110, "÷8 → r" chip below at y ≈ 540, arcs "+253".
Cards 93, 346, 599, 852, 1105, 1358, 1611, 1864; ÷8 remainders 5, 2, 7, 4, 1, 6, 3, 0.

## Scenes
- **intro**: `2^{2024} ÷ 2024 → remainder ?` large from frame 0. L0 two neutral cards "odd?" "even?". L1 both go into a small "check later" tag.
- **question**: full card. L0 underline 2^{2024}. L1 underline 2024. L2 choices A, B, C. L3 D, E. L4 no change.
- **asked**: L0 `2 × 2 × … × 2` with bracket "2024 twos", tag "610 digits". L1 "− 2024 again and again", bar 0 … 2023 labelled "remainder" with "?" (no marker position).
- **try1**: PauseCard, question and choices visible.
- **s1-plan**: L0 one block splits into three. L1 `2024 = 8 × 11 × 23`. L2 `2024 = 8 × 253 = 11 × 184 = 23 × 88`. L3 "2^{2024}" and "our answer" side by side, same chips "÷8 → ?", "÷11 → ?", "÷23 → ?".
- **s1-eight**: figure B. L0 nodes on the words. L1 self-arrow pulses, "step 2024 is still 0", chip "÷8 → 0" docks.
- **s1-eleven**: L0 wheel fills, `16 = 11 + 5 → 5` beside step 4, return arrow 1 → 2. L1 `2024 = 202 × 10 + 4`, step 4 highlighted. L2 `2^4 = 16 = 11 + 5`, chip "÷11 → 5" docks. (Three lines; the chip lands on L2.)
- **s1-twentythree**: L0 wheel fills, `2^{11} = 2048 = 89 × 23 + 1`. L1 `2024 = 184 × 11`. L2 step 11 highlighted (value 1), chip "÷23 → 1" docks.
- **s1-match**: L0 cards 1, 24, 47 with "+23" arcs, "…", amber ✓. L1 `23 = 2 × 11 + 1`, chips "÷11 → 1, 2, 3" under them. L2 cards 70 and 93 join, chips 4, 5; 93 gets purple ✓ and amber ✓.
- **s1-jump**: figure C. L0 only card 93, `93 = 11 × 8 + 5`, "want 0". L1 `11 × 23 = 253`, "÷11 stays 5", "÷23 stays 1". L2 `253 = 31 × 8 + 5`. L3 the arcs hop one by one, ÷8 chips land on the words, cards stay blank; side note `5 + 5 = 10 → 2`.
  L4 `7 × 253 = 1771`. L5 `1771 + 93 = 1864` on the spoken number, cards fill, E green ✓, chime at the end. L6 `1864 + 2024 = 3888` greyed "too big".
- **s2-chunks**: L0 `2^{11} = 2048 = 2024 + 24 → leaves 24`. L1 rule card `2048 × 2048 = (2024 + 24) × 2048`, "swap 2048 for 24", the 2024 part tagged "multiple of 2024". L2 `2024 = 184 × 11`, row of boxes "eleven 2s". L3 boxes turn into 24s: `24^{184}`.
- **s2-loop**: wheel of 24s. L0 `24 × 24 = 576`, then `576 × 24 = 13824 = 6 × 2024 + 1680`. L1 `1680 × 24 = 40320 = 19 × 2024 + 1864`. L2 the other nodes fill quickly, `760 × 24 = 18240 = 9 × 2024 + 24`, return arrow.
  L3 `184 = 18 × 10 + 4`, step 4 highlighted, E ✓, chime. L4 tip card "2048 is close to 2024".
- **traps**: table choice, ÷8, ÷11, ÷23; pinned row "need 0, 5, 1". First fail turns red ✗. L1 A 16 → 0 ✓, 5 ✓, 16 ✗. L2 B 24 → 0 ✓, 2 ✗, 1 ✓. L3 C 93 → 5 ✗, 5 ✓, 1 ✓. L4 tag "even − even = even", the intro's "odd / even" cards return, "even" ✓.
  L5 D 1288 → 0 ✓, 1 ✗, 0 ✗, workings `1288 = 117 × 11 + 1`, `1288 = 56 × 23`.
- **variant**: L0 card `2^{1000} ÷ 2024 → remainder ?`, 1000 highlighted. L1 the ÷8 path and two small wheels, no landing highlight. **try2**: PauseCard with the variant card.
- **variant-sol**: L0 `1000 = 100 × 10`, chips "÷8 → 0", "÷11 → 1". L1 `1000 = 90 × 11 + 10`, step 10 of the ÷23 wheel (value 12), chip "÷23 → 12". L2 `12 = 11 + 1`, card 12 with purple ✓ and amber ✓.
  L3 five cards, arcs "+253", ÷8 chips 4, 1, 6, 3, 0, cards after 12 blank. L4 `4 × 253 = 1012`, `1012 + 12 = 1024`, cards fill 265, 518, 771, 1024, green, chime at the end.
- **recap**: L0 `2024 = 8 · 11 · 23` → "0, 5, 1". L1 "1864 fits all three" between 0 and 2023. L2 `<SignOff text="Happy solving!" />`.

## Traps in one line each
A 16: skips the 23 clue · B 24: skips the 11 clue (also what 2^{11} alone leaves) · C 93: skips the 8 clue · D 1288: what you'd get with 1 for ÷11 and 0 for ÷23 (hypothetical, the bank has no note).

## Thumb
Chip "AMC 10 Practice", hook **"Odd or Even?"** ("Even?" red). Figure: huge `2^{2024}` over a "÷ 2024" pill and a dashed "?" box. No clues, no 1864.

## As built
- Reworded lines (voice): s1-eleven L1 ("The power two thousand twenty-four is two hundred two groups of ten, plus four. So we land on step four."), s1-jump L3 ("The remainders for eight are five, two, seven, four, one, six, three, zero. Seven jumps!"), s2-loop L1 ("Four copies, which is step four, leave …").
- s1-match uses 5 cards (1, 24, 47, 70, 93, spacing 330); s1-eight nodes are centred; the 24-wheel and the variant-sol wheel have no arrow label and carry the step numbers inside; dock chips sit at y 125 (x 1100 / 1370 / 1665).
- 1864 appears in the 24-wheel node 4 only when spoken (s2-loop L1); E gets its green tick at s2-loop L3.
- After review: all five choices show from the start of `question` (a ring marks the spoken one); `asked` also shows the question card and the choices.
