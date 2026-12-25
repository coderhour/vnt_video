# Build brief: 2026-12-24-sixes-lead-small-range

AMC 8-style explainer, question `amc_practice_amc8_mock_test_template:c2-649` (level 4). Answer **5 (choice B, index 1)**. Variant answer **13**.
Parent: none (NEAR only, new scenes). No bank figure unless stated below.

Bank prompt (verbatim on the card): "A list of five positive whole numbers has mean \(8\) and median \(7\). The number \(6\) appears more often than any other number in the list. What is the smallest possible range of the list (the largest number minus the smallest)?"
Choices in order A–E: 4, 5, 6, 7, 9.

## Global rules
- `narration.json` and `verify.py` are the contract: don't change maths. Line numbers are 1-based per scene. Stage above y ≈ 860 (1920×1080).
- Question card (bank prompt, verbatim) + choice row A–E appear at question L2 or earlier and stay through try1.
- Shown == said: a line's numbers are on screen while it is spoken, no extra numbers. Numbers ≥ 48 px, KaTeX ≥ 56 px, one equation per row.
- Reveal lines are their own lines: green #21c45d + chime at the line's start. Trap cards red #ef4343.
- Pause scenes: `<Countdown seconds={5}>`, the question (or variant) card still visible.

Related but different: `2026-12-21-all-eights-list` and `2026-12-24-eight-is-the-mode` ask for the LARGEST number.

## Not before
- 6 in seats 1 and 2: not before sol1-seats. 21, 10, 11: not before sol1-top. The range 5 or a tick on B: not before sol1-top L6. (5 as "five numbers" / 5 × 8 = 40 is fine.)
- Variant: 16, 18 and the 17–17 tie not before variant-answer; 13 not before L5.

## Shared visual: five seats
Five equal rounded seats (180 px, centred, y ≈ 420) labelled 1–5 underneath, contents "?". A bracket under the row, from seat 1 to seat 5, is the "range" bracket.
Equal seats: no height or spacing hints at a value.

## Scenes
- intro: five "?" seats slide a little closer together. No numbers.
- question L2: chips "mean 8", "median 7". L3: chip "6 the most often". L4: range bracket "largest − smallest = ?". L5: choice chips.
- asked L1: 5 × 8 = 40. L2: seat 3 = 7.
- sol1-seats L1: seat 3 glows with 7. L2: seats 1, 2 glow. L3: a lone 6 beside "tie ✗", then two 6s. L4: seats read 6, 6, 7.
- sol1-top L1: 6 + 6 + 7 = 19, then 40 − 19 = 21 bracketed over seats 4 and 5. L2: a 7 tries seat 4 and bounces, "7, 7 ties 6, 6"; then "≥ 8". L3: arrow pressing seat 5 down.
  L4: 10 + 10 = 20 ✗ "1 short"; "largest ≥ 11". L5: seats fill 10, 11; 11 − 6 = ?. L6: 5, B ticks. L7: three ticks: sum 40, middle 7, 6 twice.
- sol2: number line 5 to 16 with a pivot at 8. L2: dots 6, 6, 7 with drops 2, 2, 1, "5 below". L3: "5 above" empty bracket. L4: dots at 10 (+2) and 11 (+3).
  L5: ghost example 9 and 12 (+4) only as unlabelled dots further out. L6: bracket 11 − 6 = 5.
- traps: A: 6, 6, 7, 10, 10 with "39, not 40"? NO: 39 isn't said, write "1 short". C L2: "6 repeats". C L3: 6, 6, 7, 9, 12, range 6 > 5. D: "7 = median". E L5: 6, …, 15 with 21 − 15 = 6 left. L6: sorted 6, 6, 6, 7, 15, middle 6 ✗.
- variant: five "?" seats, chips "mean 10", "median 6", "5 the most often".
- variant-answer L1: 5 × 10 = 50; seats 5, 5, 6; sum 16. L2: 50 − 16 = 34; 17, 17. L3: tie ✗, then 16, 18. L4: 18 − 5 = ?. L5: 13.
- recap L1: "locked seats first, then share evenly". L2: "ties?". L3: `<SignOff text="Bye for now!" />`.

## Thumb
Hook "Squeeze the List!" Figure: five "?" seats between two hands or arrows pushing in, one 7 in the middle seat. No 6, 6, no 10, 11.
