# Builder brief: 2026-11-30-n-squared-in-lcm

Question `amc_practice_amc10_number_theory_template:c3-012`. Answer **C, 11** (n = 1, 30, 60, 70, 84, 90, 105, 120, 126, 132, 140).
Variant (151 to 200): **7** (154, 165, 168, 180, 182, 195, 198). `verify.py` asserts everything below.
Hook pattern: which is bigger / guess first (30 or 42?). Sign-off: "Keep exploring!" (`SignOff text="Keep exploring!"`).
narration.json uses `caption_digits` + a `captions` map (digit captions). 59 lines.

Visual language: a "piece" = a maximal prime power of n (2, 4, 8, 3, 9, 5, 25, 7, 11...). Draw every piece as a rounded
tile with its value (≥ 56 px), coloured by prime: 2-family `#0cc281` green, 3-family `#7b61ff` purple, 5-family amber `#f5a524`,
7 teal `#14b8c4`, 11 pink `#e0569b`, 13 slate `#64748b`. Keep the same colours all video. Too big = `#ef4343`, passes = `#21c45d`.

## The question (chapter at 0:00)
- **intro** (2 lines, ≤ 8 s): from frame 0 two big cards side by side: "30 = 2 · 3 · 5" and "42 = 2 · 3 · 7", a "?" between, top caption-free
  label "Which square divides lcm(1…n)?" in KaTeX: `30^2 \mid \operatorname{lcm}(1,\dots,30)\,?` and same for 42. Line 2: both cards pulse, "Only one works" pill. No answer shown.
- **question** L0–L1: full question card (KaTeX): `L_n=\operatorname{lcm}(1,2,\ldots,n)`, "For how many integers n with 1 ≤ n ≤ 150 is Lₙ divisible by n²?" + choices row A 9, B 10, C 11, D 13, E 14 (must be up by ~8 s). L2 "Hi, I'm Vantee." keep card.
- **asked** L0: Mark-highlight Lₙ, small example under it: `L_6=\operatorname{lcm}(1,\dots,6)=60` (true: 60). L1: highlight "n²" and "1 ≤ n ≤ 150"; goal pill "count the n with n² | Lₙ".
- **try1**: pause card, `<Countdown seconds={5}>`, question + choices visible.

## Solution 1: prime pieces
- **sol1-inside** L1: n = 30. Number line / ladder of powers of 2: 2, 4, 8, 16 lit green on L2, 32 appears red and crossed with "> 30".
  L3: box "inside L₃₀: 16". L4: ladder for 3: 3, 9, 27 green, 81 red; for 5: 5, 25 green (125 red optional). Build a "L₃₀ shelf": 16 · 27 · 25 · 7 · 11 · … (primes 7…29 once).
  L5: rule card: "power of p in Lₙ = biggest power of p that is ≤ n".
- **sol1-test** L0: 30² = 4 · 9 · 25 tiles. L1: each tile slides onto its shelf slot: 4→16 ✓, 9→27 ✓, 25→25 ✓ (green checks, one per spoken item). "30 works!" chime at END of line.
  L2: 42² = 4 · 9 · 49 tiles; shelf for L₄₂: 32 · 27 · 25 · 7 · … L3: 49 tile tries to fit the single 7 slot, red; show "49 > 42". L4: "42 ✗ / 30 ✓" resolves the hook.
- **sol1-rule** L0: 60 = 4 × 3 × 5 tiles. L1: rule card: "n passes ⇔ every piece² ≤ n"; show 4² = 16 ≤ 60, 3² = 9 ≤ 60, 5² = 25 ≤ 60 ✓.
- **sol1-three** L0: single tile 8; 8² = 64 > 8 red. L1: two tiles A < B (example 3 and 4 → n = 12): B·B vs A·B = n, B·B bigger → fails (show 4² = 16 > 12). L2: card "n > 1 needs 3 different primes".
  L3: 2 × 3 × 5 × 7 = 210 > 150.
- **sol1-list** L0–L1: grid of all 19 numbers (3 different primes, ≤ 150), each with its piece tiles small:
  30, 42, 60, 66, 70, 78, 84, 90, 102, 105, 110, 114, 120, 126, 130, 132, 138, 140, 150. "19" counter.
  L2: the 9 failures go red one by one with the too-big piece circled: 42 (7), 66 (11), 78 (13), 102 (17), 110 (11), 114 (19), 130 (13), 138 (23), 150 (25).
  L3–L4: survivors turn green as spoken: 30, 60, 70, 84, 90, 105 | 120, 126, 132, 140. L5: add "1" tile (L₁ = 1, 1² = 1 divides 1).
  L6: "10 + 1 = 11", Answer badge C 11, chime at end of line.

## Solution 2: the balance rule
- **sol2-balance** L0–L2: a see-saw/balance: biggest piece on the left pan, other pieces multiplied on the right pan.
  Show the equivalence row: `q^2 \le n \iff q \le \dfrac{n}{q}` (n/q = the other pieces multiplied). Example 60: 5 vs 4·3 = 12, balance tips right ✓.
- **sol2-sort** a 4-row table by biggest prime:
  - L0–L1 row "5": multiples of 30: 30 (5 vs 6 ✓), 60 (5 vs 12 ✓), 90 (9 vs 10 ✓: biggest piece is 9), 120 (8 vs 15 ✓), 150 (25 vs 6 ✗ red). Count 4.
  - L2: row "7": "rest ≥ 7" (balance) and "7 × 21 = 147 ≤ 150" so rest ≤ 21. L3: rests 6, 10, 12, 15, 18, 20 (two primes from 2, 3, 5); 6 struck red (6 < 7 → 42).
    L4: 70, 84, 105, 126, 140 green; small note on 126 = 2 · 9 · 7: biggest piece 9 ≤ 14 ✓. Count 5.
  - L5: row "11": 11 × 11 = 121, 11 × 13 = 143 ≤ 150, 11 × 14 = 154 > 150; rest 12 → 132 = 4 · 3 · 11 (11 vs 12 ✓). Count 1.
  - L6: row "13": 13 × 13 = 169 > 150 ✗. Count 0.
  - L7: "4 + 5 + 1 + 1 (n = 1) = 11". L8: tip card "long list → sort by the biggest prime".

## Common traps
Trap cards (red header, the sum on the card):
- L0: card "Forgot n = 1": 10 → choice B.
- L1–L2: card "Tested against 150, not n": 7² = 49 < 150, 11² = 121 < 150, so 42, 66, 110 sneak in (each shows its real failure small: 49 > 42, 121 > 66, 121 > 110).
- L3: "11 + 3 = 14" → choice E. L4: "14 − 1 = 13" (both mistakes) → choice D.
- L5: "11 − 1 − 1 = 9" (dropped n = 1 and missed 132) → choice A, worded "what you'd get if".

## Your turn: a variant
- **variant** card: "Same Lₙ. How many n with 151 ≤ n ≤ 200?" **try2**: pause, `<Countdown seconds={5}>`.
- **var-sol** same 4-row table style: L0 row 5: 180 = 4 · 9 · 5 (9 vs 20 ✓). L1 row 7: 168 = 8 · 3 · 7 (8 vs 21 ✓).
  L2 row 11: 154 = 2 · 7 · 11, 165 = 3 · 5 · 11, 198 = 2 · 9 · 11. L3 row 13: 182 = 2 · 7 · 13, 195 = 3 · 5 · 13.
  L4: 17 × 17 = 289 > 200 ✗; total "1 + 1 + 3 + 2 = 7", green badge 7, chime at end.

## Recap
- L0: rule card: "Square every prime-power piece of n. Each ≤ n ⇔ n² | Lₙ", with the 30 ✓ / 42 ✗ pair small underneath.
- L1: `<SignOff start={at(scene, 1, 0.1)} text="Keep exploring!" />`.

## Thumb (`ThumbFrame`, chip "AMC 10 Practice")
Hook text (96 px): **"30 or 42?"** (no word shared with the title). Figure: the two tile stacks 30 = [2][3][5] and 42 = [2][3][7] side by side,
the 7 tile a little glowing, a big "n² | lcm(1…n)" in KaTeX above them. No answer, no ✓/✗.

## Figure checks
- No geometry. Every example number is checked in verify.py: L₆ = 60, L₃₀ has 16/27/25, L₄₂ has one 7, 12 = 3·4 fails (16 > 12), 126 biggest piece 9 ≤ 14.
- Don't let any sliding count readout pass through 11 before sol1-list L6.
