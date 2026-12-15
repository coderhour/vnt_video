# Review: 2026-12-15-four-swaps-reds-home (Opus reviewer)

Verdict: FIXES 5 MUST + 6 NICE. Math is correct.

Math: re-solved blind. States 3/2/1/0, P(2→1) = 4/9, P(2→3) = 1/9, stay = 4/9; 1 · (9 + 16 + 16)/81 · 1/9 = 41/729.
verify.py passes (brute force 369/6561). Variant 2R/2B: (1/4 + 1/4 + 1/4) · 1/4 = 3/16 ✓. Every trap story is true as spoken:
25 = 9 + 16 (one 16 path dropped); 29: red-for-red alone = 2/3 · 1/3 = 2/9, (2/9)² = 4/81, 9 + 4 + 16 = 29 ✓ (the split
lines read clearly and in order); 32 = 16 + 16; 50: stay = 5/9, 9 + 25 + 16 = 50 ✓. No answer leak before sol1-routes L7
(chips untouched until then; "41/81 × 1/9" has no result before the pause line). Variant/try2 cards show no choices and no 3/16.
Packaging OK: intro 6.3 s, card + chips on screen at 6.3 s; title 56 chars, no answer; thumb "Back to the Start?" shares no
word with the title, no answer; chapters match timeline.json (all ≥ 20 s); "(Level 5 of 5)" present; pinned_comment present;
duration 6:01. Near-twins (two-swaps-back-home, shuffle-six-times, gift-swap-no-trades, older ball/urn videos): no copied
scenes or wording.

## Fixes

1. **MUST** · sol1-routes, rows L1–L4 (Composition.tsx ~L519–527). The path and its probability touch with no separator,
   so "2 → 3 → 2 1/9" reads as the mixed number 2 1/9 (same for "2 4/9"). Fix: add a colon to the path tex, as the trap
   rows already do: `X(T\`2\to3\to2:\`, 64)` (and `2\to2\to2:`, `2\to1\to2:`), and move the three value `Fx` from `x={470}`
   to `x={510}`.

2. **MUST** · traps L1 and L5, the three path rows (`rows()` ~L643). The fraction is a separate `X` after the path, so it
   hangs below the row's baseline: each row's "81" almost touches the next row's numerator, and in L1 the struck row's
   "16/81" floats above the strike, unstruck. Fix: render each row as ONE KaTeX string so the fraction centres on the
   arrows: `{X(T\`${t}:\ ${[Z('9','81'),Z('16','81'),Z('16','81')][k]}\`, 60)}` (drop the second `X`), keep
   `RY(k) = 172 + k * 165`, and set the strike `w={560}` so it also crosses the fraction.

3. **MUST** · traps L5 (32/729): the RRR | BBB `Pair` (cx 1560) touches the end of "16 + 16 = 32" (ends x ≈ 1370, box starts
   x ≈ 1370). Fix: `<Pair cx={1650} …>` and the "after step 2" label `x={1650}` (box right edge ≈ 1840, inside the card).

4. **MUST** · loop labels overlap their loop arrows: sol1-state L5 ("4/9" over the loop on 2, its 9 sits on the arrow) and
   variant-answer L2 ("1/2" over the loop on 1, its 2 sits on the arrow). Fix in `StripLoop` (~L261): label
   `y={cy - 275}` instead of `cy - 240` (bottom clears the loop peak at ≈ cy − 125; in sol1-state the label at x ≈ 680 stays
   right of the chapter pill).

5. **MUST** · traps L1 wording (kid test). "leaves out one of the sixteen routes" sounds like there are sixteen routes, and
   it still says "routes" after the route → path rename. New line:
   "Twenty-five over seven hundred twenty-nine leaves out one of the two sixteen paths. Nine plus sixteen is twenty-five."
   (caption "25/729 leaves out one of the two 16 paths. 9 plus 16 is 25."). Visual unchanged.

6. **NICE** · recap L2 + its chip: "then add every route in between" → "then add every path in between"; chip (L759)
   "add every route" → "add every path" (consistent with sol1-routes).

7. **NICE** · sol1-routes L1: 1/9 → 9/81 has no "where from" for a kid. New line: "Path one: up to three, then back down, for
   sure. One ninth times one is one ninth, or nine over eighty-one." Screen unchanged ("1/9 × 1 = 9/81").

8. **NICE** · traps L2 reads a little stiffly ("gives the … choice"). Optional: "If only red for red counts as staying, you
   land on twenty-nine over seven hundred twenty-nine." (no number or visual change).

9. **NICE** · traps L6 (50/729): the second row "stay = 5/9" at y 410 nearly touches the "9" of 4/9 above it. Move that row
   to `y={440}` and the `Strike` to `y={520}`.

10. **NICE** · sol1-state L2 labels read "2 red , 1 blue" / "1 red , 2 blue" (space before the comma from `Fx` gap 10).
    Add `gap={0}` to the two `Fx` at ~L444 and ~L447.

11. **NICE** · hook shares the "could you find" frame with 2026-12-15-circle-wedged-at-c ("Could you find its radius?").
    Optional new hook (12 words): "Cosima swaps balls four times. What's the chance her three reds return?" (update
    hooks.txt and script.md if used).

## Fixed
1. done (colon after path, values at x=510)
2. done (one KaTeX string per row, strike w=560)
3. done (Pair/label cx 1650)
4. done (StripLoop label cy-275)
5. done (new traps L1 line + caption)
6. done (recap L2 + chip "path")
7. done (sol1-routes L1 reworded)
8. done (traps L2 reworded)
9. done (stay row y=440, Strike y=520)
10. done (gap={0})
11. skipped (optional hook change; needs re-voice + thumb)
Voice check all match, words.json rewritten, meta chapters updated, all 13 sheets read, no text under 48.
