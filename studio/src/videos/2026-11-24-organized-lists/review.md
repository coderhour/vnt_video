# Review: 2026-11-24-organized-lists

Maths: verify.py and challenge_verify.py pass; every number on screen matches the narration.

1. MUST ex1 line 8: the P = 3/8 pill ran off the right edge. Fix: smaller, inside x 1880.
2. MUST all scenes: reveals keyed to fractions of a line (sums, products, tree nodes, choices). Fix: key to words.json, throw when missing.
3. MUST ex2: a, b, c sat on the box's faces, not its edges. Fix: letters on the edges, drawn a < b < c; figure also on the pause card.
4. MUST safe: talks about pairs, but the ladder showed sums with a 5 crossed out. Fix: show the six pairs.
5. MUST traps, trap 3: the 1 -> 2 edge was purple (it is a doubling) and the tree ran the other way from example 3. Fix: green edge, same direction.
6. MUST ex3-check: the choice E row went under the caption. Fix: tighter rows; "leaves" -> "ends", the word the voice uses.
7. MUST ex3: choices appeared after frame 240. Fix: on "add one" (frame 181).
8. MUST captions: six lines (one in the shared challenge scene) ran to 3 lines; "one plus 2, 1 plus 3" mixes. Fix: caption overrides, voice unchanged.
9. MUST ex2-solve, demo, summary, ex1: cards and counters under the chapter pill or touching each other. Fix: moved.
10. MUST choice letters under 48 px. Fix: 48 px minimum.
11. NICE ex3-rule: "n <- 2n" is hard to read. Fix: "before n: 2n", and a check from 4 (works) and from 2 (not whole).
12. NICE traps: 5 x 5 x 5 had no "where from". Fix: "5 odd digits: 1, 3, 5, 7, 9".
13. NICE signals: a two-level tree for three flips. Fix: three levels.
14. NICE title card: tree lines drawn over the circles. Fix: lines underneath.
15. NICE leftovers of the pilot (pigeon comments, unused helpers). Fix: removed.
16. MUST intro: the two hook lines run 14.2 s, the limit is 8 s. Needs a script change and a new recording.

## Fixed
1-7, 9-15: fixed as above; stills at the default point and at 0.5 re-rendered, folder type-checks, chapters current.
8: fixed except challenge line 1 (3 lines): that scene is not edited here. Overrides are in narration.json and copied into timeline.json by hand.
16: NOT fixed: narration is the contract and re-recording is off for now.
Thumb: looked at, fine, no answer shown.
