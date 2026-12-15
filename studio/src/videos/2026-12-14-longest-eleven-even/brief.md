# Build brief: 2026-12-14-longest-eleven-even

AMC 8-style explainer, question `amc_practice_amc8_geometry_template:c1-572` (difficulty 5). Answer **15** (choice B,
index 1). Variant (longest side 13, odd perimeter) answer **28**.
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

**Near-twins: keep visuals different.** `2026-10-30-perimeter-24-triangles`, `2026-10-31-scalene-perimeter-36`,
`2026-11-18-isosceles-perimeter-20` are whole-number-triangle counts with a FIXED PERIMETER, listed by the longest side.
Here the longest side is fixed and we list by the MIDDLE side, then sort by sum. Don't reuse their list tables or colors:
use the staircase grid below (short side across, middle side down).

Bank prompt (verbatim on the question card): "A triangle has whole-number side lengths. Its longest side is \(11\), and its
perimeter is even. The other sides may also be \(11\). How many such triangles are there? (Triangles with the same three
side lengths count as one.)"
Choices (in this order): A 12, B 15, C 18, D 21, E 36.

Hook pattern: **trap-first** (assigned). The bank's trap is 36 (E), not adjacent to 15 (B), so naming it narrows nothing
useful. Intro = 1 line, 13 words, no method named, no size claim.

## Timing
- Figure (the hero triangle) on screen from frame 0.
- The full question card AND the choice row (5 chips, A–E) are on screen by ~5 s (start of question L1) and stay through
  `try1`. Must be by 8 s at the latest.

## Global rules
- Never show 15, a ✓ on chip B, "5 + 4 + 3 + 2 + 1", or the staircase totals before sol1-answer L2.
  Row counts ("5", "4", …) appear one per line in sol1-list only.
- Never show "13" as the minimum sum, "odd", or "a + b" parity before sol1-rules L5/L6 (pre-pause scenes show only the
  prompt, the triangle, the two rules as words in asked L2: "real triangle", "even perimeter").
- Never show the variant answer 28 or its row counts (7, 6, …) before variant-answer L3; 28 only from L6.
- Shown == said: the numbers that appear on a line are the numbers that line speaks.
- Numbers ≥ 48 px, KaTeX ≥ 56 px. No `\tfrac`. No chained equations (write `5 + 4 + 3 + 2 + 1` on one row and `= 15` on its
  own row only at the reveal).
- Answer reveals (sol1-answer L2, variant-answer L6): the answer has its own line; chime at the START of that line,
  number pops in big success green `#21c45d`.
- Trap cards in error red `#ef4343`.

## Hero figure (off-scale on purpose)
A triangle with the base = longest side labelled **11** (dark `#333`), the other two sides labelled **?** (short side
`#7b61ff` violet, middle side `#0cc281` green). Vertices: base (520,700)–(1400,700), apex (760,360). Base 880 px; the other
sides then measure ≈ 416 and ≈ 725 px, i.e. ≈ 5.2 and ≈ 9.1 in units of 11 (sum ≈ 14.3, not a whole-number pair), so it is NOT one of the triangles we count
as a "hint"; no length other than 11 is labelled before the pause, so nothing can act as a ruler. Apex angle is not 90°
(check: vectors (−240,340)·(640,340) ≠ 0). Under it a small tag "perimeter: even" (grey pill).
- intro L1: hero triangle + a red pill "Tom: 36?" fading in mid-line (it's the trap, not the answer).
- question: triangle shrinks to the right (x ≈ 1500, scale 0.55); question card left, choices row below at y ≈ 780.
- asked L1: "short side" (violet) and "middle side" (green) word tags on the two ? sides; small "≤ 11" next to each.
  asked L2: two rule chips: "① real triangle" "② even perimeter".

## Solution 1 (list by the middle side)
- sol1-rules L1: `short + middle > 11`. L2: animate the apex sliding down onto the base (flat triangle), red flash, then
  restore; label "= 11 → flat". L3: `11 + short + middle = even`. L4: `odd + ? = even` → `? = odd` (two rows).
  L5: `short + middle = odd, > 11`. L6: number line 11, 12, 13 with 12 crossed (even) and 13 circled: `sum ≥ 13`.
- sol1-list: **staircase grid**. Rows = middle side 11, 10, 9, 8, 7, 6 (top to bottom, green labels at x ≈ 300);
  columns = short side 1…11 (violet header at top). Cells 70×70 px. Each row lights its valid cells as spoken:
  L1 row headers appear; L2 row 11: cells 2,4,6,8,10 fill green, count "5" at row end; L3 row 10: 3,5,7,9, "4";
  L4 row 9: 4,6,8, "3"; L5 row 8: 5,7, "2"; L6 row 7: 6, "1"; L7 row 6: ghost cell at 7 sits outside the row's limit
  (short ≤ middle: draw the row's allowed cells 1–6 outlined, cell 7 red dashed), "stop".
  Cells where short > middle are blank (greyed) in every row so the staircase edge reads.
- sol1-answer L1: the five counts stack into `5 + 4 + 3 + 2 + 1` and the filled cells show the staircase outline.
  L2: "15" big green; L3: chip B gets ✓.

## Solution 2 (count all, then sort by sum)
- sol2-all L1: new grid (same axes, lighter style): ignore parity; row 11 fills cells 1–11, "11". L2: rows 10…6 fill
  2–10, 3–9, 4–8, 5–7, 6–6, counts 9, 7, 5, 3, 1 appear one by one. L3: "36" (dark, not red yet).
  L4: recolor cells by diagonal = sum (short+middle), sums 12…22 as labels along the diagonals.
  L5: a sum table: 12 → 6, 13 → 5, 14 → 5, 15 → 4 appear as spoken; the rest (16 → 4, 17 → 3, 18 → 3, 19 → 2,
  20 → 2, 21 → 1, 22 → 1) fade in faint on "and so on".
- sol2-odd L1: odd-sum rows 13, 15, 17, 19, 21 highlight green, even rows dim. L2: `5 + 4 + 3 + 2 + 1` then "15" (green).
  L3: small card "check a list · explain the choices".

## Common traps (one red card per line, the chip of that choice glows red)
- L1 E 36: all-36 grid, label "even rule dropped".
- L2 D 21: even-sum rows `6 + 5 + 4 + 3 + 2 + 1` = 21 (two rows: the sum, then "= 21"), tag "odd perimeter".
- L3 C 18: `36 ÷ 2 = 18` crossed, then a bar split 21 | 15.
- L4 A 12: the staircase with only rows 11, 10, 9 lit, `5 + 4 + 3` then "= 12".

## Variant
- variant L1–L2: card "Longest side 13 · perimeter odd · other sides may be 13 · How many?" (no choices). Small off-scale
  triangle (reuse the hero shape, base labelled 13, two "?").
- try2: pause card, `<Countdown seconds={5}>`.
- variant-answer: L1 `13 + short + middle = odd` → `short + middle = even`. L2 `sum ≥ 14`. L3 staircase row 13: cells
  1,3,5,7,9,11,13, "7". L4 rows 12…7 counts 6, 5, 4, 3, 2, 1. L5 `7 + 6 + 5 + 4 + 3 + 2 + 1`. L6 "28" big green.

## Recap
- L1 "Fix the longest side → list by the middle side". L2 "sum > longest · sum odd/even to match". L3:
  `<SignOff start={at(scene, 2, 0.1)} text="Grab three straws tonight and see which ones close up into a triangle. Have a great one!" />`

## Thumb (SKILL §7)
Chip "AMC 8 Practice", hook **"Think It's 36?"** (36 in red), the hero triangle big with base "11" and two "?" sides,
small "even perimeter" pill. No answer, no choices.

## Title + thumb pairs
1. "Longest Side 11, Even Perimeter: How Many? | AMC 8 Triangles" / "Think It's 36?"  ← picked
2. "Even Perimeter, Longest Side 11: Count Them | AMC 8 Triangles" / "Tom's Count Is Off"
3. "Triangles With Longest Side 11 and Even Perimeter | AMC 8" / "How Many Fit?"
4. "Side 11 Is the Longest: How Many Triangles? | AMC 8 Triangles" / "Even Only!"
5. "Whole-Number Triangles, Longest Side 11 | AMC 8 Triangles" / "36? Look Again"
Pick 1: the two numbers/conditions a searcher types lead, the hook reads alone in ~42 chars; 2 says the same but "Count
Them" is weaker than a question.
