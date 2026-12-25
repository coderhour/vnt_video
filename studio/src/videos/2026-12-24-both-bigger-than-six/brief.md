# Build brief: 2026-12-24-both-bigger-than-six

Question `amc_practice_amc8_number_theory_template:c1-006` (level 4). Answer **B = 3** (index 1): (12, 90), (18, 60), (30, 36). Variant answer **7**.
NEAR `2026-12-24-gcf-six-lcm-360` (same GCF 6, LCM 360, ordered, under 100): its block and pair-card helpers fit sol1; never its numbers or swap arrows.
Siblings in this batch, `2026-12-24-two-digit-gcf-eight` and `2026-12-24-gcf-nine-lcm-270`, also split 30. This video's own look: primes DEALT like cards to two hands.
`narration.json` and `verify.py` are the contract. L0 = first line. 1920×1080, stage above y ≈ 860, maths ≥ 48 px. Badge "AMC 8-style". Pauses hold 5. Chime at the end of both reveals.

Prompt (verbatim): "Two whole numbers \(a\) and \(b\), with \(6 < a < b\), have greatest common factor \(6\) and least common multiple \(180\). How many such pairs \((a, b)\) are there?"
Choices: A 2, B 3, C 4, D 6, E 8.

## Not on screen too early
- 3 as a count of pairs, or ✓ on B: not before sol1-pairs L6. No pair cards before their lines.
- Variant count 7: not before variant-answer L5; no list of its pairs before that (L5 may then show all seven).
- Nothing to scale.

## Scenes
- **intro**: two face-down cards behind a sign "bigger than 6". No values.
- **question**: prompt card and choices at L0; L1 marks "6 < a < b"; L2 marks a as the smaller, then "greatest common factor 6"; L3 marks "least common multiple 180"; L4 pulses the choices.
- **asked**: L0, L1 definition chips. L2 number line from 0 with 6 as an open circle, arrow to the right, "a > 6".
- **try1**: pause card, question and choices visible.
- **sol1-split**: L0 blocks `a = [6][x]`, `b = [6][y]`. L1 chip "x and y share no factor bigger than 1". L2 a 2 in both, 6 and 2 merge into 12 on both, ✗.
  L3 bar `[6] [x] [y]`. L4 `LCM = 6 × x × y`. L5 `6 × xy = 180`, then `xy = 180 ÷ 6 = 30`.
- **sol1-pairs**: L0 split chips 1×30, 2×15, 3×10, 5×6. L1 faint 6×5 appears as the flip of 5×6; "list done". L2 `30 = 2 × 3 × 5`, all chips stay. L3 `(6, 180)` ✗ "6 is not bigger than 6". L4 `(12, 90)` ✓, `(18, 60)` ✓.
  L5 `(30, 36)` ✓, no total. L6 "3 pairs", ✓ on B.
- **sol2** (new): L0 `180 = 6 × 2 × 3 × 5`. L1 two hands, each holding a 6 card; cards 2, 3, 5 in the middle. L2 the 2 on both hands, ✗ "GCF grows to 12". L3 each prime with a left and a right arrow,
  `2 × 2 × 2 = 8`. L4 one deal and its mirror image collapse into one, `8 ÷ 2 = 4`. L5 the deal with an empty hand: (6, 180) struck, `4 − 1 = 3`.
- **traps** (red cards): L0 C 4: (6, 180) and the three pairs. L1 (6, 180): "GCF 6" ✓, "LCM 180" ✓, "a > 6" ✗. L2 D 6: `3 × 2`. L3 "a < b: one order". L4 E 8: `4 × 2`. L5 A 2: chip 5×6 missing from the list.
- **variant**: card "4 < a < b, greatest common factor 4, least common multiple 840. How many pairs (a, b)?" **try2**: pause.
- **variant-answer**: L0 `840 ÷ 4 = 210 = 2 × 3 × 5 × 7`. L1 four cards, two hands. L2 `2 × 2 × 2 × 2 = 16`, `16 ÷ 2 = 8`. L3 `(4, 840)` struck. L4 `8 − 1`. L5 `= 7` green, then the list small:
  (8, 420), (12, 280), (20, 168), (24, 140), (28, 120), (40, 84), (56, 60).
- **recap**: L0 two hands with the GCF card each, primes between. L1 chip "no prime in both hands"; `<SignOff start={at(scene, 1, 0.6)} text="Happy dealing!" />`.

## Traps in one line each
A 2 misses a split · C 4 keeps (6, 180) · D 6 both orders · E 8 both mistakes.

## Thumb
Chip "AMC 8 Practice", hook **"Who's Hiding?"**. Figure: two face-down cards behind a "> 6" sign, chips "GCF 6" and "LCM 180". No pairs, no count.
