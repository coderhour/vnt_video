# Build brief: 2026-12-28-five-people-chain-of-friends

Question `amc_practice_amc10_mock_test_template:c2-079` (AMC 10, level 5). Answer **B = 91/128** (index 1; 728 of 1024). Variant answer **7/16** (14 of 32).
Parent: `2026-12-01-friends-enemies-linked` (six people, friends AND enemies both linked). Reuse its dots, table and term rows.
`narration.json` and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene). 1920x1080, stage above y ~ 860, maths >= 48 px (`\dfrac`),
badge "AMC 10-style · Level 5", both pauses `Countdown seconds={5}` with the question card visible, chime at the END of each reveal line. The bank has no figure.

Prompt (verbatim): "Five people are at a party. For each of the \(10\) pairs of people, the two are friends with probability \(\frac12\), independently of all other pairs. The party is called connected if any two people are joined by a chain of friends. What is the probability that the party is connected?"
Choices: A \(\dfrac{45}{64}\), B \(\dfrac{91}{128}\), C \(\dfrac{23}{32}\), D \(\dfrac34\), E \(\dfrac{55}{64}\).

## What differs from the parent (do not copy these over)
- FIVE people, 10 pairs, 1024 patterns. No Fay, no hexagon, no 15 pairs, no 32768, no row 6 in the table.
- Only friendship counts. No enemies, NO purple lines, no "never both split", no 2P - 1. A pair that isn't friends = no line (or a thin grey dashed line, opacity ~0.2).
- Row 5 of the table is the question itself: 296 and 728 must not sit in the table early.
- New: solution 2 (group sizes), all five trap stories, the variant.

## Colours and figure
Friends = green line `#0cc281`, stroke ~8. Ava's group = soft green blob. Outside pairs that are free = amber dashed lines. Pairs cut off = grey dashed with a small X. Red `#ef4343` on trap cards only.
Pentagon, centre (520, 440), radius 250, screen coords (y down): Ava (520, 190), Ben (758, 363), Cal (667, 642), Dot (373, 642), Eli (282, 363).
Dots r ~ 34, name labels (48 px) outside, radially. Diagonals cross inside; no person sits at a crossing, so draw dots above lines. Maths panel x ~ 1050-1880.
Fixed patterns (checked in verify.py):
- **K4**: all six lines among Ava, Ben, Cal, Dot; Eli alone.
- **LINKED**: Ava-Ben, Ben-Cal, Cal-Dot, Dot-Eli (no Eli-Ava line).
- **SPLIT**: Ava-Ben, Ava-Eli, Cal-Dot. Groups {Ava, Ben, Eli} and {Cal, Dot}.

## Not on screen too early
- 38 not before table L6. 296 not before five L4. 728 not before five L5. `91/128` as a result, or a tick on B, not before five L6 (L5 shows `728/1024 = ?`).
- 144, 880, 768, 40 and 36 (as four-person counts) only in traps. 14 not before variant-answer L4, 7/16 not before L5 (L4 shows `14/32 = ?`).

## Scenes
- **intro**: K4 from frame 0, lines counted 1 to 6, then Eli pulses with a "?". No answer, no sums.
- **question**: full card by ~8 s, small dots without lines at left. L1 mark "Five people". L2 mark "10 pairs" and "1/2". L3 mark "chain of friends". L4 mark the goal. L5-6 choices as read.
- **asked**: L0 LINKED pattern draws line by line; legend "green line = friends". L1 trace Ava -> Ben -> Cal, then on to Dot and Eli. Chip "connected = linked".
- **try1**: pause card.
- **count**: L0 `2 x 2 x ... x 2 = 2^{10} = 1024`, "10 pairs". L1 chip "all equally likely", goal "count: friends split". L2 `linked = total - split`.
  L3 SPLIT pattern, blob on {Ava, Ben, Eli}. L4 the 6 pairs from her group to Cal and Dot flash grey with an X, label "forced: 1 way".
  L5 recipe boxes `choose her group x linked inside x any pattern outside`. L6 empty table: people | patterns | split | linked, rows 1 to 5.
- **table** (small figure left, table right; one term per line):
  - L0 row 1: `1 | 1 | 0 | 1`; row 2: `2 | 2 | 1 | 1`.
  - L1 row 3: `Ava alone: 2`, `Ava + 1: 2 x 1 = 2` (two choices of friend, 1 linked). L2 `8 - 4 = 4`, with the four linked pictures (triangle, three 2-line paths).
  - L3 row 4: 64 patterns, `Ava alone: 2^3 = 8`. L4 `Ava + 1: 3 x 1 x 2 = 6`. L5 `Ava + 2: 3 x 4 x 1 = 12` (flash the 4 from row 3). L6 `8 + 6 + 12 = 26`, `64 - 26 = 38`.
- **five** (pentagon, Ava's blob grows by one each line, free outside pairs amber):
  - L0 `2^6 = 64`. L1 `4 x 1 x 2^3 = 32`. L2 `6 x 4 x 2 = 48` (list the 6 pairs of friends: BC BD BE CD CE DE). L3 `4 x 38 x 1 = 152` (flash the 38 from row 4).
  - L4 `64 + 32 + 48 + 152 = 296`. L5 `1024 - 296 = 728`, `728/1024 = ?`. L6 `= 91/128`, note "divide both by 8", badge "B", the strong motion beat.
- **sol2** (one row per shape, with small dot groups; the total builds only on L6): L1 `4 + 1: 5 x 38 = 190`. L2 `3 + 2: 10 x 4 = 40`. L3 `3 + 1 + 1: 10 x 4 = 40`.
  L4 `2 + 2 + 1: 5 x 3 = 15` (show the 3 pairings of the other four). L5 `2 + 1 + 1 + 1: 10`, `1 + 1 + 1 + 1 + 1: 1`.
  L6 `190 + 40 + 40 + 15 + 10 + 1 = 296`, then `1024 - 296 = 728`, `91/128`. L7 pill "small party, or a check".
- **traps** (red cards): L0-L1 card E, `64 + 32 + 48 = 144`, `1024 - 144 = 880`, `880/1024 = 55/64`, small K4 picture with Eli alone.
  L2 card A, `4 x 40 = 160`, `1024 - 304 = 720`, `720/1024 = 45/64`. L3 card C, `4 x 36 = 144`, `1024 - 288 = 736`, `736/1024 = 23/32`.
  L4 the term `4 x (row 4)` highlighted. L5 card D, `3/4 = 768/1024`, beside `728`.
- **variant**: square Ava (380, 260), Ben (660, 260), Cal (660, 560), Dot (380, 560). L0 the Ava-Ben side gets a grey dashed line with an X. L1 the other 5 pairs amber, card with the question.
- **try2**: pause card, variant question visible.
- **variant-answer**: L0 `2^5 = 32`; Ava alone, pairs Ben-Cal, Ben-Dot, Cal-Dot free, `2^3 = 8`. L1 `2 x 1 x 2 = 4` (Ava-Cal leaves Ben-Dot free; Ava-Dot leaves Ben-Cal free).
  L2 pictures Ava-Cal-Ben and Ava-Dot-Ben, `2`. L3 row 3 of the table recalled, `4`. L4 `8 + 4 + 2 + 4 = 18`, `32 - 18 = 14`, `14/32 = ?`. L5 `= 7/16`.
- **recap**: L0 `linked = total - split`, Ava's blob. L1 linked column 1, 1, 4, 38, 728. L2 `<SignOff text="See you at the next one!" />`.

## Traps in one line each
A 45/64: 40 instead of 38 for four people · C 23/32: 36 instead of 38 · D 3/4: a round guess, needs 768 · E 55/64: drops the Ava-plus-three case (152).

## Thumb
Chip "AMC 10 Practice", hook **"Who's Left Out?"** ("Out?" red). Figure: the K4 pattern, big, Eli alone with a "?". No table, no numbers.
Title: "5 People, 10 Coin Flips: All Connected? | AMC 10 Probability" (no shared word).

## As built (differences from the plan)
- Pentagon centre moved to (520, 470) so Ava's label clears the chapter pill; the asked/pause scenes use a small pentagon at (360, 560) with the question and 5 flat choice chips on top.
- Traps: 2x2 cards (E, A, C, D) each with the struck choice, a note, `4 x 40 = 160`-style row and the subtraction row; the A and C `4 x ...` term is highlighted on line 4. No `/1024` fraction rows.
- Table has 5 rows; row 5 stays empty (296 and 728 appear only in `five`). Sol 2 shows a dot-group picture per shape and the three pairings for 2 + 2 + 1.
- After review: trap fractions are flat; sol2 lists all six shapes dimmed from line 0; the table scene has three small four-person pictures; the linked chain draws green at 91/128.
