# Review: 2026-12-21-fraction-tower-ratio

Verdict: **FIXES 1 MUST + 5 NICE**

## Checked, OK
- Math: re-solved blind (each bottom term (9−m)/m = 9/m − 1, 9/1 − 8 = 1 = 9/9, so bottom = 9 × top, answer 1/9 = B).
  verify.py passes (top 4609/2520, bottom 4609/280). Variant 1/7 right. Size check true (1/2+1/3+1/4+1/5 = 77/60 < 4/3,
  last four ≤ 4/6, top < 2, bottom > 23/2, so the answer is < 2/11 < 2/9). The 1/8 story (bottom − 8·top = top) and the 1/10
  story are worded "what you'd get if…" and are true.
- No answer leak: the top's 1/9 term is never highlighted alone before `sol1-factor` L4 (question boxes the whole top row, the
  factor scene glows or ghosts the whole bracket), chip B stays neutral until the reveal, and the variant's 1/7 term is never
  highlighted. The traps number line comes after the reveal and is to scale (0…1/4, ticks at 1/10, 1/9, 1/8, 2/11, 2/9 placed right).
- Spoken vs shown: every result is timed to its word (words.json). The end-of-line stills that look empty ("= 9", "2/2 = 1",
  "top ✗", "10? ✗") are taken at 0.93 of the line, 2–4 frames before the last word; each element appears on its word. Results
  stay ≥ 2 s except the one in fix 0 (others: "7/1 − 6 = 1" about 2.7 s, the 1/9 reveal about 3.7 s, the 1/7 reveal about 2.9 s).
- Bank question (`pick_question.py --show`): prompt, choice order A–E, correct_index 1 and key_idea match the card, chips and recap.
- hooks.txt: the whole file has no other "Mabel", "calculator" or "hidden match".
- No stray shapes before their start: the sum-box highlights, the slot, the dots and the confetti are all gated (15 % mid-line stills checked).
- Packaging: intro 6.3 s, card + choices up by about 8.5 s, hook (Mabel / calculator) is unique in hooks.txt and leaks nothing;
  title 59 chars, hook first, ends "| AMC 8 Fractions", no answer; thumb "Calculator Died?" shares no word with the title and
  reads at phone size, no answer; description has the question, the skill-check line, "(Level 5 of 5)" and chapters (all ≥ 10 s);
  pinned_comment matches; duration 5:24; captions ≤ 2 lines.

## Fixes
0. **MUST**, `sol1-split` L2, `Split`: the row `bottom = 9/1 + 9/2 + … + 9/8 − 8` has `end={L2}` (scene frame 520), but its `− 8`
   appears on "eight ones" (frame 277 + 205 = 482), so the result is on screen only about 1.3 s, and then the slot is empty for
   44 frames until `9/1 = 9`. Change that EqSplit's `end={L2}` to `end={wf(scene, 2, 'nine over one')}` (frame 564: `− 8` then
   stays about 2.7 s, and `9/1 = 9` takes the same slot as the row fades).
1. **NICE**, `sol2` L2, Composition.tsx `Sol2`: the `9 × 1/2 = 9/2` row sits alone at x=1290, y=320, far from the `9/2 = 1 + 7/2`
   row it feeds (x=105, y=322). Move that EqSplit to `x={640} y={322}` (column C2 stays empty until 9/6 appears in L4, and this
   row ends at "nine over three" + 10), so the two steps sit on one line, side by side.
2. **NICE**, `variant-sol` L4–L5, `VarSol`: the `1 = 7/7` EqSplit (x=1000, y=690) has no `end`, so it floats next to the answer
   slot through the reveal (it looks like part of the answer). Add `end={at(scene, 4)}` (it still shows about 5.6 s).
3. **NICE**, `traps` L8, `Traps`: the two labels read bottom-up: "only the exact match can ✓" (y=465) sits above "a size check
   can't tell these apart" (y=555), which comes first. Swap them: size-check label `y={465}`, exact-match label `y={555}`.
4. **NICE**, `traps` L2 (kid "where from"): "less than one and a third" and "at most two thirds" come with no reason. If the line is
   ever re-voiced, give each half its reason, e.g. split into
   "One fourth plus one fifth is under one half, so the first four make less than one and a third." and
   "The last four are each at most one sixth, so together at most two thirds."
   and add the row `\dfrac14+\dfrac15<\dfrac12` timed to its words. Update the `captions` keys in narration.json for both new
   lines ("1/4 plus 1/5 is under 1/2, so the first 4 make less than 1 and 1/3." / "The last 4 are each at most 1/6, so together
   at most 2/3."), then re-voice the scene.
5. **NICE**, reveal blink, `ChoiceRow` (chip B) and the `Factor` / `VarSol` answer slots: things already on screen are scaled by
   `Math.min(1.12, pop(f, rev))`, and `pop` starts at 0, so chip B and the dashed slot vanish for about 5 frames at the reveal
   (frames 4266–4270 and 9054–9056) and then grow back, with the confetti covering the 1/9 for the first ~10 frames. Use
   `0.85 + 0.15 * pop(f, rev)` (never below 0.85) for chip B's `gp` and both slots' scale, and move each `Confetti` origin to the
   slot's edge (e.g. `x={LX + 520}` in Factor and `x={105 + 460}` in VarSol) so it bursts beside the answer, not over it.

## Fixed
0. done (Split row end = 'nine over one')
1. done (9 x 1/2 row moved to x=640, y=322)
2. done (1 = 7/7 ends at line 4)
3. done (traps labels swapped)
4. skipped (optional re-voice; not needed)
5. done (0.85 + 0.15*pop for chip B and both slots; confetti moved to slot edge)
