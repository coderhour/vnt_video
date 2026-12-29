# Review: 2026-12-24-mammal-twins-apart

Re-solved blind: 10 (C), variant LEVEL 12. verify.py passes. Every drawn row matches a brute-force list.

1. MUST sol2-fill last line: the "When to pick it" card never shows (cue `at(scene, 6)` in a 6-line scene = scene end) -> cue on line index 5, relaid clear of the caption.
2. MUST asked: question and choices missing -> question card and chips on top, tiles and rule cards below.
3. MUST onepair: last rows sit on the panel border, red bars run out into the caption, tiles cover the "2 or more pairs" label -> taller panels higher up, new row pitch.
4. MUST variant-answer: first arrow on the "0 touching pairs" label, bottom row on the border, "5 spots" pill across the border -> relaid.
5. MUST variant-answer: V drawn twice (in the rows and still in the tray) -> tray and its V leave when the V goes in.
6. MUST results shown under 2 s: "2 x 2 = 4", "4 places", "3 ways each", "2 ways each", variant "10" and "2 rows" -> kept on screen as tallies.
7. MUST sol2-fill: pattern 2, 4, 6 (and 1, 4, 6) wiped right after its last M lands -> the L steps through that same pattern.
8. MUST traps, aside bins: cards end 8 px above the caption, text crowds the border, tiles touch "misses rows like this one" -> smaller cards, respaced.
9. NICE tray: "L waits" on an empty tray, L tile on its border -> tray leaves with the L, tile lower.
10. NICE traps: choice struck for only about 6 frames -> struck when the flaw is said; D's 3 shown before it is spoken -> split.
11. NICE trap E: two nested red frames -> one frame round spots 1 to 3.
12. NICE sol2-m: the M's vanish as "4 patterns" appears -> the last pattern stays.
13. NICE zero: L tile covers its arrow and the box label -> respaced.
14. NICE thumb: red frame covers the neighbouring A tiles -> tighter frame.
15. NICE variant-answer: arrows up to 9 px off the gap centres -> exact pitch.

## Fixed

1. sol2-fill card now shows on the last line, clear of the caption
2. asked shows question, choices and tiles
3. onepair panels hold all rows and bars; label clear
4. variant-answer relaid; arrows, rows and "5 spots" inside the box
5. V and its tray leave as the V goes in
6. results stay on screen: 2 x 2 = 4, 4 places, both "ways each", "0 pairs: 10 rows", "1 pair: 2 rows"
7. the L steps through 2, 4, 6; 1, 4, 6 stays while its open spots glow, then 1, 3, 6 is filled
8. trap cards end at y 810, bins at 805, rows respaced
9. tray leaves with the L, tile lower
10. traps struck when the flaw is said; D's 3 waits for its word
11. trap E has one frame round spots 1 to 3
12. last M pattern stays under "4 patterns"
13. zero: L tile, arrows and label no longer overlap
14. thumb frame clears the A tiles
15. arrows on the exact gap centres

verify.py now also asserts that the rows drawn in Composition.tsx match the brute-force lists.
