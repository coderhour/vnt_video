# Review: 2026-12-24-polygon-corners-no-fractions

Re-solved by brute force first: 22 (index 2, C); variant 16. All 12 pairs of 360 are right and complete.

1. MUST · variant + try2: the figure tagged "even" is a heptagon, whose corner is 128 4/7°, not even or whole. Fix: a pentagon (108°).
2. MUST · sol1-list L7: the strike on 1 and 2 is a muddy bar over a faded white digit, and nothing beside it says why they go. Fix: red digit struck on white, plus the label "fewer than 3 sides" next to the two tiles.
3. MUST · recap L3: empty stage from the start of the line until "stop sign". Fix: hold the walk + ring until the sign appears.
4. MUST · recap L3: the stop sign shows through the sign-off text. Fix: fade it out as the sign-off starts.
5. NICE · sol1-turn L4: "turn + interior = 180°" is complete for only 1.7 s. Fix: hold it into L5 until "exactly when".
6. NICE · sol1-turn L5: "whole interior / angle" breaks badly; "7 ✗" sits close to the caption. Fix: break after ⇔, move both chips up.
7. NICE · sol1-turn, recap: the turn arcs float with no second side. Fix: a dashed straight-on line at every corner.
8. NICE · sol1-list: right column touches ("don't divide 360", "12 pairs", "24 divisors", "repeats"). Fix: spread it, "repeats" under its tile.
9. NICE · sol2 L6: chip "easy to miss a pair?" touches the caption. Fix: move up.
10. NICE · traps L1: the segments appear only with their label, about 1 s before the cut. Fix: draw them on "no polygon". L5: tiles off centre under the header.
11. NICE · variant-answer: "18 − 2 = ?" touches the answer chip, badge close to the grey label. Fix: move apart.
12. NICE · thumb: "Whole or Broken?" over two polygons that are both whole (5 and 9). Fix: pentagon (whole) and heptagon (broken).
13. NICE · sol1-list L1, sol2 L1: about 3 s of empty stage before the first number. Fix: a "divisors of 360" label from the word "divisors".

## Fixed
1. Pentagon (108°) in variant and try2; verify.py now asserts every polygon tagged "even" really has an even corner.
2. 1 and 2 struck in red on white, "fewer than 3 sides" beside them; checked at full size.
3. Walk + ring stay until the stop sign appears.
4. The stop sign is gone before the sign-off text.
5. "turn + interior = 180°" now stays about 4.8 s.
6. Line break after ⇔; chips moved up.
7. Dashed straight-on line at every turning corner.
8. Right column spread out, "repeats" under its tile.
9. Chip moved clear of the caption.
10. Segments drawn on "no polygon"; tiles centred.
11. Equation, answer chip and badge moved apart.
12. Thumb: pentagon and heptagon.
13. "divisors of 360" label in both scenes.
verify.py also asserts the drawn pair tiles are exactly the 12 pairs of 360, and the drawn polygons' angles.
