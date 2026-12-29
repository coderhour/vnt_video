# Build brief: 2026-12-24-one-after-six-steps
AMC 8-style, `amc_practice_amc8_arithmetic_template:c1-970` (Level 4). Answer **4** (index 3, choice D). Variant answer **3**.
Nearest video: 2026-12-01-flip-or-subtract (NEAR: other rule). The strategy video `2026-11-24-organized-lists` works this very question as its example 3 (scenes ex3-rule, ex3-tree): its backward-tree drawing can be reused, and three lines are kept word for word.

Prompt (verbatim): "Start with a positive whole number. At each step, if the number is even, halve it; if it is odd, multiply it by 3 and add 1. How many starting numbers give exactly 1 after the 6th step?"
Choices: 1, 2, 3, 4, 5.

## Global rules
- `narration.json` + `verify.py` are the contract; line numbers are 1-based within each scene. `caption_digits` on; many `captions` overrides (a counted "one" beside a number).
- Prompt card + five neutral chips from question L1; chips neutral until sol1-answer L2. try1 / try2: 5 s countdown. Shown == said.

## Shared visual
Two lanes: "even → ÷ 2" (green #0cc281) and "odd → × 3 + 1" (purple #7b61ff). Backward tree: 1 at the far right, one column per step back (columns "1 back" … "6 back"). All tiles the same size, edges in the lane colour.

## Scenes
- intro: six step dots, "?" at the left, "1" at the right.
- question: L3 lights the even lane, then the odd lane; L4 "? → … → 1", "6th step"; L5 chips.
- asked: L1 chain 7 → 22 → 11 → 34 → 17 → 52 → 26, step dots fill; L2 red "not 1".
- sol1-undo: L2 back edge "× 2, always works"; L3 back edge "− 1, then ÷ 3"; L4 tag "only if odd and positive".
- sol1-early: L1 column 1: 2, ghost 0 crossed out; L2 column 2: 4; L3 column 3: 8 and 1; L4 small ring 1 → 4 → 2 → 1, "3 steps".
- sol1-late: L1 column 4: 16, 2. L2 column 5: 32, 5, 4. L3 column 6: 64, 10, 8, 1.
- sol1-answer: L1 circles 64, 10, 8, 1 (counter "?"); L2 **4 starting numbers**, chip D green, chime at the end; L3 chain 1 → 4 → 2 → 1 → 4 → 2 → 1.
- sol2-first: L2 the ring, step dots 0, 3, 6 lit; L3 row "step 0: 1", row "step 3: 8 → 4 → 2 → 1"; L4 row "step 6", built backward from 8: 16, then 32 and 5, then 64 and 10; L5 `1 + 1 + 2 = 4`; L6 tip card.
- traps, a small copy of the tree (red cards, matching chip lit):
  - 1: top branch only, doubling to 64 (L1)
  - 2: no loop, so only 64 and 10 (L2)
  - 3: the start 1 left out (L3)
  - 5: a fifth, empty slot in column 6 stays empty (L4)
- variant: same lanes, "10 after the 4th step".
- variant-answer: tree 10 ← 20, 3; ← 40, 6; ← 80, 13, 12; ← 160, 26, 24. L5 ghost "(13 − 1) ÷ 3 = 4" crossed out, "4 is even, so it is halved". L7 **3 starting numbers**.
- recap: the finished main tree, the ring pulses on L2; L3 SignOff "How long to reach 1?".

## Not on screen early
- The tree, the ring, or "work backward" before sol1. A count of the starts before sol1-answer L2 (do not number the tiles). The variant tree before variant-answer.

## Thumb
Hook "Where Did It Start?". Figure: "?" tile, six step dots, "1" tile, with the two lanes "÷ 2" and "× 3 + 1". No tree, no loop.

## As built (Composition.tsx)
- Backward tree = 14 tiles (130×84, edges = forward steps, lane colour of the child), columns 250 px apart, headers "k back"; compact answer chips below the tree (x 480, y 715) in the tree scenes.
- sol1-undo: generic demo with n, 2n and (n−1)/3 (the tile "1" shows at "one"; it turns into n at L2). sol1-early: ghosts "0" and "(2 − 1) ÷ 3" crossed out; eq 1 × 3 + 1 = 4 and the ring (1 → 4 → 2 → 1, "3 steps") at L4. sol1-late: eq 5 × 3 + 1 = 16 in L2.
- sol1-answer: rings on 64, 10, 8, 1 + counter "?" → green 4, chip D green, chime at the end of L2; the tree fades at L3 for the check chain 1 → 4 → 2 → 1 → 4 → 2 → 1.
- sol2-first: ring left, step dots 0–6 (0, 3, 6 turn green as spoken); one row per first visit, all starting over dot 0: 1; 8 → 4 → 2 → 1; 64 → 32 → 16 → 8 → 4 → 2 → 1 with the branch 10 → 5 → 16, so each 1 stands over its own dot; eq 1 + 1 + 2 = 4, tip card at L6.
- traps: the full tree again (A: doubling branch red, rest dimmed; B: loop branch red, 64 and 10 ringed; C: the start 1 red and crossed, "left out!"; E: a dashed empty slot under column 6, crossed).
- variant: the two lanes + question card (10 and 4th appear as spoken); variant-answer: tree 10 ← 20, 3 … with 13 − 1 = 12, 12 ÷ 3 = and a ghost tile 4 crossed out, counter 3.
