# Review: 2026-12-01-halfway-digit-numbers

Verdict: **FIXES 1 MUST + 7 NICE**. Math is correct.

## Checks passed
- **Math**: re-solved blind. Equally spaced sets: gap 0 → 9 numbers; gap d has 10 − 2d sets (8, 6, 4, 2 = 20); 4 sets contain 0;
  16 × 6 + 4 × 4 + 9 = 121 (D). Variant 0–6: 6 repeats; sets 5 + 3 + 1 = 9 (= C(4,2) + C(3,2)), 3 with 0 → 6 × 6 + 3 × 4 + 6 = 54.
  `verify.py` prints `answer 121 variant 54 OK`. All four trap stories are true as spoken (A 105 = 9 + 96, B 112 = 96 + 16,
  E 129 = 9 + 96 + 24 with 8 orders starting with 0, C 120 = 121 + 8 − 9).
- **No leak**: intro/question/asked/try1 show no 20/16/96/121; no ✓ before sol1-orders L6; 121 and 54 each have their own line
  with the badge + chime at the line end; the variant cards show no parts of 54. No figure, so no off-scale issue.
- **Packaging**: intro 6.7 s; card + A–E row on at 7.8 s; duration ≈ 5:47; title 57 chars, hook first, ends "| AMC 8 Counting",
  no answer; thumb "432 Works. What Else?" shares no key word with the title, reads at phone size, no answer; description has the
  hook line, skill-check link, "(Level 5 of 5)", 7 chapters all ≥ 20 s and matching timeline.json; pinned_comment present;
  hook (real-world house number) is distinct from the other house-number rows in hooks.txt.
- **Visual**: all text ≥ 48 px (DigRow, NStrip, list rows all 48), nothing below y ≈ 860 except captions, captions ≤ 2 lines.

## Fix list
1. **MUST — sol2 L3 (kid test, unexplained "over two")**: "five times four, over two" never says why we divide by 2.
   New line: "Pick two of the five even digits: five times four, over two, since order doesn't matter, is ten. The odd digits give ten more."
   On screen, under the `\dfrac{5 × 4}{2}` row at "order doesn't matter", add a small grey label (48 px) "0,2 = 2,0" at
   x ≈ 1300, y ≈ 400 (right of the fraction). Re-voice this line only and re-time `w(2, …)` keys.
2. **NICE — sol2 L1–L2 (kid test)**: it is implied but never said that each even/even or odd/odd end pair gives exactly ONE set
   (the middle digit is forced). Append to L2: "…both are odd. Then the middle digit is forced." and, at "forced", light the 3
   on the strip (currently dimmed) in green between the ringed 2 and 4.
3. **NICE — sol1-orders L2 (rule exactly true)**: "Each gap has exactly one set with a zero" — gap 0 has 000 (not counted), so
   say "Each gap from one to four has exactly one set with a zero: four sets in all." (re-voice).
4. **NICE — traps L1**: the A·105 card is empty for ~6 s while "skip every number with a 0 in it" is said. At "zero in it" show
   the four zero sets as small red struck chips (`012 024 036 048`, 48 px) inside card A at y ≈ 160 (card-local); the
   `9 + 96 = 105` row then arrives on L2 as now.
5. **NICE — traps L2**: the label "2 is the mean of 0 and 4 ✓" wraps, leaving the ✓ alone on a second line. Give that Label
   `whiteSpace: 'nowrap'` (or drop the trailing ✓ and colour the label green, which it already is).
6. **NICE — traps L4 (E card)**: the six order chips (024 … 420) run to the card's right edge (420 touches the border). Reduce
   chip gap/padding (e.g. step 150 → 140) or start the row 20 px further left so there is ≥ 16 px margin.
7. **NICE — sol1-gaps L4–L6 header row**: the column headers and their count badges touch ("8 sets" badge ends ~20 px before
   "gap 2"; "6 sets" touches "gap 3"). Put each count badge under its column's last row instead of beside the header, or move
   columns to x = 30 / 230 / 430 / 630 / 830 (full frame) with badges on a second header line at y ≈ 420.
8. **NICE — hooks.txt row**: the row says "four thirty-two" but the voiced intro says "four hundred thirty-two"; update the row
   text to match the narration.

Not flagged: unsaid middle rows in the gap columns (e.g. 147, 258) and the unsaid 024/042 chips in sol2 L5 are lists built
from said rules, as the brief planned.

## Fixed
1. done: sol2 L3 reworded ("Pick two even digits: five times four, over two, since order doesn't matter, is ten. Odd digits: ten more.", shortened to keep a 2-line caption); grey "0,2 = 2,0" label at "order doesn't matter".
2. done: sol2 L1 now "The mean is whole when both are even, or both are odd. Then the middle digit is forced."; the 3 lights green at "forced" (held through L2).
3. done: sol1-orders L2 "Each gap from one to four has exactly one set with a zero: four sets in all."
4. done: struck red chips 012 024 036 048 in card A at "zero in it".
5. done: "2 is the mean of 0 and 4 ✓" label no longer wraps (nowrap, x 296).
6. done: E card chips step 152 -> 140, 420 clear of the border.
7. done: gap columns at x = 30 + 380g, count badges as plain labels beside the headers; no touching.
8. done: hooks.txt row now says "four hundred thirty-two".
