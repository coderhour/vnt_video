# Build brief: 2026-12-24-six-houses-three-colors

Question `amc_practice_amc8_counting_template:c1-750` (Level 5). Answer **30** (choice C, index 2). Variant (5 houses, 4 colors, same rules) **288**.
Prompt (verbatim): "Six houses stand in a row. Each house is red, blue or green. Houses next to each other must be different colors, and no
color is used more than twice. How many ways can the houses be painted?" Choices A–E: 18, 24, 30, 36, 90.
Parent: `2026-11-18-beads-no-three` (rows of colored beads; only its row + right-panel layout fits). Glue scenes: like
`2026-12-01-twin-cards-apart` sol1-glue / sol1-fix. Siblings with the same count: `2026-12-24-lucas-block-tower`, `2026-12-24-six-flags-in-a-row`;
**Solution 1 here (paint freely, remove) is its own idea**. Every label says **AMC 8**.
`narration.json` + `verify.py` are the contract. Lines are 1-based within each scene. No bank figure, nothing to measure.

## Visual vocabulary
- **House**: 130×130 px body + 60 px roof, door (a letter R/B/G/Y once painted), small number 1–6 under it (≥ 48 px); street line y ≈ 520; pitch 170 px, first x ≈ 150. Unpainted = light
  grey outline. Red `#e8604c`, blue `#3b82f6`, green `#2f9e6e`, yellow `#f2b632`. Keep `#ef4343` / `#21c45d` for trap and success marks only.
- **Glued houses**: two houses under one wide roof (semi-detached). **Touch mark**: red bracket between the two houses.
- KaTeX rows ≥ 56 px below the street (y 620–850), ending before x ≈ 1880.

## Must not be on screen
- 30 anywhere but the choice chip before sol1-sum L5 (L4 shows `96 − 66 =` with an empty box).
- 96, 24, 72, 66 or any working before the pause ("exactly twice" in asked L2 is fine).
- 288 not before variant-ans L6; 36 there only from L3.

## Scenes
- **intro**: six grey houses get painted one after another; two reds side by side flash a bracket + ✗ and one is repainted. No numbers.
- **question**: full prompt card + choice row from L1. L3 underline both rules. L5 chips pulse.
- **asked**: L1 two rule cards: "neighbors can’t match" (R R ✗) and "3 of one color: too many" (R R R ✗). L2 `3 × 2 = 6`: three buckets, each marked "exactly 2".
- **try1**: pause card, Countdown 5.
- **sol1-free** (new): L1 rule card 2 greys out ("later"). L2 counts above the houses: 3, 2, 2, 2, 2, 2. L3 `3 × 2×2×2×2×2 = 96`.
- **sol1-where** (new): L1 brackets around houses 1-2, 3-4, 5-6. L2 one red dot per bracket. L3 red on 2 (right), red on 4 ✓, then red on 3 instead: bracket + ✗.
  L4 four mini streets with reds at 1-3-5, 1-3-6, 1-4-6, 2-4-6.
- **sol1-count** (new): L1 street 1-3-5: 2 above houses 2, 4, 6; `2×2×2 = 8`. L2 street 1-3-6: "2" over the 4-5 pair (BG / GB), "2" over house 2; `2 × 2 = 4`.
  L3 mirror pairs side by side (1-3-6 ↔ 1-4-6, 1-3-5 ↔ 2-4-6): 1-4-6 `4`, 2-4-6 `8`; `8 + 4 + 4 + 8 = 24`. L4 `3 × 24 = 72`.
- **sol1-sum**: L1 street R B R B R B with "3 reds ✓", "3 blues ✓", "counted twice!". L2 the 3 + 3 rows alternate two colors, `3 × 2 = 6`. L3 `72 − 6 = 66`. L4 `96 − 66 =`. L5 `30`, chip C green, chime at END.
- **sol2-glue**: L1 R R B B G G houses. L2 `6×5×4×3×2×1 = 720`, `720 ÷ 2 ÷ 2 ÷ 2 = 90`. L3 [RR] B B G G, "5 pieces". L4 `5×4×3×2×1 = 120`, `120/4 = 30`. L5 `90 − 3 × 30 = 0` "?".
- **sol2-fix**: L1 street G R R B B G with a −1 under both the "R touch" and "B touch" cards. L2 `4×3×2×1 = 24`, `24/2 = 12`, `3 × 12 = 36`. L3 street R R B B G G, tally "−3 +3" (then "−1" in L4).
  L4 [RR][BB][GG] `3×2×1 = 6`, `36 − 6 = 30`. L5 when-to-use pill.
- **traps**, one red card per choice: E `90` with neighbors touching; D `90 − 90 + 36`, last −6 missing; B `36 − 2×6 = 24`; A `36 − 3×6 = 18`.
- **variant / try2**: five grey houses, four paint pots R B G Y, both rule cards, no choices. Countdown 5.
- **variant-ans**: L1 `4 × 3×3×3×3 = 324`. L2 reds at 1, 3, 5. L3 `3 × 3 = 9` over houses 2 and 4, `4 × 9 = 36`. L4 "3 + 3 = 6 houses" vs 5. L5 `324 − 36 =`.
  L6 `288`, chime at END.
- **recap**: L1 cards "easier rule first" → "take away the rule breakers" → L2 "any row taken away twice?". L2 `<SignOff text="Happy painting!" />` from "Happy painting" on.

## Thumb
Chip "AMC 8 Practice". Hook 96 px: **"Paint This Street"**. Figure: six houses R B R G G B (only the greens touch), red bracket on them, a paint roller.
Not a valid street, no numbers, no choices.
