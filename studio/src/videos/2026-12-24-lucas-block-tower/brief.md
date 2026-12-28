# Build brief: 2026-12-24-lucas-block-tower

Question `amc_practice_amc8_counting_template:c1-253` (Level 5). Answer **30** (choice B, index 1). Variant (2 red, 2 green, 1 yellow) **12**.
Prompt (verbatim): "Lucas stacks \(2\) identical red, \(2\) identical green and \(2\) identical yellow blocks in a tower. How many
towers have no two blocks of the same color touching?" Choices A–E: 24, 30, 36, 48, 90.
Parent: `2026-12-01-twin-cards-apart` (8 number cards in a row, AMC 10). Every label here says **AMC 8**.
`narration.json` + `verify.py` are the contract. Lines are 1-based within each scene. No bank figure, nothing to measure.

## Visual vocabulary (replaces the parent's cards)
- **Block**: rounded rect 170×84 px, solid colour + darker rim + small letter R / G / Y (≥ 48 px). Red `#e8604c`, green `#2f9e6e`, yellow
  `#f2b632` (dark letter). Keep `#ef4343` / `#21c45d` for trap and success marks only.
- **Tower**: blocks stacked upward, 6 high = 6·84 + gaps ≈ 540 px, x ≈ 300–470, base y ≈ 800. All spoken orders read BOTTOM to TOP.
- **Glued block**: two same-colour blocks in one outline 170×172 with a glue bar over the seam. **Touch mark**: red bracket beside the seam.
- Right panel x 900–1860: KaTeX rows ≥ 56 px. Lists of towers may lie on their side (left = bottom, tag "bottom → top").

## Must not be on screen
- 30 anywhere but the choice chip before sol1-sum L2. In sol1-glue write the glued count only as `120/4` (NOT 30) and `3 × 120/4 = 90`.
- No glue, gaps, totals or tower counts before the pause. No 12 as the variant's answer, and no `24/2 = 12` in the variant scenes, before variant-ans L5 (sol1-fix L4 does show `24/2 = 12`).

## Scenes
As built (differs from the plan below): asked L2 pill "swap twins = same tower" replaces "twins never touch"; sol2-drop shows gap arrows (amber = a yellow must
go there, violet = free gaps) and `5×4÷2 = 10`; the pill reads "Good when one pair drops in last"; variant-ans also shows `4×3×2×1 = 24`.
- **intro**: six loose blocks beside a base plate; two reds drop together, red bracket + ✗, spring apart. No numbers but the 6 blocks and 3 colours.
- **question** (parent `question`): full prompt card + choice row from L1. L3 tint the colour pairs. L4 underline the rule. L5 chips pulse.
- **asked** (parent `asked`): L1 arcs link twins, "never touch". L2 two reds swap, "= same tower". L3 tower R G R Y G Y (bottom to top) builds, green ✓.
- **try1**: pause card, Countdown 5.
- **sol1-total** (parent `sol1-total`): L2 `6×5×4×3×2×1 = 720` with R₁R₂G₁G₂Y₁Y₂ blocks. L3 `÷2 ÷2 ÷2`, `720/8 = 90`.
- **sol1-glue** (parent `sol1-glue`): L1 reds slide into [RR]; five pieces [RR] G G Y Y. L2 `5×4×3×2×1 = 120`, `120/4`. L3 chips "R touch 120/4",
  "G touch 120/4", "Y touch 120/4", then `3 × 120/4 = 90`.
- **sol1-fix** (parent `sol1-fix`, one step shorter): L1 `90 − 90 = 0` with "?" and the good tower R G R Y G Y. L2 tower R R G G Y… drawn as
  Y R R G G Y (two touches), flashes in both the R and G chips. L3 [RR] [GG] Y Y. L4 `4×3×2×1 = 24`, `24/2 = 12`, pairs RG, RY, GY, `3 × 12 = 36`.
  L5 tower R R G G Y Y, tally "−3 +3". L6 [RR][GG][YY] `3×2×1 = 6`, tally "−1".
- **sol1-sum**: L1 `90 − 90 + 36 − 6 =`; L2 `30`, chip B green, chime at END.
- **sol2-setup** (parent `sol2-setup`): L1 stack of R and G only (R G G R), `4×3×2×1 = 24`, `24/4 = 6 stacks`. L2 five dashed gap slots incl. bottom and top. L3 two Y in one gap ✗;
  then one Y goes between the G's and the bracket turns green.
- **sol2-drop** (new table, 3 columns): L1 no touch: RGRG, GRGR. L2 `5×4/2 = 10`, `2 × 10 = 20`. L3 one touch: RGGR, GRRG. L4 forced gap glows,
  4 others pulse, `2 × 4 = 8`. L5 two touches (the last 2 of the 6 stacks): RRGG, GGRR, each → one tower, `2 × 1 = 2`. L6 `20 + 8 + 2 = 30`. L7 when-to-use pill.
- **traps**: ladder 90 → 0 → 36 → 30. One card per choice:
  - E 90: every tower, no rule. C 36: stops before −6. A 24: `36 − 6 − 6`.
  - D 48 (L4–L5): `3×2×2×2×2×1 = 48`; then R G R G with two yellows left, YY bracket ✗.
- **variant / try2**: five blocks R R G G Y loose; "no two of the same color touch"; no choices. Countdown 5.
- **variant-ans**: L1 `120/4 = 30`. L2 `24/2 + 24/2 = 24` (don't write the 12s). L3 [RR][GG] Y, `3×2×1 = 6`. L4 `30 − 24 + 6 =`. L5 `12`, chime at END.
- **recap**: L1 glued block; L2 sign strip "− + −"; L3 `<SignOff text="See you at the next one!" />`.

## Thumb
Chip "AMC 8 Practice". Hook 96 px: **"Matching? Don't Touch"**. Figure: a big tower, bottom to top R G Y Y R G (only the yellows touch), red bracket on the
yellow seam. Not a valid tower, no numbers, no choices.
