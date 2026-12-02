# Review: 2026-12-01-cars-meet-on-loop

Verdict: **FIXES: 2 MUST + 4 NICE**. The math is correct.

## Math (checked)
- Solved it blind first: 45 : 75 reduces to 3 : 5. The cars go opposite ways, so there are 3 + 5 = 8 spots (D). The variant 40 : 100 = 2 : 5 gives 7. `verify.py` passes ("all checks pass: answer 8 (index 3), variant 7").
- The sol1 sequence 4.5, 9, 1.5, 6, 10.5, 3, 7.5, 0 is right, and so are 13.5 − 12 and 15 − 12. The sol2 mark order 3, 6, 1, 4, 7, 2, 5, 0 is right too.
- Every trap story is true as spoken. A: going the same way, the relative speed is 30 and the cars meet every 0.4 h, 18 km ≡ 6 km apart, so they meet at 2 spots. E is worded as "what you'd get if…". B and C are explained.
- Packaging is fine. The intro runs 7.9 s, and the card and choices are up at 7.9 s. The title is 58 chars, leads with the hook and ends "| AMC 8 Rates". The thumb hook "Where Do They Cross?" shares no word with the title, has no answer and reads at phone size. The description has "(Level 5 of 5)" and its chapters match the timeline (variant-answer starts at 279.97 s, so 4:39). Every chapter is at least 10 s. `pinned_comment` is present. Total length is 5:26.
- No leaks: the loop has no marks before the pause, 8 appears only at "Eight!", and 7 appears only at "Seven!". The caption of each "…is…" line holds no answer.

## Fixes

1. **MUST: intro hook (narration intro L1, meta/script, hooks.txt row).** "Priya watches two cars circle a loop, opposite ways. Guess: how many meeting spots?" has the same build as
   `2026-12-01-both-lights-green` in this batch ("Wren watches two traffic lights turn green together. Guess: how long are both green?"). It also echoes
   `loop-turnaround-runners` ("Guess: how many meetings…"). "Priya" is already the hook name in `2026-11-29-straw-two-snips`.
   New line: **"Two cars race opposite ways around one loop, forever. How many meeting spots?"** (13 words, no name, no method, no size claim).
   Re-voice intro L1 and update the caption, `script.md` and the hooks.txt row. Keep the on-screen "How many meeting spots? / Guess first!" panel as it is.
   Check afterwards that the intro still ends ≤ 8 s.

2. **MUST: traps L3 mini loop says "opposite ways" over the 2 same-direction spots (Composition.tsx `Traps`, the `<Win from={L(1)} to={L(3)}>` block).**
   At the end of L3 the green "opposite ways" label sits under the top and bottom dots from the same-direction story. A kid reads "opposite ways → 2 spots", which is the trap itself.
   The two arrows (40° and 110°) also bunch up on the right side.
   Fix: give both `<Dot>`s `end={w(2, 'opposite')}` so they fade when the cars flip. When `opp` is true, draw the purple car and arrow at deg 320 (left of the flag)
   instead of 110, so the arrows clearly point away from each other.

3. **NICE: KaTeX operator spacing in `EqSplit` rows.** Several split rows render with no space before the operator: "45+ 75", "13.5− 12", "15− 12", "5− 3", "9− 8", "2+ 5"
   (sol1-gap L2, sol1-spots L4/L5, sol2 L6/L8, traps L1, variant-answer L2–L4). A binary operator at the end of a KaTeX fragment loses its left spacing.
   Fix: write each such part with a thin space before the operator, e.g. ``T`${vc(5)}\\;-` `` and ``T`45\\;+` ``.

4. **NICE: uneven spacing in the sol1-spots chip list (`chipX`, line ~503).** Chips are left-aligned in 214 px slots, so short chips ("9", "6", "3") leave large gaps before "1.5" and "7.5".
   Fix: centre each chip in its slot (`left: chipX(i) + 107`, `translateX(-50%)`) or give the chips `minWidth: 150`.

5. **NICE: the ratio bars land on the last word (sol2 L2, variant-answer L1).** The purple blocks start at the line's final word "five", so at line end the bar still
   shows only 3/5 (sol2) or 0/5 (variant) purple blocks and a faded "3 : 5" / "2 : 5" label. The visuals are in sync with the words but feel late.
   Fix: in sol2, `bStart={w(1, 'three') + 10}`. In the variant, `aStart={w(0, 'ratio')}`, `bStart={w(0, 'ratio') + 10}`. The values 2 and 5 were already spoken in this line ("two times twenty", "five times twenty").

6. **NICE: sol1-gap L1 "the gap closes".** Only one orange dashed arc is drawn, on the lower right. It doesn't read as two cars closing a gap.
   Fix: draw two arcs from the start, one hugging each car's direction (green clockwise, purple counter-clockwise), and shrink both toward the bottom over the line.

## Fixed
1. done: intro hook re-voiced ("Two cars race opposite ways around one loop, forever. How many meeting spots?"); narration, brief, script.md, hooks.txt updated; intro 7.9 s; 'Guess first!' chip now keyed to 'spots'.
2. done: traps L3 dots end at 'opposite'; purple car and arrow at 320 deg when opposite.
3. done: `\;` before operators in EqSplit rows.
4. done: sol1-spots chips centred in their slots.
5. done: ratio bars start earlier (sol2 'three'+10, variant 'ratio').
6. done: two arcs (green/purple) shrinking toward the bottom.
