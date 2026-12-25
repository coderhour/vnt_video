# Builder brief: 2026-12-24-lcm-twelve-times-gcd

Question `amc_practice_amc10_number_theory_template:c1-180` (AMC 10, level 4): "How many ordered pairs (a, b) of positive integers with a ≤ 100 and
b ≤ 100 satisfy lcm(a, b) = 12 · gcd(a, b)?" Choices (A) 33 (B) 50 (C) 58 (D) 66 (E) 100. Answer **D, 66**. Variant (≤ 90, lcm = 18 · gcd) → **30**.
`verify.py` asserts every number here. 56 lines, `caption_digits: true`, 9 caption overrides (if TTS forces a reword of one of those lines, change its
key in `captions` too). Line numbers are 0-based (L0 = first line of the scene).
Hook pattern: **surprise** (75 and 100 pass the same test as 1 and 12). Sign-off `SignOff text="Keep that pencil moving!"` on recap L3.
Duplicate check: not a duplicate. Nearest: `2026-12-14-lcm-six-times-gcf` (one number fixed at 30, finds n) and `2026-11-18-product-3600-gcf-30`
(fixed product and GCF). Neither has a limit to scale up to, which is the heart of this one.

## Packaging
Title: "75 and 100 Pass. How Many Pairs Do? | AMC 10 LCM and GCD". Thumb hook: **"Think It's 33?"** (trap A).
Pairs considered: (1) chosen; (2) "LCM Is 12 Times the GCD: How Many Pairs? | AMC 10 GCD & LCM" / "Think It's 33?" (near copy of the 12-14 title);
(3) "75 & 100 Pass. Which Pairs Do? | AMC 10 GCD & LCM" / "Same Test?" (hides what is asked); (4) "Same Test as 1 and 12: How Many Pairs? |
AMC 10 GCD LCM" / "75 and 100?" (vague); (5) "33 Pairs, or More? LCM vs GCD | AMC 10 Number Theory" / "Flip It!" (gives the last step away).
(1) beat (2): shorter, the equation reads at a glance, and it stays distinct from the older video.
**Thumb** (`ThumbFrame`, chip "AMC 10 Practice"): hook at 96 px, "33" in `#ef4343`. Figure, big: two number tiles "75" and "100", and under them one
line "LCM = 12 × GCD". No 66, no 25 / 3 / 4 blocks, no dot grid, no choice row.

## Global rules
- Never show 66, "2 × 33", or a ✓ on choice D before sol1-answer L2 (chime at the END of that line). The neutral choice row is the only exception.
  Never show 30 as the variant's answer before variant-sol L4 (chime at the end). No count-up may pass through a choice value; totals jump into place.
- Before sol1-pull: no "25 × 3" split, no leftovers, no list of factor pairs, no dot grid.
- Colours: GCD block purple `#7b61ff`; leftovers primary green `#0cc281`; family 1–12 keeps orange `#f59e0b`; family 3–4 keeps blue `#3b82f6`;
  wrong = `#ef4343`; correct = `#21c45d`.
- On screen use `\gcd` and `\operatorname{lcm}`, and the words "leftovers" and "GCD". No m, n, x or y on screen: the voice never names them.
- Every spoken number is on screen on its line. Math ≥ 48 px, one idea per row, stage above y ≈ 860, rows end before x ≈ 1880.

## Recurring widgets
- **Block strip**: a number = a purple GCD block joined by × to a green leftover block. Equal-size tiles, not area-to-scale bars.
- **Family ladder**: one row of pair chips, "GCD 1, 2, 3 …" above. Row 1–12: (1,12) (2,24) (3,36) (4,48) (5,60) (6,72) (7,84) (8,96), then red (9,108).
  Row 3–4: (3,4) (6,8) (9,12) … (72,96) (75,100); show the first three, "…", and the last two.
- **Dot grid** (sol1-answer L3 only): a across, b UP, 0 to 100, 7 px per unit on both axes: `X = 180 + 7a`, `Y = 830 − 7b`
  (spans X 180–880, Y 130–830). Dot radius 6. Axis labels a, b, 0 and 100. Compute the dots with `gcd`, never hand-type. Four rays from (0, 0):
  b = 12a (8 dots, ends (8,96)), a = 12b (8, ends (96,8)), b = 4a/3 (25, ends (75,100)), a = 4b/3 (25, ends (100,75)).
  Thin guide lines from the corner stop at the last dot. There is no dot at (0, 0).

## Scenes
**intro** (L0): from frame 0, two pair cards side by side, "75 and 100" and "1 and 12". A green ✓ "pass" stamp lands on each as
its numbers are spoken; small header "Secret test". No equation, no GCD or LCM values.

**question**: L0: full question card and choice row, both up from the scene start. L1: underline "a ≤ 100 and b ≤ 100" and "positive integers".
L2: underline "ordered pairs", then highlight `\operatorname{lcm}(a,b) = 12 \cdot \gcd(a,b)`; this is the secret test.

**asked**: L0 two definition cards "GCD: biggest number that divides both", "LCM: smallest positive number both divide into".
L1 `\gcd(75,100)=25`, `\operatorname{lcm}(75,100)=300`. L2 `25 \times 12 = 300` ✓. L3 cards (75, 100) and (100, 75) with "≠" between them.

**try1**: PauseCard, question and choices visible, `Countdown seconds={5}`.

**sol1-pull**:
- L0: tiles 75 and 100, `\gcd = 25` in purple. L1: they open into block strips `75 = 25 × 3`, `100 = 25 × 4`; the two 25 blocks line up in one column.
- L2: ring 3 and 4, tag "leftovers", then "no shared factor > 1".
- L3: a small "what if" side card: `50 = 5 × 10`, `100 = 5 × 20`, red "still share 10" → `50 = 50 × 1`, `100 = 50 × 2`, green "all pulled out".
  Remove it at the end of the line.
- L4: the LCM strip assembles: one 25 block (the two merge into one), then 3, then 4: `\operatorname{lcm} = 25 × 3 × 4`, then `= 300` (matches asked L1).
- L5: rule card: "LCM = GCD × leftover × leftover". Strong teaching beat.

**sol1-split**:
- L0: put "LCM = GCD × 12" under the rule card, so "leftover × leftover = 12". L1: three rows `1 × 12`, `2 × 6`, `3 × 4`, each as spoken.
- L2: `2 = 2 × 1` and `6 = 2 × 3` with both 2s ringed red; strike the row. L3: `\gcd(2,6)=2`, `\operatorname{lcm}(2,6)=6`, `6 = 3 × 2`, red "only 3 times".
- L4: the two remaining rows become the orange card "1 and 12" and the blue card "3 and 4".

**sol1-count**: L0: both family cards with "× GCD" and a "limit 100" wall at the right. L1: orange ladder starts, "bigger = 12 × GCD".
L2: `12 × 8 = 96` ✓, `12 × 9 = 108` ✗ past the wall, badge "8 pairs". L3: blue ladder, "bigger = 4 × GCD".
L4: `4 × 25 = 100` ✓ exactly at the wall, badge "25 pairs"; its last chip is (75, 100), the intro pair: pulse it.

**sol1-answer**: L0: `8 + 25 = 33` in a neutral colour, tag "one order only". L1: chip (75, 100) flips to (100, 75); note "a = b gives LCM = GCD, so never equal".
L2: `2 × 33 = 66`, Answer badge "D) 66", chime at the end. L3: dot grid; draw the four rays one after another from the corner, orange and blue; side labels
"8, 8, 25, 25". The equations stay in the right panel (x ≥ 960).

**sol2-primes**: clear the stage; prime table with columns "2s", "3s", "other primes".
- L0: `12 = 2 × 2 × 3`. L1: header "GCD takes the smaller amount, LCM the bigger amount"; example row 75 and 100: 2s: 0 and 2; 3s: 1 and 0; 5s: 2 and 2.
  (75 = 3 × 5 × 5, 100 = 2 × 2 × 5 × 5.) The smaller of each pair rings purple, the bigger rings green.
- L2: gap row: "2s: gap 2", "3s: gap 1", "others: gap 0 (tie)". L3: card "same number gets all": smaller, then `bigger = 12 × smaller` (orange).
- L4: card "split": `common part × 4` and `common part × 3` (blue). L5: `\text{smaller} = \dfrac{3}{4} × \text{bigger}`.

**sol2-count**: L0: row of multiples of 12: 12, 24, 36, 48, 60, 72, 84, 96, all eight chips, "8" at the end; under 12 a small "with 1".
L1: multiples of 4 as a compact 5 × 5 chip board, 4 to 100, "25"; under 4 "with 3" (any multiple of 4 has a whole 3/4). Note "12 with 1 and 12 with 9 are different pairs".
L2: `8 + 25 = 33`, `2 × 33 = 66` ✓. L3: two cards "Pull out the GCD: works for any multiplier", "Primes: when the multiplier factors easily".

**traps** (choice row on top, the current one lit; sums in red):
- L0 A: `8 + 25 = 33`, "one order only". L1 B: `2 × 25 = 50`, "no 1 and 12", orange card hollow.
- L2 C: `8 + 2 × 25 = 58`, "1 and 12 not swapped". L3 E: `2 × (25 + 25) = 100`. L4: still on E: `12 × 9 = 108 > 100` ✗, "stop at GCD 8".

**variant**: card "a ≤ 90, b ≤ 90", `\operatorname{lcm}(a,b) = 18 \cdot \gcd(a,b)`, "How many ordered pairs?". L0 underline the limits, L1 the equation. No choices.
**try2**: PauseCard with the variant card, `Countdown seconds={5}`.
**variant-sol**: L0 rows `1 × 18`, `2 × 9`, `3 × 6`. L1 strike 3 × 6, both 3s ringed ("both divide by 3"). L2 `18 × 5 = 90` ✓, "5 pairs".
L3 `9 × 10 = 90` ✓, "10 pairs". L4 `5 + 10 = 15`, then `2 × 15 = 30`, Answer badge "30", chime at the end.

**recap**: L0 block strips 75 and 100 again, "no shared factor > 1". L1 "leftover × leftover = how many times bigger the LCM is", `3 × 4 = 12`.
L2 three icons "scale up", "stay within the limit", "both orders". L3 `<SignOff start={at(scene, 3, 0.1)} text="Keep that pencil moving!" />`.
