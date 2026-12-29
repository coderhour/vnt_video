# Build brief: 2026-12-24-glasses-share-drops
AMC 8-style, `amc_practice_amc8_mock_test_template:c2-040` (level 4). Answer **20** (choice C, index 2). Variant (hats at camp) answer **60**.
Nearest: `2026-11-17-team-girls-zoe-max` (NEAR, other problem). New visuals: a 60-dot group and percent bars.
Lines are 1-based per scene. Line numbers follow `narration.json`; `verify.py` holds the maths. `caption_digits` on. Badge "AMC 8-style · Level 4".
One equation per row, numbers ≥ 48 px. Reveals: own line, chime at line end. Traps red `#ef4343`, correct green `#21c45d`.
question L1 shows the full prompt card + choice row; choice chips pulse as said. try1 / try2: pause card, 5 s, question still visible.

Prompt (verbatim): "A group of 60 kids is on a trip. Of the girls, \(30\%\) wear glasses. Of the boys, \(60\%\) wear glasses. Of the whole group, \(40\%\) wear glasses. Then some boys who do not wear glasses join the group, and now \(30\%\) of the group wears glasses. How many boys joined?"
Choices, in order: A 10, B 15, C 20, D 30, E 40.

## Must not be on screen early
- Before the pause: three percent chips (girls 30%, boys 60%, group 40%) and "60 kids". No 24, no 40 girls / 20 boys, no bar whose added part is drawn to scale: draw the added part as a "?" tab.
- 24 not before sol1-same L3; 80 not before sol1-group L3; 20 and the tick on C only at sol1-group L5.
- Variant: 28 and 140 not before variant-answer; 60 only at L4.

## Scenes
- **intro**: a group blob, a few boys walk in, a percent chip with a down arrow and no numbers.
- **question**: chips appear as said (L2 60 kids, girls 30%; L3 boys 60%, group 40%; L4 "+ ? boys, no glasses", group 30%); L5 choices.
- **asked**: L1 the three chips each with its whole; L2 "+ ?" tab, "no glasses".
- **sol1-same**: L1-2 purple block "with glasses" gets a lock, "stays the same"; L3 `10% of 60 = 6`, `40% of 60 = 24`.
- **sol1-group**: L1 the locked 24 in a longer bar, "30%"; L2 `24 ÷ 3 = 8` = 10%; L3 ten blocks of 8, `10 × 8 = 80`; L4 `80 − 60 = ?`; L5 `= 20`, C ticks.
- **extra**: L1 girls 30% / boys 60% chips with "?"; L2 number line 30, 40, 60 with gaps 10 and 20; L3 "40 girls, 20 boys"; L4 `30% of 40 = 12`, `60% of 20 = 12`, `12 + 12 = 24`;
  L5 two separate tags "20 boys at the start" and "20 boys joined".
- **sol2**: table rows `24 / 70 ≈ 34%`, `24 / 75 = 32%`, `24 / 80 = 30%` ✓ on L2-4; L5 rows + 30, + 40 greyed "below 30%"; L6 pill.
- **variant / try2**: "80 kids, 35% wear hats" → "+ ? kids, no hats" → "20%".
- **variant-answer**: L1 `10% = 8`, `30% = 24`, `5% = 4`, `24 + 4 = 28`; L2 `28 = 1/5`, `5 × 28 = 140`; L3 `140 − 80 = ?`; L4 `= 60`.
- **recap**: L1 the lock on the block; L2 "same number, new percent → new total"; L3 sign-off "Take care!".

## Traps
A 10 = 40 − 30, percents of different wholes (L1-2). B 15: gives 32% (L3). D 30: the percent itself (L4). E 40: the girls at the start (L5).

## Thumb
Chip "AMC 8 Practice", hook **"Who Walked In?"** (red "In?"). Figure: a group with some glasses icons and a "+ ?" tab of boys. No 24, no 80, no 20.

## As built (where it differs from the plan above)
- Colours: girls pink, boys blue, with glasses purple, hats orange. Glasses / lock / kid icons are drawn in `Composition.tsx`.
- intro: 7 kids and 3 boys walking in (illustration only, no numbers), "% ↓" chip, "+ ? boys".
- question / asked: five cells in a row (girls 30%, boys 60%, all 60 kids 40%, dashed "+ ? boys, no glasses" → new group 30%); try1 has them as one row of pills.
- sol1-same L3: 60 dots in ten columns of 6 (one column = 10%). sol1-group: the same 24 dots regroup into three columns of 8, then ten columns = 80; the last 20 turn blue on "Twenty!".
- extra: the "12 + 12 = 24 ✓" check stays until "there" in L5, then the two tags.
- traps: four cards (A, B, D, E); only the wrong "N boys" is struck, never the true equation.
- answers: "= ?" swaps in place; chip C gets a corner ✓ badge; confetti bursts lower left.
- recap: sign-off starts on "dinner" in L3.
