# Build brief: 2026-12-24-one-twin-pair-of-six
AMC 8-style, `amc_practice_amc8_counting_template:c1-307` (Level 4). Answer **240** (choice C, index 2). Variant (7 pairs of twins) **420**.
No parent (NEAR; `2026-11-30-five-couples-split` is a different problem). Lines are 0-based per scene, as in `at(scene, i)`.

Prompt (verbatim): "Six pairs of twins are at a party. How many ways can 4 of the 12 kids be chosen so that exactly one pair of twins is among them?"
Choices, in order: A 120, B 225, C 240, D 270, E 495.

## Figure
Six pair cards in a row (2 rows of 3 if space is tight), each with two round kid tokens of the SAME colour: six colours, one per pair. Twins are two
different kids, so give them different faces or letters (light / dark hair). A tray with 4 empty slots below. Named kids from sol2 on:
Mia and Max = pair 1, Ana = a kid of pair 2, Ben = a kid of pair 3. Nobody else gets a name.

## Scenes
- **intro**: the 12 tokens from frame 0, grouped in pairs; tray with 4 empty slots and "?".
- **question**: L0 name clip. L1 prompt card, "6 pairs" and "12 kids". L2 highlight "exactly one pair of twins". L3 choice chips.
- **asked**: L0 tray fills with pair 1 (bracket "full pair") and one kid each from pairs 2 and 3 ("not twins"). L1 two tokens swap slots: "same group".
- **try1**: pause, Countdown 5 s, tokens and prompt.
- **sol1**: L0 pair 1 drops into the tray, `6`; the highlight steps over the six pairs. L1 the five other pairs stay bright; two empty slots. L2 the five pair cards as five dots with arcs: 4 from the first, then 3, 2, 1, each batch its own colour.
  L3 `4 + 3 + 2 + 1 = 10`. L4 two pair cards, each "2 choices", `2 × 2 = 4` with the four picks shown one at a time. L5 `10 × 4 = 40`. L6 `6 × 40` with no result. L7 `= 240`, Answer "240 C", chime.
- **sol2**: L0 Mia and Max in the tray, 10 tokens left. L1 `10`; Ana goes in, her twin gets a red X. L2 `10 × 8 = 80`, 8 tokens glow. L3 "Ana, Ben" and "Ben, Ana" cards, arrow to one group, `80 ÷ 2`. L4 `= 40`, then `6 × 40 = 240`.
  L5 one full group with its single bracket "1 full pair". L6 no new number.
- **traps** (cards in this order): D 270 (L0 card and its last two slots; L1 `10 × 9 ÷ 2 = 45`, `45 × 6`; L2 a group of pair 1 + pair 2, "5 of the 45 are twins"); E 495 (L3, a group with no twins at all); A 120 (L4 `6 × 10 × 2`); B 225 (L5 `240 − 15`, L6 "15 groups with two full pairs: never counted").
- **variant**, **try2**: seven pair cards, 14 tokens, tray with 4 slots. Prompt "7 pairs of twins, 14 kids".
- **variant-answer**: L0 `7`; L1 `5 + 4 + 3 + 2 + 1 = 15`; L2 `2 × 2 = 4`, `15 × 4 = 60`; L3 `12 × 10 ÷ 2 = 60` ✓; L4 `7 × 60` with no result; L5 `= 420`, badge "420", chime.
- **recap**: L0 tray: full pair first, then two single kids. L1 `×` between the steps. L2 `<SignOff text="See you soon!" />`.

## Traps
D 270: the last two kids may be twins (two full pairs, each such group counted twice). E 495: any 4 of 12. A 120: only one factor of 2. B 225: takes away the 15 two-pair groups, which were never counted.

## Not on screen before
- 240: sol1 L7 (its chip is fine). 10, 40: sol1 L3, L5. 420, 60: variant-answer.
- Before the pause, only the example group in `asked`; no counts and no arcs.

## Thumb
Chip "AMC 8 Practice", hook **"Just one match?"**. Figure: the six coloured pairs of tokens above a tray with 4 empty "?" slots. No numbers, no filled slot.

## As built
- One `Board` (6 or 7 pair cards + 4-slot tray at y 690, Mia/Max/Ana/Ben named) is on screen in every scene; kids move by `moves`, never pop in. Intro: row at y 250; all others at y 140 (tray at y 745 in try1).
- Twins share a colour AND a mark on the hair (circle, square, triangle, star, diamond, heart, plus); the sol1 dots carry the same marks.
- sol1 is one scene (L0..L7): dots of pairs 2–6 with four arc batches (colours match `4 + 3 + 2 + 1`), the four picks cycle in slots 3–4, `10 × 4 = 40` then `6 × 40 = 240` with the 240 badge on L7.
- traps: one red header chip per choice ("✗ D 270") and the trap's own tray group (D: pair 1 + pair 2 "2 full pairs"; E: four kids from four pairs "no twins at all"; A: `6 × 10 × 2`; B: `240 − 15` + the two-pair group "15 groups never counted").
- sol2 L3 cards "Ana, Ben" = "Ben, Ana" and `80 ÷ 2 = 40`; no "÷ 2" on the six (L5 only brackets "1 full pair"). Variant rows: `5+4+3+2+1=15`, `2×2=4`, `15×4=60`, then `12×10÷2=60 ✓`, `7×60=420`.
- Thumb: six pairs, tray of four "?" slots, hook "Just one match?".
