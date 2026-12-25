# Build brief: 2026-12-24-cover-one-four-means

AMC 8-style explainer, question `amc_practice_amc8_mixed_template:c1-200` (level 4). Answer **24 (choice D, index 3)**. Variant answer **2**.
Parent: none (NEAR only, new scenes). No bank figure unless stated below.

Bank prompt (verbatim on the card): "Four numbers are written on a board. For each number, Kim covers it and finds the mean of the other three. Her four means are \(12, 14, 15\) and \(19\). What is the largest of the four numbers?"
Choices in order A–E: 15, 19, 21, 24, 36.

## Global rules
- `narration.json` and `verify.py` are the contract: don't change maths. Line numbers are 1-based per scene. Stage above y ≈ 860 (1920×1080).
- Question card (bank prompt, verbatim) + choice row A–E appear at question L2 or earlier and stay through try1.
- Shown == said: a line's numbers are on screen while it is spoken, no extra numbers. Numbers ≥ 48 px, KaTeX ≥ 56 px, one equation per row.
- Reveal lines are their own lines: green #21c45d + chime at the line's start. Trap cards red #ef4343.
- Pause scenes: `<Countdown seconds={5}>`, the question (or variant) card still visible.

## Not before
- 180, 60 and any card value (24, 18, 15, 3): not before sol1. 24 as the result, or a tick on D: not before sol1-find L3. (The choice row's plain chips are fine.)
- Variant: 150, 50, 2 and the list 8, 17, 23 not before their lines in variant-answer.

## Shared visual: the board
Four equal "?" cards in a row (220×260 px, centred, y ≈ 200–460) sorted large to small, left to right (say so with a small "largest … smallest" arrow,
from sol1 on). A blue hand-shaped or rounded cover slides over one card at a time. Equal card sizes: nothing hints at a value.

## Scenes
- intro: four "?" cards, the cover hops along them. No numbers.
- question L3: cover on one card, bracket "mean" under the other three. L4: four mean tags 12, 14, 15, 19 in a column. L5: choice chips pulse.
- asked L1: covered card greys out, the other three glow. L2: goal pill "largest = ?".
- sol1-sums: table, one row per cover: mean | × 3 | sum. L2 fills 12 → 36; L3 fills 14 → 42, 15 → 45, 19 → 57; L4 a sum line 36 + 42 + 45 + 57 = 180.
- sol1-total L1: a 4×4 tick grid (rows = covers, columns = cards), one grey "covered" cell and three ticks in every column. L2: 180 ÷ 3 = 60.
- sol1-find L2: 60 − 36 = ? with the cover on the largest card. L3: card flips to 24, D ticks. L4: the other cards flip 18, 15, 3 as said (rows 60 − 42, 60 − 45, 60 − 57).
  L5: 18 + 15 + 3 = 36, then 36 ÷ 3 = 12.
- sol2 (cards back to "?"): L2 two rows of three cards, sums 36 and 57. L3: the two shared middle cards fade in both rows; bracket "gap 57 − 36 = 21".
  L4: 42 − 36 = 6. L5: 45 − 36 = 9. L6: cards relabel L, L − 6, L − 9, L − 21; row 3L − 36. L7: 3L − 36 = 36, 3L = 72, L = 24.
- traps: one red card per line. E "36 = 18 + 15 + 3". B "19 = mean with 3 covered". A "15 is on the board, 24 is larger". C "21 = 24 − 3, a gap".
- variant: four new "?" cards, mean tags 9, 11, 14, 16, goal "smallest = ?". No choices.
- variant-answer L1: 27, 33, 42, 48, total 150. L2: 150 ÷ 3 = 50. L3: 50 − 48 = ?. L4: 2. L5: cards 23, 17, 8, 2.
- recap L1: "means → sums → ÷ 3". L2: "covered = total − showing". L3: `<SignOff text="Happy sleuthing!" />`.

## Thumb
Hook "Who's Under There?" Figure: four "?" cards, a hand over one, a tag "mean 12". No total, no other card values.
