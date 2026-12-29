# Build brief: 2026-12-24-pencils-four-students
Question `amc_practice_amc8_counting_template:c1-578`. Answer **84** (choice C, index 2). Variant (7 erasers, 3 students) answer **36**.
No real parent (nearest by wording `2026-12-21-candy-fairness-rule`, a different problem). Borrow kid cards, table, TrapCard, choice row from
`2026-11-29-ann-gets-most`; the stars-and-bars row from `2026-12-22-candies-empty-hands` scene `sol1-bars`.
`narration.json` and `verify.py` are the contract. Lines are 1-based within a scene.

Prompt (verbatim on the card): "A teacher gives \(6\) identical pencils to \(4\) students. A student may get no pencils. In how many ways can she give
out all the pencils?" Choices A–E: 10, 56, 84, 126, 4096.

## Rules
- Students are "1st, 2nd, 3rd, 4th" (no letters: they clash with the choices). One colour per student, the same colour in the divider row.
- Dividers are plain dark bars, clearly unlike pencils. Pencils all look the same.
- Before the pause: a bundle of 6 pencils and four EMPTY desks. No example split, no row of spots, no dividers.

## Scenes
- **intro**: 6 pencils above four empty desks, "?" on each. **question**: card + choices from L1; L2 lights "6 identical", "4 students"; L3 "may get no
  pencils"; L4 choices pulse.
- **asked**: L1 tag "only the amounts matter". L2 two mini rows of desks: 6 0 0 0 and 0 0 0 6, "different". (These two are the only splits shown before the pause.)
- **try1**: PauseCard, countdown 5.
- **sol1-row**: L1 six pencils in a row. L2 first divider slides in, the pencils before it take the 1st student's colour. L3 three dividers, labels 1st–4th over the four
  parts. L4 row `P P | P | | P P P`. L5 the two touching dividers glow, "3rd: 0"; desks below read 2, 1, 0, 3. L6 row ↔ desks double arrow.
- **sol1-count**: L1 nine numbered empty spots, "choose 3". L2 `9 × 8 × 7 = 504`. L3 two dividers trade places, the row looks the same.
  L4 `3 × 2 × 1 = 6 orders`. L5 `504 ÷ 6 = ?`. L6 `84`, choice C green, chime.
- **sol2-pair**: L1 desks grouped "front pair" / "back pair". L2 one pair, 2 pencils: 0+2, 1+1, 2+0, "3 ways". L3 rule "ways = pencils + 1".
- **sol2-add**: table "front | back | ways": 0,6: 1×7=7 (L1); 1,5: 2×6=12 and 2,4: 3×5=15 (L2); 3,3: 4×4=16, then 4,2: 15, 5,1: 12, 6,0: 7 (L3).
  L4 the sum with "?". L5 `84 ✓`. L6 pill "When to use it".
- **traps** (TrapCard by value): L1 10 = everybody gets at least one (4 pencils dealt, 2 left over: `5 choose 3`). L2 56 = `8 choose 3`; count 6 + 3 = 9.
  L3 126 = `9 choose 4`, a 4th divider struck. L4 three dividers, four parts. L5 4096 = `4×4×4×4×4×4`. L6 two pencils trade students: "same amounts, same way".
- **variant**: 7 erasers, three empty desks. **try2**: countdown 5.
- **variant-answer**: L1 nine spots, 2 dividers. L2 `9 × 8 = 72`, `72 ÷ 2 = ?`. L3 `36`, chime. L4 row "1st takes 0 → 8 ways". L5 `8 + 7 + 6 + 5 + 4 + 3 + 2 + 1 = 36 ✓`.
- **recap**: L1 row with "4 people → 3 dividers". L2 spots glow. L3 `<SignOff>` text "Happy sharing!" at the line start.

## Never on screen before
84 (except in the choice row): before sol1-count L6. Dividers, nine spots: before sol1-row. 36: before variant-answer L3. The variant's dividers: before variant-answer L1.

## Thumb
Six pencils over four desks with "?" on them. Hook: **"Who Gets What?"**. No dividers, never 84.

## As built
Files: `parts.tsx` (words.json helpers, Pencil/Bar/Eraser/Desk art, choices), `scenes1.tsx` (intro–sol1-count), `scenes2.tsx` (sol2–recap), `Composition.tsx`.
Differences: sol1-row builds the row of L4 fresh (pencils/dividers pop on their words) instead of sliding; sol1-count shows `6+3=9` then nine spots with 3 dividers / 6 pencils,
numbers 9×8×7, swap of two dividers ("same row!"), `3×2×1 = 6 orders`, `504 ÷ 6 = 84` with choice C green; trap cards read value + plain words ("picks 3 of only 8 spots"; no "choose" notation) with a right-hand panel per trap;
variant-answer checks with a 0..7 / 8..1 table. Desks are labelled 1st–4th (48 px); question cards 48 px, y ≥ 135 (clear of the chapter pill).
