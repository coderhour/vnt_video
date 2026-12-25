# Build brief: 2026-12-24-lcm-minus-gcf-35
AMC 8-style, `amc_practice_amc8_number_theory_template:c1-429` (level 5). Answer **6** (choice C, index 2):
(1, 36), (4, 9), (5, 40), (7, 42), (14, 21), (35, 70). Variant (LCM − GCF = 15) answer **5**: (1, 16), (3, 18), (6, 9), (5, 20), (15, 30).
Parent: `2026-12-14-lcm-six-times-gcf` (one unknown n with 30, LCM = 6 × GCF). Reuse its look (condition card, factor chips, case table,
trap cards), not its equations. Lines are 1-based per scene.

Prompt (verbatim): "How many pairs of positive integers \(a < b\) have least common multiple minus greatest common factor equal to \(35\)?"
Choices, in order: A 4, B 5, C 6, D 7, E 8.

## Global rules
- G purple `#7b61ff`; x green `#0cc281`, y amber; a = G·x and b = G·y are drawn as a purple G tile + a coloured tile.
- Not before sol1-reveal L2: 6 as the count, ✓ on C, any running count of pairs. (6 as "x × y = 6" in sol1-cases L5 is fine.)
- Before the pause: no G, x, y, no "35 has factors…", none of the six pairs. The only example is 10 and 15.
- Not before variant-answer: 16, any variant pair, 5 as the count.
- No figure, nothing to scale. One equation per row, `\dfrac`, numbers ≥ 48 px. Reveals: chime at line end.

## Scenes
- **intro**: parent's condition card, now `LCM(a, b) − GCF(a, b) = 35`, a and b as "?" tiles; no Lior, no bubble. Pill "How many pairs?".
- **question**: prompt card + choice row on L1; L2 highlight "pairs of positive integers a < b"; L3 the LCM − GCF = 35 part; L4 chips pulse.
- **asked**: L1, L2 the parent's two definition rows with a and b; L3 test row 10, 15: `GCF = 5`, `LCM = 30`, `30 − 5 = 25`, red tag "not 35".
- **try1**: pause card, prompt + choices visible.
- **sol1-split**: L1 rows `a = G × x`, `b = G × y`; L2 tag "x and y share nothing but 1"; L3 `10 = 5 × 2`, `15 = 5 × 3`;
  L4 tag "share nothing → LCM needs both", `LCM = G × x × y`, then `5 × 2 × 3 = 30` ✓.
- **sol1-equation**: L1 `G × x × y − G = 35`; L2 it morphs to `G × (x × y − 1) = 35`; L3 factor chips 1, 5, 7, 35.
- **sol1-cases**: a table, columns G | x × y | splits | pairs. Rows fill as said:
  - L1–2: 1 | `35 + 1 = 36` | 1·36, 4·9 | (1, 36), (4, 9).
  - L3–4: 5 | `7 + 1 = 8` | 1·8, and 2·4 struck red "share a 2" | (5, 40).
  - L5–6: 7 | `5 + 1 = 6` | 1·6, 2·3 | (7, 42), (14, 21).
  - L7: 35 | `1 + 1 = 2` | 1·2 | (35, 70).
- **sol1-reveal**: L1 `2 + 1 + 2 + 1` beside the rows; L2 `= 6`, chip C ✓, strong beat.
- **sol2** (new; two "homes" x and y as boxes, prime blocks as tiles): L1 `36 = 4 × 9`, tiles "2 × 2" and "3 × 3"; L2 a tile breaking
  over both homes bounces back red; L3 the four placements (x, y) = (36, 1), (4, 9), (9, 4), (1, 36); L4 mirror ones pair up,
  `\dfrac{4}{2} = 2`; L5 `8 = 2 × 2 × 2` one tile → 1, `6 = 2 × 3` two tiles → 2; L6 `2` one tile → 1, then `2 + 1 + 2 + 1 = 6`;
  L7 pill "many factors? count blocks".
- **traps** (red card per choice): L1 A 4: one pair per G (4 rows), 36 and 6 pulse "two splits". L2 B 5: (1, 36) kept, (4, 9) missed.
  L3–4 D 7: `8 = 2 × 4` → 10 and 20; `GCF = 10`, `20 − 10 = 10`, "not 35". L5–6 E 8: 2·18 and 3·12 kept; `18 − 2 = 16`, "not 35".
- **variant / try2**: card `LCM(a, b) − GCF(a, b) = 15`, "a < b", "How many pairs?". No choices.
- **variant-answer**: same table. L1 G 1, 3, 5, 15 and x × y 16, 6, 4, 2; L2 (1, 16); L3 (3, 18), (6, 9); L4 (5, 20);
  L5 (15, 30), then `1 + 2 + 1 + 1`; L6 `= 5`, badge "5 pairs".
- **recap**: L1 card `a = G × x, b = G × y`, "leftovers share nothing"; L2 card `G × (x × y − 1)`, "try each factor";
  L3 `<SignOff text="See you next time!" />`.

## Thumb
Chip "AMC 8 Practice", hook **"Find Every Match?"** (red "Match?"). Figure: the condition card `LCM(?, ?) − GCF(?, ?) = 35`, big, "?" tiles.
No "Lior", no "6", no pair (each one is part of the answer), no G.

## Built
Composition.tsx follows the scene plan above (sol1-cases table also used, frozen, in sol1-reveal and, with the variant rows, in variant-answer).
Duration 6:09, 50 lines. Parent `2026-12-14-lcm-six-times-gcf` differs: one unknown n with 30 and LCM = 6 x GCF.
