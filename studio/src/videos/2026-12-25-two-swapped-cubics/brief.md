# Builder brief: 2026-12-25-two-swapped-cubics

Question `amc_practice_amc10_mock_test_template:c2-095` (AMC 10, level 4).
Prompt: How many ordered pairs \((x,y)\) of real numbers satisfy both \(x^3=6x-y\) and \(y^3=6y-x\)?
Choices A 4, B 6, C 7, D 8, **E 9 (correct)**. Variant (x³ = 3x − 2y, y³ = 3y − 2x) = **5**. `verify.py` asserts every number below.
Core trick: swapping x and y changes nothing, so add and subtract the equations, factor, and split into cases (never divide by x + y or x − y).
Hook pattern: **surprise** (as assigned): swap the letters and the system is unchanged. Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="Keep that pencil moving!" />`.
APP-FIRST: `meta.json` has `"mp4": "pending"`. Do NOT render video.mp4.
Related, not a duplicate: `2026-12-24-one-risky-division` (three letters, products, no cubes, no sum of cubes, no ratio).

Title: "Two Swapped Cubics: How Many Pairs? | AMC 10 Algebra" (52). Thumb hook: **"Find every one"** ("one" red).
Pairs considered: this one; "Swap x and y, Nothing Changes" + "How many pairs?"; "x³ = 6x − y, Then Swap" + "Count them all"; "Can You Find Every Real Pair?" + "Swapped twins"; "4 or 9? Two Cubic Equations" + "Don't divide".
The winner beats "Swap x and y, Nothing Changes" because it asks the question and doesn't hand over the symmetry; "4 or 9?" with "Don't divide" gives the trap away.

## Global rules
- Colours: x and the equation x³ = … green `#0cc281`; y and y³ = … purple `#7b61ff`; trap red `#ef4343`; correct `#21c45d`. The sum x + y and the difference x − y each keep one neutral-dark pill, labelled "sum" / "difference".
- One idea per row, `\dfrac` only, digits and exponents ≥ 48 px, stage above y ≈ 860. Keep earlier rows on screen while they are used.
- **Never before the line:** no pair count, box total or number 9 before `sol1-last` L8 (the neutral choice row is fine); no running counter, only the box counts 1, 2, 2, 4 as they are found. Box 4 stays "?" until `sol1-last` L5.
  No nine-point picture before `sol2-lines` L5 (it shows the answer). Variant: no 5 as a count before `variant-sol` L6 (the 5 in "5(x − y)" and "x² = 5" is fine), and no "empty" on box 4 before L5.
- Order counts: list (√2 + 1, √2 − 1) and (√2 − 1, √2 + 1) separately.
- "Long factor" / "other factor" always means x² − xy + y² (goes with the sum) or x² + xy + y² (goes with the difference).
- Captions are overridden in `narration.json`; the key is the exact line text, so update the key if a line is reworded.

## Scenes
**intro** (frame 0): both equations, big and centred, stacked: `x^3=6x-y`, `y^3=6y-x`.
L1 every x travels to a y slot and every y to an x slot (letters move along small arcs; exponents and 6s stay). L2 the two rows then trade places, so the picture equals frame 0; a "same!" tick. Never show a false in-between equation: fade the signs while letters travel.

**question**: full prompt card from the first frame. L1 highlights each equation as read. L2 highlights "ordered pairs" and "real numbers". L3 choice row 4, 6, 7, 8, 9, each chip pulses as read, none kept. L4 name line, nothing new.

**asked**: L1 number line −3…3 with neutral dots at −2, 0 and √3 (label √3). L2 `(1, 2) ≠ (2, 1)` with the tag "example, not a solution".

**try1**: calm pause card, question and choices visible, `<Countdown seconds={5}>`.

**sol1-add**: equations stacked, aligned on "=".
- L1 a "+" between the rows. L2 `6x − x = 5x`, `6y − y = 5y` (like terms glide together).
- L3 `x³ + y³ = 5x + 5y`, then `x³ + y³ = 5(x + y)`, boxed; pill "sum".
- L4 "−" between the rows: `(6x − y) − (6y − x) = 7x − 7y`. L5 `x³ − y³ = 7(x − y)`, boxed; pill "difference".
- L6 small two-way arrow between the old pair and the new pair, with `(new₁ + new₂) ÷ 2 = first equation`, `(new₁ − new₂) ÷ 2 = second equation`.

**sol1-factor**:
- L1 `x³ + y³ = (x + y)(x² − xy + y²)`.
- L2 the six products: `x³ − x²y + xy² + x²y − xy² + y³`; strike BOTH pairs (−x²y with +x²y, +xy² with −xy²), leaving `x³ + y³`.
- L3 `(x + y)(x² − xy + y²) = 5(x + y)`; both (x + y) glow, a red "÷ (x + y)" tag gets crossed out, note "x + y could be 0".
- L4 the in-between row `(x + y)(x² − xy + y² − 5) = 0`, then a fork: `x + y = 0` or `x² − xy + y² = 5`.
- L5 `x³ − y³ = (x − y)(x² + xy + y²)`, `(x − y)(x² + xy + y² − 7) = 0`, fork: `x − y = 0` or `x² + xy + y² = 7`.

**sol1-grid**: a 2 × 2 table. Columns: `x + y = 0` | `x² − xy + y² = 5`. Rows: `x − y = 0` | `x² + xy + y² = 7`. Number the boxes in the corners:
box 1 = (x + y = 0, x − y = 0) top-left; box 2 = (=5, x − y = 0) top-right; box 3 = (x + y = 0, =7) bottom-left; box 4 = (=5, =7) bottom-right.
- L1 headers and empty boxes appear. From here the active box is lit with its row and column header.
- L2 box 1: `y = −x and y = x → x = 0`, `(0, 0)`, count "1".
- L3 box 2: `x² − x·x + x² = 5 → x² = 5`. L4 `(√5, √5)`, `(−√5, −√5)`, count "2".
- L5 box 3: `x² + x·(−x) + (−x)² = 7`, `x² − x² + x² = 7 → x² = 7`. L6 `(√7, −√7)`, `(−√7, √7)`, count "2".

**sol1-last**: table shrinks to the left (counts 1, 2, 2, ?), working on the right.
- L1 `x² − xy + y² = 5` and `x² + xy + y² = 7` stacked; add: `2x² + 2y² = 12` → `x² + y² = 6`.
- L2 second minus first: `2xy = 2` → `xy = 1`.
- L3 `(x + y)² = x² + y² + 2xy = 6 + 2 = 8`. L4 `(x − y)² = x² + y² − 2xy = 6 − 2 = 4`.
- L5 `x + y = 2√2 or −2√2`, `x − y = 2 or −2`; a 2 × 2 set of joining lines; note "sum and difference fix x and y"; box 4 count "4".
- L6 `x + y = 2√2, x − y = 2 → x = √2 + 1, y = √2 − 1`; ticks `xy = 2 − 1 = 1 ✓` and `x³ = 7 + 5√2 = 6x − y ✓`. Beside it, small, the other three: (√2 − 1, √2 + 1), (1 − √2, −1 − √2), (−1 − √2, 1 − √2).
- L7 tags on the boxes: 1 "sum 0, difference 0"; 2 "sum ≠ 0, difference 0"; 3 "sum 0, difference ≠ 0"; 4 "sum ≠ 0, difference ≠ 0".
- L8 `1 + 2 + 2 + 4 = 9`, choice E green, chime at line END. The one strong motion beat.

**sol2-ratio**: original equations on top.
- L1 `x = 0 → 0 = 0 − y → y = 0`, and `y = 0 → x = 0`; chip `(0, 0)`.
- L2 `r = \dfrac{y}{x}`, `y = r x`, tag "x and y not 0". L3 `x³ = 6x − y`, ÷ x: `x² = 6 − r`. L4 `y³ = 6y − x`, ÷ y: `y² = 6 − \dfrac1r` (show `x/y = 1/r`).
- L5 `y² = r²x²` → `r²(6 − r) = 6 − \dfrac1r`.

**sol2-lines**:
- L1 rows, all shown: `6r³ − r⁴ = 6r − 1`; `r⁴ − 6r³ + 6r − 1 = 0`; `(r⁴ − 1) − 6r(r² − 1) = 0`; `(r² − 1)(r² + 1) − 6r(r² − 1) = 0`; `(r² − 1)(r² − 6r + 1) = 0`. Fade older rows so at most four stay.
- L2 `r² = 1 → r = 1, −1`; `r² − 6r + 9 = 8 → (r − 3)² = 8 → r = 3 ± 2√2`.
- L3 `2√2 < 3, so 3 + 2√2 < 6`; `x² = 6 − r > 0`, `x = ±√(6 − r)`, `y = r x`.
- L4 the picture: origin at (1400, 450) px, 120 px per unit, axes ±3 (y up). Lines y = r x through 0 with r = 1, −1, 3 + 2√2 ≈ 5.83, 3 − 2√2 ≈ 0.17, clipped at ±3. Draw a line, then its two dots:
  r = 1: ±(2.236, 2.236); r = −1: ±(2.646, −2.646); r ≈ 5.83: ±(0.414, 2.414); r ≈ 0.17: ±(2.414, 0.414). Then the dot at (0, 0). `4 × 2 + 1 = 9`. (True scale: the dots are not on one circle; don't draw one.)
- L5 tip card: "swapped twins → add and subtract" / "ratio → see where the pairs live".

**traps**: small four-box table stays on the left with counts 1, 2, 2, 4; one red card per line; the missed boxes grey out.
- L1 A `9 − 1 − 2 − 2 = 4`, both division tags crossed out, boxes 1, 2, 3 grey.
- L2 B `9 − 3 = 6`: boxes 1 and 2 grey, (0, 0), (√5, √5), (−√5, −√5) listed.
- L3 C `9 − 2 = 7`: box 3 grey, (√7, −√7), (−√7, √7) listed. (Box 1 also has y = −x; it was counted, the two nonzero pairs were missed: tag "two pairs, not 0".)
- L4 D `9 − 1 = 8`: box 1 grey; `0³ = 6·0 − 0 ✓` for both equations.

**variant**: card `x³ = 3x − 2y`, `y³ = 3y − 2x`; the 3s and 2s highlighted; "How many ordered pairs of real numbers?". No choices.

**try2**: pause card, variant and four empty boxes visible, `<Countdown seconds={5}>`.

**variant-sol**:
- L1 `x³ + y³ = 1(x + y)`, `x³ − y³ = 5(x − y)`; the headers `x² − xy + y² = 1`, `x² + xy + y² = 5` fill in.
- L2 box 1 `(0, 0)`; box 2 `x² = 1`: (1, 1), (−1, −1). L3 box 3 `x² = 5`: (√5, −√5), (−√5, √5).
- L4 `2x² + 2y² = 6 → x² + y² = 3`, `2xy = 4 → xy = 2`.
- L5 `(x − y)² = 3 − 2·2 = 3 − 4 = −1`, red cross, box 4 "0". L6 `1 + 2 + 2 + 0 = 5`, chime at line END.

**recap**: L1 the two original equations with "+" and "−" between them, then "factor". L2 the four-box table with a crossed-out "÷ 0?" tag. L3 SignOff.

## Thumb
Chip "AMC 10 Practice". Hook at 96 px: "Find every one" ("one" red). Figure, big: the two equations stacked on a white card, `x³ = 6x − y` (green) and `y³ = 6y − x` (purple), with a big "( ? , ? )" pill under them. No count, no 0, no factoring, no plus or minus between the equations.

## Packaging
`meta.json` is written, `"mp4": "pending"`; replace the line `CHAPTERS` in the description with the chapter lines from `tts.py`.
