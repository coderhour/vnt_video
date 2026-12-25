# Build brief: 2026-12-24-bigger-than-its-reverse

AMC 8-style explainer, question `amc_practice_amc8_number_theory_template:c1-727` (level 4). Answer **324 (choice B, index 1)**. Variant (all digits odd) answer **50**.
Parent: none (NEAR `2026-11-29-reverse-sum-8778`, which adds a number to its reverse; new scenes here).

Bank prompt (verbatim on the card): "How many three-digit numbers with no zero digits are larger than the number formed by reversing their digits?"
Choices in order A–E: 288, 324, 360, 405, 729.

## Global rules
- `narration.json` and `verify.py` are the contract: don't change maths. Line numbers are 1-based per scene. Stage above y ≈ 860 (1920×1080).
- Card + choice row A–E up by question L4, stay through try1. Shown == said. Numbers ≥ 48 px, KaTeX ≥ 56 px, one equation per row.
- Reveals: green #21c45d + chime. Traps red #ef4343. First digit purple #7b61ff, last digit green #0cc281, middle digit grey. No figure, so no scale concern.

## Not before
- The rule "first > last", a tie example (525): not before sol1-compare L3 / L4 (a tie before the pause rules out choice D); any number that loses: not before sol1-compare L3 (it rules out choice E).
- 36: not before sol1-count L4. 324 as a result, a tick on B: not before L6. 648 and 81: only in sol2.
- Variant: 10 pairs not before variant-answer L3, 50 not before L4.

## Shared visual: the flip card
A card with three digit tiles; it turns over left to right and the outer tiles swap while the middle one stays. A small ">" or "<" or "=" sits between the number and its flip.

## Scenes
- intro: flip card 752 → 257.
- question L2–L3: prompt card; L4: choice chips light up one by one.
- asked: L1 752 > 257 ✓ "counts". L2 three tiles, each with "1 … 9", a struck 0.
- sol1-compare: L1–L2 tiles a b c over c b a, hundreds column highlighted. L3 three lanes: a > c "wins", a < c "loses". L4 third lane a = c "ties", 525 = 525.
  L5 the middle tile fades to grey, "free".
- sol1-count: staircase of pairs, one column per first digit 1 … 9 (x-axis "first digit"), dots stacked for the last digits it beats. L1 column 1 empty. L2 column 2: one dot (2, 1).
  L3 column 3: two dots; the next columns grow. L4 column 9: eight dots; 1 + 2 + … + 8 = 36. L5 middle tile spins 1 … 9; 36 × 9. L6 "324", B ticks.
- sol2: L1 9 × 9 × 9 = 729. L2 ties `a b a`: 9 × 9 = 81. L3 729 − 81 = 648. L4 flip-card pairs, one half green, one half grey. L5 648 ÷ 2 = 324. L6 "When?" card.
- traps. A (L1–L2): 36 × 8 = 288; 772 > 277 ✓. C: 36 × 10 = 360, a 0 in the middle tile ✗. D: staircase plus the diagonal, 45 × 9 = 405, "= is not >". E: 729 split into wins, losses, ties.
- variant, try2: card with tiles 1 3 5 7 9 and "How many are larger than their reverse?" No choices.
- variant-answer: small staircase over 3, 5, 7, 9 with 1, 2, 3, 4 dots; 1 + 2 + 3 + 4 = 10; 10 × 5; L4 "50"; L5 5 × 5 × 5 = 125, 125 − 25 = 100, 100 ÷ 2 = 50.
- recap L1: outer tiles glow. L2: "× middle choices". L3: `<SignOff text="Bye for now!" />`.

## Thumb
Hook "Flip and Shrink?" Figure: the flip card halfway round, 752 on one side, "? ? ?" on the other. No staircase, no choice value.
