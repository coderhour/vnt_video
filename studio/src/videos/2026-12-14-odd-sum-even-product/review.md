# Review: 2026-12-14-odd-sum-even-product (independent, Opus)

Verdict: **FIXES 4 MUST + 6 NICE**. Math is correct.

Math: I solved it without looking first: the answer needs exactly one odd die, so 3 · (1/2)^3 = 3/8 (C). The variant has 0 or 2 odd dice out of 4: (1 + 6)/16 = 7/16. The fast way also checks out: 8/16 − 1/16. `verify.py` passes. Every trap story is true as spoken, and B is worded as "what you'd get if". No answer leaks before the pauses. The 3/8 and the C ✓ first appear in sol1-both L5, and 7/16 first appears in variant-answer L5. Nothing is drawn to scale, so the off-scale check doesn't apply.

Packaging: the intro lasts 6.3 s and the choices are up at about 8.1 s (frame 52 of the question scene). The title is 53 chars, starts with the hook and ends "| AMC 8 Probability". The thumb "Both at Once?" shares no word with the title and reads at 320 px wide. The description has chapters 0:00, 0:51, 2:51, 3:27, 4:06 and 5:02, each at least 10 s, plus "(Level 5 of 5)". pinned_comment is present. Duration is 5:20. The hook and the name Kim don't appear in hooks.txt.

## Fixes

1. **MUST: asked (both lines), the "product EVEN" row covers the choice chips.** The chips sit at y 350–500, the row starts at y 490, and the chips' 8/4/2 denominators are cut off. Fix in `Asked`: `row(530, …)` for "product EVEN", `row(730, …)` for "sum ODD", and the AND chip at `y={652}`. The last row then ends at 826, which is under 860. The face strip at x ≥ 900 is unaffected.

2. **MUST: sol1-both L3, the dice faces contradict "exactly one die is odd".** The three dice show 3, 4, 5, so two of the dice are odd. When "2nd" lights up as "the odd die", it shows the even face 4, and when "3rd" lights up, die 1 still shows an odd 3. Fix in `Both`: `v={which === i ? 3 : [2, 4, 6][i]}`. Only the highlighted die shows an odd face, and the others show even faces. Before "first" (which = −1), all three show even faces.

3. **MUST: variant-answer L6, the 7/16 badge is cut by the 2-line caption box.** The `Badge x={1650} y={760}` circle reaches about y 880, and the caption box starts at about 850. Fix: `<Badge x={1650} y={690} …>` and `<Confetti x={1650} y={650} …>`. The badge then ends at about 810 and stays clear of the `(1+6)/16 = 7/16` row, which ends at about 570.

4. **MUST: sol1-check L5, "Divide both by twenty-seven" is spoken over an empty stage.** Frames 4940 and 4965 show only the dice. The L4 rows are gone, and the ÷ 27 can't appear until "eighty-one" because the parts of the EqSplit reveal in order. Fix: change the start of part 1 (`\dfrac{81}{216} =`) from `wf(scene, 4, 'eighty one')` to `at(scene, 4)`. The fraction is carried over from L4, so it isn't new. Keep part 2 at `'twenty seven'` and part 3 at `'three'`. The order then matches the speech.

5. NICE: sol1-both L5, chip C blinks and confetti covers the reveal.
   - Chip C: in `ChoiceRow`, `gp = pop(f, greenAt)` starts at 0, so chip C disappears for a few frames at greenAt (it is missing in the L5 end still). Use `Math.max(0.9, pop(f, greenAt))`, or let it pop from scale 1.
   - Confetti: `<Confetti x={1560} y={330}>` scatters across the "3" of the big 3/8. Move it to `y={470}`, below the fraction bar, or to `x={1760}`.

6. NICE: sol1-check L5, the "It matches! ✓" chip (y 735) touches the bottom of "216 ÷ 27". The row at y 540 with size 80 ends at about 745. Move the chip to `y={770}`. Its bottom stays under 860.

7. NICE: traps L4, the red 1/4 at `(1500, 320)` ends at about y 390, almost touching the top of the "3 odd" box at y 470 once the box fades in. Move it to `x={1560} y={300}`, or put it inline after "equally likely" at `x={1500} y={330}` with size 56. That keeps it at 48 px or more.

8. NICE: variant-answer L1, `2^4 = 16` appears whole on "two", about 1 s before "sixteen" is spoken. Use an EqSplit: `[T\`2^4 =\`, e0[0] + 6]`, `[T\`16\`, wf(scene, 0, 'sixteen')]`.

9. NICE: the captions mix words and digits. Examples: "Is it one over 8, 1 over 4, 3 over 8…", "Each die shows one to 6", "one over 2", "one over 2 of them". The caption_digits pass leaves "one" as a word before "over" and "to". If the pass is shared, fix it there and render fractions as "1 over 8". Otherwise set these captions by hand in the timeline captions. This affects question L4, asked L2, sol1-patterns L2, sol1-guess L5, sol2 L1/L3/L4, traps L2/L3/L4 and variant-answer L6.

10. NICE (publishing): the near-twin `2026-11-18-dice-sum-divides-product` uses the same kind of opener ("Roll two dice. Which is more likely: …?"). The wording and visuals here are different: there is no 6×6 grid and no lines were copied. Still, publish the two videos apart, and don't put them in back-to-back slots.

Not checked or fine: the sol1-patterns die→tile morph mid frame is clean, with 2/5/6 becoming E O E. The coin flip is edge-on at its midpoint, which is expected. The sol1-both mid frames are fine apart from item 2. The thumb is fine at full size and at phone size.

## Fixed
1. done (Asked rows 530/730, AND chip 652)
2. done (Both dice faces: only the highlighted die odd)
3. done (badge/confetti moved up to 705/670; 725 touched the caption)
4. done (part 1 now at(scene, 4))
5. done (chip C min scale 0.9; confetti y 470)
6. done (chip y 765, size 52; 770/64 touched the caption)
7. done (1/4 at 1560,300)
8. done (EqSplit, 16 on "sixteen")
9. skipped (shared caption_digits pass, not per-video)
10. skipped (publishing note: keep apart from 2026-11-18-dice-sum-divides-product)
