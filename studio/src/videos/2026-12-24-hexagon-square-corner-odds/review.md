# Review: 2026-12-24-hexagon-square-corner-odds

Maths: verify.py passes; 20, 12, 3/5 (E), 6 + 2 + 12, all four trap fractions and 112/560 = 1/5 agree in voice, captions and scenes. All 12 small triangles and every other right-angle mark sit on the corner facing the diameter. Nothing left over from the 12-corner sibling. Audio of sol1-count line 1: "three" is spoken at frames 68-74, so the fixed offset 68 is right (words.json's 96 is wrong).

1. MUST traps, line 1 (3/10): green "4 other corners," shows 95 frames before "four", and at its word it would stay under 1 s. Fix: one scene per trap (same voice clips) with its own hold; text in the order of the voice, each at its word.
2. MUST traps, line 2 (1/5): "But we choose 3 corners." shows 44 frames before "three", during "opposite". Fix: at "three"; own scene with a hold, so it stays 2 s.
3. MUST traps, line 3 (2/5): "are NOT right." shows 42 frames before its word. Fix: at "not", own scene with a hold.
4. MUST sol1-count, line 2: "So no repeats" shows at "not (a corner)", 47 frames early. Fix: at "no repeats", and kept up into line 3 until the fraction needs the room.
5. MUST thumb: hook "Square Corner?" shares "corner" with the title. Fix: "90° or Not?".
6. NICE intro: all four random picks are right-triangle corners, which suggests "always". Fix: mix in an equilateral and a three-in-a-row pick.
7. NICE asked: the 90° label sits on the slanted side, away from the square corner. Fix: put it next to the corner.
8. NICE sol1-angle, line 3: "radii" shows 70 frames before its word. Fix: at "both", and keep the row into line 4.
9. NICE recap says "diameter", a word never tied to the long diagonals. Fix: the label in sol1-angle line 2 says "through the center: diameters".
10. NICE sol2: the 120° label runs into its orange wedge. Fix: smaller wedge, label moved.
11. NICE variant-answer: "8 × 14 = 112 right" reads oddly. Fix: "right triangles".
12. NICE traps, last line: "a multiple of 3" shows before "multiple". Fix: at its word.
13. NICE traps-not-right: the scene opened with 1-2 of its 8 small hexagons, nearly empty. Fix: all 8 hexagons from the start, the triangles fill in one by one.

## Fixed

1. Four scenes: traps, traps-pairs, traps-not-right, traps-half; "But there are 4." at "four", up 63 frames.
2. "But we choose 3 corners." at "three", up 60 frames; the unspoken "3 of the 15 pairs" now waits for "opposite".
3. "are NOT right." at "not", up 65 frames.
4. "So no repeats" at "no repeats", up until "twenty" in the next line (128 frames).
5. Thumb hook is "90° or Not?".
6. Intro picks: equilateral, right, three in a row, right.
7. 90° label beside the square corner.
8. "radii" at "both", row stays until "our corner".
9. Label "through the center: diameters".
10. Wedge radius 46, label moved left.
11. "= 112 right triangles".
12. Label at "multiple".
13. All 8 hexagons drawn from the first frame.

Chapter times in meta.json updated (3:53, 4:43). No line was re-voiced.
