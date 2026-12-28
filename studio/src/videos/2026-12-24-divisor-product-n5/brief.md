# Build brief: 2026-12-24-divisor-product-n5
AMC 8-style, `amc_practice_amc8_number_theory_template:c1-224`. Answer **48** (choice C, index 2). Variant (n⁷) answer **192**.
Parent `2026-11-16-divisor-product-n6` (TWIN, n⁶ → 60). Line numbers are 1-based within a scene; `at()` is 0-indexed.
Prompt (verbatim): "The product of all the positive divisors of a number \(n > 1\) is \(n^5\). What is the smallest possible value of \(n\)?"
Choices: A 32, B 36, C 48, D 80, E 512. No bank figure. Label it "AMC 8-style". Colours, chips and arcs as in the parent
(prime 2 blue, prime 3 violet, pair arcs green, lone divisor amber).

## Must not be on screen early
- Before `sol1-check` L5: 48 anywhere except as choice chip C; no ✓ on C, D or E; no "10 divisors" before `sol1-pairs` L7.
- Before `variant-answer` L4: 192 as a result (8192 at L2 is fine). Row at L3 ends "64 × 3 = ?".
- No parent leftovers: n⁶, 60, 72, 96, 108, 2048, "12 divisors" as the goal, "four splits".

## Scenes
**intro** 1 line. Full question card from frame 0. Below it, neutral: chips "? × ? × … × ?" (with the dots: no countable number of divisors) flowing into a big `n^5` with a "?". Not the parent's 72 stamp.
**question** Parent scene. L2 marks "n > 1", L3 marks "product of all the positive divisors" and "n⁵", L4 marks "smallest", L5 pulses the chips.
**asked** Parent scene. L1 chip 10 → 1, 2, 5, 10. L2 `1 \times 2 \times 5 \times 10 = 100 = 10^2`, red-struck `10^5`.
L3 note "n = 1: divisors 1, product 1 = 1⁵" → "too easy, so n > 1".
**try1** PauseCard, `<Countdown seconds={5}>`.
(As built: `sol1-pairs` 12³ stays until L7 "so"; `traps` is two pages, D + E, then B + A, B's self-loop is under the row; sign-off starts at 0.3; `sol1-check` lights the choice chips instead of a title.)
**sol1-pairs** Parent scene for 12, unchanged for L1–L6 (arcs 1–12, 2–6, 3–4; 12³). L7 key card: "each pair = n" → `n^5` ⇒ "5 pairs" ⇒ "10 divisors".
L8 (new line, not in the parent) small side note: 9 → chips 1, 3, 9, middle 3 amber; `9^1 < 27 < 9^2`, then "1 × 3 × 9 = 27" on "product", tag "never a power of n". Don't use 36 here.
**sol1-check** Parent rows, key card stays top right; 80 and 512 greyed.
- L1 row 32: chips 1 2 4 8 16 32, badge 6 (red ✗). L2 row 36: 1 2 3 4 6 9 12 18 36, badge 9 (red ✗).
- L3 row "next choice": chips 1 2 3 4 6 8 12 16 24 and a last chip "itself" (no 48; row label "C"). L4 badge 10 ✓, five arcs over the row.
- L5 reveal: "itself" flips to 48, row `= 48^5`, badge "C · 48" (strong beat, chime at the end). L6 note "smaller than 48? → Solution 2".
**sol2-recipe** Parent boxes, only two of them (no 5s box).
- L1 `48 = 2 \times 2 \times 2 \times 2 \times 3 = 2^4 \cdot 3`. L2 blue box "how many 2s?" 0, 1, 2, 3, 4 (→ 1, 2, 4, 8, 16), tag "5 ways".
- L3 violet box "how many 3s?" 0, 1 (→ 1, 3), "2 ways", then `5 \times 2 = 10` ✓. L4 rule card: "(times it appears) + 1, then multiply".
**sol2-shapes** Only TWO split cards, side by side: `10` and `5 × 2`.
- L1 empty cards. L2 card 10: `2^9 = 512`, red "huge". L3 card 5 × 2: `p^4 \cdot q`, note "4 + 1 = 5, 1 + 1 = 2".
- L4 `2^4 \cdot 3 = 16 \times 3 = 48`. L5 side row `3^4 \cdot 2 = 81 \times 2 = 162`, red "bigger".
- L6 48 card glows green, badge "C". L7 "when?" card: "answer too big to list".
**traps** One red card per wrong choice:
- L1 D 80: `2^4 \cdot 5`, "10 divisors → 80⁵" ✓ works. L2 "skipped the prime 3"; the 5 swaps for a 3: 80 → 48, ✗ "not smallest".
- L3 E 512: `2^9`, 10 divisors, ✓ works, "only one prime", ✗ "too big".
- L4 B 36: row 1 2 3 4 6 9 12 18 36, middle 6 amber with self-loop "6 × 6 = 36". L5 four arcs; `36^4 \times 6`, red-struck `36^5`.
- L6 A 32: `2^5 = 32` next to `n^5`, "mixed up". L7 chips 1 2 4 8 16 32, three arcs, `32^3`.
**variant / try2** Card "Smallest n > 1 whose divisors multiply to n⁷?" No choices. PauseCard, 5 s.
**variant-answer** L1 `n^7` ⇒ "7 pairs" ⇒ "14 divisors", cards `14` and `7 × 2`. L2 `2^{13} = 8192` red "huge". L3 `2^6 \cdot 3 = 64 \times 3 = ?`.
L4 "?" becomes 192, green ✓, chime at the end.
**recap** L1 the 12 arcs figure, "each pair = n". L2 "n⁵ → 5 pairs → 10 divisors", "10 or 5 × 2: keep the smallest".
L3 `<SignOff start={at(scene, 2, 0.3)} text="Pair them all up!" />`.

## Thumb
Chip "AMC 8 Practice". Hook **"Hits n⁵. Who?"** ("n⁵" green). Figure: blank chips "? × ? × … × ?" (keep the dots: a fixed count would read as the number of divisors), `= n^5` on the right. Don't reuse the
parent's 12-divisor arcs (the pairing is the key insight). No 48, 80, 512, no "10 divisors", no choice row.
