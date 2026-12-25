# 2026-12-24-three-2025-by-eleven (amc_practice_amc8_mixed_template:c1-327)
**Answer:** 1, choice A (index 0). **Variant:** 2^62 divided by 31: 4.

**Prompt (verbatim):** What is the remainder when \(3^{2025}\) is divided by \(11\)?
**Choices:** A 1, B 3, C 4, D 5, E 9

**Parent:** 2026-12-21-seventy-digit-sum (NEAR: its remainder strip idea, with a ring of 5 spots here). Sibling with the same scenes: 2026-12-24-three-45-by-eleven.

**Style:** no bank figure, nothing drawn to scale. Every number is on screen when it is said, ≥ 48 px, one equation per row, never a chained
`a × b = c = d + r`. Write "leaves r" in words, no "mod". Primary #0cc281, secondary #7b61ff, traps #ef4343, correct answer #21c45d.
Line numbers count from 0 inside each scene. `question` keeps prompt card + choice row A–E up through try1.
Pause scenes (try1, try2): pause card + `<Countdown seconds={5}>`, the question (try1: also the choices) still visible.

## Scenes
- intro: frame 0, `3 × 3 × 3 × ⋯ × 3` running off the screen, counter climbs to 2025.
- question: L1 `3^{2025} ÷ 11`; L2 choices light up one by one.
- asked: L0 long strip of blank digit boxes, tag "967 digits"; L1 tag "leftover after the 11s".
- sol1-chain: L0 empty round of 5 spots on a ring (spot numbers only); L1 tag "next = last × 3"; L2 tag "3 × (multiple of 11) = multiple of 11";
  L3 spot 1 = 3, `3 × 3 = 9`, spot 2 = 9; L4 `9 × 3 = 27`, `27 − 22 = 5`, spot 3 = 5; L5 `5 × 3 = 15` → spot 4 = 4, `4 × 3 = 12` → spot 5 = 1 (gold);
  L6 `1 × 3 = 3`, arrow from spot 5 back to spot 1, tag "repeats every 5".
- sol1-rounds: L0 the ring 3, 9, 5, 4, 1 with "5, 10, 15, …" at the gold spot; L1 2025 with the last digit ringed; L2 `2025 = 5 × 405`, tag "405 full rounds,
  0 steps left"; L3 a marker runs round and stops on spot 5, answer box `?`; L4 `?` → 1, chip A green, chime at the END of the line.
- sol2: L0 five 3-tiles merge into 243; L1 `22 × 11 = 242`, `243 = 242 + 1`; L2 `(242 + 1) × (242 + 1)`; L3 2 × 2 area grid, three pieces tagged "has an 11",
  the 1 × 1 corner glows; L4 more 243s join, "leaves 1" stays; L5 `3^{2025}` = 243 × 243 × ⋯, brace "405 groups"; L6 chip "1 more than a multiple".
- traps: L0, L1 card B, L1 adds `2025 = 11 × 184 + 1` and `3^1 = 3`; L2 `÷ 5` ticked, `÷ 11` crossed; L3 cards E and D with the ring spots 2 and 3; L4 card C, spot 4.
- variant: card `2^{62} ÷ 31`.
- variant-answer: L0 ring of 5: 2, 4, 8, 16, then `32 = 31 + 1` → 1; L1 arrow back to spot 1, "every 5"; L2 `62 = 60 + 2`, `60 = 12 × 5`; L3 marker stops on
  spot 2, box `?`; L4 the box shows 4, chime.
- recap: L0 ring with the gold 1; L1 "exponent ÷ length → steps left"; L2 "0 steps left → 1"; L3 SignOff "See you in the next round!".

## Traps
- B 3 (bank note): one step left over; also 2025 ÷ 11 leaves 1 and 3^1 = 3.
- C 4: one step short, 3^2024.
- D 5: three extra steps.
- E 9 (bank note): two extra steps.

## Not on screen before
- the ring's values before the line that says them; 243 before sol2 L0; 1 as the answer before sol1-rounds L4; the variant's ring before variant-answer L0.

## Thumb
Chip "AMC 8 Practice", hook "Too Big to Write?" with a huge 3^2025 and a "÷ 11" badge. No ring, no 243, no 1, no choices.
