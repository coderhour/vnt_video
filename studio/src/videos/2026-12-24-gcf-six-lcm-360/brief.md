# Build brief: 2026-12-24-gcf-six-lcm-360

Question `amc_practice_amc8_number_theory_template:c1-423` (level 5). Answer **B = 4** (index 1): (24, 90), (30, 72) and both flips. Variant answer **6**.
Parent (NEAR): `2026-11-18-product-3600-gcf-30`; copy its Composition helpers (`PairCard`, `Tile`, `MathChip`, `TrapHead`, `ChoiceRow`), never its numbers.
Sister in this batch: `2026-12-24-same-divisor-count-pair` (GCF 12, divisor counts); keep the two visually apart: here a "limit 100" gate, there divisor counters.
`narration.json` (50 lines) and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene). 1920×1080, y down, stage above
y ≈ 860, maths ≥ 48 px. Badge "AMC 8-style". Pauses hold 5 (`Countdown seconds={5}`). SFX: chime at the END of both reveal lines, ticks on both pauses.

Prompt (verbatim): "How many ordered pairs \((a, b)\) of positive integers less than \(100\) have greatest common factor \(6\) and least common multiple \(360\)?"
Choices: A 2, B 4, C 6, D 8, E 12.

## Not on screen too early
- 4 as a count of pairs, or ✓ on B: not before sol1-pairs L6 (L5 may show `2 × 2`, no result). No "4 pairs" for the list of partner pairs before traps L3.
- 6 as the variant's count: not before variant-answer L5 (L4 shows `3 × 2`). No pair card (24, 90) or (30, 72) before sol1-pairs L4.

## Scenes
- **intro**: two blank number tiles `?` and `?` slide under a bar "less than 100". No values.
- **question**: full prompt card up at L0; L1 marks "ordered pairs … less than 100"; L2 marks "GCF 6" and "LCM 360" (spelled out); L3 choices one by one; L4 name line, nothing new.
- **asked**: L0 parent asked L0 chip. L1 new chip "least common multiple = smallest positive number that a and b both go into". L2 parent asked L2 swap cards.
- **try1**: parent.
- **sol1-split** (parent sol2-split): L0 blocks `a = [6][x]`, `b = [6][y]`. L1 chip "x and y share no factor bigger than 1". L2 parent's merging blocks,
  6 and 2 merge into 12 on both, ✗. L3 a bar built from three tiles as named: `[6]`, `[x]`, `[y]`. L4 `LCM = 6 × x × y`.
  L5 `6 × xy = 360`, then `xy = 360 ÷ 6 = 60`.
- **sol1-pairs**: L0 six split chips 1×60, 2×30, 3×20, 4×15, 5×12, 6×10, each as said. L1 2×30 and 6×10 struck, "share a 2".
  The four left become PairCards ×6: L2 `(6, 360)` ✗ "over 100"; L3 `(18, 120)` ✗ "over 100"; L4 `(24, 90)` ✓ and `(30, 72)` ✓.
  L5 swap arrows, `2 × 2`. L6 `= 4`, flips (90, 24), (72, 30) appear, B badge, confetti.
- **sol2-packs** (new): L0 `6 = 2 × 3`. L1 `360 = 2·2·2 × 3·3 × 5` as prime tiles. L2 two boxes a and b, each holding `[6]`; left over: tiles 2, 2, 3, 5.
  L3 the two 2s join into one pack `4`. L4 packs `4`, `3`, `5` in a row above the boxes; small red ghost: the same pack in both boxes, "GCF grows" ✗.
- **sol2-fit** (new): L0 pack 5 drops in a: `6 × 5 = 30`; pack 4 hovers: `30 × 4 = 120`, over the 100 bar. L1 pack 4 drops in b: `6 × 4 = 24`.
  L2 pack 3 in b: `(30, 72)` ✓; then pack 3 in a: `(90, 24)` ✓ (jump, don't tween). L3 the boxes trade names (now b holds the 5): `(72, 30)`, `(24, 90)`; `2 + 2 = 4`.
  L4 tip card "Tight limit? Biggest pack first."
- **traps** (red cards): L0 A 2: (24, 90), (30, 72), flips ghosted, "order matters". L1 C 6: those two + (18, 120), `3 × 2 = 6`. L2 circle 120, "over 100"; strike.
  L3 D 8: the 4 cards incl. (6, 360), (18, 120), `4 × 2 = 8`; strike. L4 E 12: all six split chips, `6 × 2 = 12`, "no checks"; strike.
- **variant**: card "How many ordered pairs of positive whole numbers less than 150 have greatest common factor 5 and least common multiple 420?". **try2**: parent.
- **variant-answer**: L0 `420 ÷ 5 = 84`, `xy = 84`. L1 chips 1×84, 3×28, 4×21, 7×12 (nothing else listed). L2 `(5, 420)` ✗ "over 150".
  L3 `(15, 140)`, `(20, 105)`, `(35, 60)` ✓. L4 `3 × 2`. L5 `= 6` badge.
- **recap**: L0 parent recap L0 blocks. L1 chip as sol1-split L1. L2 `<SignOff start={at(scene, 2, 0.1)} text="Happy pair hunting!" />`.

## Traps in one line each
A 2 one order only · C 6 keeps (18, 120) · D 8 ignores the limit · E 12 every split of 60, both ways.

## Thumb
Chip "AMC 8 Practice", hook **"Do They Fit?"** ("Fit?" red; never "two": 2 is choice A); figure: two big `?` tiles under a bar "less than 100", chips "GCF 6" and "LCM 360". No pairs, no answer.
