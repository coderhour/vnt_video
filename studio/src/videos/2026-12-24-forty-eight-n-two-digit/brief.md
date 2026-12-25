# Build brief: 2026-12-24-forty-eight-n-two-digit

Answer **162** (index 2, choice C). Variant (20n) answer **145**.
NEAR; closest in method is `2026-12-24-square-past-ten-thousand` (648n, smallest n), not the wording match `2026-12-15-squeezed-between-squares`.

Question `amc_practice_amc8_number_theory_template:c1-278` (level 4). `narration.json` and `verify.py` are the contract.
Bank prompt (verbatim): "What is the sum of all two-digit positive integers \(n\) such that \(48n\) is a perfect square?"
Choices in order: \(150\), \(159\), \(162\), \(165\), \(210\).

## Global rules
- 1920×1080, stage above y ≈ 860. px coordinates, y down. Lines (L1, L2…) are 1-based within each scene (`at()` is 0-indexed).
- question: full prompt card and the five choice chips (lettered A–E) on screen by ~8 s; each chip pulses as it is said.
- Badge "AMC 8-style · Level 4". Pause scenes (hold 5): `<PauseCard>` / `<Countdown seconds={5}>`, question (or variant card) still visible, calm.
- Show only the numbers a line says. Numbers ≥ 48 px, KaTeX rows ≥ 56 px, `\dfrac`. Traps red `#ef4343`, right `#21c45d`, primary `#0cc281`, secondary `#7b61ff`.
- Answer reveals: chime at the end of the line; the one strong motion beat. Never chain false equations.
- The bank has no figure; nothing is to scale.

## Not on screen before
- Primes of 48: sol1-primes L1. "n = 3 × square": sol1-primes L4. 12, 27, 48, 75: sol1-list as said. 162: sol1-list L7 (chip C ticks on L8).
- Nothing before the pause says how many n work. Variant: no factoring of 20 before variant-answer L1; 145 on L5.

## Scenes
- intro: "48 × ▢ = ▢²" with two-digit slot "_ _" spinning (random digits blurred, never stopping on 12, 27, 48, 75).
- question: prompt card, five chips (prompt read on L3–L4, choices on L5).
- asked: L1 "48n = 48 × n", "9 = 3 × 3", "400 = 20 × 20". L2 number line 10 to 99 lit, "find every n", "+".
- sol1-primes: L1 tiles 2 2 2 2 3. L2 tag "every prime: even count". L3 2s clip into two pairs, the 3 shakes; a new 3 tile labelled "from n" clips on. L4 "n = 3 × (perfect square)".
- sol1-list (KEY VISUAL): a table of 2 rows: squares 1 4 9 16 25 36, and ×3 below: 3 12 27 48 75 108, filled as said. 3 greyed "1 digit" (L1), 108 greyed "3 digits" (L4). L5 the four keepers lift out. L6 "12 + 48 = 60", "27 + 75 = 102". L7 **162**. L8 chip C ✓.
- sol2: L1 "48n = root²". L2 "root = 2 × 2 × 3 × …". L3 "multiple of 12"; "12² = 144 = 48 × 3", n = 3 greyed. L4 rows root 24 → n = 12, root 36 → n = 27, with "×4", "×9". L5 root 48 → 48, root 60 → 75, root 72 → 108 greyed. L6 tip card.
- traps: chips D, A, E, B in spoken order, over the four-number row: L1 a 3 slips in, "162 + 3 = 165". L2 12 drops out, "162 − 12 = 150". L3 two 48s, "162 + 48 = 210". L4 "48 × 48 ✓, once". L5 "159 = 3 × 53". L6 "4 + 9 + 16 + 25 = 54", "3 × 54 = 162".
- variant: card "20n is a perfect square. Two-digit n: sum = ?".
- variant-answer: L1 tiles 2 2 5 + a 5 from n, "n = 5 × square". L2 5 greyed. L3 20, 45, 80. L4 125 greyed, "20 + 45 + 80". L5 **145**.
- recap: L1 the lone 3 tile getting its partner. L2 the table. L3 `<SignOff start={at('recap', 2, 0.1)} text="Bye for now!" />`.

## Traps in one line
150 = without 12; 159 = 3 × 53, three short (no natural slip); 165 = includes one-digit 3; 210 = 48 counted twice.

## Thumb
Hook "What Can Go Here?" (red "Here?"). Figure: "48 × _ _ = ▢²" with an empty two-digit slot. No 3, no prime tiles, no n values.
