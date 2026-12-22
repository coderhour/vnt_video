# Builder brief: 2026-12-22-base-four-vs-binary-ones

Question `amc_practice_amc10_number_theory_template:c4-103` (AMC 10, level 4). Answer **320 = choice D**
(choices A 40, B 80, C 160, D 320, E 1280). `verify.py` asserts every number below. 55 lines.
Hook: "real-world setup" (Maya writes base 4, Leo writes binary). Sign-off: `<SignOff text="Keep that pencil moving!" />` on the last recap line.
Not a duplicate: other base-2 videos (`2026-12-21-binary-bulbs-apart`, `2026-12-21-four-binary-ones`, `2026-12-01-base-two-three-zeros`)
use different tricks; this one is "a base-4 digit = a pair of bits".

Title: "Base 4 vs Binary: Off by Exactly 3? | AMC 10 Number Theory". Thumb hook: **"8 vs 5. How Often?"**
(pairs considered: "Gap of 3?", "Sum − Ones = 3?", "Pairs Hide It", "Which Digits Win?"; chosen because 8 vs 5 is concrete,
shares no word with the title, and doesn't give away the pairing method.)

## Global rules
- **Base-4 digits and bits are boxed.** A base-4 numeral = row of rounded boxes (purple `#7b61ff` outline), chip "base 4".
  A binary numeral = row of smaller boxes (green `#0cc281` outline), chip "binary". Always draw binary as **10 boxes**
  (pad leading zeros only from `sol1-pairs` L5 on; before that 932 has exactly 10 bits anyway: 1110100100).
- **Pair alignment:** whenever 932 is shown in both bases, each base-4 box sits exactly above its 2 bits:
  `[3][2][2][1][0]` over `11 | 10 | 10 | 01 | 00`. Bit order left→right = spot 9 … spot 0.
- "Big digit" = 2 or 3, always in the same colour (orange-ish accent or purple fill); small digits 0/1 grey.
- Never show 320 / "D" highlighted before `sol1-count` L5 (the product appears on L5, Answer + chime at END of L6).
  No running "10 × 8 × 4" readout that ends in 320 before L5. Variant answer 96 only on `variant-sol` L4.
- Spoken "five times four over two" → on screen `\dfrac{5\times4}{2}=10` (and `\binom{5}{3}=10` as a small side note is fine).
- Captions: caption_digits is on. Check `question` L3 (choice line) and `sol1-pairs` L5 fit 2 caption lines.
- Keep the stage above y ≈ 860.

## Scenes
**intro** (figure from frame 0): two kid cards side by side. Left "Maya · base 4" shows `[3][2][2][1][0]` with "sum = ?".
Right "Leo · binary" shows `1110100100` boxes with "ones = ?". Don't fill the sums yet (they come in `asked`).
L2: a big chip between them "Maya − Leo = 3" with "How often?" in purple.

**question**: full prompt card (KaTeX): "For how many positive integers \(n<1024\) is the sum of the digits of \(n\) in base 4
exactly 3 more than the number of 1s in the base-2 form of \(n\)?" Keep it up by ~8 s. L3 choice row A 40, B 80, C 160,
D 320, E 1280 (≥48 px, no highlight). L4 name line.

**asked**: example n = 932.
- L1: `932 = [3][2][2][1][0]₄`, then "sum: 3+2+2+1+0 = 8".
- L2: `932 = 1110100100₂`, the five 1s light up one by one, "ones: 5".
- L3: `8 − 5 = 3 ✓` (green), goal pill: "count n from 1 to 1023 with  (base-4 digit sum) − (binary ones) = 3".

**try1**: pause card, question + choices visible, `<Countdown seconds={5}>`.

**sol1-pairs**:
- L1: `4 = 2 × 2`.
- L2: the 10 bits of 932; brackets group them in pairs **starting from the right** (animate right→left): `11|10|10|01|00`.
- L3: a 4-row key table: `11 → 3`, `10 → 2`, `01 → 1`, `00 → 0` (rows appear with the voice, in that order). Optional: `10 = 2·1 + 0`.
- L4: each pair morphs into its base-4 digit above it → `[3][2][2][1][0]`, matching the asked-scene row (small "✓ same!").
- L5: `1024 = 2¹⁰ = 4⁵` → "≤ 10 bits = 5 pairs = 5 base-4 digits". Show 5 empty pair slots.

**sol1-gap**: a 4-row table with columns `digit | pair | ones in pair | gap`:
- L1: header appears. L2: rows `0 | 00 | 0 | 0` and `1 | 01 | 1 | 0` (gaps grey).
- L3: row `2 | 10 | 1 | 1` (gap in accent). L4: row `3 | 11 | 2 | 1`.
- L5: rows 2 and 3 get a bracket "big digits → gap 1 each"; banner "total gap = number of digits that are 2 or 3".
- L6: back on 932 `[3][2][2][1][0]`: boxes 3, 2, 2 glow (big), 1 and 0 grey → "3 big digits → gap 3 ✓".

**sol1-count**: five slots `[ ][ ][ ][ ][ ]`.
- L1: 3 slots get a "2 or 3" tag, 2 slots "0 or 1" (one sample layout).
- L2: `\dfrac{5\times4}{2} = 10` ways to choose the 2 left-out spots (optionally flash a few of the 10 layouts in a small grid of
  10 mini-rows, one at a time; never all overlapping).
- L3: `2 × 2 × 2 = 8` under the big slots. L4: `2 × 2 = 4` under the small slots.
- L5: `10 × 8 × 4 = 320`. L6: small note "every one has a nonzero digit → positive"; choice D chip lights green, Answer chime at line end.

**sol2**: 10 light switches in a row (spot 9 on the left … spot 0 on the right), labelled 9…0 under them; pairs still faintly bracketed.
- L1: switches appear, showing 932's pattern (on = 1).
- L2: spot numbers count in from the right: 0, 1, 2, … 9.
- L3: even spots (0,2,4,6,8) tinted green, label "right half: +1 to its digit".
- L4: odd spots (1,3,5,7,9) tinted purple, label "left half: +2 to its digit" (e.g. `10₂ = 2`).
- L5: two tally columns: "Leo: +1 per on switch", "Maya: +1 (even) or +2 (odd)".
- L6: banner "gap = number of ON switches in odd spots". On 932: odd spots 9, 7, 5 are on → 3 ✓ (check: bits 9,8,7,5,2 on).

**sol2-count**:
- L1: odd spots highlighted: choose 3 of 5 = 10 (`\binom{5}{3}=10`).
- L2: even spots: `2⁵ = 32`.
- L3: `10 × 32 = 320` + "same answer" check.
- L4: tip card "One base a power of the other (4 = 2²)? Think in switches."

**traps**: one red trap card per choice, each with its sum:
- L1: B `10 × 8 = 80` — "other two digits stuck at 0" (red ✗). 
- L2–L3: E `10 × 8 × 16 = 1280` — the two small slots shown as "0, 1, 2, 3"; on L3 a 2 in one slot glows red → "gap becomes 4".
- L4–L5: C `10 × 8 × 2 = 160` — "2 options for both small digits together" vs correct `2 × 2 = 4`.
- L6: A `10 × 4 = 40` — big slots each only "2".
- L7: digit 1 = `01₂`: "+1 to Maya, +1 to Leo → gap 0".
Correct `10 × 8 × 4 = 320` stays as a small green reference chip.

**variant**: card "n < 256: base-4 digit sum exactly **2** more than binary ones?" No choices needed.

**try2**: pause card with the variant, `<Countdown seconds={5}>`.

**variant-sol**:
- L1: `256 = 4⁴` → 4 slots. L2: `\dfrac{4\times3}{2} = 6`. L3: `2×2 = 4` (big), `2×2 = 4` (small).
- L4: `6 × 4 × 4 = 96` (Answer chime at end). L5: switches: 4 odd spots choose 2 = 6, `2⁴ = 16`, `6 × 16 = 96`.

**recap**: L1 card "1 base-4 digit = 2 binary digits" with `[3] ↔ 11`. L2 "gap = number of digits that are 2 or 3".
L3 SignOff "Keep that pencil moving!".

## Thumb (`<slug>-thumb`, ThumbFrame, chip "AMC 10 Practice")
Hook (96 px): **"8 vs 5. How Often?"** (no red needed; "8" purple, "5" green).
Figure: 932 in both bases, big: `[3][2][2][1][0]₄` (purple boxes, "sum 8") above `1110100100₂` (green boxes, "5 ones"),
bits aligned in pairs under the digits. No answer, no choices, no captions.
