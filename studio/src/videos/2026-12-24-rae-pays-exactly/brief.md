# Build brief: 2026-12-24-rae-pays-exactly

AMC 8-style explainer. Question `amc_practice_amc8_counting_template:c1-655` (level 4). Answer **27** (choice C, index 2). Variant answer **17**.
No parent scenes to reuse (NEAR): draw new. Coins: quarter 25¢ (grey-blue, largest), dime 10¢ (silver, smallest), nickel 5¢ (warm grey).

Prompt (verbatim): "Rae has \(3\) quarters, \(5\) dimes and \(2\) nickels. How many different amounts can she pay exactly, using one or more of
these coins?" Choices in order: A 24, B 26, C 27, D 28, E 71.

## Global rules
`narration.json` + `verify.py` are the contract; `caption_digits` is on, with `captions` overrides. Lines are 1-based per scene.
Shown == said: put a number on screen on the line that says it. Numbers >= 48 px, one equation per row, no chained equals signs.
No bank figure and no measured length, so nothing is drawn to scale. Prompt card + the five choices appear together on question L1.
Traps: red `#ef4343` card per wrong choice; correct counts green `#21c45d`. Reveal lines get the one strong beat, chime at line end.
try1 / try2: `<Countdown seconds={5}>`; try1 keeps the prompt + choices, try2 only the variant question (no choices).
Key visual: a **ruler strip of cells 5, 10, …, 135** (3 rows of 9, or one long strip), empty at first; cells fill as amounts are covered.
Do not show the strip, its end 135 or its number of cells before sol1. Not before sol1-quarters L9: 27, a tick on C.
Not before variant-answer: 85; 17 only on variant-answer L4.

## Scenes
- **intro**: pocket spills ten coins: 3 quarters, 5 dimes, 2 nickels; "? ¢" on a price tag.
- **question**: L2 coin groups labelled ×3, ×5, ×2; L3 highlight "different amounts", "one or more"; L4 chips pulse.
- **asked**: L1 values 25¢, 10¢, 5¢; L2 one dime and two nickels, both 10¢, bracket "1 amount".
- **sol1-small**: L1 quarters move aside; L2 cells 10, 20, 30, 40, 50 fill; L3 5, 15, 25, …, 55 fill; L4 60 fills; L5 bracket "5 to 60".
- **sol1-quarters**: four bars over the strip. L1 bar slides right by 25; L2 bar "25 to 85"; L3 overlap 25-60 glows;
  L4 bars "50 to 110" and "75 to 135"; L5 all overlaps glow, strip full; L6 all ten coins `= 135`;
  L7 tag "every coin: a multiple of 5"; L8 `135 ÷ 5 =` empty box; L9 27, tick on C.
- **sol2**: L1 `75 + 50 + 10 = 135`; L2 "at most 27"; L3 5-60 fill; L4 two trays "keep" / "pay"; L5 keep 5…60 ↔ pay 130…75, cells 75-130 fill;
  L6 keep 0, pay 135; L7 `25 + 40 = 65`, `25 + 45 = 70`, last two cells; L8 "all 27".
- **traps**:
  - E 71 (L1-2): `4 × 6 × 3 = 72`, `72 - 1 = 71`; one dime vs two nickels, "same amount".
  - D 28 (L3): a 0¢ cell stuck to the front of the strip, crossed out.
  - B 26 (L4-5): `27 - 1 = 26`; strip starts at 5, "0 was never in it".
  - A 24 (L6): `4 × 6 = 24`, nickels faded out.
- **variant / try2**: 2 quarters, 3 dimes, 1 nickel, question card.
- **variant-answer**: L1 strip fills 5-35; L2 bars 25-60, 50-85; L3 overlaps glow, `85 ÷ 5 =`; L4 17.
- **recap**: L1 "count amounts, not ways"; L2 bars slide once more; L3 `<SignOff text="Keep counting!" />`.

## Thumb
Chip "AMC 8 Practice"; hook **"Empty Your Pocket"** (red "Pocket"). Figure: the ten coins and a price tag "? ¢". No total, no strip.

## As built
Strip cells (3 rows of 9, 5…135) appear only when covered (no empty slots before sol2 L2, so 135 / 27 cells never show early). Bars on a 0-135 axis sit under the strip in
sol1-quarters (bar "5 to 60" slides +25, bands glow behind the bars); the coins row + `135¢ = all ten coins` replace the bars at L6; `135 ÷ 5 = ▢` fills with 27 on L9 (C ticks).
sol2: empty slots from L2, keep/pay cards L4–L6. Traps: one red card per wrong choice with a ✗ dot (equations are never struck). Variant answer: 17 cells, bars 5-35 / 25-60 / 50-85.
Thumb: ten coins + "? ¢" tag, hook "Empty Your Pocket".
Review: sol2 L1 shows the ten coins above the sum; trap E labels 4, 6, 3 ("0 to 3 quarters", …); variant-answer L1 shows 3 dimes + 1 nickel; the pay card is violet.
