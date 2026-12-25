# Build brief: 2026-12-24-sixth-child-median
AMC 8-style, `amc_practice_amc8_mixed_template:c1-248` (level 4). Answer **1** (choice B, index 1); the new child is 161 cm. Variant (puppies) answer **2** pounds; new puppy 19.
Nearest: `2026-11-17-mean-median-up-2` (NEAR, a different problem: greatest median). Nothing to reuse except its row-of-numbers idea.
Lines are 1-based per scene. Line numbers follow `narration.json`; `verify.py` holds the maths. `caption_digits` on. Badge "AMC 8-style · Level 4".
One equation per row, numbers ≥ 48 px. Reveals: own line, chime at line end. Traps red `#ef4343`, correct green `#21c45d`.
question L1 shows the full prompt card + choice row; choice chips pulse as said. try1 / try2: pause card, 5 s, question still visible.

Prompt (verbatim): "The table shows the heights of five children. A sixth child joins them, and the mean height of the group goes up by \(2\) cm. By how many centimeters does the median height go up?"
Choices, in order: A 0, B 1, C 2, D 3, E 11.

Table (bank figure): Ava 140, Ben 152, Cara 145, Dan 158, Eva 150, in this order.

## Must not be on screen early
- Before the pause: no sorted line, no 149 / 151 / 161, no order of heights, no figures of children drawn to height (table only).
- 161 not before sol1-total L5. "+1" and a tick on B not before sol1-median L7.
- Variant: 13, 14, 19 as the new puppy and the sorted row not before variant-answer; the answer 2 only at L5.

## Scenes
- **intro**: the table, a sixth empty column with "?" slides in; two chips "mean ↑", "median ?".
- **question**: L1 card; L3 each table cell pulses; L4 the sixth column and "mean + 2 cm"; L5 choices.
- **asked**: L1 mini picture: "mean = total shared equally", "median = middle, in order"; L2 chips "mean: + 2 cm", "median: ?".
- **sol1-total**: L1-2 `140 + 152 + 145 + 158 + 150 = 745`, `745 ÷ 5 = 149`; L3 `149 + 2 = 151`; L4 `6 × 151 = 906`; L5 `906 − 745 = 161`, the sixth column fills.
- **sol1-median**: L1 table columns slide into order 140, 145, 150, 152, 158 as five standing bars (heights may be exaggerated from a common base, order true);
  L2 marker on Eva; L3 161 joins at the right end; L4 bracket over seats 3 and 4 (Eva, Ben); L5 `(150 + 152) ÷ 2 = 151`; L6 `151 − 150 = ?`; L7 `= 1`, B ticks.
- **sol2**: L1-2 a line at 151 with five short bars "average 2 below", `5 × 2 = 10`; L3 `151 + 10 = 161`; L4 ghosts of the new child at several places right of Ben,
  bracket stays on Eva and Ben; L5 "taller than Ben → + 1"; L6 pill "when to use it".
- **variant / try2**: five puppies tagged 16, 8, 19, 10, 12 and a sixth "?"; chip "mean + 1".
- **variant-answer**: L1 `65 ÷ 5 = 13`, `13 + 1 = 14`; L2 `6 × 14 = 84`, `84 − 65 = 19`; L3 row 8, 10, 12, 16, 19, 19 with 12 marked as old median;
  L4 bracket 12 and 16 → 14, `14 − 12 = ?`; L5 `= 2`; L6 "mean + 1, median + 2".
- **recap**: L1 new mean → new total → new child; L2 line up → new middle; L3 sign-off "See you next time!".

## Traps (one card each)
A 0: "the median can't change" (L1-2). C 2: the mean's rise (L3). E 11: 161 − 150, the new child isn't the middle (L4-5).
D 3: needs 153, taller than Ben 152, but the middle is between Eva and Ben (L6).

## Thumb
Chip "AMC 8 Practice", hook **"New Kid, New Middle?"** (red "Middle?"). Figure: the five-column table in its given order plus an empty "?" column. No 161, no sorted row, no 1.
