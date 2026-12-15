# Review: 2026-12-15-odd-gap-lottery (Opus reviewer)

Verdict: FIXES 3 MUST + 4 NICE. The math is right. Re-solved blind: a_k has the same parity as k, b_k = (a_k − k)/2 goes
0 ≤ b1 ≤ … ≤ b5 ≤ 7, so the count is multisets of size 5 from 8 values = C(12,5) = 792 (C). verify.py passes. Variant: C(9,4) = 126 ✓.
Every trap is true as spoken (E: the even-start case has b5 ≤ (20 − 6)/2 = 7 too, so it is also 792 and the doubled total is 1584 ✓).
No answer leaks: 792 and chip C ✓ first appear on sol1-count L6, 126 first on variant-answer L5, and the pause cards show no parity,
shift or binomial. Every last-word element is on screen at line end + 2 frames (the 0.93 stills only looked late).
Packaging: card + choices (greyed) at 6.1 s, intro 6.1 s, title 56 chars, thumb "How Many Tickets?" shares no words with the
title and has no answer, chapters ≥ 10 s, "(Level 5 of 5)", pinned_comment, 5:59.5 total. Willa and the hook wording appear in no
other video in hooks.txt. Near-twin 2026-11-30-odd-even-dominoes: only the shared stock lines ("Hi, I'm Vantee.", the pause line) match,
and no scenes were copied. The 3 TTS rewordings keep their meaning.

1. **MUST: recap L3 SignOff text runs edge to edge** (x ≈ 8 to 1912 and wraps to "hunt!"). Shorten only the on-screen text, and keep the
   spoken line as it is: `<SignOff start={at(scene, 2, 0.1)} text="Peek at the gaps on your next lottery ticket!" />`.
2. **MUST: in the intro, the "?" bubbles cover the board numbers.** The bubble between 9 and 14 covers "13", the 3→8 bubble crowds "4",
   and the 14→19 bubble sits over "18"/"19". The dashed arcs also cut through the cells. In `Intro`, drop the `qs` "?" bubbles inside the
   Board (keep the dashed arcs, or drop them too) and add a row of 4 "?" chips under the card instead, all at 52 px: e.g.
   `{[0,1,2,3].map(i => <Chip key={i} x={760 + i * 110} y={680} start={wf(scene,0,'gap') + i*7} color={VIO} size={52}>?</Chip>)}` with
   a small "gaps:" label at x 600 to their left. No gap values: they stay hidden until asked L2.
3. **MUST: in traps, the binomial rows touch the choice row.** The chips end at y ≈ 210 and the top of the `\dbinom` is at y ≈ 220. Move
   every trap layer down 40 px: all 4 `EqSplit y={220}` → `y={260}`, `EqSplit y={420}` → `y={460}` (A, D), B's `SBRow y={420}` →
   `y={460}` and `Label y={570}` → `y={610}`, E's `NumDot y={420}`/`Label y={420}` → `460`, `Strike y={452}` → `492`, `Label y={560}` →
   `600`, A/D `Slots y={560}` → `600`, `Chip x={1500} y={390}` → `y={430}`, D `Strip y={620}` → `660` (ghost 21 `top: 602` → `642`),
   `Label y={520}` → `560`. Everything stays above y 860.
4. NICE: in asked L1, the red 3→5 arc crosses the green 1→4 arc, and its "2 ✗" label overlaps the "3 ✓" label. Draw the banned arc
   below the strip: a downward arc from 3 to 5, with "2 ✗" under it at y ≈ 790, still above the caption. Another option is to start
   the green example at 8→11 only and keep 1→4. The audio stays the same either way.
5. NICE: sol2 L3 says "twice that total", but no total was named: L2 only listed the halves 1, 2, 0, 2, 2. Re-voice L3 as "The last
   number is one, plus four, plus twice the sum of the halves. It can't pass nineteen." and show
   `+ 2 \times (\text{sum of halves})`. Also fix the KaTeX spacing in `last = 1 +4 +2 × total`: put a leading space or `\,` in the
   parts `[T\`\ + 4\`]`, `[T\`\ + 2 \times …\`]`.
6. NICE: the captions mix words and digits ("from one to 20", "one to 4", "from zero to 11", "zero to 7", "times one", "is one, plus 4").
   If the caption tool allows a per-line override, make them "1 to 20", "1 to 4", "0 to 11", "0 to 7".
7. NICE: trap A only says the new numbers "stop at six", and a kid can't tell why anyone would do that. Optional re-voice of traps L1:
   "Choice A, four hundred sixty-two, caps the last number at seventeen, so the new numbers stop at six. That's eleven choose five."
   This is true: (17 − 5)/2 = 6. L2 then reads as the correction.

## Fixed
1. done: recap SignOff text shortened.
2. done: intro "?" bubbles and arcs removed from the Board; "gaps:" label + 4 "?" chips (52 px) under the card.
3. done: all traps layers moved down 40 px as listed.
4. done: banned 3→5 arc drawn below the strip (new `down` arc option), "2 ✗" under it.
5. done: sol2 L3 re-voiced ("twice the sum of the halves"), formula shows (sum of halves), `{}+` spacing fixed.
6. skipped: no per-line caption override in the tool.
7. done: traps L1 re-voiced (caps the last number at seventeen...).
