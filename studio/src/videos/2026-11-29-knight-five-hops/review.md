# Review: 2026-11-29-knight-five-hops (5:12, app-first)

**Verdict: FIXES, 4 MUST + 4 NICE.** The maths is right: I re-solved it blind with my own BFS, and `verify.py` passes.
- 8×8: the counts after k moves are 2, 10, 22, 31, 32.
- Fewest-moves map: light squares only get 1, 3 or 5, and only the far corner needs 6.
- 7×7 variant, 7 moves: 24. Its light squares also max out at 5.
- Every trap number is true.

Packaging passes:
- The question card and choices are up at 6.5 s, and the intro lasts 6.5 s.
- The hook (real-world setup, "Nia") is unlike the others in hooks.txt and doesn't leak.
- The title is 55 chars, starts with the hook, ends "| AMC 8 Parity" and has no answer.
- The thumb hook "Where Can It Land?" shares no word with the title and reads at phone size.
- The description has "(Level 5 of 5)", and every chapter is ≥ 10 s (the shortest is 20.8 s).
- `pinned_comment` is present.

No answer leaks: 32 shows only on sol1-wiggle L5, and 24 only on variant-answer L6.

## Fixes

1. **MUST: traps L6, the narration is false as spoken.** "But the map put a five on every light square up top." "Up top"
   reads as the top half, and the top half's light squares hold many 3s (rows y = 4–6). Only the top ROW's light squares
   are all 5s, and that row is all the card shows.
   - New line: "The bottom four rows hold sixteen light squares. But the map put a five on the light squares in the top row."
   - Caption: "The bottom 4 rows hold 16 light squares. But the map put a 5 on the light squares in the top row."
   - Change the Note `up top: 5` to `top row: 5`. `w(5,'five')`, `w(5,'map')` and `w(5,'four')` still match.
   - Re-voice only this line.

2. **MUST: sol2 L6–L7, the end board looks like trap D (63).** After "Every light square fills in!" the dark squares keep
   their purple "after 4 moves" shading. The final board then shows every square shaded except the far corner. That is
   exactly the "63" picture, and it contradicts "count where it stands after move 5".
   - Fix in `Sol2` `cell()`, after the light-square line, add:
     `if (isDark(c, r) && f >= l6 + 20) { o.fill = undefined; o.wash = 0.6; o.wfr = l6 + 20; }`
     (the dark squares grey out like sol1-colour L6, so only the 32 green light squares stay lit).

3. **MUST: sol1-wiggle L1–L2, the move counter runs ahead of the voice.**
   - `const moves = f < away ? 3 : f < back + 8 ? 4 : 5;` shows "4 moves" at scene frame 129. Four is never said.
   - It shows "5 moves" at frame ~186, but "five" is said at frame 336, so the chip runs 5 s early, before "two extra moves".
   - Fix: `const moves = f < w(1, 'five') ? 3 : 5;`. The `3 + 2 = 5` row under it already tracks the words.

4. **MUST: variant-answer L4, the shown rule is only true for one case.** The row `+2, +2 → 7` holds only for a 3. A 1
   needs three wiggles and a 5 needs one.
   - Fix the `Rw` parts to `[[<span style={{ color: AMB }}>+2 per wiggle</span>, w(3, 'wiggles')], [<span key="a">→ 7</span>, w(3, 'seven')]]`.

5. **NICE: variant-answer, the `light: ?` chip never resolves.** Once `f >= t24`, show `light: 24` with a solid OK fill.
   This is still after the reveal, so it leaks nothing.

6. **NICE: variant-answer, the `dark: 25` chip has low contrast.** Its text is `DK` (#b9a98f) on white. Use
   `color="#7a6a4c"`, as in sol1-map's "it's a dark square".

7. **NICE: the thumbnail pill `5 moves` repeats the title's "5 Moves".** Change it to `5 hops`, the intro's word, so the
   thumb and title don't share a word.

8. **NICE: sol1-colour L5, leftover markers.** The numbered L-step dots 1/2/3 (from L3) stay on the board while L5 talks
   about five moves, and the board looks cluttered. End that `Win` at `L(4)` instead of `L(5)`.

Notes (no change needed):
- The sol1-map wave numbers 3–6 pop up during "and so on" before they are spoken. They are map labels, which is
  acceptable.
- The title suffix "| AMC 8 Parity" is the same as last-number-standing's. That is fine for search, but space the two
  apart when publishing.

## Fixed
1. done: traps L6 re-voiced ("...But the map puts a five on the light squares in the top row."), caption and Note `top row: 5` updated.
2. done: Sol2 L6 dark squares now grey out after the light squares fill (only the 32 light squares stay lit).
3. done: sol1-wiggle move counter is `3` until "five" is said, then `5`.
4. done: variant-answer L4 row now `+2 per wiggle -> 7`.
5. done: `light: ?` chip becomes solid `light: 24` at the reveal.
6. done: `dark: 25` chip colour #7a6a4c.
7. done: thumb pill now "5 hops".
8. done: L-step dots window ends at L(4).
