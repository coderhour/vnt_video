# Build brief: 2026-12-28-square-pairs-up-to-thirty

Question `amc_practice_amc10_number_theory_template:c1-638` (level 4). Answer **C = 19** (index 2). Variant (1 to 40) answer **28**.
Parent: `2026-12-21-two-picks-square` (AMC 8, 1 to 20, probability 11/190, variant 1 to 15). `narration.json` and `verify.py` are the contract.
Lines are 0-indexed (L0 = first line of a scene). 1920x1080, stage above y ~ 860, maths >= 48 px, badge **"AMC 10-style · Level 4"**,
both pauses `Countdown seconds={5}` with the question card visible, chime at the END of each reveal line. The bank has no figure.

Prompt (verbatim): "How many pairs \((a, b)\) of positive integers with \(a < b \le 30\) have \(ab\) a perfect square?"
Choices: A \(15\), B \(16\), C \(19\), D \(24\), E \(30\).

## What differs from the parent
- A COUNT, not a probability: delete the `sol1-total` scene, all fractions, 190, 380, 105 and "can't be simplified".
- Board is 1 to 30. Groups: 1 has 5 tiles, 2 and 3 have three each, and 6 and 7 are new pairs next to 5.
- `sol1-rule` has two new lines (L1 the primes of 36, L3 six and twenty-four). `sol1-count` L0-L1 count 20, then halve.
- Solution 2 is new (build each group from its leftover); the parent's square-by-square ladder is not used.
- All trap cards are new. The variant is 1 to 40, where ten gains a partner. No "Quincy". Badge and thumb chip say AMC 10.

## Not on screen too early
- Before sol1-leftover: no group colors, no leftovers, no list of square pairs (only 6 x 24 in the intro and the pair 2, 8 in asked).
- Group counts not before sol1-count. 19 (apart from the plain choice chip) and a tick on C not before sol1-answer L1; L0 shows `= ?`.
- In sol2, 19 not before L7. On the variant cards, no groups and no 28 before variant-answer; 28 only on its L5 (L4 shows `= ?`).

## Tile board and group rows
- Board: 3 rows x 10 columns, 1 to 30 in reading order, tiles 120 px, gap 20 px (1380 x 400), top-left at (270, 220). Light grey, dark numbers.
- Group rows (sol1-groups on), tiles 100 px, gap 16 px, label "leftover k" left of the tiles. Left column label x = 110, tiles from x = 400:
  leftover 1 at y = 170 (five tiles, ends x = 964), 2 at y = 320, 3 at y = 470. Right column label x = 1130, tiles from x = 1420:
  5 at y = 170, 6 at y = 320, 7 at y = 470 (two tiles each, end x = 1636). Shelf "alone" at y = 660: 13 faded tiles, 80 px, gap 16 px, from x = 344.
- Colors: 1 green `#0cc281`, 2 purple `#7b61ff`, 3 amber `#f5a524`, 5 sky `#3aa0ff`, 6 pink `#e85d9e`, 7 teal `#0f9aa8`. Alone stays grey.
  Never use error red for a group.

## Scenes
- **intro** L0: board from frame 0; tiles 6 and 24 lift, `6 x 24 = perfect square`; on "how many pairs" a pill "how many pairs?". Don't show 144.
- **question**: L0 the card and choices arrive (all visible by ~8 s). L1 mark `(a, b)`, "positive integers". L2 mark `a < b <= 30`. L3 mark
  "ab a perfect square". L4 chips pulse as read.
- **asked**: L0 `36 = 6 x 6`. L1 `(2, 8)` with a tick, `(8, 2)` crossed. No product shown.
- **try1**: question card, choices, countdown.
- **sol1-leftover**: L0 small board, a few random pairs flicker by (no verdicts). L1 the leftover machine (number in, square block out, leftover stays).
  L2 `18 = 9 x 2`, leftover 2. L3 `12 = 4 x 3`, leftover 3; then `16 = 16 x 1`, leftover 1.
- **sol1-rule**: L0 blocks: square part x square part = square; the two leftovers stay. L1 `36 = 2 x 2 x 3 x 3`, arcs join the 2s and the 3s.
  L2 card "square product <=> equal leftovers". L3 tiles 6 and 24, each with a leftover chip 6, joined.
- **sol1-groups**: board tiles fly to the group rows as named: L0 row 1, L1 row 2, L2 row 3, L3 rows 5 and 6, L4 row 7,
  L5 the other 13 (10, 11, 13, 14, 15, 17, 19, 21, 22, 23, 26, 29, 30) go to the shelf, 10 pulses.
- **sol1-count**: L0 arrows from each green tile to the other four, `5 x 4 = 20`. L1 double arrows merge into 10 links, `20 / 2 = 10`
  (two rows, never a chained equation). L2 three links in each of rows 2 and 3, badges 3 and 3. L3 one link in rows 5, 6, 7, badges 1, 1, 1.
- **sol1-answer**: L0 `10 + 3 + 3 + 1 + 1 + 1 = ?`. L1 `= 19`, the strong beat. L2 chip C green.
- **sol2**: L0 empty group rows with only their leftover labels. L1 multipliers `x1 x4 x9 x16 ...` across the top, a wall marked 30.
  L2 row 3 fills 3, 12, 27; 48 hits the wall. L3 slot two of a row lights: `4 x leftover`. L4 `4 x 7 = 28` tick, `4 x 8 = 32` crossed.
  L5 labels 1 to 7, 4 crossed and sent to row 1. L6 pair badges 10, 3, 3, 1, 1, 1 beside rows 1, 2, 3, 5, 6, 7. L7 `= 19`. L8 chip "long list, 1 to 100".
- **traps**: L0 card B, row 3 crossed out, `19 - 3 = 16`. L1 card A, `10 + 1 + 1 + 1 + 1 + 1 = 15`. L2 rows 2 and 3 with all three links each.
  L3 card D. L4 loops on 1, 4, 9, 16, 25, `19 + 5 = 24`, `(4, 4)` crossed, `a < b`. L5 card E, a loop on every one of the 30 tiles, `a < b` crossed.
- **variant** and **try2**: board 4 x 10 (tiles 100 px, gap 16 px, from (380, 330)), no colors. Card: "How many pairs (a, b) of positive integers with
  a < b <= 40 have ab a perfect square?"
- **variant-answer**: L0 row 1 gains 36, `6 x 5 / 2 = 15`. L1 row 2 gains 32, `4 x 3 / 2 = 6`. L2 row 3 badge 3; rows 5, 6, 7 badges 1, 1, 1.
  L3 10 leaves the shelf and 40 joins it, badge 1. L4 `15 + 6 + 3 + 3 + 1 = ?` (the second 3 = the three pairs of rows 5, 6, 7; bracket them). L5 `= 28`.
- **recap**: L0 card "pull out the biggest square, match the leftovers". L1 `<SignOff text="Keep exploring!" />` from "Keep exploring".

## Traps in one line each
A 15: one pair per group after the first · B 16: leftover-three group missed (bank note) · D 24: five squares paired with themselves too ·
E 30: only a number with itself. A, D and E are "what you'd get if" stories, not bank notes.

## Thumb
Chip "AMC 10 Practice", hook **"Find Every Pair"** ("Pair" red). Figure: the 1 to 30 board, tiles 6 and 24 lifted and joined by "x".
No group colors, no 19, no choices. Title: "6 × 24 Is a Square. Who Else? | AMC 10 Number Theory" (bare puzzle with a number, no answer; it beat
"Pairs Up to 30 That Make a Square" because the concrete example raises the question by itself).

## As built
sol1-count uses cluster layouts (pentagon, two triangles, three pairs) instead of group rows; sol2 is a table (column = multiplier x1 x4 x9 x16 x25, no wall, label "past 30: stop", 48 crossed in the x16 column); variant-answer rows are 76 px tiles with badges at x 890; board y: question 380, asked/leftover 150, groups 560, variant 350. Trap B fades its tiles (no strike); trap E shows `(1,1), ..., (30,30)` crossed and `a < b` standing.
