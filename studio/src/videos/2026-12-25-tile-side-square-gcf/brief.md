# Build brief: 2026-12-25-tile-side-square-gcf

Question `amc_practice_amc10_mixed_template:c1-371` (AMC 10, level 4)
Prompt: How many ordered pairs \((a, b)\) of positive integers satisfy \(ab = 30^4\) with \(\gcd(a, b)\) a perfect square?
Choices: A 8, B 27, C 64, D 81, E 125. **Answer 27 (B).** Variant (ab = 6⁵, gcd a perfect square): **16**.
Core trick: per prime, the shares of a and b add to 4 and the smaller share (the gcd's exponent) must be even; count splits, multiply.

Hook pattern: **real-world setup** (tiling a floor with the biggest square tile, side = gcd). Sign-off: "See you at the next one!"
`narration.json` and `verify.py` are the contract: don't change maths or meaning. `captions` overrides hold the digit forms.
Line numbers are 0-based (`at()` index). px on 1920×1080, y down, stage above y ≈ 860, maths ≥ 48 px.

## Global rules
- **a** green `#0cc281`, **b** violet `#7b61ff`, a always on the left or on top, in every scene.
- Prime colours, the same in all scenes: 2 blue, 3 orange, 5 pink. Red `#ef4343` only for "out" and traps.
- Never show 27 as a result (only as the neutral choice B) before sol1-count L3. L2 reads `3 \times 3 \times 3 = ?`.
- Never show 16 before variant-sol L3. Before the first pause show no factorisation, no tiles of primes and no splits.
- Never show k, m or 900 before sol2-count. Never say or show "a and b are both squares" before sol2-notice L3.
- The 18 × 12 floor is only an example of "biggest tile = gcd". Tag it "example floor: 18 × 12". It is not one of the counted pairs, and 6 is not a
  perfect square: never tick it as a solution.
- The voice says "greatest common factor". On screen write `\gcd(a, b)`, with the tag "greatest common factor" the first time.
- Word for the exponent in a or b is "share". One idea per row, longest row ends before x ≈ 1880.

## Figure: the example floor
18 × 12 floor, 40 px per unit: rectangle x 600..1320, y 200..680 (720 × 480). Labels 18 above, 12 at the left.
- Side 4 (160 px): columns at x = 600, 760, 920, 1080 (4 columns = 16) and 3 rows; the leftover strip x 1240..1320 (width 2) is red.
- Side 6 (240 px): 3 columns × 2 rows, fits exactly.

## Scenes
**intro** (1 line). Floor on screen from frame 0. Side-4 tiles already laid with the red strip; at about 0.6 of the line they are replaced by the side-6 tiles,
which fit. No text except the labels 18, 12 and the tag.

**question** (4). L0 full question card up at once: "a and b are positive integers, ab = 30⁴, and gcd(a, b) is a perfect square. How many ordered pairs (a, b)?",
with a small schematic floor (sides a and b, no grid). `ab = 30^4` highlights. L1 "perfect square" and "ordered pairs" highlight. L2 choices, one per phrase.
L3 name (static logo is the watermark).

**asked** (3). Card shrinks to the top. L0 the 18 × 12 floor with side-6 tiles: `18 = 6 \times 3`, `12 = 6 \times 2`, then `\gcd(18, 12) = 6 = \text{biggest tile side}`.
L1 three squares labelled 4 = 2², 9 = 3², 25 = 5², tag "the tile's SIDE is one of these kinds of numbers". L2 chips (a, b) and (b, a) with a swap arrow, tag "a ≠ b: two pairs".

**try1** pause, hold 5, `<Countdown seconds={5}>`, question + choices visible.

**sol1-share** (3). L0 `30 = 2 \times 3 \times 5`, then `30^4 = 2^4 \times 3^4 \times 5^4`, then twelve prime tiles in three rows of four. L1 boxes a and b appear left and right; a few
tiles slide out (four 2s and two 5s to a). L2 the remaining tiles all slide to b (four 3s, two 5s). No products under the boxes yet.

**sol1-rules** (5). L0 `400 = 2^4 \times 5^2` with four 2-tiles and two 5-tiles. L1 the tiles part into two equal groups {2, 2, 5} and {2, 2, 5}, each "= 20"; `20 \times 20 = 400`.
L2 pill "perfect square: every exponent is even (0 counts)". L3 left side shrinks; heading `\gcd(a, b)`, "only what BOTH have".
L4 a holds one 2-tile, b holds three; one 2 in each lights up and is linked; `\gcd` row: "one 2 = the smaller share".

**sol1-splits** (6). Table, five rows of 95 px: 2s in a | 2s in b | smaller share | works? Rows in order: (0, 4, 0 ✓), (1, 3, 1 ✗), (2, 2, 2 ✓), (3, 1, 1 ✗), (4, 0, 0 ✓).
L0 pill "smaller share must be even", empty table with the first two columns. L1 row 0. L2 row 1 in red. L3 row 2. L4 row 3, then row 4 at about 0.55.
L5 ✗ rows dim, tag "3 good splits: a takes 0, 2 or 4".

**sol1-test** (3). The boxes from sol1-share. L0 box a: `2^4 \times 3^0 \times 5^2 = 400`. L1 box b: `2^0 \times 3^4 \times 5^2 = 2025`. L2 the two 5s in each box link;
`\gcd(400, 2025) = 5^2 = 25` ✓, tag "25 = 5 × 5". Small check row `400 \times 2025 = 810{,}000 = 30^4`.

**sol1-count** (4). L0 three columns (2, 3, 5), each with the good splits 0–4, 2–2, 4–0. L1 one split in each column lights and changes independently (2s step through while the
others hold, then the 3s). L2 `3 \times 3 \times 3 = ?`. L3 27, chip B green, strong beat, chime at line end.

**sol2-notice** (5). L0 the five table rows return, good ones bright. L1 both shares in each good row get a green "even" tag. L2 pill `\text{even} + \text{even} = 4,\ \text{odd} + \text{odd} = 4`;
rows (1, 3) and (3, 1) tagged "both odd". L3 chain "smaller share even → both shares even → a and b are perfect squares". L4 the reverse arrows light up (⇔).

**sol2-count** (6). L0 `a = k^2`, `b = m^2`, `k^2 \times m^2 = 30^4`. L1 `k \times m = 30^2 = 900` (square root of both sides; k and m positive). L2 divisor chips of 900 with one example, k = 20, m = 45
(a = 400, b = 2025, the tested pair); do not write how many divisors there are. L3 `900 = 2^2 \times 3^2 \times 5^2`, "0, 1 or 2" under each prime. L4 `3 \times 3 \times 3 = 27` ✓.
L5 two pills: "Spot the squares: ab is a perfect square" and "Share the primes: any product".

**traps** (6). One red card per wrong choice, voiced card full opacity, others dimmed, order A, E, C, D (as spoken).
L0 A 8: splits 0–4 and 4–0 only, `2 \times 2 \times 2 = 8`, missing 2–2 dashed red. L1 E 125: all five splits, `5 \times 5 \times 5 = 125`, rows 1–3 and 3–1 flagged.
L2 C 64: a takes 1, 2, 3 or 4, `4 \times 4 \times 4 = 64`. L3 same card: missing 0 in dashed red; 1 and 3 flagged "odd". L4 D 81: `3^4 = 81`, 4 tagged "copies of each prime".
L5 same card: `3^3`, exponent tagged "three primes: 2, 3, 5".

**variant** (2). Card "ab = 6⁵, gcd(a, b) is a perfect square. How many ordered pairs (a, b)?" L1 exponent 5 pulses, tag "odd". No choices, no factorisation.

**try2** pause, hold 5, `<Countdown seconds={5}>`, variant card visible.

**variant-sol** (5). L0 `6^5 = 2^5 \times 3^5`. L1 six splits: 0–5, 1–4, 2–3, 3–2, 4–1, 5–0. L2 smaller shares 0, 1, 2, 2, 1, 0; rows 1–4 and 4–1 go red.
L3 "4 good splits", `4 \times 4 = 16`, green, chime at line end. L4 example split 2–3: smaller share 2 (even ✓), other share 3 (odd); row "a and b can't both be squares".

**recap** (3). L0 prime tiles sharing between boxes a and b. L1 `\gcd` takes the smaller share, then `3 \times 3 \times 3`. L2 `<SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />`.

## Thumb
Chip "AMC 10 Practice". Hook, 96 px: **"How Many / Floors?"** ("Floors?" in red `#ef4343`). Figure: a big schematic floor, sides labelled a (green) and b (violet),
`a \times b = 30^4` in the middle, one square corner tile with "?" on its side. No choices, no prime splits, no 27.

## Title / thumb pairs considered
1. **"a × b = 30⁴ and the GCF Is a Square | AMC 10 Number Theory" (58) + "How Many Floors?"** chosen (bare puzzle)
2. "Biggest Tile, Square Side: How Many Floors? | AMC 10 GCF" + "No Cutting!" (runner-up: hides the actual problem from someone searching for it)
3. "Split 30⁴ So the GCF Is a Square | AMC 10 Number Theory" + "Share It Out" (hints at the method)
4. "27 or 125? Pairs With a Square GCF | AMC 10 Number Theory" + "Which Pairs Count?" (narrows the choices to two)
5. "Can You Count Pairs With a Square GCF? | AMC 10 Problem" + "Try This Floor"
#1 wins: it is the exact puzzle with its real numbers, and the thumb adds the tiling picture without repeating a word.
Query test: "AMC 10 number theory problem", "GCF perfect square ordered pairs", "greatest common factor AMC 10": all in the title or first description lines.
