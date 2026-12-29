# Brief: 2026-12-24-nickels-tie-or-beat-dimes
Question `amc_practice_amc8_counting_template:c1-662`. Answer **20, choice A (index 0)**. Variant (80¢, same rule) answer **14**. NEAR, no parent.
Prompt (verbatim): "How many different combinations of nickels, dimes and quarters make exactly \(\$1\) if there are at least as many nickels as dimes?"
Choices A–E: 20, 21, 24, 25, 29. No bank figure.

## Shared visuals
Tokens (all videos in this coin group; from `2026-12-24-mo-pays-the-machine` if built): P small copper 1¢, N grey 5¢, D small with violet #7b61ff ring 10¢, Q big with green #0cc281 ring 25¢. Same kind = identical.
Nothing here has a length or a scale: no bar, no ruler. Every pile picture before the pause is a loose heap, never a valid mix.
Lines are 1-based within each scene. Numbers appear when spoken, not before. Answer reveals: chime at the line END.
- "Pair" = D with an N clipped to it, tag 15¢. Table: one row per number of quarters (0–4), columns "left", "dimes", "ways".

## Not on screen too early
- Before try1 ends: no pair, no 15¢, no table, no 29. No 20 before sol1-rows L8 (the sum shows `7 + 6 + 4 + 2 + 1` with a blank).
- 29 first at sol2-all L4 (its choice chip stays unlit). 14 only at variant-answer L6.

## Scenes
- **intro**: "$1" tag, tokens N, D, Q, a stamped "1 rule" card, face down.
- **question** L1–L2: card. L3: Mark "at least as many nickels as dimes". L4: chips light as read.
- **asked** L1: N count vs D count: "tie ✓", "more N ✓", "more D ✗" (icons only, no money). L2: "0 N, 0 D: tie ✓".
- **try1**: pause card, 5 s.
- **sol1-pairs** L1: five rows, 0–4 Q. L2: each D gets an N. L3: pair = 15¢. L4: 15¢ blocks drop into "left", spare N fill the gap.
- **sol1-rows** L1: 100: `6 × 15 = 90`, `7 × 15 = 105` crossed. L2: dimes 0–6, 7. L3: 75, 0–5, 6. L4: 50, `3 × 15 = 45`, 0–3, 4.
  L5: 25, 0–1, 2. L6: 0, 1. L7: `7 + 6 + 4 + 2 + 1`. L8: `= 20`, chip A ✓, chime.
- **sol2-all** L1: rule card greyed out. L2: 0 Q: dimes 0–10 as eleven dots, 11. L3: 1 Q: 0–7, 8; 2 Q: 0–5, 6. L4: 3 Q: 0–2, 3; 4 Q: 1; total 29.
- **sol2-bad** L1: 0 Q row, dot 7: `7 D = 70¢`, 6 N. L2: dots 7, 8, 9, 10 turn red, 4. L3: dots 6, 7 (1 Q); 4, 5 (2 Q); 2 (3 Q) turn red, 5. L4: `29 − 9`.
  L5: `= 20`, chime.
- **traps** (chip lit per line, sol2 dot table behind) L1: 29, rule card crossed. L2: 21, 7 D + 6 N = 100¢, dot 7 of row 0. L3: 25, `29 − 4`.
  L4: 24, `29 − 5`; then all nine red dots.
- **variant** L1: "80¢" tag. L2: rule card. No choices. **try2**: pause card, 5 s.
- **variant-answer** L1: 80, five pairs = 75, 6. L2: 55, 4. L3: 30, 3. L4: 5, 1; a fourth Q crossed. L5: `6 + 4 + 3 + 1`. L6: `= 14`, chime.
- **recap** L1: biggest coin first card. L2: pair card. L3: SignOff "See you at the next one!".

## Traps
- 29: drops the rule (bank note). 21: lets in 7 dimes + 6 nickels. 25: removes only the 4 bad mixes with no quarters.
- 24: removes only the 5 bad mixes with quarters.

## Thumb
Hook "Who Has More?". A heap of N facing a heap of D (uncountable, overlapping), "$1" tag. No pairs, no 15¢, no 20.

## As built
- Source: `2026-12-24-mo-pays-the-machine` (coin tokens, Slots, Card/Chip/Label helpers). Dot table (one dot per number of dimes, row per number of quarters) is shared by sol2-all, sol2-bad and traps.
- sol1-pairs: five "k Q" rows at left; L2 D over N with connectors, L3 capsule pairs + 15¢ chip, L4 dashed "left" box with 3 pairs dropped in and 1 extra N (= 50¢, the 2 Q row). sol1-rows is a four-column table (quarters, left, dimes, ways) with the working at right.
- traps: choice row on top lights each wrong chip in red with a strike; variant-answer work lines show `5 × 15 ≤ 80`, `3 × 15 ≤ 55` (no unspoken 75).
- Thumb hook "Who Has More?": heap of 6 N and heap of 7 D (= $1, breaks the rule), "$1" tag above.
