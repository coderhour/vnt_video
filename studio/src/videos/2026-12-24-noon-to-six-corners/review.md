# Review: 2026-12-24-noon-to-six-corners

Solved blind: the minute hand gains 5.5° a minute, right angles at a gain of 90 + 180k. Noon to 6:00 = 1980° → 11 (D). Noon to 4:00 = 1320° → 7.
No right angle falls on an end: hands 0° apart at noon, 120° at 4:00, 180° at 6:00. Every drawn clock uses hour = t/2, minute = 6t with exact t.

1. MUST sol1-pair, sol1-count, traps: rounded times 3:16, 6:33, 2:27, 12:16, 5:44 shown as if exact. Fix: "≈" (3:00 is exact, stays bare).
2. MUST sol2 L7: "ninety behind on the next lap" is untrue, 12:49 is still the first lap. Fix: move "on the next lap" to the third right angle.
3. MUST traps: the 6:00 label of the hour strip touches the card's border. Fix: narrower strip.
4. MUST sol2: "330° gained per hour" on screen 1.4 s, third small clock 1.2 s; traps: 5:44 1.3 s. Fix: hold them into the next line.
5. MUST variant-answer: chip "a 7th: too much" shows a 7 before the answer 7 and seems to contradict it. Fix: "1 more 180: too much".
6. MUST variant-answer: the 7 badge and its confetti sit on the "= 7" of the sum. Fix: badge up, sum moved.
7. MUST asked: the figure (10:00 clock) is missing. Fix: add it.
8. MUST GainBar: "1980°" / "1320°" sit left of the bar's end, under the last right-angle mark, so the mark reads as 1980°. Fix: label and tick at the true end.
9. NICE sol1-catch: "catch-up!" stays up while the hands are racing apart. Fix: show it only while they overlap.
10. NICE sol2 L6: "90° apart" stays up while the hands sweep. Fix: hide it during the sweep.
11. NICE sol1-count: sums squeezed between the +1 clock and the choices; dots appear before their line. Fix: sums in the free middle, line from the start.
12. NICE traps A: empty card for 3 s. Fix: clocks from "five".
13. NICE set-square: its green corner sign runs over the hole. Fix: smaller sign, in the corner.
14. NICE sums: uneven spaces ("5 ×2", "1+ 10", "=?"). Fix: proper KaTeX spacing.

## Fixed

1. "≈" on 3:16, 6:33, 2:27, 12:16, 5:44; verify.py asserts it for every time in the scenes, plus hand angles and the square sign.
2. Line re-voiced: "Ninety ahead, then ninety behind, then ninety ahead again on the next lap." Voice check ok, chapters updated.
3. Strip narrowed, labels clear of the border.
4. 330° row, third clock and 5:44 held at least 2 s.
5. Chip now "1 more 180: too much".
6. Badge up, sum lower: the badge no longer covers the sum.
7. 10:00 clock added to asked.
8. Bar shortened, tick and label at its true end.
9. "catch-up!" only while the hands overlap.
10. "90° apart" hidden during the sweep.
11. Sums moved to the middle, line drawn from the start.
12. Clocks appear with "five".
13. Corner sign made smaller.
14. Spacing fixed.
