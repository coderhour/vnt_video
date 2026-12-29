# Build brief: 2026-12-24-longest-no-prime-streak

Question `amc_practice_amc8_number_theory_template:c1-945` (level 4). Answer **C = 13** (index 2), the run 114 to 126. Variant (between 50 and 100) answer **7**, the run 90 to 96.
NEAR by wording only, `2026-11-30-angles-under-170`: nothing to reuse but the stock lines.
`narration.json` and `verify.py` are the contract. L0 = first line. 1920×1080, stage above y ≈ 860, maths ≥ 48 px. Badge "AMC 8-style". Pauses hold 5. Chime on both reveals.

Prompt (verbatim): "What is the largest number of whole numbers in a row, all between \(100\) and \(140\), none of which is prime?"
Choices: A 11, B 12, C 13, D 14, E 15.

## Look
Number tiles 101 to 139 in rows of ten (101–110, 111–120, 121–130, 131–139). Primes = green stop posts, non-primes = grey. Solution 2 uses one straight number line centred on 120.

## Not on screen too early
- Before the pause no prime is marked and no run is highlighted. The intro path has no number labels.
- 113, 127 and the 114–126 run: marked from sol1-primes L5 on, highlighted only from sol1-count L0.
- 13 as a count and ✓ on C: not before sol1-count L4 (L3 shows `126 − 113 = ?`).
- Variant 7 as the count: not before variant-answer L4.
- No figure to scale.

## Scenes
- **intro**: feet walk along blank stepping stones, a "prime?" sign ahead. No numbers.
- **question**: L1 prompt card, "100 … 140", "in a row", "no primes"; L2 "how many?"; L3 choice row.
- **asked**: L0 prime = 1 and itself, a stop post. L1 streak tiles with a "factor besides 1 and itself" tag, unnumbered.
- **try1**: pause card, question and choices visible.
- **sol1-primes**: L0 the tile grid. L1 `12 × 12 = 144` past 140, "one factor below 12". L2 test chips 2, 3, 5, 7, 11, "none divides it → prime". L3 multiples of 2, 3, 5 fade; the 12 left: 101 103 107 109 113 119 121 127 131 133 137 139. L4 119 and 133 fade (7), 121 fades (11). L5, L6 the nine primes turn green as spoken.
- **sol1-count**: L0 bracket from 113 to 127. L1 tiles 114–126 light up. L2 each gets n − 113 under it: 1, 2, 3 … (the last label stays "?"). L3 `126 − 113 = ?`. L4 `= 13`, ✓ on C.
- **sol2**: L0 number line, a flag on 120. L1 divisor chips 2 to 6. L2 mirrored hops of 2, 3, 4, 5, 6: 118/122, 117/123, 116/124, 115/125, 114/126. L3 `119 = 7 × 17`, `121 = 11 × 11`. L4 stop posts at 113 and 127. L5 `6 + 6 + 1 = 13`. L6 bracket 101–112: 12 numbers. L7 bracket 128–139: 12 numbers.
- **traps** (red cards): L0 D 14 = 114…127. L1 E 15 = 113…127. L2 B `126 − 114 = 12`. L3 A 11 = 115…125.
- **variant**: L0 "50 … 100". L1 the question. **try2**: pause.
- **variant-answer**: L0, L1 the ten primes turn green as spoken; `91 = 7 × 13`. L2 bracket 89 to 97, tiles 90–96. L3 `96 − 89`. L4 `= 7`.
- **recap**: L0 streak between two posts. L1 the numbers in between light up (no ✗ on a prime: it reads as "not prime"). L2 `<SignOff start={at(scene, 2, 0.5)} text="See you soon!" />`.

## Thumb
Chip "AMC 8 Practice", hook **"Dodge the Primes!"** (last word red). Figure: a row of blank grey stepping stones between two green posts marked "prime"; draw 5 stones and a "…" so nobody can count 13. No 113, 127 or 120.

## As built
- intro: 8 blank stones, a two-dot walker, a "prime?" post at the end. question/asked/try1: card + choices from scene start; asked L1 = 5 blank tiles + "…".
- sol1-primes: 101–139 grid (rows of ten); sol1-count and sol2 use the strip 113–127 (113/127 green when spoken, 114–126 show as spoken, n − 113 labels, `126 − 113 = ?` then 13 + ✓ C + badge).
- sol2: flag on 120, mirrored arcs with "÷ s" labels, 119/121 equations, "prime" labels under 113/127, `6 + 6 + 1 = 13`, 12-number blocks left and right.
- traps: one red card on the strip; chip "D · 14" etc. struck when the wrong idea is spoken; red outlines mark the counted tiles. variant: 50 … 100 line; variant-answer: 51–99 grid. recap: two posts, the tiles in between light up.
