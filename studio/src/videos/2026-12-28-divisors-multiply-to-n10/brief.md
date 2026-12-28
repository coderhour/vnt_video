# Build brief: 2026-12-28-divisors-multiply-to-n10

Question `amc_practice_amc10_number_theory_template:c1-127` (AMC 10, level 4). Answer **C = 240** (index 2). Variant (n⁸) answer **120**.
Parent: `2026-11-16-divisor-product-n6` (n⁶, answer 60). Same scenes, divisor rows with pairing arcs, split cards and trap cards.
`narration.json` and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene). 1920x1080, stage above y ~ 860, maths >= 48 px,
KaTeX rows >= 56 px, badge "AMC 10-style · Level 4", both pauses `Countdown seconds={5}` with the question card visible, chime at the END of each reveal line.
The bank has no figure.

Prompt (verbatim): "What is the smallest positive integer \(n > 1\) such that the product of all positive divisors of \(n\) equals \(n^{10}\)?"
Choices: A \(144\), B \(180\), C \(240\), D \(336\), E \(432\).

## What differs from the parent
- 10 pairs / 20 divisors (parent: 6 pairs / 12 divisors). Four splits of 20: `20`, `10 x 2`, `5 x 4`, `5 x 2 x 2`.
- THREE choices pass (240, 336, 432); the parent had 60, 72, 96. The hook says "three pass" and names none of them.
- sol1-check counts PAIRS from the smaller partners; it doesn't list whole divisor rows. Tests 144, 180, 240 only.
- New lines: why n > 1, and a square's leftover middle divisor. The recipe scene uses 240 = 2⁴·3·5.
- D is the "used 7, skipped 5" trap (parent's D was a split trap); the split trap here is E. A is the square, B is one pair short.
- Variant n⁸ (parent: n⁴). Sign-off "Now go try the variant again without me!".
- Leftovers to grep for in copied code: 36, 48, 60, 72, 96, 108, 2048, `n^6`, `n^4`, "AMC 8", "12 divisors", "six pairs", choice letters. (12 as the example number stays;
  36, 48, 60, 72 may appear only as divisors or partners of 144, 180, 240; 60 only as 3 x 60 for 180 and 4 x 60 for 240.)

## Not on screen too early
- Which three choices pass: not in intro. No tick or cross on any choice chip before sol1-check.
- "10 pairs / 20 divisors": not before sol1-pairs L6.
- 240 as a result (green, tick, badge): not before sol1-check L5. On L4 it is a neutral "number being tested". 336 and 432 stay greyed "not tested yet" there.
- sol2-shapes: each card's number appears on its own line; the 240 card turns green only on L7.
- 120: not before variant-answer L5; "smallest" tick on L6.

## Colours
Pairs: green #0cc281. A lone middle divisor: amber #f59f0a. Primes: 2 blue #3c83f6, 3 violet #7b61ff, 5 amber #f59f0a, 7 pink #e64980.
Traps #ef4343, answer #21c45d.

## Figure A: divisor row with arcs (sol1-pairs, recap, Thumb), as in the parent
12: chips `1 2 3 4 6 12`, diameter 110, centre y = 520, x = 350, 594, 838, 1082, 1326, 1570. Nested arcs above the row join 1-12, 2-6, 3-4,
peaks at about y = 270, 350, 430, each labelled "= 12" just above its peak (48 px).

## Figure B: pair tiles (sol1-check)
One tile per pair, two stacked numbers: small partner on top, big partner below, 48 px, tile 140 x 150, step 160. First tile centre x = 230, so 10 tiles end at
230 + 9 x 160 + 70 = 1740. Row centre y = 520, count badge below at y = 700.
- 144: `1·144 2·72 3·48 4·36 6·24 8·18 9·16`, then one amber tile `12` ("12 x 12 = 144").
- 180: `1·180 2·90 3·60 4·45 5·36 6·30 9·20 10·18 12·15` (9 tiles).
- 240: `1·240 2·120 3·80 4·60 5·48 6·40 8·30 10·24 12·20 15·16` (10 tiles).
Each tile pops as its small partner is said. One number at a time; finished ones shrink to a result row at y ~ 250.

## Scenes
- **intro**: question card with the five chips from frame 0. On "three of these five" a neutral shimmer over ALL five chips and a "3 pass" tag; on "only ONE" a "1 is right" tag.
- **question**: L0 nothing new. L1 marks "n > 1". L2 marks "product of all positive divisors". L3 marks "smallest" and `n^{10}`. L4 chips pulse as read.
- **asked**: question card on top. L0 chip `10`, row `1 2 5 10`. L1 `1 x 2 x 5 x 10 = 100 = 10^2`, beside it `10^{10}` tagged "not this". L2 `n = 1: product 1 = 1^{10}`, "too easy, so n > 1".
- **try1**: PauseCard, question and choices.
- **sol1-pairs** (Figure A): L0 title "Pair them up". L1 six chips. L2 arc 1-12. L3 arcs 2-6, then 3-4. L4 `12 ÷ 2 = 6`, `12 ÷ 3 = 4`. L5 "6 divisors, 3 pairs", `12 x 12 x 12 = 12^3`.
  L6 key card (strong beat): `n^{10}` -> "10 pairs" -> "20 divisors". L7 small row for 9: `1 3 9`, arc 1-9, 3 in amber alone; `9 < 27 < 81` ("product 27 is between 9 and 9²").
- **sol1-check** (Figure B; key card small, top right): L0 `144 = 12 x 12`, "square". L1 seven tiles, badge "7 pairs". L2 amber `12` tile, cross on 144.
  L3 180's nine tiles, badge "9 pairs", "need 10", cross. L4 240's ten tiles, no badge yet. L5 badge "10 pairs", then answer badge "C · 240" on the spoken number. L6 note "below 144, or in between? -> Solution 2".
- **sol2-recipe**: L0 `240 = 2^4 · 3 · 5`. L1 blue box "how many 2s?" `0 1 2 3 4` -> "5 ways". L2 violet "how many 3s?" `0 1` -> "2 ways"; amber "how many 5s?" `0 1` -> "2 ways".
  L3 `5 x 2 x 2 = 20`, "= 10 pairs". L4 rule card "each prime: times it appears + 1, then multiply" (stays top right in the next scene).
- **sol2-shapes** (2 x 2 cards, x 120-1100; working on the right): L0 headers `20`, `10 x 2`, `5 x 4`, `5 x 2 x 2`. L1 `2^{19} > 500{,}000`. L2 `2^9 · 3 = 512 x 3 = 1536`.
  L3 `2^4 · 3^3 = 16 x 27 = 432`. L4 `2^4 · 3 · 5 = 16 x 15 = 240`. L5 on the right the exponents of `2^4 · 3^3` trade places: `3^4 · 2^3`. L6 `81 x 8 = 648 > 432`.
  L7 `240 < 432 < 1536 < 2^{19}`, 240 card green, badge "C". L8 card "Pick this when the answer is too big to list".
- **traps** (one card at a time): L0 D `336`: "20 divisors, passes". L1 `336 = 2^4 · 3 · 7` above `240 = 2^4 · 3 · 5`, 7 and 5 highlighted, "skipped 5", `336 > 240`.
  L2 E `432`: "20 divisors, passes", `432 > 240`. L3 split chips `5 x 4` (used) and `5 x 2 x 2` (missed). L4 B `180`: "18 divisors, 9 pairs", `180^9`, "one pair short".
  L5 A `144`: "15 divisors", seven green pair tiles and an amber `12`, `144^7 x 12`. L6 habit card "Smallest? One that works isn't enough. Try every split."
- **variant**: card "Smallest n > 1 whose divisors multiply to `n^8`?", no choices. **try2**: PauseCard with that card.
- **variant-answer**: L0 `n^8` -> "8 pairs" -> "16 divisors", five cards `16`, `8 x 2`, `4 x 4`, `2 x 2 x 2 x 2`, `4 x 2 x 2` (this order, as spoken).
  L1 `2^{15} > 30{,}000`. L2 `2^7 · 3 = 384`. L3 `2^3 · 3^3 = 8 x 27 = 216`. L4 `2 · 3 · 5 · 7 = 210`. L5 `2^3 · 3 · 5 = 120`. L6 the 120 card turns green; tag "4 primes: 210, not smallest".
- **recap**: L0 Figure A for 12. L1 `n^{10}` -> "10 pairs" -> "20 divisors" -> "every split, keep the smallest". L2 `<SignOff text="Try the variant again!" />`.

## Traps in one line each
A 144: a square, 7 pairs and a lone 12 · B 180: 9 pairs, one short · D 336: passes, but uses 7 where 5 is smaller · E 432: passes, from the 5 x 4 split, but bigger.

## Thumb
Chip "AMC 10 Practice", hook **"3 Pass. 1 Wins."** ("Wins." red). Figure: the row `1 2 3 4 6 12` with its three green arcs, unlabelled. No 240, no "20 divisors", no choices.
Title: "Smallest n With Divisor Product n¹⁰? | AMC 10 Number Theory" (picked because it carries the search words "divisor product"; the thumb carries the surprise).

## As built (differences from the plan above)
- narration.json is the contract: sol2-shapes and traps follow its lines (L5 swap + L6 `3^4 · 2^3 = 648`; traps L1 `336 = 2^4·3·7` vs `240`), strips instead of 2x2 cards, no 336/432 greyed chips in sol1-check (header "the next choice" until 240 is spoken).
- All reveals keyed to words.json (`wf` / `sq` throw when a phrase is missing). Badge "AMC 10-style · Level 4". Thumb "3 Pass. 1 Wins.".
