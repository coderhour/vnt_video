# Builder brief: 2026-12-25-equation-one-two-three-solve

Question `amc_practice_amc10_number_theory_template:c4-061` (AMC 10, level 4)
Prompt: For how many integers \(n\) with \(1\le n\le100\) is \(2\operatorname{lcm}(n,18)=3\operatorname{lcm}(n,12)\)?
Choices: A 64, B 66, C 72, D 75, E 89. **Answer 66 (B).** Variant (2·lcm(n,12) = 3·lcm(n,8), same range): **59**.
Core trick: compare the powers of 2 and 3 on each side (or swap to gcd(n,18) = gcd(n,12)): true exactly when 4∤n and 9∤n, then inclusion-exclusion.
Duplicate check: none. Nearest: `2026-12-14-sixes-not-four-nine` (counts multiples of 6 that dodge 4 and 9; no LCM equation, other range).

Hook pattern: **surprise** (n = 1, 2, 3 all make it true, 4 breaks it). Sign-off: "See you at the next one!"
App-first (`"mp4": "pending"`): no video.mp4. 59 narration lines. `narration.json` and `verify.py` are the contract: don't change maths
or meaning. `captions` overrides hold the digit forms; if TTS forces a reword, change its `captions` key too.
L numbers are 0-based (`at()` index). px on 1920×1080, y down, stage above y ≈ 860, maths ≥ 48 px.

## Global rules
- Left side of the equation = green `#0cc281`, right side = violet `#7b61ff`, always left and right in every scene.
- Prime tiles: 2 blue, 3 orange, any other prime grey. Red `#ef4343` only for "broken" and the trap cards.
- On screen write `\operatorname{lcm}(n,18)`; use "GCF" and `\gcd` never together: write `\operatorname{gcf}(n,18)` to match the voice.
- Never show 66 as a result (only as the neutral choice B) before sol1-count L4; L3 ends in "= ?".
- Never say or show "multiple of 4" before sol1-twos L5, or "multiple of 9" before sol1-threes L3. No hint of them in the intro, question or try1.
- Never show 59, 33, 12 multiples or the numbers 3 and 8 as "breakers" before variant-sol.
- Balance = level when the sides are equal; when they aren't, the pan with the bigger value goes DOWN (n = 4: left, 72 vs 36).
- No geometry, so nothing "to scale". One idea per row; the longest row ends before x ≈ 1880.

## Scenes
**intro** (2 lines). Frame 0: the equation `2\operatorname{lcm}(n,18) = 3\operatorname{lcm}(n,12)` big at y 260, a balance below it (beam centre (960, 520),
pans at x 560 and 1360). L0: chips n = 1, 2, 3 at y 740 (x 640, 860, 1080) get a green ✓ one by one as spoken; beam level.
L1: chip n = 4 at x 1300 gets a red ✗ and the beam tips left-down. No values on the pans yet.

**question** (4). Full card from its first frame: "For how many whole numbers n from 1 to 100 is 2·lcm(n, 18) = 3·lcm(n, 12)?" L0 underline "1 to 100".
L1 the left side lights green, then the right side violet, as read. L2 choice chips A–E enter one by one, all neutral. L3 no change (no wordmark).

**asked** (2). Card shrinks to the top. L0 pill "LCM = least common multiple" and a small example: multiples of 4: 4, 8, 12 and of 6: 6, 12, with 12 ringed,
`\operatorname{lcm}(4,6)=12` (example not voiced, keep it small but ≥ 48 px). L1 "1 … 100" strip with a counter "how many n work?".

**try1** pause, hold 5, `<Countdown seconds={5}>`, question + choices visible.

**sol1-test** (4). Two-row table, columns n | 2·lcm(n,18) | 3·lcm(n,12) | verdict. L0 row n = 1: lcm(1,18) = 18, lcm(1,12) = 12.
L1 `2 \times 18 = 36`, `3 \times 12 = 36`, green ✓. L2 row n = 4: 36 and 12. L3 `2 \times 36 = 72`, `3 \times 12 = 36`, red ✗ "72 ≠ 36".

**sol1-setup** (4). L0 `4 = 2 \times 2` as two blue tiles, "?". L1 tiles `18 = 2 \cdot 3 \cdot 3` and `12 = 2 \cdot 2 \cdot 3`.
L2 example with n = 4 against 18: columns "2s" (n: two, 18: one) and "3s" (n: none, 18: two); the bigger pile of each slides down to
`\operatorname{lcm}(4,18) = 2 \cdot 2 \cdot 3 \cdot 3 = 36`. L3 rule pill "equal numbers = the same count of every prime".

**sol1-twos** (6). Layout for this scene and the next: equation on top (y 150); below, a left (green) and a right (violet) panel, each with two stacks of
prime tiles: "from the LCM" + "from the number in front", and a total. Middle column: n's own tiles.
L0 header "factors of 2", n: no 2-tiles, tag "n odd". L1 left: LCM stack 1, front 2 adds 1, total `1 + 1 = 2`. L2 right: LCM stack 2, front 3 adds 0, total
`2 + 0 = 2`; green "2 = 2". L3 n gets one 2-tile; stacks stay 1 and 2; totals still 2 = 2. L4 n gets two 2-tiles; LCM stacks become 2 and 2; left `2 + 1 = 3`,
right `2 + 0 = 2`, red "3 ≠ 2"; then a third n-tile: 3 + 1 = 4 vs 3 ("always one extra"). L5 `2 \times 2 = 4` and pill "n is not a multiple of 4".

**sol1-threes** (5). Same panels, header "factors of 3" (orange). L0 n with zero tiles, then one tile; left LCM stack 2, front 2 adds 0: `2 + 0 = 2`.
L1 right LCM stack 1, front 3 adds 1: `1 + 1 = 2`; green "2 = 2". L2 n with two tiles: left `2 + 0 = 2`, right `2 + 1 = 3`, red "2 ≠ 3".
L3 `3 \times 3 = 9`, pill "n is not a multiple of 9" beside the "not a multiple of 4" pill. L4 a grey tile 5 (then 7) copies from n into both LCM stacks, "same on both sides".

**sol1-count** (5). 10×10 number grid 1–100 on the left (x 100–900, y 80–840, cells 76 px), rows on the right (x ≥ 1000).
L0 multiples of 4 get a blue slash, row `100 \div 4 = 25`. L1 multiples of 9 get an orange slash, row `9 \times 11 = 99` → "11". L2 cells 36 and 72 carry both slashes:
pulse them, row "36, 72: subtracted twice → + 2". L3 `100 - 25 - 11 + 2 = ?`. L4 66, chip B green, the strong beat, chime at line end. Don't print a count of the uncrossed cells earlier.

**sol2-swap** (5). L0 `\operatorname{lcm}(a,b) = \dfrac{a \times b}{\operatorname{gcf}(a,b)}`. L1 example `4 \times 6 = (2 \cdot 2)(2 \cdot 3)`: the shared 2 pulses in both, one copy fades:
`24 \div 2 = 12`. L2 `2 \cdot \dfrac{18n}{\operatorname{gcf}(n,18)} = \dfrac{36n}{\operatorname{gcf}(n,18)}` (green). L3 `3 \cdot \dfrac{12n}{\operatorname{gcf}(n,12)} = \dfrac{36n}{\operatorname{gcf}(n,12)}` (violet).
L4 both fractions with an = between, tops match, then `\operatorname{gcf}(n,18) = \operatorname{gcf}(n,12)`.

**sol2-divisors** (5). Venn of divisors: left circle 18 (centre (700, 460), r 270), right circle 12 (centre (1060, 460), r 270). Overlap: 1, 2, 3, 6. Left only: 9, 18. Right only: 4, 12.
L0 all eight numbers enter, the overlap lights on "share". L1 4 and 12 ring red, tag "multiples of 4". L2 9 and 18 ring red, tag "multiples of 9".
L3 the four red ones dim, the overlap glows, `\operatorname{gcf}(n,18) = \operatorname{gcf}(n,12)`; side example (x ≥ 1400): "n = 10: 2 = 2 ✓".
L4 `100 - 25 - 11 + 2 = 66` ✓ and pill "Use it when the tops match (2 × 18 = 3 × 12)".

**traps** (5). One red card per wrong choice, voiced card at full opacity, others dimmed, order A, D, E, C as spoken.
L0 A 64: `100 - 25 - 11 = 64`, dashed "+ 2 (36 and 72)" missing. L1 D 75: `100 - 25 = 75`, tag "but n = 9: 2·18 = 36, 3·36 = 108".
L2 E 89: `100 - 11 = 89`, tag "but n = 4: 72 ≠ 36". L3 C 72: `36 - 9 - 4 + 1 = 24`, `3 \times 24 = 72`.
L4 same card: strip 1–36, 37–72, 73–108 with the end past 100 in red; extras 101, 102, 103, 105, 106, 107; `72 - 6 = 66`.

**variant** (2). Card "2·lcm(n, 12) = 3·lcm(n, 8). How many n from 1 to 100?" No choices, no hints.

**try2** pause, hold 5, `<Countdown seconds={5}>`, variant card visible.

**variant-sol** (5). L0 `2 \times 12 = 24`, `3 \times 8 = 24`, then `\operatorname{gcf}(n,12) = \operatorname{gcf}(n,8)`. L1 Venn again: overlap 1, 2, 4. L2 left only 3, 6, 12 (tag "multiples of 3"),
right only 8 (tag "multiple of 8"). L3 `3 \times 33 = 99` → 33, `8 \times 12 = 96` → 12. L4 "24, 48, 72, 96 → + 4", then `100 - 33 - 12 + 4 = 59`, green, chime at line end.

**recap** (3). L0 the two-panel tile picture, one row for 2s and one for 3s, both balanced. L1 `100 - 25 - 11 + 2` with "+ 2" lit and "36, 72".
L2 `<SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />`.

## Thumb
Chip "AMC 10 Practice". Hook, 96 px: **"Always / True?"** ("True?" in red `#ef4343`). Figure: a level balance, left pan card `2·lcm(n, 18)` (green), right pan card
`3·lcm(n, 12)` (violet), "n = ?" chip above the beam. No ticks, no 4 or 9 chips, no 66, no choice row.

## Title / thumb pairs considered
1. **"1, 2 and 3 Work. How Many Others? | AMC 10 LCM Problem" (54) + "Always True?"** chosen
2. "One Equation, Two LCMs, 100 Numbers | AMC 10 Number Theory" + "Which Ones Fit?" (runner-up: names the parts but promises no surprise)
3. "Can You Balance These Two LCMs? | AMC 10 Number Theory" + "18 or 12?"
4. "64 or 66? Count the Numbers That Fit | AMC 10 LCM" + "Crossed Out Twice?" (gives the trap away)
5. "The LCM to GCF Shortcut | AMC 10 Number Theory" + "Swap Them?" (gives the method away)
#1 wins: three real solutions make it look easy, and the thumb asks its own question.
Query test: "AMC 10 LCM problem", "least common multiple practice problem", "AMC 10 number theory": all in the title or first description lines.
