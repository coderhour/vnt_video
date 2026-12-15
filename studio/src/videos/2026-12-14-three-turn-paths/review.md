# Review: 2026-12-14-three-turn-paths

Verdict: FIXES 2 MUST + 6 NICE. The math is correct.

Math, checked blind: 3 turns means 4 alternating runs. Starting right, split 4 R into 2 runs (3 ways) and 4 U into 2 runs (3 ways), so 9; doubled for start-up, **18 (D)**.
4 turns, starting right (RURUR): 4 R into 3 runs (C(3,2) = 3 ways) and 4 U into 2 runs (3 ways), so 9; doubled, 18. The tie is true.
Variant (6,3): 5 × 2 = 10, doubled, **20**.
Trap stories, each true as spoken: A 6 = 3-run paths (3 + 3), B 9 = start-right only, C 12 = (3 + 3) × 2, E 36 = 9 × 2 × 2.
Sol2: the middle corner (U→R when starting right) sits at (a, b) with 1 ≤ a, b ≤ 3. That gives the 9 inside dots, and each dot fixes exactly one path.
`verify.py` passes (50 lines; answer 18 = D; variant 20).

No answer leak: before the pause the screen shows only Gemma's path. No 9, 18, 3×3 or second path appears there, and the "4 turns?" chip has no number. The 18 first appears on "Eighteen!" and the 20 on "Twenty!".
The hook does not narrow A–E: it names no count and no method, and says nothing about the 3-turn total.
Packaging checks: intro 7.2 s; question card + choices up at 7.2 s; title 56 chars, ending "| AMC 8 Grid Paths"; chapters all ≥ 10 s and matching timeline.json; "(Level 5 of 5)" present; pinned_comment present; duration 4:48.

## Fixes

1. **MUST: try1 (`Pause`, Composition.tsx ~l.485–488).** The grid's "(4,4)" label sits on top of the "C 12" choice chip: at u = 58 the grid top is y ≈ 563, which is inside the choice row (y 470–560). The grid is also tiny (7 px dots).
   Fix: move the grid into the empty middle area and make it bigger: `ox={960} oy={840} u={90}` (with `r={9} lw={3}`, path `lw={9}`) on `Gd`, `Pth` and `CL`.
   It then spans x 960–1320 and y 480–840, clear of the choices (ending x ≈ 880) and the countdown ring (starting x ≈ 1420).

2. **MUST: Thumb hook "Guess First!" is already the thumb hook of `2026-12-14-card-pairs-odd-sums`** (hooks.txt). Two same-day videos can't share a thumb hook.
   Fix: use the brief's runner-up "Right, Up, Right, Up" (it shares no key word with the title, names no number and fits Gemma's path). Keep the 96 px size, split over 2 lines ("Right, Up," / "Right, Up").
   Don't use "Which Wins?": `2026-12-14-ten-n-square-or-cube` already has it.

3. **NICE: payoff L3.** The hook asks "more, or fewer?", but the payoff never returns to those two pills, so the "neither: a tie" surprise isn't closed on screen.
   Fix: on "so it's a tie", bring back the intro's `more ? fewer` pills (above the card, e.g. y 400 centred at x 860), strike both in red, then pop the TIE! chip.
   Keep the hook wording as is. Adding "or the same?" would give away the tie.

4. **NICE: captions that mix words and digits.** question L1 reads "from zero, zero to 4, 4" and sol1-cuts L3 reads "One then 3, … or 3 then one".
   Fix: caption override "A path goes from (0, 0) to (4, 4)." and "1 then 3, 2 and 2, or 3 then 1. Every run gets at least 1 step." The spoken text stays the same.

5. **NICE: traps L2 (A 6) shows working the voice doesn't say.** The screen shows `3 × 1 = 3`, `start up: 3` and `3 + 3 = 6`, but the line only says "only three runs, just two turns". A kid sees "× 1" with no source.
   Fix: either add a short spoken line after L2, "Three ways to split the rights, one up run: three. Doubled, six." (≤ 100 chars), or drop the `3 × 1 = 3` row and keep just "3 runs · 2 turns" with `3 + 3 = 6`.

6. **NICE: near-twin overlap with `2026-11-30-five-turn-paths`.** That video also opens on two turn counts tying, has a chapter "Solution 1: the middle corner", and its recap says "Cut a grid path into runs at its turns".
   Here the chapter is "Solution 2: the middle corner" and the recap says "turns cut a path into runs".
   The visuals are different (step strip, 3×3 dot sweep, no diagonal wall).
   Fix: rename this chapter to "Solution 2: one dot, two paths" (in narration.json and the meta description) and the recap L1 caption/line to "The big idea: each turn starts a new run. Split each direction's steps with cuts in the gaps."

7. **NICE: sol2 L4.** The red dashed ghost path (0,0)→(0,2)→(4,2)→(4,4) doesn't mark which point is the "middle corner on the edge".
   Fix: add a red ring (r 26) at grid point (0,2), and on that path a red "0" tag on the missing first right run, next to the origin, at the same time as the "first run = 0 steps" label.

8. **NICE: recap SignOff text wraps with the orphan "time!" on its own line.**
   Fix: set the `SignOff` `text` to "Sketch a five-turn path tonight, then count its runs!" (one line). The spoken line and caption stay unchanged.

## Fixed
1. done: try1 grid moved to ox 960, oy 795, u 85 (r 9, lw 3, path lw 9); clear of choices, ring and caption.
2. done: Thumb hook "Right, Up, / Right, Up"; corrected row appended to hooks.txt.
3. done: payoff L3 more/fewer pills struck in red before TIE! (placed right of the 9+9 row, y 330).
4. done: caption override for question L1 ("(0, 0) to (4, 4)"); sol1-cuts L3 caption already digits via caption_digits.
5. done (screen option): traps L2 drops the "3 x 1 = 3" and "start up: 3" rows, keeps "3 runs / 2 turns" + "3 + 3 = 6".
6. done: chapter "Solution 2: one dot, two paths" (narration + meta description); recap L1 now "each turn starts a new run" (voice regenerated, check passed).
7. done: red ring r 26 at (0,2) plus red "0" tag by the missing first run.
8. done: SignOff text "Sketch a five-turn path tonight, then count its runs!".
