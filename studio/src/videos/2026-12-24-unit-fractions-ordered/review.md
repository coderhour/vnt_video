# Review: 2026-12-24-unit-fractions-ordered
Blind solve: 9 = C, variant 7; verify.py recomputes and passes.

1. MUST sol1-test table: rows are 146 px high, so the fractions run over the card borders; the table also reaches x = 20 and x = 1900. Fix: taller rows inside 40-1880.
2. MUST sol2-clear L2-L3: "x 6xy" stays under the finished terms, so it reads "6y x 6xy". Fix: it goes when its term changes.
3. MUST asked: both hour-share chips show a pie with exactly 1/6 filled; two of those would be 1/3, not 1/6. Fix: no pie, "A" and "B" instead.
4. MUST sol2-rect L7: "y - 6 = its partner" comes on the last word and is gone in under 1 s. Fix: show it with its words and keep it through L8.
5. MUST variant-answer: "7 pairs" fades about 1.3 s after it is spoken. Fix: keep it, move the check below.
6. MUST choice letters are 34-39 px in most scenes, and the "C" is grey on green. Fix: 48 px, dark on the green chip.
7. NICE sol1-squeeze L4: "1/12 => x <= 12" has no left side. Fix: "1/x >= 1/12 => x <= 12".
8. NICE sol1-test: each row's result shows at the row's start, and x = 10 skips the spoken 2/30. Fix: result on its words, 2/30 then 1/15.
9. NICE asked: chips and equation nearly touch, "each hour" floats far from the equation. Fix: spacing.

## Fixed
1. Rows 172 px high, table inside x 40-1880.
2. "x 6xy" fades out as each term changes.
3. Pies removed; chips read "A: 1/x" and "B: 1/y".
4. Both lines sit side by side and stay through L8; divisor chips and arcs moved down.
5. "7 pairs" stays; the (12, 24) check is below it.
6. Choice letters 48 px everywhere, dark on the green chip.
7. Full inequality shown.
8. Results appear on their words; x = 10 shows 2/30, then 1/15.
9. Spacing fixed, "each hour" beside the equation.
