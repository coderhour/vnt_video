# 2026-12-24-five-2026-by-thirteen (amc_practice_amc8_mixed_template:c1-323)
**Answer:** 12, choice E (index 4). **Variant:** 4^43 divided by 17: 13.

**Prompt (verbatim):** What is the remainder when \(5^{2026}\) is divided by \(13\)?
**Choices:** A 0, B 1, C 5, D 8, E 12

**Parent:** 2026-11-15-power-tower-mod-7 (NEAR: plain exponent, no tower).

**Style:** no bank figure, nothing drawn to scale. Every number is on screen when it is said, ≥ 48 px, one equation per row, never a chained
`a × b = c = d + r`. Write "leaves r" in words, no "mod". Primary #0cc281, secondary #7b61ff, traps #ef4343, correct answer #21c45d.
Line numbers count from 0 inside each scene. `question` keeps prompt card + choice row A–E up through try1.
Pause scenes (try1, try2): pause card + `<Countdown seconds={5}>`, the question (try1: also the choices) still visible.

## Scenes
- intro: frame 0, a pile of 5-tiles with counter 2026, then "÷ 13" and an empty "left over: ?" tray.
- question: L1 `5^{2026} ÷ 13`; L2 choices light up one by one.
- asked: L0 `5 × 5 × ⋯ × 5`, brace "2026 fives"; L1 bundles of 13 leave the pile (generic), tray "remainder".
- sol1-loop: ring of 4 empty spots. L1 tag "next = last × 5"; L2 tag "5 × (multiple of 13) = multiple of 13"; L3 spot 1 = 5, `5 × 5 = 25`, `25 − 13 = 12`,
  spot 2 = 12; L4 `12 × 5 = 60`, `4 × 13 = 52`, `60 − 52 = 8`, spot 3 = 8; L5 `8 × 5 = 40`, `40 − 39 = 1`, spot 4 = 1 (gold); L6 `1 × 5 = 5`, arrow back, 5, 12, 8, 1 pulse.
- sol1-spot: L0 2026 with "÷ 4"; L1 `506 × 4 = 2024`, "2 more"; L2 marker stops on spot 2, answer box `?`; L3 `?` → 12, chip E green, chime at the END of the line.
- sol2: L0 `25 = 26 − 1`, `26 = 2 × 13`; L1 `25 × 25 = 625`; L2 `48 × 13 = 624`, `625 = 624 + 1`, "a pair leaves 1"; L3 `2026 ÷ 2 = 1013`, 5-tiles pair into
  25-tiles; L4 25-tiles pair up, one alone; L5 pairs fade to "× 1"; L6 the lone 25 → leaves 12; L7 chip "1 less than a multiple".
- traps: L0 card B (gold spot); L1 cards C and D (spots 1 and 3); L2 "even", spots 1 and 3 crossed; L3 card A; L4 a row of 5-tiles, "no 13 inside".
- variant: card `4^{43} ÷ 17`.
- variant-answer: ring of 4. L0 4, `4 × 4 = 16`, 16; L1 `16 × 4 = 64`, `64 − 51 = 13`, spot 3 = 13; L2 `13 × 4 = 52`, `52 − 51 = 1`, spot 4 = 1;
  L3 `43 = 40 + 3`, `40 = 4 × 10`; L4 marker stops on spot 3, box `?`; L5 the box shows 13, chime.
- recap: L0 the ring; L1 "exponent ÷ spots → steps left"; L2 SignOff "See you at the next one!".

## Traps
- A 0: would need a factor 13; the number is made only of 5s.
- B 1 (bank note): stopped after the full loops (5^2024).
- C 5 (bank note): one extra step.
- D 8: three extra steps.

## Not on screen before
- the ring's values before the line that says them; 12 as the answer before sol1-spot L3; 25 = 26 − 1 before sol2; the variant's ring before variant-answer L0.

## Thumb
Chip "AMC 8 Practice", hook "Can You Tame It?" with a huge 5^2026 and a "÷ 13" badge. No ring, no 12, no choices.
