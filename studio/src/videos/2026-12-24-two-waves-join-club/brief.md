# Build brief: 2026-12-24-two-waves-join-club
AMC 8-style, `amc_practice_amc8_arithmetic_template:c1-345`. Answer **16** (choice C, index 2). Variant answer **30**.
Boys, girls: 12, 20 → 16, 24 → 24, 32. NEAR (nearest-by-wording `2026-12-01-plus-minus-boxes` is unrelated; `2026-12-24-boys-join-girls-leave`
is the same topic, a different problem: use different colours and props). All scenes new.

Prompt: "A club has boys and girls in the ratio \(3:5\). When 4 boys and 4 girls join, the ratio becomes \(2:3\). Later, more boys and girls join, the same number of each, and the ratio becomes \(3:4\). How many people joined the second time?"
Choices A-E: 8, 12, 16, 20, 24.

## Global rules
- `narration.json` + `verify.py` are the contract; line numbers below are 1-based in each scene. Numbers >= 48 px, stage above y = 860.
- Shown == said: no result appears before its line. Reveal lines: big number, green check on the choice chip, chime at line END.
- Pause scenes: `<Countdown seconds={5}>` with the question card still visible. Traps red #ef4343, correct green #21c45d.
- No figure to scale before the pause (cards and text only).

- Not on screen before sol1-parts L6: 16 as the answer, OR 16 as the number of boys after wave one. No head counts 12, 20, 16, 24, 32 before sol2 (choice row excepted).
- Key visual, "part bars": two rows of equal blocks, boys green #0cc281 above, girls violet #7b61ff below, RIGHT-aligned at first, so the girls stick out on the left. The girls' overhang is
  the gap, bracketed in orange. In sol1 the bracket never changes width; new blocks are added on the RIGHT end of both rows, so the overhang and its bracket stay still.

## Scenes
- intro: a club door, two groups of silhouettes "wave 1" and "wave 2 = ?" (uncountable crowd).
- question: prompt card on L1; timeline "3 : 5 → (+4, +4) → 2 : 3 → (+?, +?) → 3 : 4" builds on L2-L4; choice row on L5.
- asked: L1 bar blocks 3 and 5 as plain equal blocks (no kid count). L2 bracket "boys + girls" on wave two.
- try1: pause card.
- sol1-gap: L1 bars 3 and 5 with the gap bracket. L2 a boy block and a girl block added together, bracket still. L3 the three ratios with gaps "2 parts", "1 part", "1 part".
  L4 "make every gap 2 parts". L5 "2 : 3 = 4 : 6", "3 : 4 = 6 : 8". L6 three bar pairs stacked, 3 : 5, 4 : 6, 6 : 8, all gaps lined up.
- sol1-parts: L1 one new block per row (highlight). L2 "1 part = 4 kids". L3 two new blocks per row. L4 "2 × 4 = 8", "8 boys", "8 girls".
  L5 "8 + 8" (no result). L6 "16 people", check on C.
- sol2: L1 "1 part = k", then "3k + 4", "5k + 4". L2 `3(3k + 4) = 2(5k + 4)`. L3 `9k + 12 = 10k + 8`, `k = 4`. L4 table: start 12, 20; after wave one 16, 24.
  L5 `4(16 + m) = 3(24 + m)`. L6 `64 + 4m = 72 + 3m`, `m = 8`, `2 × 8 = 16`. L7 "24 : 32 = 3 : 4". L8 pill "different joins? use equations".
- traps: the filled table 12/20, 16/24, 24/32 stays up; each trap circles its number: 8 (one side of wave two), 12, 20, 24 (girls after wave one); 12 and 20 share L2, 24 is L3. L4 "how many people joined the SECOND time?".
- variant: card with cats and dogs, 1 : 3 → (+5, +5) → 1 : 2 → (+?, +?) → 5 : 7; no choices. try2: pause.
- variant-answer: part bars. L1 gaps of 1 : 3 and 5 : 7 = 2 parts. L2 "1 : 2 = 2 : 4". L3 "1 part = 5". L4 "3 × 5 = 15 cats", "15 dogs". L5 "15 + 15". L6 "30 animals".
- recap: L1 bars grow, bracket still. L2 three steps. L3 `SignOff` "Mind the gap!".

## Traps
8: only one side of wave two. 12: boys at the start. 20: girls at the start. 24: girls before wave two. (All from the bank's notes.)

## Thumb
Hook "Who Walked In?". Three ratio tiles 3 : 5 → 2 : 3 → 3 : 4 with "+?" over the second arrow. No gap bracket, no 16.
