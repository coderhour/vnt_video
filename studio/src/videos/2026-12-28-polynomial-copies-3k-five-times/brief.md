# Build brief: 2026-12-28-polynomial-copies-3k-five-times

Question `amc_practice_amc10_mock_test_template:c2-032` (level 4). Answer **B = 211** (index 1). Variant answer **61**.
Parent: `2026-12-21-three-power-polynomial` (degree 5, P(6) = 665). Same scene ids and helpers, one column and one row fewer.
`narration.json` and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene). 1920x1080, stage above y ~ 860, maths >= 48 px,
`\dfrac` for fractions, badge "AMC 10-style · Level 4", both pauses `Countdown seconds={5}` with the question card visible, chime at the END of each reveal line. The bank has no figure.

Prompt (verbatim): "A polynomial \(P\) of degree at most \(4\) satisfies \(P(k)=3^k\) for \(k=0,1,2,3,4\). What is \(P(5)\)?"
Choices: A \(179\), B \(211\), C \(227\), D \(243\), E \(275\).

## What differs from the parent
- Degree 5 -> 4, six points -> five, P(6) -> P(5). Every table entry, Pascal row, term and choice is new.
- `sol1-table` and `sol1-extend` have different line breaks: re-time every cue. `sol1-extend` has 5 lines (parent 6).
- Traps: the tempting choice is **D** here (E in the parent). E = added, C = 2^4, A = 2^6. The parent's 728 and 664 stories do not apply.
- Variant: degree at most 2 with 5^k (parent: degree 3 with 4^k), so its table is 3 columns, not 4.
- No 665, 729, 64-as-the-main-gap, 96 or 422 anywhere. 64 appears only on trap A and in the variant.

## Not on screen too early
- 211: not before `sol1-extend` L3. B highlight on L4. Never as a tick or highlight in `question`.
- The entry 48 not before `sol1-why` L1, the gap 32 not before L2. The second (purple) 16 not before `sol1-extend` L0.
- 40 and 76 on `sol1-extend` L1, 130 on L2.
- 61: not before `variant-sol` L1. The split `5 = 1 + 4` and `4^3 = 64` not before `variant-sol` L0 (the pause only asks what 5 splits into).
- 243 in `intro` is the trap: show it with "?" and strike it on L0, never next to a tick.

## Difference table geometry (sol1-*)
Row r (0 to 4) at y = 190 + 105r (row 0 y=190, row 4 y=610). Entry i of row r at x = 230 + 100r + 200i, centred under its two parents.
Row 0: x = 230, 430, 630, 830, 1030 for 1, 3, 9, 27, 81. k labels at y = 130. New column (k = 5): row 0 x=1230, row 1 x=1130, row 2 x=1030,
row 3 x=930, row 4 x=830 (purple dashed boxes). Grey V connectors from each pair to its difference. Side panel x 1560 to 1880 for notes and sums.

## Scenes
- **intro**: from frame 0 a row of boxes `1 3 9 27 81 ?` with k = 0 to 5 under them. L0 red "243?" by the `?` box, struck. L1 five green ticks under the known boxes, grey "?" under the sixth.
- **question**: card with the prompt, boxes small above. L0 "degree at most 4". L1 `P(k) = 3^k, k = 0, 1, 2, 3, 4`. L2 `P(5) = ?`. L3-L4 choices as read. L5 name line.
- **asked**: L0 boxes light up one by one. L1 chips "P(x): polynomial, degree at most 4" and "3^x: not a polynomial"; the `?` box pulses.
- **try1**: pause card.
- **sol1-idea**: L0 pill "Difference table". L1 row 0, then one demo `3 - 1 = 2` dropping into row 1. L2 note "each row: degree - 1". L3 note "row 4 constant", empty outlined slot at x=630, y=610.
- **sol1-table**: L0 row 1: 2, 6, 18, 54. L1 row 2: 4, 12, 36. L2 "x 2" arrows straight from entry i of a row to entry i of the next (2 -> 4, 6 -> 12, 18 -> 36; the last entry of a row has no partner). L3 row 3: 8, 24. L4 row 4: 16, boxed green, "constant".
- **sol1-extend**: L0 purple 16 at x=830, row 4. L1 `24 + 16 = 40` (row 3), `36 + 40 = 76` (row 2). L2 `54 + 76 = 130` (row 1). L3 `81 + 130 = 211` (row 0). Sums stack in the side panel; light the two addends and the new entry. L4 badge `P(5) = 211`, B green.
- **sol1-why**: keep the table. L0 `real 3^k: 3^5 = 243` top right. L1 red 48 beside the purple 16. L2 a red "+32" tag steps up the new column row by row (never tween numbers). L3 `243 = 211 + 32`.
- **sol2-split**: L0 `3 = 1 + 2`. L1 `3^k = (1+2)(1+2)\cdots(1+2)`, brace "k times". L2 five brackets, one pick lit, e.g. 2, 1, 2, 1, 1. L3 `\binom{k}{j}\cdot 2^j`. L4 Pascal row 1 5 10 10 5 1. L5 under it `1·1, 5·2, 10·4, 10·8, 5·16, 1·32` = 1, 10, 40, 80, 80, 32. L6 sum 243; box `2^5 = 32` purple.
- **sol2-poly**: L0 `\binom{k}{j}`: degree j in k. L1 `\binom{k}{2} = \dfrac{k(k-1)}{2}`. L2 `1 + 2\binom{k}{1} + 4\binom{k}{2} + 8\binom{k}{3} + 16\binom{k}{4}`, tag "degree 4" (no "P =" yet). L3 dropped `32\binom{k}{5}` in grey, "= 0 for k = 0 to 4". L4 five green ticks. L5 "degree at most 4 + 5 points -> only one", now label the sum P. L6 `P(5) = 243 - 32\binom{5}{5} = 243 - 32 = 211`. L7 B green, tip "base = 1 + something".
- **traps**: one red card per line, small green `243 - 32 = 211` for reference. L0 D `3^5 = 243`. L1 E `243 + 32 = 275`. L2 C `243 - 16 = 227`, "2^4". L3 A `243 - 64 = 179`, "2^6".
- **variant**: L0 card "Q(x), degree at most 2". L1 `Q(k) = 5^k, k = 0, 1, 2`, `Q(3) = ?`, boxes `1 5 25 ?`. **try2**: pause card, variant visible.
- **variant-sol**: L0 `5 = 1 + 4`, `4^3 = 64`. L1 `125 - 64 = 61`, green. L2 table: `1 5 25`, `4 20`, `16` (same spacing rule). L3 purple second 16, then `20 + 16 = 36`, `25 + 36 = 61`, tick.
- **recap**: L0 "copying a power? split the base: 3 = 1 + 2". L1 `P(5) = 3^5 - 2^5`, "drop only the top term". L2 `<SignOff start={at('recap', 2, 0.1)} text="You've got this!" />`.

## Traps in one line each
D 243: trusts the pattern · E 275: adds 32 · C 227: subtracts 2^4 · A 179: subtracts 2^6.

## Title and Thumb
Title: `A Polynomial Copies 3ᵏ Five Times. Then? | AMC 10 Algebra`.
Thumb: chip "AMC 10 Practice", hook **"What Comes Next?"** ("Next?" red). Figure: boxes `1 3 9 27 81 ?` (`?` dashed purple), k = 0 to 5 under them,
tag `P(5) = ?`. No table rows, no 16, 32, 211 or 243.

## As built (differences from the plan above)
- `intro`: at "promise" the big boxes fade out and the question card + choices fade in (same place as `question`), so the full question is up before 8 s. `asked` and the pause cards also show card/choices/boxes.
- Table rows start at y = 210 + 105r (k labels at y 120, clear of the chapter pill). Sums in the side panel sit at x = 1520, aligned with the row of the new entry.
- `sol1-why`: red 48 on L1, "+32" tag climbs from the purple 16 on L2; `sol2-poly` uses k throughout and a "the sum" label until L5 names it P.
