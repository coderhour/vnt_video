# Build brief: 2026-12-24-product-900-lcm-180

Question `amc_practice_amc8_number_theory_template:c1-410` (level 4). Answer **C = 65** (index 2), from 20 and 45. Variant answer **54**, from 24 and 30.
NEAR `2026-12-21-ten-apart-lcm-gcf` (same g·x / g·y setup; no rectangle trick here). Siblings: `2026-12-24-product-1200-neither-divides`, `2026-12-24-product-1296-gcf-six`.
`narration.json` and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene). 1920x1080, y down, stage above y = 860, maths >= 48 px.
Badge "AMC 8-style". Pauses hold 5 (`Countdown seconds={5}`). SFX: chime at the END of both reveal lines, soft tick on both pauses.
Colours: g green `#0cc281`, x and y purple `#7b61ff`, wrong `#ef4343`, right `#21c45d`. Show each number when it is spoken, never before.

Prompt (verbatim): "Two positive integers have product \(900\) and least common multiple \(180\). Both are less than \(100\). What is their sum?"
Choices: A 45, B 55, C 65, D 185, E 225.

Look: two detective "wanted" cards with "?" on them; factor tiles for the maths.

## Not on screen too early
- GCF or g: not before sol1-gcf L0; g = 5 not before sol1-gcf L5. The pair 20, 45 not before sol1-pairs L4. 65 as a result, or a tick on C, not before sol1-pairs L6.
- Variant: 24 and 30 not before variant-answer L4; 54 not before L5.

## Scenes
- **intro**: two "?" cards under a bar labelled "under 100". No other number. The cards are the same size, no number line, no scale.
- **question**: L0 full prompt card + choices row. L1 highlight "product 900". L2 highlight "least common multiple 180", then "less than 100". L3 highlight "sum", chips pulse one by one.
- **asked**: L0 chip "LCM = smallest positive number both go into". L1 three clue chips: `product 900`, `LCM 180`, `both < 100`, goal pill "sum = ?".
- **try1**: pause card.
- **sol1-gcf**: L0 cards read `g · x` and `g · y`. L1 note "x and y share no factor bigger than 1". L2 tile row `LCM = g · x · y`. L3 tile row `product = g · x · g · y`; the extra g glows. L4 `180 · g = 900`. L5 `900 ÷ 180 = 5`, `g = 5`.
- **sol1-pairs**: L0 `5 · x · y = 180`, `xy = 36`. L1 five split chips 1·36, 2·18, 3·12, 4·9, 6·6. L2 strike 2·18, 3·12, 6·6 with the shared 2, 3, 6 in red. L3 1·36 → 5 and 180; 180 hits the "under 100" bar, strike. L4 4·9 → 20 and 45. L5 `20 + 45 = ?`. L6 `65` big, C ticked.
- **sol2**: L0 chip "both are factors of 180". L1 `30 · 30 = 900`, "smaller ≤ 30". L2 `9 · 100 = 900` with a red cross (true equation, so not struck), "smaller ≥ 10". L3 table, column 1: 10, 12, 15, 18, 20, 30. L4 rows 12·75 and 18·50 struck. L5 rows 10·90 LCM 90, 15·60 LCM 60, 30·30 LCM 30 struck. L6 row 20·45 LCM 180 green. L7 table stays.
- **traps** (red cards): L0 A 45 = larger number. L1 B `27 · 28 = 756`. L2 `756 < 900`. L3 D `180 + 5 = 185`. L4 E `180 + 45 = 225`.
- **variant**: card "Product 720, LCM 120, both less than 100. Sum?". **try2**: pause.
- **variant-answer**: L0 `720 ÷ 120 = 6`, `g = 6`. L1 `120 ÷ 6 = 20`, `xy = 20`. L2 chips 1·20, 2·10, 4·5; strike 2·10. L3 1·20 → 6 and 120, strike. L4 24 and 30, `24 + 30 = ?`. L5 `54` big.
- **recap**: L0 `GCF × LCM = product`. L1 `product ÷ LCM = GCF`. L2 `<SignOff start={at(scene, 2, 0.1)} text="See you next time!" />`.

## Traps in one line each
A 45 only the larger number (bank note) | B 55 cannot reach product 900 (no natural slip) | D 185 adds LCM and GCF (bank note) | E 225 adds 45 to the LCM.

## Thumb
Chip "AMC 8 Practice", hook **"Two Under 100"**. Figure: two "?" cards, chips "product 900", "LCM 180", "both < 100". No pairs, no 5, no sum.

## As built
Intro: two WANTED "?" cards, bar "under 100". Asked: question, choices, LCM line, two small cards + three clue chips + "sum = ?". sol1-pairs: split chips with strike, "under 100" bar with the 180 tile hitting it,
badge 65 beside the `20 + 45 = ?` box and ✓ on C (choices row at the bottom). sol2: top rows for the bounds, then a 6-column table (smaller / partner / LCM) with red/green columns. traps: A as a wide card, B/D/E as three cards.
Variant answer mirrors sol1-pairs (chips 1·20, 2·10, 4·5). Line 5 of sol2 was reworded for the voice check ("So all three are out!").
