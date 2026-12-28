# Build brief: 2026-12-28-n-squared-plus-n-plus-one-by-91

Question `amc_practice_amc10_number_theory_template:c4-076` (AMC 10, level 4). App-only repeat, badge "AMC 10-style · Level 4".
Prompt (verbatim): For how many integers \(n\) with \(1\le n\le1000\) is \(n^2+n+1\) divisible by \(91\)?
Choices: A \(20\), B \(22\), C \(40\), D \(44\), E \(48\). **Answer 44 (D, index 3).** Variant (39 divides n² + n + 1, 1 ≤ n ≤ 100): **6** (16, 22, 55, 61, 94, 100). The bank has no figure.
Parent: `2026-12-25-eight-spots-every-105` (n² − 1 by 105, up to 2024).

## What differs from the parent
- n² + n + 1 has no "two neighbors" factoring. The remainders come from a TABLE of r² + r + 1, not from n − 1 and n + 1. Drop the 33 | 34 | 35 tiles and the posts.
- Two primes, not three: 7 = blue, 13 = violet `#7b61ff`. Codes have two slots; 2 × 2 = 4 winners per block of 91. No orange, no 3 or 5 (3 returns only in the variant, orange).
- The leftover is 90 numbers, a whole block minus its last number (1001), so all four winners stay. The parent's leftover had 29 numbers.
- Solution 2 is new: n² + n + 1 − 91 = (n − 9)(n + 10), two numbers 19 apart (the parent's were 2 apart).
- Leftovers to look for: 105, 2024, 1995, 34, 29, 154, 152, 160, "eight", "neighbors", 77, "three-part".

`narration.json` and `verify.py` are the contract. Lines are 0-based (`at()` index). px on 1920x1080, y down, stage above y ~ 860, maths >= 48 px
(the small chart digits are the only exception). `caption_digits` is on; `captions` overrides hold the symbol forms (reword a line = reword its key).

## Not on screen too early
- 44 only as the neutral choice D until sol1-blocks L5 (L4 shows `40 + 4 = ?`). 40 as a count not before sol1-blocks L1.
- Remainders 2, 4 not before sol1-table L1; 3, 9 (for 13) not before L3. "4 winners" not before sol1-codes L5.
- The only marked winner before solution 2 is 9. 16, 81, 74 not before sol2-share L4, L1, L6; 991 (and 919, 926, 984) not before sol2-count L1.
  In sol1-codes the chart has no other green cell; in sol1-blocks the four winners are a count ("4"), without positions.
- (n − 9)(n + 10) not before sol2-factor L1.
- Variant: 6 not before variant-sol L4 (`4 + 2 = ?` until the word); no "÷ 3", no 3 × 13 on the variant or try2 card.

## Number chart (sol1-codes, sol2-share, sol2-count)
1 to 91 in 7 rows of 13. Cells 72x72, top-left (100, 230), so x 100 to 1036, y 230 to 734. n is in row floor((n-1)/13), column (n-1) mod 13 (from 0).
Digits 30 px grey; a winner's cell turns green with 40 px bold white digits. Winner centres: 9 (712, 266), 16 (280, 338), 74 (712, 626), 81 (280, 698).
A column is one remainder by 13 (column 3 -> 3, column 9 -> 9, last column -> 0): true, may be used. Right panel x 1100 to 1860.

## Scenes
- **intro** (2): frame 0: big `9^2+9+1` at the centre. L0 becomes `81+9+1=91`. L1 a row of small tiles 1 ... 1000 with "?" under it, tag "multiple of 91?"; no other number singled out.
- **question** (4): full card from the first frame. L0 marks "1 ≤ n ≤ 1000", L1 marks "n² + n + 1 divisible by 91", L2 chips A to E as read, all neutral, L3 no change.
- **asked** (2): L0 flow n -> n² -> n² + n -> n² + n + 1 -> "multiple of 91?", tag "yes = winner". L1 `9 → 91` green badge; `1 → 1 + 1 + 1 = 3`, grey ✗.
- **try1**: hold 5, `<Countdown seconds={5}>`, question and choices visible.
- **sol1-split** (4): L0 `91 = 7 × 13` in prime colours, "different primes". L1 two gates "÷ 7" and "÷ 13", both must open. L2 `n = 7q + r`.
  L3 `n^2+n+1 = 49q^2+14qr+r^2+7q+r+1`; then `= 7(7q^2+2qr+q) + r^2+r+1`; the bracket part greys out with "multiple of 7", `r^2+r+1` glows. Pill "only r matters".
- **sol1-table** (4): table, row 1 `r`, row 2 `r² + r + 1`. 13 columns of 124 px, label column x 60 to 260, columns from x = 270 to 1882; y 260 (r) and 380 (values), 48 px.
  L0 columns 0 to 6 fill on the words: 1, 3, 7, 13, 21, 31, 43. L1 7 and 21 light blue (`7 = 7 × 1`, `21 = 7 × 3`), below "÷ 7 leaves **2** or **4**".
  L2 blue lights dim, columns 7 to 12 slide in: 57, 73, 91, 111, 133, 157; side tag "same rule for 13: only r matters". L3 13 and 91 light violet (`13 × 1`, `13 × 7`), "÷ 13 leaves **3** or **9**".
  91 (r = 9) and 133 (r = 11) are also multiples of 7, because 9 and 11 leave 2 and 4: don't mark them blue, the test for 7 stops at r = 6.
- **sol1-codes** (6): L0 two code slots (÷7, ÷13) at the right, result pills "2 or 4" and "3 or 9" above. L1 `9 → (2, 9)`, two ✓. L2 `7 × 13 = 91` codes.
  L3 the chart appears; cells 10 and 52 pulse neutrally (codes (3, 10) and (3, 0): not the same), "same code?". L4 "gap divisible by 7 and 13 → gap ≥ 91", beside it `biggest gap: 91 − 1 = 90` ✗.
  L5 "91 numbers, 91 codes: each used once", then `2 × 2 = 4`, strong beat. Only cell 9 is green.
- **sol1-blocks** (6): to-scale bar 1 to 1000, x 120 to 1800, y 420, 1.68 px per number: 10 blocks of 152.9 px, then a last piece of 151.2 px (90 numbers).
  L0 one block "91 numbers, 4 winners"; side note `9 + 91 = 100`, same code (2, 9). L1 bracket over ten blocks `10 × 91 = 910`, `10 × 4 = 40`, tag "so far".
  L2 last piece enlarged below as 911 ... 1000, `1000 − 910 = 90`, one dashed empty slot at its end (the missing number would be under 2 px on the bar, so only the enlarged strip shows it).
  L3 the slot reads 1001, `1001 = 11 × 91`, code (0, 0). L4 0 against "2 or 4" and "3 or 9": two ✗ on the slot; piece tagged "still 4 winners", `40 + 4 = ?`. L5 `= 44`, chip D green, chime at line end.
- **sol2-factor** (3): L0 `n^2+n+1-91`, note "still a multiple of 91, or still not". L1 `n^2+n-90`, then `(n-9)(n+10)`; small check `10 × (−9) = −90`, `10 − 9 = 1`.
  L2 two boxes `n − 9` and `n + 10`; chips 7 and 13 hover, each whole, arrows "or" to both boxes.
- **sol2-share** (7): chart at the left, title "first block: 1 to 91"; at the right the boxes `n − 9` | `n + 10` as a pair card, with chips 7 and 13 on the box they divide.
  L0 both chips on n − 9: `0 | 19`, n = 9 (cell green). L1 both on n + 10: `72 | 91`, n = 81 green. L2 bracket "+19" from n − 9 to n + 10 (`10 − (−9) = 19`).
  L3 chip 13 on n + 10: row 13, 26, 39, 52, 65, 78, 91; under it, minus 19: −6, 7, 20, 33, 46, 59, 72. No highlight yet. L4 `7 | 26` lights, `26 − 10 = 16`, cell 16 green.
  L5 chip 13 on n − 9: row 0, 13, 26, 39, 52, 65, 78; under it, plus 19: 19, 32, 45, 58, 71, 84, 97. L6 `65 | 84` lights (`84 = 7 × 12`), `65 + 9 = 74`, cell 74 green, tally 4.
  The seven-number rows need the panel x 1100 to 1860 (7 slots of 108 px, 48 px digits); fade the pair cards of L0 to L2 first.
- **sol2-count** (3): L0 `11 × 91 = 1001`, `11 × 4 = 44`. L1 last block 911 to 1001 with winners 919, 926, 984, 991 (`910 + 81 = 991`), a cut line between 1000 and 1001, `991 < 1000` ✓. L2 pill "Need to know where? Find the winners".
- **traps** (4): red cards A, B, C, E, the spoken one at full opacity. A `10 × 2 = 20`. B `11 × 2 = 22` ("÷ 13 leaves 3", the 9 dashed). C `10 × 4 = 40`, last piece dashed. E `12 × 4 = 48`, `12 × 91 = 1092 > 1000`; beside it `11 × 91 = 1001`.
- **variant** (2): card "For how many integers n with 1 ≤ n ≤ 100 is n² + n + 1 divisible by 39?" No choices, no factors. **try2**: hold 5, `<Countdown seconds={5}>`, card visible.
- **variant-sol** (5): L0 `39 = 3 × 13`; mini table r = 0, 1, 2 over 1, 3, 7, the 3 lights orange, "÷ 3 leaves 1". L1 "÷ 13 leaves 3 or 9", `1 × 2 = 2` per block of 39.
  L2 `2 × 39 = 78`, `2 × 2 = 4`, `100 − 78 = 22`. L3 row 1 to 22 (cells 72 px, x from 168), 3, 9, 16, 22 light violet as read. L4 under them ÷ 3 leaves 0, 0, 1, 1; 16 and 22 green, `4 + 2 = 6`, green, chime at line end.
  Small tag, optional: "really 78 + 16 = 94 and 78 + 22 = 100".
- **recap** (3): L0 `7: 2 choices`, `13: 2 choices`, `2 × 2 = 4`. L1 the to-scale bar, last piece pulses on "leftovers". L2 `<SignOff start={at(scene, 2, 0.1)} text="Keep exploring!" />`.

## Traps in one line each
A 20: one remainder for 13 AND only ten blocks · B 22: one remainder for 13 (2 per block × 11) · C 40: ten full blocks only · E 48: twelve blocks.
The bank explains B and C; A and E are ours, so they stay worded "what you'd get with".

## Thumb
Chip "AMC 10 Practice". Hook, 96 px: **"9 Works. Who Else?"** ("Else?" red `#ef4343`). Figure: a big green tile `9`, an arrow to `81 + 9 + 1`, and two grey "?" tiles.
No 44, no 40, no 7 × 13, no other winner. Title: "When Does 91 Divide n² + n + 1? | AMC 10 Number Theory".

## As built (differences from the plan)
- question: choice chips are visible from the first frame and pulse as each is read (not appearing one by one).
- sol1-table: label column starts at x 14 (the `r² + r + 1` label is wider than 200 px); factor labels sit under the cells at y 478 (7) and y 545 (13), notes at y 625 / 700.
- sol1-blocks: bar at y 400; the enlarged last piece is at x 820, y 620 (911, …, 1000, dashed 1001); `10 × 4 = 40` becomes `40 + 4 = ?` and `= 44` in the same spot; D chip below the strip.
- sol1-codes: right-panel working starts at y 480 (under the two check marks).
- sol2-share: tally pill "N winners found" bottom-left under the chart (y 760); pair-card chips sit on the tile's top-left corner.
- sol2-count: the four winners and the cut line are on a to-scale line 911 to 1001 (18.46 px per number).
- Review: intro lines shortened (question card by frame 240); table columns 120 px from x 306; variant-sol keeps the three equations, adds the ÷ 13 remainders under 3, 9, 16, 22 and "78 + 1 = 79, …, 78 + 22 = 100".
