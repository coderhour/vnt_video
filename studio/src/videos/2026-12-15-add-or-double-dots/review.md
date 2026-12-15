# Review: 2026-12-15-add-or-double-dots

Math: re-solved blind (reachable ⇔ GCF is a power of 2; 63 + 19 + 3 + 1 = 86, C). verify.py passes. Variant (triple):
GCF ∈ {1, 3, 9}, 63 + 7 + 1 = 71 ✓. Every trap story is true as spoken (63 = GCF 1 only, 82 = 63 + 19, 91 = 100 − 9, 100 = all).
Builder note checks: the variant-answer hold change IS in timeline.json (scene tail 66 frames = 1.4 s × 30 + 24, the same
+24 every other scene has; timeline.json was written 0.2 s after narration.json, so tts.py re-ran). "71" shows on its word
and stays 3.2 s. 31 / 19 / 7 / 9 each appear on their own word (checked frames 5344, 5964, 6779, 9883). No answer leak
before the pauses. Chapters all ≥ 10 s; total 5:46; title is 57 chars; thumb hook shares no word with the title and reads at 360 px.

## Fixes

1. **MUST: sol1-keep L1–L6 and sol1-reach L4 (`Composition.tsx` arrow `<line>` ~l.175).** The (2,3) → (4,3) "double x" arrow is a
   straight line drawn right through (3,3). From L2 on, the "?" ring and then the red ✗ on (3,3) sit ON the path, so it looks
   like the point passed through the dot we're proving is unreachable. Fix: draw any move that jumps more than one grid
   step as a quadratic arc that bows 40 px away from the grid line (`<path d="M sx sy Q mx (my-40) ex ey">`, bowing up for
   horizontal jumps and left for vertical ones), with the arrowhead at the end. Also lift (3,3)'s marker above the arrow layer.
2. **MUST: sol1-reach L2–L3, same cause.** The undo chain (3,7) → (3,4) → (3,1) is a straight vertical line through the red ✗ at
   (3,3) (and (3,2)), so the "every GCF-1 pair shrinks to (1,1)" path seems to visit a blocked dot. Use the same bowed arcs
   (bow left 40 px for (3,7)→(3,4) and (3,4)→(3,1)), so the line never crosses (3,3).
3. **NICE: thumb hook "Where Can It Land?"** is the same frame as "Where Does H Land?" (orthocenter-aoh-area, same batch).
   hooks.txt also has 7 other "Where…?" thumb hooks. Suggest **"Reachable or Not?"**: it shares no word with the title, reveals
   no answer and doesn't rule out a choice. Update hooks.txt to match. Thumb layout: the bottom chip row ends at y ≈ 705/720.
   Move both chip rows up 20 px (or shrink the grid 5 %) so they don't touch the edge.
4. **NICE: intro hook "Jot down how many grid dots it reaches!"** repeats "Jot down" from odd-first-books ("Jot down your number
   now!"). Replacement (≤ 12 words, keeps the number prompt and adds no size claim): "Ignatius's point only adds and doubles.
   How many grid dots can it reach? Guess!" (needs tts.py for intro only).
5. **NICE: sol1-count L6 row `9 × 2 +1`.** The spacing is uneven ("2 +1"). Write it as `9 \times 2 + 1 = ` in KaTeX. Also, "plus one"
   never says which dot it is: pulse (2,2) violet on the word "one" (the dot made by doubling (1,1)), to match how L4 names (1,1).
6. **NICE: variant-answer L2 "count up to three: seven pairs".** Only the chip "GCF 3: 7" shows where the 7 comes from. Under it,
   add a 48 px row on "seven" listing `(1,1),(1,2),(2,1),(1,3),(3,1),(2,3),(3,2)`, in the same violet as the 7 dots.
7. **NICE: pause cards try1 / try2 and the traps mini-grid.** The grid is drawn at about 120 px with 3–4 px dots. It barely
   reads as the figure, and in traps L1 the violet (2,2) and in L2 the dark (8,8) are hard to spot. In traps, scale the
   mini-grid to ~1.6× (it has room: x 40–260 → 40–400, card from x 430). In try1/try2, enlarge the grid into the empty
   band left of the countdown (y 790–950).
8. **NICE: question scene, shrunken grid.** Its axis labels ("1", "10") render at about 26 px. Either hide the axis labels while
   the grid is shrunk, or keep them ≥ 48 px. The full-size grid's 40 px axis numbers follow the brief, so leave those alone.

## Fixed
1. done (arcs for jumps > 1 step in Grid; (3,3) marker drawn above arrows)
2. done (undo chain bowed arcs)
3. done: thumb hook "Reachable or Not?", chip rows up 30 px; hooks.txt row appended
4. done: intro "Ignatius's point only adds and doubles. How many grid dots can it reach? Guess!" (6.3 s), tts/words re-run
5. done: `9 \times 2 + 1` spacing; (2,2) violet ring on "one"
6. done: two-row pair list (1,1)...(3,2) at 48 px under "GCF 3: 7"
7. done: traps grid 0.62 -> 0.8, try1/try2 grids 0.34/0.4 -> 0.5/0.7
8. done: question scene hides axis labels while shrunk
