# Review: 2026-12-15-card-slides-past-two (Opus reviewer, 2026-12-15)

Verdict: FIXES 1 MUST + 5 NICE. The math is right: I solved it blind (3-cycles generate A7, so 7!/2 = 2520, answer D; the c,a,b variant
is also a 3-cycle, so A5 = 60), and verify.py passes ("answer 2520 variant 60"). Every trap story is a "what you'd get if…" and is true.
Packaging: intro 6.1 s, full card + A–E by ~8.5 s (question L1), title 60 chars, chapters 0:00/1:00/1:40/2:23/3:13/3:54/4:20/4:43 all
match timeline.json and are ≥ 10 s, total 5:04. The thumb "Just One Move" shares no key word with the title. Hook/name (Dashiell) are unique in hooks.txt.
Near-twins: no copied scenes or wording from 2026-12-01-eighteen-neighbor-swaps (only the stock pause/trap phrasing). The title shape
differs from "7 Train Cars, 1 Siding: How Many Orders?" (railway-siding-orders was dropped; the remote's seven-cars-one-siding is a
different question, c2-020). No other 2026-12-15 video uses c1-980.
The last fix was rendered and checked: the sol1 L2 "home" label at x=1700 sits clear of the arrow and the column, with nothing clipped.

1. **MUST: sol2-pairs L4, wrong-pairs counter is false.** `counter = f < two ? '0' : f < L4 ? '2' : '0'` resets the box to a green **0** at L4,
   but the row above still shows `1 2 4 5 3 6 7`, which has 2 wrong pairs (end-of-L4 still: green 0 next to that row). Fix: keep the count
   true, i.e. `const counter = f < two ? '0' : '2';`. The green tint at `even` then reads "2, even", and the "start 0 → always even" label
   still covers the start. Leave the row as is.
2. NICE: variant-answer L1, "Still even" is barely seen. It starts at "even" (rel. frame 179) and ends at `L2 - 8` (197), so about 0.3 s with the fade.
   Fix: `start={wf(scene, 0, 'the count')}` and `end={L2 + 30}`. y=660 is clear of the L2 `5! = 120` (y 170) and "only the even half" (y 400).
3. NICE: traps L5, the mini row `1 2 3 → 2 3 1`. Its last "1" appears on the final spoken word (rel. 177) and the EqSplit ends at L6, so the
   finished row is up for about 0.6 s, and the end-of-line still shows "1 2 3 → 2 3". Fix: `end={L6 + 45}` on that EqSplit. The L6
   `720 ÷ 2 = 360` is at y=320 and "too small" at y=470, so y=650 stays clear.
4. NICE: sol2-build L5, "The last two cards are forced" has no reason a kid can see. Change the `forced` pill text to `no room for a move`
   (≥ 56 px, same spot). The line stays as it is, so its caption keeps 2 lines.
5. NICE: question L2 and variant L1 captions mix "one" and digits ("7 cards numbered one to 7", "5 cards numbered one to 5"). Add caption
   overrides: "In this AMC 10-style puzzle, 7 cards numbered 1 to 7 lie in a row, in order." and "Your turn! 5 cards numbered 1 to 5 lie
   in a row, in order."
6. NICE: description query test. "AMC 10 permutation parity" and "inversions counting problem" don't hit the title or the first 3 lines.
   In description line 3, change "counting the pairs in the wrong order, an invariant" to "counting inversions (pairs in the wrong
   order), a parity invariant on permutations".

## Fixed
1. done: sol2-pairs counter is `f < two ? '0' : '2'` (stays a true 2 at L4; checked on the still).
2. done: "Still even" starts at "the count", ends L2 + 30.
3. done: traps L5 mini row EqSplit ends at L6 + 45.
4. done: `forced` pill now reads "no room for a move" (size 56).
5. done: caption overrides for the two "numbered 1 to N" lines (narration.json `captions`); voice unchanged.
6. done: description line 3 now "counting inversions (pairs in the wrong order), a parity invariant on permutations".
Checked: tts --check all lines match, name_check 0 BAD, all 12 sheets read, no FAILED, no text under 48, meta.json valid.
