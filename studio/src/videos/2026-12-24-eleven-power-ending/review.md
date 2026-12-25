# Review: 2026-12-24-eleven-power-ending
Blind answer 61 (D), variant 51; verify.py passes. 1 MUST, 8 NICE. No parent leftovers.
1. MUST asked:0: the brace "2026 elevens" leaves out the first and last 11, and shows before the elevens. Fix: span the whole product, appear with "elevens".
2. NICE question:1, variant:0: the caption exponent (superscript characters) falls back to uneven fonts. Fix: caption 11^2026, 31^2025.
3. NICE count:2: "+ 6" shows before it is spoken. Fix: "2026" first, the rest with "six more" (never "2026 = 202 × 10" alone).
4. NICE brackets: the picked chips touch the parentheses. Fix: margins, slightly smaller type.
5. NICE traps:1: the spot 6 touches the label "powers of 11", which doesn't say which digit. Fix: smaller wheel, "tens digit of powers of 11".
6. NICE variant-answer:1: nothing on screen for "each step adds three tens". Fix: pill "+3 tens each step".
7. NICE variant-answer:2: "10 steps = 30 tens = +300" is a false chain. Fix: "10 steps add 30 tens (300): last two digits unchanged".
8. NICE variant-answer:2-3: the digit rings cut the neighbouring digits and the line above. Fix: underlines, more room.
9. NICE recap:2: "now try" shows through the logo. Fix: fade it out first.

## Fixed
1. Brace spans all the elevens, appears with "elevens".
2. Captions 11^2026 and 31^2025 in narration.json and timeline.json (voice unchanged).
3. "= 202 × 10 + 6" appears with "six more".
4. Chip margins, type 62 px.
5. Wheel radius 190, label "tens digit of powers of 11".
6. Pill added.
7. Text changed.
8. Underlines instead of rings, digit boxes moved up; brief updated.
9. "now try" fades out before the logo.
