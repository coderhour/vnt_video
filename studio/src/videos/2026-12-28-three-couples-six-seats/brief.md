# Build brief: 2026-12-28-three-couples-six-seats

Question `amc_practice_amc10_counting_template:c1-411` (level 4, no bank figure). Answer **B = 32** (index 1). Variant (Hazel, two single friends, two couples, 7 chairs) answer **336**.
Parent (TWIN): `2026-12-21-couples-round-table` (AMC 8-style, same problem, other choices). Sibling: `2026-12-28-four-couples-dinner-ring` (four couples; its variant already has a 7-chair table).
`narration.json` and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene). 1920x1080, stage above y ~ 860, maths >= 48 px,
badge "AMC 10-style · Level 4", both pauses `Countdown seconds={5}` with the question card visible, chime at the END of each reveal line.

Prompt (verbatim): "Three couples sit around a round table with \(6\) seats. No one sits next to their own partner. Two seatings are the same if one is a rotation of the other. How many seatings are possible?"
Choices: A \(16\), B \(32\), C \(48\), D \(64\), E \(88\).

## What differs from the parent
- Reuse its `Composition.tsx`. Intro, asked, try1, all of sol1 except the last word, sol2 and recap L0 are the same lines and the same drawings.
- Question card: new wording, and the partner rule now comes BEFORE the rotation rule, so the highlight order of L2 and L3 swaps (`QSEGS`).
- `VALS` = 16, 32, 48, 64, 88. The tick goes on **B** (index 1), not C: change `greenAt`, and the word cue `w(2, 'c')` in `End`.
- Parent leftovers that must not survive: choice values 24 and 40, "Choice C" as the answer, "AMC 8-style", "Level 5", trap cards B 24 and D 40, the 5-chair variant and its 24 / 12 / 8 rows, its sign-off text. (24 is still right in sol1 as "24 ways" and `6 x 4 = 24`.)
- Traps and variant are new, below.

## Table and cast (as in the parent)
Centre (560, 470), table radius 190, chair circle radius 290, chair k clockwise from the top at angle -90° + 60°k:
k0 (560,180), k1 (811,325), k2 (811,615), k3 (560,760), k4 (309,615), k5 (309,325). "To the right" = clockwise from the top.
Variant, 7 chairs at -90° + 360°k/7: k0 (560,180), k1 (787,289), k2 (843,535), k3 (686,731), k4 (434,731), k5 (277,535), k6 (333,289). Neighbours are 252 px apart.
Couples: Ivy & Ian green `#0cc281`, Nora & Ned violet `#7b61ff`, Tess & Tom orange `#f59e0b`. Hazel and, in the variant only, the single friends Zoe and Max: slate `#64748b`.
Never put Zoe and Max side by side under a band or as a matched pair: they are not a couple. Red `#ef4343` for bad / subtract, `#21c45d` for good / add / answer.
Spins step chair to chair. No factorial sign on screen (never spoken).

## Not on screen too early
- 32 or a tick on B: not before sol1-end L2 (except as a plain choice). The 16 / 8 / 8 case cards: only from sol2.
- 144 not before sol1-one L3, 72 not before sol1-two L2, the all-glued 16 not before sol1-three L1.
- 64 and 88 (except as choices): only in traps.
- Variant and try2 cards: question only. 480 not before variant-answer L2, 96 not before L4, 336 not before L6 (L5 ends on `= ?`).

## Scenes
- **intro**: as parent (empty table, three couples standing in pairs, Hazel with a "host" tag; red cross on a touching pair at "No partners side by side!").
- **question**: L0 full card and choice row together. L1 marks "Three couples", "6 seats". L2 marks "No one sits next to their own partner". L3 marks "rotation of the other", then "How many seatings". L4 pulses the five choices.
- **asked**: L0 seating k0-k5 = Ivy, Nora, Tom, Ian, Ned, Tess (good, checked); the ring steps one chair, twice; tag "spin = same seating". L1 legend of the three couples.
- **try1**: countdown, card and choices visible.
- **sol1-total**: L0 Ivy drops into k0 with a pin. L1 the other five fill in; `5 x 4 x 3 x 2 x 1`, `= 120` (ledger "All seatings").
- **sol1-one**: L0 Ivy and Ian slide together, green band. L1 five things, block pinned, "24 ways". L2 flip, `2 x 24 = 48`. L3 `3 x 48 = 144`, ledger `- 144` red, badge `144 > 120 ?!`. L4 a seating with green and violet bands gets two "subtracted" stamps.
- **sol1-two**: L0 two bands + Tess and Tom, four things. L1 one block pinned, "6 ways", `6 x 4 = 24`. L2 three colour-pair chips, ledger `+ 3 x 24 = + 72`.
- **sol1-three**: L0 three bands. L1 the other two blocks trade places along the ring ("2 ways"), `2 x 2 x 2 = 8`, `2 x 8 = 16`. L2 tally `-1 -1 -1` "once per couple", `+1 +1 +1` "once per 2 couples" on one all-glued seating. L3 "still counted as good", ledger `- 16`.
- **sol1-end**: L0 `120 - 144 + 72 - 16`. L1 `= ?`. L2 `= 32`, strong beat, B green.
- **sol2-cases**: as parent. L0 crosses on k1 and k5; k2, k3, k4 glow. L1 Ian k3, pairs k1-k2 and k4-k5. L2 one violet and one orange dot in each pair, "partners here would touch". L3 `2 x 2 x 2 x 2 = 16`, card "Across 16". L4 Ian k2, lone chair k1, row k3-k4-k5. L5 middle k4, partner to k1, "4 choices", "middle touches both ends". L6 `4 x 2 = 8`, card "Right 8". L7 mirror (Ian k4), card "Left 8", `16 + 8 + 8 = 32`, tick on B. L8 takeaway chip.
- **traps**: choice row on top, the named chip turns red, small table right (centre (1500, 600), scale 0.55).
  L0 chip C: `120 - 144 + 72 = 48`, "missing - 16", all-glued table. (The parent's Choice E card, moved to C.)
  L1 chip A: case card "Across 16" lit, "Right 8" and "Left 8" greyed, Ivy k0 and Ian k3 on the table. L2 chip A stays red: the table changes to three glued blocks, label "all glued: 16", red word "together, not apart".
  L3 chip D: `120 - 144 + 72 + 16 = 64` with the last `+ 16` in red, and `should be - 16` below it.
  L4 chip E: label "88 bad seatings", table Ivy k0, Tess k1, Ned k2, Nora k3, Ian k4, Tom k5 with a red cross on k2-k3 (Ned-Nora, the only touching pair). L5 bar of 120 cut 32 (green, "good") and 88 (red, "bad"), true to scale; row `32 + 88 = 120`.
- **variant**: 7 empty chairs; beside them Hazel, Zoe, Max (slate, spread apart, tag "single") and the two couples. Card: "Hazel, two single friends and two couples sit around a round table with 7 chairs. Rotations count as the same. No one sits beside their own partner. How many seatings?" L1 icons "spin = same" and a red chip "✗ touching" (table shifted to centre x 450, card x 860-1880). People row and card must not overlap (x 1000-1880; people in 4 + 3).
- **try2**: countdown with the variant card.
- **variant-answer**: Hazel pinned at k0 all scene; with k things, space them evenly (block = two tokens under one band).
  L0 `6 x 5 x 4 x 3 x 2 x 1`, `= 720`, seating k0-k6 = Hazel, Nora, Tess, Zoe, Ned, Tom, Max (good, checked). L1 violet band, six things, "5 others: 120 ways". L2 `2 x 120 = 240`, then `2 x 240 = 480`, ledger `- 480` red.
  L3 violet and orange bands, five things, "4 others: 24 ways". L4 `4 x 24 = 96` (4 = `2 x 2` flips), ledger `+ 96` green. L5 `720 - 480 + 96`, then `= ?`. L6 `= 336`, chime.
- **recap**: L0 table with three bands and a sign strip `- + -`. L1 (new line) the pin drops on Ivy at k0, bands stay. L2 `<SignOff start={at(scene, 2, 0.1)} text="Happy solving!" />`.

## Traps in one line each
A 16: only Ian across, or the all-glued count · C 48: stops after `+ 72` · D 64: last 16 added, not subtracted · E 88: the bad seatings (`120 - 32`).

## Thumb
Chip "AMC 10 Practice", hook **"Who Sits Where?"** ("Where?" red). Figure: the 6-chair table, big, k0-k5 = Ivy, Tess, Ned, Nora, Ian, Tom, a red cross between Ned and Nora (the only touching pair). No bands, no numbers.
Title rejected: "Can 3 Couples Split Up at a Round Table?" (a yes/no question; the count is the puzzle).
