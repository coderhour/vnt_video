# Builder brief: 2026-12-25-outer-pair-inner-pair

Question `amc_practice_amc10_mixed_template:c4-072` (AMC 10, level 4). Prompt:
> How many sets {a, b, c, d} of four different integers from 1 to 20, with a < b < c < d, satisfy a + d = b + c?

Choices: (A) 285 (B) 525 (C) 570 (D) 1050 (E) 1140. Answer **B, 525**. Variant: 1 to 11 → **70**. `verify.py` asserts every number below.
Core trick: outer pair and inner pair have the same sum, so group pairs by sum and choose 2 (or match the two end gaps).
Hook pattern: **which is bigger / guess first** (sum 20 or sum 21?). It pays off at sol1-count L3 (21 has 10 pairs, 20 has 9).
Sign-off: "You have got this!". No duplicate found (nearest: `2026-12-24-four-equal-gaps`, a graph question, different trick).
Line refs L0, L1… are 0-based, as in narration.json. `caption_digits` + the `captions` map are on: keep both.

## Title + thumb hook pairs
1. **"Two Pairs, Same Sum, 1 to 20 | AMC 10 Counting" + "Think It's 570?"** (chosen)
2. "Outer Pair = Inner Pair: How Many? | AMC 10 Counting" + "1 to 20"
3. "20 or 21: Which Sum Wins? | AMC 10 Counting" + "Guess First"
4. "a + d = b + c: How Many Sets? | AMC 10 Counting" + "Not 570!"
5. "Four Numbers, One Balance | AMC 10 Counting" + "Same Sum?"

Pair 1 beats the runner-up (4): it says the puzzle without letters, so it reads at a glance in a feed, and the thumb adds the trap.

## Visual language
- Letters: the voice says smallest / largest / middle two / first … fourth; the screen shows a, b, c, d with those words beside them in `asked`.
- Colours everywhere: outer pair (a, d) = green `#0cc281`; inner pair (b, c) = purple `#7b61ff`. Good `#21c45d`, bad `#ef4343`.
- **Number strip**: 20 tiles numbered 1–20 in one row. Tile n has its center at x = 960 + (n − 10.5) × 84 (so 162 … 1758), size 76 × 76, digits 48 px, y = 560.
  A pair = an arc ABOVE the strip joining its two tiles, sum on a pill at the arc's top. For a set: outer arc high, inner arc low, both centered on the same vertical line (they always are when the sums match).
- Maths ≥ 48 px, everything above y ≈ 860, captions 2 lines. Change sets by a crossfade or tile-to-tile steps, never a tween through non-integer spots.

## Scenes
**intro** (L0–L1): strip on screen from frame 0, with two big pills above, "sum 20" and "sum 21", same size, and "?" under each. L1: "two different numbers, 1 to 20", both "?" pulse equally. No counts, no pairs listed.

**question** (L0–L2): full question card from L0, in the bank's words (prompt above, KaTeX). L0 marks "four different integers from 1 to 20" and `a < b < c < d`. L1 marks `a + d = b + c` and "How many sets". L2: the choice row (`Choices`), each lit as it is read, none favoured. Strip small under the card.

**asked** (L0–L3): L0 four slots a, b, c, d; the name line. L1 outer arc a–d (green, "outer pair") and inner arc b–c (purple, "inner pair"), `a + d = b + c`.
L2 strip marks 1, 4, 6, 9; `1 + 9 = 10`, `4 + 6 = 10`, green ✓. L3 crossfade to 1, 2, 3, 5; `1 + 5 = 6`, `2 + 3 = 5`, red ✗.

**try1** (pause, hold 5): question card and choices visible, `<Countdown seconds={5}>`.

**sol1-flip**
- L0: a cloud of small blank four-number cards, crossfading to a few two-number cards. (4845 sets is not spoken, so don't show it.)
- L1: strip with arcs 2–8 and 3–7, `2 + 8 = 10`, `3 + 7 = 10`.
- L2: ghost card "2 + ? = 10" twice; both "?" become 8; "same pair" stamp in red.
- L3: back to 2, 3, 7, 8 on the strip. The 2 pulses, its arc to 8 draws again.
- L4: 2–8 turns green "outer pair", 3–7 purple "inner pair". Plan pill: "1. count the pairs for each sum  2. choose two".

**sol1-count**: table on the right (x 1180→1800) with rows "sum → pairs"; the pair list for the current sum on the left.
- L0: sum 3: `1 + 2` → 1. Sum 4: `1 + 3` → 1, then `2 + 2` struck red ("repeats 2").
- L1: sum 5: `1 + 4, 2 + 3` → 2. Sum 6: `1 + 5, 2 + 4` → 2. Bracket the counts 1, 1 and 2, 2.
- L2: rows scroll on in brackets (3, 3 … 9, 9), ending at 19 → 9 and 20 → 9. Left: `1 + 19, 2 + 18, …, 9 + 11`, and `10 + 10` struck red.
- L3: sum 21: nested arcs on the strip 1–20, 2–19, …, 10–11, drawn one by one with a counter to 10. Row 21 → **10**. The intro's "sum 21" pill gets a small crown.

**sol1-mirror**: L0 two strips, 1–20 above and its mirror (20 … 1) below, `n → 21 − n`. L1 link 1 ↔ 20 and 2 ↔ 19; example pair 1 + 2 = 3 becomes 20 + 19 = 39.
L2 the table folds: `20 ↔ 22` (9 pairs each), then `3 ↔ 39` (1 pair each); 21 sits alone in the middle. Small note `s → 42 − s`.

**sol1-choose**: L0 nine pair-cards (the nine for sum 20), one picked, then one of the remaining eight: `9 × 8 = 72`. L1 the two picks swap order, "same set", `72 ÷ 2 = 36`.
L2 column "pairs → sets": 1 → 0, 2 → 1, 3 → 3, 4 → 6. L3 the column continues as spoken: 5 → 10, 6 → 15, 7 → 21, 8 → 28, 9 → 36, then `1 + 3 + 6 + 10 + 15 + 21 + 28 + 36 = 120`.

**sol1-answer**: three blocks left to right: "sums 3–20", "sum 21", "sums 22–39".
L0 left block `2 × 120 = 240`, then right block `240`. L1 middle block `10 × 9 ÷ 2 = 45`. L2 `240 + 240 + 45 =` with an empty slot. L3 `525` reveal (`Answer`, chime at the END of the line), choice B green.

**sol2-gaps** (set 1, 4, 6, 9 on the strip)
- L0: 3 hop arrows under the strip from 1 to 4, then 3 from 6 to 9; "gap 3" on each.
- L1: outer arc 1–9 fades to inner arc 4–6: the left end hops up 1 → 4, `+3`.
- L2: the right end hops down 9 → 6, `−3`. Then `b − a = d − c`.

**sol2-cut** (use the set **4, 7, 12, 15**, gap 3; `4 + 15 = 7 + 12 = 19`)
- L0: strip with 4, 7, 12, 15 marked; both end gaps labeled 3.
- L1: tiles 5, 6, 7 lift out, then tiles 13, 14, 15. (They include b = 7 and d = 15: colour those two purple / green as they leave.)
- L2: `20 − 3 − 3 = 14`. The strip closes up to 14 tiles, relabeled as blank tiles; the two marked ones stand at places 4 and 9 of 14.
- L3: reverse it: mark two other blank tiles (places 2 and 6), 3 tiles slide in after each, the strip is 20 long again and the set reads 2, 5, 9, 12 (`2 + 12 = 5 + 9 = 14`).
- L4: `14 × 13 ÷ 2 = 91`.

**sol2-add**: table with 9 columns, gap 1 … 9, row "tiles left" 18, 16, 14, 12, 10, 8, 6, 4, 2 (only 18, 16 and 2 light up on L0). L1 row "sets": 153, 120, 91, 66, 45, 28, 15, 6, 1, each as spoken.
L2 `153 + 120 + 91 + 66 + 45 + 28 + 15 + 6 + 1 = 525` ✓ (split over two rows if wider than x = 1880). L3 tip card "Pick this when equal sums turn into equal gaps."

**traps** (one red card per wrong choice)
- L0 A 285: `240 + 45 = 285`, the "sums 22–39" block missing in a dashed red outline.
- L1 C 570: `2 × 285 = 570`, the 45 block shown twice, one struck red: `570 − 45 = 525`.
- L2 D 1050: `2 × 525 = 1050`, one set with its two pairs swapped, "same set".
- L3 E 1140: "pick any 3 numbers: 1140 ways", then `d = b + c − a`. L4: 1, 19, 20 on the strip, `19 + 20 − 1 = 38`, 38 far off the strip's end in red ✗.

**variant**: card "How many sets {a, b, c, d} of four different integers from 1 to 11, with a < b < c < d, satisfy a + d = b + c?" L0 marks "1 to 11"; L1 marks `a + d = b + c`.
**try2** (pause, hold 5): card visible, `<Countdown seconds={5}>`. No sums table yet.

**variant-answer**: table of sums 3–21 with pair counts, strip of 11 tiles.
- L0: sums 3–10 → 1, 1, 2, 2, 3, 3, 4, 4.
- L1: sums 11, 12, 13 light in one amber band, 5 each: `1 + 10 … 5 + 6`, `1 + 11 … 5 + 7`, `2 + 11 … 6 + 7`.
- L2: `2 × (1 + 3 + 6) = 20` for sums 3–10; the mirror block (sums 14–21) shows `20`.
- L3: `5 × 4 ÷ 2 = 10`, `3 × 10 = 30`. L4: `20 + 20 + 30 =` with an empty slot. L5: `70` reveal + chime at the end of the line.

**recap**: L0 two arcs with one shared sum pill, "group by sum → choose 2". L1 the two end gaps, "equal sums → equal gaps". L2 `<SignOff start={at(scene, 2, 0.1)} text="You have got this!" />`.

## Global rules
- 525 only in the choice row before sol1-answer L3; do not tint or enlarge B before then. 285, 570, 1050, 1140 only in the choice row and traps.
- No pair counts for sums 20 or 21 before sol1-count (L2 and L3): the intro asks the viewer to guess.
- 70, and the fact that three sums tie at 5 pairs, never show before variant-answer.
- Never draw a pair with a repeated number (2 + 2, 10 + 10) as valid: always red and struck.
- Never draw a set whose two arcs have different centers, except the failing example 1, 2, 3, 5.

## Thumb (`<slug>-thumb`, `ThumbFrame`)
Chip "AMC 10 Practice", hook **"Think It's 570?"** at 96 px (lines "Think", "It's", "570?"), 570 in red `#ef4343`.
Figure: four big tiles 1, 4, 6, 9 in a row, a high green arc 1–9 and a low purple arc 4–6 above them, with "=" between the arcs' tops. No sum value, never 525, no choice row, no captions.
