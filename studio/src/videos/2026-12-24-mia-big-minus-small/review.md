# Review: 2026-12-24-mia-big-minus-small
Re-solved before opening the scenes: 99 × (big − small), gap 2 to 8, so 7 (B). Variant: gap 2 to 6, so 5. Bank answer right, verify.py OK.

1. MUST sol1-place L5: "1 − 100 = −99 smalls less" is a double negative (false as written). Fix: "= −99 smalls", and "= 99 bigs" to match.
2. MUST sol2: the borrow chips sit on the highlight box's border, "gap − 1" runs into its sides, "10 − gap" is wider than its column. Fix: wider columns, box tall enough for the chips.
3. MUST sol1-gaps, sol2 L6, asked: the choice row / "7 answers" chip touch or nearly touch a 2-line caption. Fix: move them up.
4. MUST sol1-place L6: "big − small = gap" shows before the "(big − small)" of the row above, leaving a hole after "99 ×"; the voice says "99 times the gap" first. Fix: "99 × gap", then "gap = big − small"; more room between the rows.
5. NICE question: words turn bold when highlighted, so the prompt re-wraps while it is read. Fix: constant weight.
6. NICE sol1-gaps L3: the big digit 3 has the amber "small" border. Fix: green.
7. NICE captions "9 minus one, which is 8" and "7 minus one": mixed digits and words. Fix: caption overrides (voice unchanged).
8. NICE asked L2: "− 257" shows before it is said. Fix: cue on "two".
9. NICE equations built from parts have uneven gaps ("752  − 257= 495"). Fix: even spacing.
10. NICE traps: choice chips almost touch the number row under them. NICE variant-answer: gap chips off centre. Fix: both moved.

## Fixed
1. Rows now read "= 99 bigs" and "= −99 smalls".
2. Columns 300 px apart, box 300 px wide and tall enough for the chips; middle chips clear of the border.
3. sol1-gaps, sol2 and asked rows moved up, clear of the caption.
4. "99 × gap", then "gap = big − small", in voice order, rows spaced out.
5. Constant weight: no re-wrap.
6. Digit 3 has the green border.
7. Two caption overrides; voice and timing unchanged (8063 frames), chapters unchanged.
8. "− 257" cued on "two".
9. Even spacing.
10. Traps chips smaller, number rows lower; variant gap chips centred.
