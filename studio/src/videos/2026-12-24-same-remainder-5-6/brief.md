# 2026-12-24-same-remainder-5-6 (amc_practice_amc8_counting_template:c1-052)
**Answer:** 339, choice C (index 2). **Variant** (1 to 200, by 3 and by 4): 50.

**Prompt (verbatim):** How many whole numbers from \(1\) to \(2025\) leave the same remainder when divided by \(5\) as when divided by \(6\)?
**Choices:** A 335, B 338, C 339, D 340, E 405

**Parent:** 2026-11-18-same-remainder-5-7-9 (TWIN). Reuse its packing trays, number strip with hops, list table, bar model and trap cards.
**Differences:** two trays (5 and 6), not three; hop is +30, not +315; **leftover 0 IS allowed** (remove every "not 0" mark, struck 0 chip
and "can't be zero" chip); Solution 2 counts blocks of 30.

Colours: matches green #0cc281, hops violet #7b61ff, traps red #ef4343. No "mod" or "lcm" notation; write "smallest common multiple".
Line numbers start at 0 in each scene.

## Not on screen before
- 339, or choice C lit: sol1-count:8. The sum's right side stays "?" on :7.
- 30: sol1-list:3. 335 as a count: sol2:6. Variant 50, 12 and 48: variant-answer (50 only on :4).
- No tally that ticks through the choice values. Before the pause the trays are schematic ("..." boxes, "?" in the dish): nothing to count.

## Scenes
- intro:0 two trays, "boxes of 5" and "boxes of 6", each dish holds the same "?" pile, dashed "same?" link between the dishes.
- question:0 full prompt card + choices row at once, mark "1 to 2025"; :1 mark "same remainder", "5", "6"; :2 choices pulse in
  order; :3 name line.
- asked:0 the 5 tray then the 6 tray glows, chip "leftover = remainder"; :1 goal chip "count pile sizes 1 to 2025", chip "0 is allowed".
- try1:0 pause card, 5 s, prompt + choices visible.
- sol1-left:0 parent :0, chips 0 1 2 3 4 under the 5 tray; :1 arrow from the 6 tray to the same chips, all five turn green (parent strikes 0: don't).
- sol1-list:0 strip with +6 hops: 1, 7, 13, 19, 25 (31 as a "..." tile); :1 "÷ 5" row under it: 1 → 1 tick, 7 → 2 cross, 13 → 3 cross; :2 19 → 4
  cross, 25 → 0 cross; :3 31 appears, → 1 tick, 31 = 30 + 1, 30 = 5 × 6.
- sol1-count:0 30 = 6 × 5 = 5 × 6, violet "+30"; :1 row "leftover 1": 1, 31, 61, ...; :2 67 × 30 = 2010, row ends at 2011; :3 ghost 2041
  crossed "> 2025", label "0 to 67 → 68 numbers"; :4 rows "leftover 2" 2 ... 2012, "leftover 3" 3 ... 2013, "leftover 4" 4 ... 2014, each
  labelled 68, 2014 ticked "≤ 2025"; :5 4 × 68 = 272; :6 row "leftover 0": faded 0 tile crossed, then 30, 60, ..., 2010, label 67;
  :7 272 + 67 = ?; :8 reveal 339, badge C (strong beat).
- sol2:0 parent bar model, green leftover piece slides off; :1 the rest cut into fives and into sixes, both end exactly; :2 "smallest
  common multiple of 5 and 6: 30", rest = multiple of 30; :3 "multiple of 30 + 0, 1, 2, 3 or 4"; :4 new: a grid of tiles 1 to 30
  (3 rows of 10), tiles 1, 2, 3, 4, 30 green; :5 label "5 matches", the grid becomes one block in a row of equal blocks; :6 67 blocks (draw
  a few and "..."), end mark 2010, 67 × 5 = 335; :7 last stretch of tiles 2011 to 2025, 2011 to 2014 green; :8 335 + 4 = 339, tick.
- traps:0 A: the row of blocks alone, the last stretch faded out, "335"; :1 B: last stretch with 3 lit, 335 + 3 = 338; :2 14 − 11 = 3 with "so 3 numbers" struck, tiles 2011 to 2014 numbered 1 to 4; :3 D: last stretch with 5 lit, 335 + 5 = 340; :4 tile 2015: "÷ 5 → 0", "÷ 6 → 5", cross;
  :5 E: 2025 ÷ 5 = 405, then tile 5: "÷ 5 → 0", "÷ 6 → 5", cross.
- variant:0 card "1 to 200", tiles 1, 2, 3, ..., 200; :1 card completes "same remainder ÷ 3 and ÷ 4", two schematic trays 3 and 4, "?" dishes. try2:0 pause, 5 s.
- variant-answer:0 chips 0 1 2 under the 3 tray, "smallest common multiple of 3 and 4: 12"; :1 tiles 1 to 12, green 1, 2, 12; :2 16 blocks,
  end mark 192, 16 × 3 = 48; :3 tiles 193 to 200, green 193, 194, 48 + 2 = ?; :4 reveal 50.
- recap:0 +30 hop strip; :1 checklist "one block / full blocks / last stretch"; :2 SignOff "Happy packing!".

## Traps
- A 335: full blocks only, forgets 2011 to 2014.
- B 338: counts three of the last four matches (14 − 11).
- D 340: counts five in the last stretch, but 2015 leaves 0 and 5.
- E 405: every multiple of 5, whatever the sixes leave.

**Thumb:** chip "AMC 8 Practice", hook "When do they match?" (last word red), two trays with the same "?" pile, tag "1 to 2025". No 30, no 339.
