# Brief: 2026-12-21-three-gates-360

Question `amc_practice_amc10_number_theory_template:c3-004` (AMC 10, level 5). Answer **32 (E)**. Variant (n³ − n² − n + 1,
divisible by 180, 1 ≤ n ≤ 180) → **16**. `verify.py` asserts every number below. 60 lines, `caption_digits: true`.
Hook pattern: **trap-first** (assigned). Title: "How Many n Make 360 Divide n³+n²−n−1? | AMC 10 Number Theory".
**Thumb hook: "Think It's 24?"** (24 in red). Chosen over "Not 24! Count n Where 360 Divides It" (title + thumb would both
carry the trap); this title holds the searchable expression and 360, the thumb holds the trap.
mp4 is pending (app-first): build scenes + Thumb, no full render.

Line refs = scene id + 0-based line index (`at(scene, i, t)`). No bank figure: pure number theory. The recurring "figure" is
the **gate machine**: the expression card `(n-1)(n+1)^2` (before sol1-factor L4 it is `n^3+n^2-n-1`) feeding three
rounded gate boxes side by side labelled **8 | 9 | 5** (primary `#0cc281` outline; gate 9 drawn with a secondary `#7b61ff`
outline because it is "the tricky one"). Gate box ~220×180 px, centres x ≈ 560 / 960 / 1360, y ≈ 470. Under each gate a
"passes" chip row filled in as each gate is solved: 8 → `1,3,5,7` (odd), 9 → `1,2,5,8`, 5 → `1,4`. Pass `#21c45d`, fail / trap `#ef4343`.

## Global rules
- Never show 32 (outside the A–E choice row) before `sol1-count` L5 ("Four times eight is thirty-two"). Answer chip
  "32 · E" + chime at the END of `sol1-answer` L0. No running counter that climbs through 8/12/16/24.
- Never show the factored form `(n-1)(n+1)^2` before `sol1-factor` L4 (intro/question/thumb use `n^3+n^2-n-1`).
- Never show the pass list `1,2,5,8` for gate 9 before `sol1-nine` L3 (2,5,8) / L6 (adds 1). Remainder 1 is the trap's star:
  give it its own pop on L6.
- Never list the 32 solutions. Never show the variant's 16 before `variant-answer` L3 (not in try2).
- Math ≥ 48 px KaTeX; `\dfrac` if any fraction; rows end before x ≈ 1880; stage above y ≈ 860; one idea per row.
- "n plus one, squared" = `(n+1)^2`; "remainder by nine" = `n mod 9` is NOT kid language: show it as
  "remainder ÷ 9" (e.g. `19 ÷ 9 → remainder 1`). Don't show "≡" or "mod" anywhere except optionally a small grey `(mod 9)` tag.

## Scenes
**intro** (chapter "The question", ≤ 8 s). Frame 0: big card `n^3+n^2-n-1` with "divisible by 360?" under it, and a
red-outlined chip **24** with a big red ✗ stamped on L0 ("It's wrong"). L1: a faint "remainder ?" tag wobbles beside the chip.

**question** (full question card by ~8 s). Card: "For how many integers n with 1 ≤ n ≤ 360 is n³ + n² − n − 1 divisible
by 360?" (KaTeX), choice row A 8 · B 12 · C 16 · D 24 · E 32 (no highlight). L3 "Hi, I'm Vantee." just holds.

**asked**. L0: highlight `1 ≤ n ≤ 360` (Mark sweep) and "divisible by 360"; a strip of tiny tiles 1…360 (e.g. 24×15 grid,
small, no colouring by result!). L1: grid shrinks; a "smarter way" arrow points to the expression.

**try1** pause: question card + `<Countdown seconds={5}>`.

**sol1-factor** (chapter "Solution 1: factor, then last digits"). Algebra rows on a centre/right panel, each row on its line:
- L0: `n^3+n^2-n-1` with brackets grouping `(n^3+n^2)` and `(-n-1)` (two colours).
- L1: row `n^2(n+1) - 1(n+1)`; the two `(n+1)` glow.
- L2: `(n+1)` slides out front: `(n+1)(n^2-1)`.
- L3: `n^2-1` morphs to `(n-1)(n+1)`: row `(n+1)(n-1)(n+1)`.
- L4: final row boxed: `(n-1)(n+1)^2`.
- L5: check card two columns: `8+4-2-1 = 9` | `1 \times 3^2 = 9` with a green ✓.

**sol1-split**. L0: `360 = 8 \times 9 \times 5` (the 5 might animate from 360 → 8·45 → 8·9·5 if room; not required).
L1: the gate machine appears: the factored expression on top, three gates 8 | 9 | 5. Word "AND" between the gates.

**sol1-eight**. Zoom gate 8. Two columns "n even" / "n odd".
- L0: even column: `n-1` odd, `n+1` odd → "product odd" → red FAIL.
- L1: odd column: `(n+1)^2` with two little "2" tokens under it, `(n-1)` with one "2" token.
- L2: the three tokens fly together into `2 \times 2 \times 2 = 8` ✓; gate 8 chip: "n odd" (remainders 1,3,5,7 by 8).
  Example tag optional: n = 5 → `4 \times 6^2 = 144 = 18 \times 8` (NOT n = 3: its value 32 is the answer).

**sol1-five**. Zoom gate 5.
- L0: "5 divides `n-1` or `n+1`" (5 is prime).
- L1: last-digit tiles 0–9 in a row; light up 1, 6 (for n−1) and 4, 9 (for n+1).
- L2: odd digits only: 6 and 4 fade, **1 and 9** stay green. Gate 8 + gate 5 merge into one chip "ends in 1 or 9".

**sol1-nine** (the key scene). Zoom gate 9 (purple). Three boxes `n-1 | n | n+1` in a row.
- L0: "need 3 × 3" label.
- L1: one of the three boxes gets a "×3" badge; badge hops between the three boxes once (n−1, n, n+1) to show "exactly one".
- L2: case card A: badge on `n+1`; `(n+1)^2` → two "3" tokens → green PASS.
- L3: remainder chips `2, 5, 8` appear under gate 9 (remainder ÷ 9).
- L4: case card B: badge on `n` → red FAIL.
- L5: case card C: badge on `n-1`, only one "3" token; then "need 9 | n−1".
- L6: chip **1** pops in (own beat, secondary colour glow), gate 9 now shows `1, 2, 5, 8`; "4 remainders" tag.

**sol1-count**. Left: two columns of 9 numbers for 1…90: ends-in-1 `1, 11, 21, 31, 41, 51, 61, 71, 81` and ends-in-9
`9, 19, 29, 39, 49, 59, 69, 79, 89`; beside each a remainder ÷ 9 cell.
- L0: ends-in-1 column draws top to bottom.
- L1: remainder cells fill one by one `1,2,3,4,5,6,7,8,0` with a "+10 → +1" step label.
- L2: cells with remainder 1, 2, 5, 8 turn green: 1 (1), 11 (2), 41 (5), 71 (8). "4 pass".
- L3: ends-in-9 column with remainders `0,1,2,3,4,5,6,7,8`; green: 19 (1), 29 (2), 59 (5), 89 (8). "4 + 4 = 8 per 90".
- L4: the 90-block card copies to the right with "+90": labels 91–180 etc. ("same last digit, same remainder ÷ 9").
- L5: four block cards `1–90 | 91–180 | 181–270 | 271–360` each with "8", then `4 \times 8 = 32`.
**sol1-answer**: answer chip "32 · E" + choice E highlighted green, chime at END of L0.

**sol2-prints** (chapter "Solution 2: multiply the gates").
- L0: gate machine returns with the three pass lists.
- L1: fingerprint card for an example n = 19: `19 → (3, 1, 4)` with labels ÷8, ÷9, ÷5 (19 = 2·8+3, 2·9+1, 3·5+4).
- L2: two fingerprint cards, `a` and `b`, same triple → difference "multiple of 8, 9, 5 → of 360" → red ✗ "too big"
  (both are between 1 and 360, so 0 < difference < 360).
- L3: `8 \times 9 \times 5 = 360` fingerprints ↔ 360 numbers, "each exactly once".
**sol2-multiply**. L0: counts under gates `4 | 4 | 2`. L1: `4 \times 4 \times 2 = 32` + green ✓ "same answer". L2: small
"pick it when each gate is quick to count" card.

**traps** (chapter "Common traps"). Trap cards in a row/stack, red outlines; each card shows the wrong product, the missing
remainder crossed in red, and a counterexample:
- L0: card **24** = `4 \times 3 \times 2`; gate 9 list shows `2,5,8` with **1** missing (red dashed slot).
- L1: counterexample row `n = 19: 18 \times 20^2 = 7200 = 20 \times 360` ✓.
- L2: card **12** = `4 \times 3 \times 1` (missing 1 at gate 9 AND 4 at gate 5).
- L3: `19 ÷ 9 → remainder 1`, `19 ÷ 5 → remainder 4`, both slots light up.
- L4: card **16** = `2 \times 4 \times 2` (gate 8 lets only 1, 7 through).
- L5: `11 ÷ 8 → remainder 3`; `n = 11: 10 \times 12^2 = 1440 = 4 \times 360` ✓.
- L6: card **8** = `2 \times 2 \times 2` ("n² − 1 thinking": only ±1 → 1,7 | 1,8 | 1,4).
All four sums must match the choices: 24, 12, 16, 8.

**variant** (chapter "Your turn: a variant"). L0: `n^3-n^2-n+1`, the two flipped signs flash. L1: "divisible by 180,
1 ≤ n ≤ 180". **try2**: pause card with the variant, `<Countdown seconds={5}>`, no answer.
**variant-answer**. L0: `(n-1)^2(n+1)`, the square highlighted on `(n-1)`. L1: `180 = 4 \times 9 \times 5`; gate 4 chip
`1, 3` (count 2). L2: gate 9 chips `1, 4, 7` (3 | n−1) and `8` (9 | n+1). L3: gate 5 `1, 4`; `2 \times 4 \times 2 = 16`
revealed on "sixteen" (end of L3), chime.

**recap** (chapter "Recap"). L0: three-step card: "Factor" → "Split into gates" → "Watch the squared factor".
L1: `<SignOff start={at('recap', 1, 0.1)} text="Now go try the variant again without me!" />`.

## Thumb (`<slug>-thumb`, ThumbFrame)
Chip "AMC 10 Practice". Hook "Think It's **24**?" (24 in `#ef4343`), 96 px. Figure: the big expression `n^3+n^2-n-1`
over a "÷ 360" badge and the three empty gate boxes 8 | 9 | 5 (no pass lists, no factored form, no 32).
