# Review: 2026-12-24-one-twin-pair-of-six

Re-solved by brute force before opening the scenes: 240 = C, variant 420. Every group drawn in the tray holds the number of full pairs its label says (1, 1, 2, 0, 1, 2).

1. MUST all scenes + thumb: twins could be matched only by colour. Fix: one mark per pair on the hair (circle, square, triangle, star, diamond, heart, plus), also on the sol1 dots.
2. MUST variant, try2: "Your turn!" chip wedged between the chapter pill and the card row; "Pause & try it!" 5 px under the row; ring touching the caption. Fix: row at y 140, chip beside the tray, countdown at y 590.
3. MUST question, try1: the choice chips touched the tray. Fix: new spacing (tray lower in try1).
4. MUST sol2: names Mia / Max / Ana / Ben sat on the tray's border; "counted twice" ran into `80 ÷ 2`; "=" was lower than its two cards. Fix: names raised, "same group" and "counted twice" side by side, "=" centred.
5. MUST variant card: second line ran into the card's bottom border, and it wasn't a "how many" question. Fix: taller card, "How many ways to pick 4 with exactly one pair?", shown when that line starts.
6. MUST timing: `2 × 2 = 4` (1.4 s), `45 × 6` (1.3 s), "no twins at all" (1.4 s), "7 choices" / "6 pairs left" (under 2 s). Fix: held longer or shown earlier.
7. NICE all scenes: card row 11 px under the chapter pill, bracket labels 10 px above the caption. Fix: row at y 140, tray at y 690.
8. NICE equations: uneven gaps ("5 +4 +3", "10× 4"). Fix: even spacing around every operator.
9. NICE badges: "240" / "420" nearly touched the circle's edge. Fix: smaller number.
10. NICE variant-answer: two tray slots stayed empty. Fix: one twin from each of two other pairs drops in on "One twin from each".
11. NICE leftovers from only-one-triangle: unused `Seq` and `Win` helpers. Fix: removed. No old number, name or label found.
12. NICE recap: the × was tiny. Fix: larger.

## Fixed
1. Pair marks added everywhere, thumb included.
2. Variant and try2 spaced out: chip beside the tray, heading and ring clear of the row and the caption.
3. Choice chips clear of the tray in question, asked and try1.
4. Names above the tray; sol2 labels and "=" realigned.
5. Variant card taller, asks "How many ways to pick 4 with exactly one pair?".
6. All those results now stay 2 s or more.
7. Row at y 140, tray at y 690.
8. Operator spacing even.
9. Badge numbers smaller.
10. Variant tray fills to one full pair + two singles.
11. `Seq` and `Win` removed; verify.py asserts the full-pair count of every group drawn.
12. Recap × larger.
