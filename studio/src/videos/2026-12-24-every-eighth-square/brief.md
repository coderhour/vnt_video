# Brief: 2026-12-24-every-eighth-square
Question `amc_practice_amc8_mock_test_template:c2-758`, AMC 8-style, no bank figure. Answer **14 = choice B (index 1)**. Variant **11**.
Parent: `2026-11-18-squares-in-list-7` (list strip, square checker, grow picture, cut and slide). `narration.json` + `verify.py` are the contract. Lines are 1-based per scene.

Prompt (verbatim): "The sequence 1, 9, 17, 25, 33, … goes up by 8 each time. How many of its first 100 terms are perfect squares?"
Choices: A 13, B 14, C 15, D 27, E 28.

## Look
Parent colours: in the list = green `#0cc281`, not in the list = grey, the eights = violet `#7b61ff`, traps red. The list strip is `1 9 17 25 33 …` with violet `+8` arcs.
There are no blue / amber root chains here; the working roots are simply the odd ones. No measurable figure before the pause.

## Must not be on screen before
- The last term 793 before `rule` L2 (before that: `term 100 = ?`). No marked squares or odd/even hint before the pause.
- 14 only as choice B until `count` L5 (the pairs picture has no counter). Variant: 477, 441, 529 only in `variant-answer`, 11 only from its L6.

## Scenes
- **intro**: list strip, big `?` "squares". **question** (parent card, new text): L2 chips light in order, `+8` arcs; L3 mark `first 100 terms`, `perfect squares`; L4 choice row.
- **asked** (parent asked, unchanged 5×5 grid, `5 × 5 = 25`, root 5). **try1** parent pause card.
- **rule** (new rows): L1 strip `1st … 100th`, `99 steps`; L2 `99 × 8 = 792`, `1 + 792 = 793`, 793 becomes the last chip; L3 `1 + (multiple of 8)`, tag `odd`;
  L4 `even × even = even` ✗, root line `1 … 10, …` with the even roots turning grey (short, so no count or last root leaks).
- **small** (parent checker, shorter): odd squares `1 → 9 → 25 → 49` with hops `+8`, `+16` (L1), `+24` (L2), hops violet; the squares drawn as cells, `8 = 1 × 8`, `16 = 2 × 8`, `24 = 3 × 8`; end with `always?`.
- **grow** (NEW picture, not the parent's 2×2 → 9×9): 5×5 green block centred in a 7×7 grid, one-cell ring all round.
  L1 the ring appears, side labels 5 and 7. L2 the ring splits into a pinwheel of four **1 × 6** strips, four tints:
  cells (col,row, 0-based): top (0–5, 0), right (6, 0–5), bottom (1–6, 6), left (0, 1–6). Row `4 × 6 = 24`.
  L3 (reworded: "old side", "odd number"; the voice check heard "root" as "route") `6 = 5 + 1`, general `odd + 1 = even`. L4 `4 × even = multiple of 8`, `4 × 2 × □ = 8 × □`. L5 nested outlines 1, 3, 5, 7, tag `+ a multiple of 8` each; "every odd square ≤ 793 ✓".
- **count** (parent count rows): L1 `27 × 27 = 729 < 793` ✓; L2 `29 × 29 = 841 > 793` ✗; L3 odd roots green, each paired with the next even; L4 pairs
  `(1,2) (3,4) … (27,28)`, row `28 ÷ 2 = ?`; L5 **14**, chime, choice B.
- **cut** (parent cut and slide): 9×9 grid, remove ONE cell at the top-right corner (row 1, col 9). Top strip 1 tall × 8 wide turns 90° and joins the RIGHT side of
  the 8 tall × 9 wide bottom block → **8 tall × 10 wide**. Rows: L1 `1, 9, 17 → 0, 8, 16`; L2 `square − 1 = multiple of 8`; L3 `81 − 1 = 80`; L4 `80 = 8 × 10`; L5 `8 = 9 − 1`, `10 = 9 + 1`.
- **even** (replaces parent `prime`): L1 sides `root − 1`, `root + 1`, tag "even numbers in a row"; L2 evens strip `2 4 6 8 10 12` with every second one (4, 8, 12) violet, then `8 = 4 × 2` and `10 = 2 × 5` under the sides, row
  `4 × 2 = 8`; L3 even root: `odd × odd = odd` ✗; L4 odd roots `1 3 5 7 9 … 25 27`, **14**; L5 pill "pick it when: minus 1 gives multiples of the step".
- **traps** (parent cards over the root line 1–28). **variant**: strip `1 5 9 13 …`, `+4` arcs, `first 120 terms`. **try2** pause card over it.
- **variant-answer**: L1 `119 × 4 = 476`, `476 + 1 = 477`; L2 roots `1 … 10, …`, even ones grey; L3 `odd square = 1 + (multiple of 8) = 1 + (multiple of 4)` ✓;
  L4 `21 × 21 = 441` ✓, `23 × 23 = 529` ✗; L5 odd roots 1 … 21, `22 ÷ 2 = ?`; L6 **11**, chime.
- **recap**: L1 the 5×5 with its ring + `odd square = 1 + (multiple of 8)`; L2 `<SignOff text="Go ring a square!" />`.

## Traps
- A 13: skips the first term, 1 = 1 × 1. C 15: one odd root too far, 29 (841 is past 793).
- D 27: counts every root 1 to 27. E 28: every square up to 793 (28 × 28 = 784). L5: the even roots turn grey on both cards.

## Thumb
Chip "AMC 8 Practice". Hook: **"Plus 8, Forever?"** (last word red). Figure: the list strip `1 9 17 25 33 …` with
`+8` arcs and a faint `?`. No ring, no odd/even colouring, no squares marked, no 14 or any other choice value, no choice row.
