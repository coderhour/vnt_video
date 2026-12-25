# Build brief: 2026-12-24-thirty-cents-three-stamps

AMC 8-style explainer. Question `amc_practice_amc8_counting_template:c1-646` (level 4). Answer **7** (choice C, index 2). Variant answer **9**.
Parent for style only (NEAR): `2026-12-01-stamps-one-combo` (stamp icons, strips). Its chart and swap card do NOT apply.

Prompt (verbatim): "A post office sells \(3\)-cent, \(5\)-cent and \(10\)-cent stamps. How many different combinations of stamps give exactly
\(30\) cents of postage?" Choices in order: A 5, B 6, C 7, D 8, E 10.

## Global rules
`narration.json` + `verify.py` are the contract; `caption_digits` is on, with `captions` overrides. Lines are 1-based per scene.
Shown == said: put a number on screen on the line that says it. Numbers >= 48 px, one equation per row, no chained equals signs.
No bank figure and no measured length, so nothing is drawn to scale. Prompt card + the five choices appear together on question L1.
Traps: red `#ef4343` card per wrong choice; correct counts green `#21c45d`. Reveal lines get the one strong beat, chime at line end.
try1 / try2: `<Countdown seconds={5}>`; try1 keeps the prompt + choices, try2 only the variant question (no choices).
Stamps: 3¢ teal `#0cc281`, 5¢ purple `#7b61ff`, 10¢ amber `#f5a524`. Not before sol1-more L6: the count 7, a tick on C.
Before the pause show only the strip of six 5¢ stamps (asked L2). Not before variant-answer: 0 / 5 / 10 fours; 9 only on variant-answer L7.

## Scenes
- **intro**: envelope with a "30¢" slot, three stamp sheets beside it.
- **question**: L2 the three stamps; L3 highlight "different combinations", "exactly 30 cents"; L4 chips pulse.
- **asked**: L1 [3¢][5¢] same as [5¢][3¢], tag "same combination"; L2 six 5¢ stamps on the envelope `= 30`.
- **sol1-start**: L2 four empty case rows: 0, 1, 2, 3 tens (amber stamps at the left of each row).
- **sol1-none** (row 0): L1 "30 left"; L2 0, 3, 6 fives leave 30, 15, 0, ticks; L3 1, 2, 4, 5 fives leave 25, 20, 10, 5, crosses
  ("not a multiple of 3"); L4 "3 ways".
- **sol1-more**: L1 row 1 "20 left": 1 five leaves 15, 4 leave 0, "2 ways"; L2 0, 2, 3 fives leave 20, 10, 5, crosses;
  L3 row 2 "10 left": 2 fives tick, 0 and 1 leave 10 and 5, crosses, "1 way"; L4 row 3 "0 left", "1 way"; L5 `3 + 2 + 1 + 1 =`; L6 7, tick on C.
- **sol2**: L1 purple + amber strip "multiple of 5"; L2 `30` minus it, teal part "multiple of 5 too"; L3 0, 5, 10 threes = 0, 15, 30, and struck 15 threes = 45;
  L4 row "0 threes": 0 to 3 tens, "4 ways"; L5 row "5 threes", 15 left: 0 or 1 ten, "2 ways"; L6 row "10 threes", "1 way"; L7 `4 + 2 + 1 = 7`;
  L8 pill "all but one share a factor".
- **traps** (the four case rows of sol1 on the right):
  - B 6 (L1): row "3 tens" missing, `7 - 1 = 6`.
  - A 5 (L2): rows "2 tens" and "3 tens" missing, `3 + 2 = 5`.
  - D 8 (L3-4): in row "2 tens" a third 10¢ drops in; it equals row "3 tens": "counted twice".
  - E 10 (L5): guessed `4 + 3 + 2 + 1 = 10` against the real 3, 2, 1, 1.
- **variant / try2**: stamps 4¢ (teal), 5¢, 10¢; "exactly 40 cents".
- **variant-answer**: L1 "4s make a multiple of 5"; L2 0, 5, 10 fours = 0, 20, 40; L3 0 to 4 tens "5 ways"; L4 20 left, 0 to 2 tens "3 ways"; L5 "1 way";
  L6 `5 + 3 + 1 =`; L7 9.
- **recap**: L1 case rows; L2 "biggest: 4 cases" next to "odd one out: 3 cases"; L3 `<SignOff text="See you at the mailbox!" />`.

## Thumb
Chip "AMC 8 Practice"; hook **"Pick Your Stamps"** (red "Stamps"). Figure: envelope with an empty "30¢" slot, one stamp of each kind. No combination that works.
