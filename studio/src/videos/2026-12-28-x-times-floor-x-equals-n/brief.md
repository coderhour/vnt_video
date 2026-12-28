# Build brief: 2026-12-28-x-times-floor-x-equals-n

Question `amc_practice_amc10_mock_test_template:c1-712` (AMC 10, level 4).
Prompt (verbatim): For how many integers \(n\) with \(1 \le n \le 100\) does the equation \(x \lfloor x \rfloor = n\) have a real solution \(x\)? (Here \(\lfloor t \rfloor\) is the greatest integer less than or equal to \(t\).)
Core trick: fix floor(x) = k, so k ≤ x < k+1 becomes an interval of n; positive and negative k together miss only n = k(k+1).

Choices A 46, B 55, C 90, D 91, E 100. Answer **D, 91** (index 3). Variant n from 1 to 300 → **284**.
`verify.py` asserts everything here. Hook: guess first. Sign-off "See you at the next one!".
Badge "AMC 10-style · Level 4". No bank figure.
Line numbers are 0-based within a scene.

## Parent and what differs
Parent (TWIN, built): `2026-12-25-number-times-its-floor`. Same scene ids, line indexes, figures and coordinates: copy its `Composition.tsx`,
`parts.tsx`, `scenes1.tsx`, `scenes2.tsx`. The parent's built code wins over this brief on pixel positions. Change exactly this:
1. Letters: the target is lowercase **n** here (parent: capital N). The parent's lowercase n (the FLOOR) becomes **k**: pill `k(k+1)` in sol2-why, both recap cards.
   Every capital N on screen goes: `QUESTION` (use the prompt below), intro tile row and board, asked chip and goal, "makes no N", variant card, recap, Thumb.
2. Choice E is **100**, not 92: `CH`, and the E trap card (see traps L4; the parent's 100 − 8 and dashed 90 are gone).
3. Variant: 1 to **300**, 16 gaps, 16 × 17 = 272, 17 × 18 = 306, answer 284 (parent: 200, 13, 182, 210, 187).
4. Sign-off text, title, Thumb hook. New voice lines: question L0, asked L1 and L2, traps L4, variant L0, variant-solve L1 to L3, recap L2.

## Packaging
Title: "How Many Numbers Can x⌊x⌋ Make? | AMC 10 Floor Function". Thumb hook: **"Which Ones Work?"** ("Work?" in red).

## Global rules
- No hint of negative x before `sol1-poscount` L3: no negative ticks, no left half of any graph (`asked` uses a number line from 0 to 4).
- Never show the missed numbers (2, 6, 12, …) as cells, blanks or red marks before `sol2-graph` L4. In `sol1-join` a row has no gap cell.
  The 12 in `sol1-pos` L1 and the 6 in `sol1-neg` L3 are open dots at the end of a segment ("not reached").
- Never show 91 or highlight choice D before `sol1-join` L3. As a list member (row floor −10: 91 … 100) 91 is fine, in plain purple. 284 only at `variant-solve` L3.
- Colours: positive x green #0cc281, negative x purple #7b61ff, squares (both) half green / half purple, gaps and false things red #ef4343.
- Filled dot = reached, open dot (white fill, coloured ring, r ≈ 12 px) = not reached. The same style on number lines and on the graph.
- Mixed numbers as 2½, 3⅓ (or `\dfrac`), decimals never. Draw floor brackets clearly. Maths ≥ 48 px, stage above y = 860.

## Figures
**Floor strip** (sol1-pos, sol1-neg): two parallel horizontal lines, x on top and the product below, joined by faint connectors.
- floor 3: x from filled 3 to open 4; product (×3) from filled 9 to open 12. Ticks 9, 10, 11 sit under x = 3, 3⅓, 3⅔.
- floor −3: x from filled −3 (left) to open −2 (right); product (×(−3)) under it runs from filled 9 (left) DOWN to open 6 (right).
  Label the product line "gets smaller →". Ticks 9, 8, 7 sit under x = −3, −2⅔, −2⅓.

**Triangle of rows** (sol1-join, sol2-count, recap): row k is centred on k², cells 96 × 84 px, centre column at x = 700, row pitch 100 px from y = 200.
Purple cells left of the square, green cells right, the square cell split in both colours. Row label "floor −k" at the left, "floor k" at the right.

| k | floor −k only | square | floor k only | gap (sol2 only) |
|---|---|---|---|---|
| 1 | | 1 | | 2 |
| 2 | 3 | 4 | 5 | 6 |
| 3 | 7, 8 | 9 | 10, 11 | 12 |
| 4 | 13, 14, 15 | 16 | 17, 18, 19 | 20 |
| ⋮ | | | | |
| 10 | 91 … 99 (draw 91, 92, "…", 99; here 91 is only a cell in a list, never highlighted) | 100 | | |

The gap cell is one cell right of the row's last green cell. Row 10 has nothing right of 100.

**Graph** y = x⌊x⌋, x from −4 to 4, y from 0 to 16. Origin at px (620, 800), 120 px per x unit, 42 px per y unit (y = 16 is at px 128); note "axes not to the same scale".
Segments, filled end → open end:
- right, green: floor 1 (1, 1) → (2, 2); floor 2 (2, 4) → (3, 6); floor 3 (3, 9) → (4, 12)
- left, purple: floor −1 (−1, 1) → (0, 0); floor −2 (−2, 4) → (−1, 2); floor −3 (−3, 9) → (−2, 6); floor −4 (−4, 16) → (−3, 12)
- grey: floor 0 from filled (0, 0) to open (1, 0). The filled (0, 0) covers the open end of floor −1.
Height labels on the y axis: 4, 6, 9 when spoken. Open dots pair up at heights 2, 6 and 12.

## Scenes
**intro** L0: from frame 0 a tile "x", an arrow "round down" to "⌊x⌋", and "x × ⌊x⌋ = n". L1: target board "n = 1 to 100" with "more than 60?" No numbers lit.

**question** L0: full question card and all five choices, complete at the start of the scene. L1: definition row "⌊x⌋ = the greatest integer ≤ x" (use x, as the voice does). L2: name line, nothing new.

**asked** L0: number line 0 to 4, dot at 2½, arrow left to 2, "⌊2½⌋ = 2". L1: "2½ × 2 = 5", then "n = 5 ✓". L2: goal pill "count every n from 1 to 100 that some real x hits".

**try1**: pause, `<Countdown seconds={5}>`, question and choices visible.

**sol1-pos** L0: "⌊x⌋ = 3" and the x line, 3 filled to 4 open. L1: product line; "3 × 3 = 9" filled, "just below 4 × 3 = 12" open at 12.
L2: ticks 9, 10, 11 light up with "10 ÷ 3 = 3⅓, 11 ÷ 3 = 3⅔" (both between 3 and 4). L3: row "floor 3: 9 10 11", 9 tagged 3²; then row "floor 2: 4 5".

**sol1-poscount** L0: table floor / numbers hit / how many: 1 / 1 / 1; 2 / 4, 5 / 2; 3 / 9, 10, 11 / 3; ⋮; 9 / 81 … 89 / 9.
L1: "1 + 2 + … + 9 = 45", then row 10 / 100 / 1 ("101 to 109 are past 100"). L2: "⌊x⌋ = 0: x × 0 = 0" crossed out, "makes no n", "45 + 1 = 46", pill "positive x: 46".
L3: the number line slides open to the left, showing negatives in purple.

**sol1-neg** L0: number line −4 to 0, dot at −2½, arrow LEFT to −3, "⌊−2½⌋ = −3". L1: x line from filled −3 to open −2. L2: "(−3) × (−3) = 9", filled 9 on the product line.
L3: a dot slides along x toward −2 while its product slides 9 → 6, stopping at the open 6: "(−3) × (−2) = 6, not reached". Show no running decimals.
L4: ticks 7, 8, 9 light up ("7 = −2⅓ × −3", "8 = −2⅔ × −3"); row "floor −3: 7 8 9", 9 tagged 3².

**sol1-negcount** L0: table −1 / 1 / 1; −2 / 3, 4 / 2; −3 / 7, 8, 9 / 3; ⋮; −10 / 91 … 100 / 10. L1: "1 + 2 + … + 10 = 55", pill "negative x: 55" beside "positive x: 46".
L2: "11 × 11 = 121 > 100". L3: "floor −11: above (−11) × (−10) = 110", both greyed out.

**sol1-join** L0: row 3 of the triangle: purple 7 8 9 slides in from the left, green 9 10 11 from the right, and the two 9s overlap. L1: 9 becomes a split cell; rows 1, 2, 4 and 10 fill in, split cells 1, 4, 16, 100 pulse.
L2: "1, 4, 9, …, 100: 10 squares, counted twice". L3: "46 + 55 − 10 = 91", choice D green, chime at the END of the line.

**sol2-graph** L0: the graph draws in, right side then left, floor labels on the pieces. L1: legend: filled dot "hit", open dot "not reached". L2: floor 2 piece bold, 4 and 6 labelled.
L3: floor −3 piece bold, traced from (−3, 9) down to (−2, 6), 9 labelled. L4: red dashed horizontal line at height 6 through both open dots, "6: missed".

**sol2-why** (graph stays, panel at x ≥ 1180) L0: "3 × 2 = 6" by the right open dot. L1: "(−2) × (−3) = 6" by the left one, "same!".
L2: on the y axis a green bar fills from 4 up to an open end at 6, a purple bar from 9 down to an open end at 6; 4 and 9 tagged as squares.
L3: red dashed lines at 2 = 1 × 2 and 12 = 3 × 4 too. Pill "missed: k(k + 1)".

**sol2-count** L0: the triangle with red gap cells 2, 6, 12, 20 on their rows; list on the right "1×2 = 2, 2×3 = 6, 3×4 = 12, …, 9×10 = 90". L1: "10 × 11 = 110 > 100" struck out, "9 gaps". L2: "100 − 9 = 91" ✓. L3: "When to pick it" card.
Full list, if there is room: 2, 6, 12, 20, 30, 42, 56, 72, 90.

**traps**: red cards, each with its sum.
- L0: A "46": 1 + 2 + … + 9 + 1, tag "x > 0 only". L1: B "55": 1 + 2 + … + 10, tag "x < 0 only".
- L2: C "90": 100 − 10. L3: tenth gap 10 × 11 = 110 struck, "past 100".
- L4: E "100": "every number?", then on "nine of them don't" nine red cells 2, 6, 12, 20, 30, 42, 56, 72, 90 and the label "9 are missed". No 100 − 9 = 91 here.
- L5: small extra card "46 + 55 = 101 > 100?!", not styled as a choice.
C and E are "what you'd get if" stories: don't label them as common mistakes.

**variant**: card "x⌊x⌋ = n, n from 1 to 300, how many n?", with the changed 300 highlighted. **try2**: pause, `<Countdown seconds={5}>`, the variant visible.

**variant-solve** L0: "1×2, 2×3, 3×4, …". L1: "16 × 17 = 272 ✓". L2: "17 × 18 = 306 > 300" struck, "16 gaps". L3: "300 − 16 = 284", chime at the end.

**recap** L0: "1. Fix ⌊x⌋ = k" and "2. k ≤ x < k + 1 → which n?". L1: mini graph, left side pulses in purple, "x < 0 too". L2: `<SignOff text="See you at the next one!" />` at 0.1 into the line.

## Thumb
Chip "AMC 10 Practice". Hook "Which Ones Work?" at 96 px, "Work?" in red. Figure: "x⌊x⌋ = n" very big above the graph's RIGHT half only (green pieces, filled and open dots, thick strokes),
with nothing where the left half would be (a "?" there would give away negative x). No 46, no 91, no missed heights marked, no axis numbers.

## Changed in review
Scenes differ from the plan above where `review.md` says so (true equations are not struck, reveals keyed with `W()`, origin dot filled, square cells split only from `sol1-join` on).
