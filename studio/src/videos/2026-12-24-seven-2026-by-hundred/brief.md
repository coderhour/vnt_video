# 2026-12-24-seven-2026-by-hundred (amc_practice_amc8_mixed_template:c1-321)
**Answer:** 49, choice D (index 3). **Variant:** 43^83 divided by 100: 7.

**Prompt (verbatim):** What is the remainder when \(7^{2026}\) is divided by \(100\)?
**Choices:** A 1, B 7, C 43, D 49, E 51

**Parent:** 2026-11-15-power-tower-mod-7 (NEAR: plain exponent, no tower). 2026-11-18-tens-digit-3-2026 has 7^2026 as its variant (tens digit): space them apart.

**Style:** no bank figure, nothing drawn to scale. Every number is on screen when it is said, ≥ 48 px, one equation per row, never a chained
`a × b = c = d + r`. Write "leaves r" in words, no "mod". Primary #0cc281, secondary #7b61ff, traps #ef4343, correct answer #21c45d.
Line numbers count from 0 inside each scene. `question` keeps prompt card + choice row A–E up through try1.
Pause scenes (try1, try2): pause card + `<Countdown seconds={5}>`, the question (try1: also the choices) still visible.

## Scenes
- intro: frame 0, `7^{2026}` over a long strip of blank digit boxes, tag "1713 digits"; "÷ 100" slides in.
- question: L1 `7^{2026} ÷ 100`; L2 choices light up one by one.
- asked: L0 "÷ 100 → last two digits"; L1 `365 → 65`, the 3 greys out; L2 the last two boxes of the strip ringed, still `?`.
- sol1-list: ring of 4 empty spots. L1 tag "hundreds × 7 = hundreds"; L2 spot 1 = 07, `7 × 7 = 49`, spot 2 = 49;
  L3 `49 × 7 = 343`, the 3 hundreds greys out, spot 3 = 43; L4 `43 × 7 = 301`, spot 4 = 01 (gold); L5 `1 × 7 = 7`, arrow back to spot 1, "every 4".
- sol1-rounds: L0 2026 with "÷ 4"; L1 `4 × 506 = 2024`; L2 `2026 − 2024 = 2`, "2 steps"; L3 marker on spot 1, then moves one step, answer box `?`;
  L4 `?` → 49, chip D green, chime at the END of the line.
- sol2: L0 pairs of 7-tiles → 49-tiles; L1 `2026 ÷ 2 = 1013`; L2 `50 × 49 = 2450`; L3 `2450 − 49 = 2401`, the 01 ringed; L4 `…01 × …01 = …01`;
  L5 49-tiles pair up, one alone; L6 `…01 × 49 = …49`; L7 chip "square ends in 01".
- traps: L0 card A (gold spot); L1 cards B and C (spots 1 and 3); L2 spots 2 and 4 glow, "even"; L3 card E, `100 − 49 = 51`; L4 the ring's four endings 07, 49, 43, 01.
- variant: card `43^{83} ÷ 100`.
- variant-answer: ring of 4 empty spots. L0 spot 1 = 43, `43 × 43 = 1849`, keep 49 in spot 2; L1 `49 × 43 = 2107`, keep 07; L2 `7 × 43 = 301`, keep 01, "every 4"; L3 `83 = 80 + 3`, `80 = 4 × 20`;
  L4 marker stops on spot 3, box `?`; L5 the box shows 7, chime.
- recap: L0 two boxes "last two digits"; L1 the ring with the gold 01; L2 SignOff "See you at the next giant number!".

## Traps
- A 1 (bank note): stopped after the full rounds (7^2024).
- B 7: one extra step instead of two.
- C 43 (bank note): three extra steps.
- E 51: 100 − 49; no power of 7 ends in 51.

## Not on screen before
- the ring's values before the line that says them; 49 as the answer before sol1-rounds L4; 2401 before sol2 L3; the variant's 2107 or 07 before variant-answer L1; 7 as its answer before L5.

## Thumb
Chip "AMC 8 Practice", hook "1713 Digits. Now What?" with a digit strip ending in two `?` boxes. No ring, no 49, no choices.
