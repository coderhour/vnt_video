# Review: 2026-12-01-divisor-pairs-36

Verdict: FIXES 2 MUST + 4 NICE. Math is correct: I re-solved it blind (sum of d(k) over k | 36 = 6 × 6 = 36, minus 9 self-pairs = 27). verify.py passes, and the variant gives (4+3+2+1) × 3 − 8 = 22.
Packaging checks out: question card and choices are on screen by 6.6 s, intro is 6.6 s, title is 60 chars, the thumb hook shares no
key word with the title, every chapter is ≥ 10 s, the video runs 5:46, and pinned_comment plus "(Level 5 of 5)" are present.
I found no answer leaks: 27 first appears on sol1-count L8, and 22 first appears on variant-answer L4.

1. **MUST** (recap, Composition.tsx `Recap`, the Loop line): self-loops are drawn only on the diagonal cells 1, 6 and 36
   (`i % 4 === 0`). This tells the kid that only those 3 pairs are "not allowed", but all 9 self-pairs are removed (3 × 3 = 9
   earlier). Fix: draw a loop on every cell, and stagger them like sol2-count does:
   `{GVALS.map((_, i) => <Loop key={i} cx={gcx(RX, i % 3) + 48} cy={gcy(RY0, Math.floor(i / 3)) - 38} start={w(1, 'take') + i * 3} />)}`.

2. **MUST** (variant-answer L3, kid test "where does the 8 come from?"): "minus the eight self-pairs" never says why there are 8.
   The 36 case justified its 9 as "three times three". Fix the narration (re-voice L3):
   "Three ways. Ten times three is thirty. Same twos and same threes: four times two, eight self-pairs. That leaves <short pause>"
   On screen: change the label at (TX+100, 420) from "8 self-pairs: one per divisor" to a KaTeX row `4 \times 2 = 8`
   (size 64, parts timed on 'four' / 'times' / 'two' / 'eight' of line 2), with a small label "self-pairs" under it at y 500.
   Keep the `30 − 8` row, and let its `- 8` key on the 'eight' after 'self-pairs' or on 'leaves'.

3. **NICE** (traps L4, the 25 trap): "took one away from each prime's six ways" doesn't say WHICH way is removed. Re-voice L4:
   "Twenty-five is what you'd get if you threw out one 'same count' way for each prime: five times five."
   L5 ("throws out good pairs like two and six, where the twos match") then follows directly. Optional on-screen tag under `6 − 1 = 5`:
   "drop a 'same' way".

4. **NICE** (sol2-grid L5, rule card): the "⇔" glyph before "big has at least…" renders at about 24 px, which is tiny and means
   nothing to an AMC 8 kid. Delete the glyph and write the card as "small divides big" / "when big has at least" / "as many twos AND threes".

5. **NICE** (traps, 45 / 25 / 18 cards): the lower half of the frame (y 520–860) is empty on these lines. Move the formula
   rows down about 80 px, or set them at size 88, so the stage is balanced.

6. **NICE** (intro hook): "Theo" is also the hook name in 2026-11-29-cevians-two-corners (an older batch, so it doesn't clash
   inside this batch). If you want a unique name, use "Marlow" in narration intro L1, the intro name tag and the hooks.txt row
   (this means re-voicing intro L1).

## Fixed
1. done: recap loops now on all 9 cells, staggered from 'take'.
2. done: variant-answer L3 re-voiced ("same twos and same threes: four times two, eight self-pairs"), 4 x 2 = 8 KaTeX row + "self-pairs" label, 30 - 8 keyed to thirty / leaves.
3. done: traps L4 re-voiced ("one same-count way"; 6-1=5 keyed to threw/out/one). Optional tag skipped.
4. done: glyph removed from the rule card.
5. done: 45 / 25 / 18 rows moved down 60-80 px.
6. skipped: name change was waived.
Duration 348.9 s (5:49); Recap chapter now 5:30 in meta.json.
