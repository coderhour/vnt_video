# Build brief: 2026-12-24-three-left-not-by-nine
AMC 8-style, `amc_practice_amc8_number_theory_template:c1-587` (Level 4). Answer **56** (index 2, choice C). Variant answer **14**.
Nearest video: 2026-11-18-same-remainder-5-7-9 (NEAR: also "same leftover" packing, but this one counts, then removes; no scene reused).

Prompt (verbatim): "How many whole numbers from \(1\) to \(1000\) leave a remainder of \(3\) when divided by \(4\) and when divided by \(6\), but do not leave a remainder of \(3\) when divided by \(9\)?"
Choices: 28, 55, 56, 83, 84.

## Global rules
- `narration.json` + `verify.py` are the contract; line numbers are 1-based within each scene. `caption_digits` on; several `captions` overrides.
- Shown == said. Lists always carry "…" where they are cut; nothing is drawn as a to-scale number line.
- Prompt card + five neutral chips from question L1; chips stay neutral until sol1-answer L2.
- try1 / try2: 5 s countdown; prompt stays visible.

## Shared visual
Cookies packed in boxes: boxes of 4 green #0cc281, of 6 purple #7b61ff, of 9 amber; leftover cookies sit outside the boxes. Then number tiles in a list; removed tiles turn red and drop.

## Scenes
- intro: three box sizes "4", "6", "9"; leftovers "3 ✓", "3 ✓", "3 ✗"; a "?" pile.
- question: prompt card; L2 range, L3 the two "remainder 3" rules, L4 the "not 3" rule in red; L5 chips.
- asked: 15 cookies. L1 3 boxes of 4 + 3, then 2 boxes of 6 + 3. L2 1 box of 9 + 6, tile 15 gets a tick.
- sol1-twelve: L2 the 3 loose cookies slide away; L3 multiples of 4 and 6 meet at 12; L4 tiles 3, 15, 27, … with "+ 12" hops; L5 tile 3 with empty boxes, "0 packs, 3 left".
- sol1-count: L1 `83 × 12 = 996`, `996 + 3 = 999`; L2 row "0, 1, 2, … , 83 twelves", counter 84.
- sol1-nine: L1 rule "÷ 9 leaves 3" in red; L2–L3 multiples of 12 and 9 meet at 36; L4 red tiles 3, 39, 75, …; L5 `3 + 27 × 36 = 975`; L6 "27 jumps + 1 = 28".
- sol1-answer: L1 `84 − 28 =`; L2 **56**, chip C green, chime at the end.
- sol2-groups: rows of three tiles. L1 3 | 15 | 27. L2 remainders 3, 6, 0 under them, tile 3 drops. L3 second row 39 | 51 | 63 and third row, same remainders, "+ 36" between rows.
- sol2-answer: L1 "28 groups × 2"; L2 **56**; L3 tip card.
- traps (red cards, matching chip lit):
  - 28: counts the removed tiles (L1)
  - 84: whole list, nine forgotten (L2)
  - 83: nine forgotten and jumps counted instead of numbers (L3–L4: fence picture, 83 jumps between 84 tiles, "…" in the middle)
  - 55: `83 − 28` (L5)
- variant: card, boxes 6, 8 and 9, leftover 5, range 1 to 500.
- variant-answer: L1 5, 29, 53, …; L2 485, "20 jumps, 21 numbers"; L3 red 5, 77, …, 437, "72"; L4 `21 − 7 =`; L5 **14**.
- recap: L1 list with every third tile dropped; L2 cookies minus leftovers; L3 SignOff "Share the leftovers!".

## Not on screen early
- 12, 36, the tile list, or the tile 3 with "0 packs" before sol1. 56 (outside the chips) before sol1-answer L2. 14 before variant-answer L5.

## Thumb
Hook "Who Leaves 3?". Figure: boxes of 4, 6 and 9 with leftover cookies "3", "3" and a red crossed "3". No list, no 12 or 36.
