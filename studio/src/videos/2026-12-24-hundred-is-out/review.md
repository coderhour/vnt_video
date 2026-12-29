# Review: 2026-12-24-hundred-is-out
verify.py passes: 54 (B), variant 18. Every count in the Venn, the grid and the variant recounted by hand; 100 is out everywhere. No leftovers from threes-sevens-no-fives. No leaks. 1 MUST, 4 NICE.

1. MUST, sol2 L4: tile 21 turns green at line frame 4, on "From twenty-one to thirty", 70 frames before it is listed. Fix: fixed frame 74 (speech onset). Tiles 24, 27 and 28 (155, 238, 282) match the audio.
2. NICE, traps C, D, A: only the Venn and "Choice X" for 1.4 to 2.2 s. Fix: the choice's number joins the header when it is spoken.
3. NICE, variant-answer: "× 15" nearly touches both edges of the lens. Fix: thinner space, label 8 px lower.
4. NICE, variant-answer L3: "× 6" and "× 10" appear on "multiples", about 0.7 s before their numbers. Fix: cue on the number.
5. NICE, variant-answer L4: 13 + 8 = 21 stands above 6 × 13 = 78 and 10 × 8 = 80 for 4 s, sum above its parts. Fix: the two rows leave on "twenty-one" (10 × 8 is up 2.1 s).

## Fixed
1. Tile 21 at frame 74; stills before and after the word checked.
2. Headers read "Choice C: 57", "Choice D: 60", "Choice A: 53", "Choice E: 67", number on its word.
3. Clear gap on both sides now; the × 6 label moved with it.
4. Both names and their shading wait for "six" and "ten".
5. The rows leave on "twenty-one".
No narration change. Changed scenes re-rendered (line ends, mid-line, single frames): clean.
