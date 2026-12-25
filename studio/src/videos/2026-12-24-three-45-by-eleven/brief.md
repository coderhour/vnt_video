# 2026-12-24-three-45-by-eleven (amc_practice_amc8_number_theory_template:c1-494)
**Answer:** 1, choice A (index 0). **Variant:** 5^20 divided by 31: 25.

**Prompt (verbatim):** What is the remainder when \(3^{45}\) is divided by \(11\)?
**Choices:** A 1, B 3, C 4, D 5, E 9

**Parent:** 2026-12-21-seventy-digit-sum by wording; really a TWIN of 2026-12-24-three-2025-by-eleven (same base, divisor and choices). Build after it and reuse
its scenes; the two solutions swap places here.

**Style:** no bank figure, nothing drawn to scale. Every number is on screen when it is said, ≥ 48 px, one equation per row, never a chained
`a × b = c = d + r`. Write "leaves r" in words, no "mod". Primary #0cc281, secondary #7b61ff, traps #ef4343, correct answer #21c45d.
Line numbers count from 0 inside each scene. `question` keeps prompt card + choice row A–E up through try1.
Pause scenes (try1, try2): pause card + `<Countdown seconds={5}>`, the question (try1: also the choices) still visible.

## Scenes
- intro: frame 0, 45 tiles "3" in 3 loose rows of 15 (rows of 5 or 9 would hint at the grouping), counter "22 digits".
- question: as in the sibling, `3^{45} ÷ 11`. asked: L0 `3 × 3 × ⋯ × 3`, brace "45 threes"; L1 same tag as the sibling.
- sol1-hunt: number line pieces (not to scale) with multiples of 11 as tall ticks. L1 27 = 22 + 5, 81 = 77 + 4; L2 `3^5 = 243`;
  L3 = sibling sol2 L1.
- sol1-groups: L0 to L2 = sibling sol2 L2 to L4 (area grid); L3 the 45 tiles regroup into 9 rows of 5, `45 = 9 × 5`; L4 "0 left over", answer box `?`;
  L5 `?` → 1, chip A green, chime at the END of the line.
- sol2: L0 header; L1 to L6 = sibling sol1-chain L1 to L6: L0 empty round of 5 spots on a ring (spot numbers only); L1 tag "next = last × 3"; L2 tag "3 × (multiple of 11) = multiple of 11";
  L3 spot 1 = 3, `3 × 3 = 9`, spot 2 = 9; L4 `9 × 3 = 27`, `27 − 22 = 5`, spot 3 = 5; L5 `5 × 3 = 15` → spot 4 = 4, `4 × 3 = 12` → spot 5 = 1 (gold);
  L6 `1 × 3 = 3`, arrow from spot 5 back to spot 1, tag "repeats every 5".
  L7 `45 = 9 × 5`, marker stops on the gold spot 5; L8 chip "no handy power".
- traps: L0, L1 card E, nine "leaves 1" groups with + signs crossed out and × signs put in; L2, L3 card B, L3 adds `45 = 11 × 4 + 1` and `3^1 = 3`; L4 card C
  (3^44, ring spot 4); L5 card D (one group of five 3-tiles).
- variant: card `5^{20} ÷ 31`.
- variant-answer: L0 three 5-tiles merge into 125; L1 `4 × 31 = 124`, `125 = 124 + 1`; L2 20 tiles as 6 groups of 3 plus 2; L3 groups fade to "leaves 1",
  `5 × 5 = ?`; L4 25, chime; L5 `25 < 31`.
- recap: L0 a group with "leaves 1"; L1 full groups fade, leftovers glow; L2 SignOff "Until next time!".

## Traps
- B 3 (bank note): one 3 left over; also 45 ÷ 11 leaves 1 and 3^1 = 3.
- C 4: one step short, 3^44.
- D 5: the size of a group.
- E 9: the nine groups' ones added instead of multiplied.

## Not on screen before
- groups of five or 243 before sol1; the ring before sol2; 1 as the answer before sol1-groups L5; 25 before variant-answer L4 (125 is fine from L0).

## Thumb
Chip "AMC 8 Practice", hook "22 Digits by Hand?" with a cloud of 3-tiles and a "÷ 11" badge. No groups of five, no 243, no choices.
