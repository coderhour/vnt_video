# Review: 2026-12-01-goat-path-around-shed

Verdict: **FIXES 0 MUST + 8 NICE**. The math is correct and nothing leaks the answer. Packaging passes.

## Checks passed
- **Math**: I re-solved it without looking first. The 270° swing at radius 6 is 9π. Each end then wraps a corner with 6 − 4 = 2 m of rope left, which sweeps a 90° arc of π. Total 11π (C). Solution 2 also checks out: 135° = 3/8 turn, 3/8 × 12π = 9π/2, plus π gives 11π/2, doubled gives 11π. The variant is 6π + 2·(π/2) = 7π, and its 1 m leftover is shorter than the 3 m wall, so the rope never wraps a second corner. `verify.py` passes, including the ruler check (4, 6, 8, 10, 14, 16, 24 all land nearest a wrong choice). Every trap story is true as spoken: 9π, 10π, 13π = 9π+2π+2π, and 12π = full circle (3π blocked, only 2π given back).
- **No leak**: the pre-pause figures show only the shed, the rope and the 4/4/6 labels. In sol1-total, L2 shows `9π + π + π =` with an empty slot, and 11π and the ✓ appear only on L3. The variant and try2 scenes show only the figure. 6π, 7π and π/2 appear only in variant-answer.
- **Spoken = shown**: every line checked against its still.
- **Captions**: all are 1–2 lines.
- **Text size**: all text is ≥ 48 px (the smallest are the `At` and `Chip` labels at 48).
- **Stage height**: nothing on the stage goes below y ≈ 860.
- **Packaging**:
  - The intro is 5.9 s, and the question card + choices are up by ~7.5 s (fully in at 9 s).
  - The hook ("Ada's goat… Guess how far it walks!") makes no size claim, names no method, and its name is unique in hooks.txt.
  - The title is 58 characters, leads with the hook, ends "| AMC 8 Geometry" and doesn't reveal the answer.
  - The thumb "Guess the Path!" shares no key word with the title, reads at phone size and shows no answer.
  - The description has the chapters (shortest is 24 s) and "(Level 5 of 5)".
  - `pinned_comment` is present. Duration is 5:14.

## Fixes

1. **NICE: sol1-corner L1, wording copied from the near-twin.** "Are we done? <short pause> Not yet!" is word-for-word the line in `2026-11-17-goat-rope-shed` (top L1), and the brief says not to reuse its wording. New line: "Is that the whole walk? <short pause> Nope! When the rope lies along the left wall, the goat can keep going." Change the "Not yet!" pop to "Nope!" and re-voice only this line.

2. **NICE: sol2 L3, the 135° has no "where from".** New line: "From the diagonal to straight left is forty-five degrees. Ninety more to straight up makes one hundred thirty-five." On screen, put a small "45°" in the wedge from 225° to 180° and "90°" in the wedge from 180° to 90°, then the existing "135°" label. If you don't want to re-voice it, leave the line as it is.

3. **NICE: recap L3, the sign-off rule isn't exactly true.** A leash around a round pole doesn't trace arcs (it's not corner by corner). New line: "Next time a leash snags on a fence corner, picture the arcs. Happy measuring!"

4. **NICE: KaTeX "+" renders as a unary sign** ("9π +π +π", "9π +2π +2π", "6π +π"). Each `EqSplit` part starting with `+` is typeset on its own, so there's no space after the plus. Prefix those parts with `{}`, e.g. T`{}+ \pi`, T`{}+ 2\pi`, T`{}+ \pi =`, and likewise in sol1-total's builder and sol2 L5 (`{}+ \dfrac{2\pi}{2}`, Composition.tsx:526). The affected lines are Composition.tsx:526, :619 and :693, plus the sol1-total row.

5. **NICE: sol2 (all lines), the dashed mirror line runs straight through the "shed" label.** The label sits at the shed centre, which lies on the diagonal. In sol2, move the shed label to (1140, 420), below the diagonal inside the shed.

6. **NICE: sol1-corner L4, crowded labels.** "2 m along" sits inside the shed between the goat token (1080, 230) and the "shed" label (1080, 350). For sol1-corner, move the shed label down to (1080, 410) so "2 m along" has its own slot.

7. **NICE: traps L5, the corrected arcs stay red.** After the red half circles shrink to quarter arcs, turn those two quarter arcs green (`#21c45d`) so the true path pieces aren't drawn in error red. Also, the card line "wall to the next wall" is a fragment; make it "turns wall to the next wall".

8. **NICE: small overlaps.**
   - sol1-big L3–L5: the green blocked-quarter disc at O touches the bottom "4 m" label. Shrink the disc radius to ~70 px, or move the label to y ≈ 520.
   - sol1-big L4: the dashed radius-6 circle crosses the right "4 m" label.
   - variant-answer L5: the confetti (x 1480, y 650) sprinkles over the `6π + π = 7π` row. Move the confetti origin to the "7π m" badge centre, around (1450, 680), with a downward spread, or start it below y 520.

## Fixed
1. done: sol1-corner L1 re-voiced ("Is that the whole walk? ... Nope!"), pop now "Nope!".
2. done: sol2 L3 re-voiced (45 + 90 = 135), small 45° / 90° wedge labels keyed to the words, then 135°; dashed "straight left" ray removed at L3.
3. done: recap L3 re-voiced ("snags on a fence corner").
4. done: `{}+` prefixes on the + parts (sol1-total, sol2 L5, traps E, variant-answer).
5. done: sol2 shed label moved to (1118, 425).
6. done: sol1-corner shed label moved to y 410.
7. done: traps E quarter arcs turn green after the shrink; card now "turns wall to the next wall".
8. done: sol1-big disc radius 1.15; both "4 m" labels end when the dashed circle starts; confetti origin (1450, 680).
Duration 5:17 (317 s); chapters re-copied into meta.json; words.json re-run; verify.py passes; no text < 48 px.
