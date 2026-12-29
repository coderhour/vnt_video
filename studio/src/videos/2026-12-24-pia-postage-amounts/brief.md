# Build brief: 2026-12-24-pia-postage-amounts

AMC 8-style explainer. Question `amc_practice_amc8_counting_template:c1-630` (level 4). Answer **19** (choice E, index 4). Variant answer **9**.
Parent for style only (NEAR): `2026-12-01-stamps-one-combo` (stamp icons, strips); its number chart and swap card do NOT apply.

Prompt (verbatim): "Pia has four \(5\)-cent stamps and three \(8\)-cent stamps. How many different amounts of postage can she make using one or
more of these stamps?" Choices in order: A 7, B 12, C 17, D 18, E 19.

## Global rules
`narration.json` + `verify.py` are the contract; `caption_digits` is on, with `captions` overrides. Lines are 1-based per scene.
Shown == said: put a number on screen on the line that says it. Numbers >= 48 px, one equation per row, no chained equals signs.
No bank figure and no measured length, so nothing is drawn to scale. Prompt card + the five choices appear together on question L1.
Traps: red `#ef4343` card per wrong choice; correct counts green `#21c45d`. Reveal lines get the one strong beat, chime at line end.
try1 / try2: `<Countdown seconds={5}>`; try1 keeps the prompt + choices, try2 only the variant question (no choices).
Stamps: 5¢ teal `#0cc281`, 8¢ purple `#7b61ff`. Not before sol1-count L6: 19, "20 - 1", a tick on E. Not before sol1-count L4: the count 20 (20 as a table cell is fine).
Not before variant-answer: 27, "multiples of 3", "3 + 3 = 6"; 9 only on variant-answer L7.

## Scenes
- **intro**: open drawer with four 5¢ and three 8¢ stamps, a blank envelope, "? ¢".
- **question**: L2 highlight "four 5-cent" / "three 8-cent"; L3 "different amounts", "one or more"; L4 chips pulse.
- **asked**: L1 strip [5¢][8¢] `5 + 8 = 13`; L2 chip "count amounts, once each".
- **sol1-table**: empty grid, 5 columns x 4 rows. L2 column heads 0-4 (teal "how many 5s"); L3 row heads 0-3 (purple "how many 8s").
- **sol1-fill**: one row per line, left to right: 0 5 10 15 20 / 8 13 18 23 28 / 16 21 26 31 36 / 24 29 34 39 44; "+8" arrow between rows.
- **sol1-count**: L1-2 last digits light up, row tags "0, 5", "3, 8", "1, 6", "4, 9"; L3 "no matches"; L4 `4 × 5 = 20`, 0 box pulses;
  L5 0 box crossed out, `20 - 1 =` with an empty box; L6 19, tick on E.
- **sol2**: L1-2 two pickers: 0-4 (5 choices), 0-3 (4 choices); L3 `5 × 4 = 20`; L4 balance: extra 8s against extra 5s;
  L5 8, 16, 24 each tagged "not a multiple of 5"; L6 `20 - 1 = 19`; L7 pill "too many stamps for a table?".
- **traps** (the finished grid small on the right, its boxes light up):
  - A 7 (L1): only the top row and left column without 0, `4 + 3 = 7`.
  - B 12 (L2-3): only the inner 4 x 3 block, `4 × 3 = 12`; then one 5¢ stamp alone, tick.
  - D 18 and C 17 (L4-5): `19 - 1 = 18` and `19 - 2 = 17`, "matching pairs?"; then the last-digit tags again, "no matches".
- **variant / try2**: five 3¢ (teal), two 6¢ (amber) stamps, question card.
- **variant-answer**: L1 [3¢][3¢] = [6¢]; L2 "multiples of 3"; L3 `15 + 12 = 27`; L4 number strip 3, 6, 9, 12, 15 fills (3s only);
  L5 18, 21 (one 6), 24, 27 (two 6s); L6 `27 ÷ 3 =`; L7 9.
- **recap**: L1 card "multiply the choices → check for matches"; L2 two columns "no match: take away the empty mix" / "match: count amounts";
  L3 `<SignOff text="See you next time!" />`.

## Thumb
Chip "AMC 8 Practice"; hook **"Any Doubles?"** (red "Doubles?"). Figure: four 5¢ and three 8¢ stamps fanned on an envelope with "? ¢". No grid, no 20.

## As built
Scenes follow the plan above. Differences: the table grid is 5 cols x 4 rows with round heads (0-4 teal, 0-3 purple); sol2 L4 has no balance: one 8¢ stamp "× ?" (extra 8s), "same cents?", one 5¢ stamp "× ?" (extra 5s), so no unequal amounts look equal;
traps D 18 and C 17 share one card (`19 - 1 = 18`, `19 - 2 = 17`, "matching pairs?"), then the last-digit tags + "no matches" on L5; sol2 L6 shows `20 - 1 = 19`;
asked and try1 show all seven stamps; variant-answer L3 shows five 3¢ = 15¢ and two 6¢ = 12¢.
