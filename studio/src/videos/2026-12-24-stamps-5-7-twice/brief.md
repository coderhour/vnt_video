# Build brief: 2026-12-24-stamps-5-7-twice
AMC 8-style, `amc_practice_amc8_counting_template:c1-663` (level 5). Answer **7** (choice B, index 1): 35, 40, 42, 45, 47, 49, 50.
Variant (4¢ and 9¢, amounts 1 to 60, exactly two combinations) answer **13**.
Parent: `2026-12-01-stamps-one-combo` (3¢/5¢, exactly ONE way). Reuse its Composition: same stamps, number chart, swap card.
Lines are 1-based per scene. `narration.json` + `verify.py` are the contract.

Prompt (verbatim): "Using only \(5\)-cent and \(7\)-cent stamps, for how many of the amounts \(1, 2, 3, \ldots, 50\) cents are there
exactly two different combinations of stamps?"  Choices, in order: A 6, B 7, C 8, D 12, E 15.

## Global rules
- Stamps: 5¢ teal `#0cc281`, 7¢ purple `#7b61ff` (parent: 3¢ teal, 5¢ purple). Change EVERY 3¢/5¢ label, strip and legend.
- "7" as a stamp value is fine anywhere. Not on screen before sol1-second L6: ✓ on choice B, "7 amounts", `= 7` after `4 + 2 + 1`,
  the list of the seven amounts as an answer. Before the pause: no chart dots, no 35, no "swap".
- Not before variant-answer: 13, 36, 72, "9 fours = 4 nines". variant / try2 show only the question (no choices).
- No figure in the bank, nothing to scale. Shown == said. One equation per row. Numbers ≥ 48 px.
- Reveals (sol1-second L6, variant-answer L7): strong beat, chime at line end.

## Scenes
- **intro**: parent's, stamps 5¢ and 7¢; no "Lucia" name tag; pill "exactly 2 ways?" on "exactly two ways".
- **question**: parent's; prompt card + choice row together on L1. L2 highlight "only 5-cent and 7-cent stamps"; L3 "1, 2, 3, …, 50"
  and "exactly two different combinations"; L4 chips pulse 6, 7, 8, 12, 15.
- **asked**: L1 row "combination = how many 5s + how many 7s", strips [5¢][7¢] and [7¢][5¢] (one stamp each, not 5 × 7) with "same". L2 row `12 = 5 + 7`, grey tag
  "1 combination → doesn't count".
- **try1**: pause card, countdown 5, prompt + choices visible.
- **sol1-first**: parent's chart 1–50 (5 rows × 10). Layers are by number of SEVENS and step +5 (each layer fills two columns):
  L2 "0 sevens" teal 5, 10 … 50 (10 cells); L3 "1 seven" purple 7, 12 … 47 (9); L4 "2 sevens" amber 14, 19 … 49 (8);
  L5 "3 sevens" 21, 26 … 46 (6), then "4 sevens" 28, 33 … 48 (5), two more legend colours; L6 sweep glow, tag "1 dot at most".
  Do not outline the 12 empty cells here (their count is trap D).
- **sol1-second**: second dots, cells turn green when they get one (here TWO dots = what we count; the parent greys them).
  L1 "5 sevens" 35, 40, 45, 50; L2 "6 sevens" 42, 47; L3 "7 sevens" 49, then a chip "8 sevens = 56 > 50, too much" (not struck);
  L4 single-dot cells dim, the two-dot cells stay lit; L5 row `4 + 2 + 1` (tags "5 sevens", "6 sevens", "7 sevens"); L6 `= 7`, chip B ✓.
- **sol2** (parent's swap card): L1 the finished dotted chart (35 ringed), then strips seven 5¢ and five 7¢, each `= 35` (small stamps: 7 in a row must fit); L2 ⇄ flip.
  L3 rows 1 to 4 sevens = 7, 14, 21, 28, each tagged "not a multiple of 5"; L4 rule card "2nd combination ⇔ amount − 35 can be made";
  L5 chip "3rd needs 35 + 35 = 70 > 50"; L6 compact chart: 1–34 dim, 35–50 lit, strip under it "amount − 35: 0 … 15";
  L7 in the strip 0, 5, 7, 10, 12, 14, 15 turn green one by one, "0 = no stamps ✓"; L8 "+35" arrows to 35, 40, 42, 45, 47, 49, 50,
  tag "7 again"; L9 pill "chart too long? use the swap".
- **traps** (one red card per wrong choice, mini chart on the right, with its dots from D on):
  - L1–2 A 6: strip 0 … 15 with 0 left out → 6; then the 35 = seven 5s / five 7s strips, green.
  - L3–4 C 8: list 35, 40, 45, 50 (fives) + 35, 42, 49 (sevens) + 47, both 35s circled → 8; merge the two 35s into one.
  - L5–6 D 12: the 12 empty cells 1, 2, 3, 4, 6, 8, 9, 11, 13, 16, 18, 23 pulse red → 12; tag "0 combinations".
  - L7–8 E 15: cells 36–50 boxed → 15; then `36 − 35 = 1`, tag "1 cent can't be made".
- **variant / try2**: parent's, stamps 4¢ and 9¢, card "amounts 1 to 60", "exactly two combinations: how many?".
- **variant-answer**: L1 strips nine 4¢ and four 9¢, `= 36`; L2 chip `36 + 36 = 72 > 60, too much` (not struck), strip 0 … 24; L3 0, 4, 8, 12, 16, 20, 24 → 7;
  L4 9, 13, 17, 21 → 4; L5 18, 22 → 2 (three rows, one colour each); L6 `7 + 4 + 2`; L7 `= 13`, badge "13 amounts".
- **recap**: L1 swap card seven 5s ⇄ five 7s; L2 card "one swap away → count what can be made"; L3 `<SignOff text="Happy mailing!" />`.

## Thumb
Chip "AMC 8 Practice", hook **"Double Postage?"** (red "Postage?"). Figure: one big 5¢ stamp and one big 7¢ stamp on an envelope with a "?".
Do NOT adapt the parent's thumb strips: seven 5s against five 7s is this video's key idea. No 35, no 7 as a count, no choices.
