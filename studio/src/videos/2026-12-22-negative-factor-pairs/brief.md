# Builder brief: 2026-12-22-negative-factor-pairs

Question `amc_practice_amc10_number_theory_template:c4-150` (AMC 10, level 4): How many ordered pairs (m, n) of positive
integers satisfy m² − 3mn + 2n² = 2025? Choices A 7, **B 14** (correct_index 1), C 15, D 28, E 30. Answer **14 (B)**.
Variant: m² − 3mn + 2n² = 60 → 6 positive + 5 negative = **11**.
`verify.py` asserts every number below (brute force over all m ≤ 3N, n ≤ 2N; factoring; both cases; discriminant route;
every trap; variant). 60 narration lines; `caption_digits: true` + a `captions` map for the math lines.
App-first (`"mp4": "pending"`): build scenes + Thumb, do NOT render video.mp4.
Hook pattern: **surprise** (2023 and 2024 give exactly 2025). Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="Happy solving!" />`.
Duplicate check: nearest is sibling `2026-12-22-hidden-square-lock` (x² − 4xy + 5y² = 425, completing the square into a sum
of two squares); different trick (no factoring into two linear factors, no negative-factor case). No older video factors a
quadratic form into (m − n)(m − 2n).

Title: "How Many Pairs Make 2025? | AMC 10 Number Theory" (48 chars). Thumb hook: **"Think It's 7?"** ("7" in red `#ef4343`).
Pairs considered: (1) chosen / "Think It's 7?"; (2) "m² − 3mn + 2n² = 2025: How Many Pairs? | AMC 10…" (over 60) / "Think It's 7?";
(3) "Negative Factors, Positive Answers | AMC 10 Number Theory" / "Only 7 Pairs?" (title spends the twist);
(4) "Why 2023 and 2024 Make 2025 | AMC 10 Number Theory" / "How Many Pairs?" (hook doesn't say what is asked);
(5) "The Factor Pairs You Forgot | AMC 10 Diophantine" / "Only 7?" (no number from the problem, weak search words).
(1) won over (4): it states the question in ~25 chars with the problem's number 2025, and the thumb names the real trap
(7 = positive factors only) with no shared word.

## Global rules
- **Never show 14, "14", or a "7 + 7" total before `sol1-total` line 1.** The counter in sol1 may show "7 so far" (sol1-pos
  line 3) and the negative list may fill row by row, but no running total of 14 before sol1-total.
- Never show 11 before var-sol line 4. Never show 15 / 28 / 30 as counts before the traps scene (choices row excepted).
- The choices row (question scene) can stay small on screen; no other choice value appears as a running counter.
- Colors: **A = m − n** (bigger factor) = green `#0cc281`; **B = m − 2n** (smaller) = purple `#7b61ff`; negative pairs /
  failing / traps = red `#ef4343`; the correct answer = success `#21c45d`. Math ≥ 48 px, equation cards ≥ 64 px.

## Key visual: the divisor ladder (sol1-divisors, reused in sol1-pos, sol1-neg, traps)
A horizontal "ladder" of 7 factor-pair cards + one centre card, spanning x ≈ 120..1800, y ≈ 300..520:
`1 × 2025`, `3 × 675`, `5 × 405`, `9 × 225`, `15 × 135`, `25 × 81`, `27 × 75`, then a centre card `45 × 45` (grey, dashed,
because no gap). Order left to right from the widest pair (1 × 2025) to the tightest (27 × 75), with 45 × 45 at the right end.
Each card ~190 px wide, numbers 48 px. Below each card (y ≈ 600..760) two slots: "+" row (positive: m, n) and "−" row
(negative: m, n), empty until filled.
Values to fill (verify.py): positive (A big, B small) → (m, n):
1×2025 → (4049, 2024); 3×675 → (1347, 672); 5×405 → (805, 400); 9×225 → (441, 216); 15×135 → (255, 120);
25×81 → (137, 56); 27×75 → (123, 48).
Negative (A = −a, B = −b) → (m, n) = (b − 2a, b − a):
(2023, 2024); (669, 672); (395, 400); (207, 216); (105, 120); (31, 56); (21, 48).
Note each n appears twice (same n for + and − rows); don't comment on it in sol1 (sol2 uses it: "two values of m per n").
Fill pacing: fill only the example card per line, then let the remaining cards tick in one at a time (≥ 6 frames apart),
never all at once.

## Scenes (line numbers 1-based within the scene; `at()` is 0-indexed)

**intro** (chapter "The question"): from frame 0, centred: big equation `m^2 - 3mn + 2n^2 = ?` (64–80 px) at y ≈ 380.
L1: two value chips drop in under it, `m = 2023` (green) and `n = 2024` (purple), at y ≈ 560. L2: the `?` flips to
`2025` with a soft chime at the end of the line (the one strong beat of the intro). Don't show any working here.

**question**: question card (prompt text 44–48 px + equation `m^2 - 3mn + 2n^2 = 2025` at 72 px) by L1; L2 highlights the
equation term by term (Mark sweep). L3 name line: no visual change. L4–L5: choices row A 7 · B 14 · C 15 · D 28 · E 30
(`Choices`, 52 px) fades in with each spoken choice.

**asked**: L1: "positive whole numbers" chip under m and n (both > 0). L2: two small chips `(1, 2)` ≠ `(2, 1)`.

**try1** (pause, hold 5): question card + `<Countdown seconds={5}>`.

**sol1-factor** (chapter "Solution 1: Factor It"):
L1: row `m^2 - 3m + 2` with a small "n = 1" tag. L2: `= (m-1)(m-2)` appears beside it.
L3: below it, the real row `m^2 - 3mn + 2n^2 = (m-n)(m-2n)`; the n's slide in where the 1's were (the "1"s fade, "n"
glides in). Colour `(m-n)` green, `(m-2n)` purple.
L4: the row collapses to two coloured boxes: `[m − n] × [m − 2n] = 2025` (green box × purple box).

**sol1-gap**: L1: a number line (x ≈ 300..1600, y ≈ 520) with two dots: purple `m − 2n` on the left, green `m − n` on the
right, and a brace between them labelled `n` (the gap). Text "n > 0" under the brace; green dot gets a "BIGGER" tag.
L2: rename the boxes: green = `A` (bigger), purple = `B` (smaller); two equation rows on the right panel:
`n = A − B` and `m = A + n` (keep these two rows visible through sol1-pos/sol1-neg, top-right corner, 48 px).

**sol1-divisors**: L1: `2025 = 45^2 = 3^4 \times 5^2`. L2: two little choice rows: powers of 3: 3⁰ 3¹ 3² 3³ 3⁴ (5 chips),
powers of 5: 5⁰ 5¹ 5² (3 chips), then `5 × 3 = 15`. L3: build the divisor ladder (above): cards appear left to right
starting with 1 × 2025, 3 × 675 on the words, rest ticking in. L4: highlight the 7 pair cards with a "7 pairs" bracket,
then the `45 × 45` card turns grey with a red "gap 0 → n = 0" tag and a strike.

**sol1-pos**: L1: on card 27 × 75: `A = 75` (green), `B = 27` (purple), `n = 75 − 27 = 48` in the "+" slot.
L2: `m = 75 + 48 = 123`, the "+" slot shows `(123, 48)` with a green check. L3: the other six "+" slots fill one by one
(values above), green checks; a counter chip "+ pairs: 7" (wording: "7 so far").

**sol1-neg**: L1: big red-outlined text "NEGATIVE × NEGATIVE = POSITIVE" flash (`(−) × (−) = (+)`), no counter change.
L2: on card 1 × 2025: `A = −1`, `B = −2025` (A still bigger: on a mini number line −2025 sits left of −1).
L3: working rows `n = −1 − (−2025) = 2024`, `m = −1 + 2024 = 2023`; the "−" slot shows `(2023, 2024)`, and the intro's
chips `m = 2023, n = 2024` fly in and match (callback). L4: general row `A = −a, B = −b, a < b`.
L5: `n = b − a`, `m = b − 2a` → `b > 2a` boxed. L6: card 27 × 75 highlighted: `75 > 2 × 27 = 54` ✓, then the other six
"−" slots fill one by one with green checks (each card's ratio is bigger; no extra numbers needed beyond the slot values).
"− pairs: 7" counter chip.

**sol1-total**: L1: `7 + 7 = 14` and the `Answer` badge "14 (B)" with chime at the END of the line; B in the choices row lights green.

**sol2-quad** (chapter "Solution 2: Quadratic Formula"): right-side equation stack, one row per line:
L2 `m^2 - 3n\cdot m + (2n^2 - 2025) = 0` (colour the three coefficients 1, −3n, (2n² − 2025) as a, b, c tags).
L3 `9n^2 - 4(2n^2 - 2025) = n^2 + 8100` (show the middle step `9n^2 - 8n^2 + 8100` as an in-between row).
L4 `n^2 + 8100 = k^2` → `k^2 - n^2 = (k-n)(k+n) = 8100`.

**sol2-pairs**: L1: parity chips: "odd × odd = odd", "even × even = even"; 8100 even → both even. L2: `p = (k − n)/2`,
`q = (k + n)/2`, `p × q = 2025` (2025 flashes with a small "same ladder" icon: mini version of the divisor ladder).
L3: `n = q − p`; list of n values in a column: 2024, 672, 400, 216, 120, 56, 48 (from widest to tightest pair).

**sol2-roots**: L1: `m = \dfrac{3n + k}{2}` and `m = \dfrac{3n - k}{2}`. L2: `3n > k` → `9n^2 > n^2 + 8100`.
L3: `8n^2 > 8100`; check `8 × 48^2 = 18432 > 8100` ✓ on the smallest n (only if the voice line fits; else just "48 ✓").
L4: `7 × 2 = 14` (green, no chime needed; the answer was revealed already). L5: plain text card "factoring hidden? →
quadratic formula".

**traps** (chapter "Common Traps"): four red trap cards, one per pair of lines, each showing its sum:
- A (L1–L2): "7 = only the + row" over the ladder with the − row greyed; L2 note "m, n > 0, factors can be negative".
- C (L3–L4): "7 + 7 + 1 = 15", the `45 × 45` card gives `(45, 0)` with the 0 struck red ("0 is not positive").
- D (L5–L6): "14 × 2 = 28"; swap example `(123, 48) → (48, 123)`: `(48 − 123)(48 − 246) = (−75)(−198) = 14850 ≠ 2025`.
- E (L7–L8): "15 × 2 = 30" = all ordered factor pairs × 2 signs; split as `14 ✓ + 14 (n < 0) + 2 (n = 0)`.

**variant** (chapter "Your Turn: A Variant"): L1 new card `m^2 - 3mn + 2n^2 = 60`; L2 "How many ordered pairs (m, n)?".
**try2**: pause card with the variant + `<Countdown seconds={5}>`.
**var-sol**: L1: mini ladder of 6 pair cards 1 × 60, 2 × 30, 3 × 20, 4 × 15, 5 × 12, 6 × 10. L2: all six "+" checks.
L3: "−" row: rule `b > 2a`; checks on the first five (60 > 2, 30 > 4, 20 > 6, 15 > 8, 12 > 10) and a red ✗ on 6 × 10
(`10 < 2 × 6 = 12`, m would be −2). L4: `6 + 5 = 11` answer badge, chime at line end.

**recap** (chapter "Recap"): L1 card "Factor it → the factors may be NEGATIVE too"; L2 "Back to m and n → check both > 0".
L3 `<SignOff start={at('recap', 2, 0.1)} text="Happy solving!" />`.

## Thumb (`<slug>-thumb`, `ThumbFrame`)
Chip "AMC 10 Practice". Hook "Think It's **7**?" at 96 px, "7" in red. Figure: the equation `m² − 3mn + 2n² = 2025`
big (≥ 90 px) on a light card, with two empty pair slots `( ? , ? )` beneath it, one green and one red-outlined (hinting at
the hidden second half without showing it). No answer, no 14, no choices row, no captions.
