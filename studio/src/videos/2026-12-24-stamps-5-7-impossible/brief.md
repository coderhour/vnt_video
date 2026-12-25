# Build brief: 2026-12-24-stamps-5-7-impossible

AMC 8-style explainer. Question `amc_practice_amc8_mock_test_template:c2-839` (level 4). Answer **12** (choice C, index 2). Variant answer **7**.
Style parents (NEAR): `2026-12-24-stamps-5-7-twice` / `2026-12-01-stamps-one-combo` (stamps, number chart). Here cells only turn "works" / "fails": no
second dots, no swap card.

Prompt (verbatim): "A post office has only \(5\)-cent and \(7\)-cent stamps. How many positive whole-number amounts of cents cannot be made
using these stamps?" Choices in order: A 10, B 11, C 12, D 13, E 23.

## Global rules
`narration.json` + `verify.py` are the contract; `caption_digits` is on, with `captions` overrides. Lines are 1-based per scene.
Shown == said: put a number on screen on the line that says it. Numbers >= 48 px, one equation per row, no chained equals signs.
No bank figure and no measured length, so nothing is drawn to scale. Prompt card + the five choices appear together on question L1.
Traps: red `#ef4343` card per wrong choice; correct counts green `#21c45d`. Reveal lines get the one strong beat, chime at line end.
try1 / try2: `<Countdown seconds={5}>`; try1 keeps the prompt + choices, try2 only the variant question (no choices).
Stamps: 5¢ teal `#0cc281`, 7¢ purple `#7b61ff`. 12 as a chart cell or choice chip is fine; the count 12 and a tick on C only at sol1-run L7.
No fail list or red cells before sol1-run L4; no 5-wide chart before sol2 (it is the key idea: sol1 uses a chart 10 wide).
Not before variant-answer: 3-wide chart, 16, 13; the count 7 only on variant-answer L6 (cell 7 on the chart stays unlabelled).

## Scenes
- **intro**: post office counter, a parcel stamped "can't pay!", blank amount.
- **question**: L2 the two stamps, "only"; L3 highlight "cannot be made"; L4 chips pulse.
- **asked**: L1 "as many as you like"; L2 `5 + 7 + 7 = 19` tick, 8 cross; L3 `8 - 5 = 3`, `8 - 7 = 1`, both "no stamp for that".
- **sol1-mark**: chart 1-30, 3 rows of 10. L2 every multiple of 5 to 30; L3 7, 12, 17, 22, 27; L4 14, 19, 24, 29; L5 21, 26, then 28.
- **sol1-run**: L1 box round 24-28; L2 box jumps +5; L3 all from 24 on shaded green; L4 1, 2, 3, 4, 6, 8, 9, 11 turn red one by one, "8";
  L5 13, 16, 18, 23, "4 more"; L6 `8 + 4 =`; L7 12, tick on C.
- **sol2**: new chart 5 wide, rows 1-5 … 26-30. L1 arrow down "+5"; L2 column below a working cell greens; L3 "which cell is first?";
  L4 5, 7, 14, 21, 28 light up in turn (tags 0 to 4 sevens); L5 one ring per column; L6 red cells above: none, 2, then 4 and 9 (counts 0, 1, 2);
  L7 above 21: 1, 6, 11, 16 (4), above 28: 3, 8, 13, 18, 23 (5); L8 `1 + 2 + 4 + 5 = 12`; L9 pill "big stamps? use columns".
- **traps** (sol1 chart small, right):
  - E 23 (L1): 23 circled, "largest fail, not how many".
  - B 11 (L2): the 11 green cells up to 23 lit.
  - A 10 (L3-4): list cut after 16, then 18 and 23 drop in; "5 in a row, then stop".
  - D 13 (L5): 24 wrongly red, then `5 + 5 + 7 + 7 = 24` turns it green.
- **variant / try2**: stamps 3¢ (teal) and 8¢ (purple), question card.
- **variant-answer**: L1 chart 3 wide, 1-18; L2 ring 3, 8, 16; L3 2 and 5 red ("2"); L4 1, 4, 7, 10, 13 red ("5"); L5 `2 + 5 =`; L6 7.
- **recap**: L1 the 5-wide chart with its rings; L2 `<SignOff text="Bye for now!" />`.

## Thumb
Chip "AMC 8 Practice"; hook **"Impossible Postage?"** (red "Postage?"). Figure: a 5¢ and a 7¢ stamp by a parcel with a red "? ¢" tag. No chart, no 23.
