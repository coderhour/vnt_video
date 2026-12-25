# Build brief: 2026-12-24-tens-inside-3600

Question `amc_practice_amc8_mock_test_template:c2-169` (level 4). Answer **C = 24** (index 2). Variant (divisors of 600 that are multiples of 15) answer **8**.
NEAR (topic only) `2026-12-15-multiples-of-999`, `2026-12-14-thousand-divisors-zeros`: nothing to reuse but the stock lines.
`narration.json` and `verify.py` are the contract. L0 = first line. 1920×1080, stage above y ≈ 860, maths ≥ 48 px. Badge "AMC 8-style". Pauses hold 5. Chime at the end of both reveals.

Prompt (verbatim): "How many positive divisors of \(3600\) are multiples of \(10\)?"
Choices: A 12, B 18, C 24, D 36, E 45.

## Look
Prime tiles: 2 green, 3 violet, 5 amber. Three trays (2s, 3s, 5s), each with a row of option chips "0 1 2 …"; a forbidden 0 is crossed out in red.

## Not on screen too early
- 24 as a count, ✓ on C: not before sol1-count L4 (L3 shows `4 × 3 × 2`, no result). Prime factorization not before sol1-primes. No list of the good divisors before the reveal.
- The number 24 inside the pair (15, 24) in sol2 is a divisor, not the count: no green on it.
- Variant count 8 not before variant-answer L4. Nothing to scale (no figure).

## Scenes
- **intro**: big 3600, blank divisor cards that each end in a green 0 ("▢0").
- **question**: prompt card at L0; L2 marks "divisors of 3600" and "multiples of 10"; L3 pulses the choices.
- **asked**: L0 `3600 ÷ 20 = 180`. L1 `20 = 2 × 10`, two ticks. L2 9: "divides 3600" ✓, "multiple of 10" ✗.
- **try1**: pause card, question and choices visible.
- **sol1-primes**: L0 `3600 = 36 × 100`. L1 `36 = 2·2·3·3`, `100 = 2·2·5·5` as tiles. L2 tiles slide into the trays: four 2s, two 3s, two 5s. L3 an empty "divisor" box. L4 `10 = 2 × 5`; one 2 and one 5 locked in the box.
- **sol1-count**: L0 2s chips 0 (crossed) 1 2 3 4, "4 choices". L1 3s chips 0 1 2, "3 choices". L2 5s chips 0 (crossed) 1 2, "2 choices". L3 `4 × 3 × 2`. L4 `= 24` big green. L5 ✓ on C.
- **sol2**: L0 `divisor = 10 × k`. L1 `3600 = 10 × 360`; the 10s line up, k under 360. L2 heading "divisors of 360". L3–L5 four pair cards per line, each pair as spoken. L6 7 and 16 struck, "not divisors"; number line 18 → 20, both already in one card. L7 `12 × 2 = 24`. L8 "small leftover → list it".
- **traps** (red cards): L0 E `5 × 3 × 3 = 45`, card 9 struck. L1 D `4 × 3 × 3 = 36`, the 0 chip of the 5s lit red, card 12 struck. L2 B `3 × 3 × 2 = 18`, one 2 tile left out. L3 A `4 × 3 × 1 = 12`, card `50 = 2 × 5 × 5` marked "missed".
- **variant**: "divisors of 600, multiples of 15". **try2**: pause.
- **variant-answer**: L0 `600 = 6 × 100`, trays three 2s, one 3, two 5s. L1 `15 = 3 × 5`, zero crossed for 3s and 5s. L2 chips 4, 1, 2 choices. L3 `4 × 1 × 2`. L4 `= 8` green. L5 two rows: 15 30 60 120 / 75 150 300 600.
- **recap**: L0 trays icon. L1 the locked 2 and 5 tiles of ten. L2 `<SignOff start={at(scene, 2, 0.5)} text="Happy dividing!" />`.

## Traps in one line each
A 12 allows only one 5 · B 18 uses three 2s, not four · D 36 allows zero 5s · E 45 counts every divisor.

## Thumb
Chip "AMC 8 Practice", hook **"Which Ones Fit?"**. Figure: big 3600 with blank cards "▢0" around it. No count, no primes.
