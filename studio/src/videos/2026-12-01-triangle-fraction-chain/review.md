# Review: 2026-12-01-triangle-fraction-chain

Verdict: FIXES 2 MUST + 4 NICE. The maths is correct: I re-solved it blind and verify.py passes (17/50, D; the variant is 11/20).
Each factor 1 − 2/(N(N+1)) = (N−1)(N+2)/(N(N+1)) for N = 2..100; the two chains give 1/100 and 102/3 = 34. Every trap story is
true as spoken: C stops at T₁₀₁ and gives 103/303, E stops at T₉₉ and gives 101/297, A drops the second parts, B is the limit
1/3 + 2/(3N) → 1/3, and 51/150 > 50/150.
There is no answer leak before sol1 L9 or variant-answer L5. The intro is 7.5 s, and the question card and choices are up at
7.5 s. Every caption fits on 2 lines, including sol2 L1 (102 chars), asked L2 (100) and recap L1 (93). Nothing drawn goes
below y ≈ 860. The chapters match the timeline and each lasts ≥ 10 s. The video runs 6:11, the title is 55 chars, the thumb
"What Survives?" shares no word with the title and reads at phone size, and pinned_comment is present. The hook is unique in
hooks.txt, and since Noor was renamed in flipped-decimal-twins, the name no longer clashes.

1. **MUST: sol2 L3 → L4, the general split arrives with no link to the example (kid test).** On screen at L(3), the 18/20 = 3/4 × 6/5
   rows disappear and `(N−1)/N × (N+2)/(N+1)` replaces them. Nothing says that the example is N = 4, or that 3 = 4 − 1 and
   6 = 4 + 2. This step is the core of Solution 2.
   Fix: insert a new sol2 line between L3 and L4:
   "Ten is triangular number four. Three is four minus one, and six is four plus two."
   (caption override: "10 is triangular number 4. 3 is 4 − 1, and 6 is 4 + 2.")
   Visual for this line: keep the L3 rows (end them at the new L(4) instead of L(3)), and put a violet tag `T₄` beside the 10 in the
   `10 = (4×5)/2` row. Under `3/4 × 6/5` at y ≈ 600, show `\dfrac{4-1}{4}\times\dfrac{4+2}{4+1}` in violet (56 px), timed to
   "four minus one" and "four plus two". Move the two amber chips down to y ≈ 760. Then shift the later sol2 indices by one
   (`w(3,…)` → `w(4,…)` and so on). Re-run `tts.py --check` (one new line) and re-copy the chapter times from Common traps
   onward into meta.json's description.

2. **MUST: sol1 L7, `(N + 2)/(3N)` has no "where from".** The L6 row 4/6, 5/9, 6/12, 7/15 sits under the tiles with no index
   labels, so the kid can't see that the top is N + 2 and the bottom is 3 × N.
   Fix (visual only, no TTS): at the start of L7, fade in grey `T₂ T₃ T₄ T₅` labels (52 px) under the four fractions, at
   their x positions and y ≈ 330 (just below the 15 / 12 / 9 / 6). Tint the tops and bottoms as in L6, and show the formula pill
   only on "N plus two" and "three times N", as now. The T-labels already appeared in `asked` L2, so the kid knows them.
   NICE add-on: re-word to "Stop at the Nth triangular number, and you get N plus two, over three times N." The current
   "triangular number N" can be heard as "the triangular number equal to N", for example 5050.

3. **NICE: traps L1, the "dropped?" label floats far from what it labels.** `Label x={1330} y={550}` sits about 800 px right of the
   grey purple chain, which ends near x ≈ 520. Fix: `x={600} y={505}`, i.e. just right of `⋯ 102/101` on the same row.

4. **NICE: traps L2, 17/50 is shown but not said.** The row `1/100 × 34 = 17/50` appears on "answer"/"times", but L2 never says
   seventeen over fifty. The answer is already revealed, so this is only a shown == said slip. Fix: drop the `= 17/50` part (keep
   `1/100 × 34`), or dim it to `MET` grey as a reminder.

5. **NICE: variant-answer L2, nothing says where the chains stop.** The kid has to infer that 100 = 10², so the first parts end
   at 9/10. Fix (visual): a small violet tag `100 = 10^2` (52 px) under the `(1 − 1/100)` tile in `variant` L2, carried by the
   card during try2. Ten is said in variant-answer L2, and "one hundred" is said in variant L2.

6. **NICE: the traps header chips are cramped.** In the `A 1/100` / `C 103/303` / `E 101/297` pills (`padding: '4px 30px'`),
   the fraction's top and bottom digits touch the pill's rounded edge. Fix: `padding: '10px 34px'`, or render the chip fraction
   at size 50.

## Fixed
1. done: new sol2 L4 line ("Ten is triangular number four..."), T4 tag, violet (4-1)/4 x (4+2)/(4+1) row, rows kept to the new line, chips moved right, later sol2 indices shifted; TTS checked.
2. done: grey T2..T5 labels under the four fractions (L7), line re-worded to "Stop at the Nth triangular number...".
3. done: "dropped?" label moved to x=600.
4. done: traps L2 row now `1/100 x 34` without = 17/50.
5. done: `100 = 10^2` tag under the 100 tile in variant, carried into try2.
6. done: traps chips padding 12px 34px, fraction size 50; rows below shifted down ~25 px.
Chapters re-copied into meta.json; total 6:19.
