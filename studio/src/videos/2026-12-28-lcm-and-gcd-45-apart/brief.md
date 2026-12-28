# Build brief: 2026-12-28-lcm-and-gcd-45-apart
AMC 10-style, `amc_practice_amc10_number_theory_template:c2-015` (level 4). Badge "AMC 10-style · Level 4". Answer **9** (choice C, index 2):
(1, 46), (2, 23), (3, 48), (5, 50), (10, 25), (9, 54), (18, 27), (15, 60), (45, 90).
Variant (LCM − GCF = 27) answer **6**: (1, 28), (4, 7), (3, 30), (6, 15), (9, 36), (27, 54).
Parent: `2026-12-24-lcm-minus-gcf-35` (same look and scene ids). Lines are 1-based per scene.
`narration.json` and `verify.py` are the contract.

Prompt (verbatim): "How many pairs of positive integers \((a,b)\) with \(a<b\) satisfy \(\operatorname{lcm}(a,b)-\gcd(a,b)=45\)?"
Choices, in order: A 6, B 8, C 9, D 10, E 18.

## What differs from the parent (watch for leftovers)
- 45, not 35; **six** values of G (1, 3, 5, 9, 15, 45), so the case table has 6 rows: make rows shorter, still ≥ 48 px, all above y ≈ 860.
- sol1-cases has 12 lines, not 7. sol2 opens with 46 = 2 × 23 and 16 (one block), not 36 = 4 × 9.
- Choices and trap stories are new: here 8 is B, and E is "both orders". Variant is 27, not 15.
- The bank says gcd, the script says GCF from `asked` L1 on: L1 shows "GCD = GCF". Later equations use GCF.

## Not on screen too early
- 9 as the count, ✓ on C, or any running count of pairs: not before sol1-reveal L2. (9 as a value of G or `45 ÷ 5 = 9` is fine.)
- Before the pause: no G, x, y, no factors of 45, none of the nine pairs. The only example is 10 and 15.
- Not before variant-answer: 28, any variant pair, 6 as the count.

## Global look
G purple `#7b61ff`; x green `#0cc281`, y amber; a = G·x and b = G·y as a purple G tile + a coloured tile.
No figure, nothing to scale, so there are no coordinates to check. One equation per row, `\dfrac`, numbers ≥ 48 px. Chime at line end of reveals.

## Scenes
- **intro**: condition card `LCM(a, b) − GCD(a, b) = 45`, a and b as "?" tiles. Pill "How many pairs?".
- **question**: prompt card + choice row on L1; L2 highlight "positive integers (a, b) with a < b"; L3 the lcm − gcd = 45 part; L4 chips pulse as read.
- **asked**: L1 tag `GCD = GCF` + "biggest number that goes into a and b"; L2 LCM definition row; L3 test row 10, 15: `GCF = 5`, `LCM = 30`, `30 − 5 = 25`, red tag "not 45".
- **try1**: pause card (5 s), prompt + choices visible.
- **sol1-split**: L1 rows `a = G × x`, `b = G × y`; L2 tag "x and y share nothing but 1"; L3 `10 = 5 × 2`, `15 = 5 × 3`;
  L4 `LCM = G × x × y`, then `5 × 2 × 3 = 30` ✓.
- **sol1-equation**: L1 `G × x × y − G = 45`; L2 it morphs to `G × (x × y − 1) = 45`; L3 factor chips 1, 3, 5, 9, 15, 45.
- **sol1-cases**: table, columns G | x × y | splits | pairs (a, b). Rows fill as said:
  - L1–2: 1 | `45 + 1 = 46` | 1·46, 2·23 | (1, 46), (2, 23).
  - L3–5: 3 | `15 + 1 = 16` | 1·16; 2·8 struck red "share a 2", 4·4 struck red "share a 4" | (3, 48) on L5.
  - L6–7: 5 | `9 + 1 = 10` | 1·10, 2·5 | (5, 50), (10, 25) on L7.
  - L8–9: 9 | `5 + 1 = 6` | 1·6, 2·3 | (9, 54), (18, 27) on L9.
  - L10–11: 15 | `3 + 1 = 4` | 1·4; 2·2 struck red "share a 2" | (15, 60) on L11.
  - L12: 45 | `1 + 1 = 2` | 1·2 | (45, 90).
- **sol1-reveal**: L1 `2 + 1 + 2 + 2 + 1 + 1` beside the frozen rows; L2 `= 9`, chip C ✓, strong beat.
- **sol2** (two "homes" x and y as boxes, prime blocks as tiles): L1 `46 = 2 × 23`, tiles "2" and "23"; L2 `16 = 2 × 2 × 2 × 2` fused into one tile;
  L3 the 16 tile breaking over both homes bounces back red; L4 the four placements of 46: (x, y) = (1, 46), (2, 23), (23, 2), (46, 1);
  L5 mirror ones pair up, `\dfrac{4}{2} = 2`; L6 `46 = 2 × 23`, `10 = 2 × 5`, `6 = 2 × 3`, two tiles each → 2 pairs each, `2 + 2 + 2 = 6`;
  L7 `16`, `4`, `2` one tile each → 1 pair each, `6 + 3 = 9`; L8 pill "many factors? count blocks".
- **traps** (red card per choice): L1 A 6: one pair per G (6 rows), 46, 10 and 6 pulse "2 pairs". L2 B 8: (1, 46) kept, (2, 23) missed.
  L3–4 D 10: `16 = 2 × 8` → 6 and 24; `GCF = 6`, `LCM = 24`, `24 − 6 = 18`, "not 45". L5–6 E 18: (1, 46) and (46, 1) both listed, `9 × 2 = 18`;
  then (46, 1) is struck, tag "a < b".
- **variant / try2**: card `LCM(a, b) − GCF(a, b) = 27`, "a < b", "How many pairs?". No choices. Countdown 5 s.
- **variant-answer**: same table. L1 G 1, 3, 9, 27 and x × y 28, 10, 4, 2; L2 `28 = 4 × 7`, (1, 28), (4, 7); L3 (3, 30), (6, 15); L4 (9, 36);
  L5 (27, 54), then `2 + 2 + 1 + 1`; L6 `= 6`, badge "6 pairs".
- **recap**: L1 card `a = G × x, b = G × y`, "leftovers share nothing"; L2 card `G × (x × y − 1)`, "try each factor";
  L3 `<SignOff text="Keep that pencil moving!" />`.

## Traps in one line each
A 6: one pair for each G · B 8: missed (2, 23) · D 10: let 16 = 2 × 8 through · E 18: both orders, 9 × 2.

## Thumb
Chip "AMC 10 Practice", hook **"Which Numbers Fit?"** (red "Fit?"). Figure: the condition card `LCM(?, ?) − GCD(?, ?) = 45`, big, "?" tiles.
No "9" as a count, no pair (each one is part of the answer), no G.

## Built
Composition.tsx follows the plan. Differences: case table has 6 rows (pitch 104 px) with the pair column shifted right on the G = 3 row; sol2 uses 4 stages
(46 tiles, fused 16 tile, four placements, six-row block table); trap E shows (1, 46), (46, 1) and `9 × 2 = 18`, then (46, 1) struck with "a < b: only one".
Duration 6:49, 56 lines, no reworded lines.
