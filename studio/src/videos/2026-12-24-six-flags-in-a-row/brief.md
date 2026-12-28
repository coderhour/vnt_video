# Build brief: 2026-12-24-six-flags-in-a-row

Question `amc_practice_amc8_mixed_template:c1-494` (Level 5). Answer **30** (choice C, index 2). Variant (2 red, 2 blue, 1 green, 1 yellow) **84**.
Prompt (verbatim): "Six flags hang in a row: \(2\) red, \(2\) blue and \(2\) green. Flags of the same color look the same. No two flags of the
same color may hang next to each other. How many different rows are possible?" Choices A–E: 6, 24, 30, 36, 90.
Parent: `2026-12-01-twin-cards-apart` (its glue scenes = our Solution 2). Sibling `2026-12-24-lucas-block-tower` has the same maths with blocks and
opens with gluing; here **Solution 1 is a branching tree**, so the two look different. Every label says **AMC 8**.
`narration.json` + `verify.py` are the contract. Lines are 1-based within each scene. No bank figure, nothing to measure.

## Visual vocabulary
- **Flag**: pennant 140×164 px hanging from a slightly sagging string (y = 230), 6 slots with 170 px pitch, letter R / B / G / Y ≥ 48 px. Red `#e8604c`,
  blue `#3b82f6`, green `#2f9e6e`, yellow `#f2b632`. Keep `#ef4343` / `#21c45d` for trap and success marks only.
- **Glued flags**: two flags under one wide outline with a glue bar. **Touch mark**: red bracket over the seam.
- KaTeX rows ≥ 56 px, end before x ≈ 1880; stage above y ≈ 860. Tree nodes = mini flags 76×92 px.

## Must not be on screen
- 30 anywhere but the choice chip before sol1-sum L2; no "6 × 5 = 30" before it (L1 shows `6 × 5 =` with an empty box).
- No starts / finishes / tree / glue before the pause. The number 5 (finishes) not before sol1-sum L1.
- 84 not before variant-ans L5.

## Scenes
- **intro**: six flags blowing on the string in the order R B B G R G; the two B's bump, red bracket + ✗. No numbers.
- **question** (parent `question`): full prompt card + choice row from L1. L2 tint the colour words. L4 underline the rule, then the question. L5 chips pulse.
- **asked**: L1 row R B R G B G gets ✓; R B B with bracket ✗. L2 two reds swap, "= same row".
- **try1**: pause card, Countdown 5.
- **sol1-start**: L1 empty string, 6 slots. L2 slot 1 "3", slot 2 "2", `3 × 2 = 6 starts`. L3 R B hang; colour names swap to e.g. G R and back. L2 also lists the six starts at the right. L4 `6 starts × ? finishes`.
- **sol1-tree** (new): R B on the left. L1 bank of left-over flags: R, B, G, G. L2 slot 3 forks into R (upper) and G (lower), B struck. L3 upper bank: B, G, G.
  L4 upper path G B G, badge "1 way". L5 lower bank: R, B, G. L6 fork to R or B. L7 each fork ends in 2 orders: (R) B G, G B; (B) R G, G R. L8 `2 × 2 = 4`.
- **sol1-sum**: L1 `1 + 4 = 5`, `6 × 5 =`. L2 `30`, chip C green, chime at END.
- **sol2-glue** (parent `sol1-total` + `sol1-glue`): L2 `6×5×4×3×2×1 = 720`. L3 `÷2 ÷2 ÷2 → 90`. L4 [RR] B B G G. L5 `120/4 = 30`. L6 `90 − 3 × 30 = 0` "?".
- **sol2-fix** (parent `sol1-fix`, one step shorter): L1 row G R R B B G flashes in both the R and B chips. L2 [RR][BB] G G. L3 `4×3×2×1 = 24`, `24/2 = 12`, pairs RB, RG, BG,
  `3 × 12 = 36`. L4 row R R B B G G, tally "−3 +3". L5 [RR][BB][GG] `3×2×1 = 6`, `36 − 6 = 30`. L6 when-to-use pill. The "touch" chips (R, B, G) sit at the right of the string.
- **traps**, one red card per choice: E 90 no rule; D `90 − 90 + 36 = 36`, last −6 missing; B `36 − 6 − 6 = 24`; A the 6 starts only, ghost tag "× 5".
- **variant / try2**: loose flags R R B B G Y, rule tag, no choices. Countdown 5.
- **variant-ans**: L1 `720/4 = 180`. L2 `120/2 = 60`, `60 + 60 = 120`. L3 [RR][BB] G Y `= 24`. L4 `180 − 120 + 24 =`. L5 `84`, chime at END.
- **recap**: L1 one start fanning into 5 finishes, `6 starts × 5 finishes`; L2 sign strip "− + −"; L3 `<SignOff text="See you at the next one!" />`.

## Thumb
Chip "AMC 8 Practice". Hook 96 px: **"No Matching Neighbors"**. Figure: string with flags R G G B R B (only the greens touch), red bracket on them.
Not a valid row, no numbers, no choices.
