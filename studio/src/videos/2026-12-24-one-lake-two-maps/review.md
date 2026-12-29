# Review: 2026-12-24-one-lake-two-maps

Own solve first: 9 cm at 1 : 40,000 = 3.6 km, so map B is 600 m per cm and 25 cm² = 9 km² (C). Variant: 200 m per cm, 75 cm² = 3 km². Script and choices agree. The maps are drawn in the right ratio (both 38 px per cm, roads 9 : 6; variant both 16 px per cm, 8 : 20).

1. MUST · sol1-road, sol1-lake, start of sol2: the road is ticked in cm beside a lake that covers 14 cm², with no note. Fix: draw it at a true 25 cm² after the pause.
2. MUST · variant-answer: the forest covers 155 cm², not 75, next to a cm grid at another zoom. Fix: true 75 cm², grid marked "zoomed in".
3. MUST · question, asked, pauses: "not to scale" was pale and sat only under map B. Fix: darker "lake not drawn to scale" (variant "not drawn to scale").
4. MUST · thumb: 9 cm, 6 cm and 25 cm² beside a 14 cm² lake. Fix: true 25 cm² (no map scale on the thumb, so nothing leaks).
5. MUST · traps, last card: the square stretched more sideways than up, which is trap B's mistake. Fix: the same factor both ways.
6. MUST · recap: "scale ×2" reads as doubling the scale. Fix: "use the scale twice".
7. MUST · traps A and B: 2 km and 3 km shown before they are spoken, last rows on screen 1.3–1.5 s. Fix: cue each result to its word, last rows 2 s.
8. MUST · sol1-road L1, sol1-lake L3, variant-answer L2: results gone after 1.4–1.8 s. Fix: hold them into the next line.
9. MUST · pauses: the countdown ring touches the caption. Fix: move it up.
10. MUST · variant: the maps have no A / B letters, the "1 : 50,000" and "8 cm" chips overlap, the road cuts into map A's frame. Fix all three.
11. NICE · sol1-road: "400 m" fills its boxes edge to edge; map B's top tick touches the frame. Fix: wider strip, road a little lower.
12. NICE · sol2: the "6 cm" strip is drawn at another zoom than the map and stays unlabelled after L5. Fix: same px per cm (5 pieces = the square's side), ends with L5.
13. NICE · sol1-lake: the 1 cm² square appears away from map B; "1 km² = 1,000,000 m²" is gone when it is used; "36 ÷ 4 = 9 km²" lacks a unit. Fix all three.
14. NICE · variant-answer: "75 ÷ 25 = ?" is never answered. Fix: "= 3" with three 5 by 5 squares.
15. NICE · question: tag chips squeezed between map A and the card. Fix: maps and chips up.
16. NICE · intro: small maps, half the screen empty. Fix: larger, centred.

## Fixed

1. one lake shape, grows to 25 cm² at the start of sol1-road ("now drawn to scale"); area and fit asserted in verify.py
2. forest at 75 cm² ("now drawn to scale"), grid labelled "zoomed in"; asserted
3. new wording and colour in all five scenes
4. thumb lake at 25 cm²
5. 80 → 380 px both ways
6. "a length: use the scale once" / "an area: use the scale twice"
7. re-cued; trap B's 3 km comes 0.7 s before "three" so the last row stays 2 s
8. held into the next line
9. ring moved up 22 px
10. letters added, chips spaced, thinner road on the tiny map
11. strip 1800 px wide, road lowered
12. strip at 62 px per cm, ends with L5
13. square leaves map B's lake, conversion row stays, "36 km² ÷ 4 = 9 km²"
14. three squares and "= 3"
15. maps up 18 px, chips up 9 px
16. intro maps at 52 px per cm
