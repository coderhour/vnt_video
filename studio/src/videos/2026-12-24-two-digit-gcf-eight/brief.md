# Build brief: 2026-12-24-two-digit-gcf-eight

Question `amc_practice_amc8_number_theory_template:c1-411` (level 4). Answer **B = 2** (index 1): (24, 80), (40, 48). Variant answer **1**: (35, 84).
Same problem type (TWIN) as `2026-12-24-gcf-six-lcm-360`: reuse its scenes intro to sol1-pairs, traps and variant, with THIS question's numbers. There: ordered pairs, under 100;
here: a < b, exactly two digits. Remove its swap arrows and flipped pairs.
Siblings in this batch, `2026-12-24-both-bigger-than-six` and `2026-12-24-gcf-nine-lcm-270`, also split 30: keep the looks apart (here a "two digits" gate and two groups).
`narration.json` and `verify.py` are the contract. L0 = first line. 1920×1080, stage above y ≈ 860, maths ≥ 48 px. Badge "AMC 8-style". Pauses hold 5. Chime at the end of both reveals.

Prompt (verbatim): "How many pairs of two-digit numbers \(a < b\) have greatest common factor \(8\) and least common multiple \(240\)?"
Choices: A 1, B 2, C 3, D 4, E 8.

## Not on screen too early
- 2 as a count of pairs, or ✓ on B: not before sol1-pairs L6. No pair card before its line; none of 24, 80, 40, 48 before sol1-split L2 (24) and sol1-pairs L5.
- Variant count 1: not before variant-answer L6. (35, 84) not before L5.
- Nothing to scale.

## Scenes
- **intro**: two tiles, each with two blank digit slots `_ _`. No values.
- **question**: prompt card at L0; L1 marks "two-digit" and "a < b"; L2 marks "GCF 8", "LCM 240" (spelled out in the prompt); L3 choices one by one; L4 name line, nothing new.
- **asked**: L0 and L1 definition chips as the parent. L2 card "a < b: small number first, one order only".
- **try1**: parent.
- **sol1-split**: L0 blocks `a = [8][x]`, `b = [8][y]`. L1 chip "x and y share no factor bigger than 1". L2 a 3 in both, 8 and 3 merge into 24 on both, ✗.
  L3 bar of tiles `[8] [x] [y]`. L4 `LCM = 8 × x × y`. L5 `8 × xy = 240`, then `xy = 240 ÷ 8 = 30`.
- **sol1-pairs**: L0 split chips 1×30, 2×15, 3×10, 5×6. L1 faint 6×5 appears as the flip of 5×6; "list done". L2 `30 = 2 × 3 × 5`, all four chips stay. L3 `(8, 240)` ✗ "1 digit". L4 `(16, 120)` ✗ "3 digits".
  L5 `(24, 80)` ✓, `(40, 48)` ✓, no total yet. L6 "2 pairs", ✓ on B.
- **sol2** (new): L0 `240 = 16 × 3 × 5` as tiles. L1 tile 16 goes to one number. L2 ghost of it on both, ✗ "GCF at least 16". L3 heading "two-digit multiples of 8 that go into 240".
  L4 two columns: "multiples of 16": 16, 48, 80; "others": 24, 40. L5 small tags under numbers: 48 has 3, 80 has 5, 24 has 3, 40 has 5, 16 has none.
  L6 lines 48–40 and 80–24 drawn green. L7 16 greyed; "2 pairs".
- **traps** (red cards): L0 D 4: all four pair cards. L1 C 3: (16, 120), (24, 80), (40, 48), only the small number checked. L2 circle 120 "3 digits". L3 E 8: `4 × 2`, "a < b: one order".
  L4 A 1: list stopped after (24, 80).
- **variant**: card "How many pairs of two-digit numbers a < b have greatest common factor 7 and least common multiple 420?" **try2**: parent.
- **variant-answer**: L0 `420 ÷ 7 = 60`, `xy = 60`. L1 chips 1×60, 3×20, 4×15, 5×12. L2 2×30 and 6×10 appear struck, "share a 2". L3 `(7, 420)` ✗ "1 digit". L4 `(21, 140)` ✗, `(28, 105)` ✗ "3 digits".
  L5 `(35, 84)` ✓. L6 "1 pair" green.
- **recap**: L0 the blocks of sol1-split L0. L1 the two-digit gate; `<SignOff start={at(scene, 1, 0.5)} text="Happy factor hunting!" />`.

## Traps in one line each
A 1 stops early · C 3 keeps (16, 120) · D 4 never checks the digits · E 8 all four pairs, both orders.

## Thumb
Chip "AMC 8 Practice", hook **"Which Ones Fit?"**. Figure: two tiles with two blank digit slots each, chips "GCF 8" and "LCM 240". No pairs, no count.
