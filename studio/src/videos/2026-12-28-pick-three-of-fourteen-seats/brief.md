# Build brief: 2026-12-28-pick-three-of-fourteen-seats

Question `amc_practice_amc10_counting_template:c1-244` (AMC 10, level 4). Answer **B = 154** (index 1). Variant (3 of 10 people) answer **30**.
Parent: `2026-12-01-twenty-dots-no-opposites` (4 of 20 dots). `narration.json` and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene).
1920x1080, stage above y ~ 860, maths >= 48 px, badge "AMC 10-style · Level 4", both pauses `Countdown seconds={5}` with the question visible,
chime at the END of each reveal line. The bank has no figure.

Prompt (verbatim): "Fourteen people sit evenly spaced around a round table, so each person sits directly across from exactly one other person. How many ways can \(3\) people be chosen so that no two chosen people sit next to each other or directly across from each other?"
Choices: A \(140\), B \(154\), C \(182\), D \(210\), E \(364\).

## What differs from the parent
- 14 people at a table instead of a 20-gon; choose 3, not 4; 7 across pairs / spokes, not 10.
- **No double counting here**: two across pairs need 4 people. The parent's `sol1-double` scene is gone; `sol1-across` L4-L5 say why.
- The third person is counted directly (8 seats), with no same-arc / two-arc cases.
- Spoke table has 3 rows (x8, x4, x2), not 4. All trap stories and the variant are new. The hook is a real-world setup, not trap-first.
- Leftovers to grep for: 20, 1485, 1520, 1555, 2275, 2300, 455, 790, 755, 79, "vertices", "polygon", "dots", "diameter", "ten spokes", x16.

## Figure (shared)
- Round table = light disc, centre (cx, cy), radius ~210; 14 people = circles (r ~ 22) on a circle of R ~ 290, on the left half, all above y = 860.
  Person k (k = 0..13) at x = cx + R sin(k * 360/14 deg), y = cy - R cos(k * 360/14 deg): 0 at the TOP, clockwise, 7 at the BOTTOM.
  Across = k and k+7. Neighbors = k and k+1 (mod 14). Don't print the numbers. No two across lines are perpendicular with 14 seats.
- Chosen = green #0cc281 and larger; off limits = grey with a small X; rule-breaking pair = red #ef4343.
- Valid example **{0, 3, 9}** (across from them: 7, 10, 2). Neighbor example {11, 12}. Across example 5-12.
- Right panel (x 1000-1880): equation rows, `\dbinom` / `\dfrac`, one idea per row.

## Not on screen too early
- 210 as a result not before sol1-gaps L7 (it is choice D, fine as a chip). 56 not before sol1-across L3. 154 or a tick on B not before sol1-across L6.
- sol2-runs: the total 154 not before L7. Variant: 50 not before variant-sol L1, 30 not before L4.
- No spokes drawn together before sol2-spokes (one across line at a time until then), except the faint flash of the 7 pairs in sol1-across L3.

## Scenes
- **intro** (<= 8 s): the table with 14 people from frame 0. "touching elbows": {11, 12} flash red; "staring straight across": dashed red line 5-12.
- **question**: question card top right, choice row below it, both visible by frame 240 (during L1). L2 the line 5-12 (neutral colour). L3 pair {11, 12} red.
  L4 line 5-12 red. L5-L7 chips A-E light up as read.
- **asked**: L0 example {0, 3, 9} green, pill "Rule 1: no neighbors" ({11, 12} red X). L1 pill "Rule 2: no across pairs" (5-12 red X).
- **try1**: pause card, question, choices and figure visible.
- **sol1-gaps**: L0 only the Rule 1 pill active. L1 person 0 glows, "14 choices". L2 walk clockwise; the 11 others light in three gap colours:
  1-2 (2), 4-8 (5), 10-13 (4). L3 "each gap >= 1". L4 a row of 11 grey people with 10 slots between them, dividers after the 2nd and the 7th
  (2 | 5 | 4, same colours as the circle). L5 `\dbinom{10}{2} = \dfrac{10 \times 9}{2} = 45`. L6 the start glow hops 0 -> 3 -> 9, "counted 3 times".
  L7 `\dfrac{14 \times 45}{3} = 210`, boxed and labelled "Rule 1 only".
- **sol1-across**: L0 Rule 2 pill active. L1 line 0-7, both ends green; 1, 13, 6, 8 turn grey with X. L2 right side 2, 3, 4, 5 and left side 9, 10, 11, 12 light up,
  labels "4" and "4", `4 + 4 = 8`. L3 the 7 across lines flash faintly, `7 \times 8 = 56`. L4 two lines 0-7 and 3-10 with "needs 4 people", crossed out.
  L5 "removed once each" check. L6 `210 - 56 = 154`, the one strong reveal; chip B green; chime.
- **sol2-spokes**: L0 the 7 lines k to k+7 drawn one by one, counter to 7. L1 spokes 0, 1, 4 highlighted, then one end of each: 0, 8, 4 (a valid group).
  L2 close-up of spokes 0 and 1: 0 touches 1, 7 touches 8 (short arrows). L3 pick 0 -> 8 forced -> 2 forced on spokes 0, 1, 2. L4 flip the whole zigzag: 7, 1, 9; "2 choices per run".
- **sol2-runs**: a table on the right, a ring-of-7 icon per row (spoke 6 is next to spoke 0, so draw a RING, never a strip):
  | spoke pattern | picks | end choices | total | icon (chosen spokes) | lines |
  |---|---|---|---|---|---|
  | 3 separate | 7 | x 8 (2 x 2 x 2) | 56 | {0, 2, 4}: double gap 5-6, single gaps 1 and 3 | L0-L1 |
  | pair + single | 7 x 3 = 21 | x 4 (2 x 2) | 84 | {0, 1, 4}: 2 and 6 crossed; 3, 4, 5 free | L2-L4 |
  | 3 in a row | 7 | x 2 | 14 | {0, 1, 2} | L5 |
  L6 `7 + 21 + 7 = 35 = \dbinom{7}{3}` with a check. L7 `56 + 84 + 14 = 154` green, chime. L8 note "pairs first, then ends".
  This 56 (allowed groups on 3 separate spokes) equals solution 1's 56 (broken groups) by coincidence: don't link them or reuse the red colour.
- **traps**: cards strike the wrong idea, not the arithmetic. L0-L1 card A: person 0's neighbors 1, 13 blocked, 7's neighbors 6, 8 wrongly free;
  `7 \times 10 = 70`, `210 - 70 = 140`. L2-L3 card C: only the right side 2-5 lit; `7 \times 4 = 28`, `210 - 28 = 182`.
  L4 card D: `210`, "Rule 2 forgotten". L5 card E: `\dbinom{14}{3} = 364`, "no rules".
- **variant**: a table with 10 people, person k at k * 36 deg from the top, clockwise; text "Choose 3: no neighbors, no across pairs". **try2**: pause card.
- **variant-sol**: L0 7 people in a row with 6 slots, `\dbinom{6}{2} = 15`. L1 `\dfrac{10 \times 15}{3} = 50`.
  L2 line 0-5; 1, 9, 4, 6 grey; free 2, 3, 7, 8; `10 - 6 = 4`. L3 `5 \times 4 = 20`. L4 `50 - 20 = 30` green, chime.
- **recap**: L0 card "One rule first, then remove what breaks the other". L1 card "Removed anything twice?" with "4 needed, 3 picked".
  L2 `<SignOff start={at(scene, 2, 0.1)} text="Keep exploring!" />`.

## Traps in one line each
A 140: blocked one person's neighbors only (`210 - 7 x 10`) · C 182: third person on one side only (`210 - 7 x 4`) · D 210: across rule left out · E 364: no rules, C(14, 3).

## Thumb
Chip "AMC 10 Practice", hook **"No Elbows, No Stares"** ("Stares" red). Figure: the table with 14 people, three green {0, 3, 9}. No spokes, no 154, no choice row.

## As built
- Single `Composition.tsx` (own `parts.tsx` copy); reveals keyed to `words.json` via `wf` (throws on a missing phrase). Pause scenes use the paraphrased question card, chips under the figure and a 0.8-scale `Countdown`.
- Right-panel positions differ from the sketch above (rows spaced 175 px in sol2-runs, trap cards stacked A / C / D / E); chime at the end of the sol1-across, sol2-runs L7 and variant-sol reveal lines.
- After review: rule-breaking X marks sit on the figure (not beside the rule pills); `45` stays up beside `14 x 45 / 3`; the figure beside 154 is the valid group {0, 3, 9};
  sol2-runs L3 crosses spokes 2 and 6 and lights 3, 4, 5; trap cards A / C show `7 x 10 = 70` with `= 210 - 70` and `7 x 4 = 28` with `= 210 - 28`.
