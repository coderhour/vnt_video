# Review: 2026-12-31-count-with-restrictions

Leak check first: intro, title card, signals, steps, both pause screens and poster give no way to read off or count 486, 162, 144, 36 or 72. OK.
All answers solved again by a separate brute force: 486, 162, 72, 36, 144, 24, challenge 288; last-answer 4 by hand. All agree.

1. MUST demo 3: while dog 2 chose "one of the other three", four gaps were lit (dog 1's too). Unlight gap 2.
2. MUST intro 1: the list of 18 small grids had 6 repeats. Use the upside-down fill for row 3.
3. MUST demo 1: cat B slid through cat C; the two dogs crossed on the way to their corner. Spread the cats first; dog 2 leaves first.
4. MUST demo 3 / safe 0: the hopping dog's name was printed over the cats. Name only when landed; higher hop in safe.
5. MUST safe 1: copies of the animals slid over the names and the "built exactly once" chip. Show them only near their box.
6. MUST traps 3: "2 or 4" wider than its box; × touched the boxes; 4 | 3 | 2 read like the number 432. Smaller text, narrower boxes, label "choices:".
7. MUST ex3-solve 6: "= 3" gone in under 1.5 s. Keep it until "each finished column".
8. MUST traps 6: a dog slid across cat C. Curve the path.
9. NICE ex2-solve 3: the name "clown" touched the box below. Raise the waiting clown.
10. NICE safe 0: the title touched the gap names. Smaller and higher.
11. NICE traps, ex1 8: long empty red / green bars before the words. The bar now grows with the text.
12. NICE empty openings: traps 4, tips 2 and 3, ex3 0, ex2-check 3. Show the animals, "Tip 2" / "Tip 3", "2 rows, 5 columns." and the six orders earlier.
13. NICE summary 2-3: 5 s without movement. Pulse step 4 and the hook.
14. NICE ex1 8: Mia passes over Mom for a few frames on the way back. Left.
15. NICE last-answer: the third step reaches x ≈ 1880 of 1920 (lib/Challenge.tsx). Left.

Captions: the 9 rebuilt ones fit on two lines and match the speech.
Caption edits proposed (digits are mixed; need a rebuild): "Signal one" → "Signal 1", "Step one" → "Step 1", "Example one" → "Example 1", "Trap one" → "Trap 1",
ex3-solve 3 "One choice." → "1 choice.", traps 2 "2 choices, one, or none" → "2 choices, 1, or none".

## Fixed
- 1-13 applied in s1-s4.tsx; 14 and 15 left (see above); caption edits not applied.
- After the last change: all lines at the end and at 0.5, plus one frame a second, rendered; every line whose scene changed was looked at again at both points; the frame bursts were done on this same code. Types clean, verify.py passes.
