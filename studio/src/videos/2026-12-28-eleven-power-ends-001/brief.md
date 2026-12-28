# Build brief: 2026-12-28-eleven-power-ends-001

Question `amc_practice_amc10_mixed_template:c2-009` (AMC 10, level 4). Answer **C = 50** (index 2, verified). Variant (41^k) answer **25**.
Parent: `2026-12-21-thirteen-power-ends-001` (13^n, answer 100). `narration.json` and `verify.py` are the contract. Lines are 0-indexed
(L0 = first line of a scene). 1920x1080, stage above y ~ 860, maths >= 48 px, badge "AMC 10-style · Level 4", both pauses `Countdown seconds={5}`
with the question card visible, chime at the END of each reveal line. The bank has no figure; app only (`"mp4": "pending"`), no mp4.

Prompt (verbatim): "What is the smallest positive integer \(k\) for which \(11^k-1\) is divisible by \(1000\)?"
Choices: A \(10\), B \(25\), C \(50\), D \(100\), E \(250\).

## What differs from the parent (check for leftovers)
- Base 11, not 13; letter **k**, not n; answer **C = 50**, not D = 100; the prompt says "11^k - 1 is divisible by 1000", so `asked` has one more line.
- Solution 1 has no last-digit wheel: the ones digit is always 1. Two digits: +10 per single power (10 powers). Three digits: **+600** per 10 powers.
- Solution 2: k must be even (loop 2); the loop for 5 is 1, for 25 is 5, for 125 is **25**; lcm(2, 25) = 50. The 125 chain 51, 101, 26, 76, 1 is the
  parent's, but each jump is 5 powers here, not 20.
- Traps are new. The parent's variant IS this question, so the variant here is powers of 41 (25, odd: 41 leaves 1 when divided by 8).
- No powers of 13, no x61 or x561 jumps, no letter n, no loops of 4, 20 or 100 anywhere.

## Visual language
Parent's digit odometer: monospace digit tiles (last three digits, unused leading tiles greyed) and jump arrows labelled "+10", "+600".
Dropped carries are shown in grey and fall off. Chains reveal one value per spoken number, never a tween through values.

## Not on screen too early
- 50 / "C" as the answer: not before sol1-three L8 (`5 x 10 = 50`), tick on C only in sol1-answer. 601 not before sol1-three L2 (inside 2601).
- "Loop 25" not before sol2-125 L6; `lcm(2, 25) = 50` only in sol2-lcm L0. No works / fails mark on any choice before traps (C excepted).
- Variant: 201 not before variant-answer L3, 25 as its answer not before L6.

## Scenes
- **intro** L0: from frame 0 `11^1 = 11`, `11^2 = 121`, `11^3 = 1331`, last digit 1 green in each; on "FIRST" slides in `11^? = ...001` (tiles 0 0 1).
- **question**: L0 name line. L1-L2 full question card. L3 choice row, each chip highlighted as read.
- **asked**: L0 `11^k - 1 = ...000`. L1 `+1` arrow to `11^k = ...001`. L2 underline FIRST / "smallest k".
- **try1**: countdown, question card and choices.
- **sol1-two**: L0 three empty tiles, the ones tile lit. L1 `...1 x 11 = ...1`, ones tile locks green. L2 `x 11 = x 10 + x 1`. L3 `21 x 10 = 210`, last two digits
  "10" boxed. L4 "+10" arrow on the two tiles. L5 cells for k = 1 to 10: 11, 21, 31 one per spoken number, 41 to 81 greyed and quick on "and so on",
  91, then `101 -> 01` green. L6 bracket under the cells "10 powers", tag "01 <=> k = 10, 20, 30, ..." (stop at 30, then dots: never print 50).
- **sol1-three**: L0 `11^10 = ...?01`, third tile "?". L1 `11^5 = 161051` (small grey above: 11, 121, 1331, 14641). L2 `051 x 051 = 2601`. L3 `11^10 = ...601`, the 6 tile
  red. L4 `601 = 600 + 1`. L5 `21 x 600 = 12600`, "600" boxed. L6 "+600" arrow. L7 under k = 10, 20, 30, 40 and a last cell labelled "?":
  601, 201, 801, 401, 001 (1201, 1401, 1001 with the thousands digit greyed); 001 green. L8 `5 x 10 = 50`, the "?" label becomes 50.
- **sol1-answer**: badge "k = 50 (C)", chip C highlighted.
- **sol2-split**: L0 `1000 = 8 x 125`, two boxes (left 8, right 125). L1 `11^k - 1` with arrows to both, "no common factor". L2 in the 8 box: `11 -> 3`,
  `3 x 3 = 9 -> 1` (remainders). L3 row 3, 1, 3, 1 under k = 1 to 4, the 1s green, tag "k even".
- **sol2-125**: right box. L0 `125 = 5 x 5 x 5`, ladder 5 / 25 / 125. L1 rung 5: remainders 1, 1, 1, ... tick. L2 rung 25: `11 = 10 + 1`, "+10 per power"
  (reason, small: every power leaves 1 when divided by 5). L3 11, 21, `31 -> 6`, 16, `26 -> 1`, "loop 5". L4 `161051 = 161 x 1000 + 51`, 1000 tagged
  "multiple of 125", remainder 51. L5 "+50 per 5 powers". L6 under k = 5, 10, 15, 20, 25: 51, 101, `151 -> 26`, 76, `126 -> 1`; "loop 25".
- **sol2-lcm**: L0 "even" and "multiple of 25" boxes meet: `lcm(2, 25) = 50`. L1 tip card "one part easy -> split, then LCM".
- **traps** (red X on the idea, never on a true equation): L0 card 10 `11^10 = ...601`. L1 card 25: `125: tick`, 8 box empty with "?".
  L2 8 box: "odd -> remainder 3", `11^25 = ...251`. L3 cards 100 and 250: amber "works, `...001`", `250 = 2 x 125`. L4 `100 = 2 x 50`, `250 = 5 x 50`, "not the smallest".
- **variant**: card "Smallest positive k with 41^k ending in 001?" (no choices). **try2**: countdown, same card.
- **variant-answer**: L0 ones tile 1 green. L1 `41 = 40 + 1`, "+40". L2 k = 1 to 5: 41, 81, `121 -> 21`, 61, `101 -> 01`. L3 last three digits 041, 681, 921, 761, **201**
  (41^5 = 115856201). L4 "+200 per 5 powers". L5 201, 401, 601, 801, `1001 -> 001`; label the cells "1 x 5, 2 x 5, ..." with the last one left "?".
  L6 `5 x 5 = 25`, badge "k = 25". L7 8 box: `41 = 5 x 8 + 1`, tag "every k works".
- **recap**: L0 boxes "loop for 8: 2" and "loop for 125: 25". L1 `lcm(2, 25) = 50`. L2 `<SignOff text="Happy solving!" />`.

## Traps in one line each
A 10: only two digits right (601) · B 25: 125 alone, forgets 8 (251) · D 100: works, not smallest · E 250: 2 x 125, works, not smallest.

## Thumb
Chip "AMC 10 Practice", hook **"Find the First"** ("First" red; no key word shared with the title). Figure: big `11^?` over three tiles `0 0 1`.
No 601, no 50, no choice row.

## As built
Scenes follow the plan above. Differences: `asked` also shows the choice row; sol1-two / sol1-three / variant-answer keep one tile row (y 130) and one swapping formula slot (y 270) above the chain;
the 10-cell chain in sol1-two has no jump arrows (a single "each power: +10" tag), its last cell carries "101 → 01"; `5 x 5 = 25` in variant-answer is keyed to "five steps"; chimes at the end of sol1-answer L0 and variant-answer L6.
