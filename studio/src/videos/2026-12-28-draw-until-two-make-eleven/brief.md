# Build brief: 2026-12-28-draw-until-two-make-eleven

Question `amc_practice_amc10_mock_test_template:c4-130` (AMC 10, level 5). Answer **D = 256/63** (index 3). Variant (1 to 6, sum 7) answer **16/5**.
Parent: `2026-12-01-socks-until-a-match` (5 pairs of socks, same chances, its answer was choice C). `narration.json` and `verify.py` are the contract.
Lines are 0-indexed (L0 = first line of a scene). 1920x1080, stage above y ~ 860, maths >= 48 px, badge "AMC 10-style · Level 5", both pauses
`Countdown seconds={5}` with the question card visible, chime at the END of each reveal line. The bank has no figure.

Prompt (verbatim): "The numbers \(1\) to \(10\) are drawn one at a time at random, without putting any back, until two of the numbers drawn so far add up to \(11\). What is the expected number of draws?"
Choices: A `\dfrac{11}{6}`, B `\dfrac{193}{63}`, C `\dfrac{248}{63}`, D `\dfrac{256}{63}`, E `\dfrac{319}{63}`.

## What differs from the parent
- Socks and the drawer become ten numbered balls in a bowl. No socks, drawer or "match" labels anywhere. Colours are NOT given: the pairs are an insight, shown only from sol1-pairs.
- New scene `sol1-pairs` (partner idea + the range 2 to 6, which the parent had in `asked`).
- Choice letters moved: answer D (was C), one less = B, one more = E. New traps A (11/6) and C (248/63). The parent's five-sided die and 382/63 cards are gone.
- Variant is 3 pairs (1 to 6, sum 7), not 4 pairs of socks.

## Shared visuals
- **Bowl** (left, x 80-760, y 200-620): balls 1-10, radius 48, numerals 52 px, all the same neutral colour until sol1-pairs. Centres x = 160, 290, 420, 550, 680;
  row 1 (y 310): 4, 9, 1, 6, 3; row 2 (y 500): 10, 5, 8, 2, 7. No column or neighbouring balls add to 11 (4+10, 9+5, 1+8, 6+2, 3+7; rows 13, 10, 7, 9 and 15, 13, 10, 9), so the layout gives nothing away.
  A drawn ball leaves a dashed outline.
- **Drawn row** (right): six slots, x centres 960, 1120, 1280, 1440, 1600, 1760, y 300, labels "draw 1" to "draw 6" under them.
- **Pair colours** (from sol1-pairs on): 1 & 10 blue #3b82f6, 2 & 9 yellow #f5b800, 3 & 8 purple #7b61ff, 4 & 7 pink #ec4899, 5 & 6 teal #14b8a6.
- **Safe / partner rings** on balls still in the bowl: partner of a drawn ball = red #ef4343 ring, others = green #21c45d ring.
- Fractions `\dfrac`, at least 56 px. No decimals spoken.

## Not on screen too early
- Pair colours, arcs between partners, "5 pairs", the range 2 to 6: not before sol1-pairs (L0 shows only 3 and 8). Exception: 3 and 8 joined in `asked` L1.
- 256 not before sol1-avg L3; 256/63 as a result, "just over 4" or a tick on D not before sol1-avg L4 (only as a plain choice before that).
- sol2-idea shows the six bar heights but not their total; 256 again only in sol2-add L5.
- Variant: pairs of 7 and 4/5 not before variant-sol L0; 16/5 not before its L2.

## Scenes
- **intro**: bowl with all 10 balls at frame 0. L0: 4 and 9 roll out, `4 + 9 = 13`, crossed; then chip `\dfrac{1}{9}` "add up to 11".
- **question**: card with the prompt. L0 marks "1 to 10", "one at a time at random". L1 marks "without putting any back", "add up to 11". L2 marks "expected number of draws". L3 choices row; glow A, then the four 63s together.
- **asked**: L0 name line. L1 balls 3, 5, 8 drop into slots 1, 2, 3 one by one; arc from slot 1 to slot 3, `3 + 8 = 11`, "STOP", counter "3 draws". L2 the 5 between them pulses, "not in a row: still counts". L3 text "expected = average over many tries".
- **try1**: question card + choices + countdown.
- **sol1-pairs**: L0 3 lights up, arc to 8, `3 + 8 = 11`. L1 the balls regroup into five coloured columns 1|10, 2|9, 3|8, 4|7, 5|6; label "5 pairs"; the 3|8 column gets a "both out = stop" tag. L2 range bar 2 to 6. L3 six slots: 3, 10, 5, 2, 7, then a sixth ball "?" with "5 pairs, 6 numbers".
- **sol1-safe**: bowl back at left (pair colours kept), "safe chance" row under the slots. Draw order **3, 10, 5, 2, 7** (five different pairs).
  - L0 pill "safe = no pair complete yet"; 3 into slot 1, under it `1`.
  - L1 9 left, red ring on 8, 8 green: `\dfrac{8}{9}`; 10 drops into slot 2.
  - L2 8 left, red on 8, 1; 6 green: `\dfrac{6}{8}`; 5 drops into slot 3.
  - L3 7 left, red on 8, 1, 6; 4 green: `\dfrac{4}{7}`; 2 drops into slot 4.
  - L4 6 left, red on 8, 1, 6, 9; green 4 and 7: `\dfrac{2}{6}`; 7 drops into slot 5.
  - L5 5 left (8, 1, 6, 9, 4), all red: safe `0` under slot 6.
- **sol1-stop**: safe row small at the top; one table row per draw, full product, last factor red.
  - L1 `\dfrac{1}{9}`. L2 `\dfrac{8}{9}\times\dfrac{2}{8}=\dfrac{2}{9}`. L3 `\dfrac{8}{9}\times\dfrac{6}{8}\times\dfrac{3}{7}=\dfrac{2}{7}`.
  - L4 `\dfrac{8}{9}\times\dfrac{6}{8}\times\dfrac{4}{7}\times\dfrac{4}{6}=\dfrac{16}{63}` and, on its own row, `\dfrac{8}{9}\times\dfrac{6}{8}\times\dfrac{4}{7}\times\dfrac{2}{6}\times 1=\dfrac{8}{63}`.
  - L5 all to 63rds: 7, 14, 18, 16, 8; `7+14+18+16+8=63` with a check.
- **sol1-avg**: table `draws 2 3 4 5 6` / `out of 63: 7 14 18 16 8`. L1 `2×7 + 3×14 + 4×18`. L2 `+ 5×16 + 6×8`. L3 14, 42, 72, 80, 48, then `= 256`. L4 `average = \dfrac{256}{63}`, note "just over 4", D green (main reveal).
- **sol2-idea**: L0 pill "no weights". L1 a 9 x 7 grid of 63 dots, "63 tries". L2 six bars "reached draw 1" to "draw 6": 63, 63, 56, 42, 24, 8; brace "every draw made" (no total). L3 `average = P(draw 1 happens) + P(draw 2 happens) + ... + P(draw 6 happens)`.
- **sol2-add**: safe row on top. L0 `1 + 1`. L1 `+ \dfrac{8}{9}`. L2 `\dfrac{8}{9}\times\dfrac{6}{8}=\dfrac{2}{3}`. L3 `\dfrac{2}{3}\times\dfrac{4}{7}=\dfrac{8}{21}`, `\dfrac{8}{21}\times\dfrac{2}{6}=\dfrac{8}{63}`.
  L4 `\dfrac{63}{63}+\dfrac{63}{63}+\dfrac{56}{63}+\dfrac{42}{63}+\dfrac{24}{63}+\dfrac{8}{63}`. L5 `=\dfrac{256}{63}`, "Same answer: D" (soft chime). L6 tip pill "messy stops? add the chances of keeping going".
- **traps**: range bar 2 to 6 on top.
  - L0 card A: `\dfrac{11}{6}`, red marker just left of 2, X. L1 a pair column 3|8 with "2 numbers to pick from".
  - L2 "2 of 5 pairs: 10 ways", then `10 \times 2 \times 2 = 40` safe sets, green; `\dfrac{10}{45}` red against `\dfrac{40}{45}=\dfrac{8}{9}` green (45 = all sets of two numbers).
  - L3 card E: `\dfrac{319}{63}=\dfrac{256}{63}+1`, then a ghost copy of the last ball struck out, "already counted".
  - L4 card B: `\dfrac{193}{63}=\dfrac{256}{63}-1`, the sol2 sum with the first 1 struck out.
  - L5 card C: `\dfrac{248}{63}=\dfrac{256}{63}-\dfrac{8}{63}`, the same sum with the last `\dfrac{8}{63}` struck out.
- **variant**: smaller bowl with balls 1-6 in ONE row in the order 1, 2, 3, 6, 5, 4 (no neighbours add to 7), neutral colour, question text.
- **try2**: variant card + countdown.
- **variant-sol**: L0 pairs 1|6, 2|5, 3|4 in three colours; safe row `\dfrac{4}{5}, \dfrac{2}{4}` under draws 2 and 3 (5 left with 1 partner, 4 left with 2; draw 4 always stops). L1 `\dfrac{4}{5}`, `\dfrac{4}{5}\times\dfrac{2}{4}=\dfrac{2}{5}`. L2 `1+1+\dfrac{4}{5}+\dfrac{2}{5}=\dfrac{16}{5}`, green chip.
- **recap**: L1 card "average count = chances of each step, added up". L2 five pair columns, then `\dfrac{8}{9}\to\dfrac{6}{8}\to\dfrac{4}{7}\to\dfrac{2}{6}` "multiply as you go". L3 `<SignOff text="Keep exploring!" />`.

## Traps in one line each
A 11/6: pairs counted without the two numbers in each, `1 + 5/10 + 10/45 + 10/120 + 5/210 + 1/252` · B 193/63: first draw left out · C 248/63: sixth draw left out · E 319/63: last draw counted twice.

## Thumb
Chip "AMC 10 Practice", hook **"When Do You Stop?"** ("Stop?" red). Figure: the bowl of ten neutral balls, 4 and 9 rolling out with a "?" after them. No pair colours, no fractions, no choices.

## As built (differences from the plan above)
- Slots are 170 px apart from x 890 (labels "draw 1".."draw 6" at 48 px), so the bowl (x 80-760) and the six slots never overlap; pair columns in sol1-pairs sit at x 170 + 140k.
- `question`, `asked`, `try1` show the full prompt card, the bowl at scale 0.8 (ball radius stays 48) and the choice row at y 700 (captions own y > 850).
- sol1-stop: five rows at step 142, the safe row sits to the right of the first rows, results column at x 1620, the 63rds check at (740, 300).
- traps: the range bar and card A (with the pair column and the 10 x 2 x 2 = 40 count) fade at L3; E, B, C then stack as three full-width cards.
- variant-sol: three pair columns, four slots, the sum row at the left under the columns.
