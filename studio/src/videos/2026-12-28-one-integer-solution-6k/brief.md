# Build brief: 2026-12-28-one-integer-solution-6k

Question `amc_practice_amc10_mock_test_template:c1-048` (level 4). Answer **D = 10** (index 3). Variant (x² − kx + 4k) answer **6**.
Parent: `2026-11-01-integer-roots-12b` (x² + bx + 12b, answer 16). Reuse its scene layouts (area grid, pair table, divisor list, trap chips).
`narration.json` and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene). 1920x1080, stage above y ~ 860, maths >= 48 px,
badge "AMC 10-style · Level 4", both pauses `Countdown seconds={5}` with the question card visible, chime at the END of each reveal line. The bank has no figure.

Prompt (verbatim): "For how many integers \(k\) does \(x^2 - kx + 6k = 0\) have at least one integer solution?"
Choices: A \(5\), B \(8\), C \(9\), D \(10\), E \(18\).

## What differs from the parent (leftovers to hunt for)
- The letter is **k**, not b, and the x term is **minus** kx: sum of the roots = k (no minus sign), product = 6k.
- Factors are **r − 6** and **s − 6** (parent: + 12), product **36** (parent: 144). Roots = factor **plus** 6, k = 12 + u + v.
- "At least one integer solution", not "both roots". `sumprod` L4 is new: s = k − r, so the other root is an integer too.
- The k = 0 case is the pair (−6)(−6), a NEGATIVE pair. (6)(6) gives k = 24, double root 12.
- Opening example: k = 25, x² − 25x + 150 = (x − 10)(x − 15). Traps B and C are new. The variant is 4k, not 6b (6b is this question in disguise).
- New intro / name line / 5 s pauses: no title card, no separate "Intro" chapter.

## Colours
r things primary `#0cc281`, s things secondary `#7b61ff`, k amber. Traps `#ef4343`, correct `#21c45d`.

## Not on screen too early
- No total of 10, no "10 values" and no tick on D before `count` L8. The root 10 in the intro and in `count` L5 is a root: always label it "roots 10, 15".
- The k column in `count`: only 25 (L5) and 0 (L6) before L7; the rest fill in on L7, with no counter.
- (r − 6)(s − 6) = 36 not before `trick` L3 (L0 shows the product as a grid with empty cells, with no "= 36").
- Variant: 16 not before `variant-answer` L2; the total 6 not before L4 (L3 shows `3 + 3 = ?`).

## Scenes
- **intro**: from frame 0 `x^2 - kx + 6k = 0`. L0 k = 25 drops into the slots: `x^2 - 25x + 150 = 0`, `(x-10)(x-15) = 0`, dots at 10 and 15 on a number line 0 to 20
  (tick spacing equal), labelled "roots", green ticks. L1 back to the k form, big "?" on k.
- **question**: L0 card slides in. L1 equation. L2 full prompt, "at least one integer solution" underlined. L3 choices row as read.
- **asked**: L0 number line …, −2, −1, 0, 1, 2, … "integers"; pill "k: integer". L1 pill "at least one", goal pill "count values of k", "solutions" crossed out next to it.
- **try1**: pause card, prompt and choices visible.
- **sumprod** (rows on the right): L0 "solutions = roots", chips r (integer ✓) and s (?). L1 `x^2 - kx + 6k = (x-r)(x-s)`. L2 `= x^2 - (r+s)x + rs`, "sum" and "product" tags.
  L3 the two forms stacked, kx linked to (r+s)x, 6k linked to rs: `r + s = k`, `rs = 6k`. L4 `s = k - r`, chip s turns to integer ✓.
  L5 `rs = 6k = 6(r+s) = 6r + 6s`. L6 `rs - 6r - 6s = 0` (terms travel to the left).
- **trick** (the aha beat): a 2×2 multiplication grid, headers `r | −6` on top and `s | −6` on the side. It is a times table, not an area:
  draw all four cells the same size. L0 the grid with empty cells, `(r-6)(s-6)`. L1 cells `rs`, `−6r`, `−6s`, `(−6)(−6) = +36`.
  L2 `rs - 6r - 6s + 36 = 0 + 36`, the 36 cell lights up. L3 `(r-6)(s-6) = 36`, big, grid outline glows.
- **count**: table with columns "positive pair", "k", "negative pair", "k". L0 empty table, `(r-6)(s-6) = 36`, "both integers". L1 rows 1×36, 2×18, 3×12, 4×9, 6×6 as read, tag "5 pairs".
  L2 `4 × 9 ↔ 9 × 4`, "same k". L3 negative column (−1)(−36), (−2)(−18), (−3)(−12), (−4)(−9), (−6)(−6), tag "5 more".
  L4 `r = u + 6,\ s = v + 6`, `k = r + s = 12 + (u + v)` (u, v = the pair). L5 row 4×9: `4 + 9 = 13`, `k = 12 + 13 = 25`, "roots 10, 15".
  L6 row (−6)(−6): `k = 12 - 12 = 0`, `x^2 = 0`, "roots 0, 0". L7 k columns fill: positive 49, 32, 27, 25, 24; negative −25, −8, −3, −1, 0; tag "all different".
  L8 `5 + 5 = 10`, answer reveal, choice D green, chime.
- **oneroot** (rows): L0 `r^2 - kr + 6k = 0`. L1 `r^2 = kr - 6k = k(r-6)`. L2 `d = r - 6,\ r = d + 6`. L3 `r^2 = d^2 + 12d + 36`.
  L4 `kd = d^2 + 12d + 36`, side note `d = 0 → 0 = 36` crossed. L5 `k = d + 12 + \dfrac{36}{d}`.
  L6 divisors 1, 2, 3, 4, 6, 9, 12, 18, 36 and their negatives, `9 + 9 = 18`. L7 `d = 4: 4 + 12 + 9 = 25`, `d = 9: 9 + 12 + 4 = 25`, roots 10 and 15.
  L8 arcs d ↔ 36/d (1↔36, 2↔18, 3↔12, 4↔9, same for the negatives), 6 and −6 loop to themselves; small note "a quadratic has at most 2 roots".
  L9 `16 ÷ 2 = 8`, `8 + 2 = 10`. L10 tip card "One root is enough".
- **traps** (five chips, D stays green): L0 A 5: table with the negative side greyed. L1 B 8: rows 6×6 (k = 24, root 12 twice) and (−6)(−6) (k = 0, root 0 twice) struck out, `10 - 2 = 8`.
  L2 C 9: `10 - 1 = 9`, k = 0 struck out. L3 `k = 0: x^2 = 0, x = 0` ✓ integer. L4 E 18: the 18 divisors, arcs tagged "same k", 6 and −6 single.
- **variant**: new card "For how many integers \(k\) does \(x^2 - kx + 4k = 0\) have at least one integer solution?" No choices. **try2**: the same card.
- **variant-answer**: L0 `r + s = k,\ rs = 4k`. L1 `rs = 4r + 4s`, `rs - 4r - 4s = 0`. L2 `+16` with a mini grid cell `(−4)(−4) = 16`, `(r-4)(s-4) = 16`.
  L3 1×16, 2×8, 4×4 and (−1)(−16), (−2)(−8), (−4)(−4), `3 + 3 = ?`. L4 k values 25, 18, 16 and −9, −2, 0, "all different", `3 + 3 = 6`, chime.
  L5 `2 + 4 = 6`, `8 + 4 = 12`, `k = 6 + 12 = 18`. L6 `6 × 12 = 72 = 4 × 18` ✓.
- **recap**: L0 `r + s = k`, `rs = 6k`, k removed. L1 `+36`, `(r-6)(s-6) = 36`, "factor pairs: + and −". L2 `<SignOff text="Keep exploring!" />`.

## Traps in one line each
A 5: positive pairs only · B 8: both equal pairs dropped · C 9: k = 0 dropped · E 18: every divisor counted by itself.

## Thumb
Chip "AMC 10 Practice", hook **"Count Them All!"** ("All!" red; no word shared with the title). Figure: `x^2 - kx + 6k = 0`, big, with the two k's as amber slots marked "?".
No 36, no factored form, no pair table.

## As built
Composition.tsx keys every reveal to words.json (`wf`, throws on a missing phrase). Differences from the plan: oneroot divisor chips in two rows of 5 + 4 (6 / -6 single); traps B shows the two dropped rows as red cards (no struck equations); count L8 also shows the choice row with D green; two lines reworded in narration (sumprod L6, oneroot L10).
After review: the question card with all choices comes up at intro L1 and stays through `question`; `asked` shows the question and choices too; negative pairs are blue.
