# Build brief: 2026-12-24-ana-skips-one-number

Question `amc_practice_amc8_arithmetic_template:c1-861` (level 4). Answer **28** (choice **B**, index 1). Variant answer **10**.
Nearest video: `2026-11-15-multiples-2-or-3` (NEAR: same topic, other problem; borrow chip and tile styles only).
Line numbers (L1, L2…) are 1-based (`at()` is 0-based). `narration.json` and `verify.py` are the contract. Numbers >= 48 px. No figure to scale.
Badge "AMC 8-style · Level 4".

Prompt (verbatim): "Ana adds the whole numbers \(1, 2, 3, \ldots, n\), but she skips exactly one of them. Her total is \(500\). Which number did she skip?"
Choices: A 4, B 28, C 32, D 33, E 61. No bank figure.

## Not on screen too early
- 28 as a result, 528, n = 32 and the check mark on B: 528 from sol1-try L4, 28 only from L6 (L5 shows `528 − 500 = ?`). Before the pause: no full sum, no value of n.
- 10 as a result: only from variant-answer L4 (L3 shows `210 − 200 = ?`).

## Scenes
- **intro** (1): number tiles 1, 2, 3, 4, 5, … slide into a "sum" tray; one BLANK tile (no number, "?") drops out.
- **question** (4): card; L2 tiles `1 + 2 + 3 + … + n`; L3 one blank gap, total 500; L4 the five choices.
- **asked** (2), **try1**: two "?" cards, "last number n" and "skipped number"; L2 ring the second.
- **sol1-full** (5): L2 `full sum > 500`. L3 two rows, `1 2 3 … n` and `n … 3 2 1`. L4 each column gets `n + 1`, "n columns". L5 `full sum = n × (n + 1) ÷ 2`.
- **sol1-try** (6): L1 `n × (n + 1) > 1000`. L2 `30 × 30 = 900`. L3 table row `n = 31: 31 × 32 ÷ 2 = 496`, red "too small". L4 row `n = 32: 32 × 33 ÷ 2 = 528`, green. L5 number line 496, 500, 528, the arrow from 500 to 528 marked "?". L6 28, big beat.
- **sol1-longer** (3): L1 row `n = 33: 561`. L2 gap 61, list ends at 33, cross. L3 two bars "gap" (+34, +35, …) and "last number" (+1 each).
- **sol2** (7): L2 chips 496, 528, 561. L3–L6 one row per choice: `500 + 4 = 504` x, `500 + 32 = 532` x, `500 + 33 = 533` x, `500 + 61 = 561` "61 > 33" x, `500 + 28 = 528` check. L7 strategy chip "Work backwards".
- **traps** (4): one per line, letters A, C, D, E.
- **variant** (2), **try2**, **variant-answer** (6): L1 `19 × 20 ÷ 2 = 190`; L2 `20 × 21 ÷ 2 = 210`; L3 `210 − 200 = ?`; L4 10; L5 `231 − 200 = 31`, "list stops at 21", cross; L6 longer lists fade out.
- **recap** (3): L1 full-sum bar, total bar, gap; L2 check mark; L3 `<SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />`.

## Traps
- A 4 = 500 − 496: the full sum below the total.
- C 32: the last number in the full list. D 33: the first number after it.
- E 61 = 561 − 500: one list too far, and 61 is not in 1 to 33.

## Thumb
Hook **"Who's Missing?"**. Tiles `1 + 2 + 3 + … = 500` with one blank, falling tile. No n, no 528, no 28.
