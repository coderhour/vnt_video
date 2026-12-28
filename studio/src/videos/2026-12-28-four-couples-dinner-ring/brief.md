# Build brief: 2026-12-28-four-couples-dinner-ring

Question `amc_practice_amc10_mock_test_template:c4-022` (level 5, no bank figure). Answer **B = 1488** (index 1). Variant (three couples + Hazel, 7 chairs) answer **240**.
Parent: `2026-12-21-couples-round-table` (THREE couples, 6 chairs, answer 32). The row version is `2026-11-30-four-couples-apart` (probability; don't use its row of chairs).
`narration.json` and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene). 1920x1080, stage above y ~ 860, maths >= 48 px,
badge "AMC 10-style · Level 5", both pauses `Countdown seconds={5}` with the question card visible, chime at the END of each reveal line.

Prompt (verbatim): "Four married couples sit around a round table with 8 identical chairs. Two seatings count as the same if one is a rotation of the other. In how many different seatings is no one next to their own spouse?"
Choices: A \(1392\), B \(1488\), C \(2160\), D \(2790\), E \(5040\).

## What differs from the parent
- Reuse its `Composition.tsx` table, tokens, glue bands, ledger and case cards. EIGHT chairs (45° steps), a fourth couple (Rosa & Ray), and a fourth step in the ledger (all four glued, `+ 96`).
- No parent number may survive: 120 / 144 / 72 / 16 / 32 as ledger rows, chairs at 60°, choices 16-48. (24, 120 and 16 do appear here, in other roles: only as listed below.)
- Solution 2 is new: letter rows cut by Ian. The parent's "row of three + lone chair" cases are gone. Traps and variant are new. Hazel appears only from `variant` on, never as host.
- Mirror image line (asked L1) is new.

## Table
Centre (560, 470), table radius 190, chair circle radius 290, chair k clockwise from the top at angle -90° + 45°k:
k0 (560,180), k1 (765,265), k2 (850,470), k3 (765,675), k4 (560,760), k5 (355,675), k6 (270,470), k7 (355,265). Neighbours are 222 px apart: tokens r = 46.
Variant, 7 chairs at -90° + 360°k/7: k0 (560,180), k1 (787,289), k2 (843,535), k3 (686,731), k4 (434,731), k5 (277,535), k6 (333,289).
Couples: Ivy & Ian green `#0cc281`, Nora & Ned violet `#7b61ff`, Tess & Tom orange `#f59e0b`, Rosa & Ray blue `#3b82f6`; Hazel slate `#64748b`. Red `#ef4343` only for bad / subtract, `#21c45d` for good / add / answer.
With k things around the table, space them evenly (a block = two tokens under one band); never leave empty chairs next to glued blocks.
Ledger card: x 1000-1880, rows added as spoken, no factorial sign on screen (never spoken). Spins step chair to chair.

## Not on screen too early
- 1488 or a tick on B: not before sol1-end L2 (except as a plain choice). 5760: not before sol1-one L3. No minus row total "-720", ever.
- 36, 42, 186: not before sol2-cases L4 (L1-L3 show `30 + 6`, `30 + 6`, `30 + 12`, unsummed). Trap sums only in traps.
- Variant and try2 cards: question only. 240 not before variant-answer L4 (L3 ends on `= ?`).

## Scenes
- **intro**: from frame 0 the table with 8 empty chairs, the four couples standing in pairs on the right (x 1100-1800). L0 a small Ivy-Ian side by side pair with a red cross. L1 all four pairs pulse in their colours. From "Can" (frame 210) the table shrinks and the question card + choices come up (before frame 240).
- **question**: L0 full card and the choice row together. L1 marks "Four married couples", "8 identical chairs". L2 marks the rotation sentence. L3 marks "no one next to their own spouse". L4 pulses A, B; L5 pulses C, D, E.
- **asked**: seating k0-k7 = Ivy, Nora, Tom, Ian, Rosa, Ned, Tess, Ray (good, checked). L0 step the ring one chair, twice, tag "same seating". L1 two small tables side by side: this seating and its mirror (k0-k7 = Ivy, Ray, Tess, Ned, Rosa, Ian, Tom, Nora), tag "2 different seatings". L2 legend of the four couples.
- **sol1-total**: L0 Ivy drops into k0 with a pin. L1 the other seven fill k1-k7; `7 x 6 x 5 x 4 x 3 x 2 x 1`, next row `= 5040` (ledger "All seatings").
- **sol1-one**: L0 Ivy and Ian slide together, green band, "1 block". L1 seven things: block pinned at the top, six people; `6 others: 720 ways`. L2 flip; `2 x 720 = 1440`. L3 `4 x 1440 = 5760`, ledger `- 5760` red, badge `5760 > 5040 ?!`. L4 a seating with green and violet bands gets two red "subtracted" stamps.
- **sol1-two**: L0 two bands + 4 people. L1 one block pinned, `5 others: 120 ways`, `4 x 120 = 480` (4 = `2 x 2` flips). L2 six colour-pair chips; ledger `+ 6 x 480 = + 2880`.
- **sol1-three**: L0 a table with three bands; tally `1`, then three `-1` (one per couple), then three `+1` (one per pair), ending `= 1`, "still counted as good". L1 three bands + 2 people, "5 things". L2 `4 others: 24 ways`, `8 x 24 = 192` (8 = `2 x 2 x 2`). L3 four chips, each leaving out one couple; ledger `- 4 x 192 = - 768`.
- **sol1-four**: L0 four bands; tally `1 - 4 + 6 - 4`. L1 `= -1`, "subtracted once too often". L2 one block pinned, `3 others: 6 ways`, `16 x 6 = 96` (16 = `2 x 2 x 2 x 2`), ledger `+ 96`.
- **sol1-end**: L0 `5040 - 5760 + 2880`. L1 `- 768 + 96`, then `= ?`. L2 `= 1488`, strong beat, B green.
- **sol2-row**: L0 Ivy at k0, crosses on k1 and k7, k2-k6 glow, "5 chairs". L1 the other six tokens become letter tiles N, T, R in couple colours. L2 six slots in a row, `3 x 2` under the first two. L3 row N T then the five endings listed: NRTR, RNRT, RNTR, RTNR, RTRN; `3 x 2 x 5 = 30`.
- **sol2-cases**: table left, letters on the chairs, read clockwise from k1. L0 Ian drops between two equal letters: "not touching". Case cards at the right:
  L1 Ian at k2: k1 = N, k3 = N, then T R T R; `3 x 2 = 6`, card `30 + 6`. L2 Ian at k3: k1-k2 = T N, k4-k7 = N R T R; `3 x 2 = 6`, card `30 + 6` (the lone T fixes the rest: its twin goes in the middle of R T R).
  L3 Ian at k4: k1-k3 = T R N, k5-k7 = N T R; `3 x 2 x 2 = 12`, card `30 + 12`. L4 cards become 36, 36, 42; the mirror chairs k6 and k5 light up with 36 each; `4 x 36 + 42 = 186`.
  L5 one row, partners swap in N, T, R: `2 x 2 x 2 = 8`. Ian does not swap: Ivy is pinned. L6 `8 x 186 = 1488`, tick. L7 chip "a check that never subtracts".
- **traps**: choice row, one red card per line. L0 C: `5040 - 5760 + 2880 = 2160`, a three-band table still marked "good". L1 A: `2160 - 768 = 1392`, `+ 96` greyed out. L2 D: `5040 - 4 x 720 + 6 x 120 - 4 x 24 + 6 = 2790`, flip arrow crossed. L3 E: `5040`, the rule struck out. Every line has its glued table on the right from its start; D: arrow with a red cross beside it, from "forgot".
- **variant**: 7-chair table, three couples (Ivy & Ian, Nora & Ned, Tess & Tom) and Hazel beside it. Card: "Three couples and Hazel sit around a round table with 7 chairs. Rotations count as the same. No one sits beside their own partner. How many seatings?"
- **variant-answer**: Hazel pinned at k0 all scene. L0 `6 x 5 x 4 x 3 x 2 x 1 = 720`. L1 `3 x 2 x 120 = 720`, row `- 720`. L2 `3 x 4 x 24 = 288`, row `+ 288`. L3 `8 x 6 = 48`, row `- 48`, `= ?`. L4 `= 240`.
- **recap**: L0 table with four bands and a sign strip `- + - +`. L1 `<SignOff text="Now go try the variant again without me!" />`.

## Traps in one line each
A 1392: skips `+ 96` · C 2160: stops after the pairs · D 2790: blocks never flip · E 5040: ignores the rule.

## Thumb
Chip "AMC 10 Practice", hook **"Who Sits Where?"** ("Where?" red). Figure: the 8-chair table, big, k0-k7 = Ivy, Nora, Rosa, Tess, Tom, Ian, Ned, Ray, a red cross between Tess and Tom (the only touching pair). No bands, no numbers.

## As built (2026-12-28)
- Added a `sol1-four` scene before `sol1-end`; sol2 is `sol2-row` + `sol2-cases` (letters N/T/R as narrow pills on the chairs, case cards `30 + 6` -> `36`, five Ian chairs). Ledger rows sit at y 150-550, work lines at y <= 770 (caption starts at y 850).
- Variant: 7 chairs, people shown in a 4+3 grid under the question card; both pauses use the small table top right. Choice B tick only in `sol1-end` L2 and `sol2-cases` L6.
- Thumb: figure has k0-k7 = Ivy, Nora, Rosa, Tess, Tom, Ian, Ned, Ray with the red cross just outside the Tess-Tom gap.
