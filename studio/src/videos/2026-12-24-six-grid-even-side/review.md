# Review
Maths re-checked against every scene: 297 = choice D, variant 104. `verify.py` passes, chapters match `timeline.json`, no parent leftovers, no early answer.

1. MUST, sol2 L6: the pill "blue + orange → odd" (the key rule) and the orange dot appear on "orange", the last word, and leave 0.9 s later. Fix: pill on "odd", dots and bracket stay through L7.
2. MUST, traps C 288: the last row "both odd: 144 = 12 × 12" sits on the card's bottom border; the pills in A and E nearly touch theirs. Fix: start the cards 14 px higher and give C, A and E more height.
3. NICE, sol1-cases: "9 × 21" and "12 × 9" are jammed under the pill above them. Fix: tighten the rows above, move the pills up.
4. NICE, sol2 L8: "12 odd heights" has no "where from" (only upright lines are colored). Fix: number and color the level lines on "twelve odd heights".
5. NICE, traps B 225: "6 lines → 15 widths" has no "where from". Fix: show 1 + 2 + 3 + 4 + 5 = 15 widths.
6. NICE, question: the choice row is off-center above the centered grid. Fix: center it.
7. MUST, asked: no question card and no answer choices on screen (BUILD.md requires both). Fix: add them on top, smaller grid and notes below.

## Fixed
1. Pill now starts on "odd" (about 4 s on screen); dots and bracket stay until L8.
2. Trap cards moved up and made taller; every row clears its border.
3. Rows tightened, pills moved up; both products have clear space.
4. Level lines 0 to 6 numbered and colored on L8 and after.
5. The sum is shown in the B card.
6. Choice row centered.
7. Question card (50 px) and the five choices (48 px) stay on screen for the whole scene; grid and notes moved below them.
