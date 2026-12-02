# Builder brief: 2026-12-01-square-45-divisors

Question `amc_practice_amc10_number_theory_template:c4-005`. Answer **30 (choice C)**. Variant (n ≤ 100, n² has 27 divisors): **7**.
60 narration lines (L1-L60 = order in narration.json). `verify.py` asserts every number below. Hook pattern: "which is bigger / guess first" ("more than 25, or fewer?"). Sign-off: "Now go try the variant again without me!"
No bank figure. The recurring visual is a **factor-block strip**: a prime written as a coloured tile (2 = green #0cc281, 3 = purple #7b61ff, 5 = orange, 7 = blue, others grey-teal) with its exponent as a superscript on the tile. Letter primes p, q, r get neutral tiles with letter labels.
Duplicate check: closest existing video is `2026-11-29-square-to-cube-divisors` (n² has 15 divisors, one shape, asks d(n³)); this one counts several shapes up to a bound, so not a duplicate.

## Scenes
- **intro** (L1-2, chapter "The question"): from frame 0: big `n \le 400`, an arrow `n \to n^2`, and a chip `45` divisors. L2: two big guess buttons "More than 25" / "Fewer than 25" side by side, a "?" pulsing between. No answer, no 30.
- **question** (L3-7): L3 name line. L4-5: question card "For how many positive integers n ≤ 400 does n² have exactly 45 positive divisors?". L6-7: choice row A 24, B 27, C 30, D 33, E 36 (3 then 2, in sync).
- **asked** (L8): underline "n²" (primary) and strike a ghost "n" ("not n" tag); range bar 1 ... 400 under it.
- **try1** (L9): pause card, Countdown 5, question + choices visible.
- **rule** (chapter "The divisor rule", L10-16):
  - L10: `72 = 2^3 \cdot 3^2` as tiles [2³][3²].
  - L11: two columns: powers of 2: 1, 2, 4, 8 (4 items, label "0 to 3"); powers of 3: 1, 3, 9 (3 items, "0 to 2"). A 4×3 grid of products fills in (1,3,9 / 2,6,18 / 4,12,36 / 8,24,72) — fill row by row.
  - L12: row `d(72) = (3+1)(2+1) = 4 \times 3 = 12`; rule chip "add 1 to each exponent, multiply" (keep as sticky top chip).
  - L13: `72^2 = 2^6 \cdot 3^4`: the exponents 3→6 and 2→4 animate (×2 badges).
  - L14: "×2" on each exponent; "even" tag.
  - L15: `(\text{even}) + 1 = \text{odd}` row, 7 and 5 highlighted.
  - L16: `d(72^2) = 7 \times 5 = 35` green check.
- **sol1-split** (chapter "Solution 1: shapes from 45", L17-23): left = list of odd splits, right = the shape each gives. Fix the row order:
  - L18: rows `45`, `15 × 3`, `9 × 5`, `5 × 3 × 3` appear one by one.
  - L19: undo arrow on one factor: `2a+1 = 9 \Rightarrow a = 4` (subtract 1, halve) as a mini example.
  - L20: row 1 → `p^{22}`. L21: row 2 → `p^7 q` (note "p ≠ q"). L22: row 3 → `p^4 q^2`. L23: row 4 → `p^2 q r` (note "three different primes").
  - Keep these 4 shape rows as a compact left table for sol1-small / sol1-big with a count column filling in: 0, 1, 3, 26.
- **sol1-small** (L24-28):
  - L24: `2^{22} = 4\,194\,304 > 400` red, count 0.
  - L25: `2^7 = 128`, `128 \times 3 = 384` ✓ green, `128 \times 5 = 640` ✗ red.
  - L26: `3^7 = 2187` ✗ → count 1 (384).
  - L27: `16 \times 9 = 144` ✓, `16 \times 25 = 400` ✓ (note: 400 counts, "≤ 400").
  - L28: `81 \times 4 = 324` ✓; greyed ✗ examples `16 \times 49 = 784`, `81 \times 25`, `625 \times 4`; count 3.
- **sol1-big** (chapter "Solution 1: the big shape", L29-39): `n = p^2 \cdot q \cdot r`. Use a staircase table per squared prime:
  - L29-30: header `p = 2`: `4qr \le 400 \Rightarrow qr \le 100`, "q, r odd".
  - L31: row of products 3×5, 3×7, 3×11, 3×13, 3×17, 3×19, 3×23, 3×29, 3×31 (= 15 … 93) → "9". Show 3×37 = 111 ghosted red as the stop.
  - L32: 5×7, 5×11, 5×13, 5×17, 5×19 → "5" (5×23 = 115 ghost red); 7×11, 7×13 → "2" (7×17 = 119 ghost red).
  - L33: `9 + 5 + 2 = 16`.
  - L34: header `p = 3`: `9qr \le 400 \Rightarrow qr \le 44`, tag "q can be 2!".
  - L35: 2×5, 2×7, 2×11, 2×13, 2×17, 2×19 (2×23 = 46 ghost red) + 5×7 → "7".
  - L36: `p = 5`: `qr \le 16`: 2×3, 2×7 → "2". L37: `p = 7`: `qr \le 8`: 2×3 → "1".
  - L38: `p = 11`: `121qr \le 400 \Rightarrow qr \le 3` → "none" (red); row `16 + 7 + 2 + 1 = 26`.
  - L39: shape-table count column `0 + 1 + 3 + 26 = 30` → Answer badge **C 30** (chime at end of line). One strong motion beat here.
- **sol2** (chapter "Solution 2: three primes, times one", L40-46):
  - L40: morph `p^2 q r` → `(p\,q\,r) \times p`.
  - L41: caption tag "three-prime number × one of its own primes".
  - L42: `30 = 2 \cdot 3 \cdot 5`: three arrows to 60, 90, 150 (green) → "3".
  - L43: `42 = 2 \cdot 3 \cdot 7` → 84, 126, 294 → "3".
  - L44: cards 66, 70, 78, 102, 114, each with two green results (66→132,198; 70→140,350; 78→156,234; 102→204,306; 114→228,342) → "10".
  - L45: 10 small cards 105, 110, 130, 138, 154, 170, 174, 182, 186, 190 with one result each (315, 220, 260, 276, 308, 340, 348, 364, 372, 380) → "10"; one greyed card 195 = 3·5·13 → "0" (195×3 = 585).
  - L46: `6 + 10 + 10 = 26` green check next to sol1's 26.
- **traps** (chapter "Common traps", L47-51): red trap cards with the sums:
  - B 27: "missed 9 × 5": `26 + 1 = 27` (shape table with row 3 crossed out).
  - B 27 again: "stopped at 3²": `16 + 7 + 3 + 1 = 27`.
  - A 24: "3²: forgot q = 2": `30 - 6 = 24` (the six 2× products of L35 struck).
  - D 33: "9 × 5 and 5 × 9 counted apart": `p^4q^2` and `p^2q^4` both listing 144, 400, 324 → `30 + 3 = 33`.
  - E 36: "too many": both checks show 30.
- **variant** (chapter "Your turn: 27 divisors", L52): card "For how many n ≤ 100 does n² have exactly 27 divisors?" (27 and 100 highlighted). **try2** (L53): pause, Countdown 5.
- **variant-answer** (chapter "Variant: the answer", L54-57): L54 splits `27`, `9 × 3`, `3 × 3 × 3`. L55 shapes `p^{13}`, `p^4 q`, `pqr`. L56 `2^{13} = 8192` ✗; `16 \times 3 = 48` ✓, `16 \times 5 = 80` ✓, `16 \times 7 = 112` ✗ (also `81 \times 2 = 162` ✗ small grey). L57 `30, 42, 66, 70, 78` ✓ (greyed ✗ 102, 105, 110) → `2 + 5 = 7` green badge (chime at end of line).
- **recap** (chapter "Recap", L58-60): L58 `n^2`: exponents doubled → `d(n^2) = (2a+1)(2b+1)\cdots` "all odd". L59 three-step strip: split 45 into odd factors → shapes → count each. L60 `<SignOff text="Now go try the variant again without me!" />`.

Spoken vs shown: captions use digits (`caption_digits`). "p to the fourth times q squared" = `p^4 q^2`; "q times r" = `qr`. Never show 30 before L39.

## Thumb
`ThumbFrame`, chip "AMC 10 Practice". Hook (96 px): **"More Than 25?"** (25 in red #ef4343). Figure: the split tree of 45 — a big `45` tile at top branching to `15 × 3`, `9 × 5`, `5 × 3 × 3` as coloured factor tiles, with a small `n²` label. No 30, no choice row.
Title: "n² Has 45 Divisors. How Many n? | AMC 10 Number Theory" (thumb hook shares no key word with it). Runner-up "45 Divisors in n²: How Many n ≤ 400?" lost: longer, and the chosen hook reads in ~31 chars.
