# Builder brief: 2026-11-30-fibonacci-three-terms

Question `amc_practice_amc10_mock_test_template:c2-067` (AMC 10, level 5). List 1, 2, 3, 5, 8, 13, 21, 34, 55, 89; every positive
integer is uniquely a sum of different list numbers with no two neighbours in the list (Zeckendorf). How many integers 1..100 use
exactly three terms? Answer **41 (C)**, bank correct_index 2: verified (`verify.py`: brute force over 1..100 incl. uniqueness, every step).
Variant: same question for 1..60. Answer **21** (20 without 55 via C(6,3), plus 55 + 3 + 1 = 59).
60 narration lines (at the cap: do not add lines). `caption_digits: true`. Hook pattern: real-world setup (coins), as assigned.
Sign-off: "Keep that pencil moving!" (`<SignOff text="Keep that pencil moving!" />` on recap line 3).
Title: "100 = 89 + 8 + 3. How Many Like It? | AMC 10 Fibonacci". **Thumb hook: "Exactly Three?"**
(Runner-up "89 + 8 + 3 = 100: How Many Use 3 Terms? | AMC 10 Fibonacci" / "No Neighbours!": 58 chars and repeats the "3 terms"
idea the thumb needs; the winner leads with the problem's own example, and "Exactly Three?" shares no word with it.)
meta.json description has a literal `CHAPTERS` line: replace it with tts.py's chapter lines.

## Core visual: the list strip
A row of 10 rounded tiles (width 150, height 120), values ≥ 56 px, x-centres 165 + 177·k (k = 0..9 → 165 … 1758), y-centre ≈ 300.
Values: 1, 2, 3, 5, 8, 13, 21, 34, 55, 89. "Neighbours" = adjacent tiles: show with a small red link "✗" bracket under two tiles.
Picked tiles: green fill (#21c45d tint) + green outline. Excluded tiles: grey (opacity 0.35). Keep everything above y ≈ 860.
Never let the strip or any running counter show 41 before sol1-total line 3.

## Scenes
- **intro** (strip on screen from frame 0, as coins: circles instead of rounded squares are fine, same values):
  line 1 coins pop in left→right (staggered, fast, all in by ~2 s). Line 2: a red "✗" link between 5 and 8 ("no neighbours"),
  then three coins lift up (89, 8, 3) with a "?" pill "exactly 3 coins?". Don't show any count.
- **question**: strip stays at top (shrink to tile width 120, y ≈ 200). Question card below in KaTeX:
  "Every positive integer is a sum of different numbers from the list, in exactly one way, using no two neighbours."
  Line 5: example row big: 100 = 89 + 8 + 3, and tiles 89, 8, 3 go green. Line 6: "How many integers from 1 to 100 have exactly three terms?"
  Line 7: choice row A 36, B 39, C 41, D 43, E 45 (none highlighted). Full question visible by ~8–10 s.
- **asked**: line 1: red ✗ link under 5–8. Line 2: red ✗ links under 1–2 and 2–3 (Mark sweep on the "1, 2" pair: these look different but ARE neighbours).
  Line 3: arrow "amount ↔ pick of 3 tiles" (one-to-one; e.g. 100 ↔ {3, 8, 89}). Line 4: goal pill: "3 non-neighbours, sum ≤ 100".
- **try1**: pause card, question + strip visible, `<Countdown seconds={5}>`.
- **sol1-small**: a table on the right: header "biggest | picks"; rows fill as spoken. Left: the strip.
  Line 2: tiles 1, 2, 3, 5 with row "≤ 5 | 0". Line 3: tile 8 = biggest (purple outline), 5 greyed ("neighbour"), pool 1, 2, 3 highlighted.
  Line 4: red ✗ on 1–2 and 2–3, green pair chip "1 + 3" → row "8 | 1".
  Line 5: biggest 13 (8 greyed), pool 1, 2, 3, 5. Line 6: three green pair chips "1, 3" "1, 5" "2, 5" → row "13 | 3".
- **sol1-pattern**: line 1: biggest 21 (13 greyed), pool 1, 2, 3, 5, 8, six pair chips appear one per pair as spoken → row "21 | 6".
  Line 2: the counts 1, 3, 6 lit in the table. Line 3: animate pool growth: new pool tile (8) draws lines to 1, 2, 3 (green) but not to 5 (red ✗ neighbour).
  Line 4: a staircase "1 →(+2) 3 →(+3) 6 →(+4) 10 →(+5) 15". Line 5: rows "34 | 10", "55 | 15".
  Line 6: check chip: 55 + 21 + 8 = 84 ≤ 100 ✓ (tiles 8, 21, 55 green briefly).
- **sol1-89**: line 1: biggest 89, chip "other two ≤ 100 − 89 = 11". Line 2: 55 grey ("neighbour"), 13, 21, 34 grey ("too big": 13 + 1 = 14 > 11);
  pool 1, 2, 3, 5, 8 lit. Line 3: the same six pair chips with sums: 1+3 = 4, 1+5 = 6, 1+8 = 9, 2+5 = 7, 2+8 = 10, 3+8 = 11 (3+8 = 11 highlighted).
  Line 4: all six get ✓; flash 89 + 8 + 3 = 100 (the prompt's example) → row "89 | 6".
- **sol1-total**: table column sums: "1 + 3 + 6 + 10 + 15 + 6 =" (line 1), line 2 holds, line 3 Answer reveal "41" + choice C highlighted, chime at END of line 3.
- **sol2-split**: line 1: a fork: "89 used?" → "no" / "yes". Line 2: on the "no" branch, tiles 8, 21, 55 green: 55 + 21 + 8 = 84.
  Line 3: "84 ≤ 100 → every pick works" stamp. Line 4: the 9 tiles 1…55 as 9 numbered spots in a row (89 set aside).
- **sol2-spacer** (aha beat): 9 spots, example pick spots 1, 4, 7 (values 1, 5, 21) green.
  Line 1: gaps after the 1st and 2nd picks marked (spot 2 and spot 5 hatched). Line 2: those 2 spots slide out, row closes up to 7 spots,
  picks now at 1, 3, 5 ("9 → 7"). Line 3: show a 2nd example both ways: 7 spots pick 2, 3, 6 → put gaps back → 9 spots 2, 4, 8 (values 2, 5, 34);
  label "any 3 of 7 ↔ one valid pick". Line 4: "C(7,3) = 7·6·5 / 6 = 35" (use \dfrac{7\cdot6\cdot5}{3\cdot2\cdot1}, the voice says "over six": show "= \dfrac{210}{6} = 35").
  Line 5: "1 + 3 + 6 + 10 + 15 = 35" row next to it (the table link). Line 6: "35 + 6 = 41" green. Line 7: pill "Almost every pick fits? Count them all at once."
- **traps**: red trap cards, sums shown on each:
  - A 36: "89 only with 100 itself: 35 + 1 = 36" ✗.
  - E 45: "89 with all 10 pairs from 1, 2, 3, 5, 8: 35 + 10 = 45" ✗; line 3 crosses out the neighbour pairs 1+2, 2+3, 3+5, 5+8 in red (the voice names 2–3 and 5–8; all four are neighbour pairs, so crossing all four is true).
  - B 39 / D 43: "41 − 2" / "41 + 2", "missed or extra picks" ✗; line 5: small tidy table icon.
  C card stays green.
- **variant**: strip (1…89), card: "For how many integers from 1 to 60 is the sum exactly three terms?" 89 dims ("> 60") on line 1 of variant-answer, not before.
- **try2**: pause card with the variant visible, `<Countdown seconds={5}>`.
- **variant-answer**: line 1: 89 grey "> 60", fork "55 used?". Line 2: 5, 13, 34 green: 34 + 13 + 5 = 52 ≤ 60 ✓.
  Line 3: 8 spots → spacers → 6 spots, "C(6,3) = \dfrac{6\cdot5\cdot4}{6} = 20". Line 4: 55 branch: "other two ≤ 5": only 1 + 3 = 4 ✓ (59 = 55 + 3 + 1).
  Line 5: "20 + 1 = 21" Answer reveal 21, chime at END of the line.
- **recap**: line 1 card "one way each → count picks, not amounts"; line 2 two icons: "sort by biggest" (mini table 1, 3, 6, 10, 15, 6) and "squeeze the gaps" (9 → 7 spots).
  Line 3: `<SignOff start={at(scene, 2, 0.1)} text="Keep that pencil moving!" />`.

## Thumb (`Thumb` on `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 10 Practice". Hook "Exactly Three?" (96 px). Figure: the 10-tile strip big across the frame (2 rows of 5 if it reads better at
phone size), tiles 89, 8, 3 green with "100 = 89 + 8 + 3" under them, a red ✗ link between two neighbour tiles (e.g. 5 and 8).
No 41, no choice row.
