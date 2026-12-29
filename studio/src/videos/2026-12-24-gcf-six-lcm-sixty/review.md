# Review: 2026-12-24-gcf-six-lcm-sixty

Blind solve: 90, choice D. Variant 100. verify.py brute-forces both. No leftovers from 2026-12-24-gcf-six-lcm-360 or the parent (numbers, letters, labels, name).
The loosened reveal check in verify.py is still a real one: moving, dropping or changing 90 or 100 in the narration makes it fail. It never checked the spoken letter.

1. MUST, sol2 L2: "GCF too big ✗" is up for about 0.6 s before the scene switches. Fix: keep the step until "It needs".
2. MUST, traps L1, L2, L3: the reason ("the other pair is dropped", "12 is not the larger one", "smaller numbers don't count") is up 1.4 to 1.6 s. Fix: earlier word cues.
3. MUST, traps and sol2 L3: each switch fades through an almost empty frame (a blink). Fix: cross-fade on the same frame.
4. MUST, captions: line breaks inside maths phrases ("60 / plus 12", "6 and / 60", "12 / and 30", "30 or / 60", "into / 60", "is / 12"). Fix: caption overrides with no-break spaces.
5. MUST, sol1-list L2: the six wrong multiples fade at "Just", which gives away 6, 12, 30, 60 before they are said. Fix: fade once 60 is named.
6. MUST, sol1-list L3: the strike covers the n of the first card, and a ✗ stands behind the true statement "6 is not 60". Fix: strike across the heads, no ✗.
7. NICE, sol2 L2: "× 2" stands without its 6 for 1.2 s. Fix: × with the 6.
8. NICE, sol2 L5, L7 and variant-answer L4: "= 60", "+ 30", "+ 20 =" come before their words.
9. NICE, recap: "GCF x" tiles have no ×.
10. NICE, traps L2: 72 off its spacing. Variant-answer: equations not centred over the columns, 100 badge sits high.
11. NICE, verify.py does not check the spoken choice letter.

## Fixed
1. The step stays until "It needs": the pill is up about 2.8 s.
2. Each reason now starts at an earlier word and is up at least 2.2 s.
3. Old and new layers cross-fade on the same frame; the trap card stays in place.
4. Eight caption overrides in narration.json; no maths phrase is split. No re-voicing.
5. The other multiples fade when 60 is named.
6. The strike crosses the heads, both n's are readable, ✗ removed.
7. × appears with the 6.
8. `= 60`, `+ 30`, `+ 20` and `=` are keyed to their words.
9. × between the tiles.
10. 72 evenly spaced; equations centred over the outer columns; badge in line with the sum.
11. verify.py also asserts "ninety. It's choice D".
