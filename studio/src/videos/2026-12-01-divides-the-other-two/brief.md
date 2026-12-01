# Builder brief: 2026-12-01-divides-the-other-two

Question `amc_practice_amc10_number_theory_template:c2-034`. Answer **C, 61**. Variant (sum ≤ 40): **79**.
`verify.py` asserts everything below. 60 narration lines, 14 scenes, 7 chapters.
Hook pattern: "which is bigger / guess first" (assigned). Sign-off: "Keep exploring!".
Title: "Divides the Sum of the Other Two? | AMC 10 Number Theory". Thumb hook: **"Think It's 22?"** (22 in red).

## Core visual: block towers
A triple (x, y, z) = three towers of unit blocks side by side (block 44 px, 6 px gap), labelled x / y / z
underneath (≥ 48 px), value above each tower. Colours: x primary #0cc281, y secondary #7b61ff, z amber #f5a524.
"Divides" check = the tower slides next to the stacked other two towers and splits into equal copies of
itself (ghost outlines), with a green ✓. Families: all-equal (k,k,k) green tint, (k,k,2k) purple tint,
(k,2k,3k) amber tint – keep these family colours for the whole video (counting, sol 2, traps, variant).

## Scenes
**intro** (2 lines, ≤ 8 s; figure from frame 0). L0: towers 1,2,3 centered (x≈760–1160, base y≈620).
Under each: `1 | 5`, `2 | 4`, `3 | 3` as Tex (the other two summed: 2+3, 1+3, 1+2), ✓ each. L1: second group
1,1,2 slides in on the right (1 | 3, 1 | 3, 2 | 2 ✓); left group labelled "family 1, 2, 3", right "family 1, 1, 2";
big "?" between with "Which is bigger?" pill. Do NOT show any counts (21/30) here.

**question** (L0–L1): full question card (Tex prompt) + five choice chips A 22, B 51, C 61, D 62, E 66 – up by ~8 s.
L2 "Hi, I'm Vantee." keep card.

**asked**: L0 towers 1,2,3 with the three checks `1 | 2+3 = 5`, `2 | 1+3 = 4`, `3 | 1+2 = 3`. L1 (1,1,2) and (2,1,1)
side by side with "≠" and label "ordered". L2 goal pills: "x + y + z ≤ 30", "each divides the sum of the other two",
"count ordered triples". Highlight (Mark) these words in the question card.

**try1**: PauseCard `<Countdown seconds={5}>`, question card visible.

**sol1-sort** (chapter "Solution 1: Squeeze the biggest"): L1 row `x ≤ y ≤ z`, towers in non-decreasing heights
(use generic heights 2,3,4 with letters only – no numbers that could be read as a case). L2 `z | x + y`.
L3: number line from 0 to 2z (x 300–1500, y≈700), ticks at z and 2z; a bar for x+y grows and stops no further than 2z;
row `x + y ≤ z + z = 2z`. L4: only the tick marks 0, z, 2z glow (multiples of z); x+y bar can land on z or on 2z
(both ghosts), row `x + y = z \text{ or } 2z`. (x + y > 0, so 0 is excluded: cross out 0.)

**sol1-cases**: two-column split. Left column "x + y = 2z": L0 towers x,y squeezed up to height z each → all equal;
L1 `(k, k, k)`, `k | 2k` ✓, green tint. Right column "x + y = z": L2 row `x + z = x + x + y = 2x + y`, `y | 2x + y`.
L3 row `y | 2x` (the "+ y" fades) and `2x ≤ 2y`. L4 `2x = y \text{ or } 2x = 2y`. L5 y = x → `(k, k, 2k)` purple.
L6 y = 2x → `(k, 2k, 3k)` amber. L7 small note `x | y + z` ✓ for both (y+z = 3k and 5k for the two shapes – show
`k | 3k`, `k | 5k`). L8: the three shape cards in a row: `(1,1,1)`, `(1,1,2)`, `(1,2,3)` with their towers.

**count** (chapter "Count sizes and orders"): table, three rows (family colours), columns
"shape | sum | sizes | orders | triples". Fill row by row on the lines:
- L0–L1: `(k,k,k)`, `3k ≤ 30`, k = 1…10 (ten small towers fade in one at a time, left to right) → `10 × 1 = 10`.
- L2–L3: `(k,k,2k)`, `4k ≤ 30` → k ≤ 7 (show `30 ÷ 4 = 7.5`, so 7), then the 3 orders of (1,1,2):
  (1,1,2), (1,2,1), (2,1,1) as three mini tower groups, big block moving spot to spot → `7 × 3 = 21`.
- L4–L5: `(k,2k,3k)`, `6k ≤ 30` → k ≤ 5; the 6 orders of (1,2,3) listed: 123, 132, 213, 231, 312, 321 → `5 × 6 = 30`.
- L6 hook payoff: the 21 and 30 cells glow; "1, 2, 3 family: 30 > 21" pill, amber wins.
- L7: total row `10 + 21 + 30 = 61` (61 only appears after "<short pause>"), Answer badge "C 61", chime at line end.

**sol2** (chapter "Solution 2: Fractions of the total"): L0 one long bar T (x 260–1660, y≈420) made of three
segments x | y | z. L1 rows `x | y + z` → `x | y + z + x = T`. L2 `x | T`, `y | T`, `z | T`. L3 `x = T/p`,
`y = T/q`, `z = T/r` (p, q, r whole numbers). L4 `T/p + T/q + T/r = T`. L5 `1/p + 1/q + 1/r = 1` (use \dfrac, ≥ 48 px);
the bar T relabels to 1.

**sol2-fractions**: L0 `p ≤ q ≤ r`; `p ≥ 4 ⇒ 1/4 + 1/4 + 1/4 = 3/4 < 1` (red ✗). L1 p = 3: bar in thirds,
`1/3 + 1/3 + 1/3`. L2 p = 2: bar half shaded, remaining half `1/q + 1/r = 1/2`. L3 `q = 2 ⇒ 1/r = 0` ✗;
`q ≥ 5 ⇒ 1/5 + 1/5 = 2/5 < 1/2` ✗; so q = 3 or 4. L4 `1/2 + 1/3 + 1/6`, `1/2 + 1/4 + 1/4`.
L5 three unit bars (each width 1200 px, stacked, y≈300/420/540): thirds | half+quarters | half+third+sixth
(segment widths 400/400/400, 600/300/300, 600/400/200 – exact, so the picture doesn't mislead).
L6 under each bar its sizes as ratio: thirds → (1,1,1); 1/2,1/4,1/4 → (2,1,1); 1/2,1/3,1/6 → (3,2,1)
(multiply by 12 then simplify: 4:4:4, 6:3:3, 6:4:2), family tints, "same three shapes!" ✓.
L7 tip pill: "a | sum → add a back → a | total".

**traps** (chapter "Common traps"), one red card per choice, sums written out:
- L0–L1 A 22: `10 + 7 + 5 = 22` ("sizes only"); then under it `10 + 7×3 + 5×6` with the ×3 and ×6 highlighted (orders).
- L2–L3 B 51: `21 + 30 = 51` (all-equal row struck out); then towers 2,2,2 with `2 | 2 + 2 = 4` ✓, and `61 − 10 = 51`.
- L4–L5 D 62, E 66: both red cards, `> 61`; show the three shape cards with a lock icon / "only these three".

**variant** (chapter "Your turn: a variant"): card "x + y + z ≤ 40, each divides the sum of the other two. How many ordered triples?"
**try2**: PauseCard `<Countdown seconds={5}>`, variant card visible.
**variant-solve**: same table as **count** with 40: `3k ≤ 40 → k ≤ 13 → 13 × 1 = 13`; `4k ≤ 40 → 10 × 3 = 30`;
`6k ≤ 40 → k ≤ 6 → 6 × 6 = 36` (show `40 ÷ 6 ≈ 6.7`, so 6); L3 `13 + 30 + 36 = 79` after the short pause, chime at line end.

**recap** (chapter "Recap"): L0 `x | y + z ⟺ x | T` and the three shape cards; L1 "sizes × orders" (1, 3, 6 order badges).
L2 `<SignOff start={at(scene, 2, 0.1)} text="Keep exploring!" />`.

## Thumb (`Thumb`, ThumbFrame, chip "AMC 10 Practice")
Hook "Think It's 22?" at 96 px, "22" in error red #ef4343. Figure: the towers 1,2,3 (amber family tint) with
`1 | 5`, `2 | 4`, `3 | 3` checks under them, plus a smaller (1,1,2) group, big. No 61, no choices, no captions.
The hook shares no word with the title.

## Captions
`caption_digits: true` + explicit `captions` overrides for the algebra/fraction lines (in narration.json).
