# Review: 2026-12-28-three-roots-of-p-of-p

Own answer before opening the scenes: s = sqrt(4 - c), -s^2 = -2 - s gives s = 2, c = 0 only (c = 3 puts the high line at the vertex: 1 solution). 1 value = B. Variant 27. Bank OK, no wrong maths on screen.

1. MUST verify.py: failed (a line reworded for the voice is 118 characters; limit 95). Fix: apply the limit to the caption (<= 100, SKILL.md rule), which is what must fit in 2 lines.
2. MUST sol1-test L1: the tick was SVG text outside an svg, so it rendered as a speck at the top-left corner. Fix: wrap in Stage.
3. MUST variant-a L4: "x = -3, -9" appeared on "If m is minus NINE", before the roots were spoken; root labels also early. Fix: key each to its own word.
4. MUST sol1-test L0: root labels 0 and -4 appeared on "c equals zero". Fix: second "zero".
5. MUST sol1-solve: "c = 0 or c = 3" was wiped under 1 s after it was spoken. Fix: keep it through L2.
6. MUST sol1-three L2: "1 + 0" and its sketch gone after 1 s; `3 = 2 + 1` short too. Fix: hold both into L3.
7. MUST traps L0: the touching dot appeared on the last word, about 0.7 s before the cut. Fix: on "touch".
8. MUST asked: dial touched the caption, graph at the right edge. Fix: smaller graph, dial moved up.
9. MUST sol1-outside: "inside" hung over the card's bottom edge. Fix: taller card.
10. MUST sol2-check: note card ended at x = 1880. Fix: narrower.
11. MUST variant-a L0-L2: left half empty for 26 s. Fix: generic parabola with m at the lowest point, root line on "root".
12. MUST touching lines: the dark vertex dot hid the green solution dot, so 2 + 1 could not be counted. Fix: green dot on top.
13. NICE split equations had wrong spacing ("2+1= 3") and uneven baselines. Fix: in Parts.
14. NICE labels -1, "-2 + t", "high line" sat on an axis. Fix: moved.
15. NICE sol1-test: graphs not marked with their c; empty right graph shown too early. Fix: "c = 0:", "c = 3:", fade in with L2.
16. NICE sol2: t = 2 under 2 s; ring covered the low root dot; empty panel. Fix: t = 2 carried over, hollow ring, "aim at the LOW root".
17. NICE trap A strike red on red; trap D empty right half; chips off-centre; widows on two cards; recap card near the caption. Fixed.
18. NICE trap E: right half stays empty for 5 s. Left.

## Fixed
1. verify.py passes; caption limit asserted on timeline.json.
2-12. Fixed in Composition.tsx, checked in new stills.
13-17. Fixed.
18. Left as is. No narration change, so voice, timings and chapters are untouched.
