# Review: 2026-12-21-shuffled-one-to-six

Verdict: **FIXES: 2 MUST + 6 NICE.** The math is right. I solved it blind and got 192: the 8 endings are 12 16 24 32 36 52 56 64, and 8 × 24 = 192. The variant gives 10 × 24 = 240. `verify.py` passes. Every trap story is true as spoken.
There are no answer leaks. 192, the D ✓ and 240 appear only on the reveal lines. The pre-pause scenes show no endings, no 4 × 3 and no counts. There is no figure, so there is no off-scale risk.
Packaging is OK. The intro is 6.0 s. The prompt and the choices are up by about 7.2 s. The title is 59 chars, hook first, with no answer. The thumb "Out of 720?" shares no word with the title, reads at phone size and shows no answer. The chapters are right and each runs at least 10 s. "(Level 5 of 5)", `pinned_comment` and `"mp4": "pending"` are all in place. The duration is 5:33.

## MUST

1. **Spoken results vanish in under 1 s (the ≥ 2 s rule): 8 elements.** Each of these pops on the line's LAST word, and its `Win` closes at the next line's start (no per-line gap exists). None of them shows up settled in a line-end still. Times are measured from words.json and timeline.json.
   - `sol1-count` L2 "24 fronts" chip (0.9 s). Move the `<Chip x={1470} y={705} …>24 fronts</Chip>` out of `<Win from={0} to={L3}>` into its own `<Win from={0} to={L4}>`. It does not collide with the L3 minis (y 470/580) or "each number has ONE ending" (x ≈ 550–1370, y 700).
   - `sol2` L3 `2 + 6 = 8` row and its "multiple of 4 ✓" chip (0.8 s). Change the L3 window to `<Win from={L3} to={L4 + 40}>`. Change the Grid `start` from `L4 - 6` to `L4 + 40`, and the odd-row `hotRows` 1 start to `Math.max(w(scene, 3, 'one'), L4 + 40)`. "one" is at L4 + 30, so the row highlight comes 0.3 s late, which is fine.
   - `sol2` L4 "6 endings" chip (0.93 s). Take it out of `<Win from={L4} to={L5}>` and give it its own `<Win from={L4} to={L7}>` at `x={930} y={640}`. The L5 labels end at about y 535, so there is no overlap. It then stays up until "Six plus two is eight endings".
   - `sol2` L5 "→ last digit 4" label (0.8 s). Change the L5 window to `to={L6 + 40}`. Change the L6 label "tens digit 2 or 6, then 4" to `start={L6 + 40}`; that is still after "two or six" is spoken (L6 + 23…37).
   - `sol2` L6 "2 endings" chip (0.93 s). Give it its own `<Win from={L6} to={L7}>` at `x={1250} y={640}`, beside the "6 endings" chip from the item above. Keep size 58.
   - `traps` L5 "6 ≠ 12" chip (1.0 s). Change the E 360 window to `to={L(5) + 40}`. Start the C 144 `TrapHead`, `Panel` and `miniRow` at `L(5) + 40`. "one hundred forty-four" is spoken at L6 + 25, so the C chip lights just after it.
   - `traps` L6 `= 144` (about 0.8 s, and missing from the line-end still: the C card shows only `6 × 24`). Start `= 144` at `w(scene, 5, 'twenty-four', 1)` (drop the `+ 12`). Change the C window to `to={L(6) + 40}` and start the A 96 head and panel at `L(6) + 40`. 96 is spoken about 0.5 s into L7, so this is no leak.
   - `variant-answer` L2 "4 endings" chip (0.97 s). Move it to `y={600}` in its own `<Win from={L2} to={L5}>`. The L3 window uses y 220–510 and the L4 window uses y 220/360, so there is no collision. It also gives "6 + 4 = 10 endings" a visible source.

2. **sol2 L5: the rule card has a hole.** The line-end still shows "even tens digit / → 0 left over / [blank] / (from our digits)". "→ last digit 4" exists in code but never shows up settled (see item 1). After the item 1 fix, re-render the end still of `sol2:4` and confirm all 4 rows. If the gap still reads oddly, swap the order so "(from our digits)" sits under "→ last digit 4" at y 450 and the 4 sits at y 370.

## NICE

3. **traps L7 (A 96): the story is thin.** "covers only four endings" never says which four, or why someone would stop there. The narration stays as is. In the A card, before "The list has eight", show 4 of the 8 minis dimmed with a grey "?" tag under them. Today all 8 are green at the line end, so "only four" is never seen. (The existing `dim={four4 && f < w(scene, 6, 'list')}` logic is already there; check it really dims 4 minis during "covers only four endings".) Then the tiny "8 endings" chip (size 60, but it renders mid-pop in the still) becomes the payoff.

4. **sol1-four L3: no explanation of why the board runs 12 to 64.** Add a muted label under the board, `y={880}` is too low, so use `y={760}`, size 48: "no 0 → start at 12 · biggest tens digit 6 → stop at 64". This needs no narration change.

5. **sol2 L4: the grid's units columns are only 2, 4, 6 without a reason.** Add a muted 48 px label under "units digit": "(even only)", at `y={190}` above the column numbers. Alternatively, put it in the right panel under "odd tens digit, then 2 or 6".

6. **question L1–L3: the prompt text changes weight.** Before it is highlighted, "each of the digits 1 to 6 exactly once" and "divisible by 12" render lighter than the rest of the prompt (which is bold). They turn bold only when highlighted, so the card looks patchy in the "Hi, I'm Vantee." still. Give the unhighlighted spans the same `fontWeight` as the rest.

7. **sol1-split L2: the arrows miss their targets.** The right arrow from the "share no factor" chip ends at about (1190, 440) on the full frame, which is blank space. The "÷ 3 ?" badge is at about (1360, 610), and the left arrow stops short of "÷ 4 ?". Aim both arrow heads at the top centre of each badge (about y 560).

8. **Near-twin wording (`2026-12-14-ones-twos-by-twelve`).** These lines are near-verbatim: sol1-split L1 (0.95 similarity), sol1-split L2 (1.0), sol1-three L1 (0.9), sol1-four L1 (0.92) and recap L1 (0.95). They are standard rule statements, and the visuals are clearly different (cards, chip board, grid, ten-bars), so this is acceptable. If any of them is re-voiced anyway, use "Twelve splits into four times three, and those two share no factor but one." (sol1-split L1).
   Also NICE: the asked caption breaks as "…1, 2, 3, 4, 5, / 6. We count…". Add a `captions` override "Each number is a reshuffle of 1 2 3 4 5 6. We count the ones 12 divides evenly." so the digit list stays on one line.

Not an issue: the teal (#0cc281) and success green (#21c45d) are hard to tell apart (builder note). Teal only marks the "units 2/6" group, the purple group carries the Solution 2 contrast, and nothing teal ever means "wrong", so no fix is needed.

## Fixed
1. MUST item 1 (8 vanishing elements): done (sol1-count 24 fronts, sol2 L3 row and chip, 6 endings, last digit 4, 2 endings, traps 6 ≠ 12 and = 144, variant-answer 4 endings). Windows extended as listed.
2. MUST item 2 (sol2 L5 rule card): done; "last digit 4" now at y 370, "(from our digits)" at y 450, window held to L6 + 40.
3. traps A card: done (grey "?" under the 4 dimmed minis from "only" to "list"; dimming logic confirmed).
4. sol1-four board label: done (y 775, muted 48).
5. sol2 L4 units-digit reason: done as "(units digit: even only)" in the right panel (y 258).
6. question prompt weight: done (local highlight span with a bold base).
7. sol1-split arrows: done (aimed at the badge tops).
8. near-twin wording: skipped (acceptable per review). Caption override for the asked line added with non-breaking spaces (narration.json captions only; audio unchanged, duration 333.1 s).
