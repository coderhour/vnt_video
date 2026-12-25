# Builder brief: 2026-12-24-gears-share-no-factor

Question `amc_practice_amc10_number_theory_template:c1-225`: for how many integers n with 1 ≤ n ≤ 1000 is gcd(n² + n + 1, n + 10) = 1?
Choices (A) 780 (B) 791 (C) 857 (D) 909 (E) 923. Answer **B, 791**. Variant: gcd(n² + n + 1, n + 5) = 1, n from 1 to 100 → **56**.
`verify.py` asserts every number below. 56 lines, `caption_digits: true` plus `captions` overrides for the formula lines. Line numbers are 0-based.
Hook pattern: **real-world setup** (gear teeth). Sign-off `SignOff text="Keep that pencil moving!"` on recap L2.
Duplicate check: `2026-12-22-square-plus-three-gcd` and `2026-11-30-two-or-thirteen` also shrink a gcd, but with different expressions,
a one-prime or 2-and-13 leftover, and gcd > 1; none uses the leftover 91 with two overlapping lists. Not duplicates.

## Packaging
Title: "Two Gears, No Shared Factor: How Many? | AMC 10 GCD Problem" (59). Thumb hook: **"780? Not quite!"** (trap A).
Pairs considered: (1) chosen; (2) "1,000 Pairs: How Many Share Nothing? | AMC 10 GCD Problem" / "780? Not quite!" (too close to
`coprime-grid-thirty`); (3) "When Do n² + n + 1 and n + 10 Share Nothing? | AMC 10 GCD" / "Count the bad n" (reads like
`square-plus-three-gcd`); (4) "Make This n² Disappear | AMC 10 GCD Problem" / "Think it's 780?" (gives the method away); (5) "The Secret
Number Inside This GCD | AMC 10 GCD Problem" / "What's left over?" (vague). (1) beat (2): the gears give a picture and match the first frame.
**Thumb** (`ThumbFrame`, chip "AMC 10 Practice"): hook "780? Not quite!" at 96 px, "780" in `#ef4343`. Figure, big, right side: the two meshed gears
(7 and 12 teeth) labelled `n^2+n+1` (small gear) and `n+10` (large gear). No 791, no 91, no choice row.

## Global rules
- Never show 791 before sol1-overlap L3 (chime at the END of that line). The question card's choice row is the only exception. Totals jump
  into place: no counter may roll through a choice value.
- Never show 91, or 7 and 13 as "the primes", before sol1-product L3 (91) and sol1-key L3 (7 × 13). The 7-tooth gear is fine.
- Never show 56 or 21 in the variant before variant-sol.
- Colours: multiple of 7 = `#7b61ff`, multiple of 13 = `#f59e0b`, both = split fill of the two, good = `#0cc281`, trap = `#ef4343`, leftover 91 = `#3b82f6`.
- Say "bad" only for n (or n + 10) with a shared factor. Always label the axis or list "n + 10" when the values shown are n + 10, not n.
- Stage above y ≈ 860, math ≥ 48 px, one idea per KaTeX row, rows end before x ≈ 1880.

## Recurring widgets
**Gears**: one helper `Gear(teeth, cx, cy, angle)`, same tooth size on both, so pitch radius = 26 × teeth: 7 teeth → r 182, 12 teeth → r 312.
Centres (560, 470) and (1054, 470), distance 494 = 182 + 312. Tooth height about ±26 around the pitch circle. They turn in opposite directions; angular
speeds in ratio 12 : 7. A tooth of one must sit in a gap of the other at the contact point (742, 470): the small gear has a tooth centred at angle 0 there
and the large gear a gap centred at angle 180° (12 teeth: offset half a pitch, 15°). Check a still for overlap. Teeth counts must be exactly 7 and 12.
For the Thumb and the asked scene scale the same helper; never change teeth counts without the radius.
**Strip**: a number line for n + 10 from 11 to 1010 (X = 160 + 1.6 × (m − 11), so 11 → 160 and 1010 → 1758). It is a bar, not 1000 separate boxes.

## Scenes
**intro**: gears turning slowly from frame 0, "7 teeth" and "12 teeth" under them. L0: one tooth on each gear is coloured; chip "no shared factor → every
pair of teeth meets". L1: the labels gain "n² + n + 1" and "n + 10" above the gears with "n = 2". No other counts.

**question** (L0 name line): the full card is up from the scene start: "For how many integers n with 1 ≤ n ≤ 1000 is gcd(n² + n + 1, n + 10) = 1?" plus the choice row;
small still gears in a corner only if there is room. L1: underline 1 ≤ n ≤ 1000. L2: underline the gcd equation.

**asked**: L0: chip `\gcd = 1`: "no shared factor above 1". L1: row `n=2:\; 7,\ 12`, with `2^2+2+1=7` and `2+10=12`; `\gcd(7,12)=1`, green check. L2: row
`n=4:\; 21,\ 14`, with `4^2+4+1=21` and `4+10=14`; "21 = 7 × 3, 14 = 7 × 2", `\gcd = 7`, red cross.

**try1**: PauseCard, question still visible, `Countdown seconds={5}`.

**sol1-product** ("Solution 1: find the leftover"):
- L0: `n^2+n+1` on top (goal), `n+10` as a coloured tile. L1: `(n+10)(n-9)`, then `= n^2 + 10n - 9n - 90` with 10n and −9n highlighted as they merge into n
  (keep the −90 dim until L2). L2: `= n^2 + n - 90`, −90 lights.
- L3: goal and product aligned, last terms `+1` and `-90` ringed, arrow "+91". Boxed result, the scene's strong beat:
  `n^2+n+1 = (n+10)(n-9) + 91`, with 91 in the leftover blue. The box stays on screen (small, top) through sol1-key.

**sol1-picture** (n = 20): L0: `20^2+20+1 = 421`, `20+10 = 30`. L1: dot array, 30 across × 11 down (pitch 28, from (160, 260)), side labels "30" and "11";
`11 \times 30 = 330`; below it the 91 leftover dots in blue as 3 rows of 30 plus 1, set apart by a gap. Right panel: `421 = 30 \times 11 + 91`, green check.
Tag it "n = 20": the row picture is one example (n − 9 is negative for small n), the algebra holds for every n.

**sol1-key** (boxed identity on top):
- L0: `d \mid n+10` with the gloss "d divides n + 10"; a bracket under `(n+10)(n-9)`: "d divides this". L1: arrow from `n^2+n+1` to 91: "d divides one ⇔ d divides the other".
- L2: `\gcd(n^2+n+1,\ n+10) = \gcd(91,\ n+10)`; the big expression slides out and 91 slides in. Strong beat. L3: `91 = 7 \times 13`.
- L4: "bad: 7 or 13 divides n + 10" (7 purple, 13 orange), "good: everything else" (green).

**sol1-count**: L0: the strip with ends "11" and "1010", label "n + 10"; under it `n: 1 \to 1000`. L1: `7 \times 144 = 1008`, marker at 1008. L2: "7" sits left of the
strip start, struck in red; `144 - 1 = 143`. L3: `13 \times 77 = 1001`, marker at 1001; "13 ≥ 11, so all fit"; `77`. Totals: "multiples of 7: 143", "multiples of 13: 77".

**sol1-overlap**: Venn diagram, two overlapping circles, purple "7" and orange "13", centres (520, 470) and (860, 470), r 260. L0: the lens lights, "multiples of 91".
L1: `91 \times 11 = 1001`; lens shows "11". Then the parts settle as 132 (7 only), 11, 66 (13 only), with totals "143" and "77" above the circles.
L2: `143 + 77 - 11 = 209`. L3: `1000 - 209 = 791`, Answer badge "B) 791", chime at the end.

**sol2-zero** ("Solution 2: loops of 91"): L0: `n + 10 = 0 \Rightarrow n = -10`. L1: `(-10)^2 + (-10) + 1`, then `100 - 10 + 1 = 91`.
L2: the identity with n = −10: `\underbrace{(n+10)}_{0}(n-9) + 91`; the product fades, 91 stays.

**sol2-loop**: board of one loop, n + 10 = 11 to 101, 7 rows × 13 columns, m at row (m − 11) div 13, column (m − 11) mod 13; cell 80 px, top-left (140, 200), ends at
(1180, 760); numbers ≥ 34 px inside the cells, header "n + 10". Compute colours from `m % 7`, `m % 13`; never hand-type them.
- L0: the board sweeps in; behind it, faint edges of more boards, "same pattern every 91". L1: the 13 multiples of 7 turn purple (one per column), "13"; then the 7 multiples of 13 turn
  orange (one full column, the third), "7". L2: 91 (bottom row, third column) gets both colours; right panel `13 + 7 - 1 = 19` bad, then `91 - 19 = 72` good, cells turn green.

**sol2-count**: L0: 11 loop blocks in a row, each "91"; `11 \times 91 = 1001`; the last cell of the last block sticks out, "1 too many". L1: each block shows "72";
`11 \times 72 = 792`. L2: the extra cell is labelled 1011; `1011 = 7 \times 144 + 3`, `1011 = 13 \times 77 + 10`; cell is green. L3: it drops off; `792 - 1 = 791`, green check, soft chime at the end.
L4: two cards: "Lists: any range" and "Loops: range close to whole loops" (1000 ≈ 11 × 91).

**traps** (choice row on top, the current one lit; sums in red):
- L0 A: `1000 - 143 - 77 = 780`. L1: mini Venn, lens "removed twice"; `780 + 11 = 791` in green.
- L2 C: `1000 - 143 = 857`, orange circle hollow, "13 forgotten". L3 E: `1000 - 77 = 923`, purple circle hollow, "7 forgotten".
- L4 D: `1000 - 91 = 909`. L5: "91 = leftover" beside "bad numbers = 209", ≠ between them. Order on screen is A, C, E, D, as spoken.

**variant**: card "For how many integers n with 1 ≤ n ≤ 100 is gcd(n² + n + 1, n + 5) = 1?". **try2**: PauseCard, 5 s, card visible.

**variant-sol**: one row per line. L0: `(-5)^2 + (-5) + 1 = 25 - 5 + 1 = 21 = 3 \times 7`. L1: `n+5: 6 \to 105`. L2: `105 \div 3 = 35`, "3 is below 6", `35 - 1 = 34`.
L3: `105 \div 7 = 15` and `105 \div 21 = 5`. L4: `34 + 15 - 5 = 44`, then `100 - 44 = 56`, Answer badge "56", chime at the end.

**recap**: L0: `\gcd(n^2+n+1,\ n+10) \to \gcd(91,\ n+10)`. L1: small Venn, "add the lists, subtract the overlap". L2: SignOff card from `at(scene, 2, 0.1)`; a small pair of turning gears may sit behind L0–L1.

meta.json: replace the "CHAPTERS" line with the chapter list from `tts.py`.
