# Build brief: 2026-12-14-pairs-product-six

AMC 8-style explainer, question `amc_practice_amc8_mock_test_template:c2-364` (difficulty 5). Answer **17/45**
(choice C, index 2). Variant (same 1–10, product a multiple of **10**) answer **13/45**.
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on, fraction/equation lines have `captions` overrides. Line numbers below are
1-based within each scene (`at()` is 0-indexed). Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

Near-twin check: no video of this problem exists (checked titles + narration for "multiple of six"/"product"/"chosen at
random"). Hinted `2026-12-01-divisor-pairs-720` is a different problem (not a divisor video). Same TOPIC as
`2026-12-14-sam-says-red` (probability by counting pairs, same batch): keep visuals different (number tiles, not marbles)
and space the publishes.

Bank prompt (verbatim on the question card): "Two different whole numbers are chosen at random from \(1\) to \(10\). What
is the probability that their product is a multiple of \(6\)?"
Choices (in this order): A \(\dfrac{1}{5}\), B \(\dfrac{1}{3}\), C \(\dfrac{17}{45}\), D \(\dfrac{2}{5}\), E \(\dfrac{1}{2}\).

Hook pattern: **trap-first** (the bank's trap is A = 1/5, two away from the answer C, so it narrows nothing next to it).
Character: **Zane** (no pronoun used in the narration).

## No figure / scale
The bank has no SVG. Visuals = a row of ten number tiles 1–10, pair chips, a 10×10-free "pair list", and equation rows.
Nothing is a length, so there is no off-scale concern. All ten tiles are the SAME size and evenly spaced; before the pause
never colour tiles by "even" / "multiple of 3" (that's the method) and never show any good-pair count.

## Global rules
- Never show 17, 17/45, a ✓ on chip C, "8 more", or the 3/9 × 2/4/8/10 grid before sol1-nosix. 17/45 first appears on
  sol1-answer L1's "9 + 8 = 17" row and the big reveal on sol1-answer L2 (chime at END of L2).
- Never show 45 (pair total) before sol1-total L2 (the choice chip 17/45 is fine: it's a choice).
- Never show the variant's 13, 13/45, "4 pairs" before variant-answer; variant/try2 cards show only the variant question.
- Shown == said: the numbers listed per line are the NEW numbers for that line; nothing else new appears.
- Math ≥ 48 px, KaTeX rows ≥ 56 px, use `\dfrac` (never `\tfrac`), longest row ends before x ≈ 1880. One equation per row,
  never chained (`10 × 9 = 90` and `90 ÷ 2 = 45` are two rows).
- Trap cards red `#ef4343`; good pairs / correct values green `#21c45d`. Factor-2 bringers = purple `#7b61ff`,
  factor-3 bringers = teal `#0cc281`, the 6 tile (brings both) = half purple / half teal (split diagonally).
- Choice row: chips labelled A–E with values (letters are fine here: the problem has no letter variables).

## Shared visual: the number strip
Ten rounded tiles `1 … 10`, ~120 px wide, 16 px gap, centred, y ≈ 160 in solution scenes (scale 0.8). A "picked pair" is
shown by lifting two tiles and joining them with a small `×` bridge and the product under it.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the number strip big (scale 1), centred, y ≈ 380. The 6 tile glows; a fan of 9 thin lines from 6 to the other
tiles; a name tag "Zane" with a speech bubble "\(\dfrac{1}{5}\)?" (red-ish outline, not a strike). On "Agree?" a
"Agree?" pill pops. Numbers: 6, 1/5 (plus the strip's 1–10 which are part of the figure).

### question, 5 lines
Strip slides up to y ≈ 140 (scale 0.7). The full prompt card appears on L1 ("Hi, I'm Vantee.") AND the A–E choice row
under it at the same moment, so the full question + choices are on screen by ~5–8 s.
- L2: highlight "two different whole numbers" and "from 1 to 10". L3: highlight "product is a multiple of 6".
- L4: chips A, B, C pulse as read. L5: chips D, E pulse.

### asked, 3 lines
"What we know" panel, three rows.
- L1: `6 = 2 × 3` with "needs a 2 AND a 3". Numbers: 6, 2, 3.
- L2: two blank "?" tiles lifted as the same tile twice, red ✗ "same number twice" (no digits: the line says none).
- L3: pair chip `{3, 4}` = `{4, 3}` with a "same pair" tag. Numbers: 3, 4.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, question card + choice row visible, calm.

### sol1-total (chapter "Solution 1: pairs with a six, then without"), 2 lines
- L1: two slots "1st" / "2nd" with `10` and `9` under them. Numbers: 10, 9.
- L2: rows `10 × 9 = 90`, then pair chips `{3, 4}` and `(4, 3)` with "counted twice", then row `90 ÷ 2 = 45 pairs`.
  A "45 pairs" pill parks at top right for the rest of Solution 1. Numbers: 90, 2, 45 (3, 4 already said in asked: OK to
  reuse as the example; if you prefer, use blank tiles).

### sol1-six, 2 lines
- L1: "Case 1" header; 6 tile lifts. Row `6 × n` "always a multiple of 6". Numbers: 1, 6.
- L2: the 6 joins each of the 9 other tiles in turn (one `Slide` stepping tile to tile, ghosts left, ×n counter 1→9). Green
  pill "9 good pairs". Numbers: 9.

### sol1-nosix, 5 lines
"Case 2: no 6" header; the 6 tile greys out.
- L1: colour the strip's factor bringers now: 3, 9 teal (a "3" badge), 2, 4, 8, 10 purple (a "2" badge), 6 split.
  Small note "only 6 has both". Numbers: 2, 3, 6, 1, 10.
- L2: column "brings the 3": tiles 3, 9. L3: row "brings the 2": tiles 2, 4, 8, 10. These form a 2 × 4 grid
  (rows 3, 9; columns 2, 4, 8, 10); cells empty for now.
- L4: fill the 8 cells one by one with green ✓ marks only (NOT the products: they're unsaid). Row `2 × 4 = 8`.
  Numbers: 2, 4, 8.
- L5: pair `{3, 9}` → `3 × 9 = 27` with red "odd ✗". Numbers: 3, 9, 27.

### sol1-answer, 2 lines
- L1: rows `9 + 8 = 17` and `\dfrac{17}{45}` building (the 45 pill flies in as the denominator). Numbers: 9, 8, 17, 45.
- L2: big `\dfrac{17}{45}`, chip C turns green with ✓ (the one strong motion beat). Chime at the END of L2.

### sol2 (chapter "Solution 2: count the bad pairs"), 9 lines
Two overlapping rounded "piles" (Venn style, left = "no factor 3", right = "no factor 2"), below the strip.
- L1: title "Count the FAIL pairs, then subtract". No numbers.
- L2: the two pile labels appear. Numbers: 3, 2.
- L3: strip tiles 3, 6, 9 fade; the 7 left (1, 2, 4, 5, 7, 8, 10) drop into the left pile. Numbers: 3, 6, 9, 7.
- L4: row `(7 × 6) ÷ 2 = 21 pairs` under the left pile. Numbers: 7, 6, 2, 21.
- L5: the odd tiles 1, 3, 5, 7, 9 drop into the right pile; row `(5 × 4) ÷ 2 = 10 pairs`. Numbers: 2, 1, 3, 5, 7, 9, 4, 10.
- L6: overlap lens glows; tiles 1, 5, 7 sit in it; pair chips {1, 5}, {1, 7}, {5, 7} → "3 pairs". Numbers: 1, 5, 7, 3.
- L7: row `21 + 10 − 3 = 28 bad`. Numbers: 21, 10, 3, 28.
- L8: row `45 − 28 = 17 good` with a green "same answer" badge. Numbers: 45, 28, 17.
- L9: "When to use it" pill: "good cases messy, bad cases easy to list". No numbers.

### traps (chapter "Common traps"), 7 lines
One red trap card per wrong choice, headed by its chip (A / B / D / E); voiced card full opacity, others dimmed.
- L1–L2 (A, 1/5): `\dfrac{9}{45} = \dfrac{1}{5}` "only pairs with a 6". L2: tiles 3 and 8 lift, `3 × 8 = 24` green,
  "no 6!" tag. Numbers L1: 1/5, 9, 45, 6. L2: 3, 8, 24, 6.
- L3–L4 (B, 1/3): a 3 × 5 grid (rows 3, 6, 9; columns 2, 4, 6, 8, 10) with row `3 × 5 = 15`; `\dfrac{15}{45} = \dfrac{1}{3}`.
  L4: the (6, 6) cell struck red "same number"; then three green extra chips {6, 1}, {6, 5}, {6, 7} "missed"; row
  `15 − 1 + 3 = 17`. (The grid has no other double count: verified.) Numbers L3: 1/3, 15, 3, 5. L4: 6, 1, 5, 7, 15, 3, 17.
- L5–L6 (D, 2/5): the 6 tile with 10 lines including a loop back to itself; rows `10 + 8 = 18` and
  `\dfrac{18}{45} = \dfrac{2}{5}`. L6: the self-loop struck red; "9 pairs". Numbers L5: 2/5, 18, 6, 10 (show the "+ 8" from Solution 1's case 2 as a small grey chip "+ 8 (case 2)"). L6: 6, 9.
- L7 (E, 1/2): rows `\dfrac{1}{2} of 45` and `45 ÷ 2 = 22½` (½ glyph ≥ 48 px) with a red "half a pair?" tag.
  Numbers: 1/2, 22½, 45.

### variant (chapter "Your turn: a multiple of ten"), 2 lines
Number strip big again; card: "Two different whole numbers from 1 to 10. Probability their product is a multiple of 10?"
L1 highlights "1 to 10"; L2 highlights "multiple of 10". No choices, no hints, no colours on tiles.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "Multiple of ten: the answer"), 5 lines
Colours for this part: factor-5 bringer = orange `#f59e0b`, factor-2 bringers purple, 10 split orange/purple.
- L1: 10 tile lifts, slides to each of 9 others (×n counter), "9 pairs". Numbers: 1, 10, 9.
- L2: 1 × 4 grid: row "5", columns 2, 4, 6, 8, ✓ marks; "4 pairs". Numbers: 2, 5, 4, 6, 8.
- L3: `5 × 3 = 15` red "odd ✗". Numbers: 5, 3, 15.
- L4: row `9 + 4 = 13`, fraction building with 45. Numbers: 9, 4, 13, 45.
- L5: big `\dfrac{13}{45}` green badge, chime at END of line.

### recap (chapter "Recap"), 3 lines
- L1: card "Multiple of 6 = needs a 2 AND a 3 → sort pairs by who brings each". Numbers: 6, 2, 3.
- L2: card "Count each pair once: no repeats, no self-pairs". No numbers.
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Bye for now!" />`.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px, the trap in red: **"Zane Says 1/5?"** (no word shared with the title). Figure: the
1–10 tile strip big, two tiles (3 and 8) lifted and joined by a `×` bridge with a "6 | ?" badge. Never 17/45, no choice
row, no colour-coding of evens / multiples of 3.

## Titles (5 title + thumb pairs)
1. **Pick 2 of 1–10: Product a Multiple of 6? | AMC 8 Probability** (60) + "Zane Says 1/5?"  ← picked
2. Think It's 1/5? Product a Multiple of 6 | AMC 8 Probability (59) + "Only Pairs With 6?"
3. Is Their Product a Multiple of 6? | AMC 8 Probability (54) + "Zane Says 1/5?"
4. Two Numbers, One Product: Divisible by 6? | AMC 8 Probability (61, too long) + "Count Every Pair"
5. Ten Tiles, Pick Two: a Multiple of 6? | AMC 8 Probability (58) + "Agree With Zane?"
Pick 1 over 3: it carries the problem's numbers (2, 1–10, 6) and "Product", "Multiple of 6", "Probability" are all
query words ("AMC 8 probability multiple of 6", "probability product multiple of 6"); title 2 would put the trap in both
title and thumb.

## meta.json
Written at `videos/2026-12-14-pairs-product-six/meta.json`; the builder appends the chapter lines from `tts.py` to the
description (after a blank line) and "Sound effects: Freesound (CC0)." if SFX are used.
