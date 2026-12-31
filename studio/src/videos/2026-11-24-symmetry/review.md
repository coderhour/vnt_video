# Review: 2026-11-24-symmetry

1. MUST, captions (ex2-solve 3/4/6, ex3 1, ex3-total 1/2, traps 5, summary 0): 3 lines, covering fractions and names. Fix: shorter `captions` overrides, 2 lines.
2. MUST, ex1, ex2-solve, traps: results on screen before they are spoken (`= 2520`, `= 72`, the whole check equation, "count the opposite"). Fix: split and key to words.
3. MUST, ex3-total: the table reached "1 way" at "takes away one way". Fix: key to "down to one way"; Cy's column drops in at "split by", counts follow the voice.
4. MUST, safe and ex3-ties: centred labels were given left edges, 100-300 px off. Fix: centre them.
5. MUST, safe: the tie loop was drawn outside an `<svg>`, so it was invisible. Fix: move it into the overlay.
6. MUST, ex2-solve 4: the arrow pointed top to right while the bottom piece turned to the left. Fix: its own arrow, bottom to left, clear of the corners.
7. MUST, ex2-solve 0: "looks the same after a quarter turn" over a shaded figure that does not. Fix: fade the shading; label "same lines".
8. MUST, ex2-solve 6: inside / outside pieces counted while still moved. Fix: move them back, light up each on its word.
9. MUST, ex2-check: 54 outlined the whole circle. Fix: outline the two shaded sectors; 90 = everything except them.
10. MUST, steps: "Ann more" sat under B after the swap. Fix: "one side" / "the other", linked.
11. MUST, demo: row CAB was labelled "Ann first" (Cy is first); headings touched the question card. Fix: "Ann in front" heading and ticks, moved down.
12. MUST, ex3-ties: the sample "1 | 5" stayed above "tie: Ann = Ben". Fix: fade it out; "Ann more" / "Ben more", 20 each.
13. MUST, ex2, ex2-solve, ex2-check, ex3-ties, ex3-total: chips, headers and cards overlapped. Fix: respace.
14. MUST, demo 0, ex1 0-2, ex3-total 0: empty scenes. Fix: show the kids and the A/B swap.
15. MUST, intro, signals, steps, demo, safe, ex1, ex2, traps, tips, summary: cues at a fraction of the line. Fix: key to words.json.
16. MUST, brief.md: figure and layouts differ from the build. Fix: update it.
17. NICE, trap 1: "20" and "64" had no source. Fix: "choose 3 of the 6 flips: 20 ways", "all ways: 2^6 = 64".
18. NICE, trap 3: does not say where the opposite is taught. Fix: name the Core Formula.
19. NICE, tips: tip 1 total not under its column; tip 3 piece did not move. Fix: align; fold it over the line.
20. NICE, captions "Signal one", "Step one" and so on. Fix: digits.
21. NICE, ex3: choices came late, avatars and candies missing at frame 0. Fix: earlier.
22. NICE, thumb: swap arrows had no heads, mirror line ran into the candies. Fix: both.
23. NICE, parts, choices, s1-s3: unused pilot code. Fix: delete.
24. NICE, last-answer (lib scene, not edited): the steps fit their column (widest about 510 of 700 px). C turns green at frame 106 of the last line, about 1.2 s before "two knights" and 2.6 s before "C". Fix: in lib `Challenge`, if wanted.
25. NICE, ex2-check narration: "counts the empty corners too" is incomplete, 90 also has the empty side sectors. Fix: the figure shows it; line kept (no re-recording).

## Fixed

1. Captions shortened, 2 lines each.
2. Results split and keyed to their words.
3. Table keyed to "split by" and "down to one way".
4. Labels centred.
5. Tie loop visible.
6. Bottom arrow points bottom to left.
7. Shading fades out on line 0.
8. Pieces return before they are counted.
9. 54 and 90 show the right regions.
10. Steps sides relabelled and linked.
11. Demo headings and ticks corrected, moved clear of the card.
12. Sample leaves before the ties; 20 on each side.
13. Overlaps respaced.
14. Empty scenes filled.
15. Cues keyed to words.json.
16. brief.md updated.
17. Trap 1 shows where 20 and 64 come from.
18. Trap 3 names the Core Formula.
19. Tip 1 aligned, tip 3 folds.
20. Digits in captions.
21. Ex3 choices, avatars and candies appear earlier.
22. Thumb arrows and mirror line corrected.
23. Unused code deleted.

Not fixed: 24 (lib scene), 25 (narration; only the figure changed).
