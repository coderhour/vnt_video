# Build brief: 2026-12-24-replace-the-21
AMC 8-style, `amc_practice_amc8_mixed_template:c1-193` (level 5). Answer **17** (choice D, index 3; x = 6 or 11). Variant (2, 8, 10, 16, 24 with
the 24 replaced) answer **27** (4 + 9 + 14). Parent (scenes to copy): `2026-11-29-mean-meets-median` (1, 5, 11, 11, x). TWIN, app only.
Prompt (verbatim): "The list \(1, 4, 7, 12, 21\) has five numbers. The \(21\) is replaced by a positive whole number \(x\), and then the
mean of the new list equals its median. What is the sum of all possible values of \(x\)?" Choices A–E: 6, 11, 13, 17, 21. No bank figure.
`narration.json` + `verify.py` are the contract. L = line, 1-based in its scene. x is always `#7b61ff`.
**Careful, roles are swapped from the parent:** here 7 is a LIST value and 11 is a SOLUTION. Re-check every copied number and dot.

## Visuals (parent's): number line, sorted strip of 5 tiles, equation rows, seesaw
Number line before the pause: 0 to 22, dots 1, 4, 7, 12, 21 (positions are given values, so true scale is fine). When the 21 is replaced, its
dot leaves and a purple "?" x tile floats ABOVE the line, never on it. After the pause: 0–14, and down to −5 for sol1-four.
Tick numbers ONLY under the list's own dots (question and variant): a full 0, 1, 2… scale would print 6, 11, 13, 17 (or 4, 9, 14) early.

## Not on screen before
- Pre-pause: 24, any total or mean, −4, x on the line, "4 / x / 7" as middles, 6 / 11 / 13 / 17 outside the choice row. Don't mark the old
  list's median or mean either.
- `sol1-sum` L1: 6 and 11 as two green pills with "+". L2: `= 17`, ✓ on D. `variant-answer`: 4 on L2, 9 on L3, 14 on L4, 27 only on L6.
- Variant and try2 cards: question only. Shown == said.

## Scenes (parent scene → change)
- **intro**: the 5 dots from frame 0; on "Swap" the 21 dot lifts off and turns into the "?" tile.
- **question**: L1 card + choice row (up by ~8 s). L2 highlight the list. L3 highlight "21 is replaced by a positive whole number x" (tile 21 flips to x)
  and "mean … equals its median". L4 highlight "sum of all possible values". L5 chips pulse.
- **asked, try1**: as the parent.
- **sol1-setup**: L1 21 crossed out, row `1 + 4 + 7 + 12 = 24`. L2 `total = 24 + x`, `mean = (24 + x)/5` (`\dfrac`). L3 sorted strip: x tile slides in at
  the left → 4 is in the middle (pill **4**); x at the right → 7 is in the middle (pill **7**). L4 x between them → pill ***x***. L5 plan card "mean = each middle → sort and check" (x itself is not always the middle).
- **sol1-four** (parent's sol1-five): L1 `total = 5 × 4 = 20`. L2 `24 + x = 20 → x = −4`, dot at −4, red tag "x must be positive", pill 4 red.
- **sol1-x**: L1 `total = 5x`. L2 `24 + x = 5x`, `24 = 4x`, `x = 6`. L3 strip `1, 4, 6, 7, 12`, 6 purple in the middle, pill green.
- **sol1-seven** (parent's sol1-eleven): L1 `5 × 7 = 35`. L2 `24 + x = 35`, `x = 11`. L3 strip `1, 4, 7, 11, 12` (11 purple, 7 marked middle), `35/5 = 7`.
- **sol1-sum**: L2 `= 17`, D green ✓, strong beat, chime at line end.
- **sol2** (seesaw, 9 lines): L1–L2 as the parent. L3 pivot at 7: red brackets 1→7 "6", 4→7 "3", `6 + 3 = 9` below. L4 green bracket 7→12 "5", then
  7→11 "4" where x lands: beam level, "Same answer". L5 pivot at x. L6 `x = 24/4 = 6`. L7 pivot at 4: green 4→7 "3", 4→12 "8", `3 + 8 = 11`
  above. L8 red 1→4 "3", then red "8 below" to −4 (beam extended left), tag "not positive". L9 "When to use it" pill.
- **traps** (parent's red cards):
  - L1 A 6 = only the middle-x case; B 11 = only the middle-7 case.
  - L2–L3 C 13: `6 + 11 − 4 = 13`, negative 4 kept; tag "x must be positive".
  - L4–L5 E 21: `6 + 11 + 4 = 21`, minus sign lost; L5 strip `1, 4, 4, 7, 12`: `28/5 > 5` vs middle 4, "no match".
  (The parent's "not sorted" card doesn't exist here.)
- **variant** / **try2**: number line 0–25 with dots 2, 8, 10, 16, 24; the 24 lifts off into the "?" tile. L2 pill "Sum of all possible x?". Countdown 5.
- **variant-answer** (pills 8, x, 10): L1 `2 + 8 + 10 + 16 = 36`. L2 `total = 40 → x = 4` ✓ "below 8". L3 `36/4 = 9` ✓ "between 8 and 10". L4
  `total = 50 → x = 14` ✓ "above 10". L5 "All 3 cases work!", `4 + 9 + 14`. L6 `= 27` green, chime at line end.
- **recap**: as the parent, but L2 strip "solve → sort, check the middle → keep the positive ones". SignOff text "Happy balancing!".

## Thumb
Chip "AMC 8 Practice", hook **"What Can It Be?"** Figure: five big tiles 1, 4, 7, 12 and a crossed-out 21 with a purple "?" tile dropping onto it. The
unsorted "?" stays in the 21's place (no landing spot). No 6, 11, 17 or 24, no choice row. The parent's thumb figure has other dots: redraw.
Title pick: "Replace the 21 So Mean = Median | AMC 8 Mean and Median" (the problem's number + search words).
