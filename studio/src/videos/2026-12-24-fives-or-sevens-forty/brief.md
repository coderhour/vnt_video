# Build brief: 2026-12-24-fives-or-sevens-forty (parent `2026-11-15-multiples-2-or-3`, TWIN)

Question `amc_practice_amc8_number_theory_template:c1-830`. Answer **4** (choice D, index 3). Variant answer **3**.
Prompt (verbatim): "For how many whole numbers \(N\) are exactly \(40\) of the numbers from \(1\) to \(N\) multiples of \(5\) or \(7\)?"
Choices A–E: 1, 2, 3, 4, 5.
Lines below are 1-based. **Key difference from the parent:** it asked for the LARGEST N; here we count HOW MANY N work (126, 127, 128, 129).
Block of 35 (not 6), 11 counted per block, and 40 is not a multiple of 11, so we walk on from 105.

## Not on screen before
- 11, 12: blocks L3. 33, 44: blocks L6. 105: blocks L7. 110, 112: walk L1. 115, 119, 120: L2. 125, 126: L3.
- 127: stay L1. 128, 129: stay L2. 130, 41: stay L3. "4" as the answer, ✓ on D: stay L5. No row of four lit N values before stay L4.
- Pre-pause: no block of 35, no strip near 126. Variant: 24, 10, 72, 30, 75…87, 3 (as the answer) only in variant-answer.

## Colours
Multiple of 5 = blue, multiple of 7 = violet, both (35, 70, 105) = split tile (parent's block table), skipped = white with grey digit.
Count badge green. N that works = green outline. Traps red #ef4343.

## Scenes
- **intro**: NEW. Frame 0: a tile strip 1–14 coloured, a counter badge "?" and target "40"; a stop sign slides along the end. No large numbers.
- **question**: card + chips A 1 · B 2 · C 3 · D 4 · E 5, up by frame 240. L2 highlight "how many"; L3 "exactly 40", "1 to N", "5 or 7"; L4 chips pulse.
- **asked** (parent asked): L1 the two number lines 5 10 15… / 7 14 21…; L2 the two 35 chips merge, "count once"; L3 card "How many N? count = 40".
- **try1**: as parent.
- **blocks** (parent blocks, table 5 rows × 7 columns, 1–35, every 7th column violet): L1 table; L2 seven blue tiles, five violet, labels "7", "5";
  L3 `7 + 5 = 12`, 35 flashes twice, `12 − 1 = 11`; L4 arrow "+ 35", same colours; L5 bar "35 numbers → 11";
  L6 three bars `3 × 11 = 33`, fourth bar ghost `4 × 11 = 44` with ✗; L7 `3 × 35 = 105`, `40 − 33 = 7`.
- **walk** (parent peek): strip 106–130 (tiles from 127 on stay blank "?"). L1 110, 112 light, badge 34, 35; L2 115, 119, 120, badge 36–38;
  L3 125 → 39, 126 → 40, badge green; L4 "N = 126 ✓", wobble on "Not yet!".
- **stay**: L1 127 tile grey, badge stays 40, "N = 127 ✓"; L2 128, 129 same; L3 130 blue, badge 41 red ✗; L4 the four N chips pulse, no total;
  L5 `4` green, chip D ✓, chime at line end.
- **overlap** (parent overlap, no Venn needed): L1 "11 of 35"; L2 rows `11/35 × N ≈ 40`, `40 × 35 ÷ 11 ≈ 127`; L3 `127 → 25 multiples of 5, 18 of 7`;
  L4 `25 + 18 = 43`, `43 − 3 = 40`; L5 strip, marker slides 127 → 126, `7 × 18 = 126`, below it "39"; L6 marker slides up to 129, wall at 130;
  L7 the four chips, `4`, tip "Long list? Estimate, then slide".
- **traps** (red cards, trap chip lit, strip 125–131 under them): L1 A only 126 ringed. L2 E 130 ringed red, "41". L3 C `129 − 126 = 3`.
  L4 three step arrows between four tiles, `3 + 1 = 4`. L5 B only 127, 128 ringed. L6 all four ringed green.
- **variant** / **try2**: card "Multiples of 3 or 8. Exactly 35 from 1 to N. How many N?" No numbers else.
- **variant-answer**: L1 block 1–24, tile 24 split (in both lists), `8 + 3 − 1 = 10`; L2 `3 × 24 = 72`, `3 × 10 = 30`, `35 − 30 = 5`; L3 tiles 75 78 80 81 84, badge 35;
  L4 85, 86 grey, 87 lit red "36"; L5 chips 84, 85, 86; L6 `3` green, chime at line end.
- **recap**: L1 card "Full blocks first, then count on."; L2 card "The count waits for the next counted number."; L3 SignOff text "Happy counting!".

## Traps in one line each
A 1: only the first N, 126 (bank note) · B 2: only the numbers strictly between, 127 and 128 · C 3: 129 − 126, steps instead of numbers ·
E 5: counts 130, where the count is 41 (bank note).

## Off-scale
Pre-pause figures show only 1–14 tiles; nothing is a ruler for the answer (never show a run of four grey tiles marked "works").

## Thumb
Chip "AMC 8 Practice", hook **"Where Can You Stop?"**. Figure: tile strip ending in a stop sign, counter badge "40", tiles near the stop blank "?".
Not 126–130, no choices.

## As built (differs from the plan above)
- **blocks**: L4 "+ 35 → same colors" chip and `35 = 5 × 7`; the block bars are their own page from L6.
- **walk**: two rows 106–118 / 119–131 with running numbers 1–7 under the counted tiles.
- **stay**: one row 119–131, green ✓ under 126–129 as each is spoken; the four "N = …" chips only at L4.
- **overlap**: L1 a 35-tile bar, `11/35 × N ≈ 40`, then 35, 70, 105 as split tiles for the − 3.
- **variant** colours: 3 = amber, 8 = pink (blue and violet keep meaning 5 and 7).
- **traps** L2 voice: "also counts one hundred thirty" ("too" was heard as "two").
- **Thumb**: tiles 1–10, one wide "?" tile (a row of "?" could leak a count), stop sign, badge "count: 40".
- **review**: the count badge leaves when the working N are listed ("count = 40 at each ✓", variant "count = 35:"); overlap L3 shows 5 × 25 = 125 and 7 × 18 = 126.
